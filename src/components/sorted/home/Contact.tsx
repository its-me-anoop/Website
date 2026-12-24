import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { site } from "@/lib/site";
import { Container, Eyebrow } from "../ui/primitives";
import { Viewer } from "../objects/Viewer";

export function Contact({ paused }: { paused: boolean }) {
  const [status, setStatus] = useState("Copy email");
  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus("Email copied");
    } catch {
      setStatus("Select the address to copy");
    }
  }
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="studio-contact"
    >
      <Container className="studio-section">
        <div>
          <Eyebrow>Get in touch</Eyebrow>
          <h2 id="contact-title" className="s-display">
            Let’s <em>talk.</em>
          </h2>
          <p>
            Tell me a little about your project. I’ll get back to you within one
            working day.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={`mailto:${site.email}`} className="s-key">
              {site.email}
              <ArrowUpRight size={21} aria-hidden />
            </a>
            <button
              type="button"
              className="copy-email"
              onClick={copy}
              onBlur={() => setStatus("Copy email")}
            >
              {status === "Email copied" ? (
                <Check aria-hidden size={18} />
              ) : (
                <Copy aria-hidden size={18} />
              )}
              <span role="status">{status}</span>
            </button>
          </div>
        </div>
        <div className="object-shelf">
          <Viewer index={4} paused={paused} />
        </div>
      </Container>
    </section>
  );
}
