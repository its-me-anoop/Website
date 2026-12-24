"use client";

import { Shell } from "../../sorted/layout/Shell";
import { Audit } from "./Audit";
import { Clients } from "./Clients";
import { Contact } from "./Contact";
import { Flight } from "./Flight";
import { Process } from "./Process";
import { Studio } from "./Studio";
import { Work } from "./Work";

export function Home() {
  return (
    <Shell>
      <Flight />
      <Clients />
      <Work />
      <Audit />
      <Studio />
      <Process />
      <Contact />
    </Shell>
  );
}
