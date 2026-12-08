import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Mail, ArrowRight, Star } from "lucide-react";
import { PageHero } from "@/components/oms/PageHero";
import teamHeader from "@/assets/oms/team-header.webp";
import { Reveal } from "@/components/oms/Reveal";
import { GivingBanner } from "@/components/oms/GivingBanner";
import { useSiteContent } from "@/lib/siteContent";




export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Our Team — One Mustard Seed" },
      { name: "description", content: "Meet the people behind One Mustard Seed — creativity, production, outreach and faith in one team." },
    ],
  }),
  component: TeamPage,
});

function TeamPage() {
  const { team: LEADERSHIP, donate } = useSiteContent();
  return (
    <div className="theme-light bg-background text-foreground min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-grow">
        <PageHero
          tone="light"
          image={teamHeader}
          eyebrow="Meet the Team"
          ghost="Team"
          title="The people"
          accent="behind OMS"
          subtitle="Our team brings together creativity, organization, production, outreach, and faith to create resources that help children and families grow closer to God."
        />

        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {LEADERSHIP.map((m, i) => (
                <Reveal key={m.name} delay={(i % 2) * 100}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_44px_-30px_rgba(30,70,30,0.5)] ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-1.5 hover:ring-gold/40 hover:shadow-elevated sm:min-h-[400px] sm:flex-row">
                    {/* Full-colour portrait; keeps the zoom-on-hover */}
                    <div className="arch-sm relative m-3 aspect-[4/5] shrink-0 overflow-hidden ring-1 ring-gold/30 sm:aspect-auto sm:w-[240px]">
                      <img
                        src={m.img}
                        alt={m.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-5 p-7 sm:p-8">
                      <div className="space-y-3">
                        <span className="inline-block rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-gold">
                          {m.tagline}
                        </span>
                        <div>
                          <h3 className="font-display text-2xl font-semibold leading-tight text-forest-night">{m.name}</h3>
                          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.24em] text-gold">{m.role}</p>
                        </div>
                        <p className="text-sm font-light leading-relaxed text-foreground/75">{m.bio}</p>
                      </div>
                      <div className="flex items-center gap-3 border-t border-black/10 pt-4">
                        <a
                          href={`mailto:${m.email}`}
                          aria-label={`Email ${m.name}`}
                          className="grid h-10 w-10 place-items-center rounded-full border border-black/10 text-forest-night transition hover:border-gold hover:bg-gold hover:text-forest-night"
                        >
                          <Mail className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Connect with leadership */}
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
          <Reveal from="scale">
            <div className="relative overflow-hidden rounded-[2.5rem] bg-[#edf5e1] ring-1 ring-black/5 shadow-[0_30px_60px_-40px_rgba(30,70,30,0.5)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.9),transparent_60%)]" />
              <div className="relative grid items-center gap-12 p-10 sm:p-16 lg:grid-cols-2">
                <div className="space-y-6">
                  <span className="inline-block rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.28em] text-gold">Join the Story</span>
                  <h2 className="font-display text-4xl font-light leading-tight sm:text-5xl">
                    Want to connect with our <span className="italic text-gold">leadership?</span>
                  </h2>
                  <p className="text-lg font-light leading-relaxed text-foreground/75">
                    If you're interested in partnerships, storytelling, or ministry collaboration, our team is ready to listen.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <Link to="/contact" className="btn-sheen inline-flex items-center gap-2 rounded-full bg-gradient-gold px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-gold-foreground shadow-lg transition hover:scale-105 active:scale-95">
                      Contact the Team <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a href={donate.general} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full border border-forest-night/30 px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-forest-night transition hover:border-gold hover:text-gold">Support Our Work</a>
                  </div>
                </div>

                <div className="hidden lg:block">
                  <div className="space-y-6 rounded-[2rem] border border-black/10 bg-white p-10 backdrop-blur-sm">
                    <Star className="h-8 w-8 text-gold" />
                    <blockquote className="font-display text-2xl font-light italic leading-snug text-forest-night">
                      "Faith as small as a mustard seed can grow into something bigger than we imagined. We’re trusting God one step at a time."
                    </blockquote>
                    <div className="flex items-center gap-4 pt-2">
                      <img src={LEADERSHIP[0]?.img} alt={LEADERSHIP[0]?.name || ""} className="h-12 w-12 rounded-full border-2 border-gold/40 object-cover object-top" />
                      <div>
                        <p className="text-sm font-bold text-forest-night">{LEADERSHIP[0]?.name}</p>
                        <p className="text-[11px] font-semibold uppercase tracking-widest text-gold">{LEADERSHIP[0]?.role}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <GivingBanner tone="light" />
      </main>
      <SiteFooter />
    </div>
  );
}
