"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, useMotionValue, type AnimationPlaybackControls } from "framer-motion";
import { airportChapter } from "@/data/airportLinks";
import { JOURNEY_STOPS } from "@/data/journeyState";
import { BoardingPass } from "./BoardingPass";
import { ConcourseJournal } from "./ConcourseJournal";
import { JourneyHeader } from "./JourneyHeader";
import { StopControls } from "./MobileJourneyControls";
import { OpeningFilm } from "./OpeningFilm";
import { ExperienceStory, ProjectStory } from "./TerminalStory";
import { CHAPTERS, useSceneProgress } from "./timeline";
import "./terminal-journey.css";
import "./film-type.css";
import "./mobile-airport.css";

const TerminalWorld = dynamic(() => import("./TerminalWorld").then(module => module.TerminalWorld), { ssr: false });
const firstExperience = JOURNEY_STOPS.findIndex(stop => stop.chapter === 1);
const defaultStops = [0, firstExperience, JOURNEY_STOPS.findIndex(stop => stop.chapter === 2),
  JOURNEY_STOPS.findIndex(stop => stop.chapter === 3 && stop.item === 1), JOURNEY_STOPS.length - 1];
// Each value is the instant the camera passes beneath an arch. On a longer
// jump, match the departing arch to the arriving one and skip the middle
// stretch. Reverse trips and clicks during a walk start from the live camera.
const thresholds = [.378, .603, .850];
function walkingPath(start: number, end: number) {
  const direction = Math.sign(end - start);
  const crossings = thresholds.filter(at => (at - start) * direction > .035 && (end - at) * direction > .035);
  if (direction < 0) crossings.reverse();
  const exit = crossings[0] ?? end;
  const skip = (crossings.at(-1) ?? end) - exit;
  const distance = end - start - skip;
  return (fraction: number) => {
    const position = start + fraction * distance;
    return (position - exit) * direction > 0 ? position + skip : position;
  };
}

const introFlag = "afa-intro-seen";
const motionPreference = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const subscribeMotion = (update: () => void) => {
  const media = motionPreference();
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
};
const readReduced = () => motionPreference().matches;

function isLocalInput(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  if (target.closest("dialog, input, textarea, select, [contenteditable=true]")) return true;
  for (let node: Element | null = target; node && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)) return true;
  }
  return false;
}

export function SpiderVerse() {
  const track = useRef<HTMLDivElement>(null);
  const t = useMotionValue(.2405);
  const reduced = useSyncExternalStore(subscribeMotion, readReduced, () => false);
  const remembered = useRef([...defaultStops]);
  const targetStop = useRef(firstExperience);
  const [selected, setSelected] = useState(firstExperience);
  const [desk, setDesk] = useState(JOURNEY_STOPS[firstExperience].item);
  const [view, setView] = useState<"room" | "film">();
  const [visitedRoom, setVisitedRoom] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [travelling, setTravelling] = useState(false);
  const [showLookHint, setShowLookHint] = useState(false);
  const lookHintSeen = useRef(false);
  const entryGlide = useRef(false);
  const flight = useRef<AnimationPlaybackControls | null>(null);
  const selection = JOURNEY_STOPS[selected];
  const chapter = selection.chapter;
  const boardingProgress = useSceneProgress(t, 4);
  const departure = useMotionValue(0);
  const departureAnimation = useRef<AnimationPlaybackControls | null>(null);
  const resetDeparture = useCallback(() => {
    departureAnimation.current?.stop();
    departure.set(0);
  }, [departure]);
  const launchDeparture = useCallback(() => {
    resetDeparture();
    if (readReduced()) departure.set(1);
    else departureAnimation.current = animate(departure, 1, { duration: .9, ease: [.42, 0, .25, 1] });
  }, [departure, resetDeparture]);

  const fly = useCallback((index: number, instant = false, hideCaptions = true) => {
    flight.current?.stop();
    const stop = JOURNEY_STOPS[index];
    // Each company shares a check-in desk; each project shares the screening monitor.
    const progress = stop.chapter === 1 ? .244 + stop.item * .004 :
      stop.chapter === 2 ? .480 + stop.item * .007 : stop.at;
    const distance = Math.abs(t.get() - progress);
    const rendered = !!track.current?.querySelector('.terminal-world[data-fallback="0"]');
    if (instant || !rendered || readReduced() || distance < .0005) {
      t.jump(progress);
      setTravelling(false);
      return;
    }
    const path = walkingPath(t.get(), progress);
    setTravelling(hideCaptions);
    flight.current = animate(0, 1, {
      duration: hideCaptions ? Math.min(1.06, .45 + distance * 2.35) : .32,
      ease: [.28, .06, .52, 1],
      onUpdate: fraction => t.set(path(fraction)),
      onComplete: () => { t.set(progress); flight.current = null; setTravelling(false); },
    });
  }, [t]);

  const enter = useCallback((room: number, entry = false) => {
    entryGlide.current = false;
    setShowLookHint(false);
    if (room === 0) {
      flight.current?.stop();
      setTravelling(false);
      setView("film");
      return;
    }
    const index = remembered.current[room];
    if (index === undefined) return;
    targetStop.current = index;
    setSelected(index);
    setVisitedRoom(true);
    setView("room");
    if (entry && room === 1 && !readReduced() && !track.current?.querySelector(".terminal-world")) {
      // Keep the first card usable during shader setup. Glide when the room can actually draw.
      t.jump(.2405);
      entryGlide.current = true;
    } else fly(index, entry);
    if (room !== 4) resetDeparture();
  }, [fly, t, resetDeparture]);

  const onReady = useCallback(() => {
    setReady(true);
    if (!entryGlide.current) return;
    entryGlide.current = false;
    fly(targetStop.current, false, false);
  }, [fly]);

  const navigate = useCallback((room: number) => {
    if (!CHAPTERS[room]) return;
    const hash = "#" + CHAPTERS[room].id;
    if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
    enter(room);
  }, [enter]);

  const selectItem = (item: number) => {
    const index = JOURNEY_STOPS.findIndex(stop => stop.chapter === chapter && stop.item === item);
    if (index < 0 || index === targetStop.current) return;
    entryGlide.current = false;
    remembered.current[chapter] = index;
    if (chapter === 1) setDesk(item);
    targetStop.current = index;
    setSelected(index);
    fly(index, false, false);
  };

  const finishFilm = () => {
    try { window.sessionStorage.setItem(introFlag, "1"); } catch { /* Private browsing. */ }
    window.history.replaceState(window.history.state, "", "#experience");
    enter(1, true);
    requestAnimationFrame(() => track.current?.querySelector<HTMLElement>(".tour-next")?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    let frame = 0;
    const followHash = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const url = new URL(window.location.href);
        const fromProfile = url.searchParams.get("from") === "short";
        const chapterId = airportChapter(url.hash);
        let room = Math.max(0, CHAPTERS.findIndex(item => item.id === chapterId));
        if (!chapterId) room = 1;
        if (room === 0) {
          let seen = false;
          try { seen = window.sessionStorage.getItem(introFlag) === "1"; } catch { /* Storage is optional. */ }
          if (readReduced() || (fromProfile && seen)) room = 1;
        }
        if (fromProfile) url.searchParams.delete("from");
        if (chapterId) url.hash = CHAPTERS[room].id;
        if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url.href);
        enter(room, true);
      });
    };
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", followHash); };
  }, [enter]);

  useEffect(() => {
    if (view !== "room" || detailsOpen) return;
    let wheelSum = 0, lastWheel = -Infinity, usedWheel = false;
    let start: { x: number; y: number } | undefined;
    const step = (direction: number) => {
      const room = JOURNEY_STOPS[targetStop.current].chapter + direction;
      if (room >= 1 && room <= 4) navigate(room);
    };
    const wheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || isLocalInput(event.target) || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 190) { usedWheel = false; wheelSum = 0; }
      lastWheel = now;
      if (usedWheel) return;
      wheelSum += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      if (Math.abs(wheelSum) >= 36) { usedWheel = true; step(Math.sign(wheelSum)); }
    };
    const touchStart = (event: TouchEvent) => {
      start = undefined;
      if (event.touches.length !== 1 || isLocalInput(event.target)) return;
      start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    };
    const clearStart = () => { start = undefined; };
    const touchEnd = (event: TouchEvent) => {
      if (!start || event.touches.length || !event.changedTouches.length) { clearStart(); return; }
      const dx = event.changedTouches[0].clientX - start.x, dy = event.changedTouches[0].clientY - start.y;
      clearStart();
      if (Math.abs(dy) >= 44 && Math.abs(dy) > Math.abs(dx) * 1.35) {
        if (event.cancelable) event.preventDefault();
        step(-Math.sign(dy));
      }
    };
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || isLocalInput(event.target)) return;
      if (event.key === " " && event.target instanceof Element && event.target.closest("button,a")) return;
      if (!["ArrowUp", "ArrowDown", " "].includes(event.key)) return;
      event.preventDefault();
      step(event.key === "ArrowUp" || (event.key === " " && event.shiftKey) ? -1 : 1);
    };
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchend", touchEnd, { passive: false });
    window.addEventListener("touchcancel", clearStart);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", clearStart);
      window.removeEventListener("keydown", key);
    };
  }, [view, detailsOpen, navigate]);

  useEffect(() => {
    if (chapter !== 3 || travelling || lookHintSeen.current || view !== "room") return;
    lookHintSeen.current = true;
    const frame = requestAnimationFrame(() => setShowLookHint(true));
    const timeout = window.setTimeout(() => setShowLookHint(false), 3000);
    return () => { cancelAnimationFrame(frame); clearTimeout(timeout); };
  }, [chapter, travelling, view]);
  useEffect(() => () => { flight.current?.stop(); departureAnimation.current?.stop(); }, []);

  return <main className={`tj${reduced ? " tj-reduced" : ""}`} data-shared-stop={selected} data-chapter={chapter} data-world-ready={ready} data-intro-playing={view === "film"} data-airport-view={view} data-travelling={travelling}>
    {view === "room" && <h1 className="tj-sr-only">{CHAPTERS[chapter].short} at AFA International</h1>}
    <Link className="tj-skip" href="/short">Return to the short profile</Link>
    <div className="tj-track" ref={track} inert={view !== "room"}>
      <div className="tj-stage">
        {visitedRoom && <TerminalWorld t={t} reduced={reduced} active={view === "room" && !detailsOpen} experienceIndex={desk} projectIndex={chapter === 2 ? selection.item : 0} departure={departure} onReady={onReady} allowLook={chapter === 3 && !travelling} onLook={() => setShowLookHint(false)} />}
        <div className="tj-screen-shade" aria-hidden="true" />
        {view === "room" && !travelling && <div className="tj-story-layer">
          {chapter === 1 && <ExperienceStory onSelect={selectItem} selected={selection.item} onOpenChange={setDetailsOpen} />}
          {chapter === 2 && <ProjectStory onSelect={selectItem} selected={selection.item} onOpenChange={setDetailsOpen} />}
          {chapter === 3 && <ConcourseJournal selected={selection.item} onOpenChange={setDetailsOpen} />}
          {chapter === 4 && <BoardingPass p={boardingProgress} reduced={reduced} onDeparture={launchDeparture} onReset={resetDeparture} />}
        </div>}
        {view === "room" && <>
          <JourneyHeader onPlay={() => navigate(0)} />
          <StopControls chapter={chapter} onNavigate={navigate} />
          {chapter === 3 && !travelling && showLookHint && <p className="tj-look-hint" aria-hidden="true">Drag to look around</p>}
        </>}
      </div>
    </div>
    <AnimatePresence>{view === "film" && <OpeningFilm key="arrival-film" onFinish={finishFilm} />}</AnimatePresence>
  </main>;
}
