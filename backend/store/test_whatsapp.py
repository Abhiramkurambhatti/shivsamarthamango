import hashlib
import hmac
import json

from django.test import TestCase, override_settings

from .models import Enquiry, WhatsAppMessage


@override_settings(WHATSAPP_APP_SECRET="test-secret", WHATSAPP_VERIFY_TOKEN="test-token")
class WhatsAppEnquiries(TestCase):
    url = "/api/whatsapp/webhook/"

    def deliver(self, messages, number="+91 95520 50093"):
        value = {"metadata": {"display_phone_number": number}, "messages": messages}
        raw = json.dumps({"object": "whatsapp_business_account", "entry": [
            {"changes": [{"field": "messages", "value": value}]}
        ]}).encode()
        digest = hmac.new(b"test-secret", raw, hashlib.sha256).hexdigest()
        return self.client.post(self.url, raw, content_type="application/json", HTTP_X_HUB_SIGNATURE_256="sha256="+digest)

    def test_group_retry_and_reopen(self):
        first = {"id": "one", "from": "910000000001", "timestamp": "1", "type": "text", "text": {"body": "Hello"}}
        self.assertEqual(self.deliver([first]).status_code, 200)
        Enquiry.objects.update(status="resolved", notes="staff note")
        self.deliver([first])
        self.assertEqual(Enquiry.objects.get().status, "resolved")
        self.deliver([{**first, "id": "two", "timestamp": "2", "text": {"body": "Any Kesar?"}}])
        enquiry = Enquiry.objects.get()
        self.assertEqual((enquiry.message, enquiry.status, enquiry.notes), ("Hello\n\nAny Kesar?", "new", "staff note"))
        self.assertEqual(WhatsAppMessage.objects.count(), 2)

    def test_verification_and_filtering(self):
        challenge = self.client.get(self.url, {"hub.mode":"subscribe", "hub.verify_token":"test-token", "hub.challenge":"123"})
        self.assertEqual(challenge.content, b"123")
        self.assertEqual(self.client.post(self.url, b"{}", content_type="application/json").status_code,403)
        self.deliver([{"id":"other","from":"123","timestamp":"1"}], number="1234567890")
        self.deliver([])
        self.assertFalse(Enquiry.objects.exists())
