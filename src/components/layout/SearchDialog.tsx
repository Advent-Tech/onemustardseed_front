import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search, FileText, Film, PlayCircle, Mic2, Download, ShoppingBag, Loader2, CornerDownLeft } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { API_URL } from "@/lib/api";

/** One place to find anything on the site: pages, videos, movies, shows, podcast episodes, resources and store items. */

type Item = { key: string; group: string; title: string; sub?: string; to: string; Icon: typeof Search; hay: string };

const PAGES: { title: string; to: string; words: string }[] = [
  { title: "Home", to: "/", words: "home start main" },
  { title: "Live Events & Tickets", to: "/events", words: "events tickets tour dinosaur encounter creation case live shows zeffy" },
  { title: "Kids Bible Flix", to: "/kids", words: "kids bible flix children videos shows watch subscribe" },
  { title: "Video Library", to: "/videos", words: "video library videos watch teaching clips" },
  { title: "Movies", to: "/films", words: "movies films cinema screening church school host premiere partner" },
  { title: "Week of Prayer Online", to: "/prayer", words: "week of prayer school sessions devotional" },
  { title: "God’s Great Earth Podcast", to: "/podcast", words: "podcast listen episodes spotify apple gods great earth audio" },
  { title: "Kids’ Bible Beats Music", to: "/music", words: "music songs albums kids bible beats listen" },
  { title: "Resources", to: "/resources", words: "resources free downloads guides curriculum study" },
  { title: "Store", to: "/shop", words: "store shop books merch buy" },
  { title: "Newsletter", to: "/newsletter", words: "newsletter subscribe updates news" },
  { title: "Support & Donate", to: "/support", words: "support donate give gift partner partnership monthly" },
  { title: "About Us", to: "/about", words: "about history story timeline" },
  { title: "Our Team", to: "/team", words: "team people staff rich aguilera" },
  { title: "Our Mission", to: "/mission", words: "mission purpose vision" },
  { title: "Contact Us", to: "/contact", words: "contact help email message questions faq" },
  { title: "Login / Sign up", to: "/login", words: "login sign in account register" },
];

let cache: Promise<Item[]> | null = null;
const arr = (d: any) => (Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);
const get = (path: string) => fetch(`${API_URL}${path}`).then((r) => r.json()).catch(() => null);

/** Loads the (small) lists once, on first use. Videos are searched on the server because there may be hundreds. */
function loadCatalog(): Promise<Item[]> {
  if (cache) return cache;
  cache = Promise.all([get("/films"), get("/kids/series"), get("/podcast/episodes"), get("/resources"), get("/products")]).then(([films, series, eps, res, prods]) => {
    const out: Item[] = [];
    arr(films).forEach((f: any) => out.push({ key: `f${f._id || f.id}`, group: "Movies", title: f.title, sub: [f.year, f.duration].filter(Boolean).join(" · "), to: `/films/${f._id || f.id}`, Icon: Film, hay: `${f.title} ${f.desc || ""} ${f.year || ""}` }));
    arr(series).forEach((s: any) => { if (!s.status || s.status === "Active") out.push({ key: `s${s._id || s.id}`, group: "Kids Bible Flix", title: s.name, sub: s.topic, to: `/kids/watch/${s._id || s.id}`, Icon: PlayCircle, hay: `${s.name} ${s.description || ""} ${s.topic || ""}` }); });
    arr(eps).forEach((e: any) => out.push({ key: `e${e._id || e.id}`, group: "Podcast", title: e.title, sub: "God’s Great Earth", to: "/podcast", Icon: Mic2, hay: `${e.title} ${e.description || ""}` }));
    arr(res).forEach((r: any) => { if (r.isActive !== false) out.push({ key: `r${r._id || r.id}`, group: "Resources", title: r.title, sub: r.category, to: "/resources", Icon: Download, hay: `${r.title} ${r.description || ""} ${r.category || ""}` }); });
    arr(prods).forEach((p: any) => out.push({ key: `p${p._id || p.id}`, group: "Store", title: p.title, sub: p.category, to: "/shop", Icon: ShoppingBag, hay: `${p.title} ${p.desc || ""} ${p.category || ""}` }));
    return out;
  });
  return cache;
}

function score(hay: string, title: string, tokens: string[]) {
  const h = hay.toLowerCase(), t = title.toLowerCase();
  let s = 0;
  for (const tok of tokens) {
    if (!h.includes(tok)) return 0;
    s += t.startsWith(tok) ? 6 : t.includes(` ${tok}`) ? 4 : t.includes(tok) ? 3 : 1;
  }
  return s;
}

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [catalog, setCatalog] = useState<Item[]>([]);
  const [videos, setVideos] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { if (open) { loadCatalog().then(setCatalog); setQ(""); setActive(0); } }, [open]);

  // video library: server-side search (debounced)
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setVideos([]); return; }
    setBusy(true);
    const t = setTimeout(async () => {
      const d = await get(`/videos?search=${encodeURIComponent(term)}&limit=6`);
      setVideos(arr(d).map((v: any) => ({ key: `v${v._id}`, group: "Videos", title: v.title, sub: [v.show, v.category].filter(Boolean).join(" · "), to: `/videos/${v._id}`, Icon: PlayCircle, hay: v.title })));
      setBusy(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const results = useMemo<Item[]>(() => {
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    const pages: Item[] = PAGES.map((p) => ({ key: `pg${p.to}`, group: "Pages", title: p.title, to: p.to, Icon: FileText, hay: `${p.title} ${p.words}` }));
    if (!tokens.length) return pages.slice(0, 8);
    const ranked = [...pages, ...catalog].map((i) => ({ i, s: score(i.hay, i.title, tokens) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 12).map((x) => x.i);
    return [...ranked, ...videos.filter((v) => !ranked.some((r) => r.key === v.key))];
  }, [q, catalog, videos]);

  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => { listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  const go = (item?: Item) => { if (!item) return; onOpenChange(false); navigate({ to: item.to as any }); };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); go(results[active]); }
  };

  // group headings in order of first appearance
  let lastGroup = "";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-w-2xl translate-y-0 gap-0 overflow-hidden p-0 sm:rounded-3xl [&>button]:hidden" aria-describedby={undefined}>
        <DialogTitle className="sr-only">Search One Mustard Seed</DialogTitle>
        <DialogDescription className="sr-only">Type to find pages, videos, movies, shows, podcast episodes, resources and store items. Use the arrow keys and Enter.</DialogDescription>
        <div className="flex items-center gap-3 border-b border-border px-5">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search videos, movies, shows, pages…"
            aria-label="Search"
            role="combobox"
            aria-expanded="true"
            aria-controls="site-search-results"
            className="h-16 w-full bg-transparent text-lg text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {busy ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="Searching" /> : <kbd className="hidden rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground sm:block">Esc</kbd>}
        </div>

        <div ref={listRef} id="site-search-results" role="listbox" aria-label="Results" className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 && !busy && (
            <p className="px-4 py-10 text-center text-muted-foreground">Nothing found for “{q}”. Try a shorter word, like “creation” or “prayer”.</p>
          )}
          {results.map((r, i) => {
            const heading = r.group !== lastGroup ? ((lastGroup = r.group), r.group) : null;
            return (
              <div key={r.key}>
                {heading && <p className="px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">{heading}</p>}
                <button
                  data-i={i}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(r)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${i === active ? "bg-primary/15" : ""}`}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-muted text-foreground"><r.Icon className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-foreground">{r.title}</span>
                    {r.sub && <span className="block truncate text-sm text-muted-foreground">{r.sub}</span>}
                  </span>
                  {i === active && <CornerDownLeft className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />}
                </button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
