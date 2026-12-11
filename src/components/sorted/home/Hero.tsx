import Image from "next/image";
import Link from "next/link";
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
        <h1 id="hero-title">
          Your digital
          <br /> side, <em>sorted</em>
          <span>.</span>
        </h1>
        <p className="intro">
          Websites, apps, IT support, social media and SEO. One person to talk
          to, from first idea to ongoing care.
        </p>
        <div className="flight-actions">
          <Link href="/#contact">
            Start a project <ArrowUpRight aria-hidden size={20} />
          </Link>
          <Link href="/#work">
            View work <ArrowDown aria-hidden size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
