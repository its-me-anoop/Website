"use client";

import { usePathname } from "next/navigation";
import { LazyMotion } from "framer-motion";

/**
 * Loads the Framer Motion feature set as a separate async chunk (see
 * `@/lib/motion-features`) so it stays off the initial bundle.
 */
const loadFeatures = () =>
  import("@/lib/motion-features").then((mod) => mod.default);

/** Keep the fixed navigation outside the animated surface. Demo pages
 * retain their independent, static-first presentation. */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/demo")) return children;
  return (
    <LazyMotion features={loadFeatures} strict>
      <div className="route-enter">{children}</div>
    </LazyMotion>
  );
}
