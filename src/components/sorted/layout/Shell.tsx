"use client";

import type { ReactNode } from "react";

import { DotTrail } from "../effects/DotTrail";
import { Nav } from "./Nav";
import { Footer } from "./Footer";

export function Shell({
  children,
  mainClassName,
  trail = true,
}: {
  children: ReactNode;
  mainClassName?: string;
  trail?: boolean;
}) {
  return (
    <div className="s-root min-h-screen overflow-x-clip">
      <Nav />
      <main id="main" className={mainClassName}>
        {children}
      </main>
      <Footer />
      {trail && <DotTrail />}
    </div>
  );
}
