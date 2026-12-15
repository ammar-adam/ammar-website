"use client";

import Image, { type StaticImageData } from "next/image";
import { PROJECT_COPY, getProjectBySlug } from "@/data/copy";
import backseat from "../../../public/BACKSEAT.png";
import rocketship from "../../../public/ROCKETSHIP-current.webp";
import venture from "../../../public/WATERLOOVG.jpg";
import techWeek from "../../../public/HTN_ORGANIZER.jpg";
import { useEffect, useRef, useState } from "react";
import { useCompactLayout } from "./useInlineStory";
import { ProjectSketch } from "./ProjectSketch";
import "./projects.css";

const covers: Record<string, StaticImageData> = {
  backseat, rocketship, "waterloo-venture": venture, "waterloo-tech-week": techWeek,
};

const cards = PROJECT_COPY.map(({ slug, name, desc }) => {
  const { shortDesc, seats } = getProjectBySlug(slug)!;
  return {
    slug, name, desc, cover: covers[slug], shortDesc,
    links: seats.flatMap(seat => seat.links ?? []),
  };
});

export function ProjectGrid() {
  const compact = useCompactLayout();
  const [pinned, setPinned] = useState<string>();
  const [preview, setPreview] = useState<string>();
  const active = preview ?? pinned ?? (compact ? undefined : cards[0].slug);
  const timer = useRef<number | undefined>(undefined);

  function cancelHover() {
    window.clearTimeout(timer.current);
  }
  useEffect(() => cancelHover, []);

  function clearPreview() {
    cancelHover();
    setPreview(undefined);
  }

  return (
    <div className="short-entries" onPointerLeave={clearPreview}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) clearPreview();
      }}>
      {cards.map(({ slug, name, desc, cover, shortDesc, links }) => {
        const id = "project-more-" + slug;
        const open = active === slug;
        return (
          <article key={slug} className="project-entry" data-short-project={slug}
            onKeyDown={event => {
              if (event.key !== "Escape") return;
              event.currentTarget.querySelector("button")?.focus({ preventScroll: true });
              clearPreview();
              if (compact) setPinned(undefined);
            }}>
            <button type="button" className="project-site" aria-controls={id}
              aria-expanded={open} data-pinned={pinned === slug}
              onPointerEnter={event => {
                if (event.pointerType !== "mouse") return;
                // Pass over a neighbouring cover on the way to a link without switching stories.
                cancelHover();
                timer.current = window.setTimeout(() => setPreview(slug), 150);
              }}
              onPointerLeave={cancelHover}
              onFocus={event => {
                if (event.currentTarget.matches(":focus-visible")) setPreview(slug);
              }}
              onClick={() => {
                clearPreview();
                if (compact && pinned === slug) {
                  setPinned(undefined);
                  return;
                }
                setPinned(slug);
                if (compact) requestAnimationFrame(() => {
                  document.getElementById(id)?.scrollIntoView({ block: "nearest" });
                });
              }}>
              <span className="portfolio-photo">
                <Image src={cover} alt="" sizes="(max-width: 420px) 44vw, 190px" />
              </span>
              <span className="project-name">{name}</span>
            </button>
            <div className="project-more" id={id} hidden={!open}>
              <ProjectSketch slug={slug} />
              <h2>{desc}</h2>
              <p>{shortDesc}</p>
              <div className="project-links">
                {links.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</a>)}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
