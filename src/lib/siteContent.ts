import { useEffect, useState } from "react";
import { API_URL } from "./api";
import { DEFAULT_CONTENT, imageFromToken, imageToToken, type SiteContent } from "@/data/site-defaults";

/** Reads the content saved in Admin → Site Content, falling back to the built-in defaults. */
const KEY = "site_content";
let saved: Partial<SiteContent> | null = null;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function mergeContent(s: Partial<SiteContent> | null): SiteContent {
  if (!s) return DEFAULT_CONTENT;
  const pick = <T,>(v: T | undefined, d: T) => (v === undefined || v === null ? d : v);
  return {
    hero: { ...DEFAULT_CONTENT.hero, ...(s.hero || {}) },
    projects: Array.isArray(s.projects) && s.projects.length ? s.projects.map((p, i) => ({ ...DEFAULT_CONTENT.projects[i], ...p, img: imageFromToken(p.img) || DEFAULT_CONTENT.projects[i]?.img || "" })) : DEFAULT_CONTENT.projects,
    timeline: Array.isArray(s.timeline) && s.timeline.length ? s.timeline : DEFAULT_CONTENT.timeline,
    team: Array.isArray(s.team) && s.team.length ? s.team.map((m) => ({ ...m, img: imageFromToken(m.img) })) : DEFAULT_CONTENT.team,
    announcement: { ...DEFAULT_CONTENT.announcement, ...(s.announcement || {}) },
    social: { ...DEFAULT_CONTENT.social, ...(s.social || {}) },
    giving: { stats: pick(s.giving?.stats, DEFAULT_CONTENT.giving.stats) },
    donate: { general: s.donate?.general?.trim() || DEFAULT_CONTENT.donate.general, dinosaur: s.donate?.dinosaur?.trim() || DEFAULT_CONTENT.donate.dinosaur },
  };
}

function load() {
  if (inflight || typeof window === "undefined") return;
  inflight = fetch(`${API_URL}/settings`)
    .then((r) => r.json())
    .then((d) => {
      if (d?.success && d.data?.[KEY] && typeof d.data[KEY] === "object") {
        saved = d.data[KEY];
        listeners.forEach((l) => l());
      }
    })
    .catch(() => {})
    .finally(() => { inflight = null; });
}

/** Call after saving so every open page picks the change up. */
export function setSavedContent(value: Partial<SiteContent>) {
  saved = value;
  listeners.forEach((l) => l());
}

export function useSiteContent(): SiteContent {
  const [, tick] = useState(0);
  useEffect(() => {
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    if (!saved) load();
    return () => { listeners.delete(l); };
  }, []);
  return mergeContent(saved);
}

export const SITE_CONTENT_KEY = KEY;

/** Turns a draft into what gets stored: shipped pictures become tokens. */
export function prepareForSave(c: SiteContent): SiteContent {
  return { ...c, projects: c.projects.map((p) => ({ ...p, img: imageToToken(p.img) })), team: c.team.map((m) => ({ ...m, img: imageToToken(m.img) })) };
}
