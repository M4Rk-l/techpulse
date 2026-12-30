// Shows the reply text in the browser. Works only with "npm run dev".
//   /api/preview         shows the reply
//   /api/preview?send=1  also pretends it was sent, so it will not repeat
import { buildNewsReply, markDelivered } from "@/lib/newsReply";

export const maxDuration = 60;

export async function GET(request) {
  if (process.env.NODE_ENV !== "development") {
    return new Response("Not found", { status: 404 });
  }

  try {
    const { text, cutoff, ai } = await buildNewsReply();
    if (new URL(request.url).searchParams.get("send") === "1") await markDelivered(cutoff);
    return new Response(text, {
      headers: { "content-type": "text/plain; charset=utf-8", "x-used-ai": ai ? "yes" : "no" },
    });
  } catch (error) {
    console.error(`preview: ${error.message}`);
    return new Response("Preview failed. See the terminal.", { status: 500 });
  }
}
