"use client";

// THE 40 — city content filter chips (progressive enhancement).
// The people/stories blocks stay server-rendered; chips toggle their
// `hidden` attribute after mount, so deep links (?filter=people) work on
// load while no-JS readers keep the full page.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { parseCityFilter, visibleBlocks, type CityFilter } from "@/lib/city-filter";

function setBlockVisible(id: string, visible: boolean) {
  document.getElementById(id)?.toggleAttribute("hidden", !visible);
}

export function CityFilterChips({
  citySlug,
  cityName,
  peopleCount,
  storiesCount,
}: {
  citySlug: string;
  cityName: string;
  peopleCount: number;
  storiesCount: number;
}) {
  const params = useSearchParams();
  const active: CityFilter = parseCityFilter(params.get("filter"));

  useEffect(() => {
    const { people, stories } = visibleBlocks(active, peopleCount, storiesCount);
    setBlockVisible("city-people-block", people);
    setBlockVisible("city-stories-block", stories);
    setBlockVisible("city-filter-empty", !people && !stories);
  }, [active, peopleCount, storiesCount]);

  const chips: Array<{ value: CityFilter; label: string; count: number; href: string }> = [
    { value: "all", label: "All", count: peopleCount + storiesCount, href: `/cities/${citySlug}` },
    {
      value: "people",
      label: "People",
      count: peopleCount,
      href: `/cities/${citySlug}?filter=people`,
    },
    {
      value: "stories",
      label: "Stories",
      count: storiesCount,
      href: `/cities/${citySlug}?filter=stories`,
    },
  ];

  return (
    <div className="chip-row" role="group" aria-label={`Filter ${cityName} content`}>
      {chips.map((chip) => (
        <Link
          key={chip.value}
          className="chip"
          scroll={false}
          href={chip.href}
          aria-current={active === chip.value ? "true" : undefined}
        >
          {chip.label} ({chip.count})
        </Link>
      ))}
    </div>
  );
}
