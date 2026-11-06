import Link from "next/link";
import { getCities } from "@/lib/content";
import { Eyebrow } from "../ui/Eyebrow";
import { Globe, type GlobeCity } from "./Globe";

const FLAG: Record<string, string> = {
  "now-showing": "Now showing",
  "in-production": "In production",
  "coming-soon": "Coming soon",
};

/** Globe + keyboard-safe city ledger side by side. */
export async function GlobeSection() {
  const cities = await getCities();
  const globeCities: GlobeCity[] = cities
    .filter((c) => c.coordinates)
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      lat: c.coordinates.lat,
      lon: c.coordinates.lon,
      status: c.status,
    }));

  return (
    <div className="globe-section">
      <div className="globe-stage">
        <Globe cities={globeCities} />
      </div>
      <div className="globe-list">
        <Eyebrow tone="light" rule>
          The atlas
        </Eyebrow>
        <ul>
          {cities.map((c) => (
            <li key={c.slug}>
              <Link href={`/cities/${c.slug}`}>
                <span className={`status-dot ${c.status}`} aria-hidden="true" />
                <span className="globe-city-name">
                  {c.number} — {c.name}
                </span>
                <span className="globe-city-status">{FLAG[c.status] ?? c.status}</span>
              </Link>
            </li>
          ))}
          <li className="globe-more" aria-label="More cities in production">
            <span aria-hidden="true">+ 36 chapters in production</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
