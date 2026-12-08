import { Link } from "@tanstack/react-router";
import { ArrowRight, Heart } from "lucide-react";
import givingBg from "@/assets/oms/giving-gradient.webp";
import { Reveal, CountUp } from "./Reveal";
import { useSiteContent } from "@/lib/siteContent";


/**
 * Giving section — shared across pages (client asked for the gradient
 * background on every giving section). All three buttons go to /support.
 */
export function GivingBanner({ compact = false, showStats = true, variant = "general", tone = "dark", image }: { compact?: boolean; showStats?: boolean; variant?: "general" | "dinosaur"; tone?: "dark" | "light"; image?: string }) {
  const { giving, donate } = useSiteContent();
  const STATS = giving.stats;
  const light = tone === "light";
  const giveHref = variant === "dinosaur" ? donate.dinosaur : donate.general;
  return (
    <section id="support" className="relative px-4 py-14 sm:px-6 sm:py-20">
      <Reveal from="scale" className="mx-auto max-w-[1440px]">
        <div className="relative isolate overflow-hidden rounded-[2.25rem] shadow-elevated ring-1 ring-white/10">
          <img src={image || givingBg} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className={`absolute inset-0 -z-10 bg-gradient-to-r ${light ? "from-white/95 via-white/70 to-white/10" : "from-forest-night/80 via-forest-night/35 to-transparent"}`} />

          <div className={`relative grid gap-12 p-8 sm:p-14 ${compact || !showStats ? "" : "lg:grid-cols-[1.25fr_1fr] lg:p-20"}`}>
            <div>
              <span className="eyebrow">Support the mission</span>
              <h2 className={`mt-5 font-display text-5xl font-extrabold leading-[0.98] tracking-tight ${light ? "text-forest-night" : "text-cream"} sm:text-6xl lg:text-7xl`}>
                Help plant faith
                <br />
                <span className="italic text-gold">that lasts a lifetime.</span>
              </h2>
              <p className={`mt-6 max-w-xl text-lg leading-relaxed ${light ? "text-foreground/85" : "text-cream/85"} text-pretty`}>
                Your support helps create stories, songs, live experiences, and resources that point kids to God.
                Together, we can reach families, schools, and churches with faith-building content made for the next generation.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <a href={giveHref} target="_blank" rel="noopener noreferrer" className="cta cta-gold">
                  Give once <span className="cta-dot"><Heart className="h-5 w-5" /></span>
                </a>
                <a href={giveHref} target="_blank" rel="noopener noreferrer" className="cta bg-cream text-forest-night">
                  Give monthly <span className="cta-dot bg-forest-night text-cream"><ArrowRight className="h-5 w-5" /></span>
                </a>
                <Link to="/support" className={`inline-flex min-h-11 items-center border-b px-1 text-sm font-semibold transition hover:border-gold hover:text-gold ${light ? "border-forest-night/40 text-forest-night" : "border-cream/40 text-cream"}`}>
                  Learn more →
                </Link>
              </div>
            </div>

            {showStats && !compact && (
              <div className="grid grid-cols-3 gap-3 self-center lg:grid-cols-1">
                {STATS.map((s) => (
                  <div key={s.label} className={`${light ? "bg-white/80 text-forest-night shadow-lg ring-1 ring-black/5 backdrop-blur" : "glass"} rounded-3xl p-5 sm:p-6`}>
                    <div className={`font-display text-4xl sm:text-5xl ${light ? "text-forest-night" : "text-cream"}`}>
                      <CountUp to={s.to} suffix={s.suffix} />
                    </div>
                    <div className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] opacity-70">{s.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
