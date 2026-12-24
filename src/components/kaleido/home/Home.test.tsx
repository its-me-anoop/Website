import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { LazyMotion } from "framer-motion";
import domMax from "@/lib/motion-features";
import { clients } from "@/lib/marketing/clients";
import { auditChecks, featuredWork, projects } from "@/lib/marketing/content";
import { services } from "@/lib/marketing/services";
import { Home } from "./Home";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
beforeAll(() => {
  vi.stubGlobal("ResizeObserver", Observer);
  vi.stubGlobal("IntersectionObserver", Observer);
});
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => {
  render(
    <LazyMotion features={domMax} strict>
      <Home />
    </LazyMotion>
  );
});

const section = (id: string) => document.getElementById(id)!;
const inside = (id: string) => within(section(id));
const hrefs = () => screen.getAllByRole("link").map((a) => a.getAttribute("href") ?? "");

describe("Home", () => {
  it("has one headline, read as a sentence though its letters are split", () => {
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveAccessibleName("Your digital side, sorted.");
  });

  it("offers work and contact straight away", () => {
    expect(inside("top").getByRole("link", { name: "Start a project" })).toHaveAttribute("href", "#contact");
    expect(inside("top").getByRole("link", { name: "View work" })).toHaveAttribute("href", "#work");
  });

  it("gives each service its own chapter and page", () => {
    const links = inside("services").getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(services.map((s) => `/services/${s.slug}`));
    expect(inside("services").getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(services.map((s) => s.name));
    services.forEach((s) => expect(inside("services").getByText(s.summary)).toBeInTheDocument());
  });

  it("keeps every scene out of the accessibility tree, with nothing focusable in it", () => {
    const scenes = document.querySelectorAll("[data-scene]");
    expect(scenes.length).toBeGreaterThanOrEqual(5);
    scenes.forEach((scene) => {
      expect(scene).toHaveAttribute("aria-hidden", "true");
      expect(scene.querySelector("a, button, input, [tabindex]")).toBeNull();
    });
  });

  it("names every client, by logo where there is one", () => {
    const names = inside("clients").getAllByRole("listitem").map((li) => li.querySelector("[role=img]")?.getAttribute("aria-label") ?? li.textContent);
    expect(names).toEqual(clients.map((c) => c.name));
    inside("clients").getAllByRole("link").forEach((a) => {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a.getAttribute("rel")).toContain("noopener");
    });
  });

  it("lists every real project, and no sample sites", () => {
    const cards = section("work").querySelectorAll("[data-project-card]");
    expect(cards).toHaveLength(projects.length);
    expect(Array.from(cards, (c) => c.querySelector("h3 button")?.firstChild?.textContent)).toEqual(featuredWork.map((p) => p.title));
    expect(hrefs()).toEqual(expect.arrayContaining(featuredWork.map((p) => p.href)));
    section("work").querySelectorAll("a").forEach((a) => expect(a.getAttribute("href")).not.toMatch(/^\/demo\//));
  });

  it("opens one project at a time", () => {
    const [first, second] = featuredWork;
    const button = (title: string) => inside("work").getByRole("button", { name: new RegExp(`^${title}`) });
    expect(button(first.title)).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(button(second.title));
    expect(button(second.title)).toHaveAttribute("aria-expanded", "true");
    expect(button(first.title)).toHaveAttribute("aria-expanded", "false");
  });

  it("always leaves a visible project open after filtering", () => {
    for (const name of ["Apps", "Websites", "All work"]) {
      const filter = inside("work").getByRole("button", { name });
      fireEvent.click(filter);
      expect(filter).toHaveAttribute("aria-pressed", "true");
      expect(section("work").querySelectorAll("[data-project-card][data-active]")).toHaveLength(1);
    }
    expect(section("work").querySelectorAll("[data-project-card]")).toHaveLength(projects.length);
  });

  it("sends the audit as a plain GET form", () => {
    const form = inside("audit").getByRole("textbox", { name: /your website address/i }).closest("form")!;
    expect(form).toHaveAttribute("action", "/audit");
    expect(form.getAttribute("method")?.toLowerCase()).toBe("get");
  });

  it("explains each audit area when it is chosen", () => {
    auditChecks.forEach((check) => {
      fireEvent.click(inside("audit").getByRole("button", { name: check.title }));
      expect(inside("audit").getByText(check.copy)).toBeInTheDocument();
    });
  });

  it("introduces the founder with a real portrait", () => {
    expect(inside("studio").getByRole("heading", { level: 2 })).toHaveTextContent("The person you brief is the person who builds.");
    expect(inside("studio").getByRole("img", { name: /Anoop Jose/ })).toBeInTheDocument();
  });

  it("moves through the process by slider, by key and by step", () => {
    const slider = inside("process").getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuetext", "Talk: Egg");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveAttribute("aria-valuetext", "Plan: Caterpillar");
    fireEvent.click(inside("process").getByRole("button", { name: /Look after/ }));
    expect(slider).toHaveAttribute("aria-valuetext", "Look after: Butterfly");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveValue("3");
  });

  it("writes the brief into the email as it is filled in", () => {
    const email = () => decodeURIComponent(inside("contact").getByRole("link", { name: "Write the email" }).getAttribute("href")!);
    expect(email()).toMatch(/^mailto:anoop@flutterly\.co\.uk/);
    fireEvent.click(inside("contact").getByRole("checkbox", { name: "SEO" }));
    fireEvent.change(inside("contact").getByRole("textbox", { name: "Your name" }), { target: { value: "Sam" } });
    expect(email()).toContain("SEO");
    expect(email()).toContain("Sam");
  });

  it("has no booking link", () => {
    hrefs().forEach((href) => expect(href).not.toMatch(/cal\.com|^\/book/));
  });
});
