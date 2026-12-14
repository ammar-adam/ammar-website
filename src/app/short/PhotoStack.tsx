"use client";

import Image from "next/image";
import { useState } from "react";

const snapshots = [
  { src: "/thumbs/ABOUT15.jpg", caption: "Prom night", position: "50% 45%" },
  { src: "/thumbs/ABOUT1.jpg", caption: "Soccer on Jeju Island" },
  { src: "/thumbs/ABOUT27.jpg", caption: "Pottery with CRV" },
  { src: "/thumbs/ABOUT24.jpg", caption: "Waterloo Tech Week" },
  { src: "/thumbs/ABOUT10.jpg", caption: "Roommates" },
  { src: "/thumbs/ABOUT6.jpg", caption: "A Toronto sunset", position: "50% 75%" },
];

export function PhotoStack() {
  const [current, setCurrent] = useState(0);
  const photo = snapshots[current];
  return (
    <button
      className="snapshots"
      type="button"
      onClick={() => setCurrent(index => (index + 1) % snapshots.length)}
      aria-label="Show next photo"
      aria-describedby="snapshot-caption"
    >
      {[2, 1, 0].map(depth => {
        const item = snapshots[(current + depth) % snapshots.length];
        return (
          <span className="snapshot" key={item.src} data-depth={depth} aria-hidden="true">
            <span className="snapshot-image">
              <Image src={item.src} alt="" fill loading="eager" unoptimized style={{ objectPosition: item.position }} />
            </span>
            <span className="snapshot-note">{item.caption}</span>
          </span>
        );
      })}
      <span className="snapshot-turn" aria-hidden="true">↻</span>
      <span id="snapshot-caption" className="sr-only" aria-live="polite">
        {photo.caption}, {current + 1} of {snapshots.length}
      </span>
    </button>
  );
}
