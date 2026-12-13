import { Facebook, Instagram, Youtube, Mail } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSiteContent } from "@/lib/siteContent";
import logoImg from "@/assets/one_mustard_seed_logo_transparent_highres.png";

const COLS = [
  { title: "Watch", items: [{label: "Movies", to: "/films"}, {label: "Kids Bible Flix", to: "/kids"}, {label: "Week of Prayer Online", to: "/prayer"}] },
  { title: "Listen", items: [{label: "Podcast", to: "/podcast"}, {label: "Music", to: "/music"}] },
  { title: "Engage", items: [{label: "Events", to: "/events"}, {label: "Newsletter", to: "/newsletter"}, {label: "Store", to: "/shop"}, {label: "Support", to: "/support"}] },
  { title: "About", items: [{label: "Mission", to: "/mission"}, {label: "Team", to: "/team"}, {label: "Contact", to: "/contact"}] },
];

export function SiteFooter() {
  const { social } = useSiteContent();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userAuth = localStorage.getItem("user_auth") === "true";
      const adminAuth = localStorage.getItem("admin_auth") === "true";
      setIsLoggedIn(userAuth || adminAuth);
    }
  }, []);

  return (
    <footer className="relative overflow-hidden bg-forest-night text-cream border-t border-white/5">
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_20%_20%,var(--gold),transparent_55%),radial-gradient(circle_at_80%_60%,var(--sky),transparent_50%)]" />
      <div className="relative mx-auto max-w-[1440px] px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr_1.2fr]">
          <div>
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-cream p-2 shadow-md">
                <img src={logoImg} alt="One Mustard Seed Logo" className="h-full w-full object-contain" />
              </div>
              <div className="font-display text-2xl font-bold tracking-tight">One Mustard Seed</div>
            </div>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-cream/70">
              Helping kids know God through Bible-based media, music, live events, and resources for families, churches, and schools.
            </p>
            <div className="mt-6 flex gap-3">
              {[
                { Icon: Facebook, label: "Facebook", href: social.facebook },
                { Icon: Instagram, label: "Instagram", href: social.instagram },
                { Icon: Youtube, label: "YouTube", href: social.youtube },
                { Icon: Mail, label: "Email", href: social.email ? (social.email.includes("@") && !social.email.startsWith("mailto:") ? `mailto:${social.email}` : social.email) : "" },
              ].filter((x) => x.href).map(({ Icon, label, href }) => (
                <a key={label} href={href} aria-label={label} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="grid h-11 w-11 place-items-center rounded-full border border-cream/15 hover:border-gold hover:text-gold transition">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLS.map((c) => (
              <div key={c.title}>
                <h4 className="font-display text-sm uppercase tracking-[0.2em] text-gold/90">{c.title}</h4>
                <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
                  {c.items.map((i) => (
                    <li key={i.label}>
                      {i.to !== "#" ? (
                        <Link to={i.to as any} className="inline-block py-3 hover:text-gold transition">{i.label}</Link>
                      ) : (
                        <a href={i.to} className="inline-block py-3 hover:text-gold transition">{i.label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div>
            <h4 className="font-display text-sm uppercase tracking-[0.2em] text-gold/90">Stay in the story</h4>
            <p className="mt-3 text-sm text-cream/70">Monthly stories, new releases, and free resources delivered with care.</p>
            {!isLoggedIn && (
              <div className="mt-5">
                <Link to="/login" className="inline-flex items-center justify-center bg-gradient-gold px-8 py-3 rounded-full text-sm font-semibold text-gold-foreground transition-transform hover:scale-105 active:scale-95">
                  Login / Register
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-cream/10 pt-8 text-xs text-cream/55 sm:flex-row">
          <div className="flex flex-col items-center gap-1.5 text-center sm:items-start sm:text-left">
            <span>© {new Date().getFullYear()} One Mustard Seed Ministries. All rights reserved.</span>
            <a
              href="https://adventtech.ca"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cream/40 transition hover:text-gold"
            >
              Designed &amp; Developed by <span className="font-medium">Advent Tech</span>
            </a>
          </div>
          <div className="flex gap-6">
            <a href="#" className="inline-block py-3 hover:text-gold">Privacy</a>
            <a href="#" className="inline-block py-3 hover:text-gold">Terms</a>
            <Link to="/contact" className="px-3 py-1 -my-1 rounded-full bg-white/5 border border-white/10 hover:bg-gold hover:text-forest-deep transition-all font-medium">Contact</Link>
            {/* <a href="/admin" className="hover:text-gold">Admin</a> */}
          </div>
        </div>
      </div>
    </footer>
  );
}
