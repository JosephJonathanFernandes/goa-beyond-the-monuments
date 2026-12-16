/**
 * Copy text to the clipboard with graceful fallbacks. Returns true when the
 * value was handed to the clipboard. Works when the async Clipboard API is
 * unavailable (older browsers, insecure or unfocused contexts).
 */
export async function copyText(value: string): Promise<boolean> {
  try {
    if (!navigator.clipboard || !window.isSecureContext) {
      throw new Error("Clipboard API unavailable");
    }
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Fall through to the legacy path below.
  }

  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}

/** Trigger a client-side file download from a text payload. */
export function downloadTextFile(
  filename: string,
  contents: string,
  mimeType = "text/plain"
): void {
  const blob = new Blob([contents], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
