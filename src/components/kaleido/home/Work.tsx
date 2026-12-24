"use client";

import { useState } from "react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featuredWork } from "@/lib/marketing/content";
import type { GalleryControls, GalleryItem } from "../scenes/gallery";
import { StageCanvas } from "../StageCanvas";
import { filters, filterWork, screens, type Filter, type Project, type ProjectKey } from "./portfolio";

const loadGallery = () => import("../scenes/gallery").then((m) => m.createGallery);

/** The optimised file for a texture: the same address next/image would ask for. */
const textureSrc = ({ src, width, height }: { src: string; width: number; height: number }) =>
  src.endsWith(".svg") ? src : getImageProps({ src, alt: "", width: Math.min(width, 1080), height: Math.round((Math.min(width, 1080) * height) / width), quality: 75 }).props.src;

const items: readonly GalleryItem[] = featuredWork.map(({ key }) => ({
  key,
  src: textureSrc(screens[key]),
  aspect: screens[key].width / screens[key].height,
  back: screens[key].back,
}));

export function Work() {
  const [filter, setFilter] = useState<Filter>("All work");
  const [active, setActive] = useState<ProjectKey>(featuredWork[0].key);
  const shown = filterWork(filter);
  const screen = screens[active];

  function choose(next: Filter) {
    setFilter(next);
    const list = filterWork(next);
    if (!list.some((p) => p.key === active)) setActive(list[0].key);
  }

  const controls: GalleryControls = {
    items,
    shown: shown.map((p) => p.key),
    active,
    pick: (key) => setActive(key as ProjectKey),
  };

  return (
    <section id="work" aria-labelledby="work-title" className="work">
      <div className="wrap work-grid">
        <div className="work-list wide:order-none">
          <h2 id="work-title" className="s-display section-title">Selected work.</h2>
          <p className="lede mt-6">Websites for care providers, housing and suppliers, and the apps we build and run ourselves. Pick one and it opens its wings.</p>
          <div className="work-filters" role="group" aria-label="Filter projects">
            {filters.map((name) => (
              <button key={name} type="button" aria-pressed={filter === name} onClick={() => choose(name)}>{name}</button>
            ))}
            <span role="status" className="sr-only">{shown.length} projects</span>
          </div>
          {shown.map((project) => (
            <Row key={project.key} project={project} active={project.key === active} pick={() => setActive(project.key)} />
          ))}
        </div>
        <div className="work-stage">
          <StageCanvas
            load={loadGallery}
            controls={controls}
            fallback={<Image src={screen.src} alt="" width={screen.width} height={screen.height} sizes="(min-width: 840px) 55vw, 90vw" unoptimized={screen.src.endsWith(".svg")} />}
          />
        </div>
      </div>
    </section>
  );
}

function Row({ project, active, pick }: { project: Project; active: boolean; pick(): void }) {
  const external = project.href.startsWith("http");
  return (
    <article data-project-card data-active={active || undefined} className="work-row">
      <h3>
        <button type="button" aria-expanded={active} aria-controls={`work-${project.key}`} onClick={pick}>
          {project.title}
          <span aria-hidden>{project.kind}</span>
        </button>
      </h3>
      <div id={`work-${project.key}`} className="work-more">
        <div>
          <p className="meta">{project.eyebrow}</p>
          <p>{project.copy}</p>
          <Link href={project.href} className="s-key text-[16px]" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {project.linkLabel}
            {external ? <><ArrowUpRight size={17} aria-hidden /><span className="sr-only"> (opens in a new tab)</span></> : null}
          </Link>
        </div>
      </div>
    </article>
  );
}
