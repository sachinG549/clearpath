import { classifyResearchError } from "@/lib/friendly-error";
import { researchGuide } from "@/lib/research";

export const maxDuration = 120;

export async function POST(request: Request) {
  let query = "";
  let force = false;
  try {
    const body = (await request.json()) as { query?: unknown; force?: unknown };
    query = typeof body.query === "string" ? body.query : "";
    force = body.force === true;
  } catch {
    return Response.json({ error: "Send a JSON body with query." }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      try {
        const result = await researchGuide(query, {
          force,
          onStatus: (message) => send("status", { message }),
        });
        send("guide", { guide: result.guide, cached: result.cached });
      } catch (error) {
        send("error", classifyResearchError(error));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
