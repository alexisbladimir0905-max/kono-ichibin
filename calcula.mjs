// Estado de cada cuadro y viajes imprescindibles -> site/data/base.json. 0 sin parada, 1 a pie, 2 varias formas, 3 parada sin día, 4 un solo viaje, 5 tren cerca
import { readFileSync, writeFileSync } from "node:fs"; import { Worker, isMainThread, workerData, parentPort } from "node:worker_threads"; import { Red } from "./site/js/nucleo.js";
const d = JSON.parse(readFileSync("site/data/kochi.json", "utf8")), N = 5;
if (!isMainThread) {
  const R = new Red(d), o = [];
  for (let i = workerData; i < d.mesh.length; i += N) {
    if (R.apie[i] >= 0) { o.push([i, 1]); continue; }
    const b = R.casa[i].length ? R.dia(i, null, true) : null, tren = R.tren[i] >= 0;
    if (tren) { o.push([i, 5, b && [b.h, [...b.viajes], []]]); continue; }
    if (!b) { o.push([i, R.casa[i].length ? 3 : 0]); continue; }
    const u = R.unicos(i, null, b); o.push([i, u.length ? 4 : 2, [b.h, [...b.viajes], u]]);
  }
  parentPort.postMessage(o);
} else {
  const t0 = Date.now(), O = (await Promise.all([...Array(N).keys()].map((w) => new Promise((ok, no) => { const k = new Worker(new URL(import.meta.url), { workerData: w }); k.on("message", ok); k.on("error", no); })))).flat().sort((a, b) => a[0] - b[0]);
  const S = [0, 0, 0, 0, 0, 0], est = [], dia = {}, peso = new Map();
  for (const [i, e, s] of O) { est.push(e); S[e] += d.mesh[i][3]; if (s) { dia[i] = s; for (const t of s[2]) { const p = peso.get(t) || peso.set(t, { n: 0, v: 0, c: [] }).get(t); p.n += d.mesh[i][2]; p.v += d.mesh[i][3]; p.c.push(i); } } }
  const L = [...peso].sort((a, b) => b[1].v - a[1].v), h = (m) => `${m / 60 | 0}:${String(m % 60).padStart(2, 0)}`;
  console.log((Date.now() - t0) / 1000, "s. 75+: sin parada", S[0] | 0, "| a pie", S[1] | 0, "| varias formas", S[2] | 0, "| parada sin día", S[3] | 0, "| UN SOLO VIAJE", S[4] | 0, "| tren cerca", S[5] | 0, "| imprescindibles", L.length, "de", d.viajes.length);
  for (const [t, p] of L.slice(0, 14)) { const v = d.viajes[t], l = d.lineas[v[0]], q = v[3]; console.log(p.v | 0, p.n | 0, p.c.length, d.feeds[l.f].o, l.n, h(q[2]), d.paradas[q[0]][2], "→", d.paradas[q[q.length - 4]][2], h(q[q.length - 3])); }
  writeFileSync("site/data/base.json", JSON.stringify({ est, dia, suma: S.map(Math.round), peso: L.map(([t, p]) => [t, Math.round(p.v), Math.round(p.n), p.c]) }));
}
