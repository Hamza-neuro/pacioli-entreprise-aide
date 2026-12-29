/* Fabrique le centre d'aide : lecons/*.md et contenu/*.md → pages HTML. Sans dépendance.
   Usage : node build.mjs   (voir README.md pour la syntaxe des articles) */
import { readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from "node:fs";

const APP = "Neurocompta Entreprise";
/* Les leçons, dans l'ordre où on les suit. */
const LESSONS = ["preparer", "premiere-facture", "enregistrer-paiement", "corriger-facture", "devis-facture", "relancer-client", "payer-fournisseur", "suivre-stock", "tenir-caisse", "inviter-collegue"];
/* Les fiches, par thème. */
const SECTIONS = [
  ["Démarrer", "Prendre en main l'application", ["premiers-pas", "a-faire", "notifications", "configurer", "clients", "produits"]],
  ["Vendre", "Du premier contact à la facture", ["parcours-vente", "prospects", "pipeline", "devis", "commandes-livraisons", "factures", "avoirs", "recurrentes", "envoyer"]],
  ["Être payé", "Encaisser et relancer", ["encaissements", "relances", "balance-agee"]],
  ["Acheter", "De la demande au règlement", ["demandes-achat", "commandes-receptions", "factures-achat", "fournisseurs"]],
  ["Argent et stock", "Caisse, quantités, entrepôts", ["caisse", "stock", "entrepots"]],
  ["Comptabilité", "Pièces et TVA", ["pieces", "tva"]],
  ["Gérer", "Équipe, sécurité, données", ["utilisateurs", "securite", "journal-donnees", "telephone", "lexique"]],
];
/* Questions de la page d'accueil. */
const STUCK = [
  ["J'ai fait une erreur sur une facture validée", "Elle ne se modifie plus. Faites un **avoir** : il annule la facture, en tout ou en partie. Suivez la leçon [Corriger une facture](corriger-facture)."],
  ["Je ne retrouve pas une facture", "Appuyez sur ((Ctrl)) + ((K)), ou cliquez sur **Rechercher** dans le menu. Tapez son numéro ou le nom du client."],
  ["Un écran ou un bouton manque", "Votre administrateur ne vous l'a pas ouvert. Il peut le faire dans **Réglages → Utilisateurs**. Sur téléphone, les réglages ne s'affichent pas : prenez un ordinateur."],
  ["Je n'arrive pas à valider", "Votre rôle permet de préparer la pièce, pas de l'émettre. Enregistrez le brouillon et prévenez la personne qui valide."],
  ["J'ai enregistré un paiement par erreur", "Ouvrez la facture par **⋯ → Paiements**, puis cliquez sur la corbeille au bout de la ligne du paiement."],
  ["J'ai oublié mon mot de passe", "Sur l'écran de connexion, cliquez sur **Mot de passe oublié ?**. Si l'e-mail n'arrive pas, votre administrateur peut vous définir un mot de passe."],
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

/* Espaces insécables avant la ponctuation double et dans les guillemets. */
const inline = (s) => esc(s)
  .replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0")
  .replace(/\[\[(.+?)\]\]/g, '<span class="btn">$1</span>')
  .replace(/\(\((.+?)\)\)/g, "<kbd>$1</kbd>")
  .replace(/\[([^\]]+)\]\(([a-z-]+)\)/g, (_, text, to) => { if (!slugs.includes(to) && !LESSONS.includes(to)) problems.push(`lien inconnu : ${to}`); return `<a href="${to}.html">${text}</a>`; })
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

/* Une leçon : des étapes d'un seul geste. Champs : carte, mots, situation, essai,
   puis par étape texte, cle, image, voir, bloque ; enfin quiz, acquis, fiches. */
function parseLesson(slug) {
  const a = { slug, title: "", lead: "", words: "", steps: [], quiz: null };
  let step = null;
  for (const l of readFileSync(`lecons/${slug}.md`, "utf8").split(/\r?\n/)) {
    if (!l.trim()) continue;
    const [, key, value] = l.match(/^(carte|mots|situation|essai|cle|voir|bloque|quiz|acquis|fiches): (.*)$/) || [];
    if (l.startsWith("# ")) a.title = l.slice(2);
    else if (l.startsWith("> ")) a.lead = l.slice(2);
    else if (l.startsWith("## ")) a.steps.push(step = { title: l.slice(3), text: [] });
    else if (key === "quiz") a.quiz = { q: value, answers: [] };
    else if (key === "mots") a.words = value;
    else if (key === "acquis") a.learnt = value.split(" | ");
    else if (key === "fiches") a.sheets = value.split(" ");
    else if (["cle", "voir", "bloque"].includes(key)) step[key] = value;
    else if (key) a[key] = value;
    else if (a.quiz && /^[-+] .+ = /.test(l)) { const [t, r] = l.slice(2).split(" = "); a.quiz.answers.push({ ok: l[0] === "+", t, r }); }
    else if (l.startsWith("!")) [step.img, step.alt] = l.slice(1).split(" | ");
    else if (step && !a.quiz) step.text.push(l);
    else problems.push(`${slug} : ligne non comprise : ${l.slice(0, 50)}`);
  }
  for (const k of ["title", "lead", "carte", "situation", "essai", "quiz", "learnt", "sheets"]) if (!a[k]) problems.push(`${slug} : ${k} manquant`);
  a.steps.forEach((x, k) => { if (!x.text.length || !x.voir || !x.img) problems.push(`${slug} : étape ${k + 1} incomplète`); });
  if (a.quiz?.answers.filter((x) => x.ok).length !== 1) problems.push(`${slug} : le quiz doit avoir une seule bonne réponse`);
  for (const s of a.sheets || []) if (!slugs.includes(s)) problems.push(`${slug} : fiche inconnue : ${s}`);
  const keyBox = (v) => {
    const [intro, ...cols] = v.split(" | ");
    return `<div class="cle"><p><b>À retenir.</b> ${inline(intro)}</p><div class="cols">${cols.map((c) => { const [h, t] = c.split(" = "); return `<div><h3>${inline(h)}</h3><p>${inline(t)}</p></div>`; }).join("")}</div></div>`;
  };
  a.html = a.steps.map((x, k) => `<li class="etape" id="etape-${k + 1}"><div class="num" aria-hidden="true">${k + 1}</div><div class="corps"><h2>${inline(x.title)}</h2>
${x.text.map((t) => `<p class="faire">${inline(t)}</p>`).join("")}${x.cle ? keyBox(x.cle) : ""}<div class="vue" style="max-width:${Math.min(760, Math.round(size(x.img)[0] * .56))}px">${picture(x.img, x.alt)}</div>
<p class="voir"><b>Vous devez voir</b> ${inline(x.voir)}</p>${x.bloque ? `<details><summary>Ça ne marche pas ?</summary><p>${inline(x.bloque)}</p></details>` : ""}
<button class="fait" type="button" aria-pressed="false">C'est fait</button></div></li>`).join("\n");
  a.toc = a.steps.map((x, k) => [`etape-${k + 1}`, x.title]);
  a.text = [a.situation, ...a.steps.flatMap((x) => [x.title, ...x.text, x.voir, x.bloque || ""])].join(" ").replace(/[*[\]()]/g, " ");
  return a;
}

const slugs = SECTIONS.flatMap((s) => s[2]);
for (const [dir, list] of [["contenu", slugs], ["lecons", LESSONS]]) for (const f of readdirSync(dir)) if (!list.includes(f.replace(".md", ""))) problems.push(`page hors sommaire : ${dir}/${f}`);
const pages = Object.fromEntries(slugs.map((s) => [s, parse(s)]));
const lessons = Object.fromEntries(LESSONS.map((s) => [s, parseLesson(s)]));
const lessonFor = (sheet) => LESSONS.find((s) => lessons[s].sheets[0] === sheet) || LESSONS.find((s) => lessons[s].sheets.includes(sheet));

const BRAND = `<a class="brand" href="index.html"><img src="logo-blanc.png" alt="Neurocompta" width="534" height="87"><small>Entreprise · Centre d'aide</small></a>`;
const item = (s, title, current, n = "") => `<a href="${s}.html"${s === current ? ' aria-current="page"' : ""}${n ? ` data-lecon="${s}"` : ""}>${n ? `<i>${n}</i>` : ""}${esc(title)}</a>`;
const nav = (current) => `<div class="group lecons"><h2>Leçons</h2>${LESSONS.map((s, k) => item(s, lessons[s].title, current, k + 1)).join("")}</div>
<div class="group"><h2>Fiches à consulter</h2>${SECTIONS.map(([name, , list]) => `<details${list.includes(current) ? " open" : ""}><summary>${name}</summary>${list.map((s) => item(s, pages[s].title, current)).join("")}</details>`).join("")}</div>`;

const shell = ({ title, desc, current, body, cls }) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc).replace(/"/g, "&quot;")}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
</head>
<body class="${cls}">
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="bar">${BRAND}<button class="burger" aria-expanded="false" aria-controls="menu">Sommaire</button></header>
<nav class="side" id="menu" aria-label="Sommaire">
${BRAND}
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
  const lesson = lessonFor(s);
  const link = (to, label, cls) => (to ? `<a class="${cls}" href="${to}.html"><small>${label}</small>${esc(pages[to].title)}</a>` : "<span></span>");
  writeFileSync(`${s}.html`, shell({
    title: `${a.title} · Aide ${APP}`, desc: a.lead, current: s, cls: "article",
    body: `<article>
<p class="crumb"><a href="index.html">Accueil</a> / ${section}</p>
<h1>${esc(a.title)}</h1>
<p class="lead">${inline(a.lead)}</p>
${lesson ? `<p class="vers">Première fois ? Suivez plutôt la leçon <a href="${lesson}.html">${esc(lessons[lesson].title)}</a>, étape par étape.</p>` : ""}
${a.toc.length > 2 ? `<nav class="toc" aria-label="Dans cet article"><b>Dans cet article</b>${a.toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
${a.html}
<nav class="around" aria-label="Articles voisins">${link(slugs[k - 1], "Précédent", "prev")}${link(slugs[k + 1], "Suivant", "next")}</nav>
</article>`,
  }));
});

LESSONS.forEach((s, k) => {
  const a = lessons[s], next = LESSONS[k + 1];
  writeFileSync(`${s}.html`, shell({
    title: `${a.title} · Leçon ${k + 1} · Aide ${APP}`, desc: a.lead, current: s, cls: "lecon",
    body: `<div class="avance" data-lecon="${s}" data-total="${a.steps.length}"><span>Leçon ${k + 1} sur ${LESSONS.length}</span><span class="compte" role="status">0 étape sur ${a.steps.length}</span><div class="barre" aria-hidden="true"><i></i></div></div>
<article>
<h1>${esc(a.title)}</h1>
<p class="lead">${inline(a.lead)}</p>
<div class="situation"><p><b>La situation.</b> ${inline(a.situation)}</p><p class="essai">${inline(a.essai)}</p><p class="mobile">Sur téléphone, le menu s'ouvre avec <b>Plus</b>, en bas de l'écran.</p></div>
<ol class="etapes">${a.html}</ol>
<section class="quiz" id="quiz"><h2>Avez-vous retenu l'essentiel ?</h2><p>${inline(a.quiz.q)}</p>
${a.quiz.answers.map((x) => `<button type="button"${x.ok ? " data-ok" : ""} data-r="${esc(x.r).replace(/"/g, "&quot;")}">${inline(x.t)}</button>`).join("")}<p role="status"></p></section>
<section class="fin"><h2>Vous savez maintenant</h2><ul>${a.learnt.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>
${next ? `<a class="suite" href="${next}.html"><small>Leçon suivante</small>${esc(lessons[next].title)}</a>` : `<a class="suite" href="index.html"><small>Vous avez fait le tour</small>Revenir à l'accueil de l'aide</a>`}
<p>Pour aller plus loin : ${a.sheets.map((x) => `<a href="${x}.html">${esc(pages[x].title)}</a>`).join(", ")}.</p></section>
</article>`,
  }));
});

writeFileSync("index.html", shell({
  title: `Centre d'aide ${APP}`, desc: `Apprenez ${APP} en faisant : dix leçons pas à pas, puis des fiches à consulter.`, current: "", cls: "home",
  body: `<section class="hero"><h1>Apprenez en faisant</h1>
<p>Chaque leçon part d'une situation réelle. Elle vous montre où cliquer, puis ce que vous devez voir.</p>
<div class="search big"><input type="search" placeholder="Une question ? Ex. : corriger une facture" aria-label="Rechercher dans l'aide" autocomplete="off"><div class="results" hidden></div></div></section>
<section class="bloc"><h2>Vos leçons, dans l'ordre</h2><p class="bilan">Vous débutez ? Commencez par la première.</p>
<ol class="parcours">${LESSONS.map((s, k) => `<li><a href="${s}.html" data-lecon="${s}" data-total="${lessons[s].steps.length}"><span class="n">${k + 1}</span><span><b>${esc(lessons[s].title)}</b><small>${inline(lessons[s].carte)}</small></span><em>${k ? `${lessons[s].steps.length} étapes` : "Commencer"}</em></a></li>`).join("")}</ol></section>
<section class="bloc"><h2>Vous êtes bloqué ?</h2>${STUCK.map(([q, r]) => `<details><summary>${q}</summary><p>${inline(r)}</p></details>`).join("")}</section>
<section class="bloc"><h2>Fiches à consulter</h2><p>Tout le détail, écran par écran, quand vous connaissez déjà les bases.</p><div class="topics">${SECTIONS.map(([name, sub, list]) => `<div class="topic"><h3>${name}</h3><p>${sub}</p><ul>${list.map((s) => `<li><a href="${s}.html">${esc(pages[s].title)}</a></li>`).join("")}</ul></div>`).join("")}</div></section>
<script>(function(){var m=${JSON.stringify(OLD)},k=location.hash.slice(1);if(Object.prototype.hasOwnProperty.call(m,k))location.replace(m[k]+".html")})()</script>`,
}));

const all = [...LESSONS.map((s) => [lessons[s], 1]), ...slugs.map((s) => [pages[s], 0])];
writeFileSync("recherche.js", `window.AIDE=${JSON.stringify(all.map(([a, k]) => ({ k, u: `${a.slug}.html`, t: a.title, l: a.lead, m: a.words, h: a.toc.filter((x) => x[1] !== "Questions fréquentes"), c: a.text })))};\n`);

/* Une page dont l'article a disparu ne doit pas rester en ligne. */
for (const f of readdirSync(".")) if (f.endsWith(".html") && f !== "index.html" && !pages[f.slice(0, -5)] && !lessons[f.slice(0, -5)]) rmSync(f);
const used = new Set(all.flatMap(([a]) => [...a.html.matchAll(/img\/([\w-]+)\.webp/g)].map((m) => m[1])));
for (const f of readdirSync("img")) if (!used.has(f.replace(/\.\w+$/, ""))) problems.push(`image inutilisée : ${f}`);
if (problems.length) { console.error([...new Set(problems)].join("\n")); process.exit(1); }
console.log(`${LESSONS.length} leçons, ${slugs.length} fiches, ${used.size} images.`);
