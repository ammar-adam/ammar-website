"use client";

import { PAINTED_COPY } from "@/data/copy";

import { useEffect, useRef } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { careerArrivals } from "@/data/arrivals";
import { useSelection } from "./timeline";
import "./check-in-experience.css";

const WORK: Record<string, { result: string; detail: string } | undefined> = {
  sagard: { result: "6 tools. One Legal AI Hub.", detail: "I built AI tools for Legal & Compliance and worked on a local-LLM computer-use agent. As an intern, I cut KYC preparation from weeks to hours." },
  openai: { result: "One of five across North America.", detail: "I scout student builders and help grow adoption of OpenAI’s developer tools as a Founding Builder Lead." },
  "pear-vc": { result: "Finding founders early.", detail: "I source and evaluate early-stage startups and founder talent." },
  datastealth: { result: "Demo setup: months → hours.", detail: "I built a demo environment across eight product capabilities and automated competitor research." },
  "alpen-capital": { result: "$50M+ in deal flow. At sixteen.", detail: "I supported buy- and sell-side equity advisory, learning financial modelling and investment research as the firm’s youngest intern." },
};
const PHOTO_FRAMING: Record<string, { position: string; fit: "cover" | "contain" }> = {
  "alpen-capital": { position: "40% 68%", fit: "cover" },
  datastealth: { position: "50% 59%", fit: "cover" },
  sagard: { position: "50% 62%", fit: "cover" },
  openai: { position: "50% 50%", fit: "contain" },
  "pear-vc": { position: "50% 50%", fit: "contain" },
};

type CheckInExperienceProps = {
  p: MotionValue<number>;
  reduced: boolean;
  onDirectory: () => void;
};

export function CheckInExperience({ p, reduced, onDirectory }: CheckInExperienceProps) {
  const [selected, select] = useSelection(p, careerArrivals.length);
  const boardRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const current = careerArrivals[selected];
  const copy = WORK[current.slug];
  const framing = PHOTO_FRAMING[current.slug];
  const counter = String(selected + 1).padStart(2, "0");
  const links = current.links ?? (current.fromUrl ? [{ label: current.from, url: current.fromUrl }] : []);
  const itemP = useTransform(p, (value) => Math.floor(Math.min(.9999, value) * careerArrivals.length) === selected ? value * careerArrivals.length - selected : .5);
  const flapTurn = useTransform(itemP, [0, .035, .10, 1], [reduced ? 0 : -78, reduced ? 0 : -32, 0, 0]);
  const flapLight = useTransform(itemP, [0, .10, 1], [reduced ? 1 : .45, 1, 1]);
  const boardY = useTransform(p, [0, .16, 1], [reduced ? 0 : 24, 0, reduced ? 0 : -8]);
  const monitorY = useTransform(itemP, [0, .14, 1], [reduced ? 0 : 12, 0, 0]);

  useEffect(() => {
    const board = boardRef.current;
    const row = board?.querySelector<HTMLButtonElement>(`[data-experience-index="${selected}"]`);
    if (board && row) {
      const top = row.offsetTop;
      const bottom = top + row.offsetHeight;
      if (top < board.scrollTop) board.scrollTop = top;
      else if (bottom > board.scrollTop + board.clientHeight) board.scrollTop = bottom - board.clientHeight;
    }
    if (screenRef.current) screenRef.current.scrollTop = 0;
  }, [selected]);

  return <div className={`ci-scene${reduced ? " ci-reduced" : ""}`}>
    <div className="ci-terminal-shade" aria-hidden="true" />
    <header className="ci-heading">
      <p className="sv-eyebrow">{PAINTED_COPY.label01Experience}</p>
      <h2>{PAINTED_COPY.aFewStops}<br /><span>{PAINTED_COPY.alongTheWay}</span></h2>
    </header>

    <div className="ci-layout">
      <motion.div className="ci-board" style={{ y: boardY }}>
        <div className="ci-board-hangers" aria-hidden="true"><i /><i /></div>
        <div className="ci-board-title"><span className="ci-departure-icon" aria-hidden="true">{PAINTED_COPY.arrowLabel}</span><strong>{PAINTED_COPY.checkIn}</strong><span>{PAINTED_COPY.experience}<br /><b>{String(careerArrivals.length).padStart(2, "0")} Stops</b></span></div>
        <div className="ci-board-columns" aria-hidden="true"><span>{PAINTED_COPY.no}</span><span>{PAINTED_COPY.whereWhatIDid}</span><span>{PAINTED_COPY.counter}</span></div>
        <div className="ci-board-rows" ref={boardRef} role="group" aria-label="Choose an experience">
          {careerArrivals.map((entry, index) => {
            const slug = entry.slug;
            const active = selected === index;
            const number = String(index + 1).padStart(2, "0");
            return <button type="button" key={slug} className={`ci-board-row${active ? " is-selected" : ""}`} data-experience-index={index} aria-pressed={active} onClick={() => select(index)} aria-label={`${entry.from}, ${entry.title}. Select counter ${number}`}>
              <span className="ci-row-number">{number}</span>
              <span className="ci-row-copy"><strong>{entry.from}</strong><small>{entry.title}</small></span>
              <span className="ci-flap-cell"><motion.span style={active ? { rotateX: flapTurn, opacity: flapLight } : undefined}>{number}</motion.span><i aria-hidden="true" /></span>
            </button>;
          })}
        </div>
        <button type="button" className="ci-full-experience" onClick={onDirectory} aria-label="Open full experience and links"><span>{PAINTED_COPY.fullExperience}</span><b aria-hidden="true">{PAINTED_COPY.arrowLabel}</b></button>
      </motion.div>

      <article className="ci-counter" data-work-item={selected} aria-label={`${current.from} experience`}>
        <div className="ci-counter-sign"><span>{PAINTED_COPY.checkIn}<br /><b>{current.from}</b></span><motion.strong style={{ rotateX: flapTurn }}>{counter}</motion.strong></div>
        <motion.div className="ci-monitor" style={{ y: monitorY }}>
          <div className="ci-monitor-top"><span>{PAINTED_COPY.ammarAdam}</span><span>{PAINTED_COPY.experienceLabel}{counter}</span></div>
          <div className="ci-counter-screen" ref={screenRef}>
            <div className="ci-screen-head">
              {current.image && <div className="ci-work-image"><img src={current.image} alt={current.from} width={560} height={747} style={{ objectPosition: framing?.position, objectFit: framing?.fit }} />{current.origin && <span>{current.origin}</span>}</div>}
              <div className="ci-screen-identity"><strong>{current.from}</strong><p className="ci-work-role">{current.detailTitle ?? current.title}</p></div>
            </div>
            {copy && <div className="ci-screen-copy"><h3 className="ci-work-result">{copy.result}</h3><p className="ci-work-description">{copy.detail}</p><div className="ci-work-links">{links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label}<span aria-hidden="true">{PAINTED_COPY.arrowLabel}</span></a>)}</div></div>}
          </div>
          <div className="ci-monitor-chin" aria-hidden="true"><i /><span>{PAINTED_COPY.aa}</span></div>
        </motion.div>
        <div className="ci-monitor-stem" aria-hidden="true" />
        <div className="ci-desk-top" aria-hidden="true" />
        <div className="ci-desk-fascia" aria-hidden="true"><span>{PAINTED_COPY.ammarAdam}</span><strong>{counter}</strong><i /></div>
      </article>
    </div>
  </div>;
}
