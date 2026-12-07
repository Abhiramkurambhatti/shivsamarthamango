import hashlib
import hmac
import json
import re

from django.conf import settings
from django.db import transaction
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Enquiry, WhatsAppMessage


def message_body(message):
    kind = message.get("type", "unknown")
    content = message.get(kind, {})
    if kind == "interactive":
        reply = content.get("button_reply") or content.get("list_reply") or {}
        return reply.get("title") or "[Interactive message]"
    if isinstance(content, dict):
        return content.get("body") or content.get("text") or content.get("caption") or f"[WhatsApp {kind}]"
    return f"[WhatsApp {kind}]"


@transaction.atomic
def record_message(message, names):
    sender = message["from"]
    enquiry, _ = Enquiry.objects.select_for_update().get_or_create(
        whatsapp_sender=sender,
        defaults={"phone": sender, "name": names.get(sender) or sender, "subject": "WhatsApp enquiry"},
    )
    _, added = WhatsAppMessage.objects.get_or_create(
        message_id=message["id"],
        defaults={"enquiry": enquiry, "sent_at": int(message["timestamp"]), "body": message_body(message)},
    )
    if added:
        enquiry.message = "\n\n".join(enquiry.whatsapp_messages.values_list("body", flat=True))
        if enquiry.status == "resolved":
            enquiry.status = "new"
        enquiry.save(update_fields=["message", "status"])


@csrf_exempt
@require_http_methods(["GET", "POST"])
def webhook(request):
    if request.method == "GET":
        token = settings.WHATSAPP_VERIFY_TOKEN
        supplied = request.GET.get("hub.verify_token", "")
        if token and request.GET.get("hub.mode") == "subscribe" and hmac.compare_digest(token.encode(), supplied.encode()):
            return HttpResponse(request.GET.get("hub.challenge", ""), content_type="text/plain")
        return HttpResponse(status=403)

    if not settings.WHATSAPP_APP_SECRET:
        return HttpResponse(status=503)
    raw = request.body
    signature = "sha256=" + hmac.new(settings.WHATSAPP_APP_SECRET.encode(), raw, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature.encode(), request.headers.get("X-Hub-Signature-256", "").encode()):
        return HttpResponse(status=403)
    try:
        payload = json.loads(raw)
    except (UnicodeDecodeError, ValueError):
        return HttpResponse(status=400)

    if payload.get("object") == "whatsapp_business_account":
        for entry in payload.get("entry", []):
            for change in entry.get("changes", []):
                value = change.get("value", {})
                number = value.get("metadata", {}).get("display_phone_number", "")
                if change.get("field") != "messages" or re.sub(r"\D", "", number) != settings.WHATSAPP_BUSINESS_NUMBER:
                    continue
                names = {c["wa_id"]: c.get("profile", {}).get("name", "")[:160] for c in value.get("contacts", [])}
                for message in value.get("messages", []):
                    if message.get("from") and message.get("id") and message.get("timestamp"):
                        record_message(message, names)
    return HttpResponse(status=200)
