import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { ShareButtons } from "@/components/ui/ShareButtons";
import { getExperiment, getExperiments } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const experiments = await getExperiments();
  return experiments.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const exp = await getExperiment(slug);
  if (!exp) return { title: "Experiment not found" };
  return {
    title: exp.title,
    description: exp.premise,
    openGraph: {
      type: "article",
      title: `${exp.title} | THE 40`,
      description: exp.premise,
      url: `${SITE_URL}/experiments/${exp.slug}`,
    },
  };
}

export default async function ExperimentDetailPage({ params }: Props) {
  const { slug } = await params;
  const exp = await getExperiment(slug);
  if (!exp) notFound();
  const shareUrl = `${SITE_URL}/experiments/${exp.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: exp.title,
    description: exp.premise,
    author: { "@type": "Organization", name: "THE 40", url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": shareUrl },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />
      <PageHero
        eyebrow={`Experiment ${exp.number} · ${exp.status === "ongoing" ? "Ongoing" : "Complete"}`}
        title={exp.title}
        lede={exp.premise}
        crumbs={[{ href: "/experiments", label: "Experiments" }]}
      />
      <article className="article-body">
        {exp.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <ShareButtons url={shareUrl} title={exp.title} label="Share this experiment" />
        <Link className="back-link" href="/experiments">
          <ArrowLeft size={14} /> All experiments
        </Link>
      </article>
      <SiteFooter />
    </main>
  );
}
