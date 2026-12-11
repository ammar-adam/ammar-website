"use client";

import Link from "next/link";
import { JourneyNavigation } from "./JourneyNavigation";
import "./journey-navigation.css";

export function JourneyHeader({ chapter, onNavigate }: { chapter: number; onNavigate: (index: number) => void }) {
  return <header className="journey-header">
    <div className="journey-header-inner">
      <Link href="/short" className="journey-brand">
        <span className="journey-monogram" aria-hidden="true">a<span>/</span>a</span>
        <span>Short profile</span>
      </Link>
      <JourneyNavigation chapter={chapter} onNavigate={onNavigate} />
      {chapter !== 0 && <button className="journey-film-button" type="button" onClick={() => onNavigate(0)}>
        <span aria-hidden="true">▷</span> Play intro
      </button>}
    </div>
  </header>;
}
