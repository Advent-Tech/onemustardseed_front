import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useSiteContent } from "@/lib/siteContent";
import { SmartLink } from "./SmartLink";

/** Slim notice above the header — e.g. “Tickets for Dinosaur Encounter are on sale”. Turned on and off in Admin → Site Content. */
export function AnnouncementBar() {
  const { announcement: a } = useSiteContent();
  const [dismissed, setDismissed] = useState(true);
  const stamp = `${a.text}|${a.linkHref}`;

  useEffect(() => {
    try { setDismissed(sessionStorage.getItem("oms_announce") === stamp); } catch { setDismissed(false); }
  }, [stamp]);

  if (!a.enabled || !a.text.trim() || dismissed) return null;
  return (
    <div role="region" aria-label="Announcement" className="relative z-10 mx-auto mb-2 flex max-w-[1320px] items-center justify-center gap-3 rounded-full bg-gold px-10 py-2 text-center text-xs font-semibold text-forest-night sm:text-sm">
      <span>{a.text}</span>
      {a.linkHref && a.linkLabel && <SmartLink to={a.linkHref} className="shrink-0 font-bold underline underline-offset-2">{a.linkLabel} →</SmartLink>}
      <button
        aria-label="Dismiss announcement"
        onClick={() => { try { sessionStorage.setItem("oms_announce", stamp); } catch {} setDismissed(true); }}
        className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full hover:bg-black/10"
      ><X className="h-4 w-4" /></button>
    </div>
  );
}
