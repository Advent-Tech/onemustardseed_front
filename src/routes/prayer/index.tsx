import { API_URL, mediaUrl } from "../../lib/api";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Calendar, Play, BookOpen, Globe, ArrowRight, Users, CheckCircle } from "lucide-react";
import prayerHeader from "@/assets/oms/prayer-header.webp";
import logoImg from "@/assets/logo2/image8.png";


export const Route = createFileRoute("/prayer/")({
  component: PrayerLandingPage,
});


function PrayerLandingPage() {
  const [seasons, setSeasons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSeasons = async () => {
      try {
        const res = await fetch(`${API_URL}/prayer/seasons`);
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            const mappedSeasons = data.data.map((s: any) => ({
              id: s._id,
              title: s.title,
              theme: s.theme,
              description: s.description || "",
              price: s.price,
              year: s.title.match(/\d{4}/) ? s.title.match(/\d{4}/)[0] : new Date(s.createdAt).getFullYear().toString(),
              status: s.status,
              accessDays: s.accessDays || 14,
              startDate: s.startDate || "Coming Soon",
              endDate: s.endDate || "",
              bannerImage: s.bannerImage || "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&q=80",
              downloads: [] // Just for the count, the actual downloads are per-episode
            }));
            setSeasons(mappedSeasons);
            setIsLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to fetch prayer seasons", err);
      }
      setIsLoading(false);
    };

    fetchSeasons();
  }, []);

  const activeSeries = seasons.filter((s) => s.status === "active" || s.status === "Published");
  const upcomingSeries = seasons.filter((s) => s.status === "upcoming" || s.status === "Draft");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center pt-24">
        <div className="animate-spin h-10 w-10 border-4 border-forest border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="theme-fresh min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-grow pt-24">
        <h1 className="sr-only">Week of Prayer Online</h1>

        {/* Hero: the client's banner, then fresh green */}
        <section className="relative overflow-hidden">
          <div className="mx-auto max-w-[1500px] px-4 pt-2 sm:px-6">
            <img src={prayerHeader} alt="Week of Prayer Online" width={2000} height={625} className="w-full rounded-[2rem] object-cover shadow-[0_24px_50px_-30px_rgba(30,110,50,0.6)]" />
          </div>
          <div className="relative bg-gradient-to-b from-transparent to-[#d6f0c2]/60 px-6 pb-20 pt-12 text-center">
            <p className="mx-auto max-w-2xl text-xl font-semibold leading-relaxed text-forest-night">Five keynote sessions. Stream anytime, anywhere.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:gap-4">
              {[
                { icon: Globe, label: "Available Everywhere" },
                { icon: Users, label: "Thousands of Viewers" },
                { icon: Play, label: "Multiple Series Available" },
                { icon: BookOpen, label: "Bible-Based, Kid Approved" },
              ].map(({ icon: Icon, label }, i) => (
                <div key={label} className="flex items-center gap-2.5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-forest-night shadow-sm ring-1 ring-black/5 md:text-base">
                  <span className="grid h-8 w-8 place-items-center rounded-full text-white" style={{ background: ["#2fa84f", "#5bc236", "#1c7a3a", "#8cc63f"][i] }}><Icon className="h-4 w-4" /></span>
                  {label}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* For schools */}
        <section className="px-4 pb-6 sm:px-6">
          <div className="mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-white shadow-[0_30px_60px_-40px_rgba(30,110,50,0.6)] ring-1 ring-black/5">
            <div className="bg-gradient-to-r from-[#2fa84f] to-[#5bc236] px-8 py-10 text-center text-white sm:px-14 sm:py-14">
              <p className="text-sm font-extrabold uppercase tracking-[0.28em] text-white/90">Engaging. Inspiring. Bible-Centered.</p>
              <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight sm:text-6xl">Bring Your School’s Week of Prayer to Life!</h2>
            </div>
            <div className="space-y-5 px-8 py-10 text-lg leading-relaxed text-foreground/85 sm:px-14 sm:py-12">
              <p>Looking for an exciting and meaningful Week of Prayer experience for your school? Week of Prayer Online is designed to help Christian schools bring powerful, faith-building programming to their students in a fresh and engaging way!</p>
              <p>We know how challenging it can be to find speakers and programs that truly connect with young people. That’s why Week of Prayer Online offers schools an accessible resource for exciting, Christ-centered presentations that capture students’ attention, inspire curiosity, and encourage them to grow in their relationship with God.</p>
              <p>Whether you’re planning your school’s annual Week of Prayer or looking for something special to enrich your spiritual programming, our goal is simple: make it easier for schools to share God’s love in a way students will remember long after the week is over.</p>
              <p className="rounded-2xl bg-[#eaf7df] p-5 text-center font-display text-2xl font-extrabold text-[#1c7a3a]">Make your next Week of Prayer one your students won’t forget!</p>
              <div className="flex flex-wrap justify-center gap-4 pt-2">
                <a href="#series" className="cta bg-[#2fa84f] text-white">See the series <span className="cta-dot bg-white/25 text-white"><ArrowRight className="h-5 w-5" /></span></a>
                <Link to="/contact" className="cta bg-white text-forest-night ring-1 ring-black/10">Ask about your school <span className="cta-dot bg-[#2fa84f] text-white"><ArrowRight className="h-5 w-5" /></span></Link>
              </div>
            </div>
          </div>
        </section>

        <div id="series" className="scroll-mt-28" />

        {/* Active Series (Available Now) */}
        {activeSeries.length > 0 && (
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-10">
              <span className="h-px flex-grow bg-border max-w-16" />
              <span className="text-sm md:text-base font-black uppercase tracking-[0.4em] text-emerald-600">Available Now</span>
              <span className="h-px flex-grow bg-border" />
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {activeSeries.length === 0 && (
                <div className="col-span-full text-center py-12 text-muted-foreground border border-dashed rounded-2xl">
                  No active seasons currently available.
                </div>
              )}
              {activeSeries.map((series) => (
                <Link
                  key={series.id}
                  to="/prayer/series/$seriesId"
                  params={{ seriesId: series.id }}
                  className="group flex flex-col rounded-[2.5rem] bg-card border border-border overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={mediaUrl(series.bannerImage)}
                      alt={series.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                    <div className="absolute inset-0 flex flex-col justify-between p-6">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-forest-night bg-white shadow-sm backdrop-blur px-3 py-1 rounded-full">
                          {series.year}
                        </span>
                        <div className="flex items-center gap-1.5 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-card animate-pulse" />
                          Available Now
                        </div>
                      </div>
                      <h3 className="text-white font-display text-3xl font-medium tracking-tight">
                        {series.theme}
                      </h3>
                    </div>
                  </div>
                  <div className="p-8 flex-grow flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <h4 className="font-display text-xl font-medium text-foreground group-hover:text-primary transition-colors">
                        {series.title}
                      </h4>
                      <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                        {series.description}
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-6 text-xs text-muted-foreground border-t border-b border-border/60 py-3">
                        <span className="flex items-center gap-1.5"><Play className="h-3.5 w-3.5 text-primary" /> 5 Sessions</span>
                        <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-primary" /> {series.accessDays} Days Access</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="font-display text-2xl font-bold text-primary">${series.price}</span>
                          <span className="text-muted-foreground text-xs">/ school or church</span>
                        </div>
                        <span className="inline-flex items-center gap-2 text-primary font-bold text-sm group-hover:gap-3 transition-all">
                          Watch Series <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming Series (Coming Soon) */}
        {upcomingSeries.length > 0 && (
          <section className="py-20 px-6 max-w-7xl mx-auto border-t border-border/60 pb-32">
            <div className="flex items-center gap-3 mb-10">
              <span className="h-px flex-grow bg-border max-w-16" />
              <span className="text-sm md:text-base font-black uppercase tracking-[0.4em] text-gold">Coming Soon</span>
              <span className="h-px flex-grow bg-border" />
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {upcomingSeries.length === 0 && (
                <div className="col-span-full text-center py-12 text-muted-foreground border border-dashed rounded-2xl">
                  No upcoming seasons announced yet.
                </div>
              )}
              {upcomingSeries.map((series) => (
                <div
                  key={series.id}
                  className="group flex flex-col sm:flex-row rounded-[2rem] bg-card border border-border overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative sm:w-2/5 aspect-video sm:aspect-auto overflow-hidden bg-muted min-h-[160px]">
                    <img
                      src={mediaUrl(series.bannerImage)}
                      alt={series.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 sm:from-transparent to-transparent" />
                    <div className="absolute top-4 left-4 bg-gold text-forest-deep text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                      Coming Soon
                    </div>
                  </div>
                  <div className="p-6 sm:w-3/5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-gold">
                          {series.startDate}
                        </span>
                        <span className="text-[10px] font-black text-muted-foreground">{series.year}</span>
                      </div>
                      <h3 className="font-display text-xl font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {series.theme}
                      </h3>
                      <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">
                        {series.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-4 mt-auto">
                      <div className="flex items-baseline gap-1">
                        <span className="font-display text-lg font-bold text-primary">${series.price}</span>
                        <span className="text-muted-foreground text-[10px]">pre-order</span>
                      </div>
                      <Link
                        to="/prayer/series/$seriesId"
                        params={{ seriesId: series.id }}
                        className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#2fa84f] text-white hover:bg-forest-deep/90 text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow"
                      >
                        Details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
