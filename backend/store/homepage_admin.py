from django.contrib.auth import get_user_model
from django.core import signing
from django.contrib.sessions.backends.db import SessionStore
from django.utils.crypto import constant_time_compare
from rest_framework import authentication, exceptions, serializers, viewsets
from rest_framework.permissions import IsAdminUser

from .models import DeliveryPin, HapusGuideEntry, PetiPack


class DashboardAuthentication(authentication.BaseAuthentication):
    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return None
        try:
            claims = signing.loads(header[7:], salt="shivsamarth-admin-auth", max_age=7 * 86400)
            user = get_user_model().objects.get(pk=claims["user_id"], is_active=True)
        except (signing.BadSignature, KeyError, get_user_model().DoesNotExist):
            raise exceptions.AuthenticationFailed("Please sign in again.")
        session = SessionStore(claims.get("session"))
        if session.get("_auth_user_id") != str(user.pk) or not constant_time_compare(
            session.get("_auth_user_hash", ""), user.get_session_auth_hash()
        ):
            raise exceptions.AuthenticationFailed("Please sign in again.")
        return user, session


class DashboardEditor(viewsets.ModelViewSet):
    authentication_classes = [DashboardAuthentication, authentication.SessionAuthentication]
    permission_classes = [IsAdminUser]
    pagination_class = None


class PackSerializer(serializers.ModelSerializer):
    weightKg = serializers.FloatField(min_value=0.01)

    class Meta:
        model = PetiPack
        fields = "__all__"


class GuideSerializer(serializers.ModelSerializer):
    class Meta:
        model = HapusGuideEntry
        fields = "__all__"


class PinSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryPin
        fields = "__all__"


class PackEditor(DashboardEditor):
    queryset = PetiPack.objects.all()
    serializer_class = PackSerializer


class GuideEditor(DashboardEditor):
    queryset = HapusGuideEntry.objects.all()
    serializer_class = GuideSerializer


class PinEditor(DashboardEditor):
    queryset = DeliveryPin.objects.order_by("pincode")
    serializer_class = PinSerializer
