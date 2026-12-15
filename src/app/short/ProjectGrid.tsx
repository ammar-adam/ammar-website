"use client";

import Image, { type StaticImageData } from "next/image";
import { PROJECT_COPY, getProjectBySlug } from "@/data/copy";
import backseat from "../../../public/BACKSEAT.png";
import rocketship from "../../../public/ROCKETSHIP-current.webp";
import venture from "../../../public/WATERLOOVG.jpg";
import techWeek from "../../../public/HTN_ORGANIZER.jpg";
import { useCompactLayout, useInlineStory } from "./useInlineStory";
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
  const stories = useInlineStory(compact, compact ? undefined : cards[0].slug);

  return (
    <div className="short-entries" {...stories.container}>
      {cards.map(({ slug, name, desc, cover, shortDesc, links }) => {
        const id = "project-more-" + slug;
        const { open, trigger, onKeyDown, ref } = stories.item(slug);
        return (
          <article key={slug} className="project-entry" data-short-project={slug} onKeyDown={onKeyDown}>
            <button type="button" className="project-site" aria-controls={id} {...trigger}>
              <span className="portfolio-photo">
                <Image src={cover} alt="" sizes="(max-width: 420px) 44vw, 190px" />
              </span>
              <span className="project-name">{name}</span>
            </button>
            <div ref={ref} className="project-more" id={id} hidden={!open}>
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
