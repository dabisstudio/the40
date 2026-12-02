import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { Your40Generator } from "@/components/your40/Your40Generator";
import { FanGallery } from "@/components/your40/FanGallery";

export const metadata: Metadata = {
  title: "Your 40",
  description:
    "Answer the signature question — what is worth your 40? — and mint your own THE 40 card to share.",
  ...pageShareMeta("your-40", "THE 40 — Your 40"),
};

export default function Your40Page() {
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="The 41st story"
        title="Your 40"
        lede="Answer in 140 characters, add a portrait, and take home a card in the same frame as every guest."
      />
      <section className="gen-wrap" aria-label="Answer card generator">
        <Suspense fallback={<p className="form-note">Loading the generator…</p>}>
          <Your40Generator />
        </Suspense>
      </section>
      <section className="gen-wrap fan-wrap" aria-label="Community fan cards">
        <p className="eyebrow">
          Fresh from the community <span />
        </p>
        <FanGallery />
      </section>
      <SiteFooter />
    </main>
  );
}
