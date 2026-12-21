"use client";

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import type { ProjectLink } from "@/data/copy";
import { trackSiteEvent } from "@/lib/siteAnalytics";

// Click covers keyboard, touch and modified left clicks. Only the middle
// button opens a link via auxclick, not a right click on the context menu.
function activationHandlers(record: () => void) {
  return {
    onClick: record,
    onAuxClick(event: MouseEvent<HTMLAnchorElement>) {
      if (event.button === 1) record();
    },
  };
}

export function PaperPlaneLink({ children }: { children: ReactNode }) {
  return (
    <a className="short-airport" href="/airport?from=short#top" aria-label="Board the paper plane to explore my 3D airport" title="Explore my 3D airport"
      {...activationHandlers(() => trackSiteEvent("paper_plane_clicked"))}>
      {children}
    </a>
  );
}

export function ResumeLink({ surface, children, style }: { surface: "homepage" | "credits"; children: ReactNode; style?: CSSProperties }) {
  return (
    <a href="/Ammar_Adam.pdf" target="_blank" rel="noreferrer" style={style}
      {...activationHandlers(() => trackSiteEvent("resume_clicked", { surface }))}>
      {children}
    </a>
  );
}

export function ProjectSiteLink({ surface, project, link }: { surface: "homepage" | "airport"; project: string; link: ProjectLink }) {
  return (
    <a href={link.url} target="_blank" rel="noreferrer"
      {...activationHandlers(() => trackSiteEvent("project_link_clicked", { surface, project, link: link.label }))}>
      {link.label} ↗
    </a>
  );
}
