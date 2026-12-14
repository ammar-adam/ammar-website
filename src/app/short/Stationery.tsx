import { Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import "./short.css";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
});

export function Stationery({ children }: { children: ReactNode }) {
  return (
    <div className={`short-page ${display.variable}`}>
      <main className="short-content">{children}</main>
    </div>
  );
}
