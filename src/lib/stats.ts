import type { Attempt, Question, SessionRecord } from "./types";
import { questionState } from "./quiz";

const DAY = 24 * 60 * 60 * 1000;

export interface TopicStat {
  topicId: string;
  /** Preguntes practicables d'aquest tema al banc. */
  bankSize: number;
  /** Preguntes diferents ja respostes. */
  seen: number;
  answers: number;
  correct: number;
  accuracy: number | null;
  /** Encert dels últims 7 dies i dels 7 anteriors (null si no hi ha prou dades). */
  recent: { n: number; accuracy: number | null };
  previous: { n: number; accuracy: number | null };
  /** Preguntes la darrera resposta de les quals va ser errònia. */
  pendingErrors: number;
}

const acc = (c: number, n: number) => (n ? c / n : null);

/** Només comptem respostes contestades (les en blanc no entren a l'encert). */
const answered = (a: Attempt) => a.c !== null;

export function topicStats(topicIds: readonly string[], bank: readonly Question[], attempts: readonly Attempt[], now = Date.now()): TopicStat[] {
  const st = questionState(attempts);
  return topicIds.map((topicId) => {
    const qs = bank.filter((q) => q.topicId === topicId);
    const ids = new Set(qs.map((q) => q.id));
    const as = attempts.filter((a) => ids.has(a.q) && answered(a));
    const rec = as.filter((a) => a.ts > now - 7 * DAY);
    const prev = as.filter((a) => a.ts <= now - 7 * DAY && a.ts > now - 14 * DAY);
    return {
      topicId,
      bankSize: qs.length,
      seen: new Set(as.map((a) => a.q)).size,
      answers: as.length,
      correct: as.filter((a) => a.ok).length,
      accuracy: acc(as.filter((a) => a.ok).length, as.length),
      recent: { n: rec.length, accuracy: acc(rec.filter((a) => a.ok).length, rec.length) },
      previous: { n: prev.length, accuracy: acc(prev.filter((a) => a.ok).length, prev.length) },
      pendingErrors: qs.filter((q) => st.get(q.id)?.last === false).length,
    };
  });
}

export function overall(attempts: readonly Attempt[], bank: readonly Question[]) {
  const as = attempts.filter(answered);
  const correct = as.filter((a) => a.ok).length;
  const seen = new Set(as.map((a) => a.q)).size;
  const ms = as.filter((a) => a.ms > 0);
  return {
    answers: as.length,
    correct,
    accuracy: acc(correct, as.length),
    seen,
    coverage: bank.length ? seen / bank.length : 0,
    avgSeconds: ms.length ? ms.reduce((s, a) => s + a.ms, 0) / ms.length / 1000 : null,
  };
}

const dayKey = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Dies consecutius amb activitat acabats avui (o ahir, per no trencar la ratxa fins que acabi el dia). */
export function dayStreak(attempts: readonly Attempt[], now = Date.now()) {
  const days = new Set(attempts.map((a) => dayKey(a.ts)));
  let cursor = now;
  if (!days.has(dayKey(cursor))) cursor -= DAY;
  let n = 0;
  while (days.has(dayKey(cursor))) {
    n++;
    cursor -= DAY;
  }
  return n;
}

/** Encert per dia dels últims `days` dies (per al gràfic d'evolució). */
export function dailySeries(attempts: readonly Attempt[], days = 14, now = Date.now()) {
  const out: { day: string; n: number; accuracy: number | null }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = dayKey(now - i * DAY);
    const as = attempts.filter((a) => answered(a) && dayKey(a.ts) === key);
    out.push({ day: key, n: as.length, accuracy: acc(as.filter((a) => a.ok).length, as.length) });
  }
  return out;
}

/** Preguntes més fallades (≥2 errors i última resposta errònia primer). */
export function hardestQuestions(attempts: readonly Attempt[], limit = 5) {
  const st = questionState(attempts);
  return [...st.entries()]
    .filter(([, s]) => s.wrong >= 1)
    .sort((a, b) => Number(!b[1].last) - Number(!a[1].last) || b[1].wrong - a[1].wrong)
    .slice(0, limit)
    .map(([id, s]) => ({ id, wrong: s.wrong, seen: s.seen, last: s.last }));
}

export function lastSession(sessions: readonly SessionRecord[]) {
  return [...sessions].sort((a, b) => b.ts - a.ts)[0];
}
