const mobileSources = new Map([
  ["/art/terminal-city-v3.webp", "/art/terminal-city-v3-mobile.webp"],
  ["/art/terminal-graffiti-v1.webp", "/art/terminal-graffiti-v1-mobile.webp"],
  ["/art/references/coastal-road.webp", "/art/references/coastal-road-mobile.webp"],
  ["/art/references/himalayan-friends.webp", "/art/references/himalayan-friends-mobile.webp"],
]);

export function prefersSmallTextures() {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse), (max-width: 720px)").matches;
}

// Resolve only the network URL so texture caches can keep their original keys.
export function filmTextureSource(src: string, small = prefersSmallTextures()) {
  return small ? mobileSources.get(src) ?? src : src;
}

// Preserve design coordinates and glyph metrics while limiting GPU uploads.
export function printCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  const scale = Math.max(width, height) > 640 && prefersSmallTextures() ? .5 : 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  context?.scale(canvas.width / width, canvas.height / height);
  return { canvas, context };
}
