import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { serviceHref, services } from "@/lib/marketing/services";
import { Container, Eyebrow } from "../ui/primitives";
import { serviceTone } from "../ui/tones";
import { Viewer, serviceObjects } from "../objects/Viewer";

export function Services({ paused }: { paused: boolean }) {
  const [active, select] = useState(0);
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="tone-navy"
    >
      <Container className="studio-section">
        <Eyebrow>Services</Eyebrow>
        <h2 id="services-title" className="s-display">
          What I <em>do.</em>
        </h2>
        <div className="service-list">
          <ul>
            {services.map((service, i) => (
              <li key={service.slug} className={serviceTone[service.slug]}>
                <Link
                  href={serviceHref(service.slug)}
                  onFocus={() => select(i)}
                  onPointerEnter={() => select(i)}
                  data-active={active === i}
                >
                  <span className="idx-tab" aria-hidden>
                    {service.pillar}
                  </span>
                  <span className="s-display">{service.name}</span>
                  <ArrowUpRight aria-hidden />
                  <span className="service-copy">
                    <span>{service.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="object-shelf">
            <Viewer
              index={serviceObjects[services[active].slug]}
              paused={paused}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
