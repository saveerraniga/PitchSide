import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import { SessionCard } from "../components/session/SessionCard";
import { SessionFilters, type SessionFilterState } from "../components/session/SessionFilters";
import type { Location } from "../types";

export default function SessionsBrowse() {
  const { sessions, getCoachById, isLoadingSessions } = useAppData();
  const [searchParams] = useSearchParams();
  const initialLocation = (searchParams.get("location") as Location) || "All";

  const [filters, setFilters] = useState<SessionFilterState>({
    location: initialLocation,
    positions: [],
    attributes: [],
    sessionType: "All",
    paymentMethods: [],
    maxPrice: 100,
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const results = useMemo(() => {
    return sessions.filter((s) => {
      if (filters.location !== "All" && s.location !== filters.location) return false;
      if (filters.sessionType !== "All" && s.sessionType !== filters.sessionType) return false;
      if (filters.positions.length && !filters.positions.some((p) => s.positions.includes(p)))
        return false;
      if (filters.attributes.length && !filters.attributes.some((a) => s.attributes.includes(a)))
        return false;
      if (
        filters.paymentMethods.length &&
        !filters.paymentMethods.some((m) => s.paymentMethods.includes(m))
      )
        return false;
      if (filters.maxPrice !== null && s.price > filters.maxPrice) return false;
      return true;
    });
  }, [sessions, filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-pitch-black">Browse sessions</h1>
          <p className="mt-1 text-sm text-slate-500">{results.length} sessions match your filters</p>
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
            <SessionFilters filters={filters} onChange={setFilters} />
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
              <SessionFilters filters={filters} onChange={setFilters} />
            </div>
          </div>
        )}

        <div>
          {isLoadingSessions ? (
            <div className="py-16 text-center text-sm text-slate-400">Loading sessions…</div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center">
              <p className="font-semibold text-slate-600">No sessions match those filters</p>
              <p className="mt-1 text-sm text-slate-400">Try widening your price range or clearing a filter.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((s) => (
                <SessionCard key={s.id} session={s} coach={getCoachById(s.coachId)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
