import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Mouse,
  Pause,
  Play,
} from "lucide-react";
import { Viewer, objects } from "../objects/Viewer";
import "@fontsource/caveat/latin-600.css";

function Spark({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      className={className}
      viewBox="0 0 44 52"
      fill="currentColor"
    >
      <path d="M22 0C25 18 28 22 44 26C28 29 25 34 22 52C19 34 16 29 0 26C16 22 19 18 22 0Z" />
    </svg>
  );
}

const collection = objects.slice(0, 4);
const skills = ["Websites", "Apps", "IT support", "Social media", "SEO"];
export function Hero({
  paused,
  pause,
}: {
  paused: boolean;
  pause: (value: boolean) => void;
}) {
  const [index, select] = useState(0);
  const step = (dir: number) =>
    select((i) => (i + dir + collection.length) % collection.length);
  return (
    <>
      <section id="top" className="flight" aria-labelledby="hero-title">
        <div className="studio-hero">
          <div className="flight-copy">
            <p className="studio-location">
              <span />
              Independent digital studio <b>·</b> Reading, UK
            </p>
            <h1 id="hero-title">
              Your digital
              <br /> side,{" "}
              <em>
                sorted.
                <svg
                  aria-hidden
                  viewBox="0 0 260 22"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M4 17Q100 -2 254 8M49 20Q130 7 201 13"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </em>
            </h1>
            <p className="intro">
              Websites, apps, IT support, social media and SEO. Designed, built
              and looked after by one person.
            </p>
            <div className="flight-actions">
              <a href="#contact">
                Start a project <ArrowUpRight aria-hidden size={21} />
              </a>
              <a href="#work">
                View work <ArrowDown aria-hidden size={19} />
              </a>
            </div>
          </div>
          <div className="stage-art">
            <Viewer index={index} priority paused={paused} />
            <Spark className="glint big" />
            <Spark className="glint little" />
            <Spark className="glint right" />
            <span className="sketch" aria-hidden>
              Drag me!
              <svg
                viewBox="0 0 91 66"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M80 4C87 35 60 56 11 45M24 35L8 44Q14 53 22 59" />
              </svg>
            </span>
          </div>
          <a className="explore" href="#work">
            <Mouse size={21} strokeWidth={1.7} aria-hidden /> Scroll to explore
          </a>
          <div className="stage-tools" role="group" aria-label="Studio objects">
            <button
              aria-label="Previous object"
              className="cycle"
              onClick={() => step(-1)}
            >
              <ArrowLeft size={20} />
            </button>
            <div className="steps">
              {collection.map((name, i) => (
                <button
                  key={name}
                  onClick={() => select(i)}
                  aria-label={name}
                  aria-pressed={index === i}
                />
              ))}
            </div>
            <button
              aria-label="Next object"
              className="cycle"
              onClick={() => step(1)}
            >
              <ArrowRight size={20} />
            </button>
            <span className="sr-only" aria-live="polite">
              {objects[index]}
            </span>
          </div>
          <button
            className="pause-motion"
            aria-label={paused ? "Play motion" : "Pause motion"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      </section>
      <div className="studio-tape" data-paused={paused} aria-hidden>
        {[0, 1, 2, 3].map((n) => (
          <div key={n}>
            {skills.map((name) => (
              <span key={name}>
                {name}
                <svg viewBox="0 0 40 40" stroke="currentColor" strokeWidth="5">
                  {[0, 45, 90, 135].map((a) => (
                    <path
                      key={a}
                      transform={`rotate(${a} 20 20)`}
                      d="M20 1V39"
                    />
                  ))}
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
