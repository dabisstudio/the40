// THE 40 — city content filter (client-safe, pure).
// ?filter=people|stories slices a city page to one content kind.
// Unknown or missing values degrade to "all" (progressive enhancement:
// without JS the full server-rendered page stays visible).

export type CityFilter = "all" | "people" | "stories";

export function parseCityFilter(value: string | null | undefined): CityFilter {
  return value === "people" || value === "stories" ? value : "all";
}

/** Which blocks stay visible under a filter with the given counts. */
export function visibleBlocks(
  filter: CityFilter,
  peopleCount: number,
  storiesCount: number,
): { people: boolean; stories: boolean } {
  const people = (filter === "all" || filter === "people") && peopleCount > 0;
  const stories = (filter === "all" || filter === "stories") && storiesCount > 0;
  return { people, stories };
}
