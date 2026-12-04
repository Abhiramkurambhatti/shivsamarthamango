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
    admin_login,
    admin_verify,
    admin_logout,
    upload_product_image,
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
    path("whatsapp/webhook/", webhook, name="whatsapp-webhook"),
    path("homepage/", homepage_content),
    path("", include(router.urls)),
    path("delivery/availability/", delivery_availability, name="delivery-availability"),
    path("health/", health, name="health"),
    path("upload/product-image/", upload_product_image, name="upload-product-image"),
    path("upload/image/", upload_product_image, name="upload-image"),
    path("admin/summary/", admin_summary, name="admin-summary"),
    path("admin/login/", admin_login, name="admin-login"),
    path("admin/verify/", admin_verify, name="admin-verify"),
    path("admin/logout/", admin_logout, name="admin-logout"),
]
