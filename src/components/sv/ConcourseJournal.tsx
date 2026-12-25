"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { aboutPhotos } from "@/data/about";
import { CAFE_LINKS } from "@/data/copy";
import { memorySequence } from "./memorySequence";
import "./concourse-journal.css";

const descriptions: Record<string, string> = {
  "/ABOUT1.jpg": "A group standing on a sandy beach, with a green island behind them.",
  "/ABOUT2.jpg": "Friends posing under blue and silver balloons at a conference.",
  "/ABOUT3.jpg": "Three people standing together in a gym, two in matching red shirts.",
  "/ABOUT4.jpg": "Friends in front of a warmly lit castle at night.",
  "/ABOUT5.jpg": "Three friends posing between two Madagascar characters.",
  "/ABOUT6.jpg": "An orange sunset below a band of blue clouds.",
  "/ABOUT7.jpg": "Two golfers standing together on a sunlit fairway.",
  "/ABOUT8.jpg": "A group selfie in a busy theme park.",
  "/ABOUT9.jpg": "Friends seated around a long table under a chandelier.",
  "/ABOUT10.jpg": "Two roommates smiling in a crowded room.",
  "/ABOUT11.jpg": "Three iced drinks on a wooden table.",
  "/ABOUT12.jpg": "A graduate in cap and gown standing between two friends.",
  "/ABOUT13.jpg": "A group posing beside a banner in a brick hall.",
  "/ABOUT14.jpg": "Friends gathered at an ice cream counter.",
  "/ABOUT15.jpg": "Three friends in tuxedos standing outdoors.",
  "/ABOUT16.jpg": "A group selfie from oversized red chairs in the sunshine.",
  "/ABOUT17.jpg": "Friends leaning in for a group photo from below.",
  "/ABOUT18.jpg": "Ammar holding a traffic cone.",
  "/ABOUT19.jpg": "A narrow band of orange light over a dark skyline.",
  "/ABOUT21.jpg": "Two people holding up event signs in front of a paper-covered wall.",
  "/ABOUT22.jpg": "A large group gathered on outdoor steps behind a black-and-white mascot.",
  "/ABOUT24.jpg": "A group posing together in front of a dark event backdrop.",
  "/ABOUT25.jpg": "A large soccer tournament display outside a stadium.",
  "/ABOUT26.jpg": "A tilted snapshot of a group beneath red and white stripes.",
  "/ABOUT27.jpg": "Two people working side by side with clay.",
};

// The strip draws photos at about 46x36, so it has its own small copies (cover 162x132).
// A new album photo needs one in public/thumbs/strip, or its thumbnail will be broken.
// The larger /thumbs/*.jpg files are phone textures for the 3D café.
const stripThumb = (src: string) => `/thumbs/strip${src.replace(/\.jpg$/, ".webp")}`;

type JournalProps = {
  selected: number;
  sportsWall?: boolean;
  onTurn?: () => void;
  onOpenChange?: (open: boolean) => void;
};

function Interest({ kind, children }: { kind: "liverpool" | "beli"; children: string }) {
  const link = CAFE_LINKS[kind];
  return (
    <a className={`cj-${kind}`} href={link.href} aria-label={children} title={link.label} target="_blank" rel="noreferrer">
      {children}<img src={link.image} alt={link.alt} width={16} height={18} />
    </a>
  );
}

export function ConcourseJournal({ selected, onOpenChange, sportsWall, onTurn }: JournalProps) {
  const [open, setOpen] = useState(false);
  const cover = memorySequence.find(photo => photo.group === selected)?.photoIndex ?? 0;
  const button = useRef<HTMLButtonElement>(null);
  const dialogId = useId();

  return <>
    <div className="mf-panel cj-postcard">
      {sportsWall ? <p>
        Four bounces, a bat flip, and a keeper scoring in stoppage time. I could watch these on repeat.
      </p> : <p>
        I’ve supported <Interest kind="liverpool">Liverpool</Interest> since I was 12. I love <Interest kind="beli">trying new food</Interest> and I’m on the hunt for the best shawarma in the GTA! Look around for a few of my other favourites.
      </p>}
      <div className="cj-actions"><button
        ref={button}
        type="button"
        className="cj-launcher"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        onClick={() => setOpen(true)}
      >
        <img src={stripThumb(aboutPhotos[cover].src)} width={48} height={38} alt="" />
        <span>Photo album</span>
        <span className="cj-count" aria-hidden="true">{aboutPhotos.length} photos</span>
        <span className="cj-launch-arrow" aria-hidden="true">↗</span>
      </button>
      {onTurn && <button type="button" className="cj-turn-wall" onClick={onTurn}>
        {sportsWall ? "Back to café" : "Sports wall"} <span aria-hidden="true">{sportsWall ? "↶" : "↷"}</span>
      </button>}</div>
    </div>
    {open && <Album
      id={dialogId}
      onOpenChange={onOpenChange}
      onClose={() => {
        setOpen(false);
        button.current?.focus({ preventScroll: true });
      }}
    />}
  </>;
}

function Album({ id, onOpenChange, onClose }: {
  id: string;
  onOpenChange?: (open: boolean) => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const startTouch = useRef<{ x: number; y: number } | null>(null);
  const photo = aboutPhotos[index];
  const count = aboutPhotos.length;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    onOpenChange?.(true);
    return () => {
      document.body.style.overflow = overflow;
      onOpenChange?.(false);
    };
  }, [onOpenChange]);

  useEffect(() => {
    const rail = strip.current;
    const active = rail?.querySelector<HTMLButtonElement>('[aria-current="true"]');
    if (!rail || !active) return;
    rail.scrollLeft = active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2;
    if (rail.contains(document.activeElement)) active.focus({ preventScroll: true });
  }, [index]);

  function step(direction: number) {
    setIndex(current => (current + direction + count) % count);
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case "ArrowRight": step(1); break;
      case "ArrowLeft": step(-1); break;
      case "Home": setIndex(0); break;
      case "End": setIndex(count - 1); break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  function finishSwipe(event: TouchEvent<HTMLElement>) {
    const start = startTouch.current;
    startTouch.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch || event.touches.length > 0) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }

  return <dialog ref={dialog} id={id} className="cj-album" aria-labelledby={`${id}-title`}
    onKeyDown={handleKeys}
    onClose={onClose}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
    }}
  >
    <header className="cj-heading">
      <h2 id={`${id}-title`}>Photo album</h2>
      <button type="button" className="cj-close" aria-label="Close photo album" onClick={() => dialog.current?.close()}>
        Close <span aria-hidden="true">×</span>
      </button>
    </header>

    <figure className="cj-page">
      <div className="cj-mat"
        onTouchStart={event => {
          const touch = event.touches[0];
          startTouch.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={finishSwipe}
        onTouchCancel={() => { startTouch.current = null; }}
      >
        <img key={photo.src} className="cj-photo" src={photo.src} alt={descriptions[photo.src] ?? photo.caption} draggable={false} />
      </div>
      <figcaption className="cj-note" aria-live="polite" aria-atomic="true">
        <span className="cj-caption">{photo.caption}</span>
        <span className="cj-number"><span className="tj-sr-only">Photo </span>{String(index + 1).padStart(2, "0")} / {count}</span>
      </figcaption>
    </figure>

    <nav className="cj-browser" aria-label="Browse album">
      <button type="button" className="cj-turn" aria-label="Previous photo" onClick={() => step(-1)}>←</button>
      <div className="cj-strip" ref={strip}>
        {aboutPhotos.map((item, position) => <button key={item.src} type="button"
          aria-label={`Photo ${position + 1}, ${item.caption}`}
          aria-current={position === index ? "true" : undefined}
          tabIndex={position === index ? 0 : -1}
          onClick={() => setIndex(position)}
        >
          <img src={stripThumb(item.src)} alt="" loading="lazy" width={48} height={38} />
        </button>)}
      </div>
      <button type="button" className="cj-turn" aria-label="Next photo" onClick={() => step(1)}>→</button>
    </nav>
  </dialog>;
}
