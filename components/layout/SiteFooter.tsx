import Link from "next/link";
import { FOOTER_LINKS, SOCIAL_LINKS } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="footer">
      <Link className="wordmark footer-mark" href="/">
        <span>
          THE <b>40</b>
        </span>
        <i>A 40MinFit Original</i>
      </Link>
      <div className="footer-links">
        {FOOTER_LINKS.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </div>
      <div className="social-links">
        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`${link.short} — ${link.label}`}
          >
            <span aria-hidden="true">{link.short}</span>
          </a>
        ))}
      </div>
      <p className="copyright">© {new Date().getFullYear()} THE 40. All stories reserved.</p>
    </footer>
  );
}
