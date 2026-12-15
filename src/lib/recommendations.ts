import type { TopicStat } from "./stats";
import { TOPIC_BY_ID } from "@/data/topics";

export type RecAction =
  | { type: "practice-topic"; topicId: string }
  | { type: "review-errors" }
  | { type: "quick" }
  | { type: "exam" }
  | { type: "manual"; topicId: string };

export interface Recommendation {
  id: string;
  tone: "alert" | "info" | "success";
  title: string;
  detail: string;
  priority: number;
  action: RecAction;
  actionLabel: string;
}

export const WEAK_THRESHOLD = 0.6;
export const STRONG_THRESHOLD = 0.8;
export const MIN_ANSWERS = 4;

const pct = (x: number) => `${Math.round(x * 100)}%`;
const name = (topicId: string) => {
  const t = TOPIC_BY_ID[topicId];
  return t?.number ? `Tema ${t.number} · ${t.short}` : (t?.short ?? topicId);
};

/** Regles transparents (sense IA): què s'ha de reforçar i per què. Ordenades per prioritat. */
export function recommend(stats: readonly TopicStat[], totalAnswers: number): Recommendation[] {
  const recs: Recommendation[] = [];
  const practicable = stats.filter((s) => s.bankSize > 0);

  if (totalAnswers === 0) {
    return [
      {
        id: "start",
        tone: "info",
        title: "Comença amb una sessió ràpida",
        detail: "10 preguntes barrejades. Amb les teves respostes t'aniré dient on reforçar.",
        priority: 100,
        action: { type: "quick" },
        actionLabel: "Començar ara",
      },
    ];
  }

  // 1. Temes febles (poc encert amb mostra mínima).
  for (const s of practicable) {
    if (s.accuracy !== null && s.answers >= MIN_ANSWERS && s.accuracy < WEAK_THRESHOLD) {
      const t = TOPIC_BY_ID[s.topicId];
      recs.push({
        id: `weak-${s.topicId}`,
        tone: "alert",
        title: `Reforça ${name(s.topicId)}`,
        detail: `Encert del ${pct(s.accuracy)} en ${s.answers} respostes.${t?.manual ? ` Repassa el manual ${t.manual}.` : ""}`,
        priority: 80 + (WEAK_THRESHOLD - s.accuracy) * 40,
        action: { type: "practice-topic", topicId: s.topicId },
        actionLabel: "Practicar aquest tema",
      });
    }
  }

  // 2. Tendència a la baixa.
  for (const s of practicable) {
    const { recent, previous } = s;
    if (
      recent.accuracy !== null && previous.accuracy !== null &&
      recent.n >= MIN_ANSWERS && previous.n >= MIN_ANSWERS &&
      previous.accuracy - recent.accuracy >= 0.15
    ) {
      recs.push({
        id: `drop-${s.topicId}`,
        tone: "alert",
        title: `${name(s.topicId)} va a menys`,
        detail: `Aquesta setmana ${pct(recent.accuracy)} d'encert, la setmana anterior ${pct(previous.accuracy)}.`,
        priority: 70,
        action: { type: "practice-topic", topicId: s.topicId },
        actionLabel: "Repassar tema",
      });
    }
  }

  // 3. Errors pendents de repàs.
  const pending = stats.reduce((n, s) => n + s.pendingErrors, 0);
  if (pending >= 3) {
    recs.push({
      id: "errors",
      tone: "alert",
      title: `Tens ${pending} preguntes fallades per repassar`,
      detail: "Repassar-les just després de fallar-les és el que més fixa el coneixement.",
      priority: 75,
      action: { type: "review-errors" },
      actionLabel: "Repàs de fallades",
    });
  }

  // 4. Temes encara sense practicar (els que tenen més preguntes primer).
  [...practicable]
    .filter((s) => s.seen === 0)
    .sort((a, b) => b.bankSize - a.bankSize)
    .slice(0, 3)
    .forEach((s) =>
      recs.push({
        id: `new-${s.topicId}`,
        tone: "info",
        title: `Encara no has practicat ${name(s.topicId)}`,
        detail: `Té ${s.bankSize} ${s.bankSize === 1 ? "pregunta oficial" : "preguntes oficials"} disponibles.`,
        priority: 40 + s.bankSize,
        action: { type: "practice-topic", topicId: s.topicId },
        actionLabel: "Provar-ho",
      }),
    );

  // 5. Temes sense banc de preguntes: només es recomana el manual si ja hi ha activitat.
  stats
    .filter((s) => s.bankSize === 0 && TOPIC_BY_ID[s.topicId]?.manualPath)
    .slice(0, 1)
    .forEach((s) =>
      recs.push({
        id: `nobank-${s.topicId}`,
        tone: "info",
        title: "Temes sense preguntes oficials",
        detail: `L'examen anterior (81/25) no en tenia de ${name(s.topicId)} i d'altres. Estudia'ls amb el manual oficial.`,
        priority: 20,
        action: { type: "manual", topicId: s.topicId },
        actionLabel: "Obrir el manual",
      }),
    );

  // 6. Tot bé → proposa el simulacre.
  const solid = practicable.filter((s) => s.accuracy !== null && s.answers >= MIN_ANSWERS && s.accuracy >= STRONG_THRESHOLD);
  if (recs.filter((r) => r.tone === "alert").length === 0 && solid.length >= Math.ceil(practicable.length / 2)) {
    recs.push({
      id: "exam",
      tone: "success",
      title: "Vas molt bé: toca provar un simulacre",
      detail: `Tens ${pct(solid.length / practicable.length)} dels temes amb encert ≥ 80%.`,
      priority: 60,
      action: { type: "exam" },
      actionLabel: "Fer un simulacre",
    });
  }

  if (recs.length === 0) {
    recs.push({
      id: "keep",
      tone: "info",
      title: "Segueix practicant",
      detail: "Encara hi ha poques dades per detectar punts febles: fes més sessions.",
      priority: 10,
      action: { type: "quick" },
      actionLabel: "Sessió ràpida",
    });
  }
  return recs.sort((a, b) => b.priority - a.priority);
}
