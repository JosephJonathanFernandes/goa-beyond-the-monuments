import type { NextRequest } from "next/server";
import {
  apiJsonHeaders,
  apiVersionHeaders,
  isNotModified,
  monumentsListPayload,
} from "@/lib/open-api";

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const payload = monumentsListPayload({
    q: params.get("q"),
    category: params.get("category"),
    taluka: params.get("taluka"),
    era: params.get("era"),
    material: params.get("material"),
    status: params.get("status"),
    sort: params.get("sort"),
    page: params.get("page"),
    perPage: params.get("perPage"),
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
