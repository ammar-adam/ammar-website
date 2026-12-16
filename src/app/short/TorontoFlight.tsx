import Image from "next/image";
import city from "../../../public/art/terminal-city-v3-mobile.webp";
import aircraft from "../../../public/art/aircraft-departure.webp";

/** The terminal's skyline and departing jet sit on separate print layers. */
export function TorontoFlight() {
  return (
    <span className="toronto-flight" aria-hidden="true">
      <span className="flight-city">
        <Image src={city} alt="" sizes="(max-width: 760px) 325px, 480px" loading="eager" />
      </span>
      <svg className="flight-ink" viewBox="0 0 440 220" fill="none" focusable="false">
        <path fill="#50d7f1" d="M-19 127 221 55 79 101Z M44 85l94-24-115 35Z M201 218l258-85-83 32Z" />
        <path fill="#f52a57" d="m58 75 230-64-158 50zM-30 175l201-70-141 54zm40 24 83-31-27 14zm268-6 169-54-63 24Z" />
        <path stroke="#fff3cd" strokeWidth="1.6" d="m-18 146 136-48m-90 30 56-19m206 76 111-36M10 172l114-44" />
      </svg>
      <span className="flight-jet">
        <Image src={aircraft} alt="" sizes="(max-width: 760px) 245px, 320px" loading="eager" />
      </span>
    </span>
  );
}
