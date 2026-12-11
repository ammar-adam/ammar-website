import type { Metadata } from "next";
import ShortPortfolio from "./ShortPortfolio";
import { LegacyAirportLink } from "./LegacyAirportLink";
import "./short.css";

export const metadata: Metadata = {
  title: "Ammar Adam",
  description: "Ammar Adam studies CS and Finance at Waterloo. Explore his work, projects, and interactive airport.",
};

export default function ShortPage() {
  return (
    <>
      <LegacyAirportLink />
      <ShortPortfolio />
    </>
  );
}
