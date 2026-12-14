"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";

const tabs = ["Experience", "Projects", "Writing"];

export function PortfolioTabs({ work, projects, writing }: { work: ReactNode; projects: ReactNode; writing: ReactNode }) {
  const pathname = usePathname();
  const [section, setSection] = useState(0);
  const active = pathname === "/writing" ? 2 : section;
  const [horizontal, setHorizontal] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const sync = () => setHorizontal(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  function select(index: number) {
    const path = index === 2 ? "/writing" : "/short";
    if (path !== pathname) window.history.replaceState(null, "", path);
    if (index !== 2) setSection(index);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["Home", "End", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : 1;
    const index = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (active + step + tabs.length) % tabs.length;
    select(index);
    document.getElementById("profile-tab-" + index)?.focus();
  }

  return (
    <section className="short-portfolio" aria-label="Portfolio">
      <nav className="profile-sections" aria-label="Sections">
        <div role="tablist" aria-label="Portfolio sections" aria-orientation={horizontal ? "horizontal" : "vertical"}>
          {tabs.map((name, index) => (
            <button type="button" role="tab" key={name} id={`profile-tab-${index}`} tabIndex={active === index ? 0 : -1}
              aria-selected={active === index} aria-controls={`profile-section-${index}`}
              onKeyDown={onKeyDown} onClick={() => select(index)}>
              {name}
            </button>
          ))}
        </div>
      </nav>
      {[work, projects, writing].map((content, index) => (
        <div key={tabs[index]} id={`profile-section-${index}`} role="tabpanel" aria-labelledby={`profile-tab-${index}`}
          className={["short-work", "short-projects", "short-writing"][index]} hidden={active !== index}>
          {content}
        </div>
      ))}
    </section>
  );
}
