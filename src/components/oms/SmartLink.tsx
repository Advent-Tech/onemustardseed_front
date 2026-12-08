import { Link } from "@tanstack/react-router";
import type { ReactNode, MouseEventHandler } from "react";

/** Internal paths use the router; web addresses, mailto: and #anchors use a normal link. Editors can type either. */
export function SmartLink({ to, className, children, onMouseMove }: { to: string; className?: string; children: ReactNode; onMouseMove?: MouseEventHandler<HTMLAnchorElement> }) {
  const dest = to?.trim() || "/";
  const external = /^(https?:|mailto:|tel:)/i.test(dest);
  if (external) return <a href={dest} className={className} onMouseMove={onMouseMove} {...(dest.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
  if (dest.startsWith("#")) return <a href={dest} className={className} onMouseMove={onMouseMove}>{children}</a>;
  return <Link to={dest as any} className={className} onMouseMove={onMouseMove as any}>{children}</Link>;
}
