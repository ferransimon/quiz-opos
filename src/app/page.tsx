"use client";

import Link from "next/link";
import { RecommendationCard } from "@/components/RecommendationCard";
import { BANK } from "@/data/bank";
import { TEMARI_SOURCE } from "@/data/topics";
import { dayStreak } from "@/lib/stats";
import { useDerived } from "@/lib/useDerived";
import { useProgress } from "@/lib/useProgress";

export default function Home() {
  const { ready, attempts, settings } = useProgress();
  const { ov, recs, pendingErrors } = useDerived(attempts);
  const streak = ready ? dayStreak(attempts) : 0;
  const top = recs[0];

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold leading-tight">Hola, futur bomber/a! 👋</h1>
          <p className="text-muted">Practica una mica cada dia: és el que més funciona.</p>
        </div>
        {streak > 0 && (
          <span className="shrink-0 rounded-2xl bg-butter-200 px-3 py-1.5 text-sm font-extrabold text-butter-700" title="Dies seguits practicant">
            🔥 {streak} {streak === 1 ? "dia" : "dies"}
          </span>
        )}
      </header>

      <Link
        href="/quiz?mode=rapid"
        className="block rounded-[2rem] bg-gradient-to-br from-lav-200 via-sky-200 to-mint-200 p-6 shadow-[0_4px_0_0_var(--color-lav-400)] transition active:translate-y-0.5 active:shadow-none"
      >
        <p className="text-sm font-extrabold uppercase tracking-wide text-lav-700">Un sol toc</p>
        <p className="mt-1 text-3xl font-extrabold text-ink">Comença ara</p>
        <p className="mt-1 text-ink/80">
          {settings.sessionSize} preguntes barrejades, triades segons el que més et convé repassar.
        </p>
        <span className="btn-primary mt-4 w-full sm:w-auto">▶ Començar sessió</span>
      </Link>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link href="/quiz?mode=errors" className="card flex min-h-24 flex-col justify-center bg-rose-100 hover:bg-rose-200">
          <span aria-hidden className="text-2xl">🔁</span>
          <span className="font-extrabold text-rose-700">Repàs de fallades</span>
          <span className="text-sm text-muted">{pendingErrors > 0 ? `${pendingErrors} pendents` : "Cap pendent"}</span>
        </Link>
        <Link href="/simulacre" className="card flex min-h-24 flex-col justify-center bg-peach-100 hover:bg-peach-200">
          <span aria-hidden className="text-2xl">⏱️</span>
          <span className="font-extrabold text-peach-700">Simulacre d&apos;examen</span>
          <span className="text-sm text-muted">Amb temps i nota</span>
        </Link>
        <Link href="/temes" className="card flex min-h-24 flex-col justify-center bg-sky-100 hover:bg-sky-200">
          <span aria-hidden className="text-2xl">📚</span>
          <span className="font-extrabold text-sky-700">Per temes</span>
          <span className="text-sm text-muted">Tot el temari 81/26</span>
        </Link>
      </div>

      {ready && top && (
        <section aria-labelledby="rec-h" className="space-y-2">
          <h2 id="rec-h" className="text-lg font-extrabold">Què et recomano ara</h2>
          <RecommendationCard rec={top} />
          {recs.length > 1 && (
            <Link href="/estadistiques" className="inline-block text-sm font-bold text-lav-700 underline">
              Veure totes les recomanacions i estadístiques
            </Link>
          )}
        </section>
      )}

      {ready && ov.answers > 0 && (
        <section className="grid grid-cols-3 gap-3 text-center" aria-label="Resum">
          <Stat label="Respostes" value={String(ov.answers)} />
          <Stat label="Encert" value={ov.accuracy !== null ? `${Math.round(ov.accuracy * 100)}%` : "–"} />
          <Stat label="Cobertura" value={`${Math.round(ov.coverage * 100)}%`} />
        </section>
      )}

      <aside className="rounded-2xl bg-lav-100 p-4 text-sm text-lav-700">
        <p>
          <strong>Temari vigent:</strong> convocatòria {TEMARI_SOURCE.convocatoria} (34 temes), actualitzat a{" "}
          {TEMARI_SOURCE.checked}. Les preguntes són les {BANK.length} oficials practicables de l&apos;examen anterior (81/25).
        </p>
      </aside>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card !p-3">
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-xs font-bold text-muted">{label}</p>
    </div>
  );
}
