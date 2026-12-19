from rest_framework import serializers, viewsets
from .portal import PortalSession, ContentAccess, AuditChanges
from .models import DeliveryPin, HapusGuideEntry, PetiPack


class DashboardEditor(AuditChanges, viewsets.ModelViewSet):
    authentication_classes = [PortalSession]
    permission_classes = [ContentAccess]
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
    requires_pricing = True
    queryset = PetiPack.objects.all()
    serializer_class = PackSerializer


class GuideEditor(DashboardEditor):
    queryset = HapusGuideEntry.objects.all()
    serializer_class = GuideSerializer


class PinEditor(DashboardEditor):
    queryset = DeliveryPin.objects.order_by("pincode")
    serializer_class = PinSerializer
