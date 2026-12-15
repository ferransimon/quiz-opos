// Ús: node scripts/parse-exam.mjs <dir_amb_json_de_pdftext> <sortida.json>
// Llegeix model{A,B,C}.json (generats per extract-pdf-text.swift) i la plantilla oficial,
// i genera la llista bruta de preguntes (una per model i número) amb la resposta correcta.
import fs from "node:fs";
import path from "node:path";
import { ANSWER_KEYS } from "./answer-keys.mjs";

const [dir, outFile] = process.argv.slice(2);
if (!dir || !outFile) {
  console.error("Ús: node scripts/parse-exam.mjs <dir> <sortida.json>");
  process.exit(1);
}

const HEADER_MAX_Y = 90;
const FOOTER_MIN_Y = 765;
const NUM_MAX_X = 80;
const TOL = 3;
const IMAGE_HINT = /\b(figura|imatge|imatges|fotografia|il·lustració|plànol|mapa|gràfic|esquema|diagrama|dibuix)\b/i;

const clean = (s) =>
  s
    .replace(/PREGUNTES DE RESERVA( A LA PÀGINA SEGÜENT)?/g, "")
    .replace(/\s+/g, " ")
    .trim();

function parseModel(model) {
  const lines = JSON.parse(fs.readFileSync(path.join(dir, `model${model}.json`), "utf8"));
  const byPage = new Map();
  for (const l of lines) {
    if (l.y < HEADER_MAX_Y || l.y > FOOTER_MIN_Y) continue;
    if (!byPage.has(l.p)) byPage.set(l.p, []);
    byPage.get(l.p).push(l);
  }
  const questions = [];
  for (const [page, ls] of [...byPage].sort((a, b) => a[0] - b[0])) {
    ls.sort((a, b) => a.y - b.y || a.x - b.x);
    const nums = ls
      .filter((l) => l.x < NUM_MAX_X && /^\d{1,3}(\s|$)/.test(l.t))
      .map((l) => ({ n: parseInt(l.t, 10), y: l.y, rest: clean(l.t.replace(/^\d{1,3}/, "")) }));
    nums.forEach((q, i) => {
      const y0 = q.y - TOL;
      const y1 = i + 1 < nums.length ? nums[i + 1].y - TOL : Infinity;
      const block = ls.filter(
        (l) => l.y >= y0 && l.y < y1 && !(l.x < NUM_MAX_X && /^\d{1,3}(\s|$)/.test(l.t)),
      );
      const labels = block.filter((l) => /^[a-d]\)$/.test(l.t)).sort((a, b) => a.y - b.y);
      const text = block.filter((l) => !/^[a-d]\)$/.test(l.t));
      const stem = [];
      if (q.rest) stem.push(q.rest);
      const opts = [[], [], [], []];
      for (const l of text) {
        if (labels.length < 4) {
          stem.push(l.t);
          continue;
        }
        let k = -1;
        for (let j = 0; j < 4; j++) if (l.y >= labels[j].y - TOL) k = j;
        if (k < 0) stem.push(l.t);
        else opts[k].push(l.t);
      }
      questions.push({
        model,
        number: q.n,
        page,
        stem: clean(stem.join(" ")),
        options: opts.map((o) => clean(o.join(" "))),
        labelCount: labels.length,
      });
    });
  }
  return questions.sort((a, b) => a.number - b.number);
}

const all = [];
const problems = [];
for (const model of ["A", "B", "C"]) {
  const qs = parseModel(model);
  const key = ANSWER_KEYS[model];
  const seen = new Set();
  for (const q of qs) {
    if (seen.has(q.number)) problems.push(`${model}${q.number}: número duplicat`);
    seen.add(q.number);
    const letter = key[q.number - 1];
    const annulled = letter === "X";
    const needsImage =
      q.options.some((o) => !o) || q.labelCount < 4 || IMAGE_HINT.test(q.stem);
    if (!q.stem) problems.push(`${model}${q.number}: enunciat buit`);
    if (q.options.some((o) => !o)) problems.push(`${model}${q.number}: opció buida (possible imatge)`);
    all.push({
      id: `81-25-${model}-${String(q.number).padStart(3, "0")}`,
      source: "81/25",
      model,
      number: q.number,
      reserve: q.number > 95,
      stem: q.stem,
      options: q.options,
      correct: annulled || !letter ? null : "ABCD".indexOf(letter),
      annulled,
      needsImage,
    });
  }
  for (let n = 1; n <= 105; n++) if (!seen.has(n)) problems.push(`${model}${n}: no trobada`);
  console.log(`Model ${model}: ${qs.length} preguntes parsejades`);
}
fs.writeFileSync(outFile, JSON.stringify(all, null, 1));
console.log(`Total: ${all.length}. Anul·lades: ${all.filter((q) => q.annulled).length}. Amb possible imatge: ${all.filter((q) => q.needsImage).length}`);
if (problems.length) console.log("Avisos:\n" + problems.join("\n"));
