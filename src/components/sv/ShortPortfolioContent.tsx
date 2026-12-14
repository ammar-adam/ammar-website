import Image from "next/image";
import Link from "next/link";
import { TorontoFlight } from "@/app/short/TorontoFlight";
import { CityClocks } from "@/app/short/CityClocks";
import { careerArrivals } from "@/data/arrivals";
import { PortfolioTabs } from "@/app/short/PortfolioTabs";
import { EXPERIENCE_COPY, PROJECT_COPY, SHORT_BIO_LINKS, SHORT_COPY } from "@/data/copy";
import { getProjectBySlug } from "@/data/departures";
import { SocialLinks } from "./SocialLinks";

const experience = careerArrivals.map(entry => {
  const { slug } = entry;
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

function AirportButton() {
  // Use a native navigation so repeated trips always start with a single #top fragment.
  return (
    <a className="short-airport" href="/airport?from=short#top" aria-label="Enter the 3D airport">
      <TorontoFlight />
      <span className="airport-invite">Enter the 3D airport <span aria-hidden="true">→</span></span>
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
          {!entry.text ? (
            <div className="entry-preview">
              <span className="entry-title">{entry.title}</span>
              <span className="entry-summary">{entry.summary}</span>
            </div>
          ) : (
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
          )}
        </li>
      ))}
    </ul>
  );
}

function BioLine({ text }: { text: string }) {
  return <p>{text.split(/(Waterloo|eating|soccer|BrokerPlus)/).map((word, index) => {
    if (word === "BrokerPlus") return <strong key={index}>{word}</strong>;
    const link = SHORT_BIO_LINKS.find(item => item.word === word);
    if (!link) return word;
    return (
      <a key={index} className={`bio-link bio-${link.kind}`} href={link.href} title={link.label} target="_blank" rel="noreferrer">
        {word}<Image src={link.image} alt={link.kind === "waterloo" ? "" : ` (${link.label})`} width={link.width} height={link.height} unoptimized loading="eager" />
      </a>
    );
  })}</p>;
}

export function ShortPortfolioContent() {
  return (
    <>
      <header className="short-header" id="short-about">
        <h1>{SHORT_COPY.name}</h1>
        <div className="short-introduction">
          <BioLine text={SHORT_COPY.bio} />
          <BioLine text={SHORT_COPY.personal} />
        </div>
        <nav className="short-socials" aria-label="Profile links">
          <SocialLinks />
          <a href="/Ammar_Adam.pdf" target="_blank" rel="noreferrer">{SHORT_COPY.resume}<span aria-hidden="true">↗</span></a>
        </nav>
        <AirportButton />
      </header>
      <PortfolioTabs
        work={<WorkList entries={experience} kind="work" />}
        projects={<WorkList entries={projects} kind="projects" />}
      />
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
