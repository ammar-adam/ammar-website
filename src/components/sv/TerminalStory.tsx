"use client";

import { useId } from "react";
import { ProjectSiteLink } from "./ProfileLinks";
import { careerArrivals } from "@/data/arrivals";
import { projects } from "@/data/departures";
import { EXPERIENCE_COPY, PROJECT_COPY } from "@/data/copy";
import { trackSiteEvent } from "@/lib/siteAnalytics";
import "./manifest.css";

type StorySelection = { selected: number; onSelect: (item: number) => void };

function SceneReadout({ kind, selected, onSelect }: StorySelection & { kind: "experience" | "projects" }) {
  const headingId = useId();
  const isWork = kind === "experience";
  const entries = isWork ? EXPERIENCE_COPY : PROJECT_COPY;
  const entry = entries[selected];
  const project = isWork ? undefined : projects[selected];
  const meta = isWork ? careerArrivals[selected].origin : project?.year;
  const links = project?.seats.flatMap(seat => seat.links ?? []) ?? [];

  return <section className={`mf-scene mf-${kind}`} aria-labelledby={headingId}>
    <div className="mf-panel" data-experience-detail={isWork ? entry.slug : undefined} data-project-detail={project?.slug}>
      <div key={entry.slug} className="mf-caption" aria-live="polite" aria-atomic="true">
        <h2 id={headingId} className="mf-name">{entry.name}</h2>
        <p className="mf-role">{[entry.role, meta].filter(Boolean).join(" · ")}</p>
        <p className="mf-result">{project?.shortDesc ?? entry.desc}</p>
        {links.length > 0 && <div className="mf-links">
          {links.map(link => <ProjectSiteLink key={link.url} surface="airport" project={entry.name} link={link} />)}
        </div>}
      </div>
      <nav className="airport-item-picker" aria-label={isWork ? "Choose an experience" : "Choose a project"}>
        {entries.map((item, index) => <button type="button" key={item.slug}
          aria-label={item.name} aria-pressed={index === selected} onClick={() => onSelect(index)}>
          <span>{item.slug === "waterloo-tech-week" ? "Tech Week" : item.slug === "waterloo-venture" ? "WVG" :
            item.slug === "alpen-capital" ? "Alpen" : item.name}</span>
        </button>)}
      </nav>
    </div>
  </section>;
}

export function ExperienceStory(props: StorySelection) {
  return <SceneReadout {...props} kind="experience" />;
}

export function ProjectStory({ selected, onSelect }: StorySelection) {
  function selectProject(index: number) {
    if (selected === index) return;
    onSelect(index);
    trackSiteEvent("project_opened", { project: PROJECT_COPY[index].name, surface: "airport" });
  }
  return <SceneReadout kind="projects" selected={selected} onSelect={selectProject} />;
}
