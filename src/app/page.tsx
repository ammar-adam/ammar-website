import type { Viewport } from "next";
import { pageMetadata } from "./pageMetadata";
import { ShortPortfolioContent } from "@/components/sv/ShortPortfolioContent";
import { ProfileCanvas } from "./short/ProfileCanvas";
import { LegacyAirportLink } from "./short/LegacyAirportLink";

export const viewport: Viewport = { themeColor: "#090916" };
export const metadata = pageMetadata(
  "/",
  "Ammar Adam",
  "I’m Ammar Adam, a CS and Finance student at Waterloo. Explore my work, try custom voices for Waze, or walk through my 3D airport.",
);

export default function HomePage() {
  return (
    <ProfileCanvas>
      <LegacyAirportLink />
      <ShortPortfolioContent />
    </ProfileCanvas>
  );
}
