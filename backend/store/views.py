from rest_framework import viewsets, generics, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.decorators import throttle_classes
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
from django.contrib.auth import authenticate, login, logout
from django.core import signing
from datetime import timedelta
import calendar
import os
import uuid

from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import authentication_classes
from .homepage_admin import DashboardAuthentication

DASHBOARD_AUTH = [DashboardAuthentication, SessionAuthentication]

from .models import Product, Order, Enquiry
from .serializers import ProductSerializer, OrderSerializer, EnquirySerializer


class LoginThrottle(AnonRateThrottle):
    scope = "dashboard_login"
    rate = "10/min"


class SubmissionThrottle(AnonRateThrottle):
    scope = "customer_submission"
    rate = "30/min"


class StoreViewSet(viewsets.ModelViewSet):
    authentication_classes = DASHBOARD_AUTH
    public_actions = ()

    def get_throttles(self):
        if self.action in ("create", "track"):
            return [SubmissionThrottle()]
        return super().get_throttles()

    def get_permissions(self):
        return [AllowAny()] if self.action in self.public_actions else [IsAdminUser()]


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
        show_all = self.request.user.is_staff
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

    def get_queryset(self):
        qs = Order.objects.all().order_by("-created_at")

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
        order = Order.objects.filter(order_number__iexact=request.data.get("number", ""),
                                     phone=request.data.get("phone", "")).first()
        if not order:
            return Response(status=404)
        fields = ("order_number", "customer_name", "city", "status", "subtotal", "items",
                  "courier_name", "tracking_number", "created_at")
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
@permission_classes([IsAdminUser])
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
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def admin_login(request):
    """
    Authenticate admin credentials and return a signed session token.
    Restricted to staff/superuser accounts.
    """
    username = request.data.get("username", "").strip()
    password = request.data.get("password", "")

    if not username or not password:
        return Response(
            {"success": False, "error": "Username and password are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = authenticate(request, username=username, password=password)
    if user is None:
        return Response(
            {"success": False, "error": "Invalid username or password. Access denied."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    if not user.is_active:
        return Response(
            {"success": False, "error": "This admin account has been deactivated."},
            status=status.HTTP_403_FORBIDDEN
        )

    if not (user.is_staff or user.is_superuser):
        return Response(
            {"success": False, "error": "Access denied. Admin privileges required."},
            status=status.HTTP_403_FORBIDDEN
        )

    login(request, user)
    token = signing.dumps({
        "user_id": user.id,
        "session": request.session.session_key,
        "username": user.username,
        "is_staff": user.is_staff,
        "is_superuser": user.is_superuser,
    }, salt="shivsamarth-admin-auth")

    return Response({
        "success": True,
        "message": "Authentication successful.",
        "username": user.username,
        "is_staff": user.is_staff,
        "is_superuser": user.is_superuser,
        "token": token,
    })


@api_view(["GET"])
@authentication_classes(DASHBOARD_AUTH)
@permission_classes([IsAdminUser])
def admin_verify(request):
    return Response({"authenticated": True, "username": request.user.username,
                     "is_staff": request.user.is_staff, "is_superuser": request.user.is_superuser})


@api_view(["POST"])
@authentication_classes(DASHBOARD_AUTH)
@permission_classes([IsAdminUser])
def admin_logout(request):
    if request.auth:
        request.auth.flush()
    logout(request)
    return Response({"success": True, "message": "Logged out successfully."})


@api_view(["POST"])
@authentication_classes(DASHBOARD_AUTH)
@permission_classes([IsAdminUser])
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

    import shutil
    from PIL import Image, UnidentifiedImageError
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
    frontend_upload_dir = os.path.join(settings.BASE_DIR.parent, "frontend", "public", "uploads")
    os.makedirs(frontend_upload_dir, exist_ok=True)
    backend_media_dir = os.path.join(settings.MEDIA_ROOT, "products")
    os.makedirs(backend_media_dir, exist_ok=True)

    for file_obj, ext in validated:
        filename = uuid.uuid4().hex + ext
        target_path = os.path.join(frontend_upload_dir, filename)

        with open(target_path, "wb+") as dest:
            for chunk in file_obj.chunks():
                dest.write(chunk)

        try:
            shutil.copyfile(target_path, os.path.join(backend_media_dir, filename))
        except Exception:
            pass

        saved_urls.append(f"/uploads/{filename}")

    if not saved_urls:
        return Response({"error": "No valid image files were processed. Supported: JPG, PNG, WebP."}, status=status.HTTP_400_BAD_REQUEST)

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
