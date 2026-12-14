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
    role: "First engineering hire",
    alt: "A Toronto sunset",
    story: ["This winter, I’m joining BrokerPlus as their first engineering hire."],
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

function Mark({ slug }: { slug: string }) {
  const file = slug === "openai" ? "openai-mark" : slug;
  return <Image className="job-icon" src={`/art/employers/${file}.png`} alt="" width={32} height={32} unoptimized />;
}

function ExperienceDialog({ job, dismiss }: { job: Job; dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="experience-dialog"
      data-company={job.slug}
      aria-labelledby="experience-heading"
      onClose={event => { if (!event.currentTarget.open) dismiss(); }}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="experience-body">
        <button type="button" aria-label="Close experience" className="experience-close" onClick={() => dialog.current?.close()}>
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="m5 5 10 10m0-10L5 15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <div className="experience-photo">
          <Image src={job.photo} fill alt={job.alt} sizes="(max-width: 620px) 92vw, 260px" loading="eager" />
        </div>
        <div className="experience-copy">
          <h2 id="experience-heading"><Mark slug={job.slug} />{job.company}</h2>
          <p className="experience-role">{job.role}</p>
          {job.story.map(line => <p key={line}>{line}</p>)}
        </div>
      </div>
    </dialog>
  );
}

export function ExperienceList() {
  const [selected, setSelected] = useState<Job | null>(null);
  return (
    <>
      <ul className="experience-list">
        {jobs.map(job => (
          <li key={job.slug} data-short-role={job.slug} data-company={job.slug}>
            <button type="button" className="profile-job" aria-haspopup="dialog" onClick={() => setSelected(job)}>
              <Mark slug={job.slug} />
              <span className="job-company">{job.company}</span>
              <span className="job-role">{job.role}</span>
              {job.slug === "brokerplus" && <span className="job-incoming">This winter</span>}
              <svg className="job-arrow" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="experience-preview" aria-hidden="true">
              <Image src={job.photo} alt="" fill sizes="180px" />
            </span>
          </li>
        ))}
      </ul>
      {selected && <ExperienceDialog job={selected} dismiss={() => setSelected(null)} />}
    </>
  );
}
