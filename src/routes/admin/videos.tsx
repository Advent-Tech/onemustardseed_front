import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Library, Plus, Upload, Search, Trash2, Pencil, ExternalLink, Eye, Star, Lock, Loader2, Wand2,
  ChevronLeft, ChevronRight, FileSpreadsheet, CheckCircle2, AlertTriangle, Download, X, Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch, API_URL, mediaUrl } from "@/lib/api";
import { parseCsv, rowsToVideos, toCsv, downloadText, VIDEO_CSV_TEMPLATE } from "@/lib/csv";

export const Route = createFileRoute("/admin/videos")({ component: VideoLibraryAdmin });

type Video = {
  _id: string; title: string; description: string; videoUrl: string; provider: string; thumbnail: string; duration: string;
  category: string; show: string; season: string; episodeNumber: number; tags: string[];
  status: "Draft" | "Published" | "Archived"; access: "free" | "members"; isFeatured: boolean; views: number; createdAt: string;
};
type Counts = { all: number; Published: number; Draft: number; Archived: number };
type Facet = { name: string; count: number };

const STATUS_STYLE: Record<string, string> = {
  Published: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
  Draft: "bg-amber-100 text-amber-800 hover:bg-amber-100",
  Archived: "bg-slate-200 text-slate-700 hover:bg-slate-200",
};

const EMPTY: Partial<Video> & { tagsText: string } = {
  title: "", description: "", videoUrl: "", thumbnail: "", duration: "", category: "", show: "", season: "", episodeNumber: 0,
  tagsText: "", status: "Draft", access: "free", isFeatured: false,
};

function useDebounced<T>(value: T, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

function VideoLibraryAdmin() {
  // list state
  const [items, setItems] = useState<Video[]>([]);
  const [counts, setCounts] = useState<Counts>({ all: 0, Published: 0, Draft: 0, Archived: 0 });
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [facets, setFacets] = useState<{ categories: Facet[]; shows: Facet[] }>({ categories: [], shows: [] });

  // filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("All");
  const [show, setShow] = useState("all");
  const [sort, setSort] = useState("newest");
  const [limit, setLimit] = useState(25);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounced(search);

  // selection
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // dialogs
  const [editorOpen, setEditorOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams({ page: String(page), limit: String(limit), sort, status });
    if (debouncedSearch.trim()) qs.set("search", debouncedSearch.trim());
    if (category !== "All") qs.set("category", category);
    if (show !== "all") qs.set("show", show);
    const { ok, data } = await apiFetch(`/videos/admin?${qs}`);
    if (ok && data?.success) {
      setItems(data.data); setCounts(data.counts); setTotal(data.total); setPages(data.pages);
    } else toast.error(data?.message || "Could not load the video library");
    setLoading(false);
  }, [page, limit, sort, status, debouncedSearch, category, show]);

  const loadFacets = useCallback(async () => {
    const { ok, data } = await apiFetch("/videos/admin/facets");
    if (ok && data?.success) setFacets(data.data);
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadFacets(); }, [loadFacets]);
  useEffect(() => { setPage(1); setSelected(new Set()); }, [debouncedSearch, status, category, show, sort, limit]);

  const refreshAll = () => { load(); loadFacets(); };

  /* ── selection ── */
  const allOnPage = items.length > 0 && items.every((v) => selected.has(v._id));
  const toggleAll = () => {
    const next = new Set(selected);
    if (allOnPage) items.forEach((v) => next.delete(v._id)); else items.forEach((v) => next.add(v._id));
    setSelected(next);
  };
  const toggleOne = (id: string) => {
    const next = new Set(selected); next.has(id) ? next.delete(id) : next.add(id); setSelected(next);
  };

  /* ── bulk actions ── */
  const bulk = async (action: string, value?: string, confirmText?: string) => {
    const ids = [...selected];
    if (!ids.length) return;
    if (confirmText) {
      const r = await Swal.fire({ title: confirmText, text: `${ids.length} video${ids.length === 1 ? "" : "s"} will be affected.`, icon: "warning", showCancelButton: true, confirmButtonText: "Yes, continue", confirmButtonColor: "#b91c1c" });
      if (!r.isConfirmed) return;
    }
    const { ok, data } = await apiFetch("/videos/bulk-action", { method: "POST", body: JSON.stringify({ ids, action, value }) });
    if (ok && data?.success) { toast.success(`Done — ${data.affected} video${data.affected === 1 ? "" : "s"} updated`); setSelected(new Set()); refreshAll(); }
    else toast.error(data?.message || "That did not work");
  };
  const askAndBulk = async (action: "set-category" | "add-tag" | "set-show", label: string, placeholder: string) => {
    const r = await Swal.fire({ title: label, input: "text", inputPlaceholder: placeholder, showCancelButton: true, confirmButtonText: "Apply" });
    if (r.isConfirmed && r.value) bulk(action, r.value);
  };

  const removeOne = async (v: Video) => {
    const r = await Swal.fire({ title: "Delete this video?", text: v.title, icon: "warning", showCancelButton: true, confirmButtonText: "Delete", confirmButtonColor: "#b91c1c" });
    if (!r.isConfirmed) return;
    const { ok, data } = await apiFetch(`/videos/${v._id}`, { method: "DELETE" });
    if (ok) { toast.success("Video deleted"); refreshAll(); } else toast.error(data?.message || "Could not delete");
  };

  /* ── editor ── */
  const [form, setForm] = useState<typeof EMPTY & { _id?: string }>(EMPTY);
  const openNew = () => { setForm(EMPTY); setEditorOpen(true); };
  const openEdit = (v: Video) => { setForm({ ...v, tagsText: (v.tags || []).join(", ") }); setEditorOpen(true); };

  const tabs: { key: string; label: string; n: number }[] = [
    { key: "all", label: "All", n: counts.all },
    { key: "Published", label: "Published", n: counts.Published },
    { key: "Draft", label: "Drafts", n: counts.Draft },
    { key: "Archived", label: "Archived", n: counts.Archived },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold"><Library className="h-8 w-8 text-forest" /> Video Library</h1>
          <p className="mt-1 text-muted-foreground">Every video on the website lives here — add them one by one or import hundreds at once.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}><Upload className="mr-2 h-4 w-4" /> Import many</Button>
          <Button onClick={openNew} className="bg-forest text-white hover:bg-forest/90"><Plus className="mr-2 h-4 w-4" /> Add video</Button>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
        {tabs.map((t) => (
          <button key={t.key} role="tab" aria-selected={status === t.key} onClick={() => setStatus(t.key)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${status === t.key ? "border-forest bg-forest text-white" : "border-border bg-card hover:bg-muted"}`}>
            {t.label} <span className={status === t.key ? "text-white/80" : "text-muted-foreground"}>({t.n})</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-[1fr_200px_200px_160px_110px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search videos" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, description, tags…" className="pl-9" />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="Category"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All categories</SelectItem>
            {facets.categories.map((c) => <SelectItem key={c.name} value={c.name}>{c.name} ({c.count})</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={show} onValueChange={setShow}>
          <SelectTrigger aria-label="Show"><SelectValue placeholder="Show" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All shows</SelectItem>
            {facets.shows.map((c) => <SelectItem key={c.name} value={c.name}>{c.name} ({c.count})</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger aria-label="Sort"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="title">Title A–Z</SelectItem>
            <SelectItem value="views">Most viewed</SelectItem>
            <SelectItem value="updated">Recently edited</SelectItem>
          </SelectContent>
        </Select>
        <Select value={String(limit)} onValueChange={(v) => setLimit(Number(v))}>
          <SelectTrigger aria-label="Rows per page"><SelectValue /></SelectTrigger>
          <SelectContent>{[25, 50, 100].map((n) => <SelectItem key={n} value={String(n)}>{n} / page</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className="sticky top-2 z-20 flex flex-wrap items-center gap-2 rounded-2xl border border-forest/30 bg-forest p-3 text-white shadow-lg" role="region" aria-label="Bulk actions">
          <span className="px-2 text-sm font-semibold">{selected.size} selected</span>
          <Button size="sm" variant="secondary" onClick={() => bulk("publish")}>Publish</Button>
          <Button size="sm" variant="secondary" onClick={() => bulk("unpublish")}>Move to draft</Button>
          <Button size="sm" variant="secondary" onClick={() => bulk("archive")}>Archive</Button>
          <Button size="sm" variant="secondary" onClick={() => askAndBulk("set-category", "Move to category", "e.g. Teaching")}>Set category</Button>
          <Button size="sm" variant="secondary" onClick={() => askAndBulk("set-show", "Assign to show", "e.g. The Creation Case")}>Set show</Button>
          <Button size="sm" variant="secondary" onClick={() => askAndBulk("add-tag", "Add a tag", "e.g. creation")}>Add tag</Button>
          <Button size="sm" variant="secondary" onClick={() => bulk("set-access", "members")}>Members only</Button>
          <Button size="sm" variant="secondary" onClick={() => bulk("set-access", "free")}>Free for all</Button>
          <Button size="sm" className="bg-red-600 text-white hover:bg-red-700" onClick={() => bulk("delete", undefined, "Delete the selected videos?")}>Delete</Button>
          <Button size="sm" variant="ghost" className="ml-auto text-white hover:bg-white/10" onClick={() => setSelected(new Set())}><X className="mr-1 h-4 w-4" /> Clear</Button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"><Checkbox checked={allOnPage} onCheckedChange={toggleAll} aria-label="Select all on this page" /></TableHead>
              <TableHead>Video</TableHead>
              <TableHead>Category / Show</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Views</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && Array.from({ length: 6 }).map((_, i) => (
              <TableRow key={i}><TableCell colSpan={6}><div className="skeleton h-12 rounded-lg" /></TableCell></TableRow>
            ))}
            {!loading && items.length === 0 && (
              <TableRow><TableCell colSpan={6} className="py-16 text-center text-muted-foreground">
                {counts.all === 0 ? "No videos yet. Click “Add video”, or “Import many” to bring in a whole list at once." : "No videos match these filters."}
              </TableCell></TableRow>
            )}
            {!loading && items.map((v) => (
              <TableRow key={v._id} data-state={selected.has(v._id) ? "selected" : undefined}>
                <TableCell><Checkbox checked={selected.has(v._id)} onCheckedChange={() => toggleOne(v._id)} aria-label={`Select ${v.title}`} /></TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {v.thumbnail ? <img src={mediaUrl(v.thumbnail)} alt="" loading="lazy" className="h-full w-full object-cover" /> : <ImageIcon className="absolute inset-0 m-auto h-5 w-5 text-muted-foreground" />}
                      {v.duration && <span className="absolute bottom-0.5 right-0.5 rounded bg-black/80 px-1 text-[10px] font-semibold text-white">{v.duration}</span>}
                    </div>
                    <div className="min-w-0">
                      <button onClick={() => openEdit(v)} className="line-clamp-2 text-left font-semibold hover:underline">{v.title}</button>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="capitalize">{v.provider}</span>
                        {v.episodeNumber > 0 && <span>· Ep {v.episodeNumber}</span>}
                        {v.isFeatured && <Star className="h-3 w-3 fill-amber-400 text-amber-500" aria-label="Featured" />}
                        {v.access === "members" && <Lock className="h-3 w-3" aria-label="Members only" />}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  <div>{v.category}</div>
                  {v.show && <div className="text-xs text-muted-foreground">{v.show}</div>}
                </TableCell>
                <TableCell><Badge className={STATUS_STYLE[v.status]}>{v.status}</Badge></TableCell>
                <TableCell className="text-right text-sm tabular-nums"><span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5 text-muted-foreground" />{v.views}</span></TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(v)} aria-label={`Edit ${v.title}`}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" asChild aria-label={`Open ${v.title} on the website`}><a href={`/videos/${v._id}`} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" /></a></Button>
                    <Button size="icon" variant="ghost" className="text-red-600 hover:text-red-700" onClick={() => removeOne(v)} aria-label={`Delete ${v.title}`}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{total.toLocaleString()} video{total === 1 ? "" : "s"}{total ? ` · page ${page} of ${pages}` : ""}</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft className="mr-1 h-4 w-4" /> Previous</Button>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next <ChevronRight className="ml-1 h-4 w-4" /></Button>
        </div>
      </div>

      <VideoEditor open={editorOpen} onOpenChange={setEditorOpen} form={form} setForm={setForm} facets={facets} onSaved={refreshAll} />
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} facets={facets} onDone={refreshAll} />
    </div>
  );
}

/* ═══════════════════════════ Add / edit one video ═══════════════════════════ */

function VideoEditor({ open, onOpenChange, form, setForm, facets, onSaved }: {
  open: boolean; onOpenChange: (o: boolean) => void; form: any; setForm: React.Dispatch<React.SetStateAction<any>>; facets: { categories: Facet[]; shows: Facet[] }; onSaved: () => void;
}) {
  const [looking, setLooking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [note, setNote] = useState<{ kind: "ok" | "warn"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const editing = !!form._id;
  useEffect(() => { if (open) setNote(null); }, [open]);

  const set = (k: string, v: any) => setForm((prev: any) => ({ ...prev, [k]: v }));

  const lookup = async () => {
    if (!form.videoUrl?.trim()) { setNote({ kind: "warn", text: "Paste the video link first." }); return; }
    setLooking(true); setNote(null);
    const { ok, data } = await apiFetch(`/videos/lookup?url=${encodeURIComponent(form.videoUrl.trim())}`);
    setLooking(false);
    if (!ok || !data?.success) { setNote({ kind: "warn", text: data?.message || "That does not look like a video link." }); return; }
    const info = data.data.info;
    if (data.data.duplicateOf && !editing) setNote({ kind: "warn", text: `Already in the library as “${data.data.duplicateOf.title}”.` });
    else if (info?.error) setNote({ kind: "warn", text: info.error });
    else if (info) setNote({ kind: "ok", text: "Details filled in from the video site. Check them, then save." });
    else setNote({ kind: "ok", text: "Link recognised." });
    // Only fill what is still empty *now* — the person may have been typing while we looked it up.
    setForm((prev: any) => {
      const next = { ...prev, videoUrl: data.data.url };
      if (info && !info.error) {
        if (!next.title) next.title = info.title;
        if (!next.thumbnail) next.thumbnail = info.thumbnail;
        if (!next.duration) next.duration = info.duration;
        if (!next.description) next.description = (info.description || "").slice(0, 5000);
      }
      return next;
    });
  };

  const uploadThumb = async (file: File) => {
    setUploading(true);
    const fd = new FormData(); fd.append("file", file);
    try {
      const res = await fetch(`${API_URL}/upload`, { method: "POST", body: fd });
      const d = await res.json();
      if (d.url) set("thumbnail", d.url); else toast.error(d.message || "Upload failed");
    } catch { toast.error("Upload failed"); }
    setUploading(false);
  };

  const save = async () => {
    if (!form.videoUrl?.trim()) return toast.error("Please add the video link");
    if (!form.title?.trim()) return toast.error("Please add a title (or click “Fetch details”)");
    setSaving(true);
    const body = { ...form, tags: String(form.tagsText || "").split(/[,;]/).map((t: string) => t.trim()).filter(Boolean), episodeNumber: Number(form.episodeNumber) || 0 };
    delete body.tagsText;
    const { ok, data } = await apiFetch(editing ? `/videos/${form._id}` : "/videos", { method: editing ? "PUT" : "POST", body: JSON.stringify(body) });
    setSaving(false);
    if (ok && data?.success) { toast.success(editing ? "Video updated" : "Video added"); onOpenChange(false); onSaved(); }
    else toast.error(data?.message || "Could not save");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit video" : "Add a video"}</DialogTitle>
          <DialogDescription>Paste a Vimeo or YouTube link and we will read the title, picture and length for you.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="v-url">Video link *</Label>
            <div className="flex gap-2">
              <Input id="v-url" value={form.videoUrl || ""} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://vimeo.com/123456789  (unlisted links with the extra code work too)" onBlur={() => !form.title && form.videoUrl && lookup()} />
              <Button type="button" variant="outline" onClick={lookup} disabled={looking}>{looking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}Fetch details</Button>
            </div>
            {note && (
              <p role="status" className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${note.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                {note.kind === "ok" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}{note.text}
              </p>
            )}
          </div>

          <div className="space-y-2"><Label htmlFor="v-title">Title *</Label><Input id="v-title" value={form.title || ""} onChange={(e) => set("title", e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="v-desc">Description</Label><Textarea id="v-desc" rows={3} value={form.description || ""} onChange={(e) => set("description", e.target.value)} /></div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="v-cat">Category</Label>
              <Input id="v-cat" list="v-cats" value={form.category || ""} onChange={(e) => set("category", e.target.value)} placeholder="e.g. Teaching, Worship, Documentary" />
              <datalist id="v-cats">{facets.categories.map((c) => <option key={c.name} value={c.name} />)}</datalist>
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-show">Show / series</Label>
              <Input id="v-show" list="v-shows" value={form.show || ""} onChange={(e) => set("show", e.target.value)} placeholder="e.g. The Creation Case" />
              <datalist id="v-shows">{facets.shows.map((c) => <option key={c.name} value={c.name} />)}</datalist>
            </div>
            <div className="space-y-2"><Label htmlFor="v-season">Season</Label><Input id="v-season" value={form.season || ""} onChange={(e) => set("season", e.target.value)} placeholder="e.g. 1" /></div>
            <div className="space-y-2"><Label htmlFor="v-ep">Episode number</Label><Input id="v-ep" type="number" min={0} value={form.episodeNumber || 0} onChange={(e) => set("episodeNumber", e.target.value)} /></div>
          </div>

          <div className="space-y-2"><Label htmlFor="v-tags">Tags</Label><Input id="v-tags" value={form.tagsText || ""} onChange={(e) => set("tagsText", e.target.value)} placeholder="creation, science, kids  (separate with commas)" /></div>

          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <div className="space-y-2">
              <Label htmlFor="v-thumb">Thumbnail picture</Label>
              <div className="flex gap-2">
                <Input id="v-thumb" value={form.thumbnail || ""} onChange={(e) => set("thumbnail", e.target.value)} placeholder="Paste an image link, or upload one →" />
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadThumb(e.target.files[0])} />
                <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}<span className="sr-only">Upload thumbnail</span></Button>
              </div>
              {form.thumbnail && <img src={mediaUrl(form.thumbnail)} alt="Thumbnail preview" className="mt-2 h-24 rounded-lg border object-cover" />}
            </div>
            <div className="space-y-2"><Label htmlFor="v-dur">Length</Label><Input id="v-dur" value={form.duration || ""} onChange={(e) => set("duration", e.target.value)} placeholder="12:34" /></div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="v-status">Status</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger id="v-status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Published">Published (visible on the site)</SelectItem>
                  <SelectItem value="Draft">Draft (hidden)</SelectItem>
                  <SelectItem value="Archived">Archived (hidden)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-access">Who can watch</Label>
              <Select value={form.access} onValueChange={(v) => set("access", v)}>
                <SelectTrigger id="v-access"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Everyone</SelectItem>
                  <SelectItem value="members">Subscribers only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-3 pb-2">
              <Switch id="v-feat" checked={!!form.isFeatured} onCheckedChange={(c) => set("isFeatured", c)} />
              <Label htmlFor="v-feat">Featured</Label>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving} className="bg-forest text-white hover:bg-forest/90">{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{editing ? "Save changes" : "Add video"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ═══════════════════════════ Import many ═══════════════════════════ */

type Problem = { row: number; reason: string; videoUrl?: string };

function ImportDialog({ open, onOpenChange, facets, onDone }: { open: boolean; onOpenChange: (o: boolean) => void; facets: { categories: Facet[]; shows: Facet[] }; onDone: () => void }) {
  const [tab, setTab] = useState("paste");
  const [pasted, setPasted] = useState("");
  const [csvRows, setCsvRows] = useState<Record<string, string>[]>([]);
  const [csvInfo, setCsvInfo] = useState<{ name: string; unknown: string[]; hasUrl: boolean } | null>(null);
  const [defaults, setDefaults] = useState({ category: "", show: "", tags: "", status: "Draft", access: "free" });
  const [autofill, setAutofill] = useState(true);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ created: number; skipped: Problem[]; failed: Problem[] } | null>(null);
  const cancel = useRef(false);

  useEffect(() => { if (open) { setResult(null); setProgress(0); } }, [open]);

  const pastedRows = useMemo(() => pasted.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l, i) => {
    const [a, b] = l.includes("|") ? l.split("|").map((x) => x.trim()) : [l, ""];
    const looksLikeUrl = (s: string) => /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}/i.test(s) || s.startsWith("/");
    return looksLikeUrl(a) ? { row: String(i + 1), videoUrl: a, ...(b ? { title: b } : {}) } : { row: String(i + 1), videoUrl: b, title: a };
  }), [pasted]);

  const rows = tab === "paste" ? pastedRows : csvRows;

  const onFile = async (file: File) => {
    const text = await file.text();
    const parsed = rowsToVideos(parseCsv(text));
    setCsvRows(parsed.videos);
    setCsvInfo({ name: file.name, unknown: parsed.unknownColumns, hasUrl: parsed.hasUrl });
  };

  const run = async () => {
    if (!rows.length) return;
    setRunning(true); setResult(null); setProgress(0); cancel.current = false;
    const batch = autofill ? 25 : 100;
    const agg = { created: 0, skipped: [] as Problem[], failed: [] as Problem[] };
    const defs: Record<string, string> = { status: defaults.status, access: defaults.access };
    if (defaults.category) defs.category = defaults.category;
    if (defaults.show) defs.show = defaults.show;
    if (defaults.tags) defs.tags = defaults.tags;
    for (let i = 0; i < rows.length; i += batch) {
      if (cancel.current) break;
      const chunk = rows.slice(i, i + batch);
      const { ok, data } = await apiFetch("/videos/bulk", { method: "POST", body: JSON.stringify({ videos: chunk, autofill, defaults: defs }) });
      if (ok && data?.success) {
        agg.created += data.created; agg.skipped.push(...data.skipped); agg.failed.push(...data.failed);
      } else {
        chunk.forEach((r) => agg.failed.push({ row: Number(r.row), reason: data?.message || "Request failed", videoUrl: r.videoUrl }));
      }
      setProgress(Math.min(100, Math.round(((i + chunk.length) / rows.length) * 100)));
    }
    setRunning(false); setResult(agg);
    if (agg.created) { toast.success(`${agg.created} video${agg.created === 1 ? "" : "s"} imported`); onDone(); }
  };

  const downloadProblems = () => {
    if (!result) return;
    downloadText("import-problems.csv", toCsv([["row", "problem", "video_url"], ...[...result.failed.map((p) => ({ ...p, kind: "Failed" })), ...result.skipped.map((p) => ({ ...p, kind: "Skipped" }))].map((p: any) => [p.row, `${p.kind}: ${p.reason}`, p.videoUrl || ""])]));
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!running) onOpenChange(o); }}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import many videos</DialogTitle>
          <DialogDescription>Bring in hundreds at once. Videos already in the library are skipped, so it is safe to run again.</DialogDescription>
        </DialogHeader>

        {!result && (
          <div className="space-y-5">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="paste">Paste links</TabsTrigger>
                <TabsTrigger value="csv"><FileSpreadsheet className="mr-2 h-4 w-4" />Spreadsheet (CSV)</TabsTrigger>
              </TabsList>

              <TabsContent value="paste" className="space-y-2">
                <Label htmlFor="paste">One link per line. To set a title, write <code className="rounded bg-muted px-1">link | title</code>.</Label>
                <Textarea id="paste" rows={8} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder={"https://vimeo.com/123456789\nhttps://vimeo.com/987654321/abcdef1234 | Special title\nhttps://youtu.be/dQw4w9WgXcQ"} className="font-mono text-sm" />
              </TabsContent>

              <TabsContent value="csv" className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="button" variant="outline" size="sm" onClick={() => downloadText("video-import-template.csv", VIDEO_CSV_TEMPLATE)}><Download className="mr-2 h-4 w-4" />Download template</Button>
                  <span className="text-sm text-muted-foreground">Open it in Excel or Google Sheets, fill it in, save as CSV.</span>
                </div>
                <Input type="file" accept=".csv,text/csv" aria-label="Choose CSV file" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
                {csvInfo && (
                  <div className="rounded-lg border bg-muted/50 p-3 text-sm">
                    <p className="font-semibold">{csvInfo.name}: {csvRows.length} row{csvRows.length === 1 ? "" : "s"} found</p>
                    {!csvInfo.hasUrl && <p className="mt-1 text-red-700">No video link column found. The first row must have a column named <b>video_url</b>.</p>}
                    {csvInfo.unknown.length > 0 && <p className="mt-1 text-amber-700">Ignored columns: {csvInfo.unknown.join(", ")}</p>}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <div className="rounded-xl border p-4">
              <p className="mb-3 text-sm font-semibold">Apply to every video (a value in your file wins over these)</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1"><Label htmlFor="d-cat">Category</Label><Input id="d-cat" list="d-cats" value={defaults.category} onChange={(e) => setDefaults({ ...defaults, category: e.target.value })} placeholder="e.g. Teaching" /><datalist id="d-cats">{facets.categories.map((c) => <option key={c.name} value={c.name} />)}</datalist></div>
                <div className="space-y-1"><Label htmlFor="d-show">Show / series</Label><Input id="d-show" list="d-shows" value={defaults.show} onChange={(e) => setDefaults({ ...defaults, show: e.target.value })} /><datalist id="d-shows">{facets.shows.map((c) => <option key={c.name} value={c.name} />)}</datalist></div>
                <div className="space-y-1"><Label htmlFor="d-tags">Tags</Label><Input id="d-tags" value={defaults.tags} onChange={(e) => setDefaults({ ...defaults, tags: e.target.value })} placeholder="comma separated" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label htmlFor="d-status">Status</Label>
                    <Select value={defaults.status} onValueChange={(v) => setDefaults({ ...defaults, status: v })}><SelectTrigger id="d-status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Draft">Draft (review first)</SelectItem><SelectItem value="Published">Published</SelectItem></SelectContent></Select></div>
                  <div className="space-y-1"><Label htmlFor="d-access">Who can watch</Label>
                    <Select value={defaults.access} onValueChange={(v) => setDefaults({ ...defaults, access: v })}><SelectTrigger id="d-access"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="free">Everyone</SelectItem><SelectItem value="members">Subscribers</SelectItem></SelectContent></Select></div>
                </div>
              </div>
              <label className="mt-4 flex items-start gap-3 text-sm">
                <Checkbox checked={autofill} onCheckedChange={(c) => setAutofill(!!c)} className="mt-0.5" />
                <span><b>Read titles, pictures and lengths from Vimeo / YouTube</b> when they are missing. Slower (about 1 second per video) but saves typing. Private Vimeo videos cannot be read and need a title in your list.</span>
              </label>
            </div>

            {running && (
              <div className="space-y-2" role="status" aria-live="polite">
                <Progress value={progress} />
                <p className="text-sm text-muted-foreground">Importing… {progress}%. Please keep this window open.</p>
              </div>
            )}
          </div>
        )}

        {result && (
          <div className="space-y-4" role="status">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-emerald-50 p-4 text-emerald-900"><div className="text-3xl font-bold">{result.created}</div>imported</div>
              <div className="rounded-xl bg-amber-50 p-4 text-amber-900"><div className="text-3xl font-bold">{result.skipped.length}</div>skipped (already there)</div>
              <div className="rounded-xl bg-red-50 p-4 text-red-900"><div className="text-3xl font-bold">{result.failed.length}</div>need attention</div>
            </div>
            {(result.failed.length > 0 || result.skipped.length > 0) && (
              <div className="max-h-56 overflow-y-auto rounded-xl border text-sm">
                {[...result.failed.map((p) => ({ ...p, kind: "Failed" })), ...result.skipped.map((p) => ({ ...p, kind: "Skipped" }))].slice(0, 100).map((p, i) => (
                  <div key={i} className="flex gap-3 border-b px-3 py-2 last:border-0"><span className="w-16 shrink-0 text-muted-foreground">Row {p.row}</span><span className={p.kind === "Failed" ? "text-red-700" : "text-amber-700"}>{p.reason}</span></div>
                ))}
              </div>
            )}
            {(result.failed.length > 0 || result.skipped.length > 0) && <Button variant="outline" size="sm" onClick={downloadProblems}><Download className="mr-2 h-4 w-4" />Download the list of problems</Button>}
          </div>
        )}

        <DialogFooter className="mt-4">
          {!result ? (
            <>
              <Button variant="outline" onClick={() => (running ? (cancel.current = true) : onOpenChange(false))}>{running ? "Stop" : "Cancel"}</Button>
              <Button onClick={run} disabled={running || rows.length === 0 || (tab === "csv" && csvInfo?.hasUrl === false)} className="bg-forest text-white hover:bg-forest/90">
                {running && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Import {rows.length || ""} video{rows.length === 1 ? "" : "s"}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => { setResult(null); setPasted(""); setCsvRows([]); setCsvInfo(null); }}>Import more</Button>
              <Button onClick={() => onOpenChange(false)} className="bg-forest text-white hover:bg-forest/90">Done</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
