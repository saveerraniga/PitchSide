import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import { resizeImageToDataUrl } from "../utils/image";
import { Button, Card, TogglePill } from "../components/ui/Primitives";
import {
  LOCATIONS,
  LANGUAGES,
  COACHING_LICENSES,
  POSITIONS,
  ATTRIBUTES,
  type Location,
  type Position,
  type Attribute,
  type CareerEntry,
} from "../types";

function emptyEntry(): CareerEntry {
  return { id: `tmp-${Math.random().toString(36).slice(2)}`, club: "", roleOrLevel: "", startYear: new Date().getFullYear(), endYear: null };
}

function defaultDateOfBirth(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 30);
  return d.toISOString().slice(0, 10);
}

// Pure helper — no closure over component state, safe to keep at module level.
function updateEntry(
  list: CareerEntry[],
  setter: (v: CareerEntry[]) => void,
  id: string,
  patch: Partial<CareerEntry>
) {
  setter(list.map((e) => (e.id === id ? { ...e, ...patch } : e)));
}

// IMPORTANT: this must stay a top-level component, not one defined inside
// EditCoachProfile's function body. A component defined inside another
// component's render is recreated as a brand-new type on every render,
// which makes React unmount and remount it — and any input inside it loses
// focus after every keystroke. Keeping it top-level gives it a stable
// identity across re-renders.
function CareerHistoryEditor({
  title,
  list,
  setter,
}: {
  title: string;
  list: CareerEntry[];
  setter: (v: CareerEntry[]) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
        <button
          type="button"
          onClick={() => setter([...list, emptyEntry()])}
          className="flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700"
        >
          <Plus size={13} /> Add
        </button>
      </div>
      <div className="space-y-2">
        {list.map((entry) => (
          <div key={entry.id} className="grid grid-cols-[1fr_1fr_70px_70px_28px] items-center gap-2">
            <input
              value={entry.club}
              onChange={(e) => updateEntry(list, setter, entry.id, { club: e.target.value })}
              placeholder="Club name"
              className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm outline-none focus:border-sky-400"
            />
            <input
              value={entry.roleOrLevel}
              onChange={(e) => updateEntry(list, setter, entry.id, { roleOrLevel: e.target.value })}
              placeholder="Role / position"
              className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm outline-none focus:border-sky-400"
            />
            <input
              type="number"
              value={entry.startYear}
              onChange={(e) => updateEntry(list, setter, entry.id, { startYear: Number(e.target.value) })}
              placeholder="From"
              className="rounded-lg border border-slate-200 px-2 py-2 text-sm outline-none focus:border-sky-400"
            />
            <input
              type="number"
              value={entry.endYear ?? ""}
              onChange={(e) =>
                updateEntry(list, setter, entry.id, {
                  endYear: e.target.value ? Number(e.target.value) : null,
                })
              }
              placeholder="To"
              className="rounded-lg border border-slate-200 px-2 py-2 text-sm outline-none focus:border-sky-400"
            />
            <button
              type="button"
              onClick={() => setter(list.filter((e) => e.id !== entry.id))}
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500"
              aria-label="Remove entry"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function EditCoachProfile() {
  const { currentUser } = useAuth();
  const { getCoachByUserId, upsertCoachProfile } = useAppData();
  const navigate = useNavigate();

  const existing = currentUser ? getCoachByUserId(currentUser.id) : undefined;

  const [name, setName] = useState(existing?.name ?? currentUser?.name ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(existing?.dateOfBirth ?? defaultDateOfBirth());
  const [location, setLocation] = useState<Location>(existing?.location ?? "Auckland");
  const [bio, setBio] = useState(existing?.bio ?? "");
  const [photoUrl, setPhotoUrl] = useState(
    existing?.photoUrl ?? "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&h=400&fit=crop"
  );
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [languages, setLanguages] = useState<string[]>(existing?.languages ?? ["English"]);
  const [license, setLicense] = useState(existing?.coachingLicense ?? COACHING_LICENSES[0]);
  const [yearsPlaying, setYearsPlaying] = useState(existing?.yearsPlayingExperience ?? 5);
  const [yearsCoaching, setYearsCoaching] = useState(existing?.yearsCoachingExperience ?? 1);
  const [minAgeCoached, setMinAgeCoached] = useState(existing?.minAgeCoached ?? 8);
  const [maxAgeCoached, setMaxAgeCoached] = useState(existing?.maxAgeCoached ?? 18);
  const [positions, setPositions] = useState<Position[]>(existing?.positions ?? []);
  const [attributes, setAttributes] = useState<Attribute[]>(existing?.attributes ?? []);
  const [playingHistory, setPlayingHistory] = useState<CareerEntry[]>(
    existing?.playingCareerHistory ?? [emptyEntry()]
  );
  const [coachingHistory, setCoachingHistory] = useState<CareerEntry[]>(
    existing?.coachingCareerHistory ?? [emptyEntry()]
  );

  if (!currentUser) {
    navigate("/login");
    return null;
  }

  if (currentUser.role !== "coach") {
    navigate("/dashboard");
    return null;
  }

  const toggle = <T,>(list: T[], value: T, setter: (v: T[]) => void) =>
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const saved = await upsertCoachProfile({
        name,
        dateOfBirth,
        photoUrl,
        bio,
        location,
        languages,
        coachingLicense: license,
        yearsPlayingExperience: yearsPlaying,
        yearsCoachingExperience: yearsCoaching,
        minAgeCoached,
        maxAgeCoached,
        positions,
        attributes,
        playingCareerHistory: playingHistory.filter((h) => h.club.trim()),
        coachingCareerHistory: coachingHistory.filter((h) => h.club.trim()),
      });
      navigate(`/coaches/${saved.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your profile.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-extrabold text-pitch-black">
        {existing ? "Edit your coach profile" : "Create your coach profile"}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        This is what players and parents will see when they search for coaches.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-pitch-black">Basic info</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Full name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Date of birth
              </label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                max={new Date().toISOString().slice(0, 10)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
              <p className="mt-1 text-xs text-slate-400">
                Your displayed age updates automatically each year on your birthday.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Location
            </label>
            <div className="flex flex-wrap gap-2">
              {LOCATIONS.map((loc) => (
                <TogglePill key={loc} label={loc} active={location === loc} onClick={() => setLocation(loc)} />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Photo
            </label>
            <div className="flex items-center gap-4">
              <img
                src={photoUrl}
                alt="Preview"
                className="h-20 w-20 rounded-full border object-cover"
              />
              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:border-sky-400 hover:text-sky-600">
                  {photoUploading ? "Processing…" : "Choose photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={photoUploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = ""; // allow re-selecting the same file later
                      if (!file) return;
                      setPhotoError(null);
                      setPhotoUploading(true);
                      try {
                        const dataUrl = await resizeImageToDataUrl(file);
                        setPhotoUrl(dataUrl);
                      } catch (err) {
                        setPhotoError(err instanceof Error ? err.message : "Couldn't process that image.");
                      } finally {
                        setPhotoUploading(false);
                      }
                    }}
                  />
                </label>
                <p className="mt-1 text-xs text-slate-400">JPG or PNG, square photos work best.</p>
                {photoError && <p className="mt-1 text-xs text-red-500">{photoError}</p>}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              placeholder="Tell players and parents about your coaching style…"
            />
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-pitch-black">Credentials & experience</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Languages spoken
            </label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map((lang) => (
                <TogglePill
                  key={lang}
                  label={lang}
                  active={languages.includes(lang)}
                  onClick={() => toggle(languages, lang, setLanguages)}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Coaching licence
            </label>
            <select
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400 sm:w-72"
            >
              {COACHING_LICENSES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Years playing experience
              </label>
              <input
                type="number"
                min={0}
                value={yearsPlaying}
                onChange={(e) => setYearsPlaying(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Years coaching experience
              </label>
              <input
                type="number"
                min={0}
                value={yearsCoaching}
                onChange={(e) => setYearsCoaching(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Age range coached
            </label>
            <div className="flex items-center gap-3">
              <div>
                <input
                  type="number"
                  min={4}
                  max={80}
                  value={minAgeCoached}
                  onChange={(e) => setMinAgeCoached(Number(e.target.value))}
                  className="w-24 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                  aria-label="Minimum age coached"
                />
                <p className="mt-1 text-[11px] text-slate-400">Min age</p>
              </div>
              <span className="text-slate-400">–</span>
              <div>
                <input
                  type="number"
                  min={4}
                  max={80}
                  value={maxAgeCoached}
                  onChange={(e) => setMaxAgeCoached(Number(e.target.value))}
                  className="w-24 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                  aria-label="Maximum age coached"
                />
                <p className="mt-1 text-[11px] text-slate-400">Max age</p>
              </div>
            </div>
            {minAgeCoached > maxAgeCoached && (
              <p className="mt-1 text-xs text-red-500">Min age can't be greater than max age.</p>
            )}
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-pitch-black">Specialisation</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Positions
            </label>
            <div className="flex flex-wrap gap-2">
              {POSITIONS.map((p) => (
                <TogglePill
                  key={p}
                  label={p}
                  active={positions.includes(p)}
                  onClick={() => toggle(positions, p, setPositions)}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Attributes
            </label>
            <div className="flex flex-wrap gap-2">
              {ATTRIBUTES.map((a) => (
                <TogglePill
                  key={a}
                  label={a}
                  active={attributes.includes(a)}
                  onClick={() => toggle(attributes, a, setAttributes)}
                />
              ))}
            </div>
          </div>
        </Card>

        <Card className="space-y-6 p-6">
          <h2 className="font-display text-lg font-bold text-pitch-black">Career history</h2>
          <CareerHistoryEditor title="Playing career" list={playingHistory} setter={setPlayingHistory} />
          <CareerHistoryEditor title="Coaching career" list={coachingHistory} setter={setCoachingHistory} />
        </Card>

        <div className="flex items-center justify-end gap-3">
          {error && <p className="mr-auto text-sm text-red-500">{error}</p>}
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" size="lg" disabled={submitting || photoUploading || minAgeCoached > maxAgeCoached}>
            {submitting ? "Saving…" : existing ? "Save changes" : "Publish profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}
