import { datasetToJson } from "@/lib/dossier-export";
import { apiJsonHeaders, apiVersionHeaders, isNotModified } from "@/lib/open-api";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";

/** The complete curated dataset: monuments, claims registry, sources, eras. */
export function GET(request: Request) {
  const body = datasetToJson();
  const versionHeaders = apiVersionHeaders(body, BASELINE_MONUMENTS.length);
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
