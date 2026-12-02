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

// Brand handle: @the40stories. Spotify has no handle-URL scheme —
// replace the search URL with the show link once it exists.
export const SOCIAL_LINKS: SocialLink[] = [
  { href: "https://www.youtube.com/@the40stories", label: "YouTube", short: "YT" },
  { href: "https://www.instagram.com/the40stories", label: "Instagram", short: "IG" },
  { href: "https://open.spotify.com/search/the40stories", label: "Spotify", short: "SP" },
  { href: "https://www.linkedin.com/company/the40stories", label: "LinkedIn", short: "IN" },
];
