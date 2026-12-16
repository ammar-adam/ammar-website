import Image from "next/image";
import { PortfolioTabs } from "@/app/short/PortfolioTabs";
import { TorontoFlight } from "@/app/short/TorontoFlight";
import { ExperienceList } from "@/app/short/ExperienceList";
import { SHORT_BIO_LINKS, SHORT_COPY } from "@/data/copy";
import { CityClocks } from "@/app/short/CityClocks";
import { ProjectGrid } from "@/app/short/ProjectGrid";
import { PaperPlane } from "./PaperPlane";
import { SocialLinks } from "./SocialLinks";

function AirportInvitation() {
  return (
    <a className="short-airport" href="/airport?from=short#top" aria-label="Take the scenic route through my 3D airport" title="Explore my 3D airport">
      <span className="airport-art">
        <TorontoFlight />
        <span className="airport-invite">
          Take the scenic route
          <svg viewBox="0 0 32 18" aria-hidden="true">
            <path d="M2 11Q16 8 30 8M20 2l10 6-10 8" />
          </svg>
        </span>
      </span>
      <span className="paper-flight"><PaperPlane /></span>
    </a>
  );
}

function Writing() {
  return <div className="writing-note"><p>Coming soon</p></div>;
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
          <h1><span>{SHORT_COPY.name}</span></h1>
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
      <PortfolioTabs work={<ExperienceList />} projects={<ProjectGrid />} writing={<Writing />} />
      <footer className="profile-footer"><CityClocks /></footer>
    </>
  );
}
