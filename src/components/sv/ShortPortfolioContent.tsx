import Image from "next/image";
import { PortfolioTabs } from "@/app/short/PortfolioTabs";
import { TorontoFlight } from "@/app/short/TorontoFlight";
import { careerArrivals } from "@/data/arrivals";
import { PROJECT_COPY, SHORT_BIO_LINKS, SHORT_COPY } from "@/data/copy";
import { getProjectBySlug } from "@/data/departures";
import { SocialLinks } from "./SocialLinks";

const jobs: Record<string, { icon: string; role: string }> = {
  brokerplus: { icon: "brokerplus.svg", role: "First engineering hire" },
  openai: { icon: "openai.png", role: "Founding Builder Lead" },
  sagard: { icon: "sagard.svg", role: "AI Engineer" },
  datastealth: { icon: "datastealth.svg", role: "Product Engineering" },
  "alpen-capital": { icon: "alpen-capital.png", role: "M&A Summer Analyst" },
  "pear-vc": { icon: "pear-vc.svg", role: "Fellow" },
};

function AirportInvitation() {
  return (
    <a className="short-airport" href="/airport?from=short#top" aria-label="Walk through my airport">
      <TorontoFlight />
      <span className="airport-invite">
        Walk through my airport
        <svg viewBox="0 0 210 14" aria-hidden="true">
          <path d="M3 10Q87 0 206 6M132 8q23-2 54 2" />
        </svg>
      </span>
      <svg className="flight-trail" viewBox="0 0 110 242" aria-hidden="true">
        <path d="M6 231C56 225 88 196 83 161C78 124 43 142 57 162C81 195 126 120 57 44" strokeDasharray="5 7" />
        <path d="m59 65-5-25 23 9" />
      </svg>
    </a>
  );
}

function WorkGrid() {
  return (
    <ul className="short-entries">
      {careerArrivals.map(({ slug, from, fromUrl, image }) => (
        <li key={slug} data-short-role={slug}>
          <a className="profile-job" href={fromUrl} target="_blank" rel="noreferrer">
            <div className="portfolio-photo">
              <Image src={image ?? "/ABOUT6.jpg"} fill sizes="(max-width: 760px) 45vw, 235px" alt="" />
              {slug === "brokerplus" && <span className="incoming-note">This winter!</span>}
            </div>
            <div className="job-caption">
              <Image className="job-icon" src={`/art/employers/${jobs[slug].icon}`} alt="" width={30} height={30} unoptimized />
              <div>
                <h2>{from}</h2>
                <p>{jobs[slug].role}</p>
              </div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

function ProjectGrid() {
  return (
    <ul className="short-entries">
      {PROJECT_COPY.map(({ slug, name, desc }) => {
        const { screenshot, seats } = getProjectBySlug(slug)!;
        const [primary, ...links] = seats.flatMap(seat => seat.links ?? []);
        return (
          <li key={slug} data-short-project={slug}>
            <a className="project-site" href={primary.url} target="_blank" rel="noreferrer">
              <div className="portfolio-photo">
                <Image src={screenshot} alt="" fill sizes="(max-width: 540px) 92vw, 360px" />
              </div>
              <h2>{name}<span aria-hidden="true"> ↗</span></h2>
            </a>
            <p>{desc}</p>
            {links.length > 0 && <div className="project-links">
              {links.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</a>)}
            </div>}
          </li>
        );
      })}
    </ul>
  );
}

const bioWords = new RegExp(`(${SHORT_BIO_LINKS.map(link => link.word).join("|")})`);

function BioLine({ text }: { text: string }) {
  return <p>{text.split(bioWords).map((word, index) => {
    const link = SHORT_BIO_LINKS.find(item => item.word === word);
    if (!link) return word;
    return (
      <a key={index} className={`bio-link bio-${link.kind}`} href={link.href} title={link.label} target="_blank" rel="noreferrer">
        {word}<Image src={link.image} alt="" width={link.width} height={link.height} unoptimized loading="eager" />
      </a>
    );
  })}</p>;
}

export function ShortPortfolioContent() {
  return (
    <>
      <header className="short-header" id="short-about">
        <div>
          <h1>{SHORT_COPY.name}</h1>
          <div className="short-introduction">
            <BioLine text={SHORT_COPY.bio} />
            <BioLine text={SHORT_COPY.personal} />
          </div>
          <nav className="short-socials" aria-label="Profile links">
            <SocialLinks />
            <a href="/Ammar_Adam.pdf" target="_blank" rel="noreferrer">{SHORT_COPY.resume}<span aria-hidden="true">↗</span></a>
          </nav>
        </div>
        <AirportInvitation />
      </header>
      <PortfolioTabs work={<WorkGrid />} projects={<ProjectGrid />} />
    </>
  );
}
