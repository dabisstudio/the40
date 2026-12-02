"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { openPalette } from "@/components/search/CommandPalette";
import { PassportHairline, PassportMini } from "@/components/passport/PassportProgress";

export function SiteHeader({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Escape closes the menu; lock body scroll while it is open.
  // (Search lives in the global command palette now.)
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className={tone === "light" ? "site-header light" : "site-header"}>
        <Link className="wordmark" href="/" aria-label="THE 40 home">
          <span>
            THE <b>40</b>
          </span>
          <i>
            A 40MinFit
            <br />
            Original
          </i>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <PassportMini />
          <Link className="outline-pill" href="/participate">
            Join the journey <ArrowUpRight size={14} />
          </Link>
          <button className="icon-button" aria-label="Search (Cmd+K)" onClick={openPalette}>
            <Search size={19} />
          </button>
          <button
            className="icon-button mobile-menu"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={21} />
          </button>
        </div>
        <PassportHairline />
      </header>

      <nav
        className={menuOpen ? "mobile-nav open" : "mobile-nav"}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        <button
          className="icon-button mobile-nav-close"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        >
          <X size={24} />
        </button>
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            className="mobile-nav-link"
            href={link.href}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        <button
          className="mobile-nav-search"
          onClick={() => {
            setMenuOpen(false);
            openPalette();
          }}
        >
          <Search size={18} /> Search stories
        </button>
        <Link className="outline-pill" href="/participate" onClick={() => setMenuOpen(false)}>
          Join the journey <ArrowUpRight size={14} />
        </Link>
      </nav>
    </>
  );
}
