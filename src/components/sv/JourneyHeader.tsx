"use client";

import Link from "next/link";
import "./journey-navigation.css";

export function JourneyHeader({ onPlay }: { onPlay?: () => void }) {
  return <header className="journey-header">
    <div className="journey-header-inner">
      <Link href="/short" className="journey-brand" aria-label="Short profile">
        <span className="journey-monogram" aria-hidden="true">a<span>/</span>a</span>
        <span>Short profile</span>
      </Link>
      <div className="journey-actions">
        {onPlay && <button className="journey-film-button" type="button" onClick={onPlay}>
          <span aria-hidden="true">▷</span> Play intro
        </button>}
      </div>
    </div>
  </header>;
}
