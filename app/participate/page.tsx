import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ContactForm, NominationForm } from "@/components/forms/EnquiryForms";

export const metadata: Metadata = {
  title: "Participate",
  description: "Nominate someone, become a guest, or partner with THE 40.",
  ...pageShareMeta("participate", "THE 40 — Participate"),
};

export default function ParticipatePage() {
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Join the journey"
        title="Participate"
        lede="Three ways in: nominate someone worth forty minutes, put yourself forward as a guest, or partner with the series."
      />

      <section className="enquiry-block" aria-label="Nominate someone" id="nominate">
        <Eyebrow tone="light" rule>
          01 · Nominate
        </Eyebrow>
        <h2>Nominate someone</h2>
        <p className="enquiry-lede">
          Know someone whose life deserves forty minutes of attention? Tell our editors who they
          are and why.
        </p>
        <NominationForm kind="nominate" />
      </section>

      <section className="enquiry-block" aria-label="Become a guest" id="guest">
        <Eyebrow tone="light" rule>
          02 · Guest
        </Eyebrow>
        <h2>Become a guest</h2>
        <p className="enquiry-lede">
          Have a story the series should hear? Introduce yourself — one city, one person, forty
          minutes.
        </p>
        <NominationForm kind="guest" />
      </section>

      <section className="enquiry-block" aria-label="Partner with us" id="partner">
        <Eyebrow tone="light" rule>
          03 · Partner
        </Eyebrow>
        <h2>Partner with THE 40</h2>
        <p className="enquiry-lede">
          Cities, brands, and cultural organisations: help carry the series to its next forty
          destinations.
        </p>
        <ContactForm kind="partnership" />
      </section>

      <SiteFooter />
    </main>
  );
}
