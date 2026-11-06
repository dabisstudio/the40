import { Eyebrow } from "../ui/Eyebrow";
import { NewsletterForm } from "../forms/NewsletterForm";

// Newsletter backdrop (editorial placeholder photography).
const JOIN_BG =
  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=2400&q=90";

export function JoinSection() {
  return (
    <section
      className="join"
      id="join"
      style={{
        backgroundImage: `linear-gradient(90deg, rgba(12,13,13,.8), rgba(12,13,13,.28)), url(${JOIN_BG})`,
      }}
    >
      <div className="join-copy">
        <Eyebrow tone="light">Stay curious</Eyebrow>
        <h2>Join the journey.</h2>
        <p>New stories, thoughtful ideas and occasional notes from the road.</p>
      </div>
      <NewsletterForm />
      <p className="signature">
        What is worth
        <br />
        your 40?
      </p>
    </section>
  );
}
