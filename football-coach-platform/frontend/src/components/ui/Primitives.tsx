import type { ButtonHTMLAttributes, ReactNode } from "react";

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "dark";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

const buttonVariants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-sky-500 text-white hover:bg-sky-600 active:bg-sky-700",
  secondary: "bg-white text-slate-800 border border-slate-200 hover:border-sky-400 hover:text-sky-600",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100",
  dark: "bg-pitch-black text-white hover:bg-slate-800",
};

const buttonSizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({ variant = "primary", size = "md", className = "", children, ...rest }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Badge / Pill — used for positions, attributes, payment methods etc.
// ---------------------------------------------------------------------------

interface BadgeProps {
  children: ReactNode;
  tone?: "sky" | "slate" | "dark" | "outline";
  className?: string;
}

const badgeTones: Record<NonNullable<BadgeProps["tone"]>, string> = {
  sky: "bg-sky-100 text-sky-700",
  slate: "bg-slate-100 text-slate-700",
  dark: "bg-pitch-black text-white",
  outline: "border border-slate-300 text-slate-600",
};

export function Badge({ children, tone = "slate", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${badgeTones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Toggle pill — used for multi-select filter groups (positions, attributes...)
// ---------------------------------------------------------------------------

interface TogglePillProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export function TogglePill({ label, active, onClick }: TogglePillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "border-sky-500 bg-sky-500 text-white"
          : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-600"
      }`}
    >
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {children}
    </div>
  );
}
