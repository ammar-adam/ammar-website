"use client";

import { JourneyNavigation } from "./JourneyNavigation";
import { JourneyHeader } from "./JourneyHeader";
import "./departure-directory.css";

export function DepartureDirectory({ onNavigate }: { onNavigate: (index: number) => void }) {
  return <section className="departure-directory" aria-labelledby="departure-board-title">
    <JourneyHeader onPlay={() => onNavigate(0)} />
    <div className="departure-board">
      <header className="airport-board-heading">
        <div className="airport-board-station"><span className="airport-station-mark" aria-hidden="true">✈</span> AFA International</div>
        <h1 id="departure-board-title" tabIndex={-1}>Departures</h1>
      </header>
      <JourneyNavigation onNavigate={onNavigate} />
      <footer className="airport-board-footer"><span>YKF</span> Waterloo, Canada</footer>
    </div>
  </section>;
}
