import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { MapPin, Star, Languages, Award, Calendar, ShieldCheck } from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import { useAuth } from "../context/AuthContext";
import { Badge, Button, Card } from "../components/ui/Primitives";
import { SessionCard } from "../components/session/SessionCard";
import type { CoachProfile as CoachProfileType } from "../types";

export default function CoachProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCoachById, getSessionsByCoach, getOrCreateConversation, fetchCoachDetail } = useAppData();
  const { currentUser } = useAuth();

  const summary = id ? getCoachById(id) : undefined;
  const [coach, setCoach] = useState<CoachProfileType | undefined>(summary);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchCoachDetail(id)
      .then(setCoach)
      .catch(() => setNotFound(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!coach) {
    if (!notFound) return null; // brief flash while the detail fetch resolves
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="font-semibold text-slate-600">Coach not found.</p>
        <Link to="/coaches" className="mt-3 inline-block text-sky-600 hover:underline">
          Back to browse
        </Link>
      </div>
    );
  }

  const sessions = getSessionsByCoach(coach.id);

  const handleContact = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    const conv = await getOrCreateConversation(coach.id, null);
    navigate(`/messages?conversation=${conv.id}`);
  };

  return (
    <div>
      <div className="bg-pitch-black pitch-texture">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-end">
            <img
              src={coach.photoUrl}
              alt={coach.name}
              className="h-28 w-28 rounded-2xl border-4 border-white/10 object-cover shadow-lg"
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-4xl font-extrabold text-white">{coach.name}</h1>
                <span className="text-slate-400">· {coach.age}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin size={14} /> {coach.location}
                </span>
                <span className="flex items-center gap-1">
                  <Star size={14} className="fill-sky-400 text-sky-400" />
                  {coach.rating.toFixed(1)} ({coach.reviewCount} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck size={14} /> {coach.coachingLicense}
                </span>
              </div>
            </div>
            <Button onClick={handleContact} size="lg">
              Contact {coach.name.split(" ")[0]}
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <div className="space-y-8">
          <Card className="p-6">
            <h2 className="font-display text-xl font-bold text-pitch-black">About</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{coach.bio}</p>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-xl font-bold text-pitch-black">Coaches & specialises in</h2>
            <div className="mt-3">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Positions</p>
              <div className="flex flex-wrap gap-1.5">
                {coach.positions.map((p) => (
                  <Badge key={p} tone="sky">
                    {p}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Attributes</p>
              <div className="flex flex-wrap gap-1.5">
                {coach.attributes.map((a) => (
                  <Badge key={a} tone="dark">
                    {a}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Age groups coached</p>
              <div className="flex flex-wrap gap-1.5">
                {coach.ageGroupsCoached.map((g) => (
                  <Badge key={g} tone="slate">
                    {g}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-xl font-bold text-pitch-black">Playing career</h2>
            <ul className="mt-3 space-y-2">
              {coach.playingCareerHistory.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{entry.club}</span>
                  <span className="text-slate-400">{entry.roleOrLevel}</span>
                  <span className="font-mono text-xs text-slate-400">
                    {entry.startYear}–{entry.endYear ?? "present"}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-xl font-bold text-pitch-black">Coaching career</h2>
            <ul className="mt-3 space-y-2">
              {coach.coachingCareerHistory.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{entry.club}</span>
                  <span className="text-slate-400">{entry.roleOrLevel}</span>
                  <span className="font-mono text-xs text-slate-400">
                    {entry.startYear}–{entry.endYear ?? "present"}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <div>
            <h2 className="mb-4 font-display text-xl font-bold text-pitch-black">
              Upcoming sessions ({sessions.length})
            </h2>
            {sessions.length === 0 ? (
              <p className="text-sm text-slate-400">No sessions posted right now.</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {sessions.map((s) => (
                  <SessionCard key={s.id} session={s} coach={coach} />
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Experience</p>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-slate-500">Playing</span>
              <span className="font-semibold text-slate-800">{coach.yearsPlayingExperience} years</span>
            </div>
            <div className="mt-1 flex justify-between text-sm">
              <span className="text-slate-500">Coaching</span>
              <span className="font-semibold text-slate-800">{coach.yearsCoachingExperience} years</span>
            </div>
          </Card>

          <Card className="p-5">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Languages size={13} /> Languages
            </p>
            <div className="flex flex-wrap gap-1.5">
              {coach.languages.map((l) => (
                <Badge key={l} tone="slate">
                  {l}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Award size={13} /> Licence
            </p>
            <p className="text-sm font-semibold text-slate-800">{coach.coachingLicense}</p>
          </Card>

          <Card className="p-5">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Calendar size={13} /> Availability
            </p>
            <p className="text-sm text-slate-500">
              See open sessions below, or message {coach.name.split(" ")[0]} directly to arrange a time.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
