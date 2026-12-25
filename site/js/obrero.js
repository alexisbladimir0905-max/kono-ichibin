// Recomputes, off the page's thread, the day of every square that used a trip now cut.
import { Red } from "./nucleo.js";
let R;
onmessage = ({ data: m }) => {
  if (m.d) { R = new Red(m.d); postMessage({ listo: true }); return; }
  const f = new Set(m.fuera), o = m.casillas.map((i) => { const b = R.dia(i, f, true); return [i, b && resumen(b)]; });
  postMessage({ id: m.id, o });
};
const resumen = (b) => ({ h: b.h, A: b.A, D: b.D, ida: b.ida, vta: b.vta, viajes: [...b.viajes] });
