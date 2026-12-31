/* ============================================================
   Red de seguridad: si un guardado se llevó por delante algo que
   ya estaba, lo vuelve a poner.

   Para qué: la app guarda la pieza entera. Si dos personas la
   tienen abierta a la vez y una guarda con su copia vieja, se
   pierde lo que subió la otra (pasó el 19 de noviembre con seis
   videos). La app ya junta las listas en vez de pisarlas, pero
   mientras alguien siga con la versión anterior abierta en su
   teléfono, el riesgo sigue.

   Esto corre en GitHub después de cada guardado y compara con la
   versión anterior:

     · un ARCHIVO que desapareció de una pieza, que nadie anotó
       como quitado y cuya copia sigue guardada en el repositorio
       → vuelve. (Cuando se quita a propósito, la app borra también
       la copia; si la copia está, no fue a propósito.)
     · un COMENTARIO, un MOVIMIENTO o un AVISO que desapareció sin
       que se haya borrado su pieza → vuelve.
     · un TEXTO de la pieza (el copy, la estructura, el guión, las
       notas, el título) que TENÍA algo y quedó VACÍO sin que nadie
       anotara en el historial que lo editó → vuelve. Esto pasó el
       28 de diciembre con “Un año en Neorigen”: el copy y la
       estructura se perdieron dos veces en tres minutos. Borrar un
       texto a propósito sigue funcionando, porque la app anota
       “editó copy” y entonces esto no lo toca.

   Nunca borra nada: solo repone.

   Y lo deja dicho: cada vez que repone algo, se lo avisa a quien
   administra (en la campana y al celular) y lo anota en el historial
   de la pieza. Antes reponía en silencio, así que si un teléfono
   estaba pisando el trabajo de otro no se enteraba nadie: había que
   ir a mirar los commits a mano.
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { equipo, prefsDe, uid, PUSH_TITULO, PUSH_CUERPO } from './equipo.mjs';

const RAIZ = process.cwd();
const DATOS = path.join(RAIZ, 'datos/contenido.json');
const HIST = path.join(RAIZ, 'datos/historial');
const TABLAS = ['comments', 'activity', 'notifications'];

const leer = (f, x) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return x; } };
const escribir = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1));

/* Con qué versión se compara. Normalmente es el guardado anterior, pero el flujo
   puede pedir una más atrás: cuando llegan guardados seguidos, GitHub deja una
   sola corrida en espera y cancela las demás, así que hay guardados que ninguna
   corrida alcanza a revisar. El flujo averigua cuál fue el último que SÍ se
   revisó y lo pasa acá. */
const BASE = process.env.BASE_REF || 'HEAD~1';

function versionAnterior() {
  try {
    const txt = execFileSync('git', ['show', BASE + ':datos/contenido.json'], { cwd: RAIZ, maxBuffer: 1 << 28 }).toString('utf8');
    return JSON.parse(txt);
  } catch (e) { return null; }
}

const ahora = leer(DATOS, null);
const antes = versionAnterior();
if (!ahora || !antes) { console.log('No hay con qué comparar: no se toca nada.'); process.exit(0); }

/* ¿La copia de un archivo sigue en el repositorio? Es lo que distingue un
   accidente de un borrado a propósito: cuando se quita a propósito, la app borra
   también la copia. Se mira en el árbol de git y no en el disco, porque así el
   flujo no necesita bajarse los 616 MB de archivos/ solo para esta pregunta: de
   ahí que el checkout sea disperso y tarde un segundo en vez de un minuto.
   Si git no contesta, se cae al disco, que es como estaba antes. */
const enElArbol = (() => {
  try {
    const txt = execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD'], { cwd: RAIZ, maxBuffer: 1 << 26 }).toString('utf8');
    const set = new Set(txt.split('\n').filter(Boolean));
    return set.size ? set : null;
  } catch (e) { return null; }
})();
const copiaGuardada = (f) => (enElArbol ? enElArbol.has(f.path) : fs.existsSync(path.join(RAIZ, f.path)));

/* --- archivos mudados cuya dirección volvió atrás ---
   La mudanza saca un archivo de aquí y cambia su fila para que apunte al
   repositorio de archivo. Si en ese momento alguien tenía la pieza abierta, al
   guardar vuelve a escribir la fila de antes: apunta a un archivo que ya no está
   aquí y la foto o el video no cargan, aunque la copia esté a salvo allá. El
   registro de mudanzas dice dónde quedó, así que se vuelve a apuntar. Va sin
   aviso: no se perdió nada y nadie tiene que hacer nada. */
const libro = leer(path.join(RAIZ, 'datos/mudanzas.json'), null) || {};
const mudados = new Map();
for (const m of libro.mudanzas || []) for (const x of m.archivos || []) mudados.set(x.path, m.repo || libro.repo);
let direcciones = 0;
if (enElArbol) {
  for (const f of [...(ahora.posts || []).flatMap((p) => p.files || []), ...(ahora.recursos || [])]) {
    if (!f || !f.path || f.externo || enElArbol.has(f.path) || !mudados.get(f.path)) continue;
    f.externo = mudados.get(f.path);
    f.url = `https://raw.githubusercontent.com/${f.externo}/main/` + f.path.split('/').map(encodeURIComponent).join('/');
    direcciones++;
  }
}
if (direcciones) console.log(`${direcciones} archivo${direcciones === 1 ? '' : 's'} mudado${direcciones === 1 ? '' : 's'} vuelve${direcciones === 1 ? '' : 'n'} a apuntar al archivo.`);

// lo que está guardado aparte no se cuenta como perdido
const archivadas = new Set();
if (fs.existsSync(HIST)) {
  for (const f of fs.readdirSync(HIST)) {
    if (!/^\d{4}-\d{2}\.json$/.test(f)) continue;
    const d = leer(path.join(HIST, f), {});
    for (const t of TABLAS) for (const r of (d[t] || [])) archivadas.add(r.id);
  }
}

/* Los textos que se vigilan y cómo los nombra el historial cuando alguien los
   edita a propósito. Si el nombre aparece en un movimiento posterior a la versión
   anterior, el vaciado fue a propósito y no se repone. */
const TEXTOS = {
  title: 'título', caption: 'copy', guion: 'guión', guionTabla: 'la estructura',
  guionNotas: 'los comentarios de la estructura', notes: 'notas', hashtags: 'hashtags'
};
const vacio = (v) => v == null || v === '' || (typeof v === 'string' && !v.trim())
  || (Array.isArray(v) && !v.length)
  || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);

let archivos = 0, filas = 0, textos = 0;
const detalle = [];
// qué se repuso en cada pieza, para anotarlo en su historial
const porPieza = new Map();
const anotarEn = (p, que) => porPieza.set(p.id, (porPieza.get(p.id) || []).concat([que]));

/* --- archivos que se cayeron de una pieza --- */
const porId = new Map(ahora.posts.map((p) => [p.id, p]));
for (const viejo of antes.posts || []) {
  const p = porId.get(viejo.id);
  if (!p) continue;                                   // la pieza entera se borró: así se quiso
  const hay = new Set((p.files || []).map((f) => f.id));
  const quitados = new Set([].concat(p.quitados || [], viejo.quitados || []));
  const faltan = (viejo.files || []).filter((f) => f && f.id && !hay.has(f.id) && !quitados.has(f.id)
    && f.path && copiaGuardada(f));   // si la copia sigue guardada, no se quiso borrar
  if (!faltan.length) continue;
  p.files = (p.files || []).concat(faltan);
  archivos += faltan.length;
  detalle.push(`${faltan.length} en “${p.title}”: ${faltan.map((f) => f.name).join(', ')}`);
  anotarEn(p, `${faltan.length} archivo${faltan.length === 1 ? '' : 's'}`);
}

/* --- textos de una pieza que quedaron en blanco sin que nadie los editara --- */
for (const viejo of antes.posts || []) {
  const p = porId.get(viejo.id);
  if (!p) continue;
  // lo que se anotó en el historial DESPUÉS de la versión anterior de esta pieza
  const desde = String(viejo.updatedAt || '');
  const anotado = (ahora.activity || [])
    .filter((a) => a && a.postId === p.id && a.type === 'edit' && String(a.createdAt || '') >= desde)
    .map((a) => String(a.text || '')).join(' · ');
  const repuestos = [];
  for (const [campo, nombre] of Object.entries(TEXTOS)) {
    if (vacio(viejo[campo]) || !vacio(p[campo])) continue;   // no había nada, o sigue habiendo
    if (anotado.includes(nombre)) continue;                  // lo editó alguien a propósito
    p[campo] = viejo[campo];
    repuestos.push(nombre);
  }
  if (!repuestos.length) continue;
  textos += repuestos.length;
  detalle.push(`${repuestos.join(' y ')} en “${p.title}”`);
  anotarEn(p, repuestos.join(' y '));
}

/* --- comentarios, movimientos y avisos que se cayeron --- */
const vivas = new Set(ahora.posts.map((p) => p.id));
for (const t of TABLAS) {
  const hay = new Set((ahora[t] || []).map((r) => r.id));
  const faltan = (antes[t] || []).filter((r) => r && r.id && !hay.has(r.id) && !archivadas.has(r.id)
    && (!r.postId || vivas.has(r.postId)));
  if (!faltan.length) continue;
  ahora[t] = (ahora[t] || []).concat(faltan);
  filas += faltan.length;
  detalle.push(`${faltan.length} ${t}`);
}

if (!archivos && !filas && !textos) {
  if (direcciones) escribir(DATOS, ahora);
  else console.log('Nada que rescatar.');
  process.exit(0);
}

/* --- que no quede en silencio --- */
const ts = new Date().toISOString();
let avisados = 0;
const E = equipo(RAIZ);
if (E) {
  // en el historial de cada pieza, para que se vea ahí mismo qué volvió
  for (const [pid, cosas] of porPieza) {
    const p = porId.get(pid);
    if (!p) continue;
    ahora.activity = ahora.activity || [];
    ahora.activity.unshift({
      id: uid('rc'), postId: p.id, postTitle: p.title, actor: 'sistema', type: 'rescate',
      text: `repuso ${cosas.join(' y ')}: se había caído al guardar`,
      meta: { rescate: true }, createdAt: ts
    });
  }
  /* y un aviso a quien administra, que es quien puede hacer algo al respecto:
     que esto salte seguido significa que algún teléfono está guardando con una
     copia vieja y conviene que lo cierre y lo vuelva a abrir. */
  const resumen = detalle.join(' · ');
  for (const pid of E.admins) {
    const ev = prefsDe(ahora, pid).events.supervision;
    if (!ev || (!ev.app && !ev.push)) continue;
    const una = porPieza.size === 1 ? porId.get([...porPieza.keys()][0]) : null;
    ahora.notifications = ahora.notifications || [];
    ahora.notifications.unshift({
      id: uid('rc'), to: pid, from: 'sistema', postId: una ? una.id : null, type: 'supervision',
      text: `se repuso lo que se cayó al guardar: ${resumen}`, read: false,
      inApp: !!ev.app, push: !!ev.push,
      title: String((una && una.title) || E.appName).trim().slice(0, PUSH_TITULO),
      body: `Se repuso ${resumen}`.slice(0, PUSH_CUERPO),
      url: E.enlace(una ? una.id : null), createdAt: ts
    });
    avisados++;
  }
}

escribir(DATOS, ahora);
/* La señal de que hay avisos recién creados. El flujo la mira para no ponerle
   [skip ci] al commit: si no, el aviso se queda esperando al guardado siguiente. */
if (avisados && process.env.AVISOS_NUEVOS) {
  fs.writeFileSync(process.env.AVISOS_NUEVOS, JSON.stringify({ detalle }, null, 1) + '\n');
}
console.log('Rescatado: ' + detalle.join(' · '));
