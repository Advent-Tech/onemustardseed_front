import { API_URL, mediaUrl } from "../lib/api";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { useState, useEffect } from "react";
import {
  Calendar, Search, Archive, ArrowRight
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import logoImg from "@/assets/logo2/image9.png";

export const Route = createFileRoute("/newsletter/")({
  component: NewsletterPage,
});


function getVimeoEmbed(url: string) {
  const m = url.match(/vimeo\.com\/(\d+)/);
  return m ? `https://player.vimeo.com/video/${m[1]}?title=0&byline=0&portrait=0` : url;
}

function NewsletterPage() {
  const [newsletters, setNewsletters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    fetch(`${API_URL.replace(/\/api\/?$/, "")}/api/newsletter`)
      .then(r => r.json())
      .then(data => {
        const pub = (Array.isArray(data) ? data : []).filter((n: any) => n.status === "Published");
        setNewsletters(pub);
        if (pub.length > 0) setSelected(pub[0]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = newsletters.filter(nl =>
    nl.title?.toLowerCase().includes(search.toLowerCase()) ||
    nl.date?.includes(search)
  ).slice(0, 8);

  const imgSrc = (url: string) => {
    if (!url) return "";
    if (url.startsWith("data:")) return url;         // base64
    if (url.startsWith("http")) return url;           // full URL
    return `${API_URL.replace(/\/api\/?$/, "")}${url}`;                            // /uploads/... path
  };

  return (
    <div className="bg-background min-h-screen">
      <SiteHeader />

      {/* Hero: a warm "letter from the ministry" feel — parchment tones, a wax-seal badge, a drifting envelope motif */}
      <section className="theme-light relative isolate overflow-hidden bg-[#edf5e1] pb-24 pt-40 sm:pb-32 sm:pt-52">
        <div aria-hidden className="absolute -right-24 -top-28 h-[30rem] w-[30rem] rounded-full bg-[#dcebc4]" />
        <div aria-hidden className="absolute -bottom-32 -left-20 h-[22rem] w-[22rem] rounded-full bg-white/70" />
        {/* Faint drifting envelope + paper-plane shapes, matching the Equalizer/FloatingNotes pattern used on Music/Podcast */}
        <svg aria-hidden className="pointer-events-none absolute right-[6%] top-[22%] h-20 w-20 text-gold/25 sm:h-28 sm:w-28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M2 6l10 7 10-7M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
        </svg>
        <svg aria-hidden className="pointer-events-none absolute left-[8%] bottom-[14%] h-14 w-14 -rotate-12 text-[#8cb43c]/30 sm:h-20 sm:w-20" viewBox="0 0 24 24" fill="currentColor"><path d="M22 2 11 13M22 2 15 22l-4-9-9-4 20-7z" /></svg>

        <div className="relative mx-auto max-w-[1100px] px-6 text-center sm:px-10">
          <span className="eyebrow mx-auto">From the heart of One Mustard Seed</span>

          {/* Wax-seal badge carrying the logo, in place of the old oversized logo lockup */}
          <div className="mx-auto mt-8 grid h-28 w-28 place-items-center rounded-full bg-white shadow-[0_24px_48px_-24px_rgba(40,80,40,0.45)] ring-8 ring-[#dcebc4] sm:h-32 sm:w-32">
            <img src={logoImg} alt="One Mustard Seed Newsletter" className="h-16 w-16 object-contain sm:h-20 sm:w-20" />
          </div>

          <h1 className="mt-7 font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[1.02] text-forest-night">
            The One Mustard Seed <span className="text-gold">Newsletter</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-foreground/80">
            Immersive storytelling, ministry milestones, and behind-the-scenes glimpses from the heart of One Mustard Seed — straight to your inbox.
          </p>
        </div>
      </section>

      <main className="pb-24">
        <h1 className="sr-only">One Mustard Seed Newsletter</h1>
        <div className="container px-6 mx-auto pt-10">

          {loading && (
            <div className="flex justify-center py-24">
              <div className="animate-spin h-12 w-12 border-4 border-forest border-t-transparent rounded-full" />
            </div>
          )}

          {!loading && newsletters.length === 0 && (
            <div className="text-center py-24 text-muted-foreground italic">
              No newsletters published yet. Check back soon!
            </div>
          )}

          {!loading && newsletters.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

              {/* ── LEFT: Main Newsletter Content ── */}
              <div className="lg:col-span-8">
                <div className="grid grid-cols-1 gap-8 animate-fade-in">
                  {filtered.map((nl) => (
                    <Card key={nl._id} className="border-none shadow-elevated rounded-[2.5rem] overflow-hidden group">
                      <div className="relative aspect-[16/9] w-full overflow-hidden">
                        {nl.featuredImage ? (
                          <img
                            src={imgSrc(nl.featuredImage)}
                            alt={nl.title}
                            className="object-cover w-full h-full transition-transform duration-[3000ms] group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-forest/20 to-gold/10 flex items-center justify-center">
                            <Archive className="w-24 h-24 text-gold/20" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/95 via-forest-deep/40 to-transparent" />
                        <div className="absolute bottom-6 left-6 right-6">
                          {/* Date badge */}
                          <div className="inline-flex items-center gap-2 bg-black/40 backdrop-blur-sm border border-gold/30 rounded-full px-3 py-1 mb-3">
                            <Calendar className="w-3 h-3 text-gold" />
                            <span className="text-gold text-[10px] font-black uppercase tracking-[0.25em]">
                              {nl.date}
                            </span>
                          </div>

                          <h2 className="text-3xl md:text-4xl font-display font-medium text-cream leading-tight mb-2">
                            {nl.title}
                          </h2>

                          {nl.description && (
                            <p className="text-cream text-sm leading-relaxed line-clamp-2 mb-4 max-w-xl font-medium drop-shadow">
                              {nl.description}
                            </p>
                          )}

                          <Link
                            to="/newsletter/$id"
                            params={{ id: nl._id }}
                            className="inline-flex items-center gap-2 bg-gold hover:bg-gold/90 text-forest-deep font-bold text-[10px] uppercase tracking-widest px-4 py-2 rounded-full transition-all hover:gap-3 active:scale-95 shadow-md mt-2"
                          >
                            Read More <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Pagination / Load More Placeholder */}
                {newsletters.length > 8 && (
                  <div className="mt-12 flex justify-center animate-fade-in">
                    <Button variant="outline" className="border-border/40 text-foreground font-bold tracking-widest uppercase text-xs gap-3 rounded-full px-8 h-12 hover:bg-forest/5 hover:text-gold transition-colors">
                      Load Next Page <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* ── RIGHT: Sidebar ── */}
              <aside className="lg:col-span-4">
                <div className="sticky top-28 space-y-8">

                  {/* Subscribe (Moved to Top) */}
                  <div className="bg-forest-deep rounded-[2.5rem] p-9 text-cream relative overflow-hidden shadow-elevated group/sub border border-white/5">
                    <div className="relative z-10">
                      <Badge className="mb-5 bg-gold/20 text-gold border-gold/30 px-3 py-1 text-[8px] font-black tracking-[0.3em] uppercase rounded-full">
                        Subscribe
                      </Badge>
                      <h3 className="text-2xl font-display font-medium mb-3 leading-tight">
                        Don't Miss an <span className="italic text-gold">Update</span>
                      </h3>
                      <p className="text-cream/60 text-sm mb-7 leading-relaxed font-light">
                        Sign up now to stay up to date with our newsletter sent directly into your inbox!
                      </p>
                      <div className="space-y-3">
                        <Input
                          placeholder="your@email.com"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          className="bg-white/5 border-white/10 text-white placeholder:text-white/30 h-12 rounded-2xl focus:border-gold/50 focus:bg-white/10 transition-all"
                        />
                        <Button className="w-full bg-gold hover:bg-gold/90 text-forest-deep font-bold h-12 rounded-2xl shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] uppercase tracking-widest text-xs">
                          Subscribe Now
                        </Button>
                      </div>
                    </div>
                    <div className="absolute top-[-10%] right-[-10%] w-52 h-52 bg-gold/10 rounded-full blur-[100px] transition-transform duration-1000 group-hover/sub:scale-125" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-36 h-36 bg-white/5 rounded-full blur-[80px]" />
                  </div>

                  {/* Search */}
                  <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-gold" />
                    <Input
                      placeholder="Search archive..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="pl-12 h-14 rounded-[1.5rem] bg-card border-border/50 shadow-sm text-sm font-medium"
                    />
                  </div>

                  {/* Archive */}
                  <Card className="border-border/40 bg-card/40 backdrop-blur-md rounded-[2.5rem] overflow-hidden shadow-sm">
                    <div className="p-7 border-b border-border/40 flex items-center gap-3 bg-muted/30">
                      <Archive className="w-4 h-4 text-gold" />
                      <span className="font-display font-medium text-lg">
                        Newsletter <span className="italic">Archive</span>
                      </span>
                    </div>
                    <CardContent className="p-3">
                      <div className="space-y-1">
                        {filtered.length > 0 ? (
                          filtered.map(nl => (
                            <button
                              key={nl._id}
                              onClick={() => {
                                setSelected(nl);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className={`w-full text-left p-4 rounded-2xl flex items-center gap-4 transition-all hover:bg-forest/5 group ${selected?._id === nl._id ? "bg-forest/10 shadow-inner" : ""}`}
                            >
                              <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-border/40 group-hover:border-white/10 transition-colors shadow-sm">
                                {nl.featuredImage ? (
                                  <img src={imgSrc(nl.featuredImage)} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full bg-forest/5 flex items-center justify-center">
                                    <Archive className="w-5 h-5 text-gold/30" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className={`font-bold text-sm truncate transition-colors ${selected?._id === nl._id ? "text-gold" : "text-foreground group-hover:text-gold"}`}>
                                  {nl.title}
                                </h4>
                                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mt-1">
                                  <Calendar className="w-3 h-3" />
                                  {nl.date}
                                </div>
                              </div>
                            </button>
                          ))
                        ) : (
                          <div className="p-10 text-center text-muted-foreground italic text-sm">
                            {search ? `No results for "${search}"` : "No other issues yet."}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>


                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
