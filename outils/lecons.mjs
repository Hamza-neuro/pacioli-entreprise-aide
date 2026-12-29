/* Le chemin suivi pour chaque leçon, une capture par geste : img/l-<leçon>-<étape>.webp */
const L = (nom, run) => ({ nom, run: (t) => run(t, (n, loc, o) => t.shot(`l-${nom}-${n}`, loc, o)) });
const NAV = { w: 420, h: 330, dx: 90 };

export const LECONS = [
  L("preparer", async (t, s) => {
    const f = (label) => t.p.locator("label.pf-field", { hasText: label }).first();
    const put = async (label, v) => f(label).locator("input").first().fill(v);
    await t.go("accueil");
    await s(1, t.menu("Réglages"), { ...NAV, dy: -90 }); await t.menu("Réglages").click();
    await put("Raison sociale", "NOVA ÉQUIPEMENTS"); await put("Adresse", "12, rue des Orangers"); await put("Ville", "Casablanca");
    await s(2, f("Raison sociale"), { w: 440, h: 420, dy: 130, dx: 112 });
    await put("Banque", "Banque Exemple"); await put("RIB / IBAN", "000 000 0000000000000000 00");
    await s(3, f("RIB / IBAN"), { w: 440, h: 260, dx: 112 });
    await s(4, t.btn("Enregistrer"), { w: 420, h: 130, dy: -10 }); await t.btn("Enregistrer").click(); await t.wait(400);
    await t.menu("Ventes").click(); await t.tab("Clients").click(); await t.wait(300);
    await s(5, t.tab("Clients"), { w: 900, h: 300, dx: -200, dy: 90 });
    await t.btn("Nouveau client").click();
    await t.field("Raison sociale").locator("input").fill("RIAD CONCEPT HÔTELS"); await t.field("E-mail").locator("input").fill("achats@riad.example"); await t.field("Ville").locator("input").fill("Marrakech");
    await s(6, t.field("Raison sociale"), { w: 340, h: 300, dy: 70 });
    await t.modal.getByRole("button", { name: "Enregistrer" }).click(); await t.wait(400);
    await t.menu("Stock & articles").click(); await t.tab("Produits & services").click(); await t.wait(300);
    await s(7, t.btn("Nouvel article"), { w: 620, h: 300, dy: 60 });
    await t.btn("Nouvel article").click();
    await t.field("Référence").locator("input").fill("ECR-24"); await t.field("Type").locator("select").selectOption("produit");
    await t.field("Désignation").locator("input").fill("Écran 24 pouces"); await t.field("Prix unitaire HT").locator("input").fill("1500"); await t.field("Stock initial").locator("input").fill("10"); await t.field("Seuil").locator("input").fill("3");
    await s(8, t.field("Désignation"), { w: 620, h: 400, dy: 0 });
    await t.modal.getByRole("button", { name: "Enregistrer" }).click(); await t.wait(400);
    await s(9, t.row("Écran 24 pouces"), { w: 980, h: 200 });
  }),

  L("facture", async (t, s) => {
    await t.go("accueil");
    await s(1, t.menu("Ventes"), { ...NAV, dy: 60 }); await t.menu("Ventes").click(); await t.wait(300);
    await s(2, t.btn("Nouvelle facture"), { w: 520, h: 330, dy: 80 }); await t.btn("Nouvelle facture").click();
    await t.field("Client").locator("select").selectOption({ label: "RIAD CONCEPT HÔTELS" }); await s(3, t.field("Client"), { w: 460, h: 260, dy: 60 });
    const cat = t.p.getByLabel("Ajouter depuis le catalogue"); await s(4, cat, { w: 440, h: 330, dy: 80 });
    await cat.selectOption({ index: 1 }); const qty = t.p.locator(".pf-modal tbody input").nth(1); await qty.fill("2");
    await s(5, qty, { w: 900, h: 330, dy: 100 });
    await t.field("Statut").locator("select").selectOption("validé"); await s(6, t.field("Statut"), { w: 460, h: 260 });
    const ok = t.modal.getByRole("button", { name: "Enregistrer" }); await s(7, ok, { w: 440, h: 260 }); await ok.click(); await t.wait(450);
    await t.row("RIAD").getByText(/F26/).click(); await t.wait(700); await t.box("l-facture-8");
  }),

  L("paiement", async (t, s) => {
    await t.go("facture");
    const enc = t.row("RIAD").getByRole("button", { name: "Encaisser" }); await s(1, enc, { w: 700, h: 250, dy: 10 }); await enc.click();
    await s(2, t.modal.getByText("Reste dû", { exact: true }).locator(".."), { w: 640, h: 230 });
    await t.field("Montant").locator("input").fill("1600"); await s(3, t.field("Montant"), { w: 640, h: 230 });
    await t.field("Note").locator("input").fill("Virement du 25/06"); const add = t.btn("Ajouter", t.modal); await s(4, add, { w: 640, h: 230 }); await add.click();
    await s(5, t.modal.locator("tbody tr").first(), { w: 640, h: 330, dy: -30 });
    await t.btn("Fermer", t.modal.locator("..")).click().catch(() => t.p.getByRole("button", { name: "Fermer" }).last().click()); await t.wait(400);
    await s(6, t.row("RIAD"), { w: 1000, h: 210 });
    await t.row("RIAD").getByRole("button", { name: "Encaisser" }).click();
    const solde = t.btn("Solder la facture"); await s(7, solde, { w: 640, h: 240 }); await solde.click(); await t.wait(300);
    await t.p.locator(".pf-modal").getByRole("button", { name: "Fermer" }).last().click(); await t.wait(400);
    await s(8, t.row("RIAD"), { w: 1000, h: 210 });
  }),

  L("corriger", async (t, s) => {
    await t.go("facture");
    await s(1, t.tab("Avoirs"), { w: 760, h: 260, dx: 0, dy: 90 }); await t.tab("Avoirs").click(); await t.wait(300);
    await s(2, t.btn("Nouvel avoir"), { w: 520, h: 280, dy: 60 }); await t.btn("Nouvel avoir").click();
    await t.field("Facture d'origine").locator("select").selectOption({ index: 1 }); await s(3, t.field("Facture d'origine"), { w: 460, h: 280, dy: 60 });
    const qty = t.p.locator(".pf-modal tbody input").nth(1); await qty.fill("1"); await s(4, qty, { w: 900, h: 330, dy: 100 });
    await t.field("Statut").locator("select").selectOption("validé"); await s(5, t.field("Statut"), { w: 460, h: 260 });
    const ok = t.modal.getByRole("button", { name: "Enregistrer" }); await s(6, ok, { w: 440, h: 260 }); await ok.click(); await t.wait(500);
    await t.tab("Factures").click(); await t.wait(450); await s(7, t.row("ATLAS"), { w: 1000, h: 230 });
  }),

  L("devis", async (t, s) => {
    await t.go("facture");
    await s(1, t.tab("Devis"), { w: 760, h: 260, dy: 90, dx: 100 }); await t.tab("Devis").click(); await t.wait(300);
    await s(2, t.btn("Nouveau devis"), { w: 520, h: 260, dy: 60 }); await t.btn("Nouveau devis").click();
    await t.field("Client").locator("select").selectOption({ label: "SOUSS EXPORT" });
    await t.p.getByLabel("Ajouter depuis le catalogue").selectOption({ index: 1 }); await t.p.locator(".pf-modal tbody input").nth(1).fill("4");
    await t.p.getByLabel("Ajouter depuis le catalogue").selectOption({ index: 2 });
    await s(3, t.field("Client"), { w: 460, h: 260, dy: 60 });
    await s(4, t.p.locator(".pf-modal tbody"), { w: 900, h: 420, dy: 60 });
    await t.field("Statut").locator("select").selectOption("envoyé"); await s(5, t.field("Statut"), { w: 460, h: 260 });
    await t.modal.getByRole("button", { name: "Enregistrer" }).click(); await t.wait(450);
    const dots = t.row("SOUSS").getByRole("button", { name: /Actions sur/ }); await dots.click(); const send = t.p.getByText("Envoyer au client"); await s(6, send, { w: 620, h: 360 });
    await t.p.keyboard.press("Escape"); await t.wait(200); if (await send.isVisible()) await t.p.mouse.click(700, 850);
    await dots.click(); await t.p.getByText("Modifier", { exact: true }).click(); await t.field("Statut").locator("select").selectOption("accepté"); await s(7, t.field("Statut"), { w: 460, h: 260 });
    await t.modal.getByRole("button", { name: "Enregistrer" }).click(); await t.wait(450);
    const bill = t.row("SOUSS").getByRole("button", { name: "Créer une facture" }); await s(8, bill, { w: 640, h: 230 }); await bill.click(); await t.wait(400);
    await t.field("Statut").locator("select").selectOption("validé"); await s(9, t.p.locator(".pf-modal tbody"), { w: 900, h: 420, dy: 60 });
  }),

  L("relancer", async (t, s) => {
    await t.go("accueil");
    await s(1, t.p.locator(".pf-todo-item").first(), { w: 640, h: 200, dy: -20 }); await t.p.locator(".pf-todo-item").first().click(); await t.wait(400);
    const line = t.p.locator(".pf-relance").first();
    await s(2, line, { w: 480, h: 230 });
    const go = line.getByRole("button", { name: "Relancer" }); await s(3, go, { w: 480, h: 230, dx: -190 }); await go.click(); await t.wait(400);
    await s(4, t.field("Message"), { w: 680, h: 420 });
    const send = t.modal.getByRole("button", { name: "Envoyer", exact: true }); await s(5, send, { w: 480, h: 230 });
    await send.click(); await t.wait(450);
    await t.p.getByRole("button", { name: /Tous les retards/ }).click(); await s(6, t.p.locator(".pf-relance").first(), { w: 480, h: 230 });
  }),

  L("fournisseur", async (t, s) => {
    await t.go("accueil");
    await s(1, t.menu("Achats"), { ...NAV, dy: 40 }); await t.menu("Achats").click(); await t.tab("Factures d'achat").click(); await t.wait(300);
    await s(2, t.btn("Nouvelle facture"), { w: 620, h: 300, dy: 60 }); await t.btn("Nouvelle facture").click(); await t.wait(200);
    await t.modal.locator("select").first().selectOption({ label: "IMMO CENTRE" });
    const ref = t.modal.locator("label.pf-field", { hasText: /facture (du )?fournisseur|N° de la facture/i }).first(); await ref.locator("input").first().fill("LOY-06");
    await s(3, ref, { w: 980, h: 280, dy: 40 });
    await t.modal.getByRole("button", { name: "Ligne libre" }).click();
    const cells = t.p.locator(".pf-modal tbody input"); await cells.nth(0).fill("Loyer de juin"); await cells.nth(2).fill("5000");
    await s(4, t.p.locator(".pf-modal tbody"), { w: 980, h: 330, dy: 60 });
    await s(5, t.modal.getByRole("button", { name: "Joindre un fichier" }), { w: 700, h: 220 });
    const ok = t.modal.getByRole("button", { name: "Valider la facture" }); await s(6, ok, { w: 560, h: 220 }); await ok.click(); await t.wait(500);
    const pay = t.row("IMMO").getByRole("button", { name: "Payer" }); await s(7, pay, { w: 640, h: 230 }); await pay.click(); await t.wait(300);
    await s(8, t.btn("Solder la facture"), { w: 640, h: 520, dy: -200 }); await t.btn("Solder la facture").click(); await t.wait(300);
    await t.p.locator(".pf-modal").getByRole("button", { name: "Fermer" }).last().click(); await t.wait(450);
    await s(9, t.row("IMMO"), { w: 1000, h: 220 });
  }),

  L("stock", async (t, s) => {
    await t.go("accueil");
    await s(1, t.menu("Stock & articles"), { ...NAV, dy: -60 }); await t.menu("Stock & articles").click(); await t.wait(300);
    await s(2, t.row("Écran"), { w: 1000, h: 240 });
    const mv = t.btn("Mouvement"); await s(3, mv, { w: 620, h: 260, dy: 60 }); await mv.click(); await t.wait(200);
    await t.field("Article").locator("select").selectOption({ index: 1 }); await t.field("Type de mouvement").locator("select").selectOption("ajustement"); await s(4, t.field("Type de mouvement"), { w: 560, h: 260 });
    await t.field("Écart").locator("input").fill("-2"); await t.field("Note").locator("input").fill("Inventaire de juin"); await s(5, t.field("Écart"), { w: 560, h: 330, dy: 40 });
    await t.modal.getByRole("button", { name: "Enregistrer" }).click(); await t.wait(450);
    await s(6, t.row("Écran"), { w: 1000, h: 240 });
    const cmd = t.row("Écran").getByRole("button", { name: "Commander" }); await s(7, cmd, { w: 520, h: 220 }); await cmd.click(); await t.wait(400);
    await s(8, t.p.locator(".pf-modal tbody"), { w: 980, h: 420, dy: -60 });
  }),

  L("caisse", async (t, s) => {
    await t.go("accueil");
    await s(1, t.menu("Caisse"), { ...NAV }); await t.menu("Caisse").click(); await t.wait(300);
    await s(2, t.p.locator(".pf-cashbox").first(), { w: 640, h: 260, dy: 60, dx: 120 });
    const add = t.btn("Ajouter"); await add.click(); await t.wait(200); const out = t.p.getByText("Sortie d'espèces"); await s(3, out, { w: 480, h: 330 }); await out.click();
    await t.field("Montant").locator("input").fill("120"); await s(4, t.field("Montant"), { w: 560, h: 260, dy: 60 });
    await t.field("Catégorie").locator("select").selectOption("Transport et déplacement"); await t.field("Libellé").locator("input").fill("Taxi, livraison Riad Concept"); await s(5, t.field("Catégorie"), { w: 560, h: 260, dy: 40 });
    await s(6, t.modal.locator('[aria-label="Justificatif"]'), { w: 560, h: 260 });
    await t.modal.getByRole("button", { name: "Enregistrer" }).click(); await t.wait(450);
    await s(7, t.row("Taxi"), { w: 1000, h: 330, dy: -40 });
  }),

  L("equipe", async (t, s) => {
    await t.go("team");
    await s(1, t.tab("Utilisateurs"), { w: 620, h: 260, dx: 100, dy: 90 });
    await s(2, t.btn("Ajouter un utilisateur"), { w: 620, h: 280, dy: 60 }); await t.btn("Ajouter un utilisateur").click();
    await t.field("Prénom").locator("input").fill("Salma"); await t.modal.locator("label.pf-field").nth(1).locator("input").fill("Idrissi"); await t.field("E-mail").locator("input").fill("salma@nova-equipements.example");
    await s(3, t.field("E-mail"), { w: 640, h: 260 });
    await t.field("Droits").locator("select").selectOption("own"); await t.wait(300); await s(4, t.field("Droits"), { w: 900, h: 260 });
    const model = t.p.getByLabel("Partir d'un modèle"); await model.selectOption({ label: "Facturation" }).catch(async () => { console.log(await model.locator("option").allTextContents()); }); await s(5, model, { w: 900, h: 260 });
    await s(6, t.modal.locator("tr", { hasText: "Factures" }).first(), { w: 900, h: 360 });
    const ok = t.btn("Envoyer l'invitation"); await s(7, ok, { w: 460, h: 200 }); await ok.click(); await t.wait(500);
    await s(8, t.row("Salma"), { w: 1000, h: 260 });
  }),
];
