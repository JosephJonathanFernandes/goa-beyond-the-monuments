import type { NextRequest } from "next/server";
import {
  apiJsonHeaders,
  apiVersionHeaders,
  graphPayload,
  isNotModified,
} from "@/lib/open-api";

/**
 * Evidence-network graph as data: nodes placed by real coordinates, edges
 * for the requested layer (related | sources | era, default related).
 * ?focus=<slug> keeps only that node and its direct edges.
 */
export function GET(request: NextRequest) {
  const payload = graphPayload({
    layer: request.nextUrl.searchParams.get("layer"),
    focus: request.nextUrl.searchParams.get("focus"),
  });
  const body = JSON.stringify(payload, null, 2);
  const versionHeaders = apiVersionHeaders(body, payload.edgeCount);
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
