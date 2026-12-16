import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageMasthead } from "@/components/ui/PageMasthead";

export const metadata: Metadata = {
  title: "Offline",
  description: "You are offline. The heritage atlas works offline once pages have been visited.",
  alternates: { canonical: "/offline" },
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div>
      <PageMasthead
        index="—"
        eyebrow="Connection lost · The archive rests"
        title="You are offline"
        description="Pages you have already visited — and anything in your library — remain available without a connection. Reconnect to fetch the latest verified records."
        meta={["Visited pages cached", "Library stays on this device", "Syncs on reconnect"]}
      />
      <div className="bg-ivory py-14">
        <Container className="flex flex-col gap-8">
          <div className="border border-hairline bg-paper p-8 text-center">
            <p className="font-serif text-2xl font-semibold text-ink">
              The record waits for your return.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="border border-forest bg-forest px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-forest-deep"
              >
                Go to the frontispiece
              </Link>
              <Link
                href="/library"
                className="border border-hairline bg-ivory px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest"
              >
                Open your library
              </Link>
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
}
