import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { getArrivalBySlug } from "@/data/arrivals";
import { EXPERIENCE_COPY, PROJECT_COPY, SHORT_BIO_LINKS, SHORT_COPY, type FilmCardCopy } from "@/data/copy";
import { getProjectBySlug } from "@/data/departures";
import { writing } from "@/data/writing";
import { SocialLinks } from "./SocialLinks";

const experience = ["openai", "sagard", "datastealth", "alpen-capital", "pear-vc"]
  .flatMap(slug => EXPERIENCE_COPY.filter(row => row.slug === slug));

function BioLine({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let cursor = 0;
  const links = SHORT_BIO_LINKS
    .map(link => ({ ...link, index: text.indexOf(link.word) }))
    .filter(link => link.index >= 0)
    .sort((a, b) => a.index - b.index);

  for (const link of links) {
    parts.push(text.slice(cursor, link.index));
    parts.push(
      <span className="short-brand-phrase" key={link.kind}>
        {link.word}{" "}
        <a className="short-bio-link" href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label} title={link.label}>
          <Image src={link.image} alt="" width={link.width} height={link.height} loading="eager" unoptimized />
        </a>
      </span>
    );
    cursor = link.index + link.word.length;
  }
  parts.push(text.slice(cursor));
  return <>{parts}</>;
}

function ExternalArrow() {
  return <span className="short-external-arrow" aria-hidden="true">↗</span>;
}

function ExternalLink({ href, children }: { href: string | undefined; children: ReactNode }) {
  if (!href) return <>{children}</>;
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<ExternalArrow /></a>;
}

function AirportLink() {
  return (
    <Link className="short-airport" href="/airport" prefetch={false}>
      <Image src="/art/gate-v4.webp" alt="" fill sizes="(max-width: 700px) 90vw, 300px" preload />
      <span className="short-airport-caption">
        <span className="short-airport-name">AFA International</span>
        <strong>Enter the airport <span aria-hidden="true">→</span></strong>
      </span>
    </Link>
  );
}

type SectionKind = "experience" | "projects";

function EntryList({ rows, kind }: { rows: readonly FilmCardCopy[]; kind: SectionKind }) {
  return (
    <ul className="short-entries" role="list">
      {rows.map(row => {
        if (kind === "experience") {
          return (
            <li key={row.slug} className="short-entry short-role" data-short-role={row.slug}>
              <h3><ExternalLink href={getArrivalBySlug(row.slug)?.fromUrl}>{row.name}</ExternalLink></h3>
              <span>{row.role}</span>
            </li>
          );
        }
        const links = getProjectBySlug(row.slug)?.seats.flatMap(seat => seat.links ?? []) ?? [];
        const names = row.name.split(" / ");
        const secondary = links.slice(names.length);
        return (
          <li key={row.slug} className="short-entry short-project" data-short-project={row.slug}>
            <h3>{names.map((name, index) => (
              <Fragment key={name}>
                {index > 0 && " / "}
                <ExternalLink href={links[index]?.url}>{name}</ExternalLink>
              </Fragment>
            ))}</h3>
            <p>{row.desc}</p>
            {secondary.length > 0 && (
              <div className="short-project-links">{secondary.map(link => (
                <ExternalLink href={link.url} key={link.url}>{link.label}</ExternalLink>
              ))}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function WorkSection({ title, id, kind, rows, limit }: {
  title: string; id: string; kind: SectionKind; rows: readonly FilmCardCopy[]; limit: number;
}) {
  const remaining = rows.slice(limit);
  const noun = kind === "experience" ? "roles" : "projects";
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="short-section">
      <h2 id={`${id}-title`}>{title}</h2>
      <EntryList rows={rows.slice(0, limit)} kind={kind} />
      {remaining.length > 0 && (
        <details className="short-more">
          <summary>
            <span className="short-more-closed">{remaining.length} more {noun}</span>
            <span className="short-more-open">Fewer {noun}</span>
          </summary>
          <EntryList rows={remaining} kind={kind} />
        </details>
      )}
    </section>
  );
}

export function ShortPortfolioContent() {
  return (
    <>
      <header className="short-header" id="short-about" tabIndex={-1}>
        <div className="short-profile">
          <h1>{SHORT_COPY.name}</h1>
          <div className="short-introduction">
            <p><BioLine text={SHORT_COPY.bio} /></p>
            <p><BioLine text={SHORT_COPY.personal} /></p>
          </div>
          <nav className="short-socials" aria-label="Profile links">
            <SocialLinks />
            <ExternalLink href="/Ammar_Adam.pdf">{SHORT_COPY.resume}</ExternalLink>
          </nav>
        </div>
        <AirportLink />
      </header>

      <section className="short-writing" id="writing" aria-labelledby="writing-title">
        <h2 id="writing-title">Writing</h2>
        <ul role="list">
          {writing.map(article => (
            <li key={article.href}>
              <a href={article.href} target="_blank" rel="noopener noreferrer">
                <span className="short-article-kind">{article.kind}</span>
                <span className="short-article-title">{article.title}<ExternalArrow /></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="short-columns">
        <WorkSection title={SHORT_COPY.experience} id="short-work" kind="experience" rows={experience} limit={3} />
        <WorkSection title="Projects" id="short-projects" kind="projects" rows={PROJECT_COPY} limit={2} />
      </div>
    </>
  );
}
