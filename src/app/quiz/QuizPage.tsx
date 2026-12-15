"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { QuizRunner } from "@/components/QuizRunner";
import { BANK } from "@/data/bank";
import { TOPIC_BY_ID } from "@/data/topics";
import { buildSession } from "@/lib/quiz";
import { useProgress } from "@/lib/useProgress";
import type { Attempt, Mode, Settings } from "@/lib/types";

/** /quiz?mode=rapid|tema|errors[&topic=T11][&n=5|10|20|all] */
export function QuizPage() {
  const params = useSearchParams();
  const [round, setRound] = useState(0);
  const qs = params.toString();
  // La clau remunta amb dades fresques (la sessió anterior ja s'ha guardat) en repetir o canviar de mode.
  return <QuizLoader key={`${qs}#${round}`} qs={qs} onRestart={() => setRound((r) => r + 1)} />;
}

function QuizLoader({ qs, onRestart }: { qs: string; onRestart: () => void }) {
  const { ready, attempts, settings } = useProgress();
  if (!ready) return <p className="py-10 text-center text-muted">Carregant…</p>;
  return <Session qs={qs} attempts={attempts} settings={settings} onRestart={onRestart} />;
}

function Session({ qs, attempts, settings, onRestart }: { qs: string; attempts: Attempt[]; settings: Settings; onRestart: () => void }) {
  const p = new URLSearchParams(qs);
  const mode: Mode = (["rapid", "tema", "errors"] as const).find((m) => m === p.get("mode")) ?? "rapid";
  const topicId = p.get("topic") ?? undefined;
  const n = p.get("n");
  const size = n === "all" ? Infinity : Number(n) > 0 ? Number(n) : settings.sessionSize;
  // useState inicialitzador: la sessió es construeix una sola vegada en muntar.
  const [items] = useState(() => buildSession({ mode, bank: BANK, attempts, size, topicId: mode === "tema" || mode === "errors" ? topicId : undefined }));
  const title = mode === "tema" && topicId ? TOPIC_BY_ID[topicId]?.short : mode === "errors" ? "Repàs de fallades" : undefined;

  if (items.length === 0 && mode === "errors") {
    return (
      <div className="card text-center">
        <p className="text-4xl" aria-hidden>🎯</p>
        <p className="mt-2 text-lg font-extrabold">No tens fallades pendents</p>
        <p className="text-muted">Quan falis una pregunta apareixerà aquí per repassar-la.</p>
        <Link href="/quiz?mode=rapid" className="btn-primary mt-4">Sessió ràpida</Link>
      </div>
    );
  }
  return <QuizRunner items={items} mode={mode} topicId={topicId} title={title} onRestart={onRestart} />;
}
