import { pageMetadata } from "../pageMetadata";
import { SpiderVerse } from "@/components/sv/SpiderVerse";

export const metadata = pageMetadata(
  "/airport",
  "The Airport · Ammar Adam",
  "Explore Ammar’s work and projects in an interactive 3D terminal.",
);

export default function AirportPage() {
  return <SpiderVerse />;
}
