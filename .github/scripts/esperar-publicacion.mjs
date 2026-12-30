/* Dormir hasta cinco minutos después de la próxima pieza programada.
   ================================================================
   El reloj de GitHub en este repositorio llega tarde —medido: las corridas
   diarias caen entre 6 y 11 horas después de la hora pedida—, así que pedirle
   que despierte a las 20:05 no sirve de nada. Lo que sí funciona, y está
   probado en producción con la franja de la mañana, es al revés: que la
   corrida arranque cuando sea, mire el reloj y se quede esperando el momento
   exacto. El 30 de diciembre una corrida durmió 106 minutos y soltó los avisos
   a las 08:00:06, seis segundos tarde.

   Acá se hace lo mismo con la hora de cada pieza. Se busca la próxima que
   tenga que publicarse, y si cae dentro del tope se duerme hasta su hora más
   el margen. Si ya hay alguna vencida, no se espera nada: se revisa al tiro.

   El tope existe por el límite de GitHub: un trabajo no puede durar más de seis
   horas. Por eso se deja en cinco, con holgura para lo que viene después. */

import fs from 'node:fs';
import path from 'node:path';
import { momentoEnChile } from './revisar-publicacion.mjs';

const MARGEN = Number(process.env.MARGEN_MIN || 5);
const TOPE = Number(process.env.TOPE_ESPERA_MIN || 300);
const TOPE_DIAS = Number(process.env.TOPE_DIAS || 2);

const salir = (seguir, porque) => {
  console.log(porque);
  if (process.env.GITHUB_OUTPUT) {
    try { fs.appendFileSync(process.env.GITHUB_OUTPUT, `seguir=${seguir ? 'true' : 'false'}\n`); } catch (e) {}
  }
  process.exit(0);
};

const reloj = (d) => new Intl.DateTimeFormat('es-CL', {
  timeZone: 'America/Santiago', hour12: false, hour: '2-digit', minute: '2-digit'
}).format(d);

let db;
try {
  db = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'datos', 'contenido.json'), 'utf8'));
} catch (e) {
  salir(true, `No se pudieron leer los datos (${e.message}): se revisa igual, que decida el revisor.`);
}

const ahora = Date.now();
const pendientes = (db.posts || [])
  .filter((p) => p.status === 'programado' && (p.platforms || []).includes('instagram'))
  .map((p) => ({ p, m: momentoEnChile(p.date, p.time) }))
  .filter((x) => x.m)
  .map((x) => ({ ...x, revisar: x.m.getTime() + MARGEN * 60000 }));

const vencidas = pendientes.filter((x) => x.revisar <= ahora && ahora - x.m.getTime() <= TOPE_DIAS * 86400000);
if (vencidas.length) {
  salir(true, `Hay ${vencidas.length} pieza${vencidas.length === 1 ? '' : 's'} cuya hora ya pasó: se revisa al tiro, sin esperar.`);
}

const porVenir = pendientes.filter((x) => x.revisar > ahora).sort((a, b) => a.revisar - b.revisar)[0];
if (!porVenir) salir(false, 'No hay ninguna pieza de Instagram programada por delante: no hay nada que esperar ni que revisar.');

const faltan = Math.round((porVenir.revisar - ahora) / 60000);
const aLas = `${porVenir.p.date} a las ${porVenir.p.time}`;
if (faltan > TOPE) {
  salir(false, `La próxima es «${porVenir.p.title}», el ${aLas}, y faltan ${Math.floor(faltan / 60)} h ${faltan % 60} min: es demasiado para quedarse esperando. De esto se encarga otra pasada.`);
}

console.log(`Son las ${reloj(new Date())} en Chile. La próxima es «${porVenir.p.title}», programada para el ${aLas}.`);
console.log(`Se espera acá ${faltan} minuto${faltan === 1 ? '' : 's'} y se revisa a las ${reloj(new Date(porVenir.revisar))}, ${MARGEN} minutos después de su hora.`);
await new Promise((r) => setTimeout(r, (porVenir.revisar - Date.now()) + 5000));
salir(true, `Ya son las ${reloj(new Date())}: toca revisar si «${porVenir.p.title}» salió.`);
