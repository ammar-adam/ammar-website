import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";

const compactLayout = "(max-width: 640px)";
function subscribe(resize: () => void) {
  const query = window.matchMedia(compactLayout);
  query.addEventListener("change", resize);
  return () => query.removeEventListener("change", resize);
}

export function useCompactLayout() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(compactLayout).matches, () => false);
}

// Don't collapse a row above the pointer while it moves down the page.
// Changing columns replaces just that row's preview. Clicks stay pinned.
export function usePreviewRows() {
  const [rows, setRows] = useState<{ slug: string; top: number }[]>([]);
  useEffect(() => {
    if (!rows.length) return;
    function escape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setRows([]);
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [rows.length]);

  return {
    clear: () => setRows([]),
    item: (slug: string) => ({
      preview: rows.some(item => item.slug === slug),
      onPreview: (entry: HTMLElement | null) => {
        if (!entry) {
          setRows(old => old.filter(item => item.slug !== slug));
          return;
        }
        // Use the rendered row so this also works when the project grid stacks.
        const top = entry.offsetTop;
        setRows(old => [...old.filter(item => item.top < top && item.slug !== slug), { slug, top }]);
      },
    }),
  };
}

export type PreviewItem = { preview: boolean; onPreview: (entry: HTMLElement | null) => void };

export function useInlineStory({ preview, onPreview }: PreviewItem) {
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const open = pinned || preview || focused;

  function cancelHover() {
    window.clearTimeout(timer.current);
  }

  useEffect(() => cancelHover, []);

  useEffect(() => {
    if (!pinned) return;
    const timer = window.setTimeout(() => {
      const entry = button.current?.parentElement;
      if (entry && entry.getBoundingClientRect().bottom > window.innerHeight) {
        entry.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
    }, 310);
    return () => window.clearTimeout(timer);
  }, [pinned]);

  function dismiss() {
    cancelHover();
    setFocused(false);
    onPreview(null);
  }

  return {
    open,
    container: {
      onKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (event.key !== "Escape") return;
        button.current?.focus({ preventScroll: true });
        dismiss();
        setPinned(false);
      },
      onBlur(event: FocusEvent<HTMLElement>) {
        // A keyboard visitor can tab from the trigger into the story's links.
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      },
    },
    trigger: {
      ref: button,
      "aria-expanded": open,
      "data-pinned": pinned,
      onPointerEnter(event: PointerEvent<HTMLButtonElement>) {
        if (event.pointerType !== "mouse" || pinned || !window.matchMedia("(any-hover: hover)").matches) return;
        cancelHover();
        const entry = event.currentTarget.parentElement;
        timer.current = window.setTimeout(() => onPreview(entry), 175);
      },
      onPointerLeave: cancelHover,
      onFocus(event: FocusEvent<HTMLButtonElement>) {
        if (event.currentTarget.matches(":focus-visible")) setFocused(true);
      },
      onClick() {
        dismiss();
        setPinned(!pinned);
      },
    },
  };
}
