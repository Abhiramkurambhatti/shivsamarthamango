import re

from pathlib import Path
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


# Department of Posts, All India Pincode Directory (state field, not postal circle).
# CSV mirror: sathishkvn1/AllIndiaPincodeDirectory, all-india-pincode-html-csv-Ver-2026.csv
# Snapshot Git blob: f43caba2db140a3983f5b239b00ce58fb05a0622
MAHARASHTRA_PINS = frozenset(
    Path(__file__).with_name("data").joinpath("maharashtra-pins.txt").read_text().splitlines()
)


@api_view(["GET"])
@permission_classes([AllowAny])
def delivery_availability(request):
    pincode = request.query_params.get("pincode", "").strip().translate(str.maketrans("०१२३४५६७८९", "0123456789"))
    if not re.fullmatch(r"[1-9][0-9]{5}", pincode):
        return Response({"status": "invalid"}, status=400)

    return Response({"status": "available" if pincode in MAHARASHTRA_PINS else "unavailable"})
