"use client";

import { useState, type CSSProperties } from "react";
import { Check, Copy } from "lucide-react";
import { briefMailto } from "@/lib/marketing/brief";
import { services, type ServiceSlug } from "@/lib/marketing/services";
import { site } from "@/lib/site";
import { StageCanvas } from "../StageCanvas";
import type { BriefControls } from "../scenes/brief";

const loadBrief = () => import("../scenes/brief").then((m) => m.createBrief);

/** One blade per service, in the mark's own order; the sixth is the visitor's and is always fitted. */
const blades: readonly { slug: ServiceSlug | null; colour: string; ink: string }[] = [
  { slug: "websites", colour: "#1b6bff", ink: "#ffffff" },
  { slug: "apps", colour: "#ff6a1f", ink: "#17104d" },
  { slug: "it-support", colour: "#0b7a4b", ink: "#ffffff" },
  { slug: "social-media", colour: "#d3126b", ink: "#ffffff" },
  { slug: "seo", colour: "#5b2fd6", ink: "#ffffff" },
  { slug: null, colour: "#17104d", ink: "#ffffff" },
];

export function Contact() {
  const [picked, setPicked] = useState<readonly ServiceSlug[]>(["websites"]);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [launches, setLaunches] = useState(0);

  const toggle = (slug: ServiceSlug) =>
    setPicked((now) => (now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]));

  const controls: BriefControls = {
    colours: blades.map((b) => b.colour),
    filled: blades.map((b) => b.slug === null || picked.includes(b.slug)),
    launches,
    toggle: (i) => {
      const { slug } = blades[i];
      if (slug) toggle(slug);
    },
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="contact tone-sun">
      <div className="wrap split">
        <div>
          <h2 id="contact-title" className="s-display section-title">Got something that needs sorting?</h2>
          <p className="lede mt-6">Every service you pick is a blade in the wing. The sixth is you.</p>
          <fieldset>
            <legend>What do you need?</legend>
            <div className="picks">
              {services.map((service) => {
                const blade = blades.find((b) => b.slug === service.slug)!;
                return (
                  <label key={service.slug} className="pick" style={{ "--pick": blade.colour, "--pick-ink": blade.ink } as CSSProperties}>
                    <input type="checkbox" checked={picked.includes(service.slug)} onChange={() => toggle(service.slug)} />
                    {service.name}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <label className="field">
            Your name
            <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            What needs sorting?
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="A line or two is plenty" />
          </label>
          <div className="contact-send">
            <a href={briefMailto({ services: picked, name, note })} onClick={() => setLaunches((n) => n + 1)} className="s-key h-14 px-7 text-[17.5px]">
              Write the email
            </a>
            <CopyEmail />
          </div>
          <p className="mt-6 max-w-[34em] text-[16.5px] leading-[1.5]">
            This opens in your own email app, ready to send to{" "}
            <a href={`mailto:${site.email}`} className="font-bold underline decoration-2 underline-offset-4">{site.email}</a>.
            You get a reply within one working day, from the person who will do the work.
          </p>
        </div>
        <StageCanvas load={loadBrief} controls={controls} />
      </div>
    </section>
  );
}

function CopyEmail() {
  const [status, setStatus] = useState("Copy the address");
  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus("Address copied");
    } catch {
      setStatus("Select the address to copy");
    }
  }
  return (
    <button type="button" className="s-key s-key-plain h-14 px-6 text-[17px]" onClick={copy} onBlur={() => setStatus("Copy the address")}>
      {status === "Address copied" ? <Check aria-hidden size={18} /> : <Copy aria-hidden size={18} />}
      <span role="status">{status}</span>
    </button>
  );
}
