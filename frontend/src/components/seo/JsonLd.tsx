/**
 * Renders a JSON-LD structured-data block. Server component — no client JS.
 * The payload is serialised with `<` escaped to prevent breaking out of the
 * script element when data contains markup.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      // The payload is trusted, locally constructed data, escaped above.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
