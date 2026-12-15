import Link from "next/link";
import { manualUrl, TOPIC_BY_ID } from "@/data/topics";
import type { Recommendation, RecAction } from "@/lib/recommendations";

const TONE = {
  alert: "border-rose-400 bg-rose-100",
  info: "border-sky-400 bg-sky-100",
  success: "border-mint-400 bg-mint-100",
} as const;
const ICON = { alert: "🎯", info: "💡", success: "🌟" } as const;

export function actionHref(a: RecAction): string {
  switch (a.type) {
    case "practice-topic": return `/quiz?mode=tema&topic=${a.topicId}&n=10`;
    case "review-errors": return "/quiz?mode=errors";
    case "quick": return "/quiz?mode=rapid";
    case "exam": return "/simulacre";
    case "manual": return manualUrl(TOPIC_BY_ID[a.topicId]) ?? "/temes";
  }
}

export function RecommendationCard({ rec }: { rec: Recommendation }) {
  const href = actionHref(rec.action);
  const external = rec.action.type === "manual";
  return (
    <article className={`flex flex-col gap-3 rounded-3xl border-2 p-4 sm:flex-row sm:items-center ${TONE[rec.tone]}`}>
      <div className="flex flex-1 gap-3">
        <span aria-hidden className="text-2xl">{ICON[rec.tone]}</span>
        <div>
          <h3 className="font-extrabold leading-snug">{rec.title}</h3>
          <p className="text-sm text-muted">{rec.detail}</p>
        </div>
      </div>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="btn-primary shrink-0">{rec.actionLabel}</a>
      ) : (
        <Link href={href} className="btn-primary shrink-0">{rec.actionLabel}</Link>
      )}
    </article>
  );
}
