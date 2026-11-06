import type { ReactNode } from "react";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  lede?: ReactNode;
  crumbs?: { href: string; label: string }[];
}

export function PageHero({ eyebrow, title, lede, crumbs }: PageHeroProps) {
  return (
    <section className="stories-hero">
      {crumbs ? (
        <nav className="breadcrumb" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={c.href}>
              {i > 0 ? <span aria-hidden="true"> / </span> : null}
              <Link href={c.href}>{c.label}</Link>
            </span>
          ))}
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{title}</span>
        </nav>
      ) : null}
      <Eyebrow tone="light" rule>
        {eyebrow}
      </Eyebrow>
      <h1>{title}</h1>
      {lede ? <p className="stories-lede">{lede}</p> : null}
    </section>
  );
}
