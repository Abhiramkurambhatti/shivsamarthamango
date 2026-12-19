from rest_framework import viewsets, generics, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny
from rest_framework.throttling import AnonRateThrottle
from rest_framework.response import Response
from django.db import transaction, IntegrityError
from django.db.models import F
from django.utils.crypto import salted_hmac
from rest_framework.exceptions import ValidationError
from .checkout import reserve_items
import json
from django.db.models import Sum, Count, Q
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
import calendar
import os
import uuid
import re

from rest_framework.decorators import authentication_classes
from .portal import PortalSession, Operations, Owner, role, DeliveryOrder, AuditChanges, record

DASHBOARD_AUTH = [PortalSession]

from .models import Product, Order, Enquiry, ProductPhoto
from .serializers import ProductSerializer, OrderSerializer, EnquirySerializer


class SubmissionThrottle(AnonRateThrottle):
    scope = "customer_submission"
    rate = "30/min"


class StoreViewSet(AuditChanges, viewsets.ModelViewSet):
    authentication_classes = DASHBOARD_AUTH
    public_actions = ()

    def get_throttles(self):
        if self.action in ("create", "track"):
            return [SubmissionThrottle()]
        return super().get_throttles()

    def get_permissions(self):
        public = self.action in self.public_actions
        if self.action in ("list", "retrieve") and self.request.query_params.get("all") == "true":
            public = False
        return [AllowAny()] if public else [Operations()]


class ProductViewSet(StoreViewSet):
    """
    Full CRUD ViewSet for Product Management.
    Returns active products for public users, all products for admin/management when ?all=true.
    Supports search, category filtering, and direct stock/active toggles.
    """
    serializer_class = ProductSerializer
    lookup_field = "slug"
    public_actions = ("list", "retrieve")

    def get_queryset(self):
        qs = Product.objects.all()
        # If not requesting all products, default to active ones
        level = role(self.request.user)
        show_all = level == "OWNER"
        if level == "MANAGER" and (self.action not in self.public_actions or self.request.query_params.get("all") == "true"):
            qs = self.request.user.membership.products.all()
            show_all = True
        if not show_all:
            qs = qs.filter(is_active=True)

        category = self.request.query_params.get("category")
        if category and category != "all":
            qs = qs.filter(category=category)

        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(name_mr__icontains=search) |
                Q(description__icontains=search)
            )

        return qs

    @action(detail=True, methods=["post"])
    def toggle_active(self, request, slug=None):
        product = self.get_object()
        product.is_active = not product.is_active
        product.save(update_fields=["is_active", "updated_at"])
        return Response({"id": product.id, "name": product.name, "is_active": product.is_active})

    @action(detail=True, methods=["post"])
    def update_stock(self, request, slug=None):
        product = self.get_object()
        try:
            quantity = int(request.data.get("stock_quantity", product.stock_quantity))
            if quantity < 0:
                return Response({"error": "Stock cannot be negative."}, status=status.HTTP_400_BAD_REQUEST)
            product.stock_quantity = quantity
            product.save(update_fields=["stock_quantity", "updated_at"])
            return Response({"id": product.id, "name": product.name, "stock_quantity": product.stock_quantity})
        except (ValueError, TypeError):
            return Response({"error": "Invalid stock quantity provided."}, status=status.HTTP_400_BAD_REQUEST)


class OrderViewSet(StoreViewSet):
    """
    Full CRUD ViewSet for Order Management.
    Supports filtering by status, payment method, date range, and customer search.
    Handles atomic stock deduction and restoration upon cancellation.
    """
    serializer_class = OrderSerializer
    public_actions = ("create", "track")

    def get_serializer_class(self):
        if self.action not in self.public_actions and role(self.request.user) == "STAFF":
            return DeliveryOrder
        return OrderSerializer

    def get_queryset(self):
        qs = Order.objects.all().order_by("-created_at")

        if role(self.request.user) == "STAFF":
            return self.request.user.membership.orders.order_by("-created_at")
        order_status = self.request.query_params.get("status")
        if order_status and order_status != "all":
            qs = qs.filter(status=order_status)

        payment_method = self.request.query_params.get("payment_method")
        if payment_method and payment_method != "all":
            qs = qs.filter(payment_method=payment_method)

        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(order_number__icontains=search) |
                Q(customer_name__icontains=search) |
                Q(phone__icontains=search) |
                Q(email__icontains=search) |
                Q(city__icontains=search)
            )

        start_date = self.request.query_params.get("start_date")
        end_date = self.request.query_params.get("end_date")
        if start_date:
            qs = qs.filter(created_at__date__gte=start_date)
        if end_date:
            qs = qs.filter(created_at__date__lte=end_date)

        return qs

    @action(detail=False, methods=["post"])
    def track(self, request):
        number = str(request.data.get("number", "")).strip().lstrip("#").strip().upper()
        phone = re.sub(r"[ ()-]", "", str(request.data.get("phone", ""))).removeprefix("+91")
        if not re.fullmatch(r"SSH-(?:[A-F0-9]{8}|[A-F0-9]{20})", number):
            return Response({"detail": "Invalid order number."}, status=400)
        if phone and not re.fullmatch(r"[6-9][0-9]{9}", phone):
            return Response({"detail": "Invalid mobile number."}, status=400)
        # Short legacy references need a second identifier.
        if len(number) == 12 and not phone:
            return Response({"detail": "Mobile number required."}, status=400)
        orders = Order.objects.filter(order_number__iexact=number)
        fields = ("order_number", "status", "created_at")
        if phone:
            orders = orders.filter(phone__in=[phone, "+91"+phone, "+91 "+phone, "+91-"+phone])
            fields += ("customer_name", "city", "subtotal", "items", "courier_name", "tracking_number")
        order = orders.first()
        if not order:
            return Response(status=404)
        return Response({key: getattr(order, key) for key in fields})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        number = None
        key = request.headers.get("Idempotency-Key")
        if key:
            try:
                uuid.UUID(key)
            except ValueError:
                raise ValidationError({"detail": "Invalid checkout key."})
            fingerprint = json.dumps(request.data, sort_keys=True)
            number = "SSH-" + salted_hmac("checkout", key + fingerprint).hexdigest()[:20].upper()
            existing = Order.objects.filter(order_number=number).first()
            if existing:
                return Response(self.get_serializer(existing).data)
        try:
            with transaction.atomic():
                order = serializer.save(status="new", courier_name="", tracking_number="", order_number=number or "")
                lines, total = reserve_items(serializer.validated_data["items"])
                if total != serializer.validated_data["subtotal"]:
                    raise ValidationError({"subtotal": "Prices changed. Please review your cart."})
                order.items = lines
                order.subtotal = total
                order.save(update_fields=["items", "subtotal"])
        except IntegrityError:
            existing = Order.objects.filter(order_number=number).first() if number else None
            if not existing:
                raise
            return Response(self.get_serializer(existing).data)
        return Response(serializer.data, status=201)

    @transaction.atomic
    def perform_update(self, serializer):
        order = Order.objects.select_for_update().get(pk=serializer.instance.pk)
        serializer.instance = order
        old_status = order.status
        new_status = serializer.validated_data.get("status", old_status)
        if role(self.request.user) == "STAFF" and new_status != {
            "confirmed": "processing", "processing": "shipped", "shipped": "completed"
        }.get(old_status):
            raise ValidationError({"status": "This status change is not allowed."})
        if old_status == "cancelled" and new_status != old_status:
            raise ValidationError({"status": "Create a new order to reserve stock again."})
        if new_status == "cancelled" and old_status != new_status:
            for item in order.items:
                pk = item.get("product_id") if item.get("reserved") else item.get("id")
                if pk and pk > 0:
                    Product.objects.filter(pk=pk).update(stock_quantity=F("stock_quantity") + item.get("quantity", item.get("qty", 1)))
        serializer.save()


class EnquiryViewSet(StoreViewSet):
    """
    Full CRUD ViewSet for Customer Enquiries Management.
    Supports status updates (new, in_progress, resolved), internal notes, and search.
    """
    serializer_class = EnquirySerializer
    public_actions = ("create",)

    def perform_create(self, serializer):
        serializer.save(status="new", notes="")

    def get_queryset(self):
        qs = Enquiry.objects.all().order_by("-created_at")

        enquiry_status = self.request.query_params.get("status")
        if enquiry_status and enquiry_status != "all":
            qs = qs.filter(status=enquiry_status)

        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(phone__icontains=search) |
                Q(email__icontains=search) |
                Q(subject__icontains=search) |
                Q(message__icontains=search)
            )

        return qs


# Legacy views maintained for backwards compatibility
class OrderCreateView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [AllowAny]


class EnquiryCreateView(generics.CreateAPIView):
    queryset = Enquiry.objects.all()
    serializer_class = EnquirySerializer
    permission_classes = [AllowAny]


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    return Response({"status": "ok", "service": "Shiv Samarth Hapus API"})


@api_view(["GET"])
@authentication_classes(DASHBOARD_AUTH)
@permission_classes([Owner])
def admin_summary(request):
    """
    Comprehensive Analytics API supporting:
    - Dynamic ranges: 7d, 30d, 90d, 1y (or ?days=N)
    - Total Revenue, Today's Revenue, MTD, Previous Month, and Growth Rate %
    - Average Order Value (AOV)
    - Full Order Pipeline Breakdown
    - Inventory Valuation & Low-Stock Alerts
    - Daily Timeline with Revenue & Volume Curves
    - Recent Orders & Enquiries
    """

    now = timezone.now()
    today = now.date()

    # Determine date range filter
    range_param = request.query_params.get("range", "7d")
    days_map = {"7d": 7, "30d": 30, "90d": 90, "1y": 365}
    num_days = days_map.get(range_param)
    if not num_days:
        try:
            num_days = int(request.query_params.get("days", 7))
        except (ValueError, TypeError):
            num_days = 7

    # 1. Total Revenue (all-time non-cancelled orders)
    non_cancelled = Order.objects.exclude(status="cancelled")
    total_revenue = non_cancelled.aggregate(total=Sum("subtotal"))["total"] or 0
    non_cancelled_count = non_cancelled.count()
    avg_order_value = round(float(total_revenue) / non_cancelled_count, 2) if non_cancelled_count > 0 else 0

    # 2. Today's Revenue
    today_orders = non_cancelled.filter(created_at__date=today)
    today_revenue = today_orders.aggregate(total=Sum("subtotal"))["total"] or 0

    # 3. This Month Revenue (MTD)
    this_month_start = today.replace(day=1)
    this_month_orders = non_cancelled.filter(created_at__date__gte=this_month_start)
    this_month_revenue = this_month_orders.aggregate(total=Sum("subtotal"))["total"] or 0

    # 4. Previous Month Revenue
    if this_month_start.month == 1:
        prev_month_start = this_month_start.replace(year=this_month_start.year - 1, month=12, day=1)
    else:
        prev_month_start = this_month_start.replace(month=this_month_start.month - 1, day=1)

    prev_month_end = this_month_start - timedelta(days=1)
    prev_month_orders = non_cancelled.filter(
        created_at__date__gte=prev_month_start,
        created_at__date__lte=prev_month_end
    )
    prev_month_revenue = prev_month_orders.aggregate(total=Sum("subtotal"))["total"] or 0

    # 5. Month-over-Month Revenue Growth Percentage
    if prev_month_revenue > 0:
        revenue_growth_pct = round(((float(this_month_revenue) - float(prev_month_revenue)) / float(prev_month_revenue)) * 100, 1)
    else:
        revenue_growth_pct = 100.0 if this_month_revenue > 0 else 0.0

    # 6. Order Status Distribution
    status_counts = {}
    for st, _ in Order.STATUS_CHOICES:
        status_counts[st] = Order.objects.filter(status=st).count()

    # 8. Inventory & Stock Valuation
    all_products = Product.objects.all()
    inventory = []
    total_inventory_value = 0
    low_stock_count = 0
    out_of_stock_count = 0

    for p in all_products:
        item_val = float(p.price) * p.stock_quantity
        total_inventory_value += item_val
        if p.stock_quantity == 0:
            out_of_stock_count += 1
        elif p.stock_quantity <= 15:
            low_stock_count += 1

        inventory.append({
            "id": p.id,
            "name": p.name,
            "category": p.get_category_display(),
            "stock": p.stock_quantity,
            "price": float(p.price),
            "is_active": p.is_active,
            "total_value": item_val,
        })

    # 9. Dynamic Timeline Trend (Daily breakdown for num_days)
    timeline = []
    # If range is 1 year (365 days), group by month or sample intervals to keep chart readable
    if num_days <= 90:
        for i in range(num_days - 1, -1, -1):
            day = today - timedelta(days=i)
            day_orders = Order.objects.filter(created_at__date=day)
            day_rev = day_orders.exclude(status="cancelled").aggregate(total=Sum("subtotal"))["total"] or 0
            timeline.append({
                "date": day.strftime("%b %d"),
                "raw_date": day.isoformat(),
                "orders": day_orders.count(),
                "revenue": float(day_rev),
            })
    else:
        # Group by 12 months for 1y
        for i in range(11, -1, -1):
            # calculate year and month
            m = today.month - i
            y = today.year
            while m <= 0:
                m += 12
                y -= 1
            month_orders = Order.objects.filter(created_at__year=y, created_at__month=m)
            month_rev = month_orders.exclude(status="cancelled").aggregate(total=Sum("subtotal"))["total"] or 0
            month_name = calendar.month_abbr[m]
            timeline.append({
                "date": f"{month_name} '{str(y)[-2:]}",
                "raw_date": f"{y}-{m:02d}",
                "orders": month_orders.count(),
                "revenue": float(month_rev),
            })

    # 10. Recent Orders
    recent_orders = [
        {
            "id": o.id,
            "order_number": o.order_number,
            "customer_name": o.customer_name,
            "phone": o.phone,
            "subtotal": float(o.subtotal),
            "status": o.status,
            "payment_method": o.payment_method,
            "created_at": o.created_at.strftime("%d %b %Y, %I:%M %p"),
        }
        for o in Order.objects.order_by("-created_at")[:6]
    ]

    # 11. Recent Enquiries
    recent_enquiries = [
        {
            "id": e.id,
            "name": e.name,
            "phone": e.phone,
            "email": e.email,
            "subject": e.subject,
            "message": e.message[:80] + ("..." if len(e.message) > 80 else ""),
            "status": e.status,
            "created_at": e.created_at.strftime("%d %b %Y, %I:%M %p"),
        }
        for e in Enquiry.objects.order_by("-created_at")[:6]
    ]

    return Response({
        "products": Product.objects.count(),
        "active_products": Product.objects.filter(is_active=True).count(),
        "orders": Order.objects.count(),
        "new_orders": Order.objects.filter(status="new").count(),
        "enquiries": Enquiry.objects.count(),
        "new_enquiries": Enquiry.objects.filter(status="new").count(),
        "total_revenue": float(total_revenue),
        "today_revenue": float(today_revenue),
        "this_month_revenue": float(this_month_revenue),
        "prev_month_revenue": float(prev_month_revenue),
        "revenue_growth_pct": revenue_growth_pct,
        "avg_order_value": avg_order_value,
        "order_status_distribution": status_counts,
        "inventory": inventory,
        "total_inventory_value": total_inventory_value,
        "low_stock_count": low_stock_count,
        "out_of_stock_count": out_of_stock_count,
        "timeline": timeline,
        "recent_orders": recent_orders,
        "recent_enquiries": recent_enquiries,
        "range": range_param,
        "is_authenticated": request.user.is_authenticated,
    })


@api_view(["POST"])
@authentication_classes(DASHBOARD_AUTH)
@permission_classes([Owner])
def upload_product_image(request):
    """
    Direct upload endpoint for product photos from local device.
    Supports single or multiple file uploads in one request.
    Saves to public uploads and returns web-accessible URLs.
    """
    files = (
        request.FILES.getlist("files")
        or request.FILES.getlist("images")
        or ([request.FILES.get("file")] if "file" in request.FILES else [])
        or ([request.FILES.get("image")] if "image" in request.FILES else [])
    )
    if not files:
        return Response({"error": "No file uploaded. Please select one or more images."}, status=status.HTTP_400_BAD_REQUEST)

    from io import BytesIO
    from PIL import Image, ImageOps, UnidentifiedImageError
    formats = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}
    validated = []
    for upload in files:
        try:
            if upload.size > 12 * 1024 * 1024:
                raise ValueError()
            with Image.open(upload) as photo:
                ext = formats.get(photo.format)
                if not ext or photo.width * photo.height > 32_000_000:
                    raise ValueError()
                photo.verify()
            upload.seek(0)
            validated.append((upload, ext))
        except (ValueError, OSError, UnidentifiedImageError, Image.DecompressionBombError):
            return Response({"error":"Choose a JPEG, PNG or WebP photo under 12 MB and 32 megapixels."}, status=400)

    saved_urls = []
    with transaction.atomic():
        for file_obj, _ in validated:
            with Image.open(file_obj) as photo:
                photo.thumbnail((1800, 1800))
                output = BytesIO()
                ImageOps.exif_transpose(photo).save(output, "WEBP", quality=88)
            photo_record = ProductPhoto.objects.create(content=output.getvalue())
            saved_urls.append(request.build_absolute_uri(f"/api/product-photos/{photo_record.pk}/"))

    record(request.user, "Uploaded product photos", len(saved_urls))
    return Response({
        "success": True,
        "urls": saved_urls,
        "url": saved_urls[0],
        "count": len(saved_urls),
    })



@api_view(["GET"])
@permission_classes([AllowAny])
def homepage_content(request):
    from .models import PetiPack, HapusGuideEntry
    return Response({
        "packs": list(PetiPack.objects.filter(active=True).values()),
        "guides": list(HapusGuideEntry.objects.values()),
    })

def product_photo(request, pk):
    from django.http import HttpResponse
    from django.shortcuts import get_object_or_404

    photo = get_object_or_404(ProductPhoto, pk=pk)
    response = HttpResponse(bytes(photo.content), content_type="image/webp")
    response["Cache-Control"] = "public, max-age=31536000, immutable"
    return response
