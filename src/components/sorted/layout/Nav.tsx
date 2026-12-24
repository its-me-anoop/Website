"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Mark } from "./Mark";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { navLinks } from "@/lib/marketing/content";
import { serviceHref, services } from "@/lib/marketing/services";

import { serviceTone } from "../ui/tones";
import { site } from "@/lib/site";

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [chapter, setChapter] = useState("");
  useEffect(() => {
    if (pathname !== "/" || !window.IntersectionObserver) return;
    const sections = document.querySelectorAll<HTMLElement>("#main section[id]");
    // A narrow reading band below the header works for tall sections too.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setChapter(entry.target.id);
      }
    }, { rootMargin: "-30% 0px -69% 0px" });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  const sheetRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  /* Close on navigation: remember where the index opened. */
  const [openedOn, setOpenedOn] = useState(pathname);
  if (open && openedOn !== pathname) {
    setOpen(false);
    setOpenedOn(pathname);
  }

  /* While the index is open: Escape closes it, Tab stays inside the header, and the page behind does not scroll. */
  useEffect(() => {
    if (!open) return;
    const header = sheetRef.current?.closest("header");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !header) return;
      const stops = Array.from(header.querySelectorAll<HTMLElement>("[data-index-stop]"));
      if (!stops.length) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !header.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !header.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
    };
  }, [open]);

  const isActive = (href: string) =>
    !href.includes("#") && (pathname === href || !!pathname?.startsWith(`${href}/`));

  function current(href: string) {
    if (isActive(href)) return "page";
    if (pathname === "/" && (href === "/#" + chapter || (chapter === "services" && href === "/services"))) {
      return "location";
    }
    return undefined;
  }

  const close = () => setOpen(false);

  return (
    <header className="mast pointer-events-none fixed inset-x-0 top-0 z-[120]">
      <div className="mast-row relative z-10">
        <Link href="/" aria-label="Flutterly home" className="mast-pill gap-1.5 pl-2.5 pr-4">
          <Mark priority size={34} />
          <span className="s-display text-[21px] sm:text-[23px]">Flutterly</span>
        </Link>

        <nav aria-label="Primary" className="mast-pill mast-links pointer-events-auto hidden lg:flex">
          {navLinks.filter((link) => link.href !== site.contact.href).map((link) => (
            <Link key={link.href} href={link.href} aria-current={current(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          <Link
            href="/free-audit"
            aria-current={pathname === "/" && chapter === "audit" ? "location" : current("/free-audit")}
            className="s-key s-key-plain hidden h-[50px] px-5 text-[15.5px] md:inline-flex lg:hidden xl:inline-flex"
          >
            Free audit
          </Link>
          <Link href={site.contact.href} aria-current={current(site.contact.href)} className="s-key s-key-navy h-[50px] border-2 border-s-white px-4 text-[15.5px] sm:px-5">
            {site.contact.label}
          </Link>
          <button
            ref={toggleRef}
            type="button"
            data-index-stop
            onClick={() => {
              setOpenedOn(pathname);
              setOpen((o) => !o);
            }}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            className="s-key s-key-plain h-[50px] w-[50px]"
          >
            {open ? (
              <X size={20} strokeWidth={2.6} aria-hidden />
            ) : (
              <span aria-hidden className="flex w-[18px] flex-col gap-[5px]">
                <span className="h-[2.5px] w-full rounded-full bg-current" />
                <span className="h-[2.5px] w-full rounded-full bg-current" />
              </span>
            )}
          </button>
        </div>
      </div>

      {open ? (
        <nav ref={sheetRef} id="site-menu" aria-label="Site menu" className="menu-open pointer-events-auto fixed inset-0 overflow-y-auto overscroll-contain text-s-navy">
          <div className="wrap grid min-h-full content-between gap-10 pb-10 pt-[calc(var(--mast)+24px)]">
            <ul className="menu-list m-0 list-none border-b-2 border-s-navy p-0">
              {navLinks.map((link, i) => (
                <li key={link.href} style={{ "--i": i } as CSSProperties}>
                  <Link href={link.href} onClick={close} data-index-stop aria-current={current(link.href)} className="s-display">
                    {link.label}
                    {isActive(link.href) ? (
                      <span aria-hidden className="font-sans text-[16px] font-semibold tracking-normal">
                        you are here
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-end justify-between gap-8">
              <ul aria-label="Services" className="m-0 flex list-none flex-wrap gap-2 p-0">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={serviceHref(s.slug)} onClick={close} data-index-stop className={`${serviceTone[s.slug]} s-key h-12 border-2 border-s-navy px-5 text-[16px] [--key-edge:#fff] [--key-face:var(--s-bg)] [--key-ink:var(--s-navy)]`}>
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                <Link href="/free-audit" onClick={close} data-index-stop className="s-key s-key-plain h-12 px-6 text-[16px]">
                  Free website audit
                </Link>
                <Link href={site.contact.href} onClick={close} data-index-stop className="s-key s-key-navy h-12 px-6 text-[16px]">
                  {site.contact.label}
                </Link>
              </div>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
