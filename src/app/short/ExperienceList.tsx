"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { useInlineStory, usePreviewRows, type PreviewItem } from "./useInlineStory";
import { careerArrivals, EXPERIENCE_COPY } from "@/data/copy";
import "./experience.css";

const captions: Record<string, string> = {
  brokerplus: "Toronto at dusk",
  openai: "OpenAI DevDay",
  sagard: "Downtown Toronto",
  datastealth: "Mississauga",
  "alpen-capital": "Dubai at 16",
  "pear-vc": "Palo Alto",
};

const jobs = EXPERIENCE_COPY.map((entry, index) => ({
  ...entry,
  photo: careerArrivals[index].image ?? "/ABOUT6.jpg",
  caption: captions[entry.slug],
}));

type Job = (typeof jobs)[number];

function JobLabel({ job }: { job: Job }) {
  const file = job.slug === "openai" ? "openai-mark" : job.slug;
  return <>
    <Image className="job-icon" src={`/art/employers/${file}.png`} alt="" width={36} height={36} unoptimized />
    <span>
      <span className="job-company">{job.name}</span>
      {job.slug === "brokerplus" && <span className="job-incoming">This winter</span>}
      <span className="job-role">{job.role}</span>
    </span>
  </>;
}

function JobStory({ job }: { job: Job }) {
  return (
    <div className="job-body">
      <figure className="experience-photo">
        <Image src={job.photo} alt={job.alt} width={560} height={747} sizes="(max-width: 520px) 40vw, 216px" />
        <figcaption>{job.caption}</figcaption>
      </figure>
      <p className="experience-copy" id={"story-" + job.slug}>{job.desc}</p>
    </div>
  );
}

function CompactJob({ job, ...preview }: { job: Job } & PreviewItem) {
  const { open, container, trigger } = useInlineStory(preview);
  const id = "job-" + job.slug;

  return (
    <li data-company={job.slug} data-short-role={job.slug} {...container}>
      <button type="button" className="profile-job" aria-controls={id} {...trigger}>
        <JobLabel job={job} />
        <svg className="job-toggle" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="inline-reveal job-reveal" data-show={open} id={id} aria-hidden={!open}>
        <div><JobStory job={job} /></div>
      </div>
    </li>
  );
}

function CompactExperience() {
  const rows = usePreviewRows();
  return (
    <ul className="experience-list" onPointerLeave={rows.clear}>
      {jobs.map(job => (
        <CompactJob key={job.slug} job={job} {...rows.item(job.slug)} />
      ))}
    </ul>
  );
}

const featured = jobs.find(job => job.slug === "openai")!;

function ExperienceGallery() {
  const [selected, setSelected] = useState(featured);
  const [preview, setPreview] = useState<Job>();
  const current = preview ?? selected;
  return (
    <div className="experience-gallery"
      onPointerLeave={() => setPreview(undefined)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPreview(undefined);
      }}
      onKeyDown={event => {
        if (event.key === "Escape") setPreview(undefined);
      }}>
      <ul className="experience-list">
        {jobs.map(job => (
          <li key={job.slug} data-company={job.slug} data-short-role={job.slug}>
            <button type="button" className="profile-job" aria-controls="experience-story"
              aria-pressed={selected === job} data-active={current === job}
              aria-describedby={current === job ? "story-" + job.slug : undefined}
              onPointerEnter={event => { if (event.pointerType === "mouse") setPreview(job); }}
              onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setPreview(job); }}
              onClick={() => { setSelected(job); setPreview(undefined); }}>
              <JobLabel job={job} />
              <svg className="job-pointer" width="41" height="20" viewBox="0 0 41 20" fill="none" aria-hidden="true">
                <path d="M2 13Q17 5 37 9M27 2l11 7-12 8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <div id="experience-story" className="experience-story" data-story={current.slug}>
        {jobs.map(job => (
          <div key={job.slug} className="story-page" aria-hidden={job !== current}>
            <JobStory job={job} />
          </div>
        ))}
      </div>
    </div>
  );
}

const compactLayout = "(max-width: 640px)";
function subscribe(resize: () => void) {
  const query = window.matchMedia(compactLayout);
  query.addEventListener("change", resize);
  return () => query.removeEventListener("change", resize);
}

export function ExperienceList() {
  const compact = useSyncExternalStore(subscribe, () => window.matchMedia(compactLayout).matches, () => false);
  return compact ? <CompactExperience /> : <ExperienceGallery />;
}
