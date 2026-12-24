"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { Reveal } from "../effects/Motion";
import { AuditBar, ButtonLink, Container, Display } from "../ui/primitives";

/**
 * The close of every inner page: the question, and the two ways to
 * start, an instant audit or a direct email. Pages whose visitors may
 * not have a website to audit pass `audit="link"` for a small cross-link.
 */
export function CtaBand({ title, copy, id, audit = "bar" }: { title: ReactNode; copy: string; id?: string; audit?: "bar" | "link" }) {
  return (
    <section id={id} className="tone-sun relative scroll-mt-20 overflow-hidden">
      <Container className="grid items-center gap-12 py-20 sm:py-28 wide:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] wide:gap-16">
        <Reveal>
          <Display size="xl">{title}</Display>
          <p className="mt-7 max-w-[560px] text-[18px] leading-[1.5] text-s-ink-soft sm:text-[20px]">{copy}</p>
        </Reveal>
        <Reveal delay={0.1} className="tone-white wing-corners p-6 sm:p-10">
          {audit === "bar" ? (
            <>
              <p className="text-[18px] font-bold text-s-ink">Free and instant, no sign-up</p>
              <AuditBar className="mt-4 max-w-none" />
              <hr className="my-7 border-t-[1.5px] border-s-line-2" />
            </>
          ) : null}
          <p className="text-[18px] font-bold text-s-ink">Talk it through</p>
          <ButtonLink href={`mailto:${site.email}`} arrow="right" className="mt-4">
            {site.email}
          </ButtonLink>
          <p className="mt-4 text-[15px] text-s-muted">A reply within one working day.</p>
          {audit === "link" ? (
            <p className="mt-5 border-t-[1.5px] border-s-line-2 pt-5 text-[15.5px] text-s-ink-soft">
              Have a website too?{" "}
              <Link href="/free-audit" className="font-semibold text-s-ink underline decoration-2 underline-offset-4">
                Get a free website audit
              </Link>
              .
            </p>
          ) : null}
        </Reveal>
      </Container>
    </section>
  );
}
