/* Fabrique le centre d'aide : contenu/*.md → pages HTML. Sans dépendance.
   Usage : node build.mjs   (voir README.md pour la syntaxe des articles) */
import { readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from "node:fs";

const APP = "Neurocompta Entreprise";
const SECTIONS = [
  ["Démarrer", "Prendre en main l'application", ["premiers-pas", "a-faire", "configurer", "clients", "produits"]],
  ["Vendre", "Du premier contact à la facture", ["parcours-vente", "prospects", "pipeline", "devis", "commandes-livraisons", "factures", "avoirs", "recurrentes", "envoyer"]],
  ["Être payé", "Encaisser et relancer", ["encaissements", "relances", "balance-agee"]],
  ["Acheter", "De la demande au règlement", ["demandes-achat", "commandes-receptions", "factures-achat", "fournisseurs"]],
  ["Stock", "Quantités, entrepôts, transferts", ["stock", "entrepots"]],
  ["Comptabilité", "Pièces et TVA", ["pieces", "tva"]],
  ["Gérer", "Équipe, sécurité, données", ["utilisateurs", "securite", "journal-donnees", "telephone", "lexique"]],
];
/* Ancres de l'ancienne page unique → nouvelles pages. */
const OLD = { "tableau-de-bord": "a-faire", facturation: "factures", encaissement: "encaissements", relances: "relances", stock: "stock", pieces: "pieces", utilisateurs: "utilisateurs", parametres: "configurer", tva: "tva" };

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const slugify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const problems = [];

/* Dimensions d'une image WebP : évite que la page saute pendant le chargement. */
function size(name) {
  const file = `img/${name}.webp`;
  if (!existsSync(file)) { problems.push(`image absente : ${file}`); return [0, 0]; }
  const b = readFileSync(file);
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

const inline = (s) => esc(s)
  .replace(/\[\[(.+?)\]\]/g, '<span class="btn">$1</span>')
  .replace(/\(\((.+?)\)\)/g, "<kbd>$1</kbd>")
  .replace(/\[([^\]]+)\]\(([a-z-]+)\)/g, (_, text, to) => { if (!slugs.includes(to)) problems.push(`lien inconnu : ${to}`); return `<a href="${to}.html">${text}</a>`; })
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
  .replace(/(^|[^*])\*([^*]+)\*/g, "$1<i>$2</i>");

const picture = (name, alt, cls = "") => {
  const [w, h] = size(name);
  return `<a class="zoom ${cls}" href="img/${name}.webp"><img src="img/${name}.webp" alt="${esc(alt).replace(/"/g, "&quot;")}" width="${w}" height="${h}" loading="lazy"></a>`;
};

function parse(slug) {
  const lines = readFileSync(`contenu/${slug}.md`, "utf8").split(/\r?\n/);
  const a = { slug, title: "", lead: "", words: "", toc: [], html: "" };
  const out = [];
  let i = 0, faq = false;
  const take = (test) => { const r = []; while (i < lines.length && test(lines[i])) r.push(lines[i++]); return r; };
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("# ")) { a.title = l.slice(2); i++; continue; }
    if (l.startsWith("mots:")) { a.words = l.slice(5).trim(); i++; continue; }
    if (l.startsWith("## ")) {
      const t = l.slice(3), id = slugify(t);
      a.toc.push([id, t]); faq = t === "Questions fréquentes";
      out.push(`<h2 id="${id}">${inline(t)}</h2>`); i++; continue;
    }
    if (l.startsWith("> ")) {
      const t = l.slice(2); i++;
      if (!a.lead) { a.lead = t; continue; }
      const [, tag, body] = t.match(/^(Astuce|Exemple|Bon à savoir) : (.*)$/) || problems.push(`${slug} : encadré sans titre`) && [];
      out.push(`<aside class="note ${slugify(tag)}"><b>${tag}</b><p>${inline(body[0].toUpperCase() + body.slice(1))}</p></aside>`); continue;
    }
    if (l.startsWith("!")) {
      const [, kind, names, cap] = l.match(/^!(\w+) ([^|]+) \| (.*)$/);
      const list = names.trim().split(" ");
      out.push(`<figure class="${kind}"><div>${list.map((n) => picture(n, cap)).join("")}</div><figcaption>${inline(cap)}</figcaption></figure>`); i++; continue;
    }
    if (l.startsWith("flux:")) { out.push(`<ol class="flow">${l.slice(5).split(">").map((s) => `<li>${inline(s.trim())}</li>`).join("")}</ol>`); i++; continue; }
    if (l.startsWith("|")) {
      const [head, ...rows] = take((x) => x.startsWith("|")).map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim())));
      out.push(`<div class="tablewrap"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, k) => `<td data-h="${esc(head[k].replace(/<[^>]+>/g, ""))}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue;
    }
    if (/^\d+\. /.test(l)) { out.push(`<ol class="steps">${take((x) => /^\d+\. /.test(x)).map((x) => `<li>${inline(x.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`); continue; }
    if (l.startsWith("- ")) { out.push(`<ul>${take((x) => x.startsWith("- ")).map((x) => `<li>${inline(x.slice(2))}</li>`).join("")}</ul>`); continue; }
    if (faq && l.startsWith("? ")) {
      i++; const body = take((x) => x.trim() && !x.startsWith("? "));
      out.push(`<details><summary>${inline(l.slice(2))}</summary><p>${inline(body.join(" "))}</p></details>`); continue;
    }
    out.push(`<p>${inline(l)}</p>`); i++;
  }
  a.html = out.join("\n");
  a.text = a.html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
  if (!a.title || !a.lead) problems.push(`${slug} : titre ou résumé manquant`);
  return a;
}

const slugs = SECTIONS.flatMap((s) => s[2]);
for (const f of readdirSync("contenu")) if (!slugs.includes(f.replace(".md", ""))) problems.push(`article hors sommaire : ${f}`);
const pages = Object.fromEntries(slugs.map((s) => [s, parse(s)]));

const LOGO = readFileSync("logo.svg", "utf8").trim();
const nav = (current) => SECTIONS.map(([name, , list]) => `<div class="group"><h4>${name}</h4>${list.map((s) => `<a href="${s}.html"${s === current ? ' aria-current="page"' : ""}>${esc(pages[s].title)}</a>`).join("")}</div>`).join("");

const shell = ({ title, desc, current, body, cls }) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc).replace(/"/g, "&quot;")}">
<link rel="icon" href="logo.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
</head>
<body class="${cls}">
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="bar"><button class="burger" aria-expanded="false" aria-controls="menu">Sommaire</button><a href="index.html">Centre d'aide</a></header>
<nav class="side" id="menu" aria-label="Sommaire">
<a class="brand" href="index.html">${LOGO}<span>Neurocompta<small>Centre d'aide</small></span></a>
<div class="search"><input type="search" placeholder="Rechercher…" aria-label="Rechercher dans l'aide" autocomplete="off"><div class="results" hidden></div></div>
${nav(current)}
</nav>
<main id="contenu">
${body}
<footer>${APP} · Centre d'aide. Les captures montrent une entreprise fictive.</footer>
</main>
<script src="recherche.js" defer></script>
<script src="aide.js" defer></script>
</body>
</html>
`;

slugs.forEach((s, k) => {
  const a = pages[s], section = SECTIONS.find((x) => x[2].includes(s))[0];
  const link = (to, label, cls) => (to ? `<a class="${cls}" href="${to}.html"><small>${label}</small>${esc(pages[to].title)}</a>` : "<span></span>");
  writeFileSync(`${s}.html`, shell({
    title: `${a.title} · Aide ${APP}`, desc: a.lead, current: s, cls: "article",
    body: `<article>
<p class="crumb"><a href="index.html">Accueil</a> / ${section}</p>
<h1>${esc(a.title)}</h1>
<p class="lead">${inline(a.lead)}</p>
${a.toc.length > 2 ? `<nav class="toc" aria-label="Dans cet article"><b>Dans cet article</b>${a.toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
${a.html}
<nav class="around" aria-label="Articles voisins">${link(slugs[k - 1], "Précédent", "prev")}${link(slugs[k + 1], "Suivant", "next")}</nav>
</article>`,
  }));
});

writeFileSync("index.html", shell({
  title: `Centre d'aide ${APP}`, desc: `Guides pas à pas de ${APP} : ventes, encaissements, achats, stock, TVA, équipe.`, current: "", cls: "home",
  body: `<section class="hero"><h1>Comment pouvons-nous vous aider ?</h1>
<p>Des guides courts, pas à pas, avec les écrans de l'application.</p>
<div class="search big"><input type="search" placeholder="Ex. : corriger une facture" aria-label="Rechercher dans l'aide" autocomplete="off"><div class="results" hidden></div></div></section>
<section class="quick"><h2>Les plus utiles</h2><div>${[["premiers-pas", "Je débute"], ["factures", "Faire une facture"], ["avoirs", "Corriger une facture validée"], ["encaissements", "Enregistrer un paiement"], ["relances", "Relancer un client"], ["utilisateurs", "Inviter un collègue"]].map(([s, t]) => `<a href="${s}.html">${t}</a>`).join("")}</div></section>
<section class="topics">${SECTIONS.map(([name, sub, list]) => `<div class="topic"><h2>${name}</h2><p>${sub}</p><ul>${list.map((s) => `<li><a href="${s}.html">${esc(pages[s].title)}</a></li>`).join("")}</ul></div>`).join("")}</section>
<script>(function(){var m=${JSON.stringify(OLD)},k=location.hash.slice(1);if(Object.prototype.hasOwnProperty.call(m,k))location.replace(m[k]+".html")})()</script>`,
}));

writeFileSync("recherche.js", `window.AIDE=${JSON.stringify(slugs.map((s) => ({ u: `${s}.html`, t: pages[s].title, l: pages[s].lead, m: pages[s].words, h: pages[s].toc.filter((x) => x[1] !== "Questions fréquentes"), c: pages[s].text })))};\n`);

/* Une page dont l'article a disparu ne doit pas rester en ligne. */
for (const f of readdirSync(".")) if (f.endsWith(".html") && f !== "index.html" && !slugs.includes(f.slice(0, -5))) rmSync(f);
const used = new Set(slugs.flatMap((s) => [...pages[s].html.matchAll(/img\/([\w-]+)\.webp/g)].map((m) => m[1])));
for (const f of readdirSync("img")) if (!used.has(f.replace(/\.\w+$/, ""))) problems.push(`image inutilisée : ${f}`);
if (problems.length) { console.error([...new Set(problems)].join("\n")); process.exit(1); }
console.log(`${slugs.length} articles, ${used.size} images.`);
