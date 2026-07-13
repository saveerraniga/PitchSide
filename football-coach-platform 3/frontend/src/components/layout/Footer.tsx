import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-pitch-black text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-sky-500 font-display text-lg font-extrabold text-white">
                P
              </span>
              <span className="font-display text-xl font-extrabold text-white">PitchSide</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate-400">
              Find qualified football coaches for private and group sessions, wherever you play.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Players</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/coaches" className="hover:text-sky-400">Find a coach</Link></li>
              <li><Link to="/sessions" className="hover:text-sky-400">Browse sessions</Link></li>
              <li><Link to="/signup" className="hover:text-sky-400">Create an account</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Coaches</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/signup" className="hover:text-sky-400">Create a coach profile</Link></li>
              <li><Link to="/dashboard" className="hover:text-sky-400">Coach dashboard</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Locations</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>Auckland</li>
              <li>Hamilton</li>
              <li>Christchurch</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-800 pt-6 text-xs text-slate-500">
          Built as a demo — payments are arranged directly between coach and player via bank transfer or cash.
        </div>
      </div>
    </footer>
  );
}
