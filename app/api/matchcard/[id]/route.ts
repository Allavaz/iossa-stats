import createMatchCard from "../../../../lib/createMatchCard";
import { getMatch } from "../../../../lib/getFromDB";

export async function GET(request: Request, props) {
  const params = await props.params;
  const id = params.id;

  try {
    const data = await getMatch(id);
    const image = await createMatchCard(data);
    return new Response(image, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store"
      }
    });
  } catch (e) {
    return new Response("Error 404: Match not found", { status: 404 });
  }
}
