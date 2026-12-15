"use client";

import { useRef, useState } from "react";
import { TEMARI_SOURCE } from "@/data/topics";
import { clearAll, exportAll, importAll, parseImport } from "@/lib/storage";
import { useProgress } from "@/lib/useProgress";

export default function ConfiguracioPage() {
  const { settings, updateSettings, reload } = useProgress();
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const doExport = async () => {
    const data = await exportAll();
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `quiz-bombers-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg("Còpia descarregada.");
  };

  const doImport = async (file: File) => {
    try {
      const data = parseImport(await file.text());
      if (!window.confirm("Això substituirà el progrés actual d'aquest dispositiu. Continuar?")) return;
      await importAll(data);
      await reload();
      setMsg(`Importades ${data.attempts.length} respostes.`);
    } catch {
      setMsg("No s'ha pogut llegir el fitxer: no és una còpia vàlida.");
    }
  };

  const doClear = async () => {
    if (!window.confirm("Segur que vols esborrar tot el progrés d'aquest dispositiu? No es pot desfer.")) return;
    await clearAll();
    await reload();
    setMsg("Dades esborrades.");
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Configuració</h1>

      <section className="card space-y-3" aria-labelledby="mida">
        <h2 id="mida" className="font-extrabold">Preguntes per sessió ràpida</h2>
        <div className="flex gap-2" role="group" aria-labelledby="mida">
          {[5, 10, 20, 30].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={settings.sessionSize === n}
              onClick={() => void updateSettings({ ...settings, sessionSize: n })}
              className={`btn flex-1 ${settings.sessionSize === n ? "bg-lav-700 text-white" : "border border-line bg-paper"}`}
            >
              {n}
            </button>
          ))}
        </div>
      </section>

      <section className="card space-y-3" aria-labelledby="dades">
        <h2 id="dades" className="font-extrabold">Les teves dades</h2>
        <p className="text-sm text-muted">
          El progrés es guarda només en aquest dispositiu (no hi ha comptes ni servidor). Fes una còpia per passar-lo a un altre mòbil o ordinador.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" className="btn-soft" onClick={() => void doExport()}>⬇ Exportar còpia</button>
          <button type="button" className="btn-soft" onClick={() => fileRef.current?.click()}>⬆ Importar còpia</button>
        </div>
        <input ref={fileRef} type="file" accept="application/json" className="sr-only" aria-label="Fitxer de còpia" onChange={(e) => { const f = e.target.files?.[0]; if (f) void doImport(f); e.target.value = ""; }} />
        <button type="button" className="btn bg-rose-100 text-rose-700 hover:bg-rose-200" onClick={() => void doClear()}>🗑 Esborrar tot el progrés</button>
        {msg && <p role="status" className="rounded-xl bg-mint-100 p-2 text-sm text-mint-700">{msg}</p>}
      </section>

      <section className="card space-y-2 text-sm" aria-labelledby="fonts">
        <h2 id="fonts" className="font-extrabold">Fonts i actualització del temari</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          <li>Temari: convocatòria {TEMARI_SOURCE.convocatoria}, {TEMARI_SOURCE.resolucio}. Consultat el {TEMARI_SOURCE.checked}.</li>
          <li>Preguntes: 1a prova de l&apos;examen oficial 81/25 (models A, B i C: contenen les mateixes preguntes) i les seves plantilles de correcció.</li>
          <li>Classificació per tema: criteri propi, pot contenir errors.</li>
          <li>
            <a className="font-bold text-lav-700 underline" href={TEMARI_SOURCE.page} target="_blank" rel="noopener noreferrer">
              Pàgina oficial de la convocatòria ↗
            </a>
          </li>
        </ul>
        <p className="text-xs text-muted">App independent, no oficial. Verifica sempre les bases oficials.</p>
      </section>
    </div>
  );
}
