"use client";

import Link from "next/link";
import { PaperPlane } from "./PaperPlane";
import "./journey-navigation.css";

export function JourneyHeader({ onPlay }: { onPlay?: () => void }) {
  return <header className="journey-header">
    <div className="journey-header-inner">
      <Link href="/short" className="journey-brand" aria-label="Back to Ammar’s profile">
        <PaperPlane />
        <span>Back to profile</span>
      </Link>
      <div className="journey-actions">
        {onPlay && <button className="journey-film-button" type="button" onClick={onPlay}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M3 1 15 8 3 15Z" /></svg> Play intro
        </button>}
      </div>
    </div>
  </header>;
}
