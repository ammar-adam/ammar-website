"use client";

import Link from "next/link";
import { useRef, type MouseEvent } from "react";

type RoomControls = {
  chapter: number;
  onNavigate: (index: number) => void;
};

const stops = ["Work", "Projects", "About me", "Contact"];

export function StopControls({ chapter, onNavigate }: RoomControls) {
  const lastAdvance = useRef(-Infinity);
  const touch = useRef(false);
  const atGate = chapter === stops.length;

  function advance(event: MouseEvent) {
    // Next becomes Exit in the same spot. Ignore the second tap of a double tap.
    if (touch.current && event.detail > 0) {
      const now = performance.now();
      if (now - lastAdvance.current < 320) {
        event.preventDefault();
        return;
      }
      lastAdvance.current = now;
    }
    if (!atGate) onNavigate(chapter + 1);
  }

  return (
    <nav className="mobile-tour" aria-label="Airport route"
      onPointerDown={event => { touch.current = event.pointerType === "touch"; }}>
      <div className="tour-stops">
        {stops.map((name, i) => (
          <button className="tour-stop" type="button" key={name}
            aria-current={chapter === i + 1 ? "step" : undefined}
            onClick={() => { lastAdvance.current = -Infinity; onNavigate(i + 1); }}>
            <span className="tour-marker" aria-hidden="true" />
            {name}
          </button>
        ))}
      </div>
      {atGate
        ? <Link className="tour-next" href="/" onClick={advance} aria-label="Back to short profile">Exit <span aria-hidden="true">↗</span></Link>
        : <button className="tour-next" type="button" onClick={advance}
            aria-label={`Next: ${stops[chapter]}`}>Next <span aria-hidden="true">→</span></button>}
    </nav>
  );
}
