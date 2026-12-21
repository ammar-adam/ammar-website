"use client";

import Image, { type StaticImageData } from "next/image";
import { ProjectSiteLink } from "@/components/sv/ProfileLinks";
import { PROJECT_COPY, getProjectBySlug } from "@/data/copy";
import { trackSiteEvent } from "@/lib/siteAnalytics";
import backseat from "../../../public/BACKSEAT.png";
import rocketship from "../../../public/ROCKETSHIP-current.webp";
import venture from "../../../public/WATERLOOVG.jpg";
import techWeek from "../../../public/HTN_ORGANIZER.jpg";
import { useCompactLayout, useInlineStory } from "./useInlineStory";
import "./projects.css";

const covers: Record<string, { src: StaticImageData; alt: string }> = {
  backseat: { src: backseat, alt: "Backseat’s Waze voice packs with twelve illustrated characters" },
  rocketship: { src: rocketship, alt: "RocketShip dashboard showing momentum settings and a bar chart of stock returns" },
  "waterloo-venture": { src: venture, alt: "Waterloo Venture Group members laughing together in front of a whiteboard" },
  "waterloo-tech-week": { src: techWeek, alt: "Two people wearing name tags hold up cookies beside a table of baked goods" },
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
        const { open, trigger, onKeyDown, ref } = stories.item(slug, () => {
          trackSiteEvent("project_opened", { project: name, surface: "homepage" });
        });
        return (
          <article key={slug} className="project-entry" data-short-project={slug} onKeyDown={onKeyDown}>
            <button type="button" className="project-site" aria-label={name} aria-describedby={`cover-${slug}`} aria-controls={id} {...trigger}>
              <span className="portfolio-photo">
                <Image id={`cover-${slug}`} src={cover.src} alt={cover.alt} sizes="(max-width: 420px) 44vw, 190px" />
              </span>
              <span className="project-name">{name}</span>
            </button>
            <div ref={ref} className="project-more" id={id} hidden={!open}>
              <h2>{desc}</h2>
              <p>{shortDesc}</p>
              <div className="project-links">
                {links.map(link => <ProjectSiteLink key={link.url} surface="homepage" project={name} link={link} />)}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
