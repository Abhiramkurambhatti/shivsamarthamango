"""Session authentication, role checks, invitations and owner-only administration."""
import uuid
from django.conf import settings
from django.contrib.auth import authenticate, login, logout, get_user_model, update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as PasswordError
from django.core.mail import send_mail
from django.db import transaction
from django.middleware.csrf import get_token
from django.utils.crypto import salted_hmac
from rest_framework import permissions, serializers
from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import api_view, permission_classes, throttle_classes, authentication_classes
from rest_framework.response import Response
from rest_framework.throttling import SimpleRateThrottle
from .models import PortalEvent, PortalMember, Order, Product

User = get_user_model()


def role(user):
    if not user.is_authenticated or not user.is_active:
        return None
    if user.is_superuser:
        return "OWNER"
    member = getattr(user, "membership", None)
    if member and member.role in ("MANAGER", "STAFF"):
        return member.role


class PortalSession(SessionAuthentication):
    def authenticate(self, request):
        result = super().authenticate(request)
        if result:
            user = result[0]
            revision = getattr(getattr(user, "membership", None), "revision", 0)
            if request.session.get("portal_revision") != revision or request.session.get("portal_role") != role(user):
                request.session.flush()
                return None
        return result


class Owner(permissions.BasePermission):
    def has_permission(self, request, view):
        return role(request.user) == "OWNER"


class Authorized(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(role(request.user))


class ContentAccess(permissions.BasePermission):
    def has_permission(self, request, view):
        if role(request.user) == "OWNER":
            return True
        if role(request.user) != "MANAGER":
            return False
        member = request.user.membership
        return member.content and (not getattr(view, "requires_pricing", False) or member.pricing)


def record(user, action, target):
    PortalEvent.objects.create(actor=user, action=action[:180], target=str(target)[:100])


class AuditChanges:
    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        if (request.method not in permissions.SAFE_METHODS and response.status_code < 300
                and self.action not in getattr(self, "public_actions", ()) and role(request.user)):
            model = self.serializer_class.Meta.model.__name__
            fields = ", ".join(sorted(set(request.data) & set(self.serializer_class().fields)))
            target = kwargs.get("pk") or kwargs.get("slug") or (response.data or {}).get("id")
            record(request.user, f"{model} {self.action} {fields}", target)
        return response


class LoginLimit(SimpleRateThrottle):
    scope = "portal"
    rate = "10/min"

    def get_cache_key(self, request, view):
        return self.scope + ":" + self.get_ident(request)


class AccountLimit(LoginLimit):
    scope = "portal_account"
    rate = "6/min"

    def get_cache_key(self, request, view):
        identifier = str(request.data.get("email") or request.data.get("username") or request.data.get("uid", "")).strip().lower()
        return self.scope + salted_hmac(self.scope, identifier).hexdigest()


class ResetLimit(AccountLimit):
    scope = "portal_reset"
    rate = "3/hour"


def identity(request):
    user = request.user
    manager = role(user) == "MANAGER"
    return dict(authenticated=True, username=user.username, email=user.email, role=role(user),
                pricing=manager and user.membership.pricing, content=manager and user.membership.content,
                csrf=get_token(request))


@api_view(["GET"])
@authentication_classes([PortalSession])
@permission_classes([permissions.AllowAny])
def session(request):
    if role(request.user):
        return Response(identity(request))
    if request.path.endswith("/verify/"):
        return Response(status=403)
    return Response(dict(authenticated=False, csrf=get_token(request)))


@api_view(["POST"])
@authentication_classes([])
@throttle_classes([LoginLimit, AccountLimit])
def sign_in(request):
    SessionAuthentication().enforce_csrf(request)
    name = str(request.data.get("email") or request.data.get("username") or "").strip()
    password = request.data.get("password")
    if "@" in name:
        matches = list(User.objects.filter(email__iexact=name).values_list("username", flat=True)[:2])
        name = matches[0] if len(matches) == 1 else ""
    user = authenticate(request, username=name, password=password) if isinstance(password, str) and name else None
    if not user:
        return Response({"error": "Sign-in failed. Check your credentials."}, status=401)
    if not role(user):
        return Response({"error": "Access denied."}, status=403)
    login(request, user)
    request.session["portal_revision"] = getattr(getattr(user, "membership", None), "revision", 0)
    request.session["portal_role"] = role(user)
    request.session.set_expiry(7 * 86400 if request.data.get("remember") is True else 8 * 3600)
    record(user, "Signed in", user.pk)
    return Response(identity(request))


@api_view(["POST"])
@authentication_classes([PortalSession])
@permission_classes([Authorized])
def sign_out(request):
    record(request.user, "Signed out", request.user.pk)
    logout(request)
    return Response({"success": True})


def send_link(user):
    if not settings.DEBUG and not settings.PORTAL_ORIGIN.startswith("https://"):
        return False
    link = f"{settings.PORTAL_ORIGIN}/admin#reset={user.pk}.{default_token_generator.make_token(user)}"
    try:
        return bool(send_mail("Shiv Samarth • Set your portal password",
            f"Use this link within 30 minutes to set your password. If you did not expect this email, ignore it.\n{link}",
            settings.DEFAULT_FROM_EMAIL, [user.email]))
    except Exception:
        return False


@api_view(["POST"])
@authentication_classes([])
@throttle_classes([LoginLimit, ResetLimit])
def forgot(request):
    SessionAuthentication().enforce_csrf(request)
    email = str(request.data.get("email", "")).strip()
    users = list(User.objects.filter(email__iexact=email, is_active=True)[:2])
    if email and len(users) == 1 and role(users[0]):
        send_link(users[0])
    return Response({"success": True})


def set_password(user, password):
    if not isinstance(password, str) or not 12 <= len(password) <= 256:
        raise serializers.ValidationError({"error": "Use 12 to 256 characters."})
    try:
        validate_password(password, user)
    except PasswordError as exc:
        raise serializers.ValidationError({"error": " ".join(exc.messages)})
    user.set_password(password)
    user.save(update_fields=["password"])


@api_view(["POST"])
@authentication_classes([])
@throttle_classes([LoginLimit, AccountLimit])
@transaction.atomic
def reset(request):
    SessionAuthentication().enforce_csrf(request)
    uid = str(request.data.get("uid", ""))
    user = User.objects.select_for_update().filter(pk=uid, is_active=True).first() if uid.isascii() and uid.isdigit() and len(uid)<18 else None
    if not user or not role(user) or not default_token_generator.check_token(user, str(request.data.get("token", ""))):
        return Response({"error": "Invalid or expired link."}, status=400)
    set_password(user, request.data.get("password"))
    record(user, "Reset password", user.pk)
    return Response({"success": True})


@api_view(["POST"])
@authentication_classes([PortalSession])
@permission_classes([Authorized])
@throttle_classes([LoginLimit])
def password(request):
    current = request.data.get("current")
    if not isinstance(current, str) or not request.user.check_password(current):
        return Response({"error": "Current password incorrect."}, status=400)
    set_password(request.user, request.data.get("password"))
    update_session_auth_hash(request, request.user)
    record(request.user, "Changed password", request.user.pk)
    return Response({"success": True})


class Membership(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", max_length=150)
    active = serializers.BooleanField(source="user.is_active")

    class Meta:
        model = PortalMember
        fields = ["id", "email", "active", "role", "products", "orders", "pricing", "content"]


@api_view(["GET", "POST", "PATCH"])
@authentication_classes([PortalSession])
@permission_classes([Owner])
@transaction.atomic
def team(request):
    members = PortalMember.objects.filter(user__is_superuser=False).select_related("user")
    if request.method == "GET":
        return Response(Membership(members, many=True).data)
    member = None
    if request.method == "PATCH":
        member = members.select_for_update().filter(pk=serializers.IntegerField().run_validation(request.data.get("id"))).first()
        if not member:
            return Response(status=404)
    form = Membership(member, data=request.data, partial=bool(member))
    form.is_valid(raise_exception=True)
    values = form.validated_data
    account = values.pop("user", {})
    if member:
        user = member.user
        if account.get("email", user.email) != user.email:
            return Response({"error": "Email cannot be reassigned."}, status=400)
        user.is_active = account.get("is_active", user.is_active)
        user.save(update_fields=["is_active"])
        member.revision += 1
        member = form.save(revision=member.revision)
    else:
        if User.objects.filter(email__iexact=account["email"]).exists():
            return Response({"error": "Email already registered."}, status=400)
        user = User.objects.create_user(username="team_"+uuid.uuid4().hex, email=account["email"],
                                        is_active=account["is_active"])
        member = form.save(user=user)
    if member.role == "STAFF":
        member.pricing = member.content = False
        member.products.clear()
        member.save()
    record(request.user, f"Team {'created' if request.method == 'POST' else 'updated'} {member.role} active={user.is_active} pricing={member.pricing} content={member.content}", user.pk)
    result = dict(Membership(member).data)
    if request.method == "POST" and user.is_active:
        result["invited"] = send_link(user)
    return Response(result)


@api_view(["GET"])
@authentication_classes([PortalSession])
@permission_classes([Owner])
def events(request):
    return Response(list(PortalEvent.objects.order_by("-id").values("id","actor__username","action","target","created")[:200]))


class Operations(permissions.BasePermission):
    def has_permission(self, request, view):
        level = role(request.user)
        if level == "OWNER":
            return True
        read = view.action in ("list", "retrieve")
        patch = view.action == "partial_update"
        model = view.serializer_class.Meta.model
        if level == "STAFF":
            return model == Order and (read or (patch and set(request.data) == {"status"}
                    and request.data.get("status") in ("processing", "shipped", "completed")))
        if level != "MANAGER":
            return False
        if read:
            return True
        if model == Product:
            if view.action in ("toggle_active", "update_stock"):
                return True
            allowed = {"stock_quantity", "is_active", "name", "name_mr", "description", "description_mr"}
            if request.user.membership.pricing:
                allowed.update(("price", "unit_prices", "mango_ranges", "compare_at_price"))
        elif model == Order:
            allowed = {"status", "courier_name", "tracking_number"}
        else:
            allowed = {"status", "notes"}
        return patch and isinstance(request.data, dict) and set(request.data) <= allowed


class DeliveryOrder(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ["id", "order_number", "customer_name", "phone", "address", "city", "pincode", "status", "items"]
        read_only_fields = [f for f in fields if f != "status"]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["items"] = [{k: item[k] for k in ("name","quantity","unit") if k in item}
                         for item in instance.items if isinstance(item, dict)]
        return data


class PortalHeaders:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        from django.http import HttpResponseForbidden
        if request.path.startswith("/admin/") and not (request.user.is_superuser and request.session.get("portal_role") == "OWNER"):
            return HttpResponseForbidden("Access denied.")
        response = self.get_response(request)
        if request.path.startswith(("/admin/", "/api/admin/")) or "portal_role" in request.session:
            response["Cache-Control"] = "private, no-store"
            response["X-Robots-Tag"] = "noindex, nofollow"
        return response
