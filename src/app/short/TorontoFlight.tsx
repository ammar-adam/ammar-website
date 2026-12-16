import { PaperPlane } from "@/components/sv/PaperPlane";

/** A single, stationary link. Only the ink and folded paper move. */
export function TorontoFlight() {
  return (
    <a className="short-airport" href="/airport?from=short#top" aria-label="To the airport — explore my 3D terminal">
      <span className="toronto-flight" aria-hidden="true">
        <svg className="flight-print" viewBox="0 0 400 250" fill="none" focusable="false">
          <defs>
            <pattern id="flight-dots" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(24)">
              <circle cx="3.5" cy="3.5" r="2.4" fill="#ff284e" />
            </pattern>
            <pattern id="flight-hatch" patternUnits="userSpaceOnUse" width="5" height="6" patternTransform="rotate(32)">
              <path d="M1 0v6" stroke="#46cfe8" strokeWidth="2" />
            </pattern>
          </defs>
          <g className="flight-burst">
            <path fill="url(#flight-dots)" d="M25 146 183 44l92-30-8 27 86-17-48 88-43 57-119 40 14-26-119 15 78-35Z" />
            <path fill="url(#flight-hatch)" d="M92 111 146 46l95-32-54 48zm142 93 123-105-13 36-48 56-31 17 5-14Z" />
          </g>
          {/* Offset rings behind the fold, with gaps between the ink plates. */}
          <g className="flight-rift">
            <path fill="#fd244d" d="m115 101 49-66 111-22 58 65-14 66-70 58-92-25-20-44-12 1Z" />
            <path fill="#260e3a" d="m127 99 39-56 103-21 55 57-12 61-69 57-80-26Z" />
            <path stroke="#ffb52e" strokeWidth="3" d="m140 92 40-41 78-20 61 45-11 58-40 40m-18 8-73-12-24-40" />
            <path fill="#0c0a22" stroke="#f22269" strokeWidth="6" d="m150 93 43-40 73-10 41 60-26 55-71 15-43-31Z" />
            <path stroke="#9131ce" strokeWidth="5" d="m163 96 32-32 69-7 28 50-21 43-57 12-30-22Z" />
            <path stroke="#f43d80" strokeWidth="2" d="m186 101 33-25 43 3 16 44-39 27-37-8Z" />
            <path stroke="#65f1ff" strokeWidth="3" d="m122 68 27-32 68-17m89 150 29-32 5-29m-181 74 24 6" />
            <path stroke="#ff4e33" strokeWidth="2" d="m99 110 34-53 21-25 123-24 31 32m23 103-13 14-3 8-39 28" />
            <path fill="#ffbc39" d="m143 54 20-24 79-12-75 20zm112 140 59-49-32 34-38 27Z" />
            <path fill="#ff2947" d="m95 92 31-44-18 32zm202-62-8-25 12 10zm28 131 18-18-5 12-11 7zm-71 48 26-10-17 12Z" />
          </g>
          <g className="flight-lines">
            <path fill="#0b0b18" d="m32 164 194-67-62 61L15 201l58-28-65 10Z" />
            <path fill="#ff2955" d="m17 178 205-77L91 159l13-9zm51 17 132-54-47 25zm27-75 119-45-59 28Z" />
            <path fill="#5cf1f4" d="m54 139 154-54-59 27 2-4zm30 59 138-54-25 16zm-82-17 131-47-41 18Z" />
            <path stroke="#ffefd6" strokeWidth="2" d="m51 176 124-47m-91-4 51-22m-27 81 53-24" />
          </g>
          <path className="flight-sparks" stroke="#ffcf56" strokeWidth="4" d="m362 24 9-21m0 30 28-13m-21 23 17-1" />
        </svg>
        <span className="paper-flight"><PaperPlane /></span>
      </span>
      <span className="airport-invite">
        To the airport
        <svg viewBox="0 0 92 42" aria-hidden="true">
          <path d="M2 26C24 43 70 38 85 6m-19 6L86 4l2 19" />
        </svg>
      </span>
    </a>
  );
}
