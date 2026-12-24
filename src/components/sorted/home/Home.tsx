"use client";

import { useState } from "react";
import { Shell } from "../layout/Shell";
import { Hero } from "./Hero";
import { ClientLogos } from "./ClientLogos";
import { Services } from "./Services";
import { Work } from "./Work";
import { Audit } from "./Audit";
import { Studio } from "./Studio";
import { Process } from "./Process";
import { Contact } from "./Contact";

export function Home() {
  const [paused, pause] = useState(false);
  return (
    <Shell mainClassName="studio-home" trail={false}>
      <Hero paused={paused} pause={pause} />
      <Work />
      <Services paused={paused} />
      <ClientLogos />
      <Audit />
      <Studio />
      <Process />
      <Contact paused={paused} />
    </Shell>
  );
}
