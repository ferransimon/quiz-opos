import type { Attempt, Mode, Question, QuizItem } from "./types";

export type Rng = () => number;

export function shuffle<T>(arr: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function toItem(question: Question, rng: Rng = Math.random, keepOrder = false): QuizItem {
  const order = question.options.map((_, i) => i);
  return { question, order: keepOrder ? order : shuffle(order, rng) };
}

/** Estat per pregunta a partir de l'historial: darrera resposta i ratxa d'encerts consecutius. */
export function questionState(attempts: readonly Attempt[]) {
  const state = new Map<string, { last: boolean; streak: number; wrong: number; seen: number; lastTs: number }>();
  for (const a of [...attempts].sort((x, y) => x.ts - y.ts)) {
    if (a.c === null) continue; // en blanc no compta
    const s = state.get(a.q) ?? { last: a.ok, streak: 0, wrong: 0, seen: 0, lastTs: 0 };
    s.last = a.ok;
    s.streak = a.ok ? s.streak + 1 : 0;
    if (!a.ok) s.wrong += 1;
    s.seen += 1;
    s.lastTs = a.ts;
    state.set(a.q, s);
  }
  return state;
}

/**
 * Prioritat de repàs (més alt = abans): primer les mal respostes, després les no vistes,
 * després les que menys ratxa tenen (repàs espaiat simple tipus Leitner de 3 caixes).
 */
function priority(q: Question, st: ReturnType<typeof questionState>, rng: Rng) {
  const s = st.get(q.id);
  const jitter = rng() * 0.5;
  if (!s) return 2 + jitter; // nova
  if (!s.last) return 3 + Math.min(s.wrong, 3) * 0.2 + jitter; // última errada
  return 1 - Math.min(s.streak, 3) * 0.3 + jitter; // domini creixent → més baix
}

export interface BuildOptions {
  mode: Mode;
  bank: readonly Question[];
  attempts: readonly Attempt[];
  size: number;
  topicId?: string;
  rng?: Rng;
}

export function buildSession({ mode, bank, attempts, size, topicId, rng = Math.random }: BuildOptions): QuizItem[] {
  const st = questionState(attempts);
  let pool = [...bank];
  if ((mode === "tema" || mode === "errors") && topicId) pool = pool.filter((q) => q.topicId === topicId);
  if (mode === "errors") pool = pool.filter((q) => st.get(q.id)?.last === false);

  // Ordenem per prioritat (amb soroll) i agafem les primeres; després barregem l'ordre final.
  const picked = pool
    .map((q) => ({ q, p: priority(q, st, rng) }))
    .sort((a, b) => b.p - a.p)
    .slice(0, size === Infinity ? pool.length : size)
    .map((x) => x.q);
  return shuffle(picked, rng).map((q) => toItem(q, rng));
}

/** Simulacre amb l'ordre oficial del Model A de l'examen 81/25 (sense anul·lades ni imatges). */
export function buildOfficialExam(all: readonly Question[], rng: Rng = Math.random): QuizItem[] {
  return all
    .map((q) => ({ q, n: q.sources.find((s) => s.model === "A")?.number ?? 999 }))
    .filter(({ q, n }) => !q.annulled && !q.needsImage && q.correct !== null && n <= 95)
    .sort((a, b) => a.n - b.n)
    .map(({ q }) => toItem(q, rng, true));
}

/** Simulacre aleatori: totes les preguntes practicables, ordre i opcions barrejats. */
export function buildRandomExam(bank: readonly Question[], rng: Rng = Math.random): QuizItem[] {
  return shuffle(bank, rng).map((q) => toItem(q, rng));
}

/** Nota d'un simulacre. La penalització real de la 81/26 no s'ha pogut verificar → es mostren totes dues. */
export function scoreExam(correct: number, wrong: number, total: number) {
  const plain = total ? (correct / total) * 10 : 0;
  const penalised = total ? (Math.max(0, correct - wrong / 3) / total) * 10 : 0;
  return { plain, penalised };
}
