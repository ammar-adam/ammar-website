"use client";

import { useCallback, useId, useRef, useState, useSyncExternalStore } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { FilmTitle } from "./FilmTitle";
import { careerArrivals, getArrivalBySlug } from "@/data/arrivals";
import { projects } from "@/data/departures";
import { INTRO_COPY, EXPERIENCE_COPY, PROJECT_COPY, UI_COPY } from "@/data/copy";
import "./manifest.css";

const BEATS = [0, .055, .175, .24];

export function SpokenIntro({ t, reduced }: { t: MotionValue<number>; reduced: boolean }) {
  const subscribe = useCallback((update: () => void) => t.on("change", update), [t]);
  const read = useCallback(() => Math.min(INTRO_COPY.length - 1, BEATS.slice(1, -1).filter(cut => t.get() >= cut).length), [t]);
  const beat = useSyncExternalStore(subscribe, read, () => 0);
  return <IntroBeat key={beat} t={t} beat={beat} reduced={reduced} />;
}

function IntroBeat({ t, beat, reduced }: { t: MotionValue<number>; beat: number; reduced: boolean }) {
  const voice = INTRO_COPY[beat];
  const local = useTransform(t, [BEATS[beat], BEATS[beat + 1]], [0, 1]);
  const opacity = useTransform(local, [0, .07, .85, 1], [beat === 0 || reduced ? 1 : .15, 1, 1, reduced ? 1 : .1]);
  const y = useTransform(local, [0, 1], [0, 0]);
  return <motion.section className={`tj-intro tj-intro-${beat === 2 ? 3 : beat}`} data-intro-beat={beat} style={{ opacity, y }} aria-label="Introduction">
    {voice.pre && <p className="tj-voice-lead">{voice.pre}</p>}
    {voice.lines.length > 0 && <h2><FilmTitle words={voice.lines} /></h2>}
    <p className="tj-voice-aside">{voice.aside}</p>
  </motion.section>;
}

type StorySelection = { selected: number; onSelect: (item: number) => void };
type DetailContent = {
  name: string;
  location?: string;
  fullRole?: string;
  dates?: string;
  result?: string;
  body?: string;
  links: { label: string; url: string }[];
};

function SceneReadout({ kind, role, result, detail, slug, onSelect }: {
  onSelect: (item: number) => void; kind: "experience" | "project";
  role: string; result?: string; detail: DetailContent; slug: string;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const entries = kind === "experience" ? EXPERIENCE_COPY : PROJECT_COPY;
  const section = kind === "experience" ? "experience" : "projects";
  const detailId = useId();
  const headingId = useId();

  return <section className={`mf-scene mf-${section}`} aria-labelledby={headingId}>
    <div className="mf-panel" data-experience-detail={kind === "experience" ? slug : undefined} data-project-detail={kind === "project" ? slug : undefined}
      onKeyDown={event => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        button.current?.focus({ preventScroll: true });
      }}>
      <div className="mf-caption">
        <div className="mf-title-line">
          <h2 id={headingId} className="mf-name">{detail.name}</h2>
          <button type="button" ref={button} className="mf-details-button" aria-expanded={open} aria-controls={detailId} onClick={() => setOpen(!open)}>
            {open ? UI_COPY.close : UI_COPY.details}
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
        <p className="mf-role">{[open && detail.fullRole ? detail.fullRole : role, detail.dates, detail.location].filter(Boolean).join(" · ")}</p>
        {!open && result && <p className="mf-result">{result}</p>}
        <div id={detailId} hidden={!open} className="mf-more">
          {detail.result && <p>{detail.result}</p>}
          {detail.body && <p>{detail.body}</p>}
          <div className="mf-links">
            {detail.links.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</a>)}
          </div>
        </div>
      </div>
      <nav className="airport-item-picker" aria-label={kind === "experience" ? "Choose an experience" : "Choose a project"}>
        {entries.map((entry, index) => <button type="button" key={entry.slug}
          aria-label={entry.name} aria-pressed={entry.slug === slug} onClick={() => {
            if (entry.slug === slug) return;
            setOpen(false);
            onSelect(index);
          }}>
          {entry.slug === "waterloo-tech-week" ? "Tech Week" : entry.slug === "waterloo-venture" ? "WVG" :
            entry.slug === "alpen-capital" ? "Alpen" : entry.name}
        </button>)}
      </nav>
    </div>
  </section>;
}

export function ExperienceStory({ selected, onSelect }: StorySelection) {
  const current = careerArrivals[selected];
  const copy = EXPERIENCE_COPY.find(item => item.slug === current.slug)!;
  return <SceneReadout
    onSelect={onSelect}
    kind="experience"
    role={copy.role}
    result={copy.filmDesc ?? copy.desc}
    slug={current.slug}
    detail={{
      name: copy.name,
      location: current.origin,
      fullRole: current.detailTitle,
      result: current.impact,
      body: current.details,
      links: [...(current.fromUrl ? [{ label: UI_COPY.company, url: current.fromUrl }] : []), ...(current.links ?? [])],
    }}
  />;
}

export function ProjectStory({ selected, onSelect }: StorySelection) {
  const current = projects[selected];
  const copy = PROJECT_COPY.find(item => item.slug === current.slug)!;
  const community = getArrivalBySlug(current.slug === "waterloo-tech-week" ? "hack-the-north" : current.slug);
  return <SceneReadout
    onSelect={onSelect}
    kind="project"
    role={copy.role}
    result={copy.filmDesc ?? copy.desc}
    slug={current.slug}
    detail={{
      name: current.slug === "waterloo-tech-week" ? "Waterloo Tech Week" : copy.name,
      location: community?.origin,
      result: community?.impact ?? current.routeName,
      body: community?.details ?? current.shortDesc,
      dates: current.year || undefined,
      links: current.seats.flatMap(seat => seat.links ?? []),
    }}
  />;
}
