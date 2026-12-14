/** The folded note at the end of the route, also used to fly back home. */
export function PaperPlane() {
  return (
    <svg className="paper-plane" viewBox="0 0 60 44" aria-hidden="true" focusable="false">
      <g className="paper-speed" opacity="0" strokeLinecap="round" strokeWidth="2" fill="none">
        <path d="M-2 29 -31 40M7 39l-17 9" stroke="#5be0e4" />
        <path d="m-8 38-43 17M-6 23l-10 4" stroke="#ff315c" />
      </g>
      <g strokeWidth="1.7" strokeLinejoin="round">
        <path className="paper-cyan" d="M2 10 54 1 23 38 19 22Z" fill="#55dfeb" stroke="#55dfeb" />
        <path className="paper-red" d="M6 14 58 5 27 42 23 26Z" fill="#ff355e" stroke="#ff355e"/>
        <g stroke="#11132a">
          <path d="M4 12 56 3 25 40 21 24Z" fill="#fff4d4"/>
          <path d="M21 24 56 3 15 19 14 31 22 27Z" fill="#83c8d6"/>
          <path d="M14 31 21 24 22 27Z" fill="#182337" />
          <path d="M25 39 29 30 53 6Z" fill="#ffca54" stroke="none"/>
        </g>
      </g>
    </svg>
  );
}
