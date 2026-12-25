"use client";

import { PAINTED_COPY } from "@/data/copy";
import { trackSiteEvent } from "@/lib/siteAnalytics";

import { FilmTitle } from "./FilmTitle";
import { INTRO_COPY, introBeatAt, UI_COPY } from "@/data/copy";
import { JourneyHeader } from "./JourneyHeader";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useIsPresent } from "framer-motion";
import "./opening-film.css";

// Browsers cache /film/*?v= for a year, so bump this when replacing any film file.
const FILM_VERSION = "mobile-v9";
const PORTRAIT_MEDIA = "(orientation: portrait) and (max-width: 720px), (orientation: portrait) and (pointer: coarse) and (max-width: 1100px)";
const MOBILE_LANDSCAPE_MEDIA = "(orientation: landscape) and (max-width: 720px), (orientation: landscape) and (pointer: coarse) and (max-width: 1100px), (orientation: landscape) and (pointer: coarse) and (max-height: 720px)";
const PROFILES = {
  desktop: { width: 1920, height: 1080, framerate: 60, bitrate: 6000000, codec: "av01.0.09M.08" },
  portrait: { width: 720, height: 1560, framerate: 30, bitrate: 2000000, codec: "av01.0.08M.08" },
  "mobile-landscape": { width: 960, height: 540, framerate: 30, bitrate: 2000000, codec: "av01.0.08M.08" },
} as const;
type FilmProfile = keyof typeof PROFILES;
type PlaybackState = "loading" | "playing" | "blocked" | "error";

function constrainedConnection() {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string; downlink?: number };
  }).connection;
  return Boolean(connection?.saveData || /^(slow-)?2g$|^3g$/.test(connection?.effectiveType ?? "")
    || connection?.downlink !== undefined && connection.downlink > 0 && connection.downlink < 1.5);
}

function chooseProfile(): FilmProfile {
  if (window.matchMedia(PORTRAIT_MEDIA).matches) return "portrait";
  if (window.matchMedia(MOBILE_LANDSCAPE_MEDIA).matches) return "mobile-landscape";
  if (constrainedConnection()) return window.matchMedia("(orientation: portrait)").matches ? "portrait" : "mobile-landscape";
  return "desktop";
}

export function OpeningFilm({ onFinish, onPrepare, roomReady }: { onFinish: () => void; onPrepare: () => void; roomReady: boolean }) {
  const present = useIsPresent();
  const finish = useRef(onFinish);
  const skipButton = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [beat, setBeat] = useState(0);
  const caption = INTRO_COPY[beat];
  const [selection, setSelection] = useState<{ profile: FilmProfile; source: string }>();
  const source = selection?.source;
  const [playback, setPlayback] = useState<PlaybackState>("loading");
  const [hasFrame, setHasFrame] = useState(false);
  const [ended, setEnded] = useState(false);
  const finished = useRef(false);
  const leave = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    trackSiteEvent("airport_intro_finished", { outcome: video.current?.ended ? "completed" : "skipped" });
    video.current?.pause();
    finish.current();
  }, []);
  const warmed = useRef(false);
  useEffect(() => { finish.current = onFinish; }, [onFinish]);
  useEffect(() => {
    if (playback === "blocked" || playback === "error") onPrepare();
  }, [playback, onPrepare]);
  useEffect(() => {
    if (!ended || !present) return;
    if (roomReady) { leave(); return; }
    // Hold the actual last frame briefly if the first GPU frame is about to
    // arrive. The Skip button always opens the interactive terminal immediately.
    const timer = window.setTimeout(leave, 280);
    return () => clearTimeout(timer);
  }, [ended, present, roomReady, leave]);

  useEffect(() => {
    const profile = chooseProfile();
    const capability = PROFILES[profile];
    let stopped = false, settled = false;
    const choose = (av1: boolean) => {
      if (stopped || settled) return;
      settled = true;
      setSelection({ profile, source: `/film/arrival-${profile}${av1 ? "-av1" : ""}.mp4?v=${FILM_VERSION}` });
    };
    // Prefer the smaller film only when the device reports smooth hardware
    // decoding. Older phones retain H.264 instead of expensive software AV1.
    if (!navigator.mediaCapabilities?.decodingInfo) { choose(false); return; }
    const fallback = window.setTimeout(() => choose(false), 150);
    navigator.mediaCapabilities.decodingInfo({type:"file",video:{
      contentType:`video/mp4; codecs="${capability.codec}"`,
      width:capability.width,height:capability.height,
      bitrate:capability.bitrate,framerate:capability.framerate,
    }}).then(info => { clearTimeout(fallback); choose(info.supported && info.smooth && info.powerEfficient); })
      .catch(() => { clearTimeout(fallback); choose(false); });
    return () => { stopped = true; clearTimeout(fallback); };
  }, []);

  useEffect(() => {
    const media = video.current;
    if (!media || !source) return;
    let active = true;
    media.muted = true; media.playbackRate = 1;
    // Safari and data-saving browsers can reject autoplay despite muted +
    // playsInline. Keep the first-frame poster and expose a real play control.
    void media.play().catch((error: unknown) => {
      if (active && !(error instanceof DOMException && error.name === "AbortError")) setPlayback("blocked");
    });
    return () => { active = false; };
  }, [source]);

  const playIntro = () => {
    const media = video.current;
    if (!media) return;
    if (media.error) media.load();
    media.muted = true; media.playbackRate = 1;
    setPlayback("loading");
    void media.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) setPlayback("blocked");
    });
  };

  const mediaError = () => {
    setHasFrame(false);
    if (selection?.source.includes("-av1.mp4")) {
      setBeat(0);
      setPlayback("loading");
      setSelection({ ...selection, source: selection.source.replace("-av1.mp4", ".mp4") });
    } else setPlayback("error");
  };

  useEffect(() => {
    if (!present) return;
    // The visible Skip control remains available even if autoplay is blocked.
    // Let the actual six-second film finish instead of cutting it by wall time.
    skipButton.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !event.defaultPrevented) leave(); };
    window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("keydown", escape); };
  }, [present, leave]);

  return <motion.section className="opening-film" aria-label="Introduction" data-film-profile={selection?.profile}
    inert={!present} aria-hidden={!present} initial={false} exit={{ opacity: 0 }} transition={{ duration: .22 }} style={{ pointerEvents: present ? "auto" : "none" }}>
    <picture className="of-poster"><source media={PORTRAIT_MEDIA} srcSet={`/film/arrival-portrait.webp?v=${FILM_VERSION}`} /><source media={MOBILE_LANDSCAPE_MEDIA} srcSet={`/film/arrival-mobile-landscape.webp?v=${FILM_VERSION}`} /><img src={`/film/arrival-${selection?.profile ?? "desktop"}.webp?v=${FILM_VERSION}`} alt="" /></picture>
    <video ref={video} className="of-video" data-has-frame={hasFrame} src={source} autoPlay muted playsInline preload="auto" onPlaying={() => { setHasFrame(true); setPlayback("playing"); }} onTimeUpdate={event => {
      const media = event.currentTarget;
      setBeat(introBeatAt(media.currentTime));
      if (warmed.current || media.paused || media.currentTime < .12 || !media.buffered.length) return;
      const buffered = media.buffered.end(media.buffered.length - 1);
      const runway = constrainedConnection() ? media.duration - .15 : Math.min(media.duration - .15, media.currentTime + 1.25);
      if (buffered < runway) return;
      warmed.current = true;
      onPrepare();
    }} onEnded={() => setEnded(true)} onError={mediaError} aria-hidden="true" tabIndex={-1} />
    <div className="of-shade" />
    <JourneyHeader />
    <div key={beat} data-intro-beat={beat} className={`of-caption${caption.lines.length && beat > 0 ? " of-named" : ""}${!caption.lines.length ? " of-aside-only" : ""}`} aria-live="off">
      {caption.pre && <p>{caption.pre}</p>}
      {caption.lines.length > 0 && <h2><FilmTitle words={caption.lines} /></h2>}
      <p>{caption.aside}</p>
    </div>
    {(playback === "blocked" || playback === "error") && <button className="of-play" type="button" onClick={playIntro}><span aria-hidden="true">{PAINTED_COPY.arrowLabelLabelLabel}</span> {PAINTED_COPY.playIntro}</button>}
    <span className="of-playback-status" role="status">{playback === "blocked" ? "Autoplay paused. Play the intro or skip to the terminal." : playback === "error" ? "The intro could not load. Play to retry, or skip to the terminal." : ""}</span>
    <button ref={skipButton} className="of-skip" type="button" onClick={leave}>{UI_COPY.skip} <span aria-hidden="true">{PAINTED_COPY.arrow}</span></button>
  </motion.section>;
}
