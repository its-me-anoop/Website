import { featuredWork } from "@/lib/marketing/content";

export type Project = (typeof featuredWork)[number];
export type ProjectKey = Project["key"];

/** What each project shows on its hinged screen, and the colour of its back. */
type Screen = { src: string; width: number; height: number; back: string };

export const screens: Record<ProjectKey, Screen> = {
  pembroke: { src: "/project-pembroke.png", width: 1920, height: 1200, back: "#0f3b33" },
  sandbourne: { src: "/project-sandbourne.png", width: 1920, height: 1200, back: "#17a398" },
  greenmead: { src: "/project-greenmead.png", width: 1920, height: 1200, back: "#a95c14" },
  jjpaper: { src: "/project-jjpaper.png", width: 1920, height: 1200, back: "#2f7d32" },
  rotaowl: { src: "/projects/rotaowl/rota-desktop.webp", width: 2880, height: 1920, back: "#2b45d4" },
  sipli: { src: "/images/sipli/duo/inner-home.webp", width: 1100, height: 1564, back: "#2f6bff" },
  lifeline: { src: "/projects/little-lifeline/app-icon.png", width: 512, height: 512, back: "#5cbf95" },
  streetcrew: { src: "/projects/streetcrew/app-icon.png", width: 512, height: 512, back: "#ff5a1f" },
  artling: { src: "/projects/artling/fox-painter.png", width: 600, height: 840, back: "#ffcf8f" },
  bible: { src: "/projects/catholic-bible/cover.svg", width: 600, height: 800, back: "#7d1d2b" },
};

export const filters = ["All work", "Websites", "Apps"] as const;
export type Filter = (typeof filters)[number];

export function filterWork(filter: Filter): readonly Project[] {
  if (filter === "All work") return featuredWork;
  return featuredWork.filter(({ kind }) => (kind === "Website") === (filter === "Websites"));
}
