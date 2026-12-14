import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Stationery } from "../short/Stationery";

export const viewport: Viewport = { themeColor: "#faf8f2" };
export const metadata: Metadata = {
  title: "Writing · Ammar Adam",
  description: "Writing by Ammar Adam. Coming soon.",
};

export default function WritingPage() {
  return (
    <Stationery>
      <div className="writing-content">
        <Link href="/short"><span aria-hidden="true">←</span> Ammar Adam</Link>
        <h1>Writing</h1>
        <p>Coming soon</p>
      </div>
    </Stationery>
  );
}
