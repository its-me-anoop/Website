import { describe, expect, it } from "vitest";
import { services } from "./services";
import { briefBody, briefMailto, briefSubject } from "./brief";

describe("the brief a visitor builds", () => {
  it("names the services in the studio's order, whatever order they were picked in", () => {
    expect(briefSubject(["seo", "websites"])).toBe("Websites, SEO: a new project");
    expect(briefSubject(services.map((s) => s.slug))).toBe("All five: a new project");
    expect(briefSubject([])).toBe("A new project");
  });

  it("writes a plain email with the note and the sender's name", () => {
    expect(briefBody({ services: ["apps"], name: " Sam ", note: " A rota app. " })).toBe(
      "Hi Anoop,\n\nI need help with:\n- Apps\n\nA rota app.\n\nThanks,\nSam"
    );
    expect(briefBody({ services: [] })).toContain("I'm not sure what I need yet.");
  });

  it("survives the trip through a mailto address", () => {
    const url = new URL(briefMailto({ services: ["it-support"], note: "50% off & more?" }));
    expect(url.pathname).toBe("anoop@flutterly.co.uk");
    expect(url.searchParams.get("body")).toContain("50% off & more?");
  });
});
