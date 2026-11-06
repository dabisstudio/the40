import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How THE 40 handles your data — plain-language privacy notice.",
};

export default function PrivacyPage() {
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Legal"
        title="Privacy"
        lede="Plain-language summary of how this site handles your data. Last updated November 2026."
      />
      <article className="article-body legal">
        <h2>What we collect</h2>
        <p>
          If you subscribe to the newsletter or send an enquiry, we receive the details you type —
          typically your name, email address, and message. We use them only to respond or to send
          the updates you asked for.
        </p>
        <h2>What we don&apos;t do</h2>
        <p>
          We don&apos;t sell personal data, share it with advertisers, or use it for purposes
          beyond the reason you provided it. Newsletter emails always include a way to unsubscribe.
        </p>
        <h2>Cookies &amp; analytics</h2>
        <p>
          This site aims to work without tracking cookies. If analytics are added later, this page
          will be updated to describe exactly what is measured and how to opt out.
        </p>
        <h2>Your rights</h2>
        <p>
          You can ask for a copy of the data you sent us, or ask us to correct or delete it, at any
          time via the contact page. We will confirm once it is done.
        </p>
        <h2>Questions</h2>
        <p>
          Privacy questions go through the same contact form as everything else — mark your message
          for the privacy team and it will reach the right person.
        </p>
      </article>
      <SiteFooter />
    </main>
  );
}
