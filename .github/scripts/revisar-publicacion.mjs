/* ¿Salió de verdad lo que estaba programado?
   =========================================
   Cinco minutos después de la hora a la que una pieza estaba programada, esto
   revisa si efectivamente se publicó y, si no, le avisa a quien supervisa.

   Funciona en dos mitades, y la de abajo funciona sola:

   1. SIN INSTAGRAM (anda desde ya, no necesita nada). Si llegó la hora y la
      pieza sigue en “programado”, se avisa. Es la mitad que protege de lo
      importante: que algo no salga y nadie se dé cuenta.

   2. CON INSTAGRAM (necesita un token guardado como secreto). Se le pregunta a
      la cuenta si apareció una publicación en la ventana de la hora
      programada. Si apareció, la pieza se marca como publicada sola, con su
      enlace, y NO se molesta a nadie. Si no apareció, el aviso de la mitad 1
      sale igual, pero ya no por “se te olvidó marcarla”, sino con la certeza
      de que no está en Instagram.

   Sin la mitad 2, la mitad 1 también suena cuando la pieza sí se publicó pero
   nadie la marcó en el cronograma. Eso es a propósito: más vale una revisada
   de más que una publicación que no salió y nadie vio.

   Solo mira piezas en estado “programado”. Una en “idea” o “en revisión” con
   fecha puesta es un plan, no un compromiso, y avisar por esas sería ruido. */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { equipo, uid, ZONA } from './equipo.mjs';

const RAIZ = process.cwd();
const ARCHIVO = path.join(RAIZ, 'datos', 'contenido.json');

const MARGEN = Number(process.env.MARGEN_MIN || 5);      // cuánto se espera después de la hora
const TOPE_DIAS = Number(process.env.TOPE_DIAS || 2);    // más viejo que esto, ya no se revisa
const ANTES = Number(process.env.VENTANA_ANTES_MIN || 45); // cuánto antes de la hora se acepta

/* ---------- la hora de Chile, bien hecha ----------
   Chile cambia de huso dos veces al año (UTC−3 en verano, UTC−4 en invierno),
   así que el desfase se le pregunta al sistema para el instante concreto en vez
   de darlo por fijo. Dos pasadas porque el desfase depende del momento que se
   está calculando: la primera deja el instante casi en su lugar y la segunda lo
   confirma con el desfase correcto. */
function desfaseChile(cuando) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA, hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  });
  const p = Object.fromEntries(f.formatToParts(cuando).map((x) => [x.type, x.value]));
  const comoSiFueraUTC = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute);
  return (cuando.getTime() - comoSiFueraUTC) / 60000;
}
export function momentoEnChile(fecha, hora) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(fecha || ''));
  const h = /^(\d{1,2}):(\d{2})$/.exec(String(hora || ''));
  if (!m || !h) return null;
  const crudo = Date.UTC(+m[1], +m[2] - 1, +m[3], +h[1], +h[2]);
  let t = crudo;
  for (let i = 0; i < 2; i++) t = crudo + desfaseChile(new Date(t)) * 60000;
  return new Date(t);
}

/* ---------- comparar textos ----------
   Para decidir si el caption de Instagram es el de esta pieza. Se le sacan
   tildes, emojis, signos y mayúsculas, porque entre lo escrito en el cronograma
   y lo que termina publicado siempre hay diferencias de esas. */
export const pelar = (s) => String(s == null ? '' : s)
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9ñ\s]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export function seParecen(a, b) {
  const x = pelar(a), y = pelar(b);
  if (!x || !y) return false;
  const corto = x.length < y.length ? x : y;
  const largo = x.length < y.length ? y : x;
  /* El mínimo importa: sin él, un copy de cuatro letras calza con cualquier
     caption que lo contenga —“Hola” cae dentro de “Holanda”— y la pieza se
     marcaría como publicada por una publicación que no tiene nada que ver. */
  if (corto.length >= 25 && largo.includes(corto.slice(0, 120))) return true;
  // o que compartan el arranque, que es lo que menos se edita al publicar
  const n = Math.min(60, corto.length);
  return n >= 20 && x.slice(0, n) === y.slice(0, n);
}

/* ---------- preguntarle a Instagram ---------- */
async function mediaDeInstagram(token, usuario) {
  const campos = 'id,caption,timestamp,permalink,media_type';
  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(usuario)}/media`
    + `?fields=${campos}&limit=25&access_token=${encodeURIComponent(token)}`;
  const r = await fetch(url, { headers: { 'User-Agent': 'cronograma-revisor' } });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || j.error) {
    const e = (j && j.error) || {};
    throw new Error(`Instagram respondió ${r.status}: ${e.message || 'sin detalle'}${e.code ? ` (código ${e.code})` : ''}`);
  }
  return Array.isArray(j.data) ? j.data : [];
}

/* De todo lo que hay en la cuenta, cuál corresponde a esta pieza. Primero por
   ventana de tiempo; si cae más de una, desempata el caption. */
export function calzar(media, pieza, momento, ahora) {
  const desde = momento.getTime() - ANTES * 60000;
  const hasta = ahora.getTime();
  const enVentana = media.filter((m) => {
    const t = Date.parse(m.timestamp || '');
    return Number.isFinite(t) && t >= desde && t <= hasta;
  });
  if (!enVentana.length) return null;
  const porTexto = enVentana.filter((m) => seParecen(m.caption, pieza.caption));
  if (porTexto.length === 1) return { media: porTexto[0], porque: 'calzan la hora y el texto' };
  if (porTexto.length > 1) return { media: porTexto[0], porque: 'calzan la hora y el texto (había más de una)' };
  if (enVentana.length === 1) return { media: enVentana[0], porque: 'es la única publicada en esa ventana' };
  return null;   // varias y ninguna calza por texto: mejor no adivinar
}

/* ---------- probar la conexión, sin tocar nada ----------
   Para comprobar de una que el token y el identificador quedaron bien, sin
   esperar a que haya una pieza vencida y sin escribir en los datos. */
export async function probarConexion() {
  const token = (process.env.IG_TOKEN || '').trim();
  const usuario = (process.env.IG_USER_ID || '').trim();
  if (!token || !usuario) {
    console.log('::error::Faltan los secretos. IG_TOKEN ' + (token ? 'está' : 'NO está')
      + ' e IG_USER_ID ' + (usuario ? 'está' : 'NO está') + '. Se guardan en Settings → Secrets and variables → Actions.');
    process.exit(1);
  }
  let media;
  try {
    media = await mediaDeInstagram(token, usuario);
  } catch (e) {
    console.log(`::error::La conexión con Instagram NO funciona: ${e.message}`);
    if (/190|expired|validating/i.test(e.message)) console.log('Eso suele ser el token vencido o mal copiado: hay que generarlo de nuevo.');
    if (/does not exist|Unsupported|nonexisting/i.test(e.message)) console.log('Eso suele ser el IG_USER_ID equivocado: tiene que ser el número de la cuenta de Instagram, no el de la página de Facebook.');
    process.exit(1);
  }
  console.log(`La conexión con Instagram FUNCIONA. La cuenta devolvió ${media.length} publicaciones.`);
  for (const m of media.slice(0, 5)) {
    const t = (m.timestamp || '').slice(0, 16).replace('T', ' ');
    console.log(`  ${t} · ${String(m.caption || '(sin texto)').replace(/\s+/g, ' ').slice(0, 60)}`);
  }
  console.log('Con esto, las piezas programadas se van a marcar solas cuando aparezcan acá.');
}

/* ---------- el trabajo ----------
   Va dentro de una función y se llama solo cuando este archivo es el que se
   ejecuta, para poder importar los cálculos de arriba desde las pruebas sin
   que se dispare la revisión entera. */
export async function revisar() {
const E = equipo(RAIZ);
if (!E) throw new Error('No se pudo leer config.js');

const aAvisar = E.admins.length ? E.admins : ['javi'];
const db = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8'));
const posts = db.posts || [];
db.notifications = db.notifications || [];
db.activity = db.activity || [];

const ahora = new Date();
const token = (process.env.IG_TOKEN || '').trim();
const usuario = (process.env.IG_USER_ID || '').trim();
const conInstagram = !!(token && usuario);

const vencidas = posts.filter((p) => {
  if (p.status !== 'programado') return false;
  if (!(p.platforms || []).includes('instagram')) return false;
  const m = momentoEnChile(p.date, p.time);
  if (!m) return false;
  const pasado = ahora.getTime() - m.getTime();
  return pasado >= MARGEN * 60000 && pasado <= TOPE_DIAS * 86400000;
});

console.log(`Son las ${ahora.toISOString().slice(11, 16)} UTC. Piezas de Instagram cuya hora pasó hace ${MARGEN} min o más: ${vencidas.length}.`);
if (!conInstagram) console.log('No hay token de Instagram configurado: solo se revisa si quedaron marcadas como publicadas.');

let media = null, falloIG = null;
if (conInstagram && vencidas.length) {
  try {
    media = await mediaDeInstagram(token, usuario);
    console.log(`Instagram devolvió ${media.length} publicaciones recientes.`);
  } catch (e) {
    falloIG = e.message;
    console.log(`::warning::No se pudo consultar Instagram: ${e.message}. Se avisa igual de lo que no esté marcado.`);
  }
}

let marcadas = 0, avisos = 0, yaAvisadas = 0;
for (const p of vencidas) {
  const momento = momentoEnChile(p.date, p.time);

  if (media) {
    const hallazgo = calzar(media, p, momento, ahora);
    if (hallazgo) {
      const m = hallazgo.media;
      p.status = 'publicado';
      p.publishedAt = m.timestamp || ahora.toISOString();
      p.statusChangedAt = p.publishedAt;
      p.updatedAt = ahora.toISOString();
      p.updatedBy = 'sistema';
      if (m.permalink) p.igPermalink = m.permalink;
      db.activity.unshift({
        id: uid('ac'), postId: p.id, postTitle: p.title, actor: 'sistema', type: 'status',
        text: `confirmó en Instagram que se publicó y la marcó como Publicado (${hallazgo.porque})`,
        meta: m.permalink || null, createdAt: ahora.toISOString()
      });
      marcadas++;
      console.log(`  ✓ «${p.title}»: estaba en Instagram (${hallazgo.porque}). Marcada como publicada.`);
      continue;
    }
  }

  // No se pudo confirmar: hay que avisar, salvo que ya se haya avisado por esta.
  if (db.notifications.some((n) => n.postId === p.id && n.type === 'nopublicado')) {
    yaAvisadas++;
    continue;
  }
  const cuando = `${p.date} a las ${p.time}`;
  /* El título no puede afirmar más de lo que se sabe. Con Instagram
     consultado, consta que no está publicada. Sin consultar, lo único cierto
     es que nadie la marcó, y pudo salir igual. */
  const porque = media ? 'y no aparece en Instagram'
    : (falloIG ? 'y no se pudo consultar Instagram para confirmarlo' : 'y sigue sin marcarse como publicada');
  const titulo = media ? 'Cronograma: una pieza no salió' : 'Cronograma: una pieza quedó sin confirmar';
  for (const quien of aAvisar) {
    db.notifications.unshift({
      id: uid('np'), to: quien, from: 'sistema', postId: p.id, type: 'nopublicado',
      text: `“${p.title}” estaba programada para el ${cuando} ${porque}.`,
      read: false, inApp: true, push: true,
      title: titulo,
      body: `“${p.title}” iba a las ${p.time} ${porque}`,
      createdAt: ahora.toISOString()
    });
    avisos++;
  }
  console.log(`  ✗ «${p.title}»: programada para el ${cuando} ${porque}. Se avisa.`);
}

if (yaAvisadas) console.log(`${yaAvisadas} pieza${yaAvisadas === 1 ? '' : 's'} ya tenía${yaAvisadas === 1 ? '' : 'n'} su aviso de antes: no se repite.`);

if (marcadas || avisos) {
  fs.writeFileSync(ARCHIVO, JSON.stringify(db, null, 1));
  console.log(`Resultado: ${marcadas} marcada${marcadas === 1 ? '' : 's'} como publicada${marcadas === 1 ? '' : 's'} · ${avisos} aviso${avisos === 1 ? '' : 's'} creado${avisos === 1 ? '' : 's'}.`);
} else {
  console.log('Resultado: no hay nada que marcar ni que avisar.');
}
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `avisos=${avisos ? 'true' : 'false'}\n`);
}
return { marcadas, avisos, yaAvisadas, revisadas: vencidas.length };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  if (process.argv.includes('--probar')) await probarConexion();
  else await revisar();
}
