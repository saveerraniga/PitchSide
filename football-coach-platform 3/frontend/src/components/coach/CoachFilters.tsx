import { LOCATIONS, POSITIONS, ATTRIBUTES, type Location, type Position, type Attribute } from "../../types";
import { TogglePill } from "../ui/Primitives";

export interface CoachFilterState {
  location: Location | "All";
  positions: Position[];
  attributes: Attribute[];
}

interface Props {
  filters: CoachFilterState;
  onChange: (filters: CoachFilterState) => void;
}

export function CoachFilters({ filters, onChange }: Props) {
  const toggle = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Location</p>
        <div className="flex flex-wrap gap-2">
          <TogglePill
            label="All"
            active={filters.location === "All"}
            onClick={() => onChange({ ...filters, location: "All" })}
          />
          {LOCATIONS.map((loc) => (
            <TogglePill
              key={loc}
              label={loc}
              active={filters.location === loc}
              onClick={() => onChange({ ...filters, location: loc })}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Position</p>
        <div className="flex flex-wrap gap-2">
          {POSITIONS.map((pos) => (
            <TogglePill
              key={pos}
              label={pos}
              active={filters.positions.includes(pos)}
              onClick={() => onChange({ ...filters, positions: toggle(filters.positions, pos) })}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Attribute focus</p>
        <div className="flex flex-wrap gap-2">
          {ATTRIBUTES.map((attr) => (
            <TogglePill
              key={attr}
              label={attr}
              active={filters.attributes.includes(attr)}
              onClick={() => onChange({ ...filters, attributes: toggle(filters.attributes, attr) })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
