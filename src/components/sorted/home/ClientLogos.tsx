"use client";

import type { CSSProperties } from "react";
import { clients, type Client, type ClientLogo } from "@/lib/marketing/clients";

import { Container } from "../ui/primitives";

export function ClientLogos() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="tone-chalk scroll-mt-20 py-[clamp(56px,7vw,104px)]">
      <Container className="flex flex-col gap-9">
        <h2 id="clients-title">Trusted by</h2>
        <ul data-dot="steps" className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4">
          {clients.map((client) => (
            <li key={client.name}>
              <ClientCell client={client} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

const cellClass =
  "client-tile group flex h-full min-h-[124px] flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-[24px] bg-s-raised px-4 py-7 text-s-ink";

function ClientCell({ client }: { client: Client }) {
  const body = <ClientMark client={client} />;
  if (!client.href)
    return (
      <div data-dot-step className={cellClass}>
        {body}
      </div>
    );
  return (
    <a
      href={client.href}
      target="_blank"
      rel="noopener noreferrer"
      data-dot-step
      className={`${cellClass} transition-[background-color,color,transform] duration-300 hover:-translate-y-1 hover:-rotate-1 hover:bg-s-pink hover:text-s-navy`}
    >
      {body}
    </a>
  );
}

function ClientMark({ client }: { client: Client }) {
  if (!client.logo) {
    return (
      <span data-client-wordmark className="s-display text-center text-[clamp(1.25rem,2vw,1.7rem)]">
        {client.name}
      </span>
    );
  }
  return (
    <>
      <LogoMask name={client.name} logo={client.logo} />
      {client.logo.symbolOnly ? (
        <span aria-hidden="true" className="s-display text-center text-[clamp(1rem,1.5vw,1.3rem)] [--lh:1.05]">
          {client.name}
        </span>
      ) : null}
    </>
  );
}

function LogoMask({ name, logo }: { name: string; logo: ClientLogo }) {
  const mask = `url("${logo.src}") center / contain no-repeat`;
  const style: CSSProperties = {
    height: logo.displayHeight,
    aspectRatio: `${logo.width} / ${logo.height}`,
    WebkitMask: mask,
    mask,
  };
  return (
    <span role="img" aria-label={name} data-client-logo={logo.src} className="block max-w-full shrink-0 bg-current" style={style} />
  );
}
