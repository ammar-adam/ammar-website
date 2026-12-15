"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { airportChapter } from "@/data/airportLinks";

// Old /#chapter bookmarks still open the matching stop in the airport.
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
