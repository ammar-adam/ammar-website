"use client";

import { PAINTED_COPY } from "@/data/copy";

import "./terminal-journey.css";

import dynamic from "next/dynamic";
import Link from "next/link";
import "./film-type.css";
import { DepartureDirectory } from "./DepartureDirectory";
import { ConcourseJournal } from "./ConcourseJournal";
import { JourneyHeader } from "./JourneyHeader";
import { OpeningFilm } from "./OpeningFilm";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useScroll, useSpring, useTransform, type AnimationPlaybackControls } from "framer-motion";
import { ExperienceStory, ProjectStory } from "./TerminalStory";
import { BoardingPass } from "./BoardingPass";
import { CHAPTERS, CUTS, useSceneProgress } from "./timeline";
import { StopControls } from "./MobileJourneyControls";
import "./mobile-airport.css";
import { JOURNEY_STOPS, journeyStopAt } from "@/data/journeyState";
import { airportChapter } from "@/data/airportLinks";
import { desktopStoryAt, desktopScrollAt, phoneStoryAt, phoneScrollAt } from "./mobile-scroll";

const TerminalWorld = dynamic(() => import("./TerminalWorld").then(module => module.TerminalWorld), { ssr: false });
const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (update: () => void) => {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};
const readMotionPreference = () => window.matchMedia(motionQuery).matches;
const phoneQuery = "(max-width: 720px), (pointer: coarse) and (max-width: 1050px)";
const subscribePhone = (update: () => void) => {
  const query = window.matchMedia(phoneQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};
const readPhone = () => window.matchMedia(phoneQuery).matches;
const firstStop = phoneStoryAt(0);

export function SpiderVerse() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollY, scrollYProgress } = useScroll();
  const phone = useSyncExternalStore(subscribePhone, readPhone, () => false);
  const phoneSpan = useMotionValue(1);
  const reduced = useSyncExternalStore(subscribeMotion, readMotionPreference, () => false);
  const storyProgress = useTransform(() => phone
    ? phoneStoryAt(scrollY.get() / phoneSpan.get())
    : desktopStoryAt(scrollYProgress.get()));
  const smooth = useSpring(storyProgress, { stiffness: 190, damping: 35, mass: .38, restDelta: .00002 });
  // Native touch already carries momentum. A second spring makes the view lag behind the finger.
  const t = reduced || phone ? storyProgress : smooth;
  const scrollFraction = phone ? phoneScrollAt : desktopScrollAt;
  const progressBar = useTransform(t, scrollFraction);
  const scrollAnimation = useRef<AnimationPlaybackControls | null>(null);
  const seek = useCallback((progress: number, immediate = false) => {
    const node = track.current;
    if (!node) return;
    scrollAnimation.current?.stop();
    const range = phone ? phoneSpan.get() : node.offsetHeight - window.innerHeight;
    const fraction = phone ? phoneScrollAt(progress) : desktopScrollAt(progress);
    const destination = node.offsetTop + range * Math.max(0, Math.min(1, fraction));
    if (immediate || reduced) {
      window.scrollTo({ top: destination, behavior: "instant" });
      smooth.jump(progress);
      return;
    }
    const from = window.scrollY;
    scrollAnimation.current = animate(from, destination, {
      duration: .25,
      ease: [.4, 0, .2, 1],
      onUpdate: top => window.scrollTo({ top, behavior: "instant" }),
    });
  }, [phone, phoneSpan, reduced, smooth]);
  useEffect(() => {
    const cancel = () => scrollAnimation.current?.stop();
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("wheel", cancel, { passive: true });
    return () => { cancel(); window.removeEventListener("touchstart", cancel); window.removeEventListener("wheel", cancel); };
  }, []);
  const subscribeTimeline = useCallback((update: () => void) => t.on("change", update), [t]);
  const readStop = useCallback(() => journeyStopAt(t.get()), [t]);
  const sharedStop = useSyncExternalStore(subscribeTimeline, readStop, () => 0);
  const selection = JOURNEY_STOPS[sharedStop];
  const chapter = selection?.chapter ?? 1;
  const experience = chapter === 1 ? selection?.item ?? 0 : 0;
  const project = chapter === 2 ? selection.item : 0;
  const boardingProgress = useSceneProgress(t, 4);
  const departure = useMotionValue(0);
  const departureAnimation = useRef<AnimationPlaybackControls | null>(null);
  const resetDeparture = useCallback(() => {
    departureAnimation.current?.stop();
    departure.set(0);
  }, [departure]);
  const launchDeparture = useCallback(() => {
    departureAnimation.current?.stop();
    departure.set(0);
    if (reduced) departure.set(1);
    else departureAnimation.current = animate(departure, 1, { duration: .9, ease: [.42, 0, .25, 1] });
  }, [departure, reduced]);
  useEffect(() => {
    if (chapter !== 4) { departureAnimation.current?.stop(); departure.set(0); }
    return () => departureAnimation.current?.stop();
  }, [chapter, departure]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  // Only the browser knows the hash. Avoid flashing the board before a film or room deep link.
  const [view, setView] = useState<"board" | "room" | "film">();
  const [visitedRoom, setVisitedRoom] = useState(false);
  const [lookHint, setLookHint] = useState(false);
  const lookHintSeen = useRef(false);
  const lookHintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissLookHint = useCallback(() => setLookHint(false), []);
  useEffect(() => {
    if (chapter !== 3 || lookHintSeen.current || view !== "room") return;
    const frame = requestAnimationFrame(() => {
      lookHintSeen.current = true;
      setLookHint(true);
      lookHintTimer.current = setTimeout(dismissLookHint, 4000);
    });
    return () => cancelAnimationFrame(frame);
  }, [chapter, view, dismissLookHint]);
  useEffect(() => () => {
    if (lookHintTimer.current) clearTimeout(lookHintTimer.current);
  }, []);
  useEffect(() => {
    if (view === "room") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [view]);
  const onReady = useCallback(() => setReady(true), []);

  // Reserve a stable distance per orientation. Safari's toolbar can change the
  // visible height without changing either progress or the WebGL buffer size.
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    let width = window.innerWidth, frame = 0;
    const configure = () => {
      if (phone) {
        const span = window.innerHeight * 6;
        phoneSpan.set(span);
        node.style.height = "calc(" + span + "px + 100lvh)";
      } else node.style.removeProperty("height");
    };
    configure();
    const resize = () => {
      if (width === window.innerWidth) return;
      const held = storyProgress.get();
      width = window.innerWidth;
      scrollAnimation.current?.stop();
      configure();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => seek(held, true));
    };
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); };
  }, [phone, phoneSpan, seek, storyProgress]);

  // The board and film share the route with the rooms. Only a room visit needs WebGL.
  const visit = useCallback((index: number | "board") => {
    scrollAnimation.current?.stop();
    if (index === "board") {
      setView("board");
      return;
    }
    if (index === 0) {
      setView("film");
      return;
    }
    setVisitedRoom(true);
    setView("room");
    seek(index === 1 ? firstStop : CHAPTERS[index].at, true);
  }, [seek]);

  const navigate = (index: number | "board", replace = false) => {
    const hash = "#" + (index === "board" ? "terminal" : CHAPTERS[index].id);
    if (window.location.hash !== hash) {
      if (replace) window.history.replaceState(window.history.state, "", hash);
      else window.history.pushState(window.history.state, "", hash);
    }
    visit(index);
    if (index === "board") {
      requestAnimationFrame(() => document.getElementById("departure-board-title")?.focus({ preventScroll: true }));
    } else if (index !== 0 && view === "board") {
      requestAnimationFrame(() => track.current?.querySelector<HTMLButtonElement>(".journey-board-button")?.focus({ preventScroll: true }));
    }
  };

  const selectItem = (item: number) => {
    const stop = JOURNEY_STOPS.find(stop => stop.chapter === chapter && stop.item === item);
    if (stop) seek(stop.at, true);
  };

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (view !== "room" || detailsOpen || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (document.querySelector("dialog[open]")) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input,textarea,select,[contenteditable='true']")) return;
      if (event.key === " " && target instanceof HTMLElement && target.closest("a,button")) return;
      const backwards = event.key === "ArrowUp" || (event.key === " " && event.shiftKey);
      if (!backwards && event.key !== "ArrowDown" && event.key !== " ") return;
      event.preventDefault();
      const next = JOURNEY_STOPS[journeyStopAt(t.get()) + (backwards ? -1 : 1)];
      if (next) seek(next.at);
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [detailsOpen, view, seek, t]);

  useEffect(() => {
    let frame = 0;
    const followHash = () => {
      const id = airportChapter(window.location.hash);
      const index = CHAPTERS.findIndex(chapter => chapter.id === id);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (index < 0 || (index === 0 && readMotionPreference())) {
          visit("board");
          if (index === 0) window.history.replaceState(window.history.state, "", "#terminal");
        } else {
          visit(index);
          if (window.location.hash !== "#" + id) window.history.replaceState(window.history.state, "", "#" + id);
        }
      });
    };
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", followHash); };
  }, [visit]);

  return <main className={`tj${reduced ? " tj-reduced" : ""}`} data-shared-stop={sharedStop} data-phone-journey={phone} data-chapter={chapter} data-world-ready={ready} data-intro-playing={view === "film"} data-airport-view={view}>
    {view === "room" && <h1 className="tj-sr-only">{CHAPTERS[chapter].short} at AFA International</h1>}
    <Link className="tj-skip" href="/short">Return to the short profile</Link>
    {view === "board" && <DepartureDirectory onNavigate={navigate} />}
    <div className="tj-track" ref={track} inert={view !== "room"}>
      <div className="tj-stage">
        {visitedRoom && <TerminalWorld t={t} reduced={reduced} active={view === "room" && !detailsOpen} experienceIndex={experience} projectIndex={project} departure={departure} onReady={onReady} allowLook={chapter === 3} onLook={dismissLookHint} />}
        <div className="tj-screen-shade" aria-hidden="true" />
        {view === "room" && <div className="tj-story-layer">
          {chapter === 1 && <ExperienceStory selected={experience} onOpenChange={setDetailsOpen} />}
          {chapter === 2 && <ProjectStory selected={project} onOpenChange={setDetailsOpen} />}
          {chapter === 3 && <ConcourseJournal selected={selection.item} onOpenChange={setDetailsOpen} />}
          {chapter === 4 && <BoardingPass p={boardingProgress} reduced={reduced} onDeparture={launchDeparture} onReset={resetDeparture} />}
        </div>}
        {view === "room" && <>
          <JourneyHeader onBoard={() => navigate("board")} onPlay={() => navigate(0)} />
          <StopControls chapter={chapter} selected={selection?.item ?? 0} onSelect={selectItem} onNavigate={navigate} onBoard={() => navigate("board")} />
        </>}
        <AnimatePresence>{view === "room" && chapter === 3 && lookHint && <motion.p key="look-hint" className="tj-look-hint" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .2 }}>{PAINTED_COPY.dragToLookAround}</motion.p>}</AnimatePresence>
        <div className="tj-progress" aria-hidden="true"><motion.div style={{ scaleX: progressBar }} />{CUTS.slice(1).map(cut => <i key={cut} style={{ left: `${scrollFraction(cut) * 100}%` }} />)}</div>
      </div>
    </div>
    {view === "film" && <OpeningFilm onFinish={() => navigate("board", true)} />}
  </main>;
}
