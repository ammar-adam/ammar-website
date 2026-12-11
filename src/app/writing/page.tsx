import type { Metadata } from "next";
import Link from "next/link";
import { ShortColorField } from "../short/ShortColorField";
import "../short/short.css";

export const metadata: Metadata = {
  title: "Writing · Ammar Adam",
  description: "Writing by Ammar Adam. Coming soon.",
};

export default function WritingPage() {
  return (
    <div className="short-page">
      <ShortColorField />
      <main className="short-content writing-content">
        <Link href="/short"><span aria-hidden="true">←</span> Ammar Adam</Link>
        <h1>Writing</h1>
        <p>Coming soon</p>
      </main>
    </div>
  );
}
