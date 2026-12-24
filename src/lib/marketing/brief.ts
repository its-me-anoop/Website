import { site } from "@/lib/site";
import { services, type ServiceSlug } from "./services";

/** What a visitor puts together in the contact section before it becomes an email. */
export type Brief = { services: readonly ServiceSlug[]; name?: string; note?: string };

export function briefSubject(picked: readonly ServiceSlug[]): string {
  const names = services.filter((s) => picked.includes(s.slug)).map((s) => s.name);
  if (!names.length) return "A new project";
  if (names.length === services.length) return "All five: a new project";
  return `${names.join(", ")}: a new project`;
}

export function briefBody({ services: picked, name, note }: Brief): string {
  const chosen = services.filter((s) => picked.includes(s.slug));
  return [
    "Hi Anoop,",
    "",
    chosen.length ? "I need help with:" : "I'm not sure what I need yet.",
    ...chosen.map((s) => `- ${s.name}`),
    ...(note?.trim() ? ["", note.trim()] : []),
    "",
    "Thanks,",
    ...(name?.trim() ? [name.trim()] : []),
  ].join("\n");
}

export function briefMailto(brief: Brief): string {
  return `mailto:${site.email}?subject=${encodeURIComponent(briefSubject(brief.services))}&body=${encodeURIComponent(briefBody(brief))}`;
}
