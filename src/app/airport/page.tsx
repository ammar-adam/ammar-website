import type { Metadata } from "next";
import { SpiderVerse } from "@/components/sv/SpiderVerse";

export const metadata: Metadata = {
  title: "The Airport · Ammar Adam",
  description: "Explore Ammar’s work and projects in an interactive 3D terminal.",
};

export default function AirportPage() {
  return <SpiderVerse />;
}
