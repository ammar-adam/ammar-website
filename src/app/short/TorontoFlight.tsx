/** A small two-ink skyline drawn for the link into the terminal. */
export function TorontoFlight() {
  return (
    <svg className="toronto-flight" viewBox="0 0 420 222" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="sky-dots" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(30)">
          <circle cx="2.5" cy="2.5" r="1.65" fill="#fa465d" />
        </pattern>
        <pattern id="office-lights" width="7" height="8" patternUnits="userSpaceOnUse">
          <path d="M1 1h3v3H1z" fill="#89d4d9" opacity=".75" />
        </pattern>
        <g id="cn" strokeLinejoin="round">
          <path d="M135 194 148 79 151 51 154 79 169 194Z" fill="#17283d" />
          <path d="m136 194 13-98-4 98m10 0-2-97 15 98" fill="#779da8" strokeWidth="1.3" />
          <path d="M150 56V31h2v25l3 23h-8z" fill="#ede5cf" strokeWidth="1" />
          <path d="M151 33V6" strokeWidth="1.6" />
          <path d="M146 58h10v6h-10zM131 81q19-8 40 0v8l-11 9h-17l-12-9z" fill="#162437" />
          <path d="M131 85h40m-38 5h36m-31 4h26M148 52h6" fill="none" strokeWidth="1.5" />
          <path d="M136 81h30" stroke="#ffbf68" strokeWidth="3" strokeDasharray="2 2" />
        </g>
        <clipPath id="jet-bands">
          <path d="M-15-29h245v8H-15zM-15-5h245v6H-15zM-15 9h245v3H-15zM-15 22h245v8H-15z"/>
        </clipPath>
        <g id="jet" strokeLinejoin="round" strokeWidth="2">
          <path d="M113-4 54-35l-13-1 34 34m-53 3L4-33l12 1L53 0" />
          <path d="M5 0 28-6l141-3q15 0 21 6 7 2 8 7c-3 6-22 7-40 7H57Q31 8 5 0Z" />
          <path d="M14 2 0 12h12L44 4M130 4 47 42l-14-1L89 4" />
        </g>
      </defs>
      <circle cx="164" cy="125" r="79" fill="url(#sky-dots)" />
      <g strokeLinecap="round" fill="none">
        <path d="M31 152 128 112M5 174l86-36m99-58L334 23M49 137l61-24" stroke="#ef3a62" strokeWidth="2.5" />
        <path d="M27 164 122 123m65-36 74-31M43 168l63-28m70-44 124-49" stroke="#7bdae0" strokeWidth="1.4" />
        <path d="m50 61 4 11 11 1-10 4-1 11-4-10-10-2 10-4zM332 108l3 7 7 1-7 2-3 9-2-8-7-2 7-2z" fill="#ffdf77" />
        <path d="m363 77 9 8m-10 1 8-10M83 39l7 6m-7 1 8-9" stroke="#83ddda" strokeWidth="2" />
      </g>
      <g stroke="#77afba" strokeWidth="1.6" fill="#101626" strokeLinejoin="round">
        <path d="M24 192h16v-25h20v-15h20v-38l22-8v47h11v-18h18v57m37 1v-54h17v-13h13V99h23v18h11v-10h27v33h13v-20l20-12v55h18v-26h15v21h22v-13h15v32h19v15z" />
        <path d="M80 114h15v77H80zm34 25h16v52h-16zm84-36h19v83h-19zm36 8h21v58h-21zm41 11 14-9v68h-14zm36 19h12v44h-12zm38 7h11v41h-11z" fill="url(#office-lights)" stroke="none" />
        <path d="M42 175h12m-12 6h12m-12 6h12m11-29h9m-9 6h9m-9 6h9m-9 6h9m-9 6h9m9-74-1-15m133 6V81m-7 18V88m43 20v-6h-16v6m46 6v-8m7 5V93m43 76h12m-12 6h12m-12 6h12" />
        <path d="M96 194v-37h16v13h19v24m38 0v-45h22v45m101 0v-26h10v26" fill="#131d31" />
        <use href="#cn" stroke="#f33863" transform="translate(3 2)" />
        <use href="#cn" stroke="#d6ece4" />
        <circle cx="151" cy="6" r="2" fill="#ff4464" stroke="none" />
        <path d="M190 186q14-32 55-33 40-1 58 33v8H190z" fill="#132139" stroke="#eee5ce" />
        <path d="M198 180q49-11 100 0m-88-3q12-20 32-23m-16 21q8-17 19-21m3 21-1-21m27 22q-9-20-26-22m40 23q-15-19-35-23M190 186h113" fill="none" />
        <path d="M24 194h366m-316 6h88m47 1h148m-236 5 92 1m-54 7h30m71-7h39" strokeWidth="2" />
        <path d="M52 195h63m82-5h96m19-17h9m-9 7h9m-9 7h9" stroke="#ffc765" strokeDasharray="4 4" />
      </g>
      <g transform="translate(243 89) rotate(-23) scale(.83)">
        <g className="flight-jet">
          <use href="#jet" className="paper-red" fill="#ff315c" stroke="#ff315c" transform="translate(1 5)" />
          <use href="#jet" className="paper-cyan" fill="#58d8e1" stroke="#58d8e1" transform="translate(-3 -2)" />
          <use href="#jet" fill="#fff1d2" stroke="#0a0d1e" />
          <path d="M8-31h7L43-7H23Z" fill="#ed3559" />
          <path d="M27 0h141" stroke="#142036" strokeWidth="3" strokeDasharray="2.5 3" />
          <path d="m174-5 12 1 5 4h-15zM49-2h4v6h-4zm113-3h4v9h-4z" fill="#142036" />
          <path d="m95 14 13-6 15 1q6 6 0 15l-20-2-7-4Z" fill="#ffedcd" stroke="#101427" strokeWidth="2" />
          <ellipse cx="123" cy="16" rx="4" ry="7" fill="#142036" />
          <g className="ink-break" opacity="0">
            <g clipPath="url(#jet-bands)">
              <use href="#jet" fill="#36f1ed" stroke="#36f1ed" transform="translate(16 -3)" />
              <use href="#jet" fill="#ff245e" stroke="#ff245e" transform="translate(-19 0)" />
              <use href="#jet" fill="#fff1d2" stroke="#0a0d1e" />
            </g>
            <path d="M-51-9H27M-28-14H7M91 13h78" stroke="#ff2761" strokeWidth="3" />
            <path d="M-14 6H50M-70 9H-6M147-17h40" stroke="#5ae4ef" strokeWidth="2" />
          </g>
        </g>
      </g>
    </svg>
  );
}
