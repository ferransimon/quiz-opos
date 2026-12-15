"use client";

import { TopicCard } from "@/components/TopicCard";
import { GROUPS, TEMARI_SOURCE, TOPICS, type TopicGroup } from "@/data/topics";
import { useDerived } from "@/lib/useDerived";
import { useProgress } from "@/lib/useProgress";

const ORDER: TopicGroup[] = ["general", "fonaments", "equips", "gestio", "incendis", "riscos"];

export default function TemesPage() {
  const { attempts } = useProgress();
  const { byTopic } = useDerived(attempts);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold">Temari</h1>
        <p className="text-muted">
          Convocatòria {TEMARI_SOURCE.convocatoria} · {TEMARI_SOURCE.resolucio}. Tria un tema per practicar-lo.
        </p>
      </header>

      {ORDER.map((g) => {
        const topics = TOPICS.filter((t) => t.group === g);
        return (
          <section key={g} aria-labelledby={`g-${g}`} className="space-y-3">
            <h2 id={`g-${g}`} className="flex items-center gap-2 text-lg font-extrabold">
              <span aria-hidden className="inline-block h-3 w-3 rounded-full" style={{ background: GROUPS[g].ring }} />
              {GROUPS[g].label}
            </h2>
            {g === "general" && (
              <p className="rounded-2xl bg-butter-100 p-3 text-sm text-butter-700">
                Els temes 1–7 de la part general no s&apos;han pogut verificar a la font oficial; per això hi ha un únic bloc provisional.
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {topics.map((t) => (
                <TopicCard key={t.id} topic={t} stat={byTopic[t.id]} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
