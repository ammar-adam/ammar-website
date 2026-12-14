"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

const tabs = ["Experience", "Projects"];

export function PortfolioTabs({ work, projects }: { work: ReactNode; projects: ReactNode }) {
  const [active, setActive] = useState(0);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["Home", "End", "ArrowRight", "ArrowLeft"].includes(event.key)) return;
    event.preventDefault();
    const index = event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - active;
    setActive(index);
    document.getElementById("profile-tab-" + index)?.focus();
  }

  return (
    <section className="short-portfolio" aria-label="Portfolio">
      <div role="tablist" aria-label="Portfolio sections">
        {tabs.map((name, index) => (
          <button type="button" role="tab" key={name} id={`profile-tab-${index}`} tabIndex={active === index ? 0 : -1}
            aria-selected={active === index} aria-controls={`profile-section-${index}`}
            onKeyDown={onKeyDown} onClick={() => setActive(index)}>
            {name}
          </button>
        ))}
      </div>
      {[work, projects].map((content, index) => (
        <div key={tabs[index]} id={`profile-section-${index}`} role="tabpanel" aria-labelledby={`profile-tab-${index}`}
          className={index === 0 ? "short-work" : "short-projects"} hidden={active !== index}>
          {content}
        </div>
      ))}
    </section>
  );
}
