import type { Metadata, Viewport } from "next";
import { ShortPortfolioContent } from "@/components/sv/ShortPortfolioContent";
import { ProfileCanvas } from "./short/ProfileCanvas";
import { LegacyAirportLink } from "./short/LegacyAirportLink";

export const viewport: Viewport = { themeColor: "#090916" };
export const metadata: Metadata = {
  title: "Ammar Adam",
  description: "Ammar Adam studies CS and Finance at Waterloo. Explore his work, projects, and interactive airport.",
};

export default function HomePage() {
  return (
    <ProfileCanvas>
      <LegacyAirportLink />
      <ShortPortfolioContent />
    </ProfileCanvas>
  );
}
