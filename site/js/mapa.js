// The map: relief, the bus lines, one square per 500 m of settled land, and the buses of the day.
import { metros } from "./nucleo.js";
const my = (la) => (Math.asinh(Math.tan((la * Math.PI) / 180)) * 180) / Math.PI;
// Red means one thing only: these people have a single trip. Everything else is grey.
const ROJO = "#c8102e", TINTA = "#14191c", MAR = "#dde6ea", F = '"BIZ UDPGothic","Hiragino Sans","Yu Gothic UI",sans-serif';
const COL = { 1: "#94a2a8", 2: "#5d6c73", 4: ROJO, 5: "#bcc7cb" }, LON = .00625, LAT = .0041667;
/** The sheet goes under the map only on an upright phone or small tablet; the same rule is in estilo.css. */
const MOVIL = "(max-width:860px) and (orientation:portrait)";
export { COL, ROJO, TINTA };

export class Mapa {
  constructor(cv, d, base, relieve, img, toca, encima) {
    Object.assign(this, { cv, d, base, relieve, img, toca, encima }); this.x = cv.getContext("2d"); this.fondo = document.createElement("canvas"); this.fx = this.fondo.getContext("2d"); this.capa = document.createElement("canvas"); this.lx = this.capa.getContext("2d"); this.hoja = document.querySelector("#hoja");
    this.pt = (p) => [p[0], my(p[1])]; this.par = d.paradas.map(this.pt); this.mesh = d.mesh.map(this.pt); this.form = d.formas.map((f) => f.map(this.pt)); this.hos = d.hosp.map(this.pt); this.bor = d.bordes.map(([, r]) => r.map(this.pt));
    this.apagada = new Set(); this.dim = new Map(); this.sel = null; this.lugar = -1; this.reloj = null; this.corte = new Set(); this.impresc = new Map(base.peso.map(([t, v]) => [t, v]));
    this.v = { x: 133.4, y: my(33.36), k: 700 };
    this.nombres(); this.eventos(); this.mide();
    new ResizeObserver(() => { this.mide(); this.pinta(); }).observe(cv);
  }
  nombres() {
    const m = new Map(); this.d.mesh.forEach((q, i) => { const a = m.get(q[4]) || m.set(q[4], [0, 0, 0]).get(q[4]), p = this.mesh[i]; a[0] += p[0] * q[2]; a[1] += p[1] * q[2]; a[2] += q[2]; });
    this.rot = [...m].map(([c, [a, b, n]]) => ({ c, n, p: [a / n, b / n], t: this.d.muni[c] })).filter((r) => r.t).sort((a, b) => b.n - a.n);
  }
  mide() { const r = this.cv.getBoundingClientRect(), e = Math.min(2, devicePixelRatio || 1); this.W = r.width; this.H = r.height; this.e = e; for (const c of [this.cv, this.fondo, this.capa]) { c.width = Math.round(r.width * e); c.height = Math.round(r.height * e); } }
  /** The part of the screen the panel leaves free. */
  get movil() { return matchMedia(MOVIL).matches; }
  hueco() { const a = this.hoja.offsetWidth, bajo = this.H < 560; return this.movil ? { x: 14, y: this.sel === null ? 46 : 84, w: this.W - 28, h: this.H * .48 - 60 - (this.sel === null ? 52 : 96) } : this.sel === null && this.lugar < 0 ? { x: a, y: bajo ? 10 : 0, w: this.W - a, h: this.H - (bajo ? 76 : 84) } : bajo ? { x: a + 10, y: 76, w: this.W - a - 70, h: this.H - 150 } : { x: a + 14, y: 105, w: this.W - a - 14 - (this.W >= 1280 ? 260 : 84), h: this.H - 200 }; }
  a(p) { const v = this.v; return [(p[0] - v.x) * v.k + this.W / 2, (v.y - p[1]) * v.k + this.H / 2]; }
  de(x, y) { const v = this.v; return [(x - this.W / 2) / v.k + v.x, v.y - (y - this.H / 2) / v.k]; }
  encuadra(pts, aire = 1.25, tope = 9000) {
    let a = 999, b = -999, c = 999, e = -999; for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); e = Math.max(e, p[1]); }
    const h = this.hueco(), k = Math.min(tope, h.w / ((b - a || .01) * aire), h.h / ((e - c || .01) * aire));
    return { k, x: (a + b) / 2 - (h.x + h.w / 2 - this.W / 2) / k, y: (c + e) / 2 + (h.y + h.h / 2 - this.H / 2) / k };
  }
  vuela(d, ms = 900) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) { this.v = d; this.pinta(); return; }
    const o = { ...this.v }, t0 = performance.now(); this.vuelo = d;
    const f = (t) => { if (this.vuelo !== d) return; const u = Math.min(1, (t - t0) / ms), s = u * u * (3 - 2 * u); this.v = { k: Math.exp(Math.log(o.k) + (Math.log(d.k) - Math.log(o.k)) * s), x: 0, y: 0 }; const q = o.k === d.k ? s : (1 / o.k - 1 / this.v.k) / (1 / o.k - 1 / d.k); this.v.x = o.x + (d.x - o.x) * q; this.v.y = o.y + (d.y - o.y) * q; this.pinta(); if (u < 1) requestAnimationFrame(f); else this.vuelo = null; };
    requestAnimationFrame(f);
  }
  toda(ms) { this.vuela(this.encuadra([[132.48, my(32.72)], [134.32, my(33.88)]], 1.03), ms); }
  acerca(z, x = this.W / 2, y = this.H / 2) { const p = this.de(x, y), k = Math.max(280, Math.min(30000, this.v.k * z)); this.vuelo = null; this.v = { k, x: p[0] - (x - this.W / 2) / k, y: p[1] + (y - this.H / 2) / k }; this.pinta(); }
  eventos() {
    const c = this.cv, P = new Map(); let mov = 0, d0 = 0;
    c.addEventListener("wheel", (e) => { e.preventDefault(); this.acerca(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX, e.clientY); }, { passive: false });
    c.addEventListener("pointerdown", (e) => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) mov = 0; this.vuelo = null; });
    c.addEventListener("pointermove", (e) => {
      const p = P.get(e.pointerId); if (!p) { this.encima(this.cerca(e.clientX, e.clientY), e); return; }
      const q = [e.clientX, e.clientY];
      if (P.size === 1) { mov += Math.hypot(q[0] - p[0], q[1] - p[1]); this.v.x -= (q[0] - p[0]) / this.v.k; this.v.y += (q[1] - p[1]) / this.v.k; P.set(e.pointerId, q); if (mov > 4) this.pinta(); }
      else { P.set(e.pointerId, q); mov = 99; const [a, b] = [...P.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) this.acerca(n / d0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); d0 = n; }
    });
    const fin = (e) => { if (P.delete(e.pointerId) && P.size === 0 && mov < 6 && e.type === "pointerup") this.toca(this.cerca(e.clientX, e.clientY)); d0 = 0; };
    c.addEventListener("pointerup", fin); c.addEventListener("pointercancel", fin); c.addEventListener("pointerleave", () => this.encima(-1));
    c.addEventListener("keydown", (e) => { const s = 70 / this.v.k, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key]; if (m) { this.vuelo = null; this.v.x += m[0]; this.v.y += m[1]; this.pinta(); e.preventDefault(); } else if (e.key === "+" || e.key === ";") this.acerca(1.4); else if (e.key === "-") this.acerca(.7); });
  }
  cerca(x, y) { const p = this.de(x, y), r = 15 / this.v.k; let m = -1, b = r; this.mesh.forEach((q, i) => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]); if (n < b && (this.d.mesh[i][2] >= 1 || this.base.est[i] === 4)) { b = n; m = i; } }); return m; }

  /** A trip as a drawn path, with how far along each stop is. Same shape and stops share it. */
  ruta(t) {
    this.rutas ||= new Map(); const [, , g, q] = this.d.viajes[t], s = []; for (let i = 0; i < q.length; i += 4) s.push(q[i]);
    const k = `${g}|${s}`; if (this.rutas.has(k)) return this.rutas.get(k);
    let pts = g >= 0 ? this.form[g] : s.map((i) => this.par[i]); const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    let c = 0, at = [];
    if (g < 0) at = L.slice(); else for (const i of s) {
      const p = this.par[i]; let b = 1e9, bl = c, bs = 0;
      for (let j = 1; j < pts.length; j++) { if (L[j] < c) continue; const a = pts[j - 1], e = pts[j], w = L[j] - L[j - 1]; if (!w) continue; let u = ((p[0] - a[0]) * (e[0] - a[0]) + (p[1] - a[1]) * (e[1] - a[1])) / (w * w); u = Math.max(0, Math.min(1, u)); const l = L[j - 1] + u * w; if (l < c) continue; const n = Math.hypot(a[0] + (e[0] - a[0]) * u - p[0], a[1] + (e[1] - a[1]) * u - p[1]) + (l - c) * .04; if (n < b) { b = n; bl = l; } }
      at.push(c = bl);
    }
    const r = { pts, L, at }; this.rutas.set(k, r); return r;
  }
  punto(r, l) { let a = 0, b = r.L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; r.L[m] <= l ? a = m : b = m; } const w = r.L[b] - r.L[a] || 1, u = Math.max(0, Math.min(1, (l - r.L[a]) / w)), p = r.pts[a], q = r.pts[b]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }
  donde(t, m) {
    const q = this.d.viajes[t][3], n = q.length; if (m < q[2] || m > q[n - 3]) return null; const r = this.ruta(t);
    for (let i = 4; i < n; i += 4) if (m <= q[i + 2]) { const a = q[i - 2], b = q[i + 1], u = m >= b ? 1 : Math.max(0, (m - a) / (b - a || 1)); return this.punto(r, r.at[i / 4 - 1] + (r.at[i / 4] - r.at[i / 4 - 1]) * u); }
    return null;
  }

  trazo(x, pts) { x.beginPath(); pts.forEach((p, i) => { const q = this.a(p); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); }
  pinta() { if (this.pend) return; this.pend = true; (document.hidden ? (f) => setTimeout(f, 0) : requestAnimationFrame)(() => { this.pend = false; this.fijo(); this.vivo(); }); }
  solo() { if (this.pend) return; this.pend = true; requestAnimationFrame(() => { this.pend = false; this.vivo(); }); }
  fijo() {
    const x = this.fx, { W, H, e, v } = this, R = this.relieve; x.setTransform(e, 0, 0, e, 0, 0); x.fillStyle = MAR; x.fillRect(0, 0, W, H);
    const a = this.a([R.o, my(R.n)]), b = this.a([R.e, my(R.s)]); x.imageSmoothingQuality = "high"; x.drawImage(this.img, a[0], a[1], b[0] - a[0], b[1] - a[1]);
    // Outside the prefecture the land falls back.
    x.save(); x.beginPath(); x.rect(0, 0, W, H); for (const r of this.bor) { r.forEach((p, i) => { const q = this.a(p); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); } x.fillStyle = `${MAR}cc`; x.fill("evenodd"); x.restore();
    x.lineJoin = x.lineCap = "round"; x.strokeStyle = "#14191c38"; x.lineWidth = 1; for (const r of this.bor) { this.trazo(x, r); x.closePath(); x.stroke(); }
    x.strokeStyle = TINTA; x.globalAlpha = this.sel === null ? .3 : .18; x.lineWidth = Math.min(2, .5 + v.k / 5000); for (const f of this.form) { this.trazo(x, f); x.stroke(); }
    x.globalAlpha = 1; this.casillas(x); const l = this.lx; l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, this.capa.width, this.capa.height); l.setTransform(e, 0, 0, e, 0, 0); this.letras(l);
  }
  /** A square as it lies on the ground, never smaller than can be seen. */
  caja(i, min = 3) { const p = this.mesh[i], k = this.v.k, w = Math.max(min, LON * k), c = this.d.mesh[i][1], y = Math.max(min, (my(c + LAT / 2) - my(c - LAT / 2)) * k), q = this.a(p); return [q[0] - w / 2, q[1] - y / 2, w, y]; }
  casillas(x) {
    const { W, H } = this, sel = this.sel === null ? null : this.dep, orden = this.orden ||= this.d.mesh.map((_, i) => i).filter((i) => this.base.est[i] && (this.d.mesh[i][2] >= 1 || this.base.est[i] === 4)).sort((a, b) => (this.base.est[a] === 4) - (this.base.est[b] === 4));
    for (const i of orden) {
      const s = this.base.est[i], c = this.caja(i, s === 4 ? 5 : 3), g = c[2] > 9 ? 1 : 0; if (c[0] > W || c[1] > H || c[0] + c[2] < 0 || c[1] + c[3] < 0) continue;
      const f = this.dim.get(i) ?? (this.apagada.has(i) ? 0 : 1), x0 = c[0] + g / 2, y0 = c[1] + g / 2, w = c[2] - g, h = c[3] - g, lejos = sel && !sel.has(i);
      if (s === 3) { x.globalAlpha = lejos ? .4 : 1; x.strokeStyle = TINTA; x.lineWidth = 1; x.strokeRect(x0 + .5, y0 + .5, Math.max(3, w - 1), Math.max(3, h - 1)); continue; }
      if (f < 1) { x.globalAlpha = 1; x.fillStyle = "#fff"; x.fillRect(x0, y0, w, h); x.strokeStyle = ROJO; x.lineWidth = w > 12 ? 2 : 1.2; x.strokeRect(x0 + .6, y0 + .6, w - 1.2, h - 1.2); if (w > 12) { x.beginPath(); x.moveTo(x0 + 3, y0 + 3); x.lineTo(x0 + w - 3, y0 + h - 3); x.moveTo(x0 + w - 3, y0 + 3); x.lineTo(x0 + 3, y0 + h - 3); x.stroke(); } }
      x.globalAlpha = f * (lejos ? (s === 4 ? .3 : .35) : s === 4 ? 1 : .8); if (x.globalAlpha > .01) { x.fillStyle = COL[s]; x.fillRect(x0, y0, w, h); }
    }
    x.globalAlpha = 1;
  }
  cruz(x, q, s) { x.fillStyle = "#fff"; x.fillRect(q[0] - s - 1.5, q[1] - s - 1.5, s * 2 + 3, s * 2 + 3); x.fillStyle = TINTA; x.fillRect(q[0] - s, q[1] - s, s * 2, s * 2); x.fillStyle = "#fff"; const g = s * .3, l = s * .68; x.fillRect(q[0] - g, q[1] - l, g * 2, l * 2); x.fillRect(q[0] - l, q[1] - g, l * 2, g * 2); }
  letras(x) {
    const k = this.v.k, t = []; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
    const pon = (s, q, f, c, dy = 0) => { x.font = f; const w = x.measureText(s).width / 2 + 5, h = 11; if (t.some((r) => Math.abs(r[0] - q[0]) < r[2] + w && Math.abs(r[1] - q[1] - dy) < r[3] + h)) return; t.push([q[0], q[1] + dy, w, h]); x.lineWidth = 4; x.strokeStyle = "#ffffffe0"; x.strokeText(s, q[0], q[1] + dy); x.fillStyle = c; x.fillText(s, q[0], q[1] + dy); };
    x.font = `700 15px ${F}`; for (const m of this.marcas(x)) t.push([m.q[0], m.q[1] + m.dy, m.w, 11], [m.q[0], m.q[1], 9, 9]);
    if (k > 3200) this.hos.forEach((p, i) => { const q = this.a(p); if (q[0] < 0 || q[1] < 0 || q[0] > this.W || q[1] > this.H) return; this.cruz(x, q, 7); if (k > 6500) pon(this.d.hosp[i][2], q, `400 12px ${F}`, TINTA, 18); });
    for (const r of this.rot) pon(r.t, this.a(r.p), `700 ${k > 2500 ? 15 : 13}px ${F}`, TINTA);
  }
  /** Both ends of the open trip. When they fall together, one name goes above and the other below. */
  marcas(x) {
    const M = (this.marca || []).map((m) => ({ t: m.t, q: this.a(m.p), w: x.measureText(m.t).width / 2 + 5, dy: -21 })), [a, b] = M; if (!b) return M;
    if (Math.abs(a.q[0] - b.q[0]) < a.w + b.w && Math.abs(a.q[1] - b.q[1]) < 24) { if (a.t === b.t) M.pop(); else (a.q[1] > b.q[1] ? a : b).dy = 22; } return M;
  }
  /** A pencil outline around the squares one trip holds up. */
  borde(x, S) { x.strokeStyle = TINTA; x.lineWidth = 1.5; for (const i of S) { const c = this.caja(i, 5); x.strokeRect(c[0] - 1.5, c[1] - 1.5, c[2] + 3, c[3] + 3); } }
  vivo() {
    const x = this.x, { e } = this; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.fondo, 0, 0); x.setTransform(e, 0, 0, e, 0, 0); x.lineJoin = x.lineCap = "round";
    const cinta = (t, c, w) => { const r = this.ruta(t), q = r.at, tr = r.pts.filter((_, i) => r.L[i] >= q[0] && r.L[i] <= q[q.length - 1]); this.trazo(x, [this.punto(r, q[0]), ...tr, this.punto(r, q[q.length - 1])]); x.strokeStyle = "#fff"; x.lineWidth = w + 4; x.stroke(); x.strokeStyle = c; x.lineWidth = w; if (this.corte.has(t)) x.setLineDash([2, 9]); x.stroke(); x.setLineDash([]); };
    for (const t of this.camino || []) cinta(t.t, t.c, 4);
    if (this.mira !== undefined && this.mira !== null) { cinta(this.mira, TINTA, 3); this.borde(x, this.miraDep || []); }
    if (this.lugar >= 0) { const c = this.caja(this.lugar, 8); x.strokeStyle = "#fff"; x.lineWidth = 6; x.strokeRect(c[0] - 3, c[1] - 3, c[2] + 6, c[3] + 6); x.strokeStyle = TINTA; x.lineWidth = 2.5; x.strokeRect(c[0] - 3, c[1] - 3, c[2] + 6, c[3] + 6); }
    if (this.destino !== undefined && this.destino >= 0) this.cruz(x, this.a(this.hos[this.destino]), 10);
    const z = this.v.k < 300 ? .72 : 1;
    if (this.reloj !== null) for (let t = 0; t < this.d.viajes.length; t++) {
      if (this.corte.has(t)) continue; const p = this.donde(t, this.reloj); if (!p) continue; const q = this.a(p), i = this.impresc.has(t);
      if (q[0] < -9 || q[1] < -9 || q[0] > this.W + 9 || q[1] > this.H + 9) continue; x.fillStyle = "#fff"; x.beginPath(); x.arc(q[0], q[1], (i ? 7.5 : 4) * z, 0, 7); x.fill(); x.fillStyle = i ? ROJO : TINTA; x.beginPath(); x.arc(q[0], q[1], (i ? 5.5 : 2.5) * z, 0, 7); x.fill();
    }
    // Names go last, over the buses.
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.capa, 0, 0); x.setTransform(e, 0, 0, e, 0, 0);
    if (this.marca) { x.font = `700 15px ${F}`; x.textAlign = "center"; x.textBaseline = "middle"; const M = this.marcas(x); for (const { q } of M) { x.fillStyle = "#fff"; x.strokeStyle = TINTA; x.lineWidth = 3; x.beginPath(); x.arc(q[0], q[1], 6, 0, 7); x.fill(); x.stroke(); } for (const { t, q, dy } of M) { x.lineWidth = 5; x.strokeStyle = "#fff"; x.strokeText(t, q[0], q[1] + dy); x.fillStyle = TINTA; x.fillText(t, q[0], q[1] + dy); } }
  }
  /** Points at a trip from the timetable without opening it. */
  senala(t, S) { this.mira = t; this.miraDep = S; this.solo(); }
  /** Squares empty one after another, nearest the bus line's start first. */
  apaga(nuevas) {
    const antes = this.apagada, van = [...nuevas].filter((i) => !antes.has(i)), vuelven = [...antes].filter((i) => !nuevas.has(i)); this.apagada = nuevas; this.dim.clear();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden || !(van.length + vuelven.length)) { this.pinta(); return; }
    const t0 = performance.now(), N = Math.max(van.length, 1), tot = 1100, id = (this.anim = {}); van.forEach((i) => this.dim.set(i, 1)); vuelven.forEach((i) => this.dim.set(i, 0));
    const f = (t) => { if (this.anim !== id) return; const u = t - t0; van.forEach((i, k) => this.dim.set(i, 1 - Math.max(0, Math.min(1, (u - (k / N) * 700) / 400)))); vuelven.forEach((i) => this.dim.set(i, Math.min(1, u / 500))); if (u > tot) this.dim.clear(); this.pinta(); if (u <= tot) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
}
