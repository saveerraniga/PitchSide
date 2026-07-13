import { Link, useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, MessageCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import { Badge, Button, Card } from "../components/ui/Primitives";

export default function Dashboard() {
  const { currentUser } = useAuth();
  const { getCoachByUserId, getSessionsByCoach, deleteSession, conversations } = useAppData();
  const navigate = useNavigate();

  if (!currentUser) {
    navigate("/login");
    return null;
  }

  if (currentUser.role !== "coach") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="font-semibold text-slate-700">This dashboard is for coach accounts</p>
        <p className="mt-1 text-sm text-slate-500">Sign in as a coach to manage a profile and sessions.</p>
        <Button className="mt-4" onClick={() => navigate("/login")}>
          Switch account
        </Button>
      </div>
    );
  }

  const coach = getCoachByUserId(currentUser.id);

  if (!coach) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="font-semibold text-slate-700">Finish setting up your profile</p>
        <p className="mt-1 text-sm text-slate-500">
          Players and parents can't find you until your coach profile is published.
        </p>
        <Button className="mt-4" onClick={() => navigate("/profile/edit")}>
          Create coach profile
        </Button>
      </div>
    );
  }

  const sessions = getSessionsByCoach(coach.id);
  const unreadCount = conversations.filter((c) => c.messages.some((m) => !m.read)).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-pitch-black">Coach dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Welcome back, {coach.name.split(" ")[0]}.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => navigate("/profile/edit")}>
            <Pencil size={15} /> Edit profile
          </Button>
          <Button onClick={() => navigate("/sessions/new")}>
            <Plus size={15} /> Post a session
          </Button>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Active sessions</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-pitch-black">{sessions.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Rating</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-pitch-black">
            {coach.rating.toFixed(1)}
            <span className="ml-1 text-sm font-normal text-slate-400">({coach.reviewCount})</span>
          </p>
        </Card>
        <Link to="/messages">
          <Card className="p-5 transition-colors hover:border-sky-300">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <MessageCircle size={13} /> Conversations
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold text-pitch-black">
              {conversations.length}
              {unreadCount > 0 && (
                <span className="ml-2 rounded-full bg-sky-500 px-2 py-0.5 text-xs font-semibold text-white">
                  {unreadCount} new
                </span>
              )}
            </p>
          </Card>
        </Link>
      </div>

      <h2 className="mb-4 font-display text-xl font-bold text-pitch-black">Your sessions</h2>
      {sessions.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-500">You haven't posted any sessions yet.</p>
          <Button className="mt-4" onClick={() => navigate("/sessions/new")}>
            <Plus size={15} /> Post your first session
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Card key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-slate-800">{s.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{s.date} · {s.time}</span>
                  <Badge tone={s.sessionType === "1-on-1" ? "dark" : "sky"}>{s.sessionType}</Badge>
                  <span className="font-mono text-sky-600">
                    ${s.price}{s.priceType === "hourly" ? "/hr" : ""}
                  </span>
                  {s.sessionType === "Group" && s.maxParticipants && (
                    <span>{s.spotsTaken}/{s.maxParticipants} booked</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/sessions/${s.id}`}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-sky-400 hover:text-sky-600"
                >
                  View
                </Link>
                <button
                  onClick={() => deleteSession(s.id)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500"
                  aria-label="Delete session"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
