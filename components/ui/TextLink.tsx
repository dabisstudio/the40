import type { ReactNode } from "react";

interface TextLinkProps {
  href: string;
  light?: boolean;
  children: ReactNode;
}

export function TextLink({ href, light = false, children }: TextLinkProps) {
  return (
    <a className={light ? "text-link light-link" : "text-link"} href={href}>
      {children}
    </a>
  );
}
