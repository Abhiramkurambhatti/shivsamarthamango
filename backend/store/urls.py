from . import portal
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .whatsapp import webhook
from .delivery import delivery_availability
from .views import (
    ProductViewSet,
    OrderViewSet,
    EnquiryViewSet,
    OrderCreateView,
    EnquiryCreateView,
    health,
    homepage_content,
    admin_summary,
    upload_product_image,
    product_photo,
)

from .homepage_admin import GuideEditor, PackEditor, PinEditor
router = DefaultRouter()
router.register("admin/packs", PackEditor)
router.register("admin/guides", GuideEditor)
router.register("admin/pins", PinEditor)
router.register("products", ProductViewSet, basename="product")
router.register("orders", OrderViewSet, basename="order")
router.register("enquiries", EnquiryViewSet, basename="enquiry")

urlpatterns = [
    path("admin/session/", portal.session),
    path("admin/team/", portal.team),
    path("admin/events/", portal.events),
    path("admin/password/", portal.password),
    path("admin/forgot/", portal.forgot),
    path("admin/reset/", portal.reset),
    path("whatsapp/webhook/", webhook, name="whatsapp-webhook"),
    path("homepage/", homepage_content),
    path("", include(router.urls)),
    path("delivery/availability/", delivery_availability, name="delivery-availability"),
    path("health/", health, name="health"),
    path("product-photos/<uuid:pk>/", product_photo, name="product-photo"),
    path("upload/product-image/", upload_product_image, name="upload-product-image"),
    path("upload/image/", upload_product_image, name="upload-image"),
    path("admin/summary/", admin_summary, name="admin-summary"),
    path("admin/login/", portal.sign_in, name="admin-login"),
    path("admin/verify/", portal.session, name="admin-verify"),
    path("admin/logout/", portal.sign_out, name="admin-logout"),
]
