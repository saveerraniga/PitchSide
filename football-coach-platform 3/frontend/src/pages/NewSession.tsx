import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import { Button, Card, TogglePill } from "../components/ui/Primitives";
import {
  POSITIONS,
  ATTRIBUTES,
  type Position,
  type Attribute,
  type SessionType,
  type PriceType,
  type PaymentMethod,
} from "../types";

export default function NewSession() {
  const { currentUser } = useAuth();
  const { getCoachByUserId, addSession } = useAppData();
  const navigate = useNavigate();

  const coach = currentUser ? getCoachByUserId(currentUser.id) : undefined;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState("");
  const [sessionType, setSessionType] = useState<SessionType>("1-on-1");
  const [maxParticipants, setMaxParticipants] = useState(6);
  const [minAge, setMinAge] = useState(8);
  const [maxAge, setMaxAge] = useState(14);
  const [positions, setPositions] = useState<Position[]>([]);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [price, setPrice] = useState(50);
  const [priceType, setPriceType] = useState<PriceType>("hourly");
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(["Bank Transfer"]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("16:00");
  const [durationMinutes, setDurationMinutes] = useState(60);

  if (!currentUser) {
    navigate("/login");
    return null;
  }

  if (currentUser.role !== "coach") {
    navigate("/dashboard");
    return null;
  }

  if (!coach) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="font-semibold text-slate-700">Set up your coach profile first</p>
        <p className="mt-1 text-sm text-slate-500">You need a published profile before posting sessions.</p>
        <Button className="mt-4" onClick={() => navigate("/profile/edit")}>
          Create coach profile
        </Button>
      </div>
    );
  }

  const toggle = <T,>(list: T[], value: T, setter: (v: T[]) => void) =>
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethods.length === 0) return;
    if (minAge > maxAge) return;
    setError(null);
    setSubmitting(true);
    try {
      await addSession({
        title,
        description,
        venue,
        sessionType,
        maxParticipants: sessionType === "Group" ? maxParticipants : null,
        minAge,
        maxAge,
        positions,
        attributes,
        price,
        priceType,
        paymentMethods,
        date,
        time,
        durationMinutes,
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't post the session.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-extrabold text-pitch-black">Post a session</h1>
      <p className="mt-1 text-sm text-slate-500">
        This will be visible to players and parents browsing sessions in {coach.location}.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <Card className="space-y-4 p-6">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Session title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Finishing Under Pressure"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Venue
            </label>
            <input
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              required
              placeholder="e.g. Colin Maiden Park"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
            />
            <p className="mt-1 text-xs text-slate-400">Location is set to {coach.location} from your profile.</p>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Session type
            </label>
            <div className="flex gap-2">
              <TogglePill label="1-on-1" active={sessionType === "1-on-1"} onClick={() => setSessionType("1-on-1")} />
              <TogglePill label="Group" active={sessionType === "Group"} onClick={() => setSessionType("Group")} />
            </div>
          </div>
          {sessionType === "Group" && (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Max participants
              </label>
              <input
                type="number"
                min={2}
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(Number(e.target.value))}
                className="w-32 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Age range
            </label>
            <div className="flex items-center gap-3">
              <div>
                <input
                  type="number"
                  min={4}
                  max={80}
                  value={minAge}
                  onChange={(e) => setMinAge(Number(e.target.value))}
                  className="w-24 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                  aria-label="Minimum age"
                />
                <p className="mt-1 text-[11px] text-slate-400">Min age</p>
              </div>
              <span className="text-slate-400">–</span>
              <div>
                <input
                  type="number"
                  min={4}
                  max={80}
                  value={maxAge}
                  onChange={(e) => setMaxAge(Number(e.target.value))}
                  className="w-24 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                  aria-label="Maximum age"
                />
                <p className="mt-1 text-[11px] text-slate-400">Max age</p>
              </div>
            </div>
            {minAge > maxAge && (
              <p className="mt-1 text-xs text-red-500">Min age can't be greater than max age.</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Positions this session targets
            </label>
            <div className="flex flex-wrap gap-2">
              {POSITIONS.map((p) => (
                <TogglePill key={p} label={p} active={positions.includes(p)} onClick={() => toggle(positions, p, setPositions)} />
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Attribute focus
            </label>
            <div className="flex flex-wrap gap-2">
              {ATTRIBUTES.map((a) => (
                <TogglePill key={a} label={a} active={attributes.includes(a)} onClick={() => toggle(attributes, a, setAttributes)} />
              ))}
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-pitch-black">Price & payment</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Price ($ NZD)
              </label>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Price type
              </label>
              <div className="flex gap-2">
                <TogglePill label="Per hour" active={priceType === "hourly"} onClick={() => setPriceType("hourly")} />
                <TogglePill label="Fixed" active={priceType === "fixed"} onClick={() => setPriceType("fixed")} />
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Accepted payment methods
            </label>
            <div className="flex gap-2">
              {(["Bank Transfer", "Cash"] as const).map((m) => (
                <TogglePill
                  key={m}
                  label={m}
                  active={paymentMethods.includes(m)}
                  onClick={() => toggle(paymentMethods, m, setPaymentMethods)}
                />
              ))}
            </div>
            {paymentMethods.length === 0 && (
              <p className="mt-1 text-xs text-red-500">Select at least one payment method.</p>
            )}
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-pitch-black">Date & time</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Time</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Duration (mins)
              </label>
              <input
                type="number"
                min={15}
                step={15}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3">
          {error && <p className="mr-auto text-sm text-red-500">{error}</p>}
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" size="lg" disabled={paymentMethods.length === 0 || minAge > maxAge || submitting}>
            {submitting ? "Posting…" : "Post session"}
          </Button>
        </div>
      </form>
    </div>
  );
}
