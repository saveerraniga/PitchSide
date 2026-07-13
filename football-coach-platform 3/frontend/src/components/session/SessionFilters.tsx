import {
  LOCATIONS,
  POSITIONS,
  ATTRIBUTES,
  type Location,
  type Position,
  type Attribute,
  type SessionType,
  type PaymentMethod,
} from "../../types";
import { TogglePill } from "../ui/Primitives";

export interface SessionFilterState {
  location: Location | "All";
  positions: Position[];
  attributes: Attribute[];
  sessionType: SessionType | "All";
  paymentMethods: PaymentMethod[];
  maxPrice: number | null;
}

interface Props {
  filters: SessionFilterState;
  onChange: (filters: SessionFilterState) => void;
}

export function SessionFilters({ filters, onChange }: Props) {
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
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Session type</p>
        <div className="flex flex-wrap gap-2">
          {(["All", "1-on-1", "Group"] as const).map((t) => (
            <TogglePill
              key={t}
              label={t}
              active={filters.sessionType === t}
              onClick={() => onChange({ ...filters, sessionType: t })}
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

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Payment method</p>
        <div className="flex flex-wrap gap-2">
          {(["Bank Transfer", "Cash"] as const).map((m) => (
            <TogglePill
              key={m}
              label={m}
              active={filters.paymentMethods.includes(m)}
              onClick={() => onChange({ ...filters, paymentMethods: toggle(filters.paymentMethods, m) })}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Max price {filters.maxPrice ? `— $${filters.maxPrice}` : ""}
        </p>
        <input
          type="range"
          min={10}
          max={100}
          step={5}
          value={filters.maxPrice ?? 100}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full accent-sky-500"
        />
      </div>
    </div>
  );
}
