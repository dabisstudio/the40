import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { RhythmControl, RhythmProvider } from "@/components/motion/RhythmContext";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Preloader } from "@/components/home/Preloader";
import { CursorReadout } from "@/components/home/CursorReadout";
import { LetterboxToggle } from "@/components/home/LetterboxToggle";
import { EquationHero } from "@/components/home/EquationHero";
import { ManifestoScrub } from "@/components/home/ManifestoScrub";
import { ChapterHead } from "@/components/home/ChapterHead";
import { ChapterRail } from "@/components/home/ChapterRail";
import { Ticker } from "@/components/home/Ticker";
import { CityGallery } from "@/components/home/CityGallery";
import { GlobeSection } from "@/components/home/GlobeSection";
import { PeopleGrid } from "@/components/home/PeopleGrid";
import { ProofBand } from "@/components/home/ProofBand";
import { FeaturedStory } from "@/components/home/FeaturedStory";
import { StoryTable } from "@/components/home/StoryTable";
import { LessonQuotes } from "@/components/home/LessonQuotes";
import { OriginStrip } from "@/components/home/OriginStrip";
import { FieldLog } from "@/components/home/FieldLog";
import { IndexOf40 } from "@/components/home/IndexOf40";
import { JoinSection } from "@/components/home/JoinSection";
import { Your40Wall } from "@/components/home/Your40Wall";
import { Finale } from "@/components/home/Finale";
import { WelcomeStrip } from "@/components/journey/WelcomeStrip";
import { ContinueRail } from "@/components/journey/ContinueRail";
import { getCities, getStories } from "@/lib/content";

const BRAND_TICKER = ["40 Cities", "40 People", "40 Stories", "40 Lessons"];

export default async function HomePage() {
  const [cities, stories] = await Promise.all([getCities(), getStories()]);
  const cityTicker = [...cities.map((c) => `${c.name} ${c.number}/40`), "+ 36 more"];

  return (
    <main>
      <SiteHeader tone="light" />
      <RhythmProvider>
        <SmoothScroll />
        <Preloader filmed={cities.length} />
        <CursorReadout />
        <div className="atlas-grain" aria-hidden="true" />
        <RhythmControl />
        <LetterboxToggle />
        <ChapterRail />
        <EquationHero />
        <WelcomeStrip />
        <ManifestoScrub />
        <Ticker items={BRAND_TICKER} tone="paper" />
        <section className="chapter chapter-cities" aria-label="Chapter 01: Cities">
          <ChapterHead
            id="chapter-01"
            index="01"
            kicker="the cities"
            title="40 Cities."
            lyric="Every story has an address. We go to the doorstep."
          />
          <CityGallery />
          <GlobeSection />
        </section>
        <Ticker items={cityTicker} tone="paper" />
        <section className="chapter chapter-people" aria-label="Chapter 02: People">
          <ChapterHead
            id="chapter-02"
            index="02"
            kicker="the people"
            title="40 People."
            lyric="Strangers at minute zero. Teachers by minute forty."
            tone="paper"
          />
          <PeopleGrid />
          <ProofBand />
        </section>
        <Ticker items={BRAND_TICKER} tone="ink" />
        <section className="chapter chapter-stories" aria-label="Chapter 03: Stories">
          <ChapterHead
            id="chapter-03"
            index="03"
            kicker="the stories"
            title="40 Stories."
            lyric="Forty minutes. One person. One place."
            tone="paper"
          />
          <FeaturedStory />
          <StoryTable />
        </section>
        <Ticker items={BRAND_TICKER} tone="paper" />
        <section className="chapter chapter-lessons" aria-label="Chapter 04: Lessons">
          <ChapterHead
            id="chapter-04"
            index="04"
            kicker="the lessons"
            title="40 Lessons."
            lyric="What survives the edit."
          />
          <LessonQuotes />
          <OriginStrip />
          <FieldLog />
        </section>
        <IndexOf40 />
        <ContinueRail
          cities={cities.map((c) => ({
            slug: c.slug,
            name: c.name,
            country: c.country,
            number: c.number,
            status: c.status,
            tagline: c.tagline,
            image: c.image,
          }))}
          stories={stories.map((s) => ({ slug: s.slug, title: s.title, citySlug: s.citySlug }))}
        />
        <JoinSection />
        <Your40Wall />
        <Finale />
      </RhythmProvider>
      <SiteFooter />
    </main>
  );
}
