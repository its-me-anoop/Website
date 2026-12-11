import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export function Hero() {
  return (
    <section id="top" className="flight" aria-labelledby="hero-title">
      <Image
        className="flight-art"
        src="/flight.webp"
        width={1774}
        height={887}
        alt=""
        unoptimized
        preload
      />
      <div className="flight-copy">
        <p className="location">
          Independent digital studio <span /> Reading, UK
        </p>
        <h1 id="hero-title" aria-label="Your digital side, sorted.">
          Your digital
          <br /> side, <em>sorted</em>
          <span className="flight-stop" data-dot="slot" data-dot-home>.</span>
        </h1>
        <p className="intro">
          Websites, apps, IT support, social media and SEO. One person to talk
          to, from first idea to ongoing care.
        </p>
        <div className="flight-actions">
          <a href="#contact" data-dot="into" data-dot-pull="45">
            Start a project <ArrowUpRight aria-hidden size={20} />
          </a>
          <a href="#work" data-dot="top" data-dot-x="0.72">
            View work <ArrowDown aria-hidden size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
