import { useId } from "react";

const ink = "#101427", cream = "#fff1d2", gold = "#ffda4d", cyan = "#58d8e1", red = "#fa365f";

function Car() {
  return (
    <g transform="translate(0 3) rotate(-6 90 60)">
      <path d="M7 53h22M17 62h7M5 70h18" stroke={cyan} />
      <path d="M32 70V55l10-4 11-16q4-5 12-5h22q9 0 14 6l14 16 16 4q9 2 9 15l-9 4H41Z" fill={gold} />
      <path d="M36 63q65 9 102 1l1 7-102 1Z" fill="#ff923e" stroke="none" />
      <path d="M62 36h11v15H49l9-13ZM79 36h10q5 0 9 5l9 11-28-1Z" fill="#1d3550" />
      <path d="M54 48l8-10h6M90 38l10 11" stroke={cyan} />
      <path d="M79 54v14m6-11h7M35 58h5v5h-6" />
      <path d="M130 58q7 1 8 7h-8Z" fill={cream} />
      {[56, 116].map(x => <g key={x}>
        <circle cx={x} cy="73" r="11" fill={ink} stroke={cream} />
        <circle cx={x} cy="73" r="6" fill={cyan} />
      </g>)}
      <path d="M125 38c-23-18 12-40 35-23 14 13-4 27-24 25l-15 7Z" fill={cream} />
      <path d="M130 26h2l3-6 4 13 4-16 4 13 3-6 2 2h3" />
    </g>
  );
}

function Rocket() {
  return (
    <g transform="translate(0 -4) rotate(-34 90 50)">
      <path d="M37 26h34M50 21h9m-25 53h41" stroke={cyan} />
      <path d="M63 42q-18-5-46 8 22 10 46 8" fill={red} />
      <path d="M65 46 34 50l31 5Z" fill={gold} stroke="none" />
      <path d="M87 35Q66 10 48 23l23 21m16 21Q66 90 48 77l23-21" fill={red} />
      <path d="M69 39h-8v22h8" fill={cyan} />
      <path d="M69 37q48-17 80 13-32 30-80 13Z" fill={cream} />
      <path d="M71 58q40 7 66-3-22 19-66 7Z" fill="#79c3cd" stroke="none" />
      <path d="M128 36q12 5 21 14-9 9-21 14Z" fill={red} />
      <circle cx="105" cy="49" r="10" fill={ink} />
      <circle cx="105" cy="49" r="7" fill={cyan} />
      <path d="M102 49l3-3" stroke={cream} />
      <path d="M87 50 60 47v6Z" fill={red} />
    </g>
  );
}

function Bulb() {
  return (
    <g transform="rotate(13 90 50)">
      <path d="M90 10V4M58 24l-9-6m6 27H42m17 15-10 7m73-43 9-6m-6 27h13m-17 15 10 7" stroke={gold} strokeWidth="3" />
      <path d="M79 71c0-10-16-11-16-29a27 27 0 1 1 54 0c0 18-16 19-16 29Z" fill={gold} />
      <path d="M70 41q2-14 16-18" stroke={cream} strokeWidth="5" />
      <path d="M110 36q4 13-7 21l-6 11-8 1q21-16 21-33" fill="#ff993b" stroke="none" />
      <path d="m86 71-7-28 7 6 4-8 5 8 6-6-7 28" />
      <path d="M78 70h24l-2 13-7 7h-7l-6-7Z" fill={cream} />
      <path d="m79 77 22-3m-21 9 20-3" stroke={ink} strokeWidth="3" />
    </g>
  );
}

function Badge() {
  return (
    <g transform="rotate(-10 90 55)">
      <path d="M97 33 79 4H68l19 34Z" fill={red} />
      <path d="m83 32 25-23h14L94 37Z" fill={cyan} />
      <rect x="52" y="30" width="76" height="53" rx="5" fill={cream} />
      <path d="M53 43h74v33H53Z" fill={gold} />
      <path d="M83 36h14" strokeWidth="4" />
      <path d="m74 52-10 7 10 7m17-14 10 7-10 7m-11 3 6-19" strokeWidth="3.5" />
      <path d="M109 48v23m4-23v23m6-23v23" strokeDasharray="1 3" />
      <path d="m42 47-12-5m12 17-16 2m112-10 15-7m-14 19 10 2" stroke={gold} />
    </g>
  );
}

export function ProjectSketch({ slug }: { slug: string }) {
  const dots = useId();
  return (
    <svg className="project-sketch" viewBox="0 0 180 100" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={dots} patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(30)">
          <circle cx="2.5" cy="2.5" r="1.4" fill={red} />
        </pattern>
      </defs>
      <ellipse cx="90" cy="51" rx="57" ry="34" transform="rotate(-16 90 51)" fill={`url(#${dots})`} />
      <path d="m28 18 2 8 8 2-8 2-2 8-2-8-8-2 8-2zM151 68l2 7 7 2-7 2-2 8-2-8-7-2 7-2z" fill={cream} />
      <g fill="none" stroke={ink} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"
        style={{ filter: `drop-shadow(-1.6px -1px ${cyan}) drop-shadow(2px 2px ${red})` }}>
        {slug === "backseat" && <Car />}
        {slug === "rocketship" && <Rocket />}
        {slug === "waterloo-venture" && <Bulb />}
        {slug === "waterloo-tech-week" && <Badge />}
      </g>
    </svg>
  );
}
