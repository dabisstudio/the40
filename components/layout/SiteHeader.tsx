"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/site";

export function SiteHeader({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Escape closes overlays; lock body scroll while an overlay is open.
  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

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
          <Link className="outline-pill" href="/participate">
            Join the journey <ArrowUpRight size={14} />
          </Link>
          <button
            className="icon-button"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(true)}
          >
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
            setSearchOpen(true);
          }}
        >
          <Search size={18} /> Search stories
        </button>
        <Link className="outline-pill" href="/participate" onClick={() => setMenuOpen(false)}>
          Join the journey <ArrowUpRight size={14} />
        </Link>
      </nav>

      <div
        className={searchOpen ? "search-overlay open" : "search-overlay"}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        aria-hidden={!searchOpen}
      >
        <button
          className="icon-button search-close"
          aria-label="Close search"
          onClick={() => setSearchOpen(false)}
        >
          <X size={24} />
        </button>
        <form className="search-box" onSubmit={submitSearch}>
          <Search size={20} aria-hidden="true" />
          <label className="sr-only" htmlFor="site-search">
            Search stories
          </label>
          <input
            id="site-search"
            ref={searchInputRef}
            type="search"
            placeholder="Search stories, cities, people…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="outline-pill">
            Search
          </button>
        </form>
      </div>
    </>
  );
}
