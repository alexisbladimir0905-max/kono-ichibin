// The question, asked for every 500 m square: can someone here get to a hospital by bus,
// be seen, and be home the same day? And which single trip does that depend on?
export const REGLA = { sale: 360, abre: 510, cierra: 690, dentro: 90, vuelve: 1080, pasos: 600, hospital: 400, pie: 800, tren: 800, cambio: 300, minCambio: 3 };
const KX = 111320 * Math.cos((33.5 * Math.PI) / 180), KY = 110950;
export const metros = (a, b) => Math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * KY);
const camina = (m) => Math.ceil((m * 1.3) / 60);   // detour 1.3, an older person's 3.6 km/h

export class Red {
  constructor(d, regla = REGLA) {
    this.d = d; this.r = regla; const P = d.paradas, n = P.length;
    // Every hop between two stops, one array per field.
    const c = [];
    d.viajes.forEach(([, , , q], t) => { for (let i = 0; i + 4 < q.length; i += 4) c.push([q[i], q[i + 4], q[i + 2], q[i + 5], t, q[i + 3] & 1 ? 0 : 1, q[i + 7] & 2 ? 0 : 1, c.length, i === 0 ? 1 : 0, i + 8 >= q.length ? 1 : 0]); });
    const pon = (l) => ({ de: Int32Array.from(l, (x) => x[0]), a: Int32Array.from(l, (x) => x[1]), sal: Int16Array.from(l, (x) => x[2]), lle: Int16Array.from(l, (x) => x[3]), t: Int32Array.from(l, (x) => x[4]), sube: Uint8Array.from(l, (x) => x[5]), baja: Uint8Array.from(l, (x) => x[6]), pri: Uint8Array.from(l, (x) => x[8]), ult: Uint8Array.from(l, (x) => x[9]) });
    this.ida = pon([...c].sort((x, y) => x[2] - y[2] || x[3] - y[3] || x[7] - y[7]));
    this.vta = pon([...c].sort((x, y) => y[3] - x[3] || y[2] - x[2] || y[7] - x[7]));
    this.celda = new Map(); P.forEach((p, i) => { const k = this.clave(p); (this.celda.get(k) || this.celda.set(k, []).get(k)).push(i); });
    this.vec = P.map((p) => this.cerca(p, regla.cambio).map(([i, m]) => [i, Math.max(regla.minCambio, camina(m))]));
    this.hos = d.hosp.map((h) => this.cerca(h, regla.hospital).map(([i, m]) => [i, camina(m)]));
    this.casa = d.mesh.map((m) => this.cerca(m, regla.pasos).map(([i, x]) => [i, camina(x)]));
    this.apie = d.mesh.map((m) => d.hosp.findIndex((h) => metros(h, m) <= regla.pie));
    this.tren = d.mesh.map((m) => d.est.findIndex((e) => metros(e, m) <= regla.tren));
    this.AR = new Int16Array(n); this.SA = new Int16Array(n);   // AR, SA: on the bus side; EA, LD: ready to board, or off in time, with the change allowed for
    this.EA = new Int16Array(n); this.LD = new Int16Array(n); this.pe = new Int32Array(n); this.pb = new Int32Array(n); this.ps = new Int32Array(n); this.pl = new Int32Array(n);
    this.sig = new Int32Array(d.viajes.length).fill(-1); this.ant = new Int32Array(d.viajes.length).fill(-1); for (const [a, b] of d.sig) { this.sig[a] = b; this.ant[b] = a; }
    this.via = new Uint8Array(d.viajes.length);
    this.on = new Int32Array(d.viajes.length); this.of = new Int32Array(d.viajes.length);
  }
  clave(p) { return `${Math.floor((p[0] * KX) / 700)},${Math.floor((p[1] * KY) / 700)}`; }
  cerca(p, r) {
    const [x, y] = this.clave(p).split(",").map(Number), o = [];
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const i of this.celda.get(`${x + a},${y + b}`) || []) { const m = metros(p, this.d.paradas[i]); if (m <= r) o.push([i, m]); }
    return o;
  }

  /** Earliest arrival everywhere, leaving home after 6:00. fuera holds the trips that do not run. */
  sale(i, fuera) { this.avanza(this.casa[i].map(([s, w]) => [s, this.r.sale + w]), this.r.cierra, fuera); }
  avanza(origen, tope, fuera) {
    const { EA, AR, pe, pb, on, sig, via } = this, C = this.ida, K = this.r.minCambio; EA.fill(9999); AR.fill(9999); on.fill(-1); pe.fill(-1); pb.fill(-1); via.fill(0);
    for (const [s, m] of origen) if (m < EA[s]) EA[s] = m;
    for (let k = 0; k < C.t.length; k++) {
      const t = C.t[k]; if (C.sal[k] > tope) break; if (fuera?.has(t)) continue;
      if (on[t] < 0) { if ((C.sube[k] && EA[C.de[k]] <= C.sal[k]) || (via[t] && C.pri[k])) on[t] = k; else continue; }
      if (C.ult[k] && sig[t] >= 0) via[sig[t]] = 1;
      const a = C.a[k]; if (!C.baja[k] || C.lle[k] >= AR[a]) continue;
      AR[a] = C.lle[k]; pe[a] = k; if (AR[a] + K < EA[a]) { EA[a] = AR[a] + K; pb[a] = k; }
      for (const [v, w] of this.vec[a]) if (v !== a) { const x = C.lle[k] + w; if (x < EA[v]) { EA[v] = x; pb[v] = k; } }
    }
  }
  /** Latest departure from everywhere that still gets home by 18:00. */
  vuelve(i, fuera) {
    const { LD, SA, pl, ps, of, ant, via, r } = this, C = this.vta, K = r.minCambio; LD.fill(-1); SA.fill(-1); of.fill(-1); pl.fill(-1); ps.fill(-1); via.fill(0);
    for (const [s, w] of this.casa[i]) if (r.vuelve - w > LD[s]) LD[s] = r.vuelve - w;
    for (let k = 0; k < C.t.length; k++) {
      const t = C.t[k]; if (C.lle[k] < r.abre + r.dentro) break; if (fuera?.has(t)) continue;
      if (of[t] < 0) { if ((C.baja[k] && LD[C.a[k]] >= C.lle[k]) || (via[t] && C.ult[k])) of[t] = k; else continue; }
      if (C.pri[k] && ant[t] >= 0) via[ant[t]] = 1;
      const a = C.de[k]; if (!C.sube[k] || C.sal[k] <= SA[a]) continue;
      SA[a] = C.sal[k]; pl[a] = k; if (SA[a] - K > LD[a]) { LD[a] = SA[a] - K; ps[a] = k; }
      for (const [v, w] of this.vec[a]) if (v !== a) { const x = C.sal[k] - w; if (x > LD[v]) { LD[v] = x; ps[v] = k; } }
    }
  }
  /** The nearest hospital that allows the whole day, or null. */
  dia(i, fuera, camino = false) {
    if (!this.casa[i].length) return null;
    this.sale(i, fuera); this.vuelve(i, fuera); const r = this.r; let m = null;
    this.hos.forEach((L, h) => {
      let A = 9999, D = -1, pa, pd;
      for (const [s, w] of L) { if (this.AR[s] + w < A && this.pe[s] >= 0) { A = this.AR[s] + w; pa = s; } if (this.SA[s] - w > D && this.pl[s] >= 0) { D = this.SA[s] - w; pd = s; } }
      if (A > r.cierra) return; A = Math.max(A, r.abre); if (D - A < r.dentro) return;
      const x = metros(this.d.mesh[i], this.d.hosp[h]); if (!m || x < m.x) m = { h, x, A, D, pa, pd };
    });
    if (m && camino) {
      m.ida = this.sigueIda(m.pa); m.vta = this.sigueVta(m.pd);
      // Show a day somebody would choose: no change when one bus does it, and home soon after the visit.
      const a = this.directo(i, m.h, true, m.A, fuera); if (a) { m.ida = [a.x]; m.A = Math.max(r.abre, a.f); }
      const b = this.directo(i, m.h, false, m.A + r.dentro, fuera); if (b) { m.vta = [b.x]; m.D = b.f; } else {
        this.avanza(this.hos[m.h].map(([s, w]) => [s, m.A + r.dentro + w]), r.vuelve, fuera); let f = null;
        for (const [s, w] of this.casa[i]) if (this.pe[s] >= 0 && this.AR[s] + w <= r.vuelve && (!f || this.AR[s] + w < f.x)) f = { x: this.AR[s] + w, s };
        if (f) { m.vta = this.sigueIda(f.s); m.D = m.vta[0].sal - (this.hos[m.h].find(([s]) => s === m.vta[0].de)?.[1] || 0); }
      }
      m.viajes = new Set([...m.ida, ...m.vta].map((x) => x.t)); }
    return m;
  }
  /** One bus with no change. Out: the last that arrives by tope. Home: the first that leaves the hospital after tope. */
  directo(i, h, ida, tope, fuera) {
    const casa = new Map(this.casa[i]), hos = new Map(this.hos[h]), A = ida ? casa : hos, B = ida ? hos : casa; let m = null;
    this.porParada ||= (() => { const o = new Map(); this.d.viajes.forEach(([, , , q], t) => { for (let k = 0; k < q.length; k += 4) (o.get(q[k]) || o.set(q[k], new Set()).get(q[k])).add(t); }); return o; })();
    const T = new Set(); for (const s of A.keys()) for (const t of this.porParada.get(s) || []) if (!fuera?.has(t)) T.add(t);
    for (const t of T) {
      const q = this.d.viajes[t][3];
      for (let k = 0; k < q.length; k += 4) {
        if (!A.has(q[k]) || q[k + 3] & 1) continue; const sal = q[k + 2]; if (ida ? sal - A.get(q[k]) < this.r.sale : sal - A.get(q[k]) < tope) continue;
        for (let j = k + 4; j < q.length; j += 4) {
          if (!B.has(q[j]) || q[j + 3] & 2) continue; const lle = q[j + 1], f = lle + B.get(q[j]); if (ida ? f > tope : f > this.r.vuelve) break;
          const n = ida ? sal * 100 - A.get(q[k]) - B.get(q[j]) : -(lle * 100 + A.get(q[k]) + B.get(q[j])); if (!m || n > m.n) m = { n, f: ida ? f : sal - A.get(q[k]), x: { t, de: q[k], a: q[j], sal, lle } };
        }
      }
    }
    return m;
  }
  sigueIda(s) {
    const C = this.ida, o = [];
    for (let k = this.pe[s], n = 0; k >= 0 && n < 9; n++) { const t = C.t[k], e = this.on[t]; o.unshift({ t, de: C.de[e], a: C.a[k], sal: C.sal[e], lle: C.lle[k] }); k = this.ant[t] >= 0 && this.on[this.ant[t]] >= 0 && C.pri[e] ? this.pe[C.de[e]] : this.pb[C.de[e]]; }
    return o;
  }
  sigueVta(s) {
    const C = this.vta, o = [];
    for (let k = this.pl[s], n = 0; k >= 0 && n < 9; n++) { const t = C.t[k], e = this.of[t]; o.push({ t, de: C.de[k], a: C.a[e], sal: C.sal[k], lle: C.lle[e] }); k = this.sig[t] >= 0 && this.of[this.sig[t]] >= 0 && C.ult[e] ? this.pl[C.a[e]] : this.ps[C.a[e]]; }
    return o;
  }
  /** Trips without which this square has no such day. Each must be part of the day found, so only those are tried. */
  unicos(i, fuera, base = this.dia(i, fuera, true)) {
    if (!base) return []; const o = [];
    for (const t of base.viajes) { const f = new Set(fuera); f.add(t); if (!this.dia(i, f)) o.push(t); }
    return o;
  }
}
