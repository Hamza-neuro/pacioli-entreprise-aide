/* Refait les captures à partir du code de l'application, avec une entreprise fictive.
   Usage : APP=/chemin/neurocompta-entreprise node outils/captures.mjs [nom…]
   Il faut Playwright (Chromium) et Python avec Pillow. Sans nom : toutes les captures. */
import { readFileSync, mkdtempSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LECONS } from "./lecons.mjs";
import { FICHES } from "./fiches.mjs";

const APP = process.env.APP, HERE = import.meta.dirname, OUT = mkdtempSync(join(tmpdir(), "captures-"));
if (!APP) { console.error("Indiquez le dossier de l'application : APP=… node outils/captures.mjs"); process.exit(1); }
const { createServer } = await import(pathToFileURL(join(APP, "node_modules/vite/dist/node/index.js")));
const { chromium } = createRequire("/")("playwright");
const FILE = join(APP, "__capture.jsx");
const server = await createServer({
  root: APP, configFile: join(APP, "vite.config.js"), logLevel: "error", server: { port: 5311, strictPort: true, hmr: false },
  plugins: [{
    name: "captures", enforce: "pre",
    resolveId: (id) => (id === "/capture.jsx" ? FILE : null),
    load: (id) => (id === FILE ? readFileSync(join(HERE, "donnees.jsx"), "utf8") : null),
    configureServer: (s) => { s.middlewares.use("/capture.html", async (_q, r) => {
      r.setHeader("content-type", "text/html");
      r.end(await s.transformIndexHtml("/capture.html", readFileSync(join(APP, "index.html"), "utf8").replace(/src="[^"]*main\.jsx"/, 'src="/capture.jsx"')));
    }); },
  }],
});
await server.listen();
const browser = await chromium.launch({ env: { ...process.env, LANG: "fr_FR.UTF-8", LANGUAGE: "fr" } });

/* Encadre des éléments en orange ; numérotés s'il y en a plusieurs. */
const ring = (p, targets, numbered) => p.evaluate(({ boxes, numbered: n }) => {
  document.querySelectorAll(".__r").forEach((x) => x.remove());
  boxes.forEach((r, i) => {
    const d = document.createElement("div"); d.className = "__r";
    d.style.cssText = `position:fixed;z-index:99999;pointer-events:none;left:${r.x - 6}px;top:${r.y - 6}px;width:${r.width + 12}px;height:${r.height + 12}px;border:3px solid #c96a12;border-radius:12px;box-shadow:0 0 0 4px rgba(201,106,18,.2)`;
    if (n) d.innerHTML = `<span style="position:absolute;left:-14px;top:-14px;width:26px;height:26px;border-radius:50%;background:#c96a12;color:#fff;font:700 14px Inter,sans-serif;display:grid;place-items:center">${i + 1}</span>`;
    document.body.append(d);
  });
}, { boxes: targets, numbered });

/* Cadre autour de l'élément, ajusté pour ne couper aucun texte ni champ. */
const frame = (p, box, w, h, dx, dy) => p.evaluate(({ t, w: W, h: H, dx: X, dy: Y }) => {
  const modal = document.querySelector(".pf-modal"), side = document.querySelector(".pf-side")?.getBoundingClientRect();
  /* On reste dans la fenêtre ouverte, dans le menu, ou dans l'écran : jamais à cheval. */
  const inSide = side && t.x < side.right, m = modal?.getBoundingClientRect()
    || { left: inSide ? 0 : side?.right || 0, top: 0, right: inSide ? side.right : innerWidth, bottom: innerHeight };
  const f = { x0: Math.max(m.left, t.x + t.width / 2 - W / 2 + X), y0: Math.max(m.top, t.y + t.height / 2 - H / 2 + Y) };
  f.x1 = Math.min(m.right, f.x0 + W); f.y1 = Math.min(m.bottom, f.y0 + H);
  f.x0 = Math.max(m.left, f.x1 - W); f.y0 = Math.max(m.top, f.y1 - H);
  const parts = [...(modal || document).querySelectorAll("button,input,select,textarea,label,td,th,h1,h2,h3,p,dt,dd,b,small,.pf-totrow span,.pf-totbox b")].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  const own = { l: t.x - 9, r: t.x + t.width + 9, t: t.y - 9, b: t.y + t.height + 9 };
  /* Un élément coupé sort du cadre, ou y entre en entier ; un bord élargi ne recule plus. */
  const grown = {};
  const fix = (side, out, into, fits) => { if (fits && !grown[side]) f[side] = out; else { f[side] = into; grown[side] = true; } };
  for (let k = 0; k < 300; k++) {
    const r = parts.find((q) => q.right > f.x0 && q.left < f.x1 && q.bottom > f.y0 && q.top < f.y1
      && ((q.left < f.x0 - 1 && f.x0 > m.left) || (q.right > f.x1 + 1 && f.x1 < m.right) || (q.top < f.y0 - 1 && f.y0 > m.top) || (q.bottom > f.y1 + 1 && f.y1 < m.bottom)));
    if (!r) break;
    if (r.left < f.x0 - 1 && f.x0 > m.left) fix("x0", r.right + 5, r.left - 8, r.right + 5 <= own.l);
    else if (r.right > f.x1 + 1 && f.x1 < m.right) fix("x1", r.left - 5, r.right + 8, r.left - 5 >= own.r);
    else if (r.top < f.y0 - 1 && f.y0 > m.top) fix("y0", r.bottom + 3, r.top - 8, r.bottom + 3 <= own.t);
    else fix("y1", r.top - 3, r.bottom + 8, r.top - 3 >= own.b);
  }
  f.x0 = Math.max(0, Math.max(m.left, f.x0)); f.y0 = Math.max(0, Math.max(m.top, f.y0));
  f.x1 = Math.min(m.right, f.x1); f.y1 = Math.min(m.bottom, f.y1);
  return { x: f.x0, y: f.y0, width: f.x1 - f.x0, height: f.y1 - f.y0 };
}, { t: box, w, h, dx, dy });

async function tools(name, scene, { width = 1280, height = 900, phone = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, locale: "fr-FR", timezoneId: "Africa/Casablanca", isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => console.log(`${name} : ${e.message}`));
  await p.clock.setFixedTime(new Date("2026-06-25T10:00:00+01:00"));
  const go = async (path) => { await p.goto(`http://localhost:5311/capture.html?s=${scene}#/${path}`); await p.locator(".pf-pagetabs, .pf-main").first().waitFor({ state: "attached" }); await p.addStyleTag({ content: ".pf-toasts,.pf-toast{display:none!important}" }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); };
  const modal = p.locator(".pf-modal");
  const t = {
    p, go, modal, ctx,
    wait: (ms) => p.waitForTimeout(ms),
    menu: (label) => p.locator(".pf-nav .pf-navitem", { hasText: label }),
    tab: (label) => p.locator(".pf-pagetabs button").getByText(label, { exact: true }),
    btn: (label, root = p) => root.getByRole("button", { name: label }).first(),
    field: (label) => modal.locator("label.pf-field", { has: p.locator(".pf-label", { hasText: label }) }).first(),
    row: (text) => p.locator("tbody tr", { hasText: text }).first(),
    /* Capture cadrée sur un geste. */
    async shot(id, loc, { w = 560, h = 300, dx = 0, dy = 0, mark = true } = {}) {
      await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(280);
      const b = await loc.boundingBox(), clip = await frame(p, b, w, h, dx, dy);
      if (mark) await ring(p, [b], false);
      await p.screenshot({ path: join(OUT, `${id}.png`), clip });
      await p.evaluate(() => document.querySelectorAll(".__r").forEach((x) => x.remove()));
    },
    /* Écran (haut `h`), sans le menu de gauche sauf si `menu`, avec repères numérotés. */
    async page(id, { h = 760, marks = [], menu = false } = {}) {
      await p.waitForTimeout(300);
      const x0 = menu || phone ? 0 : await p.evaluate(() => document.querySelector(".pf-side").getBoundingClientRect().right);
      if (marks.length) await ring(p, await Promise.all(marks.map((m) => m.boundingBox())), true);
      await p.screenshot({ path: join(OUT, `${id}.png`), clip: { x: x0, y: 0, width: width - x0, height: h } });
      await p.evaluate(() => document.querySelectorAll(".__r").forEach((x) => x.remove()));
    },
    /* Fenêtre entière. */
    async box(id, { marks = [] } = {}) {
      await p.waitForTimeout(300);
      if (marks.length) await ring(p, await Promise.all(marks.map((m) => m.boundingBox())), true);
      const b = await modal.last().boundingBox();
      await p.screenshot({ path: join(OUT, `${id}.png`), clip: b });
      await p.evaluate(() => document.querySelectorAll(".__r").forEach((x) => x.remove()));
    },
  };
  return t;
}

const wanted = process.argv.slice(2);
const jobs = [...LECONS.map((x) => ({ ...x, scene: x.nom })), ...FICHES.map((x) => ({ ...x, scene: "fiches" }))].filter((j) => !wanted.length || wanted.includes(j.nom));
let failed = 0;
const work = async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const t = await tools(j.nom, j.scene, j.ecran);
    try { await j.run(t); }
    catch (e) { failed++; console.log(`ÉCHEC ${j.nom} : ${e.message.split("\n").slice(0, 4).join(" ")}`); await t.p.screenshot({ path: join(tmpdir(), `echec-${j.nom}.png`) }).catch(() => {}); }
    await t.ctx.close();
  }
};
await Promise.all([work(), work(), work()]);
await browser.close(); await server.close();
execFileSync("python3", ["-c", `
import sys, os
from PIL import Image
src, dst = sys.argv[1:]
for f in os.listdir(src):
    i = Image.open(os.path.join(src, f)).convert("RGB")
    if i.width > 1800: i = i.resize((1800, round(i.height * 1800 / i.width)), Image.LANCZOS)
    i.save(os.path.join(dst, f[:-4] + ".webp"), "WEBP", quality=84, method=6)
`, OUT, join(HERE, "..", "img")]);
console.log(`${readdirSync(OUT).length} captures refaites${failed ? `, ${failed} échecs` : ""}.`);
process.exit(failed ? 1 : 0);
