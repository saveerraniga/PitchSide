import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import { CoachCard } from "../components/coach/CoachCard";
import { CoachFilters, type CoachFilterState } from "../components/coach/CoachFilters";
import type { Location } from "../types";

export default function CoachesBrowse() {
  const { coachProfiles, isLoadingCoaches } = useAppData();
  const [searchParams] = useSearchParams();
  const initialLocation = (searchParams.get("location") as Location) || "All";

  const [filters, setFilters] = useState<CoachFilterState>({
    location: initialLocation,
    positions: [],
    attributes: [],
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const results = useMemo(() => {
    return coachProfiles.filter((coach) => {
      if (filters.location !== "All" && coach.location !== filters.location) return false;
      if (filters.positions.length && !filters.positions.some((p) => coach.positions.includes(p)))
        return false;
      if (filters.attributes.length && !filters.attributes.some((a) => coach.attributes.includes(a)))
        return false;
      return true;
    });
  }, [coachProfiles, filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-pitch-black">Find a coach</h1>
          <p className="mt-1 text-sm text-slate-500">{results.length} coaches match your filters</p>
        </div>
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 lg:hidden"
        >
          <SlidersHorizontal size={15} /> Filters
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5">
            <CoachFilters filters={filters} onChange={setFilters} />
          </div>
        </aside>

        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
            <div className="relative ml-auto h-full w-80 max-w-full overflow-y-auto bg-white p-5">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="absolute right-4 top-4 text-slate-400"
              >
                <X size={20} />
              </button>
              <p className="mb-4 font-display text-lg font-bold text-pitch-black">Filters</p>
              <CoachFilters filters={filters} onChange={setFilters} />
            </div>
          </div>
        )}

        <div>
          {isLoadingCoaches ? (
            <div className="py-16 text-center text-sm text-slate-400">Loading coaches…</div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center">
              <p className="font-semibold text-slate-600">No coaches match those filters</p>
              <p className="mt-1 text-sm text-slate-400">Try clearing a position or attribute filter.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((coach) => (
                <CoachCard key={coach.id} coach={coach} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
