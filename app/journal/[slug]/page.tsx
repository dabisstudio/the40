import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ShareButtons } from "@/components/ui/ShareButtons";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { getJournalPost, getJournalPosts } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getJournalPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getJournalPost(slug);
  if (!post) return { title: "Entry not found" };
  return {
    title: post.title,
    description: post.standfirst,
    openGraph: {
      type: "article",
      title: `${post.title} | THE 40`,
      description: post.standfirst,
      url: `${SITE_URL}/journal/${post.slug}`,
      publishedTime: post.publishedAt,
      images: [{ url: post.cover }],
    },
  };
}

export default async function JournalDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = await getJournalPost(slug);
  if (!post) notFound();
  const shareUrl = `${SITE_URL}/journal/${post.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.standfirst,
    image: [post.cover],
    datePublished: post.publishedAt,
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
      <section className="story-hero">
        <Image
          src={post.cover}
          alt=""
          fill
          priority
          sizes="100vw"
          className="story-hero-bg"
        />
        <div className="story-hero-shade" aria-hidden="true" />
        <div className="story-hero-content">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true"> / </span>
            <Link href="/journal">Journal</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{post.title}</span>
          </nav>
          <Eyebrow tone="light" rule>
            Journal ·{" "}
            {new Date(post.publishedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </Eyebrow>
          <h1>{post.title}</h1>
          <p className="story-standfirst">{post.standfirst}</p>
          <p className="story-meta">{post.readingMinutes} min read</p>
        </div>
      </section>
      <article className="article-body">
        {post.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <ShareButtons url={shareUrl} title={post.title} label="Share this entry" />
        <div className="story-newsletter">
          <h3>Get the next entry first</h3>
          <NewsletterForm />
        </div>
        <Link className="back-link" href="/journal">
          <ArrowLeft size={14} /> All entries
        </Link>
      </article>
      <SiteFooter />
    </main>
  );
}
