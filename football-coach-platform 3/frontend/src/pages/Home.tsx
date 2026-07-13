import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowRight, MapPin, MessageCircle, Search, ShieldCheck } from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import { CoachCard } from "../components/coach/CoachCard";
import { Button } from "../components/ui/Primitives";
import { LOCATIONS, type Location } from "../types";

export default function Home() {
  const navigate = useNavigate();
  const { coachProfiles } = useAppData();
  const [location, setLocation] = useState<Location | "">("");

  const featured = [...coachProfiles].sort((a, b) => b.rating - a.rating).slice(0, 3);

  const handleSearch = () => {
    navigate(location ? `/coaches?location=${encodeURIComponent(location)}` : "/coaches");
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-pitch-black pitch-texture">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div className="flex flex-col justify-center">
            <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-400">
              <ShieldCheck size={13} /> Licensed coaches across NZ
            </span>
            <h1 className="font-display text-5xl font-black leading-[0.95] tracking-tight text-white sm:text-6xl">
              Find your next
              <br />
              <span className="text-sky-400">football coach.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-slate-400">
              Book 1-on-1 or group sessions with vetted coaches, filtered by position, attribute,
              and your local park.
            </p>

            <div className="mt-8 flex max-w-md flex-col gap-3 rounded-2xl bg-white p-3 sm:flex-row">
              <div className="flex flex-1 items-center gap-2 px-2">
                <MapPin size={18} className="text-slate-400" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value as Location)}
                  className="w-full bg-transparent py-2 text-sm text-slate-700 outline-none"
                >
                  <option value="">Any location</option>
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={handleSearch} className="sm:w-auto">
                <Search size={16} /> Find coaches
              </Button>
            </div>

            <div className="mt-8 flex gap-8 font-mono text-sm text-slate-500">
              <div>
                <p className="text-2xl font-bold text-white">{coachProfiles.length}+</p>
                <p>Coaches</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{LOCATIONS.length}</p>
                <p>Regions</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">5</p>
                <p>Attributes tracked</p>
              </div>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute inset-0 rounded-3xl border border-white/10" />
            <div className="grid h-full grid-cols-2 gap-4 p-6">
              {featured.slice(0, 2).map((c) => (
                <img
                  key={c.id}
                  src={c.photoUrl}
                  alt={c.name}
                  className="h-full w-full rounded-2xl object-cover"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-extrabold text-pitch-black">How it works</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: Search,
              title: "Search by position & attribute",
              body: "Filter coaches and sessions by location, position, and the specific attribute you want to develop — Pace, Finishing, Passing, Ball Control, or Defending.",
            },
            {
              icon: MessageCircle,
              title: "Message the coach directly",
              body: "Ask questions and confirm details in a clear, dedicated chat before you commit to a session.",
            },
            {
              icon: ShieldCheck,
              title: "Pay your way",
              body: "Sessions are priced hourly or as a fixed rate. Pay directly by bank transfer or cash — no middleman fees.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-sky-100 text-sky-600">
                <Icon size={20} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-pitch-black">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-500">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured coaches */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-3xl font-extrabold text-pitch-black">Top-rated coaches</h2>
          <button
            onClick={() => navigate("/coaches")}
            className="flex items-center gap-1 text-sm font-semibold text-sky-600 hover:text-sky-700"
          >
            View all <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((coach) => (
            <CoachCard key={coach.id} coach={coach} />
          ))}
        </div>
      </section>
    </div>
  );
}
