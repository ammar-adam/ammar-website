"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type KeyboardEvent, type ReactNode } from "react";

const tabs = ["Experience", "Projects", "Writing"];

export function PortfolioTabs({ work, projects, writing }: { work: ReactNode; projects: ReactNode; writing: ReactNode }) {
  const pathname = usePathname();
  const [section, setSection] = useState(0);
  const active = pathname === "/writing" ? 2 : section;
  // Only render the active panel on first paint. Wide layouts keep all panels
  // mounted after hydration so a pinned selection survives a tab switch.
  const [horizontal, setHorizontal] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const sync = () => setHorizontal(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const select = useCallback((index: number) => {
    const path = index === 2 ? "/writing" : "/";
    if (path !== pathname) window.history.replaceState(null, "", path);
    if (index !== 2) setSection(index);
  }, [pathname]);

  useEffect(() => {
    if (!horizontal) return;
    // A story can collapse between two swipes. Keep the gesture available
    // across the profile even if the tabs have moved under the visitor's thumb.
    let start: { x: number; y: number } | undefined;
    function cancel() { start = undefined; }
    function startSwipe(event: TouchEvent) {
      cancel();
      if (event.touches.length !== 1 || event.defaultPrevented) return;
      const target = event.target;
      // After collapse a link may now be under the same finger. The distance
      // threshold below keeps taps native, including taps on the airport art.
      if (!(target instanceof Element) || !target.closest(".short-page")) return;
      if (window.getSelection()?.isCollapsed === false) return;
      const { clientX: x, clientY: y } = event.touches[0];
      if (x > 24 && x < window.innerWidth - 24) start = { x, y };
    }
    function endSwipe(event: TouchEvent) {
      const from = start;
      cancel();
      if (!from || event.touches.length || !event.changedTouches.length || event.defaultPrevented) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
      const next = active - Math.sign(dx);
      if (next >= 0 && next < tabs.length) select(next);
    }
    document.addEventListener("touchstart", startSwipe, { passive: true });
    document.addEventListener("touchend", endSwipe, { passive: true });
    document.addEventListener("touchcancel", cancel);
    return () => {
      document.removeEventListener("touchstart", startSwipe);
      document.removeEventListener("touchend", endSwipe);
      document.removeEventListener("touchcancel", cancel);
    };
  }, [active, horizontal, select]);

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
        <div role="tablist" aria-label="Portfolio sections" data-index={active} aria-orientation={horizontal ? "horizontal" : "vertical"}>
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
          {(!horizontal || active === index) && content}
        </div>
      ))}
    </section>
  );
}
