import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown, ExternalLink, Lock } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { apiFetch, getVimeoEmbedUrl, mediaUrl } from "@/lib/api";
import logoImg from "@/assets/logo2/image3.png";

export const Route = createFileRoute("/videos/$videoId")({ component: VideoPage });

type V = {
  _id: string; title: string; description: string; videoUrl: string; provider: "vimeo" | "youtube" | "file" | "other";
  externalId: string; thumbnail: string; duration: string; category: string; show: string; season: string; episodeNumber: number;
  tags: string[]; views: number; locked?: boolean;
};

function Player({ v }: { v: V }) {
  if (v.provider === "vimeo") {
    return <iframe key={v._id} src={getVimeoEmbedUrl(v.videoUrl, { title: 0, byline: 0, portrait: 0 })} title={v.title} className="absolute inset-0 h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />;
  }
  if (v.provider === "youtube") {
    return <iframe key={v._id} src={`https://www.youtube-nocookie.com/embed/${v.externalId}?rel=0`} title={v.title} className="absolute inset-0 h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />;
  }
  if (v.provider === "file") {
    return <video key={v._id} src={mediaUrl(v.videoUrl)} poster={v.thumbnail ? mediaUrl(v.thumbnail) : undefined} controls playsInline className="absolute inset-0 h-full w-full bg-black" />;
  }
  return (
    <div className="absolute inset-0 grid place-items-center">
      <a href={v.videoUrl} target="_blank" rel="noopener noreferrer" className="cta cta-gold">Watch video <span className="cta-dot"><ExternalLink className="h-5 w-5" /></span></a>
    </div>
  );
}

function VideoPage() {
  const { videoId } = Route.useParams();
  const [v, setV] = useState<V | null>(null);
  const [related, setRelated] = useState<V[]>([]);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  useEffect(() => {
    let live = true;
    setState("loading");
    apiFetch(`/videos/${videoId}`).then(({ ok, data }) => {
      if (!live) return;
      if (ok && data?.success) {
        setV(data.data); setRelated(data.related || []); setState("ok");
        if (!data.data.locked) apiFetch(`/videos/${videoId}/view`, { method: "POST" }).catch(() => {});
        window.scrollTo({ top: 0 });
      } else setState("missing");
    }).catch(() => live && setState("missing"));
    return () => { live = false; };
  }, [videoId]);

  return (
    <div className="theme-cinema flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-grow pt-24 sm:pt-28">
        <div className="mx-auto max-w-[1700px] px-4 pb-16 sm:px-6">
          <Link to="/videos" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cream/60 transition hover:text-cream"><ArrowLeft className="h-4 w-4" /> Video Library</Link>

          {state === "loading" && <div className="skeleton aspect-video max-w-5xl rounded-2xl" aria-label="Loading video" />}

          {state === "missing" && (
            <div className="rounded-2xl border border-dashed border-white/15 p-16 text-center text-cream/70">
              <h1 className="font-display text-3xl text-cream">This video isn’t available</h1>
              <p className="mt-2">It may have been moved or removed.</p>
              <Link to="/videos" className="cta cta-gold mt-6">Browse the library</Link>
            </div>
          )}

          {state === "ok" && v && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_420px]">
              <div>
                <div className="relative aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
                  {v.locked ? (
                    <div className="absolute inset-0 grid place-items-center bg-black/70 p-6 text-center">
                      {v.thumbnail && <img src={mediaUrl(v.thumbnail)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30 blur-sm" />}
                      <div>
                        <Lock className="mx-auto h-10 w-10 text-gold" />
                        <h2 className="mt-3 font-display text-2xl text-cream">For Kids Bible Flix subscribers</h2>
                        <p className="mx-auto mt-2 max-w-sm text-sm text-cream/70">Start a free trial to watch this and the rest of the subscriber library.</p>
                        <div className="mt-5 flex flex-wrap justify-center gap-3">
                          <Link to="/kids/subscribe" className="cta cta-gold">Subscribe</Link>
                          <Link to="/login" search={{ redirect: `/videos/${v._id}`, theme: "kids" } as any} className="cta cta-ghost">Sign in</Link>
                        </div>
                      </div>
                    </div>
                  ) : <Player v={v} />}
                </div>

                <h1 className="mt-4 font-display text-xl font-semibold leading-snug text-cream sm:text-3xl">{v.title}</h1>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <img src={logoImg} alt="" className="h-10 w-10 rounded-full bg-cream object-contain p-1" />
                  <div className="mr-auto leading-tight">
                    <p className="text-sm font-semibold text-cream">{v.show || "One Mustard Seed"}</p>
                    <p className="text-xs text-cream/55">{[v.season && `Season ${v.season}`, v.episodeNumber ? `Episode ${v.episodeNumber}` : "", `${v.views.toLocaleString()} views`].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-cream">{v.category}</span>
                </div>

                {(v.description || v.tags.length > 0) && (
                  <details className="group mt-4 rounded-xl bg-white/[0.06] p-4 text-sm leading-relaxed text-cream/85">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
                      <span className="line-clamp-2 whitespace-pre-wrap group-open:line-clamp-none">{v.description || v.tags.map((t) => `#${t}`).join(" ")}</span>
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 transition group-open:rotate-180" />
                    </summary>
                    {v.tags.length > 0 && <p className="mt-3 text-xs text-gold">{v.tags.map((t) => `#${t}`).join("  ")}</p>}
                  </details>
                )}
              </div>

              <aside aria-label="More videos">
                <h2 className="mb-3 text-base font-semibold text-cream">More to watch</h2>
                <ul className="space-y-2">
                  {related.map((r) => (
                    <li key={r._id}>
                      <Link to="/videos/$videoId" params={{ videoId: r._id }} className="group flex gap-3 rounded-xl p-2 transition hover:bg-white/[0.06]">
                        <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-white/5 sm:w-44">
                          {r.thumbnail && <img src={mediaUrl(r.thumbnail)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
                          {r.duration && <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 text-[11px] font-semibold text-cream">{r.duration}</span>}
                        </div>
                        <div className="min-w-0 py-0.5">
                          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-cream">{r.title}</h3>
                          <p className="mt-1 text-xs text-cream/55">{r.show || r.category}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                  {related.length === 0 && <li className="py-6 text-center text-sm text-cream/50">No related videos yet.</li>}
                </ul>
              </aside>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
