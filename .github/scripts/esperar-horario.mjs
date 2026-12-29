/* Espera hasta que abra el horario de avisos, y recién ahí deja pasar.

   Por qué hace falta: el programador de GitHub en este repositorio no entrega a
   la hora. Los cron diarios salen todos los días pero entre 6 y 11 horas tarde,
   y los de una vez por hora casi nunca salen aunque cuando salen son puntuales.
   O sea que una pasada puede caer a cualquier hora de la madrugada.

   Antes, una pasada que caía antes de las 8 no hacía nada y se perdía; había que
   esperar a la siguiente, que podía no llegar nunca. Ahora, si falta poco para
   que abra, se queda esperando y manda en el minuto exacto. Si falta demasiado
   se va, porque dejar una máquina dormida medio día no corresponde (y GitHub
   corta el trabajo a las 6 horas de todos modos).

   Esto no manda nada: solo dice si hay que mandar. Lo escribe en seguir=sí/no,
   que es lo que mira el flujo para decidir si llama al envío. */
import fs from 'node:fs';
import { equipo, franja, sueneAhora, horaEnChile, comoHora } from './equipo.mjs';

const TOPE = Number(process.env.TOPE_ESPERA_MIN || 180);   // minutos que se acepta esperar

const reloj = () => {
  const h = horaEnChile(new Date());
  return `${String(h.hora).padStart(2, '0')}:${String(h.minuto).padStart(2, '0')}`;
};
const salir = (seguir, porque) => {
  console.log(porque);
  if (process.env.GITHUB_OUTPUT) {
    try { fs.appendFileSync(process.env.GITHUB_OUTPUT, `seguir=${seguir ? 'true' : 'false'}\n`); } catch (e) { /* nada */ }
  }
  process.exit(0);
};

const E = equipo();
const cfg = E && E.cfg;
const f = franja(cfg);
if (!f) salir(true, 'No hay franja de horario configurada: se manda al tiro.');

if (sueneAhora(cfg, new Date())) salir(true, `Son las ${reloj()} en Chile, dentro del horario (${f.texto}): se manda al tiro.`);

const h = horaEnChile(new Date());
const faltan = ((f.desde - (h.hora * 60 + h.minuto)) + 1440) % 1440;
if (faltan > TOPE) {
  salir(false, `Son las ${reloj()} en Chile y faltan ${Math.floor(faltan / 60)} h ${faltan % 60} min para las ${comoHora(f.desde)}: es demasiado para quedarse esperando. De esto se encarga otra pasada.`);
}

console.log(`Son las ${reloj()} en Chile. Faltan ${faltan} minuto${faltan === 1 ? '' : 's'} para las ${comoHora(f.desde)}: se espera acá y se manda en punto.`);
await new Promise((r) => setTimeout(r, faltan * 60000 + 5000));

/* Se vuelve a preguntar en vez de darlo por hecho: puede ser sábado con el fin
   de semana apagado, o alguien pudo cambiar la franja mientras esto dormía. */
if (sueneAhora(cfg, new Date())) salir(true, `Ya son las ${reloj()} en Chile: abrió el horario, se manda.`);
salir(false, `Son las ${reloj()} y el horario sigue cerrado: no se manda.`);
