"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { airportChapter } from "@/data/airportLinks";

// Browsers carry the fragment from old /#chapter bookmarks through the /short redirect.
export function LegacyAirportLink() {
  const router = useRouter();
  useEffect(() => {
    const followBookmark = () => {
      const chapter = airportChapter(window.location.hash);
      if (chapter) router.replace(`/airport${window.location.search}#${chapter}`);
    };
    followBookmark();
    window.addEventListener("hashchange", followBookmark);
    return () => window.removeEventListener("hashchange", followBookmark);
  }, [router]);
  return null;
}
