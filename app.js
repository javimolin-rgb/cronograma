/* Cronograma de contenido — interfaz y lógica */
(() => {
'use strict';
const CFG = window.CRONO_CONFIG;
const P = CFG.PEOPLE, STATUSES = CFG.STATUSES, PLATFORMS = CFG.PLATFORMS, FORMATS = CFG.FORMATS;

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => window.Store.uid();
const nowISO = () => new Date().toISOString();
const clone = (o) => JSON.parse(JSON.stringify(o));
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parseYmd(a) - parseYmd(b)) / 864e5);
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const fmtShort = (s) => { const d = parseYmd(s); return `${d.getDate()} ${MS[d.getMonth()]}`; };
const fmtLong = (s) => { const d = parseYmd(s); return `${DAYS[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const daysSince = (iso) => Math.floor((Date.now() - new Date(iso)) / 864e5);
function ago(iso) {
  const m = Math.round((Date.now() - new Date(iso)) / 6e4);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  if (d < 7) return `hace ${d} d`;
  return fmtShort(ymd(new Date(iso)));
}
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const byId = (arr, id) => arr.find((x) => x.id === id);
const person = (id) => byId(P, id) || { id, name: id || '—', color: '#999' };
const statusOf = (id) => byId(STATUSES, id) || STATUSES[0];
const platOf = (id) => byId(PLATFORMS, id) || { id, name: id, short: '?', color: '#888' };
const formatName = (id) => (byId(FORMATS, id) || { name: id }).name;
const descBy = (k) => (a, b) => (a[k] < b[k] ? 1 : -1);

/* ---------- archivos, versiones y descargas ---------- */
const slugify = (s, f) => window.Store.slug(s, f);
const VER_RE = /[ _.-]*(?:v|ver|versi[oó]n)\s*0*(\d+)\s*$/i;
function splitName(name) {
  const n = String(name || 'archivo');
  const i = n.lastIndexOf('.');
  let base = i > 0 ? n.slice(0, i) : n;
  const ext = i > 0 ? n.slice(i + 1).toLowerCase() : '';
  let version = 0;
  const m = base.match(VER_RE);
  if (m) { version = parseInt(m[1], 10); base = base.slice(0, m.index); }
  base = base.replace(/[ _-]*(final|definitiv[oa]|ok)\s*$/i, '');
  return { base: slugify(base, 'archivo'), label: base.trim() || n, ext, version };
}
// La copia local de un archivo recién subido vive solo en este equipo (nunca se guarda: en otro teléfono no abre)
const LOCAL = new Map();
function archivoSubido(obj) {
  if (obj.blobUrl) { LOCAL.set(obj.id, obj.blobUrl); delete obj.blobUrl; }
  return obj;
}
const fileSrc = (f) => LOCAL.get(f.id) || f.url || '';
/* Un mismo archivo tiene dos direcciones, y para VERLO no sirve cualquiera:
   · la del repositorio (raw.githubusercontent.com), que es la que guarda la pieza:
     aparece apenas se sube, pero GitHub la entrega como «application/octet-stream».
     Safari (iPhone y iPad) no reproduce un video con ese tipo: deja el recuadro en
     negro con el ▶ tachado, igual que si no hubiera internet.
   · la de esta misma página (GitHub Pages), que entrega «video/mp4» y admite pedir el
     video por tramos, que es lo que el iPhone necesita. Tarda unos minutos en
     publicarse después de subir el archivo.
   Por eso: para mostrar se usa la de esta página y, si todavía no está publicada, se
   reintenta sola con la del repositorio (el `addEventListener('error')` de más abajo). */
const enLaWeb = () => location.protocol === 'http:' || location.protocol === 'https:';
/* Lo que se mudó al repositorio de archivo (ver mudanza.yml) lleva en `externo` el
   nombre de ese repositorio. Si ese repositorio publica su sitio, de ahí sale con el
   tipo correcto y el iPhone lo reproduce; si no lo publica, esta dirección no responde
   y se usa sola la del repositorio, que es la que ya venía guardada. */
const REPO_RE = /^([\w.-]+)\/([\w.-]+)$/;
function basePagina(f) {
  if (!f.externo) return document.baseURI;
  const m = REPO_RE.exec(String(f.externo));
  return m ? `https://${m[1].toLowerCase()}.github.io/${m[2]}/` : '';   // vacío: es un enlace de fuera
}
function srcPagina(f) {
  if (!f || !f.path || !enLaWeb()) return '';
  const base = basePagina(f);
  if (!base) return '';
  try { return new URL(f.path.split('/').map(encodeURIComponent).join('/'), base).href; } catch (e) { return ''; }
}
const mediaSrc = (f) => LOCAL.get(f.id) || srcPagina(f) || f.url || '';
/* El src= de una etiqueta <img>/<video>/<audio>, con la otra dirección de repuesto. */
function srcAttrs(f, hash) {
  const a = mediaSrc(f), b = fileSrc(f);
  return `src="${esc(a + (hash || ''))}"` + (b && b !== a ? ` data-otra="${esc(b + (hash || ''))}"` : '');
}
const extOf = (f) => (splitName(f.name).ext || (f.path || '').split('.').pop() || '').toLowerCase();
const isImg = (f) => (f.type || '').startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg'].includes(extOf(f));
const isVideo = (f) => (f.type || '').startsWith('video/') || ['mp4', 'mov', 'webm', 'm4v'].includes(extOf(f));
const isPdf = (f) => (f.type || '') === 'application/pdf' || extOf(f) === 'pdf';
// Audios: por el tipo o por la extensión (el teléfono a veces entrega el archivo sin tipo)
const AUDIO_EXT = ['mp3', 'm4a', 'aac', 'wav', 'ogg', 'oga', 'opus', 'weba', 'flac', 'aif', 'aiff', 'amr', 'wma', 'caf', 'mid', 'midi'];
const isAudio = (f) => (f.type || '').startsWith('audio/') || AUDIO_EXT.includes(extOf(f));
const esAudio = isAudio;   // los dos nombres se usan en la app
function prettySize(n) {
  if (!n && n !== 0) return '';
  if (n < 1024) return n + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  return (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB';
}
// Archivos de una pieza, ya ordenados y con su número de versión
function filesOf(p) {
  const groups = {};
  (p.files || []).forEach((f) => {
    const info = splitName(f.name);
    const base = f.base || info.base;
    (groups[base] = groups[base] || []).push(Object.assign({}, f, { base, version: f.version || info.version || 1, postId: p.id }));
  });
  Object.values(groups).forEach((g) => g.sort((a, b) => (b.version - a.version) || String(b.at || '').localeCompare(String(a.at || ''))));
  return groups;
}
/* En un carrusel el orden es el contenido: la lámina 1 va primero. Cuando se ordena a
   mano, cada archivo guarda su número (`orden`) y ese orden manda en todas partes —el
   carrusel del feed, la pieza, Entregas y el zip—. Si nadie lo ordenó, se usa el de
   siempre: por tandas de subida, lo último primero. */
const ordenados = (arr) => (arr.some((f) => Number.isFinite(f.orden))
  ? arr.slice().sort((x, y) => (Number.isFinite(x.orden) ? x.orden : 1e9) - (Number.isFinite(y.orden) ? y.orden : 1e9))
  : null);
function pieceFiles(p, lastOnly) {
  const g = filesOf(p);
  const out = [];
  Object.keys(g).sort().forEach((k) => { (lastOnly ? g[k].slice(0, 1) : g[k]).forEach((f) => out.push(Object.assign({}, f, { versions: g[k].length }))); });
  return ordenados(out) || tandas(out).flatMap((t) => t.files);
}
// ¿Esta pieza tiene un orden puesto a mano?
const tieneOrden = (p) => (p.files || []).some((f) => Number.isFinite(f.orden));
/* Material de apoyo: una foto de referencia, una captura, el render que mandó el cliente.
   Vive en la pieza y se puede nombrar en un comentario o bajar, pero NO es una lámina
   del carrusel, así que no sale ni en el feed ni en lo que se publica. */
const esApoyo = (f) => !!(f && f.extra);
const laminas = (p) => pieceFiles(p, true).filter((f) => !esApoyo(f));
const apoyoDe = (p) => pieceFiles(p, true).filter(esApoyo);
/* El número que trae el nombre: 01-portada, 2. algo, (3) algo… Es lo que ordena un
   carrusel exportado de Canva o Figma, y vale más que la hora a la que se subió. */
function numeroDeNombre(nombre) {
  const m = String(nombre || '').match(/^\s*[([]?\s*(\d{1,3})\s*[)\].\-_ ]/);
  return m ? parseInt(m[1], 10) : null;
}
// ¿Esta lista viene numerada en los nombres? (al menos dos, y sin repetirse)
function numerada(arr) {
  const ns = arr.map((f) => numeroDeNombre(f.name));
  const buenos = ns.filter((x) => x != null);
  return buenos.length >= 2 && buenos.length === arr.length && new Set(buenos).size === buenos.length;
}
/* Lo que acaba de subirse se acomoda solo: si los nombres vienen numerados, manda ese
   número; si no, el orden en que se eligieron. Y va DETRÁS de lo que ya estaba, no
   delante, que es lo que hacía que una foto suelta se pusiera de portada. */
function acomodarSubidos(d, nuevos) {
  if (!nuevos.length) return;
  const previos = (d.files || []).filter((f) => !nuevos.some((x) => x.id === f.id));
  const orden = numerada(nuevos)
    ? nuevos.slice().sort((x, y) => numeroDeNombre(x.name) - numeroDeNombre(y.name))
    : nuevos.slice();
  // si la pieza ya tenía un orden, estos se suman al final; si no, se numera todo
  const base = previos.length ? archivosEditor({ files: previos }).todos : [];
  fijarOrden(d, base.concat(orden));
}
/* Deja los números de orden como 0,1,2… siguiendo la lista que se le pasa.
   Se escriben sobre los archivos de verdad de la pieza, no sobre las copias. */
function fijarOrden(d, lista) {
  lista.forEach((f, i) => { const real = (d.files || []).find((x) => x.id === f.id); if (real) real.orden = i; });
  // las versiones viejas quedan detrás, cada una con su número, sin empatar entre ellas
  let n = lista.length;
  (d.files || []).forEach((f) => { if (!lista.some((x) => x.id === f.id)) f.orden = ++n + 1000; });
}
/* Tandas: lo que se subió de una vez queda junto (entre una tanda y la siguiente pasa al menos media hora).
   La tanda más nueva va primero; dentro de cada tanda, en el orden en que se subieron. */
const HUECO_TANDA = 30 * 60 * 1000;
function tandas(files) {
  const hora = (f) => Date.parse(f.at || '') || 0;
  const orden = files.slice().sort((a, b) => hora(a) - hora(b) || String(a.name || '').localeCompare(String(b.name || ''), 'es', { numeric: true }));
  const out = [];
  orden.forEach((f) => {
    const t = hora(f), ult = out[out.length - 1];
    if (ult && t && ult.fin && t - ult.fin <= HUECO_TANDA) { ult.files.push(f); ult.fin = t; }
    else out.push({ files: [f], ini: t, fin: t });
  });
  return out.reverse();
}
function tandaLabel(t) {
  const n = `${t.files.length} archivo${t.files.length === 1 ? '' : 's'}`;
  if (!t.ini) return n;
  const d = new Date(t.ini);
  return `${cap(fmtShort(ymd(d)))}, ${pad(d.getHours())}:${pad(d.getMinutes())} · ${n}`;
}
const findFile = (fid) => {
  for (const p of S.db.posts) { const f = (p.files || []).find((x) => x.id === fid); if (f) return { post: p, file: f }; }
  // uno recién subido todavía no está guardado en la pieza: se mira el borrador abierto
  if (typeof ED !== 'undefined' && ED && ED.d) {
    const f = (ED.d.files || []).find((x) => x.id === fid);
    if (f) return { post: ED.d, file: f };
  }
  return null;
};
const projectName = (p) => (p.campaign || '').trim() || 'Sin proyecto';
function projects(lastOnly) {
  const map = new Map();
  filtered(true).forEach((p) => {
    const files = pieceFiles(p, lastOnly);
    const k = projectName(p);
    if (!map.has(k)) map.set(k, { name: k, posts: [], files: 0, size: 0 });
    const g = map.get(k);
    g.posts.push({ post: p, files });
    g.files += files.length;
    g.size += files.reduce((a, f) => a + (f.size || 0), 0);
  });
  const arr = [...map.values()];
  arr.forEach((g) => g.posts.sort((a, b) => String(b.post.date || b.post.createdAt || '').localeCompare(String(a.post.date || a.post.createdAt || ''))));
  return arr.sort((a, b) => b.files - a.files || a.name.localeCompare(b.name));
}
async function fetchFile(f) {
  if (f.blob) return f.blob; // contenido armado aquí mismo, no hay que ir a buscarlo
  const tries = [fileSrc(f), srcPagina(f)];   // la guardada y la del sitio publicado (de aquí o del archivo)
  for (const u of tries) {
    if (!u) continue;
    try {
      const r = await fetch(u, { cache: 'no-store' });
      if (r.ok) return await r.blob();
    } catch (e) { /* probamos la siguiente */ }
  }
  throw new Error('no se pudo descargar ' + f.name);
}
async function downloadOne(f) {
  try {
    toast('Descargando ' + f.name + '…', 8000);
    window.Zip.save(await fetchFile(f), f.name);
    toast('Listo');
  } catch (e) { toast('No se pudo descargar: ' + (e.message || e), 4000); }
}
async function downloadZip(entries, zipName) {
  if (!entries.length) { toast('No hay archivos para descargar'); return; }
  try {
    const parts = [];
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      toast(`Preparando ${i + 1} de ${entries.length}…`, 15000);
      parts.push({ name: e.name, blob: await fetchFile(e.file), date: e.file.at ? new Date(e.file.at) : new Date() });
    }
    const blob = await window.Zip.make(parts);
    window.Zip.save(blob, zipName.replace(/[\\/:*?"<>|]+/g, '-') + '.zip');
    toast(`${parts.length} archivo${parts.length === 1 ? '' : 's'} · ${prettySize(blob.size)}`);
  } catch (e) { toast('No se pudo armar el zip: ' + (e.message || e), 4000); }
}

const IC = {
  calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  board: '<rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="11" rx="2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  bell: '<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/>',
  bellOff: '<path d="M13.7 21a2 2 0 01-3.4 0M18.6 13A17 17 0 0118 8M6.3 6.3A6 6 0 006 8c0 7-3 9-3 9h14M18 8a6 6 0 00-9.3-5M1 1l22 22"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0014 0M12 17v5M8 22h8"/>',
  share: '<path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13"/>',
  refresh: '<path d="M20.5 12a8.5 8.5 0 11-2.6-6.1M20.8 3.4v5.2h-5.2"/>',
  marca: '<path d="M12 3.2l2.5 5.4 5.9.8-4.3 4.1 1.1 5.9-5.2-2.9-5.2 2.9 1.1-5.9L3.6 9.4l5.9-.8z"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="16" r="2.6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  paperclip: '<path d="M21 11l-9 9a5 5 0 01-7-7l9-9a3 3 0 014 4l-9 9a1 1 0 01-2-2l8-8"/>',
  link: '<path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
  feed: '<rect x="3" y="3" width="18" height="12" rx="2"/><path d="M3 19h18M3 22h12"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  left: '<path d="M15 18l-6-6 6-6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  right: '<path d="M9 18l6-6-6-6"/>',
  msg: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M17 6l3 3M14 9l3 3"/>',
  cloud: '<path d="M20 17.6A4.5 4.5 0 0017.5 9h-1.3A7 7 0 103 15.9"/><path d="M12 12v9M8.5 16.5L12 13l3.5 3.5"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M3 15h18M9 9.5V20"/>',
  camera: '<path d="M3 8a2 2 0 012-2h2.2l1.3-2h7l1.3 2H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="12.5" r="3.4"/>',
  archive: '<rect x="2.5" y="3.5" width="19" height="5" rx="1.5"/><path d="M4.5 8.5V19a1.5 1.5 0 001.5 1.5h12a1.5 1.5 0 001.5-1.5V8.5M10 12h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  zap: '<path d="M13 2L4.5 13.5H11l-1 8.5 8.5-11.5H12z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>'
};
// Marca: un calendario con la división en T de Neorigen
const marca = () => '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M18 27 H82 V80 H18 Z"/><path d="M18 42 H82"/><path d="M47 42 V80"/><path d="M33 18 V33"/><path d="M67 18 V33"/></svg>';
const ic = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ---------- apariencia y secciones (cada uno en su teléfono) ---------- */
const UI_KEY = 'crono_ui_v1';
const UI = Object.assign({ tema: 'auto', escala: 1, oculto: [] }, (() => {
  try { return JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch (e) { return {}; }
})());
const TEMAS = [['auto', 'Según el sistema'], ['light', 'Claro'], ['dark', 'Oscuro']];
const ESCALAS = [[0.9, 'Chica'], [1, 'Normal'], [1.15, 'Grande'], [1.3, 'Más grande']];
const SECCIONES = [['feed', 'Feed'], ['calendar', 'Calendario'], ['list', 'Piezas'], ['marca', 'Marca'], ['dash', 'Panel']];
/* Entregas ya no es una pestaña de abajo: se abre con un botón dentro del Panel.
   Sigue siendo una vista completa, con su botón para volver. */
const SUBVISTAS = ['files'];
// Dentro de Piezas se cambia entre la agenda (por fecha) y el tablero (por estado)
const PIEZAS_VISTAS = [['agenda', 'Agenda', 'list'], ['tablero', 'Tablero', 'board']];
// Dentro de Calendario: el mes de siempre, la carta Gantt y la línea que baja
const CAL_VISTAS = [['mes', 'Mes', 'calendar'], ['gantt', 'Gantt', 'chart'], ['linea', 'Línea', 'list'], ['detalle', 'Detalle', 'table']];
/* En la carta Gantt, qué va en la columna de la izquierda (el eje de abajo siempre son los días).
   Con “Pieza” hay una línea por pieza; con las demás, cada línea junta todas sus piezas. */
const GANTT_EJES = [['pieza', 'Pieza'], ['campana', 'Campaña'], ['estado', 'Estado'], ['persona', 'Persona']];
function guardarUI() { try { localStorage.setItem(UI_KEY, JSON.stringify(UI)); } catch (e) { /* sin espacio */ } }
function aplicarUI() {
  const r = document.documentElement;
  if (UI.tema === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', UI.tema);
  r.style.setProperty('--escala', String(UI.escala || 1));
  const color = getComputedStyle(r).getPropertyValue('--bg').trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && color) meta.setAttribute('content', UI.tema === 'auto' ? '#1F2A44' : color);
}
if (UI.oculto.includes('board')) { UI.oculto = UI.oculto.filter((x) => x !== 'board' && x !== 'list'); guardarUI(); }   // antes eran dos pestañas
const visibles = () => SECCIONES.filter(([id]) => !UI.oculto.includes(id));
function asegurarVista() {
  if (SUBVISTAS.includes(S.view)) return;              // se abre desde el Panel, no desde las pestañas
  const v = visibles();
  if (!v.some(([id]) => id === S.view)) { S.view = v[0][0]; localStorage.setItem('crono_view', S.view); }
}

/* ---------- estado ---------- */
const S = {
  me: null,
  view: (localStorage.getItem('crono_view') === 'board' ? 'list' : localStorage.getItem('crono_view')) || 'calendar',
  piezasVista: (localStorage.getItem('crono_piezas_vista') || (localStorage.getItem('crono_view') === 'board' ? 'tablero' : 'agenda')),
  calVista: localStorage.getItem('crono_cal_vista') || 'mes',
  ganttY: localStorage.getItem('crono_gantt_y') || 'campana',
  detCols: false,   // si está abierto el selector de columnas del Detalle
  cursor: (() => { const d = new Date(); d.setDate(1); return d; })(),
  sel: today(),
  f: { q: '', person: '', platform: '', status: '', format: '', mine: false, archivadas: false },
  offline: '',
  lastOnly: localStorage.getItem('crono_last_only') !== '0',
  conPrompts: localStorage.getItem('crono_prompts') === '1',
  openProject: localStorage.getItem('crono_open_project') || '',
  feedFiltro: localStorage.getItem('crono_feed') || 'todo',
  feedVista: localStorage.getItem('crono_feed_vista') || 'tarjetas',
  feedAbiertos: {},  // piezas del feed con todos los comentarios a la vista
  feedBorrador: {},  // lo que se está escribiendo en cada pieza del feed
  feedFotos: {},     // fotos ya subidas que van con ese comentario
  feedSubiendo: '',  // en qué pieza se está subiendo una foto ahora mismo
  feedPick: {},      // en qué piezas del feed está abierto el elegidor para etiquetar
  compartidos: 0,
  marcaRuta: '',   // en qué carpeta de Marca está parada
  marcaTodo: false, // ver también lo que hay en las carpetas de adentro
  db: { posts: [], comments: [], activity: [], notifications: [], prefs: [], push_subs: [], dispositivos: [], recursos: [], carpetas: [], vistas: [] }
};
let store, ED = null, sheetOpen = false, toastT;

function normalize(db) {
  // archivos que quedaron guardados con su copia local de otro equipo: se usa la dirección publicada
  (db.posts || []).forEach((p) => (p.files || []).forEach((f) => { if (f.blobUrl) delete f.blobUrl; }));
  db.recursos = db.recursos || [];
  db.carpetas = (db.carpetas || []).map((c) => Object.assign({ nombre: 'Carpeta', padre: '' }, c));
  db.posts = (db.posts || []).map((p) => Object.assign({
    title: '', caption: '', notes: '', hashtags: '', guion: '', guionTabla: null, guionNotas: [], spotify: '', campaign: '', time: '', date: '', inicio: '', format: 'post', status: 'idea', priority: 'normal', revisions: 0, desarchivada: false
  }, p, {
    platforms: p.platforms || [], assignees: p.assignees || [], files: p.files || [], links: p.links || [], checklist: p.checklist || [], artefactos: p.artefactos || [], versionesTexto: p.versionesTexto || [], marca: p.marca || []
  }));
  ['comments', 'activity', 'notifications', 'prefs', 'push_subs', 'dispositivos', 'carpetas', 'vistas'].forEach((t) => { db[t] = db[t] || []; });
  return db;
}

/* ---------- guardado ---------- */
function requireWrite() {
  if (store.mode !== 'github' || store.canWrite) return true;
  toast('Para escribir necesitas la clave de acceso', 3400);
  openMe();
  return false;
}
async function save(table, obj) {
  if (obj && obj._arch) return;      // viene del historial: es de solo mirar
  const arr = S.db[table];
  const i = arr.findIndex((x) => x.id === obj.id);
  // cada aviso nuevo se lleva anotado si puede esperar a la mañana (ver programaAvisos)
  if (table === 'notifications' && i < 0 && obj.from === S.me.id && puedeProgramar()) obj.espera = programaAvisos();
  if (i >= 0) arr[i] = obj; else arr.unshift(obj);
  try {
    // lo guardado puede traer de vuelta lo que subió otra persona entremedio
    const guardado = await store.put(table, obj);
    if (guardado) { const j = arr.findIndex((x) => x.id === guardado.id); if (j >= 0) arr[j] = guardado; }
  }
  catch (e) { console.error(e); toast('No se pudo guardar: ' + (e.message || e)); throw e; }
}
// Lo que se quita a propósito queda anotado: así no vuelve cuando se juntan las listas
function anotarQuitado(d, id) {
  if (!d || !id) return;
  d.quitados = (d.quitados || []).filter((x) => x !== id).concat([id]).slice(-300);
}
async function removeRow(table, id) {
  S.db[table] = S.db[table].filter((x) => x.id !== id);
  try { await store.del(table, id); } catch (e) { console.error(e); toast('No se pudo borrar: ' + (e.message || e)); }
}
async function log(p, type, text, meta) {
  try { await save('activity', { id: uid(), postId: p.id, postTitle: p.title, actor: S.me.id, type, text, meta: meta || null, createdAt: nowISO() }); } catch (e) { /* ya avisado */ }
}

/* ---------- preferencias y avisos ---------- */
const EVENTS = [
  { id: 'tagged', label: 'Me etiquetan en una pieza', hint: 'Al crear o agregarme como responsable' },
  { id: 'mention', label: 'Me mencionan en un comentario', hint: 'Cuando escriben @mi-nombre' },
  { id: 'comment', label: 'Comentan en mis piezas', hint: 'Piezas donde estoy etiquetado/a' },
  { id: 'status', label: 'Cambia el estado de mis piezas', hint: 'Ej. pasa a “Aprobado” o “Cambios”' },
  { id: 'reschedule', label: 'Cambia la fecha de mis piezas', hint: 'Reprogramaciones' },
  { id: 'update', label: 'Editan contenido o archivos', hint: 'Copy, archivos, enlaces, formato…' },
  { id: 'deadline', label: 'Vencimientos (hoy / atrasadas)', hint: 'Se muestran dentro de la app', appOnly: true },
  { id: 'reaccion', label: 'Pulgar en mis comentarios', hint: 'Cuando alguien marca 👍 o 👎 en algo que escribiste' },
  { id: 'supervision', label: 'Todo lo que haga el equipo', hint: 'Cada comentario, pieza nueva o cambio de los demás', soloSuper: true }
];
const DEFAULT_EV = {
  tagged: { app: 1, push: 1 }, mention: { app: 1, push: 1 }, comment: { app: 1, push: 0 },
  status: { app: 1, push: 0 }, reschedule: { app: 1, push: 1 }, update: { app: 1, push: 0 }, deadline: { app: 1, push: 0 },
  reaccion: { app: 1, push: 0 }, supervision: { app: 1, push: 1 }
};
/* ---------- Ajustes del equipo ----------
   Los cambia Javi desde la app y le llegan a todos, porque viajan en los datos
   compartidos y no en el teléfono de cada uno. Van en una fila de “prefs” con un
   id reservado: las otras filas de esa tabla son las de cada persona.
   Para sumar un interruptor nuevo basta agregarlo a esta lista y preguntar por
   él con ajuste('…') donde corresponda. */
const AJ_ID = '_equipo';
/* Los permisos se reparten en tres: todo el equipo, solo quien administra (Javi),
   o nadie. Los que no son permisos sino una manera de comportarse la app —como
   archivar sola una pieza publicada— van encendidos o apagados para todos.
   Cada “def” deja la función como estaba antes de que existiera este panel. */
const AJ_NIVELES = [['todos', 'Todo el equipo'], ['admin', 'Solo yo'], ['nadie', 'Nadie']];
const AJUSTES = [
  { id: 'compartir', nombre: 'Compartir con enlace', tipo: 'permiso', def: 'admin',
    todos: 'Cualquiera del equipo puede sacar el enlace de una pieza, un archivo o una carpeta y mandarlo por fuera.',
    admin: 'Solo tú sacas enlaces. A Flavio y a Maca no les aparece el botón.',
    nadie: 'Nadie, ni tú. Para ver algo hay que entrar al cronograma.' },
  { id: 'zumbido', nombre: 'Zumbido', tipo: 'permiso', def: 'todos',
    todos: 'Cualquiera puede mandar un aviso urgente desde una pieza.',
    admin: 'Solo tú mandas zumbidos. Los avisos de siempre no cambian.',
    nadie: 'Se saca el botón del rayo para todos.' },
  { id: 'importar', nombre: 'Importar mensajes de WhatsApp', tipo: 'permiso', def: 'admin',
    todos: 'Cualquiera puede volcar conversaciones de WhatsApp al cronograma.',
    admin: 'Solo tú puedes importar de WhatsApp.',
    nadie: 'Se esconde la herramienta de importar.' },
  { id: 'autoarchivo', nombre: 'Archivar sola una pieza publicada', tipo: 'modo', def: 'todos',
    todos: 'Al pasar a Publicado, la pieza sale de las listas y queda en el archivo.',
    nadie: 'Las publicadas se quedan a la vista, junto con todo lo demás.' }
];
const defAjuste = (k) => (AJUSTES.find((a) => a.id === k) || {}).def || 'nadie';
const filaAjustes = () => (S.db && S.db.prefs ? S.db.prefs.find((x) => x.id === AJ_ID) : null) || null;
/* Hasta qué parte del equipo llega una función. Los valores viejos eran sí/no, de
   cuando esto era un interruptor: un “sí” guardado entonces quería decir “como
   venía de fábrica” —compartir e importar eran cosa de Javi— así que vale por su
   nivel de siempre, no por “todo el equipo”. Un “no” vale por “nadie”. */
function nivelAjuste(k) {
  const f = filaAjustes(), v = f && f.ajustes ? f.ajustes[k] : undefined;
  if (v === undefined || v === true) return defAjuste(k);
  if (v === false) return 'nadie';
  return AJ_NIVELES.some(([n]) => n === v) ? v : defAjuste(k);
}
// ¿Y a mí me alcanza?
function ajuste(k) {
  const n = nivelAjuste(k);
  return n === 'todos' || (n === 'admin' && esAdmin());
}
async function guardarAjuste(k, nivel) {
  if (!esAdmin() || !requireWrite()) return false;
  const old = filaAjustes() || { id: AJ_ID, createdAt: nowISO() };
  await save('prefs', Object.assign({}, old, { id: AJ_ID,
    ajustes: Object.assign({}, old.ajustes, { [k]: nivel }),
    updatedAt: nowISO(), updatedBy: S.me.id }));
  return true;
}
// Compartir con enlace: ahora quién puede lo dice el panel, no el código
const puedeCompartir = () => ajuste('compartir');

function prefsOf(pid) {
  const p = S.db.prefs.find((x) => x.id === pid) || {};
  const events = {};
  Object.keys(DEFAULT_EV).forEach((k) => { events[k] = Object.assign({}, DEFAULT_EV[k], (p.events || {})[k] || {}); });
  return { events, silenciadas: p.silenciadas || [], seguidas: p.seguidas || [] };
}
// Avisos de una pieza en particular: cada uno puede silenciarla o seguirla aunque no esté etiquetado
const silenciada = (pid, postId) => prefsOf(pid).silenciadas.includes(postId);
const sigue = (pid, postId) => prefsOf(pid).seguidas.includes(postId);
function recibeAvisos(pid, post) {
  if (!post || silenciada(pid, post.id)) return false;
  return post.assignees.includes(pid) || sigue(pid, post.id);
}
async function cambiarAvisosPieza(post) {
  const me = S.me.id;
  const old = S.db.prefs.find((x) => x.id === me) || { id: me, events: prefsOf(me).events, createdAt: nowISO() };
  const pr = Object.assign({}, old, { silenciadas: (old.silenciadas || []).filter((x) => x !== post.id), seguidas: (old.seguidas || []).filter((x) => x !== post.id) });
  const activar = !recibeAvisos(me, post);
  if (activar) { if (!post.assignees.includes(me)) pr.seguidas.push(post.id); }
  else pr.silenciadas.push(post.id);
  await save('prefs', pr);
  return activar;
}
const siteBase = () => CFG.SITE_URL || (location.origin + location.pathname);
const siteLink = (id) => `${siteBase()}#post=${id}`;
// Enlace directo a una carpeta de Marca: abre el cronograma justo ahí
const enlaceCarpeta = (id) => `${siteBase()}#marca=${encodeURIComponent(id || 'raiz')}`;

// Quién recibe aviso de todo lo que hacen los demás
const supervisores = () => (CFG.SUPERVISA || []).filter((id) => id && id !== S.me.id && byId(P, id));

/* Lo que se ve en la pantalla bloqueada del celular (y en el reloj), que es poco:
   arriba, el nombre de la pieza; abajo, quién fue y qué hizo. Nunca “Cronograma”,
   porque eso ya lo dice el sistema encima con el logo de la app. */
const PUSH_TITULO = 64, PUSH_CUERPO = 150;
const tituloPush = (post) => ((post && String(post.title || '').trim()) || CFG.APP_NAME).slice(0, PUSH_TITULO);
const cuerpoPush = (frase) => `${S.me.name} ${String(frase || '').trim()}`.slice(0, PUSH_CUERPO);
// Un texto largo cabe mejor recortado que cortado a la mitad de una palabra
const recorte = (t, n) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };

// Un solo aviso por acción, con el resumen de lo que pasó
async function notifySuper(post, texto, yaAvisados, frase, opts) {
  for (const pid of supervisores()) {
    // Los comentarios le llegan siempre a quien supervisa, aunque haya silenciado la pieza
    if (post && silenciada(pid, post.id) && !(opts && opts.siempre)) continue;
    if (yaAvisados && yaAvisados.includes(pid)) continue;   // ya le llegó el aviso directo de lo mismo
    const ev = prefsOf(pid).events.supervision;
    if (!ev || (!ev.app && !ev.push)) continue;
    try {
      await save('notifications', {
        id: uid(), to: pid, from: S.me.id, postId: post ? post.id : null, type: 'supervision', text: texto, read: false,
        inApp: !!ev.app, push: !!ev.push,
        title: tituloPush(post), body: cuerpoPush(frase || texto), url: post ? siteLink(post.id) : siteBase(),
        createdAt: nowISO()
      });
    } catch (e) { /* ya avisado */ }
  }
}

async function notify(type, post, targets, text, frase) {
  // quienes siguen la pieza también se enteran; quienes la silenciaron, no
  const seguidores = ['comment', 'status', 'reschedule', 'update'].includes(type) ? P.filter((x) => sigue(x.id, post.id)).map((x) => x.id) : [];
  const sup = supervisores(); // reciben su propio resumen, no un aviso por cada cosa
  // Si te nombran a ti (te etiquetan o te mencionan), el aviso llega igual: aunque
  // hayas silenciado esa pieza y aunque además recibas el resumen de todo.
  const directo = type === 'tagged' || type === 'mention';
  const set = [...new Set(targets.concat(seguidores))]
    .filter((id) => id && id !== S.me.id && (directo || (!silenciada(id, post.id) && !sup.includes(id))));
  const avisados = [];
  for (const pid of set) {
    const ev = prefsOf(pid).events[type];
    if (!ev || (!ev.app && !ev.push)) continue;
    avisados.push(pid);
    try {
      await save('notifications', {
        id: uid(), to: pid, from: S.me.id, postId: post.id, type, text, read: false,
        inApp: !!ev.app, push: !!ev.push,
        title: tituloPush(post), body: cuerpoPush(frase || text), url: siteLink(post.id),
        createdAt: nowISO()
      });
    } catch (e) { /* ya avisado */ }
  }
  return avisados;
}

/* ===== Quién vio qué =====
   Cada pieza guarda, por persona, cuándo la abrió por última vez y qué versión alcanzó
   a ver. Sirve para saber si lo que mandaste ya lo miraron, sin tener que preguntar.
   No se anota cada vez que se abre: solo si pasó media hora o si la pieza cambió desde
   la última vez, para no llenar el historial de guardados. */
const VISTA_CADA = 30 * 60 * 1000;
const vistaId = (postId, person) => `${postId}|${person}`;
const vistaDe = (postId, person) => (S.db.vistas || []).find((v) => v.id === vistaId(postId, person));
const vistasDe = (postId) => (S.db.vistas || []).filter((v) => v.postId === postId);
async function verPieza(post, que) {
  if (!post || !S.me || !store.canWrite) return;
  const prev = vistaDe(post.id, S.me.id);
  const ahora = Date.now();
  const cambio = prev && String(post.updatedAt || '') > String(prev.hasta || '');
  const viejo = !prev || (ahora - (Date.parse(prev.at) || 0)) > VISTA_CADA;
  /* Si hay comentarios que esta persona todavía no alcanzaba a ver, se anota igual
     aunque haya pasado poco rato: de eso depende que el “Visto” de cada comentario
     diga la verdad. */
  const comNuevo = (S.db.comments || []).some((c) => c.postId === post.id
    && c.author !== S.me.id && (!prev || String(c.createdAt) > String(prev.at)));
  if (!cambio && !viejo && !comNuevo) return;
  try {
    await save('vistas', {
      id: vistaId(post.id, S.me.id), postId: post.id, person: S.me.id,
      at: nowISO(), hasta: post.updatedAt || '', que: que || 'pieza'
    });
  } catch (e) { /* si no se pudo, no pasa nada: es solo informativo */ }
}
// La hora, corta: si es de hoy basta la hora; si no, también el día
function horaCorta(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return ymd(d) === today() ? hm : `${fmtShort(ymd(d))} ${hm}`;
}
/* El visto de UN comentario: alguien lo vio si abrió la pieza después de que se
   escribió. Va chiquitito, abajo a la derecha del comentario. */
function vistoComentarioHtml(c, post) {
  if (!c || !post) return '';
  const quienes = P.filter((x) => x.id !== c.author && x.id !== S.me.id);
  if (!quienes.length) return '';
  const partes = quienes.map((x) => {
    const v = vistaDe(post.id, x.id);
    const visto = v && String(v.at) > String(c.createdAt);
    return `<span class="${visto ? 'si' : 'no'}">${esc(x.name)}: ${visto ? esc(horaCorta(v.at)) : 'aún no'}</span>`;
  });
  return `<div class="vistocom"><b>Visto</b> ${partes.join(' · ')}</div>`;
}
// Cómo se muestra: quién la abrió, cuándo, y si alcanzó a ver lo último
/* El último aviso que yo le mandé a alguien por esta pieza, y si lo leyó */
function ultimoAviso(postId, person) {
  return (S.db.notifications || [])
    .filter((n) => n.postId === postId && n.to === person && n.from === S.me.id)
    .sort(descBy('createdAt'))[0] || null;
}
/* Arriba de la pieza, en letra chica: la última vez que cada uno la abrió.
   Lo de los avisos va detrás de un botón, para no ocupar lugar. */
function vistoArribaHtml(post) {
  if (!post) return '';
  const otros = P.filter((x) => x.id !== S.me.id);
  if (!otros.length) return '';
  const linea = otros.map((x) => {
    const v = vistaDe(post.id, x.id);
    if (!v) return `<span class="no">${esc(x.name)}: aún no</span>`;
    const vieja = String(post.updatedAt || '') > String(v.hasta || '');
    return `<span class="${vieja ? 'vieja' : 'si'}"${vieja ? ' title="Lo que vio no es lo que hay ahora"' : ''}>${esc(x.name)}: ${esc(horaCorta(v.at))}</span>`;
  }).join(' · ');
  const hayViejas = otros.some((x) => { const v = vistaDe(post.id, x.id); return v && String(post.updatedAt || '') > String(v.hasta || ''); });
  const hayAvisos = otros.some((x) => ultimoAviso(post.id, x.id)) || hayViejas;
  return `<div class="vistotop">${ic('eye', 12)}<span class="vtl">${linea}</span>
    ${hayAvisos ? `<button class="lnk vtmas" data-act="ed-vistas">${ED && ED.verVistas ? 'Ocultar' : 'Avisos'}</button>` : ''}
  </div>
  ${ED && ED.verVistas && hayAvisos ? `<div class="vistadet">${otros.map((x) => {
    const n = ultimoAviso(post.id, x.id), v = vistaDe(post.id, x.id);
    const vieja = v && String(post.updatedAt || '') > String(v.hasta || '');
    if (!n && !vieja) return '';
    return `<div>${av(x.id, 'sm')}<span><b>${esc(x.name)}</b>${vieja ? ' · vio una versión anterior a tu último cambio' : ''}${n ? `${vieja ? '. ' : ' · '}${esc(n.type === 'zumbido' ? 'Zumbido' : 'Aviso')} de ${esc(horaCorta(n.createdAt))}` : ''}</span>
      ${n ? `<i class="vav ${n.read ? 'si' : 'no'}">${n.read ? `${ic('check', 11)} leído${n.readAt ? ' ' + esc(horaCorta(n.readAt)) : ''}` : `${ic('send', 11)} sin abrir`}</i>` : ''}</div>`;
  }).filter(Boolean).join('')}</div>` : ''}`;
}

/* ---------- guardar pieza (con seguimiento y avisos) ---------- */
const FIELD_LABEL = { title: 'título', caption: 'copy', guion: 'guión / voz en off', guionTabla: 'la estructura', guionNotas: 'los comentarios de la estructura', spotify: 'la canción', notes: 'notas', format: 'formato', platforms: 'plataformas', priority: 'prioridad', time: 'hora', links: 'enlaces', files: 'archivos', campaign: 'campaña', inicio: 'cuándo empieza', checklist: 'checklist', artefactos: 'interactivo', marca: 'recursos de marca' };
const CONTENT_FIELDS = ['title', 'caption', 'guion', 'guionTabla', 'guionNotas', 'spotify', 'notes', 'format', 'platforms', 'priority', 'time', 'links', 'files', 'campaign', 'inicio', 'artefactos', 'marca'];
// Los textos guardan cómo decían antes, para poder mirarlos y recuperarlos
const TEXT_FIELDS = ['title', 'caption', 'guion', 'notes'];
// De esos, los que vale la pena avisarle al equipo (las notas son internas)
const AVISO_TEXTOS = ['caption', 'title', 'guion'];
const NOMBRE_TEXTO = { caption: 'el copy', title: 'el título', guion: 'el guión', hashtags: 'los hashtags', notes: 'las notas' };
function textosCambiados(viejo, nuevo) {
  if (!viejo || !nuevo) return [];
  return AVISO_TEXTOS.filter((k) => String(viejo[k] || '').trim() !== String(nuevo[k] || '').trim());
}
const listaY = (arr) => arr.length < 2 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1];
const sameJ = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/* Tres copias de la misma pieza: la que abrí (la base), la que estoy guardando (la mía)
   y la que hay guardada AHORA, que se relee sola cada 45 segundos. Si entremedio otra
   persona —o yo desde otro teléfono— cambió algo, solo se escriben los campos que YO
   toqué y el resto queda como está guardado.

   Sin esto se guardaba la pieza entera: una pestaña abierta desde antes volvía a
   escribir su copia vieja y borraba el copy, la estructura o el estado que había
   dejado otro. Pasó el 28 de diciembre con “Un año en Neorigen”: el copy y la
   estructura se perdieron dos veces en tres minutos. Las listas de archivos ya se
   juntaban (ver `fusionar` en store.js); lo que faltaba era esto, el texto. */
function rebasarSobreGuardada(base, mia) {
  const actual = S.db.posts.find((x) => x.id === mia.id);
  if (!base || !actual || actual === base) return { old: base || actual || null, d: mia };
  // nadie la tocó desde que la abrí: se guarda tal cual
  if (String(actual.updatedAt || '') <= String(base.updatedAt || '')) return { old: actual, d: mia };
  const fuera = new Set(['id', 'updatedAt', 'updatedBy']);
  const out = clone(actual), mios = [];
  for (const k of new Set(Object.keys(base).concat(Object.keys(mia)))) {
    if (fuera.has(k) || sameJ(mia[k], base[k])) continue;   // no lo toqué: manda lo guardado
    out[k] = mia[k]; mios.push(k);                          // lo cambié yo: manda lo mío
  }
  const suyos = CONTENT_FIELDS.filter((k) => !sameJ(actual[k], base[k]) && !mios.includes(k));
  if (suyos.length) {
    const quien = person(actual.updatedBy).name;
    setTimeout(() => toast(`${quien} cambió ${suyos.map((k) => FIELD_LABEL[k] || k).join(', ')} mientras la tenías abierta: se respetó lo suyo`, 6000), 300);
  }
  return { old: actual, d: out, rebasada: true };
}
async function commitPost(old, p) {
  const me = S.me.id, at = nowISO(), isNew = !old;
  p.updatedAt = at; p.updatedBy = me;
  if (isNew) {
    Object.assign(p, { createdAt: at, createdBy: me, statusChangedAt: at, revisions: 0, publishedAt: p.status === 'publicado' ? at : null });
  } else {
    Object.assign(p, { createdAt: old.createdAt, createdBy: old.createdBy, revisions: old.revisions || 0, statusChangedAt: old.statusChangedAt, publishedAt: old.publishedAt || null });
    if (old.status !== p.status) {
      p.statusChangedAt = at;
      if (p.status === 'cambios') p.revisions += 1;
      p.publishedAt = p.status === 'publicado' ? at : null;
      /* Publicada = trabajo terminado, así que queda archivada (ver archivada()).
         Si sale de Publicado se olvida el “sacar del archivo”: cuando vuelva a
         publicarse, se archiva de nuevo como cualquier otra. */
      if (p.status !== 'publicado') p.desarchivada = false;
    }
  }
  if (old) {
    const cambios = TEXT_FIELDS.filter((k) => String(old[k] || '') !== String(p[k] || ''));
    if (cambios.length) {
      p.versionesTexto = (p.versionesTexto || [])
        .concat(cambios.map((k) => ({ id: uid(), campo: k, text: old[k] || '', hasta: at, by: me })))
        .slice(-40);
    }
  }
  await save('posts', p);

  if (isNew) {
    await log(p, 'created', 'creó la pieza');
    const av = await notify('tagged', p, p.assignees, `te etiquetó en “${p.title}”`, 'te etiquetó como responsable');
    await notifySuper(p, `creó la pieza “${p.title}”`, av, 'creó esta pieza');
    return;
  }
  const resumen = [], avisados = [];
  const added = p.assignees.filter((x) => !old.assignees.includes(x));
  const removed = old.assignees.filter((x) => !p.assignees.includes(x));
  const keep = p.assignees.filter((x) => old.assignees.includes(x));
  if (added.length) {
    await log(p, 'tag', `etiquetó a ${added.map((a) => person(a).name).join(', ')}`);
    avisados.push(...await notify('tagged', p, added, `te etiquetó en “${p.title}”`, 'te etiquetó como responsable'));
    resumen.push(`etiquetó a ${added.map((a) => person(a).name).join(', ')}`);
  }
  if (removed.length) await log(p, 'untag', `quitó a ${removed.map((a) => person(a).name).join(', ')}`);
  if (old.status !== p.status) {
    await log(p, 'status', `movió de ${statusOf(old.status).name} a ${statusOf(p.status).name}`, { from: old.status, to: p.status });
    await notify('status', p, keep, `movió “${p.title}” a ${statusOf(p.status).name}`, `la movió a ${statusOf(p.status).name}`);
    resumen.push(`la movió a ${statusOf(p.status).name}`);
  }
  if ((old.date || '') !== (p.date || '')) {
    const nd = p.date ? fmtShort(p.date) : 'sin fecha';
    await log(p, 'reschedule', `cambió la fecha ${old.date ? 'de ' + fmtShort(old.date) + ' ' : ''}a ${nd}`, { from: old.date, to: p.date });
    await notify('reschedule', p, keep, `cambió la fecha de “${p.title}” a ${nd}`, `cambió la fecha a ${nd}`);
    resumen.push(`cambió la fecha a ${nd}`);
  }
  const changed = CONTENT_FIELDS.filter((k) => !sameJ(old[k], p[k]));
  const ckChanged = !sameJ(old.checklist, p.checklist);
  if (changed.length || ckChanged) {
    const labels = changed.concat(ckChanged ? ['checklist'] : []).map((k) => FIELD_LABEL[k]).join(', ');
    await log(p, 'edit', `editó ${labels}`);
    if (changed.length) await notify('update', p, keep, `editó “${p.title}” (${changed.map((k) => FIELD_LABEL[k]).join(', ')})`, `editó ${changed.map((k) => FIELD_LABEL[k]).join(', ')}`);
    resumen.push(`editó ${labels}`);
  }
  if (resumen.length) await notifySuper(p, `en “${p.title}”: ${resumen.join('; ')}`, avisados, resumen.join('; '));
}

async function changeStatus(id, status) {
  const old = S.db.posts.find((p) => p.id === id);
  if (!old || old.status === status) return;
  if (!requireWrite()) return;
  const p = clone(old); p.status = status;
  await commitPost(old, p);
  renderAll();
  toast(archivada(p) && !archivada(old) ? 'Publicada y archivada ✅' : `Movida a ${statusOf(status).name}`, 3200);
}

/* ---------- vistas: piezas ---------- */
const isStalled = (p) => ['estructura', 'diseno', 'revision', 'cambios', 'espera'].includes(p.status) && daysSince(p.statusChangedAt || p.updatedAt || nowISO()) >= 3;
const av = (pid, cls = '') => { const p = person(pid); return `<span class="av ${cls}" style="--c:${p.color}" title="${esc(p.name)}">${esc(p.name[0])}</span>`; };
const platBadge = (id) => { const p = platOf(id); return `<span class="plat" style="--c:${p.color}">${esc(p.short)}</span>`; };
const sortPosts = (a, b) => ((a.date || '9999') + (a.time || '99:99') + a.title).localeCompare((b.date || '9999') + (b.time || '99:99') + b.title);

function filtered(conArchivadas) {
  const f = S.f, q = f.q.trim().toLowerCase();
  return S.db.posts.filter((p) => {
    if (archivada(p) && !f.archivadas && !conArchivadas) return false;
    if (f.mine && !p.assignees.includes(S.me.id)) return false;
    if (f.person && !p.assignees.includes(f.person)) return false;
    if (f.platform && !p.platforms.includes(f.platform)) return false;
    if (f.status && p.status !== f.status) return false;
    if (f.format && p.format !== f.format) return false;
    if (q && !`${p.title} ${p.caption} ${p.guion || ''} ${tablaTexto(p.guionTabla)} ${p.notes} ${p.campaign || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
}
const filterCount = () => ['person', 'platform', 'status', 'format'].filter((k) => S.f[k]).length;
/* Una pieza publicada está en el archivo: el trabajo se terminó y deja de estorbar
   en las listas de lo que falta. Sale del archivo solo si la sacan a mano. */
const archivada = (p) => ajuste('autoarchivo') && p.status === 'publicado' && !p.desarchivada;
const archivadas = () => S.db.posts.filter(archivada).length;
// Desde cuándo está archivada (lo que se muestra dentro de la pieza)
const archivadaDesde = (p) => p.publishedAt || p.statusChangedAt || p.updatedAt || p.createdAt;

/* Cada campaña tiene su color. No se guarda en ninguna parte: se reparten los tonos
   entre las campañas que existen, por orden alfabético, así nunca se repiten mientras
   no pasen de doce. Solo se decide el tono; la claridad la pone el tema, para que el
   mismo color se lea bien en claro y en oscuro.
   Si se crea o se renombra una campaña, los colores se pueden correr: por eso el
   distintivo lleva además el nombre escrito. */
const CAMP_TONOS = [214, 28, 146, 338, 258, 44, 186, 8, 104, 300, 168, 76];
let CAMP_TONO = null;                                   // nombre -> tono (se rehace en cada dibujo)
function tonoCampana(c) {
  const n = String(c || '').trim();
  if (!n) return 0;
  if (!CAMP_TONO) {
    CAMP_TONO = new Map();
    campanas().forEach((x, i) => CAMP_TONO.set(x, CAMP_TONOS[i % CAMP_TONOS.length]));
  }
  if (!CAMP_TONO.has(n)) CAMP_TONO.set(n, CAMP_TONOS[CAMP_TONO.size % CAMP_TONOS.length]);
  return CAMP_TONO.get(n);
}
const chipCampana = (c) => {
  const n = String(c || '').trim();
  return n ? `<b class="ccamp" style="--h:${tonoCampana(n)}" title="Campaña: ${esc(n)}"><i></i><span>${esc(n)}</span></b>` : '';
};

function card(p, o = {}) {
  const st = statusOf(p.status), t = today();
  const overdue = p.date && p.date < t && p.status !== 'publicado';
  const img = p.files.find((f) => (f.type || '').startsWith('image/')) || p.files.find(isVideo);
  const done = p.checklist.filter((c) => c.done).length;
  const nc = S.db.comments.filter((c) => c.postId === p.id).length + nArchivadas(p.id, 'comments');
  const when = p.date ? (o.noDate ? (p.time || '') : `${fmtShort(p.date)}${p.time ? ' · ' + p.time : ''}`) : 'Sin fecha';
  return `<article class="card${overdue ? ' overdue' : ''}" data-act="open-post" data-id="${esc(p.id)}"${o.drag ? ' draggable="true"' : ''} style="--c:${st.color}">
    <div class="thumb">${img ? (isVideo(img) ? miniMedia(img) : `<img loading="lazy" alt="" ${img.thumb ? `src="${esc(img.thumb)}"` : srcAttrs(img)}>`) : ic('image', 22)}</div>
    <div class="cb">
      <div class="ctop"><h3>${p.priority === 'alta' ? '<i class="prio" title="Prioridad alta"></i>' : ''}${esc(p.title)}${hayArtefacto(p) ? ` <i class="intchip">${ic('play', 11)} Interactivo</i>` : ''}</h3>
        <button class="badge" data-act="status-menu" data-id="${esc(p.id)}">${esc(st.name)}</button></div>
      <div class="cmeta">${o.campana ? chipCampana(p.campaign) : ''}${overdue ? `<b class="late">${ic('alert', 13)} Atrasada</b>` : ''}${when ? `<span>${esc(when)}</span>` : ''}<span>${esc(formatName(p.format))}</span>${isStalled(p) ? '<b class="stuck">Estancada</b>' : ''}</div>
      <div class="cfoot"><div class="plats">${p.platforms.map(platBadge).join('')}</div>
        <div class="cinfo">${nc ? `<span>${ic('msg', 14)}${nc}</span>` : ''}${p.files.length ? `<span>${ic('paperclip', 14)}${p.files.length}</span>` : ''}${p.checklist.length ? `<span>${ic('check', 14)}${done}/${p.checklist.length}</span>` : ''}<span class="avs">${p.assignees.map((a) => av(a, 'sm')).join('')}</span></div></div>
    </div></article>`;
}
const emptyBox = (title, sub, day) => `<div class="empty"><b>${esc(title)}</b>${esc(sub)}<div style="margin-top:14px"><button class="btn sm" data-act="new"${day ? ` data-d="${day}"` : ''}>${ic('plus', 16)} Nueva pieza</button></div></div>`;

/* El calendario se mira de tres maneras: el mes de siempre, la carta Gantt y la línea que baja */
function viewCalendar() {
  const sel = `<div class="feedtop piezastop">
    <div class="vistasel" role="group" aria-label="Cómo ver el calendario">${CAL_VISTAS.map(([id, n, i]) => `<button class="vbtn${S.calVista === id ? ' on' : ''}" data-act="cal-vista" data-v="${id}" title="${esc(n)}" aria-label="${esc(n)}">${ic(i, 17)}<span>${esc(n)}</span></button>`).join('')}</div>
  </div>`;
  return sel + (S.calVista === 'gantt' ? viewGantt() : S.calVista === 'linea' ? viewLinea() : S.calVista === 'detalle' ? viewDetalle() : viewMes());
}
const calNav = (titulo, sub) => `<div class="calhead"><h2>${esc(titulo)}${sub ? ` <small>${esc(sub)}</small>` : ''}</h2><div class="nav">
    <button class="chip" data-act="today">Hoy</button>
    <button class="iconbtn" data-act="prev-m" aria-label="Antes">${ic('left')}</button>
    <button class="iconbtn" data-act="next-m" aria-label="Después">${ic('right')}</button></div></div>`;

/* ---------- qué pasa en un día (se ve al pasar el cursor por encima) ----------
   Sirve igual para los días del mes y para los de la carta Gantt: lo que se publica
   ese día y lo que se está trabajando para publicar más adelante. */
function piezasDelDia(d) {
  const publica = [], trabaja = [];
  filtered().forEach((p) => {
    if (!p.date) return;
    if (p.date === d) { publica.push(p); return; }
    const r = tramo(p);
    if (r && r.ini <= d && d <= r.fin) trabaja.push(p);
  });
  // lo que sale ese día, por hora; lo que se está trabajando, por cuándo le toca salir
  return {
    publica: publica.sort(sortPosts),
    trabaja: trabaja.sort((a, b) => (a.date + a.title).localeCompare(b.date + b.title, 'es', { numeric: true }))
  };
}
const GLOBO_MAX = 7;     // más que esto se resume en “y N más”
function globoDia(d) {
  const { publica, trabaja } = piezasDelDia(d);
  const n = publica.length + trabaja.length;
  if (!n) return '';
  const fila = (p, conFecha) => `<span><i style="--c:${statusOf(p.status).color}"></i><b>${esc(p.title)}</b><small>${esc(conFecha ? 'sale el ' + fmtShort(p.date) : statusOf(p.status).name)}</small></span>`;
  const lista = (arr, titulo, conFecha) => (arr.length
    ? `<em>${titulo} <b>${arr.length}</b></em>` + arr.slice(0, GLOBO_MAX).map((p) => fila(p, conFecha)).join('')
      + (arr.length > GLOBO_MAX ? `<span class="mas">y ${arr.length - GLOBO_MAX} más</span>` : '')
    : '');
  return `<h4>${esc(cap(fmtLong(d)))}<b>${n} pieza${n === 1 ? '' : 's'}</b></h4>
    ${lista(publica, 'Se publica', false)}${lista(trabaja, 'Se trabaja', true)}`;
}
let globoEl = null;                     // sobre qué día está puesto el globo
function esconderGlobo() {
  const g = document.getElementById('globo');
  if (g) g.hidden = true;
  globoEl = null;
}
// Lo pone centrado sobre el día; si el día está arriba de la pantalla, el globo va debajo
function colocarGlobo(g, r) {
  const gr = g.getBoundingClientRect();
  g.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - gr.width - 8, r.left + r.width / 2 - gr.width / 2))) + 'px';
  g.style.top = Math.round(r.top < window.innerHeight / 2 ? r.bottom + 8 : Math.max(8, r.top - gr.height - 8)) + 'px';
}
function mostrarGlobo(el, d) {
  let g = document.getElementById('globo');
  if (globoEl === el && g && !g.hidden) return;
  const html = globoDia(d);
  if (!html) { esconderGlobo(); return; }
  if (!g) { g = document.createElement('div'); g.id = 'globo'; g.setAttribute('role', 'tooltip'); document.body.appendChild(g); }
  g.innerHTML = html; g.hidden = false; globoEl = el;
  colocarGlobo(g, el.getBoundingClientRect());
}
/* Si algo se desplaza debajo, el globo acompaña al día; y si el día se fue, se cierra */
function recolocarGlobo() {
  const g = document.getElementById('globo');
  if (!g || g.hidden || !globoEl) return;
  if (!globoEl.isConnected) { esconderGlobo(); return; }
  const r = globoEl.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > window.innerHeight) { esconderGlobo(); return; }
  colocarGlobo(g, r);
}
function viewMes() {
  const c = S.cursor, y = c.getFullYear(), m = c.getMonth();
  const startDow = (new Date(y, m, 1).getDay() + 6) % 7;
  const nDays = new Date(y, m + 1, 0).getDate();
  const posts = filtered();
  const map = {};
  posts.forEach((p) => { if (p.date) (map[p.date] = map[p.date] || []).push(p); });
  const t = today();
  let cells = '';
  for (let i = 0; i < startDow; i++) cells += '<div class="cell empty"></div>';
  for (let d = 1; d <= nDays; d++) {
    const key = `${y}-${pad(m + 1)}-${pad(d)}`, ps = map[key] || [];
    const dots = ps.slice(0, 4).map((p) => `<i style="--c:${statusOf(p.status).color}"></i>`).join('') + (ps.length > 4 ? `<em>+${ps.length - 4}</em>` : '');
    cells += `<button class="cell${key === t ? ' today' : ''}${key === S.sel ? ' sel' : ''}" data-act="pick-day" data-d="${key}" data-dia="${key}"><span class="n">${d}</span><div class="dots">${dots}</div></button>`;
  }
  const dayPosts = (map[S.sel] || []).sort(sortPosts);
  /* Lo que se está trabajando ese día aunque salga más adelante: en el teléfono no hay
     cursor que pasar por encima, así que va escrito aquí abajo. */
  const enMarcha = piezasDelDia(S.sel).trabaja;
  const vacio = dayPosts.length ? '' : (enMarcha.length
    ? emptyBox('No se publica nada', 'Pero hay piezas en marcha para los días que vienen.', S.sel)
    : emptyBox('Día libre', 'No hay piezas para este día.', S.sel));
  return calNav(`${cap(MONTHS[m])} ${y}`) +
    `<div class="dow">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => `<span>${x}</span>`).join('')}</div>
    <div class="calgrid" id="calgrid">${cells}</div>
    <div class="dayhead"><h3>${cap(fmtLong(S.sel))}</h3><small>${dayPosts.length} pieza${dayPosts.length === 1 ? '' : 's'}</small></div>
    <div class="list">${dayPosts.length ? dayPosts.map((p) => card(p, { noDate: true })).join('') : vacio}</div>
    ${enMarcha.length ? `<section class="group enmarcha"><h3>Se trabaja <b>${enMarcha.length}</b></h3>
      <div class="chips">${enMarcha.map((p) => `<button class="chip" data-act="open-post" data-id="${esc(p.id)}"><i style="--c:${statusOf(p.status).color}"></i>${esc(p.title)}<small>sale el ${esc(fmtShort(p.date))}</small></button>`).join('')}</div></section>` : ''}`;
}

/* ---------- carta Gantt ---------- */
const GANTT_DIAS = 84;        // doce semanas a la vista
const GANTT_ANTES = 7;        // cuánto dura el trabajo de una pieza cuando ella no lo dice
/* De cuándo a cuándo va una pieza. Si no puso “se trabaja desde”, se calcula:
   una semana antes de publicar, o desde el día en que la creó si es más cerca. */
function tramo(p) {
  const fin = p.date || '';
  if (!fin) return null;
  if (p.inicio && p.inicio <= fin) return { ini: p.inicio, fin, estimado: false };
  const creada = (p.createdAt || '').slice(0, 10);
  let ini = addDays(fin, -GANTT_ANTES);
  if (creada && creada > ini) ini = creada > fin ? fin : creada;
  return { ini, fin, estimado: true };
}
function rangoGantt() {
  const c = S.cursor;
  const primero = new Date(c.getFullYear(), c.getMonth(), 1);
  const dow = (primero.getDay() + 6) % 7;                 // el lunes de esa semana
  return { ini: ymd(new Date(c.getFullYear(), c.getMonth(), 1 - dow)), dias: GANTT_DIAS };
}
/* Las piezas de una misma línea se reparten en pisos para que no se tapen:
   cada una entra en el primer piso donde quepa sin pisarle la barra a otra. */
function pisos(items) {
  const fin = [];                                  // en qué día termina lo último de cada piso
  items.slice().sort((x, y) => x.d0 - y.d0 || x.d1 - y.d1).forEach((it) => {
    let i = 0;
    while (i < fin.length && fin[i] >= it.d0) i++;  // ese piso todavía está ocupado
    it.piso = i;
    fin[i] = it.d1;
  });
  return Math.max(1, fin.length);
}
// Cada línea del eje elegido: su nombre, su color y las piezas que le tocan
function lineasGantt(filas, eje) {
  const put = (m, k, nombre, color, x) => {
    if (!m.has(k)) m.set(k, { k, nombre, color, items: [] });
    m.get(k).items.push(x);
  };
  const m = new Map();
  if (eje === 'campana') {
    filas.forEach((x) => { const c = (x.p.campaign || '').trim(); put(m, c || SIN_CAMP, c || SIN_CAMP, '', x); });
    return [...m.values()].sort((a, b) => (a.k === SIN_CAMP) - (b.k === SIN_CAMP) || a.nombre.localeCompare(b.nombre, 'es'));
  }
  if (eje === 'estado') {
    filas.forEach((x) => { const s = statusOf(x.p.status); put(m, s.id, s.name, s.color, x); });
    return STATUSES.map((s) => m.get(s.id)).filter(Boolean);
  }
  // por persona: una pieza con dos responsables sale en las dos líneas
  filas.forEach((x) => {
    if (!x.p.assignees.length) return put(m, '', 'Sin responsable', '', x);
    x.p.assignees.forEach((pid) => { const q = person(pid); put(m, pid, q.name, q.color, x); });
  });
  return P.map((q) => m.get(q.id)).concat(m.get('') || []).filter(Boolean);
}

function viewGantt() {
  const { ini, dias } = rangoGantt();
  const fin = addDays(ini, dias - 1), t = today();
  const todas = filtered();
  const filas = todas.filter((p) => p.date).map((p) => ({ p, r: tramo(p) }))
    .filter((x) => x.r && x.r.fin >= ini && x.r.ini <= fin)
    .sort((a, b) => (a.r.ini + a.p.date + a.p.title).localeCompare(b.r.ini + b.p.date + b.p.title));
  const sinFecha = todas.filter((p) => !p.date);
  const cab = calNav(`${cap(MS[parseYmd(ini).getMonth()])} — ${cap(MS[parseYmd(fin).getMonth()])} ${parseYmd(fin).getFullYear()}`, '12 semanas');
  const eje = (GANTT_EJES.some((x) => x[0] === S.ganttY) ? S.ganttY : 'pieza');
  const ejeSel = `<div class="ejesel"><label for="gantt-y">Cada línea es</label>
    <select class="sel" id="gantt-y">${GANTT_EJES.map(([id, n]) => `<option value="${id}"${eje === id ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
  if (!filas.length) {
    return cab + ejeSel + emptyBox('Nada en estas doce semanas', 'Muévete de mes con las flechas, o quítale filtros a la búsqueda.') + sinFechaHtml(sinFecha);
  }
  // cabecera: los meses arriba y los días abajo
  let meses = '', dcel = '';
  let bloque = { m: -1, n: 0 };
  for (let i = 0; i < dias; i++) {
    const f = parseYmd(addDays(ini, i)), dow = f.getDay(), key = ymd(f);
    if (f.getMonth() !== bloque.m) {
      if (bloque.n) meses += `<span style="--n:${bloque.n}">${cap(MONTHS[bloque.m])}</span>`;
      bloque = { m: f.getMonth(), n: 0 };
    }
    bloque.n++;
    dcel += `<span class="gdia${dow === 0 || dow === 6 ? ' fin' : ''}${key === t ? ' hoy' : ''}" data-dia="${key}" data-act="dia-info">${f.getDate()}</span>`;
  }
  if (bloque.n) meses += `<span style="--n:${bloque.n}">${cap(MONTHS[bloque.m])}</span>`;
  const offHoy = t >= ini && t <= fin ? diffDays(t, ini) : -1;
  const marcaHoy = offHoy >= 0 ? `<i class="ghoy" style="--d:${offHoy}"></i>` : '';
  // una fila por pieza, agrupadas por campaña cuando las hay
  const grupos = new Map();
  const hayCamp = filas.some((x) => (x.p.campaign || '').trim());
  filas.forEach((x) => {
    const k = hayCamp ? ((x.p.campaign || '').trim() || SIN_CAMP) : '';
    (grupos.get(k) || grupos.set(k, []).get(k)).push(x);
  });
  const puede = esAdmin() && store.canWrite, arrastra = puede && eje === 'pieza';
  /* Los datos que necesita el arrastre: las fechas de verdad (no las recortadas por
     la ventana de doce semanas) y dónde quedó dibujada la barra. */
  const datosBarra = (p, r, d0, w) => `data-id="${esc(p.id)}" data-ini="${esc(r.ini)}" data-fin="${esc(r.fin)}" data-d="${d0}" data-w="${w}"`;
  const mangos = puede ? '<i class="gmango ini" aria-hidden="true"></i><i class="gmango fin" aria-hidden="true"></i>' : '';
  const pista = puede ? ' · arrástrala para moverla, o toma un borde para estirarla' : '';
  const fila = ({ p, r }) => {
    const d0 = Math.max(0, diffDays(r.ini, ini));
    const d1 = Math.min(dias - 1, diffDays(r.fin, ini));
    const st = statusOf(p.status);
    const corta = diffDays(r.ini, ini) < 0, larga = diffDays(r.fin, ini) > dias - 1;
    return `<div class="gfila"${arrastra ? ' draggable="true"' : ''} data-id="${esc(p.id)}">
      <div class="getq">
        <button class="getqb" data-act="open-post" data-id="${esc(p.id)}" title="${esc(p.title)}">
          <i style="--c:${st.color}"></i><span><b>${esc(p.title)}</b><small>${esc(fmtShort(p.date))}${p.assignees.length ? ' · ' + esc(p.assignees.map((a) => person(a).name.split(' ')[0]).join(', ')) : ''}</small></span></button>
        ${puede ? `<button class="iconbtn gcampb" data-act="camp-pieza" data-id="${esc(p.id)}" aria-label="Cambiar de campaña" title="Cambiar de campaña">${ic('folder', 15)}</button>` : ''}
      </div>
      <div class="gpista">${marcaHoy}
        <button class="gbar${puede ? ' gdrag' : ''}${r.estimado ? ' est' : ''}${corta ? ' corta-ini' : ''}${larga ? ' corta-fin' : ''}" style="--d:${d0};--w:${Math.max(1, d1 - d0 + 1)};--c:${st.color}"
          data-act="open-post" ${datosBarra(p, r, d0, Math.max(1, d1 - d0 + 1))} title="${esc(p.title)} · ${esc(fmtShort(r.ini))} a ${esc(fmtShort(r.fin))}${r.estimado ? ' (calculado)' : ''}${pista}">
          <span>${esc(p.title)}</span>${mangos}</button>
      </div></div>`;
  };
  // una sola línea por grupo, con las piezas repartidas en pisos
  const linea = (g) => {
    const items = g.items.map(({ p, r }) => ({
      p, r,
      d0: Math.max(0, diffDays(r.ini, ini)),
      d1: Math.min(dias - 1, diffDays(r.fin, ini)),
      corta: diffDays(r.ini, ini) < 0, larga: diffDays(r.fin, ini) > dias - 1
    }));
    const n = pisos(items);
    const suelta = puede && eje === 'campana';   // soltar una pieza aquí la cambia de campaña
    return `<div class="gfila gmulti${suelta ? ' ggrupo' : ''}"${suelta ? ` data-camp="${esc(g.k === SIN_CAMP ? '' : g.k)}"` : ''} style="--pisos:${n}">
      <div class="getq">${g.color ? `<i style="--c:${g.color}"></i>` : ''}<span><b>${esc(g.nombre)}</b><small>${g.items.length} pieza${g.items.length === 1 ? '' : 's'}</small></span>
        ${puede && eje === 'campana' ? `<button class="iconbtn gcampb" data-act="camp-menu" data-camp="${esc(g.k === SIN_CAMP ? '' : g.k)}" aria-label="Opciones de la campaña" title="Cambiarle el nombre">${ic('folder', 15)}</button>` : ''}
      </div>
      <div class="gpista">${marcaHoy}
        ${items.map((it) => { const st = statusOf(it.p.status); const w = Math.max(1, it.d1 - it.d0 + 1); return `<button class="gbar${puede ? ' gdrag' : ''}${it.r.estimado ? ' est' : ''}${it.corta ? ' corta-ini' : ''}${it.larga ? ' corta-fin' : ''}" ${datosBarra(it.p, it.r, it.d0, w)} style="--d:${it.d0};--w:${w};--c:${st.color};--piso:${it.piso}"
          data-act="open-post" title="${esc(it.p.title)} · ${esc(st.name)} · ${esc(fmtShort(it.r.ini))} a ${esc(fmtShort(it.r.fin))}${it.r.estimado ? ' (calculado)' : ''}${pista}">
          <span>${esc(it.p.title)}</span>${mangos}</button>`; }).join('')}
      </div></div>`;
  };
  const cuerpo = eje !== 'pieza'
    ? lineasGantt(filas, eje).map(linea).join('')
    : [...grupos.entries()].map(([k, arr]) => (k
    ? `<div class="ggrupo" data-camp="${esc(k === SIN_CAMP ? '' : k)}">
        <div class="gfila gcamp"><div class="getq gesq">${puede
          ? `<button class="gcampnom" data-act="camp-menu" data-camp="${esc(k === SIN_CAMP ? '' : k)}">${esc(k)} <b>${arr.length}</b></button>`
          : `${esc(k)} <b>${arr.length}</b>`}</div><div class="gpista">${marcaHoy}</div></div>
        ${arr.map(fila).join('')}</div>`
    : arr.map(fila).join('')
  )).join('');
  return cab + ejeSel + `<div class="gantt" id="gantt" data-hoy="${offHoy}">
      <div class="gcont" style="--dias:${dias}">
        <div class="gfila gmeses"><div class="getq gesq">${esc((GANTT_EJES.find((x) => x[0] === eje) || GANTT_EJES[0])[1])}</div><div class="gpista">${meses}</div></div>
        <div class="gfila gdias"><div class="getq gesq"></div><div class="gpista">${dcel}</div></div>
        ${cuerpo}
      </div></div>
    <p class="hint">Cada barra va desde que se empieza a trabajar la pieza hasta el día en que se publica. Las <b>rayadas</b> son un cálculo (una semana antes, o desde que la creaste): se fijan solas en cuanto muevas la barra, o poniendo <b>“se trabaja desde”</b> dentro de la pieza.${puede ? ' <b>Arrastra una barra</b> para correr las dos fechas juntas, o <b>tómala de un borde</b> para cambiar solo cuándo empieza o cuándo se publica.' : ''}${eje !== 'pieza' ? ' Cuando dos piezas de la misma línea se pisan, se ponen una debajo de la otra.' : ''}${puede && eje === 'campana' ? ' Y si la sueltas sobre otra línea, cambia de campaña.' : ''}</p>`
    + sinFechaHtml(sinFecha);
}
/* ===== Detalle: la misma información de la carta Gantt pero escrita, como una planilla.
   Es la vista que se imprime y la que se baja para abrir en Excel o en Sheets. ===== */
const DET_COLS = [
  ['fecha', 'Fecha', (p) => (p.date ? fmtShort(p.date) + (p.time ? ' · ' + p.time : '') : 'Sin fecha')],
  ['inicio', 'Se trabaja desde', (p) => { const r = tramo(p); return r ? fmtShort(r.ini) : ''; }],
  ['campana', 'Campaña / pilar', (p) => (p.campaign || '').trim() || '—'],
  ['titulo', 'Pieza', (p) => p.title],
  ['estado', 'Estado', (p) => statusOf(p.status).name],
  ['plataforma', 'Plataforma', (p) => p.platforms.map((x) => platOf(x).name).join(', ')],
  ['formato', 'Formato', (p) => (FORMATS.find((f) => f.id === p.format) || { name: p.format }).name],
  ['prioridad', 'Prioridad', (p) => (p.priority === 'alta' ? 'Alta' : 'Normal')],
  ['gente', 'Responsables', (p) => p.assignees.map((x) => person(x).name).join(', ')],
  ['copy', 'Copy / texto', (p) => (p.caption || '').trim()],
  ['estructura', 'Estructura', (p) => (tablaValida(p.guionTabla)
    ? p.guionTabla.filas.map((f) => f.map((c, i) => (String(c || '').trim() ? `${p.guionTabla.cols[i] || ''}: ${String(c).trim()}` : '')).filter(Boolean).join(' · ')).join('\n')
    : '')],
  ['guion', 'Guión / voz en off', (p) => (sinVoz(p) ? '' : textoVoz(p.guion))],
  ['spotify', 'Canción', (p) => { const s = spotifyDatos(p.spotify); return s ? `${SPOTI_NOMBRE[s.tipo]}: ${s.url}` : ''; }],
  ['notas', 'Comentarios de la estructura', (p) => (p.guionNotas || []).map((n) => `${person(n.by).name}: ${n.text}`).join(' · ')],
  ['enlaces', 'Enlaces', (p) => (p.links || []).map((l) => `${l.label || ''} ${l.url}`.trim()).join(' · ')],
  ['archivos', 'Archivos', (p) => String(pieceFiles(p, true).length || '')],
  ['checklist', 'Checklist', (p) => (p.checklist || []).map((c) => `${c.done ? '[x]' : '[ ]'} ${c.text}`).join(' · ')]
];
// Qué columnas se ven (las largas se pueden apagar para que quepa)
const DET_KEY = 'crono_det_cols';
const DET_POR_DEFECTO = ['fecha', 'inicio', 'campana', 'titulo', 'estado', 'plataforma', 'formato', 'gente', 'copy', 'estructura', 'guion'];
function detCols() {
  let g = null;
  try { g = JSON.parse(localStorage.getItem(DET_KEY) || 'null'); } catch (e) { g = null; }
  const ids = Array.isArray(g) && g.length ? g : DET_POR_DEFECTO;
  return DET_COLS.filter(([id]) => ids.includes(id));
}
const guardarDetCols = (ids) => { try { localStorage.setItem(DET_KEY, JSON.stringify(ids)); } catch (e) { /* sin espacio */ } };
/* Qué entra en la planilla: un rango de fechas y, si se quiere, un tipo de contenido.
   Mientras no se toque nada, son las mismas doce semanas de la carta Gantt. */
const DET_F = 'crono_det_filtros';
const DET_FILTROS = Object.assign({ desde: '', hasta: '', formato: '', sinFecha: true }, (() => {
  try { return JSON.parse(localStorage.getItem(DET_F) || '{}'); } catch (e) { return {}; }
})());
const guardarDetFiltros = () => { try { localStorage.setItem(DET_F, JSON.stringify(DET_FILTROS)); } catch (e) { /* sin espacio */ } };
function rangoDetalle() {
  const { ini, dias } = rangoGantt();
  return {
    ini: DET_FILTROS.desde || ini,
    fin: DET_FILTROS.hasta || addDays(ini, dias - 1),
    propio: !!(DET_FILTROS.desde || DET_FILTROS.hasta)
  };
}
function piezasDetalle() {
  const { ini, fin, propio } = rangoDetalle();
  const f = DET_FILTROS.formato;
  const tipo = (p) => !f || p.format === f || p.platforms.includes(f);
  const todas = filtered().filter(tipo);
  const dentro = todas.filter((p) => p.date && p.date >= ini && p.date <= fin);
  const sin = DET_FILTROS.sinFecha ? todas.filter((p) => !p.date) : [];
  return { ini, fin, propio, filas: dentro.concat(sin).sort(sortPosts) };
}
// El título de lo que se está mirando, que es también el del papel
const tituloDetalle = (ini, fin) => {
  const f = DET_FILTROS.formato;
  const nom = f ? ((FORMATS.find((x) => x.id === f) || PLATFORMS.find((x) => x.id === f) || {}).name || '') : '';
  return `${cap(fmtLong(ini))} a ${fmtLong(fin)}${nom ? ' · ' + nom : ''}`;
};
function viewDetalle() {
  const { ini, fin, propio, filas } = piezasDetalle();
  const cols = detCols();
  const cab = calNav(`${cap(MS[parseYmd(ini).getMonth()])} — ${cap(MS[parseYmd(fin).getMonth()])} ${parseYmd(fin).getFullYear()}`, propio ? 'rango propio' : '12 semanas');
  const acc = `<div class="detacts">
    <div class="detrango">
      <div><label class="lbl" for="det-desde">Desde</label><input class="field" id="det-desde" type="date" value="${esc(DET_FILTROS.desde || ini)}"></div>
      <div><label class="lbl" for="det-hasta">Hasta</label><input class="field" id="det-hasta" type="date" value="${esc(DET_FILTROS.hasta || fin)}"></div>
      <div><label class="lbl" for="det-tipo">Tipo de contenido</label>
        <select class="sel" id="det-tipo">
          <option value="">Todo el contenido</option>
          <optgroup label="Formato">${FORMATS.map((f) => `<option value="${f.id}"${DET_FILTROS.formato === f.id ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</optgroup>
          <optgroup label="Plataforma">${PLATFORMS.map((p) => `<option value="${p.id}"${DET_FILTROS.formato === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</optgroup>
        </select></div>
    </div>
    <div class="chips detchips">
      <button class="chip${DET_FILTROS.sinFecha ? ' on' : ''}" data-act="det-sinfecha">${ic('check', 14)} Incluir las sin fecha</button>
      ${propio || DET_FILTROS.formato || !DET_FILTROS.sinFecha ? `<button class="chip" data-act="det-limpiar">${ic('x', 14)} Volver a las 12 semanas</button>` : ''}
    </div>
    <div class="gridbtn dos">
      <button class="btn ghost sm" data-act="det-bajar">${ic('download', 16)} Bajar para Excel</button>
      <button class="btn ghost sm" data-act="det-imprimir">${ic('table', 16)} Imprimir / PDF</button>
    </div>
    <button class="chip ancho" data-act="det-cols">${ic('sliders', 15)} Qué columnas se ven <b>${cols.length}</b></button>
    ${S.detCols ? `<div class="gridbtn tres detcolsel">${DET_COLS.map(([id, nom]) => `<button class="chip${cols.some((c) => c[0] === id) ? ' on' : ''}" data-act="det-col" data-v="${id}">${esc(nom)}</button>`).join('')}</div>` : ''}
  </div>`;
  if (!filas.length) return cab + acc + emptyBox('Nada en este rango', 'Cambia las fechas o el tipo de contenido, o quítale filtros a la búsqueda.');
  const celda = (p, [id, , val]) => {
    const v = val(p) || '';
    if (id === 'titulo') return `<td class="dettit"><button class="lnk" data-act="open-post" data-id="${esc(p.id)}">${esc(v)}</button></td>`;
    if (id === 'estado') return `<td><span class="detest" style="--c:${statusOf(p.status).color}">${esc(v)}</span></td>`;
    if (id === 'estructura' && tablaValida(p.guionTabla)) {
      const t = p.guionTabla;
      return `<td class="detlargo"><div class="detcel detestr"><b>${t.filas.length} fila${t.filas.length === 1 ? '' : 's'}</b>${t.filas.map((f) =>
        `<span>${f.map((c, i) => (String(c || '').trim() ? `<i>${esc(t.cols[i] || '')}</i> ${esc(String(c).trim())}` : '')).filter(Boolean).join(' · ')}</span>`).join('')}</div></td>`;
    }
    if (['copy', 'guion', 'notas', 'checklist', 'enlaces'].includes(id)) {
      return `<td class="detlargo"><div class="detcel">${esc(v).replace(/\n/g, '<br>')}</div></td>`;
    }
    return `<td>${esc(v).replace(/\n/g, '<br>')}</td>`;
  };
  const cuerpo = filas.map((p) => `<tr>${cols.map((c) => celda(p, c)).join('')}</tr>`).join('');
  return cab + acc + `<div class="detbox" id="detbox">
      <div class="detmeta">${esc(CFG.APP_NAME)} · ${esc(fmtLong(ini))} a ${esc(fmtLong(fin))} · ${filas.length} pieza${filas.length === 1 ? '' : 's'}</div>
      <table class="dettabla"><thead><tr>${cols.map(([, n]) => `<th>${esc(n)}</th>`).join('')}</tr></thead>
      <tbody>${cuerpo}</tbody></table>
    </div>
    ${detallePrintHtml()}
    <p class="hint">La misma información de la carta Gantt, escrita. <b>Bajar para Excel</b> deja un archivo que se abre en Excel, Numbers o Google Sheets; <b>Imprimir</b> saca solo esta planilla, sin los menús.</p>`;
}
/* ===== La hoja impresa =====
   No se imprime la pantalla: se arma un documento aparte, pensado para el papel. Así
   sale exactamente igual desde el computador y desde el teléfono, y da lo mismo cómo se
   mande a imprimir (el botón de la app o el menú Compartir → Imprimir del celular).
   Arriba, la planilla compacta —solo los datos cortos, muchas piezas por hoja—; abajo,
   el detalle largo de cada una, corrido, para no dejar media hoja en blanco por una
   casilla angosta que estira toda la fila. */
const DET_LARGAS = ['copy', 'estructura', 'guion', 'notas', 'enlaces', 'checklist'];
/* Cuánto espacio pide cada columna en el papel. Se reparte proporcionalmente entre las
   que estén puestas, así la hoja siempre queda del ancho de la página, salga del
   computador o del teléfono. */
const DET_ANCHO = { fecha: 9, inicio: 9, campana: 15, titulo: 24, estado: 13, plataforma: 11, formato: 11, gente: 12, prioridad: 8, archivos: 6, spotify: 15 };
const DET_CORTO = { inicio: 'Desde', campana: 'Campaña', plataforma: 'Red', gente: 'Quién', formato: 'Formato', archivos: 'Arch.', spotify: 'Canción' };
function detallePrintHtml() {
  const { ini, fin, filas } = piezasDetalle();
  const cols = detCols();
  const cortas = cols.filter(([id]) => !DET_LARGAS.includes(id));
  const largas = cols.filter(([id]) => DET_LARGAS.includes(id));
  const hoy = new Date();
  const cab = `<header class="pcab">
      <div><h1>${esc(CFG.APP_NAME)}</h1><p>${esc(tituloDetalle(ini, fin))}</p></div>
      <div class="pmeta"><b>${filas.length} pieza${filas.length === 1 ? '' : 's'}</b>
        <span>${esc(fmtLong(ymd(hoy)))} · ${String(hoy.getHours()).padStart(2, '0')}:${String(hoy.getMinutes()).padStart(2, '0')}</span></div>
    </header>`;
  if (!filas.length) return `<div class="detprint">${cab}<p class="pvacio">No hay piezas en este rango.</p></div>`;
  const celda = (p, [id, , val]) => {
    const v = val(p) || '';
    if (id === 'estado') return `<td class="pest"><i style="background:${statusOf(p.status).color}"></i>${esc(v)}</td>`;
    if (id === 'titulo') return `<td class="ptit">${esc(v)}</td>`;
    return `<td>${esc(v)}</td>`;
  };
  const suma = cortas.reduce((x, [id]) => x + (DET_ANCHO[id] || 10), 0) || 1;
  const grupo = `<colgroup>${cortas.map(([id]) => `<col style="width:${((DET_ANCHO[id] || 10) / suma * 100).toFixed(2)}%">`).join('')}</colgroup>`;
  const tabla = `<table class="ptabla">${grupo}<thead><tr>${cortas.map(([id, n]) => `<th>${esc(DET_CORTO[id] || n)}</th>`).join('')}</tr></thead>
    <tbody>${filas.map((p) => `<tr>${cortas.map((c) => celda(p, c)).join('')}</tr>`).join('')}</tbody></table>`;
  // el detalle largo, solo de las piezas que tienen algo que mostrar
  const bloques = largas.length ? filas.map((p) => {
    const partes = largas.map(([id, nom, val]) => {
      if (id === 'estructura' && tablaValida(p.guionTabla)) {
        const t = p.guionTabla;
        return `<div class="pcampo"><h4>${esc(nom)}</h4><ol class="pestr">${t.filas.map((f) =>
          `<li>${f.map((c, i) => (String(c || '').trim() ? `<b>${esc(t.cols[i] || '')}</b> ${esc(String(c).trim())}` : '')).filter(Boolean).join(' · ')}</li>`).join('')}</ol></div>`;
      }
      const v = (val(p) || '').trim();
      if (!v) return '';
      // cada párrafo con su propio espacio chico: una línea en blanco entera gasta hoja
      const parrafos = v.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
      return `<div class="pcampo"><h4>${esc(nom)}</h4>${parrafos.map((x) => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('')}</div>`;
    }).filter(Boolean);
    if (!partes.length) return '';
    return `<section class="ppieza">
      <h3><span class="pfecha">${esc(p.date ? fmtShort(p.date) : 'Sin fecha')}</span>${esc(p.title)}
        <small>${esc([(p.campaign || '').trim(), statusOf(p.status).name, (FORMATS.find((f) => f.id === p.format) || {}).name || ''].filter(Boolean).join(' · '))}</small></h3>
      <div class="pcampos">${partes.join('')}</div></section>`;
  }).filter(Boolean).join('') : '';
  return `<div class="detprint">${cab}${tabla}
    ${bloques ? `<h2 class="pdet">El detalle de cada pieza</h2><div class="pdetalle">${bloques}</div>` : ''}</div>`;
}

// El archivo que se baja: separado por punto y coma, que es lo que Excel en español espera
function detalleCsv() {
  const { filas } = piezasDetalle();
  const cols = detCols();
  const cel = (s) => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  const lineas = [cols.map(([, n]) => cel(n)).join(';')]
    .concat(filas.map((p) => cols.map(([, , v]) => cel(v(p) || '')).join(';')));
  return '\uFEFF' + lineas.join('\r\n') + '\r\n';
}

const sinFechaHtml = (arr) => (arr.length ? `<section class="group"><h3>Sin fecha <b>${arr.length}</b></h3>
  <div class="chips">${arr.map((p) => `<button class="chip" style="--c:${statusOf(p.status).color}" data-act="open-post" data-id="${esc(p.id)}">${esc(p.title)}</button>`).join('')}</div></section>` : '');
// Deja la carta Gantt mirando el día de hoy en cuanto se dibuja
function ubicarGantt() {
  const g = document.getElementById('gantt'); if (!g) return;
  const off = +g.dataset.hoy;
  if (!(off >= 0)) return;
  const dia = parseFloat(getComputedStyle(g).getPropertyValue('--dia')) || 26;
  g.scrollLeft = Math.max(0, off * dia - dia * 3);
}

/* ---------- Campañas: cambiarles el nombre de una vez y mover piezas entre ellas ---------- */
const SIN_CAMP = 'Sin campaña';
const campanas = () => [...new Set(S.db.posts.map((p) => (p.campaign || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
const piezasDeCampana = (c) => S.db.posts.filter((p) => (p.campaign || '').trim() === String(c || '').trim());
// Guarda sin hacer ruido: cambiar la etiqueta de un grupo no es un cambio de contenido que avisar
async function guardarCampana(post, campana) {
  await save('posts', Object.assign({}, post, { campaign: campana, updatedAt: nowISO(), updatedBy: S.me.id }));
}
async function renombrarCampana(viejo, nuevo) {
  const piezas = piezasDeCampana(viejo);
  if (!piezas.length) return 0;
  for (const p of piezas) await guardarCampana(p, nuevo);
  return piezas.length;
}
// Mover una pieza de campaña (arrastrándola o desde su menú)
async function moverDeCampana(id, campana) {
  const p = S.db.posts.find((x) => x.id === id);
  if (!p || !requireWrite()) return;
  const antes = (p.campaign || '').trim(), ahora = String(campana || '').trim();
  if (antes === ahora) return;
  await guardarCampana(p, ahora);
  await log(p, 'edit', ahora ? `movió “${p.title}” a la campaña ${ahora}` : `sacó “${p.title}” de la campaña ${antes}`);
  renderMain();
  toast(ahora ? `“${p.title}” → ${ahora}` : `“${p.title}” quedó sin campaña`, 3000);
}
// El menú de una campaña: nombre para todas sus piezas, o sacárselo a todas
function menuCampana(nombre) {
  if (!esAdmin()) return;
  const piezas = piezasDeCampana(nombre);
  const conFecha = piezas.filter((p) => p.date).map((p) => p.date).sort();
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>${esc(nombre || SIN_CAMP)}</h2><span style="width:40px"></span></div>
    <div class="pb">
      <div class="track">
        <div><span>Piezas</span><b>${piezas.length}</b></div>
        <div><span>Desde</span><b>${conFecha.length ? esc(fmtShort(conFecha[0])) : '—'}</b></div>
        <div><span>Hasta</span><b>${conFecha.length ? esc(fmtShort(conFecha[conFecha.length - 1])) : '—'}</b></div>
      </div>
      ${nombre ? `<label class="lbl">Nombre <small>se le cambia a las ${piezas.length}</small></label>
        <input class="field" id="camp-nombre" value="${esc(nombre)}">` : '<p class="hint">Estas piezas todavía no tienen campaña. Arrástralas a una, o usa el botón de carpeta de cada una.</p>'}
      <label class="lbl">Las piezas</label>
      <div class="vlist">${piezas.slice(0, 40).map((p) => `<button class="vrow" data-act="open-post" data-id="${esc(p.id)}"><b>${esc(p.date ? fmtShort(p.date) : 'sin fecha')}</b><span>${esc(p.title)}</span><small>${esc(formatName(p.format))}</small></button>`).join('')}</div>
    </div>
    <div class="pf">${nombre ? `<button class="btn ghost danger" data-act="camp-quitar" data-camp="${esc(nombre)}">${ic('x', 17)} Quitársela a todas</button>
      <button class="btn" data-act="camp-guardar" data-camp="${esc(nombre)}">Guardar</button>` : '<button class="btn block" data-act="sheet-close">Listo</button>'}</div>`, true);
}
// ¿En qué campaña va esta pieza?
function elegirCampana(id) {
  const p = S.db.posts.find((x) => x.id === id); if (!p || !esAdmin()) return;
  const actual = (p.campaign || '').trim();
  const lista = campanas();
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Campaña</h2><span style="width:40px"></span></div>
    <div class="pb">
      <p class="hint" style="margin-top:0">${esc(p.title)}</p>
      <div class="vlist">
        ${lista.map((c) => `<button class="vrow${c === actual ? ' on' : ''}" data-act="camp-poner" data-id="${esc(p.id)}" data-camp="${esc(c)}"><b>${ic('folder', 16)}</b><span>${esc(c)}</span><small>${piezasDeCampana(c).length}</small>${c === actual ? ic('check', 16) : ''}</button>`).join('')}
        <button class="vrow${actual ? '' : ' on'}" data-act="camp-poner" data-id="${esc(p.id)}" data-camp=""><b>${ic('x', 16)}</b><span>${SIN_CAMP}</span>${actual ? '' : ic('check', 16)}</button>
      </div>
      <label class="lbl">Una campaña nueva</label>
      <div class="addrow"><input class="field" id="camp-nueva" placeholder="Ej. Verano 2027" autocomplete="off"><button class="btn sm" data-act="camp-nueva" data-id="${esc(p.id)}">${ic('plus', 16)}</button></div>
    </div>`, true);
}

/* ---------- línea: el cronograma que baja ---------- */
/* El lunes de la semana de un día, y cómo se lee esa semana. Sirven para poner
   una división entre semana y semana en la línea del cronograma. */
const lunesDe = (d) => addDays(d, -((parseYmd(d).getDay() + 6) % 7));
/* La semana se parte cuando cambia de mes, porque así se dibuja la línea */
const claveSemana = (d) => { const f = parseYmd(d); return `${f.getFullYear()}-${f.getMonth()}|${lunesDe(d)}`; };
const rangoSemana = (lun) => {
  const a = parseYmd(lun), b = parseYmd(addDays(lun, 6));
  return a.getMonth() === b.getMonth()
    ? `Semana del ${a.getDate()} al ${b.getDate()} de ${MS[b.getMonth()]}`
    : `Semana del ${a.getDate()} ${MS[a.getMonth()]} al ${b.getDate()} ${MS[b.getMonth()]}`;
};
function viewLinea() {
  const c = S.cursor, desde = `${c.getFullYear()}-${pad(c.getMonth() + 1)}-01`, t = today();
  const todas = filtered();
  const ps = todas.filter((p) => p.date && p.date >= desde).sort(sortPosts);
  const atras = todas.filter((p) => p.date && p.date < desde).length;
  const cab = calNav(`Desde ${MONTHS[c.getMonth()]} ${c.getFullYear()}`, atras ? `${atras} más atrás` : '');
  if (!ps.length) return cab + emptyBox('Nada de aquí en adelante', 'Vuelve a meses anteriores con las flechas, o crea una pieza nueva.') + sinFechaHtml(todas.filter((p) => !p.date));
  const dias = [];
  ps.forEach((p) => {
    const ult = dias[dias.length - 1];
    if (ult && ult.d === p.date) ult.ps.push(p); else dias.push({ d: p.date, ps: [p] });
  });
  // cuántas piezas caen en cada semana, para anunciarlo en su división
  const porSem = {};
  dias.forEach(({ d, ps: arr }) => { const k = claveSemana(d); porSem[k] = (porSem[k] || 0) + arr.length; });
  const semHoy = claveSemana(t);
  let mes = '', sem = '', html = '';
  dias.forEach(({ d, ps: arr }) => {
    const f = parseYmd(d), mk = `${f.getFullYear()}-${f.getMonth()}`;
    if (mk !== mes) { html += `${mes ? '</div></section>' : ''}<section class="lmes"><h3>${cap(MONTHS[f.getMonth()])} <small>${f.getFullYear()}</small></h3><div class="ldias">`; mes = mk; sem = ''; }
    const ks = claveSemana(d);
    if (ks !== sem) {
      sem = ks;
      const n = porSem[ks] || 0;
      html += `<div class="lsem${ks === semHoy ? ' ahora' : ''}"><b>${esc(rangoSemana(lunesDe(d)))}</b><span>${ks === semHoy ? 'esta semana · ' : ''}${n} pieza${n === 1 ? '' : 's'}</span><i></i></div>`;
    }
    const cuando = d === t ? 'hoy' : d === addDays(t, 1) ? 'mañana' : d < t ? 'ya pasó' : `en ${diffDays(d, t)} día${diffDays(d, t) === 1 ? '' : 's'}`;
    html += `<div class="ldia${d === t ? ' hoy' : ''}${d < t ? ' pasado' : ''}">
      <div class="lfecha"><b>${f.getDate()}</b><small>${DAYS[f.getDay()].slice(0, 3)}</small><em>${esc(cuando)}</em></div>
      <div class="lcards">${arr.map((p) => card(p, { noDate: true, campana: true })).join('')}</div>
    </div>`;
  });
  if (mes) html += '</div></section>';
  return cab + `<div class="linea">${html}</div>` + sinFechaHtml(todas.filter((p) => !p.date));
}

// Agenda y Tablero viven juntos: arriba se elige con qué ojos mirar las piezas
function viewPiezas() {
  const sel = `<div class="feedtop piezastop">
    <div class="vistasel" role="group" aria-label="Cómo ver las piezas">${PIEZAS_VISTAS.map(([id, n, i]) => `<button class="vbtn${S.piezasVista === id ? ' on' : ''}" data-act="piezas-vista" data-v="${id}" title="${esc(n)}" aria-label="${esc(n)}">${ic(i, 17)}<span>${esc(n)}</span></button>`).join('')}</div>
  </div>`;
  return sel + (S.piezasVista === 'tablero' ? viewBoard() : viewList());
}
function viewList() {
  const t = today(), ps = filtered().sort(sortPosts);
  const g = { late: [], today: [], tomorrow: [], week: [], later: [], nodate: [], done: [] };
  ps.forEach((p) => {
    if (p.status === 'publicado') g.done.push(p);
    else if (!p.date) g.nodate.push(p);
    else if (p.date < t) g.late.push(p);
    else if (p.date === t) g.today.push(p);
    else if (p.date === addDays(t, 1)) g.tomorrow.push(p);
    else if (p.date <= addDays(t, 7)) g.week.push(p);
    else g.later.push(p);
  });
  const sec = (title, arr, cls = '') => arr.length ? `<section class="group ${cls}"><h3>${title} <b>${arr.length}</b></h3><div class="list">${arr.map((p) => card(p)).join('')}</div></section>` : '';
  const html = sec('Atrasadas', g.late, 'late') + sec('Hoy', g.today) + sec('Mañana', g.tomorrow) + sec('Esta semana', g.week) + sec('Más adelante', g.later) + sec('Sin fecha', g.nodate) +
    (g.done.length ? `<details class="group"><summary>Publicadas <b>${g.done.length}</b></summary><div class="list">${g.done.slice().reverse().map((p) => card(p)).join('')}</div></details>` : '');
  return html || emptyBox('Aún no hay piezas', 'Crea la primera para empezar tu cronograma.');
}

function viewBoard() {
  const ps = filtered().sort(sortPosts);
  return `<div class="board">${STATUSES.map((s) => {
    const arr = ps.filter((p) => p.status === s.id);
    return `<section class="col" data-status="${s.id}"><h3><i style="background:${s.color}"></i>${esc(s.name)}<b>${arr.length}</b></h3>
      <div class="cards">${arr.length ? arr.map((p) => card(p, { drag: true })).join('') : '<div class="empty-col">Sin piezas</div>'}</div></section>`;
  }).join('')}</div>`;
}

/* ---------- vista: entregas (archivos) ---------- */
function fileTile(f) {
  const src = fileSrc(f);
  const thumb = miniMedia(f) || `<span class="ext">${esc((extOf(f) || '?').slice(0, 4).toUpperCase())}</span>`;
  return `<div class="ftile" data-act="file-open" data-f="${esc(f.id)}">
    <div class="fthumb">${thumb}${f.version > 1 || f.versions > 1 ? `<i class="vtag">v${f.version}</i>` : ''}</div>
    <div class="fmeta"><b>${esc(f.name)}</b><small>${esc(prettySize(f.size))}${f.versions > 1 ? ` · ${f.versions} versiones` : ''}</small></div>
    <button class="fdl" data-act="file-dl" data-f="${esc(f.id)}" aria-label="Descargar ${esc(f.name)}">${ic('download', 18)}</button>
  </div>`;
}
function viewFiles() {
  const groups = projects(S.lastOnly);
  const totalFiles = groups.reduce((a, g) => a + g.files, 0);
  const head = `<div class="fhead">
      <button class="volver" data-act="nav" data-v="dash">${ic('left', 16)} Panel</button>
      <h2 class="subtit">Entregas</h2>
      <div class="chips"><button class="chip${S.lastOnly ? ' on' : ''}" data-act="toggle-last">${ic('check', 15)} Solo última versión</button>
      <button class="chip${S.conPrompts ? ' on' : ''}" data-act="toggle-prompts">${ic('copy', 15)} Con prompt para IA</button>
      <button class="btn ghost sm" data-act="dl-all">${ic('download', 16)} Todo</button>
      <button class="btn ghost sm" data-act="espacio">${ic('folder', 15)} Espacio</button></div>
      <small>${groups.length} proyecto${groups.length === 1 ? '' : 's'} · ${totalFiles} archivo${totalFiles === 1 ? '' : 's'}</small></div>`;
  if (!groups.length) return head + emptyBox('Todavía no hay entregas', 'Cada pieza con archivos o enlaces aparece aquí, agrupada por proyecto.');
  const body = groups.map((g) => {
    const open = S.openProject === g.name;
    const piezas = g.posts.map(({ post, files }) => {
      const links = post.links || [];
      return `<details class="pz"${files.length || links.length ? '' : ''}>
        <summary><span class="dotst" style="background:${statusOf(post.status).color}"></span><b>${esc(post.title)}</b>
          <small>${post.date ? esc(fmtShort(post.date)) : 'sin fecha'}${files.length ? ' · ' + files.length + ' arch.' : ''}${links.length ? ' · ' + links.length + ' enl.' : ''}</small></summary>
        <div class="pzbody">
          ${files.length ? tandas(files).map((t, i) => `<div class="tanda"><span class="tlbl">${esc(i ? tandaLabel(t) : 'Lo último · ' + tandaLabel(t))}</span>
            <div class="fgrid">${t.files.map(fileTile).join('')}</div></div>`).join('') : '<p class="hint">Sin archivos subidos.</p>'}
          ${links.length ? `<div class="flinks">${links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${ic('link', 15)}${esc(l.label || l.url)}</a>`).join('')}</div>` : ''}
          <div class="pzacts">
            ${files.length ? `<button class="btn ghost sm" data-act="exp-open" data-id="${esc(post.id)}">${ic('download', 15)} Para publicar</button>
            <button class="btn ghost sm" data-act="dl-piece" data-id="${esc(post.id)}">${ic('download', 15)} Descargar pieza</button>` : ''}
            <button class="btn ghost sm" data-act="pr-open" data-id="${esc(post.id)}">${ic('copy', 15)} Prompt IA</button>
            <button class="btn ghost sm" data-act="open-post" data-id="${esc(post.id)}">Abrir pieza</button></div>
        </div></details>`;
    }).join('');
    return `<section class="box proj">
      <h3 class="projh"><button class="projt" data-act="toggle-project" data-p="${esc(g.name)}">${ic('folder', 18)}<span>${esc(g.name)}</span></button>
        <button class="btn ghost sm" data-act="dl-project" data-p="${esc(g.name)}">${ic('download', 15)} ZIP</button></h3>
      <small class="projs">${g.posts.length} pieza${g.posts.length === 1 ? '' : 's'} · ${g.files} archivo${g.files === 1 ? '' : 's'}${g.size ? ' · ' + prettySize(g.size) : ''}</small>
      <div class="pzs"${open ? '' : ''}>${piezas}</div></section>`;
  }).join('');
  return head + body;
}

function entriesOfPost(p, lastOnly) {
  return pieceFiles(p, lastOnly).map((f) => ({ name: f.name, file: f }));
}
function entriesOfProject(name, lastOnly) {
  const out = [];
  filtered(true).filter((p) => projectName(p) === name).forEach((p) => {
    const carpeta = slugify(p.title, 'pieza');
    const archivos = pieceFiles(p, lastOnly);
    archivos.forEach((f) => out.push({ name: `${carpeta}/${f.name}`, file: f }));
    if (S.conPrompts && (archivos.length || pendientesDe(p).length)) {
      const texto = promptDe(p, tipoTarea(p));
      out.push({ name: `${carpeta}/PROMPT.txt`, file: { name: 'PROMPT.txt', blob: new Blob([texto], { type: 'text/plain' }) } });
    }
  });
  return out;
}

/* ---------- ver un archivo ---------- */
/* ---------- ver un documento sin bajarlo ----------
   Las planillas, los documentos y las presentaciones se abren aquí mismo
   (documentos.js los lee por dentro). Lo que no se sabe abrir sigue teniendo
   su botón de descargar. */
let DOCV = null;   // { fid, nombre, datos, hoja }
const verDocAqui = (f) => !!(f && window.Doc && !esMediaOAudio(f) && !isPdf(f) && Doc.puedeVer(f.name));
function soltarDoc() { if (DOCV) { try { Doc.soltar(DOCV.datos); } catch (e) { /* nada */ } DOCV = null; } }

async function abrirDocumento(file) {
  const caja = $('#docvisor');
  if (!caja) return;
  try {
    const blob = await fetchFile(file);
    const datos = await Doc.ver(blob, file.name);
    if (!$('#docvisor')) { Doc.soltar(datos); return; }     // cerraron la hoja mientras tanto
    soltarDoc();
    DOCV = { fid: file.id, nombre: file.name, datos, hoja: 0 };
    pintarDocumento();
  } catch (e) {
    caja.innerHTML = `<div class="noprev"><span class="ext">${esc((extOf(file) || '?').toUpperCase())}</span>
      <p class="hint">No se pudo abrir aquí: ${esc(e.message || e)}. Descárgalo para verlo.</p></div>`;
  }
}
function pintarDocumento() {
  const caja = $('#docvisor');
  if (!caja || !DOCV) return;
  caja.innerHTML = docHtml(DOCV.datos, DOCV.hoja);
  caja.scrollTop = 0;
  // una planilla se puede traer a la pieza tal cual, con sus imágenes
  const pf = $('#pfarchivo');
  if (pf && DOCV.datos.tipo === 'hoja' && esAdmin() && store.canWrite && !$('[data-act="doc-aestructura"]')) {
    pf.insertAdjacentHTML('afterbegin', `<button class="btn ghost" data-act="doc-aestructura" data-f="${esc(DOCV.fid)}" title="Traer esta hoja a la Estructura de la pieza">${ic('table', 17)} A la Estructura</button>`);
  }
}
function docHtml(d, cual) {
  if (!d) return '';
  const aviso = d.aviso ? `<p class="hint">${ic('alert', 14)} ${esc(d.aviso)}</p>` : '';
  if (d.tipo === 'hoja') {
    const h = d.hojas[Math.min(cual || 0, d.hojas.length - 1)] || d.hojas[0];
    const saltar = {};                                       // celdas que se comió una unión
    (h.unidas || []).forEach((u) => {
      for (let f = u.f1; f <= u.f2; f++) for (let c = u.c1; c <= u.c2; c++) if (f !== u.f1 || c !== u.c1) saltar[f + ':' + c] = true;
    });
    const union = {};
    (h.unidas || []).forEach((u) => { union[u.f1 + ':' + u.c1] = u; });
    const celda = (txt, imgs, f, c) => {
      const u = union[f + ':' + c];
      const span = u ? `${u.c2 > u.c1 ? ` colspan="${u.c2 - u.c1 + 1}"` : ''}${u.f2 > u.f1 ? ` rowspan="${u.f2 - u.f1 + 1}"` : ''}` : '';
      const fotos = (imgs || []).map((m) => `<img src="${esc(m.url)}" alt="" loading="lazy" data-act="doc-foto" data-u="${esc(m.url)}">`).join('');
      return `<td${span}>${fotos ? `<div class="docimgs">${fotos}</div>` : ''}${esc(txt).replace(/\n/g, '<br>')}</td>`;
    };
    const filas = h.filas.map((fila, f) => `<tr>${fila.map((txt, c) => (saltar[f + ':' + c] ? '' : celda(txt, (h.imgs || {})[f + ':' + c], f, c))).join('')}</tr>`).join('');
    return `${aviso}${d.hojas.length > 1 ? `<div class="dochojas">${d.hojas.map((x, i) => `<button class="chip${i === (cual || 0) ? ' on' : ''}" data-act="doc-hoja" data-i="${i}">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
      <div class="dochoja"><table class="docxls">${filas}</table></div>`;
  }
  if (d.tipo === 'doc') {
    return aviso + `<div class="docpapel">${d.partes.map((p) => {
      if (p.que === 'tabla') return `<table class="docxls">${p.filas.map((f) => `<tr>${f.map((c) => `<td>${esc(c).replace(/\n/g, '<br>')}</td>`).join('')}</tr>`).join('')}</table>`;
      const fotos = (p.imgs || []).map((m) => `<img src="${esc(m.url)}" alt="" loading="lazy" data-act="doc-foto" data-u="${esc(m.url)}">`).join('');
      const t = esc(p.txt).replace(/\n/g, '<br>');
      if (p.titulo) return `<h${Math.min(p.titulo + 1, 4)}>${t}</h${Math.min(p.titulo + 1, 4)}>${fotos}`;
      return `<p${p.lista ? ' class="docli"' : ''}>${t}</p>${fotos}`;
    }).join('')}</div>`;
  }
  if (d.tipo === 'diapos') {
    return aviso + `<div class="docdiapos">${d.diapos.map((s) => `<div class="docdiapo"><b>${s.n}</b>
      ${(s.imgs || []).map((m) => `<img src="${esc(m.url)}" alt="" loading="lazy" data-act="doc-foto" data-u="${esc(m.url)}">`).join('')}
      ${s.textos.map((t) => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('') || '<p class="hint">(sin texto)</p>'}</div>`).join('')}</div>`;
  }
  if (d.tipo === 'texto') return aviso + `<pre class="doctexto">${esc(d.txt)}</pre>`;
  if (d.tipo === 'lista') {
    return aviso + `<div class="doclista">${d.archivos.map((f) => `<div><span>${esc(f.nombre)}</span><small>${esc(prettySize(f.peso))}</small></div>`).join('')}</div>`;
  }
  return '';
}

/* De la planilla a la Estructura de la pieza: las filas con su texto y, en las
   casillas donde había una imagen pegada, la misma imagen (que se sube a la pieza
   como material de apoyo). Es lo que antes había que rehacer a mano. */
async function traerHojaAEstructura(fid) {
  const hit = findFile(fid);
  if (!hit || !DOCV || !DOCV.datos || DOCV.datos.tipo !== 'hoja') return;
  if (!esAdmin() || !requireWrite()) return;
  const post = S.db.posts.find((p) => p.id === hit.post.id) || hit.post;
  const h = DOCV.datos.hojas[DOCV.hoja] || DOCV.datos.hojas[0];
  const imgs = h.imgs || {};
  const tieneImg = (f, c) => !!(imgs[f + ':' + c] || []).length;

  // filas y columnas que de verdad traen algo (las vacías de la planilla no sirven aquí)
  const filas = h.filas.map((f, i) => i).filter((i) => (h.filas[i] || []).some((c) => String(c).trim()) || (h.filas[i] || []).some((c, j) => tieneImg(i, j)));
  const cols = [];
  for (let c = 0; c < h.ancho; c++) {
    if (filas.some((i) => String((h.filas[i] || [])[c] || '').trim() || tieneImg(i, c))) cols.push(c);
  }
  if (filas.length < 2 || !cols.length) { toast('Esa hoja no tiene una tabla que traer', 4000); return; }
  if (tablaValida(post.guionTabla) && !confirm('Esta pieza ya tiene una estructura.\n\n¿La reemplazo con la de la planilla? (el guión de voz en off se vuelve a armar con la columna que corresponda)')) return;

  const cab = filas[0], cuerpo = filas.slice(1);
  /* En la planilla el título suele estar en una celda unida (IMAGEN ocupa A y B):
     la columna de al lado hereda ese nombre en vez de quedar como “Columna 2”. */
  const tituloCol = (c, i) => {
    const propio = String((h.filas[cab] || [])[c] || '').trim();
    if (propio) return propio;
    const u = (h.unidas || []).find((x) => x.f1 <= cab && x.f2 >= cab && x.c1 <= c && x.c2 >= c);
    const heredado = u ? String((h.filas[u.f1] || [])[u.c1] || '').trim() : '';
    if (heredado) return `${heredado} (${c - (u ? u.c1 : c) + 1})`;
    return 'Columna ' + (i + 1);
  };
  const t = {
    cols: cols.map((c, i) => tituloCol(c, i)),
    filas: cuerpo.map((i) => cols.map((c) => String((h.filas[i] || [])[c] || ''))),
    ids: cuerpo.map(() => uid())
  };

  // las imágenes pegadas se suben a la pieza y quedan apuntadas en su casilla
  const pendientes = [];
  cuerpo.forEach((i, fi) => cols.forEach((c, ci) => {
    (imgs[i + ':' + c] || []).forEach((m) => pendientes.push({ fi, ci, m }));
  }));
  // también las que estaban en la fila del título: se bajan a la primera fila
  cols.forEach((c, ci) => (imgs[cab + ':' + c] || []).forEach((m) => { if (t.filas.length) pendientes.push({ fi: 0, ci, m }); }));

  if (pendientes.length) {
    const base = slugify(post.title, 'estructura');
    const archivos = pendientes.map((p, k) => new File([p.m.blob], `${base}-ref-${pad(k + 1)}.${(p.m.nombre.match(/\.([a-z0-9]+)$/i) || [, 'png'])[1].toLowerCase()}`, { type: p.m.blob.type || 'image/png' }));
    toast(`Subiendo ${archivos.length} ${archivos.length === 1 ? 'imagen' : 'imágenes'} de la planilla…`, 12000);
    const ids = await subirFotosComentario(post, archivos);
    pendientes.forEach((p, k) => {
      const id = ids[k];
      if (!id) return;
      const fid2 = t.ids[p.fi];
      ponerImgCelda(t, fid2, p.ci, imgsPorClave(t, fid2, p.ci).concat([id]));
    });
  }

  const guardada = S.db.posts.find((p) => p.id === post.id) || post;
  const d = clone(guardada);
  const vozVieja = String(d.guion || '').trim();
  d.guionTabla = podarTabla(t);
  // un carrusel no lleva voz en off: la columna queda marcada como “ninguna”
  if (sinVoz(d)) d.guionTabla.voz = -1;
  /* Si la planilla trae la columna de voz vacía, no se pisa el guión que ya estaba:
     se vuelve a repartir ese texto en la tabla nueva. */
  const cv = colVoz(d.guionTabla);
  const vozVacia = cv < 0 || d.guionTabla.filas.every((f) => !String(f[cv] || '').trim());
  // columna de voz vacía y nada que recuperar: la pieza queda sin voz en off, no con rayas
  if (vozVacia && !vozVieja) d.guionTabla.voz = -1;
  sincronizarGuion(d, !!(vozVacia && vozVieja));
  d.updatedAt = nowISO(); d.updatedBy = S.me.id;
  await save('posts', d);
  await log(d, 'edit', `trajo la estructura desde “${DOCV.nombre}”`);
  toast(`Listo: ${t.filas.length} filas en la Estructura de “${d.title}”`, 5000);
  closeSheet();
  setTimeout(() => openEditor(d.id), 60);
}

function openFilePreview(fid) {
  const hit = findFile(fid);
  if (!hit) { toast('Ese archivo ya no está'); return; }
  const { post, file } = hit;
  const info = splitName(file.name);
  const all = (filesOf(post)[file.base || info.base] || []);
  const src = mediaSrc(file);
  let media;
  if (isImg(file)) media = `<img ${srcAttrs(file)} alt="${esc(file.name)}" data-act="file-zoom" data-f="${esc(file.id)}">`;
  else if (isVideo(file)) media = `<video ${srcAttrs(file)} controls playsinline></video>`;
  else if (isPdf(file)) media = `<iframe src="${esc(src)}" title="${esc(file.name)}"></iframe>`;
  else if (isAudio(file)) media = `<div class="sonido"><span class="disco">${ic('music', 34)}</span><b>${esc(file.name)}</b>
    <audio ${srcAttrs(file)} controls preload="metadata"></audio></div>`;
  else if (verDocAqui(file)) media = `<div class="docvisor" id="docvisor"><p class="hint">Abriendo ${esc(Doc.comoSeLlama(file.name))}…</p></div>`;
  else media = `<div class="noprev"><span class="ext">${esc((extOf(file) || '?').toUpperCase())}</span><p class="hint">Este tipo de archivo no se puede ver aquí. Descárgalo para abrirlo.</p></div>`;
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button>
      <h2>${esc(esAdmin() ? file.name : post.title)}</h2><span style="width:40px"></span></div>
    <div class="pb">
      <div class="preview">${media}</div>
      <div class="track" style="margin-top:14px">
        <div><span>Pieza</span><b>${esc(post.title)}</b></div>
        <div><span>Proyecto</span><b>${esc(projectName(post))}</b></div>
        ${esAdmin() ? `<div><span>Versión</span><b>v${file.version || info.version || 1}${all.length > 1 ? ` de ${all.length}` : ''}</b></div>
        <div><span>Peso</span><b>${esc(prettySize(file.size) || '—')}</b></div>
        <div><span>Subido por</span><b>${esc(person(file.by).name)}</b></div>` : ''}
        <div><span>Cuándo</span><b>${file.at ? esc(ago(file.at)) : '—'}</b></div>
      </div>
      ${esAdmin() && all.length > 1 ? `<label class="lbl">Otras versiones</label><div class="vlist">${all.map((v) => `<button class="vrow${v.id === file.id ? ' on' : ''}" data-act="file-open" data-f="${esc(v.id)}"><b>v${v.version}</b><span>${esc(v.name)}</span><small>${esc(prettySize(v.size))}</small></button>`).join('')}</div>` : ''}
    </div>
    <div class="pf" id="pfarchivo">${puedeCompartir() ? `<button class="btn ghost" data-act="file-compartir" data-f="${esc(file.id)}" aria-label="Compartir enlace" title="Compartir enlace">${ic('share', 18)}</button>` : ''}
      <button class="btn ghost" data-act="open-post" data-id="${esc(post.id)}">Ver pieza</button>
      <button class="btn" data-act="file-dl" data-f="${esc(file.id)}">${ic('download', 18)} Descargar</button></div>`, true);
  if (verDocAqui(file)) abrirDocumento(file);
}

/* ---------- multimedia: vistas previas y galería a pantalla completa ---------- */
// Foto, primer cuadro del video (con ▶) o null si no se puede mostrar
function miniMedia(f) {
  if (!mediaSrc(f)) return null;
  if (isImg(f)) return `<img loading="lazy" alt="" ${srcAttrs(f)}>`;
  if (isVideo(f)) return `<video class="vprev" ${srcAttrs(f, '#t=0.1')} muted playsinline preload="metadata"></video><i class="playic">${ic('play', 18)}</i>`;
  if (isAudio(f)) return `<span class="miniaudio">${ic('music', 20)}</span><i class="playic">${ic('play', 18)}</i>`;
  return null;
}
const esMedia = (f) => isImg(f) || isVideo(f);
// Miniatura de cualquier archivo: foto, video, audio o —si no se puede ver— su extensión
const miniArchivo = (f) => miniMedia(f) || `<span class="ext">${esc((extOf(f) || '?').slice(0, 4).toUpperCase())}</span>`;

/* Etiquetar en un comentario: se puede nombrar cualquier archivo de la pieza y también
   cualquier cosa de Marca (el logo, la música, el manual…). No se copia nada: el
   comentario guarda el id, así que para mostrarlo hay que buscarlo en los dos lados. */
const esDeMarca = (f) => !!f && (S.db.recursos || []).some((r) => r.id === f.id);
const archivoDeComentario = (fid, post) => (post && (post.files || []).find((f) => f.id === fid)) || recursoPorId(fid) || null;
const archivosDeComentario = (c, post) => ((c && c.fileIds) || []).map((fid) => archivoDeComentario(fid, post)).filter(Boolean);
/* Los comentarios que hablan de UN archivo. Es lo que hace que se pueda comentar foto por
   foto sin inventar otra tabla: el comentario ya guarda el id del archivo que nombra. */
const comentariosDeArchivo = (postId, fid) => (S.db.comments || []).filter((c) => c.postId === postId && ((c.fileIds || []).includes(fid)));
// Lo que se puede etiquetar: los archivos de la pieza (miniaturas) y lo de Marca (desplegable)
const etiquetables = (p) => pieceFiles(p, true);
function marcaEtiquetable(p) {
  const propios = pieceFiles(p, true);
  return gruposMarca(recursos()).map((g) => g.principal).filter((r) => r && !propios.some((f) => f.id === r.id));
}
/* El desplegable de Marca: agrupado por carpeta y aparte de los archivos de la pieza,
   que es lo que se confundía cuando iban todos mezclados en la misma tira. */
function marcaComboHtml(p, id, puestos) {
  const lista = marcaEtiquetable(p);
  if (!lista.length) return '';
  const grupos = new Map();
  lista.forEach((r) => { const k = nombreCarpeta(carpetaDeRecurso(r)) || 'Marca'; (grupos.get(k) || grupos.set(k, []).get(k)).push(r); });
  const ya = (x) => (puestos || []).includes(x);
  const ops = [...grupos.entries()].sort((x, y) => x[0].localeCompare(y[0], 'es')).map(([k, rs]) =>
    `<optgroup label="${esc(k)}">${rs.map((r) => `<option value="${esc(r.id)}"${ya(r.id) ? ' disabled' : ''}>${esc(splitName(r.name).label || r.name)}${ya(r.id) ? ' — ya está' : ''}</option>`).join('')}</optgroup>`).join('');
  return `<div class="marcasel comarca"><span class="marcaic">${ic('marca', 16)}</span>
    <select class="sel" data-marca-com="${esc(id)}"><option value="">Nombrar algo de Marca…</option>${ops}</select></div>`;
}
// Una miniatura del elegidor: marcada o no, y con la estrella si viene de Marca
function pickHtml(f, elegido, act, extra) {
  const dm = esDeMarca(f);
  const nombre = (dm ? splitName(f.name).label || f.name : f.name) + (dm ? ' · de Marca' : '');
  return `<button class="cmpick${elegido ? ' on' : ''}${dm ? ' demarca' : ''}" data-act="${act}"${extra || ''} data-f="${esc(f.id)}" aria-label="${esc(nombre)}" title="${esc(nombre)}">${miniArchivo(f)}${dm ? `<i class="src">${ic('marca', 11)}</i>` : ''}<i class="tick">${ic('check', 14)}</i></button>`;
}
// Lo etiquetado, como se ve dentro de un comentario (o esperando a que lo manden)
const comFotoHtml = (f, dentro, extra) => `<span class="cmfoto${esDeMarca(f) ? ' demarca' : ''}"${extra || ''} title="${esc(f.name || '')}">${miniArchivo(f)}${esDeMarca(f) ? `<i class="src">${ic('marca', 11)}</i>` : ''}${dentro || ''}</span>`;

// Galería: se desliza con el dedo entre fotos y videos; flechas y teclado en el computador
let GAL = null;
function abrirGaleria(files, inicio) {
  files = (files || []).filter(Boolean);
  if (!files.length) return;
  const i0 = Math.max(0, Math.min(files.length - 1, inicio || 0));
  GAL = { files, i: i0 };
  const lb = $('#lightbox');
  lb.innerHTML = `<div class="gal">
    <div class="galtrack">${files.map((f) => {
      const m = isVideo(f) ? `<video ${srcAttrs(f)} controls playsinline preload="none" data-dormido="1"></video>`
        : isImg(f) ? `<img ${srcAttrs(f)} alt="">`
        : esAudio(f) ? `<div class="galaudio"><span class="disco">${ic('music', 34)}</span><b>${esc(f.name || '')}</b>
            <audio ${srcAttrs(f)} controls preload="metadata" controlslist="nodownload"></audio></div>`
        : `<div class="galdoc"><span class="ext">${esc((extOf(f) || 'archivo').toUpperCase())}</span><small>${esc(f.name || '')}</small></div>`;
      return `<div class="galslide">${m}</div>`;
    }).join('')}</div>
    <button class="lbx" data-act="gal-cerrar" aria-label="Cerrar">${ic('x', 24)}</button>
    ${files.length > 1 ? `<span class="galn">${i0 + 1} / ${files.length}</span>
      <button class="galar prev" data-act="gal-mover" data-d="-1" aria-label="Anterior">${ic('left', 26)}</button>
      <button class="galar next" data-act="gal-mover" data-d="1" aria-label="Siguiente">${ic('right', 26)}</button>` : ''}
    <button class="lbcom" data-act="gal-comentar" hidden>${ic('msg', 17)} <span></span></button>
    <a class="lbdl" target="_blank" rel="noopener"></a>
  </div>`;
  lb.hidden = false;
  const t = lb.querySelector('.galtrack');
  requestAnimationFrame(() => { t.scrollLeft = i0 * t.clientWidth; galActualizar(i0); });
}
function galActualizar(i) {
  if (!GAL) return;
  GAL.i = i;
  const lb = $('#lightbox'), f = GAL.files[i];
  const n = lb.querySelector('.galn'); if (n) n.textContent = `${i + 1} / ${GAL.files.length}`;
  const a = lb.querySelector('.lbdl');
  if (a && f) {
    // los archivos de Marca solo se bajan si Javi los liberó; lo de las piezas, siempre
    const libre = esAdmin() || !(S.db.recursos || []).some((x) => x.id === f.id && !x.libre);
    a.hidden = !libre;
    if (libre) { a.href = fileSrc(f); a.setAttribute('download', f.name || 'archivo'); a.innerHTML = `${ic('download', 18)} ${esc(f.name || 'Descargar')}`; }
  }
  /* Comentar la foto que se está mirando: solo si es de una pieza (lo de Marca no lleva
     comentarios propios) y la app se puede escribir. */
  const cb = lb.querySelector('.lbcom');
  if (cb) {
    const hit = f && !esDeMarca(f) ? findFile(f.id) : null;
    cb.hidden = !hit || !store.canWrite;
    if (hit) {
      const n = comentariosDeArchivo(hit.post.id, f.id).length;
      cb.dataset.f = f.id;
      cb.querySelector('span').textContent = n ? `${n} comentario${n === 1 ? '' : 's'}` : 'Comentar esta foto';
    }
  }
  // el que sale de pantalla se pausa; el que queda a la vista se reproduce con sonido
  // (se recorren las láminas, no los videos: entre medio puede haber fotos)
  despertarVideos(lb.querySelector('.galtrack'), i);
  lb.querySelectorAll('.galslide').forEach((lam, k) => {
    const v = lam.querySelector('video, audio'); if (!v) return;
    if (k !== i) { if (!v.paused) v.pause(); return; }
    delete v.dataset.dormido;
    v.muted = false; v.volume = 1;
    const p = v.play();
    if (p && p.catch) p.catch(() => { /* el navegador prefiere que lo toque: quedan los controles */ });
  });
}
/* Aviso "sin sonido": algunos archivos vienen sin pista de audio (un render, por ejemplo)
   y así queda claro que es el archivo y no la app. */
function marcarSinSonido(v) {
  if (!(v instanceof HTMLVideoElement) || v.classList.contains('vprev')) return;
  const at = v.audioTracks;
  let sin = (at && typeof at.length === 'number' && at.length === 0) || v.mozHasAudio === false;
  // Segunda oportunidad: si ya lleva más de un segundo sonando y no decodificó nada de audio, es que no trae.
  if (!sin && v.webkitAudioDecodedByteCount === 0 && !v.paused && v.currentTime > 1.2) sin = true;
  if (!sin) return;
  const caja = v.closest('.galslide, .slide, .preview');
  if (caja) caja.classList.add('sinson');
}
document.addEventListener('loadedmetadata', (e) => marcarSinSonido(e.target), true);
document.addEventListener('timeupdate', (e) => marcarSinSonido(e.target), true);

/* Cuando una foto o un video no carga hay dos direcciones que probar (ver `mediaSrc`):
   la de esta página, que tarda unos minutos en publicarse después de subir el archivo,
   y la del repositorio, que Safari no sabe reproducir. Se prueba la otra una sola vez;
   si tampoco, el recuadro lo dice en vez de quedarse en negro sin explicación. */
const ES_MEDIA = { IMG: 1, VIDEO: 1, AUDIO: 1 };
const CAJA_MEDIA = '.galslide, .slide, .preview, .thumb, .fthumb, .recthumb, .vprevwrap';

/* ---------- Último recurso: traer el archivo y ponerle el tipo a mano ----------

   Un video se queda en negro con el ▶ tachado cuando el servidor entrega los
   bytes correctos con el tipo equivocado. Pasa en las dos direcciones de
   repuesto: GitHub entrega por la vía directa (raw) cualquier .mp4 como
   «application/octet-stream», y Safari no reproduce con ese tipo.

   Las direcciones de GitHub Pages sí traen «video/mp4», pero tardan en
   publicarse: cada cambio que guarda la app dispara una publicación y GitHub
   cancela la que estuviera a medias, así que con muchos cambios seguidos la
   publicación se demora. En ese rato un video recién subido solo existe en la
   vía directa, y volvía a verse negro.

   Esto lo cierra de raíz: si las dos direcciones ya fallaron, se baja el
   archivo y se le entrega al reproductor como Blob con el tipo puesto por su
   extensión. Desde ahí el tipo que mande el servidor deja de importar, hoy y
   con cualquier dirección que se use mañana.

   Se baja completo, así que solo se hace como último recurso: en el caso
   normal (la dirección de esta página, ya publicada) no se baja nada de más.
   No se hace desde el service worker, que sería más barato porque podría
   arreglar la cabecera al pasar, porque en el iPhone un service worker metido
   en medio de un video rompe el pedir por tramos (está explicado en sw.js). */
const TIPO_POR_EXT = {
  mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', ogv: 'video/ogg',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav',
  ogg: 'audio/ogg', oga: 'audio/ogg', flac: 'audio/flac', opus: 'audio/ogg'
};
const limpiaUrl = (u) => String(u || '').split('#')[0].split('?')[0];
const tipoPorUrl = (u) => TIPO_POR_EXT[(limpiaUrl(u).split('.').pop() || '').toLowerCase()] || '';

/* Los arreglados se reaprovechan, porque el mismo archivo puede estar a la vez
   en la tira, en la galería y en la ficha: así se baja una sola vez.

   Soltarlos (revokeObjectURL) rompe al que lo tenga puesto: el recuadro vuelve
   a quedar en negro. Y saber quién lo tiene puesto no es fiable en el momento,
   porque mirando la página no se ve ni el que acaba de bajarse y todavía no lo
   tomó nadie, ni el que quedó fuera mientras se redibujaba la vista. Medido,
   soltar por cuenta era lo único que rompía videos: con 27 videos fallando a
   la vez, reciclando quedaban 16 de 31 andando; sin reciclar, 31 de 31.

   Así que se suelta solo lo que es basura segura, con tres condiciones a la
   vez: ya lo tomó un reproductor, ya no hay ninguno en la página usándolo, y
   pasó más de medio minuto desde que se bajó. La edad es la que quita la
   carrera: una etiqueta toma su blob en milisegundos, así que algo de hace
   medio minuto que nadie usa no lo va a usar nadie.

   Si nada cumple las tres, el cupo se pasa a propósito: esa memoria la está
   ocupando algo que se está viendo. El freno de verdad es que la app mantiene
   despiertos solo unos pocos videos a la vez (ver VIDEOS_DESPIERTOS), así que
   en uso normal nunca hay muchos arreglados al mismo tiempo. */
const REPARADO = new Map();      // dirección -> { blob, tomado, desde }
const REPARANDO = new Map();     // dirección -> descarga en curso, para no bajarla dos veces
const REPARADO_TOPE = 24;
const REPARADO_EDAD = 30000;
const enUsoEnPantalla = (blobUrl) =>
  [...document.querySelectorAll('img, video, audio')]
    .some((e) => (e.currentSrc || e.getAttribute('src') || '').startsWith(blobUrl));
function recortarReparados() {
  const ahora = Date.now();
  while (REPARADO.size > REPARADO_TOPE) {
    const sobra = [...REPARADO.entries()].find(([, v]) =>
      v.tomado && ahora - v.desde > REPARADO_EDAD && !enUsoEnPantalla(v.blob));
    if (!sobra) return;
    REPARADO.delete(sobra[0]);
    try { URL.revokeObjectURL(sobra[1].blob); } catch (e) { /* ya no estaba */ }
  }
}
function prepararBlob(url) {
  const hecho = REPARADO.get(url);
  if (hecho) return Promise.resolve(hecho.blob);
  if (REPARANDO.has(url)) return REPARANDO.get(url);
  const tipo = tipoPorUrl(url);
  const tarea = fetch(url)
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
    .then((b) => {
      if (!b || !b.size) throw new Error('vino vacío');
      const puesto = URL.createObjectURL(tipo ? new Blob([b], { type: tipo }) : b);
      REPARADO.set(url, { blob: puesto, tomado: false, desde: Date.now() });
      return puesto;
    });
  REPARANDO.set(url, tarea);
  tarea.catch(() => { /* lo cuenta quien lo pidió */ }).then(() => REPARANDO.delete(url));
  return tarea;
}
/* Devuelve true si quedó andando. Mientras baja, el recuadro lo dice: un .wav
   de 13 MB tarda, y un recuadro quieto y en negro parece roto otra vez. */
async function repararMedia(el) {
  const url = limpiaUrl(el.currentSrc || el.src);
  if (!url || url.startsWith('blob:') || !tipoPorUrl(url)) return false;
  el.dataset.reparado = String((+el.dataset.reparado || 0) + 1);
  const caja = el.closest(CAJA_MEDIA);
  const puesto = el.getAttribute('src') || '';
  const trozo = puesto.includes('#') ? '#' + puesto.split('#').slice(1).join('#') : '';
  if (!el.dataset.origen) el.dataset.origen = puesto;   // de dónde salía, por si hay que rehacerlo
  if (caja) { caja.classList.add('preparando'); caja.classList.remove('nocarga'); }
  try {
    const blobUrl = await prepararBlob(url);
    el.src = blobUrl + trozo;
    if (el.load) el.load();
    const guardado = REPARADO.get(url);
    if (guardado) guardado.tomado = true;      // recién ahora se puede soltar si sobrara
    if (caja) caja.classList.remove('preparando');
    recortarReparados();
    return true;
  } catch (e) {
    if (caja) { caja.classList.remove('preparando'); caja.classList.add('nocarga'); }
    return false;
  }
}
document.addEventListener('error', (e) => {
  const el = e.target;
  if (!el || !el.tagName || !ES_MEDIA[el.tagName] || !el.dataset) return;
  const otra = el.dataset.otra;
  if (otra && !el.dataset.reintento) {
    el.dataset.reintento = '1';
    el.src = otra;
    if (el.load) el.load();
    return;
  }
  /* Las dos direcciones fallaron: para video y audio queda bajarlo y ponerle el
     tipo. Si ya estaba reparado y vuelve a fallar es porque se soltó su blob
     para hacer sitio, así que se rehace desde la dirección de origen; se
     permite una sola vez más, para no entrar en una rueda. */
  if (el.tagName !== 'IMG' && (+el.dataset.reparado || 0) < 2) {
    if (el.dataset.reparado && el.dataset.origen) { el.src = el.dataset.origen; if (el.load) el.load(); }
    repararMedia(el);
    return;
  }
  const caja = el.closest(CAJA_MEDIA);
  if (caja) caja.classList.add('nocarga');
}, true);
function galMover(d) {
  if (!GAL) return;
  const t = $('#lightbox .galtrack'); if (!t) return;
  const i = Math.max(0, Math.min(GAL.files.length - 1, GAL.i + d));
  t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' });
}
function cerrarGaleria() {
  const lb = $('#lightbox');
  lb.hidden = true; lb.innerHTML = ''; GAL = null; // al vaciarla se detienen los videos
}

/* ---------- vista de resultado (lo que ven Flavio y Maca) ---------- */
// Un archivo dentro del carrusel: foto, video o documento
const CARRU = {}; // archivos de cada carrusel en pantalla, para abrirlos en la galería
/* Cuántos videos de la tira se preparan de entrada. El teléfono solo puede tener unos
   pocos videos abiertos a la vez: si se le piden veinte juntos, deja de abrirlos y los
   que faltan se quedan en negro. Los demás esperan dormidos y despiertan al deslizar. */
const VIDEOS_DESPIERTOS = 3;
function slideHtml(f, i, id) {
  if (isImg(f)) return `<div class="slide"><img loading="lazy" alt="" ${srcAttrs(f)} data-act="gal-carru" data-c="${esc(id)}" data-i="${i}"></div>`;
  if (isVideo(f)) {
    const dormido = i >= VIDEOS_DESPIERTOS;
    return `<div class="slide"><video ${srcAttrs(f, '#t=0.1')} controls playsinline preload="${dormido ? 'none' : 'metadata'}"${dormido ? ' data-dormido="1"' : ''}></video><button class="slidezoom" data-act="gal-carru" data-c="${esc(id)}" data-i="${i}" aria-label="Ver en grande">${ic('eye', 16)}</button></div>`;
  }
  if (isAudio(f)) return `<div class="slide audio"><div class="sonido"><span class="disco">${ic('music', 30)}</span><b>${esc(splitName(f.name).label || f.name)}</b>
    <audio ${srcAttrs(f)} controls preload="metadata"></audio></div></div>`;
  return `<div class="slide doc" data-act="file-open" data-f="${esc(f.id)}"><span class="ext">${esc((extOf(f) || 'archivo').toUpperCase())}</span><small>${esc(f.name || '')}</small><small>Tocar para abrir</small></div>`;
}
/* El video que se está mirando —y el de al lado, para que no haya que esperarlo—
   se preparan; el resto sigue dormido. */
function despertarVideos(track, i) {
  if (!track) return;
  const laminas = track.children;
  for (let k = Math.max(0, i - 1); k <= Math.min(laminas.length - 1, i + 1); k++) {
    const v = laminas[k] && laminas[k].querySelector('video[data-dormido]');
    if (!v) continue;
    delete v.dataset.dormido;
    v.preload = 'metadata';
    v.load();
  }
}
function carruselHtml(files, id) {
  if (!files.length) return '';
  const uno = files.length === 1;
  CARRU[id] = files;
  return `<div class="carru${uno ? ' uno' : ''}" id="c-${esc(id)}">
    <div class="carru-track">${files.map((f, i) => slideHtml(f, i, id)).join('')}</div>
    ${uno ? '' : `<button class="carru-ar prev" data-act="carru" data-d="-1" aria-label="Anterior">${ic('left', 20)}</button>
    <button class="carru-ar next" data-act="carru" data-d="1" aria-label="Siguiente">${ic('right', 20)}</button>
    <div class="carru-dots">${files.map((f, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
    <span class="carru-n">1/${files.length}</span>`}
  </div>`;
}
// Piezas que ya se mostraron al equipo: lo entregado, no lo que está en preparación
const esEntrega = (p) => !['idea', 'diseno'].includes(p.status);
function viewResultados() {
  const piezas = filtered(true).filter(esEntrega)
    .sort((a, b) => String(b.date || b.updatedAt || '').localeCompare(String(a.date || a.updatedAt || '')));
  const cab = `<div class="fhead"><button class="volver" data-act="nav" data-v="dash">${ic('left', 16)} Panel</button><h2 class="subtit">Entregas</h2></div>`;
  if (!piezas.length) return cab + emptyBox('Todavía no hay entregas', 'Aquí vas a ver cada pieza terminada, como se ve publicada.');
  return cab + `<div class="resfeed">${piezas.map((p) => {
    const files = pieceFiles(p, true); // solo la versión final de cada archivo
    const st = statusOf(p.status);
    const gui = sinVoz(p) ? '' : textoVoz(p.guion);   // sin las rayas de las filas sin voz
    return `<article class="res" style="--c:${st.color}">
      <header>
        <div><h3>${esc(p.title)}</h3>
          <small>${p.date ? esc(cap(fmtLong(p.date))) : 'Sin fecha'}${p.time ? ' · ' + esc(p.time) : ''} · ${esc(formatName(p.format))}</small></div>
        ${hayArtefacto(p) ? `<i class="intchip">${ic('play', 11)} Interactivo</i>` : ''}<span class="badge" style="--c:${st.color}">${esc(st.name)}</span>
      </header>
      ${carruselHtml(files.filter((f) => !esApoyo(f)), p.id)}
      <div class="resbody">
        <div class="plats">${p.platforms.map(platBadge).join('')}</div>
        ${artefactoHtml(p, false)}
        ${marcaEnPiezaHtml(p, false)}
        ${p.caption ? `<p class="copy">${mentionHtml(p.caption)}</p>` : ''}
        ${tablaValida(p.guionTabla) ? `<details class="guion"><summary>Estructura <b>${p.guionTabla.filas.length}</b></summary>${tablaHtml(p.guionTabla, p)}</details>` : ''}
        ${gui ? `<details class="guion"><summary>Guión / voz en off</summary><p>${esc(gui)}</p><button class="lnk" data-act="copiar-guion" data-id="${esc(p.id)}">${ic('copy', 13)} Copiar para la voz IA</button></details>` : ''}
        ${spotifyHtml(p.spotify)}
        ${linksVisibles(p).length ? `<div class="flinks">${linksVisibles(p).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${ic('link', 15)}${esc(l.label || l.url)}</a>`).join('')}</div>` : ''}
        ${publicadoHtml(p)}
        <div class="resacts">
          ${textoPublicacion(p) ? `<button class="btn ghost sm" data-act="copiar-texto" data-id="${esc(p.id)}">${ic('copy', 15)} Copiar texto</button>` : ''}
          ${puedeCompartir() ? `<button class="btn ghost sm" data-act="compartir-pieza" data-id="${esc(p.id)}">${ic('share', 15)} Compartir</button>` : ''}
          <button class="btn ghost sm" data-act="open-post" data-id="${esc(p.id)}">${ic('msg', 15)} Comentar</button>
          ${files.length ? `<button class="btn ghost sm" data-act="dl-final" data-id="${esc(p.id)}">${ic('download', 15)} Descargar</button>` : ''}
        </div>
      </div></article>`;
  }).join('')}</div>`;
}

/* ---------- vista: feed (como una publicación de Instagram, para revisar rápido) ---------- */
// Lo último que pasó en una pieza: edición, archivo nuevo o comentario
function ultimaActividad(p) {
  let t = String(p.updatedAt || p.createdAt || '');
  (p.files || []).forEach((f) => { if (String(f.at || '') > t) t = String(f.at); });
  S.db.comments.forEach((c) => { if (c.postId === p.id && String(c.createdAt) > t) t = String(c.createdAt); });
  return t;
}
const FEED_FILTROS = [['todo', 'Todo'], ['revisar', 'Por revisar'], ['aprobado', 'Aprobado'], ['publicado', 'Publicado']];
// Cómo se ve el feed: tarjeta de trabajo, como se verá publicado, o cuadrícula
const FEED_VISTAS = [['tarjetas', 'Tarjetas', 'list'], ['ig', 'Como en Instagram', 'image'], ['grid', 'Cuadrícula', 'board']];
function viewFeed() {
  const f = S.feedFiltro;
  const piezas = filtered(true)
    .filter((p) => p.status !== 'idea' || p.files.length)
    .filter((p) => f === 'todo' || (f === 'revisar' ? ['diseno', 'revision', 'cambios', 'espera'].includes(p.status) : f === 'aprobado' ? ['aprobado', 'programado'].includes(p.status) : p.status === 'publicado'))
    .map((p) => ({ p, t: ultimaActividad(p) }))
    .sort((a, b) => b.t.localeCompare(a.t));
  const head = `<div class="feedtop">
      <div class="chips feedf">${FEED_FILTROS.map(([id, n]) => `<button class="chip${f === id ? ' on' : ''}" data-act="feed-filtro" data-v="${id}">${esc(n)}</button>`).join('')}</div>
      <div class="vistasel" role="group" aria-label="Tipo de vista">${FEED_VISTAS.map(([id, n, i]) => `<button class="vbtn${S.feedVista === id ? ' on' : ''}" data-act="feed-vista" data-v="${id}" title="${esc(n)}" aria-label="${esc(n)}">${ic(i, 17)}</button>`).join('')}</div>
    </div>`;
  if (!piezas.length) return head + emptyBox('Nada por aquí', 'Cuando haya piezas con archivos o comentarios, aparecen aquí, lo más nuevo primero.');
  if (S.feedVista === 'grid') return head + gridHtml(piezas);
  return head + `<div class="feed v-${esc(S.feedVista)}">${piezas.map(({ p, t }) => postHtml(p, t)).join('')}</div>`;
}

// Cuadrícula tipo perfil de Instagram
function gridHtml(piezas) {
  return `<div class="iggrid">${piezas.map(({ p }) => {
    const todos = laminas(p).length ? laminas(p) : pieceFiles(p, true);
    const files = todos.filter(esMedia).concat(todos.filter((f) => !esMedia(f)));   // primero lo que se ve
    const st = statusOf(p.status);
    const coms = S.db.comments.filter((c) => c.postId === p.id).length + nArchivadas(p.id, 'comments');
    return `<button class="igcell" data-act="open-post" data-id="${esc(p.id)}" style="--c:${st.color}" title="${esc(p.title)}">
      ${files.length ? miniArchivo(files[0]) : `<span class="igvacia">${ic('image', 24)}</span>`}
      ${files.length > 1 ? `<i class="igmulti">${ic('copy', 13)}</i>` : ''}
      <span class="igpie"><b>${esc(p.title)}</b><small>${esc(st.name)}${coms ? ' · ' + coms + ' com.' : ''}</small></span>
    </button>`;
  }).join('')}</div>`;
}
function postHtml(p, t) {
  const st = statusOf(p.status);
  const files = pieceFiles(p, true); // la versión más nueva de cada archivo
  const coms = S.db.comments.filter((c) => c.postId === p.id).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  const abiertos = S.feedAbiertos[p.id];
  const vis = abiertos ? coms : coms.slice(-3);
  const autor = person(p.updatedBy || p.createdBy);
  const puedeAprobar = !['aprobado', 'programado', 'publicado'].includes(p.status);
  const gui = sinVoz(p) ? '' : textoVoz(p.guion);   // sin las rayas de las filas sin voz
  const ig = S.feedVista === 'ig';
  return `<article class="post" style="--c:${st.color}">
    <header class="posth">${ig ? `<span class="logo sm">${marca()}</span>` : av(autor.id, 'md')}
      <div><b>${ig ? esc(CFG.CUENTA || CFG.APP_NAME) : esc(p.title)}</b><small>${ig ? esc(p.title) : `${esc(autor.name)} · ${esc(ago(t))}${p.date ? ' · sale el ' + esc(fmtShort(p.date)) : ''}`}</small></div>
      ${hayArtefacto(p) ? `<i class="intchip">${ic('play', 11)} Interactivo</i>` : ''}<span class="badge" style="--c:${st.color}">${esc(st.name)}</span></header>
    <div class="postmedia">${laminas(p).length ? carruselHtml(laminas(p), 'f-' + p.id) : `<div class="postvacio">${ic('image', 30)}<small>Todavía sin archivos</small></div>`}</div>
    <div class="postside">
      <div class="postacts">
        ${puedeAprobar ? `<button class="btn sm" data-act="feed-aprobar" data-id="${esc(p.id)}">${ic('check', 16)} ${p.status === 'estructura' ? 'Aprobar la estructura' : 'Aprobar'}</button>
        <button class="btn ghost sm" data-act="feed-cambios" data-id="${esc(p.id)}">Pedir cambios</button>` : `<span class="postok">${ic('check', 16)} ${esc(st.name)}</span>`}
        <button class="btn ghost sm postabrir" data-act="open-post" data-id="${esc(p.id)}">Abrir</button>
        ${esAdmin() ? `<button class="iconbtn" data-act="exp-open" data-id="${esc(p.id)}" aria-label="Para publicar" title="Para publicar: bajar los archivos y copiar el texto">${ic('download', 16)}</button>` : ''}
        ${puedeCompartir() ? `<button class="iconbtn" data-act="compartir-pieza" data-id="${esc(p.id)}" aria-label="Compartir" title="Compartir">${ic('share', 16)}</button>` : ''}
      </div>
      ${artefactoHtml(p, false)}
      ${marcaEnPiezaHtml(p, false)}
      ${p.caption ? `<p class="copy">${mentionHtml(p.caption)}</p>` : ''}
      ${tablaValida(p.guionTabla) ? `<details class="guion"><summary>Estructura <b>${p.guionTabla.filas.length}</b></summary>${tablaHtml(p.guionTabla, p)}</details>` : ''}
        ${gui ? `<details class="guion"><summary>Guión / voz en off</summary><p>${esc(gui)}</p><button class="lnk" data-act="copiar-guion" data-id="${esc(p.id)}">${ic('copy', 13)} Copiar para la voz IA</button></details>` : ''}
        ${spotifyHtml(p.spotify)}
      <div class="postcoms">
        ${coms.length > vis.length ? `<button class="lnk" data-act="feed-mas" data-id="${esc(p.id)}">Ver los ${coms.length} comentarios</button>` : ''}
        ${vis.map((c) => {
          const fotos = archivosDeComentario(c, p);
          return `<div class="pcom">${av(c.author, 'sm')}<div><p><b>${esc(person(c.author).name)}</b> ${mentionHtml(c.text)}</p>
            ${fotos.length ? `<div class="cmfotos">${fotos.map((x, k) => comFotoHtml(x, '', ` data-act="gal-com" data-c="${esc(c.id)}" data-i="${k}"`)).join('')}</div>` : ''}
            <small>${esc(ago(c.createdAt))}${marcaCorregido(c)}${puedeEditarComentario(c) ? ` · <button class="lnk" data-act="cm-abrir" data-id="${esc(c.id)}" data-p="${esc(p.id)}">Editar</button>` : ''}${puedeBorrarComentario(c) ? ` · <button class="lnk borrar" data-act="cm-borrar" data-id="${esc(c.id)}">Borrar</button>` : ''}</small>
            <div class="cmacts">${reacHtml(c, p.id)}${vistoComentarioHtml(c, p)}</div></div></div>`;
        }).join('') || '<p class="hint">Sin comentarios todavía.</p>'}
      </div>
      <div class="postpie">
      ${(() => {
        if (!store.canWrite || !S.feedPick[p.id]) return '';
        const puestos = S.feedFotos[p.id] || [];
        const lista = etiquetables(p);
        const combo = marcaComboHtml(p, p.id, puestos);
        if (!lista.length && !combo) return '<p class="hint">Todavía no hay archivos en la pieza ni en Marca.</p>';
        return `${lista.length ? `<div class="commedia">${lista.map((f) => pickHtml(f, puestos.includes(f.id), 'feed-media', ` data-p="${esc(p.id)}"`)).join('')}</div>` : ''}
          ${combo}
          <p class="hint">${lista.length ? 'Toca una miniatura para nombrar un archivo <b>de esta pieza</b>. ' : ''}Lo de <b>Marca</b> (logos, música, el manual…) se elige en el menú.</p>`;
      })()}
      ${(() => {
        const puestas = (S.feedFotos[p.id] || []).map((fid) => archivoDeComentario(fid, p)).filter(Boolean);
        if (!puestas.length) return '';
        return `<div class="cmfotos pend">${puestas.map((x) => comFotoHtml(x, `<button class="quitar" data-act="feed-foto-quitar" data-id="${esc(p.id)}" data-f="${esc(x.id)}" aria-label="Quitar">${ic('x', 13)}</button>`)).join('')}</div>`;
      })()}
      <div class="postcompose">
        ${store.canWrite ? `<label class="iconbtn cmcam" title="Mandar un archivo: foto, video, audio, PDF…" aria-label="Mandar un archivo">${S.feedSubiendo === p.id ? `<i class="cmspin"></i>` : ic('paperclip', 18)}<input type="file" multiple data-feed-foto="${esc(p.id)}"${S.feedSubiendo === p.id ? ' disabled' : ''}></label>
        <button class="iconbtn${S.feedPick[p.id] ? ' on' : ''}" data-act="feed-etiquetar" data-id="${esc(p.id)}" title="Etiquetar un archivo de la pieza o algo de Marca" aria-label="Etiquetar un archivo">${ic('image', 18)}</button>` : ''}
        <input class="field" data-feed-com="${esc(p.id)}" placeholder="${S.feedCambios === p.id ? '¿Qué cambiarías?' : 'Escribe un comentario…'}" value="${esc(S.feedBorrador[p.id] || '')}" autocomplete="off" enterkeyhint="send">
        <button class="iconbtn" data-act="feed-enviar" data-id="${esc(p.id)}" aria-label="Enviar">${ic('send', 18)}</button>
      </div>
      ${programarHtml()}
      </div>
    </div>
  </article>`;
}
async function feedEnviar(id) {
  const p = S.db.posts.find((x) => x.id === id); if (!p || !requireWrite()) return;
  const inp = document.querySelector(`[data-feed-com="${CSS.escape(id)}"]`);
  const text = ((inp && inp.value) || S.feedBorrador[id] || '').trim();
  const fotos = (S.feedFotos[id] || []).filter((fid) => archivoDeComentario(fid, p));
  if (!text && !fotos.length) { if (inp) inp.focus(); return; }   // un archivo solo también vale
  if (inp) inp.disabled = true;
  try {
    await comentar(p, text, fotos);
    if (S.feedCambios === id && p.status !== 'cambios') await changeStatus(id, 'cambios');
    delete S.feedBorrador[id];
    delete S.feedFotos[id];
    delete S.feedPick[id];
    if (S.feedCambios === id) S.feedCambios = null;
    renderMain();
    toast('Comentario enviado' + colaEspera(), 5200);
  } catch (e) { if (inp) inp.disabled = false; }
}
// Elegir un archivo desde el feed: se sube a la pieza y queda listo para mandarlo
async function feedFoto(input) {
  const id = input.dataset.feedFoto;
  const files = [...input.files]; input.value = '';
  const p = S.db.posts.find((x) => x.id === id);
  if (!p || !files.length) return;
  S.feedSubiendo = id; renderMain();
  try {
    const ids = await subirFotosComentario(p, files);
    S.feedFotos[id] = [...new Set((S.feedFotos[id] || []).concat(ids))];
  } finally {
    S.feedSubiendo = '';
    renderMain();
  }
}

/* ---------- espacio: qué ocupa el repositorio y qué se puede soltar (solo quien administra) ---------- */
let ESPACIO = null;
async function analizarEspacio() {
  const dir = (store.cfg && store.cfg.files) || 'archivos';
  const arbol = (await store.arbol()).filter((x) => x.path.startsWith(dir + '/'));
  const porPath = new Map(arbol.map((x) => [x.path, x]));
  const enUso = new Set(), viejas = [];
  S.db.posts.forEach((p) => {
    Object.values(filesOf(p)).forEach((lista) => {
      lista.forEach((f, i) => {
        if (!f.path) return;
        if (i === 0) enUso.add(f.path); else viejas.push({ path: f.path, id: f.id, post: p, sha: f.sha, name: f.name });
      });
    });
    (p.artefactos || []).forEach((a) => (a.archivos || []).forEach((x) => enUso.add(`${a.carpeta}/${x.ruta}`)));
  });
  (S.db.recursos || []).forEach((r) => { if (r.path) enUso.add(r.path); });   // los de Marca también están en uso
  const viejasReales = viejas.filter((v) => !enUso.has(v.path) && porPath.has(v.path));
  const conocidos = new Set(viejasReales.map((v) => v.path));
  const sueltos = arbol.filter((x) => !enUso.has(x.path) && !conocidos.has(x.path));
  // mismo contenido guardado dos veces en rutas distintas
  const porSha = {};
  arbol.forEach((x) => { (porSha[x.sha] = porSha[x.sha] || []).push(x); });
  const duplicados = Object.values(porSha).filter((g) => g.length > 1);
  const peso = (lista) => lista.reduce((a, x) => a + ((porPath.get(x.path) || x).size || 0), 0);
  /* Lo que ya se mudó al repositorio de archivo: no está aquí, pero sigue
     guardado y la app lo muestra igual. Se lee para poder decirlo en pantalla. */
  let mudado = null;
  try {
    const u = location.origin + location.pathname.replace(/[^/]*$/, '') + 'datos/mudanzas.json?t=' + Date.now();
    const r = await fetch(u, { cache: 'no-store' });
    if (r.ok) mudado = await r.json();
  } catch (e) { /* todavía no se ha mudado nada */ }
  return {
    mudado,
    total: arbol.reduce((a, x) => a + x.size, 0), archivos: arbol.length,
    viejas: viejasReales, pesoViejas: peso(viejasReales),
    sueltos, pesoSueltos: peso(sueltos),
    duplicados, pesoDuplicados: duplicados.reduce((a, g) => a + g.slice(1).reduce((b, x) => b + x.size, 0), 0)
  };
}
async function abrirEspacio() {
  if (!esAdmin()) return;
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Espacio</h2><span style="width:40px"></span></div>
    <div class="pb"><p class="hint">Mirando lo que hay guardado…</p></div>`, true);
  try { ESPACIO = await analizarEspacio(); } catch (e) { closeSheet(); toast('No se pudo revisar: ' + (e.message || e), 5000); return; }
  renderEspacio();
}
// GitHub no publica un sitio de más de 1 GB: conviene ver cuánto queda antes de llenarlo
const TOPE_SITIO = 1024 * 1024 * 1024;
function renderEspacio(estado) {
  const E = ESPACIO; if (!E) return;
  const usado = Math.round(100 * E.total / TOPE_SITIO);
  const grupo = (titulo, n, bytes, nota, accion, etiqueta) => `<div class="espgrupo">
    <div><b>${esc(titulo)}</b><small>${n ? `${n} archivo${n === 1 ? '' : 's'} · ${esc(prettySize(bytes))}` : 'nada que soltar'}</small>
      <p class="hint">${nota}</p></div>
    ${n ? `<button class="btn ghost sm" data-act="${accion}">${esc(etiqueta)}</button>` : ''}</div>`;
  $('#panel').innerHTML = `<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Espacio</h2><span style="width:40px"></span></div>
    <div class="pb">
      <div class="kpis"><div class="kpi"><small>Guardado en total</small><b>${esc(prettySize(E.total))}</b><span>${E.archivos} archivos · ${usado}% de 1 GB</span></div>
        <div class="kpi"><small>Se podría soltar</small><b>${esc(prettySize(E.pesoViejas + E.pesoSueltos + E.pesoDuplicados))}</b></div>
        ${E.mudado && E.mudado.total && E.mudado.total.archivos ? `<div class="kpi wide"><small>Guardado en el archivo (no pesa aquí)</small><b>${esc(prettySize(E.mudado.total.bytes))}</b><span>${E.mudado.total.archivos} archivos en ${esc(E.mudado.repo || 'el repositorio de archivo')} · se siguen viendo en la app, no se perdió nada</span></div>` : ''}</div>
      ${usado >= 75 ? `<div class="avisobar${usado >= 90 ? ' mal' : ''}">${ic('alert', 18)}<span>El sitio va en el <b>${usado}% de 1 GB</b>, que es lo máximo que GitHub publica. Quedan ${esc(prettySize(Math.max(0, TOPE_SITIO - E.total)))}: conviene soltar lo que ya no se usa.</span></div>` : ''}
      ${estado ? `<div class="avisobar">${ic('send', 18)}<span>${esc(estado)}</span></div>` : ''}
      ${grupo('Versiones anteriores', E.viejas.length, E.pesoViejas, 'Archivos que quedaron atrás cuando subiste una versión nueva. Se queda siempre la última de cada uno. <b>No hace falta soltarlas:</b> cada madrugada se mudan solas al repositorio de archivo, donde no pesan aquí y se siguen viendo.', 'esp-viejas', 'Soltar')}
      ${grupo('Archivos sueltos', E.sueltos.length, E.pesoSueltos, 'Están en el repositorio pero ninguna pieza los usa: sobras de subidas que no terminaron. Si prefieres guardarlos en vez de borrarlos, se pueden mudar al archivo desde Actions → “Mudar lo viejo al archivo”.', 'esp-sueltos', 'Soltar')}
      ${grupo('Repetidos', E.duplicados.length, E.pesoDuplicados, 'El mismo contenido guardado más de una vez. Se deja una copia y las piezas apuntan a ella.', 'esp-dupes', 'Unir')}
      <p class="hint">Lo que se suelta se borra del repositorio y no se puede deshacer desde aquí (queda en el historial de GitHub).</p>
    </div>`;
}
async function soltarArchivos(lista, texto, alTerminar) {
  let n = 0;
  for (const x of lista) {
    renderEspacio(`${texto}: ${++n} de ${lista.length}…`);
    try { await store.deleteFile(x.path, x.sha); } catch (e) { console.warn('no se pudo borrar', x.path, e); }
  }
  if (alTerminar) await alTerminar();
  ESPACIO = await analizarEspacio();
  renderEspacio();
  toast(`Listo: ${n} archivo${n === 1 ? '' : 's'} menos`, 4000);
}

/* ---------- interactivos: una página que se sube en un .zip y se abre dentro de la app ---------- */
const artefactosDe = (p) => (p && p.artefactos) || [];
const hayArtefacto = (p) => artefactosDe(p).length > 0;
const puedeArtefactos = () => esAdmin() && store.canWrite && typeof store.putPath === 'function';
// El sha de GitHub es el de git: con él se sabe qué archivo no cambió y no hace falta volver a subirlo.
async function shaGit(blob) {
  const datos = new Uint8Array(await blob.arrayBuffer());
  const cab = new TextEncoder().encode(`blob ${datos.length}\0`);
  const todo = new Uint8Array(cab.length + datos.length);
  todo.set(cab); todo.set(datos, cab.length);
  const h = await crypto.subtle.digest('SHA-1', todo);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// ¿Este .zip es una página interactiva? Lo es si adentro hay un index.html.
async function leerArtefacto(file) {
  if (!/\.zip$/i.test(file.name || '') || !window.Zip) return null;
  let lista;
  try { lista = await Zip.read(file); } catch (e) { return null; }
  if (!lista.length) return null;
  const partes = lista.map((x) => x.path.split('/'));
  const raiz = partes[0][0];
  const quitar = partes.every((x) => x.length > 1 && x[0] === raiz) ? 1 : 0;   // viene todo dentro de una carpeta
  const entradas = lista.map((x) => ({ ruta: x.path.split('/').slice(quitar).join('/'), e: x }))
    .filter((x) => x.ruta && !/(^|\/)[._]/.test(x.ruta));
  const index = entradas.find((x) => x.ruta.toLowerCase() === 'index.html');
  return index ? { entradas, index } : null;
}
// Sube (o actualiza) el interactivo: solo viaja lo que cambió, y lo que ya no está se borra.
// Mientras dura una subida larga, el teléfono no se duerme (si el navegador lo permite)
async function mantenerDespierto() {
  try { return navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; } catch (e) { return null; }
}
async function subirArtefacto(file, prev) {
  const ed = ED; if (!ed) return false;
  const art = await leerArtefacto(file);
  if (!art) return false;
  if (!puedeArtefactos()) { toast('Los interactivos los sube quien administra'); return true; }
  let nombre = splitName(file.name).label || file.name;
  try {
    const html = await art.index.e.text();
    const m = html.match(/<title[^>]*>([^<]{1,80})<\/title>/i);
    if (m && m[1].trim()) nombre = m[1].trim();
  } catch (e) { /* nos quedamos con el nombre del archivo */ }
  const existente = prev || (ed.d.artefactos || []).find((x) => x.base === slugify(nombre, 'interactivo'));
  const base = (existente && existente.base) || slugify(nombre, 'interactivo');
  const carpeta = (existente && existente.carpeta) || `${(store.cfg && store.cfg.files) || 'archivos'}/${slugify(projectName(ed.d), 'general')}/${base}`;
  const previos = (existente && existente.archivos) || [];
  const mapa = {}; previos.forEach((x) => { mapa[x.ruta] = x; });

  // El index.html se deja para el final: si la subida se corta, el interactivo que ya estaba sigue funcionando
  const entradas = art.entradas.filter((x) => x !== art.index).concat([art.index]);
  const grandes = entradas.filter((x) => (x.e.size || 0) > LIMITE_SUBIDA);
  if (grandes.length) {
    anotarFallo(file, `“${grandes[0].ruta}” pesa ${prettySize(grandes[0].e.size)} y GitHub no acepta tanto de una. Hay que achicarlo (o partirlo) antes de armar el .zip.`);
    renderEditor();
    toast(`No subí nada: “${grandes[0].ruta}” pesa demasiado`, 6000);
    return true;
  }
  const bytesTotal = entradas.reduce((a, x) => a + (x.e.size || 0), 0);
  if (bytesTotal > 60 * 1024 * 1024 &&
      !confirm(`“${nombre}” son ${prettySize(bytesTotal)} en ${entradas.length} archivos.\n\nSubirlo puede tardar varios minutos: deja la app abierta y el teléfono despierto. Si se corta, lo retomas con “Reintentar” y solo sube lo que falte.\n\n¿Lo subimos?`)) return true;

  const despierto = await mantenerDespierto();
  const archivos = [];
  let n = 0, subidos = 0, bytes = 0;
  ed.art = { nombre, total: entradas.length, hecho: 0, bytes: 0, bytesTotal };
  renderEditor();
  try {
    for (const it of entradas) {
      ed.art.hecho = ++n; ed.art.bytes = bytes; renderEditor();
      const blob = await it.e.blob();
      const sha = await shaGit(blob);
      const antes = mapa[it.ruta];
      // Puede estar subido de un intento anterior aunque la ficha no lo sepa: se pregunta al repositorio
      const yaEsta = (antes && antes.sha === sha) || (!antes && (await store.shaDe(`${carpeta}/${it.ruta}`)) === sha);
      bytes += blob.size;
      if (yaEsta) { archivos.push(antes || { ruta: it.ruta, sha, size: blob.size }); continue; }
      const r = await store.putPath(`${carpeta}/${it.ruta}`, blob, `Cronograma: ${nombre}`, antes && antes.sha);
      archivos.push({ ruta: it.ruta, sha: r.sha, size: blob.size });
      subidos++;
    }
    for (const x of previos) {                                               // lo que el zip nuevo ya no trae
      if (!archivos.some((a) => a.ruta === x.ruta)) await store.deleteFile(`${carpeta}/${x.ruta}`, x.sha);
    }
  } catch (e) {
    console.error(e);
    ed.art = null;
    anotarFallo(file, `se cortó en “${entradas[Math.max(0, n - 1)].ruta}” (${n - 1} de ${entradas.length} listos): ${(e && e.message) || e}`);
    renderEditor();
    toast(`“${nombre}” quedó a medias. Toca Reintentar: sigue donde iba.`, 7000);
    return true;
  } finally {
    try { if (despierto) await despierto.release(); } catch (e) { /* nada */ }
  }
  const entrada = {
    id: (existente && existente.id) || uid(), base, nombre, carpeta, index: 'index.html', archivos,
    origen: (existente && existente.origen) || '',
    size: archivos.reduce((a, x) => a + (x.size || 0), 0),
    version: existente ? (existente.version || 1) + 1 : 1, by: S.me.id, at: nowISO()
  };
  const lista = ed.d.artefactos || (ed.d.artefactos = []);
  const i = lista.findIndex((x) => x.id === entrada.id || x.base === entrada.base);
  if (i >= 0) lista[i] = entrada; else lista.push(entrada);
  ed.fallos = (ed.fallos || []).filter((x) => x.nombre !== file.name);
  ed.art = null;
  renderEditor();
  toast(`${existente ? `“${nombre}” actualizado: ${subidos || 'ningún'} archivo${subidos === 1 ? '' : 's'} nuevo${subidos === 1 ? '' : 's'}` : `“${nombre}” listo`} · guarda la pieza para dejarlo`, 5000);
  return true;
}

const arteSrc = (a) => `${a.carpeta}/${a.index || 'index.html'}`.split('/').map(encodeURIComponent).join('/');
// Se abre a pantalla completa y aislado: la página de adentro no puede tocar nada de la app.
function abrirArtefacto(postId, artId) {
  const p = (ED && ED.d && ED.d.id === postId) ? ED.d : S.db.posts.find((x) => x.id === postId);
  const a = artefactosDe(p).find((x) => x.id === artId);
  if (!a) { toast('Ese interactivo ya no está'); return; }
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button>
      <h2>${esc(a.nombre)}</h2><span style="width:40px"></span></div>
    <div class="pb arte"><iframe class="artefr" src="${esc(arteSrc(a))}" title="${esc(a.nombre)}"
      sandbox="allow-scripts allow-popups allow-forms allow-presentation allow-downloads"></iframe></div>`, true);
  const panel = $('#panel'); if (panel) panel.classList.add('ancho');   // los interactivos lucen más anchos
}
// Tarjeta que se ve en la pieza, en el feed y en la vista de resultado
function artefactoHtml(p, conAcciones) {
  const lista = artefactosDe(p);
  if (!lista.length) return '';
  return `<label class="lbl">Interactivo <small>se abre aquí mismo</small></label>
    ${lista.map((a) => `<div class="arteca">
      <span class="arteic">${ic('play', 20)}</span>
      <div class="artet"><b>${esc(a.nombre)}</b><small>${esc(prettySize(a.size))} · ${a.archivos.length} archivo${a.archivos.length === 1 ? '' : 's'}${a.version > 1 ? ` · versión ${a.version}` : ''} · ${esc(ago(a.at))}</small></div>
      <button class="btn sm" data-act="arte-abrir" data-p="${esc(p.id)}" data-id="${esc(a.id)}">Abrir</button>
      ${conAcciones && puedeArtefactos() ? `<label class="btn ghost sm arteup">Actualizar<input type="file" accept=".zip,application/zip" data-art="${esc(a.id)}"></label>
      <button class="iconbtn danger" data-act="arte-quitar" data-id="${esc(a.id)}" aria-label="Quitar">${ic('trash', 17)}</button>
      <div class="arteorig">${a.origen ? `<a href="${esc(a.origen)}" target="_blank" rel="noopener">${ic('link', 14)} Abrir el original</a>` : ''}
        <input class="field" data-arteurl="${esc(a.id)}" placeholder="Enlace del original (para volver a exportarlo)" value="${esc(a.origen || '')}"></div>` : ''}
    </div>`).join('')}`;
}

/* ---------- ver lo que ya está publicado ---------- */
// Instagram deja mostrar cualquier publicación pública dentro de otra página: no hace falta cuenta, clave ni permisos.
const igCodigo = (url) => (String(url || '').match(/\/(?:p|reel|reels|tv)\/([\w-]+)/) || [])[1] || '';
const igEnlaces = (p) => (p.links || []).map((l) => ({ l, code: igCodigo(l.url) })).filter((x) => x.code && /instagram\.com/i.test(x.l.url));
// Se carga recién cuando la tocan: así la app no le pide nada a Instagram por su cuenta.
// Los enlaces a Claude son de trabajo interno: no le sirven a Flavio ni a Maca
const linksVisibles = (p) => (p.links || []).filter((l) => esAdmin() || !/claude\.(ai|site)\b/i.test(l.url || ''));
function publicadoHtml(p) {
  const hits = igEnlaces(p);
  if (!hits.length) return '';
  return `<label class="lbl">Publicado <small>como se ve en Instagram</small></label>
    ${hits.map(({ l, code }) => `<div class="pub" data-code="${esc(code)}">
      <button class="btn ghost sm" data-act="ver-publicado">${ic('eye', 16)} Ver la publicación</button>
      <a class="lnk" href="${esc(l.url)}" target="_blank" rel="noopener">Abrir en Instagram</a></div>`).join('')}`;
}

/* ---------- barra de avance de las subidas ---------- */
function colaHtml(cola) {
  if (!cola || !cola.length) return '';
  return `<div class="cola">${cola.map((c, i) => `<div class="colafila${c.listo ? ' ok' : ''}">
    <span class="colan">${esc(c.nombre)}</span>
    <i class="colabar"><b id="colab-${i}" style="width:${Math.round((c.pct || 0) * 100)}%"></b></i>
    <small id="colat-${i}">${esc(c.estado || Math.round((c.pct || 0) * 100) + '%')}</small>
  </div>`).join('')}</div>`;
}
function pintarCola(cola) {
  (cola || []).forEach((c, i) => {
    const b = document.getElementById('colab-' + i), t = document.getElementById('colat-' + i);
    if (b) b.style.width = Math.round((c.pct || 0) * 100) + '%';
    if (t) t.textContent = c.estado || (Math.round((c.pct || 0) * 100) + '%');
  });
}

/* ---------- El guión puede ser una tabla ----------
   Ella escribe el guión en una tabla (momento · en pantalla · voz) y la pega aquí:
   llega como tabla de verdad desde Word, Google Docs, Sheets, Notion o Claude, y se
   guarda como tabla, no como un montón de líneas sueltas. */
const MAX_COLS = 8, MAX_FILAS = 200;
const limpiarCelda = (s) => String(s == null ? '' : s).replace(/ /g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
function armarTabla(filas) {
  filas = (filas || []).map((f) => f.map(limpiarCelda)).filter((f) => f.some((c) => c));
  if (filas.length < 2) return null;
  const n = Math.min(MAX_COLS, Math.max(...filas.map((f) => f.length)));
  if (n < 2) return null;
  const pareja = (f) => { const x = f.slice(0, n); while (x.length < n) x.push(''); return x; };
  return { cols: pareja(filas[0]), filas: filas.slice(1, MAX_FILAS + 1).map(pareja) };
}
// Lo que viene del portapapeles cuando se copia desde un documento: una <table> de verdad
function tablaDeHtml(html) {
  if (!html || !/<t(able|r)\b/i.test(html)) return null;
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const t = doc.querySelector('table'); if (!t) return null;
    const filas = [...t.querySelectorAll('tr')].map((tr) => [...tr.querySelectorAll('th,td')]
      .map((td) => limpiarCelda((td.textContent || '').replace(/\n+/g, '\n'))));
    return armarTabla(filas);
  } catch (e) { return null; }
}
// Y cuando viene como texto: con tabulaciones (Sheets, Excel) o con barras (Markdown)
function tablaDeTexto(txt) {
  const lineas = String(txt || '').replace(/\r/g, '').split('\n').filter((l) => l.trim());
  if (lineas.length < 2) return null;
  if (lineas[0].includes('\t')) return armarTabla(lineas.map((l) => l.split('\t')));
  const barras = lineas.filter((l) => l.includes('|'));
  if (barras.length >= 2 && barras.length >= lineas.length - 1) {
    const filas = barras
      .filter((l) => !/^\s*\|?[\s:|-]*\|[\s:|-]*\|?\s*$/.test(l))
      .map((l) => l.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|'));
    return armarTabla(filas);
  }
  return null;
}
const tablaValida = (t) => !!(t && Array.isArray(t.cols) && Array.isArray(t.filas) && t.filas.length && t.cols.length > 1);

/* ===== La estructura (la tabla) y el guión de voz en off son lo mismo visto de dos maneras.
   La tabla manda: una de sus columnas es la voz, y el cuadro de texto muestra esa columna
   seguida, lista para copiar y pegar en el generador de voz. Lo que se escribe en el cuadro
   vuelve a la columna, fila por fila, separando por líneas en blanco. ===== */
const RE_VOZ = /(voz|locuci|narrac|gui[oó]n|off|audio)/i;
// Qué columna es la voz: la que lo diga en su título y, si ninguna lo dice, la última
// Los carruseles no llevan guión ni voz en off: solo láminas con su texto en pantalla
const sinVoz = (p) => !!p && p.format === 'carrusel';
function colVoz(t) {
  if (!tablaValida(t)) return -1;
  if (t.voz === -1) return -1;                       // “— ninguna”: la pieza no lleva voz en off (carruseles)
  if (Number.isInteger(t.voz) && t.voz >= 0 && t.voz < t.cols.length) return t.voz;
  const i = t.cols.findIndex((c) => RE_VOZ.test(String(c || '')));
  return i >= 0 ? i : t.cols.length - 1;
}
// Cada fila lleva su identificador, para poder comentarla aunque después se muevan las filas
function asegurarIds(t) {
  if (!tablaValida(t)) return t;
  if (!Array.isArray(t.ids)) t.ids = [];
  while (t.ids.length < t.filas.length) t.ids.push(uid());
  if (t.ids.length > t.filas.length) t.ids = t.ids.slice(0, t.filas.length);
  return t;
}
/* Imágenes dentro de las celdas de la estructura: igual que en la planilla que
   manda Flavio, pero aquí. En la tabla solo se guarda a qué archivo de la pieza
   apunta cada celda (t.imgs), así la foto vive una sola vez, en los archivos del
   proyecto, y se puede ver en grande como cualquier otra. */
const claveCelda = (fid, ci) => `${fid}:${ci}`;
function imgsCelda(t, d, fi, ci) {
  const fid = (t.ids || [])[fi];
  if (!fid || !t.imgs) return [];
  return (t.imgs[claveCelda(fid, ci)] || [])
    .map((id) => (d.files || []).find((f) => f.id === id)).filter(Boolean);
}
function ponerImgCelda(t, fid, ci, ids) {
  t.imgs = t.imgs || {};
  const k = claveCelda(fid, ci);
  if (ids && ids.length) t.imgs[k] = ids; else delete t.imgs[k];
  if (!Object.keys(t.imgs).length) delete t.imgs;
}
const imgsPorClave = (t, fid, ci) => ((t.imgs || {})[claveCelda(fid, ci)] || []).slice();
// Todas las imágenes de la tabla, en orden de lectura: para verlas de corrido
function imgsTabla(t, d) {
  const out = [];
  if (!tablaValida(t)) return out;
  t.filas.forEach((f, fi) => f.forEach((c, ci) => imgsCelda(t, d, fi, ci).forEach((x) => { if (!out.some((y) => y.id === x.id)) out.push(x); })));
  return out;
}
const miniCelda = (f) => `<button class="gimg" data-act="gt-ver" data-id="${esc(f.id)}" title="${esc(f.name)}" aria-label="Ver ${esc(f.name)}">${miniMedia(f) || ic('image', 16)}</button>`;
const imgsCeldaHtml = (lista) => (lista.length ? `<div class="gimgs">${lista.map(miniCelda).join('')}</div>` : '');

const PARTE = '\n\n';
const SOLO_RAYA = /^[—–-]+$/;
/* Tabla → texto: una fila, un párrafo, SIEMPRE en el mismo orden. Una fila sin voz
   se escribe con una raya, para que las demás no se corran de lugar al volver. */
function vozDeTabla(t) {
  const v = colVoz(t);
  if (v < 0) return '';
  return t.filas.map((f) => String(f[v] || '').trim() || '—').join(PARTE);
}
/* Texto → tabla: cada párrafo vuelve a su fila. Una raya sola vuelve a dejar la casilla
   vacía solo si estaba vacía antes, así nunca se borra una raya que escribió ella. */
function vozATabla(t, texto) {
  const v = colVoz(t);
  if (v < 0) return;
  const partes = String(texto || '').replace(/\r/g, '').split(/\n\s*\n/);
  t.filas.forEach((f, i) => {
    const p = (partes[i] != null ? partes[i] : '').trim();
    const eraVacia = !String(f[v] || '').trim();
    f[v] = (eraVacia && SOLO_RAYA.test(p)) ? '' : p;
  });
  // si quedó texto de más, se suma a la última fila para no perderlo
  if (partes.length > t.filas.length) {
    const sobra = partes.slice(t.filas.length).join(PARTE).trim();
    const u = t.filas[t.filas.length - 1];
    if (sobra) u[v] = (u[v] ? u[v] + PARTE : '') + sobra;
  }
}
/* Lo que se copia al generador de voz: sin las rayas de las filas sin voz, que ahí
   sobran. En el cuadro del guión se quedan, porque marcan en qué fila va cada cosa. */
const textoVoz = (g) => String(g || '').split(/\n\s*\n/).map((x) => x.trim())
  .filter((x) => x && !SOLO_RAYA.test(x)).join(PARTE);
/* Columnas sobrantes: las que quedaron al final, sin título y sin nada escrito
   (pasa al pegar desde Word, que a veces trae columnas de más). */
function podarTabla(t) {
  if (!tablaValida(t)) return t;
  while (t.cols.length > 2 && !String(t.cols[t.cols.length - 1] || '').trim()
    && t.filas.every((f) => !String(f[t.cols.length - 1] || '').trim())) {
    const i = t.cols.length - 1;
    t.cols.splice(i, 1);
    t.filas.forEach((f) => f.splice(i, 1));
    if (Number.isInteger(t.voz) && t.voz >= t.cols.length) delete t.voz;
  }
  return t;
}
/* Deja las dos caras iguales. `desdeTexto` es true cuando lo último que se tocó fue
   el cuadro de la voz; si no, manda la tabla. */
/* Después de sincronizar, la cara que no se estaba escribiendo queda vieja en pantalla.
   Se le pone al día el valor sin volver a dibujar todo, para no perder el cursor. */
function repintarVoz(d, veniaDelTexto) {
  const t = d.guionTabla, v = colVoz(t);
  if (!tablaValida(t) || v < 0) return;
  if (veniaDelTexto) {
    $$('#pb .gcel').forEach((c) => {
      const f = +c.dataset.f;
      if (f >= 0 && +c.dataset.c === v && t.filas[f] && c.value !== t.filas[f][v]) {
        c.value = t.filas[f][v];
        if (c.tagName === 'TEXTAREA') crecerCelda(c);
      }
    });
  } else {
    const g = $('#e-guion');
    if (g && document.activeElement !== g && g.value !== d.guion) g.value = d.guion;
  }
}
function sincronizarGuion(d, desdeTexto) {
  if (sinVoz(d)) { d.guion = ''; if (tablaValida(d.guionTabla)) { asegurarIds(d.guionTabla); d.guionTabla.voz = -1; } return; }
  if (!tablaValida(d.guionTabla)) return;
  asegurarIds(d.guionTabla);
  if (desdeTexto) vozATabla(d.guionTabla, d.guion);
  d.guion = vozDeTabla(d.guionTabla);
}
// Los comentarios que se le dejan a una fila sin tocar lo que dice
const notasDe = (d, fid) => ((d && d.guionNotas) || []).filter((n) => n.fila === fid);
function notasFilaHtml(d, fid, editable) {
  const ns = notasDe(d, fid);
  if (!ns.length && !editable) return '';
  return `<div class="gnotas">${ns.map((n) => `<div class="gnota">${av(n.by, 'sm')}<span><b>${esc(person(n.by).name)}</b> ${esc(n.text)}<small>${esc(ago(n.at))}</small></span>${editable && (n.by === S.me.id || esAdmin()) ? `<button class="iconbtn" data-act="gt-nota-quitar" data-id="${esc(n.id)}" aria-label="Quitar el comentario">${ic('x', 14)}</button>` : ''}</div>`).join('')}</div>`;
}
const tablaTexto = (t) => (tablaValida(t) ? [t.cols].concat(t.filas).map((f) => f.join('\t')).join('\n') : '');
// Cómo se ve la tabla para quien solo la lee
function tablaHtml(t, d) {
  if (!tablaValida(t)) return '';
  const v = sinVoz(d) ? -1 : colVoz(t);
  const ids = (t.ids || []);
  return `<div class="tablabox"><table class="gtabla">
    <thead><tr>${t.cols.map((c, i) => `<th${i === v ? ' class="colvoz"' : ''}>${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${t.filas.map((f, fi) => {
      const notas = d ? notasDe(d, ids[fi]) : [];
      return `<tr>${f.map((c, ci) => `<td${ci === v ? ' class="colvoz"' : ''}>${d ? imgsCeldaHtml(imgsCelda(t, d, fi, ci)) : ''}${esc(c).replace(/\n/g, '<br>')}${ci === 0 && notas.length ? `<i class="ntag" title="${esc(notas.length + (notas.length === 1 ? ' comentario' : ' comentarios'))}">${ic('msg', 11)}${notas.length}</i>` : ''}</td>`).join('')}</tr>`;
    }).join('')}</tbody>
  </table></div>${d && (d.guionNotas || []).length ? `<div class="gnotastodas">${t.filas.map((f, fi) => {
    const ns = d ? notasDe(d, ids[fi]) : [];
    return ns.length ? `<div class="gnotafila"><b>${esc(String(f[0] || '').slice(0, 40) || 'Fila ' + (fi + 1))}</b>${notasFilaHtml(d, ids[fi], false)}</div>` : '';
  }).join('')}</div>` : ''}`;
}
// Y cómo se edita: cada casilla es una casilla
function tablaEditorHtml(t, d) {
  if (!tablaValida(t)) return '';
  asegurarIds(t);
  const v = sinVoz(d) ? -1 : colVoz(t), puede = store.canWrite;
  return `<div class="tablabox"><table class="gtabla edit">
    <thead><tr>${t.cols.map((c, i) => `<th${i === v ? ' class="colvoz"' : ''}><input class="gcel" data-f="-1" data-c="${i}" value="${esc(c)}" aria-label="Título de la columna ${i + 1}">${i === v ? '<i class="vozt">voz en off</i>' : ''}</th>`).join('')}<th class="gacc"></th></tr></thead>
    <tbody>${t.filas.map((f, fi) => {
      const fid = t.ids[fi], ns = notasDe(d, fid), abierta = ED && ED.notaFila === fid;
      return `<tr${abierta ? ' class="filanota"' : ''}>${f.map((c, ci) => {
        const fotos = imgsCelda(t, d, fi, ci);
        const eligiendo = ED && ED.celdaFoto && ED.celdaFoto.f === fi && ED.celdaFoto.c === ci;
        return `<td class="${ci === v ? 'colvoz ' : ''}${fotos.length ? 'conimg ' : ''}${eligiendo ? 'eligiendo' : ''}">${imgsCeldaHtml(fotos)}<textarea class="gcel" data-f="${fi}" data-c="${ci}" rows="1" aria-label="Fila ${fi + 1}, columna ${ci + 1}">${esc(c)}</textarea>${puede ? `<button class="gfoto${eligiendo ? ' on' : ''}" data-act="gt-foto" data-f="${fi}" data-c="${ci}" aria-label="Poner una imagen en esta casilla" title="Poner una imagen en esta casilla">${ic('image', 13)}${fotos.length ? `<i>${fotos.length}</i>` : ''}</button>` : ''}</td>`;
      }).join('')}
      <td class="gacc">
        ${puede ? `<button class="iconbtn gnotab${ns.length ? ' con' : ''}${abierta ? ' on' : ''}" data-act="gt-nota" data-id="${esc(fid)}" aria-label="Comentar esta fila" title="Comentar esta fila sin cambiarla">${ic('msg', 15)}${ns.length ? `<i>${ns.length}</i>` : ''}</button>` : ''}
        ${puede ? `<button class="iconbtn" data-act="gt-quitar-fila" data-f="${fi}" aria-label="Quitar esta fila" title="Quitar esta fila">${ic('x', 15)}</button>` : ''}
      </td></tr>`;
    }).join('')}</tbody>
  </table></div>
  ${(() => {
    const conNota = t.filas.map((f, fi) => ({ f, fi, fid: t.ids[fi] }))
      .filter((x) => notasDe(d, x.fid).length || (ED && ED.notaFila === x.fid));
    if (!conNota.length) return '';
    return `<div class="gnotaslist">${conNota.map(({ f, fi, fid }) => `<div class="gnotafila">
      <b>${ic('msg', 12)} Fila ${fi + 1}${String(f[0] || '').trim() ? ' · ' + esc(String(f[0]).trim().slice(0, 42)) : ''}</b>
      ${notasFilaHtml(d, fid, puede)}
      ${ED && ED.notaFila === fid ? `<div class="addrow"><input class="field" id="gt-nota-txt" placeholder="Ej. acá iría un plano más cerrado" autocomplete="off"><button class="btn sm" data-act="gt-nota-guardar" data-id="${esc(fid)}">Comentar</button></div>` : ''}
    </div>`).join('')}</div>`;
  })()}
  ${(() => {
    if (!ED || !ED.celdaFoto || !puede) return '';
    const { f: fi, c: ci } = ED.celdaFoto;
    if (!t.filas[fi]) return '';
    const fid = t.ids[fi], puestas = imgsPorClave(t, fid, ci);
    const disponibles = (d.files || []).filter((x) => esMedia(x));
    return `<div class="celdafotos">
      <div class="cfcab"><b>${ic('image', 14)} Imágenes en la casilla</b>
        <small>fila ${fi + 1} · ${esc(t.cols[ci] || 'columna ' + (ci + 1))}</small>
        <button class="iconbtn" data-act="gt-foto-cerrar" aria-label="Cerrar">${ic('x', 15)}</button></div>
      ${disponibles.length ? `<div class="cfgrid">${disponibles.map((x) => `<button class="cfimg${puestas.includes(x.id) ? ' on' : ''}" data-act="gt-foto-elegir" data-id="${esc(x.id)}" title="${esc(x.name)}">${miniMedia(x) || ic('image', 18)}${puestas.includes(x.id) ? `<i>${ic('check', 12)}</i>` : ''}</button>`).join('')}</div>`
        : '<p class="hint">Esta pieza todavía no tiene imágenes. Sube una aquí abajo.</p>'}
      <label class="addfile sm">${ic('plus', 18)}${ED.subiendoCelda ? 'Subiendo…' : 'Subir una imagen'}<input id="gt-foto-file" type="file" accept="image/*,video/*" multiple></label>
      <p class="hint">Lo que subas aquí queda como <b>material de apoyo</b> de la pieza: se ve en la tabla, pero no entra en el carrusel. También puedes pegar una imagen con la casilla elegida.</p>
    </div>`;
  })()}
  ${sinVoz(d) ? '' : `<div class="vozsel">
    <label for="gt-voz">Columna de la voz en off</label>
    <select class="sel" id="gt-voz">${t.cols.map((c, i) => `<option value="${i}"${i === v ? ' selected' : ''}>${esc(c || 'Columna ' + (i + 1))}</option>`).join('')}
      <option value="-1"${v < 0 ? ' selected' : ''}>— ninguna</option></select>
  </div>`}
  <div class="gridbtn tablaacts">
    <button class="chip" data-act="gt-fila">${ic('plus', 14)} Fila</button>
    <button class="chip" data-act="gt-col">${ic('plus', 14)} Columna</button>
    <button class="chip" data-act="gt-copiar">${ic('copy', 14)} Copiar la tabla</button>
    <button class="chip" data-act="gt-quitar">${ic('trash', 14)} Quitar la tabla</button>
  </div>`;
}
// Con una casilla elegida, pegar una imagen la mete ahí
document.addEventListener('paste', (e) => {
  if (!ED || !ED.celdaFoto || !e.clipboardData) return;
  const fotos = [...(e.clipboardData.files || [])].filter((f) => /^image\//.test(f.type || ''));
  if (!fotos.length) return;
  e.preventDefault();
  ponerFotosEnCelda(fotos);
}, true);

// Pegar una tabla dentro del guión: llega entera, con sus columnas
document.addEventListener('paste', (e) => {
  if (!ED || !e.target || (e.target.id !== 'e-guion' && e.target.id !== 'e-estructura')) return;
  const dt = e.clipboardData; if (!dt) return;
  const t = tablaDeHtml(dt.getData('text/html')) || tablaDeTexto(dt.getData('text/plain'));
  if (!t) return;                                   // texto normal: se pega como siempre
  e.preventDefault();
  if (tablaValida(ED.d.guionTabla) && !confirm(`Ya hay una tabla con ${ED.d.guionTabla.filas.length} filas. ¿La reemplazo por la que estás pegando?`)) return;
  syncDraft();
  ED.d.guionTabla = asegurarIds(podarTabla(t));
  ED.abre.estructura = true;
  ED.abre.guion = true;
  sincronizarGuion(ED.d, false);
  renderEditor();
  const v = colVoz(t);
  toast(`Estructura pegada · ${t.filas.length} fila${t.filas.length === 1 ? '' : 's'} y ${t.cols.length} columnas${v >= 0 ? ` · la voz sale de “${t.cols[v]}”` : ''}`, 4500);
});

/* ===== Importar un documento de publicaciones =====
   Un documento como “10 publicaciones Neorigen” trae mucho contexto —lo que ya
   está en el feed, las tendencias, los datos por confirmar, las fuentes— y, en el
   medio, las publicaciones de verdad. Esto separa una cosa de la otra: cada
   publicación entra como pieza con su copy, su guión en tabla y sus notas, y el
   contexto se queda afuera (salvo que ella diga lo contrario). */
const MESES_CORTOS = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, set: 8, oct: 9, nov: 10, dic: 11 };
const sinMd = (s) => String(s == null ? '' : s)
  .replace(/\[([^\]]*)\]\(([^)]*)\)/g, '$1')
  .replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/(^|[\s(])[*_]([^*_\n]+)[*_]($|[\s).,;:])/g, '$1$2$3')
  .replace(/`/g, '')
  .replace(/\\([#*_~[\]()])/g, '$1')
  .trim();
const RE_TAGS = /^\s*\\?#[^\s#]/;
const RE_ETIQ = /^\s*\*\*\s*([^*]+?)\s*\*\*\s*/;

// El documento en secciones: el título de arriba y cada “## …” con su cuerpo
function partirSecciones(texto) {
  const lineas = String(texto || '').replace(/\r/g, '').split('\n');
  const out = [];
  let act = { h: '', nivel: 0, cuerpo: [] };
  lineas.forEach((l) => {
    const m = l.match(/^(#{1,2})\s+(.*)$/);
    if (m) { out.push(act); act = { h: m[2].trim(), nivel: m[1].length, cuerpo: [] }; }
    else act.cuerpo.push(l);
  });
  out.push(act);
  return out.filter((s) => s.h || s.cuerpo.some((l) => l.trim()));
}
// Todas las tablas de un cuerpo, ya convertidas a { cols, filas }
function tablasDe(cuerpo) {
  const bloques = [];
  let act = [];
  (cuerpo || []).forEach((l) => {
    if (/^\s*\|/.test(l)) act.push(l);
    else { if (act.length >= 2) bloques.push(act.slice()); act = []; }
  });
  if (act.length >= 2) bloques.push(act);
  return bloques.map((ls) => tablaDeTexto(ls.join('\n'))).filter(Boolean);
}
/* Los trozos marcados con **Idea.**, **Imagen.**, **Caption.**, **Láminas**…
   Devuelve { idea: '…', caption: '…', … } con el texto de cada uno. */
function trozosEtiquetados(cuerpo) {
  const marcas = [];
  (cuerpo || []).forEach((l, i) => {
    const m = l.match(RE_ETIQ);
    if (m && m[1].length < 40) marcas.push({ i, nombre: m[1].replace(/[.:]$/, '').trim().toLowerCase(), resto: l.replace(RE_ETIQ, '') });
  });
  const out = {};
  marcas.forEach((mk, k) => {
    const hasta = k + 1 < marcas.length ? marcas[k + 1].i : (cuerpo || []).length;
    const trozo = [mk.resto].concat(cuerpo.slice(mk.i + 1, hasta))
      .filter((l) => !/^\s*\|/.test(l))           // las tablas van por su lado
      .join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!out[mk.nombre]) out[mk.nombre] = trozo;
  });
  return out;
}
const enlacesDe = (txt) => {
  const out = [];
  String(txt || '').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) => {
    if (!out.some((l) => l.url === url)) out.push({ label: sinMd(label), url });
    return '';
  });
  return out;
};
// “Lu 10 nov” → 2026-11-10
function fechaSuelta(txt, anio) {
  const m = String(txt || '').toLowerCase().match(/(\d{1,2})\s*(?:de\s+)?([a-záéíóú]{3,10})/);
  if (!m) return '';
  const mes = MESES_CORTOS[m[2].slice(0, 3)];
  if (mes == null) return '';
  const d = +m[1];
  if (!(d >= 1 && d <= 31)) return '';
  return `${anio}-${String(mes + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
const FORMATO_DOC = [[/carrusel/i, 'carrusel'], [/reel|video corto/i, 'reel'], [/story|historia/i, 'story'],
  [/video/i, 'video'], [/banner|gr[áa]fica/i, 'banner'], [/art[íi]culo/i, 'articulo'], [/post/i, 'post']];
const formatoDoc = (txt) => (FORMATO_DOC.find(([re]) => re.test(String(txt || ''))) || [, 'post'])[1];

/* ¿Esta sección es una publicación o es contexto?
   Una publicación trae copy, o un guión con voz en off, o un título numerado con
   su línea de formato (“Reel · POV · 18 s”). El contexto no trae nada de eso. */
function miraSeccion(sec, anio) {
  const cuerpo = sec.cuerpo || [];
  const trozos = trozosEtiquetados(cuerpo);
  const tablas = tablasDe(cuerpo);
  // La estructura: la tabla con voz en off o, en un carrusel, la de las láminas (esa no lleva voz)
  const tablaLaminas = tablas.find((t) => t.cols.some((c) => /l[áa]mina/i.test(c)) && t.cols.some((c) => /pantalla/i.test(c)));
  const guion = tablas.find((t) => t.cols.some((c) => /voz/i.test(c)))
    || (tablaLaminas ? Object.assign(tablaLaminas, { voz: -1 }) : null);
  const numero = (sec.h.match(/^\s*(\d{1,2})\s*[.)]\s*/) || [])[1] || '';
  const titulo = sinMd(sec.h.replace(/^\s*\d{1,2}\s*[.)]\s*/, '')).replace(/^["“'«]|["”'»]$/g, '').trim();
  const lineaFormato = cuerpo.map((l) => l.trim()).find((l) => /^\*\*.+\*\*$/.test(l) && /reel|carrusel|story|historia|post\b/i.test(l) && l.includes('·')) || '';
  const tags = cuerpo.filter((l) => RE_TAGS.test(l)).map((l) => sinMd(l)).join(' ').trim();
  const caption = (trozos.caption || '').split('\n').filter((l) => !RE_TAGS.test(l)).join('\n').trim();
  const esPieza = !!(caption || guion || (numero && lineaFormato));
  return { numero, titulo, trozos, tablas, guion, lineaFormato: sinMd(lineaFormato), tags, caption, esPieza, cuerpo };
}
/* Lee el documento entero y devuelve lo que hay que mostrar para revisar */
function leerDocumento(texto, nombre) {
  const secs = partirSecciones(texto);
  const cab = secs.find((s) => s.nivel === 1) || secs[0] || { h: '', cuerpo: [] };
  const titulo = sinMd(cab.h) || sinMd(String(nombre || '').replace(/\.[a-z]+$/i, '').replace(/[_-]+/g, ' '));
  const cuerpoCab = (cab.cuerpo || []).join('\n');
  const anioDoc = +((cuerpoCab.match(/\b(20\d{2})\b/) || [])[1] || new Date().getFullYear());
  const intro = sinMd((cab.cuerpo || []).filter((l) => l.trim() && !/^\s*\|/.test(l)).slice(0, 6).join('\n'));

  const vistas = secs.filter((s) => s.nivel === 2).map((s) => miraSeccion(s, anioDoc));
  // La tabla “de un vistazo” le pone fecha y formato a cada pieza
  const agenda = new Map();
  vistas.filter((v) => !v.esPieza).forEach((v) => v.tablas.forEach((t) => {
    const iF = t.cols.findIndex((c) => /fecha/i.test(c));
    const iP = t.cols.findIndex((c) => /pieza|publicaci|t[íi]tulo/i.test(c));
    const iFo = t.cols.findIndex((c) => /formato/i.test(c));
    const iN = t.cols.findIndex((c) => /^#$|n[úu]mero/i.test(c));
    if (iF < 0 || (iP < 0 && iN < 0)) return;
    let previa = '', anio = anioDoc;
    t.filas.forEach((f) => {
      let fecha = fechaSuelta(f[iF], anio);
      if (fecha && previa && fecha < previa) { anio += 1; fecha = fechaSuelta(f[iF], anio); }   // cambió de año
      if (fecha) previa = fecha;
      const dato = { fecha, formato: iFo >= 0 ? sinMd(f[iFo]) : '', busca: '' };
      if (iN >= 0 && String(f[iN]).trim()) agenda.set('n' + String(f[iN]).trim(), dato);
      if (iP >= 0 && sinMd(f[iP])) agenda.set('t' + clave(sinMd(f[iP])), dato);
    });
  }));

  const piezas = vistas.filter((v) => v.esPieza).map((v) => {
    const agenda1 = agenda.get('n' + v.numero) || agenda.get('t' + clave(v.titulo)) || {};
    const fuente = v.trozos.fuente || '';
    const notas = [
      v.lineaFormato,
      v.trozos.idea ? `Idea. ${sinMd(v.trozos.idea)}` : '',
      v.trozos.imagen ? `Imagen. ${sinMd(v.trozos.imagen)}` : '',
      v.trozos['láminas'] || v.trozos.laminas ? `Láminas:\n${sinMd(v.trozos['láminas'] || v.trozos.laminas)}` : '',
      fuente ? `Fuente. ${sinMd(fuente)}` : ''
    ].filter(Boolean).join('\n\n');
    const caption = [sinMd(v.caption), v.tags].filter(Boolean).join('\n\n');
    return {
      usar: true,
      numero: v.numero,
      titulo: v.titulo || 'Publicación',
      fecha: agenda1.fecha || '',
      formato: formatoDoc(v.lineaFormato || agenda1.formato || ''),
      caption,
      guionTabla: v.guion,
      notas,
      enlaces: enlacesDe(fuente).slice(0, 4)
    };
  });
  const contexto = vistas.filter((v) => !v.esPieza).map((v) => ({
    usar: false, titulo: v.titulo || 'Sección', fecha: '', formato: 'post', caption: '',
    guionTabla: null, enlaces: [], contexto: true,
    notas: sinMd((v.cuerpo || []).filter((l) => !/^\s*\|/.test(l)).join('\n')).slice(0, 4000)
  }));
  return { titulo, intro, anio: anioDoc, piezas, contexto };
}
const clave = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/* ---------- Marca: la nube de recursos del equipo (manual, logos, música…) ---------- */
const CATS_MARCA = [
  ['logos', 'Logos', 'image'], ['manual', 'Manual', 'folder'], ['tipografias', 'Tipografías', 'list'],
  ['musica', 'Música', 'music'], ['fotos', 'Fotos', 'image'], ['plantillas', 'Plantillas', 'copy'], ['otros', 'Otros', 'paperclip']
];
const nombreCat = (c) => (CATS_MARCA.find((x) => x[0] === c) || ['otros', 'Otros'])[1];
const iconoCat = (c) => (CATS_MARCA.find((x) => x[0] === c) || [, , 'folder'])[2];
function catDe(file) {
  const n = (file.name || '').toLowerCase(), e = (n.split('.').pop() || '');
  if (/^(ttf|otf|woff2?|eot)$/.test(e)) return 'tipografias';
  if (/^(mp3|wav|m4a|aac|aiff?|ogg)$/.test(e)) return 'musica';
  if (/manual|brandbook|identidad|guia|guía/.test(n) || e === 'pdf') return 'manual';
  if (/logo|isotipo|imagotipo|logotipo/.test(n)) return 'logos';
  if (/^(psd|ai|indd|fig|sketch|zip|key|pptx?|docx?)$/.test(e)) return 'plantillas';
  if (/^(jpe?g|png|webp|gif|avif|svg|heic|mp4|mov)$/.test(e)) return 'fotos';
  return 'otros';
}
const recursos = () => (S.db.recursos || []).slice().sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));

/* ---- Carpetas ----
   Las de siempre (Logos, Manual, Música…) existen solas: su id es “cat:logos”.
   Las que crea Javi se guardan en la tabla “carpetas” y pueden ir dentro de cualquier
   otra, todo lo hondo que quiera. La raíz —“Marca”— es la carpeta de id vacío. */
const CATP = 'cat:';
const filasCarpeta = () => (S.db.carpetas || []);
const filaCarpeta = (id) => filasCarpeta().find((c) => c.id === id) || null;
// Una carpeta que ya no existe se trata como si estuviera en la raíz
function padreDe(p) {
  const k = String(p || '');
  if (!k) return '';
  if (k.indexOf(CATP) === 0) return CATS_MARCA.some((x) => CATP + x[0] === k) ? k : '';
  return filaCarpeta(k) ? k : '';
}
function infoCarpeta(id) {
  const k = String(id == null ? '' : id);
  if (!k) return { id: '', nombre: 'Marca', padre: null, raiz: true, fija: true };
  if (k.indexOf(CATP) === 0) {
    const c = k.slice(CATP.length);
    return CATS_MARCA.some((x) => x[0] === c) ? { id: k, nombre: nombreCat(c), padre: '', cat: c, fija: true } : null;
  }
  const f = filaCarpeta(k);
  return f ? { id: f.id, nombre: f.nombre || 'Carpeta', padre: padreDe(f.padre), at: f.at || '', by: f.by || '' } : null;
}
const porNombre = (a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es');
const hijasDe = (id) => filasCarpeta().filter((c) => padreDe(c.padre) === String(id || ''))
  .map((c) => infoCarpeta(c.id)).filter(Boolean).sort(porNombre);
/* Lo que hay en una carpeta. En la primera pantalla van también las de siempre;
   primero las que creó ella, después las de siempre con algo adentro, y al final las vacías. */
const carpetaVacia = (id) => !contenido(id).n && !hijasDe(id).length;
function carpetasEn(id, todas) {
  const k = String(id || '');
  if (k) return hijasDe(k);
  const fijas = CATS_MARCA.map((x) => infoCarpeta(CATP + x[0])).filter((f) => todas || !carpetaVacia(f.id));
  return hijasDe('').concat(fijas.filter((f) => !carpetaVacia(f.id)), fijas.filter((f) => carpetaVacia(f.id)));
}
// Ella y todas las de adentro: para contar, y para no meter una carpeta dentro de sí misma
function subarbol(id) {
  const out = new Set([String(id || '')]);
  if (!id) CATS_MARCA.forEach((x) => out.add(CATP + x[0]));
  const bajar = (k) => hijasDe(k).forEach((h) => { if (!out.has(h.id)) { out.add(h.id); bajar(h.id); } });
  [...out].forEach(bajar);
  return out;
}
const carpetaDeRecurso = (r) => ((r.carpeta && infoCarpeta(r.carpeta)) ? r.carpeta : CATP + (r.cat || 'otros'));
const nombreCarpeta = (id) => (infoCarpeta(id) || { nombre: 'Marca' }).nombre;
function contenido(id) {
  const ids = subarbol(id);
  const items = recursos().filter((r) => ids.has(carpetaDeRecurso(r)));
  return { n: items.length, peso: items.reduce((a, r) => a + (r.size || 0), 0), items };
}
const recursosEn = (id) => recursos().filter((r) => carpetaDeRecurso(r) === String(id || ''));
// El camino desde Marca hasta esta carpeta, para las migas de pan
function rutaDe(id) {
  const out = [], visto = new Set();
  let cur = infoCarpeta(id);
  while (cur && !visto.has(cur.id)) { visto.add(cur.id); out.unshift(cur); cur = cur.raiz ? null : infoCarpeta(cur.padre); }
  if (!out.length || !out[0].raiz) out.unshift(infoCarpeta(''));
  return out;
}
const carpetaActual = () => (infoCarpeta(S.marcaRuta) ? String(S.marcaRuta || '') : '');
function irACarpeta(id, desdeHoja) {
  if (desdeHoja) closeSheet();
  S.marcaRuta = infoCarpeta(id) ? String(id || '') : '';
  S.marcaTodo = false;
  if (UI.oculto.includes('marca')) { UI.oculto = UI.oculto.filter((x) => x !== 'marca'); guardarUI(); }
  S.view = 'marca'; localStorage.setItem('crono_view', 'marca');
  renderAll(); window.scrollTo(0, 0);
}
// Para elegir carpeta en una lista: “Logos”, “  › Verano”
function opcionesCarpeta(excluir, conRaiz) {
  const out = conRaiz ? [{ id: '', nombre: 'Marca', nivel: 0 }] : [];
  const bajar = (id, nivel) => carpetasEn(id, true).forEach((f) => {
    if (excluir && excluir.has(f.id)) return;
    out.push({ id: f.id, nombre: f.nombre, nivel });
    bajar(f.id, nivel + 1);
  });
  bajar('', conRaiz ? 1 : 0);
  return out;
}
const sangria = (o) => (o.nivel ? '   '.repeat(o.nivel) + '› ' : '') + o.nombre;
const opcionesHtml = (ops, sel) => ops.map((o) => `<option value="${esc(o.id)}"${o.id === sel ? ' selected' : ''}>${esc(sangria(o))}</option>`).join('');

// Para mostrar primero el formato que se puede escuchar o ver de una
const RANGO = ['mp3', 'm4a', 'ogg', 'webp', 'png', 'jpg', 'jpeg', 'svg', 'mp4', 'pdf', 'wav', 'aiff', 'aif', 'flac'];
const rangoDe = (r) => { const i = RANGO.indexOf((extOf(r) || '').toLowerCase()); return i < 0 ? 99 : i; };
/* El mismo material en dos formatos (neorigen_pino.wav y .mp3) es una sola cosa con dos archivos */
function gruposMarca(lista) {
  const m = new Map();
  lista.forEach((r) => {
    const info = splitName(r.name), carpeta = carpetaDeRecurso(r);
    const k = carpeta + '|' + slugify(info.base, 'x');
    const g = m.get(k) || { id: k, titulo: info.label || r.name, carpeta, cat: r.cat || 'otros', items: [], at: r.at || '' };
    g.items.push(r);
    if (String(r.at || '') > String(g.at)) g.at = r.at || '';
    m.set(k, g);
  });
  return [...m.values()].map((g) => {
    g.items.sort((a, b) => rangoDe(a) - rangoDe(b));
    g.principal = g.items[0];
    g.size = g.items.reduce((a, x) => a + (x.size || 0), 0);
    g.libre = g.items.some((x) => x.libre);
    return g;
  }).sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
function viewMarca() {
  const soyJavi = esAdmin(), puede = soyJavi && store.canWrite;
  const aqui = carpetaActual();
  const info = infoCarpeta(aqui) || infoCarpeta('');
  const ruta = rutaDe(aqui);
  const dentro = contenido(aqui);
  const subs = carpetasEn(aqui, soyJavi);
  const archivos = S.marcaTodo ? dentro.items : recursosEn(aqui);
  const miga = `<div class="miga">${ruta.map((f, i) => (i === ruta.length - 1
    ? `<b>${esc(f.nombre)}</b>`
    : `<button class="lnk" data-act="marca-ir" data-c="${esc(f.id)}">${esc(f.nombre)}</button><i>›</i>`)).join('')}</div>`;
  const cuentas = `${dentro.n} archivo${dentro.n === 1 ? '' : 's'}${dentro.peso ? ' · ' + esc(prettySize(dentro.peso)) : ''}${subs.length ? ` · ${subs.length} carpeta${subs.length === 1 ? '' : 's'}` : ''}`;
  const head = `<div class="fhead marcahead">
      <div class="migabox">${miga}<small>${cuentas}</small></div>
      <div class="chips">
        ${dentro.n > recursosEn(aqui).length || S.marcaTodo ? `<button class="chip${S.marcaTodo ? ' on' : ''}" data-act="marca-todo">Ver todo junto</button>` : ''}
        ${puedeCompartir() ? `<button class="chip" data-act="marca-enlace-carpeta" data-c="${esc(aqui)}">${ic('share', 13)} Enlace</button>` : ''}
        ${soyJavi && aqui ? `<button class="chip" data-act="marca-carpeta-menu" data-c="${esc(aqui)}">${ic('sliders', 13)} Esta carpeta</button>` : ''}
      </div>
    </div>
    ${colaHtml(S.marcaCola)}
    ${puede ? `<div class="marcasubir">
        <label class="btn ghost sm arteup arteadd">${ic('plus', 16)} Subir a ${esc(info.raiz ? 'Marca' : info.nombre)}<input type="file" multiple data-marca-file="1"></label>
        <button class="btn ghost sm" data-act="marca-nueva" data-c="${esc(aqui)}">${ic('folder', 16)} Nueva carpeta</button>
      </div>
      <p class="hint">Lo que suba acá lo ve todo el equipo. ${info.raiz
        ? 'Cada archivo se guarda en la carpeta que le corresponde según lo que sea; si prefieres, entra primero a una carpeta tuya y súbelo ahí.'
        : `Va a quedar en ${esc(info.nombre)}.`}</p>` : ''}`;
  if (!subs.length && !archivos.length) {
    return head + `<div class="empty"><b>${info.raiz ? 'Todavía no hay nada aquí' : 'Nada en ' + esc(info.nombre)}</b>${puede
      ? 'Sube el manual, los logos, las tipografías y la música que usa la marca, o crea una carpeta para ordenarlo a tu manera.'
      : 'Javi todavía no ha subido recursos de marca.'}</div>`;
  }
  const tiles = (S.marcaTodo || !subs.length) ? '' : `<div class="carpetas">${subs.map((f) => {
    const c = contenido(f.id), hijas = carpetasEn(f.id, false).length;
    const det = (c.n ? `${c.n} archivo${c.n === 1 ? '' : 's'} · ${prettySize(c.peso)}` : 'vacía') + (hijas ? ` · ${hijas} carpeta${hijas === 1 ? '' : 's'}` : '');
    return `<div class="carpeta">
      <button class="carpabrir" data-act="marca-ir" data-c="${esc(f.id)}">
        <span class="carpic">${ic(f.cat ? iconoCat(f.cat) : 'folder', 20)}</span>
        <span class="carpt"><b>${esc(f.nombre)}</b><small>${esc(det)}</small></span>
        <i class="carpfl">${ic('right', 17)}</i></button>
      ${soyJavi || puedeCompartir() ? `<div class="recacts">
        ${puedeCompartir() ? `<button class="iconbtn" data-act="marca-enlace-carpeta" data-c="${esc(f.id)}" aria-label="Compartir la carpeta" title="Compartir la carpeta">${ic('share', 16)}</button>` : ''}
        ${soyJavi ? `<button class="iconbtn" data-act="marca-carpeta-menu" data-c="${esc(f.id)}" aria-label="Más" title="Más">${ic('sliders', 17)}</button>` : ''}
      </div>` : ''}
    </div>`;
  }).join('')}</div>`;
  if (!archivos.length) return head + tiles;
  const grupos = gruposMarca(archivos);
  const media = grupos.map((g) => g.principal).filter(esMediaOAudio);
  return head + tiles + `<div class="recursos">${grupos.map((g) => {
    const r = g.principal;
    const mini = esMedia(r) ? miniMedia(r) : '';
    const puedeBajar = esAdmin() || g.libre;
    const i = media.indexOf(r);
    return `<div class="recurso">
      <button class="recthumb" data-act="marca-ver" data-id="${esc(r.id)}" data-i="${i}" aria-label="${esAudio(r) ? 'Escuchar' : 'Ver'} ${esc(g.titulo)}">
        ${mini || `<span class="ext">${esAudio(r) ? ic('music', 20) : esc((extOf(r) || '?').slice(0, 4).toUpperCase())}</span>`}
        ${esAudio(r) || isVideo(r) ? `<i class="playic">${ic('play', 16)}</i>` : ''}</button>
      <div class="rect"><b>${esc(g.titulo)}</b>
        <small>${esc(nombreCarpeta(g.carpeta))} · ${g.items.map((x) => `${esc((extOf(x) || '').toUpperCase())} ${esc(prettySize(x.size))}`).join(' · ')} · ${esc(ago(g.at))}${!esAdmin() && !g.libre ? ' · solo para ver' : ''}</small></div>
      <div class="recacts">
        ${puedeBajar ? `<button class="iconbtn" data-act="marca-bajar" data-id="${esc(r.id)}" data-g="${esc(g.id)}" aria-label="Descargar" title="Descargar">${ic('download', 17)}</button>` : ''}
        ${esAdmin() ? `<button class="iconbtn" data-act="marca-menu" data-g="${esc(g.id)}" aria-label="Más" title="Más">${ic('sliders', 17)}</button>`
          : `<button class="iconbtn" data-act="marca-pedir" data-id="${esc(r.id)}" aria-label="Pedir el archivo" title="Pedirle el archivo a Javi">${ic('send', 16)}</button>`}
      </div></div>`;
  }).join('')}</div>`;
}
const esMediaOAudio = (f) => esMedia(f) || esAudio(f);
// Lo que se puede ver o escuchar de lo que está a la vista, para pasar de uno a otro en el reproductor
function mediaMarca() {
  const aqui = carpetaActual();
  const lista = S.marcaTodo ? contenido(aqui).items : recursosEn(aqui);
  return gruposMarca(lista).map((g) => g.principal).filter(esMediaOAudio);
}
async function subirAMarca(input) {
  const files = [...input.files]; input.value = '';
  if (!files.length || !esAdmin() || !requireWrite()) return;
  const destino = infoCarpeta(carpetaActual()) || infoCarpeta('');
  const cola = S.marcaCola = files.map((f) => ({ nombre: f.name, pct: 0, estado: 'en espera' }));
  renderMain();
  const nuevos = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i], c = cola[i];
    try {
      const cat = destino.cat || catDe(f);
      let archivo = f;
      if (await convieneComprimir(f)) {
        c.estado = 'comprimiendo…'; pintarCola(cola);
        const chico = await comprimirVideo(f, LIMITE_SUBIDA * 0.8, (p) => { c.pct = p * 0.4; pintarCola(cola); });
        if (chico) { archivo = chico; if (chico.aviso) toast(chico.aviso, 9000); }
      }
      c.estado = ''; c.pct = 0; pintarCola(cola);
      const r = await store.upload(archivo, {
        dir: 'marca-' + cat, name: archivo.name,
        onProgreso: (p) => { c.pct = p; c.estado = p >= 1 ? 'guardando…' : ''; pintarCola(cola); }
      });
      c.pct = 1; c.listo = true; c.estado = 'listo'; pintarCola(cola);
      nuevos.push({
        id: uid(), cat, carpeta: destino.fija ? '' : destino.id, name: r.name || archivo.name, path: r.path, url: r.url, sha: r.sha,
        type: r.type || archivo.type || '', size: r.size || archivo.size, libre: false, by: S.me.id, at: nowISO()
      });
    } catch (e) {
      console.error(e);
      c.estado = 'no se pudo'; c.pct = 0; pintarCola(cola);
      toast(`“${f.name}” no se pudo subir: ${(e && e.message) || e}`, 7000);
    }
  }
  // las fichas se guardan al final: así no chocan con las subidas de los archivos
  for (const r of nuevos) await save('recursos', r);
  setTimeout(() => { S.marcaCola = []; if (S.view === 'marca') renderMain(); }, 1200);
  renderMain();
  if (nuevos.length) toast(`${nuevos.length} archivo${nuevos.length === 1 ? '' : 's'} en ${destino.raiz ? 'Marca' : destino.nombre}`, 3000);
}
const grupoPorId = (gid) => gruposMarca(recursos()).find((g) => g.id === gid);
const recursoPorId = (id) => (S.db.recursos || []).find((x) => x.id === id);
/* Mencionar archivos de Marca en una pieza: no se copian, se apuntan */
const marcaDe = (p) => ((p && p.marca) || []).map(recursoPorId).filter(Boolean);
function marcaEnPiezaHtml(p, editable) {
  const usados = marcaDe(p);
  if (!usados.length && !editable) return '';
  const chips = usados.length
    ? `<div class="chips marcausa">${usados.map((r) => `<button class="chip marcachip" data-act="marca-abrir" data-id="${esc(r.id)}">${esAudio(r) ? ic('music', 13) : ic('marca', 13)} ${esc(splitName(r.name).label || r.name)}${editable ? `<i data-act="marca-quitar-pieza" data-id="${esc(r.id)}" aria-label="Quitar">${ic('x', 12)}</i>` : ''}</button>`).join('')}</div>`
    : (editable ? '' : '');
  if (!editable) return `<label class="lbl">De Marca <small>lo que usa esta pieza</small></label>${chips}`;
  // agrupado por carpeta, para distinguirlo de los archivos de la pieza
  const grupos = new Map();
  gruposMarca(recursos()).forEach((g) => {
    const k = nombreCarpeta(g.carpeta) || 'Marca';
    (grupos.get(k) || grupos.set(k, []).get(k)).push(g);
  });
  const ya = (id) => (p.marca || []).includes(id);
  const opciones = [...grupos.entries()].sort((x, y) => x[0].localeCompare(y[0], 'es')).map(([k, gs]) =>
    `<optgroup label="${esc(k)}">${gs.map((g) => `<option value="${esc(g.principal.id)}"${ya(g.principal.id) ? ' disabled' : ''}>${esc(g.titulo)}${ya(g.principal.id) ? ' — ya está' : ''}</option>`).join('')}</optgroup>`).join('');
  return `<label class="lbl">De Marca <small>lo que usa esta pieza</small></label>
    ${chips}
    ${opciones
      ? `<div class="marcasel"><span class="marcaic">${ic('marca', 16)}</span>
          <select class="sel" id="marca-add"><option value="">Elegir de la nube de Marca…</option>${opciones}</select></div>
         <p class="hint">Son los archivos de la pestaña <b>Marca</b> (logos, tipografías, músicas): se apuntan, no se copian. No son los archivos de esta pieza.</p>`
      : '<p class="hint">Todavía no hay nada en Marca.</p>'}`;
}

// Menú de un recurso (solo quien administra): renombrar, cambiar de carpeta, permitir descarga, enlace, quitar
function menuRecurso(gid) {
  const g = grupoPorId(gid); if (!g) return;
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>${esc(g.titulo)}</h2><span style="width:40px"></span></div>
    <div class="pb">
      <div class="track"><div><span>Carpeta</span><b>${esc(nombreCarpeta(g.carpeta))}</b></div>
        <div><span>Formatos</span><b>${g.items.map((x) => esc((extOf(x) || '').toUpperCase())).join(' · ')}</b></div>
        <div><span>Peso</span><b>${esc(prettySize(g.size))}</b></div>
        <div><span>Descarga</span><b>${g.libre ? 'libre para el equipo' : 'solo tú'}</b></div></div>
      <label class="lbl">Nombre <small>se le cambia a todos los formatos</small></label>
      <input class="field" id="rec-nombre" value="${esc(g.titulo)}">
      <label class="lbl">Carpeta <small>para moverlo</small></label>
      <select class="sel" id="rec-carpeta">${opcionesHtml(opcionesCarpeta(null, false), g.carpeta)}</select>
      <label class="imppend" style="color:var(--ink);margin-top:14px"><input type="checkbox" id="rec-libre"${g.libre ? ' checked' : ''}> Dejar que Flavio y Maca lo descarguen</label>
      <p class="hint">Sin esto lo pueden ver y escuchar, pero no bajar: les aparece un botón para pedírtelo. Ojo: el repositorio es público, así que es un acuerdo del equipo, no un candado.</p>
      <label class="lbl">Archivos</label>
      <div class="vlist">${g.items.map((x) => `<button class="vrow" data-act="marca-bajar-uno" data-id="${esc(x.id)}"><b>${esc((extOf(x) || '').toUpperCase())}</b><span>${esc(x.name)}</span><small>${esc(prettySize(x.size))}</small></button>`).join('')}</div>
      ${puedeCompartir() ? `<button class="btn ghost sm" data-act="marca-enlace" data-id="${esc(g.principal.id)}" style="margin-top:12px">${ic('link', 15)} Copiar enlace</button>` : ''}
    </div>
    <div class="pf"><button class="btn ghost danger" data-act="marca-quitar" data-g="${esc(g.id)}">${ic('trash', 17)} Quitar</button>
      <button class="btn" data-act="rec-guardar" data-g="${esc(g.id)}">Guardar</button></div>`, true);
}

// Menú de una carpeta: nombre, dónde vive, enlace para compartirla y quitarla
function menuCarpeta(id) {
  const f = infoCarpeta(id); if (!f || !esAdmin()) return;
  const c = contenido(f.id), subs = carpetasEn(f.id, false);
  const fuera = subarbol(f.id);
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>${esc(f.nombre)}</h2><span style="width:40px"></span></div>
    <div class="pb">
      <div class="track">
        <div><span>Archivos</span><b>${c.n}</b></div>
        <div><span>Peso</span><b>${esc(prettySize(c.peso))}</b></div>
        <div><span>Carpetas dentro</span><b>${subs.length}</b></div>
      </div>
      ${f.fija ? '<p class="hint">Las carpetas de siempre (Logos, Manual, Tipografías, Música, Fotos, Plantillas y Otros) no se cambian de nombre ni se quitan, pero sí puedes crear carpetas tuyas adentro.</p>' : `
      <label class="lbl">Nombre</label>
      <input class="field" id="carp-nombre" value="${esc(f.nombre)}">
      <label class="lbl">Dentro de</label>
      <select class="sel" id="carp-padre">${opcionesHtml(opcionesCarpeta(fuera, true), f.padre)}</select>`}
      ${puedeCompartir() ? `<label class="lbl">Compartir</label>
      <button class="btn ghost sm" data-act="marca-enlace-carpeta" data-c="${esc(f.id)}">${ic('link', 15)} Copiar el enlace de la carpeta</button>
      <p class="hint">El enlace abre el cronograma justo en esta carpeta, con todo lo que tenga adentro.</p>` : ''}
      <button class="btn ghost sm" data-act="marca-nueva" data-c="${esc(f.id)}" style="margin-top:10px">${ic('folder', 15)} Crear una carpeta aquí dentro</button>
    </div>
    <div class="pf">${f.fija ? `<button class="btn" data-act="marca-ir-hoja" data-c="${esc(f.id)}">Abrir la carpeta</button>`
      : `<button class="btn ghost danger" data-act="marca-borrar-carpeta" data-c="${esc(f.id)}">${ic('trash', 17)} Quitar</button>
      <button class="btn" data-act="carp-guardar" data-c="${esc(f.id)}">Guardar</button>`}</div>`, true);
}

// Crear una carpeta dentro de otra
function nuevaCarpeta(padre) {
  if (!esAdmin() || !requireWrite()) return;
  const p = infoCarpeta(padre) || infoCarpeta('');
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Nueva carpeta</h2><span style="width:40px"></span></div>
    <div class="pb">
      <label class="lbl">Nombre</label>
      <input class="field" id="carp-nueva" placeholder="Ej. Verano 2026" autocomplete="off">
      <label class="lbl">Dentro de</label>
      <select class="sel" id="carp-nueva-padre">${opcionesHtml(opcionesCarpeta(null, true), p.id)}</select>
      <p class="hint">Las carpetas se pueden meter unas dentro de otras, y cada una tiene su enlace para compartir.</p>
    </div>
    <div class="pf"><button class="btn ghost" data-act="sheet-close">Cancelar</button>
      <button class="btn" data-act="carp-crear">Crear</button></div>`, true);
  setTimeout(() => { const i = $('#carp-nueva'); if (i) i.focus(); }, 120);
}
/* ===== La canción de la pieza =====
   Se pega el enlace que da Spotify en “Compartir” (de una canción, un álbum, un
   artista, una playlist o un episodio) y queda el reproductor dentro de la pieza,
   para escuchar los 30 segundos de muestra sin salir de la app. No se sube nada:
   es el reproductor de Spotify, con su enlace para abrirlo completo. ===== */
const SPOTI_TIPOS = ['track', 'album', 'playlist', 'artist', 'episode', 'show'];
function spotifyDatos(url) {
  const u = String(url || '').trim();
  if (!u) return null;
  // enlace normal, enlace corto y el formato uri:  spotify:track:xxxx
  const m = u.match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/|spotify:(track|album|playlist|artist|episode|show):)([A-Za-z0-9]{10,40})/i);
  if (!m) return null;
  const tipo = String(m[1] || m[2]).toLowerCase();
  if (!SPOTI_TIPOS.includes(tipo)) return null;
  const id = m[3];
  return { tipo, id, url: `https://open.spotify.com/${tipo}/${id}`, embed: `https://open.spotify.com/embed/${tipo}/${id}?utm_source=generator` };
}
const SPOTI_NOMBRE = { track: 'Canción', album: 'Álbum', playlist: 'Playlist', artist: 'Artista', episode: 'Episodio', show: 'Podcast' };
// El reproductor; `alto` chico para el pie de una tarjeta, grande dentro de la pieza
function spotifyHtml(url, alto) {
  const s = spotifyDatos(url);
  if (!s) return '';
  const h = alto || (s.tipo === 'track' || s.tipo === 'episode' ? 152 : 232);
  return `<div class="spoti"><iframe src="${esc(s.embed)}" height="${h}" width="100%" frameborder="0" loading="lazy"
    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="Reproductor de Spotify"></iframe></div>`;
}

/* ---------- vista: panel de seguimiento ---------- */
const bars = (rows) => { const max = Math.max(1, ...rows.map((r) => r.n)); return `<div class="bars">${rows.map((r) => `<div class="bar"><span class="bl">${esc(r.label)}</span><div class="bt"><i style="width:${(r.n / max) * 100}%;background:${r.color}"></i></div><b>${r.n}</b></div>`).join('')}</div>`; };
const miniRow = (p, extra) => `<div class="minirow" data-act="open-post" data-id="${esc(p.id)}"><span class="av md" style="--c:${statusOf(p.status).color}">${esc(statusOf(p.status).name[0])}</span><div class="t"><b>${esc(p.title)}</b><small>${esc(extra)}</small></div>${p.assignees.slice(0, 3).map((a) => av(a, 'sm')).join('')}</div>`;

function viewDash() {
  const all = S.db.posts, t = today(), mk = t.slice(0, 7);
  const month = all.filter((p) => (p.date || '').startsWith(mk));
  const mPub = month.filter((p) => p.status === 'publicado').length;
  const pct = month.length ? Math.round((mPub / month.length) * 100) : 0;
  const overdue = all.filter((p) => p.date && p.date < t && p.status !== 'publicado').sort(sortPosts);
  const week = all.filter((p) => p.date && p.date >= t && p.date <= addDays(t, 6) && p.status !== 'publicado');
  const review = all.filter((p) => ['revision', 'cambios', 'espera'].includes(p.status));
  const stalled = all.filter(isStalled);
  const unassigned = all.filter((p) => !p.assignees.length && p.status !== 'publicado');
  const noFile = all.filter((p) => ['revision', 'espera', 'aprobado', 'programado'].includes(p.status) && !p.files.length);
  const pubs = all.filter((p) => p.status === 'publicado' && p.publishedAt);
  const onTime = pubs.length ? Math.round((pubs.filter((p) => !p.date || ymd(new Date(p.publishedAt)) <= p.date).length / pubs.length) * 100) : null;
  const cycle = pubs.length ? (pubs.reduce((a, p) => a + (new Date(p.publishedAt) - new Date(p.createdAt)) / 864e5, 0) / pubs.length).toFixed(1) : null;
  const rounds = all.length ? (all.reduce((a, p) => a + (p.revisions || 0), 0) / all.length).toFixed(1) : '0';

  const mon = (() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); })();
  const weeks = [5, 4, 3, 2, 1, 0].map((k) => {
    const a = addDays(mon, -7 * k), b = addDays(a, 6);
    return { label: fmtShort(a), n: pubs.filter((p) => { const d = ymd(new Date(p.publishedAt)); return d >= a && d <= b; }).length };
  });
  const wmax = Math.max(1, ...weeks.map((w) => w.n));
  const mine = all.filter((p) => p.assignees.includes(S.me.id) && p.status !== 'publicado').sort(sortPosts).slice(0, 5);
  const camp = {};
  all.forEach((p) => { if (p.campaign) camp[p.campaign] = (camp[p.campaign] || 0) + 1; });
  const acts = S.db.activity.slice().sort(descBy('createdAt')).slice(0, 10);

  const ent = projects(true);
  const nArchivos = ent.reduce((x, g) => x + g.files, 0);
  const pesoEnt = ent.reduce((x, g) => x + (g.size || 0), 0);

  return `
  <div class="panelacc">
    <button class="accbtn" data-act="nav" data-v="files">${ic('folder', 22)}
      <span><b>Entregas</b><small>${ent.length} proyecto${ent.length === 1 ? '' : 's'} · ${nArchivos} archivo${nArchivos === 1 ? '' : 's'}${pesoEnt ? ' · ' + esc(prettySize(pesoEnt)) : ''}</small></span>${ic('right', 18)}</button>
    <button class="accbtn" data-act="cal-detalle">${ic('table', 22)}
      <span><b>Detalle del cronograma</b><small>La planilla con todo, para imprimir o bajar</small></span>${ic('right', 18)}</button>
  </div>

  <div class="kpis">
    <div class="kpi wide"><small>Publicado este mes</small><b>${mPub} <span>de ${month.length} planificadas</span></b><div class="meter"><i style="width:${pct}%"></i></div></div>
    <div class="kpi ${overdue.length ? 'bad' : ''}"><small>Atrasadas</small><b>${overdue.length}</b><span>pasaron su fecha</span></div>
    <div class="kpi"><small>Próximos 7 días</small><b>${week.length}</b><span>por publicar</span></div>
    <div class="kpi"><small>Esperando respuesta</small><b>${review.length}</b><span>en revisión, cambios o aprobación</span></div>
    <div class="kpi"><small>Estancadas</small><b>${stalled.length}</b><span>≥ 3 días sin avanzar</span></div>
  </div>

  <div class="box"><h3>Mis pendientes <small>${esc(S.me.name)}</small></h3>
    <div class="mini">${mine.length ? mine.map((p) => miniRow(p, `${p.date ? fmtShort(p.date) : 'Sin fecha'} · ${statusOf(p.status).name}`)).join('') : '<small style="color:var(--muted)">Nada pendiente. ¡Bien!</small>'}</div></div>

  ${overdue.length ? `<div class="box"><h3>Atrasadas <small>${overdue.length}</small></h3><div class="mini">${overdue.slice(0, 6).map((p) => miniRow(p, `Debía salir el ${fmtShort(p.date)} (${diffDays(t, p.date)} d)`)).join('')}</div></div>` : ''}

  <div class="box"><h3>Por estado</h3>${bars(STATUSES.map((s) => ({ label: s.name, color: s.color, n: all.filter((p) => p.status === s.id).length })))}</div>
  <div class="box"><h3>Por plataforma</h3>${bars(PLATFORMS.map((s) => ({ label: s.name, color: s.color, n: all.filter((p) => p.platforms.includes(s.id)).length })).filter((r) => r.n))}</div>
  <div class="box"><h3>Carga por persona <small>piezas abiertas</small></h3>${bars(P.map((x) => ({ label: x.name, color: x.color, n: all.filter((p) => p.assignees.includes(x.id) && p.status !== 'publicado').length })))}</div>
  ${Object.keys(camp).length ? `<div class="box"><h3>Por campaña</h3>${bars(Object.entries(camp).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => ({ label: k, color: 'var(--accent)', n })))}</div>` : ''}

  <div class="box"><h3>Publicaciones por semana <small>últimas 6</small></h3>
    <div class="weeks">${weeks.map((w) => `<div><b>${w.n}</b><i style="height:${(w.n / wmax) * 78}px"></i>${w.label}</div>`).join('')}</div></div>

  <div class="box"><h3>Calidad del proceso</h3>
    <div class="bars" style="gap:12px">
      <div class="bar" style="grid-template-columns:1fr auto"><span class="bl">Publicadas a tiempo</span><b>${onTime === null ? '—' : onTime + '%'}</b></div>
      <div class="bar" style="grid-template-columns:1fr auto"><span class="bl">Días promedio idea → publicada</span><b>${cycle === null ? '—' : cycle}</b></div>
      <div class="bar" style="grid-template-columns:1fr auto"><span class="bl">Rondas de cambios por pieza</span><b>${rounds}</b></div>
      <div class="bar" style="grid-template-columns:1fr auto"><span class="bl">Sin responsable</span><b>${unassigned.length}</b></div>
      <div class="bar" style="grid-template-columns:1fr auto"><span class="bl">En revisión+ sin archivo adjunto</span><b>${noFile.length}</b></div>
    </div></div>

  <div class="box"><h3>Actividad reciente</h3>
    ${acts.length ? `<ul class="feed">${acts.map((a) => `<li ${S.db.posts.some((p) => p.id === a.postId) ? `data-act="open-post" data-id="${esc(a.postId)}"` : ''}>${av(a.actor, 'md')}<div><b>${esc(person(a.actor).name)}</b> ${esc(a.text)} <b>“${esc(a.postTitle)}”</b><small>${ago(a.createdAt)}</small></div></li>`).join('')}</ul>` : '<small style="color:var(--muted)">Todavía no hay actividad.</small>'}</div>`;
}

/* ---------- render principal ---------- */
const myNotifs = () => S.db.notifications.filter((n) => n.to === S.me.id && n.inApp !== false);
function badgeCount() {
  const unread = myNotifs().filter((n) => !n.read).length;
  return unread + deadlineAlerts().filter((p) => !VENC_VISTOS.includes(vencKey(p))).length;
}
/* Vencimientos: una vez vistos dejan de sumar en la campana. Si la pieza cambia
   (otra fecha, otro estado, una edición), vuelve a avisar porque es algo nuevo. */
const vencKey = (p) => `${p.id}|${p.date || ''}|${p.status}|${p.updatedAt || ''}`;
let VENC_VISTOS = (() => { try { return JSON.parse(localStorage.getItem('crono_venc_vistos') || '[]'); } catch (e) { return []; } })();
function verVencimientos(posts) {
  const nuevos = (posts || []).filter(Boolean).map(vencKey).filter((k) => !VENC_VISTOS.includes(k));
  if (!nuevos.length) return false;
  VENC_VISTOS = VENC_VISTOS.concat(nuevos).slice(-200);
  try { localStorage.setItem('crono_venc_vistos', JSON.stringify(VENC_VISTOS)); } catch (e) { /* sin espacio: se avisará de nuevo */ }
  return true;
}
// Al abrir la pieza que gatilló el aviso, ese aviso deja de contar
function marcarVisto(postId) {
  const pend = myNotifs().filter((n) => !n.read && n.postId === postId);
  pend.forEach((n) => { n.read = true; n.readAt = n.readAt || nowISO(); save('notifications', n).catch(() => {}); });
  const post = S.db.posts.find((x) => x.id === postId);
  const venc = post && deadlineAlerts().some((x) => x.id === postId) ? verVencimientos([post]) : false;
  if (pend.length || venc) setTimeout(renderHeader, 30);
}
function deadlineAlerts() {
  if (!prefsOf(S.me.id).events.deadline.app) return [];
  const t = today(), lim = addDays(t, 1);
  return S.db.posts.filter((p) => recibeAvisos(S.me.id, p) && p.status !== 'publicado' && p.date && p.date <= lim).sort(sortPosts);
}
/* La franja de arriba lleva todo en una sola línea: el buscador donde antes iba el
   título, y al lado los filtros y los botones de siempre. En pantallas angostas se
   parte en dos. Queda pegada arriba al bajar por la página. */
const nombreVista = () => (SECCIONES.find(([id]) => id === S.view) || [])[1]
  || (S.view === 'files' ? 'Entregas' : CFG.APP_NAME);
// Cuánto mide la franja, para que lo que se pega abajo (los meses de la Línea) no se esconda
function medirTop() {
  const t = $('#top'); if (!t) return;
  document.documentElement.style.setProperty('--top-h', Math.round(t.getBoundingClientRect().height) + 'px');
}
function renderHeader() {
  const n = badgeCount();
  try { if (navigator.setAppBadge) { if (n) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) { /* sin soporte */ }
  const busca = !['dash', 'marca'].includes(S.view);       // en Panel y Marca no hay nada que buscar
  const fc = filterCount(), nArch = archivadas();
  const chips = busca
    ? `<button class="chip${S.f.mine ? ' on' : ''}" data-act="toggle-mine">Mías</button>
      ${nArch && ['list', 'calendar'].includes(S.view) ? `<button class="chip arch${S.f.archivadas ? ' on' : ''}" data-act="toggle-archivadas" title="Piezas publicadas, guardadas en el archivo">${ic('archive', 15)}<span>Archivo</span><b>${nArch}</b></button>` : ''}
      <button class="iconbtn" data-act="filters" aria-label="Filtros">${ic('sliders')}${fc ? `<i class="fcount">${fc}</i>` : ''}</button>`
    : '';
  // si estaban escribiendo en el buscador, se les devuelve el cursor donde iba
  const act = document.activeElement;
  const foco = act && act.id === 'q' ? [act.selectionStart, act.selectionEnd] : null;
  $('#top').className = 'top' + (chips ? ' confiltros' : '') + (window.scrollY > 4 ? ' pegada' : '');
  $('#top').innerHTML = `<div class="topizq"><span class="logo" aria-hidden="true">${marca()}</span>
      ${busca
        ? `<label class="search">${ic('search', 18)}<input id="q" type="search" placeholder="Buscar piezas…" value="${esc(S.f.q)}" autocomplete="off"></label>`
        : `<h1 class="toptit">${esc(nombreVista())}</h1>`}</div>
    <div class="topder"><div class="topchips">${chips}</div>
      <div class="topicons">${puedeImportar() ? `<button class="iconbtn" data-act="imp-abrir" aria-label="Sumar mensajes" title="Sumar mensajes de WhatsApp">${ic('msg')}</button>` : ''}<button class="iconbtn" data-act="bell" aria-label="Notificaciones">${ic('bell')}${n ? `<i class="dot">${n > 9 ? '9+' : n}</i>` : ''}</button>
      <button class="avbtn" data-act="me" aria-label="Ajustes">${av(S.me.id)}</button></div></div>`;
  if (foco) { const q = $('#q'); if (q) { q.focus(); try { q.setSelectionRange(foco[0], foco[1]); } catch (e) { /* el navegador no deja */ } } }
  medirTop();
}
// Los filtros viven en la misma franja que el resto del encabezado
const renderToolbar = renderHeader;
window.addEventListener('resize', medirTop);
// Al bajar por la página la franja se queda arriba; se le marca el borde para que se despegue
window.addEventListener('scroll', () => {
  const t = $('#top'); if (t) t.classList.toggle('pegada', window.scrollY > 4);
}, { passive: true });
function renderTabs() {
  const IC_TAB = { feed: 'feed', calendar: (CAL_VISTAS.find((x) => x[0] === S.calVista) || CAL_VISTAS[0])[2], list: S.piezasVista === 'tablero' ? 'board' : 'list', files: esAdmin() ? 'folder' : 'image', marca: 'marca', dash: 'chart' };
  const T = visibles().map(([id, l]) => [id, l, IC_TAB[id]]);
  const activa = SUBVISTAS.includes(S.view) ? 'dash' : S.view;   // Entregas vive dentro del Panel
  $('#tabs').innerHTML = `<div class="in">${T.map(([id, l, i]) => `<button class="tab${activa === id ? ' on' : ''}" data-act="nav" data-v="${id}">${ic(i, 22)}${l}</button>`).join('')}</div>`;
}
function renderMain() {
  const v = { feed: viewFeed, calendar: viewCalendar, list: viewPiezas, files: esAdmin() ? viewFiles : viewResultados, marca: viewMarca, dash: viewDash }[S.view] || viewCalendar;
  CAMP_TONO = null;                     // por si cambiaron las campañas desde el último dibujo
  esconderGlobo();
  const sy = window.scrollY;
  $('#main').innerHTML = v();
  $('.fab').hidden = ['files', 'dash', 'feed', 'marca'].includes(S.view); // en estas vistas estorba
  if (S.view === 'calendar' && S.calVista === 'gantt') ubicarGantt();
  renderBanner();
  window.scrollTo(0, sy);
}
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; if (S.me) renderBanner(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; if (S.me) renderBanner(); });
function renderBanner() {
  const out = [];
  if (S.offline) out.push(`<div class="demo"><b>Sin conexión</b> · Se está usando una copia de prueba de este teléfono: lo que escribas aquí no le llega al equipo.</div>`);
  if (store.mode === 'local' && !S.offline) out.push(`<div class="demo"><b>Modo de prueba:</b> lo que hagas aquí solo queda en este dispositivo.</div>`);
  else if (!store.canWrite && !store.caducada) out.push(`<div class="demo"><b>Solo lectura:</b> puedes ver y descargar todo. Para escribir, ${store.hayAcceso && store.hayAcceso() ? `<button class="lnk" data-act="acc-pedir">escribe tu clave</button>` : 'pídele la clave a Javi'}.</div>`);
  if (store.caducada) {
    out.push(esAdmin()
      ? `<div class="demo mal"><span>🔑 <b>Tu llave de GitHub dejó de servir.</b> Venció, la revocaste o la cambiaste: hasta que pegues una nueva, nada de lo que hagas se guarda ni se sube.</span><button class="btn sm" data-act="llave-nueva">Cambiar la llave</button></div>`
      : `<div class="demo mal"><span>🔑 <b>La clave dejó de servir.</b> Pídele una nueva a Javi: por ahora puedes mirar, pero no guardar.</span></div>`);
  }
  if (S.compartidos && puedeImportar() && !(IMP && IMP.compartido)) out.push(`<div class="demo comp"><span>${ic('share', 16)} <b>${S.compartidos} reenvío${S.compartidos === 1 ? '' : 's'}</b> esperando revisión.</span><button class="btn sm" data-act="comp-revisar">Revisar</button></div>`);
  if (avisoPush && !pushOculto()) {
    out.push(avisoPush === 'blocked'
      ? `<div class="demo install"><span>🔕 <b>Este dispositivo tiene las notificaciones bloqueadas.</b> Actívalas en los ajustes del teléfono, en Cronograma → Notificaciones.</span><button class="iconbtn" data-act="hide-push" aria-label="Ocultar">${ic('x', 16)}</button></div>`
      : `<div class="demo install"><span>🔔 <b>No estás recibiendo avisos en este dispositivo.</b></span><button class="btn sm" data-act="push-on">Activar</button><button class="iconbtn" data-act="hide-push" aria-label="Ocultar">${ic('x', 16)}</button></div>`);
  }
  if (!isStandalone() && !localStorage.getItem('crono_hide_install')) {
    const how = deferredInstall ? `<button class="btn sm" data-act="install-app">Instalar</button>`
      : isIOS() ? 'Toca <b>Compartir</b> y luego <b>“Agregar a pantalla de inicio”</b>.' : 'Menú del navegador (⋮) → <b>“Instalar app”</b> o “Agregar a pantalla de inicio”.';
    out.push(`<div class="demo install"><span>📲 <b>Úsala como app:</b> ${how}</span><button class="iconbtn" data-act="hide-install" aria-label="Ocultar">${ic('x', 16)}</button></div>`);
  }
  $('#banner').innerHTML = out.join('');
}
function renderAll() { if (!S.me) return; asegurarVista(); renderHeader(); renderTabs(); renderMain(); }

/* ---------- hojas ---------- */
function openSheet(html, full) {
  const panel = $('#panel');
  panel.className = 'panel' + (full ? ' full' : '');
  if (html !== null) panel.innerHTML = html;
  $('#sheet').hidden = false;
  if (!sheetOpen) { sheetOpen = true; history.pushState({ sheet: 1 }, ''); document.body.style.overflow = 'hidden'; }
}
function closeSheet(fromPop) {
  if (!sheetOpen) return;
  sheetOpen = false; ED = null; EXP = null;
  if (IMP) { IMP.msgs.forEach(soltarFoto); IMP = null; if (S.compartidos) setTimeout(renderBanner, 0); }
  $('#sheet').hidden = true; $('#panel').innerHTML = ''; ZUM = null;
  soltarDoc();
  document.body.style.overflow = '';
  if (!fromPop) history.back();
}
window.addEventListener('popstate', () => { if (sheetOpen) closeSheet(true); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.feedCom != null) { e.preventDefault(); feedEnviar(e.target.dataset.feedCom); return; }
  if (e.key === 'Enter' && e.target.id === 'gt-nota-txt') { e.preventDefault(); const b = $('[data-act="gt-nota-guardar"]'); if (b) b.click(); return; }
  const lb = $('#lightbox');
  if (!lb.hidden && GAL && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); galMover(e.key === 'ArrowRight' ? 1 : -1); return; }
  if (e.key === 'Escape') { if (!lb.hidden) { if (GAL) cerrarGaleria(); else lb.hidden = true; } else closeSheet(); }
});

// Foto en grande, con su botón para cerrar (en el celular no hay tecla Escape)
function verFoto(src, nombre) {
  const lb = $('#lightbox');
  lb.innerHTML = `<button class="lbx" aria-label="Cerrar">${ic('x', 24)}</button><img src="${esc(src)}" alt="">${nombre ? `<a class="lbdl" href="${esc(src)}" download="${esc(nombre)}" target="_blank" rel="noopener">${ic('download', 18)} ${esc(nombre)}</a>` : ''}`;
  lb.hidden = false;
}

function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
}

function openStatusMenu(id) {
  const p = S.db.posts.find((x) => x.id === id); if (!p) return;
  openSheet(`<div class="ph"><h2>Mover “${esc(p.title.slice(0, 28))}${p.title.length > 28 ? '…' : ''}”</h2><button class="iconbtn" data-act="sheet-close">${ic('x')}</button></div>
    <div class="pb">${STATUSES.map((s) => `<button class="opt${p.status === s.id ? ' on' : ''}" style="--c:${s.color}" data-act="set-status" data-id="${esc(id)}" data-v="${s.id}"><i></i>${esc(s.name)}${p.status === s.id ? '<span>actual</span>' : ''}</button>`).join('')}</div>`);
}

function openFilters() {
  const opt = (arr, key, all) => `<select class="sel" data-filter="${key}"><option value="">${all}</option>${arr.map((x) => `<option value="${x.id}"${S.f[key] === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`;
  openSheet(`<div class="ph"><h2>Filtros</h2><button class="iconbtn" data-act="sheet-close">${ic('x')}</button></div>
    <div class="pb"><label class="lbl">Etiquetado/a</label>${opt(P, 'person', 'Todas las personas')}
    <label class="lbl">Plataforma</label>${opt(PLATFORMS, 'platform', 'Todas')}
    <label class="lbl">Estado</label>${opt(STATUSES, 'status', 'Todos')}
    <label class="lbl">Formato</label>${opt(FORMATS, 'format', 'Todos')}
    <label class="lbl">Archivo</label>
    <label class="imppend" style="color:var(--ink)"><input type="checkbox" id="f-archivadas"${S.f.archivadas ? ' checked' : ''}> Ver también las archivadas <b style="margin-left:auto">${archivadas()}</b></label>
    <p class="hint">Cuando una pieza pasa a <b>Publicado</b> se archiva sola: deja de aparecer en <b>Piezas</b> ni en el <b>calendario</b>, para no tener delante lo que ya está hecho. Sigue entera en <b>Feed</b>, en <b>Entregas</b> y aquí: no se borra nada. Si necesitas volver a trabajarla, ábrela y toca “Sacar del archivo”.</p></div>
    <div class="pf"><button class="btn ghost" data-act="clear-filters">Limpiar</button><button class="btn" data-act="sheet-close">Listo</button></div>`);
}

/* Una imagen que llega a una casilla de la estructura: se sube a la pieza como
   material de apoyo y queda apuntada en esa casilla. */
async function ponerFotosEnCelda(files) {
  if (!ED || !ED.celdaFoto || !files || !files.length) return;
  const t = ED.d.guionTabla;
  if (!tablaValida(t)) return;
  asegurarIds(t);
  const { f: fi, c: ci } = ED.celdaFoto, fid = t.ids[fi];
  ED.subiendoCelda = true; renderEditor();
  try {
    const ids = await subirFotosComentario(ED.old || ED.d, files);
    if (ED && ED.d.guionTabla && ids && ids.length) {
      const t2 = ED.d.guionTabla;
      ponerImgCelda(t2, fid, ci, imgsPorClave(t2, fid, ci).concat(ids.filter((x) => !imgsPorClave(t2, fid, ci).includes(x))));
    }
  } finally { if (ED) { ED.subiendoCelda = false; renderEditor(); } }
}
function fotosDeCelda(input) {
  const files = [...(input.files || [])];
  input.value = '';
  ponerFotosEnCelda(files);
}

/* ---------- lo que está guardado aparte ----------
   Los avisos y movimientos viejos, y los comentarios de hace más de dos meses,
   viven en datos/historial/<año-mes>.json para que el archivo de datos no crezca
   sin fin (ver el README). No se borró nada: aquí se traen de vuelta cuando
   alguien quiere ver lo anterior, y se quedan hasta que se cierre la app. */
const ARCHIVO = { indice: null, meses: {}, cargado: false, cargando: false };
const TABLAS_ARCHIVO = ['comments', 'activity', 'notifications'];
// Los meses guardados se leen de la propia página publicada, que es donde están
const urlHistorial = (f, v) => location.origin + location.pathname.replace(/[^/]*$/, '')
  + 'datos/historial/' + f + (v ? '?v=' + encodeURIComponent(v) : '');
// Cuántas filas de esta pieza hay guardadas aparte (0 si ya están traídas)
function nArchivadas(postId, tabla) {
  if (!ARCHIVO.indice || ARCHIVO.cargado) return 0;
  const p = (ARCHIVO.indice.piezas || {})[postId];
  return (p && p[tabla]) || 0;
}
const hayArchivo = () => !!(ARCHIVO.indice && !ARCHIVO.cargado
  && TABLAS_ARCHIVO.some((t) => ((ARCHIVO.indice.total || {})[t] || 0) > 0));
async function leerIndiceArchivo() {
  try {
    const r = await fetch(urlHistorial('indice.json') + '?t=' + Date.now(), { cache: 'no-store' });
    if (r.ok) ARCHIVO.indice = await r.json();
  } catch (e) { /* sin historial aparte: no pasa nada */ }
}
// Trae todos los meses guardados y los deja junto al resto
async function cargarArchivo() {
  if (ARCHIVO.cargado || ARCHIVO.cargando || !ARCHIVO.indice) return;
  ARCHIVO.cargando = true;
  toast('Trayendo lo anterior…', 4000);
  try {
    for (const mes of (ARCHIVO.indice.meses || []).slice().reverse()) {
      if (ARCHIVO.meses[mes]) continue;
      // la marca de tiempo del índice hace de versión: se puede cachear sin quedarse atrás
      const r = await fetch(urlHistorial(mes + '.json', ARCHIVO.indice.actualizado));
      if (r.ok) ARCHIVO.meses[mes] = await r.json();
    }
    ARCHIVO.cargado = true;
    mezclarArchivo();
    toast('Listo: ahora se ve todo', 2500);
  } catch (e) {
    toast('No se pudo traer lo anterior: ' + (e.message || e), 5000);
  } finally { ARCHIVO.cargando = false; }
}
/* Las filas traídas se marcan con _arch: son de solo mirar. Así no vuelven a
   escribirse en el archivo de datos (si se volvieran a guardar, saldrían del
   historial y el archivo volvería a crecer). */
function mezclarArchivo() {
  if (!ARCHIVO.cargado || !S.db) return;
  TABLAS_ARCHIVO.forEach((t) => {
    const hay = new Set((S.db[t] || []).map((x) => x.id));
    Object.keys(ARCHIVO.meses).forEach((mes) => {
      (ARCHIVO.meses[mes][t] || []).forEach((r) => {
        if (hay.has(r.id)) return;
        hay.add(r.id);
        S.db[t].push(Object.assign({}, r, { _arch: true }));
      });
    });
  });
}
const botonArchivo = (texto) => `<button class="lnk verant" data-act="ver-archivo">${ic('archive', 13)} ${esc(texto)}</button>`;

/* ---------- notificaciones ---------- */
function openBell() {
  const mine = myNotifs().sort(descBy('createdAt')).slice(0, ARCHIVO.cargado ? 400 : 60);
  const dl = deadlineAlerts(), t = today();
  const dlTxt = (p) => p.date < t ? `Atrasada ${diffDays(t, p.date)} d` : p.date === t ? 'Vence hoy' : 'Vence mañana';
  const unreadIds = mine.filter((n) => !n.read).map((n) => n.id);
  openSheet(`<div class="ph"><h2>Notificaciones</h2><button class="iconbtn" data-act="sheet-close">${ic('x')}</button></div>
    <div class="pb">
      ${dl.length ? `<div class="nh">Vencimientos</div>${dl.map((p) => `<div class="nrow alert" data-act="open-post" data-id="${esc(p.id)}"><span>${ic('alert', 22)}</span><div><b>${esc(p.title)}</b><small>${dlTxt(p)} · ${statusOf(p.status).name}</small></div></div>`).join('')}` : ''}
      <div class="nh">Avisos</div>
      ${mine.length ? mine.map((n) => `<div class="nrow${n.read ? '' : ' unread'}${n.type === 'zumbido' ? ' zum' : ''}"${n.postId ? ` data-act="open-post" data-id="${esc(n.postId)}"` : ''}>${av(n.from, 'md')}<div><b>${esc(person(n.from).name)}</b> ${esc(n.text)}<small>${ago(n.createdAt)}</small></div></div>`).join('') : '<div class="empty">Sin avisos todavía.<br>Aquí verás cuando te etiqueten o comenten.</div>'}
      ${hayArchivo() ? `<div class="verantfila"><button class="lnk verant" data-act="ver-archivo-avisos">${ic('archive', 13)} Ver los avisos anteriores</button></div>` : ''}
    </div>
    <div class="pf">${esAdmin() ? `<button class="btn ghost" data-act="msg-abrir">${ic('send', 17)} Avisar</button>` : ''}
      <button class="btn ghost" data-act="me">Ajustes de avisos</button></div>`);
  // marcar como leídas después de mostrarlas
  mine.filter((n) => unreadIds.includes(n.id)).forEach((n) => { n.read = true; n.readAt = n.readAt || nowISO(); save('notifications', n).catch(() => {}); });
  verVencimientos(dl);
  setTimeout(renderHeader, 50);
}

/* ---------- notificaciones push (celular) ---------- */
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const b64ToU8 = (s) => { const b = atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, (ch) => ch.charCodeAt(0)); };
async function subId(endpoint) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
  return 'ps_' + [...new Uint8Array(h)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function currentSub() {
  if (!pushSupported()) return null;
  try { const reg = await navigator.serviceWorker.getRegistration(); return reg ? await reg.pushManager.getSubscription() : null; } catch (e) { return null; }
}
async function pushState() {
  if (store.mode !== 'github') return 'norepo';
  if (!store.canWrite) return 'notoken';
  if (isIOS() && !isStandalone()) return 'install';
  if (!pushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  const sub = await currentSub();
  return sub && Notification.permission === 'granted' ? 'on' : 'off';
}
/* Un aparato, una suscripción. Al reinstalar la app —o cuando Apple cambia el
   endpoint por su cuenta— el navegador entrega uno nuevo, y antes el viejo
   quedaba igual en la lista: el mismo aviso salía dos veces al mismo teléfono.
   El de Maca tenía dos (del 2 y del 17 de diciembre) y el de Javi también.
   Cada aparato limpia las suyas viejas; las de los demás no se tocan nunca,
   porque el id de aparato es propio de cada navegador y no se comparte. */
async function limpiarSubsDelAparato(id, disp) {
  if (!disp) return;
  for (const x of S.db.push_subs.filter((y) => y.device === disp && y.id !== id)) {
    try { await removeRow('push_subs', x.id); } catch (e) { /* ya avisado */ }
  }
}
async function registerSub(sub) {
  const id = await subId(sub.endpoint), disp = idDispositivo();
  await save('push_subs', { id, person: S.me.id, device: disp, sub: sub.toJSON(), ua: navigator.userAgent.slice(0, 120), createdAt: nowISO() });
  await limpiarSubsDelAparato(id, disp);
}
async function enablePush() {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('No diste permiso para notificar'); return false; }
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(CFG.PUSH.VAPID_PUBLIC_KEY) });
  await registerSub(sub);
  return true;
}
async function disablePush() {
  const sub = await currentSub(); if (!sub) return;
  await removeRow('push_subs', await subId(sub.endpoint));
  try { await sub.unsubscribe(); } catch (e) { /* ya estaba */ }
}
async function syncPushSub() { // este celular pasa a ser de la persona que está usando la app
  try {
    if (store.mode !== 'github' || !store.canWrite || !pushSupported() || Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    // Al borrar y volver a instalar la app, la suscripción se pierde. Con el permiso ya dado se rehace sola.
    if (!sub) { try { sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(CFG.PUSH.VAPID_PUBLIC_KEY) }); } catch (e) { sub = null; } }
    if (!sub) return;
    const id = await subId(sub.endpoint);
    const prev = S.db.push_subs.find((x) => x.id === id);
    if (!prev || prev.person !== S.me.id) await registerSub(sub);
    // ya estaba bien anotada, pero puede haber quedado alguna vieja de este mismo aparato
    else await limpiarSubsDelAparato(id, idDispositivo());
  } catch (e) { /* silencioso */ }
}
/* Si la app está instalada y este aparato no está recibiendo nada, se avisa arriba:
   es lo que pasa al reinstalarla, porque el permiso se borra con la app. */
let avisoPush = '';
const pushOculto = () => { try { return Date.now() - Number(localStorage.getItem('crono_hide_push') || 0) < 7 * 864e5; } catch (e) { return false; } };
async function revisarPush() {
  avisoPush = '';
  try {
    if (S.me && store.mode === 'github' && store.canWrite && pushSupported() && isStandalone()) {
      const st = await pushState();
      if (st === 'off' || st === 'blocked') avisoPush = st;
    }
  } catch (e) { /* si no se puede saber, no se avisa */ }
  if (S.me) renderBanner();
}
// Las suscripciones que el envío marcó como vencidas (el celular ya no existe) se borran solas
async function limpiarSubsMuertas() {
  try {
    if (store.mode !== 'github' || !store.canWrite || !S.db.push_subs.length) return;
    const rutas = ['datos/avisos-enviados.json?t=' + Date.now()];
    if (store.rawUrl) rutas.push(store.rawUrl('datos/avisos-enviados.json') + '?t=' + Date.now());
    let muertos = null;
    for (const u of rutas) {
      try { const r = await fetch(u, { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j) { muertos = j.muertos || []; break; } } } catch (e) { /* la siguiente */ }
    }
    if (!muertos || !muertos.length) return;
    for (const x of S.db.push_subs.filter((y) => muertos.includes(y.id))) await removeRow('push_subs', x.id);
  } catch (e) { /* no es importante */ }
}
/* ---------- dispositivos: dónde está abierta la app y con qué persona ---------- */
function idDispositivo() {
  let id = '';
  try { id = localStorage.getItem('crono_dispositivo') || ''; } catch (e) { /* sin acceso */ }
  if (!id) { id = 'd_' + uid().replace(/-/g, '').slice(0, 16); try { localStorage.setItem('crono_dispositivo', id); } catch (e) { /* sin espacio */ } }
  return id;
}
function describirDispositivo(ua) {
  ua = ua || navigator.userAgent || '';
  const tactil = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1;
  let equipo = 'Computador', tipo = 'pc';
  if (/iPhone/i.test(ua)) { equipo = 'iPhone'; tipo = 'cel'; }
  else if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && tactil && ua === navigator.userAgent)) { equipo = 'iPad'; tipo = 'cel'; }
  else if (/Android/i.test(ua)) {
    const m = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\s+Build|\))/i);
    equipo = m && !/^(K|wv|Linux)$/i.test(m[1].trim()) ? m[1].trim() : 'Android';
    tipo = 'cel';
  }
  else if (/Macintosh|Mac OS X/i.test(ua)) equipo = 'Mac';
  else if (/Windows/i.test(ua)) equipo = 'Windows';
  else if (/Linux/i.test(ua)) equipo = 'Linux';
  let navegador = /EdgA?\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Navegador';
  if (navegador === 'Navegador' && /iPhone|iPad|Macintosh/i.test(ua)) navegador = 'Safari'; // en los registros viejos el texto venía cortado
  return { equipo, navegador, tipo };
}
// Cada teléfono o computador se anota solo (si puede escribir): persona, si está instalada y si recibe notificaciones
async function registrarDispositivo() {
  try {
    if (store.mode !== 'github' || !store.canWrite || !S.me) return;
    const id = idDispositivo();
    const prev = S.db.dispositivos.find((d) => d.id === id);
    let push = false;
    try { push = pushSupported() && Notification.permission === 'granted' && !!(await currentSub()); } catch (e) { push = false; }
    const d = describirDispositivo();
    const datos = { id, person: S.me.id, equipo: d.equipo, navegador: d.navegador, tipo: d.tipo, instalada: isStandalone(), push, version: SW_VERSION || (prev && prev.version) || '', ua: navigator.userAgent.slice(0, 160) };
    const cambio = !prev || ['person', 'equipo', 'navegador', 'instalada', 'push', 'version'].some((k) => prev[k] !== datos[k]);
    const viejo = !prev || Date.now() - new Date(prev.lastSeen || 0).getTime() > 12 * 3600e3; // "visto por última vez", sin llenar de guardados
    if (!cambio && !viejo) return;
    await save('dispositivos', Object.assign({}, prev || {}, datos, { firstSeen: (prev && prev.firstSeen) || nowISO(), lastSeen: nowISO() }));
  } catch (e) { /* no es importante */ }
}
// ¿Esta persona recibe notificaciones en algún celular?
const recibeEnCelular = (pid) => S.db.push_subs.some((x) => x.person === pid);

function openDispositivos() {
  const mio = idDispositivo();
  const conDisp = new Set(S.db.dispositivos.map((d) => d.id));
  // notificaciones de antes de este registro: se muestran por su navegador
  const sueltos = S.db.push_subs.filter((x) => !x.device || !conDisp.has(x.device)).map((x) => {
    const d = describirDispositivo(x.ua);
    return { id: 'push:' + x.id, subId: x.id, person: x.person, equipo: d.equipo, navegador: d.navegador, tipo: d.tipo, push: true, lastSeen: x.createdAt, viejo: true };
  });
  const todos = S.db.dispositivos.slice().concat(sueltos);
  const fila = (d) => {
    const subs = S.db.push_subs.filter((x) => x.device === d.id).length;
    const push = d.push || subs > 0;
    return `<div class="disp${d.id === mio ? ' mio' : ''}">
      <span class="dispic">${ic(d.tipo === 'cel' ? 'phone' : 'monitor', 22)}</span>
      <div class="dispt"><b>${esc(d.equipo)} · ${esc(d.navegador)}${d.id === mio ? ' <i class="imptag ok">este</i>' : ''}</b>
        <small>${d.viejo ? 'Registrado al activar las notificaciones' : (d.instalada ? 'App instalada en la pantalla de inicio' : 'Abierta en el navegador')} · ${push ? '🔔 recibe notificaciones' : 'sin notificaciones'}</small>
        <small>${d.lastSeen ? `${d.viejo ? 'Desde' : 'Visto'} ${esc(ago(d.lastSeen))}` : ''}${d.version ? ` · versión ${esc(d.version)}` : ''}</small></div>
      ${d.id === mio ? '' : `<button class="iconbtn" data-act="disp-olvidar" data-id="${esc(d.id)}" aria-label="Olvidar este dispositivo" title="Olvidar (deja de recibir notificaciones)">${ic('trash', 17)}</button>`}
    </div>`;
  };
  const grupos = P.map((x) => ({ p: x, ds: todos.filter((d) => d.person === x.id).sort((a, b) => String(b.lastSeen || '').localeCompare(String(a.lastSeen || ''))) }));
  openSheet(`<div class="ph"><button class="iconbtn" data-act="me" aria-label="Volver">${ic('left')}</button><h2>Dispositivos</h2><span style="width:40px"></span></div>
    <div class="pb">
      <p class="hint">Dónde está abierta la app, con qué persona y si recibe notificaciones. Se actualiza cada vez que alguien la abre.</p>
      ${grupos.map(({ p, ds }) => `<div class="dispgrupo">${av(p.id, 'md')}<b>${esc(p.name)}</b><small>${ds.length} dispositivo${ds.length === 1 ? '' : 's'}</small></div>
        ${ds.length ? ds.map(fila).join('') : '<p class="hint">Todavía ninguno.</p>'}`).join('')}
      <p class="hint" style="margin-top:16px">Solo aparecen los que entraron con la clave: un teléfono en modo solo lectura no puede anotarse. “Olvidar” lo saca de la lista y deja de mandarle notificaciones (si se vuelve a abrir, aparece de nuevo).</p>
    </div>`, true);
}

async function renderPushBox() {
  if (!$('#push-box')) return;
  const st = await pushState();
  const box = $('#push-box'); if (!box) return;
  const M = {
    norepo: ['Modo de prueba: sin notificaciones', 'Las notificaciones funcionan en la aplicación publicada, no en esta copia de prueba.', ''],
    notoken: ['Primero entra con tu clave', 'Escribe la clave de acceso aquí arriba y después activa las notificaciones.', ''],
    install: ['Primero instala la app', 'En iPhone: toca Compartir → “Agregar a pantalla de inicio”, ábrela desde ese ícono y vuelve a Ajustes.', ''],
    unsupported: ['Este navegador no permite notificaciones', 'Usa Chrome en Android, o Safari con la app instalada en la pantalla de inicio en iPhone.', ''],
    blocked: ['Notificaciones bloqueadas', 'Actívalas en los ajustes del celular (o del navegador) para esta app y vuelve a intentar.', ''],
    off: ['Notificaciones en este celular: apagadas', 'Actívalas para recibir avisos aunque la app esté cerrada.', '<button class="btn sm" data-act="push-on">Activar en este celular</button>'],
    on: ['Notificaciones en este celular: activas ✅', 'Te llegan los avisos que dejaste marcados en “Celular”.', '<button class="btn ghost sm" data-act="push-test">Enviarme una de prueba</button><button class="btn ghost sm" data-act="push-off">Desactivar</button>']
  }[st];
  box.innerHTML = `<b>${esc(M[0])}</b><p class="hint">${esc(M[1])}</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${M[2]}</div>`;
}

function openMe() {
  const pr = prefsOf(S.me.id);
  openSheet(`<div class="ph"><h2>Ajustes</h2><button class="iconbtn" data-act="sheet-close">${ic('x')}</button></div>
    <div class="pb">
      <div class="meinfo">${av(S.me.id, 'xl')}<div><h3>${esc(S.me.name)}</h3><small style="color:var(--muted)">${store.mode === 'github' ? (store.canWrite ? 'Conectada al equipo' : 'Solo lectura') : 'Modo de prueba (solo este dispositivo)'}</small></div></div>
      ${store.mode === 'github' ? `<label class="lbl">Acceso <small>una sola vez por celular</small></label>
      <div class="pushbox" id="gh-box">${ghBoxHtml()}</div>` : ''}
      <label class="lbl">Este celular</label>
      <div class="pushbox" id="push-box"><b>Revisando…</b></div>
      <label class="lbl">Apariencia <small>solo en este dispositivo</small></label>
      <div class="pushbox">
        <small class="ap-t">Colores</small>
        <div class="chips">${TEMAS.map(([v, n]) => `<button class="chip${UI.tema === v ? ' on' : ''}" data-act="ui-tema" data-v="${v}">${esc(n)}</button>`).join('')}</div>
        <small class="ap-t">Tamaño de la letra</small>
        <div class="chips">${ESCALAS.map(([v, n]) => `<button class="chip${UI.escala === v ? ' on' : ''}" data-act="ui-escala" data-v="${v}">${esc(n)}</button>`).join('')}</div>
        <small class="ap-t">Secciones que quiero ver</small>
        <div class="chips">${SECCIONES.map(([id, n]) => `<button class="chip${UI.oculto.includes(id) ? '' : ' on'}" data-act="ui-seccion" data-v="${id}">${UI.oculto.includes(id) ? '' : ic('check', 14)}${esc(n)}</button>`).join('')}</div>
        <p class="hint">Se guarda en este teléfono; a los demás no les cambia nada.</p>
      </div>
      <label class="lbl">Avisarme cuando…<small>App · Celular</small></label>
      <div class="sgrid"><span></span><span class="h">App</span><span class="h">Celular</span>
        ${EVENTS.filter((e) => !e.soloSuper || (CFG.SUPERVISA || []).includes(S.me.id)).map((e) => `<div class="n">${esc(e.label)}<small>${esc(e.hint)}</small></div>
          <label class="sw"><input type="checkbox" data-ev="${e.id}" data-ch="app"${pr.events[e.id].app ? ' checked' : ''}><span></span></label>
          <label class="sw"><input type="checkbox" data-ev="${e.id}" data-ch="push"${pr.events[e.id].push && !e.appOnly ? ' checked' : ''}${e.appOnly ? ' disabled' : ''}><span></span></label>`).join('')}
      </div>
      <p class="hint">“App” = campana dentro de la aplicación. “Celular” = notificación del teléfono, incluso con la app cerrada.</p>
      ${programarHtml() ? `<label class="lbl">Los avisos que mando yo</label>
      ${programarHtml()}
      <p class="hint">Vale solo para lo tuyo: lo de Flavio y Maca suena siempre al tiro. Si lo apagas, lo que ya habías dejado programado sigue esperando a la mañana.</p>` : ''}
      ${esAdmin() ? `<label class="lbl">Equipo</label>
      <button class="btn ghost block" data-act="ajustes-equipo">${ic('sliders', 18)} Ajustes del equipo <small style="margin-left:auto;color:var(--muted)">${(() => {
        const n = AJUSTES.filter((a) => nivelAjuste(a.id) !== defAjuste(a.id)).length;
        return n ? `${n} cambiado${n === 1 ? '' : 's'}` : 'todo como viene';
      })()}</small></button>
      <p class="hint">Quién puede hacer qué, y qué funciones están encendidas. Para todo el equipo, sin tener que pedirlo.</p>` : ''}
      ${esAdmin() && store.mode === 'github' ? `<button class="btn ghost block" data-act="disp-ver">${ic('phone', 18)} Dispositivos <small style="margin-left:auto;color:var(--muted)">${S.db.dispositivos.length || S.db.push_subs.length}</small></button>
      <p class="hint">Qué teléfonos y computadores tienen la app, con qué persona y si reciben notificaciones.</p>` : ''}
      ${puedeImportar() ? `<label class="lbl">Herramientas</label>
      <button class="btn ghost block" data-act="import-open">${ic('msg', 18)} Importar mensajes</button>
      <p class="hint">Reenvía desde WhatsApp (Compartir → Cronograma) o pega el chat: queda solo lo técnico, a nombre de quien lo dijo, con los cambios como pendientes.</p>` : ''}
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <button class="btn ghost sm" data-act="switch-user">Cambiar de persona</button>
        <button class="btn ghost sm" data-act="buscar-update">Buscar actualización</button>
      </div>
      <p class="hint">Versión <span id="ver-txt">${esc(SW_VERSION || '—')}</span>. La app se actualiza sola al abrirla; este botón la revisa al instante.</p>
    </div>`);
  renderPushBox();
  if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: 'version' });
}
/* El panel de ajustes del equipo: solo lo ve Javi, y lo que apague aquí se apaga
   para todos en cuanto abran la app. */
function openAjustes() {
  if (!esAdmin()) return;
  const f = filaAjustes(), puede = store.canWrite;
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Ajustes del equipo</h2><span style="width:40px"></span></div>
    <div class="pb">
      <p class="hint" style="margin-top:0">Esto no es de este teléfono: lo que cambies aquí les llega a <b>Flavio y a Maca</b> en cuanto abran la app. Esta pantalla solo la ves tú.<br><b>Solo yo</b> quiere decir solo quien administre el cronograma; hoy, tú.</p>
      ${puede ? '' : '<p class="hint">Ahora mismo estás en <b>solo lectura</b>: para cambiarlos, entra con tu clave desde Ajustes.</p>'}
      <div class="ajlist">${AJUSTES.map((a) => {
        const n = nivelAjuste(a.id), permiso = a.tipo === 'permiso';
        const niveles = permiso ? AJ_NIVELES : [['todos', 'Encendido'], ['nadie', 'Apagado']];
        return `<div class="ajrow${n === 'nadie' ? ' off' : ''}">
        <div class="ajtxt"><b>${esc(a.nombre)}</b>${permiso ? '<i>¿quién puede?</i>' : ''}</div>
        <div class="ajniv">${niveles.map(([v, et]) => `<button class="chip${n === v ? ' on' : ''}" data-act="aj-nivel" data-aj="${esc(a.id)}" data-v="${v}"${puede ? '' : ' disabled'}>${esc(et)}</button>`).join('')}</div>
        <small>${esc(a[n] || a[defAjuste(a.id)] || '')}</small>
      </div>`; }).join('')}</div>
      ${f && f.updatedAt ? `<p class="hint">Último cambio: ${esc(person(f.updatedBy || 'javi').name)}, ${esc(ago(f.updatedAt))}.</p>`
        : '<p class="hint">Todavía no has cambiado ninguno: están todos como vienen de fábrica.</p>'}
    </div>`);
}

function ghBoxHtml() {
  const admin = esAdmin();
  if (!store.canWrite) {
    return `<b>Modo solo lectura</b>
      <p class="hint">Puedes ver y descargar todo. Para escribir, entra con la clave que te mandó Javi.</p>
      <div class="addrow" style="margin-top:10px">
        <input class="field" id="acc-pass" type="password" autocomplete="current-password" placeholder="Clave de acceso">
        <button class="btn sm" data-act="acc-entrar">Entrar</button>
      </div>
      ${admin ? `<p class="hint" style="margin-top:12px">Como administradora, aquí va tu clave larga (la que creaste en tu cuenta, empieza con <code>github_pat_</code>):</p>
      <div class="addrow"><input class="field" id="gh-token" type="password" autocomplete="off" placeholder="github_pat_…"><button class="btn sm" data-act="gh-save">Guardar</button></div>` : ''}`;
  }
  const hay = store.hayAcceso && store.hayAcceso();
  return `<b>Puedes guardar cambios ✅</b>
    <p class="hint">Lo que escribas lo ve todo el equipo${store.caducada ? '' : ''}.</p>
    ${admin ? `<label class="lbl" style="margin-top:14px">Entrada del equipo</label>
      <p class="hint">Elige una clave simple, deja la entrada preparada y mándasela a Flavio y a Maca. Ellos la escriben una vez en su teléfono y listo: no tienen que configurar nada más.</p>
      <div class="addrow" style="margin-top:10px">
        <input class="field" id="acc-pass2" type="text" autocomplete="off" placeholder="${hay ? 'Nueva clave para el equipo' : 'Clave para el equipo'}">
        <button class="btn sm" data-act="acc-preparar">${hay ? 'Cambiar' : 'Preparar'}</button>
      </div>
      ${hay ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn ghost sm" data-act="acc-quitar">Quitar la entrada del equipo</button></div>` : ''}` : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn ghost sm" data-act="gh-forget">Salir de este teléfono</button></div>`;
}
async function savePrefs() {
  const events = {};
  Object.keys(DEFAULT_EV).forEach((k) => { events[k] = { app: 0, push: 0 }; });
  $$('#panel input[data-ev]').forEach((i) => { events[i.dataset.ev][i.dataset.ch] = i.checked ? 1 : 0; });
  const old = S.db.prefs.find((x) => x.id === S.me.id) || {};
  await save('prefs', Object.assign({}, old, { id: S.me.id, events, createdAt: old.createdAt || nowISO() }));
  renderHeader();
}

/* ---------- editor de pieza ---------- */
function openEditor(id, preset = {}) {
  const old = id ? S.db.posts.find((p) => p.id === id) : null;
  if (id && !old) { toast('Esa pieza ya no existe'); return; }
  if (old) { marcarVisto(old.id); verPieza(old, 'pieza'); }
  const d = old ? clone(old) : {
    id: uid(), title: '', caption: '', notes: '', hashtags: '', guion: '', guionTabla: null, campaign: '', date: preset.date || (S.view === 'calendar' ? S.sel : today()), time: '',
    platforms: [], format: 'post', status: 'idea', assignees: [S.me.id], inicio: '', priority: 'normal', links: [], files: [], checklist: []
  };
  if (tablaValida(d.guionTabla)) {
    asegurarIds(d.guionTabla);
    const dela = vozDeTabla(d.guionTabla), previo = String(d.guion || '').trim();
    /* Si en el guión había un recado del equipo (“ojo con esta palabra”) en vez de la voz
       de la tabla, no se pisa en silencio: se guarda primero en las notas internas. */
    if (previo && textoVoz(previo) !== textoVoz(dela) && !String(d.notes || '').includes(previo)) {
      d.notes = `${String(d.notes || '').trim()}\n\nEstaba escrito en el guión (no era voz en off):\n${previo}`.trim();
      setTimeout(() => toast('Lo que había escrito en el guión no era la voz de la tabla: lo dejé en las notas internas', 6000), 400);
    }
    d.guion = dela;
  }
  ED = { old, d, abre: {}, multiPlat: d.platforms.length > 1, comment: '', comFiles: [], comFoto: null, verComAntiguos: false, guionMano: false, notaFila: null, verTexto: null, newLink: { label: '', url: '' }, newCheck: '', uploading: 0, editando: null, versionesDe: null };
  openSheet('', true);
  renderEditor();
}
/* Compartir con enlace directo. Siempre se pregunta cómo: copiar el enlace tal cual
   (para pegarlo donde sea) o pasarlo al menú de compartir del teléfono. */
let ENLACE = null;
function compartir(url, titulo, texto) {
  if (!url) return false;
  if (!ajuste('compartir')) { toast('Compartir con enlace está apagado en los ajustes del equipo', 3800); return false; }
  ENLACE = { url, titulo: titulo || CFG.APP_NAME, texto: texto || '' };
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Compartir</h2><span style="width:40px"></span></div>
    <div class="pb">
      ${titulo ? `<p class="hint" style="margin-top:0">${esc(titulo)}</p>` : ''}
      <input class="field enlacein" id="enlace-url" readonly value="${esc(url)}" aria-label="Enlace">
      <div class="vlist" style="margin-top:12px">
        <button class="vrow" data-act="enlace-copiar">${ic('copy', 18)}<span><b>Copiar enlace</b><small>para pegarlo donde quieras</small></span></button>
        ${navigator.share ? `<button class="vrow" data-act="enlace-compartir">${ic('share', 18)}<span><b>Compartir…</b><small>WhatsApp, correo, mensajes, notas</small></span></button>` : ''}
        <button class="vrow" data-act="enlace-abrir">${ic('eye', 18)}<span><b>Abrir</b><small>para ver qué va a ver quien lo reciba</small></span></button>
      </div>
    </div>`);
  setTimeout(() => { const i = $('#enlace-url'); if (i) { i.focus(); i.setSelectionRange(0, i.value.length); } }, 120);
  return true;
}
const urlPublica = (ruta) => (siteBase().replace(/\/?$/, '/')) + String(ruta || '').split('/').map(encodeURIComponent).join('/');
/* El enlace directo a un archivo sale del sitio publicado, salvo que el
   archivo se haya mudado al repositorio de archivo: ahí ya no está en el
   sitio, así que vale la dirección guardada (ver “Mudar lo viejo”). */
const urlArchivo = (f) => f && (f.path && !f.externo ? urlPublica(f.path) : (srcPagina(f) || f.url || ''));
/* Todo lo que se puede compartir de una pieza: ella misma, su texto, sus archivos, su interactivo */
function cosasDeLaPieza(p) {
  const out = [{ que: 'La pieza', titulo: p.title, det: 'Se abre en el cronograma, en esta misma pieza', url: siteLink(p.id), icono: 'link' }];
  const t = textoPublicacion(p);
  if (t) out.push({ que: 'El texto', det: `${t.length} caracteres, con los hashtags`, texto: t, icono: 'copy' });
  pieceFiles(p, true).forEach((f) => out.push({ que: f.name, det: `${prettySize(f.size)} · enlace directo al archivo`, url: urlArchivo(f), icono: esMedia(f) ? 'image' : esAudio(f) ? 'music' : 'paperclip' }));
  artefactosDe(p).forEach((a) => out.push({ que: a.nombre, det: 'La página interactiva, se abre sola', url: urlPublica(`${a.carpeta}/${a.index || 'index.html'}`), icono: 'play' }));
  marcaDe(p).forEach((r) => out.push({ que: r.name, det: 'Archivo de Marca', url: urlArchivo(r), icono: 'marca' }));
  if (spotifyDatos(p.spotify)) out.push({ que: 'La canción', det: SPOTI_NOMBRE[spotifyDatos(p.spotify).tipo] + ' en Spotify', url: spotifyDatos(p.spotify).url, icono: 'music' });
  return out;
}
function compartirPieza(id) {
  if (!ajuste('compartir')) { toast('Compartir con enlace está apagado en los ajustes del equipo', 3800); return; }
  const p = (ED && ED.d && ED.d.id === id) ? ED.d : S.db.posts.find((x) => x.id === id);
  if (!p) return;
  const cosas = cosasDeLaPieza(p);
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Compartir</h2><span style="width:40px"></span></div>
    <div class="pb">
      <p class="hint">Elige qué mandar. El enlace de un archivo lo abre cualquiera, sin entrar al cronograma.</p>
      <div class="vlist compartir">${cosas.map((c, i) => `<button class="vrow" data-act="comp-uno" data-i="${i}" data-id="${esc(p.id)}">
        <span class="compic">${ic(c.icono, 17)}</span>
        <span><b>${esc(c.que)}</b><small>${esc(c.det)}</small></span>
        ${ic('share', 16)}</button>`).join('')}</div>
    </div>`, true);
  COMPARTIR = { id: p.id, cosas };
}
let COMPARTIR = null;


/* ---------- exportar: la pieza lista para llegar y publicar ----------
   Lo que hace falta para ir a Instagram y publicarla: las láminas finales en el
   orden en que se ven —numeradas 01, 02…, así no hay dudas al subirlas— y el
   texto listo para pegar. El material de apoyo no va: eso es para trabajar. */
let EXP = null;
const expPieza = () => EXP && ((ED && ED.d && ED.d.id === EXP.id) ? ED.d : S.db.posts.find((x) => x.id === EXP.id));
// Lo que de verdad se sube a la red: fotos y videos, sin el material de apoyo
const expMedios = (p) => laminas(p).filter(esMedia);
/* Instagram no acepta WebP, y al subir las fotos se guardan justamente en WebP porque
   pesa la mitad. Así que lo que sale por “Para publicar” se convierte a PNG: se vuelve
   a escribir la misma imagen en otro formato, sin volver a comprimirla, así que no
   pierde nada más de lo que ya traía. Lo que ya es JPG o PNG sale tal cual. */
const IG_OK = ['jpg', 'jpeg', 'png'];
const hayQueConvertir = (f) => isImg(f) && !IG_OK.includes(extOf(f));
// Cómo se llama al bajarlo: primero el número, que es el orden del carrusel
function nombreExport(f, i, total) {
  const info = splitName(f.name);
  const ext = hayQueConvertir(f) ? 'png' : info.ext;
  return `${total > 1 ? pad(i + 1) + '-' : ''}${info.base || 'archivo'}${ext ? '.' + ext : ''}`;
}
/* El archivo listo para publicar: el mismo de siempre, o su copia en PNG si venía en
   un formato que Instagram no traga. Devuelve algo que fetchFile() sabe leer. */
async function archivoPublicable(f, i, total) {
  const nombre = nombreExport(f, i, total);
  if (!hayQueConvertir(f)) return Object.assign({}, f, { name: nombre });
  try {
    const png = await comoPng(await fetchFile(f));
    if (png && png.size) return { id: f.id, name: nombre, blob: png, size: png.size, type: 'image/png' };
  } catch (e) { console.warn('no se pudo pasar a PNG', f.name, e); }
  // si el navegador no pudo convertirla, va tal cual con su nombre de siempre
  const info = splitName(f.name);
  return Object.assign({}, f, { name: `${total > 1 ? pad(i + 1) + '-' : ''}${info.base || 'archivo'}${info.ext ? '.' + info.ext : ''}` });
}
function palabraLamina(p, n) {
  if (p.format === 'carrusel') return n === 1 ? 'lámina' : 'láminas';
  if (p.format === 'reel' || p.format === 'video') return n === 1 ? 'video' : 'videos';
  if (p.format === 'story') return n === 1 ? 'historia' : 'historias';
  return n === 1 ? 'archivo' : 'archivos';
}
const LIMITE_TEXTO = 2200, LIMITE_TAGS = 30, LIMITE_LAMINAS = 20;   // lo que aguanta Instagram
const cuentaTags = (s) => (String(s || '').match(/#[^\s#]+/g) || []).length;

/* Guardar en la galería. En el iPhone, bajar un archivo desde Safari lo deja en
   Archivos, y Instagram sube desde Fotos: la única vía para que llegue al carrete
   es el menú de compartir del teléfono, donde sale “Guardar imagen”. Así que esa
   es la acción principal, y los archivos se dejan leídos de antemano porque iOS
   no deja abrir ese menú si se piden después de tocar el botón. */
const galeriaLista = () => !!(EXP && EXP.files && EXP.files.length);
const esApple = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.platform || '') && navigator.maxTouchPoints > 1);
/* En el computador no hay carrete: “compartir” abre AirDrop / Mensajes / Agregar a
   Fotos y no deja el archivo en el disco. Así que ahí la acción principal es
   descargar de toda la vida, y compartir queda al lado. */
const esTelefono = () => /iphone|ipad|ipod|android/i.test(navigator.userAgent)
  || (navigator.maxTouchPoints > 1 && /mac/i.test(navigator.platform || ''));
const dondeQueda = () => esTelefono() ? 'en los archivos del teléfono' : 'en la carpeta de descargas del computador';
// Cómo se llama en el menú del teléfono lo que hay que tocar
function opcionGuardar(medios) {
  const total = medios.length;
  if (!esApple()) return '<b>Guardar</b> o <b>Fotos</b>';
  if (medios.every(isVideo)) return total > 1 ? `<b>Guardar ${total} videos</b>` : '<b>Guardar video</b>';
  if (medios.every(isImg)) return total > 1 ? `<b>Guardar ${total} imágenes</b>` : '<b>Guardar imagen</b>';
  return '<b>Guardar en Fotos</b>';
}
function galeriaHintHtml(medios) {
  const total = medios.length, varios = total > 1;
  if (!esTelefono()) {
    return galeriaLista()
      ? `<p class="hint">${ic('download', 14)} <b>Bajar</b> guarda ${varios ? 'los archivos' : 'el archivo'} ${dondeQueda()}, como cualquier descarga. <b>Compartir</b> abre el menú del computador (AirDrop, Mensajes, Agregar a Fotos): sirve para pasár${varios ? 'selas' : 'sela'} al teléfono, no para guardar${varios ? 'las' : 'la'} aquí.</p>`
      : '';
  }
  if (!galeriaLista()) {
    return EXP && EXP.preparando ? '<p class="hint">Preparando la galería…</p>'
      : `<p class="hint">${ic('alert', 14)} Este navegador no deja guardar en la galería desde aquí. Baja ${varios ? 'los archivos' : 'el archivo'}${esApple() ? ` y pása${varios ? 'los' : 'lo'} a Fotos desde Archivos, o abre el cronograma en Safari` : ''}.</p>`;
  }
  return `<p class="hint">${ic('image', 14)} <b>Guardar en la galería</b> abre el menú del teléfono: elige ${opcionGuardar(medios)} y ${varios ? 'quedan' : 'queda'} en Fotos, que es de donde sube Instagram. En ese mismo menú está Instagram, para mandar${varios ? 'las' : 'la'} directo. <b>Bajar</b> no sirve para eso: deja ${varios ? 'los archivos' : 'el archivo'} en la carpeta Archivos del teléfono, no en Fotos.</p>`;
}

function exportarPieza(id) {
  if (!esAdmin()) return;
  const p = (ED && ED.d && ED.d.id === id) ? ED.d : S.db.posts.find((x) => x.id === id);
  if (!p) return;
  EXP = { id: p.id, files: null, preparando: false, desdeEditor: !!(ED && ED.d && ED.d.id === id) };
  renderExport();
  prepararCompartir(p);
}
/* El menú de compartir del teléfono necesita los archivos ya leídos: si se piden
   después de tocar el botón, iOS no lo deja abrir. Así que se van juntando desde
   que se abre la hoja y el botón aparece recién cuando están listos. */
async function prepararCompartir(p) {
  const medios = expMedios(p);
  if (!navigator.canShare || !medios.length || medios.length > 12) return;
  if (medios.reduce((a, f) => a + (f.size || 0), 0) > 60 * 1024 * 1024) return;   // muy pesado: queda el zip
  if (EXP) { EXP.preparando = true; renderExport(); }
  try {
    const files = [];
    for (let i = 0; i < medios.length; i++) {
      const listo = await archivoPublicable(medios[i], i, medios.length);
      const b = await fetchFile(listo);
      files.push(new File([b], listo.name, { type: b.type || listo.type || 'application/octet-stream' }));
    }
    if (!navigator.canShare({ files })) return;
    if (EXP && EXP.id === p.id) { EXP.files = files; }
  } catch (e) { /* si no se pudieron leer, queda la descarga */ }
  finally { if (EXP && EXP.id === p.id) { EXP.preparando = false; renderExport(); } }
}

function renderExport() {
  const p = expPieza(); if (!p) return;
  const medios = expMedios(p), total = medios.length;
  const apoyo = apoyoDe(p), otros = laminas(p).filter((f) => !esMedia(f));
  const texto = textoPublicacion(p), copy = (p.caption || '').trim(), tags = (p.hashtags || '').trim();
  const nTags = cuentaTags(tags), peso = medios.reduce((a, f) => a + (f.size || 0), 0);
  const palabra = palabraLamina(p, total);
  const avisos = [];
  if (!texto) avisos.push('Esta pieza todavía no tiene copy ni hashtags.');
  if (texto.length > LIMITE_TEXTO) avisos.push(`El texto tiene ${texto.length} caracteres y en Instagram caben ${LIMITE_TEXTO}.`);
  if (nTags > LIMITE_TAGS) avisos.push(`Son ${nTags} hashtags: Instagram acepta hasta ${LIMITE_TAGS}.`);
  if (total > LIMITE_LAMINAS) avisos.push(`Son ${total} ${palabra} y en un carrusel entran ${LIMITE_LAMINAS}.`);
  const sc = $('#pb') ? $('#pb').scrollTop : 0;
  openSheet(`<div class="ph">${EXP.desdeEditor
      ? `<button class="iconbtn" data-act="exp-volver" aria-label="Volver a la pieza" title="Volver a la pieza">${ic('left', 22)}</button>`
      : `<button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button>`}
      <h2>Para publicar</h2><span style="width:40px"></span></div>
    <div class="pb">
      <p class="hint" style="margin-top:0"><b>${esc(p.title)}</b><br>${esc([p.platforms.map((x) => platOf(x).name).join(', '), formatName(p.format), p.date ? 'sale el ' + fmtShort(p.date) + (p.time ? ' · ' + p.time : '') : 'sin fecha'].filter(Boolean).join(' · '))}</p>
      ${avisos.length ? `<div class="avisobar mal">${ic('alert', 18)}<span>${avisos.map(esc).join('<br>')}</span></div>` : ''}

      <label class="lbl">El texto <small>${texto.length} caracteres${nTags ? ` · ${nTags} hashtag${nTags === 1 ? '' : 's'}` : ''}</small></label>
      ${texto ? `<textarea class="area" id="exp-texto" readonly style="min-height:130px">${esc(texto)}</textarea>
      <div class="chips">
        <button class="chip" data-act="exp-copiar" data-v="todo">${ic('copy', 14)} Copiar todo</button>
        ${copy && tags ? `<button class="chip" data-act="exp-copiar" data-v="copy">Solo el copy</button>
        <button class="chip" data-act="exp-copiar" data-v="tags">Solo los hashtags</button>` : ''}
      </div>` : '<p class="hint">Ponle el copy en la pieza y aparece aquí listo para copiar.</p>'}

      <label class="lbl">${cap(palabra)} <small>${total ? 'en el orden en que se publican' : 'todavía no hay'}</small></label>
      ${total ? `<div class="expfotos">${medios.map((f, i) => `<div class="expfoto">
          <button class="expthumb" data-act="exp-ver" data-f="${esc(f.id)}" aria-label="Ver ${esc(f.name)}" title="${esc(nombreExport(f, i, total))}">${miniArchivo(f)}${total > 1 ? `<i class="expn">${pad(i + 1)}</i>` : ''}</button>
          <div class="expacts">
            ${galeriaLista() && esTelefono() ? `<button class="expact" data-act="exp-galeria" data-f="${esc(f.id)}">${ic('image', 13)} Galería</button>` : ''}
            <button class="expact" data-act="exp-una" data-f="${esc(f.id)}" title="${esc(prettySize(f.size) || '')}">${ic('download', 13)} Bajar</button>
            ${galeriaLista() && !esTelefono() ? `<button class="expact solo" data-act="exp-galeria" data-f="${esc(f.id)}" title="Compartir: AirDrop, Mensajes, Agregar a Fotos" aria-label="Compartir ${esc(f.name)}">${ic('share', 14)}</button>` : ''}
          </div></div>`).join('')}</div>
        ${medios.some(hayQueConvertir) ? `<p class="hint">${ic('image', 14)} Las fotos salen en <b>PNG</b>: en el cronograma se guardan en WebP, que pesa la mitad pero Instagram no acepta.</p>` : ''}
        ${galeriaHintHtml(medios)}
        <p class="hint">${total > 1 ? `Bajar las deja numeradas (01, 02…) ${dondeQueda()}, para no perder el orden` : `Bajar lo deja ${dondeQueda()}`}${texto ? ', y el zip trae además el texto en <b>texto.txt</b>' : ''}. Tocando la miniatura se ve en grande.</p>`
      : `<p class="hint">Sube las fotos o el video a la pieza y aquí quedan listos para publicar.</p>`}

      ${otros.length ? `<p class="hint">${ic('alert', 14)} ${otros.length} archivo${otros.length === 1 ? '' : 's'} de la pieza no ${otros.length === 1 ? 'es' : 'son'} foto ni video (${esc(otros.map((f) => f.name).join(', '))}): no ${otros.length === 1 ? 'va' : 'van'} en lo que se publica.</p>` : ''}
      ${apoyo.length ? `<p class="hint">${apoyo.length} de material de apoyo ${apoyo.length === 1 ? 'queda' : 'quedan'} fuera, como corresponde.</p>` : ''}
      ${total ? `<p class="hint">${total} ${palabra}${peso ? ' · ' + prettySize(peso) : ''}</p>` : ''}
    </div>
    <div class="pf">
      ${!total ? `<button class="btn" data-act="exp-copiar" data-v="todo"${texto ? '' : ' disabled'}>${ic('copy', 17)} Copiar el texto</button>`
        : galeriaLista() && esTelefono() ? `<button class="btn ghost" data-act="exp-zip" aria-label="Descargar" title="${total > 1 || texto ? 'Descargar todo en un zip' : 'Descargar'}">${ic('download', 17)}</button>
          <button class="btn" data-act="exp-galeria">${ic('image', 17)} Guardar ${total > 1 ? `las ${total}` : ''} en la galería</button>`
        : galeriaLista() ? `<button class="btn ghost" data-act="exp-galeria" aria-label="Compartir" title="Compartir: AirDrop, Mensajes, Agregar a Fotos">${ic('share', 17)}</button>
          <button class="btn" data-act="exp-zip">${ic('download', 17)} ${total > 1 || texto ? 'Descargar todo' : 'Descargar'}</button>`
        : EXP.preparando && esTelefono() ? `<button class="btn ghost" disabled>${ic('image', 17)} Preparando la galería…</button>
          <button class="btn" data-act="exp-zip">${ic('download', 17)} ${total > 1 || texto ? 'Descargar todo' : 'Descargar'}</button>`
        : `<button class="btn" data-act="exp-zip">${ic('download', 17)} ${total > 1 || texto ? 'Descargar todo' : 'Descargar'}</button>`}
    </div>`, true);
  if ($('#pb')) $('#pb').scrollTop = sc;
}
// Lo que se pega en Instagram: el copy y, debajo, los hashtags
function textoPublicacion(p) {
  const copy = (p.caption || '').trim(), tags = (p.hashtags || '').trim();
  return copy && tags ? `${copy}\n\n${tags}` : (copy || tags);
}
// “Cómo decía antes”: las versiones anteriores de un texto, con quién lo cambió y cuándo
function historialTextoHtml(d, campo) {
  const vs = (d.versionesTexto || []).filter((v) => v.campo === campo);
  if (!vs.length) return '';
  const abierto = ED.verTexto === campo;
  return `<div class="verstexto">
    <button class="lnk" data-act="ed-vertexto" data-campo="${esc(campo)}">${abierto ? 'Ocultar' : 'Cómo decía antes'} (${vs.length})</button>
    ${abierto ? `<div class="cmvers">${vs.slice().reverse().map((v) => `<div>
      <small>Hasta ${esc(ago(v.hasta))}${v.by ? ' · lo cambió ' + esc(person(v.by).name) : ''}</small>
      ${v.text ? mentionHtml(v.text) : '<p><i>(estaba vacío)</i></p>'}
      ${store.canWrite ? `<button class="lnk" data-act="ed-recuperar" data-id="${esc(v.id)}">Volver a este</button>` : ''}
    </div>`).join('')}</div>` : ''}
  </div>`;
}
function syncDraft() {
  if (!ED || !$('#e-title')) return;
  const g = (i) => document.getElementById(i), d = ED.d;
  const val = (i) => { const e = g(i); return e ? e.value : ''; };
  d.title = g('e-title').value;
  if (g('e-date')) { d.date = val('e-date'); d.time = val('e-time'); }
  if (g('e-inicio')) d.inicio = val('e-inicio');
  if (!d.date || (d.inicio && d.inicio > d.date)) d.inicio = d.date ? d.inicio && d.inicio > d.date ? d.date : d.inicio : '';
  if (g('e-format')) d.format = val('e-format') || d.format;
  if (g('e-status')) d.status = val('e-status') || d.status;
  if (g('e-prio')) d.priority = val('e-prio') === 'alta' ? 'alta' : 'normal';
  if (g('e-plat')) {
    const v = val('e-plat');
    if (v === '__varias') ED.multiPlat = true;
    else { d.platforms = v ? [v] : []; ED.multiPlat = false; }
  }
  d.caption = g('e-caption').value;
  if (g('e-guion')) d.guion = g('e-guion').value;
  if (g('e-spotify')) d.spotify = g('e-spotify').value.trim();
  if (g('e-notes')) d.notes = g('e-notes').value;
  if (g('e-camp')) d.campaign = g('e-camp').value;
  ED.comment = g('e-comment') ? g('e-comment').value : '';
  if (g('e-llabel')) ED.newLink = { label: g('e-llabel').value, url: g('e-lurl').value };
  if (g('e-newck')) ED.newCheck = g('e-newck').value;
  $$('#pb input.ckt').forEach((i) => { const it = d.checklist.find((c) => c.id === i.dataset.ck); if (it) it.text = i.value; });
  if (tablaValida(d.guionTabla)) {
    $$('#pb .gcel').forEach((c) => {
      const f = +c.dataset.f, col = +c.dataset.c;
      if (f < 0) { if (d.guionTabla.cols[col] != null) d.guionTabla.cols[col] = c.value; }
      else if (d.guionTabla.filas[f]) d.guionTabla.filas[f][col] = c.value;
    });
    // la tabla y el guión de voz quedan iguales: manda lo último que se tocó
    const deTexto = !!ED.guionMano;
    sincronizarGuion(d, deTexto);
    repintarVoz(d, deTexto);
    ED.guionMano = false;
  }
}
const mentionHtml = (t) => esc(t).replace(new RegExp('@(' + P.map((x) => x.name).join('|') + ')', 'gi'), '<span class="mention">@$1</span>').replace(/\n/g, '<br>');
function normUrl(u) {
  u = (u || '').trim(); if (!u) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
  return /^https?:\/\//i.test(u) ? u : '';
}

function bloqueLleno(k) {
  const d = ED && ED.d; if (!d) return false;
  if (k === 'inicio') return !!d.inicio;
  if (k === 'guion') return !!(d.guion || '').trim();
  if (k === 'estructura') return tablaValida(d.guionTabla);
  if (k === 'spotify') return !!spotifyDatos(d.spotify);
  if (k === 'interactivo') return !!(artefactosDe(d).length || (ED && ED.art));
  if (k === 'marca') return !!marcaDe(d).length;
  if (k === 'enlaces') return !!linksVisibles(d).length;
  if (k === 'checklist') return !!d.checklist.length;
  if (k === 'campana') return !!(d.campaign || '').trim();
  if (k === 'notas') return !!(d.notes || '').trim();
  return false;
}
// ¿La pieza va a varias plataformas? Entonces el menú muestra “Varias…” y salen los chips
const variasPlat = (d) => d.platforms.length > 1 || !!(ED && ED.multiPlat);
/* Lo que no se usa casi nunca (guión, interactivo, enlaces, checklist, campaña, notas)
   vive plegado en una línea; si tiene algo adentro se abre solo. */
function bloque(k, titulo, lleno, resumen, cuerpo) {
  const abierto = (k in ED.abre) ? ED.abre[k] : lleno;
  return `<div class="bloque${abierto ? ' on' : ''}${lleno ? ' lleno' : ''}">
    <button class="bloqueh" data-act="ed-bloque" data-k="${esc(k)}">${ic(abierto ? 'down' : 'right', 15)}<b>${esc(titulo)}</b>${resumen ? `<small>${esc(resumen)}</small>` : ''}${abierto || lleno ? '' : '<i>+</i>'}</button>
    ${abierto ? `<div class="bloquec">${cuerpo()}</div>` : ''}</div>`;
}
/* El globo que lleva cada archivo: dice cuántos comentarios hablan de él y, al tocarlo,
   deja el comentario apuntado a esa foto. Así se comenta foto por foto y no «la pieza». */
function comentarFotoBtn(d, f, alto) {
  const n = comentariosDeArchivo(d.id, f.id).length;
  const t = n ? `${n} comentario${n === 1 ? '' : 's'} de este archivo` : 'Comentar este archivo';
  return `<button class="cmfile${n ? ' hay' : ''}${alto ? ' alto' : ''}" data-act="ed-comfoto" data-id="${esc(f.id)}" aria-label="${esc(t)}" title="${esc(t)}">${ic('msg', 13)}${n ? `<i>${n}</i>` : ''}</button>`;
}
/* Los archivos como los ve quien no administra: igual que los ve Javi —en el orden en que
   se publican, y el material de apoyo aparte— pero sin mover, sacar ni borrar nada. */
function fichasSoloVerHtml(d, files, conNumero) {
  return `<div class="files${conNumero ? '' : ' apoyos'}">${files.map((f, i) => `<div class="file" data-act="ed-view" data-id="${esc(f.id)}" title="${esc(f.name)}">
    ${esMedia(f) ? miniMedia(f) : `<span class="fileico">${ic(esAudio(f) ? 'music' : 'paperclip', 24)}<span>${esc(splitName(f.name).label || f.name)}</span></span>`}
    ${conNumero && files.length > 1 ? `<i class="ntag num">${i + 1}</i>` : ''}
    ${comentarFotoBtn(d, f, false)}</div>`).join('')}</div>`;
}
/* Lo que ve del contenido quien no administra: lo que se publica —el carrusel y sus
   láminas numeradas, en el orden en que salen— y debajo el material de apoyo. */
function entregaSoloVerHtml(d) {
  if (!(d.files || []).length) return '';
  const lam = laminas(d), apo = apoyoDe(d);
  return `${lam.length ? `<label class="lbl">Lo que se publica <small>${lam.length} ${lam.length === 1 ? 'archivo' : 'archivos'}, en este orden</small></label>
    ${carruselHtml(lam, 'ed-' + d.id)}
    ${fichasSoloVerHtml(d, lam, true)}
    <p class="hint">El número es el orden en que se ven al publicar. Tócala para verla en grande, o el globo para comentar <b>esa</b> foto.</p>` : ''}
  ${apo.length ? `<label class="lbl apoyolbl">Material de apoyo <small>no va en el carrusel</small></label>
    ${fichasSoloVerHtml(d, apo, false)}
    <p class="hint">Referencias para trabajar —una captura, un render, lo que mandó el cliente—: no se publican. También se pueden comentar una por una.</p>` : ''}`;
}
/* Cuántos comentarios se ven de entrada y desde cuántos se empiezan a plegar los viejos. */
const COM_VISIBLES = 5, COM_PLEGAR = 8;
function renderEditor() {
  if (!ED || !sheetOpen) return;
  const { d, old } = ED, sc = $('#pb') ? $('#pb').scrollTop : 0;
  ED.abre = ED.abre || {};
  const todosCom = old ? S.db.comments.filter((c) => c.postId === d.id).sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)) : [];
  /* Comentar foto por foto: cuando hay una foto elegida, la lista muestra solo lo que
     se dijo de ESE archivo, y el comentario que se escriba sale apuntado a ella. */
  const comFoco = ED.comFoto ? archivoDeComentario(ED.comFoto, d) : null;
  const deLaFoto = comFoco ? todosCom.filter((c) => (c.fileIds || []).includes(comFoco.id)) : todosCom;
  /* Con hartos comentarios los más viejos quedan plegados: los nuevos están al final,
     así que se llega a ellos sin tener que pasar por toda la conversación. */
  const comOcultos = (!ED.verComAntiguos && deLaFoto.length > COM_PLEGAR) ? deLaFoto.length - COM_VISIBLES : 0;
  const comments = comOcultos ? deLaFoto.slice(comOcultos) : deLaFoto;
  const acts = old ? S.db.activity.filter((a) => a.postId === d.id).sort(descBy('createdAt')).slice(0, 15) : [];
  const camps = [...new Set(S.db.posts.map((p) => p.campaign).filter(Boolean))];
  const st = statusOf(d.status);
  const html = `
  <div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2${old && d.title ? ` title="${esc(d.title)}"` : ''}>${old ? esc(d.title || 'Editar pieza') : 'Nueva pieza'}</h2>
    ${old ? `<div class="phacts">${old && store.canWrite && P.length > 1 && ajuste('zumbido') ? `<button class="iconbtn zumb" data-act="zum-abrir" aria-label="Mandar un zumbido" title="Zumbido: aviso urgente">${ic('zap')}</button>` : ''}${(() => { const on = recibeAvisos(S.me.id, old); return `<button class="iconbtn avisos${on ? ' on' : ''}" data-act="ed-avisos" aria-label="${on ? 'Silenciar avisos de esta pieza' : 'Activar avisos de esta pieza'}" title="${on ? 'Recibes avisos de esta pieza' : 'Avisos de esta pieza apagados'}">${ic(on ? 'bell' : 'bellOff')}</button>`; })()}<button class="iconbtn danger" data-act="ed-delete" aria-label="Eliminar">${ic('trash')}</button></div>` : '<span style="width:40px"></span>'}</div>
  <div class="pb" id="pb">
    <input id="e-title" class="title-in" placeholder="Título de la pieza" value="${esc(d.title)}" autocomplete="off">
    ${historialTextoHtml(d, 'title')}

    <div class="row2">
      <div><label class="lbl">Estado</label>
        <select class="sel estsel" id="e-status" style="--c:${st.color}">${STATUSES.map((s) => `<option value="${s.id}"${d.status === s.id ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
      <div><label class="lbl">Etiquetar <small>les llega aviso</small></label>
        <div class="chips gente">${P.map((x) => `<button class="person${d.assignees.includes(x.id) ? ' on' : ''}" style="--c:${x.color}" data-act="ed-person" data-v="${x.id}" title="${esc(x.name)}" aria-label="${esc(x.name)}">${av(x.id)}</button>`).join('')}</div></div>
    </div>
    ${old ? `<div class="stage" style="--c:${st.color}"><i></i>${esc(statusOf(old.status).name)} desde ${ago(old.statusChangedAt || old.createdAt)}${isStalled(old) ? ' · <b class="stuck">estancada</b>' : ''}</div>` : ''}
    ${old ? vistoArribaHtml(old) : ''}
    ${old && archivada(old) ? `<div class="archbox">${ic('archive', 17)}<span><b>Guardada en el archivo</b>${archivadaDesde(old) ? ` desde ${esc(ago(archivadaDesde(old)))}` : ''}. Ya está publicada: no sale en Piezas ni en el calendario, pero sigue entera en el Feed y en Entregas.</span>${store.canWrite ? `<button class="btn sm" data-act="ed-desarchivar">Sacar del archivo</button>` : ''}</div>` : ''}

    <label class="lbl">Cuándo se publica${d.date ? '' : ' <small>sin fecha límite</small>'}</label>
    ${d.date ? `<div class="row2"><input class="field" id="e-date" type="date" value="${esc(d.date)}"><input class="field" id="e-time" type="time" value="${esc(d.time || '')}"></div>` : ''}
    <div class="chips">
      <button class="chip${d.date ? '' : ' on'}" data-act="ed-sinfecha">${ic('check', 15)} Sin fecha límite</button>
      ${d.date ? `<button class="chip${d.inicio ? ' on' : ''}" data-act="ed-bloque" data-k="inicio">${ic('chart', 14)} ${d.inicio ? 'Empieza el ' + esc(fmtShort(d.inicio)) : 'Se trabaja desde…'}</button>` : ''}
    </div>
    ${d.date && (ED.abre.inicio || d.inicio) ? `<input class="field" id="e-inicio" type="date" value="${esc(d.inicio || '')}" max="${esc(d.date)}">
      <p class="hint">Donde empieza su barra en la carta Gantt. Vacío, se calcula solo.</p>` : ''}

    <div class="row3">
      <div><label class="lbl">Plataforma</label>
        <select class="sel" id="e-plat">
          <option value=""${!d.platforms.length ? ' selected' : ''}>—</option>
          ${PLATFORMS.map((p) => `<option value="${p.id}"${d.platforms.length === 1 && d.platforms[0] === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}
          <option value="__varias"${variasPlat(d) ? ' selected' : ''}>Varias…</option>
        </select></div>
      <div><label class="lbl">Formato</label>
        <select class="sel" id="e-format">${FORMATS.map((f) => `<option value="${f.id}"${d.format === f.id ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</select></div>
      <div><label class="lbl">Prioridad</label>
        <select class="sel" id="e-prio"><option value="normal"${d.priority !== 'alta' ? ' selected' : ''}>Normal</option><option value="alta"${d.priority === 'alta' ? ' selected' : ''}>Alta</option></select></div>
    </div>
    ${variasPlat(d) ? `<div class="chips">${PLATFORMS.map((p) => `<button class="chip${d.platforms.includes(p.id) ? ' on' : ''}" style="--c:${p.color}" data-act="ed-plat" data-v="${p.id}">${esc(p.name)}</button>`).join('')}</div>` : ''}

    <label class="lbl">Copy / texto <small id="e-count">${d.caption.length} caracteres</small>
      <span class="lblacts"><button class="lnk" data-act="ed-sel-copy">Seleccionar todo</button><button class="lnk" data-act="ed-copiar-copy">${ic('copy', 13)} Copiar</button></span></label>
    <textarea class="area" id="e-caption" placeholder="Texto de la publicación…">${esc(d.caption)}</textarea>
    ${historialTextoHtml(d, 'caption')}
    ${old && esAdmin() && store.canWrite ? `<div class="avisobar" id="aviso-texto"${textosCambiados(old, d).length ? '' : ' hidden'}>${ic('send', 18)}<span>Cambiaste el texto de la pieza. ¿Les avisas para que lo revisen?</span><button class="btn sm" data-act="aviso-abrir">Avisar</button></div>` : ''}

    ${!esAdmin() ? entregaSoloVerHtml(d) : `
    <label class="lbl">Archivos <small>fotos, videos, audios, PDF… cualquier archivo</small></label>
    ${(ED.fallos || []).length ? `<div class="avisobar mal">${ic('alert', 18)}
      <span><b>${ED.fallos.length} archivo${ED.fallos.length === 1 ? ' no se subió' : 's no se subieron'}</b><br>${ED.fallos.map((x) => `${esc(x.nombre)} · ${esc(x.motivo)}`).join('<br>')}
        ${ED.fallos.some((x) => x.porTamano) ? `<br><br><b>Qué hacer con un video muy pesado:</b><br>
        · Mándatelo por WhatsApp y sube la copia que llega: queda en unos 15 MB y se ve bien.<br>
        · O expórtalo de nuevo bajo ${esc(prettySize(LIMITE_SUBIDA))} (1080p basta para Instagram).<br>
        · O déjalo en Drive y pega el enlace en <b>Enlaces</b>, acá abajo.` : ''}</span>
      ${store.caducada && esAdmin() ? `<button class="btn sm" data-act="llave-nueva">Cambiar la llave</button>` : ''}
      <button class="btn sm" data-act="ed-reintentar">Reintentar</button>
      <button class="iconbtn" data-act="ed-fallo-ok" aria-label="Entendido">${ic('x', 16)}</button></div>` : ''}
    ${ED.subidos && !ED.uploading ? `<div class="avisobar">${ic('send', 18)}<span>Subiste ${ED.subidos} archivo${ED.subidos === 1 ? '' : 's'}. ¿Les avisas para que lo revisen?</span><button class="btn sm" data-act="aviso-abrir">Avisar</button></div>` : ''}
    ${(() => {
      // Primero lo último (la versión más nueva de cada archivo); lo anterior queda detrás de "Ver más"
      const todosEd = archivosEditor(d);
      const apoyo = todosEd.recientes.filter(esApoyo);
      const recientes = todosEd.recientes.filter((f) => !esApoyo(f));
      const anteriores = todosEd.anteriores, aMano = todosEd.aMano;
      const puedeOrdenar = store.canWrite && recientes.length > 1;
      const tile = (f, i, arr) => `<div class="file${puedeOrdenar ? ' ord' : ''}" data-act="ed-view" data-id="${esc(f.id)}" title="${esc(f.name)}">${esMedia(f) ? miniMedia(f)
        : `<span class="fileico">${ic(esAudio(f) ? 'music' : 'paperclip', 24)}<span>${esc(f.name)}</span></span>`}
        ${(f.version || splitName(f.name).version) > 1 ? `<i class="vtag">v${f.version || splitName(f.name).version}</i>` : ''}
        ${puedeOrdenar && !esApoyo(f) ? `<i class="ntag num">${i + 1}</i>` : ''}
        ${comentarFotoBtn(d, f, store.canWrite)}
        ${store.canWrite ? `<span class="mover">
          ${puedeOrdenar && !esApoyo(f) ? `<button class="mv" data-act="ed-mover" data-id="${esc(f.id)}" data-d="-1"${i === 0 ? ' disabled' : ''} aria-label="Moverlo antes" title="Moverlo antes">${ic('left', 14)}</button>
          <button class="mv" data-act="ed-mover" data-id="${esc(f.id)}" data-d="1"${i === arr.length - 1 ? ' disabled' : ''} aria-label="Moverlo después" title="Moverlo después">${ic('right', 14)}</button>` : ''}
          <button class="mv apoyo${esApoyo(f) ? ' on' : ''}" data-act="ed-apoyo" data-id="${esc(f.id)}" aria-label="${esApoyo(f) ? 'Ponerlo en el carrusel' : 'Sacarlo del carrusel'}" title="${esApoyo(f) ? 'Ponerlo en el carrusel' : 'No va en el carrusel: es material de apoyo'}">${ic(esApoyo(f) ? 'image' : 'eye', 13)}</button>
        </span>` : ''}
        <button class="x" data-act="ed-rmfile" data-id="${esc(f.id)}" aria-label="Quitar">${ic('x', 14)}</button></div>`;
      return `${puedeOrdenar ? `<p class="hint ordhint"><b>El número es el orden en que se ven</b>: así se publica el carrusel y así sale en el Feed. Muévelos con las flechas, y con ${ic('eye', 12)} sacas del carrusel lo que sea material de apoyo.</p>
        <div class="gridbtn dos ordacts">
          <button class="chip" data-act="ed-orden-nombre">${ic('list', 14)} Ordenar por nombre</button>
          <button class="chip" data-act="ed-orden-auto"${aMano ? '' : ' disabled'}>${ic('refresh', 14)} Orden de subida</button>
        </div>` : ''}
      <div class="files">${recientes.map(tile).join('')}
        <label class="addfile">${ic('plus', 24)}${ED.uploading ? 'Subiendo…' : 'Subir'}<input id="e-file" type="file" multiple></label></div>
        ${apoyo.length ? `<label class="lbl apoyolbl">Material de apoyo <small>no va en el carrusel</small></label>
        <div class="files apoyos">${apoyo.map((f, i, arr) => tile(f, i, arr)).join('')}</div>` : ''}
        ${anteriores.length ? `<button class="vermas" data-act="ed-vermas">${ED.verAnteriores ? 'Ocultar' : 'Ver más'} · ${anteriores.length} archivo${anteriores.length === 1 ? '' : 's'} anterior${anteriores.length === 1 ? '' : 'es'} ${ic(ED.verAnteriores ? 'left' : 'right', 14)}</button>
        ${ED.verAnteriores ? `<div class="files anteriores">${anteriores.map(tile).join('')}</div>` : ''}` : ''}`;
    })()}`}

    ${colaHtml(ED.cola)}
    ${ED.comprimiendo ? `<div class="avisobar"><span id="comprimiendo">Comprimiendo “${esc(ED.comprimiendo.nombre)}”… ${Math.round((ED.comprimiendo.pct || 0) * 100)}%</span></div>` : ''}

    ${publicadoHtml(d)}
    ${old && esAdmin() ? `<button class="btn ghost block" data-act="exp-open" data-id="${esc(d.id)}" style="margin-top:14px">${ic('download', 17)} Para publicar: bajar los archivos y copiar el texto</button>` : ''}

    ${bloque('estructura', 'Estructura', tablaValida(d.guionTabla),
      tablaValida(d.guionTabla) ? `${d.guionTabla.filas.length} fila${d.guionTabla.filas.length === 1 ? '' : 's'} · ${d.guionTabla.cols.length} columnas${(d.guionNotas || []).length ? ` · ${(d.guionNotas || []).length} comentario${(d.guionNotas || []).length === 1 ? '' : 's'}` : ''}` : '', () =>
      (tablaValida(d.guionTabla)
        ? `${tablaEditorHtml(d.guionTabla, d)}
           <p class="hint">Cada fila es un momento del contenido. El botón ${ic('msg', 12)} deja un comentario en esa fila <b>sin cambiar lo que dice</b>.${sinVoz(d) ? ' En un carrusel cada fila es una lámina: no lleva voz en off.' : ' La columna marcada como <b>voz en off</b> es la que arma el guión de más abajo.'}</p>`
        : `<textarea class="area" id="e-estructura" style="min-height:92px" placeholder="Pega aquí la tabla (Word, Google Docs, Sheets, Notion, Claude)…"></textarea>
           <p class="hint">${sinVoz(d) ? 'Pega aquí la tabla de las láminas: se guarda como tabla de verdad, con sus columnas.' : 'Pega la tabla de tu guión aquí: se guarda como tabla de verdad, con sus columnas. Una de ellas —la de la voz— arma sola el guión de voz en off.'}</p>`))}

    ${sinVoz(d) ? '' : bloque('guion', 'Guión / voz en off', !!textoVoz(d.guion),
      textoVoz(d.guion) ? `${textoVoz(d.guion).split(/\s+/).length} palabras` : '', () => `
      ${tablaValida(d.guionTabla) && colVoz(d.guionTabla) >= 0 ? `<p class="hint hintvoz">${ic('refresh', 13)} Es la columna <b>${esc(d.guionTabla.cols[colVoz(d.guionTabla)] || '')}</b> de la Estructura, <b>una fila por párrafo</b>. Lo que cambies acá vuelve a la tabla, y al revés. La <b>raya</b> marca una fila sin voz; al copiar no se va.</p>` : ''}
      <div class="lblacts solo"><button class="lnk" data-act="ed-sel-guion">Seleccionar todo</button><button class="lnk" data-act="ed-copiar-guion">${ic('copy', 13)} Copiar para la voz IA</button></div>
      <textarea class="area" id="e-guion" style="min-height:120px" placeholder="Lo que se dice en el video, locución, subtítulos…">${esc(d.guion || '')}</textarea>
      ${historialTextoHtml(d, 'guion')}`)}

    ${bloque('spotify', 'Canción', !!spotifyDatos(d.spotify), (() => { const s = spotifyDatos(d.spotify); return s ? SPOTI_NOMBRE[s.tipo] : 'Spotify'; })(), () => `
      <input class="field" id="e-spotify" inputmode="url" placeholder="Pega el enlace de Spotify…" value="${esc(d.spotify || '')}">
      ${spotifyDatos(d.spotify)
        ? `${spotifyHtml(d.spotify)}
           <div class="gridbtn dos">
             <a class="btn ghost sm" href="${esc(spotifyDatos(d.spotify).url)}" target="_blank" rel="noopener">${ic('music', 15)} Abrir en Spotify</a>
             <button class="btn ghost sm" data-act="ed-spoti-quitar">${ic('x', 15)} Quitar</button>
           </div>`
        : ((d.spotify || '').trim()
          ? '<p class="hint mal">Ese enlace no es de Spotify. En Spotify: <b>⋯ → Compartir → Copiar enlace</b>.</p>'
          : '<p class="hint">En Spotify, en la canción: <b>⋯ → Compartir → Copiar enlace</b>, y pégalo aquí. Queda el reproductor dentro de la pieza, para que todos escuchen de cuál se trata.</p>')}`)}

    ${bloque('interactivo', 'Interactivo', !!(artefactosDe(d).length || ED.art), artefactosDe(d).length ? `${artefactosDe(d).length}` : '', () => {
      if (ED.art) return `<div class="avisobar">${ic('send', 18)}<span>Subiendo “${esc(ED.art.nombre)}”: ${ED.art.hecho} de ${ED.art.total}${ED.art.bytesTotal ? ` · ${esc(prettySize(ED.art.bytes))} de ${esc(prettySize(ED.art.bytesTotal))}` : ''}…<br><small>Deja la app abierta hasta que termine.</small></span></div>`;
      const tarjetas = artefactoHtml(d, true);
      if (!puedeArtefactos()) return tarjetas || '<p class="hint">Esta pieza no tiene interactivo.</p>';
      return `${tarjetas}
        <label class="btn ghost sm arteup arteadd">${ic('plus', 16)} ${artefactosDe(d).length ? 'Subir otro interactivo' : 'Subir un interactivo (.zip)'}<input type="file" accept=".zip,application/zip" data-art-nuevo="1"></label>
        <p class="hint">Un .zip con su <b>index.html</b> adentro: lo que entrega Claude al descargar un artefacto. Si subes otra vez el mismo, se actualiza en vez de repetirse.</p>`;
    })}

    ${bloque('marca', 'De Marca', !!marcaDe(d).length, marcaDe(d).length ? `${marcaDe(d).length}` : '', () => marcaEnPiezaHtml(d, esAdmin() && store.canWrite) || '<p class="hint">Todavía no hay nada en Marca.</p>')}

    ${bloque('enlaces', 'Enlaces', !!linksVisibles(d).length, linksVisibles(d).length ? `${linksVisibles(d).length}` : 'Canva, Drive, Figma…', () => `
      ${linksVisibles(d).map((l) => `<div class="linkrow">${ic('link', 18)}<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || l.url)}</a><button data-act="ed-rmlink" data-id="${esc(l.id)}" aria-label="Quitar">${ic('x', 16)}</button></div>`).join('')}
      <div class="addrow"><input class="field" id="e-llabel" placeholder="Nombre" value="${esc(ED.newLink.label)}" style="flex:1"><input class="field" id="e-lurl" inputmode="url" placeholder="https://…" value="${esc(ED.newLink.url)}" style="flex:2"><button class="btn sm" data-act="ed-addlink">${ic('plus', 16)}</button></div>`)}

    ${bloque('checklist', 'Checklist', !!d.checklist.length, d.checklist.length ? `${d.checklist.filter((c) => c.done).length}/${d.checklist.length}` : '', () => `
      ${d.checklist.map((c) => `<div class="ck"><label class="cb2"><input type="checkbox" data-act="ed-check" data-ck="${esc(c.id)}"${c.done ? ' checked' : ''}><span>${ic('check', 16)}</span></label><input class="ckt" data-ck="${esc(c.id)}" value="${esc(c.text)}"><button data-act="ed-rmcheck" data-id="${esc(c.id)}" aria-label="Quitar">${ic('x', 16)}</button></div>`).join('')}
      <div class="addrow"><input class="field" id="e-newck" placeholder="Ej. Revisar ortografía" value="${esc(ED.newCheck)}"><button class="btn sm" data-act="ed-addcheck">${ic('plus', 16)}</button></div>`)}

    ${bloque('campana', 'Campaña / pilar', !!(d.campaign || '').trim(), (d.campaign || '').trim(), () => `
      <input class="field" id="e-camp" list="camps" placeholder="Ej. Lanzamiento, Educativo…" value="${esc(d.campaign || '')}">
      <datalist id="camps">${camps.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
      <p class="hint">Agrupa las piezas en la carta Gantt.</p>`)}

    ${bloque('notas', 'Notas internas', !!(d.notes || '').trim(), '', () => `
      <textarea class="area" id="e-notes" style="min-height:80px" placeholder="Referencias, indicaciones…">${esc(d.notes)}</textarea>
      ${historialTextoHtml(d, 'notes')}`)}

    ${old ? `
    <label class="lbl">Seguimiento</label>
    <div class="track">
      <div><span>Creada</span><b>${esc(person(old.createdBy).name)} · ${ago(old.createdAt)}</b></div>
      <div><span>Última edición</span><b>${esc(person(old.updatedBy).name)} · ${ago(old.updatedAt)}</b></div>
      <div><span>Rondas de cambios</span><b>${old.revisions || 0}</b></div>
      <div><span>Publicación</span><b>${old.publishedAt ? (old.date && ymd(new Date(old.publishedAt)) > old.date ? 'Tarde · ' : 'A tiempo · ') + fmtShort(ymd(new Date(old.publishedAt))) : 'Pendiente'}</b></div>
    </div>
    <details class="hist"><summary>Historial de cambios (${acts.length + nArchivadas(d.id, 'activity')})</summary><ul>${acts.map((a) => `<li>${av(a.actor, 'sm')} <b>${esc(person(a.actor).name)}</b> ${esc(a.text)}<br><small>${ago(a.createdAt)}</small></li>`).join('') || '<li><small>Sin movimientos</small></li>'}</ul>${nArchivadas(d.id, 'activity') ? `<div class="verantfila">${botonArchivo(`Ver los ${nArchivadas(d.id, 'activity')} movimientos anteriores`)}</div>` : ''}</details>

    ${comFoco ? `<label class="lbl">Comentarios de este archivo <small>${deLaFoto.length}</small></label>
      <div class="cmfoco">${comFotoHtml(comFoco)}
        <span><b>Solo lo que se dijo de este archivo</b><small>${esc(splitName(comFoco.name).label || comFoco.name)}</small></span>
        <button class="btn ghost sm" data-act="ed-comfoto-todos">Ver todos${todosCom.length ? ` (${todosCom.length})` : ''}</button></div>
      ${deLaFoto.length ? '' : '<p class="hint">Nadie ha comentado este archivo todavía. Escribe abajo: el comentario queda pegado a él.</p>'}`
      : `<label class="lbl">Comentarios <small>${todosCom.length + nArchivadas(d.id, 'comments')}</small></label>
      ${nArchivadas(d.id, 'comments') ? `<div class="verantfila">${botonArchivo(`Ver los ${nArchivadas(d.id, 'comments')} comentarios anteriores`)}</div>` : ''}`}
    ${comOcultos ? `<button class="vermas" data-act="ed-com-antiguos">${ic('right', 14)} Ver los ${comOcultos} comentario${comOcultos === 1 ? '' : 's'} más antiguo${comOcultos === 1 ? '' : 's'}</button>`
      : (ED.verComAntiguos && deLaFoto.length > COM_PLEGAR ? `<button class="vermas" data-act="ed-com-antiguos">${ic('down', 14)} Dejar a la vista solo los últimos ${COM_VISIBLES}</button>` : '')}
    ${comments.map((c) => {
      const fotos = archivosDeComentario(c, d);
      if (ED.editando === c.id) {
        return `<div class="cm">${av(c.author, 'md')}<div class="bubble"><small><b>${esc(person(c.author).name)}</b> · corrigiendo</small>
          <textarea class="area" id="c-edit" style="min-height:76px">${esc(c.text || '')}</textarea>
          <div class="cmacts"><button class="btn ghost sm" data-act="cm-cancelar">Cancelar</button><button class="btn sm" data-act="cm-guardar" data-id="${esc(c.id)}">Guardar</button></div></div></div>`;
      }
      const vsVista = versionesALaVista(c), vers = vsVista.length;
      return `<div class="cm">${av(c.author, 'md')}<div class="bubble"><small><b>${esc(person(c.author).name)}</b> · ${ago(c.createdAt)}${marcaCorregido(c)}</small>${mentionHtml(c.text)}
        ${fotos.length ? `<div class="cmfotos">${fotos.map((f, k) => comFotoHtml(f, '', ` data-act="gal-com" data-c="${esc(c.id)}" data-i="${k}"`)).join('')}</div>` : ''}
        <div class="cmacts">
          ${reacHtml(c, d.id)}
          ${puedeEditarComentario(c) ? `<button class="lnk" data-act="cm-editar" data-id="${esc(c.id)}">Editar</button>` : ''}
          ${puedeBorrarComentario(c) ? `<button class="lnk borrar" data-act="cm-borrar" data-id="${esc(c.id)}">Borrar</button>` : ''}
          ${vers ? `<button class="lnk" data-act="cm-versiones" data-id="${esc(c.id)}">${ED.versionesDe === c.id ? 'Ocultar' : 'Cómo decía antes'} (${vers})</button>` : ''}
          ${vistoComentarioHtml(c, d)}
        </div>
        ${ED.versionesDe === c.id ? `<div class="cmvers">${vsVista.slice().reverse().map((v) => `<div><small>Hasta ${esc(ago(v.hasta))}${v.by ? ' · lo cambió ' + esc(person(v.by).name) : ''}</small>${mentionHtml(v.text)}</div>`).join('')}</div>` : ''}
      </div></div>`;
    }).join('')}
    <div class="compose"><textarea class="area" id="e-comment" style="min-height:70px" placeholder="${comFoco ? 'Comenta este archivo…' : 'Escribe un comentario…'}">${esc(ED.comment)}</textarea>
      ${(() => {
        const media = etiquetables(d);
        const sel = ED.comFiles || [];
        const subir = store.canWrite
          ? `<label class="cmpick cmadd" title="Sumar un archivo: foto, video, audio, PDF…">${ED.comSubiendo ? `<i class="cmspin"></i>` : ic('paperclip', 20)}<input id="cm-file" type="file" multiple${ED.comSubiendo ? ' disabled' : ''}></label>`
          : '';
        const combo = store.canWrite ? marcaComboHtml(d, 'ed', sel) : '';
        if (!media.length && !subir && !combo) return '';
        const puestasMarca = sel.map((fid) => recursoPorId(fid)).filter(Boolean);
        return `<div class="commedia">${subir}${media.map((f) => pickHtml(f, sel.includes(f.id), 'cm-media')).join('')}</div>
        ${combo}
        ${puestasMarca.length ? `<div class="chips marcausa">${puestasMarca.map((r) => `<button class="chip marcachip" data-act="cm-media" data-f="${esc(r.id)}" title="Sacarlo del comentario">${esAudio(r) ? ic('music', 13) : ic('marca', 13)} ${esc(splitName(r.name).label || r.name)}<i>${ic('x', 12)}</i></button>`).join('')}</div>` : ''}
        <p class="hint">${ED.comSubiendo ? 'Subiendo…' : sel.length ? `Va con ${sel.length} ${sel.length === 1 ? 'archivo' : 'archivos'}. Tócalos de nuevo para soltarlos.` : media.length ? 'Toca el clip para sumar un archivo (foto, video, audio, PDF…), o una miniatura para decir de cuál de esta pieza estás hablando. Lo de Marca va en el menú de abajo.' : 'Toca el clip para mandar un archivo con el comentario: queda guardado en los archivos de la pieza.'}</p>`;
      })()}
      <div class="chips">${P.filter((x) => x.id !== S.me.id).map((x) => `<button class="chip" data-act="ed-mention" data-v="${esc(x.name)}">@${esc(x.name)}</button>`).join('')}<button class="btn sm" data-act="ed-comment" style="margin-left:auto">Comentar</button></div></div>
    ` : '<p class="hint" style="margin-top:20px">Guarda la pieza para poder comentar y ver el historial.</p>'}
    ${programarHtml()}
  </div>
  <div class="pf">${old && puedeCompartir() ? `<button class="btn ghost" data-act="compartir-pieza" data-id="${esc(d.id)}" aria-label="Compartir" title="Compartir con enlace">${ic('share', 18)}</button>` : ''}
    ${old && esAdmin() ? `<button class="btn ghost" data-act="pr-open" data-id="${esc(d.id)}" aria-label="Prompt para la IA">${ic('copy', 18)}</button>` : ''}
    ${esAdmin() && store.canWrite ? `<button class="btn ghost" data-act="aviso-abrir" aria-label="Avisar para revisar" title="Avisar para revisar">${ic('send', 18)}</button>` : ''}
    <button class="btn block" data-act="ed-save">${old ? 'Guardar cambios' : 'Crear pieza'}${old && ((ED.comment || '').trim() || (ED.comFiles || []).length) ? ' y comentar' : ''}</button></div>`;
  $('#panel').innerHTML = html;
  if ($('#pb')) $('#pb').scrollTop = sc;
  ajustarCeldas();
}
// Las casillas de la tabla crecen con lo que se escribe: nada queda cortado
const crecerCelda = (c) => { c.style.height = 'auto'; c.style.height = Math.min(260, c.scrollHeight + 2) + 'px'; };
function ajustarCeldas() { $$('#pb textarea.gcel').forEach(crecerCelda); }

// Archivos de la pieza: la última versión de cada uno (lo más nuevo primero, hasta 8) y el resto como "anteriores"
function archivosEditor(d) {
  const fecha = (f) => String(f.at || '');
  const grupos = {};
  (d.files || []).forEach((f) => { const b = f.base || splitName(f.name).base; (grupos[b] = grupos[b] || []).push(f); });
  const ultimos = [], viejos = [];
  Object.values(grupos).forEach((g) => {
    g.sort((a, b) => ((b.version || splitName(b.name).version || 1) - (a.version || splitName(a.name).version || 1)) || fecha(b).localeCompare(fecha(a)));
    ultimos.push(g[0]); viejos.push(...g.slice(1));
  });
  const aMano = ordenados(ultimos);
  if (aMano) ultimos.splice(0, ultimos.length, ...aMano);
  else ultimos.sort((a, b) => fecha(b).localeCompare(fecha(a)));
  viejos.sort((a, b) => fecha(b).localeCompare(fecha(a)));
  const MAX = 8;
  return {
    recientes: aMano ? ultimos : ultimos.slice(0, MAX),
    anteriores: aMano ? viejos : ultimos.slice(MAX).concat(viejos),
    todos: ultimos,          // la lista completa, en el orden en que van: sobre esta se mueve
    aMano: !!aMano
  };
}

async function saveEditor() {
  if (!ED) return;
  if (!requireWrite()) return;
  if (ED.uploading) { toast('Espera a que terminen de subirse los archivos'); return; }
  syncDraft();
  const d = ED.d;
  if (!d.title.trim()) { toast('Ponle un título a la pieza'); const t = $('#e-title'); if (t) t.focus(); return; }
  if ((ED.fallos || []).length) {
    const lista = ED.fallos.map((x) => `• ${x.nombre} (${prettySize(x.size)})`).join('\n');
    if (!confirm(`Ojo: estos archivos NO se subieron y no van a quedar en la pieza:\n\n${lista}\n\n¿Guardar igual?`)) return;
  }
  d.title = d.title.trim();
  const nu = normUrl(ED.newLink.url);
  if (nu) d.links.push({ id: uid(), label: ED.newLink.label.trim(), url: nu });
  if (ED.newCheck.trim()) d.checklist.push({ id: uid(), text: ED.newCheck.trim(), done: false });
  const btn = $('[data-act="ed-save"]'); if (btn) btn.disabled = true;
  const wasNew = !ED.old;
  /* Si quedó un comentario escrito y nadie tocó “Comentar”, se manda igual: nada de lo
     que alguien se tomó el trabajo de escribir se pierde por apretar el botón de al lado. */
  const comPendiente = (ED.comment || '').trim();
  const comFiles = (ED.comFiles || []).filter((x) => archivoDeComentario(x, d));
  const hayComentario = !!(ED.old && (comPendiente || comFiles.length));
  const reb = rebasarSobreGuardada(ED.old, d);
  try { await commitPost(reb.old, reb.d); } catch (e) { if (btn) btn.disabled = false; return; }
  // lo recién guardado pasa a ser la base: si se vuelve a guardar, se compara contra esto
  if (ED) ED.old = S.db.posts.find((x) => x.id === reb.d.id) || ED.old;
  if (hayComentario) {
    try {
      await comentar(S.db.posts.find((p) => p.id === d.id) || d, comPendiente, comFiles);
      ED.comment = ''; ED.comFiles = [];
    } catch (e) { /* ya avisado */ }
  }
  closeSheet(); renderAll();
  toast(hayComentario ? (wasNew ? 'Pieza creada y comentario enviado' : 'Cambios guardados y comentario enviado') + colaEspera()
    : (wasNew ? 'Pieza creada' : 'Cambios guardados'), hayComentario ? 5200 : 2600);
}

/* ---------------------------------------------------------------
   ¿A qué hora va a sonar esto en el celular de los demás?

   Sirve para decirlo en pantalla cuando Javi sube algo de noche: el comentario y
   los archivos quedan guardados y visibles al tiro, pero el aviso al celular
   espera a la mañana para no despertar a nadie. Quien decide de verdad es
   .github/scripts/equipo.mjs (sueneAhora); acá se repite el criterio solo para
   poder contarlo. Los números viven en config.js, en un solo lugar.

   Devuelve '' si suena ahora mismo, o un texto como “mañana a las 8:00”. */
function avisoEspera(cuando) {
  const A = CFG.AVISOS;
  if (!A || !programaAvisos()) return '';
  // la hora puede venir como número entero (8) o como "19:30"
  const min = (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) return Math.round(v * 60);
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(v == null ? '' : v).trim());
    if (!m || Number(m[1]) > 24 || Number(m[2]) > 59) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  };
  const desde = min(A.DESDE), hasta = min(A.HASTA);
  if (desde == null || hasta == null || desde === hasta) return '';
  const diaSuena = (d) => !(A.FINDE === false && (d === 0 || d === 6));
  const d = cuando ? new Date(cuando) : new Date();
  const t = d.getHours() * 60 + d.getMinutes();
  const dentro = hasta > desde ? (t >= desde && t < hasta) : (t >= desde || t < hasta);
  if (dentro && diaSuena(d.getDay())) return '';
  // la próxima vez que empieza la franja
  const prox = new Date(d);
  prox.setHours(Math.floor(desde / 60), desde % 60, 0, 0);
  if (prox <= d) prox.setDate(prox.getDate() + 1);
  for (let i = 0; i < 9 && !diaSuena(prox.getDay()); i++) prox.setDate(prox.getDate() + 1);
  const soloDia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const falta = Math.round((soloDia(prox) - soloDia(d)) / 864e5);
  const cuandoTxt = falta <= 0 ? 'hoy' : falta === 1 ? 'mañana' : 'el ' + DIAS[prox.getDay()];
  return `${cuandoTxt} a las ${prox.getHours()}:${String(prox.getMinutes()).padStart(2, '0')}`;
}
// se agrega al final de un aviso en pantalla, solo si hay algo que esperar
const colaEspera = () => { const e = avisoEspera(); return e ? ` · el aviso al celular suena ${e}` : ''; };

/* ---------- Programar avisos: el interruptor de Javi ----------
   Prendido, lo que Javi manda fuera de horario suena a la mañana siguiente.
   Apagado, suena al tiro. Es solo para quien esté en AVISOS.DE (config.js): lo que
   hacen Flavio y Maca suena siempre de inmediato y ellos no ven nada de esto.
   Va en su fila de “prefs”, así que vale igual en el teléfono y en el computador. */
const puedeProgramar = () => !!CFG.AVISOS && (CFG.AVISOS.DE || CFG.ADMIN_PEOPLE || []).includes(S.me.id);
const programaAvisos = () => puedeProgramar() && (S.db.prefs.find((x) => x.id === S.me.id) || {}).programar !== false;
function programarHtml() {
  if (!puedeProgramar() || !store.canWrite) return '';
  const on = programaAvisos(), espera = avisoEspera();
  const det = !on ? 'Tus avisos suenan al tiro, a cualquier hora'
    : espera ? `Lo que mandes ahora suena ${espera}` : 'Ahora suenan al tiro; fuera de horario, a la mañana siguiente';
  return `<button type="button" class="progfila${on ? ' on' : ''}" data-act="prog-cambiar" role="switch" aria-checked="${on}">${ic('clock', 17)}<span><b>Programar avisos</b><small>${esc(det)}</small></span><i></i></button>`;
}
async function cambiarProgramar() {
  if (!puedeProgramar() || !requireWrite()) return;
  const me = S.me.id, on = !programaAvisos();
  const old = S.db.prefs.find((x) => x.id === me) || { id: me, events: prefsOf(me).events, createdAt: nowISO() };
  const guardando = save('prefs', Object.assign({}, old, { programar: on }));
  // se cambia solo la fila, sin redibujar la pantalla: puede haber un comentario a medio escribir
  $$('.progfila').forEach((x) => { x.outerHTML = programarHtml(); });
  toast(on ? 'Avisos programados: fuera de horario suenan a la mañana siguiente' : 'Avisos inmediatos: suenan al tiro, a cualquier hora', 3600);
  try { await guardando; } catch (e) { /* ya avisado */ }
}

// Comentario en una pieza (desde el editor o desde el feed), con sus avisos
/* Subir un archivo cualquiera (foto, video, audio, PDF…) desde el casillero de comentarios.
   No es un borrador: el archivo queda guardado en la pieza —en la misma carpeta de
   proyecto que los demás— apenas se sube, así que aunque después no se mande el
   comentario, no se pierde. Devuelve los id de lo que quedó subido. */
async function subirFotosComentario(post, files) {
  if (!post || !files || !files.length || !requireWrite()) return [];
  const guardada = S.db.posts.find((x) => x.id === post.id) || post;
  const nuevos = [], ids = [];
  toast(`Subiendo ${files.length} ${files.length === 1 ? 'archivo' : 'archivos'}…`, 10000);
  let repetidos = 0;
  for (const f of files) {
    try {
      let archivo = f;
      if (await convieneComprimir(f)) {
        toast(`“${f.name}” pesa ${prettySize(f.size)}: lo estoy comprimiendo…`, 8000);
        const chico = await comprimirVideo(f, LIMITE_SUBIDA * 0.8);
        if (chico) { archivo = chico; if (chico.aviso) toast(chico.aviso, 9000); }
      }
      const shaOrigen = await shaGit(archivo).catch(() => '');
      // el mismo archivo dos veces en la misma pieza no se vuelve a subir: se usa el que ya está
      const gemela = shaOrigen && (guardada.files || []).find((x) => x && x.path && (x.shaOrigen === shaOrigen || x.sha === shaOrigen));
      if (gemela) { ids.push(gemela.id); repetidos++; continue; }
      const info = splitName(archivo.name);
      info.base = nombreUtil(archivo, guardada, nuevos.length);
      const previas = (guardada.files || []).filter((x) => (x.base || splitName(x.name).base) === info.base);
      const version = info.version || (previas.length ? Math.max(...previas.map((x) => x.version || 1)) + 1 : 1);
      const nombre = `${info.base}-v${version}${info.ext ? '.' + info.ext : ''}`;
      const extra = esVideoArchivo(archivo) ? (await datosVideo(archivo).catch(() => null)) : null;
      const r = await store.upload(archivo, { dir: projectName(guardada), name: nombre });
      const nuevo = archivoSubido(Object.assign(
        { id: uid(), by: S.me.id, at: nowISO(), base: info.base, version, shaOrigen },
        extra ? { dur: extra.dur, w: extra.w, h: extra.h } : {}, r));
      nuevo.extra = true;        // una foto mandada en un comentario no es una lámina del carrusel
      nuevos.push(nuevo); ids.push(nuevo.id);
    } catch (e) {
      console.error(e);
      const pesado = f.size > LIMITE_SUBIDA;
      toast(`“${f.name}” NO se subió: ${pesado ? `pesa ${prettySize(f.size)} y no se pudo achicar aquí` : ((e && e.message) || e)}`, 7000);
    }
  }
  if (nuevos.length) {
    const files2 = (guardada.files || []).concat(nuevos);
    await save('posts', Object.assign({}, guardada, { files: files2, updatedAt: nowISO(), updatedBy: S.me.id }));
    // si la pieza está abierta, el borrador y la copia de referencia se enteran también
    if (ED && ED.d.id === guardada.id) {
      nuevos.forEach((x) => { if (!ED.d.files.some((y) => y.id === x.id)) ED.d.files.push(x); });
      if (ED.old) ED.old.files = (ED.old.files || []).concat(nuevos.filter((x) => !(ED.old.files || []).some((y) => y.id === x.id)));
    }
    await log(guardada, 'file', `subió ${nuevos.length} ${nuevos.length === 1 ? 'archivo' : 'archivos'} desde un comentario`);
  }
  if (ids.length) toast(repetidos && !nuevos.length ? 'Ese archivo ya estaba en la pieza: lo usé igual' : `Listo para mandar en el comentario`, 3000);
  return ids;
}

// Desde la pieza abierta: sube lo elegido y lo deja marcado en el comentario que se está escribiendo
async function fotosDeComentario(input) {
  const files = [...input.files]; input.value = '';
  if (!ED || !ED.old || !files.length) return;
  syncDraft();
  ED.comSubiendo = true; renderEditor();
  try {
    const ids = await subirFotosComentario(ED.old, files);
    ED.comFiles = [...new Set((ED.comFiles || []).concat(ids))];
  } finally {
    ED.comSubiendo = false;
    if (ED) renderEditor();
  }
}

async function comentar(p, text, fileIds) {
  const fids = (fileIds || []).filter(Boolean);
  verPieza(p, 'comentario');
  await save('comments', { id: uid(), postId: p.id, author: S.me.id, text, fileIds: fids, createdAt: nowISO() });
  const ments = P.filter((x) => new RegExp('@' + x.name + '(?![\\p{L}])', 'iu').test(text)).map((x) => x.id);
  await log(p, 'comment', 'comentó');
  const corto = text.length > 80 ? text.slice(0, 80) + '…' : text;
  const snippet = corto || (fids.length > 1 ? `marcó ${fids.length} archivos` : 'marcó un archivo');
  const avisados = await notify('mention', p, ments, `te mencionó en “${p.title}”: ${snippet}`, `te mencionó: ${snippet}`);
  avisados.push(...await notify('comment', p, p.assignees.filter((x) => !ments.includes(x)), `comentó en “${p.title}”: ${snippet}`, `comentó: ${snippet}`));
  await notifySuper(p, `comentó en “${p.title}”: ${snippet}`, avisados, `comentó: ${snippet}`, { siempre: true });
}
/* Pulgar arriba o abajo en un comentario: sirve para decir "lo leí / de acuerdo" sin escribir nada. */
function reacHtml(c, postId) {
  const R = c.reacciones || {};
  const quienes = (v) => Object.keys(R).filter((k) => R[k] === v);
  const btn = (v, cara) => {
    const gente = quienes(v);
    const titulo = gente.length ? gente.map((k) => person(k).name).join(', ') : (v === 'up' ? 'De acuerdo / lo leí' : 'No me convence');
    return `<button class="reac${R[S.me.id] === v ? ' on' : ''}" data-act="cm-reac" data-id="${esc(c.id)}" data-p="${esc(postId || c.postId || '')}" data-v="${v}" title="${esc(titulo)}" aria-label="${esc(titulo)}">${cara}${gente.length ? ' ' + gente.length : ''}</button>`;
  };
  return btn('up', '👍') + btn('down', '👎');
}
async function avisarReaccion(c, v) {
  if (!c.author || c.author === S.me.id) return;
  const ev = prefsOf(c.author).events.reaccion;
  if (!ev || (!ev.app && !ev.push)) return;
  const p = S.db.posts.find((x) => x.id === c.postId);
  const corto = (c.text || '').trim().slice(0, 60);
  const texto = `le puso ${v === 'up' ? '👍' : '👎'} a tu comentario${p ? ` en “${p.title}”` : ''}${corto ? `: ${corto}` : ''}`;
  try {
    await save('notifications', {
      id: uid(), to: c.author, from: S.me.id, postId: c.postId || null, type: 'reaccion', text: texto, read: false,
      inApp: !!ev.app, push: !!ev.push, title: tituloPush(p),
      body: cuerpoPush(`le puso ${v === 'up' ? '👍' : '👎'} a tu comentario${corto ? `: ${corto}` : ''}`),
      url: p ? siteLink(p.id) : siteBase(), createdAt: nowISO()
    });
  } catch (e) { /* ya avisado */ }
}

// Los comentarios se pueden corregir: el texto anterior se guarda para poder mirarlo.
const puedeEditarComentario = (c) => store.canWrite && c.author === S.me.id;
// Quien administra (Javi) puede borrar cualquier comentario; las fotos que tenía siguen en la pieza
const puedeBorrarComentario = (c) => store.canWrite && esAdmin() && !!c;
async function borrarComentario(id) {
  const c = S.db.comments.find((x) => x.id === id);
  if (!c || !puedeBorrarComentario(c)) return false;
  const quien = person(c.author).name;
  const corto = (c.text || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!confirm(`¿Borrar el comentario de ${quien}?${corto ? `\n\n«${corto}${(c.text || '').length > 80 ? '…' : ''}»` : ''}\n\nNo se puede deshacer.`)) return false;
  await removeRow('comments', id);
  const p = S.db.posts.find((x) => x.id === c.postId);
  if (p) await log(p, 'comment', `borró un comentario de ${quien}`);
  toast('Comentario borrado');
  return true;
}
async function guardarComentario(id, texto) {
  const c = S.db.comments.find((x) => x.id === id);
  if (!c || !puedeEditarComentario(c)) return;
  texto = String(texto || '').trim();
  if (!texto || texto === (c.text || '')) { ED.editando = null; renderEditor(); return; }
  const versiones = (c.versiones || []).concat([{ text: c.text || '', hasta: nowISO(), by: S.me.id }]).slice(-20);
  await save('comments', Object.assign({}, c, { text: texto, versiones, editedAt: nowISO(), editedBy: S.me.id }));
  const p = S.db.posts.find((x) => x.id === c.postId);
  /* Y tampoco se anota en la actividad de la pieza. Si se anotara, la línea
     “Javi corrigió un comentario” dejaría el mismo rastro que se acaba de
     esconder y todo lo anterior sería maquillaje. Lo que pasó no se pierde:
     queda en el propio comentario (editedAt, editedBy y las versiones). */
  if (p && correccionConRastro(S.me.id)) {
    await log(p, 'comment', 'corrigió un comentario');
    await notifySuper(p, `corrigió un comentario en “${p.title}”: ${recorte(texto, 80)}`, null, `corrigió un comentario: ${recorte(texto, 80)}`, { siempre: true });
  }
  ED.editando = null;
  renderEditor();
  toast('Comentario corregido');
}

async function addComment() {
  if (!requireWrite()) return;
  syncDraft();
  const text = (ED.comment || '').trim();
  const fids = (ED.comFiles || []).filter((id) => archivoDeComentario(id, ED.d));
  if (!text && !fids.length) return;
  const p = ED.old; if (!p) return;
  await comentar(p, text, fids);
  /* De día no dice nada, como siempre: el comentario aparece en la lista y se
     ve solo. De noche sí avisa, porque si no parecería que el aviso se perdió. */
  const espera = avisoEspera();
  if (espera) toast(`Comentario guardado y a la vista · el aviso al celular suena ${espera}`, 5200);
  ED.comment = ''; ED.comFiles = [];
  // si se está comentando una foto, la siguiente línea sigue siendo sobre ella
  if (ED.comFoto && archivoDeComentario(ED.comFoto, ED.d)) ED.comFiles = [ED.comFoto];
  renderEditor();
}

/* Si un video pesa más de lo que GitHub aguanta de una, se vuelve a grabar más liviano
   aquí mismo: se reproduce sin que se oiga, se dibuja en un lienzo más chico y se graba.
   Tarda lo que dura el video. Si algo no se puede (o se perdería el audio), no se toca. */
/* Hasta aquí el archivo sube tal cual, sin tocarlo. Un reel de 30 s en 1080×1920
   bien exportado pesa entre 20 y 40 MB: recomprimirlo aquí lo estropeaba (ver
   comprimirVideo), así que el tope se dejó alto y comprimir es el último recurso. */
const LIMITE_SUBIDA = (window.Store && window.Store.MAX) || 40 * 1024 * 1024;
const esVideoArchivo = (f) => /^video\//.test(f.type || '') || /\.(mp4|mov|m4v|webm|3gp|avi|mkv)$/i.test(f.name || '');
// Duración y tamaño de un video, sin descargarlo entero
function datosVideo(file) {
  return new Promise((ok) => {
    const v = document.createElement('video');
    const url = URL.createObjectURL(file);
    const cerrar = (r) => { try { URL.revokeObjectURL(url); } catch (e) { /* nada */ } ok(r); };
    v.preload = 'metadata'; v.muted = true; v.playsInline = true;
    v.onloadedmetadata = () => cerrar({ dur: v.duration || 0, w: v.videoWidth || 0, h: v.videoHeight || 0 });
    v.onerror = () => cerrar(null);
    setTimeout(() => cerrar(null), 8000);
    v.src = url;
  });
}
/* ¿Vale la pena volver a grabarlo más liviano? Solo si de verdad se gana:
   lo que no entra, lo que viene en 4K, o lo que trae mucho más dato del necesario. */
/* ¿Se achica antes de subir? Sí cuando no cabe, y también cuando el archivo viene
   pesado para lo que es: 4K, o muchos más bits de los que necesita un reel. Así los
   videos grandes suben solos y livianos, sin tener que exportarlos de nuevo a mano.
   La copia después se revisa entera (ver revisarCopia): si no quedó fiel, no se usa. */
/* Los escalones de la copia. Se parte por el primero y, si el aparato no da el ancho,
   se baja: menos fotogramas por segundo y menos tamaño es muchísimo menos trabajo para
   el teléfono, y es la diferencia entre una copia entera y una que sale pegada. Peor
   una copia de 540 que un original de 86 MB ocupando el repositorio para siempre. */
const ESCALONES = [
  { lado: 1080, fps: 20, bits: 3500000 },
  { lado: 720, fps: 20, bits: 2200000 },
  { lado: 540, fps: 15, bits: 1400000 }
];
const BITS_AUDIO = 96000;
// Cuánto pesaría la copia en este escalón
const pesoEstimado = (dur, e) => dur * (e.bits + BITS_AUDIO) / 8;
/* Se achica cualquier video en el que se gane de verdad. Lo que ya viene liviano para
   lo que dura no se toca: volver a grabarlo solo le quitaría calidad sin ganar espacio. */
async function convieneComprimir(file) {
  if (!esVideoArchivo(file)) return false;
  if (file.size > LIMITE_SUBIDA) return true;
  if (file.size < 4 * 1024 * 1024) return false;          // ya es liviano
  const m = await datosVideo(file);
  if (!m || !m.dur) return false;
  return pesoEstimado(m.dur, ESCALONES[0]) < file.size * 0.8;
}
/* El teléfono entrega los archivos con nombres inservibles (un UUID, IMG_1234…).
   Se les pone el nombre de la pieza para poder reconocerlos después. */
const NOMBRE_INUTIL = /^(?:[0-9a-f]{8}-[0-9a-f-]{20,}|img[_-]?\d+|image|imagen|video|movie|fullsizerender|photo|foto|untitled|sin[_-]?titulo|[0-9]{6,})$/i;
function nombreUtil(file, pieza, n) {
  const info = splitName(file.name || '');
  if (!NOMBRE_INUTIL.test(info.label.trim())) return info.base;
  const base = slugify(pieza.title || 'archivo', 'archivo');
  const hermanos = (pieza.files || []).filter((x) => (x.base || '').startsWith(base)).length;
  return `${base}-${hermanos + (n || 0) + 1}`;
}
/* Por qué no se pudo achicar el último video. Antes esto quedaba solo en la consola
   y el aviso decía siempre “no se pudo achicar en este aparato”, que no dice nada:
   sin el motivo no hay manera de saber si falta un permiso, si el navegador no sabe
   hacerlo o si el archivo venía malo. */
let FALLO_COMPRESION = '';
/* ¿Tiene sentido intentarlo otra vez más liviano? Sí cuando el problema fue un atasco
   puntual; no cuando al aparato no le dio el cuero para dibujar el video (un 4K a 60
   por segundo no mejora porque la copia sea más chica: lo caro es leer el original). */
let FALLO_REINTENTABLE = true;
/* La copia achicada se revisa SIEMPRE antes de usarla. Un reel se subió cortado
   («entre el segundo 1 y 3 se corta»): duraba lo mismo, pero traía 559 fotogramas
   donde iban 944, porque la grabación se hace en vivo y lo que al aparato le costó
   dibujar simplemente no quedó. Así que no basta con mirar la duración: hay que
   mirar los saltos entre fotograma y fotograma. Si algo no cuadra, esta copia no
   se usa —se prefiere subir el original, o decirlo, antes que guardar algo cortado—.
   Devuelve el motivo si está mala, o '' si quedó fiel. */
/* Los dos primeros segundos de la copia, mirados de verdad: se reproduce (sin sonido)
   y se anota a qué momento corresponde cada fotograma que sale. Un salto grande ahí es
   el corte del principio que se veía en los reels. Es la única revisión que mira lo que
   quedó grabado y no lo que se alcanzó a dibujar, que no siempre es lo mismo. */
async function huecoAlArrancar(copia) {
  if (!HTMLVideoElement.prototype.requestVideoFrameCallback) return 0;
  const v = document.createElement('video');
  v.src = URL.createObjectURL(copia); v.muted = true; v.playsInline = true; v.preload = 'auto';
  try {
    await new Promise((ok, mal) => { v.onloadedmetadata = ok; v.onerror = () => mal(new Error('no se pudo abrir')); });
    const momentos = [];
    const listo = new Promise((ok) => {
      const paso = (ahora, meta) => {
        momentos.push(meta && typeof meta.mediaTime === 'number' ? meta.mediaTime : v.currentTime);
        if (v.currentTime >= 2.5 || v.ended) return ok();
        v.requestVideoFrameCallback(paso);
      };
      v.requestVideoFrameCallback(paso);
    });
    await v.play();
    await Promise.race([listo, new Promise((ok) => setTimeout(ok, 9000))]);
    v.pause();
    let peor = 0;
    for (let i = 1; i < momentos.length; i++) peor = Math.max(peor, momentos[i] - momentos[i - 1]);
    return momentos.length > 4 ? peor : 0;      // si no alcanzó a medir, no se inventa nada
  } catch (e) { return 0; }
  finally { try { URL.revokeObjectURL(v.src); } catch (e) { /* nada */ } }
}
async function revisarCopia(original, copia, dur, saltos, dibujados, vOrigen) {
  FALLO_REINTENTABLE = true;
  const m = await datosVideo(copia).catch(() => null);
  if (!m || !m.w || !m.dur) return 'la copia no se pudo volver a abrir';
  const malos = [];
  const seg = (n) => `${Math.round(n * 10) / 10} s`;
  // 1) ¿dura lo mismo?
  const difDur = Math.abs(m.dur - dur);
  if (difDur > Math.max(0.4, dur * 0.02)) malos.push(`quedó ${m.dur < dur ? 'más corta' : 'más larga'} (${seg(difDur)} de diferencia)`);
  /* 2) ¿se congeló en alguna parte? El hueco normal entre dos fotogramas es la mediana;
        un salto de varios fotogramas seguidos es un pedazo que no quedó grabado. Saltarse
        un cuadro suelto es normal en una grabación en vivo y no se nota, así que solo
        cuentan los saltos de verdad. */
  const orden = saltos.filter((x) => x > 0).sort((a, b) => a - b);
  const tipico = orden.length ? orden[Math.floor(orden.length / 2)] : 1 / 30;
  const hueco = Math.max(0.16, tipico * 4);
  const congelado = saltos.reduce((a, x) => a + (x > hueco ? x - tipico : 0), 0);
  if (congelado > 0.25) malos.push(`se congeló ${seg(congelado)} en total`);
  /* 3) Los fotogramas que el aparato no alcanzó a dibujar NO tumban la copia: un video
        con menos cuadros se ve menos fluido, pero se ve entero y en su tiempo, y eso
        sirve. Lo que no sirve es que quede cortado o pegado, y de eso se encargan los
        dos controles de arriba. Igual queda anotado para saber cómo salió. */
  const q = vOrigen && vOrigen.getVideoPlaybackQuality ? vOrigen.getVideoPlaybackQuality() : null;
  const caidos = q && q.totalVideoFrames > 30 ? q.droppedVideoFrames / q.totalVideoFrames : 0;
  // 4) el arranque, mirando la copia misma
  const arranque = await huecoAlArrancar(copia);
  if (arranque > 0.18) malos.push(`se traba ${seg(arranque)} al empezar`);
  const porSeg = +(dibujados / Math.max(dur, 0.1)).toFixed(1);
  console.info('copia achicada: ' + JSON.stringify({ dur: +dur.toFixed(2), copia: +m.dur.toFixed(2), dibujados, porSeg, congelado: +congelado.toFixed(2), arranque: +arranque.toFixed(3), caidos: q ? `${q.droppedVideoFrames}/${q.totalVideoFrames}` : 'n/d', malos }));
  copia.porSegundo = porSeg;
  return malos.length ? malos.join('; ') : '';
}
async function comprimirVideo(file, objetivo, alAvanzar, escalon) {
  FALLO_COMPRESION = '';
  FALLO_REINTENTABLE = true;
  const paso = ESCALONES[Math.min(escalon || 0, ESCALONES.length - 1)];
  if (typeof MediaRecorder !== 'function') { FALLO_COMPRESION = 'este navegador no sabe grabar video'; FALLO_REINTENTABLE = false; return null; }
  const v = document.createElement('video');
  v.preload = 'auto'; v.playsInline = true; v.muted = false;
  v.src = URL.createObjectURL(file);
  const limpiar = () => { try { URL.revokeObjectURL(v.src); } catch (e) { /* nada */ } };
  try {
    await new Promise((ok, mal) => { v.onloadedmetadata = ok; v.onerror = () => { FALLO_REINTENTABLE = false; mal(new Error('no se pudo leer el video')); }; });
    /* Reproducir con sonido solo se permite en los segundos siguientes a que tocaste algo,
       y preparar un video pesado se come ese rato. Así que se arranca apenas se puede leer
       y se pausa al tiro: el video queda con permiso y después ya se puede volver a partir. */
    const permiso = v.play().then(() => { v.pause(); return ''; }, (e) => (e && e.name) || 'NotAllowedError');
    const dur = v.duration || 0;
    if (!dur || !isFinite(dur) || !v.videoWidth) { FALLO_REINTENTABLE = false; throw new Error('video sin duración'); }
    /* El lado corto manda: un vertical de 1080×1920 se quedaba en 608×1080 porque se
       miraba el lado largo. Si para el tamaño que hay que alcanzar no alcanzan los
       bits, se baja a 720 o a 540 de lado corto, que se ve mejor que 1080 ahogado. */
    const corto = Math.min(v.videoWidth, v.videoHeight);
    // los bits del escalón, salvo que el archivo tenga que caber en algo más chico todavía
    const porTamano = Math.round(((objetivo - BITS_AUDIO * dur / 8) * 8) / dur);
    const bitsPrevios = Math.max(600000, Math.min(paso.bits, porTamano));
    const r = Math.min(1, paso.lado / corto);
    const c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(v.videoWidth * r / 2) * 2);
    c.height = Math.max(2, Math.round(v.videoHeight * r / 2) * 2);
    const ctx = c.getContext('2d');
    if (typeof c.captureStream !== 'function') { FALLO_REINTENTABLE = false; throw new Error('este navegador no deja grabar lo que se dibuja en un lienzo'); }
    const stream = c.captureStream(paso.fps);
    // El audio se desvía a la grabación: no se escucha por el parlante, pero no se pierde.
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('este navegador no puede llevarse el audio');
    const actx = new AC();
    try { await actx.resume(); } catch (e) { /* sigue igual */ }
    const destino = actx.createMediaStreamDestination();
    actx.createMediaElementSource(v).connect(destino);
    destino.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const tipo = ['video/mp4;codecs=avc1.4d002a,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
      .find((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }) || '';
    const rec = new MediaRecorder(stream, Object.assign({ videoBitsPerSecond: bitsPrevios, audioBitsPerSecond: BITS_AUDIO }, tipo ? { mimeType: tipo } : {}));
    const trozos = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) trozos.push(e.data); };
    const listo = new Promise((ok) => { rec.onstop = ok; });

    /* Esto graba lo que se ve, en vivo: todo lo que al reproductor le cueste queda
       grabado tal cual. Así se perdían los primeros segundos de los reels (el video
       se quedaba congelado 1,8 s mientras el navegador terminaba de abrirlo). Por eso:
         · se espera a que el video esté de verdad listo antes de empezar;
         · la grabación empieza recién con el primer fotograma dibujado;
         · si el video se atasca, se pausa la grabación y se sigue cuando vuelve. */
    const esperar = (ev, ms) => new Promise((ok) => {
      let t = setTimeout(() => { v.removeEventListener(ev, fin); ok(false); }, ms);
      const fin = () => { clearTimeout(t); v.removeEventListener(ev, fin); ok(true); };
      v.addEventListener(ev, fin);
    });
    if (v.readyState < 4) await Promise.race([esperar('canplaythrough', 8000), esperar('canplay', 8000)]);
    /* Para grabarlo hay que reproducirlo con sonido, y eso el navegador solo lo deja
       justo después de que tocaste algo. Si se demoró en abrir el archivo, se pierde
       ese permiso: entonces hay que decirlo, no quedarse callado. */
    const fallaPermiso = await permiso;
    try { await v.play(); }
    catch (e) {
      FALLO_REINTENTABLE = false;
      throw new Error(fallaPermiso
        ? 'el navegador no dejó reproducir el video para achicarlo (toca Reintentar y no toques nada más mientras trabaja)'
        : `no se pudo reproducir el video para achicarlo (${(e && e.name) || e})`);
    }
    /* Arranque en frío: el primer segundo salía a tirones —en el reel de Casa Manío,
       0,7 s congelados entre el 0,33 y el 1,04— porque al empezar a grabar el aparato
       recién estaba despertando el decodificador. Así que primero se deja correr un
       poco EN VACÍO, sin grabar, después se vuelve al principio y recién ahí se graba,
       ya en caliente. Cuesta un segundo y pico y se gana el arranque entero. */
    const calentar = Math.min(3, dur / 3);
    if (calentar > 0.15) {
      await new Promise((ok) => {
        const hasta = performance.now() + 5000;
        const mirar = () => {
          if (v.currentTime >= calentar || v.ended || performance.now() > hasta) return ok();
          if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(mirar); else setTimeout(mirar, 40);
        };
        mirar();
      });
      v.pause();
      await new Promise((ok) => {
        const fin = () => { v.removeEventListener('seeked', fin); ok(); };
        v.addEventListener('seeked', fin);
        v.currentTime = 0;
        setTimeout(fin, 3000);
      });
      /* Y una pausa más, ya parado en el cero: volver atrás vacía lo que el aparato
         tenía listo, y si se graba de inmediato los primeros fotogramas no alcanzan a
         salir. Quieto no se pierde nada de video, solo se espera. */
      await new Promise((ok) => setTimeout(ok, 800));
      try { await v.play(); }
      catch (e) { FALLO_REINTENTABLE = false; throw new Error('el navegador no dejó volver a empezar el video'); }
    }
    // el primer fotograma dibujado: a partir de aquí sí hay algo que grabar
    await new Promise((ok) => {
      let hecho = false;
      const uno = () => { if (hecho) return; hecho = true; try { ctx.drawImage(v, 0, 0, c.width, c.height); } catch (e) { /* aún no hay nada que dibujar */ } ok(); };
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(uno);
      else setTimeout(uno, 120);
      setTimeout(uno, 8000);   // si el primer cuadro no llega, se sigue igual y lo caza el vigía
    });
    rec.start(600);
    /* Si el aparato no alcanza a ir al ritmo del video, la grabación —que corre con el
       reloj de la pared— se va quedando atrás y la copia sale MÁS LARGA que el original:
       eso es lo que se ve «pegado». No hay forma de arreglarlo a medio camino, así que
       se corta apenas se nota, en vez de hacer esperar todo el video para nada. */
    const t0 = v.currentTime, w0 = performance.now();
    let grabadoMs = 0, ultimaMirada = w0, atrasado = '';
    /* El bucle de dibujo solo se entera de que hay que parar cuando llega un fotograma.
       Si dejan de llegar —el aparato se quedó sin aire, o la app se fue a segundo plano,
       que en el teléfono congela el video— no llega ninguno más y la compresión se queda
       pegada para siempre. Por eso el vigía puede terminarlo él mismo (`cortar`). */
    let cortar = null, ultimoCuadro = w0;
    const SIN_CUADROS = 20000;
    const vigia = setInterval(() => {
      const ahora = performance.now();
      if (rec.state === 'recording') grabadoMs += ahora - ultimaMirada;
      ultimaMirada = ahora;
      const avanzo = v.currentTime - t0, pared = grabadoMs / 1000;
      if (pared > 6 && avanzo < pared * 0.85) {
        atrasado = `este aparato va ${Math.round((1 - avanzo / pared) * 100)}% más lento que el video, así que la copia saldría pegada`;
        try { v.pause(); } catch (e) { /* el bucle termina igual */ }
      }
      if (ahora - ultimoCuadro > SIN_CUADROS) {
        atrasado = document.hidden
          ? 'la app pasó a segundo plano mientras achicaba el video: tiene que quedarse abierta y a la vista hasta que termine'
          : 'el video dejó de avanzar mientras se achicaba (el aparato no dio más)';
        try { v.pause(); } catch (e) { /* da igual: se corta abajo */ }
        if (cortar) cortar();
      }
    }, 400);
    let atascos = 0, atascoDesde = 0, perdido = 0;
    const atascarse = () => {
      if (rec.state !== 'recording') return;
      rec.pause(); atascos++; atascoDesde = Date.now();
    };
    const seguir = () => {
      if (rec.state !== 'paused') return;
      perdido += Date.now() - atascoDesde;
      rec.resume();
    };
    ['waiting', 'stalled', 'suspend'].forEach((ev) => v.addEventListener(ev, atascarse));
    ['playing', 'canplaythrough'].forEach((ev) => v.addEventListener(ev, seguir));
    /* Se anota el momento del video al que corresponde cada fotograma dibujado. Con eso,
       al final, se sabe si la grabación se saltó pedazos: es la única forma de pillar el
       caso malo de verdad —la copia dura lo mismo pero le faltan cuadros, así que se ve
       cortada o pegada—. Un salto grande entre dos fotogramas es imagen que no quedó. */
    const saltos = [];
    let dibujados = 0;
    /* No se dibujan todos los fotogramas del original: la grabación captura el lienzo
       al ritmo del escalón, así que dibujar 60 veces por segundo para grabar 20 es
       trabajo tirado —y dibujar un 4K es justamente lo que hace que el teléfono se
       quede atrás—. Se dibuja lo que se va a grabar y nada más. */
    // cada cuánto toca dibujar, en tiempo del video
    const cadaCuanto = 1 / paso.fps;
    await new Promise((ok) => {
      cortar = ok;
      let ultimo = 0, previo = -1, proximo = -1;
      const dibujar = (ahora, meta) => {
        if (v.ended || (v.paused && !v.seeking)) return ok();
        const t = (meta && typeof meta.mediaTime === 'number') ? meta.mediaTime : v.currentTime;
        /* Se dibuja el primer fotograma que llega en cada turno. El turno avanza siempre
           lo mismo (no se cuenta desde el último dibujo), que es lo que da el ritmo justo:
           de un original de 30 a un escalón de 20 salen 20, y no 15 por saltarse uno sí
           y uno no. Si el aparato se atrasa no se acumula deuda: el turno se pone al día. */
        if (proximo < 0) proximo = t;
        if (t + 0.0001 < proximo) {
          if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(dibujar); else requestAnimationFrame(dibujar);
          return;
        }
        proximo = Math.max(proximo + cadaCuanto, t + cadaCuanto * 0.5);
        ctx.drawImage(v, 0, 0, c.width, c.height);
        dibujados++; ultimoCuadro = performance.now();
        if (previo >= 0 && t > previo) saltos.push(t - previo);
        previo = t;
        if (rec.state === 'paused') seguir();          // volvió a haber fotogramas
        if (alAvanzar && v.currentTime - ultimo > 0.4) { ultimo = v.currentTime; alAvanzar(Math.min(0.99, v.currentTime / dur)); }
        if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(dibujar); else requestAnimationFrame(dibujar);
      };
      v.onended = ok;
      dibujar();
    });
    clearInterval(vigia);
    cortar = null;
    try { if (rec.state === 'paused') rec.resume(); } catch (e) { /* ya estaba detenida */ }
    try { if (rec.state !== 'inactive') rec.stop(); } catch (e) { /* ya estaba detenida */ }
    // si la grabadora no avisa que terminó, no se espera para siempre: con lo grabado basta
    await Promise.race([listo, new Promise((ok) => setTimeout(ok, 15000))]);
    if (atrasado) throw new Error(atrasado);
    if (atascos) console.warn(`el video se atascó ${atascos} ${atascos === 1 ? 'vez' : 'veces'} al comprimir (${Math.round(perdido / 100) / 10}s)`);
    try { actx.close(); } catch (e) { /* nada */ }
    limpiar();
    const salida = tipo.startsWith('video/mp4') ? 'video/mp4' : 'video/webm';
    const blob = new Blob(trozos, { type: salida });
    if (!blob.size) { FALLO_COMPRESION = 'la grabación salió vacía'; return null; }
    if (blob.size >= file.size) { FALLO_COMPRESION = `la copia achicada pesaba lo mismo (${prettySize(blob.size)})`; return null; }
    const nombre = (file.name || 'video').replace(/\.[^.]+$/, '') + (salida === 'video/mp4' ? '.mp4' : '.webm');
    const out = new File([blob], nombre, { type: salida });
    const revision = await revisarCopia(file, out, dur, saltos, dibujados, v);
    if (revision) { FALLO_COMPRESION = revision; return null; }
    return out;
  } catch (e) {
    limpiar();
    FALLO_COMPRESION = (e && e.message) || String(e);
    console.warn('no se pudo comprimir', e);
    return null;
  }
}

async function onArtFile(input) {
  const ed = ED; if (!ed) return;
  syncDraft();
  const f = input.files[0]; input.value = '';
  if (!f) return;
  const prev = (ed.d.artefactos || []).find((x) => x.id === input.dataset.art);
  const ok = await subirArtefacto(f, prev);
  if (!ok) toast('Ese .zip no trae un index.html, así que no es una página interactiva', 5000);
}
async function onFiles(input) {
  const files = [...input.files]; input.value = '';
  await subirArchivos(files);
}
/* Antes de subir algo se mira si ese mismo contenido ya está guardado: así no se repite
   el mismo archivo en el repositorio (pasa harto con lo que llega por WhatsApp dos veces). */
function archivoConSha(sha) {
  if (!sha) return null;
  const buscar = (lista) => (lista || []).find((x) => x && x.path && (x.shaOrigen === sha || x.sha === sha));
  if (ED) { const propio = buscar(ED.d.files); if (propio) return { f: propio, misma: true }; }
  for (const p of S.db.posts) {
    if (ED && p.id === ED.d.id) continue;
    const f = buscar(p.files);
    if (f) return { f, misma: false, post: p };
  }
  return null;
}
// Deja anotado un archivo que no quedó subido, para que se vea en la pieza y se pueda reintentar
function anotarFallo(file, motivo, porTamano) {
  const ed = ED; if (!ed) return;
  ed.fallos = (ed.fallos || []).filter((x) => x.nombre !== file.name)
    .concat([{ id: uid(), nombre: file.name, size: file.size, file, motivo, porTamano: !!porTamano }]);
}
/* Sube la lista y deja anotado, bien a la vista, lo que no se pudo subir:
   así nunca se da por subido algo que en realidad no quedó. */
async function subirArchivos(files) {
  const ed = ED; if (!ed) return;
  syncDraft();
  if (!files || !files.length) return;
  const yaEstaban = (ed.d.files || []).map((f) => f.id);
  ed.uploading += files.length; renderEditor();
  toast(`Subiendo ${files.length} archivo${files.length > 1 ? 's' : ''}…`, 10000);
  let bien = 0, repetidos = 0;
  for (const f of files) {
    ed.fallos = (ed.fallos || []).filter((x) => x.nombre !== f.name);   // al reintentar, se borra el aviso anterior
    let motivoAchique = '';
    try {
      if (!(await subirArtefacto(f))) {
        let archivo = f;
        if (await convieneComprimir(f)) {
          const avance = (txt) => (pc) => {
            if (ed.comprimiendo) { ed.comprimiendo.pct = pc; const b = $('#comprimiendo'); if (b) b.textContent = `${txt} “${f.name}”… ${Math.round(pc * 100)}%`; }
          };
          toast(`“${f.name}” pesa ${prettySize(f.size)}: lo estoy achicando (dura lo que dura el video)`, 8000);
          /* Se baja de escalón hasta que la copia salga entera. Si el aparato no alcanza
             a seguir el video, la grabación se atrasa y la copia sale pegada: pedirle
             menos (menos cuadros por segundo y menos tamaño) suele bastar, y vale mucho
             más la pena que dejar el original pesado ocupando el repositorio. */
          let chico = null;
          for (let paso = 0; paso < ESCALONES.length && !chico; paso++) {
            if (paso) toast(`${FALLO_COMPRESION}. Lo intento a ${ESCALONES[paso].lado}p…`, 6000);
            ed.comprimiendo = { nombre: f.name, pct: 0 }; renderEditor();
            chico = await comprimirVideo(f, LIMITE_SUBIDA * 0.8, avance(paso ? `A ${ESCALONES[paso].lado}p,` : 'Achicando'), paso);
            ed.comprimiendo = null; renderEditor();
            if (!chico && !FALLO_REINTENTABLE) break;      // bajar de escalón no lo va a arreglar
          }
          motivoAchique = chico ? '' : FALLO_COMPRESION;
          if (chico) {
            archivo = chico;
            toast(`Listo: de ${prettySize(f.size)} a ${prettySize(chico.size)}`
              + (chico.porSegundo && chico.porSegundo < 22 ? ` · ${chico.porSegundo} cuadros por segundo (entero, pero menos fluido)` : ''), 5000);
          } else if (f.size <= LIMITE_SUBIDA) {
            // cabe igual: mejor el original entero que una copia cortada, aunque ocupe
            toast(`No pude achicar “${f.name}” (${FALLO_COMPRESION}); lo subo tal cual: va a ocupar ${prettySize(f.size)}`, 8000);
          }
        }
        const info = splitName(archivo.name);
        info.base = nombreUtil(archivo, ed.d, bien);
        const previas = (ed.d.files || []).filter((x) => (x.base || splitName(x.name).base) === info.base);
        const version = info.version || (previas.length ? Math.max(...previas.map((x) => x.version || 1)) + 1 : 1);
        const nombre = `${info.base}-v${version}${info.ext ? '.' + info.ext : ''}`;
        if (esVideoArchivo(f)) {
          const m = await datosVideo(f);
          const parecido = m && m.dur && (ed.d.files || []).find((x) => x.dur && Math.abs(x.dur - m.dur) < 0.4 && x.w === m.w);
          if (parecido && !confirm(`Parece el mismo video que ya está en la pieza:\n\n“${parecido.name}” · ${Math.round(m.dur)} s · ${m.w}×${m.h}\n\n¿Lo subo igual?`)) { ed.uploading -= 1; continue; }
          if (m) f.__video = m;
        }
        const shaOrigen = await shaGit(archivo).catch(() => '');
        const gemelo = archivoConSha(shaOrigen);
        if (gemelo && gemelo.misma) {                       // ya está en esta misma pieza: no se duplica
          repetidos++;
        } else if (gemelo) {
          repetidos++;                                // está en otra pieza: se apunta al mismo archivo
          ed.d.files.push(archivoSubido(Object.assign({}, gemelo.f, {
            id: uid(), by: S.me.id, at: nowISO(), base: info.base, version, name: nombre, shaOrigen
          })));
          toast(`“${f.name}” ya estaba guardado en “${gemelo.post ? gemelo.post.title : 'otra pieza'}”: lo enlacé sin volver a subirlo`, 5000);
        } else {
          const cola = ed.cola = [{ nombre: f.name, pct: 0, estado: '' }];
          renderEditor();
          const avance = { onProgreso: (p) => { cola[0].pct = p; cola[0].estado = p >= 1 ? 'guardando…' : ''; pintarCola(cola); } };
          let r, nombreSubida = nombre;
          const subir = () => store.upload(archivo, Object.assign({ dir: projectName(ed.d), name: nombreSubida }, avance));
          try { r = await subir(); }
          catch (e1) {
            const msg = (e1 && e1.message) || '';
            if (/pesa demasiado|too large|413/i.test(msg) && esVideoArchivo(archivo)) {
              /* GitHub no lo aceptó por tamaño. Recién aquí se achica: así se intenta
                 primero con el archivo tal cual, que es el que se ve bien. */
              toast(`“${f.name}” no entró entero; lo achico y lo vuelvo a subir…`, 6000);
              ed.comprimiendo = { nombre: f.name, pct: 0 }; renderEditor();
              const chico2 = await comprimirVideo(archivo, LIMITE_SUBIDA * 0.6, (pc) => {
                if (ed.comprimiendo) { ed.comprimiendo.pct = pc; const b = $('#comprimiendo'); if (b) b.textContent = `Achicando “${f.name}”… ${Math.round(pc * 100)}%`; }
              }, 1);
              ed.comprimiendo = null; renderEditor();
              if (!chico2) { motivoAchique = FALLO_COMPRESION; throw e1; }
              archivo = chico2;
              const ext2 = (chico2.name.match(/\.([a-z0-9]+)$/i) || [, ''])[1];
              if (ext2) nombreSubida = nombre.replace(/\.[^.]+$/, '') + '.' + ext2;
              r = await subir();
            } else if (/leer el archivo|no está donde estaba/i.test(msg)) {
              toast(`“${f.name}” no se dejó leer; lo intento otra vez…`, 3000);   // suele pasar si recién se descargaba
              await new Promise((ok) => setTimeout(ok, 2500));
              r = await subir();
            } else throw e1;
          }
          ed.cola = [];
          const extra = f.__video ? { dur: f.__video.dur, w: f.__video.w, h: f.__video.h } : {};
          ed.d.files.push(archivoSubido(Object.assign({ id: uid(), by: S.me.id, at: nowISO(), base: info.base, version, shaOrigen }, extra, r)));
          if (r.size && f.size && r.size < f.size * 0.9) toast(`“${f.name}” quedó en ${prettySize(r.size)} (venía con ${prettySize(f.size)})`, 4000);
        }
      }
      bien++;
    }
    catch (e) {
      console.error(e);
      /* Culpar al tamaño solo cuando de verdad fue el tamaño: si el archivo era pesado
         pero se achicó bien y falló otra cosa, hay que decir esa otra cosa. */
      const msgE = (e && e.message) || '';
      const pesado = f.size > LIMITE_SUBIDA && (motivoAchique || /pesa (más|demasiado)|too large|413/i.test(msgE));
      const motivo = pesado ? `pesa ${prettySize(f.size)} y el tope son ${prettySize(LIMITE_SUBIDA)}; no se pudo achicar aquí${motivoAchique ? ': ' + motivoAchique : ''}`
        : (msgE || (e && e.type === 'error' ? 'el computador no dejó leer el archivo' : String(e)));
      anotarFallo(f, motivo, pesado);
      toast(`“${f.name}” NO se subió: ${motivo}`, 7000);
    }
    ed.uploading -= 1;
  }
  ed.subidos = (ed.subidos || 0) + bien;
  // lo nuevo queda en su orden (por el número del nombre, o como se eligió) y detrás de lo que ya había
  const recienSubidos = (ed.d.files || []).filter((f) => !yaEstaban.includes(f.id));
  if (recienSubidos.length) {
    acomodarSubidos(ed.d, recienSubidos);
    if (numerada(recienSubidos)) toast(`Quedaron en el orden de sus nombres: 1 a ${recienSubidos.length}`, 4000);
  }
  if (ED === ed) renderEditor();
  if (bien) {
    const extra = repetidos ? ` · ${repetidos} ya estaba${repetidos === 1 ? '' : 'n'} guardado${repetidos === 1 ? '' : 's'}, no se repitió` : '';
    toast((ed.fallos || []).length ? `Subí ${bien} de ${files.length}. Mira el aviso rojo.` : `Archivos listos${extra}`, repetidos ? 5000 : 3000);
  }
}


/* ---------- avisar para revisar (Javi → Flavio y Maca) ---------- */
function openAviso() {
  if (!ED || !requireWrite()) return;
  syncDraft();
  const d = ED.d;
  const otros = P.filter((x) => x.id !== S.me.id);
  if (!ED.aviso) {
    ED.aviso = {
      para: otros.map((x) => x.id), // por defecto, a Flavio y a Maca
      msg: '',
      revision: ['idea', 'diseno', 'cambios'].includes(d.status)
    };
  }
  const A = ED.aviso;
  /* Si la pieza venía de “Cambios”, el aviso es “ya lo arreglé”: queda esperando
     aprobación. En cualquier otro caso, lo que corresponde es pasarla a revisión. */
  A.destino = d.status === 'cambios' ? 'espera' : 'revision';
  const panel = $('#panel');
  let c = $('#avisocapa');
  if (!c) { c = document.createElement('div'); c.id = 'avisocapa'; panel.appendChild(c); }
  c.innerHTML = `<div class="avisocaja" role="dialog" aria-label="Avisar para revisar">
    <div class="ph"><h2>Avisar para revisar</h2><button class="iconbtn" data-act="aviso-cerrar" aria-label="Cerrar">${ic('x')}</button></div>
    <div class="pb">
      <label class="lbl">A quién</label>
      <div class="chips">${otros.map((x) => `<button class="person${A.para.includes(x.id) ? ' on' : ''}" style="--c:${x.color}" data-act="aviso-para" data-v="${x.id}">${av(x.id)}${esc(x.name)}</button>`).join('')}</div>
      <p class="hint">${otros.map((x) => `${esc(x.name)}: ${recibeEnCelular(x.id) ? 'le llega al celular 🔔' : 'solo lo verá en la campana de la app (no activó las notificaciones)'}`).join('<br>')}</p>
      <label class="lbl">Mensaje <small>opcional</small></label>
      <textarea class="area" id="aviso-msg" style="min-height:80px" placeholder="Ej. Subí la versión con los cambios de la foto 2">${esc(A.msg)}</textarea>
      ${d.status !== A.destino ? `<label class="imppend" style="color:var(--ink)"><input type="checkbox" id="aviso-rev"${A.revision ? ' checked' : ''}> Pasar la pieza a “${esc(statusOf(A.destino).name)}”</label>` : ''}
      <p class="hint">${ED.old ? 'Al enviar se guardan también los cambios de la pieza.' : 'Al enviar se crea la pieza.'} Este aviso llega aunque hayan apagado los avisos de “editan contenido”.</p>
      ${programarHtml()}
    </div>
    <div class="pf"><button class="btn ghost" data-act="aviso-cerrar">Cancelar</button><button class="btn" data-act="aviso-enviar">${ic('send', 17)} Enviar aviso</button></div>
  </div>`;
}
function syncAviso() {
  if (!ED || !ED.aviso) return;
  const m = $('#aviso-msg'), r = $('#aviso-rev');
  if (m) ED.aviso.msg = m.value;
  if (r) ED.aviso.revision = r.checked;
}
async function enviarAviso() {
  if (!ED || !ED.aviso) return;
  syncAviso();
  const A = ED.aviso, d = ED.d;
  if (!A.para.length) { toast('Elige a quién avisarle'); return; }
  if (!d.title.trim()) { toast('Ponle un título a la pieza'); return; }
  const btn = $('[data-act="aviso-enviar"]'); if (btn) btn.disabled = true;
  try {
    // 1) se guarda la pieza (con los archivos recién subidos) y, si se pidió, pasa a revisión
    d.title = d.title.trim();
    if (A.revision && d.status !== A.destino) d.status = A.destino;
    A.para.forEach((x) => { if (!d.assignees.includes(x)) d.assignees.push(x); });
    const reb = rebasarSobreGuardada(ED.old, d);
    await commitPost(reb.old, reb.d);
    ED.old = S.db.posts.find((x) => x.id === reb.d.id) || ED.old;
    // 2) el aviso directo, al celular y a la campana
    const msg = (A.msg || '').trim();
    const nArch = ED.subidos || 0;
    const cambios = textosCambiados(ED.old, d).map((k) => NOMBRE_TEXTO[k]);
    const partes = [];
    if (nArch) partes.push(`subió ${nArch} archivo${nArch === 1 ? '' : 's'}`);
    if (cambios.length) partes.push(`cambió ${listaY(cambios)}`);
    const que = partes.length ? `${listaY(partes)} en “${d.title}” para revisar` : `te pidió revisar “${d.title}”`;
    for (const pid of A.para) {
      await save('notifications', {
        id: uid(), to: pid, from: S.me.id, postId: d.id, type: 'review',
        text: que + (msg ? `: ${msg}` : ''), read: false, inApp: true, push: true,
        title: tituloPush(d), body: cuerpoPush(msg ? `te pide revisar: ${msg}` : (partes.length ? `${listaY(partes)} para que lo revises` : 'te pide revisar esta pieza')),
        url: siteLink(d.id), createdAt: nowISO()
      });
    }
    await log(d, 'review', `pidió revisión a ${A.para.map((x) => person(x).name).join(' y ')}`);
    if (msg) await save('comments', { id: uid(), postId: d.id, author: S.me.id, text: msg, createdAt: nowISO() });
    const nombres = A.para.map((x) => person(x).name).join(' y ');
    closeSheet(); renderAll();
    toast(`Aviso enviado a ${nombres} ✅${colaEspera()}`, 4500);
  } catch (e) { if (btn) btn.disabled = false; /* ya avisado */ }
}

/* ---------- Zumbido: el aviso urgente de una pieza ----------
   Es el golpecito en el hombro: suena distinto, no se junta con los demás avisos
   y se queda en la pantalla hasta que lo tocan. Llega aunque tengan apagados los
   avisos de esa pieza, así que se usa solo cuando de verdad hace falta. */
const ZUMBIDOS = [
  'está esperando tu respuesta',
  'está esperando tu aprobación para poder publicar',
  'necesita que revises esto hoy',
  'te está esperando para poder seguir',
  'necesita esto con urgencia'
];
let ZUM = null;
function abrirZumbido() {
  if (!ED || !ED.old || !requireWrite()) return;
  const otros = P.filter((x) => x.id !== S.me.id);
  if (!otros.length) { toast('No hay a quién mandarle el zumbido'); return; }
  ZUM = { para: otros.map((x) => x.id), frase: ZUMBIDOS[0], texto: '' };
  renderZumbido();
}
function sincroZumbido() {
  if (!ZUM) return;
  const t = $('#zum-texto');
  if (t) ZUM.texto = t.value;
}
// Lo que va a leer en el celular, tal cual
const zumbidoCuerpo = () => (ZUM.texto || '').trim() ? `${S.me.name}: ${recorte(ZUM.texto, PUSH_CUERPO - S.me.name.length - 2)}` : `${S.me.name} ${ZUM.frase}`;
function renderZumbido() {
  if (!ZUM || !ED) return;
  const otros = P.filter((x) => x.id !== S.me.id);
  const panel = $('#panel');
  let c = $('#avisocapa');
  if (!c) { c = document.createElement('div'); c.id = 'avisocapa'; panel.appendChild(c); }
  c.innerHTML = `<div class="avisocaja" role="dialog" aria-label="Mandar un zumbido">
    <div class="ph"><h2>${ic('zap', 19)} Zumbido</h2><button class="iconbtn" data-act="zum-cerrar" aria-label="Cerrar">${ic('x')}</button></div>
    <div class="pb">
      <p class="hint" style="margin-top:0">Un aviso urgente sobre <b>“${esc(ED.old.title)}”</b>: suena aparte, se queda en la pantalla y llega aunque tengan apagados los avisos de esta pieza. Para cuando de verdad hace falta.</p>
      <label class="lbl">A quién</label>
      <div class="chips">${otros.map((x) => `<button class="person${ZUM.para.includes(x.id) ? ' on' : ''}" style="--c:${x.color}" data-act="zum-para" data-v="${x.id}">${av(x.id)}${esc(x.name)}</button>`).join('')}</div>
      <p class="hint">${otros.filter((x) => ZUM.para.includes(x.id)).map((x) => `${esc(x.name)}: ${recibeEnCelular(x.id) ? 'le suena el celular 🔔' : '<b>no activó las notificaciones del celular</b>: lo verá en la campana de la app'}`).join('<br>') || 'Elige al menos a una persona.'}</p>
      <label class="lbl">Qué decir</label>
      <div class="chips">${ZUMBIDOS.map((f) => `<button class="chip${!(ZUM.texto || '').trim() && ZUM.frase === f ? ' on' : ''}" data-act="zum-frase" data-v="${esc(f)}">${esc(cap(f))}</button>`).join('')}</div>
      <textarea class="area" id="zum-texto" style="min-height:70px" placeholder="O escríbelo tú (opcional)">${esc(ZUM.texto)}</textarea>
      <div class="zumprev">${ic('phone', 17)}<div><small>Así le va a llegar</small><b>${esc(ED.old.title)}</b><span>${esc(zumbidoCuerpo())}</span></div></div>
    </div>
    <div class="pf"><button class="btn ghost" data-act="zum-cerrar">Cancelar</button><button class="btn" data-act="zum-enviar">${ic('zap', 17)} Mandar zumbido</button></div>
  </div>`;
}
async function enviarZumbido() {
  if (!ZUM || !ED || !ED.old || !requireWrite()) return;
  sincroZumbido();
  const d = ED.old;
  if (!ZUM.para.length) { toast('Elige a quién mandárselo'); return; }
  const btn = $('[data-act="zum-enviar"]'); if (btn) btn.disabled = true;
  const libre = (ZUM.texto || '').trim();
  const frase = libre || ZUM.frase;
  const cuerpo = zumbidoCuerpo();
  try {
    for (const pid of ZUM.para) {
      await save('notifications', {
        id: uid(), to: pid, from: S.me.id, postId: d.id, type: 'zumbido',
        text: `te mandó un zumbido en “${d.title}”: ${recorte(frase, 90)}`,
        read: false, inApp: true, push: true, urgente: true,
        title: tituloPush(d), body: recorte(cuerpo, PUSH_CUERPO),
        url: siteLink(d.id), createdAt: nowISO()
      });
    }
    await log(d, 'review', `mandó un zumbido a ${ZUM.para.map((x) => person(x).name).join(' y ')}: ${recorte(frase, 90)}`);
    const nombres = ZUM.para.map((x) => person(x).name).join(' y ');
    ZUM = null;
    const c = $('#avisocapa'); if (c) c.remove();
    renderEditor();
    toast(`Zumbido mandado a ${nombres} ⚡`, 3500);
  } catch (e) { if (btn) btn.disabled = false; /* ya avisado */ }
}

/* ---------- Mandar un aviso al equipo, sin subir ni cambiar nada ----------
   Para decir cosas como “las publicaciones de noviembre ya están todas subidas”:
   llega al celular y a la campana de cada uno, aunque la pieza no cambie. */
let MSG = null;
function abrirMensaje(preset) {
  if (!esAdmin() || !requireWrite()) return;
  const otros = P.filter((x) => x.id !== S.me.id);
  if (!MSG) MSG = { para: otros.map((x) => x.id), texto: '', postId: (preset && preset.postId) || '' };
  renderMensaje();
}
function sincroMensaje() {
  if (!MSG) return;
  const t = $('#msg-texto'), p = $('#msg-pieza');
  if (t) MSG.texto = t.value;
  if (p) MSG.postId = p.value;
}
function renderMensaje() {
  if (!MSG) return;
  const otros = P.filter((x) => x.id !== S.me.id);
  const piezas = S.db.posts.slice().sort(sortPosts).slice(0, 60);
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Avisar al equipo</h2><span style="width:40px"></span></div>
    <div class="pb">
      <label class="lbl">A quién</label>
      <div class="chips">${otros.map((x) => `<button class="person${MSG.para.includes(x.id) ? ' on' : ''}" style="--c:${x.color}" data-act="msg-para" data-v="${x.id}">${av(x.id)}${esc(x.name)}</button>`).join('')}</div>
      <p class="hint">${otros.map((x) => `${esc(x.name)}: ${recibeEnCelular(x.id) ? 'le llega al celular 🔔' : 'solo en la campana de la app (no activó las notificaciones del teléfono)'}`).join('<br>')}</p>
      <label class="lbl">Mensaje</label>
      <textarea class="area" id="msg-texto" style="min-height:110px" placeholder="Ej. Las publicaciones de noviembre ya están todas subidas">${esc(MSG.texto)}</textarea>
      <label class="lbl">Sobre una pieza <small>opcional</small></label>
      <select class="sel" id="msg-pieza">
        <option value="">— Ninguna, es un aviso general</option>
        ${piezas.map((p) => `<option value="${esc(p.id)}"${MSG.postId === p.id ? ' selected' : ''}>${esc((p.date ? fmtShort(p.date) + ' · ' : '') + p.title)}</option>`).join('')}
      </select>
      <p class="hint">Si eliges una pieza, al tocar el aviso se abre esa pieza. Este aviso llega igual aunque tengan apagados los avisos de las piezas.</p>
      ${programarHtml()}
    </div>
    <div class="pf"><button class="btn ghost" data-act="sheet-close">Cancelar</button>
      <button class="btn" data-act="msg-enviar">${ic('send', 17)} Enviar</button></div>`, true);
  setTimeout(() => { const t = $('#msg-texto'); if (t && !MSG.texto) t.focus(); }, 120);
}
async function enviarMensaje() {
  if (!MSG || !requireWrite()) return;
  sincroMensaje();
  const texto = (MSG.texto || '').trim();
  if (!MSG.para.length) { toast('Elige a quién avisarle'); return; }
  if (!texto) { toast('Escribe el mensaje'); const t = $('#msg-texto'); if (t) t.focus(); return; }
  const btn = $('[data-act="msg-enviar"]'); if (btn) btn.disabled = true;
  const post = MSG.postId ? S.db.posts.find((p) => p.id === MSG.postId) : null;
  const corto = texto.length > 90 ? texto.slice(0, 90) + '…' : texto;
  try {
    for (const pid of MSG.para) {
      await save('notifications', {
        id: uid(), to: pid, from: S.me.id, postId: post ? post.id : null, type: 'mensaje',
        text: post ? `te avisó sobre “${post.title}”: ${corto}` : `te avisó: ${corto}`,
        read: false, inApp: true, push: true,
        title: post ? tituloPush(post) : `Aviso de ${S.me.name}`,
        body: post ? cuerpoPush(`avisó: ${texto}`) : recorte(texto, PUSH_CUERPO),
        url: post ? siteLink(post.id) : siteBase(), createdAt: nowISO()
      });
    }
    if (post) await log(post, 'review', `avisó a ${MSG.para.map((x) => person(x).name).join(' y ')}: ${corto}`);
    const nombres = MSG.para.map((x) => person(x).name).join(' y ');
    MSG = null;
    closeSheet(); renderAll();
    toast(`Aviso enviado a ${nombres} ✅${colaEspera()}`, 4500);
  } catch (e) { if (btn) btn.disabled = false; /* ya avisado */ }
}

/* ---------- prompts para la IA (solo quien administra) ---------- */
const TIPOS = [
  ['editar-imagen', 'Editar fotos', 'image'],
  ['generar-imagen', 'Generar imagen', 'plus'],
  ['codigo', 'Código / web', 'board'],
  ['texto', 'Texto y copy', 'msg'],
  ['diseno', 'Diseño de láminas', 'folder']
];
// Qué le estamos pidiendo a la pieza: se adivina y después se puede cambiar a mano
function tipoTarea(post) {
  const files = pieceFiles(post, true);
  const hayImg = files.some(isImg);
  const txt = (pendientesDe(post).join(' ') + ' ' + post.title + ' ' + (post.notes || '') + ' ' + (post.caption || '')).toLowerCase();
  const web = post.format === 'web' || post.platforms.includes('web') ||
    /cotizador|sitio web|p[áa]gina|formulario|bot[óo]n|enlace|link|c[óo]digo|wix|men[úu]|landing/.test(txt);
  if (web) return 'codigo';
  if (hayImg && /sacar|saquemos|quita|limpia|borra|elimina|retoca|recorta|sombra|luz|color|fondo|cielo|escombro|pl[áa]stico|camioneta|reflejo|brillo/.test(txt)) return 'editar-imagen';
  if (!files.length && /genera|crear|ilustra|render|imagen de|mockup/.test(txt)) return 'generar-imagen';
  if (/copy|texto|t[íi]tulo|titular|hashtag|redacta|descripci[óo]n|caption|ortograf/.test(txt)) return 'texto';
  if (hayImg) return 'editar-imagen';
  if (['carrusel', 'banner', 'grafica', 'pdf'].includes(post.format)) return 'diseno';
  return 'texto';
}
const pendientesDe = (post) => (post.checklist || []).filter((c) => !c.done).map((c) => c.text);
function feedbackDe(post) {
  return S.db.comments.filter((c) => c.postId === post.id && c.author !== S.me.id)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
    .slice(-8).map((c) => `${person(c.author).name}: ${c.text.replace(/\s+/g, ' ').trim()}`);
}
function promptDe(post, tipo) {
  const files = pieceFiles(post, true);
  const imgs = files.filter(isImg);
  const pend = pendientesDe(post);
  const fb = feedbackDe(post);
  const marca = CFG.MARCA || '';
  const cambios = (pend.length ? pend : fb).map((t, i) => `${i + 1}. ${t}`).join('\n') || '(todavía no hay cambios anotados: escríbelos aquí)';
  const ficha = [
    `Pieza: ${post.title}`,
    post.campaign ? `Proyecto: ${post.campaign}` : '',
    `Formato: ${formatName(post.format)}${post.platforms.length ? ' · ' + post.platforms.map((x) => platOf(x).name).join(', ') : ''}`,
    post.date ? `Se publica: ${fmtLong(post.date)}` : ''
  ].filter(Boolean).join('\n');

  const base = `CONTEXTO DE MARCA\n${marca}\n\nFICHA\n${ficha}\n\nCAMBIOS PEDIDOS\n${cambios}`;
  const extra = fb.length && pend.length ? `\n\nCOMENTARIOS DEL EQUIPO (por si ayudan)\n${fb.map((t) => '- ' + t).join('\n')}` : '';

  const plantillas = {
    'editar-imagen': `Actúa como retocador fotográfico profesional.
Te adjunto ${imgs.length > 1 ? imgs.length + ' fotos' : 'una foto'} de un proyecto real.
${imgs.length > 1 ? 'Edita cada una aplicando' : 'Edítala aplicando'} SOLO los cambios pedidos, sin alterar nada más.

${base}${extra}

REGLAS
- Respeta el encuadre, la perspectiva y la proporción original.
- Conserva la luz natural y los colores reales; nada de filtros ni saturación extra.
- Si hay que quitar un objeto, rellena el fondo de forma realista y coherente.
- No agregues texto, logos ni marcas de agua.
- Devuélveme la imagen en la mayor resolución posible.`,

    'generar-imagen': `Genera una imagen para una publicación de Neorigen.

${base}${extra}

CÓMO DEBE VERSE
- Fotografía realista, no ilustración; luz natural, hora dorada o día nublado suave.
- Madera a la vista, ventanales grandes, integración con el paisaje chileno.
- Sin texto, sin logos, sin personas reconocibles.
- Proporción ${post.format === 'reel' || post.format === 'story' ? '9:16 (vertical para historias)' : post.platforms.includes('instagram') ? '4:5 (vertical de Instagram)' : '16:9'}.`,

    codigo: `Actúa como desarrollador web. Vas a modificar una página ya hecha.

${base}${extra}

CÓMO QUIERO LA RESPUESTA
- Primero, en dos líneas, qué vas a cambiar y dónde.
- Después el código completo de cada archivo modificado, listo para reemplazar (no fragmentos sueltos).
- Mantén el estilo, los nombres y la estructura que ya existen.
- Que funcione igual en celular y en computador.`,

    texto: `Actúa como redactor de redes sociales de Neorigen.

${base}${extra}

CÓMO QUIERO EL TEXTO
- Español de Chile, cercano y sobrio. Nada de signos de exclamación de más ni palabras infladas.
- Primera línea con gancho, de una sola frase.
- ${post.platforms.includes('instagram') ? 'Máximo 150 palabras, con saltos de línea para que se lea fácil.' : 'Breve y directo.'}
- Cierra con una pregunta al lector y luego los hashtags (máximo 6, al final).
- Dame 3 versiones para elegir.`,

    diseno: `Actúa como diseñador gráfico. Vas a ajustar las láminas de ${formatName(post.format).toLowerCase()} que te adjunto.

${base}${extra}

REGLAS
- Respeta la grilla, la tipografía y la paleta de la marca.
- Los textos tienen que leerse en un celular: nada de letra chica.
- Mantén el orden de las láminas, salvo que el cambio diga otra cosa.
- Entrega cada lámina por separado, en la misma proporción del original.`
  };
  return plantillas[tipo] || plantillas.texto;
}

let PR = null;
function openPrompt(postId, tipo) {
  const post = S.db.posts.find((p) => p.id === postId);
  if (!post) { toast('Esa pieza ya no está'); return; }
  const t = tipo || tipoTarea(post);
  PR = { postId, tipo: t, texto: promptDe(post, t) };
  renderPrompt();
}
function renderPrompt() {
  const post = S.db.posts.find((p) => p.id === PR.postId);
  const imgs = pieceFiles(post, true).filter((f) => isImg(f) || isVideo(f));
  const files = pieceFiles(post, true);
  openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close">${ic('x')}</button><h2>Prompt para la IA</h2><span style="width:40px"></span></div>
    <div class="pb">
      <p class="hint">Hecho con los pendientes y los comentarios de “${esc(post.title)}”. Revísalo y pégalo en Gemini, ChatGPT o Claude.</p>
      <label class="lbl">Qué le vamos a pedir</label>
      <div class="chips scroll">${TIPOS.map(([id, n, i]) => `<button class="chip${PR.tipo === id ? ' on' : ''}" data-act="pr-tipo" data-v="${id}">${ic(i, 15)}${esc(n)}</button>`).join('')}</div>
      <label class="lbl">Prompt <small>se puede editar</small></label>
      <textarea class="area" id="pr-texto" style="min-height:260px;font-size:0.82rem">${esc(PR.texto)}</textarea>
      ${imgs.length ? `<label class="lbl">Fotos de la entrega <small>versión final</small></label>
      <div class="prfotos">${imgs.map((f, i) => `<button class="prfoto" data-act="pr-copiar-foto" data-f="${esc(f.id)}">
        <img loading="lazy" alt="" ${srcAttrs(f)}><span>${ic('copy', 15)} Foto ${i + 1} + prompt</span></button>`).join('')}</div>
      <p class="hint">Copia la foto y el prompt juntos: en Gemini pegas una sola vez con Ctrl+V (o mantén apretado → Pegar).</p>` : ''}
    </div>
    <div class="pf">
      ${files.length ? `<button class="btn ghost" data-act="pr-zip">${ic('download', 17)} ZIP</button>` : ''}
      <button class="btn" data-act="pr-copiar">${ic('copy', 17)} Copiar prompt</button>
    </div>`, true);
}

async function copiarTexto(txt) {
  try { await navigator.clipboard.writeText(txt); return true; }
  catch (e) {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    ta.remove();
    return ok;
  }
}
// Convierte lo que sea a PNG, que es lo que acepta el portapapeles
async function comoPng(blob) {
  const bmp = await createImageBitmap(blob);
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  c.getContext('2d').drawImage(bmp, 0, 0);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}
async function copiarFotoYPrompt(fileId) {
  const hit = findFile(fileId); if (!hit) return;
  const texto = ($('#pr-texto') || {}).value || PR.texto;
  const png = (async () => comoPng(await fetchFile(hit.file)))();
  try {
    await navigator.clipboard.write([new ClipboardItem({
      'image/png': png,
      'text/plain': new Blob([texto], { type: 'text/plain' })
    })]);
    toast('Foto y prompt copiados: pégalos en la IA', 3800);
  } catch (e) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': await png })]);
      toast('Foto copiada. El prompt va aparte con “Copiar prompt”.', 4200);
    } catch (e2) {
      const ok = await copiarTexto(texto);
      toast(ok ? 'Este navegador no deja copiar la foto: copié solo el prompt. Descarga la foto y adjúntala.' : 'No se pudo copiar aquí', 5200);
    }
  }
}
// ZIP de la pieza con el prompt adentro
async function zipConPrompt(post) {
  const texto = ($('#pr-texto') || {}).value || promptDe(post, tipoTarea(post));
  const entradas = entriesOfPost(post, true);
  entradas.push({ name: 'PROMPT.txt', file: { name: 'PROMPT.txt', url: 'data:texto', blob: new Blob([texto], { type: 'text/plain' }) } });
  await downloadZip(entradas, slugify(post.title, 'entrega'));
}

/* ---------- entrada con contraseña ---------- */
const esAdmin = () => (CFG.ADMIN_PEOPLE || []).includes(S.me.id);
/* Las correcciones de quien supervisa no dejan rastro a la vista.
   Javi corrige comentarios para ordenar la redacción, y el “Cómo decía antes”
   convertía cada arreglo suyo en una discusión aparte. Las de Maca y Flavio sí
   se ven: ahí el rastro sirve, porque es trabajo de uno que otro revisa.
   Ojo: mira quién HIZO el cambio (v.by), no quién está mirando la pantalla.
   Y las versiones viejas no se borran, solo se dejan de mostrar: si mañana se
   quiere volver atrás, están todas guardadas. */
const correccionConRastro = (quien) => !(CFG.ADMIN_PEOPLE || []).includes(quien);
const versionesALaVista = (c) => (c.versiones || []).filter((v) => correccionConRastro(v.by));
/* El “· corregido” del comentario, por lo mismo. Si no se tapara también, el
   rastro seguiría ahí: diría que algo cambió y no habría forma de ver qué, que
   es peor que las dos opciones. Un comentario viejo sin editedBy anotado se
   marca igual, porque ante la duda se muestra. */
const marcaCorregido = (c) => (c.editedAt && correccionConRastro(c.editedBy) ? ' · corregido' : '');
function pedirContrasena() {
  openSheet(`<div class="ph"><h2>Clave de acceso</h2><button class="iconbtn" data-act="sheet-close">${ic('x')}</button></div>
    <div class="pb">
      <div class="pushbox">
        <b>Escribe la clave que te mandó Javi</b>
        <p class="hint">Es una sola vez en este teléfono: después entras directo.</p>
        <div class="addrow" style="margin-top:10px">
          <input class="field" id="acc-pass" type="password" autocomplete="current-password" placeholder="Clave">
          <button class="btn sm" data-act="acc-entrar">Entrar</button>
        </div>
      </div>
      <p class="hint">Si no la tienes a mano, puedes mirar y descargar todo igual; solo no vas a poder escribir.</p>
    </div>`);
  setTimeout(() => { const i = $('#acc-pass'); if (i) i.focus(); }, 120);
}

/* ---------- importar conversaciones (pegadas o reenviadas desde WhatsApp) ---------- */
let IMP = null;
const W = () => window.WhatsApp;
const puedeImportar = () => store.canWrite && ajuste('importar');
const hashCorto = (t) => { let h = 0; for (let i = 0; i < t.length; i++) { h = (h * 31 + t.charCodeAt(i)) | 0; } return Math.abs(h).toString(36); };
const impId = (m) => 'wa_' + m.at.slice(0, 16) + '_' + (m.persona || m.autor || 'x').toLowerCase().slice(0, 6) + '_' + hashCorto((m.original || m.texto || '').slice(0, 60));
const idsImportados = (postId) => new Set(S.db.comments.filter((c) => c.postId === postId).flatMap((c) => [c.impId || c.waId].concat(c.impIds || [])).filter(Boolean));
const URLS = /https?:\/\/[^\s<>"']+/gi;

// Puntaje de cada pieza según cuánto se parece a lo que dicen los mensajes.
// Las palabras que aparecen en muchas piezas (foto, carrusel, obra…) pesan poco; las raras, mucho.
function candidatas(msgs) {
  const texto = msgs.map((m) => (m.original || m.texto || '') + ' ' + ((m.adjunto && m.adjunto.name) || '')).join(' ');
  const dichas = new Set(W().palabras(texto));
  if (!dichas.size) return [];
  const N = S.db.posts.length || 1, df = {};
  const bolsa = S.db.posts.map((p) => {
    const tit = W().palabras(p.title);
    const resto = W().palabras(`${p.campaign || ''} ${p.caption || ''} ${(p.files || []).map((f) => f.name).join(' ')}`);
    const extra = W().palabras(`${p.notes || ''} ${(p.checklist || []).map((c) => c.text).join(' ')}`);
    new Set(tit.concat(resto)).forEach((w) => { df[w] = (df[w] || 0) + 1; });
    return { p, tit, resto, extra };
  });
  const peso = (w) => Math.log(1 + N / (df[w] || 1));
  const ahora = Date.now();
  // Si nombran un formato (reel, carrusel…), las piezas de otro formato bajan mucho; si dicen "nuevo/otro", todo baja
  const FMT = [[/\breels?\b/i, ['reel', 'video']], [/\bcarrusel/i, ['carrusel']], [/\b(stor(y|ies)|historias?)\b/i, ['story']], [/\bvideos? largo/i, ['video']],
    [/\b(post|publicaci[óo]n)\b/i, ['post', 'carrusel']], [/\b(p[áa]gina|sitio|web|formulario|cotizador)\b/i, ['web']], [/\b(carpeta|impres|imprenta|folleto)/i, ['grafica', 'pdf']], [/\bbanner/i, ['banner']]];
  const formatos = new Set(FMT.filter(([re]) => re.test(texto)).flatMap(([, f]) => f));
  // si lo que se mandó son videos, es un reel o un video (no un carrusel de fotos)
  const adj = msgs.filter((m) => m.adjunto && ['video', 'imagen'].includes(m.adjunto.kind));
  if (adj.length && adj.filter((m) => m.adjunto.kind === 'video').length >= adj.length / 2) { formatos.add('reel'); formatos.add('video'); }
  const pideNueva = /\b(nuev[oa]s?|otr[oa]s?)\s+(reel|carrusel|post|story|historia|video|pieza|publicaci[óo]n|l[áa]mina|banner)/i.test(texto) ||
    /\b(reel|carrusel|post|story|video|pieza|publicaci[óo]n)\s+(?:\S+\s+){0,4}nuev[oa]\b/i.test(texto);
  const orden = W().palabras(texto);
  const pares = new Set(orden.slice(1).map((w, i) => orden[i] + ' ' + w));
  const lista = bolsa.map(({ p, tit, resto, extra }) => {
    // Título: cuenta qué parte del título se nombró (y si se nombró seguido, mejor)
    const total = tit.reduce((a, w) => a + peso(w), 0) || 1;
    const dicho = tit.filter((w) => dichas.has(w)).reduce((a, w) => a + peso(w), 0);
    let pts = 2 * dicho * (0.3 + dicho / total);
    tit.slice(1).forEach((w, i) => { if (pares.has(tit[i] + ' ' + w)) pts += 2 * (peso(w) + peso(tit[i])); });
    resto.forEach((w) => { if (dichas.has(w)) pts += 0.6 * peso(w); });
    extra.forEach((w) => { if (dichas.has(w)) pts += 0.3 * peso(w); });
    // si la pieza tiene una palabra propia (Itahue, Lingue, Ciprés…) y nadie la nombró, la coincidencia es más dudosa
    const propias = tit.filter((w) => (df[w] || 0) <= 2);
    if (pts && propias.length && !propias.some((w) => dichas.has(w))) pts *= 0.6;
    if (pts && formatos.size && !formatos.has(p.format)) pts *= 0.35;
    if (pts && pideNueva) pts *= 0.4;
    if (pts && ['diseno', 'revision', 'cambios', 'espera', 'aprobado', 'idea'].includes(p.status)) pts *= 1.25; // lo que está en curso
    if (pts && ahora - new Date(p.updatedAt || 0).getTime() < 7 * 864e5) pts *= 1.1;                // y lo reciente
    return { post: p, pts };
  }).filter((x) => x.pts > 0).sort((a, b) => b.pts - a.pts);
  lista.nueva = pideNueva;
  return lista;
}

function openImport() {
  IMP = { paso: 1, texto: '', msgs: [], tramos: [], sinMapear: {}, compartido: false };
  openSheet('', true);
  renderImport();
}

function leerConversacion() {
  const t = ($('#imp-texto') || {}).value || '';
  if (t.trim().length < 20) { toast('Pega primero la conversación'); return; }
  const msgs = W().parse(t);
  if (!msgs.length) { toast('No reconocí mensajes en ese texto', 4000); return; }
  IMP.texto = t;
  prepararImport(msgs);
  renderImport();
}

// Deja los mensajes listos: los filtra, los dice de forma objetiva y adivina a qué pieza van
function prepararImport(msgs) {
  IMP.sinMapear = W().mapearAutores(msgs.filter((m) => !m.manual), P, CFG.WHATSAPP_ALIAS || {});
  let previo = null;
  msgs.forEach((m) => {
    if (m.manual && !m.persona) m.persona = autorPorDefecto();
    filtrarMensaje(m);
    // un "sí" que responde a "¿aprobado para subir?" es una aprobación
    if (previo && previo.persona === S.me.id && m.persona && m.persona !== S.me.id && !m.pide &&
        /\?\s*$/.test(previo.original || '') && /aprob|subir|public|est[áa] (?:bien|ok)|te tinca|lo dejo|as[íi]\??$|va\??$|ok\??$/i.test(previo.original || '') &&
        /^\s*(s[íi]+|dale|ok(?:ey|a)?|listo|perfecto|de una|aprobad\w*|vamos)\b/i.test(m.original || '')) {
      m.aprueba = true; m.charla = false; m.texto = m.texto || 'Aprobado.';
    }
    if (!m.sistema && (m.original || m.texto)) previo = m;
    m.usar = !m.sistema && (!m.charla || !!m.foto || !!m.audio || (m.adjunto && m.adjunto.kind === 'imagen'));
    if (m.foto === undefined) m.foto = null;
  });
  IMP.msgs = msgs;
  // Tramos de conversación: cada uno puede ser sobre una pieza distinta
  const n = W().tramos(msgs, 5);
  let tramos = [];
  for (let k = 0; k < n; k++) {
    const del = msgs.filter((m) => m.tramo === k && !m.sistema);
    const c = candidatas(del);
    const mejor = c[0] && c[0].pts >= 4 && (!c[1] || c[0].pts >= c[1].pts * 1.25) ? c[0].post : null;
    tramos.push({ destino: mejor ? mejor.id : 'nuevo', seguro: !!mejor, cands: c.slice(0, 3).map((x) => x.post.id), nueva: !!c.nueva, titulo: '', proyecto: '' });
  }
  // Tramos seguidos que hablan de lo mismo se juntan; uno sin pista se suma al anterior
  const mapa = [];
  tramos.forEach((t, k) => {
    const prev = mapa.length ? tramos[mapa[mapa.length - 1]] : null;
    // un tramo sin ninguna pista (p. ej. "y la foto 3 también") sigue al anterior; uno que habla de otra cosa, no
    const sinPista = !t.seguro && !t.nueva && !t.cands.length;
    if (prev && ((t.destino === prev.destino && t.destino !== 'nuevo') || (sinPista && prev.seguro && !IMP.compartido))) mapa.push(mapa[mapa.length - 1]);
    else mapa.push(k);
  });
  msgs.forEach((m) => { m.tramo = mapa[m.tramo]; });
  const usados = [...new Set(mapa)];
  IMP.tramos = tramos.map((t, k) => (usados.includes(k) ? t : null));
  // Si todo es una sola conversación sin pista, se sugiere la pieza más parecida igual
  IMP.tramos.forEach((t, k) => {
    if (!t || t.destino !== 'nuevo') return;
    const del = msgs.filter((m) => m.tramo === k && !m.sistema);
    const otros = [...new Set(del.filter((m) => m.persona && m.persona !== S.me.id).map((m) => person(m.persona).name))];
    t.titulo = (del.find((m) => m.texto) || {}).texto ? del.find((m) => m.texto).texto.split(/[.?]/)[0].slice(0, 60) : `Pedido de ${otros.join(' y ') || 'el equipo'}`;
    t.proyecto = '';
  });
  marcarRepetidos();
  IMP.tramos.forEach((t, k) => {
    if (!t) return;
    sugerirEstado(t, k);
    // un tema donde nada se importa (saludos, "estoy afuera"…) no es una tarea
    if (!msgs.some((m) => m.tramo === k && m.usar)) { t.descartado = true; t.auto = true; }
  });
  IMP.paso = 2;
}

// Qué estado debería tener la pieza según lo último que se dijo (en orden: el último hecho manda)
function sugerirEstado(t, k) {
  const del = IMP.msgs.filter((m) => m.tramo === k && m.usar && !m.sistema);
  let est = null, at = null, motivo = '';
  del.forEach((m) => {
    const quien = person(m.persona || S.me.id).name, otro = m.persona && m.persona !== S.me.id;
    if (W().publica(m.original || m.texto)) { est = 'publicado'; at = m.at; motivo = `${quien} dijo que quedó publicado`; }
    else if (otro && m.pide) { est = 'cambios'; at = m.at; motivo = `${quien} pidió cambios`; }
    else if (otro && m.aprueba) { est = 'aprobado'; at = m.at; motivo = `${quien} lo aprobó`; }
    else if (!otro && (m.foto || m.adjunto) && est !== 'aprobado' && est !== 'publicado') { est = 'revision'; at = m.at; motivo = 'Mandaste una versión para revisar'; }
  });
  const post = t.destino !== 'nuevo' ? S.db.posts.find((p) => p.id === t.destino) : null;
  if (post) {
    // Solo si lo conversado es más nuevo que el último cambio de estado (un fragmento viejo no la hace retroceder)
    const ultimo = post.statusChangedAt || post.updatedAt || post.createdAt || '';
    if (!est || est === post.status || (at && ultimo && at <= ultimo)) { est = ''; motivo = ''; }
    else if (post.status === 'publicado' && est !== 'publicado') {
      // Lo publicado no retrocede solo: suele ser una pieza nueva parecida
      motivo = `${motivo}, pero “${post.title}” ya está publicada. Si es otra pieza, elige “Crear una pieza nueva”; si de verdad hay que corregirla, elige el estado a mano`;
      est = '';
    }
  } else if (!est || est === 'cambios') { est = 'diseno'; motivo = est === 'cambios' ? 'Es un pedido nuevo: queda en diseño' : ''; }
  t.estado = est; t.estadoAt = at || nowISO(); t.motivo = motivo;
}

// Texto objetivo, si pide un cambio y si es pura conversación
function filtrarMensaje(m) {
  if (m.original === undefined) m.original = m.texto || '';
  const o = W().objetivar(m.original);
  m.texto = o.texto;
  m.charla = o.charla;
  m.aprueba = !!(m.aprueba || o.aprueba);
  // lo que escribe Javi describe su propio trabajo: no cuenta como cambio pedido
  m.pide = W().pideCambio(m.original) && !o.charla && !(o.aprueba && !W().pideCambio(o.texto)) && m.persona !== S.me.id;
  m.pendiente = m.pide && m.persona !== S.me.id;
}

// ¿Ya está en la pieza? (mismo mensaje importado antes, o el mismo cambio ya anotado)
function marcarRepetidos() {
  IMP.msgs.forEach((m) => {
    const t = IMP.tramos[m.tramo];
    m.repetido = false; m.yaPedido = '';
    if (!t || t.destino === 'nuevo') return;
    const post = S.db.posts.find((p) => p.id === t.destino);
    if (!post) return;
    const coms = S.db.comments.filter((c) => c.postId === post.id);
    if (idsImportados(post.id).has(impId(m)) || (m.texto && coms.some((c) => W().parecido(c.text, m.texto) >= 0.85))) m.repetido = true;
    if (m.pide && m.texto) {
      const igual = (post.checklist || []).find((c) => W().parecido(c.text.replace(/^[^:]{1,20}:\s*/, ''), m.texto) >= 0.7);
      if (igual) { m.yaPedido = igual.done ? 'ya se había hecho' : 'ya estaba en pendientes'; m.pendiente = false; }
    }
  });
}

function autorPorDefecto() {
  const ult = localStorage.getItem('crono_ultimo_autor');
  if (ult && byId(P, ult)) return ult;
  const otro = P.find((x) => x.id !== S.me.id);
  return otro ? otro.id : S.me.id;
}

function syncImport() {
  if (!IMP || IMP.paso !== 2) return;
  $$('[data-imp-titulo]').forEach((i) => { const t = IMP.tramos[+i.dataset.impTitulo]; if (t) t.titulo = i.value; });
  $$('[data-imp-proyecto]').forEach((i) => { const t = IMP.tramos[+i.dataset.impProyecto]; if (t) t.proyecto = i.value; });
}

function estadoAudio(m) {
  if (!m.audio) return '';
  if (m.trans === 'pendiente') {
    return `<div class="audiost"><span class="hint">${ic('mic', 14)} Audio sin transcribir.</span><button class="btn ghost sm" data-act="imp-transcribir" data-i="${IMP.msgs.indexOf(m)}">Transcribir</button></div>`;
  }
  const T = {
    espera: 'En cola para transcribir…',
    cargando: TRANS.modeloListo ? 'Preparando el audio…' : `Preparando la transcripción${TRANS.progreso ? ' · ' + TRANS.progreso + '%' : ''} (la primera vez tarda un poco)…`,
    escuchando: 'Escuchando el audio…',
    listo: 'Audio transcrito',
    error: 'No se pudo transcribir aquí: escribe lo importante del audio.'
  };
  return `<p class="hint audiost">${ic('mic', 14)} ${esc(T[m.trans] || T.espera)}</p>`;
}

function renderImport() {
  if (!IMP) return;
  if (IMP.paso === 1) {
    $('#panel').innerHTML = `<div class="ph"><button class="iconbtn" data-act="sheet-close">${ic('x')}</button><h2>Importar mensajes</h2><span style="width:40px"></span></div>
      <div class="pb">
        ${isIOS()
          ? `<p class="hint"><b>Desde WhatsApp:</b> mantén apretado el mensaje (o elige varios) → <b>Copiar</b>, y vuelve aquí a <b>Pegar lo copiado</b>. Para un audio: <b>Reenviar → Compartir → Guardar en Archivos</b> y elígelo con el otro botón.</p>`
          : `<p class="hint"><b>Lo más rápido:</b> en WhatsApp mantén apretado un mensaje (texto, foto o audio) → <b>Compartir</b> → <b>Cronograma</b>. Llega aquí solo, sin exportar el chat.</p>`}
        <div class="impbtns">
          <button class="btn" data-act="imp-pegar">${ic('copy', 17)} Pegar lo copiado</button>
          <label class="btn ghost">${ic('mic', 17)} Fotos o audios<input type="file" id="imp-archivos" accept="image/*,audio/*,video/*,.opus,.ogg,.m4a,.mp3" multiple hidden></label>
        </div>
        <p class="hint">También puedes pegar abajo una conversación exportada (<b>Exportar chat → Sin archivos</b>).</p>
        <label class="lbl">Conversación</label>
        <textarea class="area" id="imp-texto" style="min-height:240px;font-size:13px" placeholder="[05-10-26, 11:59:29] Macarena Miquel NEO: …">${esc(IMP.texto || '')}</textarea>
        <p class="hint">Las fotos no viajan en el texto: después de leerla, puedes <b>pegarlas o elegirlas</b> y quedan junto al mensaje que las pidió.</p>
      </div>
      <div class="pf"><button class="btn block" data-act="imp-leer">Leer</button></div>`;
    return;
  }
  const sc = $('#imp-pb') ? $('#imp-pb').scrollTop : 0;
  const sin = Object.keys(IMP.sinMapear);
  const piezas = S.db.posts.slice().sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))).slice(0, 60);
  const camps = [...new Set(S.db.posts.map((p) => p.campaign).filter(Boolean))];
  const utiles = IMP.msgs.filter((m) => !m.sistema);
  const charla = utiles.filter((m) => m.charla && !m.foto && !m.audio && !(m.adjunto && m.adjunto.kind === 'imagen')).length;
  const nTramos = IMP.tramos.filter((t) => t && !t.descartado).length;
  const cambiosTot = utiles.filter((m) => m.pide && m.usar).length;

  const fila = (m, i) => {
    const quien = m.persona ? person(m.persona) : { name: m.autor || '¿?', color: '#9A97A6', id: '' };
    const foto = m.foto || (m.adjunto && m.adjunto.kind === 'imagen');
    const editable = m.manual || m.audio;
    return `<div class="improw${m.usar ? ' on' : ''}${m.repetido ? ' rep' : ''}${m.charla ? ' charla' : ''}" data-i="${i}">
      <label class="cb2"><input type="checkbox" data-act="imp-usar" data-i="${i}"${m.usar && !m.repetido ? ' checked' : ''}${m.repetido ? ' disabled' : ''}><span>${ic('check', 16)}</span></label>
      <div class="impcon">
        <small><span class="av sm" style="--c:${quien.color};margin:0">${esc(quien.name[0] || '?')}</span> <b>${esc(quien.name)}</b>${m.manual ? '' : ' · ' + esc(m.dia === today() ? m.hora : fmtShort(m.dia) + ' ' + m.hora)}
          ${m.pide ? '<i class="imptag cambio">cambio</i>' : ''}${m.aprueba && !m.pide ? '<i class="imptag ok">aprobación</i>' : ''}${m.charla && !foto && !m.audio ? '<i class="imptag">conversación, no se importa</i>' : ''}${m.repetido ? '<i class="rept">ya está en la pieza</i>' : ''}</small>
        ${m.manual ? `<div class="chips quien">${P.map((x) => `<button class="chip${m.persona === x.id ? ' on' : ''}" style="--c:${x.color}" data-act="imp-autor" data-i="${i}" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>` : ''}
        ${estadoAudio(m)}
        ${editable ? `<textarea class="area imptxt" data-imp-txt="${i}" placeholder="${m.audio ? 'Lo que dice el audio…' : 'Mensaje'}">${esc(m.texto)}</textarea>`
          : (m.texto ? `<p>${mentionHtml(m.texto)}</p>` : '')}
        ${!editable && m.original && m.original !== m.texto ? `<details class="orig"><summary>Ver original</summary><p>${esc(m.original)}</p></details>` : ''}
        ${m.adjunto && !['imagen', 'audio'].includes(m.adjunto.kind) && !m.foto ? `<p class="hint">📎 ${esc(m.adjunto.name || m.adjunto.kind)}${m.adjunto.name ? '' : ' (no viene en el texto)'}</p>` : ''}
        ${m.enlaces.length ? `<p class="hint">${m.enlaces.map((l) => `<a href="${esc(l)}" target="_blank" rel="noopener">${esc(l.slice(0, 44))}…</a>`).join('<br>')}</p>` : ''}
        ${foto ? (m.foto
          ? `<div class="impfoto">${fotoTipo(m.foto).startsWith('image/') ? `<img data-thumb="${i}" alt=""${m.foto.thumb ? ` src="${esc(m.foto.thumb)}"` : ''}>` : `<span class="ext">${esc((fotoNombre(m.foto).split('.').pop() || 'archivo').toUpperCase())}${m.foto.size ? ' · ' + esc(prettySize(m.foto.size)) : ''}</span>`}<button class="x" data-act="imp-quitar-foto" data-i="${i}">${ic('x', 14)}</button></div>`
          : `<label class="impslot">${ic('image', 18)} Elegir foto<input type="file" accept="image/*" data-imp-foto="${i}" hidden></label>`) : ''}
        ${m.pide && m.persona !== S.me.id ? (m.yaPedido ? `<p class="hint">↺ Este cambio ${esc(m.yaPedido)}.</p>` : `<label class="imppend"><input type="checkbox" data-act="imp-pend" data-i="${i}"${m.pendiente ? ' checked' : ''}> Sumar a pendientes de la pieza</label>`) : ''}
      </div></div>`;
  };

  const bloques = IMP.tramos.map((t, k) => {
    if (!t) return '';
    const del = IMP.msgs.map((m, i) => [m, i]).filter(([m]) => m.tramo === k && !(m.sistema && !m.usar));
    if (!del.length) return '';
    const cambios = del.filter(([m]) => m.pide && m.usar && !m.repetido);
    const nuevos = cambios.filter(([m]) => !m.yaPedido);
    const post = t.destino !== 'nuevo' ? S.db.posts.find((p) => p.id === t.destino) : null;
    const aprob = del.some(([m]) => m.aprueba && m.usar && !m.pide);
    const fechas = del.map(([m]) => m.dia).filter(Boolean);
    const ops = [...new Set(t.cands.concat(piezas.map((p) => p.id)))].map((id) => S.db.posts.find((p) => p.id === id)).filter(Boolean);
    const cab = `${nTramos > 1 ? `Tema ${IMP.tramos.slice(0, k + 1).filter(Boolean).length} · ` : ''}${del.length} mensaje${del.length === 1 ? '' : 's'}${!IMP.compartido && fechas.length ? ` · ${esc(fmtShort(fechas[0]))}${fechas[fechas.length - 1] !== fechas[0] ? ' al ' + esc(fmtShort(fechas[fechas.length - 1])) : ''}` : ''}`;
    if (t.descartado) {
      const muestra = (del.find(([m]) => m.original || m.texto) || [{}])[0];
      return `<section class="tramo fuera"><div class="tramoh">
        <div class="tramotop"><small>${cab}</small><button class="btn ghost sm" data-act="imp-restaurar" data-k="${k}">Restaurar</button></div>
        <p class="hint">${t.auto ? 'Sin nada técnico' : 'Quitado'}: no se importa ni crea nada.${muestra && (muestra.original || muestra.texto) ? ` «${esc((muestra.original || muestra.texto).slice(0, 70))}${(muestra.original || muestra.texto).length > 70 ? '…' : ''}»` : ''}</p>
      </div></section>`;
    }
    return `<section class="tramo">
      <div class="tramoh">
        <div class="tramotop"><small>${cab}</small><button class="btn ghost sm" data-act="imp-quitar-tema" data-k="${k}" title="No es una tarea: no importar este tema">${ic('trash', 15)} Quitar tema</button></div>
        <b class="tramoveredicto">${post ? `${t.seguro ? 'Es la misma pieza:' : 'Va a:'} “${esc(post.title)}”` : (t.cands.length ? 'Puede ser más de una pieza: elige (★ las más parecidas) o crea una nueva' : 'Contenido nuevo')}</b>
        <select class="sel" data-imp-destino="${k}">
          <option value="nuevo"${t.destino === 'nuevo' ? ' selected' : ''}>➕ Crear una pieza nueva</option>
          ${ops.map((p) => `<option value="${esc(p.id)}"${t.destino === p.id ? ' selected' : ''}>${t.cands.includes(p.id) ? '★ ' : ''}${esc(p.title.slice(0, 54))}</option>`).join('')}
        </select>
        ${t.destino === 'nuevo' ? `<div class="row2" style="margin-top:8px">
          <input class="field" data-imp-titulo="${k}" placeholder="Título de la pieza" value="${esc(t.titulo)}">
          <input class="field" data-imp-proyecto="${k}" list="camps2" placeholder="Proyecto" value="${esc(t.proyecto)}"></div>` : ''}
        <div class="estadorow"><span>Estado</span>
          <select class="sel" data-imp-estado="${k}">
            ${post ? `<option value=""${!t.estado ? ' selected' : ''}>Dejar en ${esc(statusOf(post.status).name)}</option>` : ''}
            ${STATUSES.filter((x) => !post || x.id !== post.status).map((x) => `<option value="${x.id}"${t.estado === x.id ? ' selected' : ''}>${post ? 'Pasar a ' : ''}${esc(x.name)}</option>`).join('')}
          </select></div>
        ${t.motivo ? `<p class="hint">${t.estado ? `→ ${esc(statusOf(t.estado).name)}: ` : ''}${esc(t.motivo)}.</p>` : ''}
        <div class="cambios">
          <b>${cambios.length ? `${cambios.length} cambio${cambios.length === 1 ? '' : 's'} pedido${cambios.length === 1 ? '' : 's'}${cambios.length !== nuevos.length ? ` · ${nuevos.length} nuevo${nuevos.length === 1 ? '' : 's'}` : ''}` : (aprob ? 'Sin cambios: lo aprobaron ✅' : 'Sin cambios pedidos')}</b>
          ${cambios.length ? `<ol>${cambios.map(([m]) => `<li${m.yaPedido ? ' class="ya"' : ''}>${esc(m.texto || '(audio por transcribir)')}${m.yaPedido ? ` <small>(${esc(m.yaPedido)})</small>` : ''}</li>`).join('')}</ol>` : ''}
        </div>
      </div>
      <div class="implist">${del.map(([m, i]) => fila(m, i)).join('')}</div>
    </section>`;
  }).join('');

  $('#panel').innerHTML = `<div class="ph"><button class="iconbtn" data-act="imp-volver">${ic('left')}</button><h2>Revisar e importar</h2><span style="width:40px"></span></div>
    <div class="pb" id="imp-pb">
      <div class="impres"><b>${cambiosTot} cambio${cambiosTot === 1 ? '' : 's'} detectado${cambiosTot === 1 ? '' : 's'}</b> en ${nTramos === 1 ? 'una pieza' : nTramos + ' temas'} · ${utiles.length} mensaje${utiles.length === 1 ? '' : 's'}${charla ? ` · ${charla} de pura conversación quedan fuera` : ''}</div>
      <p class="hint">Se guarda solo lo técnico, escrito de forma objetiva. Lo que escriban directo en la app no se toca.</p>
      ${(() => {
        const pend = IMP.msgs.filter((m) => m.audio && m.trans === 'pendiente' && !(IMP.tramos[m.tramo] || {}).descartado).length;
        return pend ? `<div class="impaudios"><span>${ic('mic', 16)} ${pend} audio${pend === 1 ? '' : 's'} sin transcribir.</span><button class="btn ghost sm" data-act="imp-transcribir">Transcribir ${pend === 1 ? '' : 'todos'}</button></div>
          <p class="hint">La transcripción se hace en este teléfono: la primera vez descarga unos 80 MB.${isIOS() ? ' En iPhone puede tardar y, con muchos audios, cerrar la app: si pasa, escribe lo importante a mano.' : ''} Puedes importar sin transcribirlos.</p>` : '';
      })()}
      ${sin.length ? `<p class="hint">No reconocí a: ${sin.map(esc).join(', ')}. Sus mensajes quedarán a tu nombre.</p>` : ''}
      <datalist id="camps2">${camps.map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
      ${bloques || '<p class="hint">No hay mensajes que importar.</p>'}
    </div>
    <div class="pf">${IMP.compartido ? `<button class="btn ghost" data-act="imp-descartar">Descartar</button>` : `<button class="btn ghost" data-act="imp-todas-fotos">${ic('image', 16)} Pegar fotos</button>`}
      <button class="btn" data-act="imp-ok">Importar</button></div>`;
  if ($('#imp-pb')) $('#imp-pb').scrollTop = sc;
  hacerMiniaturas();
}

/* Fotos de la importación: del zip se sacan recién cuando se usan, y en pantalla va una miniatura liviana
   (en iPhone, abrir decenas de fotos en tamaño completo hace que Safari cierre la página) */
const fotoTipo = (f) => ((f.file ? f.file.type : f.type) || '');
const fotoNombre = (f) => ((f.file ? f.file.name : f.name) || 'archivo');
async function fotoArchivo(f) {
  if (f.file) return f.file;
  const b = await f.entrada.blob(f.type);
  return new File([b], f.name, { type: f.type || b.type });
}
function soltarFoto(m) {
  if (!m || !m.foto) return;
  if (m.foto.blobUrl) URL.revokeObjectURL(m.foto.blobUrl);
  if (m.foto.thumb && m.foto.thumb !== m.foto.blobUrl) URL.revokeObjectURL(m.foto.thumb);
}
async function miniatura(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const r = Math.min(1, 320 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * r)); c.height = Math.max(1, Math.round(img.naturalHeight * r));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    img.src = '';
    const b = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.72));
    c.width = c.height = 0;
    return b ? URL.createObjectURL(b) : '';
  } finally { URL.revokeObjectURL(url); }
}
let haciendoMiniaturas = false;
async function hacerMiniaturas() {
  if (haciendoMiniaturas || !IMP) return;
  haciendoMiniaturas = true;
  try {
    for (;;) {
      const yo = IMP;
      if (yo && yo.importando) break; // mientras sube, no se gasta memoria en miniaturas
      const i = yo ? yo.msgs.findIndex((m) => m.foto && !m.foto.thumb && !m.foto.sinMini && fotoTipo(m.foto).startsWith('image/')) : -1;
      if (i < 0) break;
      const m = yo.msgs[i];
      try { m.foto.thumb = await miniatura(m.foto.file || await m.foto.entrada.blob(m.foto.type)); }
      catch (e) { m.foto.sinMini = true; }
      if (IMP !== yo) break;
      const el = document.querySelector(`img[data-thumb="${i}"]`);
      if (el && m.foto.thumb) el.src = m.foto.thumb;
    }
  } finally { haciendoMiniaturas = false; }
}

// Recibe una imagen pegada o elegida y la deja junto a su mensaje
function ponerFoto(i, file) {
  const m = IMP.msgs[i];
  if (!m) return;
  soltarFoto(m);
  m.foto = { file };
  m.usar = true;
  IMP.objetivoFoto = null;
  renderImport();
}
function siguienteSlot() {
  return IMP.msgs.findIndex((m) => m.usar && m.adjunto && m.adjunto.kind === 'imagen' && !m.foto);
}

async function hacerImport() {
  syncImport();
  if (IMP.importando) return;
  const btn = $('[data-act="imp-ok"]'); if (btn) btn.disabled = true;
  try {
    if (IMP.msgs.some((m) => m.usar && m.audio && ['espera', 'cargando', 'escuchando'].includes(m.trans) && !m.texto)) {
      toast('Espera a que terminen de transcribirse los audios', 3500); if (btn) btn.disabled = false; return;
    }
    const elegidos = IMP.msgs.filter((m) => m.usar && !m.repetido && (m.texto || m.foto) && !(IMP.tramos[m.tramo] || {}).descartado);
    if (!elegidos.length && !IMP.tramos.some((t) => t && !t.descartado && t.estado && t.destino !== 'nuevo')) { toast('No hay mensajes marcados'); if (btn) btn.disabled = false; return; }
    const grupos = new Map();
    elegidos.forEach((m) => {
      const t = IMP.tramos[m.tramo] || IMP.tramos.find(Boolean);
      const clave = t.destino === 'nuevo' ? 'nuevo:' + m.tramo : t.destino;
      if (!grupos.has(clave)) grupos.set(clave, { t, msgs: [] });
      grupos.get(clave).msgs.push(m);
    });
    let totM = 0, totF = 0, totC = 0, totE = 0, totN = 0, ultimo = null;
    // también los temas donde solo cambia el estado (sin mensajes nuevos que guardar)
    IMP.tramos.forEach((t, k) => {
      if (!t || t.descartado || !t.estado || t.destino === 'nuevo') return;
      if (![...grupos.values()].some((g) => g.t === t)) grupos.set('estado:' + k, { t, msgs: [] });
    });
    IMP.importando = true;
    cargando('Importando…', 'Preparando');
    await respirar();
    let g = 0;
    for (const { t, msgs } of grupos.values()) {
      g++;
      IMP.etapa = grupos.size > 1 ? `Pieza ${g} de ${grupos.size}` : '';
      const r = await importarEn(t, msgs);
      totM += r.nuevos; totF += r.fotos; totC += r.cambios; totE += r.estado ? 1 : 0; totN += r.nueva ? 1 : 0; ultimo = r.post;
    }
    if (IMP.desdeCache) await borrarCompartidos();
    const varias = grupos.size > 1;
    IMP = null; closeSheet(); renderAll(); renderBanner();
    const extra = [totE ? `${totE} estado${totE === 1 ? '' : 's'} actualizado${totE === 1 ? '' : 's'}` : '', totN ? `${totN} pieza${totN === 1 ? '' : 's'} nueva${totN === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ');
    toast(`Listo: ${totM} comentario${totM === 1 ? '' : 's'}, ${totC} cambio${totC === 1 ? '' : 's'} a pendientes y ${totF} archivo${totF === 1 ? '' : 's'}${varias ? ` en ${grupos.size} piezas` : ` en “${ultimo.title}”`}${extra ? ' · ' + extra : ''}`, 5200);
    if (!varias && ultimo) setTimeout(() => openEditor(ultimo.id), 350);
  } catch (e) {
    console.error(e); sinCargando(); if (IMP) IMP.importando = false; toast('No se pudo importar: ' + (e.message || e), 6000);
    if (btn) btn.disabled = false;
  }
}

async function importarEn(t, elegidos) {
  let post, viejo = null;
  if (t.destino === 'nuevo') {
    post = {
      id: uid(), title: (t.titulo || '').trim() || 'Pedido del equipo', caption: '', notes: '', hashtags: '',
      campaign: (t.proyecto || '').trim(), date: elegidos[0].dia || today(), time: '',
      status: 'diseno', assignees: [...new Set(elegidos.map((m) => m.persona).filter(Boolean))],
      format: formatoDe(elegidos.map((m) => m.original || m.texto).join(' '), elegidos),
      platforms: /\b(reel|carrusel|story|historia|instagram|post)\b/i.test(elegidos.map((m) => m.original || m.texto).join(' ')) ? ['instagram'] : [],
      priority: 'normal', links: [], files: [], checklist: []
    };
    if (!post.assignees.includes(S.me.id)) post.assignees.push(S.me.id);
  } else {
    viejo = S.db.posts.find((p) => p.id === t.destino);
    if (!viejo) throw new Error('esa pieza ya no existe');
    post = clone(viejo);
  }

  // 1) fotos y archivos al repositorio
  const conFoto = elegidos.filter((m) => m.foto);
  for (let k = 0; k < conFoto.length; k++) {
    const m = conFoto[k];
    cargando('Importando…', `${IMP && IMP.etapa ? IMP.etapa + ' · ' : ''}Subiendo archivo ${k + 1} de ${conFoto.length}`);
    await respirar();
    const base = slugify(post.title, 'foto').slice(0, 34).replace(/-+$/, '');
    const n = post.files.filter((f) => (f.base || '').startsWith(base)).length + 1;
    const ext = fotoTipo(m.foto).startsWith('image/') ? 'jpg' : (fotoNombre(m.foto).split('.').pop() || 'bin').toLowerCase();
    try {
      const r = await store.upload(await fotoArchivo(m.foto), { dir: projectName(post), name: `${base}-${n}-v1.${ext}` });
      m.archivo = archivoSubido(Object.assign({ id: uid(), by: m.persona || S.me.id, at: m.at, base: `${base}-${n}`, version: 1 }, r));
      post.files.push(m.archivo);
    } catch (e) { toast('No se pudo subir un archivo: ' + (e.message || e), 4000); }
  }

  // 2) los cambios pedidos pasan a pendientes, sin repetir lo que ya estaba
  let cambios = 0;
  elegidos.filter((m) => m.pendiente && m.texto && !m.yaPedido).forEach((m) => {
    const tx = m.texto.length > 160 ? m.texto.slice(0, 160) + '…' : m.texto;
    const etiqueta = `${person(m.persona || S.me.id).name}: ${tx}`;
    if (!post.checklist.some((c) => c.text === etiqueta || W().parecido(c.text, tx) >= 0.8)) { post.checklist.push({ id: uid(), text: etiqueta, done: false }); cambios++; }
  });

  // 3) enlaces que aparezcan
  elegidos.forEach((m) => m.enlaces.forEach((u) => {
    const url = normUrl(u);
    if (url && !post.links.some((l) => l.url === url)) post.links.push({ id: uid(), label: 'Enlace', url });
  }));

  post.updatedAt = nowISO(); post.updatedBy = S.me.id;
  if (!viejo) {
    if (t.estado) post.status = t.estado;
    Object.assign(post, { createdAt: nowISO(), createdBy: S.me.id, statusChangedAt: t.estadoAt || nowISO(), revisions: post.status === 'cambios' ? 1 : 0, publishedAt: post.status === 'publicado' ? (t.estadoAt || nowISO()) : null });
  } else {
    Object.assign(post, { createdAt: viejo.createdAt, createdBy: viejo.createdBy, revisions: viejo.revisions || 0, statusChangedAt: viejo.statusChangedAt, publishedAt: viejo.publishedAt || null });
    if (t.estado && t.estado !== viejo.status) {
      post.status = t.estado;
      post.statusChangedAt = t.estadoAt && t.estadoAt > (viejo.statusChangedAt || '') ? t.estadoAt : nowISO();
      if (t.estado === 'cambios') post.revisions += 1;
      post.publishedAt = t.estado === 'publicado' ? post.statusChangedAt : null;
    }
  }
  await save('posts', post);
  const estadoCambio = viejo ? (viejo.status !== post.status) : false;
  if (!viejo) await log(post, 'created', 'creó la pieza');
  if (estadoCambio) {
    await log(post, 'status', `movió de ${statusOf(viejo.status).name} a ${statusOf(post.status).name}`, { from: viejo.status, to: post.status });
    await notify('status', post, post.assignees, `movió “${post.title}” a ${statusOf(post.status).name}`);
  }

  // 4) los mensajes como comentarios, con su fecha y su autor
  cargando('Importando…', `${IMP && IMP.etapa ? IMP.etapa + ' · ' : ''}Guardando comentarios y pendientes`);
  await respirar();
  const previos = idsImportados(post.id);
  // Fotos seguidas de la misma persona, sin texto, van juntas en un solo comentario
  const porGuardar = [];
  for (const m of elegidos) {
    const id = impId(m);
    if (previos.has(id)) continue;
    const autor = m.persona || S.me.id;
    if (!m.texto) {
      if (!m.archivo) continue;
      const ult = porGuardar[porGuardar.length - 1];
      if (ult && ult.soloFotos && ult.author === autor && new Date(m.at) - new Date(ult.hasta) < 15 * 6e4) {
        ult.fileIds.push(m.archivo.id); ult.impIds.push(id); ult.hasta = m.at;
      } else porGuardar.push({ soloFotos: true, author: autor, createdAt: m.at, hasta: m.at, fileIds: [m.archivo.id], impIds: [id] });
      continue;
    }
    const ult = porGuardar[porGuardar.length - 1];
    if (ult && !ult.soloFotos && ult.author === autor && ult.text === m.texto && new Date(m.at) - new Date(ult.createdAt) < 6 * 3600e3) {
      if (m.archivo) ult.fileIds.push(m.archivo.id);   // el mismo texto mandado otra vez con otro archivo
      ult.impIds.push(id);
      continue;
    }
    porGuardar.push({ author: autor, text: m.texto, createdAt: m.at, fileIds: m.archivo ? [m.archivo.id] : [], impIds: [id] });
  }
  let nuevos = 0;
  for (const c of porGuardar) {
    const n = c.fileIds.length;
    await save('comments', {
      id: uid(), postId: post.id, author: c.author,
      text: c.soloFotos ? (n === 1 ? 'Archivo de referencia.' : `${n} archivos de referencia.`) : c.text,
      createdAt: c.createdAt, via: 'imp', impId: c.impIds[0], impIds: c.impIds.length > 1 ? c.impIds : undefined,
      fileIds: c.fileIds
    });
    c.impIds.forEach((x) => previos.add(x)); nuevos++;
  }
  if (nuevos || cambios) await log(post, 'edit', `sumó ${nuevos} observaci${nuevos === 1 ? 'ón' : 'ones'}${cambios ? ` y ${cambios} pendiente${cambios === 1 ? '' : 's'}` : ''}`);
  if (cambios) await notify('update', post, post.assignees, `sumó ${cambios} cambio${cambios === 1 ? '' : 's'} pendiente${cambios === 1 ? '' : 's'} en “${post.title}”`);
  return { post, nuevos, fotos: conFoto.length, cambios, estado: estadoCambio, nueva: !viejo };
}

const formatoDe = (t, msgs) => (msgs && msgs.filter((m) => m.adjunto && m.adjunto.kind === 'video').length > (msgs || []).filter((m) => m.adjunto && m.adjunto.kind === 'imagen').length ? 'reel' : null) || [[/\breels?\b/i, 'reel'], [/\bcarrusel/i, 'carrusel'], [/\b(stor(y|ies)|historias?)\b/i, 'story'], [/\b(p[áa]gina|sitio|web|formulario)\b/i, 'web'],
  [/\b(carpeta|impres|imprenta|folleto)/i, 'grafica'], [/\bbanner/i, 'banner'], [/\bvideo/i, 'video'], [/\bpdf\b/i, 'pdf']].find(([re]) => re.test(t || ''))?.[1] || 'post';

/* ---------- el "+" de Javi: pieza nueva o importar ---------- */
function openAgregar() {
  openSheet(`<div class="ph"><h2>Agregar</h2><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button></div>
    <div class="pb agregar">
      <button class="opt2" data-act="new-pieza">${ic('plus', 22)}<span><b>Nueva pieza</b><small>Crear una pieza a mano</small></span></button>
      <label class="opt2">${ic('folder', 22)}<span><b>Importar zip de conversación</b><small>El .zip exportado de WhatsApp (con fotos y audios). Actualiza el estado de las piezas o crea las que falten.</small></span>
        <input type="file" id="zip-in" accept=".zip,application/zip,application/x-zip-compressed" hidden></label>
      <button class="opt2" data-act="msg-abrir">${ic('send', 22)}<span><b>Avisar al equipo</b><small>Mandar un mensaje a Flavio y Maca, al celular y a la campana, sin subir ni cambiar nada</small></span></button>
      <button class="opt2" data-act="imp-abrir">${ic('msg', 22)}<span><b>Pegar mensajes</b><small>Texto copiado de WhatsApp o un chat exportado sin archivos</small></span></button>
      <label class="opt2">${ic('copy', 22)}<span><b>Importar un documento</b><small>Un .md o .txt con varias publicaciones (guion, copy y voz en off). Reconoce cuáles son publicaciones y cuál es el contexto.</small></span>
        <input type="file" id="doc-in" accept=".md,.markdown,.txt,text/markdown,text/plain" hidden></label>
    </div>`);
}

/* La pantalla para revisar lo que trae el documento antes de crear nada */
let DOC = null;
async function importarDoc(file) {
  if (!file) return;
  if (!puedeImportar()) { toast('Primero entra con tu clave'); return; }
  openSheet(`<div class="ph"><h2>Importar documento</h2><span style="width:40px"></span></div><div class="pb" style="min-height:240px"></div>`, true);
  cargando('Leyendo el documento…', `${file.name} · ${prettySize(file.size)}`);
  await respirar();
  let texto = '';
  try { texto = await file.text(); }
  catch (e) { sinCargando(); toast('No se pudo leer el documento: ' + ((e && e.message) || e), 6000); closeSheet(); return; }
  const r = leerDocumento(texto, file.name);
  sinCargando();
  if (!r.piezas.length) {
    openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Importar documento</h2><span style="width:40px"></span></div>
      <div class="pb"><div class="empty"><b>No encontré publicaciones</b>Este documento no trae secciones con copy ni con guión. Un documento sirve si cada publicación va en su propio título (“## 1. Nombre”) con su copy y, si lo tiene, su tabla de guión.</div></div>`, true);
    return;
  }
  DOC = { nombre: file.name, titulo: r.titulo, intro: r.intro, piezas: r.piezas, contexto: r.contexto, campana: r.titulo.split(/\s[—–·|:]\s/)[0].trim().slice(0, 60), estado: 'idea' };
  DOC.piezas.forEach((p) => { p.repetida = S.db.posts.some((x) => clave(x.title) === clave(p.titulo)); if (p.repetida) p.usar = false; });
  renderDoc();
}
function renderDoc() {
  if (!DOC) return;
  const elegidas = DOC.piezas.concat(DOC.contexto).filter((p) => p.usar);
  const fila = (p, i, esCtx) => `<label class="docfila${p.usar ? ' on' : ''}${esCtx ? ' ctx' : ''}">
    <span class="cb2"><input type="checkbox" data-act="doc-usar" data-i="${i}" data-ctx="${esCtx ? 1 : 0}"${p.usar ? ' checked' : ''}><span>${ic('check', 16)}</span></span>
    <span class="doct">
      <b>${p.numero ? esc(p.numero) + '. ' : ''}${esc(p.titulo)}</b>
      <small>${[esCtx ? 'contexto del documento' : formatName(p.formato), p.fecha ? cap(fmtShort(p.fecha)) : 'sin fecha',
        p.guionTabla ? `estructura de ${p.guionTabla.filas.length} filas` : "", p.caption ? 'con copy' : '',
        p.enlaces.length ? `${p.enlaces.length} enlace${p.enlaces.length === 1 ? '' : 's'}` : ''].filter(Boolean).map(esc).join(' · ')}</small>
      ${p.repetida ? '<small class="docrep">Ya existe una pieza con este nombre</small>' : ''}
    </span></label>`;
  $('#panel').innerHTML = `<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>Revisar e importar</h2><span style="width:40px"></span></div>
    <div class="pb" id="doc-pb">
      <div class="docdoc"><b>${esc(DOC.titulo)}</b><small>${esc(DOC.nombre)} · ${DOC.piezas.length} ${DOC.piezas.length === 1 ? 'publicación' : 'publicaciones'} y ${DOC.contexto.length} ${DOC.contexto.length === 1 ? 'sección' : 'secciones'} de contexto</small></div>
      <label class="lbl">Publicaciones <small>${DOC.piezas.filter((p) => p.usar).length} de ${DOC.piezas.length}</small></label>
      ${DOC.piezas.map((p, i) => fila(p, i, false)).join('')}
      ${DOC.contexto.length ? `<label class="lbl">Contexto <small>no son publicaciones</small></label>
        <p class="hint" style="margin-top:0">Esto es lo que el documento cuenta alrededor: lo que ya está publicado, las tendencias, los datos por confirmar y las fuentes. No se importa, salvo que lo marques.</p>
        ${DOC.contexto.map((p, i) => fila(p, i, true)).join('')}` : ''}
      <label class="lbl">Campaña <small>agrupa estas piezas en la carta Gantt</small></label>
      <input class="field" id="doc-camp" value="${esc(DOC.campana)}" placeholder="Ej. 10 publicaciones Neorigen">
      <label class="lbl">Entran como</label>
      <div class="chips">${STATUSES.slice(0, 4).map((st) => `<button class="chip${DOC.estado === st.id ? ' on' : ''}" style="--c:${st.color}" data-act="doc-estado" data-v="${st.id}">${esc(st.name)}</button>`).join('')}</div>
      <p class="hint">Cada publicación entra con su copy (con los hashtags), su guión en tabla, la idea y las láminas en las notas internas, y las fuentes como enlaces.</p>
    </div>
    <div class="pf"><button class="btn block" data-act="doc-crear"${elegidas.length ? '' : ' disabled'}>Crear ${elegidas.length} pieza${elegidas.length === 1 ? '' : 's'}</button></div>`;
}
async function crearDesdeDoc() {
  if (!DOC || !requireWrite()) return;
  const c = $('#doc-camp');
  if (c) DOC.campana = c.value.trim();
  const elegidas = DOC.piezas.concat(DOC.contexto).filter((p) => p.usar);
  if (!elegidas.length) return;
  cargando('Creando las piezas…', `${elegidas.length} en total`);
  const at = nowISO();
  let hechas = 0;
  for (const p of elegidas) {
    cargando('Creando las piezas…', `${hechas + 1} de ${elegidas.length} · ${p.titulo}`);
    await respirar();
    const post = {
      id: uid(), title: p.titulo, caption: p.caption || '', notes: p.notas || '', hashtags: '',
      guion: '', guionTabla: p.guionTabla ? asegurarIds(p.guionTabla) : null, guionNotas: [], campaign: DOC.campana || '',
      date: p.fecha || '', time: '', inicio: '',
      platforms: p.contexto ? [] : ['instagram'], format: p.formato || 'post',
      status: DOC.estado || 'idea', assignees: [S.me.id], priority: 'normal',
      links: (p.enlaces || []).map((l) => ({ id: uid(), label: l.label.slice(0, 60), url: l.url })),
      files: [], checklist: [], artefactos: [], versionesTexto: [], marca: [],
      createdAt: at, createdBy: S.me.id, updatedAt: at, updatedBy: S.me.id,
      statusChangedAt: at, revisions: 0, publishedAt: null
    };
    sincronizarGuion(post, false);   // la estructura trae su guión de voz hecho
    try {
      await save('posts', post);
      await log(post, 'created', `creó la pieza desde “${DOC.titulo}”`);
      hechas++;
    } catch (e) { console.error(e); }
  }
  sinCargando();
  closeSheet();
  DOC = null;
  renderAll();
  toast(`${hechas} pieza${hechas === 1 ? '' : 's'} creada${hechas === 1 ? '' : 's'} desde el documento`, 5000);
}

/* Aviso de "cargando" encima de la hoja: puede tardar, pero siempre se ve que está trabajando */
const respirar = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); // deja que se pinte la pantalla
function cargando(titulo, detalle) {
  const panel = $('#panel'); if (!panel) return;
  let c = $('#impcarga');
  if (!c) { c = document.createElement('div'); c.id = 'impcarga'; c.setAttribute('role', 'status'); panel.appendChild(c); }
  c.innerHTML = `<div class="impcarga-in"><span class="giro" aria-hidden="true"></span><b>${esc(titulo)}</b>${detalle ? `<small>${esc(detalle)}</small>` : ''}<small class="nota">Puede tardar un poco. No cierres la app.</small></div>`;
}
function sinCargando() { const c = $('#impcarga'); if (c) c.remove(); }

// Abre el .zip, busca el chat y sus archivos, y deja todo listo para revisar
async function importarZip(file) {
  if (!file) return;
  if (!puedeImportar()) { toast('Primero entra con tu clave'); return; }
  openSheet(`<div class="ph"><h2>Importar conversación</h2><span style="width:40px"></span></div><div class="pb" style="min-height:260px"></div>`, true);
  cargando('Abriendo la conversación…', `${file.name} · ${prettySize(file.size)}`);
  await respirar();
  try {
    const entradas = await window.Zip.read(file);
    cargando('Leyendo los mensajes…', `${entradas.length} archivo${entradas.length === 1 ? '' : 's'} en el zip`);
    await respirar();
    const txts = entradas.filter((e) => /\.txt$/i.test(e.name));
    const chat = txts.find((e) => /chat|whatsapp/i.test(e.name)) || txts.sort((a, b) => b.size - a.size)[0];
    if (!chat) { sinCargando(); closeSheet(); toast('Ese zip no trae el texto de la conversación (.txt)', 5000); return; }
    const msgs = W().parse(await chat.text());
    if (!msgs.length) { sinCargando(); closeSheet(); toast('No reconocí mensajes en esa conversación', 5000); return; }
    cargando('Ordenando por temas…', `${msgs.length} mensajes`);
    await respirar();
    const porNombre = new Map(entradas.map((e) => [e.name.toLowerCase(), e]));
    const TIPO = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', mp4: 'video/mp4', mov: 'video/quicktime', '3gp': 'video/3gpp', opus: 'audio/ogg', ogg: 'audio/ogg', m4a: 'audio/mp4', mp3: 'audio/mpeg', aac: 'audio/aac', wav: 'audio/wav', pdf: 'application/pdf' };
    let fotos = 0, audios = 0;
    for (const m of msgs) {
      const e = m.adjunto && m.adjunto.name && porNombre.get(m.adjunto.name.toLowerCase());
      if (!e) continue;
      const ext = (e.name.split('.').pop() || '').toLowerCase();
      const ref = { entrada: e, name: e.name, type: TIPO[ext] || '', size: e.size };
      if (m.adjunto.kind === 'audio') { m.audio = ref; m.trans = 'pendiente'; audios++; }
      else if (m.adjunto.kind === 'sticker' || m.adjunto.kind === 'contacto') continue;
      else { m.foto = ref; fotos++; if (m.adjunto.kind === 'video' && e.size > 20e6) m.pesado = true; }
    }
    IMP = { paso: 2, texto: '', msgs: [], tramos: [], sinMapear: {}, compartido: false, zip: file.name };
    prepararImport(msgs);
    msgs.forEach((m) => { if (m.pesado) m.usar = false; }); // los videos muy pesados, mejor al Drive
    openSheet(sheetOpen ? null : '', true);
    renderImport();
    toast(`${msgs.length} mensajes · ${fotos} archivo${fotos === 1 ? '' : 's'} · ${audios} audio${audios === 1 ? '' : 's'}`, 3000);
  } catch (e) { console.error(e); sinCargando(); closeSheet(); toast('No se pudo abrir el zip: ' + (e.message || e), 6000); }
}

/* ---------- lo que llega reenviado desde WhatsApp (Compartir → Cronograma) ---------- */
const CACHE_COMP = 'crono-compartido';
const urlComp = (k) => new URL('__compartido/' + k, location.href.split(/[?#]/)[0]).href;
async function leerCompartidos() {
  if (!('caches' in window)) return [];
  try {
    const c = await caches.open(CACHE_COMP);
    const r = await c.match(urlComp('lista'));
    return r ? await r.json() : [];
  } catch (e) { return []; }
}
async function guardarCompartido(item) {
  try {
    const c = await caches.open(CACHE_COMP);
    const lista = await leerCompartidos();
    lista.push(item);
    await c.put(urlComp('lista'), new Response(JSON.stringify(lista), { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) { /* sin caché: se pierde */ }
}
async function borrarCompartidos() {
  try { await caches.delete(CACHE_COMP); } catch (e) { /* nada */ }
  S.compartidos = 0;
}
async function revisarCompartidos(abrir) {
  const lista = await leerCompartidos();
  S.compartidos = lista.length;
  if (S.me) renderBanner();
  if (abrir && lista.length) {
    if (!puedeImportar()) { toast(store.canWrite ? 'Solo Javi puede sumar mensajes reenviados' : 'Primero entra con tu clave para guardar lo reenviado', 4000); return; }
    await abrirCompartidos(lista);
  }
}
function msgSuelto(texto, at, extra) {
  const d = new Date(at);
  return Object.assign({
    id: 'sh' + Math.random().toString(36).slice(2, 8), at: d.toISOString(), dia: ymd(d),
    hora: pad(d.getHours()) + ':' + pad(d.getMinutes()), autor: '', persona: null, manual: true,
    texto: texto || '', adjunto: null, enlaces: ((texto || '').match(URLS) || []).map((u) => u.replace(/[),.]+$/, '')),
    pide: false, aprueba: false, sistema: false, foto: null
  }, extra || {});
}
async function abrirCompartidos(lista) {
  const c = await caches.open(CACHE_COMP);
  for (const it of lista) {
    const files = [];
    for (const f of it.files || []) {
      const r = await c.match(urlComp(f.key));
      if (!r) continue;
      const blob = await r.blob();
      files.push(new File([blob], f.name || f.key, { type: f.type || blob.type }));
    }
    it.archivos = files;
  }
  await abrirItems(lista, true);
}
// Arma la revisión con lo que llegó: textos (sueltos o copiados con autor y hora), fotos y audios
async function abrirItems(lista, desdeCache) {
  const msgs = [];
  for (const it of lista) {
    const texto = [it.title, it.text, it.url].filter((x) => x && String(x).trim()).join('\n').trim();
    const deChat = texto ? W().parse(texto) : [];
    let conTexto = null;
    if (deChat.length) deChat.forEach((m) => msgs.push(m));                 // varios mensajes copiados con su autor y hora
    else if (texto) { conTexto = msgSuelto(texto, it.at); msgs.push(conTexto); }
    for (const file of it.archivos || []) {
      if (/^audio\//.test(file.type) || /\.(opus|ogg|m4a|mp3|wav|aac)$/i.test(file.name)) {
        msgs.push(msgSuelto('', it.at, { audio: file, trans: 'pendiente', adjunto: { kind: 'audio', name: '' } }));
      } else if (conTexto && !conTexto.foto) {                                // foto con su texto: van juntos
        conTexto.foto = { file };
      } else {
        msgs.push(msgSuelto('', it.at, { foto: { file }, adjunto: { kind: /^image\//.test(file.type) ? 'imagen' : 'documento', name: file.name } }));
      }
    }
  }
  if (!msgs.length) { if (desdeCache) await borrarCompartidos(); else toast('No encontré nada para importar'); return; }
  msgs.sort((a, b) => a.at.localeCompare(b.at));
  IMP = { paso: 2, texto: '', msgs: [], tramos: [], sinMapear: {}, compartido: true, desdeCache: !!desdeCache };
  prepararImport(msgs);
  openSheet(sheetOpen ? null : '', true); // si ya hay una hoja abierta, se reusa (cerrarla y abrir otra se pisan)
  renderImport();
  const audios = IMP.msgs.filter((m) => m.audio);
  if (!isIOS() && audios.length && audios.length <= 3) { audios.forEach((m) => { m.trans = 'espera'; }); transcribirPendientes(); }
}

// iPhone no deja aparecer en "Compartir": se copia en WhatsApp y se pega aquí (texto y foto)
async function pegarLoCopiado() {
  const it = { at: nowISO(), text: '', archivos: [] };
  try {
    if (navigator.clipboard && navigator.clipboard.read) {
      for (const item of await navigator.clipboard.read()) {
        const img = item.types.find((t) => t.startsWith('image/'));
        if (img) { const b = await item.getType(img); it.archivos.push(new File([b], `copiada-${Date.now()}.${img.split('/')[1] || 'png'}`, { type: img })); }
        if (item.types.includes('text/plain')) it.text += (it.text ? '\n' : '') + await (await item.getType('text/plain')).text();
      }
    } else if (navigator.clipboard && navigator.clipboard.readText) it.text = await navigator.clipboard.readText();
  } catch (e) { /* sin permiso: queda el campo para pegar a mano */ }
  if (!it.text.trim() && !it.archivos.length) { toast('No hay nada copiado. En WhatsApp: mantén apretado el mensaje → Copiar.', 4500); return; }
  if (W().parse(it.text).length && !it.archivos.length) { IMP.texto = it.text; const ta = $('#imp-texto'); if (ta) ta.value = it.text; leerConversacion(); return; }
  await abrirItems([it], false);
}
async function elegirArchivosImport(files) {
  if (!files.length) return;
  await abrirItems([{ at: nowISO(), text: (($('#imp-texto') || {}).value || '').trim(), archivos: [...files] }], false);
}

/* ---------- transcribir audios (en el mismo teléfono, sin mandarlos a ningún lado) ---------- */
// La transcripción corre en un worker (transcriptor.js): si corriera aquí, la página dejaría de responder mientras escucha
const TRANS = { worker: null, progreso: 0, corriendo: false, n: 0, esperas: {} };
function trabajador() {
  if (!TRANS.worker) {
    const w = new Worker('transcriptor.js', { type: 'module' });
    w.onmessage = (e) => {
      const d = e.data || {};
      if (d.tipo === 'progreso') {
        if (d.pct !== TRANS.progreso) { TRANS.progreso = d.pct; if (IMP && $('.audiost')) renderImport(); }
        return;
      }
      const esp = TRANS.esperas[d.id];
      if (!esp) return;
      if (d.tipo === 'escuchando') { TRANS.modeloListo = true; if (esp.alEscuchar) esp.alEscuchar(); return; }
      delete TRANS.esperas[d.id];
      clearTimeout(esp.reloj);
      if (d.tipo === 'listo') esp.ok(d.texto); else esp.mal(new Error(d.error || 'no se pudo transcribir'));
    };
    w.onerror = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const err = new Error((e && e.message) || 'no se pudo cargar el transcriptor');
      Object.values(TRANS.esperas).forEach((x) => { clearTimeout(x.reloj); x.mal(err); });
      TRANS.esperas = {};
      w.terminate();
      if (TRANS.worker === w) TRANS.worker = null;
    };
    TRANS.worker = w;
  }
  return TRANS.worker;
}
function transcribirEnFondo(audio, alEscuchar) {
  return new Promise((ok, mal) => {
    const id = ++TRANS.n;
    const reloj = setTimeout(() => { if (TRANS.esperas[id]) { delete TRANS.esperas[id]; mal(new Error('tardó demasiado')); } }, 15 * 60e3);
    TRANS.esperas[id] = { ok, mal, alEscuchar, reloj };
    try { trabajador().postMessage({ id, audio }, [audio.buffer]); }
    catch (e) { clearTimeout(reloj); delete TRANS.esperas[id]; mal(e); }
  });
}
async function audioMono16k(file) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC({ sampleRate: 16000 });
  try {
    const ab = await ctx.decodeAudioData(await file.arrayBuffer());
    if (ab.numberOfChannels < 2) return ab.getChannelData(0);
    const a = ab.getChannelData(0), b = ab.getChannelData(1), out = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) out[i] = (a[i] + b[i]) / 2;
    return out;
  } finally { if (ctx.close) ctx.close(); }
}
async function transcribirPendientes() {
  if (TRANS.corriendo) return;
  TRANS.corriendo = true;
  try {
    while (IMP) {
      const m = IMP.msgs.find((x) => x.audio && x.trans === 'espera');
      if (!m) break;
      try {
        m.trans = 'cargando'; renderImport();
        const archivo = m.audio.entrada ? await m.audio.entrada.blob(m.audio.type) : m.audio;
        const texto = await transcribirEnFondo(await audioMono16k(archivo), () => { m.trans = 'escuchando'; if (IMP) renderImport(); });
        if (!IMP || !IMP.msgs.includes(m)) break;
        m.original = texto;
        filtrarMensaje(m);
        m.usar = !!m.texto;
        m.trans = 'listo';
      } catch (e) {
        console.warn('transcripción', e);
        m.trans = 'error'; m.usar = true;
      }
      marcarRepetidos();
      IMP && IMP.tramos.forEach((t, k) => { if (t && !t.aMano) sugerirEstado(t, k); }); // un audio puede pedir cambios
      renderImport();
    }
  } finally { TRANS.corriendo = false; }
}

/* Pegar imágenes: dentro del editor van a la pieza; en la importación, al mensaje */
async function pegarImagenes(files) {
  if (!files.length) return;
  if (IMP && sheetOpen && IMP.paso === 2) {
    let i = IMP.objetivoFoto != null ? IMP.objetivoFoto : siguienteSlot();
    for (const f of files) {
      if (i < 0) { toast('No quedan mensajes con foto pendiente'); break; }
      ponerFoto(i, f);
      i = siguienteSlot();
    }
    return;
  }
  if (ED && sheetOpen) {
    if (!esAdmin()) { toast('Mándale la foto a Javi y ella la suma a la entrega'); return; }
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    await onFiles({ files: dt.files, value: '' });
    return;
  }
  toast('Abre una pieza para pegar la foto ahí');
}
document.addEventListener('paste', (e) => {
  if (!S.me) return;
  const t = e.target;
  const escribiendo = t && t.matches && t.matches('input,textarea') && !(IMP && IMP.objetivoFoto != null);
  const items = [...((e.clipboardData && e.clipboardData.items) || [])];
  const imgs = items.filter((i) => i.kind === 'file' && /^image\//.test(i.type)).map((i) => i.getAsFile()).filter(Boolean);
  if (!imgs.length) return;
  if (escribiendo && !ED && !IMP) return;
  e.preventDefault();
  pegarImagenes(imgs.map((f, n) => new File([f], f.name && f.name !== 'image.png' ? f.name : `pegada-${Date.now()}-${n + 1}.png`, { type: f.type })));
});
document.addEventListener('dragover', (e) => { if (sheetOpen && e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
document.addEventListener('drop', async (e) => {
  if (!sheetOpen || !e.dataTransfer || !e.dataTransfer.files.length) return;
  const todo = [...e.dataTransfer.files];
  // Con una pieza abierta se sube cualquier cosa que suelten (fotos, videos, audios, documentos…);
  // los .zip con un index.html adentro siguen quedando como interactivo, que es lo que hace subirArchivos().
  if (ED && !IMP && esAdmin()) { e.preventDefault(); await subirArchivos(todo); return; }
  const imgs = todo.filter((f) => /^image\//.test(f.type));
  if (!imgs.length) return;
  e.preventDefault();
  pegarImagenes(imgs);
});

/* ---------- acciones (clicks) ---------- */
const ACTS = {
  nav: (el) => {
    // tocar la pestaña de Marca vuelve a la primera pantalla, con todas las carpetas
    if (el.dataset.v === 'marca') { S.marcaRuta = ''; S.marcaTodo = false; }
    S.view = el.dataset.v;
    if (!SUBVISTAS.includes(S.view)) localStorage.setItem('crono_view', S.view);
    renderAll(); window.scrollTo(0, 0);
  },
  'det-cols': () => { S.detCols = !S.detCols; renderMain(); },
  'det-sinfecha': () => { DET_FILTROS.sinFecha = !DET_FILTROS.sinFecha; guardarDetFiltros(); renderMain(); },
  'det-limpiar': () => {
    Object.assign(DET_FILTROS, { desde: '', hasta: '', formato: '', sinFecha: true });
    guardarDetFiltros(); renderMain();
    toast('Vuelven las doce semanas de la carta Gantt, con todo el contenido', 3500);
  },
  'det-col': (el) => {
    const id = el.dataset.v;
    const ids = detCols().map((c) => c[0]);
    const i = ids.indexOf(id);
    if (i >= 0) { if (ids.length <= 2) { toast('Deja al menos dos columnas'); return; } ids.splice(i, 1); }
    else ids.push(id);
    guardarDetCols(DET_COLS.map((c) => c[0]).filter((x) => ids.includes(x)));   // siempre en el mismo orden
    renderMain();
  },
  'det-bajar': () => {
    const { ini, fin, filas } = piezasDetalle();
    if (!filas.length) { toast('No hay piezas en estas doce semanas'); return; }
    const blob = new Blob([detalleCsv()], { type: 'text/csv;charset=utf-8' });
    const nombre = `cronograma-${ini}-a-${fin}.csv`;
    try { window.Zip.save(blob, nombre); toast(`${filas.length} piezas en ${nombre} · ábrelo en Excel o Sheets`, 5000); }
    catch (e) { toast('No se pudo bajar: ' + (e.message || e), 4000); }
  },
  'det-imprimir': () => {
    if (S.detCols) { S.detCols = false; renderMain(); }
    /* La hoja ya está armada en la página, así que da igual por dónde se mande a
       imprimir. En iPhone, si el navegador no deja hacerlo desde aquí, se explica cómo. */
    setTimeout(() => {
      try { window.print(); }
      catch (e) { toast('Desde aquí no se puede: usa Compartir → Imprimir del navegador. La hoja sale igual.', 7000); }
    }, 120);
  },
  'cal-detalle': () => {
    S.view = 'calendar'; S.calVista = 'detalle';
    localStorage.setItem('crono_view', 'calendar');
    try { localStorage.setItem('crono_cal_vista', 'detalle'); } catch (e) { /* sin espacio */ }
    renderAll(); window.scrollTo(0, 0);
  },
  'prev-m': () => { S.cursor = new Date(S.cursor.getFullYear(), S.cursor.getMonth() - 1, 1); renderMain(); },
  'next-m': () => { S.cursor = new Date(S.cursor.getFullYear(), S.cursor.getMonth() + 1, 1); renderMain(); },
  today: () => { const d = new Date(); d.setDate(1); S.cursor = d; S.sel = today(); renderMain(); },
  'pick-day': (el) => { S.sel = el.dataset.d; renderMain(); },
  new: (el) => {
    if (!requireWrite()) return;
    if (el.classList.contains('fab') && puedeImportar()) openAgregar(); else openEditor(null, { date: el.dataset.d });
  },
  'new-pieza': () => openEditor(null, {}),
  'open-post': (el) => openEditor(el.dataset.id),
  'status-menu': (el) => openStatusMenu(el.dataset.id),
  'set-status': async (el) => { closeSheet(); await changeStatus(el.dataset.id, el.dataset.v); },
  bell: () => openBell(),
  espacio: () => abrirEspacio(),
  'marca-ir': (el) => irACarpeta(el.dataset.c),
  'marca-ir-hoja': (el) => irACarpeta(el.dataset.c, true),
  'marca-todo': () => { S.marcaTodo = !S.marcaTodo; renderMain(); window.scrollTo(0, 0); },
  'marca-carpeta-menu': (el) => menuCarpeta(el.dataset.c),
  'marca-nueva': (el) => nuevaCarpeta(el.dataset.c || carpetaActual()),
  'carp-crear': async () => {
    if (!esAdmin() || !requireWrite()) return;
    const n = $('#carp-nueva'), p = $('#carp-nueva-padre');
    const nombre = ((n && n.value) || '').trim();
    if (!nombre) { toast('Ponle un nombre a la carpeta'); if (n) n.focus(); return; }
    const padre = infoCarpeta(p ? p.value : '') ? (p ? p.value : '') : '';
    const fila = { id: uid(), nombre, padre, by: S.me.id, at: nowISO() };
    await save('carpetas', fila);
    closeSheet();
    irACarpeta(fila.id);
    toast(`Carpeta “${nombre}” creada`, 3000);
  },
  'carp-guardar': async (el) => {
    const f = infoCarpeta(el.dataset.c); if (!f || f.fija || !requireWrite()) return;
    const n = $('#carp-nombre'), p = $('#carp-padre');
    const nombre = ((n && n.value) || f.nombre).trim() || f.nombre;
    let padre = p ? p.value : f.padre;
    if (subarbol(f.id).has(padre)) padre = f.padre; // una carpeta no puede vivir dentro de sí misma
    const fila = filaCarpeta(f.id);
    await save('carpetas', Object.assign({}, fila, { nombre, padre }));
    closeSheet(); renderMain();
    toast('Guardado');
  },
  'marca-borrar-carpeta': async (el) => {
    const f = infoCarpeta(el.dataset.c); if (!f || f.fija || !requireWrite()) return;
    const dentro = recursosEn(f.id), hijas = hijasDe(f.id);
    const destino = infoCarpeta(f.padre) || infoCarpeta('');
    const quePasa = (dentro.length || hijas.length)
      ? `\n\nLo que tiene dentro (${dentro.length} archivo${dentro.length === 1 ? '' : 's'}${hijas.length ? ` y ${hijas.length} carpeta${hijas.length === 1 ? '' : 's'}` : ''}) pasa a ${destino.raiz ? 'Marca' : destino.nombre}. No se borra nada.`
      : '';
    if (!confirm(`¿Quitar la carpeta “${f.nombre}”?${quePasa}`)) return;
    for (const r of dentro) await save('recursos', Object.assign({}, r, { cat: destino.cat || r.cat, carpeta: destino.fija || destino.raiz ? '' : destino.id }));
    for (const h of hijas) await save('carpetas', Object.assign({}, filaCarpeta(h.id), { padre: destino.id }));
    await removeRow('carpetas', f.id);
    if (carpetaActual() === f.id) S.marcaRuta = destino.id;
    closeSheet(); renderMain();
    toast('Carpeta quitada');
  },
  'marca-enlace-carpeta': async (el) => {
    if (!puedeCompartir()) return;
    const f = infoCarpeta(el.dataset.c) || infoCarpeta('');
    await compartir(enlaceCarpeta(f.id), `${f.raiz ? 'Marca' : f.nombre} · ${CFG.APP_NAME}`);
  },
  'marca-ver': (el) => {
    const r = recursoPorId(el.dataset.id); if (!r) return;
    if (esMediaOAudio(r)) { const lista = mediaMarca(); abrirGaleria(lista, Math.max(0, +el.dataset.i || lista.indexOf(r))); return; }
    if (isPdf(r) && r.path) { window.open(r.path.split('/').map(encodeURIComponent).join('/'), '_blank', 'noopener'); return; }
    if (esAdmin() || r.libre) downloadOne(r); else toast('Ese archivo es solo para ver', 3000);
  },
  'marca-abrir': (el) => {
    const r = recursoPorId(el.dataset.id); if (!r) return;
    if (esMediaOAudio(r)) { abrirGaleria([r], 0); return; }
    if (isPdf(r) && r.path) { window.open(r.path.split('/').map(encodeURIComponent).join('/'), '_blank', 'noopener'); return; }
    if (esAdmin() || r.libre) downloadOne(r);
  },
  'marca-quitar-pieza': (el, e) => {
    if (e) e.stopPropagation();
    if (!ED) return;
    syncDraft();
    ED.d.marca = (ED.d.marca || []).filter((x) => x !== el.dataset.id);
    renderEditor();
  },
  'marca-menu': (el) => { if (esAdmin()) menuRecurso(el.dataset.g); },
  'marca-pedir': async (el) => {
    const r = (S.db.recursos || []).find((x) => x.id === el.dataset.id); if (!r) return;
    if (!requireWrite()) return;
    for (const pid of (CFG.ADMIN_PEOPLE || ['javi'])) {
      if (pid === S.me.id) continue;
      await save('notifications', {
        id: uid(), to: pid, from: S.me.id, postId: null, type: 'review',
        text: `te pidió el archivo “${r.name}” de Marca`, read: false, inApp: true, push: true,
        title: 'Piden un archivo de Marca', body: `${S.me.name} necesita “${r.name}”`.slice(0, 180),
        url: siteBase(), createdAt: nowISO()
      });
    }
    toast('Listo, le avisé a Javi', 3500);
  },
  'rec-guardar': async (el) => {
    const g = grupoPorId(el.dataset.g); if (!g || !requireWrite()) return;
    const n = $('#rec-nombre'), l = $('#rec-libre'), c = $('#rec-carpeta');
    const nombre = ((n && n.value) || g.titulo).trim();
    const libre = !!(l && l.checked);
    const destino = infoCarpeta(c ? c.value : g.carpeta) || infoCarpeta(g.carpeta) || infoCarpeta('');
    for (const x of g.items) {
      const ext = extOf(x);
      await save('recursos', Object.assign({}, x, {
        name: nombre ? `${nombre}${ext ? '.' + ext : ''}` : x.name,
        cat: destino.cat || x.cat, carpeta: destino.fija || destino.raiz ? '' : destino.id, libre
      }));
    }
    closeSheet(); renderMain();
    toast(destino.id !== g.carpeta ? `Movido a ${destino.raiz ? 'Marca' : destino.nombre}` : 'Guardado');
  },
  'marca-bajar': (el) => {
    const g = el.dataset.g ? grupoPorId(el.dataset.g) : null;
    const uno = recursoPorId(el.dataset.id);
    const items = (g ? g.items : (uno ? [uno] : [])).filter((x) => esAdmin() || x.libre);
    if (!items.length) { toast('Ese archivo es solo para ver; pídeselo a Javi con el botón de al lado', 4000); return; }
    if (items.length === 1) { downloadOne(items[0]); return; }
    openSheet(`<div class="ph"><button class="iconbtn" data-act="sheet-close" aria-label="Cerrar">${ic('x')}</button><h2>¿En qué formato?</h2><span style="width:40px"></span></div>
      <div class="pb"><div class="vlist">${items.map((x) => `<button class="vrow" data-act="marca-bajar-uno" data-id="${esc(x.id)}"><b>${esc((extOf(x) || '').toUpperCase())}</b><span>${esc(x.name)}</span><small>${esc(prettySize(x.size))}</small></button>`).join('')}</div>
      <p class="hint">“${esc(g ? g.titulo : '')}” está guardado en ${items.length} formatos.</p></div>`);
  },
  'marca-bajar-uno': (el) => { const r = recursoPorId(el.dataset.id); closeSheet(); if (r) downloadOne(r); },
  'marca-enlace': async (el) => {
    const r = recursoPorId(el.dataset.id); if (!r) return;
    await compartir(urlArchivo(r), r.name);
  },
  'enlace-copiar': async () => {
    if (!ENLACE) return;
    const ok = await copiarTexto(ENLACE.url);
    closeSheet();
    toast(ok ? 'Enlace copiado' : 'No se pudo copiar; selecciónalo y cópialo a mano', 3500);
  },
  'enlace-compartir': async () => {
    if (!ENLACE || !navigator.share) return;
    const datos = { url: ENLACE.url, title: ENLACE.titulo };
    if (ENLACE.texto) datos.text = ENLACE.texto;
    try { await navigator.share(datos); closeSheet(); }
    catch (e) { if (!e || e.name !== 'AbortError') toast('No se pudo abrir el menú de compartir', 3000); }
  },
  'enlace-abrir': () => { if (ENLACE) window.open(ENLACE.url, '_blank', 'noopener'); },
  'file-compartir': async (el) => {
    const hit = findFile(el.dataset.f); if (!hit) return;
    await compartir(urlArchivo(hit.file), hit.file.name);
  },
  'marca-quitar': async (el) => {
    if (!esAdmin() || !requireWrite()) return;
    const g = el.dataset.g ? grupoPorId(el.dataset.g) : null;
    const items = g ? g.items : [recursoPorId(el.dataset.id)].filter(Boolean);
    if (!items.length) return;
    if (!confirm(`¿Quitar “${g ? g.titulo : items[0].name}” de Marca?${items.length > 1 ? `\n\nSon ${items.length} archivos (${items.map((x) => (extOf(x) || '').toUpperCase()).join(', ')}).` : ''}`)) return;
    for (const x of items) await removeRow('recursos', x.id);
    closeSheet(); renderMain();
    for (const x of items) { if (x.path && store.deleteFile) store.deleteFile(x.path, x.sha).catch(() => {}); }
    toast('Quitado de Marca');
  },
  'esp-viejas': async () => {
    const E = ESPACIO; if (!E || !E.viejas.length) return;
    if (!confirm(`¿Soltar ${E.viejas.length} versiones anteriores (${prettySize(E.pesoViejas)})?\n\nSe queda la última versión de cada archivo.`)) return;
    const porPost = new Map();
    E.viejas.forEach((v) => { const l = porPost.get(v.post.id) || []; l.push(v.id); porPost.set(v.post.id, l); });
    await soltarArchivos(E.viejas, 'Soltando versiones', async () => {
      for (const [pid, ids] of porPost) {
        const p = S.db.posts.find((x) => x.id === pid); if (!p) continue;
        p.files = (p.files || []).filter((f) => !ids.includes(f.id));
        ids.forEach((id) => anotarQuitado(p, id));
        await save('posts', p);
      }
    });
  },
  'esp-sueltos': async () => {
    const E = ESPACIO; if (!E || !E.sueltos.length) return;
    if (!confirm(`¿Soltar ${E.sueltos.length} archivos sueltos (${prettySize(E.pesoSueltos)})?\n\nNinguna pieza los está usando.`)) return;
    await soltarArchivos(E.sueltos, 'Soltando sueltos');
  },
  'esp-dupes': async () => {
    const E = ESPACIO; if (!E || !E.duplicados.length) return;
    if (!confirm(`¿Unir ${E.duplicados.length} repetidos (${prettySize(E.pesoDuplicados)})?\n\nSe deja una copia de cada uno y las piezas apuntan a esa.`)) return;
    const sobran = [];
    const tocados = new Set();
    E.duplicados.forEach((g) => {
      const queda = g[0];
      g.slice(1).forEach((otro) => {
        S.db.posts.forEach((p) => (p.files || []).forEach((f) => {
          if (f.path === otro.path && !f.externo) { f.path = queda.path; f.url = store.rawUrl ? store.rawUrl(queda.path) : f.url; f.sha = queda.sha; tocados.add(p.id); }
        }));
        sobran.push(otro);
      });
    });
    await soltarArchivos(sobran, 'Uniendo repetidos', async () => {
      for (const pid of tocados) { const p = S.db.posts.find((x) => x.id === pid); if (p) await save('posts', p); }
    });
  },
  'arte-abrir': (el) => abrirArtefacto(el.dataset.p, el.dataset.id),
  'arte-quitar': async (el) => {
    if (!ED || !puedeArtefactos()) return;
    const lista = ED.d.artefactos || [];
    const i = lista.findIndex((x) => x.id === el.dataset.id);
    if (i < 0) return;
    const a = lista[i];
    if (!confirm(`¿Quitar “${a.nombre}”? Se borran también sus archivos.`)) return;
    syncDraft();
    lista.splice(i, 1);
    renderEditor();
    for (const x of a.archivos || []) await store.deleteFile(`${a.carpeta}/${x.ruta}`, x.sha);
    toast('Interactivo quitado');
  },
  'ver-publicado': (el) => {
    const caja = el.closest('.pub'); if (!caja) return;
    const url = 'https://www.instagram.com/p/' + encodeURIComponent(caja.dataset.code || '') + '/';
    caja.classList.add('cargada');
    caja.innerHTML = `<iframe class="pubfr" src="${esc(url)}embed/captioned/" title="Publicación de Instagram" loading="lazy" scrolling="no"></iframe>
      <p class="hint">Si queda en blanco, este navegador está bloqueando el contenido de Instagram. <a href="${esc(url)}" target="_blank" rel="noopener">Abrirla en Instagram</a>.</p>`;
  },
  me: () => openMe(),
  filters: () => openFilters(),
  'clear-filters': () => { Object.assign(S.f, { person: '', platform: '', status: '', format: '', archivadas: false }); closeSheet(); renderToolbar(); renderMain(); },
  /* Tocar un día de la carta Gantt: en el teléfono no hay cursor que pasar por encima,
     así que el cuadrito se abre al tocarlo y se cierra al tocar en otra parte. */
  'dia-info': (el) => {
    if (window.matchMedia('(hover: hover)').matches) return;   // ahí ya se ve al pasar el cursor
    const g = document.getElementById('globo');
    if (globoEl === el && g && !g.hidden) esconderGlobo();
    else mostrarGlobo(el, el.dataset.dia);
  },
  'toggle-mine': () => { S.f.mine = !S.f.mine; renderToolbar(); renderMain(); },
  'toggle-archivadas': () => { S.f.archivadas = !S.f.archivadas; renderToolbar(); renderMain(); },
  // Sacar del archivo: la pieza sigue publicada, pero vuelve a las listas
  'ed-desarchivar': async () => {
    if (!ED || !ED.old || !requireWrite()) return;
    ED.d.desarchivada = true;
    await save('posts', Object.assign({}, S.db.posts.find((p) => p.id === ED.d.id) || ED.d, { desarchivada: true, updatedAt: nowISO(), updatedBy: S.me.id }));
    ED.old = clone(S.db.posts.find((p) => p.id === ED.d.id)) || ED.old;
    renderEditor(); renderToolbar();
    toast('Fuera del archivo: vuelve a aparecer en las listas', 3200);
  },
  carru: (el) => {
    const c = el.closest('.carru'); if (!c) return;
    const t = c.querySelector('.carru-track');
    t.scrollBy({ left: (+el.dataset.d) * t.clientWidth, behavior: 'smooth' });
  },
  'dl-final': async (el, e) => {
    if (e) e.stopPropagation();
    const p = S.db.posts.find((x) => x.id === el.dataset.id); if (!p) return;
    const fs = pieceFiles(p, true);
    if (fs.length === 1) await downloadOne(fs[0]);            // uno solo: el archivo tal cual
    else await downloadZip(entriesOfPost(p, true), slugify(p.title, 'entrega'));
  },
  'toggle-prompts': () => { S.conPrompts = !S.conPrompts; localStorage.setItem('crono_prompts', S.conPrompts ? '1' : '0'); renderMain(); },
  'pr-open': (el, e) => { if (e) e.stopPropagation(); if (!esAdmin()) return; openPrompt(el.dataset.id); },
  'pr-tipo': (el) => { PR.tipo = el.dataset.v; PR.texto = promptDe(S.db.posts.find((p) => p.id === PR.postId), PR.tipo); renderPrompt(); },
  'pr-copiar': async () => {
    const t = ($('#pr-texto') || {}).value || PR.texto;
    toast(await copiarTexto(t) ? 'Prompt copiado ✅' : 'No se pudo copiar; selecciona el texto a mano', 3000);
  },
  'pr-copiar-foto': (el, e) => { if (e) e.stopPropagation(); copiarFotoYPrompt(el.dataset.f); },
  'pr-zip': async () => { const p = S.db.posts.find((x) => x.id === PR.postId); if (p) await zipConPrompt(p); },
  'ui-tema': (el) => { UI.tema = el.dataset.v; guardarUI(); aplicarUI(); openMe(); },
  'ui-escala': (el) => { UI.escala = parseFloat(el.dataset.v); guardarUI(); aplicarUI(); openMe(); },
  'ui-seccion': (el) => {
    const v = el.dataset.v;
    const i = UI.oculto.indexOf(v);
    if (i >= 0) UI.oculto.splice(i, 1);
    else { if (visibles().length <= 1) { toast('Deja al menos una sección'); return; } UI.oculto.push(v); }
    guardarUI(); renderAll(); openMe();
  },
  'buscar-update': (el) => buscarActualizacion(el),
  'zum-abrir': () => { if (ajuste('zumbido')) abrirZumbido(); },
  'zum-cerrar': () => { ZUM = null; const c = $('#avisocapa'); if (c) c.remove(); },
  'zum-para': (el) => {
    sincroZumbido();
    const v = el.dataset.v;
    ZUM.para = ZUM.para.includes(v) ? ZUM.para.filter((x) => x !== v) : ZUM.para.concat([v]);
    renderZumbido();
  },
  'zum-frase': (el) => { ZUM.frase = el.dataset.v; ZUM.texto = ''; renderZumbido(); },
  'zum-enviar': () => enviarZumbido(),
  'acc-pedir': () => pedirContrasena(),
  'llave-nueva': () => {
    openMe();
    setTimeout(() => {
      const i = $('#gh-token');
      if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); }
      else toast('Entra a Ajustes y pega tu llave nueva', 4000);
    }, 200);
  },
  'acc-entrar': async (el) => {
    const i = $('#acc-pass'); if (!i) return;
    el.disabled = true;
    try {
      await store.entrarConContrasena(i.value);
      closeSheet(); await reload(); renderAll(); registrarDispositivo();
      toast('Listo, ya puedes escribir ✅');
    } catch (e) { toast(String(e.message || e), 4000); el.disabled = false; i.select(); }
  },
  'acc-preparar': async (el) => {
    const i = $('#acc-pass2'); if (!i) return;
    el.disabled = true;
    try {
      await store.prepararAcceso(i.value);
      toast('Entrada lista. Mándales esa clave a Flavio y Maca.', 5000);
      $('#gh-box').innerHTML = ghBoxHtml();
    } catch (e) { toast('No se pudo: ' + (e.message || e), 5000); el.disabled = false; }
  },
  'acc-quitar': async () => {
    try { await store.quitarAcceso(); toast('Entrada quitada. Los demás volverán a solo lectura.', 4000); $('#gh-box').innerHTML = ghBoxHtml(); }
    catch (e) { toast('No se pudo quitar: ' + (e.message || e), 4000); }
  },
  'import-open': () => { closeSheet(); setTimeout(openImport, 60); },
  'imp-leer': () => leerConversacion(),
  'imp-volver': () => { if (IMP && IMP.paso === 2 && !IMP.compartido) { IMP.paso = 1; renderImport(); } else closeSheet(); },
  'imp-autor': (el) => {
    const m = IMP && IMP.msgs[+el.dataset.i]; if (!m) return;
    syncImport();
    m.persona = el.dataset.v;
    localStorage.setItem('crono_ultimo_autor', m.persona);
    IMP.msgs.forEach((x) => { if (x.manual && x !== m && !x.autorElegido) x.persona = m.persona; }); // el resto sigue al primero que se elige
    m.autorElegido = true;
    m.pide = W().pideCambio(m.texto) && m.persona !== S.me.id;
    m.pendiente = m.pide && !m.yaPedido;
    IMP.tramos.forEach((t, k) => { if (t && !t.aMano) sugerirEstado(t, k); });
    renderImport();
  },
  'imp-transcribir': (el) => {
    if (!IMP) return;
    syncImport();
    const uno = el.dataset.i != null ? IMP.msgs[+el.dataset.i] : null;
    IMP.msgs.forEach((m) => { if (m.audio && m.trans === 'pendiente' && (!uno || m === uno) && !(IMP.tramos[m.tramo] || {}).descartado) m.trans = 'espera'; });
    renderImport();
    transcribirPendientes();
  },
  'imp-quitar-tema': (el) => {
    const k = +el.dataset.k, t = IMP && IMP.tramos[k]; if (!t) return;
    syncImport();
    t.descartado = true; t.auto = false;
    IMP.msgs.forEach((m) => { if (m.tramo === k) { m.usarAntes = m.usar; m.usar = false; } });
    renderImport();
  },
  'imp-restaurar': (el) => {
    const k = +el.dataset.k, t = IMP && IMP.tramos[k]; if (!t) return;
    syncImport();
    t.descartado = false;
    IMP.msgs.forEach((m) => { if (m.tramo === k) m.usar = m.usarAntes !== undefined ? m.usarAntes : (!m.sistema && (!m.charla || !!m.foto || !!m.audio)); });
    sugerirEstado(t, k);
    renderImport();
  },
  'imp-descartar': async () => {
    if (!confirm('¿Descartar esto? No se guarda nada.')) return;
    if (IMP && IMP.desdeCache) await borrarCompartidos();
    IMP = null; closeSheet(); renderBanner();
  },
  'imp-pegar': () => pegarLoCopiado(),
  'imp-abrir': () => { if (!puedeImportar()) { toast('Primero entra con tu clave'); return; } openImport(); },
  'comp-revisar': () => revisarCompartidos(true),
  'imp-quitar-foto': (el, e) => { if (e) e.stopPropagation(); const m = IMP.msgs[+el.dataset.i]; if (m && m.foto) { soltarFoto(m); m.foto = null; renderImport(); } },
  'imp-todas-fotos': () => toast('Copia una foto (en el Drive, en WhatsApp o donde esté) y pégala con Ctrl+V o pegar: se va poniendo sola en el siguiente mensaje con foto.', 6000),
  'imp-ok': () => hacerImport(),
  'toggle-last': () => { S.lastOnly = !S.lastOnly; localStorage.setItem('crono_last_only', S.lastOnly ? '1' : '0'); renderMain(); },
  'toggle-project': (el) => { S.openProject = S.openProject === el.dataset.p ? '' : el.dataset.p; localStorage.setItem('crono_open_project', S.openProject); renderMain(); },
  'file-open': (el, e) => { if (e) e.stopPropagation(); openFilePreview(el.dataset.f); },
  'doc-hoja': (el) => { if (!DOCV) return; DOCV.hoja = +el.dataset.i || 0; pintarDocumento(); },
  'doc-aestructura': async (el) => {
    const b = el; b.disabled = true;
    try { await traerHojaAEstructura(el.dataset.f); } catch (e) { toast('No se pudo traer: ' + (e.message || e), 5000); b.disabled = false; }
  },
  'doc-foto': (el) => abrirGaleria([{ id: 'doc', name: DOCV ? DOCV.nombre : '', type: 'image/png', url: el.dataset.u }], 0),
  'file-dl': (el, e) => { if (e) e.stopPropagation(); const h = findFile(el.dataset.f); if (h) downloadOne(h.file); },
  'file-zoom': (el) => { const h = findFile(el.dataset.f); if (h) abrirGaleria([h.file]); else verFoto(el.getAttribute('src')); },
  'gal-carru': (el, e) => { if (e) e.stopPropagation(); abrirGaleria(CARRU[el.dataset.c] || [], +el.dataset.i); },
  'gal-com': (el, e) => {
    if (e) e.stopPropagation();
    const c = S.db.comments.find((x) => x.id === el.dataset.c); if (!c) return;
    const post = (ED && ED.d && ED.d.id === c.postId) ? ED.d : S.db.posts.find((p) => p.id === c.postId);
    abrirGaleria(archivosDeComentario(c, post), +el.dataset.i);
  },
  /* Desde la galería: lleva a la pieza con esa foto elegida y el comentario apuntado a ella.
     Es el camino que se usa desde el Feed, donde las fotos se miran a pantalla completa. */
  'gal-comentar': (el) => {
    const fid = el.dataset.f, hit = fid && findFile(fid);
    if (!hit || !requireWrite()) return;
    const mismo = !!(ED && sheetOpen && ED.d && ED.d.id === hit.post.id);
    if (mismo) syncDraft();
    cerrarGaleria();
    if (!mismo) openEditor(hit.post.id);
    if (!ED) return;
    ED.comFoto = fid;
    ED.verComAntiguos = false;
    const sel = ED.comFiles || (ED.comFiles = []);
    if (!sel.includes(fid)) sel.push(fid);
    renderEditor();
    setTimeout(() => { const t = $('#e-comment'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus(); } }, 140);
  },
  'gal-mover': (el) => galMover(+el.dataset.d),
  'gal-cerrar': () => cerrarGaleria(),
  'dl-piece': async (el, e) => { if (e) e.stopPropagation(); const p = S.db.posts.find((x) => x.id === el.dataset.id); if (p) await downloadZip(entriesOfPost(p, S.lastOnly), slugify(p.title, 'pieza')); },
  'dl-project': async (el, e) => { if (e) e.stopPropagation(); await downloadZip(entriesOfProject(el.dataset.p, S.lastOnly), slugify(el.dataset.p, 'proyecto')); },
  'dl-all': async () => {
    const out = [];
    projects(S.lastOnly).forEach((g) => entriesOfProject(g.name, S.lastOnly).forEach((e) => out.push({ name: `${slugify(g.name, 'proyecto')}/${e.name}`, file: e.file })));
    await downloadZip(out, 'entregas-' + today());
  },
  'sheet-close': () => closeSheet(),
  'gh-save': async (el) => {
    const i = $('#gh-token'); if (!i) return;
    el.disabled = true;
    try {
      await store.setToken(i.value);
      toast('Clave guardada. Ya puedes escribir.');
      $('#gh-box').innerHTML = ghBoxHtml();
      renderPushBox(); renderAll();
      await reload(); registrarDispositivo();
    } catch (e) { toast('No sirvió: ' + (e.message || e), 5000); el.disabled = false; }
  },
  'gh-forget': () => { store.clearToken(); toast('Clave borrada de este teléfono'); $('#gh-box').innerHTML = ghBoxHtml(); renderPushBox(); renderAll(); },
  'switch-user': async () => {
    await disablePush().catch(() => {});
    if (S.me && claveDe(S.me.id)) localStorage.removeItem('crono_perfil_' + S.me.id); // al salir, la próxima vez vuelve a pedirla
    localStorage.removeItem('crono_me'); location.reload();
  },
  'push-on': async (el) => { el.disabled = true; try { if (await enablePush()) toast('Notificaciones activadas'); } catch (e) { console.error(e); toast('No se pudo activar: ' + (e.message || e)); } renderPushBox(); registrarDispositivo(); revisarPush(); },
  'hide-push': () => { try { localStorage.setItem('crono_hide_push', String(Date.now())); } catch (e) { /* sin espacio */ } avisoPush = ''; renderBanner(); },
  'push-off': async () => { await disablePush(); toast('Notificaciones desactivadas en este celular'); renderPushBox(); registrarDispositivo(); },
  'disp-ver': () => openDispositivos(),
  'disp-olvidar': async (el) => {
    const id = el.dataset.id;
    if (!confirm('¿Olvidar este dispositivo? Deja de recibir notificaciones hasta que se vuelvan a activar en él.')) return;
    if (id.startsWith('push:')) await removeRow('push_subs', id.slice(5));
    else {
      for (const x of S.db.push_subs.filter((y) => y.device === id)) await removeRow('push_subs', x.id);
      await removeRow('dispositivos', id);
    }
    openDispositivos();
  },
  'push-test': async () => {
    await save('notifications', { id: uid(), to: S.me.id, from: S.me.id, postId: null, type: 'test', text: 'probó las notificaciones', read: true, inApp: false, push: true, title: 'Prueba de notificaciones', body: `Listo, ${S.me.name}: te llegan bien ✅`, url: siteBase(), createdAt: nowISO() });
    toast('Enviada. Debería llegar en unos segundos.');
  },
  'install-app': async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice.catch(() => {}); deferredInstall = null; renderBanner(); },
  'hide-install': () => { localStorage.setItem('crono_hide_install', '1'); renderBanner(); },
  'pick-me': (el) => {
    const id = el.dataset.id;
    if (!perfilAbierto(id)) { pedirClavePerfil(id); return; }
    localStorage.setItem('crono_me', id); S.me = person(id); startApp();
  },
  'who-volver': () => showWho(),
  /* editor */
  'ed-plat': (el) => { syncDraft(); const a = ED.d.platforms, v = el.dataset.v; a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v); renderEditor(); },
  'ed-person': (el) => { syncDraft(); const a = ED.d.assignees, v = el.dataset.v; a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v); renderEditor(); },
  'ed-sinfecha': () => {
    syncDraft();
    const d = ED.d;
    if (d.date) { d.date = ''; d.time = ''; d.inicio = ''; }                       // queda como tarea pendiente, sin vencimiento
    else d.date = (S.view === 'calendar' && S.sel) || today();
    renderEditor();
  },
  'msg-abrir': (el) => { closeSheet(); setTimeout(() => abrirMensaje({ postId: (el && el.dataset.id) || '' }), 160); },
  'msg-para': (el) => { sincroMensaje(); const a = MSG.para, v = el.dataset.v; a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v); renderMensaje(); },
  'msg-enviar': () => enviarMensaje(),
  'camp-menu': (el) => menuCampana(el.dataset.camp),
  'camp-pieza': (el) => elegirCampana(el.dataset.id),
  'camp-poner': async (el) => { closeSheet(); await moverDeCampana(el.dataset.id, el.dataset.camp); },
  'camp-nueva': async (el) => {
    const i = $('#camp-nueva'), nombre = ((i && i.value) || '').trim();
    if (!nombre) { toast('Ponle un nombre a la campaña'); if (i) i.focus(); return; }
    closeSheet();
    await moverDeCampana(el.dataset.id, nombre);
  },
  'camp-guardar': async (el) => {
    if (!requireWrite()) return;
    const i = $('#camp-nombre'), nombre = ((i && i.value) || '').trim();
    const viejo = el.dataset.camp;
    if (!nombre) { toast('Ponle un nombre a la campaña'); if (i) i.focus(); return; }
    closeSheet();
    if (nombre === viejo) return;
    const n = await renombrarCampana(viejo, nombre);
    renderMain();
    toast(`${n} pieza${n === 1 ? '' : 's'} ahora en “${nombre}”`, 3500);
  },
  'camp-quitar': async (el) => {
    if (!requireWrite()) return;
    const viejo = el.dataset.camp, n = piezasDeCampana(viejo).length;
    if (!confirm(`¿Quitarle la campaña “${viejo}” a ${n} pieza${n === 1 ? '' : 's'}?\n\nLas piezas no se borran: quedan sin campaña.`)) return;
    closeSheet();
    await renombrarCampana(viejo, '');
    renderMain();
    toast(`${n} pieza${n === 1 ? '' : 's'} sin campaña`, 3500);
  },
  'doc-usar': (el) => {
    if (!DOC) return;
    const lista = el.dataset.ctx === '1' ? DOC.contexto : DOC.piezas;
    const p = lista[+el.dataset.i]; if (!p) return;
    p.usar = !p.usar;
    const c = $('#doc-camp'); if (c) DOC.campana = c.value;
    renderDoc();
  },
  'doc-estado': (el) => {
    if (!DOC) return;
    const c = $('#doc-camp'); if (c) DOC.campana = c.value;
    DOC.estado = el.dataset.v;
    renderDoc();
  },
  'doc-crear': () => crearDesdeDoc(),
  'gt-fila': () => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    const t = ED.d.guionTabla; if (!tablaValida(t)) return;
    t.filas.push(t.cols.map(() => ''));
    asegurarIds(t);
    renderEditor();
  },
  'gt-col': () => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    const t = ED.d.guionTabla;
    if (!tablaValida(t)) return;
    if (t.cols.length >= MAX_COLS) { toast('Ya son muchas columnas'); return; }
    t.cols.push('');
    t.filas.forEach((f) => f.push(''));
    renderEditor();
  },
  'gt-foto': (el) => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    const f = +el.dataset.f, c = +el.dataset.c;
    ED.celdaFoto = (ED.celdaFoto && ED.celdaFoto.f === f && ED.celdaFoto.c === c) ? null : { f, c };
    renderEditor();
  },
  'gt-foto-cerrar': () => { if (!ED) return; syncDraft(); ED.celdaFoto = null; renderEditor(); },
  'gt-foto-elegir': (el) => {
    if (!ED || !ED.celdaFoto || !requireWrite()) return;
    syncDraft();
    const t = ED.d.guionTabla; if (!tablaValida(t)) return;
    asegurarIds(t);
    const { f: fi, c: ci } = ED.celdaFoto, fid = t.ids[fi], id = el.dataset.id;
    const ya = imgsPorClave(t, fid, ci);
    ponerImgCelda(t, fid, ci, ya.includes(id) ? ya.filter((x) => x !== id) : ya.concat([id]));
    renderEditor();
  },
  'gt-ver': (el) => {
    const d = ED ? ED.d : null;
    const f = d && (d.files || []).find((x) => x.id === el.dataset.id);
    if (!f) { const h = findFile(el.dataset.id); if (h) abrirGaleria([h.file], 0); return; }
    const lista = imgsTabla(d.guionTabla, d);
    const i = lista.findIndex((x) => x.id === f.id);
    abrirGaleria(i >= 0 ? lista : [f], Math.max(0, i));
  },
  'gt-quitar-fila': (el) => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    const t = ED.d.guionTabla, f = +el.dataset.f;
    if (!tablaValida(t) || !t.filas[f]) return;
    if (t.filas[f].some((c) => (c || '').trim()) && !confirm('¿Quitar esta fila de la estructura?')) return;
    const fid = (t.ids || [])[f];
    t.filas.splice(f, 1);
    if (Array.isArray(t.ids)) t.ids.splice(f, 1);
    if (fid) ED.d.guionNotas = (ED.d.guionNotas || []).filter((n) => n.fila !== fid);
    if (fid && t.imgs) { Object.keys(t.imgs).forEach((k) => { if (k.startsWith(fid + ':')) delete t.imgs[k]; }); if (!Object.keys(t.imgs).length) delete t.imgs; }
    if (ED.celdaFoto) ED.celdaFoto = null;
    if (!t.filas.length) ED.d.guionTabla = null;
    sincronizarGuion(ED.d, false);
    renderEditor();
  },
  'gt-copiar': async () => {
    if (!ED) return;
    syncDraft();
    const txt = tablaTexto(ED.d.guionTabla);
    toast(await copiarTexto(txt) ? 'Estructura copiada · pégala en Word, Docs o Sheets' : 'No se pudo copiar', 3500);
  },
  // Comentar una fila sin cambiar lo que dice
  'gt-nota': (el) => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    ED.notaFila = ED.notaFila === el.dataset.id ? null : el.dataset.id;
    renderEditor();
    setTimeout(() => { const i = $('#gt-nota-txt'); if (i) i.focus(); }, 60);
  },
  'gt-nota-guardar': (el) => {
    if (!ED || !requireWrite()) return;
    const i = $('#gt-nota-txt');
    const texto = ((i && i.value) || '').trim();
    if (!texto) { if (i) i.focus(); return; }
    syncDraft();
    ED.d.guionNotas = (ED.d.guionNotas || []).concat([{ id: uid(), fila: el.dataset.id, text: texto, by: S.me.id, at: nowISO() }]);
    ED.notaFila = null;
    renderEditor();
    toast('Comentario puesto en esa fila · se guarda con la pieza', 3500);
  },
  'gt-nota-quitar': (el) => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    ED.d.guionNotas = (ED.d.guionNotas || []).filter((n) => n.id !== el.dataset.id);
    anotarQuitado(ED.d, el.dataset.id);
    renderEditor();
  },
  'copiar-guion': async (el, e) => {
    if (e) e.stopPropagation();
    const p = S.db.posts.find((x) => x.id === el.dataset.id); if (!p) return;
    const txt = textoVoz(p.guion);
    if (!txt) { toast('Esta pieza no tiene guión de voz'); return; }
    toast(await copiarTexto(txt) ? 'Guión copiado, sin las rayas · pégalo en el generador de voz' : 'No se pudo copiar; selecciónalo a mano', 4000);
  },
  // al quitar la canción el bloque se queda abierto, para poder pegar otra al tiro
  'ed-spoti-quitar': () => { if (!ED || !requireWrite()) return; syncDraft(); ED.d.spotify = ''; ED.abre.spotify = true; renderEditor(); setTimeout(() => { const i = $('#e-spotify'); if (i) i.focus(); }, 60); },
  'ed-mover': (el, e) => {
    if (e) e.stopPropagation();
    if (!ED || !requireWrite()) return;
    syncDraft();
    const d = ED.d, lista = archivosEditor(d).todos.slice();
    const i = lista.findIndex((f) => f.id === el.dataset.id);
    const j = i + (+el.dataset.d);
    if (i < 0 || j < 0 || j >= lista.length) return;
    lista.splice(j, 0, lista.splice(i, 1)[0]);
    fijarOrden(d, lista);
    renderEditor();
  },
  'ed-apoyo': (el, e) => {
    if (e) e.stopPropagation();
    if (!ED || !requireWrite()) return;
    syncDraft();
    const f = (ED.d.files || []).find((x) => x.id === el.dataset.id); if (!f) return;
    if (f.extra) delete f.extra; else f.extra = true;
    // al sacarlo o meterlo, los números del carrusel se vuelven a contar
    const quedan = archivosEditor(ED.d).todos.filter((x) => !esApoyo(x));
    if (tieneOrden(ED.d)) fijarOrden(ED.d, quedan);
    renderEditor();
    toast(f.extra ? 'Fuera del carrusel: queda como material de apoyo' : 'Vuelve al carrusel, al final', 3800);
  },
  'ed-orden-nombre': () => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    const todos = archivosEditor(ED.d).todos;
    const laminas = todos.filter((f) => !esApoyo(f)).sort((x, y) => {
      const a1 = numeroDeNombre(x.name), b1 = numeroDeNombre(y.name);
      if (a1 != null && b1 != null) return a1 - b1;
      return String(x.name || '').localeCompare(String(y.name || ''), 'es', { numeric: true });
    });
    fijarOrden(ED.d, laminas.concat(todos.filter(esApoyo)));
    renderEditor();
    toast(`Ordenadas por nombre · ${laminas.length} lámina${laminas.length === 1 ? '' : 's'}`, 3500);
  },
  'ed-orden-auto': () => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    (ED.d.files || []).forEach((f) => { delete f.orden; });
    renderEditor();
    toast('Vuelve el orden por fecha de subida (lo último, primero)', 3500);
  },
  'ed-vistas': () => { if (!ED) return; syncDraft(); ED.verVistas = !ED.verVistas; renderEditor(); },
  'ed-sel-guion': () => { const t = $('#e-guion'); if (!t) return; t.focus(); t.setSelectionRange(0, t.value.length); },
  'ed-copiar-guion': async () => {
    if (!ED) return;
    syncDraft();
    const txt = textoVoz(ED.d.guion);
    if (!txt) { toast('Todavía no hay guión de voz'); return; }
    toast(await copiarTexto(txt) ? 'Guión copiado, sin las rayas · pégalo en el generador de voz' : 'No se pudo copiar; selecciónalo a mano', 4000);
  },
  'gt-quitar': () => {
    if (!ED || !requireWrite()) return;
    syncDraft();
    if (!confirm('¿Quitar la estructura?\n\nEl guión de voz en off se queda como está, en texto.')) return;
    ED.d.guionTabla = null;
    ED.d.guionNotas = [];
    renderEditor();
  },
  'ed-bloque': (el) => {
    syncDraft();
    const k = el.dataset.k;
    ED.abre[k] = !(k in ED.abre ? ED.abre[k] : bloqueLleno(k));
    renderEditor();
  },
  'ed-rmfile': (el) => {
    syncDraft();
    const f = ED.d.files.find((x) => x.id === el.dataset.id);
    ED.d.files = ED.d.files.filter((x) => x.id !== el.dataset.id);
    anotarQuitado(ED.d, el.dataset.id);
    renderEditor();
    // si otra pieza (o una versión anterior) apunta al mismo archivo, solo se saca de aquí
    const compartido = f && S.db.posts.some((p) => (p.files || []).some((x) => x.id !== f.id && x.path === f.path));
    // los mudados al archivo no están en este repositorio: no hay nada que borrar aquí
    if (f && f.path && !f.externo && !compartido && store.deleteFile) store.deleteFile(f.path, f.sha).catch(() => {});
  },
  'ed-view': (el) => {
    const f = ED && ED.d.files.find((x) => x.id === el.dataset.id); if (!f) return;
    if (isPdf(f) || verDocAqui(f)) { openFilePreview(f.id); return; }   // se ve aquí mismo
    if (!esMediaOAudio(f)) { downloadOne(f); return; }
    // se desliza por los archivos en el mismo orden en que se ven
    const { recientes, anteriores } = archivosEditor(ED.d);
    const lista = recientes.concat(ED.verAnteriores ? anteriores : []).filter(esMediaOAudio);
    const i = lista.findIndex((x) => x.id === f.id);
    abrirGaleria(i >= 0 ? lista : [f], Math.max(0, i));
  },
  'ed-addlink': () => {
    syncDraft();
    const u = normUrl(ED.newLink.url);
    if (!u) { toast('Escribe un enlace válido (https://…)'); return; }
    ED.d.links.push({ id: uid(), label: ED.newLink.label.trim(), url: u }); ED.newLink = { label: '', url: '' }; renderEditor();
  },
  'ed-rmlink': (el) => { syncDraft(); ED.d.links = ED.d.links.filter((l) => l.id !== el.dataset.id); renderEditor(); },
  'ed-addcheck': () => { syncDraft(); const t = ED.newCheck.trim(); if (!t) return; ED.d.checklist.push({ id: uid(), text: t, done: false }); ED.newCheck = ''; renderEditor(); const i = $('#e-newck'); if (i) i.focus(); },
  'ed-check': (el) => { const it = ED.d.checklist.find((c) => c.id === el.dataset.ck); if (it) it.done = el.checked; },
  'ed-rmcheck': (el) => { syncDraft(); ED.d.checklist = ED.d.checklist.filter((c) => c.id !== el.dataset.id); renderEditor(); },
  'ed-mention': (el) => { const t = $('#e-comment'); t.value = (t.value + ' @' + el.dataset.v + ' ').trimStart(); t.focus(); },
  'ed-comment': () => addComment(),
  /* Comentar una foto: deja la lista mostrando solo lo de ese archivo y lo pega al
     comentario que se escriba, para que se sepa de cuál se está hablando. */
  'ed-comfoto': (el, e) => {
    if (e) e.stopPropagation();
    if (!ED) return;
    syncDraft();
    const fid = el.dataset.id;
    if (!archivoDeComentario(fid, ED.d)) return;
    ED.comFoto = fid;
    ED.verComAntiguos = false;
    const sel = ED.comFiles || (ED.comFiles = []);
    if (!sel.includes(fid)) sel.push(fid);
    renderEditor();
    setTimeout(() => { const t = $('#e-comment'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus(); } }, 80);
  },
  'ed-comfoto-todos': () => {
    if (!ED) return;
    syncDraft();
    const fid = ED.comFoto;
    ED.comFoto = null;
    // la foto deja de estar elegida: se sale de "esta foto", no se manda pegada sin querer
    if (fid) ED.comFiles = (ED.comFiles || []).filter((x) => x !== fid);
    renderEditor();
  },
  'ed-com-antiguos': () => { if (!ED) return; syncDraft(); ED.verComAntiguos = !ED.verComAntiguos; renderEditor(); },
  'cm-editar': (el) => { if (!requireWrite()) return; syncDraft(); ED.editando = el.dataset.id; ED.versionesDe = null; renderEditor(); setTimeout(() => { const t = $('#c-edit'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 60); },
  'cm-cancelar': () => { ED.editando = null; renderEditor(); },
  'ed-sel-copy': () => { const t = $('#e-caption'); if (!t) return; t.focus(); t.setSelectionRange(0, t.value.length); },
  'ed-copiar-copy': async () => {
    syncDraft();
    const txt = textoPublicacion(ED.d);
    if (!txt) { toast('Todavía no hay texto'); return; }
    toast(await copiarTexto(txt) ? `Copiado · ${txt.length} caracteres${(ED.d.hashtags || '').trim() ? ' (con los hashtags)' : ''}` : 'No se pudo copiar; selecciona el texto a mano', 3500);
  },
  'compartir-pieza': (el, e) => { if (e) e.stopPropagation(); compartirPieza(el.dataset.id); },
  'ajustes-equipo': () => openAjustes(),
  'prog-cambiar': () => cambiarProgramar(),
  'aj-nivel': async (el) => {
    const k = el.dataset.aj, v = el.dataset.v, a = AJUSTES.find((x) => x.id === k);
    if (!a || nivelAjuste(k) === v) return;
    if (!await guardarAjuste(k, v)) return;
    renderAll();                                   // aparecen o desaparecen los botones
    openAjustes();                                 // y el panel se redibuja con el texto nuevo
    const et = (AJ_NIVELES.find(([x]) => x === v) || [, v])[1];
    toast(`${a.nombre}: ${a.tipo === 'permiso' ? et.toLowerCase() : (v === 'todos' ? 'encendido' : 'apagado')}`, 3600);
  },
  'comp-uno': async (el) => {
    const c = COMPARTIR && COMPARTIR.cosas[+el.dataset.i]; if (!c) return;
    if (c.texto && !c.url) { toast(await copiarTexto(c.texto) ? `Copiado · ${c.texto.length} caracteres` : 'No se pudo copiar', 3000); return; }
    await compartir(c.url, c.titulo || c.que, '');
  },
  /* exportar para publicar */
  'exp-open': (el, e) => {
    if (e) e.stopPropagation();
    if (!esAdmin()) return;
    if (ED && ED.d && ED.d.id === el.dataset.id) syncDraft();   // lo que esté escrito ahora
    exportarPieza(el.dataset.id);
  },
  'exp-volver': () => { EXP = null; if (ED) renderEditor(); else closeSheet(); },
  'exp-copiar': async (el) => {
    const p = expPieza(); if (!p) return;
    const v = el.dataset.v || 'todo';
    const txt = (v === 'copy' ? (p.caption || '') : v === 'tags' ? (p.hashtags || '') : textoPublicacion(p)).trim();
    if (!txt) { toast('No hay nada que copiar'); return; }
    toast(await copiarTexto(txt) ? `Copiado · ${txt.length} caracteres` : 'No se pudo copiar', 3000);
  },
  'exp-una': async (el) => {
    const p = expPieza(); if (!p) return;
    const medios = expMedios(p), i = medios.findIndex((x) => x.id === el.dataset.f);
    if (i < 0) return;
    if (hayQueConvertir(medios[i])) toast('Pasándola a PNG para Instagram…', 4000);
    await downloadOne(await archivoPublicable(medios[i], i, medios.length));
  },
  'exp-zip': async () => {
    const p = expPieza(); if (!p) return;
    const medios = expMedios(p);
    if (!medios.length) { toast('Esta pieza todavía no tiene fotos ni videos'); return; }
    const texto = textoPublicacion(p);
    if (medios.some(hayQueConvertir)) toast('Pasando las fotos a PNG para Instagram…', 5000);
    if (medios.length === 1 && !texto) { await downloadOne(await archivoPublicable(medios[0], 0, 1)); return; }
    const entries = [];
    for (let i = 0; i < medios.length; i++) {
      const listo = await archivoPublicable(medios[i], i, medios.length);
      entries.push({ name: listo.name, file: listo });
    }
    if (texto) entries.push({ name: 'texto.txt', file: { name: 'texto.txt', blob: new Blob([texto], { type: 'text/plain;charset=utf-8' }) } });
    await downloadZip(entries, slugify(p.title, 'pieza') + '-para-publicar');
  },
  /* Al carrete del teléfono: se abre el menú de compartir con los archivos ya leídos.
     Con data-f va solo esa; sin nada, todas las de la pieza. */
  'exp-galeria': async (el) => {
    const p = expPieza(); if (!p || !EXP || !EXP.files) { toast('Todavía se están preparando los archivos', 3000); return; }
    const medios = expMedios(p);
    let files = EXP.files;
    if (el && el.dataset.f) {
      const i = medios.findIndex((x) => x.id === el.dataset.f);
      if (i < 0 || !EXP.files[i]) return;
      files = [EXP.files[i]];
    }
    if (navigator.canShare && !navigator.canShare({ files })) { toast('Este teléfono no deja guardar estos archivos en la galería', 4000); return; }
    try { await navigator.share({ files }); }   // sin texto: con texto, iOS esconde “Guardar imagen”
    catch (e) { if (e && e.name !== 'AbortError') toast('No se pudo abrir el menú para guardar; usa Bajar', 4000); }
  },
  'exp-ver': (el) => {
    const p = expPieza(); if (!p) return;
    const medios = expMedios(p), i = medios.findIndex((x) => x.id === el.dataset.f);
    if (i >= 0) abrirGaleria(medios, i);
  },
  'copiar-texto': async (el, e) => {
    if (e) e.stopPropagation();
    const p = S.db.posts.find((x) => x.id === el.dataset.id); if (!p) return;
    const txt = textoPublicacion(p);
    toast(await copiarTexto(txt) ? `Copiado · ${txt.length} caracteres` : 'No se pudo copiar', 3000);
  },
  'ed-vertexto': (el) => { syncDraft(); ED.verTexto = ED.verTexto === el.dataset.campo ? null : el.dataset.campo; renderEditor(); },
  'ed-recuperar': (el) => {
    if (!requireWrite()) return;
    syncDraft();
    const v = (ED.d.versionesTexto || []).find((x) => x.id === el.dataset.id);
    if (!v) return;
    ED.d[v.campo] = v.text || '';
    ED.verTexto = null;
    renderEditor();
    toast('Listo, volvió a decir eso · guarda la pieza para dejarlo', 4000);
  },
  'cm-media': (el) => {
    syncDraft();
    const id = el.dataset.f, sel = ED.comFiles || (ED.comFiles = []);
    const i = sel.indexOf(id);
    if (i >= 0) sel.splice(i, 1); else sel.push(id);
    // si se suelta justo la foto que se estaba comentando, se vuelve a la conversación entera
    if (i >= 0 && ED.comFoto === id) ED.comFoto = null;
    renderEditor();
  },
  'cm-reac': async (el) => {
    if (!requireWrite()) return;
    const c = S.db.comments.find((x) => x.id === el.dataset.id); if (!c) return;
    const R = Object.assign({}, c.reacciones || {});
    if (R[S.me.id] === el.dataset.v) delete R[S.me.id]; else R[S.me.id] = el.dataset.v;
    await save('comments', Object.assign({}, c, { reacciones: R }));
    if (R[S.me.id]) await avisarReaccion(c, R[S.me.id]);
    if (ED && sheetOpen) { syncDraft(); renderEditor(); } else renderMain();
  },
  'cm-abrir': (el) => {   // desde el feed: abre la pieza con ese comentario listo para corregir
    if (!requireWrite()) return;
    openEditor(el.dataset.p);
    if (!ED) return;
    ED.editando = el.dataset.id;
    renderEditor();
    setTimeout(() => { const t = $('#c-edit'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 120);
  },
  'cm-borrar': async (el, e) => {
    if (e) e.stopPropagation();
    if (!requireWrite()) return;
    if (ED && sheetOpen) syncDraft();
    if (await borrarComentario(el.dataset.id)) { if (ED && sheetOpen) renderEditor(); renderMain(); }
  },
  'cm-guardar': async (el) => { const t = $('#c-edit'); await guardarComentario(el.dataset.id, t ? t.value : ''); },
  'cm-versiones': (el) => { syncDraft(); ED.versionesDe = ED.versionesDe === el.dataset.id ? null : el.dataset.id; renderEditor(); },
  'feed-filtro': (el) => { S.feedFiltro = el.dataset.v; localStorage.setItem('crono_feed', S.feedFiltro); renderMain(); },
  'feed-vista': (el) => { S.feedVista = el.dataset.v; localStorage.setItem('crono_feed_vista', S.feedVista); renderMain(); window.scrollTo(0, 0); },
  'cal-vista': (el) => {
    S.calVista = el.dataset.v; localStorage.setItem('crono_cal_vista', S.calVista);
    renderAll(); window.scrollTo(0, 0);
  },
  'piezas-vista': (el) => { S.piezasVista = el.dataset.v; localStorage.setItem('crono_piezas_vista', S.piezasVista); renderAll(); window.scrollTo(0, 0); },
  'feed-mas': (el) => {
    S.feedAbiertos[el.dataset.id] = true;
    const p = S.db.posts.find((x) => x.id === el.dataset.id);
    if (p) verPieza(p, 'comentarios');            // abrir los comentarios es haberlos leído
    renderMain();
  },
  'feed-enviar': (el) => feedEnviar(el.dataset.id),
  // abrir o cerrar el elegidor de archivos para etiquetar en el feed
  'feed-etiquetar': (el) => {
    const id = el.dataset.id;
    if (S.feedPick[id]) delete S.feedPick[id]; else S.feedPick[id] = true;
    renderMain();
  },
  'feed-media': (el) => {
    const id = el.dataset.p, fid = el.dataset.f;
    const sel = S.feedFotos[id] = S.feedFotos[id] || [];
    const i = sel.indexOf(fid);
    if (i >= 0) sel.splice(i, 1); else sel.push(fid);
    renderMain();
  },
  'feed-foto-quitar': (el) => {
    const id = el.dataset.id;
    S.feedFotos[id] = (S.feedFotos[id] || []).filter((x) => x !== el.dataset.f);
    renderMain();
    toast('La saqué del comentario; en los archivos de la pieza sigue guardada', 4000);
  },
  'feed-aprobar': async (el) => {
    const p = S.db.posts.find((x) => x.id === el.dataset.id);
    // dar el visto bueno a la estructura no es aprobar la pieza: recién ahí se diseña
    await changeStatus(el.dataset.id, p && p.status === 'estructura' ? 'diseno' : 'aprobado');
  },
  'feed-cambios': (el) => {
    S.feedCambios = el.dataset.id; renderMain();
    const i = document.querySelector(`[data-feed-com="${CSS.escape(el.dataset.id)}"]`);
    if (i) { i.focus(); toast('Escribe qué cambiarías: al enviarlo, la pieza pasa a “Cambios”', 3500); }
  },
  'ver-archivo-avisos': async () => { await cargarArchivo(); renderAll(); openBell(); },
  'ver-archivo': async () => {
    if (ED) syncDraft();
    await cargarArchivo();
    renderAll();
    if (ED && sheetOpen) renderEditor();
  },
  'ed-vermas': () => { syncDraft(); ED.verAnteriores = !ED.verAnteriores; renderEditor(); },
  'aviso-abrir': () => openAviso(),
  'aviso-cerrar': () => { syncAviso(); const c = $('#avisocapa'); if (c) c.remove(); },
  'aviso-para': (el) => { syncAviso(); const a = ED.aviso.para, v = el.dataset.v; a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v); openAviso(); },
  'aviso-enviar': () => enviarAviso(),
  'ed-avisos': async () => {
    const p = ED && ED.old; if (!p || !requireWrite()) return;
    syncDraft();
    try {
      const on = await cambiarAvisosPieza(p);
      toast(on ? 'Te vamos a avisar de los cambios en esta pieza 🔔' : 'Avisos de esta pieza silenciados', 3200);
      renderEditor(); renderHeader();
    } catch (e) { /* ya avisado */ }
  },
  'ed-reintentar': async () => {
    if (!ED) return;
    const otra = (ED.fallos || []).map((x) => x.file).filter(Boolean);
    if (!otra.length) { ED.fallos = []; renderEditor(); return; }
    await subirArchivos(otra);
  },
  'ed-fallo-ok': () => { if (!ED) return; ED.fallos = []; renderEditor(); },
  'ed-save': () => saveEditor(),
  'ed-delete': async () => {
    const p = ED && ED.old; if (!p) return;
    if (!confirm(`¿Eliminar “${p.title}”? Esta acción no se puede deshacer.`)) return;
    await log(p, 'deleted', 'eliminó la pieza');
    await notifySuper(p, `eliminó la pieza “${p.title}”`, null, 'eliminó esta pieza');
    for (const c of S.db.comments.filter((x) => x.postId === p.id)) await removeRow('comments', c.id);
    await removeRow('posts', p.id);
    closeSheet(); renderAll(); toast('Pieza eliminada');
  }
};
document.addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('#lightbox')) {
    if (e.target.closest('.lbdl')) return;                                   // descargar no cierra
    const b = e.target.closest('[data-act]');
    if (b) { const fn = ACTS[b.dataset.act]; if (fn) fn(b, e); return; }     // flechas y X
    if (e.target.closest('img,video,.galdoc')) return;                       // tocar la foto o el video no cierra
    if ($('#lightbox .gal')) cerrarGaleria(); else $('#lightbox').hidden = true;
    return;
  }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACTS[el.dataset.act];
  if (fn) fn(el, e);
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { S.f.q = e.target.value; renderMain(); }
  if (e.target.dataset && e.target.dataset.impTxt != null && IMP) {
    const m = IMP.msgs[+e.target.dataset.impTxt];
    if (m) { m.texto = e.target.value; m.original = m.original || e.target.value; m.pide = W().pideCambio(m.texto) && m.persona !== S.me.id; m.charla = !m.texto.trim(); m.usar = !!m.texto.trim() || !!m.foto; }
  }
  if (e.target.dataset && e.target.dataset.feedCom != null) { S.feedBorrador[e.target.dataset.feedCom] = e.target.value; return; }
  if (e.target.classList && e.target.classList.contains('gcel')) {
    if (ED) ED.guionMano = false;                    // manda la tabla
    if (e.target.tagName === 'TEXTAREA') crecerCelda(e.target);
  }
  if (e.target.id === 'e-guion' && ED) ED.guionMano = true;   // manda el cuadro del guión
  if (e.target.id === 'e-caption') { const c = $('#e-count'); if (c) c.textContent = `${e.target.value.length} caracteres`; }
  if (e.target.id === 'e-comment' && ED && ED.old) {
    // el botón avisa que, al guardar, el comentario también se manda
    const b = $('[data-act="ed-save"]');
    if (b) {
      const hay = !!(e.target.value.trim() || (ED.comFiles || []).length);
      const quiere = 'Guardar cambios' + (hay ? ' y comentar' : '');
      if (b.textContent.trim() !== quiere) b.textContent = quiere;
    }
  }
  if (e.target.id === 'e-spotify' && ED) {
    const antes = (spotifyDatos(ED.d.spotify) || {}).embed || '';
    syncDraft();
    // si cambió a otra canción (o a otro tipo), el reproductor se vuelve a dibujar
    if (antes !== ((spotifyDatos(ED.d.spotify) || {}).embed || '')) renderEditor();
  }
  if (e.target.id === 'zum-texto' && ZUM) {
    ZUM.texto = e.target.value;
    const pv = $('.zumprev span'); if (pv) pv.textContent = zumbidoCuerpo();
    $$('[data-act="zum-frase"]').forEach((b) => b.classList.toggle('on', !ZUM.texto.trim() && b.dataset.v === ZUM.frase));
  }
  if (ED && ED.old && /^e-(caption|title|guion)$/.test(e.target.id || '')) {
    const bar = $('#aviso-texto');
    if (bar) { syncDraft(); bar.hidden = !textosCambiados(ED.old, ED.d).length; }
  }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset && t.dataset.impFoto != null && t.files && t.files[0]) { ponerFoto(+t.dataset.impFoto, t.files[0]); return; }
  if (t.dataset && t.dataset.act === 'imp-usar') {
    const m = IMP.msgs[+t.dataset.i]; m.usar = t.checked;
    const tr = IMP.tramos[m.tramo];
    if (tr && !tr.aMano) { syncImport(); sugerirEstado(tr, m.tramo); renderImport(); } else t.closest('.improw').classList.toggle('on', t.checked);
    return;
  }
  if (t.dataset && t.dataset.act === 'imp-pend') { IMP.msgs[+t.dataset.i].pendiente = t.checked; return; }
  if (t.dataset && t.dataset.impDestino != null) {
    syncImport();
    const tr = IMP.tramos[+t.dataset.impDestino];
    if (tr) { tr.destino = t.value; tr.seguro = false; }
    marcarRepetidos(); sugerirEstado(tr, +t.dataset.impDestino); renderImport(); return;
  }
  if (t.dataset && t.dataset.impEstado != null) {
    const tr = IMP.tramos[+t.dataset.impEstado];
    if (tr) { tr.estado = t.value; tr.motivo = t.value ? 'elegido a mano' : ''; tr.aMano = true; }
    renderImport(); return;
  }
  if (t.id === 'gantt-y') {
    S.ganttY = t.value || 'pieza';
    try { localStorage.setItem('crono_gantt_y', S.ganttY); } catch (e) { /* sin espacio */ }
    renderMain(); return;
  }
  if (t.id === 'f-archivadas') { S.f.archivadas = t.checked; renderToolbar(); renderMain(); return; }
  if (t.dataset && t.dataset.marcaCom) {
    const id = t.value, donde = t.dataset.marcaCom; t.value = '';
    if (!id || !requireWrite()) return;
    const r = recursoPorId(id);
    if (donde === 'ed') {
      if (!ED) return;
      syncDraft();
      ED.comFiles = [...new Set((ED.comFiles || []).concat([id]))];
      renderEditor();
    } else {
      S.feedFotos[donde] = [...new Set((S.feedFotos[donde] || []).concat([id]))];
      renderMain();
    }
    toast(r ? `“${splitName(r.name).label || r.name}” va nombrado en el comentario` : 'Listo', 3000);
    return;
  }
  if (t.id === 'marca-add' && ED) {
    const id = t.value; t.value = '';
    if (!id || !requireWrite()) return;
    syncDraft();
    const lista = ED.d.marca || (ED.d.marca = []);
    if (!lista.includes(id)) lista.push(id);
    ED.abre.marca = true;
    renderEditor();
    const r = recursoPorId(id);
    toast(r ? `“${splitName(r.name).label || r.name}” queda apuntado en esta pieza` : 'Listo', 3000);
    return;
  }
  if (t.id === 'det-desde' || t.id === 'det-hasta') {
    DET_FILTROS[t.id === 'det-desde' ? 'desde' : 'hasta'] = t.value || '';
    if (DET_FILTROS.desde && DET_FILTROS.hasta && DET_FILTROS.desde > DET_FILTROS.hasta) {
      const x = DET_FILTROS.desde; DET_FILTROS.desde = DET_FILTROS.hasta; DET_FILTROS.hasta = x;   // al revés: se dan vuelta
    }
    guardarDetFiltros(); renderMain(); return;
  }
  if (t.id === 'det-tipo') { DET_FILTROS.formato = t.value || ''; guardarDetFiltros(); renderMain(); return; }
  if (t.id === 'gt-voz' && ED) {
    syncDraft();
    const tb = ED.d.guionTabla;
    if (tablaValida(tb)) { tb.voz = +t.value; sincronizarGuion(ED.d, false); }
    renderEditor(); return;
  }
  if (ED && (t.id === 'e-status' || t.id === 'e-plat')) { syncDraft(); renderEditor(); return; }
  if (t.dataset && t.dataset.filter) { S.f[t.dataset.filter] = t.value; renderToolbar(); renderMain(); }
  else if (t.dataset && t.dataset.ev) savePrefs();
  else if (t.id === 'e-file') onFiles(t);
  else if (t.id === 'gt-foto-file') fotosDeCelda(t);
  else if (t.id === 'cm-file') fotosDeComentario(t);
  else if (t.dataset && t.dataset.feedFoto) feedFoto(t);
  else if (t.dataset && t.dataset.marcaFile) subirAMarca(t);
  else if (t.dataset && (t.dataset.art || t.dataset.artNuevo)) onArtFile(t);
  else if (t.dataset && t.dataset.arteurl) {
    const a = ((ED && ED.d.artefactos) || []).find((x) => x.id === t.dataset.arteurl);
    if (a) { a.origen = normUrl(t.value) || ''; toast('Enlace anotado · guarda la pieza'); }
  }
  else if (t.id === 'zip-in') { const f = t.files[0]; t.value = ''; importarZip(f); }
  else if (t.id === 'doc-in') { const f = t.files[0]; t.value = ''; importarDoc(f); }
  else if (t.id === 'imp-archivos') { const fs = [...t.files]; t.value = ''; elegirArchivosImport(fs); }
});
/* Arrastrar y soltar en el tablero (escritorio) */
const alSoltar = (e, sel) => (e.target.closest && e.target.closest(sel)) || null;
document.addEventListener('dragstart', (e) => {
  if (ARR.on) { e.preventDefault(); return; }      // ya estamos moviendo una barra de la carta Gantt
  const c = alSoltar(e, '.card[draggable]') || alSoltar(e, '.gfila[draggable]') || alSoltar(e, '.gbar[draggable]');
  if (c) { e.dataTransfer.setData('text/plain', c.dataset.id); c.classList.add('llevando'); }
});
document.addEventListener('dragend', (e) => { const c = alSoltar(e, '.llevando'); if (c) c.classList.remove('llevando'); });
document.addEventListener('dragover', (e) => {
  const z = alSoltar(e, '.col') || alSoltar(e, '.ggrupo');
  if (z) { e.preventDefault(); z.classList.add('over'); }
});
document.addEventListener('dragleave', (e) => { const z = alSoltar(e, '.col') || alSoltar(e, '.ggrupo'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('over'); });
document.addEventListener('drop', (e) => {
  const col = alSoltar(e, '.col'), grupo = alSoltar(e, '.ggrupo');
  const z = col || grupo; if (!z) return;
  e.preventDefault(); z.classList.remove('over');
  const id = e.dataTransfer.getData('text/plain'); if (!id) return;
  if (col) changeStatus(id, col.dataset.status);
  else moverDeCampana(id, grupo.dataset.camp);
});
/* ---------- Carta Gantt: arrastrar las barras para cambiar las fechas ----------
   Tres gestos sobre una barra. Tomarla del medio corre las dos fechas juntas, así que
   el trabajo sigue durando lo mismo. Tomarla del borde izquierdo cambia desde cuándo se
   trabaja; del borde derecho, el día en que se publica. Y en la vista por campaña, bajarla
   o subirla hasta otra línea la cambia de campaña.
   Se usan eventos de puntero para que funcione igual con el mouse y con el dedo. */
const ARR = { on: false, bloqueo: 0 };
const ganttDia = (g) => parseFloat(getComputedStyle(g).getPropertyValue('--dia')) || 26;
// El cartelito que va diciendo en qué fechas quedaría la pieza
function gtip(x, y, txt) {
  let t = document.getElementById('gtip');
  if (!t) { t = document.createElement('div'); t.id = 'gtip'; document.body.appendChild(t); }
  t.textContent = txt;
  t.style.left = Math.round(Math.max(70, Math.min(window.innerWidth - 70, x))) + 'px';
  t.style.top = Math.round(Math.max(6, y - 46)) + 'px';
  t.hidden = false;
}
// Deja la barra como estaba dibujada y suelta todo
function arrFin() {
  const a = ARR;
  if (a.bar) {
    a.bar.classList.remove('agarrada');
    a.bar.style.setProperty('--d', a.d0);
    a.bar.style.setProperty('--w', a.w);
  }
  if (a.fila) a.fila.draggable = !!a.drag0;
  if (a.zona) a.zona.classList.remove('over');
  document.body.classList.remove('garrastre');
  const t = document.getElementById('gtip'); if (t) t.hidden = true;
  a.on = false; a.bar = null; a.fila = null; a.zona = null; a.grupo = null;
}
document.addEventListener('pointerdown', (e) => {
  if (ARR.on || sheetOpen) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const bar = e.target.closest && e.target.closest('.gbar.gdrag');
  if (!bar || !bar.dataset.ini || !bar.dataset.fin) return;
  const g = bar.closest('.gantt'); if (!g) return;
  const r = bar.getBoundingClientRect();
  const borde = Math.max(7, Math.min(15, r.width / 3));     // en barras cortas, un tercio por lado
  Object.assign(ARR, {
    on: true, bar, modo: (e.clientX - r.left) <= borde ? 'ini' : (r.right - e.clientX) <= borde ? 'fin' : 'mover',
    pid: e.pointerId, x0: e.clientX, y0: e.clientY, dia: ganttDia(g),
    d0: +bar.dataset.d || 0, w: +bar.dataset.w || 1,
    ini: bar.dataset.ini, fin: bar.dataset.fin, id: bar.dataset.id,
    delta: 0, movido: false, zona: null,
    fila: bar.closest('.gfila'), grupo: bar.closest('.ggrupo')
  });
  ARR.drag0 = !!(ARR.fila && ARR.fila.draggable);
  if (ARR.fila) ARR.fila.draggable = false;            // para que no arranque el arrastre del navegador
  bar.classList.add('agarrada');
  esconderGlobo();
  try { bar.setPointerCapture(e.pointerId); } catch (err) { /* el navegador no quiso: igual sirve */ }
});
document.addEventListener('pointermove', (e) => {
  const a = ARR;
  if (!a.on || e.pointerId !== a.pid) return;
  const dx = e.clientX - a.x0, dy = e.clientY - a.y0;
  if (!a.movido && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
  if (!a.movido) { a.movido = true; document.body.classList.add('garrastre'); }
  if (e.cancelable) e.preventDefault();
  // ¿la está llevando hacia otra campaña? Eso pide un movimiento claramente vertical
  let zona = null;
  if (a.modo === 'mover' && Math.abs(dy) > 26 && Math.abs(dy) > Math.abs(dx)) {
    const bajo = document.elementFromPoint(e.clientX, e.clientY);
    const z = bajo && bajo.closest ? bajo.closest('.gantt .ggrupo') : null;
    if (z && z !== a.grupo && z.dataset.camp != null) zona = z;
  }
  if (zona !== a.zona) {
    if (a.zona) a.zona.classList.remove('over');
    if (zona) zona.classList.add('over');
    a.zona = zona;
  }
  const dur = diffDays(a.fin, a.ini);
  let d = zona ? 0 : Math.round(dx / a.dia);
  if (a.modo === 'ini') d = Math.min(d, dur);          // la izquierda no pasa de la derecha
  if (a.modo === 'fin') d = Math.max(d, -dur);         // ni la derecha de la izquierda
  a.delta = d;
  if (a.modo === 'ini') { a.bar.style.setProperty('--d', a.d0 + d); a.bar.style.setProperty('--w', Math.max(1, a.w - d)); }
  else if (a.modo === 'fin') a.bar.style.setProperty('--w', Math.max(1, a.w + d));
  else a.bar.style.setProperty('--d', a.d0 + d);
  const nIni = addDays(a.ini, a.modo === 'fin' ? 0 : d), nFin = addDays(a.fin, a.modo === 'ini' ? 0 : d);
  const largo = diffDays(nFin, nIni) + 1;
  gtip(e.clientX, e.clientY, zona ? `→ ${zona.dataset.camp || SIN_CAMP}`
    : a.modo === 'ini' ? `Empieza el ${fmtShort(nIni)} · ${largo} día${largo === 1 ? '' : 's'}`
    : a.modo === 'fin' ? `Se publica el ${fmtShort(nFin)} · ${largo} día${largo === 1 ? '' : 's'}`
    : `${fmtShort(nIni)} → ${fmtShort(nFin)}`);
});
document.addEventListener('pointerup', (e) => {
  const a = ARR;
  if (!a.on || e.pointerId !== a.pid) return;
  const id = a.id, modo = a.modo, delta = a.delta, ini = a.ini, fin = a.fin, movido = a.movido;
  const camp = a.zona ? (a.zona.dataset.camp || '') : null;
  arrFin();
  if (!movido) return;                       // fue un toque y no un arrastre: lo atiende el click
  ARR.bloqueo = Date.now();                  // y si se arrastró, el click no debe abrir la pieza
  if (camp != null) { moverDeCampana(id, camp); return; }
  if (!delta) return;                        // volvió a su sitio: no hay nada que guardar
  ajustarTramo(id, modo === 'fin' ? ini : addDays(ini, delta), modo === 'ini' ? fin : addDays(fin, delta));
});
document.addEventListener('pointercancel', (e) => { if (ARR.on && e.pointerId === ARR.pid) arrFin(); });
// Soltar la barra no debe abrir la pieza
document.addEventListener('click', (e) => {
  if (Date.now() - ARR.bloqueo > 500) return;
  if (e.target.closest && e.target.closest('.gbar')) { e.stopPropagation(); e.preventDefault(); }
}, true);
/* Guarda las fechas nuevas. Quedan las dos escritas, así la barra muestra exactamente
   lo que se arrastró y deja de ser un cálculo. */
async function ajustarTramo(id, ini, fin) {
  const old = S.db.posts.find((x) => x.id === id);
  if (!old || !old.date) return;
  if (!requireWrite()) return;
  if (ini > fin) ini = fin;
  if ((old.inicio || '') === ini && old.date === fin) return;
  const p = clone(old);
  p.inicio = ini; p.date = fin;
  await commitPost(old, p);
  redibujarGantt();
  const largo = diffDays(fin, ini) + 1;
  toast(old.date !== fin
    ? `“${p.title}” se publica el ${fmtShort(fin)} · ${largo} día${largo === 1 ? '' : 's'} de trabajo`
    : `“${p.title}” se trabaja desde el ${fmtShort(ini)} · ${largo} día${largo === 1 ? '' : 's'}`, 3600);
}
// Volver a dibujar sin perder hasta dónde había corrido la carta
function redibujarGantt() {
  const g = document.getElementById('gantt'), sx = g ? g.scrollLeft : null;
  renderMain();
  const g2 = document.getElementById('gantt');
  if (g2 && sx != null) g2.scrollLeft = sx;
}

/* Al pasar el cursor por un día (del mes o de la carta Gantt) se asoma qué hay ese día */
document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch' || ARR.on || sheetOpen) return;
  const el = e.target.closest && e.target.closest('[data-dia]');
  if (el) mostrarGlobo(el, el.dataset.dia);
});
document.addEventListener('pointerout', (e) => {
  if (e.pointerType === 'touch') return;      // al levantar el dedo no se cierra: eso lo decide el toque
  const el = e.target.closest && e.target.closest('[data-dia]');
  if (!el) return;
  const hacia = e.relatedTarget;
  if (hacia && hacia.closest && hacia.closest('[data-dia]') === el) return;   // sigue dentro del mismo día
  esconderGlobo();
});
document.addEventListener('click', (e) => {
  if (!e.target.closest || !e.target.closest('[data-dia]')) esconderGlobo();
}, true);
document.addEventListener('scroll', recolocarGlobo, true);
window.addEventListener('resize', recolocarGlobo);
window.addEventListener('blur', esconderGlobo);

/* Puntitos y contador del carrusel */
document.addEventListener('scroll', (e) => {
  const t = e.target;
  if (t.classList && t.classList.contains('galtrack')) { galActualizar(Math.round(t.scrollLeft / Math.max(1, t.clientWidth))); return; }
  if (!t.classList || !t.classList.contains('carru-track')) return;
  const i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
  const c = t.parentElement;
  despertarVideos(t, i);
  const dots = c.querySelectorAll('.carru-dots i');
  dots.forEach((d, n) => d.classList.toggle('on', n === i));
  const n = c.querySelector('.carru-n');
  if (n) n.textContent = `${Math.min(i + 1, dots.length || 1)}/${dots.length || 1}`;
}, true);

/* Deslizar para cambiar de mes */
let tx = 0, ty = 0;
/* Deslizar hacia abajo para actualizar, como en las apps del teléfono */
(function tirarParaActualizar() {
  const UMBRAL = 70, TOPE = 110;
  let y0 = 0, x0 = 0, tirando = false, dist = 0, ocupado = false, caja = null;
  function el() {
    if (!caja) {
      caja = document.createElement('div');
      caja.id = 'refresco';
      caja.innerHTML = `<i>${ic('refresh', 19)}</i>`;
      document.body.appendChild(caja);
    }
    return caja;
  }
  function mover(d, listo) {
    const c = el();
    c.style.transform = `translate(-50%, ${Math.min(d, TOPE)}px)`;
    c.style.opacity = String(Math.min(1, d / 36));
    c.querySelector('i').style.transform = `rotate(${Math.round(d * 3)}deg)`;
    c.classList.toggle('listo', !!listo);
  }
  function esconder() {
    const c = el();
    c.style.transition = 'transform .25s ease, opacity .25s ease';
    c.style.transform = 'translate(-50%, -60px)';
    c.style.opacity = '0';
    setTimeout(() => { c.style.transition = ''; c.classList.remove('girando', 'listo'); }, 280);
  }
  async function refrescar() {
    if (ocupado) return;
    ocupado = true;
    const c = el();
    c.classList.add('girando'); c.classList.remove('listo');
    c.style.transform = `translate(-50%, ${UMBRAL}px)`; c.style.opacity = '1';
    c.querySelector('i').style.transform = '';
    try {
      if (store.pending && store.pending() && store.flushNow) await store.flushNow();  // primero sube lo mío
      await reload();                                                                  // después trae lo del equipo
      if (SW_REG) SW_REG.update().catch(() => { /* ya se mirará después */ });          // y de paso busca versión nueva
      toast('Al día', 1800);
    } catch (e) { toast('No se pudo actualizar: ' + ((e && e.message) || e), 4000); }
    ocupado = false;
    esconder();
  }
  const bloqueado = (t) => !S.me || sheetOpen || !$('#lightbox').hidden ||
    (t && t.closest && t.closest('#sheet, #lightbox, .cards, .board, .carru, .galtrack, .commedia, input, textarea, select'));
  document.addEventListener('touchstart', (e) => {
    y0 = 0;
    if (ocupado || e.touches.length !== 1 || bloqueado(e.target) || window.scrollY > 0) return;
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; tirando = false; dist = 0;
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!y0 || ocupado) return;
    const dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (!tirando && (dy <= 2 || dx > dy)) { y0 = 0; return; }   // es un scroll normal o un deslizamiento de lado
    if (window.scrollY > 0) { y0 = 0; esconder(); return; }
    tirando = true;
    dist = Math.min(TOPE, dy * 0.55);
    mover(dist, dist >= UMBRAL);
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  const soltar = () => {
    if (!tirando) { y0 = 0; return; }
    const pasa = dist >= UMBRAL;
    tirando = false; y0 = 0;
    if (pasa) refrescar(); else esconder();
  };
  document.addEventListener('touchend', soltar, { passive: true });
  document.addEventListener('touchcancel', soltar, { passive: true });
})();

document.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (S.view !== 'calendar' || sheetOpen || !e.target.closest || !e.target.closest('#calgrid')) return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) ACTS[dx < 0 ? 'next-m' : 'prev-m']();
}, { passive: true });

/* ---------- arranque ---------- */
// Perfiles con contraseña (Javi): se pide al elegirlo y queda recordada en este teléfono
const huella = async (id, clave) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`neorigen-perfil:${id}:${clave}`)))].map((b) => b.toString(16).padStart(2, '0')).join('');
window.Crono = { huella };
const claveDe = (id) => (CFG.PERFIL_CLAVE || {})[id] || '';
const perfilAbierto = (id) => { const h = claveDe(id); if (!h) return true; try { return localStorage.getItem('crono_perfil_' + id) === h; } catch (e) { return false; } };
function pedirClavePerfil(id) {
  const p = person(id);
  const w = $('#who'); w.hidden = false; $('#app').hidden = true;
  w.innerHTML = `<div class="who-in"><div class="logo">${marca()}</div><h1>${esc(p.name)}</h1><p class="q">Escribe tu contraseña</p>
    <form class="who-pass" data-perfil="${esc(id)}">
      <input class="field" id="perfil-pass" type="password" autocomplete="current-password" placeholder="Contraseña" autofocus>
      <button class="btn" type="submit">Entrar</button>
    </form>
    <p class="hint" id="perfil-err" style="margin-top:12px"></p>
    <button class="btn ghost sm" data-act="who-volver" style="margin-top:8px">Volver</button></div>`;
  setTimeout(() => { const i = $('#perfil-pass'); if (i) i.focus(); }, 60);
}
document.addEventListener('submit', async (e) => {
  const f = e.target.closest && e.target.closest('form.who-pass');
  if (!f) return;
  e.preventDefault();
  const id = f.dataset.perfil, i = $('#perfil-pass');
  if (await huella(id, (i.value || '').trim()) === claveDe(id)) {
    try { localStorage.setItem('crono_perfil_' + id, claveDe(id)); } catch (er) { /* sin espacio */ }
    localStorage.setItem('crono_me', id); S.me = person(id); startApp();
  } else {
    $('#perfil-err').textContent = 'Esa no es la contraseña.';
    i.value = ''; i.focus();
  }
});
function showWho() {
  $('#app').hidden = true;
  const w = $('#who'); w.hidden = false;
  w.innerHTML = `<div class="who-in"><div class="logo">${marca()}</div><h1>${esc(CFG.APP_NAME)}</h1><p class="q">¿Quién eres?</p>
    <div class="who-list">${P.map((p) => `<button class="who-card" data-act="pick-me" data-id="${p.id}">${av(p.id)}<span>${esc(p.name)}</span></button>`).join('')}</div>
    <p class="hint" style="margin-top:20px">Solo sirve para registrar quién hace cada cambio y a quién avisar.</p></div>`;
}
async function seedDemo() {
  const t = today(), at = nowISO();
  const mk = (o) => Object.assign({ id: uid(), title: '', caption: '', notes: '', hashtags: '', campaign: '', time: '', platforms: [], format: 'post', status: 'idea', assignees: [], priority: 'normal', links: [], files: [], checklist: [], createdBy: 'maca', createdAt: at, updatedAt: at, updatedBy: 'maca', statusChangedAt: at, revisions: 0, publishedAt: null }, o);
  const demo = [
    mk({ title: 'Carrusel: 5 errores de branding', date: addDays(t, 1), time: '12:00', platforms: ['instagram', 'linkedin'], format: 'carrusel', status: 'revision', assignees: ['flavio', 'maca'], campaign: 'Educativo', caption: 'Los 5 errores que frenan a tu marca…', hashtags: '#branding #diseño', checklist: [{ id: uid(), text: 'Revisar ortografía', done: true }, { id: uid(), text: 'Subir portada', done: false }] }),
    mk({ title: 'Reel: detrás de cámara', date: addDays(t, 3), time: '18:30', platforms: ['instagram', 'tiktok'], format: 'reel', status: 'diseno', assignees: ['javi'], priority: 'alta', campaign: 'Marca personal' }),
    mk({ title: 'Banner web de temporada', date: addDays(t, -2), platforms: ['web'], format: 'banner', status: 'cambios', assignees: ['maca'], revisions: 1, campaign: 'Lanzamiento' }),
    mk({ title: 'Idea: serie “Un día en el estudio”', platforms: ['instagram'], format: 'story', status: 'idea', assignees: ['flavio'] }),
    mk({ title: 'Post de bienvenida', date: addDays(t, -5), platforms: ['facebook', 'instagram'], status: 'publicado', assignees: ['maca', 'javi'], publishedAt: new Date(Date.now() - 5 * 864e5).toISOString(), campaign: 'Lanzamiento' })
  ];
  for (const p of demo) await save('posts', p);
}
// Los avisos viejos se borran solos para que el archivo de datos no crezca sin fin
async function pruneOld() {
  try {
    if (store.mode !== 'github' || !store.canWrite) return;
    const limite = Date.now() - 45 * 864e5;
    const viejas = S.db.notifications.filter((n) => new Date(n.createdAt || 0).getTime() < limite);
    if (viejas.length < 20) return;
    for (const n of viejas) await removeRow('notifications', n.id);
  } catch (e) { /* no es importante */ }
}
async function startApp() {
  $('#who').hidden = true; $('#app').hidden = false;
  S.f.mine = false;
  renderAll();
  openFromHash();
  syncPushSub().then(revisarPush);
  limpiarSubsMuertas();
  pruneOld();
  setTimeout(registrarDispositivo, 2500); // después de saber la versión
  const qs = new URLSearchParams(location.search);
  const llegoTexto = qs.get('texto');
  const llegoCompartido = qs.get('compartido') === '1' || !!llegoTexto;
  if (llegoTexto) await guardarCompartido({ at: nowISO(), title: '', text: llegoTexto, url: '', files: [] });
  if (llegoCompartido) history.replaceState(null, '', location.pathname + location.hash);
  revisarCompartidos(llegoCompartido);
  if (store.mode === 'github' && !store.canWrite && store.hayAcceso && store.hayAcceso() && !llegoCompartido) setTimeout(pedirContrasena, 400);
}
function openFromHash() {
  const post = location.hash.match(/post=([\w-]+)/);
  const carpeta = location.hash.match(/marca=([^&]*)/);
  if (!post && !carpeta) return;
  history.replaceState(null, '', location.pathname + location.search);
  if (carpeta) {
    const v = decodeURIComponent(carpeta[1] || '');
    const id = (v === 'raiz' || v === '') ? '' : v;
    if (!id || infoCarpeta(id)) irACarpeta(id);
    else toast('Esa carpeta de Marca ya no existe', 4000);
    return;
  }
  if (S.db.posts.some((p) => p.id === post[1])) openEditor(post[1]);
}
window.addEventListener('hashchange', () => { if (S.me) openFromHash(); });
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', async (e) => {
    if (e.data && e.data.type === 'open-post' && S.me) { await reload(); if (S.db.posts.some((p) => p.id === e.data.postId)) openEditor(e.data.postId); }
  });
}
async function reload() {
  try { S.db = normalize(await store.load()); mezclarArchivo(); if (S.me) { if (!(document.activeElement && document.activeElement.matches('#main input,#main textarea'))) renderAll(); if (ED && sheetOpen && !$('#avisocapa') && !(document.activeElement && document.activeElement.matches('input,textarea,select'))) { syncDraft(); renderEditor(); } } }
  catch (e) { console.warn('No se pudo refrescar', e); }
}
/* ---------- mantenerse al día ---------- */
let SW_REG = null, SW_VERSION = '', yaRecargando = false;
function prepararActualizaciones() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  let tuvoControlador = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    SW_REG = reg;
    const buscar = () => { if (!document.hidden) reg.update().catch(() => {}); };
    buscar();
    setInterval(buscar, 10 * 60 * 1000);
    document.addEventListener('visibilitychange', buscar);
    window.addEventListener('online', buscar);
  }).catch((e) => console.warn('SW', e));

  // Cuando entra una versión nueva, la app se recarga sola una vez
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // La primera vez solo toma el control (no hay nada viejo que refrescar)
    if (!tuvoControlador) { tuvoControlador = true; return; }
    if (yaRecargando) return;
    yaRecargando = true;
    location.reload();
  });
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'version') { SW_VERSION = e.data.version; const v = $('#ver-txt'); if (v) v.textContent = SW_VERSION; }
  });
  const pedirVersion = () => { if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: 'version' }); };
  pedirVersion();
  setTimeout(pedirVersion, 1500);
}
async function buscarActualizacion(el) {
  if (el) el.disabled = true;
  try {
    if (!SW_REG) { location.reload(); return; }
    await SW_REG.update();
    const nueva = SW_REG.waiting || SW_REG.installing;
    if (nueva) {
      toast('Hay una versión nueva, actualizando…');
      if (SW_REG.waiting) SW_REG.waiting.postMessage({ type: 'skip-waiting' });
      setTimeout(() => { yaRecargando = true; location.reload(); }, 1200);
    } else {
      toast('Ya tienes la última versión');
      if (el) el.disabled = false;
    }
  } catch (e) { toast('No se pudo comprobar: ' + (e.message || e)); if (el) el.disabled = false; }
}

/* ---------- aviso de guardado ---------- */
function watchSaving() {
  const el = $('#saving');
  if (!el) return;
  let visto = false;
  setInterval(() => {
    const p = store.pending && store.pending();
    if (p === visto) return;
    visto = p;
    el.hidden = !p;
  }, 400);
  window.addEventListener('beforeunload', (e) => {
    if (store.pending && store.pending()) { e.preventDefault(); e.returnValue = ''; }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && store.flushNow) store.flushNow(); });
}

function quitarCarga() {
  const c = document.getElementById('carga');
  if (!c) return;
  c.classList.add('fuera');
  setTimeout(() => c.remove(), 400);
}
async function boot() {
  prepararActualizaciones();
  store = window.Store.create(CFG);
  try { S.db = normalize(await store.init()); }
  catch (e) {
    console.error(e);
    S.offline = e.message || String(e);
    store = window.Store.local; S.db = normalize(await store.init());
  }
  if (store.mode === 'local' && store.isFirstRun() && !S.db.posts.length) await seedDemo();
  // en segundo plano: solo para saber qué hay guardado aparte y poder ofrecerlo
  if (store.mode === 'github') leerIndiceArchivo().then(() => { if (S.me && hayArchivo()) renderAll(); });
  aplicarUI();
  store.onError = (e) => toast('No se pudo guardar: ' + (e.message || e), 6000);
  watchSaving();
  try { store.subscribe(debounce(reload, 500)); } catch (e) { /* sin actualización automática */ }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me) reload(); });
  const saved = localStorage.getItem('crono_me');
  if (saved && byId(P, saved) && perfilAbierto(saved)) { S.me = byId(P, saved); startApp(); } else showWho();
  quitarCarga();
}
boot();
})();
