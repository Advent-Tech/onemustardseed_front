import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ChipBar, VideoCard, VideoGridSkeleton, VIDEO_GRID } from "@/components/oms/cinema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch, mediaUrl } from "@/lib/api";
import logoImg from "@/assets/logo2/image3.png";

export const Route = createFileRoute("/videos/")({
  head: () => ({
    meta: [
      { title: "Video Library — One Mustard Seed" },
      { name: "description", content: "Browse hundreds of faith-building videos from One Mustard Seed: teaching, creation science, worship, documentaries and more." },
    ],
  }),
  component: VideoLibraryPage,
});

type V = {
  _id: string; title: string; thumbnail: string; duration: string; category: string; show: string; season: string;
  episodeNumber: number; access: "free" | "members"; locked?: boolean; views: number;
};
type Facet = { name: string; count: number };

/** Plain dark tile with a soft gradient, used until a thumbnail is added. */
const FALLBACK = `data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#2a2a2e'/><stop offset='1' stop-color='#0f0f11'/></linearGradient></defs><rect width='640' height='360' fill='url(#g)'/></svg>",
)}`;

function VideoLibraryPage() {
  const [items, setItems] = useState<V[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const [facets, setFacets] = useState<{ categories: Facet[]; shows: Facet[] }>({ categories: [], shows: [] });
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [show, setShow] = useState("all");
  const [sort, setSort] = useState("newest");

  useEffect(() => { const t = setTimeout(() => setQuery(search.trim()), 350); return () => clearTimeout(t); }, [search]);
  useEffect(() => {
    apiFetch("/videos/facets").then(({ ok, data }) => { if (ok && data?.success) setFacets(data.data); }).catch(() => {});
  }, []);

  const fetchPage = useCallback(async (p: number, replace: boolean) => {
    const qs = new URLSearchParams({ page: String(p), limit: "24", sort });
    if (query) qs.set("search", query);
    if (category !== "All") qs.set("category", category);
    if (show !== "all") qs.set("show", show);
    try {
      const { ok, data } = await apiFetch(`/videos?${qs}`);
      if (!ok || !data?.success) throw new Error("bad");
      setItems((prev) => (replace ? data.data : [...prev, ...data.data]));
      setTotal(data.total); setPages(data.pages); setPage(p); setError(false);
    } catch { setError(true); }
  }, [query, category, show, sort]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    fetchPage(1, true).finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [fetchPage]);

  const more = async () => { setLoadingMore(true); await fetchPage(page + 1, false); setLoadingMore(false); };
  const chips = ["All", ...facets.categories.map((c) => c.name)];
  const filtered = query || category !== "All" || show !== "all";

  return (
    <div className="theme-cinema flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-grow pt-24 sm:pt-28">
        <div className="mx-auto max-w-[1700px] px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
            <div>
              <h1 className="font-display text-4xl font-semibold text-cream sm:text-5xl">Video <span className="text-gold">Library</span></h1>
              <p className="mt-2 text-cream/70">{total ? `${total.toLocaleString()} video${total === 1 ? "" : "s"}` : "Faith-building videos for the whole family"}</p>
            </div>
            <div className="flex w-full flex-wrap gap-3 sm:w-auto">
              <label className="relative w-full sm:w-80">
                <span className="sr-only">Search videos</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/50" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search videos" className="h-11 w-full rounded-full border border-white/15 bg-white/[0.06] pl-11 pr-10 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none" />
                {search && <button onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/60 hover:text-cream"><X className="h-4 w-4" /></button>}
              </label>
              {facets.shows.length > 0 && (
                <Select value={show} onValueChange={setShow}>
                  <SelectTrigger aria-label="Show" className="h-11 w-44 rounded-full border-white/15 bg-white/[0.06] text-cream"><SelectValue placeholder="All shows" /></SelectTrigger>
                  <SelectContent><SelectItem value="all">All shows</SelectItem>{facets.shows.map((s) => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
              )}
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger aria-label="Sort" className="h-11 w-40 rounded-full border-white/15 bg-white/[0.06] text-cream"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="newest">Newest</SelectItem><SelectItem value="oldest">Oldest</SelectItem><SelectItem value="views">Most viewed</SelectItem><SelectItem value="title">A–Z</SelectItem></SelectContent>
              </Select>
            </div>
          </div>

          {chips.length > 1 && <ChipBar chips={chips} active={category} onChange={setCategory} label="Filter by category" />}

          <section className="py-8" aria-live="polite">
            {loading ? (
              <VideoGridSkeleton />
            ) : error ? (
              <p className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-cream/70">We couldn’t load the videos. Please refresh the page.</p>
            ) : items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-cream/70">{filtered ? "No videos match that search. Try another word or category." : "New videos are coming soon."}</p>
            ) : (
              <>
                <div className={VIDEO_GRID}>
                  {items.map((v, i) => (
                    <VideoCard
                      key={v._id}
                      index={i % 8}
                      to="/videos/$videoId"
                      params={{ videoId: v._id }}
                      image={v.thumbnail ? mediaUrl(v.thumbnail) : FALLBACK}
                      title={v.title}
                      badge={v.duration || undefined}
                      avatar={logoImg}
                      channel={v.show || "One Mustard Seed"}
                      meta={[v.category, v.episodeNumber ? `Episode ${v.episodeNumber}` : "", v.access === "members" ? "Subscribers" : ""].filter(Boolean).join(" · ")}
                    />
                  ))}
                </div>
                {page < pages && (
                  <div className="mt-12 flex justify-center">
                    <button onClick={more} disabled={loadingMore} className="cta cta-ghost disabled:opacity-60">
                      {loadingMore ? <><Loader2 className="h-4 w-4 animate-spin" /> Loading</> : <>Show more <span className="text-cream/60">({total - items.length} left)</span></>}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
