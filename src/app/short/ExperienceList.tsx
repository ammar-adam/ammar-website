"use client";

import Image from "next/image";
import { useState } from "react";
import { useCompactLayout, useInlineStory } from "./useInlineStory";
import { careerArrivals, EXPERIENCE_COPY } from "@/data/copy";
import "./experience.css";

const captions: Record<string, string> = {
  brokerplus: "Toronto at dusk",
  openai: "OpenAI DevDay",
  sagard: "Downtown Toronto",
  datastealth: "coolest kitchen",
  "alpen-capital": "Dubai",
  "pear-vc": "Pear Poker Night",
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
    <Image className="job-icon" src={`/art/employers/${file}.png`} alt={`${job.name} logo`} width={36} height={36} loading="eager" unoptimized />
    <span id={`job-label-${job.slug}`}>
      <span className="job-company">{job.name}</span>
      {job.slug === "brokerplus" && <span className="job-incoming">This winter</span>}
      <span className="job-role">{job.role}</span>
    </span>
  </>;
}

function JobStory({ job, open = true }: { job: Job; open?: boolean }) {
  // A collapsed accordion is still inside the browser's lazy-load distance.
  // Keep each portrait mounted after its first reveal so it can animate closed.
  const [visited, setVisited] = useState(open);
  if (open && !visited) setVisited(true);
  return (
    <div className="job-body">
      <figure className="experience-photo">
        {visited && <Image src={job.photo} alt={job.alt} width={560} height={747}
          sizes="(max-width: 470px) calc(40vw - 26px), (max-width: 640px) 162px, 200px" />}
        <figcaption>{job.caption}</figcaption>
      </figure>
      <p className="experience-copy" id={"story-" + job.slug}>{job.desc}</p>
    </div>
  );
}

function CompactExperience() {
  const stories = useInlineStory(true);
  return (
    <ul className="experience-list" {...stories.container}>
      {jobs.map(job => {
        const { open, trigger, onKeyDown, ref } = stories.item(job.slug);
        const id = "job-" + job.slug;
        return (
          <li key={job.slug} data-company={job.slug} data-short-role={job.slug} onKeyDown={onKeyDown}>
            <button type="button" className="profile-job" aria-labelledby={`job-label-${job.slug}`} aria-controls={id} {...trigger}>
              <JobLabel job={job} />
              <svg className="job-toggle" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div ref={ref} className="inline-reveal job-reveal" data-show={open} id={id} aria-hidden={!open}>
              <div><JobStory job={job} open={open} /></div>
            </div>
          </li>
        );
      })}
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
            <button type="button" className="profile-job" aria-labelledby={`job-label-${job.slug}`} aria-controls="experience-story"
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

export function ExperienceList() {
  return useCompactLayout() ? <CompactExperience /> : <ExperienceGallery />;
}
