import {
  apiJsonHeaders,
  apiVersionHeaders,
  isNotModified,
  materialsPayload,
} from "@/lib/open-api";

/** Materials index: each recorded material with the dossiers using it. */
export function GET(request: Request) {
  const body = JSON.stringify(materialsPayload(), null, 2);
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
