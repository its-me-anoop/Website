import Image from "next/image";
import { site } from "@/lib/site";
import { Tilt } from "../../sorted/effects/Motion";

const facts = [
  ["Based in", `${site.address.addressLocality}, ${site.address.addressRegion}`],
  ["Builds with", "Next.js, Flutter, SwiftUI"],
  ["Works to", "WCAG 2.2 AA, test-driven"],
  ["Replies within", "One working day"],
] as const;

export function Studio() {
  return (
    <section id="studio" aria-labelledby="studio-title" className="studio tone-pink">
      <div className="wrap split">
        <Tilt max={6}>
          <figure>
            <div className="portrait">
              <Image src="/anoop-jose.jpg" alt={`${site.founder}, founder of Flutterly, at the studio in Reading`} fill sizes="(min-width: 840px) 40vw, 92vw" className="object-cover" />
            </div>
            <figcaption className="mt-4 text-[16px] font-semibold">{site.founder}, founder</figcaption>
          </figure>
        </Tilt>
        <div>
          <h2 id="studio-title" className="s-display section-title">The person you brief is the person who builds.</h2>
          <p className="s-say mt-8 max-w-[34em] text-[clamp(18px,1.5vw,22px)]">
            I&apos;m {site.founder.split(" ")[0]}. I design, code and look after every project myself, from the website and the app to the
            email, devices and search behind them. Nothing gets lost between a designer, a developer, an IT company and a marketing
            agency, because they are the same person.
          </p>
          <dl className="facts">
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
