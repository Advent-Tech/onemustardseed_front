import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { LayoutTemplate, Save, RotateCcw, Plus, Trash2, ArrowUp, ArrowDown, Upload, Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch, API_URL, mediaUrl } from "@/lib/api";
import { DEFAULT_CONTENT, type SiteContent, type TimelineEntry, type TeamMember } from "@/data/site-defaults";
import { mergeContent, prepareForSave, setSavedContent, SITE_CONTENT_KEY } from "@/lib/siteContent";

export const Route = createFileRoute("/admin/content")({ component: SiteContentAdmin });

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (file: File) => {
    setBusy(true);
    const fd = new FormData(); fd.append("file", file);
    try {
      const r = await fetch(`${API_URL}/upload`, { method: "POST", body: fd });
      const d = await r.json();
      if (d.url) onChange(d.url); else toast.error(d.message || "Upload failed");
    } catch { toast.error("Upload failed"); }
    setBusy(false);
  };
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-start gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-muted">
          {value ? <img src={mediaUrl(value)} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-xs text-muted-foreground">No picture</div>}
        </div>
        <div className="flex-1 space-y-2">
          <Input value={value.startsWith("/assets") || value.startsWith("/src") ? "(picture that comes with the site)" : value} readOnly={value.startsWith("/assets") || value.startsWith("/src")} onChange={(e) => onChange(e.target.value)} placeholder="Paste an image link, or upload →" aria-label={`${label} link`} />
          <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()} disabled={busy}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}Upload a picture</Button>
        </div>
      </div>
    </div>
  );
}

const move = <T,>(arr: T[], i: number, d: number) => {
  const j = i + d; if (j < 0 || j >= arr.length) return arr;
  const c = [...arr]; [c[i], c[j]] = [c[j], c[i]]; return c;
};

function SiteContentAdmin() {
  const [draft, setDraft] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loaded, setLoaded] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/settings").then(({ ok, data }) => {
      if (ok && data?.success) setDraft(mergeContent(data.data?.[SITE_CONTENT_KEY] || null));
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const upd = <K extends keyof SiteContent>(k: K, v: SiteContent[K]) => { setDraft((d) => ({ ...d, [k]: v })); setDirty(true); };

  const save = async () => {
    if (!draft.hero.title.trim()) return toast.error("The homepage headline cannot be empty");
    if (draft.announcement.enabled && !draft.announcement.text.trim()) return toast.error("Type the announcement text, or turn the announcement off");
    if (draft.team.some((m) => !m.name.trim())) return toast.error("Every team member needs a name");
    if (draft.timeline.some((t) => !t.year.trim() || !t.title.trim())) return toast.error("Every timeline entry needs a year and a title");
    setSaving(true);
    const value = prepareForSave(draft);
    const { ok, data } = await apiFetch("/settings", { method: "POST", body: JSON.stringify({ key: SITE_CONTENT_KEY, value }) });
    setSaving(false);
    if (ok && data?.success) { setSavedContent(value); setDirty(false); toast.success("Saved — the website is updated"); }
    else toast.error(data?.message || "Could not save");
  };

  const reset = async <K extends keyof SiteContent>(k: K, label: string) => {
    const r = await Swal.fire({ title: `Put ${label} back to how it was?`, text: "Your edits in this section will be replaced. You still need to click Save.", icon: "question", showCancelButton: true, confirmButtonText: "Yes, reset" });
    if (r.isConfirmed) upd(k, DEFAULT_CONTENT[k]);
  };

  const hero = draft.hero;
  const setHero = (patch: Partial<SiteContent["hero"]>) => upd("hero", { ...hero, ...patch });

  if (!loaded) return <div className="skeleton h-96 rounded-2xl" aria-label="Loading" />;

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b bg-background/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold"><LayoutTemplate className="h-7 w-7 text-forest" /> Site Content</h1>
          <p className="text-sm text-muted-foreground">Edit the words and pictures on the main pages. Anything you leave alone stays as designed.</p>
        </div>
        <div className="flex items-center gap-3">
          {dirty && <span className="text-sm font-medium text-amber-700" role="status">Unsaved changes</span>}
          <Button variant="outline" asChild><a href="/" target="_blank" rel="noreferrer"><ExternalLink className="mr-2 h-4 w-4" />View site</a></Button>
          <Button onClick={save} disabled={saving || !dirty} className="bg-forest text-white hover:bg-forest/90">{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save changes</Button>
        </div>
      </div>

      <Tabs defaultValue="home">
        <TabsList className="flex h-auto flex-wrap justify-start gap-1">
          {[["home", "Homepage"], ["about", "About timeline"], ["team", "Team"], ["notice", "Announcement"], ["social", "Social links"], ["giving", "Giving numbers"], ["donate", "Donation links"]].map(([v, l]) => <TabsTrigger key={v} value={v}>{l}</TabsTrigger>)}
        </TabsList>

        {/* ── Homepage ── */}
        <TabsContent value="home" className="space-y-6">
          <section className="space-y-4 rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Top of the homepage</h2><Button variant="ghost" size="sm" onClick={() => reset("hero", "the homepage top")}><RotateCcw className="mr-2 h-4 w-4" />Reset</Button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="h-eyebrow">Small line above the headline</Label><Input id="h-eyebrow" value={hero.eyebrow} onChange={(e) => setHero({ eyebrow: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="h-title">Headline</Label><Input id="h-title" value={hero.title} onChange={(e) => setHero({ title: e.target.value })} /><p className="text-xs text-muted-foreground">The last word is shown in gold.</p></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="h-desc">Line under the headline</Label><Input id="h-desc" value={hero.description} onChange={(e) => setHero({ description: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="h-p-l">Main button text</Label><Input id="h-p-l" value={hero.primaryLabel} onChange={(e) => setHero({ primaryLabel: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="h-p-h">Main button goes to</Label><Input id="h-p-h" value={hero.primaryHref} onChange={(e) => setHero({ primaryHref: e.target.value })} placeholder="/events" /></div>
              <div className="space-y-2"><Label htmlFor="h-s-l">Second button text</Label><Input id="h-s-l" value={hero.secondaryLabel} onChange={(e) => setHero({ secondaryLabel: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="h-s-h">Second button goes to</Label><Input id="h-s-h" value={hero.secondaryHref} onChange={(e) => setHero({ secondaryHref: e.target.value })} placeholder="#projects" /></div>
            </div>
            <p className="text-xs text-muted-foreground">To change the big background photo or video, use Settings → Homepage hero media.</p>
          </section>

          <section className="space-y-4 rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">The project cards</h2><p className="text-sm text-muted-foreground">Edit the picture, words and where each one leads.</p></div><Button variant="ghost" size="sm" onClick={() => reset("projects", "the project cards")}><RotateCcw className="mr-2 h-4 w-4" />Reset</Button></div>
            <div className="grid gap-5 lg:grid-cols-2">
              {draft.projects.map((p, i) => {
                const set = (patch: Partial<typeof p>) => upd("projects", draft.projects.map((x, k) => (k === i ? { ...x, ...patch } : x)));
                return (
                  <div key={i} className="space-y-3 rounded-xl border p-4">
                    <p className="text-sm font-bold text-forest">Card {i + 1}</p>
                    <ImageField label="Picture" value={p.img} onChange={(v) => set({ img: v })} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1"><Label htmlFor={`p-t-${i}`}>Title</Label><Input id={`p-t-${i}`} value={p.title} onChange={(e) => set({ title: e.target.value })} /></div>
                      <div className="space-y-1"><Label htmlFor={`p-g-${i}`}>Small tag</Label><Input id={`p-g-${i}`} value={p.tag} onChange={(e) => set({ tag: e.target.value })} placeholder="Watch" /></div>
                    </div>
                    <div className="space-y-1"><Label htmlFor={`p-d-${i}`}>Description</Label><Textarea id={`p-d-${i}`} rows={2} value={p.desc} onChange={(e) => set({ desc: e.target.value })} /></div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1"><Label htmlFor={`p-c-${i}`}>Button text</Label><Input id={`p-c-${i}`} value={p.cta} onChange={(e) => set({ cta: e.target.value })} /></div>
                      <div className="space-y-1"><Label htmlFor={`p-l-${i}`}>Goes to</Label><Input id={`p-l-${i}`} value={p.to} onChange={(e) => set({ to: e.target.value })} placeholder="/kids" /></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </TabsContent>

        {/* ── About timeline ── */}
        <TabsContent value="about" className="space-y-4">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Each entry appears on the About page timeline, in this order.</p><Button variant="ghost" size="sm" onClick={() => reset("timeline", "the timeline")}><RotateCcw className="mr-2 h-4 w-4" />Reset</Button></div>
          {draft.timeline.map((t, i) => {
            const set = (patch: Partial<TimelineEntry>) => upd("timeline", draft.timeline.map((x, k) => (k === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-[110px_1fr_auto]">
                <div className="space-y-1"><Label htmlFor={`t-y-${i}`}>Year</Label><Input id={`t-y-${i}`} value={t.year} onChange={(e) => set({ year: e.target.value })} /></div>
                <div className="space-y-2">
                  <div className="space-y-1"><Label htmlFor={`t-t-${i}`}>Title</Label><Input id={`t-t-${i}`} value={t.title} onChange={(e) => set({ title: e.target.value })} /></div>
                  <div className="space-y-1"><Label htmlFor={`t-b-${i}`}>What happened</Label><Textarea id={`t-b-${i}`} rows={2} value={t.body} onChange={(e) => set({ body: e.target.value })} /></div>
                </div>
                <div className="flex gap-1 sm:flex-col">
                  <Button size="icon" variant="outline" disabled={i === 0} onClick={() => upd("timeline", move(draft.timeline, i, -1))} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
                  <Button size="icon" variant="outline" disabled={i === draft.timeline.length - 1} onClick={() => upd("timeline", move(draft.timeline, i, 1))} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
                  <Button size="icon" variant="outline" className="text-red-600" onClick={() => upd("timeline", draft.timeline.filter((_, k) => k !== i))} aria-label="Remove entry"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            );
          })}
          <Button variant="outline" onClick={() => upd("timeline", [...draft.timeline, { year: String(new Date().getFullYear()), title: "", body: "" }])}><Plus className="mr-2 h-4 w-4" />Add an entry</Button>
        </TabsContent>

        {/* ── Team ── */}
        <TabsContent value="team" className="space-y-4">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Shown on the Team page and the Contact page, in this order.</p><Button variant="ghost" size="sm" onClick={() => reset("team", "the team")}><RotateCcw className="mr-2 h-4 w-4" />Reset</Button></div>
          {draft.team.map((m, i) => {
            const set = (patch: Partial<TeamMember>) => upd("team", draft.team.map((x, k) => (k === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="grid gap-4 rounded-xl border bg-card p-4 lg:grid-cols-[260px_1fr_auto]">
                <ImageField label="Photo" value={m.img} onChange={(v) => set({ img: v })} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1"><Label htmlFor={`m-n-${i}`}>Name</Label><Input id={`m-n-${i}`} value={m.name} onChange={(e) => set({ name: e.target.value })} /></div>
                  <div className="space-y-1"><Label htmlFor={`m-r-${i}`}>Job title</Label><Input id={`m-r-${i}`} value={m.role} onChange={(e) => set({ role: e.target.value })} /></div>
                  <div className="space-y-1"><Label htmlFor={`m-g-${i}`}>Short label</Label><Input id={`m-g-${i}`} value={m.tagline} onChange={(e) => set({ tagline: e.target.value })} /></div>
                  <div className="space-y-1"><Label htmlFor={`m-e-${i}`}>Email</Label><Input id={`m-e-${i}`} type="email" value={m.email} onChange={(e) => set({ email: e.target.value })} /></div>
                  <div className="space-y-1 sm:col-span-2"><Label htmlFor={`m-b-${i}`}>About them</Label><Textarea id={`m-b-${i}`} rows={3} value={m.bio} onChange={(e) => set({ bio: e.target.value })} /></div>
                </div>
                <div className="flex gap-1 lg:flex-col">
                  <Button size="icon" variant="outline" disabled={i === 0} onClick={() => upd("team", move(draft.team, i, -1))} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
                  <Button size="icon" variant="outline" disabled={i === draft.team.length - 1} onClick={() => upd("team", move(draft.team, i, 1))} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
                  <Button size="icon" variant="outline" className="text-red-600" onClick={() => upd("team", draft.team.filter((_, k) => k !== i))} aria-label="Remove person"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            );
          })}
          <Button variant="outline" onClick={() => upd("team", [...draft.team, { name: "", role: "", tagline: "", bio: "", img: "", email: "" }])}><Plus className="mr-2 h-4 w-4" />Add a team member</Button>
        </TabsContent>

        {/* ── Announcement ── */}
        <TabsContent value="notice" className="max-w-2xl space-y-4 rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-3"><Switch id="a-on" checked={draft.announcement.enabled} onCheckedChange={(c) => upd("announcement", { ...draft.announcement, enabled: c })} /><Label htmlFor="a-on" className="text-base font-semibold">Show a banner at the top of every page</Label></div>
          <div className="space-y-1"><Label htmlFor="a-t">Message</Label><Input id="a-t" maxLength={160} value={draft.announcement.text} onChange={(e) => upd("announcement", { ...draft.announcement, text: e.target.value })} placeholder="Tickets for Dinosaur Encounter are on sale now" /><p className="text-xs text-muted-foreground">{draft.announcement.text.length}/160. Visitors can close it.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1"><Label htmlFor="a-l">Link text (optional)</Label><Input id="a-l" value={draft.announcement.linkLabel} onChange={(e) => upd("announcement", { ...draft.announcement, linkLabel: e.target.value })} placeholder="Get tickets" /></div>
            <div className="space-y-1"><Label htmlFor="a-h">Link goes to</Label><Input id="a-h" value={draft.announcement.linkHref} onChange={(e) => upd("announcement", { ...draft.announcement, linkHref: e.target.value })} placeholder="/events" /></div>
          </div>
        </TabsContent>

        {/* ── Social ── */}
        <TabsContent value="social" className="max-w-2xl space-y-4 rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">These appear as round icons in the footer. Leave one blank to hide it.</p>
          {(["facebook", "instagram", "youtube"] as const).map((k) => (
            <div key={k} className="space-y-1"><Label htmlFor={`s-${k}`} className="capitalize">{k} page link</Label><Input id={`s-${k}`} value={draft.social[k]} onChange={(e) => upd("social", { ...draft.social, [k]: e.target.value })} placeholder={`https://www.${k}.com/…`} /></div>
          ))}
          <div className="space-y-1"><Label htmlFor="s-email">Public email address</Label><Input id="s-email" value={draft.social.email} onChange={(e) => upd("social", { ...draft.social, email: e.target.value })} placeholder="hello@onemustardseed.com" /></div>
        </TabsContent>

        {/* ── Donation links ── */}
        <TabsContent value="donate" className="max-w-2xl space-y-4 rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Every donation button on the website opens one of these two Zeffy pages in a new tab.</p>
          <div className="space-y-1"><Label htmlFor="d-gen">General donations (used on every page except Events)</Label><Input id="d-gen" type="url" value={draft.donate.general} onChange={(e) => upd("donate", { ...draft.donate, general: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="d-dino">Dinosaur Encounter donations (used on the Events page)</Label><Input id="d-dino" type="url" value={draft.donate.dinosaur} onChange={(e) => upd("donate", { ...draft.donate, dinosaur: e.target.value })} /></div>
          <Button variant="ghost" size="sm" onClick={() => reset("donate", "the donation links")}><RotateCcw className="mr-2 h-4 w-4" />Reset to the original links</Button>
        </TabsContent>

        {/* ── Giving numbers ── */}
        <TabsContent value="giving" className="max-w-2xl space-y-4 rounded-2xl border bg-card p-5">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">The three counters in the giving section (they count up when seen).</p><Button variant="ghost" size="sm" onClick={() => reset("giving", "the numbers")}><RotateCcw className="mr-2 h-4 w-4" />Reset</Button></div>
          {draft.giving.stats.map((s, i) => {
            const set = (patch: Partial<typeof s>) => upd("giving", { stats: draft.giving.stats.map((x, k) => (k === i ? { ...x, ...patch } : x)) });
            return (
              <div key={i} className="grid gap-3 sm:grid-cols-[110px_90px_1fr]">
                <div className="space-y-1"><Label htmlFor={`g-n-${i}`}>Number</Label><Input id={`g-n-${i}`} type="number" min={0} value={s.to} onChange={(e) => set({ to: Number(e.target.value) || 0 })} /></div>
                <div className="space-y-1"><Label htmlFor={`g-s-${i}`}>After it</Label><Input id={`g-s-${i}`} value={s.suffix} onChange={(e) => set({ suffix: e.target.value })} placeholder="+" /></div>
                <div className="space-y-1"><Label htmlFor={`g-l-${i}`}>Label</Label><Input id={`g-l-${i}`} value={s.label} onChange={(e) => set({ label: e.target.value })} /></div>
              </div>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
