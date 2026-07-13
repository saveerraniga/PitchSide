import { NavLink, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, MessageCircle, User as UserIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Primitives";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-semibold transition-colors ${
    isActive ? "text-sky-600" : "text-slate-500 hover:text-slate-900"
  }`;

export function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <NavLink to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-pitch-black font-display text-lg font-extrabold text-sky-400">
              P
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tight text-pitch-black">
              PitchSide
            </span>
          </NavLink>
          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to="/coaches" className={navLinkClass}>
              Find Coaches
            </NavLink>
            <NavLink to="/sessions" className={navLinkClass}>
              Browse Sessions
            </NavLink>
            {currentUser?.role === "coach" && (
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {currentUser && (
            <button
              onClick={() => navigate("/messages")}
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-sky-600"
              aria-label="Messages"
            >
              <MessageCircle size={20} />
            </button>
          )}

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-3 hover:border-sky-300"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-slate-500">
                <UserIcon size={16} />
              </span>
              <span className="max-w-[110px] truncate text-sm font-semibold text-slate-700">
                {currentUser ? currentUser.name.split(" ")[0] : "Guest"}
              </span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                {currentUser ? (
                  <>
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="text-sm font-semibold text-slate-800">{currentUser.name}</p>
                      <p className="text-xs capitalize text-slate-400">
                        {currentUser.role === "coach"
                          ? "Coach"
                          : currentUser.role === "parent"
                            ? "Parent"
                            : "Athlete"} account
                      </p>
                    </div>
                    {currentUser.role === "coach" && (
                      <button
                        className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50"
                        onClick={() => {
                          setMenuOpen(false);
                          navigate("/dashboard");
                        }}
                      >
                        My dashboard
                      </button>
                    )}
                    <button
                      className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/messages");
                      }}
                    >
                      Messages
                    </button>
                    <button
                      className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-500 hover:bg-red-50"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                        navigate("/");
                      }}
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <div className="p-1">
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/login");
                      }}
                    >
                      Sign in
                    </Button>
                    <button
                      className="mt-1 w-full rounded-lg px-3 py-2 text-center text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-sky-600"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/signup");
                      }}
                    >
                      Create an account
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
