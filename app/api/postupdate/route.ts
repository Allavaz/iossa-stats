import updateMatch from "../../../lib/updateMatch";
import { isAdmin } from "../../../auth";

export async function POST(request: Request) {
  if (!await isAdmin()) return new Response("Unauthorized", { status: 401 });
  const body = await request.json();
  try {
    await updateMatch(body.data);
    return Response.json({ status: "Success!" });
  } catch (e) {
    console.error(e);
    return Response.json({ status: "Error" });
  }
}
