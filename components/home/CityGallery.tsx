import Image from "next/image";
import Link from "next/link";
import { getCities } from "@/lib/content";
import { GalleryNav } from "./GalleryNav";

const FLAG: Record<string, string> = {
  "now-showing": "Now showing",
  "in-production": "In production",
  "coming-soon": "Coming soon",
};

/** Horizontal snap rail of city cards. Native scroll + arrow buttons. */
export async function CityGallery() {
  const cities = await getCities();
  return (
    <div className="gallery-wrap">
      <ol className="gallery-rail" id="city-rail" aria-label="Cities of THE 40">
        {cities.map((city) => (
          <li key={city.slug} className="gallery-card">
            <Link href={`/cities/${city.slug}`}>
              <Image
                src={city.image}
                alt=""
                fill
                sizes="(max-width: 620px) 78vw, (max-width: 1100px) 44vw, 30vw"
                className="gallery-img"
              />
              <span className="gallery-shade" aria-hidden="true" />
              <span className="gallery-eyebrow">{FLAG[city.status] ?? city.status}</span>
              <span className="gallery-num">{city.number}/40</span>
              <span className="gallery-label">
                <strong>{city.name}</strong>
                <small>{city.country}</small>
              </span>
              <span className="gallery-tagline">{city.tagline}</span>
            </Link>
          </li>
        ))}
      </ol>
      <GalleryNav targetId="city-rail" count={cities.length} />
    </div>
  );
}
