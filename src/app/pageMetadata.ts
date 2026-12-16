import type { Metadata } from "next";
import { siteUrl } from "@/data/site";

export const defaultDescription = "I'm Ammar Adam. I study CS + Finance at Waterloo, build AI tools, and bring student builders together.";

const image = {
  url: new URL("/homepage.png", siteUrl),
  width: 1200,
  height: 630,
  alt: "Ammar Adam’s homepage with a paper plane flying over the Toronto skyline.",
};

export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: new URL(path, siteUrl),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
