import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowRight, Globe, Heart, Users, ChevronLeft, ChevronRight, Quote, ShieldCheck, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Reveal } from "@/components/oms/Reveal";
import { useSiteContent } from "@/lib/siteContent";
import logoImg from "@/assets/one_mustard_seed_logo_transparent_highres.png";

export const Route = createFileRoute("/support/")({
  head: () => ({
    meta: [
      { title: "Support One Mustard Seed" },
      { name: "description", content: "Partner with One Mustard Seed. Your gift helps create faith-filled media, live events, music and resources that point kids to God." },
    ],
  }),
  component: SupportPage,
});

const TIERS = [
  { name: "Seed Partners", month: "$25–$99/month", year: "$300–$1,199/year", intro: "As our thank-you gift, Seed Partners receive Rich Aguilera's signed two-volume devotional set.", gifts: [] as string[], cta: "Faithful support", tone: "bg-[#eaf3d8]" },
  { name: "Growth Partners", month: "$100–$249/month", year: "$1,200–$2,999/year", intro: "As our thank-you gifts, Growth Partners receive:", gifts: ["Kids Bible Flix access", "Signed two-volume devotional set", "Four signed books of choice"], cta: "Growing impact", tone: "bg-[#fff3d1]" },
  { name: "Harvest Partners", month: "$250+/month", year: "$3,000+/year", intro: "As our thank-you gifts, Harvest Partners receive:", gifts: ["All Seed and Growth Partner gifts", "Invitation to an annual OMS weekend retreat", "Special connection with the OMS team"], cta: "Legacy impact", tone: "bg-[#dff0ff]" },
];

const TESTIMONIALS = [
  { quote: "The quality of the films produced by OMS has given our family a trustworthy, ad-free environment to explore faith. Partnering with them was the easiest decision we made this year.", name: "Sarah & James W.", title: "Monthly Partners since 2022", initials: "S.W" },
  { quote: "We are thrilled to be part of a mission that prioritizes God's creation. The films are breathtaking and our kids love them.", name: "The Miller Family", title: "Project Supporters", initials: "M.F" },
  { quote: "Knowing my monthly gift goes directly toward producing high-quality Gospel media gives me immense joy. The transparency is unmatched.", name: "David L.", title: "Legacy Partner", initials: "D.L" },
];

function Give({ href, children, variant = "gold" }: { href: string; children: React.ReactNode; variant?: "gold" | "green" | "white" }) {
  const look = variant === "gold" ? "cta-gold" : variant === "green" ? "bg-forest text-white" : "bg-white text-forest-night ring-1 ring-black/10";
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`cta ${look}`}>
      {children}
      <span className={`cta-dot ${variant === "gold" ? "" : variant === "green" ? "bg-white/20 text-white" : "bg-forest text-white"}`}><ArrowRight className="h-5 w-5" /></span>
    </a>
  );
}

function SupportPage() {
  const { donate } = useSiteContent();
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const prev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const next = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <div className="theme-light flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-grow">
        {/* Hero: white and light green */}
        <section className="relative isolate overflow-hidden bg-[#edf5e1] pb-20 pt-40 sm:pb-28 sm:pt-52">
          <div aria-hidden className="absolute -right-32 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#dcebc4]" />
          <div aria-hidden className="absolute -bottom-40 left-[-8rem] -z-10 h-[28rem] w-[28rem] rounded-full bg-white/70" />
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-6 sm:px-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <Reveal><span className="eyebrow">Your support matters</span></Reveal>
              <Reveal delay={100}>
                <h1 className="mt-5 font-display text-[clamp(2.6rem,6.4vw,6rem)] font-extrabold leading-[1.02] text-forest-night">
                  Partner with <span className="text-gold">One Mustard Seed</span>
                </h1>
              </Reveal>
              <Reveal delay={200}>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">Your gift helps us create faith-filled media, live events, music, and resources that point kids to God.</p>
              </Reveal>
              <Reveal delay={300} className="mt-9 flex flex-wrap gap-4">
                <Give href={donate.general}>Give to One Mustard Seed</Give>
                <Give href={donate.dinosaur} variant="green">Support Dinosaur Encounter</Give>
              </Reveal>
              <p className="mt-5 flex items-center gap-2 text-sm text-foreground/60"><ShieldCheck className="h-4 w-4" /> Gifts are received securely on our donation page (Zeffy).</p>
            </div>
            <Reveal from="right" className="hidden lg:block">
              <div className="mx-auto grid aspect-square w-full max-w-sm place-items-center rounded-full bg-white shadow-[0_30px_60px_-30px_rgba(40,80,40,0.4)] ring-8 ring-[#dcebc4]">
                <img src={logoImg} alt="One Mustard Seed" className="w-3/4 object-contain" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Partnership program */}
        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-6 sm:px-10">
            <div className="mx-auto max-w-3xl text-center">
              <Reveal><span className="eyebrow">Our Mission</span></Reveal>
              <Reveal delay={80}><h2 className="mt-4 font-display text-4xl font-extrabold text-forest-night sm:text-6xl">One Mustard Seed <span className="text-gold">Partnership Program</span></h2></Reveal>
              <Reveal delay={160}><p className="mt-6 text-lg leading-relaxed text-foreground/80">Join a special community helping kids and families grow closer to Jesus. When you become a One Mustard Seed Partner, you are not just giving from a distance. You are joining a special group of ministry friends who receive updates, behind-the-scenes stories, project previews, and opportunities to see the impact your support is making.</p></Reveal>
              <Reveal delay={220}><p className="mx-auto mt-5 inline-flex rounded-full bg-[#edf5e1] px-5 py-2 text-sm font-semibold text-forest-night">Equipping parents with tools to help kids grow in their walk with Jesus.</p></Reveal>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {TIERS.map((t, i) => (
                <Reveal key={t.name} delay={i * 100}>
                  <article className={`flex h-full flex-col rounded-[2rem] p-8 shadow-[0_20px_40px_-28px_rgba(30,70,30,0.5)] ring-1 ring-black/5 transition hover:-translate-y-1.5 ${t.tone}`}>
                    <h3 className="font-display text-3xl font-extrabold text-forest-night">{t.name}</h3>
                    <p className="mt-3 text-sm font-bold text-gold">{t.month} <span className="mx-1 text-foreground/30">|</span> {t.year}</p>
                    <p className="mt-4 text-foreground/80">{t.intro}</p>
                    {t.gifts.length > 0 && (
                      <ul className="mt-4 space-y-2 text-sm text-foreground/85">
                        {t.gifts.map((g) => <li key={g} className="flex gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{g}</li>)}
                      </ul>
                    )}
                    <div className="mt-auto pt-8">
                      <a href={donate.general} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest-night px-6 text-sm font-bold uppercase tracking-widest text-white transition hover:scale-[1.02]">
                        <Heart className="h-4 w-4" /> {t.cta}
                      </a>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal className="mx-auto mt-8 max-w-3xl rounded-2xl bg-[#edf5e1] p-5 text-center text-foreground/80">
              One-time gifts of any amount are also welcome. Ask us how your giving can support books, videos, live events, and family discipleship resources.
            </Reveal>
          </div>
        </section>

        {/* Making an impact: the donation form is now a button */}
        <section className="bg-[#edf5e1] py-20 sm:py-28">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-6 sm:px-10 lg:grid-cols-2">
            <div>
              <Reveal><h2 className="font-display text-4xl font-extrabold text-forest-night sm:text-6xl">Making an <span className="text-gold">Impact</span></h2></Reveal>
              <Reveal delay={100}><p className="mt-6 text-lg leading-relaxed text-foreground/80">Every gift helps us create faith-filled resources that point kids to God and support parents in growing their children’s faith.</p></Reveal>
              <Reveal delay={160}><p className="mt-4 text-lg leading-relaxed text-foreground/80">Every partner will be added to our exclusive mailing list with ministry insights and behind-the-scenes details about how your gifts are making a difference!</p></Reveal>
              <ul className="mt-8 space-y-3">
                {[{ Icon: Globe, t: "Over 80 countries reached with gospel media every week!" }, { Icon: Users, t: "Tens of thousands of lives impacted annually!" }, { Icon: Heart, t: "Wholesome, inspirational, exciting content kids and families love!" }].map(({ Icon, t }, i) => (
                  <Reveal key={t} delay={i * 80}>
                    <li className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#dcebc4] text-forest-night"><Icon className="h-5 w-5" /></span><span className="font-semibold text-forest-night">{t}</span></li>
                  </Reveal>
                ))}
              </ul>
            </div>

            <Reveal from="right">
              <div className="rounded-[2.5rem] bg-white p-8 shadow-[0_30px_60px_-34px_rgba(30,70,30,0.55)] ring-1 ring-black/5 sm:p-10">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold/20 text-gold"><Heart className="h-7 w-7" /></span>
                <h3 className="mt-5 font-display text-3xl font-extrabold text-forest-night">Give today</h3>
                <p className="mt-2 text-foreground/75">Choose where your gift goes. You can give once or set up a monthly gift on the next page.</p>
                <div className="mt-7 space-y-4">
                  <Give href={donate.general}>General donation</Give>
                  <Give href={donate.dinosaur} variant="green">Dinosaur Encounter shows</Give>
                </div>
                <p className="mt-6 flex items-center gap-2 text-xs text-foreground/55"><ShieldCheck className="h-4 w-4" /> Secure checkout by Zeffy. Opens in a new tab.</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Stewardship + testimonials */}
        <section className="py-20 sm:py-28">
          <div className="mx-auto grid max-w-[1320px] gap-12 px-6 sm:px-10 lg:grid-cols-2">
            <div>
              <Reveal><span className="eyebrow">Transparency</span></Reveal>
              <Reveal delay={80}><h2 className="mt-4 font-display text-4xl font-extrabold text-forest-night sm:text-6xl">Financial <span className="text-gold">Stewardship</span></h2></Reveal>
              <Reveal delay={160}><p className="mt-6 text-lg leading-relaxed text-foreground/80">We work hard to steward every gift with care. At this stage of our ministry, our events help cover the day-to-day operating and support costs of One Mustard Seed, allowing donor gifts to be directed toward creating Bible-based content and sharing it with children and families around the world.</p></Reveal>
              <Reveal delay={220}><p className="mt-4 text-lg leading-relaxed text-foreground/80">The need is growing, and so is the opportunity. The more support we receive, the more stories, songs, shows, and resources we can create and distribute to help kids know God.</p></Reveal>
              <dl className="mt-8 divide-y divide-black/10 rounded-2xl bg-[#edf5e1] px-6">
                {[["Content Production", "Approx. 80%"], ["Global Distribution", "Approx. 20%"], ["Operations & Support", "Funded by Events"]].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-4"><dt className="font-semibold text-forest-night">{k}</dt><dd className="font-extrabold text-gold">{v}</dd></div>
                ))}
              </dl>
            </div>

            <Reveal from="right" className="self-center">
              <div className="rounded-[2.5rem] bg-forest-night p-8 text-white shadow-xl sm:p-10">
                <Quote className="h-9 w-9 text-[#ffd23f]/70" />
                <div className="mt-4 overflow-hidden" ref={emblaRef}>
                  <div className="flex">
                    {TESTIMONIALS.map((t) => (
                      <figure key={t.name} className="min-w-0 flex-[0_0_100%]">
                        <blockquote className="text-xl italic leading-relaxed">“{t.quote}”</blockquote>
                        <figcaption className="mt-6 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#ffd23f] text-xs font-bold text-forest-night">{t.initials}</span><span><span className="block font-bold">{t.name}</span><span className="text-sm text-white/70">{t.title}</span></span></figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
                <div className="mt-8 flex gap-3">
                  <button onClick={prev} aria-label="Previous testimonial" className="grid h-11 w-11 place-items-center rounded-full border border-white/25 hover:bg-white/10"><ChevronLeft className="h-5 w-5" /></button>
                  <button onClick={next} aria-label="Next testimonial" className="grid h-11 w-11 place-items-center rounded-full border border-white/25 hover:bg-white/10"><ChevronRight className="h-5 w-5" /></button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Questions */}
        <section className="px-4 pb-20 sm:px-6 sm:pb-28">
          <Reveal from="scale" className="mx-auto max-w-4xl">
            <div className="rounded-[2.5rem] bg-[#fff3d1] p-10 text-center ring-1 ring-black/5 sm:p-16">
              <Sparkles className="mx-auto h-9 w-9 text-gold" />
              <h2 className="mt-4 font-display text-3xl font-extrabold text-forest-night sm:text-5xl">Questions, Sponsorships & <span className="text-gold">Special Giving</span></h2>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-foreground/80">Have a question about giving, want to sponsor a project, or feel led to support One Mustard Seed in a unique way? We’d love to hear from you.</p>
              <p className="mx-auto mt-4 max-w-2xl text-foreground/75">As our ministry grows, we look forward to hosting vision dinners, partner updates, and special gatherings where supporters can see what is being created, hear what is coming next, and discover meaningful ways to help.</p>
              <Link to="/contact" className="cta cta-gold mt-8">Contact Our Team <span className="cta-dot"><ArrowRight className="h-5 w-5" /></span></Link>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
