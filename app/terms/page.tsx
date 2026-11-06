import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms of use for THE 40's website, in plain language.",
};

export default function TermsPage() {
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Legal"
        title="Terms"
        lede="The short, plain-language rules for using this site. Last updated November 2026."
      />
      <article className="article-body legal">
        <h2>Using this site</h2>
        <p>
          You may read, watch, and share our stories for personal, non-commercial use. Please link
          back to the40.cc when you quote or embed our work, and don&apos;t present it as your own.
        </p>
        <h2>Sample &amp; placeholder content</h2>
        <p>
          Parts of this site carry illustrative placeholder copy and images while the series is in
          production. Placeholder portraits, quotes, and biographies are fictional and describe no
          real person.
        </p>
        <h2>Submissions</h2>
        <p>
          By nominating someone or enquiring as a guest, you confirm you have the right to share the
          details you send, and you give us permission to review them for editorial purposes. A
          submission is not a promise of inclusion — our editors reply to every genuine enquiry.
        </p>
        <h2>Acceptable use</h2>
        <p>
          Don&apos;t abuse the forms (spam, unlawful content, or other people&apos;s personal data
          without consent), probe the site for vulnerabilities, or interfere with other visitors.
          We may rate-limit or block misuse.
        </p>
        <h2>Availability</h2>
        <p>
          We aim to keep the site available but make no guarantee of uninterrupted service. Content
          may change as the series develops, without notice.
        </p>
      </article>
      <SiteFooter />
    </main>
  );
}
