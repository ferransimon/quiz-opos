"use client";

import { useMemo } from "react";
import { BANK } from "@/data/bank";
import { TOPICS } from "@/data/topics";
import { recommend } from "./recommendations";
import { overall, topicStats } from "./stats";
import type { Attempt } from "./types";

const TOPIC_IDS = TOPICS.map((t) => t.id);

export function useDerived(attempts: Attempt[]) {
  return useMemo(() => {
    const stats = topicStats(TOPIC_IDS, BANK, attempts);
    const ov = overall(attempts, BANK);
    const recs = recommend(stats, ov.answers);
    const pendingErrors = stats.reduce((n, s) => n + s.pendingErrors, 0);
    return { stats, ov, recs, pendingErrors, byTopic: Object.fromEntries(stats.map((s) => [s.topicId, s])) };
  }, [attempts]);
}
