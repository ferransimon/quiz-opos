# Quiz Bombers — pràctica per a les oposicions de Bomber/a (Generalitat de Catalunya)

PWA en Next.js (export estàtic, 100% offline, sense servidor ni comptes). Progrés guardat només al dispositiu (IndexedDB).

## Ús
```bash
npm run dev        # desenvolupament
npm run build      # genera out/ + service worker amb precàrrega (postbuild)
npm test           # tests unitaris (lògica + validació del banc contra la plantilla oficial)
node scripts/smoke.mjs   # E2E amb Chrome real sobre out/ (requereix `npm run build`)
```

## Fonts (consultades 2026-12-15)
- Temari: convocatòria **81/26**, Resolució ISP/2428/2026 (DOGC 9709, 16.7.2026), 34 temes. Temes 8–34 amb manuals oficials; **temes 1–7 no verificats** (bloc provisional `G`).
- Preguntes: 1a prova **81/25** (models A/B/C: mateixes 105 preguntes barrejades) + plantilla de correcció oficial.
  `src/data/classification.json` (pregunta → tema) és criteri propi i es pot corregir a mà.

## Regenerar el banc de preguntes (macOS)
```bash
swiftc -O scripts/extract-pdf-text.swift -o /tmp/pdftext
for m in A B C; do /tmp/pdftext <dir>/model$m.pdf .data/model$m.json; done
node scripts/parse-exam.mjs .data .data/raw.json
node scripts/build-questions.mjs .data/raw.json src/data/questions.json   # verifica A/B/C vs plantilla
```
Icones: `swiftc -O scripts/make-icons.swift -o /tmp/makeicons && /tmp/makeicons public/icons`.
