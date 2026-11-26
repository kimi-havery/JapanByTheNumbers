/* Japan by the Numbers — rendering and controls.
   All charts are hand-drawn SVG; all data comes from data.js.
   No network requests, no outside files. */
"use strict";

const $ = (id) => document.getElementById(id);
const fmtInt = (n) => n.toLocaleString("en-US");
const fmtSigned = (n) => (n > 0 ? "+" : "") + fmtInt(n);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------- helpers for SVG charts ---------- */
const NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs) {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}
function textEl(x, y, s, attrs) {
  const t = svgEl("text", Object.assign({ x, y, "font-size": 11, fill: "#6B5F4E" }, attrs || {}));
  t.textContent = s;
  return t;
}
function niceTicks(min, max, count) {
  const span = max - min || 1;
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  let step = mag * 10;
  for (const m of [1, 2, 5, 10]) {
    if (raw <= mag * m) { step = mag * m; break; }
  }
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) {
    out.push(Math.round(v * 100) / 100);
  }
  return out;
}

/* Line chart: [[x, y], ...] */
function lineChart(el, series, opts) {
  const W = 960, H = 340, PL = 56, PR = 16, PT = 18, PB = 34;
  const xs = series.map((p) => p[0]);
  const ys = series.map((p) => p[1]);
  const x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
  let y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
  y0 = Math.floor((y0 - (y1 - y0) * 0.08) * 10) / 10;
  y1 = Math.ceil((y1 + (y1 - y0) * 0.08) * 10) / 10;
  const X = (x) => PL + ((x - x0) / (x1 - x0)) * (W - PL - PR);
  const Y = (y) => PT + (1 - (y - y0) / (y1 - y0)) * (H - PT - PB);
  const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
  niceTicks(y0, y1, 5).forEach((t) => {
    svg.appendChild(svgEl("line", { x1: PL, x2: W - PR, y1: Y(t), y2: Y(t), stroke: "#E3D9C2", "stroke-width": 1 }));
    svg.appendChild(textEl(PL - 8, Y(t) + 4, opts.yfmt(t), { "text-anchor": "end" }));
  });
  series.forEach((p) => {
    svg.appendChild(textEl(X(p[0]), H - 12, String(p[0]), { "text-anchor": "middle" }));
  });
  const pts = series.map((p) => X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1)).join(" ");
  svg.appendChild(svgEl("polyline", { points: pts, fill: "none", stroke: "#1F3864", "stroke-width": 2.5, "stroke-linejoin": "round" }));
  series.forEach((p, i) => {
    svg.appendChild(svgEl("circle", { cx: X(p[0]), cy: Y(p[1]), r: 3.5, fill: "#D9381E", stroke: "#fff", "stroke-width": 1.5 }));
    if (i === 0 || i === series.length - 1 || p[1] === Math.max.apply(null, ys)) {
      svg.appendChild(textEl(X(p[0]), Y(p[1]) - 10, opts.yfmt(p[1]), { "text-anchor": "middle", fill: "#221C15", "font-weight": 700 }));
    }
  });
  el.innerHTML = "";
  el.appendChild(svg);
}

/* Bar chart: [[label, value], ...] with value labels */
function barChart(el, series, opts) {
  const W = 960, H = 340, PL = 56, PR = 16, PT = 26, PB = 34;
  const max = Math.max.apply(null, series.map((p) => p[1]));
  const y1 = Math.ceil(max * 1.12 * 10) / 10;
  const bw = (W - PL - PR) / series.length;
  const Y = (v) => PT + (1 - v / y1) * (H - PT - PB);
  const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
  niceTicks(0, y1, 5).forEach((t) => {
    svg.appendChild(svgEl("line", { x1: PL, x2: W - PR, y1: Y(t), y2: Y(t), stroke: "#E3D9C2", "stroke-width": 1 }));
    svg.appendChild(textEl(PL - 8, Y(t) + 4, opts.yfmt(t), { "text-anchor": "end" }));
  });
  series.forEach((p, i) => {
    const x = PL + i * bw + bw * 0.18;
    const w = bw * 0.64;
    svg.appendChild(svgEl("rect", {
      x: x.toFixed(1), y: Y(p[1]).toFixed(1), width: w.toFixed(1),
      height: (H - PB - Y(p[1])).toFixed(1), rx: 3, fill: i === series.length - 1 ? "#D9381E" : "#1F3864"
    }));
    svg.appendChild(textEl(x + w / 2, Y(p[1]) - 7, opts.vfmt(p[1]), { "text-anchor": "middle", fill: "#221C15", "font-weight": 700 }));
    svg.appendChild(textEl(x + w / 2, H - 12, String(p[0]), { "text-anchor": "middle" }));
  });
  el.innerHTML = "";
  el.appendChild(svg);
}

/* Horizontal bar chart for the top 10 prefectures */
function hbarChart(el, rows) {
  const W = 960, H = 380, PL = 110, PR = 90, PT = 8, RH = 32, GAP = 4;
  const max = rows[0].pop;
  const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
  rows.forEach((r, i) => {
    const y = PT + i * (RH + GAP);
    svg.appendChild(textEl(PL - 10, y + RH / 2 + 4, r.en, { "text-anchor": "end", fill: "#221C15", "font-size": 12.5 }));
    const w = ((W - PL - PR) * r.pop) / max;
    svg.appendChild(svgEl("rect", { x: PL, y, width: w.toFixed(1), height: RH, rx: 3, fill: i === 0 ? "#D9381E" : "#1F3864" }));
    svg.appendChild(textEl(PL + w + 8, y + RH / 2 + 4, (r.pop / 1e6).toFixed(2) + "m", { fill: "#221C15", "font-weight": 700, "font-size": 12.5 }));
  });
  el.innerHTML = "";
  el.appendChild(svg);
}

/* ---------- overview ---------- */
function renderKpis() {
  $("kpi-grid").innerHTML = DATA.kpis.map((k) =>
    '<article class="kpi"><p class="k-label">' + esc(k.label) + '</p>' +
    '<p class="k-value">' + esc(k.value) + '</p>' +
    '<p class="k-note">' + esc(k.note) + '</p>' +
    '<p class="k-src">Source: ' + esc(k.source) + '</p></article>'
  ).join("");
}

/* ---------- population ---------- */
function renderPopulation() {
  lineChart($("pop-chart"), DATA.populationSeries, { yfmt: (v) => v.toFixed(0) + "m" });
  const f = DATA.populationFacts;
  const items = [
    { label: "Population, 1 Oct 2025", value: fmtInt(f.total2025), note: "Preliminary census count" },
    { label: "Change since 2020", value: fmtSigned(f.change), note: f.changePct + "% over five years" },
    { label: "Peak population", value: f.peak, note: "2010 census; falling ever since" },
    { label: "Tokyo's share", value: f.tokyoShare + "%", note: "14.25m people, up " + f.tokyoGainPct + "% since 2020" },
    { label: "Greater Tokyo (4 prefectures)", value: "30.1%", note: f.capitalRegion },
    { label: "Households", value: "57.12m", note: "+" + f.householdsChangePct + "% since 2020, even as people fell" },
    { label: "Children under 15", value: f.children014, note: "11.2% of the population" },
    { label: "Foreign residents", value: f.foreignResidents, note: "2.8% of the population in 2024" },
    { label: "Aged 65 and over", value: f.aged65, note: "30.0% of the population in 2025" }
  ];
  $("pop-facts").innerHTML = items.map((x) =>
    '<div class="fact"><p class="f-label">' + esc(x.label) + '</p><p class="f-value">' + esc(x.value) +
    '</p><p class="f-note">' + esc(x.note) + '</p></div>'
  ).join("");
}

/* ---------- age structure ---------- */
function renderAge() {
  const W = 960, H = 120;
  const colors = ["#4A6B4F", "#1F3864", "#D9381E"];
  const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
  let x = 0;
  DATA.age2025.forEach((g, i) => {
    const w = (W * g.pct) / 100;
    svg.appendChild(svgEl("rect", { x: x.toFixed(1), y: 10, width: w.toFixed(1), height: 46, fill: colors[i] }));
    if (w > 60) {
      svg.appendChild(textEl(x + w / 2, 38, g.pct.toFixed(1) + "%", { "text-anchor": "middle", fill: "#fff", "font-weight": 700, "font-size": 14 }));
    }
    svg.appendChild(textEl(x + w / 2, 78, g.group, { "text-anchor": "middle", fill: "#221C15", "font-size": 12.5 }));
    x += w;
  });
  $("age-chart").innerHTML = "";
  $("age-chart").appendChild(svg);
  $("age-facts").innerHTML = DATA.ageFacts.map((x) =>
    '<div class="fact"><p class="f-label">' + esc(x.label) + '</p><p class="f-value">' + esc(x.value) +
    '</p><p class="f-note">' + esc(x.note) + '</p></div>'
  ).join("");
}

/* ---------- prefectures ---------- */
let prefUnit = "full"; // or "millions"
function popFmt(n) {
  return prefUnit === "millions" ? (n / 1e6).toFixed(2) + "m" : fmtInt(n);
}
function sortedPrefectures() {
  const q = $("pref-search").value.trim().toLowerCase();
  const region = $("pref-region").value;
  const sort = $("pref-sort").value;
  let rows = DATA.prefectures.filter((p) => {
    if (region && p.region !== region) return false;
    if (q && !(p.en.toLowerCase().includes(q) || p.ja.includes(q) || p.region.toLowerCase().includes(q))) return false;
    return true;
  });
  const by = {
    "pop-desc": (a, b) => b.pop - a.pop,
    "pop-asc": (a, b) => a.pop - b.pop,
    "name": (a, b) => a.en.localeCompare(b.en),
    "change": (a, b) => b.changePct - a.changePct,
    "density": (a, b) => b.density - a.density,
    "share65": (a, b) => b.share65 - a.share65
  };
  rows.sort(by[sort] || by["pop-desc"]);
  return rows;
}
function renderPrefectures() {
  const rows = sortedPrefectures();
  const body = $("pref-body");
  if (!rows.length) {
    body.innerHTML = '<tr><td colspan="8" class="no-results">No prefecture matches that search. Try another name, region, or clear the search box.</td></tr>';
  } else {
    body.innerHTML = rows.map((p, i) => {
      const chg = '<span class="' + (p.changePct >= 0 ? "pos" : "neg") + '">' +
        fmtSigned(p.change) + " (" + (p.changePct > 0 ? "+" : "") + p.changePct.toFixed(2) + "%)</span>";
      return "<tr><td>" + (i + 1) + "</td><td><strong>" + esc(p.en) + '</strong> <span class="ja">' + esc(p.ja) +
        "</span></td><td>" + esc(p.region) + '</td><td class="num">' + popFmt(p.pop) +
        '</td><td class="num">' + chg + '</td><td class="num">' + fmtInt(Math.round(p.density)) +
        '</td><td class="num">' + p.share65.toFixed(1) + "%" +
        '</td><td class="num">' + fmtInt(p.households) + "</td></tr>";
    }).join("");
  }
  $("pref-status").textContent = "Showing " + rows.length + " of 47 prefectures" +
    (rows.length !== 47 ? " (filtered)" : "") + ". Populations are preliminary 2025 census counts.";
}
function renderTop10() {
  hbarChart($("top10-chart"), DATA.prefectures.slice(0, 10));
}
function setUnit(u) {
  prefUnit = u;
  $("unit-full").classList.toggle("active", u === "full");
  $("unit-millions").classList.toggle("active", u === "millions");
  $("unit-full").setAttribute("aria-pressed", String(u === "full"));
  $("unit-millions").setAttribute("aria-pressed", String(u === "millions"));
  renderPrefectures();
}

/* ---------- economy ---------- */
let gdpMode = "yen";
function renderGdp() {
  if (gdpMode === "yen") {
    barChart($("gdp-chart"), DATA.gdpSeries, {
      yfmt: (v) => "¥" + v.toFixed(0),
      vfmt: (v) => "¥" + v.toFixed(1) + "tn"
    });
  } else {
    const base = DATA.gdpSeries[0][1];
    barChart($("gdp-chart"), DATA.gdpSeries.map((p) => [p[0], (p[1] / base) * 100]), {
      yfmt: (v) => v.toFixed(0),
      vfmt: (v) => v.toFixed(1)
    });
  }
}
function setGdpMode(m) {
  gdpMode = m;
  $("gdp-yen").classList.toggle("active", m === "yen");
  $("gdp-index").classList.toggle("active", m === "index");
  $("gdp-yen").setAttribute("aria-pressed", String(m === "yen"));
  $("gdp-index").setAttribute("aria-pressed", String(m === "index"));
  renderGdp();
}

/* ---------- labour & prices ---------- */
let labMode = "both";
function renderLabour() {
  const W = 960, H = 340, PL = 56, PR = 56, PT = 18, PB = 34;
  const years = DATA.labourYears;
  const series = [];
  if (labMode === "both" || labMode === "unemp") series.push({ name: "Unemployment", data: DATA.unemployment, color: "#1F3864", fmt: (v) => v.toFixed(2) + "%" });
  if (labMode === "both" || labMode === "cpi") series.push({ name: "CPI inflation", data: DATA.cpiInflation, color: "#D9381E", fmt: (v) => v.toFixed(1) + "%" });
  let lo = 1e9, hi = -1e9;
  series.forEach((s) => s.data.forEach((v) => { lo = Math.min(lo, v); hi = Math.max(hi, v); }));
  lo = Math.floor(lo - 0.6); hi = Math.ceil(hi + 0.6);
  const X = (i) => PL + (i / (years.length - 1)) * (W - PL - PR);
  const Y = (v) => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);
  const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
  niceTicks(lo, hi, 6).forEach((t) => {
    svg.appendChild(svgEl("line", { x1: PL, x2: W - PR, y1: Y(t), y2: Y(t), stroke: "#E3D9C2", "stroke-width": 1 }));
    svg.appendChild(textEl(PL - 8, Y(t) + 4, t.toFixed(0) + "%", { "text-anchor": "end" }));
  });
  years.forEach((y, i) => svg.appendChild(textEl(X(i), H - 12, String(y), { "text-anchor": "middle" })));
  svg.appendChild(svgEl("line", { x1: PL, x2: W - PR, y1: Y(0), y2: Y(0), stroke: "#A89C83", "stroke-width": 1, "stroke-dasharray": "4 3" }));
  series.forEach((s) => {
    const pts = s.data.map((v, i) => X(i).toFixed(1) + "," + Y(v).toFixed(1)).join(" ");
    svg.appendChild(svgEl("polyline", { points: pts, fill: "none", stroke: s.color, "stroke-width": 2.5, "stroke-linejoin": "round" }));
    s.data.forEach((v, i) => svg.appendChild(svgEl("circle", { cx: X(i), cy: Y(v), r: 3, fill: s.color, stroke: "#fff", "stroke-width": 1.5 })));
    const last = s.data[s.data.length - 1];
    svg.appendChild(textEl(W - PR + 6, Y(last) + 4, s.fmt(last), { fill: s.color, "font-weight": 700, "font-size": 12 }));
  });
  // legend
  let lx = PL;
  series.forEach((s) => {
    svg.appendChild(svgEl("rect", { x: lx, y: 2, width: 14, height: 4, fill: s.color }));
    const t = textEl(lx + 19, 8, s.name + " (%)", { fill: "#221C15", "font-size": 12, "font-weight": 700 });
    svg.appendChild(t);
    lx += 170;
  });
  $("lab-chart").innerHTML = "";
  $("lab-chart").appendChild(svg);
}
function setLabMode(m) {
  labMode = m;
  ["both", "unemp", "cpi"].forEach((k) => {
    $("lab-" + k).classList.toggle("active", m === k);
    $("lab-" + k).setAttribute("aria-pressed", String(m === k));
  });
  renderLabour();
}

/* ---------- trade ---------- */
function renderTrade() {
  const t = DATA.trade;
  barChart($("trade-chart"), [["Exports", t.exportsUsdB], ["Imports", t.importsUsdB]], {
    yfmt: (v) => "$" + v.toFixed(0) + "bn",
    vfmt: (v) => "$" + v.toFixed(2) + "bn"
  });
  $("partner-body").innerHTML = t.partners.map((p) =>
    "<tr><td><strong>" + esc(p.name) + "</strong></td><td class=\"num\">$" + p.total.toFixed(2) + "bn</td>" +
    "<td class=\"num\">$" + p.exports.toFixed(0) + "bn</td><td class=\"num\">$" + p.imports.toFixed(0) + "bn</td></tr>"
  ).join("");
  const cat = (list) => list.map((c) =>
    '<li><span>' + esc(c.name) + '</span><span class="bar"><i style="width:' + (c.pct / 25 * 100).toFixed(1) + '%"></i></span><span class="pct">' + c.pct.toFixed(1) + "%</span></li>"
  ).join("");
  $("export-cats").innerHTML = cat(t.exportCategories);
  $("import-cats").innerHTML = cat(t.importCategories);
  const items = [
    { label: "Goods exports, 2024", value: "$708.97bn", note: "Down 1.4% on 2023" },
    { label: "Goods imports, 2024", value: "$746.02bn", note: "Down 5.4% on 2023" },
    { label: "Goods balance, 2024", value: "−$32.75bn", note: t.deficitStreak },
    { label: "Goods + services exports", value: "$921.0bn", note: t.goodsServicesExportsShareGdp.toFixed(1) + "% of GDP" },
    { label: "Goods + services balance", value: "−$37.4bn", note: "2024" },
    { label: "Largest partner", value: "China", note: "$292.63bn of goods trade; US second at $224.83bn" }
  ];
  $("trade-facts").innerHTML = items.map((x) =>
    '<div class="fact"><p class="f-label">' + esc(x.label) + '</p><p class="f-value">' + esc(x.value) +
    '</p><p class="f-note">' + esc(x.note) + '</p></div>'
  ).join("");
}

/* ---------- sources ---------- */
function renderSources() {
  $("methods-list").innerHTML = DATA.methods.map((m) => "<li>" + esc(m) + "</li>").join("");
  $("sources-list").innerHTML = DATA.sources.map((s) =>
    "<li><strong>" + esc(s.name) + "</strong><br><span class=\"src-detail\">" + esc(s.detail) +
    '</span><br><a class="src-url" href="' + esc(s.url) + '">' + esc(s.url) + "</a></li>"
  ).join("");
}

/* ---------- wire up ---------- */
function renderFactGrid(id, items) {
  $(id).innerHTML = items.map((x) =>
    '<div class="fact"><p class="f-label">' + esc(x.label) + '</p><p class="f-value">' + esc(x.value) +
    '</p><p class="f-note">' + esc(x.note) + '</p></div>'
  ).join("");
}

renderKpis();
renderPopulation();
renderAge();
renderTop10();
renderPrefectures();
renderGdp();
renderLabour();
renderTrade();
renderFactGrid("econ-facts", DATA.economyFacts);
renderFactGrid("lab-facts", DATA.labourFacts);
renderSources();

$("pref-search").addEventListener("input", renderPrefectures);
$("pref-region").addEventListener("change", renderPrefectures);
$("pref-sort").addEventListener("change", renderPrefectures);
$("unit-full").addEventListener("click", () => setUnit("full"));
$("unit-millions").addEventListener("click", () => setUnit("millions"));
$("gdp-yen").addEventListener("click", () => setGdpMode("yen"));
$("gdp-index").addEventListener("click", () => setGdpMode("index"));
$("lab-both").addEventListener("click", () => setLabMode("both"));
$("lab-unemp").addEventListener("click", () => setLabMode("unemp"));
$("lab-cpi").addEventListener("click", () => setLabMode("cpi"));
