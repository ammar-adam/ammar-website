import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ProfileCanvas } from "../short/ProfileCanvas";
import { TorontoFlight } from "../short/TorontoFlight";

export const viewport: Viewport = { themeColor: "#090916" };
export const metadata: Metadata = {
  title: "Writing · Ammar Adam",
  description: "Writing by Ammar Adam. Coming soon.",
};

export default function WritingPage() {
  return (
    <ProfileCanvas>
      <div className="writing-content">
        <TorontoFlight />
        <Link href="/short"><span aria-hidden="true">←</span> Ammar Adam</Link>
        <h1>Writing</h1>
        <p>Coming soon</p>
      </div>
    </ProfileCanvas>
  );
}
