import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/config";

export async function POST(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization) return NextResponse.json({error: "Sign in required."}, {status: 401});
  const response = await fetch(API_URL + "/upload/product-image/", {
    method: "POST",
    headers: {Authorization: authorization},
    body: await request.formData(),
  });
  return new Response(response.body, {status: response.status, headers: {"Content-Type": "application/json"}});
}
