// Decide si este guardado debe despertar al agente, cuántos segundos esperar
// y para qué piezas (una activación, y una conversación, por pieza).
import { execFileSync } from 'node:child_process';

const ESPERA = 30 * 60 * 1000;
const EQUIPO = ['maca', 'flavio'];
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
const leer = (ref) => { try { return JSON.parse(git('show', `${ref}:datos/contenido.json`)); } catch { return null; } };

// Comentarios y notas por fila de Maca y Flavio: clave -> hora y pieza
function ajustes(d) {
  const m = new Map();
  const poner = (k, at, pieza) => { const t = Date.parse(at); if (t) m.set(k, { t, pieza }); };
  for (const c of d?.comments ?? []) if (EQUIPO.includes(c.author)) poner(c.id, c.createdAt, c.postId);
  for (const p of d?.posts ?? []) for (const n of p.guionNotas ?? []) if (EQUIPO.includes(n.by)) poner(n.id, n.at, p.id);
  return m;
}

const ref = process.argv[2] || 'HEAD';
const guardado = Number(git('show', '-s', '--format=%ct', ref)) * 1000;
const ahora = process.argv[2] ? guardado : Date.now();
const previo = leer(`${ref}^`);
const datos = leer(ref);
const antes = ajustes(previo), hoy = ajustes(datos);
const ultimo = Math.max(0, ...[...hoy.values()].map((x) => x.t));
// Nuevos en este guardado. Los que solo se movieron desde el historial no cuentan.
const nuevos = previo ? [...hoy].filter(([k, x]) => !antes.has(k) && guardado - x.t < 86400000) : [];
// Si no trae nada nuevo pero la espera anterior seguía corriendo, hay que retomarla.
const desde = nuevos.length ? Math.max(ultimo, Math.min(guardado, Date.now())) : ultimo;
const falta = desde + ESPERA - ahora;
const si = nuevos.length > 0 || desde + ESPERA > guardado;
console.log(`despertar=${si ? 'si' : 'no'}`);
console.log(`segundos=${Math.min(1800, Math.max(0, Math.ceil(falta / 1000)))}`);

// Las piezas de esta tanda: hacia atrás desde el último comentario, mientras no
// haya un silencio más largo que la espera (con margen por lo que tarda en guardar).
const abiertas = new Set((datos?.posts ?? []).filter((p) => p.status !== 'publicado').map((p) => p.id));
const piezas = new Set(nuevos.map(([, x]) => x.pieza));
let corte = ultimo;
for (const { t, pieza } of [...hoy.values()].sort((a, b) => b.t - a.t)) {
  if (corte - t > ESPERA * 1.5) break;
  corte = t;
  piezas.add(pieza);
}
console.log(`piezas=${[...piezas].filter((id) => abiertas.has(id) && /^[0-9a-f-]{36}$/.test(id)).join(' ')}`);
