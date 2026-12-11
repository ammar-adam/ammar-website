const chapters = new Map<string, string>([
  ["top", "top"], ["passport", "top"], ["origins", "top"],
  ["experience", "experience"], ["checkin", "experience"],
  ["projects", "projects"], ["security", "projects"],
  ["people", "people"], ["photos", "people"], ["concourse", "people"],
  ["contact", "contact"], ["boarding", "contact"], ["resume", "contact"],
]);

export function airportChapter(hash: string) {
  return chapters.get(hash.replace(/^#/, ""));
}
