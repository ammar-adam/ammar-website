"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { careerArrivals } from "@/data/arrivals";
import "./experience.css";

type ProfileEntry = {
  role: string;
  alt: string;
  story: string[];
};

const entries: Record<string, ProfileEntry> = {
  brokerplus: {
    role: "Engineering Intern",
    alt: "A Toronto sunset",
    story: ["I’m joining the engineering team at BrokerPlus this winter."],
  },
  openai: {
    role: "Founding Builder Lead",
    alt: "Our group at OpenAI DevDay",
    story: [
      "I’m one of five Founding Builder Leads across North America.",
      "I work with student builders at Waterloo, helping them get started with OpenAI’s developer tools.",
    ],
  },
  sagard: {
    role: "AI Engineer",
    alt: "Looking up at the office towers in downtown Toronto",
    story: [
      "I was the first technical hire on Sagard’s legal team. As an intern, I cut the time it took to prepare KYC packages from weeks to hours.",
      "I also rolled out six AI tools for the team and extended Doppel, a computer-use agent powered by a local language model.",
    ],
  },
  datastealth: {
    role: "Product Engineering Intern",
    alt: "Inside the DataStealth office",
    story: [
      "I built a demo environment for eight product features and cut setup time from months to hours.",
      "I also automated competitor comparisons, cutting research time by about 40%.",
    ],
  },
  "alpen-capital": {
    role: "M&A Summer Analyst",
    alt: "At Alpen Capital in Dubai",
    story: [
      "I joined Alpen Capital in Dubai at sixteen as the firm’s youngest intern.",
      "I built financial models and researched companies for over $50M in deals, working on both the buy and sell sides.",
    ],
  },
  "pear-vc": {
    role: "Fellow",
    alt: "A group photo at Pear VC",
    story: ["I scout early-stage startups for Pear VC and evaluate the teams behind them."],
  },
};

const jobs = careerArrivals.map(({ slug, from, image }) => ({
  slug,
  company: from,
  photo: image ?? "/ABOUT6.jpg",
  ...entries[slug],
}));

type Job = (typeof jobs)[number];

type RowProps = {
  job: Job;
  preview: boolean;
  onPreview: (show: boolean) => void;
};

function ExperienceRow({ job, preview, onPreview }: RowProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const row = useRef<HTMLLIElement>(null);
  const file = job.slug === "openai" ? "openai-mark" : job.slug;
  const id = "job-" + job.slug;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open || !row.current) return;
    // On a phone the last row can be right against the bottom edge.
    // Scroll only if opening it would put the story outside the viewport.
    const element = row.current;
    const reveal = () => {
      if (element.getBoundingClientRect().bottom > window.innerHeight) {
        element.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
    };
    const timer = window.setTimeout(reveal, 310);
    return () => window.clearTimeout(timer);
  }, [open]);

  function endPreview() {
    window.clearTimeout(timer.current);
    onPreview(false);
  }

  // A passing pointer shouldn't rearrange the list. Only preview a row
  // after a deliberate pause, and keep its own button stationary.
  return (
    <li ref={row} data-company={job.slug} data-short-role={job.slug}
      onPointerLeave={() => window.clearTimeout(timer.current)}
      onKeyDown={event => {
        if (event.key === "Escape") { endPreview(); setOpen(false); }
      }}>
      <button type="button" className="profile-job" aria-expanded={open} aria-controls={id}
        onPointerEnter={event => {
          if (event.pointerType !== "mouse" || open) return;
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => onPreview(true), 175);
        }}
        onFocus={event => { if (event.currentTarget.matches(":focus-visible") && !open) onPreview(true); }}
        onBlur={event => { if (!event.currentTarget.matches(":hover")) endPreview(); }}
        onClick={() => { endPreview(); setOpen(!open); }}>
        <Image className="job-icon" src={`/art/employers/${file}.png`} alt="" width={32} height={32} unoptimized />
        <span className="job-company">{job.company}</span>
        <span className="job-role">{job.role}</span>
        {job.slug === "brokerplus" && <span className="job-incoming">This winter</span>}
        <svg className="job-arrow" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="inline-reveal job-reveal" data-show={open || preview} id={id} aria-hidden={!open}>
        <div>
          <div className="job-body">
            <div className="experience-photo">
              <Image src={job.photo} alt={job.alt} fill sizes="(max-width: 600px) 90vw, 320px" />
            </div>
            {open && <div className="experience-copy">{job.story.map(line => <p key={line}>{line}</p>)}</div>}
          </div>
        </div>
      </div>
    </li>
  );
}

export function ExperienceList() {
  const [previews, setPreviews] = useState<number[]>([]);

  // A photo above the cursor must not collapse under a visitor moving down
  // the list. Fold previews away on the way back up or when leaving the list.
  return (
    <ul className="experience-list" onPointerLeave={() => setPreviews([])}>
      {jobs.map((job, index) => (
        <ExperienceRow key={job.slug} job={job} preview={previews.includes(index)}
          onPreview={show => setPreviews(previous => show
            ? [...previous.filter(item => item < index), index]
            : previous.filter(item => item !== index)
          )}
        />
      ))}
    </ul>
  );
}
