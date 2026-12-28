// Decide si este guardado debe despertar al agente y cuántos segundos esperar.
import { execFileSync } from 'node:child_process';

const ESPERA = 30 * 60 * 1000;
const EQUIPO = ['maca', 'flavio'];
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
const leer = (ref) => { try { return JSON.parse(git('show', `${ref}:datos/contenido.json`)); } catch { return null; } };

// Comentarios y notas por fila de Maca y Flavio: clave -> hora
function ajustes(d) {
  const m = new Map();
  const poner = (k, at) => { const t = Date.parse(at); if (t) m.set(k, t); };
  for (const c of d?.comments ?? []) if (EQUIPO.includes(c.author)) poner(c.id, c.createdAt);
  for (const p of d?.posts ?? []) for (const n of p.guionNotas ?? []) if (EQUIPO.includes(n.by)) poner(n.id, n.at);
  return m;
}

const ref = process.argv[2] || 'HEAD';
const guardado = Number(git('show', '-s', '--format=%ct', ref)) * 1000;
const ahora = process.argv[2] ? guardado : Date.now();
const previo = leer(`${ref}^`);
const antes = ajustes(previo), hoy = ajustes(leer(ref));
const ultimo = Math.max(0, ...hoy.values());
// Nuevos en este guardado. Los que solo se movieron desde el historial no cuentan.
const nuevos = previo ? [...hoy].filter(([k, t]) => !antes.has(k) && guardado - t < 86400000) : [];
// Si no trae nada nuevo pero la espera anterior seguía corriendo, hay que retomarla.
const desde = nuevos.length ? Math.max(ultimo, Math.min(guardado, Date.now())) : ultimo;
const falta = desde + ESPERA - ahora;
const si = nuevos.length > 0 || desde + ESPERA > guardado;
console.log(`despertar=${si ? 'si' : 'no'}`);
console.log(`segundos=${Math.min(1800, Math.max(0, Math.ceil(falta / 1000)))}`);
