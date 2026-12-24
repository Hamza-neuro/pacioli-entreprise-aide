/* Recherche, sommaire sur téléphone, agrandissement des captures. */
(() => {
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, " ");
  const STOP = new Set("un une le la les l de des du d et ou a au aux en je mon ma mes comment faire pour sur dans est ce que qui ne pas n mes son sa ses puis veux".split(" "));
  const index = (window.AIDE || []).map((a) => ({ a, t: norm(a.t), m: norm(a.m), l: norm(a.l), h: a.h.map((x) => norm(x[1])), c: norm(a.c) }));

  function search(q) {
    const all = norm(q).split(/[^a-z0-9]+/).filter(Boolean);
    const words = all.filter((w) => !STOP.has(w));
    if (!words.length) return [];
    const stem = (w) => (w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w);
    const has = (text, w) => (" " + text).includes(" " + w);
    /* Un mot présent partout (« client ») pèse moins qu'un mot précis (« relancer »). */
    const terms = words.map((raw) => {
      const w = stem(raw), n = index.filter((x) => has(x.t, w) || has(x.m, w) || x.h.some((h) => has(h, w))).length;
      return [w, 0.3 + Math.log((index.length + 1) / (n + 1))];
    });
    return index.map((x) => {
      let score = 0, found = 0, anchor = "";
      for (const [w, rare] of terms) {
        const k = x.h.findIndex((h) => has(h, w));
        const s = (has(x.t, w) ? 20 : 0) + (has(x.m, w) ? 8 : 0) + (k >= 0 ? 6 : 0) + (has(x.l, w) ? 4 : 0) + (has(x.c, w) ? 1 : 0);
        if (s) found++;
        if (k >= 0 && !anchor && !has(x.t, w)) anchor = x.a.h[k][0];
        score += s * rare;
      }
      return { a: x.a, anchor, found, score };
    }).filter((r) => r.found === words.length || (r.found && r.score >= 20))
      .sort((p, q2) => q2.found - p.found || q2.score - p.score).slice(0, 7);
  }

  document.querySelectorAll(".search").forEach((box) => {
    const input = box.querySelector("input"), list = box.querySelector(".results");
    const show = () => {
      list.textContent = "";
      const q = input.value.trim();
      list.hidden = q.length < 2;
      if (list.hidden) return;
      const found = search(q);
      if (!found.length) {
        const p = document.createElement("p");
        p.textContent = "Aucun article. Essayez un autre mot, par exemple « facture » ou « stock ».";
        list.append(p);
      }
      for (const r of found) {
        const link = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span");
        link.href = r.a.u + (r.anchor ? "#" + r.anchor : "");
        b.textContent = r.a.t;
        s.textContent = r.anchor ? r.a.h.find((h) => h[0] === r.anchor)[1] : r.a.l;
        link.append(b, s);
        list.append(link);
      }
    };
    input.addEventListener("input", show);
    input.addEventListener("focus", show);
    box.addEventListener("keydown", (e) => {
      const links = [...list.querySelectorAll("a")], at = links.indexOf(document.activeElement);
      if (e.key === "Escape") { list.hidden = true; input.focus(); }
      if (e.key === "Enter" && document.activeElement === input && links[0]) links[0].click();
      if (e.key === "ArrowDown" && links.length) { e.preventDefault(); links[Math.min(at + 1, links.length - 1)].focus(); }
      if (e.key === "ArrowUp" && at >= 0) { e.preventDefault(); (links[at - 1] || input).focus(); }
    });
    document.addEventListener("click", (e) => { if (!box.contains(e.target)) list.hidden = true; });
  });

  const burger = document.querySelector(".burger");
  const menu = (open) => { document.body.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); };
  burger.addEventListener("click", () => menu(!document.body.classList.contains("open")));
  document.querySelector(".side").addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  document.querySelector(".side [aria-current]")?.scrollIntoView({ block: "center" });

  const viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.innerHTML = '<button type="button">Fermer</button><img alt="">';
  document.body.append(viewer);
  viewer.addEventListener("click", () => viewer.close());
  document.querySelectorAll("a.zoom").forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const img = viewer.querySelector("img");
    img.src = a.href;
    img.alt = a.querySelector("img").alt;
    viewer.showModal();
  }));
})();
