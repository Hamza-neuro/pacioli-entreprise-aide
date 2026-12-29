/* Les écrans montrés dans les fiches. Le menu de gauche n'y est pas : l'image dure plus longtemps. */
const E = (nom, path, o = {}, prep = null) => ({ nom, run: async (t) => { await t.go(path); if (prep) await prep(t); await t.page(nom, o); } });
const W = (nom, path, prep) => ({ nom, run: async (t) => { await t.go(path); await prep(t); await t.box(nom); } });
const tab = (label) => async (t) => { await t.p.locator(".pf-tab", { hasText: label }).first().click(); await t.wait(300); };
/* Écran avec repères numérotés, dans l'ordre de la liste de la fiche. */
const R = (nom, path, h, marks, prep = null, ecran = undefined) => ({ nom, ecran, run: async (t) => { await t.go(path); if (prep) await prep(t); await t.page(nom, { h, marks: marks(t) }); } });
const first = (t, sel) => t.p.locator(sel).first();
const TEL = { width: 390, height: 780, phone: true };
const tel = (nom, path, prep = null) => ({ nom, ecran: TEL, run: async (t) => { await t.go(path); if (prep) await prep(t); await t.page(nom, { h: 780 }); } });

export const FICHES = [
  { nom: "reperes", run: async (t) => { await t.go("facture"); await t.page("reperes", { menu: true, h: 900, marks: [t.p.locator(".pf-nav"), t.p.locator(".pf-pagetabs"), t.p.locator(".pf-sidesearch"), t.p.locator(".pf-bell-side"), t.p.locator(".pf-help"), t.p.locator(".pf-side-foot")] }); } },
  E("accueil", "accueil", { h: 780 }), E("dashboard", "dashboard", { h: 860 }),
  E("pipeline", "pipeline", { h: 700 }), R("prospects", "leads", 700, (t) => [first(t, "tbody tr").locator("td").nth(1), first(t, "tbody tr").locator("select"), first(t, "tbody tr").getByRole("button", { name: /Convertir/ }), first(t, "tbody tr").getByRole("button", { name: /Planifier/ })]), E("contacts", "contacts", { h: 460 }), E("activites", "activities", { h: 620 }), E("rapports", "crmreports", { h: 760 }),
  R("factures", "facture", 760, (t) => [t.p.locator(".pf-tabs").first(), t.p.locator(".pf-search").first(), t.btn("Nouvelle facture"), first(t, "tbody tr").getByRole("button", { name: "Encaisser" }), first(t, "tbody tr").getByRole("button", { name: /Actions sur/ })]), R("devis", "devis", 520, (t) => [t.btn("Nouveau devis"), t.row("Accepté").getByRole("button", { name: "Commande" }), t.row("Accepté").getByRole("button", { name: "Créer une facture" })]), R("commandes", "commande", 480, (t) => [t.row("CC2600001").locator("td").nth(4), t.row("CC2600001").getByRole("button", { name: "Livrer" }), t.p.locator(".pf-tab", { hasText: "À livrer" })]), E("livraisons", "livraison", { h: 480 }), E("recurrentes", "recurring", { h: 440 }), R("clients", "clients", 620, (t) => [t.btn("Nouveau client"), t.btn("Importer Excel"), t.p.getByText("STE ATLAS DISTRIBUTION SARL").first()]),
  E("facture-actions", "facture", { h: 620 }, async (t) => { await t.p.locator("tbody tr").first().getByRole("button", { name: /Actions sur/ }).click(); await t.wait(200); }),
  E("demandes", "demandes", { h: 480 }), E("commandes-achat", "commandes", { h: 480 }), E("factures-achat", "achats", { h: 620 }), E("fournisseurs", "fournisseurs", { h: 520 }), R("a-payer", "suivi", 620, (t) => [t.p.getByRole("button", { name: "Payer", exact: true }).first(), t.btn("Liste des virements")]),
  E("caisse", "caisse", { h: 800 }), R("relances", "relances", 640, (t) => [t.p.locator(".pf-relance select").first(), t.p.locator(".pf-relance").first().getByRole("button", { name: "Relancer" })]), E("balance-agee", "aged", { h: 560 }),
  R("stock", "stock", 760, (t) => [t.btn("Commander"), t.p.getByText("Alertes uniquement")], null, { width: 1440, height: 900 }), E("stock-historique", "stock", { h: 640 }, tab("Historique")), E("stock-entrepots", "stock", { h: 560 }, tab("Entrepôts")), E("produits", "products", { h: 640 }),
  E("pieces", "inbox", { h: 640 }), R("tva", "vat", 640, (t) => [t.p.getByText("Trimestre dernier"), t.p.getByRole("button", { name: "Encaissement" }), t.p.getByRole("button", { name: "Au paiement" }), t.btn("Export déclaration")]),
  { nom: "cloture", run: async (t) => { await t.go("settings"); await tab("Devise & numérotation")(t); await t.shot("cloture", t.p.locator("label.pf-field", { hasText: /cl[ôo]tur/i }).first(), { w: 760, h: 320 }); } },
  W("suivi-relance", "relances", async (t) => { await t.p.locator(".pf-relance", { hasText: "INFODIS" }).getByRole("button", { name: "Relancer" }).click(); await t.wait(400); }),
  W("facture-edition", "livraison", async (t) => { await t.btn("Créer une facture").click(); await t.wait(300); }),
  W("facture-achat", "receptions", async (t) => { await t.btn("Créer une facture").click(); await t.wait(300); }), E("utilisateurs", "team", { h: 480 }),
  ...[["entreprise", "Entreprise", 860], ["numerotation", "Devise & numérotation", 760], ["documents", "Documents", 860], ["emails", "E-mails", 700], ["whatsapp", "WhatsApp", 700], ["relances", "Relances", 640], ["notifications", "Notifications", 700], ["crm", "CRM", 640], ["donnees", "Données", 520]].map(([n, l, h]) => E("reglages-" + n, "settings", { h }, tab(l))),
  E("notifications", "facture", { h: 760 }, async (t) => { await t.p.locator(".pf-bell-side").click(); await t.p.locator(".pf-notif").first().waitFor(); }),
  E("client-360", "clients", { h: 820 }, async (t) => { await t.p.getByText("RIAD CONCEPT HÔTELS").first().click(); await t.wait(400); }),
  W("caisse-transfert", "caisse", async (t) => { await t.btn("Ajouter").click(); await t.p.getByText("Mouvement entre caisses").click(); await t.wait(200); }),
  tel("tel-accueil", "accueil"), tel("tel-factures", "facture"),
  tel("tel-creer", "facture", async (t) => { await t.p.locator(".pf-tabbar-add").click(); await t.wait(350); }),
  tel("tel-menu", "accueil", async (t) => { await t.p.locator(".pf-tabbar button", { hasText: "Plus" }).click(); await t.wait(350); }),
];
