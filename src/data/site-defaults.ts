import rich from "@/assets/oms/team-rich.webp";
import leo from "@/assets/oms/team-leo.webp";
import jim from "@/assets/oms/team-jim.webp";
import alex from "@/assets/oms/team-alex.webp";
import angelisse from "@/assets/oms/team-angelisse.webp";
import { FEATURED_PROJECTS, HERO_CONTENT } from "./home-data";

/**
 * Everything an editor can change from Admin → Site Content.
 * These defaults are what the site shows until something is saved there.
 */
export type ProjectCard = { id: string; img: string; imgPosition?: string; tag: string; title: string; desc: string; cta: string; to: string };
export type TimelineEntry = { year: string; title: string; body: string; current?: boolean };
export type TeamMember = { name: string; role: string; tagline: string; bio: string; img: string; email: string };

export type SiteContent = {
  hero: { eyebrow: string; title: string; description: string; primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string };
  projects: ProjectCard[];
  timeline: TimelineEntry[];
  team: TeamMember[];
  announcement: { enabled: boolean; text: string; linkLabel: string; linkHref: string };
  social: { facebook: string; instagram: string; youtube: string; email: string };
  giving: { stats: { to: number; suffix: string; label: string }[] };
  /** All donations are handled on Zeffy. */
  donate: { general: string; dinosaur: string };
};

const TIMELINE_DEFAULT: TimelineEntry[] = [
  { year: "2006", title: "One Mustard Seed Founded", body: "One Mustard Seed is founded in Berrien Springs, Michigan, beginning a ministry dedicated to creating faith-building experiences and resources for children and families." },
  { year: "2008", title: "Full-Time Ministry Begins", body: "One Mustard Seed transitions into full-time ministry, opening the door for expanded speaking, media production, and outreach." },
  { year: "2012", title: "The Creation Case Produced", body: "One Mustard Seed produces The Creation Case, an original 13-episode television series exploring creation, science, nature, and evidence for a Creator." },
  { year: "2016", title: "Live Touring Begins", body: "One Mustard Seed begins touring Dinosaur Encounter, marking the start of a growing live-event ministry reaching families across the country." },
  { year: "2017", title: "First Feature Film Released", body: "The Mysterious Note becomes One Mustard Seed’s first feature film and begins a new chapter of family-focused filmmaking." },
  { year: "2020", title: "Ministry Expands During COVID", body: "During the COVID-19 pandemic, One Mustard Seed produces weekly Kids Bible Zone episodes for children unable to attend church and also expands into publishing." },
  { year: "2023", title: "God’s Great Earth Launches", body: "One Mustard Seed launches God’s Great Earth, producing a full 52-episode season and expanding its ministry into weekly podcast and audio programming." },
  { year: "2024", title: "Film & Live Ministry Expand", body: "One Mustard Seed releases its second feature film, The Secret of the Fossil, and launches The Creation Case LIVE, a new multimedia touring production." },
  { year: "2026", title: "A New Chapter Begins", body: "One Mustard Seed officially becomes a nonprofit ministry and launches a new generation of fully staged multimedia touring experiences.", current: true },
];

const TEAM_DEFAULT: TeamMember[] = [
  {
    name: "Rich Aguilera",
    role: "President/Creative Director",
    tagline: "Creative & Visionary",
    bio: "Rich Aguilera is a Christian speaker, producer, writer, and explorer known worldwide as “The Mud Guy.” As founder of One Mustard Seed, he creates live shows, media, books, and resources that help families discover God through nature, science, and adventure.",
    img: rich,
    email: "rich@onemustardseed.com",
  },
  {
    name: "Leo Aguilera",
    role: "Marketing/Operations",
    tagline: "Leadership & Organization",
    bio: "Leo Aguilera leads marketing, operations, partnerships, and national tours for One Mustard Seed. With experience in large-scale events and faith-based media projects, he helps organize productions, strengthen outreach, and keep the mission moving forward with creativity and precision.",
    img: leo,
    email: "leo@onemustardseed.com",
  },
  {
    name: "Jim Aumack",
    role: "Sales/Tours",
    tagline: "Outreach & Relationships",
    bio: "Jim Aumack leads sales, promotion, and tour management for One Mustard Seed. Drawing on decades of experience from his successful career at Worthington Foods, he helps build outreach, partnerships, and ministry opportunities with professionalism, strategy, and purpose.",
    img: jim,
    email: "jim@onemustardseed.com",
  },
  {
    name: "Alex Aguilera",
    role: "Assistant for Operations",
    tagline: "PR & Communications",
    bio: "Alex Aguilera supports operations, production, touring, marketing, communications, and social media for One Mustard Seed while completing his university studies. He helps keep projects organized, tours moving, and ministry content connected with families and audiences.",
    img: alex,
    email: "alex@onemustardseed.com",
  },
  {
    name: "Angelisse Villamizar",
    role: "Production Assistant",
    tagline: "Production & Organization",
    bio: "Angelisse Villamizar supports One Mustard Seed through production organization, script management, CRM, customer communication, and back-office coordination while completing her university studies. Her behind-the-scenes work helps keep projects moving and ministry details organized.",
    img: angelisse,
    email: "angelisse@onemustardseed.com",
  },
];

export const ZEFFY_GENERAL = "https://www.zeffy.com/en-US/donation-form/support-one-mustard-seed?source=org-page";
export const ZEFFY_DINOSAUR = "https://www.zeffy.com/en-US/donation-form/supporting-one-mustard-seeds-dinosaur-encounter-shows--2027?source=org-page";

export const DEFAULT_CONTENT: SiteContent = {
  hero: {
    eyebrow: HERO_CONTENT.subtitle,
    title: HERO_CONTENT.title,
    description: HERO_CONTENT.description,
    primaryLabel: HERO_CONTENT.primaryCTA.label,
    primaryHref: HERO_CONTENT.primaryCTA.href,
    secondaryLabel: HERO_CONTENT.secondaryCTA.label,
    secondaryHref: HERO_CONTENT.secondaryCTA.href,
  },
  projects: FEATURED_PROJECTS.map((p) => ({ id: p.id, img: p.img, imgPosition: (p as any).imgPosition, tag: p.tag, title: p.title, desc: p.desc, cta: p.cta, to: p.to })),
  timeline: TIMELINE_DEFAULT,
  team: TEAM_DEFAULT,
  announcement: { enabled: false, text: "", linkLabel: "", linkHref: "" },
  social: { facebook: "", instagram: "", youtube: "", email: "" },
  donate: { general: ZEFFY_GENERAL, dinosaur: ZEFFY_DINOSAUR },
  giving: {
    stats: [
      { to: 20, suffix: "+", label: "Original series" },
      { to: 1, suffix: "M+", label: "Lives reached" },
      { to: 100, suffix: "+", label: "Countries" },
    ],
  },
};

/**
 * Pictures that ship with the site have build-specific file names, so they are never saved to the
 * database as paths. Saved content stores a short token such as "default:team-rich" instead,
 * and the real path is looked up when the page is shown.
 */
export const IMAGE_TOKENS: Record<string, string> = {
  "default:team-rich": rich,
  "default:team-leo": leo,
  "default:team-jim": jim,
  "default:team-alex": alex,
  "default:team-angelisse": angelisse,
  ...Object.fromEntries(FEATURED_PROJECTS.map((p) => [`default:project-${p.id}`, p.img])),
};
const URL_TO_TOKEN = new Map(Object.entries(IMAGE_TOKENS).map(([k, v]) => [v, k]));
export const imageFromToken = (v?: string) => (v && IMAGE_TOKENS[v]) || v || "";
export const imageToToken = (v?: string) => (v && URL_TO_TOKEN.get(v)) || v || "";
