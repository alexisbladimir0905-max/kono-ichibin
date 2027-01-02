import { T, h, nf, pf } from "./textos.js"; import { Mapa, COL, ROJO, TINTA } from "./mapa.js"; import { REGLA } from "./nucleo.js";
const $ = (s) => document.querySelector(s), esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const EN = { 39201: "Kochi", 39202: "Muroto", 39203: "Aki", 39204: "Nankoku", 39205: "Tosa City", 39206: "Susaki", 39208: "Sukumo", 39209: "Tosashimizu", 39210: "Shimanto City", 39211: "Konan", 39212: "Kami", 39301: "Toyo", 39302: "Nahari", 39303: "Tano", 39304: "Yasuda", 39305: "Kitagawa", 39306: "Umaji", 39307: "Geisei", 39341: "Motoyama", 39344: "Otoyo", 39363: "Tosa Town", 39364: "Okawa", 39386: "Ino", 39387: "Niyodogawa", 39401: "Nakatosa", 39402: "Sakawa", 39403: "Ochi", 39405: "Yusuhara", 39410: "Hidaka", 39411: "Tsuno", 39412: "Shimanto Town", 39424: "Otsuki", 39427: "Mihara", 39428: "Kuroshio" };
const FL = `<svg class="ic2" viewBox="0 0 16 16" role="img" aria-label="→"><path d="M2 8h11M9 4l4 4-4 4"/></svg>`, VU = `<svg class="ic2" viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7 4 3 8l4 4"/></svg>`;
const pide = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
const imagen = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });

class App {
  constructor(d, b, rel, img) {
    this.d = d; this.b = b; const g = new URLSearchParams(location.search).get("lang"); let s; try { s = localStorage.getItem("ichibin"); } catch { /* sin memoria */ }
    this.l = ["ja", "en"].includes(g) ? g : s || (navigator.language.startsWith("ja") ? "ja" : "en");
    this.corte = new Set(); this.nuevo = new Map(); this.muni = ""; this.todas = false; this.vista = this.deURL();
    this.peso = new Map(b.peso.map(([t, v, n, c]) => [t, { v, n, c }]));
    this.porViaje = new Map(); for (const [i, x] of Object.entries(b.dia)) for (const t of x[1]) (this.porViaje.get(t) || this.porViaje.set(t, []).get(t)).push(+i);
    this.mapa = new Mapa($("#mapa"), d, b, rel, img, (i) => i >= 0 && this.ve({ v: "lugar", i }), (i, e) => this.globo(i, e));
    this.id = 0; this.esp = new Map(); this.obrero = new Worker(new URL("./obrero.js", import.meta.url), { type: "module" });
    this.obrero.onmessage = ({ data: m }) => { if (m.listo) return; this.esp.get(m.id)?.(new Map(m.o)); this.esp.delete(m.id); }; this.obrero.postMessage({ d });
    this.unicos = Math.round(b.suma[4] / 100) * 100;
    $("#idioma").onclick = () => { this.l = this.l === "ja" ? "en" : "ja"; try { localStorage.setItem("ichibin", this.l); } catch { /* sin memoria */ } this.textos(); this.pinta(); };
    $("#play").onclick = () => this.corre(!this.va); $("#reloj").oninput = (e) => { this.corre(false); this.pon(+e.target.value); };
    $("#clave button").onclick = (e) => e.currentTarget.setAttribute("aria-expanded", $("#clave").classList.toggle("abre"));
    for (const z of document.querySelectorAll("#zoom button")) z.onclick = () => (+z.dataset.z ? this.mapa.acerca(+z.dataset.z, ...this.centro()) : this.mapa.toda());
    addEventListener("popstate", () => { if (location.hash !== "#cuerpo") this.ve(this.deURL(), false); });
    $("#metodo .cierra").onclick = () => $("#metodo").close(); $("#metodo").onclick = (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); };
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#metodo").open && this.vista.v !== "inicio") this.ve({ v: "inicio" }); });
    this.textos(); this.mapa.toda(0); this.pinta(); this.pon(435, true);
  }
  get t() { return T[this.l]; }
  /** Every trip and every square has its own address, so it can be shared and the back button works. */
  deURL() { const [, k, n] = /^#(bin|area)=(\d+)$/.exec(location.hash) || [], i = +n; return k === "bin" && this.d.viajes[i] ? { v: "viaje", t: i } : k === "area" && this.d.mesh[i] ? { v: "lugar", i } : { v: "inicio" }; }
  centro() { const h = this.mapa.hueco(); return [h.x + h.w / 2, h.y + h.h / 2]; }
  nom(i) { const p = this.d.paradas[i]; return this.l === "en" && p[3] ? p[3] : p[2]; }
  p(i) { return esc(this.nom(i)); }
  /** From one stop to another; a line break falls between names, not inside them. */
  tr(c) { return `<span class="jn">${this.p(c.s)}${this.l === "ja" ? "発" : ""}</span> <span class="jn">${FL} ${this.p(c.f)}</span>`; }
  mun(c) { return esc(this.l === "en" ? EN[c] || this.d.muni[c] : this.d.muni[c]); }
  op(t) { const f = this.d.feeds[this.d.lineas[this.d.viajes[t][0]].f]; return esc(this.l === "en" && f.e ? f.e : f.o); }
  lin(t) { return this.l === "en" ? "" : esc(this.d.lineas[this.d.viajes[t][0]].n.replace(/^[^;]{1,4};/, "")); }
  fecha() { return new Intl.DateTimeFormat(this.l === "ja" ? "ja-JP" : "en-GB", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${this.d.fecha}T00:00:00Z`)); }
  cab(t) { const q = this.d.viajes[t][3]; return { s: q[0], h: q[2], f: q[q.length - 4], g: q[q.length - 3] }; }

  textos() {
    const t = this.t; document.documentElement.lang = this.l; document.title = t.doc; $("#titulo").innerHTML = t.titulo; $("#idioma").textContent = t.otro; $("#idioma").lang = this.l === "ja" ? "en" : "ja"; $("#ayuda").textContent = t.ayuda; this.mapa.cv.setAttribute("aria-label", t.titulo.replace(/<[^>]+>/g, ""));
    $("#clave button").textContent = t.clavea; $("#metodo").setAttribute("aria-label", t.como); $("#metodo .cierra").setAttribute("aria-label", t.cierra); document.querySelectorAll("#zoom button").forEach((z, i) => { z.title = t.zoom[i]; z.setAttribute("aria-label", t.zoom[i]); });
    $("#clave ul").innerHTML = [COL[4], COL[2], COL[1], COL[5], COL[3]].map((c, i) => `<li><i style="${c ? `background:${c}` : `border:1px solid ${TINTA}`}"></i>${t.clave[i]}</li>`).join("") + `<li><i style="border:2px solid ${ROJO};background:#fff"></i>${t.clave[5]}</li><li class="corte"><i class="bus rojo"></i>${t.bus[1]}</li><li><i class="bus"></i>${t.bus[0]}</li><li><i class="cruz"></i>${t.bus[2]}</li>`;
    $("#reloj").setAttribute("aria-label", this.l === "ja" ? "時刻" : "Time of day"); $("#play .tx").textContent = this.va ? t.pausa : t.play;
    this.mapa.rot.forEach((r) => { r.t = this.l === "en" ? EN[r.c] || "" : this.d.muni[r.c]; });
  }
  ve(v, apunta = true) {
    const c = $("#cuerpo"), foco = c.contains(document.activeElement); this.vista = v; $("#globo").hidden = true;
    if (apunta) history.pushState(null, "", v.v === "viaje" ? `#bin=${v.t}` : v.v === "lugar" ? `#area=${v.i}` : location.pathname + location.search);
    this.pinta(); c.scrollTop = 0; if (foco) c.focus({ preventScroll: true });
  }

  /** What stands now for a square: base day, or the one worked out after the cuts. */
  sin(i) { return this.nuevo.has(i) && !this.nuevo.get(i); }
  async cambia(t) {
    this.corte.has(t) ? this.corte.delete(t) : this.corte.add(t); const foco = document.activeElement?.matches(".corta"), c = $("#cuenta"); c.hidden = false; c.textContent = this.t.calc; $(".corta")?.setAttribute("disabled", "");
    const toca = [...new Set([...this.corte].flatMap((x) => this.porViaje.get(x) || []))].filter((i) => this.b.est[i] === 2 || this.b.est[i] === 4), id = this.turno = ++this.id;
    const r = toca.length ? await this.pregunta(id, toca, [...this.corte]) : new Map(); if (id !== this.turno) return;
    this.turno = 0; this.nuevo = r; this.mapa.corte = this.corte; this.mapa.apaga(new Set([...r].filter(([, x]) => !x).map(([i]) => i))); this.cuenta(); this.pinta(); if (foco) $(".corta")?.focus({ preventScroll: true });
  }
  pregunta(id, casillas, fuera) { return new Promise((ok) => { this.esp.set(id, ok); this.obrero.postMessage({ id, casillas, fuera }); }); }
  cuenta() {
    if (this.turno) return; // still working it out: leave the notice as it is
    const c = $("#cuenta"), k = this.corte.size, v = [...this.nuevo].reduce((s, [i, x]) => s + (x ? 0 : this.d.mesh[i][3]), 0); c.hidden = !k; c.classList.toggle("grave", v >= 1); if (!k) return;
    c.innerHTML = `<div>${v >= 1 ? this.t.cuenta(k, pf(v)) : this.t.nadie(k)}</div>${k > 1 || this.vista.v !== "viaje" ? `<button type="button">${this.t.resta}</button>` : ""}`;
    const b = $("#cuenta button"); if (b) b.onclick = () => { this.corte.clear(); this.nuevo = new Map(); this.id++; this.turno = 0; this.mapa.corte = this.corte; this.mapa.apaga(new Set()); this.cuenta(); this.pinta(); };
  }

  pinta() {
    const m = this.mapa; m.camino = []; m.sel = null; m.dep = null; m.lugar = -1; m.destino = -1; m.marca = null; m.mira = null; this.cuenta();
    document.body.dataset.v = this.vista.v;
    ({ inicio: () => this.inicio(), viaje: () => this.viaje(this.vista.t), lugar: () => this.lugar(this.vista.i) })[this.vista.v](); m.pinta();
    if (this.vista.v === "inicio" && this.antes !== "inicio" && this.antes) this.enfoca(); this.antes = this.vista.v;
  }
  enfoca() { if (!this.muni) return this.mapa.toda(); this.mapa.vuela(this.mapa.encuadra(this.d.mesh.flatMap((q, i) => (q[4] === this.muni ? [this.mapa.mesh[i]] : [])))); }
  filas() { return this.b.peso.map(([t, v, n, c]) => { if (this.muni) { c = c.filter((i) => this.d.mesh[i][4] === this.muni); v = c.reduce((s, i) => s + this.d.mesh[i][3], 0); } return { t, v, c }; }).filter((x) => x.c.length && Math.round(x.v) >= 1).sort((a, b) => b.v - a.v); }
  inicio() {
    const t = this.t, F = this.filas(), ver = this.todas ? F : F.slice(0, 8), M = [...new Set(this.b.peso.flatMap(([, , , c]) => c.map((i) => this.d.mesh[i][4])))].sort(), P = F[0], cp = P && this.cab(P.t);
    $("#cuerpo").innerHTML = `<p class="lema">${this.muni && P ? t.lemaM(this.mun(this.muni), F.length, pf([...new Set(F.flatMap((x) => x.c))].reduce((s, i) => s + this.d.mesh[i][3], 0))) : t.lema(this.b.peso.length, nf(this.unicos))}</p><p class="nota">${t.sub(this.fecha(), nf(this.d.viajes.length))}</p>
      ${P ? `<button class="primera" type="button" data-t="${P.t}"><span class="h">${h(cp.h)}</span><small>${t.primera}</small><span class="q">${this.tr(cp)}</span><span class="n">${t.per(pf(P.v))}</span></button>` : ""}
      <div class="fila"><h2>${t.tabla}</h2><label><span>${this.l === "ja" ? "市町村" : "Municipality"}</span><select><option value="">${t.todo}</option>${M.map((c) => `<option value="${c}"${c === this.muni ? " selected" : ""}>${this.mun(c)}</option>`).join("")}</select></label></div>
      ${F.length ? `${this.tabla(F)}<h2 class="orden">${t.lista}</h2><ol class="lista">${ver.map(({ t: x, v }) => { const c = this.cab(x); return `<li><button type="button" data-t="${x}" class="${this.corte.has(x) ? "sin" : ""}"><span class="h">${h(c.h)}</span><span class="q">${this.tr(c)}<small>${this.op(x)}</small></span><span class="n">${t.per(pf(v))}</span></button></li>`; }).join("")}</ol>` : `<p class="nota">${t.ninguno}</p>`}
      <div class="pie">${F.length > 8 ? `<button class="mas" type="button">${this.todas ? t.menos : t.mas}</button>` : ""}<button class="lk" id="csv" type="button">${t.csv}</button><button class="lk" id="como" type="button">${t.como}</button></div>`;
    $("#cuerpo select").onchange = (e) => { this.muni = e.target.value; this.todas = false; this.pinta(); this.enfoca(); $("#cuerpo select").focus({ preventScroll: true }); };
    for (const b of document.querySelectorAll("#cuerpo [data-t]")) { const x = +b.dataset.t, S = F.find((q) => q.t === x)?.c; b.onclick = () => this.ve({ v: "viaje", t: x }); b.onpointerenter = b.onfocus = (e) => { if (e.pointerType === "touch" || (e.type === "focus" && !b.matches(":focus-visible"))) return; this.mapa.senala(x, S); if (b.closest(".mm")) this.rotulo(x, b); }; b.onpointerleave = b.onblur = () => { this.mapa.senala(null); $("#globo").hidden = true; }; }
    const m = $(".mas"); if (m) m.onclick = () => { this.todas = !this.todas; this.pinta(); }; $("#csv").onclick = () => this.csv(F); $("#como").onclick = () => this.metodo();
  }
  /** Which bus a minute stands for, next to it. */
  rotulo(t, b) { const g = $("#globo"), c = this.cab(t), q = b.getBoundingClientRect(); g.innerHTML = `<b>${h(c.h)}</b> ${this.p(c.s)} ${FL} ${this.p(c.f)}<br><small>${this.op(t)}</small>`; g.hidden = false; g.style.left = `${Math.max(8, Math.min(innerWidth - g.offsetWidth - 8, q.left))}px`; g.style.top = `${q.bottom + g.offsetHeight + 6 > innerHeight ? q.top - g.offsetHeight - 2 : q.bottom + 2}px`; }
  /** The board at a bus stop: hours down the side, minutes across. Hours with nothing stay, as they do on the real one. */
  tabla(F) {
    const t = this.t, H = new Map(); for (const x of F) { const c = this.cab(x.t), k = Math.floor(c.h / 60); (H.get(k) || H.set(k, []).get(k)).push({ ...x, h: c.h, s: c.s, f: c.f }); }
    const k = [...H.keys()], a = Math.min(...k), z = Math.max(...k), ja = this.l === "ja"; let o = "";
    for (let i = a; i <= z; i++) o += `<li><span class="hh" aria-hidden="true">${i}</span><span class="mm">${(H.get(i) || []).sort((p, q) => p.h - q.h).map((x) => `<button type="button" data-t="${x.t}" class="${this.corte.has(x.t) ? "sin" : ""}" aria-label="${h(x.h)} ${this.p(x.s)} → ${this.p(x.f)}, ${t.per(pf(x.v))}"><b>${String(x.h % 60).padStart(2, "0")}</b><small${x.v >= 100 ? ` class="mucho"` : ""}>${pf(x.v)}${ja ? "人" : ""}</small></button>`).join("")}</span></li>`;
    return `<div class="tabla"><p class="cab"><span>${t.hora}</span><b>${t.dia1}</b><span>${this.fecha()}</span></p><ol>${o}</ol></div><p class="nota lee">${t.lee}</p>`;
  }
  /** The leg most of the people who depend on the trip ride, and the next or previous bus on that same stretch. */
  tramo(t, c) {
    const n = new Map(); for (const i of c) { const b = this.dias?.get(i); for (const [k, L] of b ? [["ida", b.ida], ["vta", b.vta]] : []) for (const x of L) if (x.t === t) { const q = `${k}|${x.de}|${x.a}|${x.sal}`; n.set(q, (n.get(q) || 0) + this.d.mesh[i][3]); } }
    const g = [...n].sort((a, b) => b[1] - a[1])[0]; if (!g) return null; const [k, de, a, sal] = g[0].split("|"), hs = [];
    this.d.viajes.forEach(([, , , q], y) => { if (y === t) return; let s = -1; for (let i = 0; i < q.length; i += 4) { if (q[i] === +de && s < 0) s = q[i + 2]; else if (q[i] === +a && s >= 0) { hs.push(s); break; } } });
    return { k, de: +de, a: +a, otra: k === "ida" ? hs.filter((x) => x > +sal).sort((x, y) => x - y)[0] : hs.filter((x) => x < +sal).sort((x, y) => y - x)[0] };
  }
  async viaje(t) {
    const m = this.mapa, x = this.t, p = this.peso.get(t), c = this.cab(t), cort = this.corte.has(t); m.sel = t; m.dep = new Set(p?.c || []); m.camino = [{ t, c: ROJO }]; m.marca = [{ t: this.nom(c.s), p: m.par[c.s] }, { t: this.nom(c.f), p: m.par[c.f] }];
    if (this.volo !== t) { this.volo = t; m.vuela(m.encuadra([...m.ruta(t).pts, ...(p?.c || []).map((i) => m.mesh[i])], 1.3)); this.pon(Math.round((c.h + c.g) / 2)); }
    const mejor = (p?.c || []).reduce((a, i) => (a < 0 || this.d.mesh[i][3] > this.d.mesh[a][3] ? i : a), -1);
    $("#cuerpo").innerHTML = `<button class="vuelve" type="button">${VU} ${x.vuelve}</button><div class="gran"><span class="h">${h(c.h)}</span><div>${this.p(c.s)}${this.l === "ja" ? "発" : ""}<br>${FL} ${this.p(c.f)} ${h(c.g)}<small>${this.op(t)}　${this.lin(t)}</small></div></div>
      ${p ? `<p class="dep">${x.dep(pf(p.v))}<br><span class="nota">${x.depT(pf(p.n))}</span></p><p id="porque"></p>` : `<p class="dep">${x.nadie(1)}</p>`}
      <p class="haz"><button class="corta${cort ? " pon" : ""}" type="button">${cort ? x.pon : x.corta}</button></p>${this.d.viajes[t][4] ? `<p class="nota">${x.res}</p>` : ""}<div id="ej"></div>`;
    $(".vuelve").onclick = () => this.ve({ v: "inicio" }); $(".corta").onclick = () => this.cambia(t);
    if (!p) return; const L = p.c, id = ++this.id; const r = await this.pregunta(id, L, []); if (this.vista.t !== t || this.vista.v !== "viaje" || !$("#porque")) return;
    this.dias = r; const g = this.tramo(t, L); if (g) $("#porque").textContent = g.k === "ida" ? x.ida(g.otra && h(g.otra), h(REGLA.cierra)) : x.vta(g.otra && h(g.otra));
    if (cort) {
      const M = new Map(); for (const [i, y] of this.nuevo) if (!y) { const k = this.d.mesh[i][4]; M.set(k, (M.get(k) || 0) + this.d.mesh[i][3]); }
      $("#ej").innerHTML = `<h2 class="fila">${x.zonas}</h2><ul class="lista zonas">${[...M].sort((a, b) => b[1] - a[1]).filter(([, v]) => v >= 1).map(([k, v]) => `<li><span>${this.mun(k)}</span><span class="n">${x.per(pf(v))}</span></li>`).join("")}</ul><p class="aviso">${x.idea}</p>`;
    } else if (mejor >= 0) { $("#ej").innerHTML = `<h2>${x.zona}${this.mun(this.d.mesh[mejor][4])}</h2>${this.agenda(mejor, r.get(mejor), [t])}`; }
  }
  agenda(i, b, u) {
    if (!b) return ""; const x = this.t, d = this.d, H = d.hosp[b.h], L = [`<li><time>${h(Math.max(REGLA.sale, b.ida[0].sal - 10))}</time><i></i><span>${x.sale}</span></li>`];
    const bus = (l) => l.forEach((q) => { const uno = u.includes(q.t); L.push(`<li class="bus${uno ? " uno" : ""}"><time>${h(q.sal)}</time><i></i><span><b>${this.p(q.de)}</b><small>${this.op(q.t)}${d.viajes[q.t][4] ? ` / ${x.res}` : ""}${uno ? `<br><b>${x.uno}</b>` : ""}</small></span></li><li><time>${h(q.lle)}</time><i></i><span>${this.p(q.a)}</span></li>`); });
    bus(b.ida); L.push(`<li class="hos"><time>${h(b.A)}</time><i></i><span><b lang="ja">${esc(H[2])}</b><small>${x.hos}${b.D - b.A >= 60 ? `${Math.floor((b.D - b.A) / 60)}${this.l === "ja" ? "時間" : " h "}` : ""}${(b.D - b.A) % 60 ? `${(b.D - b.A) % 60}${this.l === "ja" ? "分" : " min"}` : ""}${this.l === "ja" ? "" : " at the hospital"}</small></span></li>`); bus(b.vta); L.push(`<li><time>${h(b.vta[b.vta.length - 1].lle + 10)}</time><i></i><span>${x.casa}</span></li>`);
    return `<ol class="dia">${L.join("")}</ol>`;
  }
  async lugar(i) {
    const m = this.mapa, x = this.t, q = this.d.mesh[i], s = this.b.est[i], u = this.b.dia[i]?.[2] || [], n = (v) => (v < 1 ? x.menos1 : pf(v)); m.lugar = i;
    if (this.volo !== `l${i}`) { this.volo = `l${i}`; if (m.v.k < 2600) m.vuela({ ...m.encuadra([m.mesh[i]], 1, 5200) }); }
    $("#cuerpo").innerHTML = `<button class="vuelve" type="button">${VU} ${x.vuelve}</button><h2 class="sitio">${this.mun(q[4])}</h2><p class="nota">${x.gente(n(q[2]), n(q[3]))}</p><p class="dep" id="est">${this.sin(i) ? x.perd : s === 4 ? x.solo(u.length) : x.est[s]}</p><div id="ej"></div>`; $(".vuelve").onclick = () => this.ve({ v: "inicio" });
    if (!this.b.dia[i] || this.sin(i)) return; const id = ++this.id, r = await this.pregunta(id, [i], [...this.corte]); if (this.vista.i !== i || this.vista.v !== "lugar") return; const b = r.get(i); if (!b) return;
    $("#ej").innerHTML = `<h2>${x.dia}</h2>${this.agenda(i, b, u)}${u.length ? `<h2 class="orden">${x.usa}</h2><ul class="lista">${u.map((t) => { const c = this.cab(t); return `<li><button data-t="${t}" type="button"><span class="h">${h(c.h)}</span><span class="q">${this.tr(c)}<small>${this.op(t)}</small></span><span class="n">${x.per(pf(this.peso.get(t)?.v || 0))}</span></button></li>`; }).join("")}</ul>` : ""}`;
    for (const y of document.querySelectorAll("#ej [data-t]")) y.onclick = () => this.ve({ v: "viaje", t: +y.dataset.t });
    m.camino = [...new Set([...b.ida, ...b.vta].map((y) => y.t))].map((t) => ({ t, c: u.includes(t) ? ROJO : TINTA })); m.destino = b.h; m.pinta(); const Z = m.encuadra([m.mesh[i], m.hos[b.h], ...b.ida.flatMap((y) => [m.par[y.de], m.par[y.a]])], 1.35, 5200); m.vuela(Z);
  }
  globo(i, e) { const g = $("#globo"); if (i < 0 || !e || e.pointerType === "touch") { g.hidden = true; this.mapa.cv.style.cursor = ""; return; } const q = this.d.mesh[i]; g.innerHTML = `<b>${this.mun(q[4])}</b><br>${this.sin(i) ? this.t.clave[5] : { 4: this.t.clave[0], 2: this.t.clave[1], 1: this.t.clave[2], 5: this.t.clave[3], 3: this.t.clave[4], 0: this.t.est[0] }[this.b.est[i]]}`; g.hidden = false; g.style.left = `${Math.min(innerWidth - 290, e.clientX + 16)}px`; g.style.top = `${Math.min(innerHeight - 80, e.clientY + 14)}px`; this.mapa.cv.style.cursor = "pointer"; }

  pon(m) { this.min = m; $("#reloj").value = Math.floor(m); $("#hora").textContent = h(Math.floor(m)); $("#reloj").setAttribute("aria-valuetext", h(Math.floor(m))); this.mapa.reloj = m; this.mapa.solo(); }
  corre(v) {
    this.va = v; $("#play").classList.toggle("va", v); $("#play .tx").textContent = v ? this.t.pausa : this.t.play; if (!v) return; if (this.min >= 1255) this.min = 300; let a = performance.now();
    const f = (t) => { if (!this.va) return; this.pon(this.min + Math.min(80, t - a) * .012); a = t; if (this.min >= 1260) return this.corre(false); requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  csv(F) {
    const c = (v) => `"${String(v).replace(/"/g, '""')}"`, L = [["operator", "line", "departure", "from", "to", "arrival", "people_75_and_over", "people_all_ages", "squares"].join(",")];
    for (const { t, v, c: q } of F) { const x = this.cab(t), l = this.d.lineas[this.d.viajes[t][0]]; L.push([this.d.feeds[l.f].o, l.n, h(x.h), this.d.paradas[x.s][2], this.d.paradas[x.f][2], h(x.g), Math.round(v), Math.round(q.reduce((s, i) => s + this.d.mesh[i][2], 0)), q.length].map(c).join(",")); }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`\ufeff${L.join("\r\n")}`], { type: "text/csv" })); a.download = `ichibin-${this.d.fecha}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  metodo() { $("#metodo .tx").innerHTML = this.t.metodo(this.fecha()) + this.t.fuentes([...new Set(this.d.feeds.map((f) => esc(this.l === "en" && f.e ? f.e : f.o)))].join(this.l === "ja" ? "、" : ", ")); $("#metodo").showModal(); $("#metodo").scrollTop = 0; }
}

try {
  const [d, b, r, i] = await Promise.all([pide("data/kochi.json"), pide("data/base.json"), pide("data/relieve.json"), imagen("data/relieve.webp")]);
  window.app = new App(d, b, r, i); $("#carga").classList.add("fin");
} catch (e) { console.error(e); $("#carga p").textContent = `${T.ja.error} ${T.en.error}`; }
