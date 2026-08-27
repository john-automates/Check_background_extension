"use client";

import Link from "next/link";

export function AppShell({
  title,
  eyebrow,
  actions,
  children,
}: {
  title: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto min-h-screen max-w-5xl px-4 pb-16 pt-6 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <Link href="/" className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
            Foul Card
          </Link>
          {eyebrow ? (
            <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted">{eyebrow}</p>
          ) : null}
          <h1 className="font-display text-3xl uppercase tracking-wide text-chalk sm:text-4xl">
            {title}
          </h1>
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </header>
      {children}
    </div>
  );
}

export function PrimaryButton({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`min-h-11 rounded-md bg-flag px-4 text-sm font-bold uppercase tracking-wide text-turf disabled:cursor-not-allowed disabled:opacity-40 ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`min-h-11 rounded-md border border-white/15 px-4 text-sm font-semibold uppercase tracking-wide text-chalk hover:border-gold/50 ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}
