import type { Metadata } from "next";
import ShortPortfolio from "./ShortPortfolio";
import { LegacyAirportLink } from "./LegacyAirportLink";
import "./short.css";

export const metadata: Metadata = {
  title: "Ammar Adam",
  description: "CS and Finance at Waterloo. Selected work, projects, and writing by Ammar Adam.",
};

export default function ShortPage() {
  return (
    <>
      <LegacyAirportLink />
      <ShortPortfolio />
    </>
  );
}
