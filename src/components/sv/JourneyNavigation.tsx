"use client";

import { CHAPTERS } from "./timeline";

export function JourneyNavigation({ onNavigate }: { onNavigate: (index: number) => void }) {
  return <nav className="departure-gates" aria-label="Choose a gate">
    <div className="airport-board-columns" aria-hidden="true"><span>Gate</span><span>Destination</span><span>Terminal stop</span></div>
    {CHAPTERS.slice(1).map((room, index) =>
      <button key={room.id} type="button" className="airport-gate" aria-label={room.short}
        onClick={() => onNavigate(index + 1)}>
        <span className="airport-gate-code">{room.gate}</span>
        <span className="airport-gate-name">{room.short}</span>
        <span className="airport-gate-location">{room.label}</span>
        <span className="airport-gate-arrow" aria-hidden="true">↗</span>
      </button>)}
  </nav>;
}
