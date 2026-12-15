"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Attempt, Mode, QuizItem, SessionRecord } from "@/lib/types";
import { saveSession } from "@/lib/storage";
import { scoreExam } from "@/lib/quiz";
import { TOPIC_BY_ID } from "@/data/topics";

const LETTERS = ["A", "B", "C", "D"];

interface Props {
  items: QuizItem[];
  mode: Mode;
  topicId?: string;
  /** Si hi és, mode examen: sense feedback fins al final i amb compte enrere. */
  examMinutes?: number;
  title?: string;
  /** Torna a començar una sessió equivalent (remunta el quiz amb dades noves). */
  onRestart: () => void;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

export function QuizRunner({ items, mode, topicId, examMinutes, title, onRestart }: Props) {
  const exam = examMinutes !== undefined;
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => items.map(() => null));
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState<null | { correct: number; wrong: number; blank: number; durationMs: number }>(null);
  const [leftSec, setLeftSec] = useState(exam ? examMinutes * 60 : 0);

  const startedAt = useRef(0);
  const itemStart = useRef(0);
  const spent = useRef<number[]>(items.map(() => 0));
  const saved = useRef(false);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    startedAt.current = itemStart.current = Date.now();
    // Mode concentració: amaga la navegació inferior mentre dura el quiz (vegeu globals.css).
    document.body.dataset.quiz = "1";
    return () => {
      delete document.body.dataset.quiz;
    };
  }, []);

  const item = items[idx];
  const q = item?.question;
  const pick = picks[idx];

  const finish = useCallback(
    async (early = false) => {
      if (saved.current) return;
      saved.current = true;
      spent.current[idx] += Date.now() - itemStart.current;
      const ts = Date.now();
      const list: Attempt[] = [];
      let correct = 0;
      let wrong = 0;
      let blank = 0;
      items.forEach((it, i) => {
        const p = picks[i];
        if (p === null) {
          blank++;
          if (exam) list.push({ q: it.question.id, t: it.question.topicId, ok: false, c: null, ms: spent.current[i], ts, mode });
          return;
        }
        const ok = p === it.question.correct;
        if (ok) correct++;
        else wrong++;
        list.push({ q: it.question.id, t: it.question.topicId, ok, c: p, ms: spent.current[i], ts, mode });
      });
      const durationMs = ts - startedAt.current;
      const session: SessionRecord = { ts, mode, topicId, total: items.length - (early && !exam ? blank : 0), correct, durationMs };
      if (list.length) await saveSession(list, session);
      setDone({ correct, wrong, blank, durationMs });
    },
    [exam, idx, items, mode, picks, topicId],
  );

  // Compte enrere de l'examen.
  useEffect(() => {
    if (!exam || done) return;
    const end = startedAt.current + examMinutes * 60_000;
    const id = setInterval(() => {
      const left = Math.round((end - Date.now()) / 1000);
      setLeftSec(left);
      if (left <= 0) void finish();
    }, 1000);
    return () => clearInterval(id);
  }, [exam, examMinutes, done, finish]);

  const choose = useCallback(
    (position: number) => {
      if (done || !item) return;
      if (!exam && revealed) return;
      const original = item.order[position];
      setPicks((p) => p.map((v, i) => (i === idx ? original : v)));
      if (!exam) setRevealed(true);
    },
    [done, exam, idx, item, revealed],
  );

  const go = useCallback(
    (to: number) => {
      spent.current[idx] += Date.now() - itemStart.current;
      itemStart.current = Date.now();
      setIdx(to);
      setRevealed(false);
    },
    [idx],
  );

  const next = useCallback(() => {
    if (idx + 1 < items.length) go(idx + 1);
    else void finish();
  }, [finish, go, idx, items.length]);

  useEffect(() => {
    if (revealed) nextRef.current?.focus();
  }, [revealed]);

  // Teclat: 1–4 / A–D trien; Enter, fletxa dreta = següent; fletxa esquerra = anterior (examen).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || done) return;
      const k = e.key.toLowerCase();
      const pos = "1234".indexOf(k) >= 0 ? "1234".indexOf(k) : "abcd".indexOf(k);
      if (k.length === 1 && pos >= 0) choose(pos);
      else if (k === "arrowright" && (exam || revealed)) next();
      else if (k === "arrowleft" && exam && idx > 0) go(idx - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, done, exam, go, idx, next, revealed]);

  const answeredCount = picks.filter((p) => p !== null).length;

  if (items.length === 0) {
    return (
      <div className="card text-center">
        <p className="text-lg font-bold">No hi ha preguntes per mostrar</p>
        <p className="mt-1 text-muted">Prova amb un altre tema o torna a l&apos;inici.</p>
        <Link href="/" className="btn-primary mt-4">Tornar a l&apos;inici</Link>
      </div>
    );
  }

  if (done) {
    return <Results items={items} picks={picks} done={done} exam={exam} onRestart={onRestart} title={title} />;
  }

  const topic = TOPIC_BY_ID[q.topicId];
  const source = q.sources.find((s) => s.model === "A") ?? q.sources[0];
  const lowTime = exam && leftSec <= 300;

  return (
    <section aria-label={title ?? "Quiz"} className="space-y-4 pb-24">
      <header className="flex items-center gap-3">
        <button
          type="button"
          className="btn-ghost !min-h-11 !px-3"
          onClick={() => {
            if (answeredCount === 0 || window.confirm(exam ? "Vols abandonar el simulacre? Es perdrà el progrés." : "Vols acabar la sessió ara? Es guardaran les respostes que has donat.")) {
              if (exam || answeredCount === 0) window.history.back();
              else void finish(true);
            }
          }}
          aria-label="Sortir"
        >
          ✕
        </button>
        <div className="flex-1">
          <div
            className="h-3 overflow-hidden rounded-full bg-lav-100"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={items.length}
            aria-valuenow={idx + 1}
            aria-label="Progrés"
          >
            <div className="h-full rounded-full bg-lav-400 transition-[width] duration-300" style={{ width: `${((idx + (revealed ? 1 : 0)) / items.length) * 100}%` }} />
          </div>
        </div>
        <span className="text-sm font-bold tabular-nums text-muted">{idx + 1}/{items.length}</span>
        {exam && (
          <span
            className={`rounded-xl px-2.5 py-1 text-sm font-extrabold tabular-nums ${lowTime ? "bg-rose-200 text-rose-700" : "bg-sky-200 text-sky-700"}`}
            role="timer"
            aria-label={`Temps restant ${fmt(leftSec)}`}
          >
            ⏱ {fmt(leftSec)}
          </span>
        )}
      </header>

      <article className="card space-y-4" aria-labelledby="enunciat">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          {topic?.number ? `Tema ${topic.number} · ${topic.short}` : topic?.short}
        </p>
        <h1 id="enunciat" className="text-xl font-bold leading-snug">{q.stem}</h1>

        <ul className="space-y-3" role="list">
          {item.order.map((orig, pos) => {
            const chosen = pick === orig;
            const isCorrect = orig === q.correct;
            let style = "border-line bg-paper hover:bg-lav-100";
            let mark = "";
            if (exam && chosen) style = "border-lav-400 bg-lav-200";
            if (!exam && revealed) {
              if (isCorrect) { style = "border-mint-400 bg-mint-200"; mark = "✓ Correcta"; }
              else if (chosen) { style = "border-rose-400 bg-rose-200"; mark = "✕ La teva resposta"; }
              else style = "border-line bg-paper opacity-60";
            }
            return (
              <li key={orig}>
                <button
                  type="button"
                  onClick={() => choose(pos)}
                  disabled={!exam && revealed}
                  aria-pressed={chosen}
                  className={`flex min-h-14 w-full items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left transition active:scale-[0.99] ${style}`}
                >
                  <span aria-hidden className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/80 text-sm font-extrabold ring-1 ring-line">
                    {LETTERS[pos]}
                  </span>
                  <span className="flex-1">
                    {q.options[orig]}
                    {mark && <span className="mt-1 block text-sm font-extrabold">{mark}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {!exam && revealed && (
          <div role="status" aria-live="polite" className={`rounded-2xl p-4 ${pick === q.correct ? "bg-mint-100 text-mint-700" : "bg-peach-100 text-peach-700"}`}>
            <p className="font-extrabold">{pick === q.correct ? "Molt bé! 🎉" : "Gairebé! Fixa't en la resposta correcta"}</p>
            <p className="mt-1 text-sm">
              Resposta oficial: <strong>{q.options[q.correct!]}</strong>
            </p>
            {topic?.manual && <p className="mt-1 text-xs opacity-80">Repassa: {topic.manual}</p>}
          </div>
        )}
        <p className="text-xs text-muted">
          Font: examen oficial {source.exam}, pregunta {source.number}
        </p>
      </article>

      <footer className="sticky bottom-3 flex gap-3">
        {exam && (
          <button type="button" className="btn-ghost" onClick={() => go(idx - 1)} disabled={idx === 0}>
            ← Anterior
          </button>
        )}
        {exam ? (
          idx + 1 < items.length ? (
            <button type="button" className="btn-primary flex-1" onClick={next}>
              {pick === null ? "Saltar →" : "Següent →"}
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary flex-1"
              onClick={() => {
                const blank = items.length - answeredCount;
                if (blank === 0 || window.confirm(`Tens ${blank} preguntes sense respondre. Vols entregar igualment?`)) void finish();
              }}
            >
              Entregar simulacre
            </button>
          )
        ) : (
          <button ref={nextRef} type="button" className="btn-primary flex-1" onClick={next} disabled={!revealed}>
            {idx + 1 < items.length ? "Següent →" : "Veure resultats"}
          </button>
        )}
      </footer>
      <p className="hidden text-center text-xs text-muted md:block">
        Drecera: tecles 1–4 (o A–D) per triar, → per continuar.
      </p>
    </section>
  );
}

function Results({
  items, picks, done, exam, onRestart, title,
}: {
  items: QuizItem[];
  picks: (number | null)[];
  done: { correct: number; wrong: number; blank: number; durationMs: number };
  exam: boolean;
  onRestart: () => void;
  title?: string;
}) {
  const answered = done.correct + done.wrong;
  const total = exam ? items.length : answered;
  const ratio = total ? done.correct / total : 0;
  const score = useMemo(() => scoreExam(done.correct, done.wrong, items.length), [done, items.length]);
  const failures = items
    .map((it, i) => ({ it, p: picks[i] }))
    .filter(({ it, p }) => (exam ? p !== it.question.correct : p !== null && p !== it.question.correct));
  const emoji = ratio >= 0.8 ? "🌟" : ratio >= 0.6 ? "👏" : "💪";
  const msg = ratio >= 0.8 ? "Excel·lent!" : ratio >= 0.6 ? "Bona feina!" : "Cada intent compta";

  return (
    <section className="space-y-4" aria-label="Resultats">
      <div className="card bg-gradient-to-br from-lav-100 to-mint-100 text-center">
        <p className="text-5xl" aria-hidden>{emoji}</p>
        <h1 className="mt-2 text-2xl font-extrabold">{title ? `${title}: ` : ""}{msg}</h1>
        <p className="mt-1 text-lg">
          <strong>{done.correct}</strong> de {total} correctes ({Math.round(ratio * 100)}%)
        </p>
        <p className="text-sm text-muted">Temps: {fmt(Math.round(done.durationMs / 1000))}</p>
        {exam && (
          <div className="mx-auto mt-3 max-w-sm rounded-2xl bg-white/70 p-3 text-left text-sm">
            <p>Correctes {done.correct} · Errors {done.wrong} · En blanc {done.blank}</p>
            <p className="mt-1">
              Nota sobre 10: <strong>{score.plain.toFixed(2)}</strong> sense penalització ·{" "}
              <strong>{score.penalised.toFixed(2)}</strong> si es penalitza −⅓ per error.
            </p>
            <p className="mt-1 text-xs text-muted">
              La penalització i la nota de tall de la convocatòria 81/26 no s&apos;han pogut verificar: valors orientatius.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onRestart} className="btn-primary flex-1">Repetir</button>
        {failures.length > 0 && <Link href="/quiz?mode=errors" className="btn-soft flex-1">Repàs de fallades</Link>}
        <Link href="/" className="btn-ghost flex-1">Inici</Link>
      </div>

      {failures.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-extrabold">Per repassar ({failures.length})</h2>
          {failures.map(({ it, p }) => (
            <article key={it.question.id} className="card space-y-2">
              <p className="font-bold">{it.question.stem}</p>
              {p !== null && <p className="rounded-xl bg-rose-100 p-2 text-sm text-rose-700">✕ Has respost: {it.question.options[p]}</p>}
              {p === null && <p className="rounded-xl bg-butter-100 p-2 text-sm text-butter-700">Sense resposta</p>}
              <p className="rounded-xl bg-mint-100 p-2 text-sm text-mint-700">✓ Correcta: {it.question.options[it.question.correct!]}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
