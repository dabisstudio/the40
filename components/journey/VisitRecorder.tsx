"use client";

// THE 40 — null-rendering visit recorder for city pages
// (story pages record through ReadingProgress instead).

import { useEffect } from "react";
import { browserStore, loadVisits, recordCityVisit, saveVisits } from "@/lib/visits";

export function VisitRecorder({ slug }: { slug: string }) {
  useEffect(() => {
    const store = browserStore();
    saveVisits(recordCityVisit(loadVisits(store), slug), store);
  }, [slug]);
  return null;
}
