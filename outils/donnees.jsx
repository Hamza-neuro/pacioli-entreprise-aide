/* Entreprise fictive des captures. Chargé par captures.mjs, jamais par le site. */
import React from "react";
import { createRoot } from "react-dom/client";
import "/src/styles.css";
import Shell from "/src/Shell.jsx";
import * as ui from "/src/ui.jsx";
import * as seed from "/src/lib/seed.js";
import { NotificationsProvider } from "/src/notifications.jsx";
import { ROLE_MODELS } from "/src/lib/users.js";

const scene = new URLSearchParams(location.search).get("s");
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const COMPANY = { name: "NOVA ÉQUIPEMENTS", address: "12, rue des Orangers", city: "Casablanca", country: "MA", ice: "000000000000000", rc: "00000", if: "00000000", patente: "", capital: "", website: "", contact: "Yasmine Berrada", phone: "+212 500 00 00 00", email: "contact@nova-equipements.example", bank: "Banque Exemple", rib: "000 000 0000000000000000 00", swift: "", logo: null };
const settings = seed.withDefaults(null);
settings.company = COMPANY;

const roles = ["Commercial", "Magasinier"].map((n, i) => ({ id: "r" + i, ...ROLE_MODELS.find((m) => m.name === n) }));
const perso = { id: "p1", personal: true, name: "Salma Idrissi", matrix: { dashboard: "read", facture: "write", avoir: "write", clients: "write", reminders: "write" }, actions: { facture: ["create", "edit", "pay"], avoir: ["create", "edit"], clients: ["create", "edit"] } };
const user = (id, name, mail, x) => ({ id, name, email: mail + "@nova-equipements.example", role: "user", status: "actif", permissions: [], ...x });
const boss = user("u1", "Yasmine Berrada", "yasmine", { role: "admin" });
const team = [boss, user("u2", "Salma Idrissi", "salma", { customRoleId: "p1" }), user("u3", "Mehdi Lahlou", "mehdi", { customRoleId: "r0" }), user("u4", "Karim Tazi", "karim", { customRoleId: "r1" })];

/* ---------- Les leçons : très peu de données, pour que l'œil trouve tout de suite. ---------- */
function lesson() {
  const client = (id, name, city) => ({ id, name, city, country: "MA", currency: "MAD", payTerms: 30, email: "achats@" + id + ".example", ice: "000000000000000", address: "", phone: "" });
  const item = (id, ref, label, price, unit, x = {}) => ({ id, ref, label, price, vat: 20, unit, type: "service", trackStock: false, openingStock: 0, stockAlert: 0, cost: 0, costMethod: "standard", ...x });
  const inv = (id, number, clientId, ago, label, qty, price, x = {}) => ({ id, type: "facture", number, clientId, currency: "MAD", rate: 1, date: day(-ago), dueDate: day(30 - ago), status: "validé", lines: [{ id: id + "l", ref: "", label, qty, price, vat: 20, discount: 0, unit: "unité" }], notes: "", payments: [], ...x });
  const suppliers = [{ id: "s1", name: "BUREAU PLUS", category: "Matériel", ice: "", if: "", contact: "", email: "", phone: "", address: "", city: "Casablanca", country: "MA", currency: "MAD", payTerms: 30, rib: "", notes: "" }, { id: "s2", name: "IMMO CENTRE", category: "Loyer", ice: "", if: "", contact: "", email: "", phone: "", address: "", city: "Casablanca", country: "MA", currency: "MAD", payTerms: 10, rib: "", notes: "" }];
  const d = {
    settings, roles, team: [boss],
    clients: [client("atlas", "ATLAS BUREAUTIQUE", "Rabat"), client("riad", "RIAD CONCEPT HÔTELS", "Marrakech"), client("souss", "SOUSS EXPORT", "Agadir")],
    products: [item("p1", "ECR-24", "Écran 24 pouces", 1500, "unité"), item("p2", "INST", "Installation sur site", 800, "forfait")],
    docs: [inv("a", "F2600002", "atlas", 3, "Installation sur site", 1, 4200), inv("b", "F2600001", "souss", 9, "Installation sur site", 1, 2600)],
    suppliers, warehouses: [{ id: "w1", name: "Entrepôt principal", code: "CASA", primary: true, active: true }],
  };
  const riad = inv("r", "F2600003", "riad", 0, "Écran 24 pouces", 2, 1500);
  if (scene === "preparer") return { ...d, settings: { ...settings, company: { ...COMPANY, name: "", address: "", city: "", ice: "", bank: "", rib: "", rc: "", if: "", contact: "", phone: "", email: "" } }, clients: [], products: [], docs: [] };
  if (scene === "paiement") d.docs.unshift(riad);
  if (scene === "corriger") d.docs.unshift({ ...inv("x", "F2600003", "atlas", 0, "Écran 24 pouces", 3, 1500) });
  if (scene === "relancer") d.docs = [inv("r", "F2600003", "riad", 12, "Écran 24 pouces", 2, 1500), inv("a", "F2600002", "atlas", 45, "Installation sur site", 1, 4200), inv("b", "F2600001", "souss", 9, "Installation sur site", 1, 2600)];
  if (scene === "stock") d.products = [item("p1", "ECR-24", "Écran 24 pouces", 1500, "unité", { type: "produit", trackStock: true, openingStock: 6, stockAlert: 5, cost: 1100 }), item("p3", "CLA-01", "Clavier sans fil", 350, "unité", { type: "produit", trackStock: true, openingStock: 24, stockAlert: 5, cost: 210 })];
  if (scene === "caisse") {
    d.cashboxes = [{ id: "k1", name: "Caisse principale", code: "SIEGE", managerId: "u1", active: true, note: "" }];
    d.cashmoves = [{ id: "m1", cashboxId: "k1", date: day(-6), kind: "entree", amount: 2000, category: "Fond de caisse", label: "Fond de départ", ref: "", opening: true, createdBy: "Yasmine Berrada" }];
  }
  return d;
}

/* ---------- Les fiches : une entreprise en activité, avec un cas de chaque sorte. ---------- */
function busy() {
  const NAMES = { p1: ["LOG-LIC", "Licence logiciel, abonnement annuel"], p2: ["SRV-INS", "Installation et paramétrage"], p3: ["SRV-FOR", "Formation utilisateurs"], p4: ["SRV-SUP", "Support et maintenance"] };
  const products = seed.seedProducts.map((p) => (NAMES[p.id] ? { ...p, ref: NAMES[p.id][0], label: NAMES[p.id][1] } : p));
  products.push({ ...products.find((p) => p.id === "p7"), id: "p8", ref: "MAT-ECR", label: "Écran 27 pouces", price: 2400, openingStock: 22, stockAlert: 4, cost: 1650 });
  const mail = (s) => String(s || "").toLowerCase().replace(/sarl|sas|sa\b|ste/g, "").normalize("NFD").replace(/[^a-z0-9 ]/g, "").trim().replace(/ +/g, "-");
  const clean = (x) => ({ ...x, ice: x.ice ? "000000000000000" : "", if: x.if ? "00000000" : "", rib: x.rib ? "000 000 0000000000000000 00" : "", phone: x.phone ? "+212 500 00 00 00" : "", email: x.email ? `contact@${mail(x.name || x.company || x.lastName)}.example` : "" });
  /* Mêmes libellés d'article partout, et les noms de l'équipe fictive. */
  const label = (l) => { const o = seed.seedProducts.find((p) => p.ref === l.ref), n = o && products.find((p) => p.id === o.id); return n ? { ...l, ref: n.ref, label: l.label.startsWith("Avoir") ? l.label : n.label } : l; };
  const people = (o) => JSON.parse(JSON.stringify(o).replaceAll("Administrateur", "Yasmine Berrada").replaceAll("Salma Comptable", "Salma Idrissi").replaceAll("Neurocompta Entreprise", "logiciel"));
  const lines = (list) => people(list).map((d) => ({ ...d, ...(d.lines ? { lines: d.lines.map(label) } : {}), ...(d.status === "payé" && !d.payments?.length ? { payments: [{ id: d.id + "r", date: d.paidDate || d.date, amount: d.lines.reduce((n, l) => n + l.qty * l.price * (1 - (l.discount || 0) / 100) * (1 + l.vat / 100), 0), method: "Virement", note: "" }] } : {}) }));
  const extra = [
    { id: "n1", type: "facture", number: "F2600106", clientId: "c6", currency: "MAD", rate: 1, date: "2026-06-23", dueDate: "2026-07-23", status: "validé", payments: [], notes: "", lines: [{ id: "n1a", ref: "MAT-NUC", label: "Mini-PC / NUC bureautique", type: "produit", qty: 10, price: 6500, vat: 20, discount: 0, unit: "pièce" }, { id: "n1b", ref: "SRV-FOR", label: "Formation utilisateurs", qty: 2, price: 4500, vat: 20, discount: 0, unit: "jour" }] },
    ...[["F2600099", "c7", "2026-05-22", 80000], ["F2600098", "c6", "2026-05-20", 19500], ["F2600097", "c7", "2026-04-28", 96000], ["F2600096", "c1", "2026-03-30", 42000], ["F2600095", "c6", "2026-02-18", 61000], ["F2600094", "c3", "2026-01-21", 35000]].map(([number, clientId, date, price]) => ({ id: number, type: "facture", number, clientId, currency: "MAD", rate: 1, date, dueDate: date, paidDate: date, status: "payé", notes: "", lines: [{ id: number + "l", ref: "SRV-INS", label: "Installation et paramétrage", qty: 1, price, vat: 20, discount: 0, unit: "forfait" }] })),
  ];
  const s = structuredClone(settings);
  return {
    settings: s, roles: [...roles, perso], team, products,
    clients: [...seed.seedClients.map(clean), clean({ id: "c6", name: "RIAD CONCEPT HÔTELS", ice: "0", email: "x", phone: "x", address: "Route de l'Ourika", city: "Marrakech", country: "MA", currency: "MAD", payTerms: 30 }), clean({ id: "c7", name: "AGRO SOUSS EXPORT", ice: "0", email: "x", phone: "x", address: "Zone industrielle", city: "Agadir", country: "MA", currency: "MAD", payTerms: 30 })],
    docs: lines([...extra, ...seed.seedDocs]), purchases: lines(seed.seedPurchases), suppliers: seed.seedSuppliers.map(clean), warehouses: seed.seedWarehouses,
    leads: people(seed.seedLeads).map(clean), contacts: (seed.seedContacts || []).map(clean), opportunities: people(seed.seedOpportunities), activities: people(seed.seedActivities),
    recurring: people(seed.seedRecurring || []), cashboxes: seed.seedCashboxes, cashmoves: people(seed.seedCashmoves), cashtransfers: people(seed.seedCashtransfers),
    movements: people(seed.seedMovements || []), transfers: people(seed.seedTransfers || []),
    pieces: [["frais", "Note_de_frais_Tanger.jpg", "image/jpeg"], ["achat", "Loyer_juin.pdf", "application/pdf"], ["releve", "Releve_mai.pdf", "application/pdf"]].map(([kind, name, mime], i) => ({ id: "pc" + i, kind, name, mime, size: 214000, status: "depose", note: "", uploadedBy: "Salma Idrissi", createdAt: day(-i - 1) })),
  };
}

const data = scene === "fiches" ? busy() : lesson();
const no = async () => {};
const provider = { initial: data, save() {} };
const Toast = ui.ToastProvider, Confirm = ui.ConfirmProvider;
/* Quelques notifications : dans l'application, c'est la base qui les crée. */
const at = (h) => new Date(Date.now() - h * 36e5).toISOString();
const NOTES = [
  { event: "demande.soumise", level: "important", created_at: at(.4), table_name: "purchases", data: { label: "DA2600004", party: "Karim Tazi", amount: 9900, currency: "MAD", reason: "Stock d'écrans presque épuisé" } },
  { event: "facture.paiement", created_at: at(1.5), table_name: "documents", data: { label: "F2600104", party: "GROUPE MERIDIEN SA", amount: 20000, currency: "MAD", by: "Salma Idrissi" } },
  { event: "stock.seuil", created_at: at(3), table_name: "products", data: { label: "Imprimante laser réseau", qty: 4, alert: 5, unit: "pièces" } },
  { event: "devis.accepte", created_at: at(20), read_at: at(18), table_name: "documents", data: { label: "DV2600012", party: "RIAD CONCEPT HÔTELS", amount: 48000, currency: "MAD", by: "Mehdi Lahlou" } },
  { event: "facture.retard", created_at: at(26), read_at: at(18), table_name: "documents", data: { label: "F2600103", party: "TECHNO MAGHREB SARL", days: 15, amount: 42000, currency: "MAD" } },
].map((n, i) => ({ id: 90 - i, level: "normal", record_id: "n" + i, ...n }));
const notes = scene === "fiches" ? { unread: async () => NOTES.filter((n) => !n.read_at), prefs: async () => ({}), list: async (o) => NOTES.filter((n) => !o.unread || !n.read_at), setRead: no, readAll: no, archive: no, savePrefs: no } : null;
createRoot(document.getElementById("root")).render(
  <Toast><Confirm><NotificationsProvider remote={notes}><Shell provider={provider} fixedUser={boss} invite={no} createWithPassword={no} setUserPassword={no} resetMfa={no} sendEmail={no} onLogout={no} /></NotificationsProvider></Confirm></Toast>);
