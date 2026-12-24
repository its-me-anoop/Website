import type { ServiceSlug } from "@/lib/marketing/services";
import type { FormationName } from "./engine/formations";

/** A ground colour and the wings that show against it. */
export type Palette = { ground: string; wing: string; wing2: string; tip: string };

export const INK = "#17104d";

/** Borrowed from real butterflies; ink text stays above 7:1 on every ground. */
export const palettes = {
  /** The mark itself: a monarch against the sky. */
  monarch: { ground: "#a3dcff", wing: "#ff8a1d", wing2: "#e8431a", tip: INK },
  brimstone: { ground: "#ffe14d", wing: "#00a3e8", wing2: "#1b52e0", tip: INK },
  holly: { ground: "#a3dcff", wing: "#2348e6", wing2: "#ffffff", tip: INK },
  orangeTip: { ground: "#ffae66", wing: "#fff6e0", wing2: "#e5341c", tip: INK },
  hairstreak: { ground: "#a9e6a4", wing: "#0b7a4b", wing2: "#ffe14d", tip: "#063b2c" },
  hawkmoth: { ground: "#ffb8d6", wing: "#d3126b", wing2: "#ffffff", tip: "#56083a" },
  emperor: { ground: "#d2c6ff", wing: "#ffd91f", wing2: "#5b2fd6", tip: INK },
  white: { ground: "#ffffff", wing: "#00a3e8", wing2: "#1b52e0", tip: INK },
  night: { ground: INK, wing: "#ffe14d", wing2: "#5cc8ff", tip: "#ffffff" },
} as const satisfies Record<string, Palette>;

export type PaletteName = keyof typeof palettes;

/** Each service: the shape the flock takes for it, and its butterfly's colours. */
export const serviceLook: Record<ServiceSlug, { formation: FormationName; palette: PaletteName }> = {
  websites: { formation: "browser", palette: "brimstone" },
  apps: { formation: "phone", palette: "orangeTip" },
  "it-support": { formation: "shield", palette: "hairstreak" },
  "social-media": { formation: "speech", palette: "hawkmoth" },
  seo: { formation: "lens", palette: "emperor" },
};
