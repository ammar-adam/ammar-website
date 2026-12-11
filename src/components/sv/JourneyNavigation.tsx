"use client";

import { CHAPTERS } from "./timeline";

const destinations = CHAPTERS.slice(1);

export function JourneyNavigation({ chapter, onNavigate }: { chapter: number; onNavigate: (index: number) => void }) {
  return <nav className="journey-navigation" aria-label="Airport chapters">
    <div className="journey-rail">
      {destinations.map((item, index) => <button key={item.id} type="button"
        aria-current={chapter === index + 1 ? "location" : undefined}
        onClick={() => onNavigate(index + 1)}>{item.short}</button>)}
    </div>
    <select aria-label="Jump to chapter" value={chapter} onChange={event => onNavigate(Number(event.target.value))}>
      {chapter === 0 && <option value={0}>Chapters</option>}
      {destinations.map((item, index) => <option key={item.id} value={index + 1}>{item.short}</option>)}
    </select>
  </nav>;
}
