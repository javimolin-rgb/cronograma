/* ============================================================
   Desde qué versión tiene que comparar el rescate.

   Cada corrida comparaba con el guardado justo anterior. El problema:
   cuando llegan guardados seguidos —y llegan, la app guarda a cada
   rato— GitHub deja UNA sola corrida en espera y cancela las demás.
   Una corrida cancelada no compara nada, y como la siguiente mira
   solo su propio guardado contra el anterior, lo que se cayó en los
   guardados del medio no lo revisa nadie nunca.

   El 28 de diciembre se cancelaron nueve corridas seguidas: nueve
   guardados sin revisar. De 65 corridas, 29 canceladas.

   Así que en vez del guardado anterior, se compara con el último que
   SÍ se alcanzó a revisar, que es el de la última corrida que terminó
   bien. Eso lo sabe GitHub, así que no hace falta guardar nada en el
   repositorio.

   Con dos topes, porque una ventana muy larga se vuelve peligrosa: los
   movimientos del historial se guardan aparte a los 10 días, y el
   rescate de textos justamente se apoya en ellos para saber si alguien
   borró algo a propósito. Por eso 72 horas, que caben de sobra dentro de
   esos 10 días y aguantan un fin de semana con GitHub lento.

   Si la última corrida buena queda MÁS atrás que los topes, no se
   abandona: se compara con el guardado más viejo que todavía cabe dentro
   de ellos. Rendirse y volver al guardado anterior dejaría sin revisar
   justo el rato en que la red estuvo caída, que es cuando más falta
   hace. Al guardado anterior se vuelve solo cuando no hay nada mejor:
   si la API no contesta, si no hay ninguna corrida buena previa o si lo
   que contesta no sirve.

   Imprime la versión con la que comparar. Lo usa .github/workflows/rescate.yml.
   ============================================================ */
import { execFileSync } from 'node:child_process';

const MAX_HORAS = 72;      // no mirar más atrás que esto
const MAX_GUARDADOS = 400; // ni más guardados que esto

const POR_DEFECTO = 'HEAD~1';
const salir = (ref, porque) => { console.error(porque); console.log(ref); process.exit(0); };

// stdio 'pipe' también para los errores: si no, un "fatal: ..." de git sale en el
// registro del flujo y parece que algo se rompió cuando en realidad es una
// comprobación que dio que no.
const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 24, stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8').trim();
const gitOk = (...args) => { try { git(...args); return true; } catch { return false; } };

const { GITHUB_REPOSITORY, GITHUB_TOKEN, GITHUB_RUN_ID } = process.env;
// el nombre del archivo del flujo sirve de identificador y no cambia al renombrarlo
const FLUJO = process.env.FLUJO || 'rescate.yml';

if (!GITHUB_REPOSITORY || !GITHUB_TOKEN) salir(POR_DEFECTO, 'Sin acceso a la API de GitHub: se compara con el guardado anterior.');

let sha = '';
try {
  const r = await fetch(
    `https://api.github.com/repos/${GITHUB_REPOSITORY}/actions/workflows/${FLUJO}/runs?status=success&per_page=1`,
    { headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' } });
  if (!r.ok) salir(POR_DEFECTO, `La API contestó ${r.status}: se compara con el guardado anterior.`);
  const j = await r.json();
  const run = (j.workflow_runs || [])[0];
  if (!run) salir(POR_DEFECTO, 'No hay ninguna corrida anterior que haya terminado bien: se compara con el guardado anterior.');
  if (String(run.id) === String(GITHUB_RUN_ID)) salir(POR_DEFECTO, 'La última corrida buena es esta misma: se compara con el guardado anterior.');
  sha = String(run.head_sha || '');
} catch (e) {
  salir(POR_DEFECTO, 'No se pudo preguntar a la API: se compara con el guardado anterior. ' + (e.message || e));
}

if (!/^[0-9a-f]{40}$/.test(sha)) salir(POR_DEFECTO, 'La API no dio un guardado válido: se compara con el guardado anterior.');
// tiene que estar en la historia que se trajo, y por detrás de donde estamos
if (!gitOk('cat-file', '-e', sha + '^{commit}')) salir(POR_DEFECTO, `El guardado ${sha.slice(0, 7)} no está en la historia que se trajo: se compara con el anterior.`);
if (git('rev-parse', 'HEAD') === sha) salir(POR_DEFECTO, 'La última corrida buena revisó este mismo guardado: se compara con el anterior.');
if (!gitOk('merge-base', '--is-ancestor', sha, 'HEAD')) salir(POR_DEFECTO, `El guardado ${sha.slice(0, 7)} no está por detrás de este: se compara con el anterior.`);

const cuantos = Number(git('rev-list', '--count', sha + '..HEAD'));
if (!(cuantos > 0)) salir(POR_DEFECTO, 'No hay guardados nuevos desde la última corrida buena: se compara con el anterior.');
const horas = (Date.now() / 1000 - Number(git('log', '-1', '--format=%ct', sha))) / 3600;

/* Dentro de los topes se usa tal cual. Fuera, se usa lo más atrás que los topes
   permiten, que es mejor que rendirse: así el rato en que la red estuvo caída
   igual se revisa, aunque sea en parte. */
if (cuantos <= MAX_GUARDADOS && horas >= 0 && horas <= MAX_HORAS) {
  console.error(`Quedaron ${cuantos} guardado${cuantos === 1 ? '' : 's'} sin revisar (${horas.toFixed(1)} h): se compara con ${sha.slice(0, 7)}.`);
  console.log(sha);
  process.exit(0);
}

const desde = new Date(Date.now() - MAX_HORAS * 3600 * 1000).toISOString();
let tope = '';
try {
  // el guardado más viejo que cabe: ni más allá de las horas ni de la cuenta
  const porFecha = git('rev-list', '--max-count=' + (MAX_GUARDADOS + 1), '--since=' + desde, 'HEAD').split('\n').filter(Boolean);
  tope = porFecha.length ? porFecha[porFecha.length - 1] : '';
  if (tope && git('rev-parse', 'HEAD') === tope) tope = '';          // es este mismo
  if (tope && !gitOk('merge-base', '--is-ancestor', tope, 'HEAD')) tope = '';
} catch (e) { tope = ''; }

if (!tope) salir(POR_DEFECTO, `La última corrida buena fue hace ${horas.toFixed(1)} h y ${cuantos} guardados, fuera de los topes, y no se pudo acotar: se compara con el anterior.`);
console.error(`La última corrida buena fue hace ${horas.toFixed(1)} h y ${cuantos} guardados, fuera de los topes de ${MAX_HORAS} h y ${MAX_GUARDADOS}: se compara con lo más atrás que cabe, ${tope.slice(0, 7)}.`);
console.log(tope);
