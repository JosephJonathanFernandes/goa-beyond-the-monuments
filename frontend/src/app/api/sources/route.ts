import {
  apiJsonHeaders,
  apiVersionHeaders,
  isNotModified,
  sourcesPayload,
} from "@/lib/open-api";

/** Curated sources, each with the claims and monuments that cite it. */
export function GET(request: Request) {
  const body = JSON.stringify(sourcesPayload(), null, 2);
  const versionHeaders = apiVersionHeaders(body);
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
