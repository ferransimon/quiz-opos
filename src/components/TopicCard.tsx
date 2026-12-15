import Link from "next/link";
import { GROUPS, type Topic } from "@/data/topics";
import type { TopicStat } from "@/lib/stats";
import { ProgressRing } from "./ProgressRing";

export function TopicCard({ topic, stat }: { topic: Topic; stat?: TopicStat }) {
  const g = GROUPS[topic.group];
  const empty = stat ? stat.bankSize === 0 : false;
  const sub = empty
    ? "Sense preguntes oficials encara"
    : stat
      ? `${stat.seen}/${stat.bankSize} vistes${stat.accuracy !== null ? ` · ${Math.round(stat.accuracy * 100)}% encert` : ""}`
      : "";
  return (
    <Link
      href={`/temes/${topic.id}/`}
      className="flex min-h-20 items-center gap-4 rounded-3xl border border-transparent p-4 transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]"
      style={{ background: g.bg, color: g.fg }}
    >
      <ProgressRing value={stat?.accuracy ?? null} color={g.ring} label={`Encert ${stat?.accuracy != null ? Math.round(stat.accuracy * 100) + "%" : "sense dades"}`} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">
          {topic.number ? `Tema ${topic.number}` : "Temes 1–7"}
          {topic.provisional && " · provisional"}
        </p>
        <p className="font-extrabold leading-tight">{topic.short}</p>
        <p className="mt-0.5 text-sm opacity-90">{sub}</p>
      </div>
      <span aria-hidden className="text-xl">›</span>
    </Link>
  );
}
