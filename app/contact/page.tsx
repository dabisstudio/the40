import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { ContactForm } from "@/components/forms/EnquiryForms";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the team behind THE 40.",
};

export default function ContactPage() {
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Say hello"
        title="Contact"
        lede="Questions, press, corrections, or just a good story tip — our inbox is open."
      />
      <section className="enquiry-block" aria-label="Contact form">
        <ContactForm kind="contact" />
      </section>
      <SiteFooter />
    </main>
  );
}
