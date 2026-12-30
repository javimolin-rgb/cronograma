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

/* ---------------------------------------------------------------
   El horario en que los avisos SUENAN en el celular.

   Para qué: Javi trabaja de noche y no quiere despertar a nadie, pero tampoco se
   levanta temprano para avisar a primera hora. Así que lo que sube de noche se
   guarda al tiro —queda visible en la app y a salvo en el repositorio— y el
   aviso al celular espera hasta la mañana.

   La hora se mira en Chile, no en la del servidor, que corre en UTC. Y se mira
   con Intl, no restando tres horas, porque Chile cambia de hora dos veces al año
   y restar fijo haría que en verano el silencio terminara a las 7 o a las 9.
   --------------------------------------------------------------- */
export const ZONA = 'America/Santiago';

export function horaEnChile(cuando) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA, hour12: false, weekday: 'short', hour: '2-digit', minute: '2-digit'
  });
  const p = Object.fromEntries(f.formatToParts(cuando).map((x) => [x.type, x.value]));
  const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  // medianoche sale como "24" en algunas versiones de ICU
  return { hora: Number(p.hour) % 24, minuto: Number(p.minute), dia: dias[p.weekday] };
}

/* ¿Este aviso acepta esperar a la mañana, o tiene que salir al tiro?

   Esperan solo los de quien programa los suyos (AVISOS.DE en config.js: Javi), y
   solo si tenía prendido “Programar avisos” al mandarlo. Lo que hacen Flavio y
   Maca suena siempre de inmediato.

   La app deja anotado en cada aviso cómo estaba el interruptor (`espera`), y eso
   manda sobre cómo esté ahora: si Javi lo apaga a las once de la noche para un
   comentario, no se tienen que soltar de golpe los avisos que ya había dejado
   para la mañana. Los que no traen la marca —una app sin actualizar, o un cambio
   de fecha escrito directo en el archivo— se rigen por cómo esté ahora.

   Los de 'sistema' no son de nadie y siguen respetando el horario. */
export function aceptaEsperar(cfg, db, n) {
  if (n.from === 'sistema') return true;
  const de = ((cfg && cfg.AVISOS) || {}).DE || (cfg && cfg.ADMIN_PEOPLE) || [];
  if (!de.includes(n.from)) return false;
  if (typeof n.espera === 'boolean') return n.espera;
  const p = ((db && db.prefs) || []).find((x) => x.id === n.from);
  return !(p && p.programar === false);
}

/* Una hora de la franja, en minutos desde la medianoche. Se acepta el número
   entero de siempre (8) y también "19:30", para poder cortar a la media hora. */
export function enMinutos(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return Math.round(v * 60);
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(v == null ? '' : v).trim());
  if (!m) return null;
  const h = Number(m[1]), mi = Number(m[2]);
  if (h > 24 || mi > 59) return null;
  return h * 60 + mi;
}
export const comoHora = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

/* La franja leída de la configuración, o null si no hay o está mal escrita. */
export function franja(cfg) {
  const A = (cfg && cfg.AVISOS) || null;
  if (!A) return null;
  const desde = enMinutos(A.DESDE), hasta = enMinutos(A.HASTA);
  if (desde == null || hasta == null || desde === hasta) return null;
  return { desde, hasta, finde: A.FINDE !== false, texto: `${comoHora(desde)} a ${comoHora(hasta)}` };
}

/* ¿Suena un aviso en este momento? Con HASTA menor que DESDE la franja cruza la
   medianoche (por ejemplo de 22 a 6), que es lo que querría un turno de noche. */
export function sueneAhora(cfg, cuando) {
  /* Ante la duda, SUENA. Si no hay franja configurada, o está mal escrita, o no
     se pudo leer config.js, el aviso sale. Callarse por no saber la hora sería
     el mismo modo de falla que el aviso de Navidad que llegó 16 horas tarde:
     nadie se entera de que algo está esperando. Que falle sonando. */
  const f = franja(cfg);
  if (!f) return true;
  const { hora, minuto, dia } = horaEnChile(cuando);
  if (!f.finde && (dia === 0 || dia === 6)) return false;
  const t = hora * 60 + minuto;
  return f.hasta > f.desde ? (t >= f.desde && t < f.hasta) : (t >= f.desde || t < f.hasta);
}
