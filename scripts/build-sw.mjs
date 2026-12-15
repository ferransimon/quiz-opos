// Postbuild: genera out/sw.js amb la llista completa de fitxers de l'export estàtic perquè
// tota l'app (pàgines, JS, CSS, fonts, icones, preguntes) quedi disponible sense connexió.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const OUT = "out";
if (!fs.existsSync(OUT)) {
  console.error("No existeix out/. Executa `next build` primer.");
  process.exit(1);
}

const urls = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else {
      const rel = "/" + path.relative(OUT, p).split(path.sep).join("/");
      if (rel === "/sw.js" || rel.endsWith(".map") || rel.startsWith("/_next/static/media/") && !/\.(woff2?)$/.test(rel)) continue;
      if (rel.endsWith("/index.html")) urls.push(rel.slice(0, -"index.html".length));
      else if (rel.endsWith(".txt") && rel.includes("/__next.")) continue; // dades RSC internes: es carreguen sota demanda
      else if (rel === "/404.html") continue;
      else urls.push(rel);
    }
  }
})(OUT);
urls.sort();

const hash = crypto.createHash("sha1");
for (const u of urls) {
  const f = u.endsWith("/") ? path.join(OUT, u, "index.html") : path.join(OUT, u);
  hash.update(u).update(fs.readFileSync(f));
}
const version = hash.digest("hex").slice(0, 10);
const tpl = fs.readFileSync("scripts/sw.template.js", "utf8");
fs.writeFileSync(path.join(OUT, "sw.js"), tpl.replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(urls, null, 1)));
console.log(`sw.js generat: ${urls.length} recursos precarregats (versió ${version})`);
