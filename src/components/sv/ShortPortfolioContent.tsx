import Image from "next/image";
import Link from "next/link";
import { CityClocks } from "@/app/short/CityClocks";
import { PhotoStack } from "@/app/short/PhotoStack";
import { getArrivalBySlug } from "@/data/arrivals";
import { EXPERIENCE_COPY, PROJECT_COPY, SHORT_BIO_LINKS, SHORT_COPY } from "@/data/copy";
import { getProjectBySlug } from "@/data/departures";
import { SocialLinks } from "./SocialLinks";

const experience = ["openai", "sagard", "datastealth", "alpen-capital", "pear-vc"].map(slug => {
  const entry = getArrivalBySlug(slug)!;
  return {
    slug,
    title: entry.from,
    summary: EXPERIENCE_COPY.find(row => row.slug === slug)!.role,
    text: entry.impact,
    image: entry.image,
    links: entry.fromUrl ? [{ label: entry.from, url: entry.fromUrl }] : [],
  };
});

const projects = PROJECT_COPY.map(row => {
  const entry = getProjectBySlug(row.slug)!;
  return {
    slug: row.slug,
    title: row.name,
    summary: row.desc,
    text: entry.shortDesc,
    image: entry.screenshot,
    links: entry.seats.flatMap(seat => seat.links ?? []),
  };
});

function AirportTicket() {
  // Use a native navigation so repeated trips always start with a single #top fragment.
  return (
    <a className="short-airport" href="/airport#top" aria-label="Enter the airport for an interactive 3D tour">
      <span className="ticket-art">
        <Image src="/art/toronto-flight.webp" width={2172} height={724} sizes="(max-width: 680px) 100vw, 570px" preload alt="" />
      </span>
      <span className="ticket-stub">
        <span className="ticket-airline">AFA International</span>
        <span className="ticket-title">Enter the airport</span>
        <span className="ticket-tour">Interactive 3D tour</span>
        <span className="ticket-arrow" aria-hidden="true">→</span>
      </span>
    </a>
  );
}

function WorkList({ entries, kind }: { entries: typeof experience; kind: "work" | "projects" }) {
  return (
    <ul className="short-entries">
      {entries.map(entry => (
        <li key={entry.slug} className="short-entry"
          data-short-role={kind === "work" ? entry.slug : undefined}
          data-short-project={kind === "projects" ? entry.slug : undefined}>
          <details className="entry-details" name={kind}>
            <summary>
              <span className="entry-title">{entry.title}</span>
              <span className="entry-summary">{entry.summary}</span>
              <span className="entry-toggle" aria-hidden="true" />
            </summary>
            <div className="entry-story">
              {entry.image && <Image src={entry.image} width={116} height={116} alt="" />}
              <p>{entry.text}</p>
              <div className="entry-links">
                {entry.links.map(link => (
                  <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                    {link.label}<span aria-hidden="true"> ↗</span>
                  </a>
                ))}
              </div>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

function WorkSection({ kind }: { kind: "work" | "projects" }) {
  const entries = kind === "work" ? experience : projects;
  const title = kind === "work" ? SHORT_COPY.experience : "Projects";
  const count = kind === "work" ? 3 : 2;
  const noun = kind === "work" ? "roles" : "projects";
  return (
    <section id={`short-${kind}`} className={`short-section short-${kind}`} aria-label={title}>
      <h2>{title}</h2>
      <WorkList entries={entries.slice(0, count)} kind={kind} />
      <details className="short-more">
        <summary>
          <span className="short-more-closed">{entries.length - count} more {noun}</span>
          <span className="short-more-open">Fewer {noun}</span>
        </summary>
        <WorkList entries={entries.slice(count)} kind={kind} />
      </details>
    </section>
  );
}

export function ShortPortfolioContent() {
  const [firstName, ...familyName] = SHORT_COPY.name.split(" ");
  const waterloo = SHORT_BIO_LINKS.find(link => link.kind === "waterloo")!;
  const [beforeSchool, afterSchool] = SHORT_COPY.bio.split(waterloo.word);
  return (
    <>
      <header className="short-header" id="short-about">
        <h1>{firstName} <em>{familyName.join(" ")}</em></h1>
        <PhotoStack />
        <div className="short-introduction">
          <p>
            {beforeSchool}<a className="short-school" href={waterloo.href} title={waterloo.label} target="_blank" rel="noreferrer">
              {waterloo.word}<Image src={waterloo.image} alt="" width={17} height={20} unoptimized loading="eager" />
            </a>{afterSchool}
          </p>
          <p>{SHORT_COPY.personal}</p>
        </div>
        <nav className="short-socials" aria-label="Profile links">
          <SocialLinks />
          <a href="/Ammar_Adam.pdf" target="_blank" rel="noreferrer">{SHORT_COPY.resume}<span aria-hidden="true">↗</span></a>
        </nav>
      </header>
      <AirportTicket />
      <div className="short-columns">
        <WorkSection kind="work" />
        <WorkSection kind="projects" />
      </div>
      <footer className="short-footer">
        <Link className="short-writing" href="/writing" id="writing">
          <h2>Writing</h2>
          <span>Coming soon</span>
          <span aria-hidden="true">→</span>
        </Link>
        <CityClocks />
      </footer>
    </>
  );
}
