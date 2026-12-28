/* Lo que varios scripts de GitHub Actions necesitan saber del equipo: quién es
   quién, quién administra y dónde está publicada la página. Todo sale de
   config.js, que es el archivo que se edita a mano.

   Está aparte para que no haya dos copias de lo mismo: si mañana cambia el
   equipo o la dirección del sitio, se cambia en config.js y nada más. */
import fs from 'node:fs';
import path from 'node:path';

export const PUSH_TITULO = 64, PUSH_CUERPO = 150;
const MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const fmtShort = (s) => { const [, m, d] = String(s).split('-').map(Number); return `${d} ${MS[m - 1]}`; };

/* config.js es un archivo del navegador (asigna window.CRONO_CONFIG). Se saca el
   objeto sin ejecutar el archivo como código del repositorio. */
export function equipo(raiz = process.cwd()) {
  let cfg = null;
  try {
    const txt = fs.readFileSync(path.join(raiz, 'config.js'), 'utf8');
    const i = txt.indexOf('{'), j = txt.lastIndexOf('}');
    // eslint-disable-next-line no-new-func
    if (i >= 0 && j > i) cfg = new Function('return (' + txt.slice(i, j + 1) + ')')();
  } catch (e) { cfg = null; }
  if (!cfg) return null;

  const P = cfg.PEOPLE || [];
  const esPersona = (id) => P.some((x) => x.id === id);
  const base = cfg.SITE_URL || `https://${(cfg.GITHUB || {}).OWNER}.github.io/${(cfg.GITHUB || {}).REPO}/`;
  return {
    cfg, P, esPersona,
    nombre: (id) => (P.find((x) => x.id === id) || {}).name || '',
    supervisa: (cfg.SUPERVISA || []).filter(esPersona),
    admins: (cfg.ADMIN_PEOPLE || []).filter(esPersona),
    appName: cfg.APP_NAME || 'Cronograma',
    enlace: (id) => (id ? `${base}#post=${id}` : base)
  };
}

/* Las preferencias de avisos de cada persona, con los mismos valores por defecto
   que usa la app (DEFAULT_EV en app.js). */
export const DEFAULT_EV = {
  tagged: { app: 1, push: 1 }, mention: { app: 1, push: 1 }, comment: { app: 1, push: 0 },
  status: { app: 1, push: 0 }, reschedule: { app: 1, push: 1 }, update: { app: 1, push: 0 }, deadline: { app: 1, push: 0 },
  reaccion: { app: 1, push: 0 }, supervision: { app: 1, push: 1 }
};
export function prefsDe(db, pid) {
  const p = (db.prefs || []).find((x) => x.id === pid) || {};
  const events = {};
  for (const k of Object.keys(DEFAULT_EV)) events[k] = Object.assign({}, DEFAULT_EV[k], (p.events || {})[k] || {});
  return { events, silenciadas: p.silenciadas || [], seguidas: p.seguidas || [] };
}

// ids que no chocan con los de la app y que se reconocen de un vistazo
let n = 0;
export const uid = (pre) => `${pre}_${Date.now().toString(36)}_${(n++).toString(36)}${Math.random().toString(36).slice(2, 8)}`;
