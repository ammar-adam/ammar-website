"use client";

import Image from "next/image";
import { useState } from "react";
import { PROJECT_COPY } from "@/data/copy";
import { getProjectBySlug } from "@/data/departures";

const cards = PROJECT_COPY.map(({ slug, name, desc }) => {
  const { screenshot, shortDesc, seats } = getProjectBySlug(slug)!;
  return {
    slug, name: slug === "waterloo-tech-week" ? "Waterloo Tech Week" : name, desc,
    screenshot, shortDesc, links: seats.flatMap(seat => seat.links ?? []),
  };
});

// Each pair shares a full-width reading area, even on a phone.
function ProjectPair({ projects }: { projects: typeof cards }) {
  const [selected, setSelected] = useState<string>();
  return (
    <div className="project-pair" onKeyDown={event => {
      if (event.key === "Escape" && selected) {
        document.getElementById("project-" + selected)?.focus({ preventScroll: true });
        setSelected(undefined);
      }
    }}>
      {projects.map(({ slug, name, desc, screenshot, shortDesc, links }, index) => {
        const open = selected === slug;
        return (
          <div key={slug} data-short-project={slug} className="project-entry">
            <button type="button" className="project-site" id={`project-${slug}`}
              style={{ gridColumn: index + 1 }} onClick={() => setSelected(open ? undefined : slug)}
              aria-expanded={open} aria-controls={`project-more-${slug}`}>
              <span className="portfolio-photo">
                <Image src={screenshot} alt="" fill sizes="(max-width: 760px) 45vw, 360px" />
              </span>
              <span className="project-name">{name}
                <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="project-desc">{desc}</span>
            </button>
            <div id={`project-more-${slug}`} className="inline-reveal project-more" data-show={open} inert={!open}>
              <div>
                <p>{shortDesc}</p>
                <div className="project-links">
                  {links.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</a>)}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ProjectGrid() {
  return (
    <div className="short-entries">
      {cards.map((card, i) => i % 2 === 0 && <ProjectPair key={card.slug} projects={cards.slice(i, i + 2)} />)}
    </div>
  );
}
