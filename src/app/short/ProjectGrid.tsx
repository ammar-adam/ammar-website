"use client";

import Image, { type StaticImageData } from "next/image";
import { PROJECT_COPY, getProjectBySlug } from "@/data/copy";
import backseat from "../../../public/BACKSEAT.png";
import rocketship from "../../../public/ROCKETSHIP.png";
import venture from "../../../public/WATERLOOVG.jpg";
import techWeek from "../../../public/HTN_ORGANIZER.jpg";
import { useInlineStory, usePreviewRows, type PreviewItem } from "./useInlineStory";

// These are the original short-page covers. The airport has its own screen captures.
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

function Project({ card, ...preview }: { card: (typeof cards)[number] } & PreviewItem) {
  const { open, container, trigger } = useInlineStory(preview);
  const { slug, name, desc, cover, shortDesc, links } = card;
  const id = "project-more-" + slug;

  // Sharing the available width in proportion to the original aspect ratios
  // keeps both covers the same height without cropping either one.
  return (
    <article className="project-entry" data-short-project={slug}
      style={{ flexGrow: cover.width / cover.height }} {...container}>
      <button type="button" className="project-site" aria-controls={id} {...trigger}>
        <span className="portfolio-photo">
          <Image src={cover} alt="" sizes="(max-width: 590px) 92vw, (max-width: 970px) 46vw, 405px" />
        </span>
        <span className="project-name">{name}
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="project-desc">{desc}</span>
      </button>
      <div className="inline-reveal project-more" id={id} data-show={open} inert={!open}>
        <div>
          <p>{shortDesc}</p>
          <div className="project-links">
            {links.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</a>)}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectGrid() {
  const rows = usePreviewRows();
  return (
    <div className="short-entries" onPointerLeave={rows.clear}>
      {cards.map((card, i) => i % 2 === 0 && (
        <div className="project-pair" key={card.slug}>
          {cards.slice(i, i + 2).map(item =>
            <Project key={item.slug} card={item} {...rows.item(item.slug)} />
          )}
        </div>
      ))}
    </div>
  );
}
