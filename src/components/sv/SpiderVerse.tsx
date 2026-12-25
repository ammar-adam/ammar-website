"use client";

import dynamic from "next/dynamic";
import { preload } from "react-dom";
import sets from "@/data/terminalSets.generated.json";
import { filmTextureSource } from "./film-textures";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, useMotionValue, type AnimationPlaybackControls } from "framer-motion";
import { anton } from "@/app/anton";
import { airportChapter } from "@/data/airportLinks";
import { JOURNEY_STOPS } from "@/data/journeyState";
import { trackSiteEvent } from "@/lib/siteAnalytics";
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

function UnavailableTerminal({ onReady }: { onReady?: () => void }) {
  useEffect(() => { onReady?.(); }, [onReady]);
  return null;
}
const TerminalWorld = dynamic(() => import("./TerminalWorld").then(module => module.TerminalWorld).catch(() => UnavailableTerminal), { ssr: false });
const firstExperience = JOURNEY_STOPS.findIndex(stop => stop.chapter === 1);
const defaultStops = [0, firstExperience, JOURNEY_STOPS.findIndex(stop => stop.chapter === 2),
  JOURNEY_STOPS.findIndex(stop => stop.chapter === 3 && stop.item === 1), JOURNEY_STOPS.length - 1];
const roomMilestones = [
  null,
  { stop: "experience", position: 1 },
  { stop: "projects", position: 2 },
  { stop: "about", position: 3 },
  { stop: "contact", position: 4 },
] as const;
// Each value is the instant the camera passes beneath an arch. On a longer
// jump, match the departing arch to the arriving one and skip the middle
// stretch. Reverse trips and clicks during a walk start from the live camera.
const thresholds = [.378, .603, .850];
// Allocate time to the tight turns at security and boarding. Equal timeline
// increments otherwise cover much more floor in those two bends.
function walkTime(position: number) {
  const turn = (from: number, to: number) => {
    const f = Math.min(1, Math.max(0, (position - from) / (to - from)));
    return f * f * (3 - 2 * f);
  };
  return position + .014 * turn(.315, .408) + .026 * turn(.550, .635) + .044 * turn(.805, .867);
}
function walkingPath(start: number, end: number) {
  const direction = Math.sign(end - start);
  const crossings = thresholds.filter(at => (at - start) * direction > .035 && (end - at) * direction > .035);
  if (direction < 0) crossings.reverse();
  const begin = walkTime(start), finish = walkTime(end), exit = walkTime(crossings[0] ?? end);
  const skip = walkTime(crossings.at(-1) ?? end) - exit;
  const distance = finish - begin - skip;
  return (fraction: number) => {
    if (fraction <= 0) return start;
    if (fraction >= 1) return end;
    const elapsed = begin + fraction * distance;
    const target = (elapsed - exit) * direction > 0 ? elapsed + skip : elapsed;
    let low = Math.min(start, end), high = Math.max(start, end);
    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2;
      if (walkTime(mid) < target) low = mid; else high = mid;
    }
    return (low + high) / 2;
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
  const [worldRequested, setWorldRequested] = useState(false);
  const [mountWorld, setMountWorld] = useState(false);
  const prepareWorld = useCallback(() => setWorldRequested(true), []);
  useEffect(() => {
    if (!worldRequested) return;
    // Overlap first-room assets with the Three.js download. The film has
    // already buffered at this point. Match ImageLoader and fetch credentials.
    const { url, hash } = sets.atrium;
    preload(url + "?v=" + hash, { as: "fetch", crossOrigin: "anonymous" });
    for (const src of ["/art/terminal-city-v3.webp", "/art/traveler-v2.webp"]) {
      preload(filmTextureSource(src), { as: "image", crossOrigin: "anonymous" });
    }
    // Commit the playable film or the interactive gate before constructing a
    // cold WebGL context. The terminal then prepares a single frame underneath.
    let timer = 0;
    const frame = requestAnimationFrame(() => { timer = window.setTimeout(() => setMountWorld(true), 0); });
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [worldRequested]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [hasCanvas, setHasCanvas] = useState(false);
  const [sportsWall, setSportsWall] = useState(false);
  const sportsMix = useMotionValue(0);
  const wallAnimation = useRef<AnimationPlaybackControls | null>(null);
  const faceWall = useCallback((show: boolean, duration = .85) => {
    wallAnimation.current?.stop();
    setSportsWall(show);
    const target = Number(show);
    if (!duration || readReduced() || sportsMix.get() === target) sportsMix.jump(target);
    else wallAnimation.current = animate(sportsMix, target, { duration, ease: [.36, .08, .24, 1] });
  }, [sportsMix]);
  const [travelling, setTravelling] = useState(false);
  const [showLookHint, setShowLookHint] = useState(false);
  const lookHintSeen = useRef(false);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const onLook = useCallback(() => {
    // Once a drag turns the camera, lifting the finger can't also change rooms.
    swipeStart.current = null;
    setShowLookHint(false);
  }, []);
  const entryGlide = useRef(false);
  const flight = useRef<AnimationPlaybackControls | null>(null);
  const selection = JOURNEY_STOPS[selected];
  const chapter = selection.chapter;
  const trackedEntry = useRef(false);
  const lastRoom = useRef<number | null>(null);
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
      duration: hideCaptions ? Math.min(1.85, 1.06 + distance * 2.85) : .32,
      ease: [.27, .14, .51, .96],
      onUpdate: fraction => t.set(path(fraction)),
      onComplete: () => { t.set(progress); flight.current = null; setTravelling(false); },
    });
  }, [t]);

  const enter = useCallback((room: number, entry = false) => {
    entryGlide.current = false;
    setShowLookHint(false);
    if (room !== 3) faceWall(false, entry || room === 0 ? 0 : .38);
    if (room === 0) {
      flight.current?.stop();
      t.jump(.244 + JOURNEY_STOPS[remembered.current[1]].item * .004);
      setTravelling(false);
      setView("film");
      return;
    }
    const index = remembered.current[room];
    if (index === undefined) return;
    targetStop.current = index;
    setSelected(index);
    prepareWorld();
    setView("room");
    if (entry && room === 1 && !readReduced() && !track.current?.querySelector(".terminal-world")) {
      // Keep the first card usable during shader setup. Glide when the room can actually draw.
      t.jump(.2405);
      entryGlide.current = true;
    } else fly(index, entry);
    if (room !== 4) resetDeparture();
  }, [fly, t, resetDeparture, prepareWorld, faceWall]);

  const onReady = useCallback(() => {
    setReady(true);
    setHasCanvas(!!track.current?.querySelector('.terminal-world[data-fallback="0"]'));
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
        if (!trackedEntry.current) {
          trackedEntry.current = true;
          trackSiteEvent("airport_entered", { entry: fromProfile ? "paper_plane" : "direct" });
        }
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
    // Match the interactive story layer. It can be used before WebGL is ready.
    if (view !== "room" || travelling || lastRoom.current === chapter) return;
    const milestone = roomMilestones[chapter];
    if (!milestone) return;
    lastRoom.current = chapter;
    trackSiteEvent("airport_stop_reached", milestone);
  }, [view, travelling, chapter]);

  useEffect(() => {
    if (view !== "room" || detailsOpen) return;
    let wheelSum = 0, lastWheel = -Infinity, usedWheel = false;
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
    const clearStart = () => { swipeStart.current = null; };
    const touchStart = (event: TouchEvent) => {
      clearStart();
      if (event.touches.length !== 1 || event.defaultPrevented) return;
      if (event.target instanceof Element && event.target.closest("button, a, [role=button], [role=link]")) return;
      if (isLocalInput(event.target)) return;
      swipeStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    };
    const touchEnd = (event: TouchEvent) => {
      const start = swipeStart.current;
      clearStart();
      if (!start || event.defaultPrevented || event.touches.length || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - start.x, dy = event.changedTouches[0].clientY - start.y;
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
      clearStart();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", clearStart);
      window.removeEventListener("keydown", key);
    };
  }, [view, detailsOpen, navigate]);

  useEffect(() => {
    if (chapter !== 3 || !hasCanvas || travelling || lookHintSeen.current || view !== "room") return;
    lookHintSeen.current = true;
    const frame = requestAnimationFrame(() => setShowLookHint(true));
    const timeout = window.setTimeout(() => setShowLookHint(false), 3000);
    return () => { cancelAnimationFrame(frame); clearTimeout(timeout); };
  }, [chapter, hasCanvas, travelling, view]);
  useEffect(() => () => { flight.current?.stop(); wallAnimation.current?.stop(); departureAnimation.current?.stop(); }, []);

  return <main className={`tj ${anton.variable}${reduced ? " tj-reduced" : ""}`} data-shared-stop={selected} data-chapter={chapter} data-world-ready={ready} data-intro-playing={view === "film"} data-airport-view={view} data-travelling={travelling}>
    {view === "room" && <h1 className="tj-sr-only">{CHAPTERS[chapter].short} at AFA International</h1>}
    <Link className="tj-skip" href="/">Return to the short profile</Link>
    <div className="tj-track" ref={track} inert={view !== "room"}>
      <div className="tj-stage">
        <div className="tj-terminal-map" aria-hidden="true">
          <div className="tj-map-runway" />
          <div className="tj-map-concourse"><i /><i /><i /><i /></div>
          <div className="tj-map-label"><span>Gate {CHAPTERS[chapter].gate}</span><strong>{CHAPTERS[chapter].label}</strong></div>
        </div>
        {mountWorld && <TerminalWorld t={t} sportsMix={sportsMix} sportsWall={sportsWall} reduced={reduced} preparing={view === "film"} active={view === "room" && !detailsOpen} experienceIndex={desk} projectIndex={chapter === 2 ? selection.item : 0} departure={departure} onReady={onReady} allowLook={view === "room" && chapter < 4 && hasCanvas && !travelling} onLook={onLook} />}
        <div className="tj-screen-shade" aria-hidden="true" />
        {view === "room" && !travelling && <div className="tj-story-layer">
          {chapter === 1 && <ExperienceStory onSelect={selectItem} selected={selection.item} />}
          {chapter === 2 && <ProjectStory onSelect={selectItem} selected={selection.item} />}
          {chapter === 3 && <ConcourseJournal selected={selection.item} onOpenChange={setDetailsOpen} sportsWall={sportsWall} onTurn={hasCanvas ? () => { setShowLookHint(false); faceWall(!sportsWall); } : undefined} />}
          {chapter === 4 && <BoardingPass p={boardingProgress} reduced={reduced} onDeparture={launchDeparture} onReset={resetDeparture} />}
        </div>}
        {view === "room" && <>
          <JourneyHeader onPlay={() => navigate(0)} />
          <StopControls chapter={chapter} onNavigate={navigate} />
          {chapter === 3 && !travelling && showLookHint && <p className="tj-look-hint" aria-hidden="true">Drag to look around</p>}
        </>}
      </div>
    </div>
    <AnimatePresence>{view === "film" && <OpeningFilm key="arrival-film" roomReady={ready} onFinish={finishFilm} onPrepare={prepareWorld} />}</AnimatePresence>
  </main>;
}
