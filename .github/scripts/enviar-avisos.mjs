/* Envía las notificaciones pendientes a los celulares suscritos.
   Lo ejecuta GitHub Actions; no se usa desde la página. */
import fs from 'node:fs';
import webpush from 'web-push';
import { equipo, sueneAhora, horaEnChile, franja, aceptaEsperar } from './equipo.mjs';

const DATOS = 'datos/contenido.json';
const REGISTRO = 'datos/avisos-enviados.json';
const DIAS = 3;                       // avisos más viejos que esto ya no se mandan
const MAX_REGISTRO = 3000;
// Dónde anotar lo que se manda en ESTA pasada, fuera del repositorio. Hace falta
// porque el registro se guarda con un commit que puede chocar con un guardado de
// la app: si eso pasa, el paso de anotar rehace la anotación sobre lo último
// usando este archivo. Sin él, el aviso quedaría sin anotar y se mandaría otra vez.
const AHORA = process.env.ENVIADOS_AHORA || '';

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
  console.log('Faltan las claves VAPID en los secretos del repositorio: no se envía nada.');
  process.exit(0);
}
webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:admin@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

const leer = (f, x) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return x; } };
/* Una línea en la página de la corrida, para ver qué pasó sin abrir el registro. */
const resumen = (txt) => {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  try { fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, txt + '\n'); } catch (e) { /* da igual */ }
};
const db = leer(DATOS, {});
const registro = leer(REGISTRO, { enviados: [] });
// Lo que ya se entregó. Cada entrada es un par "aviso|suscripción", porque lo
// que importa no es si el aviso salió, sino si salió a CADA aparato: si el
// iPhone lo recibió y el Mac falló, hay que reintentar solo el Mac. Las
// entradas sin "|" vienen del formato viejo y significan "ya está, a todos".
const hechos = new Set(registro.enviados || []);
const yaLoTiene = (idAviso, idSub) => hechos.has(idAviso) || hechos.has(idAviso + '|' + idSub);
// Celulares que ya no existen (la app se borró o la suscripción venció): no se les insiste,
// y la app los saca solos de la lista la próxima vez que alguien la abre.
const muertos = new Set(registro.muertos || []);
const muertosNuevos = new Set();   // solo las que vencieron en esta pasada

const corte = Date.now() - DIAS * 864e5;
const candidatos = (db.notifications || []).filter((n) =>
  n && n.push && n.to && !hechos.has(n.id) && new Date(n.createdAt || 0).getTime() > corte);

if (!candidatos.length) { console.log('No hay avisos pendientes.'); resumen('No había nada pendiente.'); process.exit(0); }

/* ---------------------------------------------------------------
   Lo que Javi sube de noche no suena de noche, si así lo quiere.

   Es solo para sus avisos y solo con “Programar avisos” prendido; los de Flavio
   y Maca salen siempre al tiro (ver aceptaEsperar en equipo.mjs).

   El contenido se guarda al tiro: el comentario y los archivos quedan en el
   repositorio y visibles en la app apenas se suben. Lo único que espera es el
   zumbido del celular, que es lo que molesta a las once de la noche.

   No se marca nada ni se toca el aviso: simplemente no se manda en esta pasada.
   Como no queda anotado en el registro, la pasada siguiente lo reintenta sola, y
   sale en cuanto una pasada caiga dentro del horario. Por eso no hace falta
   guardar "a qué hora sale" en ninguna parte.

   Tres cosas pasan igual, suene o no:
   - el zumbido, que es el "esto no puede esperar" y para eso existe;
   - lo que uno se manda a sí mismo, como la prueba de notificaciones: si lo
     pediste tú, te llega;
   - cualquier aviso que lleve más de TOPE_ESPERA horas esperando, que es la
     válvula de seguridad: más vale que llegue tarde a que no llegue nunca.
   --------------------------------------------------------------- */
const TOPE_ESPERA = 36;   // horas
const E = equipo();
const suena = sueneAhora(E && E.cfg, new Date());
const limiteEspera = Date.now() - TOPE_ESPERA * 3600 * 1000;
const esperan = [];
/* La decisión se toma más abajo, dentro del bucle y DESPUÉS de mirar a qué
   aparatos les falta. Si se tomara acá arriba, el registro contaría como "en
   espera" avisos que en realidad ya se entregaron a todos los celulares: con los
   datos de hoy decía 39 cuando lo que faltaba mandar era cero. */
const puedeEsperar = (n) => !suena && !n.urgente && n.to !== n.from
  && aceptaEsperar(E && E.cfg, db, n)
  && new Date(n.createdAt || 0).getTime() >= limiteEspera;

const subs = db.push_subs || [];

/* UN APARATO, UN AVISO.

   A Javi le llegaba cada comentario dos veces al iPhone: tenía dos
   suscripciones vivas del mismo teléfono, una del 3 de noviembre y otra del 22
   de diciembre. Pasa cuando se reinstala la app, o cuando Apple cambia el
   endpoint por su cuenta: el navegador entrega uno nuevo y el viejo sigue
   funcionando, así que las dos reciben.

   La app ya limpia las viejas desde el 28 de diciembre, pero solo cuando ESE
   MISMO aparato vuelve a abrirla. Si Javi anda en el computador, el iPhone se
   queda con la suya vieja para siempre y nadie se entera. Por eso la limpieza
   va también acá, que es el único punto por el que pasan todos los avisos
   vengan de donde vengan.

   Se queda la más nueva, que es la que el navegador está usando de verdad.
   Las que no traen aparato anotado —registradas antes de que ese dato
   existiera— se dejan todas, porque sin aparato no hay forma de saber si
   repiten, y perder un aviso es peor que mandarlo dos veces.

   Ojo con el orden: esto va DESPUÉS de descartar las vencidas. Si la más nueva
   se murió, tiene que quedar la vieja, que todavía entrega. */
function unaPorAparato(lista) {
  const porAparato = new Map();
  const sinAparato = [];
  for (const s of lista) {
    if (!s.device) { sinAparato.push(s); continue; }
    const hay = porAparato.get(s.device);
    if (!hay || String(s.createdAt || '') > String(hay.createdAt || '')) porAparato.set(s.device, s);
  }
  return [...sinAparato, ...porAparato.values()];
}

/* Qué avisos ya le llegaron a ALGÚN aparato. Se calcula una sola vez, antes de
   empezar: si se recalculara sobre la marcha, marcar uno arrastraría al
   siguiente. */
const yaLlegoAAlguno = new Set();
for (const k of hechos) { const i = k.indexOf('|'); if (i > 0) yaLlegoAAlguno.add(k.slice(0, i)); }

let enviados = 0, fallidos = 0, procesados = 0, repetidas = 0, ahorrados = 0;

// Lo que se va entregando en esta pasada. Se escribe en disco después de CADA
// entrega, no al final: si esto se corta por la mitad, lo que ya salió queda
// anotado igual y no se vuelve a mandar.
const mandados = [];
const guardarAhora = () => {
  if (!AHORA) return;
  fs.writeFileSync(AHORA, JSON.stringify({ enviados: mandados, muertos: [...muertosNuevos] }, null, 1) + '\n');
};
const apuntar = (clave) => { hechos.add(clave); mandados.push(clave); guardarAhora(); };

for (const n of candidatos) {
  const todas = subs.filter((s) => s.person === n.to && s.sub && !muertos.has(s.id));
  const porAparato = unaPorAparato(todas);
  if (!porAparato.length) {
    // No hay dónde entregarlo. Se da por terminado para no repetir este mismo
    // aviso en cada pasada durante tres días.
    console.log(`Aviso para ${n.to}: no tiene ningún celular con notificaciones activas.`);
    apuntar(n.id);
    continue;
  }
  /* UN APARATO RECIÉN INSCRITO NO RECIBE LA COLA DE LOS DÍAS ANTERIORES.
     El 30 de diciembre Javi reinstaló la app en su iPhone a las 11:23 y
     veintidós segundos después le cayeron de golpe los 64 avisos de los tres
     días previos, incluido uno de Maca del 28. Pasaba porque lo entregado se
     anota por par aviso|suscripción, y para una suscripción nueva no hay
     ninguna anotación: todo parecía sin entregar.
     La excepción importa: si el aviso no le llegó a NINGÚN aparato suyo,
     entonces sí está pendiente de verdad y el aparato nuevo tiene que
     recibirlo. Es el caso de lo que queda esperando de la noche.
     Lo de antes no se saltea y ya: se anota como entregado. Si solo se
     salteara, cada pasada de los tres días siguientes volvería a mirarlo y a
     informar lo mismo. Anotándolo, se resuelve una vez y se acabó. */
  const alDia = [], deAntes = [];
  for (const s of porAparato) {
    const masNuevaQueElAviso = s.createdAt && n.createdAt && String(s.createdAt) > String(n.createdAt);
    (masNuevaQueElAviso && yaLlegoAAlguno.has(n.id) ? deAntes : alDia).push(s);
  }
  for (const s of deAntes) {
    if (yaLoTiene(n.id, s.id)) continue;
    apuntar(n.id + '|' + s.id);     // se da por entregado sin mandarlo
    ahorrados++;
  }

  const vivas = alDia;
  const faltan = vivas.filter((s) => !yaLoTiene(n.id, s.id));
  if (!faltan.length) continue;        // todos sus aparatos ya lo tienen
  if (puedeEsperar(n)) { esperan.push(n); continue; }   // de noche: sale en la mañana
  /* Se cuenta acá y no más arriba: lo que interesa es lo que ESTA pasada habría
     mandado de más, no cuántas suscripciones repetidas hay dando vueltas.
     Contándolo antes, el número salía inflado con avisos viejos que ya estaban
     entregados y que no se iban a tocar igual. */
  repetidas += todas.filter((s) => !vivas.includes(s) && !yaLoTiene(n.id, s.id)).length;
  procesados++;

  const carga = JSON.stringify({
    title: n.title || 'Cronograma',
    body: n.body || n.text || '',
    url: n.url || './',
    postId: n.postId || null,
    urgente: !!n.urgente,
    // los avisos de una misma pieza se reemplazan entre sí; los zumbidos no, cada uno suena
    tag: n.urgente ? 'zumbido-' + n.id : (n.postId ? 'post-' + n.postId : undefined)
  });
  /* Con qué prioridad lo entrega Apple. Antes solo el zumbido iba en alta y el
     resto salía sin opciones, o sea en prioridad normal: iOS la guarda y la
     entrega cuando le acomoda. El 23 de diciembre eso hizo que el aviso de la
     pieza de Navidad le llegara a Maca a la mañana siguiente, 16 horas después
     de que se subió y a poco de publicar.

     Acá todos los avisos son de trabajo con fecha y son pocos (del orden de diez
     al día), así que van todos en alta y se entregan al tiro. Lo que sí cambia es
     cuánto esperan si el teléfono está apagado: un zumbido no sirve una hora
     después, mientras que lo demás sigue sirviendo los mismos días que este
     envío reintenta. */
  const opciones = { urgency: 'high', TTL: n.urgente ? 3600 : DIAS * 86400 };

  for (const s of faltan) {
    try {
      await webpush.sendNotification(s.sub, carga, opciones);
      enviados++;
      apuntar(n.id + '|' + s.id);      // este aparato ya lo tiene: no se le repite
    } catch (e) {
      const codigo = e.statusCode || 0;
      if (codigo === 404 || codigo === 410) {
        // la suscripción ya no existe: insistir no sirve de nada
        muertos.add(s.id); muertosNuevos.add(s.id);
        apuntar(n.id + '|' + s.id);
        console.log('Suscripción vencida de', n.to, '— se borrará de la lista');
      } else {
        // Fallo que puede ser pasajero. NO se apunta, así que la pasada
        // siguiente lo reintenta, y solo en este aparato: los que ya lo
        // recibieron no lo reciben de nuevo.
        fallidos++;
        console.log('No se pudo enviar a', n.to, codigo || e.message, '— se reintenta en la pasada siguiente');
      }
    }
  }
}

if (esperan.length) {
  const f = franja(E && E.cfg);
  const h = horaEnChile(new Date());
  console.log(`Son las ${String(h.hora).padStart(2, '0')}:${String(h.minuto).padStart(2, '0')} en Chile, fuera del horario de avisos (${f ? f.texto : '?'}): ${esperan.length} aviso${esperan.length === 1 ? '' : 's'} espera${esperan.length === 1 ? '' : 'n'} a la mañana. No se anotan, así que la pasada siguiente los reintenta sola.`);
  for (const n of esperan) console.log(`   · para ${n.to}: ${String(n.body || n.text || '').replace(/\s+/g, ' ').slice(0, 60)}`);
}

const lista = [...hechos].slice(-MAX_REGISTRO);
fs.writeFileSync(REGISTRO, JSON.stringify({ enviados: lista, muertos: [...muertos].slice(-200) }, null, 1) + '\n');
console.log(`Avisos procesados: ${procesados} · notificaciones enviadas: ${enviados} · fallidas: ${fallidos} · suscripciones vencidas: ${muertos.size}`);
if (ahorrados) console.log(`Se dieron por entregados ${ahorrados} aviso${ahorrados === 1 ? '' : 's'} viejo${ahorrados === 1 ? '' : 's'} a un aparato que se inscribió después: no se le manda la cola de los días anteriores, solo lo que pase de ahora en adelante.`);
if (repetidas) console.log(`Se saltaron ${repetidas} entrega${repetidas === 1 ? '' : 's'} a un aparato que ya tenía otra suscripción más nueva: así no llega el mismo aviso dos veces al mismo teléfono.`);

const h = horaEnChile(new Date());
const reloj = `${String(h.hora).padStart(2, '0')}:${String(h.minuto).padStart(2, '0')}`;
const partes = [];
if (enviados) partes.push(`**${enviados}** notificación${enviados === 1 ? '' : 'es'} enviada${enviados === 1 ? '' : 's'}`);
if (esperan.length) partes.push(`**${esperan.length}** esperando a la mañana`);
if (fallidos) partes.push(fallidos === 1 ? '1 falló, se reintenta' : `${fallidos} fallaron, se reintentan`);
resumen(`Son las ${reloj} en Chile. ${partes.length ? partes.join(' · ') : 'No había nada que mandar.'}`);
