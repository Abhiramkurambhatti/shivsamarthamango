import os
from pathlib import Path
import subprocess
from unittest import skipUnless

from django.test import LiveServerTestCase
from .models import Product, Order


@skipUnless(os.environ.get("QA_BROWSER") == "1", "Requires a running local Next.js storefront and Playwright Chrome")
class BrowserCheckout(LiveServerTestCase):
    def test_shop_to_confirmation(self):
        # Match the local storefront's public Alphonso fixture in the disposable test DB.
        Product.objects.filter(pk=1).update(price=2200, unit_prices={"dozen":2200},
                                             mango_ranges=[dict(low=250,high=350,active=True,price=2200)], available_units=["dozen"], stock_quantity=10, is_active=True)
        script=Path(__file__).resolve().parents[2]/"qa-report"/"journey.cjs"
        subprocess.run(["node",script], env={**os.environ,"QA_TEST_SERVER":self.live_server_url},check=True,timeout=95)
        self.assertEqual(Order.objects.get().subtotal,4400)
