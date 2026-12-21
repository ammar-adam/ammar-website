type ProjectSelection = { project: string; surface: "homepage" | "airport" };
type SiteEvents = {
  paper_plane_clicked: undefined;
  project_opened: ProjectSelection;
  project_link_clicked: ProjectSelection & { link: string };
  resume_clicked: { surface: "homepage" | "airport" | "credits" };
  airport_entered: { entry: "paper_plane" | "direct" };
  airport_intro_finished: { outcome: "completed" | "skipped" };
  airport_stop_reached: { stop: "experience" | "projects" | "about" | "contact"; position: 1 | 2 | 3 | 4 };
};

const token = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
const visitorKey = "afa-visitor";
const month = 30 * 24 * 60 * 60 * 1000;
let fallbackId: string | undefined;
let airportVisitId: string | undefined;

// Count returning browsers for up to 30 days without account data or cookies.
// Private browsing can disable storage. In that case, only link this page's events.
function visitorId() {
  try {
    const [id, expires] = (localStorage.getItem(visitorKey) ?? "").split(":");
    if (/^[a-f\d-]{36}$/.test(id) && Number(expires) > Date.now()) return id;
    const next = crypto.randomUUID();
    localStorage.setItem(visitorKey, `${next}:${Date.now() + month}`);
    return next;
  } catch {
    return fallbackId ??= crypto.randomUUID();
  }
}

// PostHog's public Capture API only receives these explicit interactions.
// Vercel handles page views. Never block a navigation on analytics.
export function trackSiteEvent<E extends keyof SiteEvents>(
  event: E,
  ...args: SiteEvents[E] extends undefined ? [] : [SiteEvents[E]]
) {
  if (typeof window === "undefined" || !token?.startsWith("phc_")) return;
  if (host !== "https://us.i.posthog.com" && host !== "https://eu.i.posthog.com") return;
  if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return;

  try {
    if (event === "airport_entered") airportVisitId = crypto.randomUUID();
    const properties = args[0];
    const inAirport = event.startsWith("airport_") || (properties && "surface" in properties && properties.surface === "airport");
    const body = JSON.stringify({
      api_key: token,
      event,
      distinct_id: visitorId(),
      timestamp: new Date().toISOString(),
      properties: {
        $process_person_profile: false,
        $geoip_disable: true,
        ...properties,
        ...(inAirport && { airport_visit_id: airportVisitId }),
      },
    });
    void fetch(`${host}/i/v0/e/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true,
      body,
    }).catch(() => {});
  } catch {
    // Missing browser APIs or blocked requests must not affect the site.
  }
}
