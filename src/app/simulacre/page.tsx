"use client";

import { useState } from "react";
import { QuizRunner } from "@/components/QuizRunner";
import { ALL_QUESTIONS, BANK } from "@/data/bank";
import { buildOfficialExam, buildRandomExam } from "@/lib/quiz";
import { useProgress } from "@/lib/useProgress";
import type { QuizItem } from "@/lib/types";

type Kind = "oficial" | "aleatori";

export default function SimulacrePage() {
  const { ready, settings, updateSettings } = useProgress();
  const [run, setRun] = useState<null | { kind: Kind; items: QuizItem[]; round: number }>(null);

  const start = (kind: Kind, round = 0) =>
    setRun({ kind, round, items: kind === "oficial" ? buildOfficialExam(ALL_QUESTIONS) : buildRandomExam(BANK) });

  if (run) {
    return (
      <QuizRunner
        key={run.round}
        items={run.items}
        mode="simulacre"
        examMinutes={settings.examMinutes}
        title="Simulacre"
        onRestart={() => start(run.kind, run.round + 1)}
      />
    );
  }

  const official = buildOfficialExam(ALL_QUESTIONS).length;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold">Simulacre d&apos;examen</h1>
        <p className="text-muted">Sense ajudes ni feedback fins al final, amb compte enrere. Com el dia de la prova.</p>
      </header>

      <button type="button" disabled={!ready} onClick={() => start("oficial")} className="card w-full bg-peach-100 text-left transition hover:bg-peach-200 active:scale-[0.99]">
        <span className="text-xs font-extrabold uppercase tracking-wide text-peach-700">Recomanat</span>
        <span className="mt-1 block text-xl font-extrabold text-peach-700">Examen oficial 81/25 (Model A)</span>
        <span className="mt-1 block text-ink/80">
          {official} preguntes en l&apos;ordre real de la prova (sense anul·lades ni la pregunta amb mapa).
        </span>
      </button>

      <button type="button" disabled={!ready} onClick={() => start("aleatori")} className="card w-full bg-sky-100 text-left transition hover:bg-sky-200 active:scale-[0.99]">
        <span className="mt-1 block text-xl font-extrabold text-sky-700">Simulacre aleatori</span>
        <span className="mt-1 block text-ink/80">Totes les {BANK.length} preguntes amb l&apos;ordre i les opcions barrejats.</span>
      </button>

      <section className="card space-y-3" aria-labelledby="temps">
        <h2 id="temps" className="font-extrabold">Temps disponible</h2>
        <div className="flex items-center gap-3">
          <input
            id="minuts"
            type="range"
            min={30}
            max={150}
            step={5}
            value={settings.examMinutes}
            onChange={(e) => void updateSettings({ ...settings, examMinutes: Number(e.target.value) })}
            className="h-10 flex-1 accent-lav-700"
            aria-labelledby="temps"
            aria-valuetext={`${settings.examMinutes} minuts`}
          />
          <output htmlFor="minuts" className="w-20 text-right font-extrabold tabular-nums">{settings.examMinutes} min</output>
        </div>
        <p className="text-xs text-muted">
          La durada oficial de la 1a prova de la convocatòria 81/26 no s&apos;ha pogut verificar: ajusta-ho si cal.
          La nota es mostra amb i sense penalització per errors.
        </p>
      </section>
    </div>
  );
}
