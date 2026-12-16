import { BASELINE_MONUMENTS } from "@/lib/heritage-data";
import {
  apiJsonHeaders,
  apiVersionHeaders,
  isNotModified,
  monumentPayload,
} from "@/lib/open-api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const monument = BASELINE_MONUMENTS.find((m) => m.slug === slug);

  if (!monument) {
    return new Response(
      JSON.stringify(
        {
          error: "Monument not found",
          slug,
          available: BASELINE_MONUMENTS.map((m) => m.slug),
        },
        null,
        2
      ),
      { status: 404, headers: apiJsonHeaders() }
    );
  }

  const body = JSON.stringify(monumentPayload(monument), null, 2);
  const versionHeaders = apiVersionHeaders(body, monument.claims.length);
  if (isNotModified(request, versionHeaders)) {
    return new Response(null, {
      status: 304,
      headers: { ...versionHeaders, ...apiJsonHeaders() },
    });
  }
  return new Response(body, {
    headers: { ...versionHeaders, ...apiJsonHeaders() },
  });
}
