import type { Metadata, Viewport } from "next";
import { ShortPortfolioContent } from "@/components/sv/ShortPortfolioContent";
import { ProfileCanvas } from "./ProfileCanvas";
import { LegacyAirportLink } from "./LegacyAirportLink";

export const viewport: Viewport = { themeColor: "#090916" };
export const metadata: Metadata = {
  title: "Ammar Adam",
  description: "Ammar Adam studies CS and Finance at Waterloo. Explore his work, projects, and interactive airport.",
};

export default function ShortPage() {
  return (
    <ProfileCanvas>
      <LegacyAirportLink />
      <ShortPortfolioContent />
    </ProfileCanvas>
  );
}
