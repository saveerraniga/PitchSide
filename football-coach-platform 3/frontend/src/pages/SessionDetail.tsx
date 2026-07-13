import { Link, useNavigate, useParams } from "react-router-dom";
import { MapPin, Calendar, Clock, Users, User, Banknote, ArrowLeft } from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import { useAuth } from "../context/AuthContext";
import { Badge, Button, Card } from "../components/ui/Primitives";

export default function SessionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { sessions, getCoachById, getOrCreateConversation } = useAppData();
  const { currentUser } = useAuth();

  const session = sessions.find((s) => s.id === id);

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="font-semibold text-slate-600">Session not found.</p>
        <Link to="/sessions" className="mt-3 inline-block text-sky-600 hover:underline">
          Back to browse
        </Link>
      </div>
    );
  }

  const coach = getCoachById(session.coachId);
  const spotsLeft =
    session.sessionType === "Group" && session.maxParticipants
      ? session.maxParticipants - session.spotsTaken
      : null;

  const handleContact = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    const conv = await getOrCreateConversation(session.coachId, session.id);
    navigate(`/messages?conversation=${conv.id}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/sessions" className="mb-6 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-sky-600">
        <ArrowLeft size={14} /> Back to sessions
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge tone={session.sessionType === "1-on-1" ? "dark" : "sky"}>
              {session.sessionType === "1-on-1" ? (
                <User size={11} className="mr-1 inline" />
              ) : (
                <Users size={11} className="mr-1 inline" />
              )}
              {session.sessionType}
            </Badge>
            <Badge tone="slate">Ages {session.minAge}–{session.maxAge}</Badge>
          </div>
          <h1 className="font-display text-4xl font-extrabold text-pitch-black">{session.title}</h1>
          <p className="mt-3 text-slate-600">{session.description}</p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 p-3 text-center">
              <MapPin size={16} className="mx-auto text-sky-500" />
              <p className="mt-1 text-xs font-semibold text-slate-700">{session.location}</p>
              <p className="text-[11px] text-slate-400">{session.venue}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 text-center">
              <Calendar size={16} className="mx-auto text-sky-500" />
              <p className="mt-1 text-xs font-semibold text-slate-700">{session.date}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 text-center">
              <Clock size={16} className="mx-auto text-sky-500" />
              <p className="mt-1 text-xs font-semibold text-slate-700">{session.time}</p>
              <p className="text-[11px] text-slate-400">{session.durationMinutes} min</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 text-center">
              <Banknote size={16} className="mx-auto text-sky-500" />
              <p className="mt-1 text-xs font-semibold text-slate-700">
                ${session.price}
                {session.priceType === "hourly" ? "/hr" : ""}
              </p>
              <p className="text-[11px] text-slate-400">{session.paymentMethods.join(" or ")}</p>
            </div>
          </div>

          {spotsLeft !== null && (
            <p className="mt-4 text-sm font-medium text-slate-600">
              {spotsLeft} of {session.maxParticipants} spots left
            </p>
          )}

          <div className="mt-6">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Positions this session targets
            </p>
            <div className="flex flex-wrap gap-1.5">
              {session.positions.map((p) => (
                <Badge key={p} tone="sky">
                  {p}
                </Badge>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Attribute focus
            </p>
            <div className="flex flex-wrap gap-1.5">
              {session.attributes.map((a) => (
                <Badge key={a} tone="dark">
                  {a}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <aside>
          {coach && (
            <Card className="sticky top-24 p-5">
              <Link to={`/coaches/${coach.id}`} className="flex items-center gap-3">
                <img src={coach.photoUrl} alt={coach.name} className="h-14 w-14 rounded-full object-cover" />
                <div>
                  <p className="font-semibold text-slate-800">{coach.name}</p>
                  <p className="text-xs text-slate-400">{coach.location} · {coach.coachingLicense}</p>
                </div>
              </Link>
              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                <p className="font-semibold text-slate-600">Payment</p>
                <p className="mt-0.5">
                  Arranged directly with the coach via {session.paymentMethods.join(" or ").toLowerCase()}.
                  PitchSide doesn't process payments.
                </p>
              </div>
              <Button onClick={handleContact} className="mt-4 w-full" size="lg">
                Contact {coach.name.split(" ")[0]}
              </Button>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
