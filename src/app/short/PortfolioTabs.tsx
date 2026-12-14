"use client";

import Link from "next/link";
import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { CityClocks } from "./CityClocks";

const tabs = ["Experience", "Projects"];

export function PortfolioTabs({ work, projects }: { work: ReactNode; projects: ReactNode }) {
  const [active, setActive] = useState(0);

  const [horizontal, setHorizontal] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const sync = () => setHorizontal(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["Home", "End", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(event.key)) return;
    event.preventDefault();
    const index = event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - active;
    setActive(index);
    document.getElementById("profile-tab-" + index)?.focus();
  }

  return (
    <section className="short-portfolio" aria-label="Portfolio">
      <nav className="profile-sections" aria-label="Sections">
        <div role="tablist" aria-label="Portfolio sections" aria-orientation={horizontal ? "horizontal" : "vertical"}>
          {tabs.map((name, index) => (
            <button type="button" role="tab" key={name} id={`profile-tab-${index}`} tabIndex={active === index ? 0 : -1}
              aria-selected={active === index} aria-controls={`profile-section-${index}`}
              onKeyDown={onKeyDown} onClick={() => setActive(index)}>
              {name}
            </button>
          ))}
        </div>
        <Link className="short-writing" href="/writing">Writing</Link>
      </nav>
      <CityClocks />
      {[work, projects].map((content, index) => (
        <div key={tabs[index]} id={`profile-section-${index}`} role="tabpanel" aria-labelledby={`profile-tab-${index}`}
          className={index === 0 ? "short-work" : "short-projects"} hidden={active !== index}>
          {content}
        </div>
      ))}
    </section>
  );
}
