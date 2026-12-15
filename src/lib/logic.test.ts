import { describe, expect, it } from "vitest";
import { ALL_QUESTIONS, BANK } from "@/data/bank";
import { TOPICS } from "@/data/topics";
import { ANSWER_KEYS } from "../../scripts/answer-keys.mjs";
import { buildOfficialExam, buildRandomExam, buildSession, questionState, scoreExam } from "./quiz";
import { dayStreak, overall, topicStats } from "./stats";
import { recommend } from "./recommendations";
import type { Attempt, Question } from "./types";

const topicIds = TOPICS.map((t) => t.id);
const at = (q: Question, ok: boolean, ts = Date.now(), c: number | null = ok ? q.correct : ((q.correct! + 1) % 4)): Attempt => ({
  q: q.id, t: q.topicId, ok, c, ms: 5000, ts, mode: "rapid",
});

describe("banc de preguntes (81/25)", () => {
  it("té 105 preguntes úniques amb 4 opcions", () => {
    expect(ALL_QUESTIONS).toHaveLength(105);
    for (const q of ALL_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      expect(q.options.every(Boolean)).toBe(true);
    }
  });

  it("la resposta correcta de cada model coincideix amb la plantilla oficial", () => {
    for (const q of ALL_QUESTIONS) {
      for (const s of q.sources) {
        const letter = ANSWER_KEYS[s.model as "A" | "B" | "C"][s.number - 1];
        if (q.annulled) expect(letter).toBe("X");
        else expect(letter).not.toBe("X");
      }
    }
  });

  it("A l'ordre del Model A, la lletra oficial apunta a la resposta guardada", () => {
    for (const q of ALL_QUESTIONS.filter((x) => !x.annulled)) {
      const a = q.sources.find((s) => s.model === "A")!;
      expect("ABCD"[q.correct!]).toBe(ANSWER_KEYS.A[a.number - 1]);
    }
  });

  it("exclou anul·lades i preguntes amb imatge de la pràctica", () => {
    expect(BANK.some((q) => q.annulled || q.needsImage)).toBe(false);
    expect(BANK).toHaveLength(101);
  });

  it("cada pregunta té un tema vàlid", () => {
    for (const q of ALL_QUESTIONS) expect(topicIds).toContain(q.topicId);
  });
});

describe("generació de sessions", () => {
  it("la sessió de 10 té preguntes úniques i l'ordre d'opcions és una permutació", () => {
    const s = buildSession({ mode: "rapid", bank: BANK, attempts: [], size: 10 });
    expect(s).toHaveLength(10);
    expect(new Set(s.map((i) => i.question.id)).size).toBe(10);
    for (const i of s) expect([...i.order].sort()).toEqual([0, 1, 2, 3]);
  });

  it("prioritza les preguntes fallades i el mode errors només inclou les fallades", () => {
    const [a, b, c] = BANK;
    const attempts = [at(a, false, 1), at(b, true, 2), at(c, false, 3)];
    const errors = buildSession({ mode: "errors", bank: BANK, attempts, size: 10 });
    expect(errors.map((i) => i.question.id).sort()).toEqual([a.id, c.id].sort());
    const quick = buildSession({ mode: "rapid", bank: BANK, attempts, size: 2, rng: () => 0.1 });
    expect(quick.map((i) => i.question.id)).toEqual(expect.arrayContaining([a.id, c.id]));
  });

  it("el mode tema filtra per tema", () => {
    const s = buildSession({ mode: "tema", topicId: "T11", bank: BANK, attempts: [], size: Infinity });
    expect(s.length).toBeGreaterThan(0);
    expect(s.every((i) => i.question.topicId === "T11")).toBe(true);
  });

  it("l'examen oficial segueix l'ordre del Model A", () => {
    const exam = buildOfficialExam(ALL_QUESTIONS);
    const nums = exam.map((i) => i.question.sources.find((s) => s.model === "A")!.number);
    expect(nums).toEqual([...nums].sort((x, y) => x - y));
    expect(Math.max(...nums)).toBeLessThanOrEqual(95);
    expect(exam.every((i) => i.order.join() === "0,1,2,3")).toBe(true);
    expect(buildRandomExam(BANK)).toHaveLength(BANK.length);
  });

  it("scoreExam calcula amb i sense penalització", () => {
    const r = scoreExam(60, 30, 100);
    expect(r.plain).toBeCloseTo(6);
    expect(r.penalised).toBeCloseTo(5);
  });

  it("les respostes en blanc no compten a l'estat de la pregunta", () => {
    const q = BANK[0];
    expect(questionState([at(q, false, 1, null)]).size).toBe(0);
  });
});

describe("estadístiques i recomanacions", () => {
  const t11 = BANK.filter((q) => q.topicId === "T11");

  it("calcula l'encert per tema", () => {
    const attempts = [at(t11[0], true), at(t11[1], false), at(t11[2], false), at(t11[3], true)];
    const st = topicStats(topicIds, BANK, attempts).find((s) => s.topicId === "T11")!;
    expect(st.answers).toBe(4);
    expect(st.accuracy).toBe(0.5);
    expect(st.pendingErrors).toBe(2);
    expect(overall(attempts, BANK).accuracy).toBe(0.5);
  });

  it("sense dades recomana començar", () => {
    const r = recommend(topicStats(topicIds, BANK, []), 0);
    expect(r[0].action.type).toBe("quick");
  });

  it("recomana reforçar un tema amb encert baix", () => {
    const attempts = t11.slice(0, 5).map((q) => at(q, false));
    const stats = topicStats(topicIds, BANK, attempts);
    const r = recommend(stats, attempts.length);
    const weak = r.find((x) => x.id === "weak-T11");
    expect(weak?.action).toEqual({ type: "practice-topic", topicId: "T11" });
    expect(r.some((x) => x.id === "errors")).toBe(true);
  });

  it("detecta la ratxa de dies", () => {
    const now = new Date(2026, 11, 15, 12).getTime();
    const day = 86400000;
    const q = BANK[0];
    expect(dayStreak([at(q, true, now), at(q, true, now - day), at(q, true, now - 3 * day)], now)).toBe(2);
    expect(dayStreak([], now)).toBe(0);
  });
});
