// FM X-Ray mockup, proposal 2 (broadcast stats package). Same synthetic save as proposal 1 (data.js).
(function () {
  "use strict";
  const D = window.FMX;
  const $ = (id) => document.getElementById(id);
  const nf = new Intl.NumberFormat("en-GB");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const count = (n) => `${nf.format(n)} ${n === 1 ? "player" : "players"}`;

  // ---------- state ----------
  const blank = () => ({ ageMin: null, ageMax: null, caMin: null, paMin: null, paMax: null, positions: new Set(), onlyNew: false, attrMin: {}, text: "" });
  const S = { ...blank(), ageMax: 19, paMin: 170, mode: "board", view: "General", sort: { key: "pa", dir: -1 }, selected: null, cardTab: "Attributes" };
  const SAVED = [
    { name: "Wonderkids under 20", state: { ageMax: 19, paMin: 170 } },
    { name: "Ready now, 20 to 23", state: { ageMin: 20, ageMax: 23, caMin: 140 } },
    { name: "Centre-backs with room to grow", state: { ageMax: 21, paMin: 150, positions: ["DC"] } },
  ];
  const stateFrom = (o) => ({ ...blank(), ...o, positions: new Set(o.positions || []) });

  // ---------- players ----------
  const cache = new Map();
  const player = (uid) => {
    let p = cache.get(uid);
    if (!p) { p = D.player(uid); if (cache.size > 4000) cache.delete(cache.keys().next().value); cache.set(uid, p); }
    return p;
  };
  const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  let names = null;
  const nameIndex = () => { if (!names) { names = new Array(D.TOTAL); for (let i = 0; i < D.TOTAL; i++) names[i] = fold(D.nameOf(i)); } return names; };
  const clubsFolded = D.CLUBS.map(fold);
  // each club gets a fixed identity hue, shown as a thin stripe like a broadcast team bar
  const clubHue = D.CLUBS.map((_, i) => `hsl(${(i * 137.5) % 360} 62% 58%)`);

  function matches(st = S) {
    const out = [], needle = st.text ? fold(st.text.trim()) : "";
    const posIdx = new Set([...st.positions].map((p) => D.POSITIONS.indexOf(p)));
    const nm = needle ? nameIndex() : null;
    const attrs = Object.entries(st.attrMin || {}).filter(([, v]) => v);
    for (let i = 0; i < D.TOTAL; i++) {
      const a = D.age[i], p = D.pa[i];
      if (st.ageMin != null && a < st.ageMin) continue;
      if (st.ageMax != null && a > st.ageMax) continue;
      if (st.paMin != null && p < st.paMin) continue;
      if (st.paMax != null && p > st.paMax) continue;
      if (st.caMin != null && D.ca[i] < st.caMin) continue;
      if (posIdx.size && !posIdx.has(D.pos[i])) continue;
      if (st.onlyNew && !D.isNew[i]) continue;
      if (needle && !nm[i].includes(needle) && !clubsFolded[D.club[i]].includes(needle)) continue;
      out.push(i);
    }
    return attrs.length ? out.filter((u) => { const pl = player(u); return attrs.every(([n, v]) => (pl.attr[n] ?? pl.hidden[n]) >= v); }) : out;
  }
  const countNew = (list) => list.reduce((s, u) => s + D.isNew[u], 0);

  // ---------- columns ----------
  const ABBR = { Corners: "Cor", Crossing: "Cro", Dribbling: "Dri", Finishing: "Fin", "First Touch": "Fir", "Free Kick Taking": "Fre", Heading: "Hea", "Long Shots": "Lon", "Long Throws": "LTh", Marking: "Mar", Passing: "Pas", "Penalty Taking": "Pen", Tackling: "Tck", Technique: "Tec", Aggression: "Agg", Anticipation: "Ant", Bravery: "Bra", Composure: "Cmp", Concentration: "Cnt", Decisions: "Dec", Determination: "Det", Flair: "Fla", Leadership: "Ldr", "Off the Ball": "OtB", Positioning: "Pos", Teamwork: "Tea", Vision: "Vis", "Work Rate": "Wor", Acceleration: "Acc", Agility: "Agi", Balance: "Bal", "Jumping Reach": "Jum", "Natural Fitness": "Nat", Pace: "Pac", Stamina: "Sta", Strength: "Str", "Aerial Reach": "Aer", "Command of Area": "Cmd", Communication: "Com", Eccentricity: "Ecc", Handling: "Han", Kicking: "Kic", "One on Ones": "1v1", Punching: "Pun", Reflexes: "Ref", "Rushing Out": "Rus", Throwing: "Thr", Consistency: "Con", Dirtiness: "Dir", "Important Matches": "Imp", "Injury Proneness": "Inj", Versatility: "Ver", Adaptability: "Ada", Ambition: "Amb", Controversy: "Ctr", Loyalty: "Loy", Pressure: "Pre", Professionalism: "Pro", Sportsmanship: "Spo", Temperament: "Tem" };
  const tier = (v) => v >= 18 ? "v4" : v >= 14 ? "v3" : v >= 10 ? "v2" : "v1";
  const money = (v) => v == null ? "–" : v >= 1e6 ? `${(v / 1e6).toFixed(1).replace(/\.0$/, "")}M` : v >= 1e3 ? `${Math.round(v / 1e3)}k` : `${v}`;
  const split = (name) => { const i = name.indexOf(" "); return [name.slice(0, i), name.slice(i + 1)]; };
  const NAME = { key: "name", title: "Player", width: "minmax(168px, 1.6fr)", cls: "first", cell: (u) => { const [f, l] = split(D.nameOf(u)); return `<span class="pname"><span>${f}</span><b>${l}</b></span>${D.isNew[u] ? '<span class="newtag">NEW</span>' : ""}`; } };
  const attrCols = (list, src) => list.map((n) => ({ key: n, title: ABBR[n], full: n, width: "58px", cls: "", sortVal: (u) => player(u)[src][n], cell: (u) => { const v = player(u)[src][n]; return `<span class="sb"><b class="num">${v}</b><i class="${tier(v)}" style="width:${v * 1.3}px"></i></span>`; } }));
  const paClass = (v) => v >= 170 ? "" : v >= 140 ? "mid" : "low";
  const VIEWS = {
    General: [
      NAME,
      { key: "age", title: "Age", width: "50px", cls: "r", sortVal: (u) => D.age[u], cell: (u) => `<span class="ca num">${D.age[u]}</span>` },
      { key: "pos", title: "Pos", width: "118px", cls: "", sortVal: (u) => D.pos[u], cell: (u) => player(u).positions.map((p) => `<span class="pos">${p}</span>`).join("") },
      { key: "club", title: "Club", width: "minmax(118px, 1fr)", cls: "club", sortVal: (u) => D.CLUBS[D.club[u]], cell: (u) => `<i style="background:${clubHue[D.club[u]]}"></i>${D.CLUBS[D.club[u]]}` },
      { key: "pa", title: "PA", width: "62px", cls: "c", sortVal: (u) => D.pa[u], cell: (u) => `<span class="pa ${paClass(D.pa[u])} num">${D.pa[u]}</span>` },
      { key: "ca", title: "CA", width: "50px", cls: "r", sortVal: (u) => D.ca[u], cell: (u) => `<span class="ca num">${D.ca[u]}</span>` },
      { key: "grow", title: "Room", width: "minmax(72px, .7fr)", cls: "", sortVal: (u) => D.pa[u] - D.ca[u], cell: (u) => `<span class="grow" title="Room to grow ${D.pa[u] - D.ca[u]}"><i class="p" style="width:${D.pa[u] / 2}%"></i><i class="c" style="width:${D.ca[u] / 2}%"></i></span>` },
    ],
    Technical: [NAME, ...attrCols(D.TECHNICAL, "attr")],
    Mental: [NAME, ...attrCols(D.MENTAL, "attr")],
    Physical: [NAME, ...attrCols(D.PHYSICAL, "attr")],
    Goalkeeping: [NAME, ...attrCols(D.GOALKEEPING, "attr")],
    Hidden: [NAME, ...attrCols(D.HIDDEN, "hidden")],
    Contract: [
      NAME,
      { key: "value", title: "Value", width: "88px", cls: "r", sortVal: (u) => player(u).value, cell: (u) => `<span class="num">${money(player(u).value)}</span>` },
      { key: "wage", title: "Wage", width: "88px", cls: "r club", sortVal: (u) => player(u).wage, cell: (u) => `<span class="num">${money(player(u).wage)}</span>` },
      { key: "exp", title: "Expires", width: "108px", cls: "r club", sortVal: (u) => player(u).expires, cell: (u) => `<span class="num">${player(u).expires}</span>` },
      { key: "clause", title: "Clause", width: "92px", cls: "r club", sortVal: (u) => player(u).clause || 0, cell: (u) => `<span class="num">${money(player(u).clause)}</span>` },
      { key: "status", title: "Status", width: "minmax(120px, 1fr)", cls: "club", sortVal: (u) => player(u).status, cell: (u) => player(u).status },
    ],
  };

  // ---------- results ----------
  let rows = [];
  function sortRows() {
    const col = [...VIEWS[S.view], ...VIEWS.General].find((c) => c.key === S.sort.key) || VIEWS.General[4];
    const key = col.sortVal || ((u) => D.nameOf(u)), dir = S.sort.dir;
    const vals = new Map(rows.map((u) => [u, key(u)]));
    rows.sort((a, b) => { const x = vals.get(a), y = vals.get(b); return x < y ? -dir : x > y ? dir : D.ca[b] - D.ca[a]; });
  }
  function apply({ keepSelection = false } = {}) {
    rows = matches(); sortRows();
    if (!keepSelection || !rows.includes(S.selected)) S.selected = rows[0] ?? null;
    renderScore(); renderChips(); syncQuick(); renderSaved();
    renderList(true, true); map.update(); renderCard();
    if (drawer.classList.contains("open")) renderDrawer();
  }

  // ---------- ticker ----------
  const activeCount = () => [S.ageMin, S.ageMax, S.caMin, S.paMin, S.paMax].filter((v) => v != null).length + (S.positions.size ? 1 : 0) + (S.onlyNew ? 1 : 0) + (S.text ? 1 : 0) + Object.values(S.attrMin).filter(Boolean).length;
  function renderScore() {
    const n = rows.length, k = countNew(rows);
    $("scoreN").textContent = nf.format(n);
    $("scoreOf").innerHTML = activeCount() ? `of ${nf.format(D.TOTAL)}<span class="wide"> players</span>` : "players in the save";
    $("scoreNew").innerHTML = k ? `<span class="newtag num">${k} NEW</span>` : "";
    $("lgMatch").textContent = `Match ${nf.format(n)}`;
    $("lgOther").textContent = `Everyone else ${nf.format(D.TOTAL - n)}`;
    $("fCountBadge").textContent = activeCount();
  }
  function renderChips() {
    const chips = [];
    if (S.paMax != null) chips.push([`PA ≤ ${S.paMax}`, () => (S.paMax = null)]);
    if (S.onlyNew) chips.push(["New since 5 Sep", () => (S.onlyNew = false)]);
    for (const [n, v] of Object.entries(S.attrMin)) if (v) chips.push([`${n} ≥ ${v}`, () => delete S.attrMin[n]]);
    $("chips").innerHTML = chips.map(([t], i) => `<span class="chip">${t}<button data-i="${i}" aria-label="Remove ${t}"><svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.6"><path d="M2 2l6 6M8 2L2 8"/></svg></button></span>`).join("");
    $("chips").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { chips[+b.dataset.i][1](); apply({ keepSelection: true }); }));
    $("posLabel").textContent = S.positions.size ? [...S.positions].join(", ") : "Any";
  }
  const QUICK = ["ageMin", "ageMax", "caMin", "paMin"];
  function syncQuick() {
    for (const k of QUICK) if (document.activeElement !== $(k)) $(k).value = S[k] ?? "";
    if (document.activeElement !== $("text")) $("text").value = S.text;
  }
  let qt;
  for (const k of QUICK) $(k).addEventListener("input", (e) => { const v = e.target.value.replace(/\D/g, ""); e.target.value = v; S[k] = v === "" ? null : +v; map.clearBrush(); clearTimeout(qt); qt = setTimeout(() => apply({ keepSelection: true }), 140); });
  $("text").addEventListener("input", (e) => { S.text = e.target.value; clearTimeout(qt); qt = setTimeout(() => apply(), 180); });

  // ---------- saved searches flyout (closed at start) ----------
  const flyout = $("flyout");
  function renderSaved() {
    const counts = SAVED.map((s) => countNew(matches(stateFrom(s.state))));
    const total = counts.reduce((a, b) => a + b, 0);
    $("savedBadge").textContent = total || ""; $("savedBadge").hidden = !total;
    $("savedList").innerHTML = SAVED.map((s, i) => `<button class="saved" data-i="${i}" title="${s.name}"><span>${s.name}</span>${counts[i] ? `<span class="newtag num">${counts[i]} NEW</span>` : ""}</button>`).join("");
    $("savedList").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { Object.assign(S, stateFrom(SAVED[+b.dataset.i].state)); setFlyout(false); map.clearBrush(); apply(); }));
  }
  function setFlyout(open) { flyout.classList.toggle("open", open); $("savedBtn").setAttribute("aria-expanded", open); }
  $("savedBtn").addEventListener("click", () => setFlyout(!flyout.classList.contains("open")));

  // ---------- board / map switch ----------
  document.querySelectorAll(".switch button").forEach((b) => b.addEventListener("click", () => {
    if (S.mode === b.dataset.mode) return;
    S.mode = b.dataset.mode;
    document.querySelectorAll(".switch button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    const show = S.mode === "map" ? $("mapView") : $("table"), hide = S.mode === "map" ? $("table") : $("mapView");
    hide.hidden = true; show.hidden = false; show.classList.remove("wipe-in"); void show.offsetWidth; show.classList.add("wipe-in");
    $("views").style.visibility = S.mode === "map" ? "hidden" : "visible";
    if (S.mode === "map") map.resize(); else paintRows();
  }));

  // ---------- board ----------
  const ROW = 40, HEAD = 34, table = $("table");
  function viewTabs() {
    $("views").innerHTML = Object.keys(VIEWS).map((v) => `<button role="tab" aria-selected="${v === S.view}">${v}</button>`).join("");
    $("views").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      S.view = b.textContent;
      if (![...VIEWS[S.view], ...VIEWS.General].some((c) => c.key === S.sort.key)) S.sort = { key: "pa", dir: -1 };
      $("views").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
      renderList(true, false);
    }));
  }
  function renderList(reset, animate) {
    const cols = VIEWS[S.view], template = cols.map((c) => c.width).join(" ");
    if (reset) {
      const before = animate ? snapshot() : null;
      table.innerHTML = `<div class="tr thead" style="grid-template-columns:${template}">${cols.map((c) => `<div class="${c.cls} ${c.key === S.sort.key ? "sorted" : ""} ${c.key === S.sort.key && S.sort.dir > 0 ? "up" : ""}" data-k="${c.key}" title="${c.full || c.title}">${c.title}</div>`).join("")}</div><div id="spacer"></div><div id="rowsBox"></div><div id="tail"></div>`;
      table.dataset.template = template;
      table.querySelectorAll(".thead > div").forEach((h) => h.addEventListener("click", () => {
        const k = h.dataset.k;
        S.sort = { key: k, dir: S.sort.key === k ? -S.sort.dir : (k === "name" || k === "club" ? 1 : -1) };
        sortRows(); renderList(true, true);
      }));
      table.scrollTop = 0;  // a new order or filter is read from the top
      paintRows(before);
      return;
    }
    paintRows();
  }
  function snapshot() {
    const m = new Map();
    table.querySelectorAll(".row").forEach((r) => m.set(r.dataset.u, r.getBoundingClientRect().top));
    return m;
  }
  let painted = "";  // the row range on screen
  function paintRows(before, onScroll) {
    if (table.hidden) return;
    const cols = VIEWS[S.view], template = table.dataset.template;
    const first = Math.max(0, Math.floor(Math.max(0, table.scrollTop - HEAD) / ROW) - 6);
    const last = Math.min(rows.length, first + Math.ceil(table.clientHeight / ROW) + 12);
    if (onScroll && painted === `${first}:${last}`) return;
    painted = `${first}:${last}`;
    $("spacer").style.height = `${first * ROW}px`; $("tail").style.height = `${(rows.length - last) * ROW}px`;
    if (!rows.length) { $("rowsBox").innerHTML = `<div class="empty">No player matches. Loosen the age or PA, or clear the positions.</div>`; return; }
    let html = "";
    for (let r = first; r < last; r++) {
      const u = rows[r];
      html += `<div class="tr row ${r % 2 ? "alt" : ""}" data-u="${u}" aria-selected="${u === S.selected}" style="grid-template-columns:${template}">${cols.map((c) => `<div class="${c.cls}">${c.cell(u)}</div>`).join("")}</div>`;
    }
    $("rowsBox").innerHTML = html;
    // reranked rows slide from their old place; newcomers wipe in from the left
    if (before && !reduce) {
      table.querySelectorAll(".row").forEach((r, i) => {
        if (i > 18) return;
        const old = before.get(r.dataset.u), now = r.getBoundingClientRect().top;
        if (old != null && old !== now) r.animate([{ transform: `translateY(${old - now}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.16,1,.3,1)" });
        else if (old == null) r.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 300, delay: i * 14, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      });
    }
  }
  table.addEventListener("scroll", () => requestAnimationFrame(() => paintRows(undefined, true)), { passive: true });
  table.addEventListener("click", (e) => { const r = e.target.closest(".row"); if (r) select(+r.dataset.u); });
  table.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = Math.max(0, Math.min(rows.length - 1, rows.indexOf(S.selected) + (e.key === "ArrowDown" ? 1 : -1)));
    select(rows[i]);
    const y = HEAD + i * ROW;
    if (y < table.scrollTop + HEAD) table.scrollTop = y - HEAD; else if (y + ROW > table.scrollTop + table.clientHeight) table.scrollTop = y + ROW - table.clientHeight;
  });
  function select(uid) {
    if (uid == null || uid === S.selected) return;
    S.selected = uid;
    table.querySelectorAll(".row").forEach((r) => r.setAttribute("aria-selected", +r.dataset.u === uid));
    renderCard(true); map.draw(1);
  }

  // ---------- talent map ----------
  const map = (function () {
    const view = $("mapView"), cv = $("mapCanvas"), ctx = cv.getContext("2d"), tip = $("tip");
    const M = { l: 52, r: 8, t: 46, b: 30 }, X0 = 15, X1 = 40, Y0 = 30, Y1 = 200;
    const jx = new Float32Array(D.TOTAL), jy = new Float32Array(D.TOTAL);
    for (let i = 0; i < D.TOTAL; i++) { const h = Math.sin(i * 12.9898) * 43758.5453, g = Math.sin(i * 78.233) * 12543.123; jx[i] = h - Math.floor(h) - 0.5; jy[i] = g - Math.floor(g) - 0.5; }
    let W = 0, H = 0, dpr = 1, bg = null, brush = null, drag = null, anim = 0, index = new Map();
    const sx = (a) => M.l + ((a - X0 + 0.5) / (X1 - X0 + 1)) * (W - M.l - M.r);
    const sy = (p) => H - M.b - ((p - Y0) / (Y1 - Y0)) * (H - M.t - M.b);
    const ix = (x) => X0 - 0.5 + ((x - M.l) / (W - M.l - M.r)) * (X1 - X0 + 1);
    const iy = (y) => Y0 + ((H - M.b - y) / (H - M.t - M.b)) * (Y1 - Y0);
    function resize() {
      if (view.hidden) return;
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      dpr = devicePixelRatio || 1; W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const w = cv.width, h = cv.height, counts = new Uint16Array(w * h); let max = 1;
      for (let i = 0; i < D.TOTAL; i++) {
        const x = Math.round(sx(D.age[i] + jx[i]) * dpr), y = Math.round(sy(D.pa[i] + jy[i]) * dpr);
        if (x < 0 || y < 0 || x >= w || y >= h) continue; const v = ++counts[y * w + x]; if (v > max) max = v;
      }
      const img = ctx.createImageData(w, h), d = img.data, lm = Math.log1p(max);
      for (let k = 0; k < counts.length; k++) if (counts[k]) { const t = Math.log1p(counts[k]) / lm; d[k * 4] = 40 + t * 60; d[k * 4 + 1] = 52 + t * 70; d[k * 4 + 2] = 66 + t * 80; d[k * 4 + 3] = 255; }
      bg = document.createElement("canvas"); bg.width = w; bg.height = h; bg.getContext("2d").putImageData(img, 0, 0);
      draw(1);
    }
    function draw(a = 1) {
      if (!bg || view.hidden) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(bg, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = "600 13px 'Barlow Condensed', sans-serif"; ctx.textBaseline = "middle";
      for (const v of [50, 100, 150, 200]) { const y = Math.round(sy(v)); ctx.fillStyle = "#1e2632"; ctx.fillRect(M.l, y, W - M.l - M.r, 1); ctx.fillStyle = "#8591a1"; ctx.textAlign = "right"; ctx.fillText(v, M.l - 12, y); }
      ctx.textAlign = "center"; for (const v of [16, 20, 24, 28, 32, 36, 40]) ctx.fillText(v, sx(v), H - 12);
      ctx.font = "700 14px 'Barlow Condensed', sans-serif"; ctx.fillStyle = "#a9b3c1"; ctx.textAlign = "left"; ctx.fillText("POTENTIAL ABILITY", 0, 14); ctx.textAlign = "right"; ctx.fillText("AGE", M.l - 12, H - 12);
      // matches: wonderkids above 170 in teal, the rest of the result set in deep teal
      const big = rows.length < 4000;
      ctx.globalAlpha = a;
      for (const u of rows) {
        const x = sx(D.age[u] + jx[u]), y = sy(D.pa[u] + jy[u]);
        ctx.fillStyle = D.pa[u] >= 170 ? "#19d3c5" : "#2f9f97";
        if (big) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.2832); ctx.fill(); } else ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
      }
      ctx.globalAlpha = 1;
      if (S.selected != null) {
        const u = S.selected, x = sx(D.age[u] + jx[u]), y = sy(D.pa[u] + jy[u]), [, last] = split(D.nameOf(u));
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.2832); ctx.stroke();
        ctx.font = "700 15px 'Barlow Condensed', sans-serif"; const label = last.toUpperCase(), tw = ctx.measureText(label).width + 20;
        const lx = Math.min(x + 12, W - tw - 4), ly = y - 30;
        ctx.fillStyle = "#f3f6f9"; ctx.beginPath(); ctx.moveTo(lx + 6, ly); ctx.lineTo(lx + tw, ly); ctx.lineTo(lx + tw - 6, ly + 22); ctx.lineTo(lx, ly + 22); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#07090d"; ctx.textAlign = "left"; ctx.fillText(label, lx + 10, ly + 12);
      }
      const b = drag || brush;
      if (b) { const x = Math.min(b.x0, b.x1), y = Math.min(b.y0, b.y1), w = Math.abs(b.x1 - b.x0), h = Math.abs(b.y1 - b.y0); ctx.fillStyle = "rgba(25,211,197,.08)"; ctx.fillRect(x, y, w, h); ctx.strokeStyle = "#19d3c5"; ctx.lineWidth = 1.5; ctx.strokeRect(x + .5, y + .5, w, h); }
    }
    function update() {
      index = new Map();
      if (rows.length < 20000) for (const u of rows) { const k = `${D.age[u]}:${D.pa[u]}`; (index.get(k) || index.set(k, []).get(k)).push(u); }
      if (!brush) $("brushInfo").innerHTML = "";
      if (reduce || view.hidden) return draw(1);
      cancelAnimationFrame(anim); const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 260); draw(ease(k)); if (k < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
    }
    function nearest(px, py) {
      const a = Math.round(ix(px)), p = Math.round(iy(py)); let best = null, bd = 80;
      for (let da = -1; da <= 1; da++) for (let dp = -3; dp <= 3; dp++) for (const u of index.get(`${a + da}:${p + dp}`) || []) {
        const dx = sx(D.age[u] + jx[u]) - px, dy = sy(D.pa[u] + jy[u]) - py, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = u; }
      }
      return best;
    }
    const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", (e) => { const [x, y] = local(e); drag = { x0: x, y0: y, x1: x, y1: y }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => {
      const [x, y] = local(e);
      if (drag) { drag.x1 = x; drag.y1 = y; draw(1); tip.classList.remove("on"); return; }
      const u = nearest(x, y); if (u == null) { tip.classList.remove("on"); cv.style.cursor = "crosshair"; return; }
      cv.style.cursor = "pointer";
      tip.innerHTML = `<b>${D.nameOf(u)}</b><span class="num">${D.age[u]} · ${D.CLUBS[D.club[u]]} · CA ${D.ca[u]} · PA ${D.pa[u]}</span>`;
      tip.style.left = `${Math.min(x + 18, W - 250)}px`; tip.style.top = `${Math.max(0, y - 40)}px`; tip.classList.add("on");
    });
    cv.addEventListener("pointerleave", () => tip.classList.remove("on"));
    cv.addEventListener("pointerup", (e) => {
      const [x, y] = local(e), d = drag; drag = null;
      if (!d || (Math.abs(d.x1 - d.x0) < 6 && Math.abs(d.y1 - d.y0) < 6)) { const u = nearest(x, y); if (u != null) select(u); draw(1); return; }
      const a0 = Math.max(X0, Math.ceil(ix(Math.min(d.x0, d.x1)))), a1 = Math.min(X1, Math.floor(ix(Math.max(d.x0, d.x1))));
      const p1 = Math.min(Y1, Math.floor(iy(Math.min(d.y0, d.y1)))), p0 = Math.max(Y0, Math.ceil(iy(Math.max(d.y0, d.y1))));
      brush = d; Object.assign(S, { ageMin: a0, ageMax: a1, paMin: p0, paMax: p1 < Y1 ? p1 : null });
      apply();
      $("brushInfo").innerHTML = `<span class="num caps">Age ${a0}–${a1} · PA ${p0}–${p1}</span><button class="btn" id="clearBrush" style="height:28px">Clear</button>`;
      $("clearBrush").onclick = () => { brush = null; Object.assign(S, { ageMin: null, ageMax: null, paMin: null, paMax: null }); apply(); };
    });
    new ResizeObserver(resize).observe(view);
    return { update, draw, resize, clearBrush: () => { brush = null; } };
  })();

  // ---------- stat card ----------
  const AREAS = {
    out: [["Attack", ["Finishing", "Off the Ball", "Long Shots", "Heading"]], ["Technique", ["First Touch", "Technique", "Dribbling", "Passing"]], ["Creativity", ["Vision", "Flair", "Decisions", "Crossing"]], ["Defence", ["Marking", "Tackling", "Positioning", "Anticipation"]], ["Physical", ["Pace", "Acceleration", "Strength", "Stamina", "Agility", "Balance"]], ["Mental", ["Determination", "Work Rate", "Teamwork", "Concentration", "Composure", "Bravery"]]],
    gk: [["Shot stopping", ["Reflexes", "Handling", "One on Ones"]], ["Aerial", ["Aerial Reach", "Command of Area", "Punching", "Jumping Reach"]], ["Sweeping", ["Rushing Out", "Anticipation", "Acceleration"]], ["Distribution", ["Kicking", "Throwing", "Passing", "First Touch"]], ["Physical", ["Agility", "Strength", "Balance", "Stamina"]], ["Mental", ["Concentration", "Composure", "Decisions", "Positioning", "Communication"]]],
  };
  const areaValues = (p) => (p.primary === "GK" ? AREAS.gk : AREAS.out).map(([n, l]) => [n, l.reduce((s, a) => s + p.attr[a], 0) / l.length]);
  let shown = null;
  function renderCard(wipe) {
    const box = $("card");
    if (S.selected == null) { box.innerHTML = `<p class="note" style="padding-top:24px">No player selected. Pick one on the board or the map.</p>`; shown = null; return; }
    const p = player(S.selected), [first, last] = split(p.name), areas = areaValues(p);
    const ticks = Array.from({ length: 20 }, (_, i) => `<i class="${i * 10 < p.ca ? "c" : i * 10 < p.pa ? "p" : ""}"></i>`).join("");
    box.innerHTML = `
      <div class="lower"><span class="club-tag">${p.club}</span><span class="nat">${p.nation}</span><button class="copy" id="copyName">Copy name</button></div>
      <div class="ident">
        <div class="ghost" aria-hidden="true">${p.primary}</div>
        <div class="first-name">${first}</div>
        <h2 class="surname">${last}</h2>
        <div class="facts"><span class="fact">Age <b class="num">${p.age}</b></span><span class="fact">Positions <b>${p.positions.join(", ")}</b></span><span class="fact">Foot <b>${p.foot}</b></span><span class="fact">Height <b class="num">${p.height} cm</b></span></div>
      </div>
      <div class="ability">
        <div class="box"><small>Current ability</small><b class="num" id="figCa">${p.ca}</b></div>
        <div class="box pa-box"><small>Potential ability</small><b class="num" id="figPa">${p.pa}</b></div>
        <div class="room"><small>Room to grow<b class="num">+${p.pa - p.ca}</b></small><div class="ticks" aria-hidden="true">${ticks}</div></div>
      </div>
      <div class="radar"><svg id="hex" viewBox="0 0 440 292" role="img" aria-label="Areas of play: ${areas.map(([n, v]) => `${n} ${v.toFixed(1)}`).join(", ")}"></svg></div>
      <div class="ctabs" role="tablist" id="ctabs">${["Attributes", "Hidden", "Contract", "Positions"].map((t) => `<button role="tab" aria-selected="${t === S.cardTab}">${t}</button>`).join("")}</div>
      <div class="cpage" id="cpage"></div>
      <p class="note">FM27 values read from the save by fmsave, not yet confirmed in the game.</p>`;
    $("copyName").onclick = (e) => { navigator.clipboard?.writeText(p.name); e.target.textContent = "Copied"; setTimeout(() => (e.target.textContent = "Copy name"), 1200); };
    $("ctabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { S.cardTab = b.textContent; $("ctabs").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b)); cardPage(p); }));
    cardPage(p);
    if (wipe && !reduce) {
      box.classList.remove("wiping"); void box.offsetWidth; box.classList.add("wiping");
      const sw = $("sweep"); sw.classList.remove("go"); void sw.offsetWidth; sw.classList.add("go");
    }
    glide(p, areas);
  }
  function glide(p, areas) {
    const to = { ca: p.ca, pa: p.pa, areas: areas.map(([, v]) => v) }, from = shown || to, names = areas.map(([n]) => n);
    const t0 = performance.now(), dur = reduce ? 0 : 360;
    const step = (t) => {
      const k = dur ? ease(Math.min(1, (t - t0) / dur)) : 1, l = (a, b) => a + (b - a) * k;
      const cur = { ca: l(from.ca, to.ca), pa: l(from.pa, to.pa), areas: to.areas.map((v, i) => l(from.areas[i] ?? v, v)) };
      if ($("figCa")) { $("figCa").textContent = Math.round(cur.ca); $("figPa").textContent = Math.round(cur.pa); drawHex(cur.areas, names); }
      shown = cur; if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  let hexNames = [];
  function drawHex(vals, names) {
    const svg = $("hex"); if (!svg) return;
    hexNames = names;
    // short windows: a smaller hexagon with one-line labels, never smaller text
    const H = svg.clientHeight || 292, short = H < 240, cx = 220, cy = short ? H / 2 : 144, R = short ? H / 2 - 28 : 94;
    svg.setAttribute("viewBox", `0 0 440 ${H}`);
    const pt = (i, v) => { const a = (Math.PI / 3) * i - Math.PI / 2, r = (R * Math.max(0, v)) / 20; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const ring = (v) => [0, 1, 2, 3, 4, 5].map((i) => pt(i, v).join(",")).join(" ");
    let s = "";
    for (const v of [5, 10, 15, 20]) s += `<polygon points="${ring(v)}" fill="${v === 20 ? "#10151c" : "none"}" stroke="#1e2632" stroke-width="1"/>`;
    for (let i = 0; i < 6; i++) { const [x, y] = pt(i, 20); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#1e2632"/>`; }
    s += `<polygon points="${vals.map((v, i) => pt(i, v).join(",")).join(" ")}" fill="rgba(25,211,197,.28)" stroke="#f3f6f9" stroke-width="2" stroke-linejoin="round"/>`;
    vals.forEach((v, i) => { const [x, y] = pt(i, v); s += `<circle cx="${x}" cy="${y}" r="3.5" fill="#19d3c5"/>`; });
    names.forEach((n, i) => {
      const [x, y] = pt(i, 24.6), anchor = Math.abs(x - cx) < 4 ? "middle" : x > cx ? "start" : "end", dy = i === 0 ? -10 : i === 3 ? 6 : -4;
      if (short) { s += `<text x="${x}" y="${y + 5}" text-anchor="${anchor}" fill="#a9b3c1" font-size="14" font-weight="600" letter-spacing="1">${n.toUpperCase()} <tspan fill="#f3f6f9" font-size="16" font-weight="700" letter-spacing="0">${vals[i].toFixed(1)}</tspan></text>`; return; }
      s += `<text x="${x}" y="${y + dy}" text-anchor="${anchor}" fill="#a9b3c1" font-size="14" font-weight="600" letter-spacing="1">${n.toUpperCase()}</text><text x="${x}" y="${y + dy + 18}" text-anchor="${anchor}" fill="#f3f6f9" font-size="19" font-weight="700" style="font-variant-numeric:tabular-nums">${vals[i].toFixed(1)}</text>`;
    });
    svg.innerHTML = s;
  }
  function cardPage(p) {
    const page = $("cpage");
    const col = (t, list, src) => `<div><h3>${t}</h3>${list.map((n) => { const v = p[src][n]; return `<div class="stat"><span>${n}</span><span class="track"><i class="${tier(v)}" style="width:${v * 5}%"></i></span><b class="num">${v}</b></div>`; }).join("")}</div>`;
    const kv = (k, v) => `<div class="kv"><span>${k}</span><b class="num">${v}</b></div>`;
    if (S.cardTab === "Attributes") page.innerHTML = `<div class="cols">${p.primary === "GK" ? col("Goalkeeping", D.GOALKEEPING, "attr") : col("Technical", D.TECHNICAL, "attr")}${col("Mental", D.MENTAL, "attr")}${col("Physical", D.PHYSICAL, "attr")}</div>`;
    else if (S.cardTab === "Hidden") page.innerHTML = `<div class="cols">${col("Hidden", D.HIDDEN.slice(0, 5), "hidden")}${col("Personality", D.HIDDEN.slice(5), "hidden")}</div>`;
    else if (S.cardTab === "Contract") page.innerHTML = `<div class="cols"><div><h3>Contract</h3>${kv("Value", money(p.value))}${kv("Wage", money(p.wage) + " a week")}${kv("Expires", p.expires)}${kv("Release clause", money(p.clause))}${kv("Squad status", p.status)}</div><div><h3>Person</h3>${kv("Nationality", p.nation)}${kv("Preferred foot", p.foot)}${kv("Height", p.height + " cm")}${kv("Age", p.age)}</div></div>`;
    else page.innerHTML = `<div class="pitch">${pitchSvg()}${Object.entries(D.PITCH).map(([pos, [r, c]]) => { const v = p.ratings[pos], cls = p.positions.includes(pos) ? "nat" : v >= 13 ? "good" : ""; return `<div class="spot ${cls}" style="left:${18 + c * 16}%;top:${10 + r * 16}%"><b class="num">${v}</b><small>${pos}</small></div>`; }).join("")}</div>`;
  }
  const pitchSvg = () => `<svg viewBox="0 0 68 80" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#1d4a46" stroke-width=".5"><rect x="3" y="3" width="62" height="74"/><path d="M3 40h62"/><circle cx="34" cy="40" r="7"/><rect x="18" y="3" width="32" height="11"/><rect x="18" y="66" width="32" height="11"/></g></svg>`;

  // ---------- filters drawer: over the card, the board keeps updating behind it ----------
  const drawer = $("drawer");
  const PAGES = ["General", "Positions", "Technical", "Mental", "Physical", "Hidden"];
  let dPage = "General";
  function openDrawer(page) { dPage = page || dPage; drawer.classList.add("open"); renderDrawer(); setTimeout(() => $("dTabs").querySelector('[aria-selected="true"]')?.focus({ preventScroll: true }), 340); }
  const closeDrawer = () => drawer.classList.remove("open");
  $("openFilters").addEventListener("click", () => openDrawer());
  $("posQuick").addEventListener("click", () => openDrawer("Positions"));
  $("dClose").addEventListener("click", closeDrawer); $("dDone").addEventListener("click", closeDrawer);
  $("dReset").addEventListener("click", () => { Object.assign(S, blank()); map.clearBrush(); apply(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrawer(); setFlyout(false); } });
  const pageCount = (pg) => pg === "General" ? [S.ageMin, S.ageMax, S.caMin, S.paMin, S.paMax].filter((v) => v != null).length + (S.onlyNew ? 1 : 0) : pg === "Positions" ? S.positions.size : ({ Technical: D.TECHNICAL, Mental: D.MENTAL, Physical: D.PHYSICAL, Hidden: D.HIDDEN }[pg]).filter((n) => S.attrMin[n]).length;
  const field = (label, key, src) => `<label class="field"><span>${label}</span><input inputmode="numeric" data-k="${key}" data-src="${src}" value="${(src === "attr" ? S.attrMin[key] : S[key]) ?? ""}" placeholder="any"></label>`;
  function renderDrawer() {
    $("dTabs").innerHTML = PAGES.map((pg) => { const n = pageCount(pg); return `<button role="tab" data-p="${pg}" aria-selected="${pg === dPage}">${pg}${n ? `<span class="n num">${n}</span>` : ""}</button>`; }).join("");
    $("dTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { dPage = b.dataset.p; renderDrawer(); }));
    const page = $("dPage");
    if (dPage === "General") {
      page.innerHTML = `<p>Leave a box empty for no limit. The board updates as you type.</p><div class="fields">${field("Age from", "ageMin", "s")}${field("Age to", "ageMax", "s")}${field("CA at least", "caMin", "s")}${field("PA at least", "paMin", "s")}${field("PA at most", "paMax", "s")}</div>
        <p style="margin-top:22px">Players who were not in the save of 5 Sep 2026.</p><div class="toggle" role="group" aria-label="Only new players"><button aria-pressed="${!S.onlyNew}" data-new="0">Everyone</button><button aria-pressed="${S.onlyNew}" data-new="1">Only new</button></div>`;
      page.querySelectorAll("[data-new]").forEach((b) => b.addEventListener("click", () => { S.onlyNew = b.dataset.new === "1"; apply({ keepSelection: true }); }));
    } else if (dPage === "Positions") {
      page.innerHTML = `<p>A player matches if he is natural in any position you pick.</p><div class="pick-pitch">${pitchSvg()}${Object.entries(D.PITCH).map(([pos, [r, c]]) => `<button style="left:${18 + c * 16}%;top:${9 + r * 16.4}%" aria-pressed="${S.positions.has(pos)}" data-pos="${pos}">${pos}</button>`).join("")}</div>`;
      page.querySelectorAll("[data-pos]").forEach((b) => b.addEventListener("click", () => { const pos = b.dataset.pos; S.positions.has(pos) ? S.positions.delete(pos) : S.positions.add(pos); apply({ keepSelection: true }); }));
    } else {
      const list = { Technical: D.TECHNICAL, Mental: D.MENTAL, Physical: D.PHYSICAL, Hidden: D.HIDDEN }[dPage];
      page.innerHTML = `<p>The lowest value you accept, 1 to 20.</p><div class="fields">${list.map((n) => field(n, n, "attr")).join("")}</div>`;
    }
    page.querySelectorAll("input[data-k]").forEach((inp) => inp.addEventListener("change", () => {
      const v = inp.value.replace(/\D/g, ""), n = v === "" ? null : +v;
      if (inp.dataset.src === "attr") { if (n) S.attrMin[inp.dataset.k] = Math.min(20, n); else delete S.attrMin[inp.dataset.k]; } else S[inp.dataset.k] = n;
      map.clearBrush(); apply({ keepSelection: true });
    }));
    $("dRes").innerHTML = `<b class="num">${nf.format(rows.length)}</b> ${rows.length === 1 ? "player matches" : "players match"}`;
  }

  // ---------- command bar ----------
  const cmd = $("cmd"), cmdInput = $("cmdInput"), cmdList = $("cmdList");
  let items = [], idx = 0;
  function openCmd() { if (!cmd.open) { cmd.showModal(); cmdInput.value = ""; renderCmd(); cmdInput.focus(); } }
  $("cmdTrigger").addEventListener("click", openCmd);
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmd(); } });
  function parse(q) {
    const st = blank(); let ok = false; const words = [];
    for (const tok of q.trim().split(/\s+/).filter(Boolean)) {
      const m = tok.match(/^(age|ca|pa)(<=|>=|<|>|=)(\d+)$/i), pm = tok.match(/^pos=([a-z,]+)$/i);
      if (m) {
        const k = m[1].toLowerCase(), op = m[2], v = +m[3]; ok = true;
        const lo = op === ">" ? v + 1 : op === ">=" || op === "=" ? v : null, hi = op === "<" ? v - 1 : op === "<=" || op === "=" ? v : null;
        if (k === "age") { if (lo != null) st.ageMin = lo; if (hi != null) st.ageMax = hi; }
        if (k === "pa") { if (lo != null) st.paMin = lo; if (hi != null) st.paMax = hi; }
        if (k === "ca" && lo != null) st.caMin = lo;
      } else if (pm) { ok = true; pm[1].toUpperCase().split(",").filter((p) => D.POSITIONS.includes(p)).forEach((p) => st.positions.add(p)); }
      else words.push(tok);
    }
    st.text = words.join(" ");
    return { st, ok };
  }
  function renderCmd() {
    const q = cmdInput.value, { st, ok } = parse(q); items = [];
    if (ok) items.push({ html: `Apply filter <b>${esc(q.trim())}</b><span class="meta num">${count(matches(st).length)}</span>`, run: () => { Object.assign(S, st); map.clearBrush(); apply(); } });
    if (st.text.length >= 2) {
      const found = matches(st).sort((a, b) => D.pa[b] - D.pa[a]).slice(0, 7);
      for (const u of found) items.push({ group: "Players", html: `${D.nameOf(u)}<span class="meta num">${D.age[u]} · ${D.CLUBS[D.club[u]]} · PA ${D.pa[u]}</span>`, run: () => { Object.assign(S, stateFrom({ text: D.nameOf(u) })); map.clearBrush(); apply(); select(u); } });
    }
    if (!q.trim()) SAVED.forEach((s) => items.push({ group: "Saved searches", html: s.name, run: () => { Object.assign(S, stateFrom(s.state)); map.clearBrush(); apply(); } }));
    idx = 0; let html = "", g0 = null;
    items.forEach((it, i) => { const g = it.group || "Filters"; if (g !== g0) { html += `<div class="cmd-g">${g}</div>`; g0 = g; } html += `<div class="cmd-i" role="option" data-i="${i}" aria-selected="${i === idx}">${it.html}</div>`; });
    cmdList.innerHTML = html || `<div class="cmd-g">Nothing found. Try a name, or a filter like pa&gt;=170 age&lt;20 pos=ST</div>`;
    cmdList.querySelectorAll(".cmd-i").forEach((el) => el.addEventListener("click", () => { items[+el.dataset.i].run(); cmd.close(); }));
  }
  cmdInput.addEventListener("input", renderCmd);
  cmdInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); idx = (idx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % Math.max(1, items.length); cmdList.querySelectorAll(".cmd-i").forEach((el) => { const on = +el.dataset.i === idx; el.setAttribute("aria-selected", on); if (on) el.scrollIntoView({ block: "nearest" }); }); }
    if (e.key === "Enter" && items[idx]) { items[idx].run(); cmd.close(); }
  });

  // ---------- start ----------
  viewTabs();
  apply();
  // review states from the address: #view=Technical, #mode=map, #filters=Positions, #cmd=..., #saved, #tab=Positions
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get("view")) [...$("views").querySelectorAll("button")].find((b) => b.textContent === h.get("view"))?.click();
  if (h.get("mode") === "map") document.querySelector('.switch [data-mode="map"]').click();
  if (h.get("tab")) [...$("ctabs").querySelectorAll("button")].find((b) => b.textContent === h.get("tab"))?.click();
  if (h.has("saved")) setFlyout(true);
  if (h.get("filters")) openDrawer(h.get("filters"));
  if (h.get("cmd") != null) { openCmd(); cmdInput.value = h.get("cmd"); renderCmd(); }
  addEventListener("resize", () => { paintRows(); if (shown) drawHex(shown.areas, hexNames); });
})();
