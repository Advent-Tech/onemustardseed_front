import { Link } from "@tanstack/react-router";
import type { ReactNode, MouseEventHandler } from "react";

/** Internal paths use the router; web addresses, mailto: and #anchors use a normal link. Editors can type either. */
export function SmartLink({ to, className, children, onMouseMove }: { to: string; className?: string; children: ReactNode; onMouseMove?: MouseEventHandler<HTMLAnchorElement> }) {
  const external = /^(https?:|mailto:|tel:)/i.test(to);
  if (external) {
    return (
      <a href={to} className={className} onMouseMove={onMouseMove} {...(to.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  if (to.startsWith("#")) return <a href={to} className={className} onMouseMove={onMouseMove}>{children}</a>;
  return <Link to={(to || "/") as any} className={className} onMouseMove={onMouseMove}>{children}</Link>;
}
