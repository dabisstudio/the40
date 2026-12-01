// THE 40 — central site metadata (nav, footer, socials).
// TODO: replace social hrefs with the real THE 40 profile URLs before launch.

export const SITE_URL = "https://the40.cc";

export interface NavLink {
  href: string;
  label: string;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/stories", label: "Stories" },
  { href: "/episodes", label: "Episodes" },
  { href: "/cities", label: "Cities" },
  { href: "/people", label: "People" },
  { href: "/journal", label: "Journal" },
  { href: "/about", label: "About" },
];

export const FOOTER_LINKS: NavLink[] = [
  { href: "/stories", label: "Stories" },
  { href: "/episodes", label: "Episodes" },
  { href: "/cities", label: "Cities" },
  { href: "/people", label: "People" },
  { href: "/journal", label: "Journal" },
  { href: "/experiments", label: "Experiments" },
  { href: "/the-40", label: "The 40" },
  { href: "/about", label: "About" },
  { href: "/participate", label: "Participate" },
  { href: "/your-40", label: "Your 40" },
  { href: "/passport", label: "Passport" },
  { href: "/recap", label: "Recap" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export interface SocialLink {
  href: string;
  label: string;
  short: string;
}

// TODO: replace "#" placeholders with real profile URLs (YouTube, Instagram, Spotify, LinkedIn).
export const SOCIAL_LINKS: SocialLink[] = [
  { href: "#", label: "YouTube", short: "YT" },
  { href: "#", label: "Instagram", short: "IG" },
  { href: "#", label: "Spotify", short: "SP" },
  { href: "#", label: "LinkedIn", short: "IN" },
];
