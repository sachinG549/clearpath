import { toMarkdown } from "@/lib/markdown";
import { resolveGuide } from "@/lib/guides";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const guide = await resolveGuide(slug);
  if (!guide) {
    return new Response("Guide not found", { status: 404 });
  }
  return new Response(toMarkdown(guide), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${guide.slug}-oauth-guide.md"`,
    },
  });
}
