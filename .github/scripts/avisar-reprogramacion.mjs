/* ============================================================
   Avisa una fecha que se cambió FUERA de la app.

   Los avisos los crea la app al guardar (ver commitPost en app.js).
   Si alguien toca datos/contenido.json directo —un agente, un script,
   una corrección a mano— la fecha cambia y no se crea ningún aviso:
   nadie se entera.

   Eso pasó el 23 de diciembre con “Feliz Navidad”. A las 17:04 la pieza
   se reprogramó al 24 a las 10:00 escribiendo el JSON directamente, así
   que a Maca y a Flavio no les llegó aviso de reprogramación. Al día
   siguiente Maca dijo que no había visto el cambio y la conversación
   terminó en que no le creían.

   Esto compara con la versión anterior y, si una fecha cambió sin que
   quede anotada en el historial, escribe el movimiento y los avisos que
   habría creado la app. Solo agrega: no cambia ni borra ninguna pieza.

   Lo ejecuta GitHub Actions; no se usa desde la página.
   ============================================================ */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const DATOS = 'datos/contenido.json';
// Dónde dejar la señal de que se crearon avisos. El flujo la mira para no
// ponerle [skip ci] al commit: un aviso recién creado tiene que salir ahora.
const SENAL = process.env.AVISOS_NUEVOS || '';

const leer = (f, x) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return x; } };

/* La configuración del equipo vive en config.js, que es un archivo del navegador.
   Se lee sin ejecutarlo como código del repositorio: solo se saca el objeto. */
function configuracion() {
  try {
    const txt = fs.readFileSync('config.js', 'utf8');
    const i = txt.indexOf('{'), j = txt.lastIndexOf('}');
    if (i < 0 || j < i) return null;
    // eslint-disable-next-line no-new-func
    return new Function('return (' + txt.slice(i, j + 1) + ')')();
  } catch (e) { return null; }
}

const CFG = configuracion();
if (!CFG) { console.log('No se pudo leer config.js: no se avisa nada.'); process.exit(0); }

const P = CFG.PEOPLE || [];
const esPersona = (id) => P.some((x) => x.id === id);
const nombre = (id) => (P.find((x) => x.id === id) || {}).name || '';
const SUPERVISA = (CFG.SUPERVISA || []).filter(esPersona);

/* Los mismos valores por defecto que usa la app (DEFAULT_EV en app.js): si
   alguien no tiene preferencias guardadas, recibe esto. */
const DEFAULT_EV = {
  tagged: { app: 1, push: 1 }, mention: { app: 1, push: 1 }, comment: { app: 1, push: 0 },
  status: { app: 1, push: 0 }, reschedule: { app: 1, push: 1 }, update: { app: 1, push: 0 }, deadline: { app: 1, push: 0 },
  reaccion: { app: 1, push: 0 }, supervision: { app: 1, push: 1 }
};
const MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fmtShort = (s) => { const [y, m, d] = String(s).split('-').map(Number); return `${d} ${MS[m - 1]}`; };
const PUSH_TITULO = 64, PUSH_CUERPO = 150;

// La página publicada. Es donde abre la notificación al tocarla.
const base = CFG.SITE_URL
  || `https://${(CFG.GITHUB || {}).OWNER}.github.io/${(CFG.GITHUB || {}).REPO}/`;
const enlace = (id) => `${base}#post=${id}`;

/* Con qué versión se compara. Normalmente es el guardado anterior, pero el flujo
   puede pedir una más atrás: cuando llegan guardados seguidos, GitHub deja una
   sola corrida en espera y cancela las demás, así que hay guardados que ninguna
   corrida alcanza a revisar. El flujo averigua cuál fue el último que SÍ se
   revisó y lo pasa acá. */
const BASE = process.env.BASE_REF || 'HEAD~1';

function versionAnterior() {
  try {
    const txt = execFileSync('git', ['show', BASE + ':' + DATOS], { maxBuffer: 1 << 28 }).toString('utf8');
    return JSON.parse(txt);
  } catch (e) { return null; }
}

const ahora = leer(DATOS, null);
const antes = versionAnterior();
if (!ahora || !antes) { console.log('No hay con qué comparar: no se avisa nada.'); process.exit(0); }

const prefsDe = (pid) => {
  const p = (ahora.prefs || []).find((x) => x.id === pid) || {};
  const events = {};
  for (const k of Object.keys(DEFAULT_EV)) events[k] = Object.assign({}, DEFAULT_EV[k], (p.events || {})[k] || {});
  return { events, silenciadas: p.silenciadas || [], seguidas: p.seguidas || [] };
};

const porId = new Map((ahora.posts || []).map((p) => [p.id, p]));
// lo que YA estaba antes de este guardado: sirve para distinguir lo que se
// acaba de escribir de lo que lleva ahí desde antes
const movimientosAntes = new Set((antes.activity || []).map((x) => x && x.id).filter(Boolean));
const avisosAntes = new Set((antes.notifications || []).map((x) => x && x.id).filter(Boolean));
const nuevos = [];
const detalle = [];
const ts = new Date().toISOString();
let n = 0;
const uid = () => 'av_' + Date.now().toString(36) + '_' + (n++).toString(36) + Math.random().toString(36).slice(2, 8);

for (const viejo of antes.posts || []) {
  const p = porId.get(viejo.id);
  if (!p) continue;
  const de = viejo.date || '', a = p.date || '';
  if (de === a) continue;

  /* ¿Alguien se enteró? Lo que se pregunta es eso, no si quedó en el historial.
     Son cosas distintas: el 28 de diciembre un agente cambió dos fechas y SÍ
     escribió el movimiento, pero no creó ningún aviso, así que igual no se
     enteró nadie. Mirar solo el historial habría dejado pasar ese caso.

     Tiene que ser un aviso que NO estuviera ya en la versión anterior: la app
     lo crea en el mismo guardado que cambia la fecha, así que el suyo aparece
     recién ahora. No sirve mirar la hora contra updatedAt de la pieza, porque
     un cambio escrito directo en el archivo no lo actualiza, y entonces una
     fecha que va y vuelve —al 24, a sin fecha, otra vez al 24— se quedaría sin
     aviso la segunda vez. De paso, repetir la pasada no duplica nada: lo que
     escribió este mismo script tampoco estaba antes. */
  const yaAvisado = (ahora.notifications || []).some((x) => x && x.postId === p.id
    && x.type === 'reschedule' && !avisosAntes.has(x.id));
  if (yaAvisado) continue;
  // el movimiento puede estar anotado aunque no haya salido ningún aviso: entonces
  // se crean los avisos y no se vuelve a anotar
  const yaAnotado = (ahora.activity || []).some((x) => x && x.postId === p.id && x.type === 'reschedule'
    && x.meta && (x.meta.to || '') === a && !movimientosAntes.has(x.id));

  const nd = a ? fmtShort(a) : 'sin fecha';
  const texto = `cambió la fecha ${de ? 'de ' + fmtShort(de) + ' ' : ''}a ${nd}`;
  /* Quién lo hizo. Un cambio escrito directo en el archivo no actualiza
     updatedBy, así que puede no ser cierto: solo se usa si nombra a alguien
     del equipo, y si no, el aviso no se lo atribuye a nadie. */
  const actor = esPersona(p.updatedBy) ? p.updatedBy : 'sistema';
  const quien = actor === 'sistema' ? 'Se' : nombre(actor);

  const deEstaPieza = [];
  // el movimiento, para que quede en el historial de la pieza
  if (!yaAnotado) deEstaPieza.push({ tabla: 'activity', fila: {
    id: uid(), postId: p.id, postTitle: p.title, actor, type: 'reschedule', text: texto,
    meta: { from: viejo.date || null, to: p.date || null, fuera: true }, createdAt: ts
  } });

  /* A quién le toca el aviso, con las mismas reglas que la app: a quien está
     etiquetado y a quien sigue la pieza; no a quien la silenció, no a quien
     hizo el cambio y no a quien supervisa, que recibe su propio resumen. */
  const siguen = P.filter((x) => prefsDe(x.id).seguidas.includes(p.id)).map((x) => x.id);
  const para = [...new Set((p.assignees || []).concat(siguen))]
    .filter((id) => esPersona(id) && id !== actor && !SUPERVISA.includes(id) && !prefsDe(id).silenciadas.includes(p.id));

  const avisados = [];
  for (const pid of para) {
    const ev = prefsDe(pid).events.reschedule;
    if (!ev || (!ev.app && !ev.push)) continue;
    avisados.push(pid);
    deEstaPieza.push({ tabla: 'notifications', fila: {
      id: uid(), to: pid, from: actor, postId: p.id, type: 'reschedule',
      text: `cambió la fecha de “${p.title}” a ${nd}`, read: false,
      inApp: !!ev.app, push: !!ev.push,
      title: String(p.title || CFG.APP_NAME || 'Cronograma').trim().slice(0, PUSH_TITULO),
      body: `${quien} cambió la fecha a ${nd}`.slice(0, PUSH_CUERPO),
      url: enlace(p.id), createdAt: ts
    } });
  }

  // y el resumen de quien supervisa, igual que notifySuper en la app
  for (const pid of SUPERVISA) {
    if (pid === actor || avisados.includes(pid) || prefsDe(pid).silenciadas.includes(p.id)) continue;
    const ev = prefsDe(pid).events.supervision;
    if (!ev || (!ev.app && !ev.push)) continue;
    avisados.push(pid);
    deEstaPieza.push({ tabla: 'notifications', fila: {
      id: uid(), to: pid, from: actor, postId: p.id, type: 'supervision',
      text: `en “${p.title}”: ${texto}`, read: false,
      inApp: !!ev.app, push: !!ev.push,
      title: String(p.title || CFG.APP_NAME || 'Cronograma').trim().slice(0, PUSH_TITULO),
      body: `${quien} cambió la fecha a ${nd}`.slice(0, PUSH_CUERPO),
      url: enlace(p.id), createdAt: ts
    } });
  }

  /* Si no hay a quién avisarle —nadie etiquetado, o todos la silenciaron— no se
     escribe nada: ni el movimiento suelto, que solo ensuciaría el historial. */
  if (!avisados.length) { console.log(`“${p.title}” a ${nd}: no hay a quién avisarle.`); continue; }
  nuevos.push(...deEstaPieza);
  detalle.push(`“${p.title}” a ${nd} → ${avisados.map(nombre).join(', ')}`);
}

if (!nuevos.length) { console.log('Ninguna fecha cambió fuera de la app.'); process.exit(0); }

for (const { tabla, fila } of nuevos) {
  ahora[tabla] = ahora[tabla] || [];
  ahora[tabla].unshift(fila);
}
// mismo formato que usa la app y que usa rescatar.mjs: sangría de 1, sin salto final
fs.writeFileSync(DATOS, JSON.stringify(ahora, null, 1));
if (SENAL) fs.writeFileSync(SENAL, JSON.stringify({ detalle }, null, 1) + '\n');
console.log('Fecha cambiada fuera de la app, se avisó: ' + detalle.join(' · '));
