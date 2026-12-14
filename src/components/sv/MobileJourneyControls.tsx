"use client";

import Link from "next/link";

type RoomControls = {
  chapter: number;
  onNavigate: (index: number) => void;
};

const stops = ["Work", "Projects", "About me", "Contact"];

export function StopControls({ chapter, onNavigate }: RoomControls) {
  return (
    <nav className="mobile-tour" aria-label="Airport route">
      <div className="tour-stops">
        {stops.map((name, i) => (
          <button className="tour-stop" type="button" key={name}
            aria-current={chapter === i + 1 ? "step" : undefined}
            onClick={() => onNavigate(i + 1)}>
            <span className="tour-marker" aria-hidden="true" />
            {name}
          </button>
        ))}
      </div>
      {chapter === stops.length
        ? <Link className="tour-next" href="/short" aria-label="Back to short profile">Exit <span aria-hidden="true">↗</span></Link>
        : <button className="tour-next" type="button" onClick={() => onNavigate(chapter + 1)}
            aria-label={`Next: ${stops[chapter]}`}>Next <span aria-hidden="true">→</span></button>}
    </nav>
  );
}
