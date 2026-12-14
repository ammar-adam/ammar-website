"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { careerArrivals, EXPERIENCE_COPY } from "@/data/copy";
import "./experience.css";

const jobs = EXPERIENCE_COPY.map((entry, index) => ({
  ...entry,
  photo: careerArrivals[index].image ?? "/ABOUT6.jpg",
}));

type Job = (typeof jobs)[number];

type RowProps = {
  job: Job;
  preview: boolean;
  onPreview: (show: boolean) => void;
};

function ExperienceRow({ job, preview, onPreview }: RowProps) {
  const [pinned, setPinned] = useState(false);
  const open = pinned || preview;
  const timer = useRef<number | undefined>(undefined);
  const row = useRef<HTMLLIElement>(null);
  const file = job.slug === "openai" ? "openai-mark" : job.slug;
  const id = "job-" + job.slug;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!pinned || !row.current) return;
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
  }, [pinned]);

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
        if (event.key === "Escape") { endPreview(); setPinned(false); }
      }}>
      <button type="button" className="profile-job" aria-expanded={open} data-pinned={pinned} aria-controls={id}
        onPointerEnter={event => {
          if (event.pointerType !== "mouse" || open) return;
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => onPreview(true), 175);
        }}
        onFocus={event => { if (event.currentTarget.matches(":focus-visible") && !open) onPreview(true); }}
        onBlur={event => { if (!event.currentTarget.matches(":hover")) endPreview(); }}
        onClick={() => { endPreview(); setPinned(!pinned); }}>
        <Image className="job-icon" src={`/art/employers/${file}.png`} alt="" width={32} height={32} unoptimized />
        <span className="job-company">{job.name}</span>
        <span className="job-role">{job.role}</span>
        {job.slug === "brokerplus" && <span className="job-incoming">This winter</span>}
        <svg className="job-arrow" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="inline-reveal job-reveal" data-show={open} id={id} aria-hidden={!open}>
        <div>
          <div className="job-body">
            <div className="experience-photo">
              <Image src={job.photo} alt={job.alt} fill sizes="(max-width: 600px) 90vw, 320px" />
            </div>
            <p className="experience-copy">{job.desc}</p>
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
