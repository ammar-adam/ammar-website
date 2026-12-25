"use client";

import { useTransform, type MotionValue } from "framer-motion";
import { JOURNEY_CUTS as CUTS } from "@/data/journeyState";

export const CHAPTERS = [
  { id: "top", gate: "", label: "The introduction", short: "Intro", at: 0 },
  { id: "experience", gate: "02", label: "Check-in", short: "Experience", at: 0.255 },
  { id: "projects", gate: "03", label: "Security", short: "Projects", at: 0.465 },
  { id: "people", gate: "04", label: "Concourse", short: "About me", at: 0.665 },
  { id: "contact", gate: "05", label: "Boarding", short: "Contact", at: 0.925 },
];

export function useSceneProgress(t: MotionValue<number>, chapter: number) {
  return useTransform(t, [chapter === 0 ? 0 : CUTS[chapter - 1], CUTS[chapter] ?? 1], [0, 1]);
}
