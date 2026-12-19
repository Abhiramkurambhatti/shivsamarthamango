export function POST() {
  return Response.json({error:"Use the authenticated portal upload."},{status:403});
}
