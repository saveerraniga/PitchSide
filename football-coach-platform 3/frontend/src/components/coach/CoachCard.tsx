import { Link } from "react-router-dom";
import { MapPin, Star, Languages } from "lucide-react";
import type { CoachProfile } from "../../types";
import { Badge } from "../ui/Primitives";

export function CoachCard({ coach }: { coach: CoachProfile }) {
  return (
    <Link
      to={`/coaches/${coach.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
    >
      <div className="relative h-40 bg-pitch-black pitch-texture">
        <div className="absolute -bottom-8 left-5">
          <img
            src={coach.photoUrl}
            alt={coach.name}
            className="h-16 w-16 rounded-full border-4 border-white object-cover shadow"
          />
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-xs font-bold text-slate-800">
          <Star size={12} className="fill-sky-500 text-sky-500" />
          {coach.rating.toFixed(1)}
          <span className="font-normal text-slate-400">({coach.reviewCount})</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-10">
        <div>
          <h3 className="font-display text-xl font-extrabold text-pitch-black">{coach.name}</h3>
          <div className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
            <MapPin size={14} />
            {coach.location}
          </div>
        </div>

        <p className="line-clamp-2 text-sm text-slate-500">{coach.bio}</p>

        <div className="flex flex-wrap gap-1.5">
          {coach.positions.slice(0, 3).map((p) => (
            <Badge key={p} tone="sky">
              {p}
            </Badge>
          ))}
          {coach.positions.length > 3 && (
            <Badge tone="slate">+{coach.positions.length - 3}</Badge>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>{coach.yearsCoachingExperience} yrs coaching</span>
          <span className="flex items-center gap-1">
            <Languages size={13} />
            {coach.languages.length}
          </span>
          <span className="font-mono text-[11px] text-slate-400">{coach.coachingLicense}</span>
        </div>
      </div>
    </Link>
  );
}
