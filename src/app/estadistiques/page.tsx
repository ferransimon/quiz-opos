"use client";

import Link from "next/link";
import { RecommendationCard } from "@/components/RecommendationCard";
import { BANK, QUESTION_BY_ID } from "@/data/bank";
import { GROUPS, TOPIC_BY_ID, TOPICS } from "@/data/topics";
import { dailySeries, dayStreak, hardestQuestions } from "@/lib/stats";
import { useDerived } from "@/lib/useDerived";
import { useProgress } from "@/lib/useProgress";

const pct = (x: number | null) => (x === null ? "–" : `${Math.round(x * 100)}%`);

export default function EstadistiquesPage() {
  const { ready, attempts, sessions } = useProgress();
  const { stats, ov, recs } = useDerived(attempts);

  if (ready && ov.answers === 0) {
    return (
      <div className="card mt-6 text-center">
        <p className="text-5xl" aria-hidden>📈</p>
        <h1 className="mt-2 text-xl font-extrabold">Encara no hi ha estadístiques</h1>
        <p className="text-muted">Fes la teva primera sessió i aquí veuràs el progrés i què reforçar.</p>
        <Link href="/quiz?mode=rapid" className="btn-primary mt-4">Començar ara</Link>
      </div>
    );
  }

  const series = dailySeries(attempts, 14);
  const hardest = hardestQuestions(attempts, 5);
  const withData = stats.filter((s) => s.bankSize > 0).sort((a, b) => (a.accuracy ?? 2) - (b.accuracy ?? 2));
  const lastSessions = [...sessions].sort((a, b) => b.ts - a.ts).slice(0, 5);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">El teu progrés</h1>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Resum">
        <Kpi label="Encert global" value={pct(ov.accuracy)} tone="bg-mint-100 text-mint-700" />
        <Kpi label="Respostes" value={String(ov.answers)} tone="bg-sky-100 text-sky-700" />
        <Kpi label="Cobertura" value={`${ov.seen}/${BANK.length}`} tone="bg-lav-100 text-lav-700" />
        <Kpi label="Ratxa" value={`${dayStreak(attempts)} d`} tone="bg-butter-100 text-butter-700" />
      </section>

      <section aria-labelledby="rec" className="space-y-3">
        <h2 id="rec" className="text-lg font-extrabold">Què reforçar</h2>
        {recs.slice(0, 6).map((r) => <RecommendationCard key={r.id} rec={r} />)}
      </section>

      <section aria-labelledby="per-tema" className="card space-y-3">
        <h2 id="per-tema" className="text-lg font-extrabold">Encert per tema</h2>
        <ul className="space-y-2">
          {withData.map((s) => {
            const t = TOPIC_BY_ID[s.topicId];
            const g = GROUPS[t.group];
            const v = s.accuracy;
            return (
              <li key={s.topicId}>
                <Link href={`/temes/${s.topicId}/`} className="grid min-h-11 grid-cols-[7.5rem_1fr_3rem] items-center gap-2 sm:grid-cols-[11rem_1fr_3rem]">
                  <span className="truncate text-sm font-bold" title={t.title}>{t.number ? `T${t.number} ` : ""}{t.short}</span>
                  <span className="h-4 overflow-hidden rounded-full bg-lav-100" role="img" aria-label={`${t.short}: ${pct(v)} d'encert en ${s.answers} respostes`}>
                    <span className="block h-full rounded-full" style={{ width: `${(v ?? 0) * 100}%`, background: v !== null && v < 0.6 ? "#eda0b4" : g.ring }} />
                  </span>
                  <span className="text-right text-sm font-extrabold tabular-nums">{pct(v)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted">Les barres roses indiquen un encert inferior al 60%. Sense dades = encara no practicat.</p>
      </section>

      <section aria-labelledby="evolucio" className="card space-y-3">
        <h2 id="evolucio" className="text-lg font-extrabold">Últims 14 dies</h2>
        <div className="flex h-32 items-end gap-1" role="img" aria-label="Encert diari dels últims 14 dies">
          {series.map((d) => (
            <div key={d.day} className="flex h-full flex-1 flex-col justify-end" title={`${d.day}: ${d.n} respostes, ${pct(d.accuracy)}`}>
              <div
                className="rounded-t-lg"
                style={{ height: d.accuracy === null ? "4px" : `${Math.max(6, d.accuracy * 100)}%`, background: d.accuracy === null ? "#ece6f3" : "#b9a5e6" }}
              />
            </div>
          ))}
        </div>
        <p className="text-xs text-muted">Alçada = % d&apos;encert de cada dia (gris = sense activitat).</p>
      </section>

      {hardest.length > 0 && (
        <section aria-labelledby="dificils" className="card space-y-3">
          <h2 id="dificils" className="text-lg font-extrabold">Preguntes que més falles</h2>
          <ol className="space-y-2">
            {hardest.map((h) => {
              const q = QUESTION_BY_ID[h.id];
              return (
                <li key={h.id} className="rounded-2xl bg-rose-100 p-3 text-sm">
                  <p className="font-bold">{q.stem}</p>
                  <p className="mt-1 text-rose-700">{h.wrong} {h.wrong === 1 ? "error" : "errors"} en {h.seen} intents · Correcta: {q.options[q.correct!]}</p>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {lastSessions.length > 0 && (
        <section aria-labelledby="sessions" className="card space-y-2">
          <h2 id="sessions" className="text-lg font-extrabold">Últimes sessions</h2>
          <ul className="divide-y divide-line">
            {lastSessions.map((s) => (
              <li key={s.ts} className="flex items-center justify-between py-2 text-sm">
                <span>
                  {new Date(s.ts).toLocaleString("ca-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  {" · "}
                  {s.mode === "simulacre" ? "Simulacre" : s.mode === "errors" ? "Fallades" : s.mode === "tema" ? (TOPIC_BY_ID[s.topicId ?? ""]?.short ?? "Tema") : "Ràpida"}
                </span>
                <strong>{s.correct}/{s.total}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-center text-sm text-muted">
        <Link href="/configuracio" className="underline">Exportar, importar o esborrar les dades</Link> · {TOPICS.length} temes
      </p>
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className={`rounded-3xl p-4 ${tone}`}>
      <p className="text-3xl font-extrabold tabular-nums">{value}</p>
      <p className="text-xs font-bold opacity-80">{label}</p>
    </div>
  );
}
