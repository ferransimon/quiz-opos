import rawQuestions from "./questions.json";
import classification from "./classification.json";
import type { Question, RawQuestion } from "@/lib/types";

const topicOf = new Map<string, string>();
for (const [topicId, ids] of Object.entries(classification as Record<string, unknown>)) {
  if (topicId.startsWith("_") || !Array.isArray(ids)) continue;
  for (const id of ids as string[]) topicOf.set(id, topicId);
}

/** Totes les preguntes (inclou anul·lades i amb imatge, que no es practiquen). */
export const ALL_QUESTIONS: Question[] = (rawQuestions as RawQuestion[]).map((q) => ({
  ...q,
  topicId: topicOf.get(q.id) ?? "G",
}));

/** Preguntes aptes per practicar: tenen resposta oficial i no depenen d'una imatge. */
export const BANK: Question[] = ALL_QUESTIONS.filter(
  (q) => !q.annulled && !q.needsImage && q.correct !== null,
);

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);

export const questionsOfTopic = (topicId: string) => BANK.filter((q) => q.topicId === topicId);
