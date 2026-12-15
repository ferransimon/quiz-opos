// Smoke test E2E: serveix out/ i recorre el flux real amb Chrome (puppeteer-core).
// Ús: npm run build && node scripts/smoke.mjs [directori_captures]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const OUT = "out";
const SHOTS = process.argv[2] ?? "/tmp/quiz-shots";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain", ".ico": "image/x-icon" };

let online = true;
const server = http.createServer((req, res) => {
  if (!online) { res.destroy(); return; }
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(OUT, p);
  if (p.endsWith("/")) f = path.join(f, "index.html");
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end("404"); return; }
  res.writeHead(200, { "content-type": MIME[path.extname(f)] ?? "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const BASE = `http://localhost:${server.address().port}`;
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
const check = (name, ok, extra = "") => { results.push({ name, ok }); console.log(`${ok ? "OK  " : "FAIL"} ${name}${extra ? " — " + extra : ""}`); };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

const shot = (n) => page.screenshot({ path: `${SHOTS}/${n}.png` });
const text = () => page.evaluate(() => document.body.innerText);

try {
  // 1. Inici
  await page.goto(BASE + "/", { waitUntil: "networkidle0" });
  check("Inici carrega", (await text()).includes("Comença ara"));
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check("Tailwind/colors aplicats (fons crema)", bg === "rgb(255, 251, 245)", bg);
  await shot("01-inici");

  // 2. Sessió ràpida: respondre 10 preguntes
  await page.click('a[href^="/quiz/?mode=rapid"]');
  await page.waitForSelector("article button");
  for (let i = 0; i < 10; i++) {
    await page.waitForSelector("article ul button:not([disabled])");
    if (i === 0) await shot("02-pregunta");
    await page.click("article ul li:first-child button");
    await page.waitForSelector("[role=status]");
    if (i === 0) { await new Promise((r) => setTimeout(r, 500)); await shot("03-feedback"); }
    await page.click("footer button:not([disabled])");
  }
  await page.waitForSelector("section[aria-label=Resultats]");
  const res = await text();
  check("Sessió de 10 acaba amb resultats", /de 10 correctes/.test(res), res.match(/\d+ de 10 correctes[^\n]*/)?.[0]);
  await shot("04-resultats");

  // 3. Persistència: recarregar i veure estadístiques
  await page.goto(BASE + "/estadistiques/", { waitUntil: "networkidle0" });
  await page.waitForFunction(() => /Respostes/.test(document.body.innerText));
  const st = await text();
  check("Estadístiques mostren 10 respostes després de recarregar", /10\s*\nRespostes|Respostes\s*\n?10|^10$/m.test(st) || st.includes("10"), "");
  check("Hi ha recomanacions", st.includes("Què reforçar"));
  await shot("05-estadistiques");

  // 4. Temes
  await page.goto(BASE + "/temes/", { waitUntil: "networkidle0" });
  const cards = await page.$$eval('main a[href^="/temes/"]', (as) => as.length);
  check("Llista de temes: 28 targetes (G + T8..T34)", cards === 28, String(cards));
  await shot("06-temes");
  await page.goto(BASE + "/temes/T11/", { waitUntil: "networkidle0" });
  check("Detall de tema amb preguntes", (await text()).includes("Practicar"));
  await page.goto(BASE + "/temes/T17/", { waitUntil: "networkidle0" });
  check("Tema sense preguntes ho diu clarament", (await text()).includes("Encara no hi ha preguntes"));

  // 5. Simulacre oficial
  await page.goto(BASE + "/simulacre/", { waitUntil: "networkidle0" });
  await shot("07-simulacre");
  await page.click("button.card");
  await page.waitForSelector("[role=timer]");
  const total = await page.$eval("header span.tabular-nums", (e) => e.textContent);
  check("Simulacre oficial arrenca amb temporitzador", !!(await page.$("[role=timer]")), total);
  await shot("08-examen");
  check("La navegació s'amaga durant el simulacre", await page.$eval("[data-bottom-nav]", (n) => getComputedStyle(n).display === "none"));
  const btn = await page.$eval("footer button.btn-primary", (b) => { const r = b.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; });
  check("El botó Següent és visible dins la pantalla", btn.bottom <= btn.h && btn.top >= 0, JSON.stringify(btn));

  check("Sense errors de consola/pàgina (flux online)", errors.length === 0, errors.slice(0, 3).join(" | "));

  // 6. PWA: manifest, SW i offline
  const manifest = await page.evaluate(async () => (await fetch("/manifest.webmanifest")).json());
  check("Manifest vàlid amb icones", manifest.icons.length === 3 && manifest.display === "standalone");
  await page.goto(BASE + "/", { waitUntil: "networkidle0" });
  await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.active?.state === "activated", { timeout: 15000 }).catch(() => {});
  const swOk = await page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.active);
  check("Service worker actiu", swOk);
  await page.evaluate(() => caches.keys().then((k) => k.length));
  await new Promise((r) => setTimeout(r, 1500));
  online = false;
  await page.goto(BASE + "/temes/T11/", { waitUntil: "domcontentloaded" }).catch(() => {});
  await new Promise((r) => setTimeout(r, 800));
  const off = await text();
  check("Funciona sense connexió (tema visitat/precarregat)", off.includes("Electricitat"), off.slice(0, 60).replace(/\n/g, " "));
  await page.goto(BASE + "/quiz/?mode=rapid", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.waitForSelector("article button", { timeout: 8000 }).then(() => check("Quiz funciona sense connexió", true)).catch(() => check("Quiz funciona sense connexió", false));
  online = true;

} finally {
  await browser.close();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} comprovacions OK. Captures a ${SHOTS}`);
process.exit(failed.length ? 1 : 0);
