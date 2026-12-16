"use client";

import { useEffect } from "react";
import { recordRecent } from "@/lib/library";

/** Records a dossier visit in the personal library (recents). */
export function RecordVisit({ slug }: { slug: string }) {
  useEffect(() => {
    recordRecent(slug);
  }, [slug]);
  return null;
}
