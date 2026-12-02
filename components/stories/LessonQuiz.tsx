"use client";

// THE 40 — guess-then-reveal quiz ("which city taught X?").
// Zero backend: deterministic options, local reveal state, Skip link.

import Link from "next/link";
import { useMemo, useState } from "react";
import { buildQuiz, type QuizCity } from "@/lib/story-quiz";

export function LessonQuiz({
  storySlug,
  lessons,
  cities,
  correctSlug,
}: {
  storySlug: string;
  lessons: string[];
  cities: QuizCity[];
  correctSlug: string;
}) {
  const quiz = useMemo(
    () => buildQuiz(storySlug, lessons, cities, correctSlug),
    [storySlug, lessons, cities, correctSlug],
  );
  const [picked, setPicked] = useState<string | null>(null);
  const [skipped, setSkipped] = useState(false);

  if (!quiz) return null;
  const answered = picked !== null || skipped;
  const correct = picked === quiz.correctSlug;
  const correctCity = cities.find((c) => c.slug === quiz.correctSlug);

  return (
    <section className="quiz" aria-label="City quiz">
      <p className="quiz-kicker">Before you go</p>
      <h2 className="quiz-q">Which city taught “{quiz.lesson}”?</h2>
      <div className="quiz-options" role="group" aria-label="City options">
        {quiz.options.map((city) => {
          const isPicked = picked === city.slug;
          const isAnswer = answered && city.slug === quiz.correctSlug;
          return (
            <button
              key={city.slug}
              type="button"
              className={`chip quiz-option${isAnswer ? " is-answer" : ""}${isPicked && !correct ? " is-wrong" : ""}`}
              aria-pressed={isPicked}
              disabled={answered}
              onClick={() => setPicked(city.slug)}
            >
              {city.name}
            </button>
          );
        })}
      </div>
      {!answered ? (
        <button type="button" className="quiz-skip" onClick={() => setSkipped(true)}>
          Skip — show me
        </button>
      ) : (
        <p className="quiz-result" role="status">
          {skipped ? (
            <>
              Skipped — it was {correctCity ? <Link href={`/cities/${correctCity.slug}`}>{correctCity.name}</Link> : "this city"}.
            </>
          ) : correct ? (
            <>
              Correct — {correctCity ? <Link href={`/cities/${correctCity.slug}`}>{correctCity.name}</Link> : "well read"}.
            </>
          ) : (
            <>
              Not quite — it was{" "}
              {correctCity ? <Link href={`/cities/${correctCity.slug}`}>{correctCity.name}</Link> : "another city"}.
            </>
          )}
        </p>
      )}
    </section>
  );
}
