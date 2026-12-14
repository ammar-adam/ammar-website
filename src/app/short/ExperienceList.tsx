"use client";

import Image from "next/image";
import { useInlineStory, usePreviewRows, type PreviewItem } from "./useInlineStory";
import { careerArrivals, EXPERIENCE_COPY } from "@/data/copy";
import "./experience.css";

const jobs = EXPERIENCE_COPY.map((entry, index) => ({
  ...entry,
  photo: careerArrivals[index].image ?? "/ABOUT6.jpg",
}));

type Job = (typeof jobs)[number];

function ExperienceRow({ job, ...preview }: { job: Job } & PreviewItem) {
  const { open, container, trigger } = useInlineStory(preview);
  const file = job.slug === "openai" ? "openai-mark" : job.slug;
  const id = "job-" + job.slug;

  return (
    <li data-company={job.slug} data-short-role={job.slug} {...container}>
      <button type="button" className="profile-job" aria-controls={id} {...trigger}>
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
              <Image src={job.photo} alt={job.alt} width={560} height={747} sizes="(max-width: 570px) 42vw, 180px" />
            </div>
            <p className="experience-copy">{job.desc}</p>
          </div>
        </div>
      </div>
    </li>
  );
}

export function ExperienceList() {
  const rows = usePreviewRows();
  return (
    <ul className="experience-list" onPointerLeave={rows.clear}>
      {jobs.map(job => (
        <ExperienceRow key={job.slug} job={job} {...rows.item(job.slug)} />
      ))}
    </ul>
  );
}
