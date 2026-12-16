import { PaperPlane } from "@/components/sv/PaperPlane";

export function TorontoFlight() {
  return (
    <div className="toronto-flight">
      <svg className="flight-trail" viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true">
        <path className="trail-wide" d="M600-13C668-6 720 3 770 33C900 111 786 196 701 138C632 91 675 39 742 62S852 108 910 108" />
        <path className="trail-narrow" d="M53 144C34 63 147 7 332 112S596 211 578 98C566 26 472 57 531 106S720 125 794 125" />
      </svg>
      <a className="short-airport" href="/airport?from=short#top" aria-label="Board the paper plane to explore my 3D airport" title="Explore my 3D airport">
        <span className="paper-flight"><PaperPlane /></span>
        <svg className="paper-marks" viewBox="0 0 34 34" aria-hidden="true">
          <path d="M4 15 10 3m1 17 15-10m-9 17 12-1" />
        </svg>
        <span className="airport-invite" aria-hidden="true">
          <span className="board-mouse">click to board</span>
          <span className="board-touch">tap to board</span>
          <svg viewBox="0 0 86 55">
            <path d="M3 38c24 12 66 6 74-31m-20 9 21-12 2 21" />
          </svg>
        </span>
      </a>
    </div>
  );
}
