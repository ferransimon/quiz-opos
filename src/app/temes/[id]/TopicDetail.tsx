"use client";

import Link from "next/link";
import { GROUPS, manualUrl, TOPIC_BY_ID } from "@/data/topics";
import { ProgressRing } from "@/components/ProgressRing";
import { useDerived } from "@/lib/useDerived";
import { useProgress } from "@/lib/useProgress";

export function TopicDetail({ id }: { id: string }) {
  const topic = TOPIC_BY_ID[id];
  const g = GROUPS[topic.group];
  const { ready, attempts } = useProgress();
  const { byTopic } = useDerived(attempts);
  const st = byTopic[id];
  const manual = manualUrl(topic);
  const hasQuestions = st.bankSize > 0;

  return (
    <div className="space-y-5">
      <Link href="/temes" className="inline-flex min-h-11 items-center text-sm font-bold text-lav-700">← Tots els temes</Link>

      <header className="card flex items-center gap-4" style={{ background: g.bg, color: g.fg }}>
        <ProgressRing value={ready ? st.accuracy : null} size={72} color={g.ring} />
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">
            {topic.number ? `Tema ${topic.number}` : "Temes 1–7"} · {g.label}
          </p>
          <h1 className="text-xl font-extrabold leading-tight">{topic.title}</h1>
          {topic.provisional && <p className="mt-1 text-sm">Títol provisional: no s&apos;ha pogut verificar el temari oficial d&apos;aquests temes.</p>}
        </div>
      </header>

      {hasQuestions ? (
        <section className="card space-y-3" aria-labelledby="practica">
          <h2 id="practica" className="text-lg font-extrabold">Practicar</h2>
          <p className="text-muted">
            {st.bankSize} {st.bankSize === 1 ? "pregunta oficial" : "preguntes oficials"} · {st.seen} vistes
            {st.accuracy !== null && ` · ${Math.round(st.accuracy * 100)}% d'encert`}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {st.bankSize > 5 && <Link href={`/quiz?mode=tema&topic=${id}&n=5`} className="btn-soft">5 preguntes</Link>}
            <Link href={`/quiz?mode=tema&topic=${id}&n=all`} className="btn-primary">
              {st.bankSize <= 5 ? `Practicar les ${st.bankSize}` : `Totes (${st.bankSize})`}
            </Link>
          </div>
        </section>
      ) : (
        <section className="card space-y-2 bg-butter-100">
          <h2 className="text-lg font-extrabold text-butter-700">Encara no hi ha preguntes d&apos;aquest tema</h2>
          <p className="text-butter-700">
            L&apos;examen oficial anterior (81/25) no incloïa preguntes d&apos;aquest tema. De moment, estudia&apos;l amb el manual oficial.
          </p>
        </section>
      )}

      {manual && (
        <a href={manual} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-3 hover:bg-lav-100">
          <span aria-hidden className="text-2xl">📄</span>
          <span className="flex-1">
            <span className="block font-extrabold">Manual oficial {topic.manual}</span>
            <span className="text-sm text-muted">PDF de la guia d&apos;estudi (interior.gencat.cat)</span>
          </span>
          <span aria-hidden>↗</span>
        </a>
      )}

      {st.pendingErrors > 0 && (
        <Link href={`/quiz?mode=errors&topic=${id}`} className="btn-soft w-full">🔁 Repassar {st.pendingErrors} fallades pendents</Link>
      )}
    </div>
  );
}
