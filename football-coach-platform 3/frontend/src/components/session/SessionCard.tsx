import { Link } from "react-router-dom";
import { MapPin, Calendar, Clock, Users, User } from "lucide-react";
import type { CoachingSession, CoachProfile } from "../../types";
import { Badge } from "../ui/Primitives";

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-NZ", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function SessionCard({ session, coach }: { session: CoachingSession; coach?: CoachProfile }) {
  const spotsLeft =
    session.sessionType === "Group" && session.maxParticipants
      ? session.maxParticipants - session.spotsTaken
      : null;

  return (
    <Link
      to={`/sessions/${session.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
        <div className="flex items-center gap-2">
          {coach && (
            <img src={coach.photoUrl} alt={coach.name} className="h-8 w-8 rounded-full object-cover" />
          )}
          <span className="text-sm font-semibold text-slate-700">{coach?.name ?? "Coach"}</span>
        </div>
        <Badge tone={session.sessionType === "1-on-1" ? "dark" : "sky"}>
          {session.sessionType === "1-on-1" ? <User size={11} className="mr-1 inline" /> : <Users size={11} className="mr-1 inline" />}
          {session.sessionType}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        <h3 className="font-display text-lg font-extrabold leading-tight text-pitch-black">
          {session.title}
        </h3>
        <p className="line-clamp-2 text-sm text-slate-500">{session.description}</p>

        <div className="flex flex-wrap gap-1.5">
          {session.positions.map((p) => (
            <Badge key={p} tone="slate">
              {p}
            </Badge>
          ))}
          <Badge tone="outline">Ages {session.minAge}–{session.maxAge}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <MapPin size={13} /> {session.location}
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={13} /> {formatDate(session.date)}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={13} /> {session.time} · {session.durationMinutes}min
          </span>
          {spotsLeft !== null && (
            <span className="flex items-center gap-1">
              <Users size={13} /> {spotsLeft} spot{spotsLeft === 1 ? "" : "s"} left
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
          <div className="font-mono">
            <span className="text-lg font-bold text-sky-600">${session.price}</span>
            <span className="text-xs text-slate-400">
              {session.priceType === "hourly" ? " /hr" : " fixed"}
            </span>
          </div>
          <div className="flex gap-1">
            {session.paymentMethods.map((m) => (
              <Badge key={m} tone="outline">
                {m}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
