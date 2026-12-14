import type { ReactNode } from "react";
import { CityMuralBackground } from "@/components/sv/CityMuralBackground";
import "./short.css";

export function ProfileCanvas({ children }: { children: ReactNode }) {
  return (
    <div className="short-page">
      <CityMuralBackground className="short-wall" />
      <main className="short-content">{children}</main>
    </div>
  );
}
