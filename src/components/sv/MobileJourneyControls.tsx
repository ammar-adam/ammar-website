"use client";

import { CHAPTERS } from "./timeline";
import { EXPERIENCE_COPY, PROJECT_COPY } from "@/data/copy";

type RoomControls = {
  chapter: number;
  selected: number;
  onSelect: (index: number) => void;
  onNavigate: (index: number) => void;
  onBoard: () => void;
};

export function StopControls({ chapter, selected, onSelect, onNavigate, onBoard }: RoomControls) {
  const room = CHAPTERS[chapter];
  const items = chapter === 1 ? EXPERIENCE_COPY : chapter === 2 ? PROJECT_COPY : [];
  const last = chapter === CHAPTERS.length - 1;
  return <>
    {items.length > 0 && <nav className="airport-item-picker" aria-label={chapter === 1 ? "Choose an experience" : "Choose a project"}>
      <span className="airport-picker-title">{chapter === 1 ? "Experience" : "Projects"}</span>
      <div className="airport-picker-list">
        {items.map((item, index) => <button key={item.slug} type="button" onClick={() => onSelect(index)}
          aria-pressed={index === selected}>
          <span>{item.name}</span>
        </button>)}
      </div>
    </nav>}
    <nav className="mobile-tour" aria-label="Move between rooms">
      <button type="button" onClick={chapter === 1 ? onBoard : () => onNavigate(chapter - 1)}
        aria-label={chapter === 1 ? "Back to departures board" : "Previous room"}>
        <span aria-hidden="true">←</span> Back
      </button>
      <div className="mobile-tour-position" aria-live="polite" aria-atomic="true">
        <strong>{room.short}</strong><span>Gate {room.gate} · {room.label}</span>
      </div>
      <button type="button" onClick={last ? onBoard : () => onNavigate(chapter + 1)}
        aria-label={last ? "Return to departures board" : "Next room"}>
        {last ? "Gates" : "Next room"} <span aria-hidden="true">→</span>
      </button>
    </nav>
  </>;
}
