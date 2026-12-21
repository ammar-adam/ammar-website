"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { PAINTED_COPY, SCAN_CLEARANCE, UI_COPY } from "@/data/copy";
import { SocialLinks } from "./SocialLinks";
import { siteConfig } from "@/data/site";
import { trackSiteEvent } from "@/lib/siteAnalytics";
import "./boarding-pass.css";

type ScanStatus = "ready" | "scanning" | "tearing" | "departing" | "opening";
type BoardingPassProps = { p: MotionValue<number>; reduced: boolean; onDeparture: () => void; onReset?: () => void };
const SCAN_MS = 750;
const DEPARTURE_MS = 1100;
const OPEN_MS = 2000;
const RESUME = "/Ammar_Adam.pdf";

function recordResume() {
  trackSiteEvent("resume_clicked", { surface: "airport" });
}

const address = siteConfig.socialLinks.email.replace(/^mailto:/, "").split("?")[0];

function Contact() {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(address);
      setFeedback("Copied!");
    } catch {
      setFeedback("Select the address to copy it");
    }
  }

  return <div className="bp-contact" onKeyDown={event => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      button.current?.focus();
    }
  }}>
    <button ref={button} type="button" className="bp-hello" aria-expanded={open} aria-controls={id}
      onClick={() => { setOpen(!open); setFeedback(""); }}>
      {UI_COPY.hello}
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M3 7l7 7 7-7" />
      </svg>
    </button>
    <div className="bp-email" id={id} hidden={!open}>
      <span>{address}</span>
      <button type="button" aria-label="Copy email address" title="Copy email address" onClick={copyEmail}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="2" /><path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1" />
        </svg>
      </button>
      <small role="status">{feedback}</small>
    </div>
    <nav className="bp-socials" aria-label="Find Ammar online"><SocialLinks /></nav>
  </div>;
}

/** A two-ink waterfront vignette on the printed pass. */
function Waterfront() {
  return <svg className="bp-waterfront" viewBox="0 0 156 74" aria-hidden="true" fill="none">
    <circle cx="97" cy="42" r="25" fill="#f7aa50"/>
    <path fill="var(--bp-paper)" d="M64 43h60v2H64zm0 7h60v4H64zm0 8h60v5H64z"/>
    <g stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M7 62h142M16 66h50m9 0h56m-92 4h65m-77-8V49h8v-9h8v22m3 0V35h8v27m3 0V45h6v17m29 0q11-21 30 0m-19 0q5-19 15 0m5 0V38h8v24m2 0V50h7v12"/>
      <path d="M73 62l5-29-5-4v-3h6l2-14 2 14h6v3l-5 4 5 29Z" fill="var(--bp-paper)" />
      <path d="M81 12V1m-7 28h14m-9 33 2-29 2 29M6 36h12m-7-4h20m14-7h21m30 8h41m-8-5h18" />
    </g>
  </svg>;
}

export function BoardingPass({ p, reduced, onDeparture, onReset }: BoardingPassProps) {
  const [status, setStatus] = useState<ScanStatus>("ready");
  const [scanNumber, setScanNumber] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busy = useRef(false);
  const rotate = useTransform(p, [0, .5, 1], reduced ? [0, 0, 0] : [-2, -1.25, -.8]);

  useEffect(() => {
    const cancel = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      busy.current = false;
    };
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      cancel();
      setStatus("ready");
      onReset?.();
    };
    // A restored page must never replay a pending scan or retain a torn pass.
    window.addEventListener("pagehide", cancel);
    window.addEventListener("pageshow", restore);
    return () => {
      cancel();
      window.removeEventListener("pagehide", cancel);
      window.removeEventListener("pageshow", restore);
    };
  }, [onReset]);

  function scan(event: MouseEvent<HTMLAnchorElement>) {
    // Keep the browser's normal new-tab/window behavior for modified activation.
    if (event.button > 1) return;
    if (event.button === 1 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      recordResume();
      return;
    }
    if (busy.current) { event.preventDefault(); return; }
    // Reduced motion uses the native same-tab PDF link immediately. Otherwise
    // finish the visible sequence here before navigation; no popup is required.
    if (reduced) { onReset?.(); recordResume(); return; }
    event.preventDefault();
    timers.current.forEach(clearTimeout);
    onReset?.();
    busy.current = true;
    setScanNumber((value) => value + 1);
    setStatus("scanning");
    timers.current = [
      setTimeout(() => setStatus("tearing"), SCAN_MS),
      setTimeout(() => {
        setStatus("departing");
        onDeparture();
      }, DEPARTURE_MS),
      setTimeout(() => {
        setStatus("opening");
        recordResume();
        window.location.assign(RESUME);
      }, OPEN_MS),
    ];
  }

  const detached = status === "tearing" || status === "departing" || status === "opening";
  const label = status === "scanning" ? "Scanning pass" : status === "tearing" ? SCAN_CLEARANCE[1] : status === "departing" ? "Departing" : status === "opening" ? "Opening résumé" : reduced ? "Open résumé" : "Scan for résumé";
  const announcement = status === "scanning" ? "Scanning boarding pass." : status === "tearing" ? "Pass accepted. Tearing ticket stub." : status === "departing" ? "Cleared for departure. Opening the résumé next." : status === "opening" ? "Opening résumé PDF." : reduced ? "Open the résumé PDF." : UI_COPY.boardingHelper;

  return <div className={`bp-scene${reduced ? " bp-reduced" : ""}`} data-scan-status={status} data-scan-duration={SCAN_MS} data-departure-delay={DEPARTURE_MS} data-animation-duration={OPEN_MS}>
    <div className="bp-layout">
      <div className="bp-introduction">
        <h2 className="bp-title">{UI_COPY.endingTitle[0]}<br /> {UI_COPY.endingTitle[1]}</h2>
      </div>

      <motion.article className="bp-ticket" aria-label="Ammar Adam’s résumé boarding pass" data-scan-status={status} data-stub-detached={detached} style={{ rotate }}>
        <div className="bp-main">
          <div className="bp-airline"><strong><svg width="30" height="22" viewBox="0 0 36 30" aria-hidden="true"><path fill="#ffda68" d="M1 9 35 2 17 28 13 17 32 4 14 15Z" /></svg>AFA International</strong><span>{PAINTED_COPY.boardingPass}</span></div>
          <div className="bp-main-content">
            <div className="bp-route">
              <div><strong>YKF</strong><small>{PAINTED_COPY.waterloo}</small></div>
              <div className="bp-route-line" aria-hidden="true">
                <svg viewBox="0 0 36 30" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5">
                  <path d="M2 10 34 3 17 27 13 17Z" fill="currentColor" />
                  <path d="M13 17 34 3 17 20 17 27Z" fill="var(--bp-paper)" />
                </svg>
              </div>
              <div><strong>YYZ</strong><small>Toronto</small></div>
            </div>
            <div className="bp-passenger">
              <span>{PAINTED_COPY.passenger}</span>
              <strong>{PAINTED_COPY.ammarAdam}</strong>
              <small>CS &amp; Finance · Waterloo</small>
              <Waterfront />
            </div>
            <dl className="bp-details">
              <div><dt>{PAINTED_COPY.flight}</dt><dd>AMM01</dd></div>
              <div><dt>{PAINTED_COPY.gate}</dt><dd>{PAINTED_COPY.label05}</dd></div>
              <div><dt>{PAINTED_COPY.seat}</dt><dd>01A</dd></div>
            </dl>
          </div>
        </div>
        <div className="bp-stub">
          <div className="bp-stub-header"><span>Résumé</span><strong>PDF</strong></div>
          <a className="bp-scanner" data-scan-trigger="true" data-scan-status={status} href={RESUME} aria-label={reduced ? "Open Ammar Adam’s résumé PDF" : "Scan boarding pass and open Ammar Adam’s résumé PDF after a two-second departure"} aria-busy={status !== "ready"} onClick={scan} onAuxClick={scan}>
            <span className="bp-barcode" aria-hidden="true"><span className="bp-code-bars">{status === "scanning" && <span key={scanNumber} className="bp-scan-line" style={{ animationDuration: `${SCAN_MS}ms` }} />}</span><span className="bp-code-number">AMM01 · YKF YYZ · 01A</span></span>
            <span className="bp-scan-label">{label}<b aria-hidden="true">{PAINTED_COPY.arrow}</b></span>
          </a>
        </div>
      </motion.article>

      <Contact />
    </div>
    <p className="bp-announcement" role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
  </div>;
}
