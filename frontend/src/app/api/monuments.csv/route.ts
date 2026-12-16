import { monumentsToCsv } from "@/lib/dossier-export";
import { apiCsvHeaders, apiVersionHeaders, isNotModified } from "@/lib/open-api";
import { BASELINE_MONUMENTS } from "@/lib/heritage-data";

/** One row per monument: summary fields, coordinates, and record counts. */
export function GET(request: Request) {
  const body = monumentsToCsv();
  const versionHeaders = apiVersionHeaders(body, BASELINE_MONUMENTS.length);
  if (isNotModified(request, versionHeaders)) {
    return new Response(null, {
      status: 304,
      headers: { ...versionHeaders, ...apiCsvHeaders() },
    });
  }
  return new Response(body, {
    headers: { ...versionHeaders, ...apiCsvHeaders() },
  });
}
