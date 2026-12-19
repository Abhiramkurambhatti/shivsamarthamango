import { NextRequest } from "next/server";
import { API_URL } from "@/lib/config";

export const dynamic = "force-dynamic";

// Keep the Django session first-party even on separate storefront and API hosts.
async function forward(req: NextRequest, ctx: {params: Promise<{parts:string[]}>}) {
  const {parts} = await ctx.params;
  if (!["admin","products","orders","enquiries","upload"].includes(parts[0]) ||
      !parts.every(segment => /^[a-zA-Z0-9_-]+$/.test(segment))) return new Response(null,{status:404});
  const headers = new Headers({Accept:"application/json"});
  for (const key of ["origin","content-type","x-csrftoken"]) {
    const value = req.headers.get(key);
    if (value) headers.set(key,value);
  }
  const session = req.cookies.get("farm_session")?.value;
  if (session && /^[a-z0-9]+$/.test(session)) headers.set("Cookie","farm_session="+session);
  const output = new Headers({"Cache-Control":"private, no-store","Content-Type":"application/json","X-Robots-Tag":"noindex, nofollow"});
  try {
    const response = await fetch(API_URL + "/" + parts.join("/") + "/" + req.nextUrl.search, {
      method:req.method, headers, cache:"no-store", redirect:"error",
      body:req.method === "GET" ? undefined : await req.arrayBuffer()
    });
    if (response.status >= 500) throw Error();
    const cookie = response.headers.get("set-cookie");
    if (cookie?.startsWith("farm_session=")) output.set("Set-Cookie",cookie.replace(/Path=\/(;|$)/i,"Path=/api/portal$1"));
    return new Response(response.status === 204 ? null : response.body, {status:response.status,headers:output});
  } catch {
    return Response.json({error:"The farm service is unavailable."},{status:502,headers:output});
  }
}
export {forward as GET,forward as POST,forward as PATCH,forward as PUT,forward as DELETE};
