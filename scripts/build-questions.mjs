// Ús: node scripts/build-questions.mjs <raw.json> <src/data/questions.json>
// Els models A/B/C de l'examen oficial contenen les mateixes preguntes barrejades (amb les
// opcions reordenades). Aquest script les uneix en una única pregunta, verifica que les
// tres claus de resposta coincideixen (valida la transcripció de la plantilla) i guarda
// l'origen (model + número) de cada aparició.
import fs from "node:fs";

const [rawFile, outFile] = process.argv.slice(2);
if (!rawFile || !outFile) {
  console.error("Ús: node scripts/build-questions.mjs <raw.json> <questions.json>");
  process.exit(1);
}
const raw = JSON.parse(fs.readFileSync(rawFile, "utf8"));
const norm = (s) => s.toLowerCase().replace(/[^a-zàèéíòóúüç0-9]/g, "");
const keyOf = (q) => norm(q.stem) + "|" + q.options.map(norm).sort().join("|");

const groups = new Map();
for (const q of raw) {
  const k = keyOf(q);
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(q);
}

const problems = [];
const out = [];
let idx = 1;
for (const occ of [...groups.values()].sort((a, b) => a[0].number - b[0].number)) {
  const first = occ.find((q) => q.model === "A") ?? occ[0];
  const answers = new Set(
    occ.filter((q) => q.correct !== null).map((q) => norm(q.options[q.correct])),
  );
  const annulledFlags = new Set(occ.map((q) => q.annulled));
  const id = `q${String(idx++).padStart(3, "0")}`;
  if (occ.length !== 3) problems.push(`${id}: apareix a ${occ.length} models (${occ.map((o) => o.id)})`);
  if (answers.size > 1) problems.push(`${id}: respostes inconsistents entre models (${occ.map((o) => o.id)})`);
  if (annulledFlags.size > 1) problems.push(`${id}: anul·lada només en alguns models (${occ.map((o) => o.id)})`);
  const annulled = occ.some((q) => q.annulled);
  const correctText = [...new Set(occ.filter((q) => q.correct !== null).map((q) => q.options[q.correct]))][0];
  out.push({
    id,
    stem: first.stem,
    options: first.options,
    correct: annulled ? null : first.options.indexOf(correctText),
    annulled,
    needsImage: occ.some((q) => q.needsImage),
    reserve: occ.every((q) => q.reserve),
    sources: occ.map((q) => ({ exam: q.source, model: q.model, number: q.number })),
  });
}
fs.mkdirSync(new URL(".", `file://${process.cwd()}/${outFile}`).pathname, { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(`Preguntes úniques: ${out.length} (anul·lades: ${out.filter((q) => q.annulled).length}, amb imatge: ${out.filter((q) => q.needsImage).length}, de reserva: ${out.filter((q) => q.reserve).length})`);
console.log(problems.length ? "AVISOS:\n" + problems.join("\n") : "OK: les tres claus de resposta són consistents entre models.");
