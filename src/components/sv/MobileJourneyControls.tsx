"use client";

import { JOURNEY_STOPS } from "@/data/journeyState";
import { UI_COPY } from "@/data/copy";

export function StopControls({ index, onMove }: { index: number; onMove: (index: number) => void }) {
  const stop = JOURNEY_STOPS[index];
  const count = JOURNEY_STOPS.filter(item => item.chapter === stop.chapter).length;
  const next = JOURNEY_STOPS[index + 1];
  return <nav className="mobile-tour" data-stop={index} aria-label="Move through the airport">
    <button type="button" onClick={() => onMove(index - 1)} disabled={index === 0} aria-label="Previous stop">
      <span aria-hidden="true">←</span> Back
    </button>
    <div className="mobile-tour-position" aria-live="polite" aria-atomic="true">
      <strong>{UI_COPY.chapters[stop.chapter]}</strong>
      <span>{stop.item + 1} of {count}</span>
    </div>
    <button type="button" onClick={() => onMove(index + 1)} disabled={!next} aria-label={next?.chapter === 4 ? "Continue to boarding pass" : "Next stop"}>
      {next?.chapter === 4 ? "Gate" : "Next"} <span aria-hidden="true">→</span>
    </button>
  </nav>;
}
