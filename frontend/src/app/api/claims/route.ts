import type { NextRequest } from "next/server";
import {
  apiJsonHeaders,
  apiVersionHeaders,
  claimsPayload,
  isNotModified,
} from "@/lib/open-api";

/** Claims registry, filterable by status/category/monument/relation/q. */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const payload = claimsPayload({
    status: params.get("status"),
    category: params.get("category"),
    monument: params.get("monument"),
    relation: params.get("relation"),
    q: params.get("q"),
  });
  const body = JSON.stringify(payload, null, 2);
  const versionHeaders = apiVersionHeaders(body, payload.count);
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
