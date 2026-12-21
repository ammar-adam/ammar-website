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

// One selection per list keeps the tabs within reach while browsing on a phone.
export function useInlineStory(compact: boolean, initial?: string) {
  const [pinned, setPinned] = useState<string>();
  const [preview, setPreview] = useState<string>();
  const active = preview ?? pinned ?? initial;
  const timer = useRef<number | undefined>(undefined);
  const detail = useRef<HTMLDivElement>(null);

  function cancelHover() {
    window.clearTimeout(timer.current);
  }
  useEffect(() => cancelHover, []);

  function clearPreview() {
    cancelHover();
    setPreview(undefined);
  }

  useEffect(() => {
    const story = detail.current;
    if (!compact || !pinned || !story) return;
    const reveal = () => {
      if (story.getBoundingClientRect().bottom > window.innerHeight - 16) {
        story.scrollIntoView({
          block: "nearest",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }
    };
    // Wait for the accordion's actual height, and don't pull the page back
    // if the visitor has already started scrolling or switched sections.
    const cancel = () => story.removeEventListener("transitionend", onEnd);
    function onEnd(event: TransitionEvent) {
      if (event.target !== story || event.propertyName !== "grid-template-rows") return;
      cancel();
      reveal();
    }
    if (story.getAnimations().some(a => "transitionProperty" in a && a.transitionProperty === "grid-template-rows")) {
      story.addEventListener("transitionend", onEnd);
      window.addEventListener("touchstart", cancel, { once: true, passive: true });
    } else {
      reveal();
    }
    return () => {
      cancel();
      window.removeEventListener("touchstart", cancel);
    };
  }, [compact, pinned]);

  return {
    container: {
      onPointerLeave: clearPreview,
      onBlur(event: FocusEvent<HTMLElement>) {
        if (!event.currentTarget.contains(event.relatedTarget)) clearPreview();
      },
    },
    item(slug: string, onPin?: () => void) {
      const open = active === slug;
      return {
        open,
        ref: pinned === slug ? detail : undefined,
        onKeyDown(event: KeyboardEvent<HTMLElement>) {
          if (event.key !== "Escape") return;
          event.currentTarget.querySelector("button")?.focus({ preventScroll: true });
          clearPreview();
          if (compact) setPinned(undefined);
        },
        trigger: {
          "aria-expanded": open,
          "data-pinned": pinned === slug,
          onPointerEnter(event: PointerEvent<HTMLButtonElement>) {
            if (event.pointerType !== "mouse") return;
            // Allow a pointer to pass over another cover on the way to a link.
            cancelHover();
            timer.current = window.setTimeout(() => setPreview(slug), 150);
          },
          onPointerLeave: cancelHover,
          onFocus(event: FocusEvent<HTMLButtonElement>) {
            if (event.currentTarget.matches(":focus-visible")) setPreview(slug);
          },
          onClick() {
            clearPreview();
            setPinned(compact && pinned === slug ? undefined : slug);
            if (pinned !== slug) onPin?.();
          },
        },
      };
    },
  };
}
