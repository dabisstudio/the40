import type { ReactNode } from "react";

interface OutlinePillProps {
  href: string;
  children: ReactNode;
}

export function OutlinePill({ href, children }: OutlinePillProps) {
  return (
    <a className="outline-pill" href={href}>
      {children}
    </a>
  );
}
