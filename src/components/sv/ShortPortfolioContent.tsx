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
          <svg viewBox="0 0 210 14" aria-hidden="true">
            <path d="M3 10Q87 0 206 6M132 8q23-2 54 2" />
          </svg>
        </span>
        <svg className="flight-trail" viewBox="0 0 110 242" aria-hidden="true">
          <path d="M6 231C56 225 88 196 83 161C78 124 43 142 57 162C81 195 126 120 57 44" strokeDasharray="5 7" />
        </svg>
      </span>
      <span className="paper-flight"><PaperPlane /></span>
    </a>
  );
}

function Writing() {
  return (
    <div className="writing-note">
      <svg viewBox="0 0 132 85" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 32 77 25 M3 50l51-5 M1 68l44-4" stroke="#9edce3" strokeWidth="2" opacity=".6" />
        <g transform="translate(61 60) rotate(-41)" stroke="#101528" strokeWidth="1.6">
          <path d="M0 0 16 -8H71Q80 -8 80 0T71 8H16Z" stroke="#f7385a" fill="#f7385a" transform="translate(0 3)" />
          <path d="M0 0 16 -8H71Q80 -8 80 0T71 8H16Z" fill="#fff2d6" />
          <path d="M16-8H70V8H16L19 2 15-2Z" fill="#ffda4d" />
          <path d="M18 2H65V7H16" fill="#ff9935" stroke="none"/>
          <path d="M66-8H73Q81-8 81 0T73 8H66Z" fill="#fa465d" />
          <path d="M61-8H67V8H61Z" fill="#8bd3df" />
          <path d="M0 0 6-3 7 3Z" fill="#16162c" />
        </g>
        <path d="M10 82Q17 73 40 72T61 60M99 5 100 1M90 8l-6-4M119 35l7 2" stroke="#ffda4d" strokeWidth="2.6" />
      </svg>
      <p>Coming soon</p>
    </div>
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
      <PortfolioTabs work={<ExperienceList />} projects={<ProjectGrid />} writing={<Writing />} />
      <footer className="profile-footer"><CityClocks /></footer>
    </>
  );
}
