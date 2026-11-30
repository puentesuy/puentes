/* =====================================================================
   PUENTES · lógica del sitio
   Las convocatorias NO están acá: se editan en convocatorias.json.
   ===================================================================== */

/* ---------------------------------------------------------------------
   CONFIGURACIÓN: completá estos datos antes de difundir el sitio.
   --------------------------------------------------------------------- */
const CONFIG = {
  suscripcionUrl: "",   // enlace al formulario del servicio de boletines
  contactoEmail: "uypuentes@gmail.com"     // correo para recibir convocatorias de la comunidad
};

/* Portales oficiales que se muestran en la sección "Portales". */
const PORTALES = [
  { nombre: "Relaciones Internacionales · Udelar", texto: "Movilidad estudiantil y docente, Erasmus+, AUGM y convenios.", url: "https://udelar.edu.uy/internacionales/" },
  { nombre: "Comisión Académica de Posgrado", texto: "Becas de la Udelar para docentes y para finalizar posgrados.", url: "https://www.posgrados.udelar.edu.uy" },
  { nombre: "ANII", texto: "Becas de posgrado nacionales y en el exterior, fondos de investigación.", url: "https://www.anii.org.uy" },
  { nombre: "Portal de becas de la AUCI", texto: "Becas que ofrecen otros gobiernos y organismos. Requiere registro.", url: "https://portaldebecas.auci.gub.uy" },
  { nombre: "Becas en el exterior · MEC", texto: "Oportunidades de formación difundidas por el Ministerio de Educación y Cultura.", url: "https://www.gub.uy/ministerio-educacion-cultura/politicas-y-gestion/becas-oportunidades-formacion-exterior" },
  { nombre: "Catálogo Erasmus Mundus", texto: "Maestrías conjuntas financiadas por la Unión Europea.", url: "https://www.eacea.ec.europa.eu" }
];

/* Valores válidos para los campos "para" y "areas" de convocatorias.json. */
const PARA = [
  ["todos", "Todos"], ["grado", "Estudiantes de grado"], ["egresados", "Egresados"],
  ["posgrado", "Posgrado"], ["docentes", "Docentes"], ["investigadores", "Investigadores"], ["funcionarios", "Funcionarios TAS"]
];
const AREAS = [
  ["todas", "Todas las áreas"], ["salud", "Salud"], ["social", "Social y Artística"], ["tecnologias", "Tecnologías, Naturaleza y Hábitat"]
];
const ESTADOS = [["todas", "Todas"], ["pronto", "Cierran pronto"], ["abierta", "Abiertas"]];

/* ---------------------------------------------------------------------
   Utilidades
   --------------------------------------------------------------------- */
const ETIQUETA = { pronto: "Cierra pronto", abierta: "Abierta" };
const PARA_TXT = Object.fromEntries(PARA);
const AREA_TXT = { ...Object.fromEntries(AREAS), todas: "Todas las disciplinas" };
const DIA = 86400000;

function hoy() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function fecha(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function diasHasta(s) { return Math.round((fecha(s) - hoy()) / DIA); }
const fmtLargo = new Intl.DateTimeFormat("es-UY", { day: "numeric", month: "long", year: "numeric" });
const fmtCorto = new Intl.DateTimeFormat("es-UY", { day: "numeric", month: "short" });
const fmtMes = new Intl.DateTimeFormat("es-UY", { month: "short" });
function largo(s) { return fmtLargo.format(fecha(s)); }
function corto(d) { return fmtCorto.format(d).replace(".", ""); }
function esc(s) { return String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])); }
function diasTxt(n) { return n === 0 ? "hoy" : n === 1 ? "1 día" : n + " días"; }
function sinTildes(t) { return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function $(id) { return document.getElementById(id); }

function estadoDe(c) {
  if (c.cierre) { const n = diasHasta(c.cierre); if (n < 0) return "cerrada"; return n <= 14 ? "pronto" : "abierta"; }
  return "abierta";
}

/* ---------------------------------------------------------------------
   Estado de la página
   --------------------------------------------------------------------- */
let items = [];
let actualizado = null;
const filtro = { para: "todos", area: "todas", estado: "todas", q: "" };
try {
  const g = JSON.parse(localStorage.getItem("puentes-filtro") || "null");
  if (g) {
    if (PARA_TXT[g.para]) filtro.para = g.para;
    if (AREAS.some(a => a[0] === g.area)) filtro.area = g.area;
    if (ESTADOS.some(e => e[0] === g.estado)) filtro.estado = g.estado;
  }
} catch (e) {}

/* ---------------------------------------------------------------------
   Secciones
   --------------------------------------------------------------------- */
/* Dibujo de fondo del panel "Próximo cierre": un puente colgante en líneas,
   con una torre a la derecha y el cable principal que cruza el panel. */
function puenteColgante() {
  const TX = 362, TOPE = 40, X0 = 150, Y0 = 424, TABLERO = 448;
  const k = (Y0 - TOPE) / Math.pow(TX - X0, 2);
  const cable = x => Y0 - k * Math.pow(x - X0, 2) * (x < X0 ? 0.22 : 1);
  let d = ""; for (let x = -60; x <= TX; x += 5) d += (d ? "L" : "M") + x + " " + cable(x).toFixed(1);
  let colgantes = ""; for (let x = -40; x < TX - 6; x += 18) colgantes += "M" + x + " " + cable(x).toFixed(1) + " V" + TABLERO;
  return '<svg class="hang" viewBox="0 0 400 500" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><g fill="none" stroke-linecap="round">' +
    '<path class="h-hanger" d="' + colgantes + '"/>' +
    '<path class="h-cable" pathLength="1" d="' + d + '"/>' +
    '<path class="h-cable2" pathLength="1" d="M' + TX + ' ' + TOPE + ' Q395 ' + (TABLERO - 120) + ' 470 ' + (TABLERO - 20) + '"/>' +
    '<path class="h-deck" d="M-60 ' + TABLERO + ' H460"/>' +
    '<path class="h-tower" d="M' + (TX - 9) + ' ' + (TOPE - 20) + ' V520 M' + (TX + 9) + ' ' + (TOPE - 20) + ' V520 M' + (TX - 9) + ' ' + (TOPE + 30) + ' H' + (TX + 9) + ' M' + (TX - 9) + ' ' + (TOPE + 110) + ' H' + (TX + 9) + '"/>' +
    '</g></svg>';
}

function renderNext() {
  const con = items.filter(c => c.cierre).sort((a, b) => diasHasta(a.cierre) - diasHasta(b.cierre));
  const el = $("next");
  if (!con.length) { el.innerHTML = puenteColgante() + '<span class="label">Próximo cierre</span><h2>No hay cierres con fecha fija por ahora.</h2><p>Mirá todas las convocatorias abiertas más abajo.</p>'; return; }
  const c = con[0], n = diasHasta(c.cierre);
  const mismoDia = con.slice(1).filter(o => o.cierre === c.cierre);
  el.innerHTML = puenteColgante() +
    '<span class="label">Próximo cierre</span>' +
    '<div class="count"><b>' + (n === 0 ? "Hoy" : n) + '</b>' + (n === 0 ? "" : '<span>' + (n === 1 ? "día" : "días") + '</span>') + '</div>' +
    '<h2>' + esc(c.titulo) + '</h2>' +
    '<p>Cierra el ' + esc(largo(c.cierre)) + '. Para ' + esc(c.para.map(p => PARA_TXT[p].charAt(0).toLowerCase() + PARA_TXT[p].slice(1)).join(" y ")) + '.</p>' +
    (mismoDia.length ? '<p class="also">' + (n === 0 ? "También cierra hoy: " : "Ese mismo día cierra: ") +
      mismoDia.map(o => '<a href="#' + o.id + '">' + esc(o.corto || o.titulo.split(" · ")[0]) + '</a>').join(", ") + '</p>' : "") +
    '<p><a href="#' + c.id + '">Ver detalles</a></p>';
}

function renderStats() {
  const k = e => items.filter(c => c.est === e).length;
  const p = k("pronto"), a = k("abierta");
  $("stats").innerHTML =
    '<span class="stat pronto"><i aria-hidden="true"></i><b>' + p + '</b> ' + (p === 1 ? "cierra" : "cierran") + ' en 14 días o menos</span>' +
    '<span class="stat abierta"><i aria-hidden="true"></i><b>' + a + '</b> ' + (a === 1 ? "abierta" : "abiertas") + ' con más tiempo</span>';
  $("updated").textContent = "Actualizado el " + largo(actualizado);
  $("foot-updated").textContent = "Información relevada el " + largo(actualizado) + ". Verificá siempre en la fuente oficial.";
}

/* La línea de cierres se dibuja como un puente colgante: hoy está en el
   pilar de la izquierda y cada cierre es un punto sobre el tablero. */
function renderTimeline() {
  const con = items.filter(c => c.cierre);
  const maxN = Math.max(30, ...con.map(c => diasHasta(c.cierre)));
  const span = Math.ceil((maxN + 10) / 30) * 30;
  const t0 = hoy();
  const pos = n => (n / span) * 96 + 2;              // % horizontal
  const H = 460, BORDE = 234, COMBA = 34;              // alto, altura del tablero en los pilares, cuánto cuelga
  const curva = (x, alto, comba) => alto + comba * (1 - Math.pow((x - 50) / 49, 2));
  const tablero = x => curva(x, BORDE, COMBA);
  const baranda = x => curva(x, BORDE - 44, COMBA - 10);
  const linea = (f, d) => { let s = ""; for (let x = 1; x <= 99; x += 0.5) s += (s ? "L" : "M") + (x * 10).toFixed(1) + " " + (f(x) + d).toFixed(1); return s; };

  // Dibujo del puente (SVG que se estira al ancho disponible)
  let svg = '<svg class="bridge" viewBox="0 0 1000 ' + H + '" preserveAspectRatio="none" style="height:' + H + 'px" aria-hidden="true">';
  svg += '<line class="ground" x1="0" y1="' + (BORDE + 22) + '" x2="12" y2="' + (BORDE + 22) + '"/><line class="ground" x1="988" y1="' + (BORDE + 22) + '" x2="1000" y2="' + (BORDE + 22) + '"/>';
  for (let x = 2.5; x < 98; x += 3) svg += '<line class="tie" x1="' + x * 10 + '" y1="' + baranda(x) + '" x2="' + x * 10 + '" y2="' + (tablero(x) - 4) + '"/>';
  for (let x = 1.6; x < 98.6; x += 0.9) svg += '<line class="plank" x1="' + x * 10 + '" y1="' + (tablero(x) - 4) + '" x2="' + x * 10 + '" y2="' + (tablero(x) + 4) + '"/>';
  svg += '<path class="rail draw" pathLength="1" d="' + linea(baranda, 0) + '"/>';
  svg += '<path class="deck draw" pathLength="1" d="' + linea(tablero, -4) + '"/>';
  svg += '<path class="deck draw" pathLength="1" d="' + linea(tablero, 4) + '"/>';
  svg += '<line class="post" x1="10" y1="' + (BORDE - 58) + '" x2="10" y2="' + (BORDE + 22) + '"/><line class="post" x1="990" y1="' + (BORDE - 58) + '" x2="990" y2="' + (BORDE + 22) + '"/>';
  svg += '</svg>';

  let h = svg;
  for (let m = 1; m <= 12; m++) {
    const d = new Date(t0.getFullYear(), t0.getMonth() + m, 1);
    const n = Math.round((d - t0) / DIA);
    if (n > span) break;
    const x = pos(n);
    if (x > 95) break;
    if (con.some(c => Math.abs(pos(diasHasta(c.cierre)) - x) < 2.2)) continue;   // no tapar un cierre
    h += '<div class="month" style="left:' + x + '%;top:' + (tablero(x) + 10) + 'px">' + esc(fmtMes.format(d).replace(".", "")) + '</div>';
  }

  const grupos = [];
  con.sort((a, b) => diasHasta(a.cierre) - diasHasta(b.cierre)).forEach(c => {
    const g = grupos.find(g => g.cierre === c.cierre);
    g ? g.items.push(c) : grupos.push({ cierre: c.cierre, items: [c] });
  });
  // Etiquetas en carriles (arriba y abajo, dos niveles) para que no se pisen.
  const ancho = Math.max(680, $("track").clientWidth || 680);
  let fondo = BORDE + COMBA + 40;                       // hasta dónde llega lo dibujado
  const carriles = [["up", 0], ["down", 0], ["up", 1], ["down", 1], ["up", 2], ["down", 2]].map(([lado, nivel]) => ({ lado, nivel, fin: -1e9 }));
  grupos.forEach(g => {
    const n = diasHasta(g.cierre), x = pos(n), y = tablero(x), est = g.items[0].est;
    const nombresTxt = g.items.map(c => c.corto || c.titulo.split(" · ")[0]);
    const largoMax = Math.max(...nombresTxt.map(t => t.length), 16);
    const w = (largoMax * 7.4 + 16) / ancho * 100;
    let ini, fin, tx, alin;
    if (x < 12) { ini = x - 1; fin = ini + w; tx = "-14px"; alin = "left"; }
    else if (x > 88) { fin = x + 1; ini = fin - w; tx = "calc(-100% + 14px)"; alin = "right"; }
    else { ini = x - w / 2; fin = x + w / 2; tx = "-50%"; alin = "center"; }
    const carril = carriles.find(c => c.fin < ini) || carriles.reduce((a, b) => (a.fin < b.fin ? a : b));
    carril.fin = fin + 1;
    const offset = carril.nivel * 62;
    let vert, leadTop, leadH;
    if (carril.lado === "up") {
      const base = y - 58 - offset;                       // borde inferior de la etiqueta
      vert = "top:" + base + "px"; leadTop = base; leadH = y - 9 - base;
    } else {
      const top = y + 34 + offset;
      vert = "top:" + top + "px"; leadTop = y + 9; leadH = top - y - 9;
      fondo = Math.max(fondo, top + 20 + g.items.length * 18);
    }
    const nombres = g.items.map((c, k) => '<a href="#' + c.id + '">' + esc(nombresTxt[k]) + '</a>').join("<br>");
    h += '<div class="lead" style="left:' + x + '%;top:' + leadTop + 'px;height:' + leadH + 'px"></div>';
    h += '<div class="mark ' + est + '" style="left:' + x + '%;top:' + y + 'px" title="' + esc(g.items.map(c => c.titulo).join(" / ")) + '"></div>';
    const align = "text-align:" + alin + ";transform:translate(" + tx + "," + (carril.lado === "up" ? "-100%" : "0") + ")";
    h += '<div class="tag ' + est + '" style="left:' + x + '%;' + vert + ';' + align + '">' + nombres + '<b>' + esc(corto(fecha(g.cierre))) + ', ' + esc(n === 0 ? "cierra hoy" : "en " + diasTxt(n)) + '</b></div>';
  });
  $("track").innerHTML = h;
  $("track").style.height = Math.min(H, fondo + 16) + "px";
  $("timeline-range").textContent = "El pilar de la izquierda es hoy; el de la derecha, dentro de " + span + " días";
}

function chips(id, opts, key) {
  const el = $(id);
  el.innerHTML = opts.map(([v, t]) => '<button type="button" class="chip" data-v="' + v + '" aria-pressed="' + (filtro[key] === v) + '">' + esc(t) + '</button>').join("");
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    filtro[key] = b.dataset.v;
    el.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    try { localStorage.setItem("puentes-filtro", JSON.stringify({ para: filtro.para, area: filtro.area, estado: filtro.estado })); } catch (err) {}
    renderList();
  });
}

function card(c) {
  let due;
  if (c.cierre) {
    const n = diasHasta(c.cierre);
    due = '<span class="n">' + (n === 0 ? "Hoy" : n) + '</span><span class="u">' + (n === 0 ? "último día" : n === 1 ? "día" : "días") + '</span><span class="d">Cierra el ' + esc(largo(c.cierre)) + '</span>';
  } else {
    due = '<span class="t">Abierta</span><span class="d">' + esc(c.cierreTexto || "") + '</span>';
  }
  return '<article class="item ' + c.est + '" id="' + c.id + '">' +
    '<div class="stripe" aria-hidden="true"></div>' +
    '<div class="body">' +
      '<div class="meta"><span class="pill ' + c.est + '">' + ETIQUETA[c.est] + '</span><span class="org">' + esc(c.organismo) + '</span></div>' +
      '<h3>' + esc(c.titulo) + '</h3>' +
      '<p>' + esc(c.resumen) + '</p>' +
      '<div class="facts">' +
        '<span><b>Para:</b> ' + esc(c.para.map(p => PARA_TXT[p] || p).join(", ")) + '</span>' +
        '<span><b>Área:</b> ' + esc(c.areas.map(a => AREA_TXT[a] || a).join(", ")) + '</span>' +
        '<span><b>Tipo:</b> ' + esc(c.tipo) + '</span>' +
        '<span><b>Destino:</b> ' + esc(c.destino) + '</span>' +
      '</div>' +
      (c.nota ? '<div class="note">' + esc(c.nota) + '</div>' : "") +
      '<div class="links"><a href="' + esc(c.url) + '" target="_blank" rel="noopener">Ver bases oficiales ↗</a></div>' +
    '</div>' +
    '<div class="due">' + due + '</div>' +
  '</article>';
}

function renderList() {
  const q = sinTildes(filtro.q.trim());
  const vis = items.filter(c =>
    (filtro.para === "todos" || c.para.includes(filtro.para)) &&
    (filtro.area === "todas" || c.areas.includes(filtro.area) || c.areas.includes("todas")) &&
    (filtro.estado === "todas" || c.est === filtro.estado) &&
    (!q || sinTildes([c.titulo, c.organismo, c.destino, c.tipo, c.resumen, c.nota || ""].join(" ")).includes(q))
  );
  $("resultcount").textContent = vis.length === items.length
    ? "Mostrando las " + items.length + " convocatorias."
    : "Mostrando " + vis.length + " de " + items.length + " convocatorias.";
  $("list").innerHTML = vis.length
    ? vis.map(card).join("")
    : '<div class="empty">No hay convocatorias con esos filtros por ahora. Probá con “Todos” o sacá la búsqueda.</div>';
}

function renderPortales() {
  $("res").innerHTML = PORTALES.map(p =>
    '<a href="' + esc(p.url) + '" target="_blank" rel="noopener"><b>' + esc(p.nombre) + ' ↗</b><span>' + esc(p.texto) + '</span></a>').join("");
}

function renderBoletin() {
  $("sub-panel").innerHTML = CONFIG.suscripcionUrl
    ? '<h3>Recibilo cada jueves</h3><p>Gratis. Una vez por semana. Te podés dar de baja cuando quieras.</p><a class="btn primary" href="' + esc(CONFIG.suscripcionUrl) + '" target="_blank" rel="noopener">Suscribirme al boletín</a>'
    : '<h3>Recibilo cada jueves</h3><p>Gratis y una vez por semana. Las suscripciones abren muy pronto: mientras tanto, esta página se actualiza con cada edición.</p>';
  $("send-panel").innerHTML = CONFIG.contactoEmail
    ? '<h3>¿Te llegó una convocatoria que no está acá?</h3><p>Mandala y la sumamos en la próxima edición. Con el enlace a las bases alcanza.</p><p><a href="mailto:' + esc(CONFIG.contactoEmail) + '?subject=' + encodeURIComponent("Convocatoria para Puentes") + '">Escribinos</a> a <span class="mail">' + esc(CONFIG.contactoEmail) + '</span></p>'
    : '<h3>¿Te llegó una convocatoria que no está acá?</h3><p>Muy pronto vas a poder enviarla desde esta página para que la sumemos en la próxima edición.</p>';
}

function mostrarError() {
  const msg = "No pudimos cargar las convocatorias. Probá recargar la página en unos segundos.";
  $("next").innerHTML = puenteColgante() + '<span class="label">Próximo cierre</span><h2>' + msg + '</h2>';
  $("list").innerHTML = '<div class="empty">' + msg + '</div>';
  $("resultcount").textContent = "";
  console.error("Puentes: no se pudo leer convocatorias.json. Si estás probando en tu computadora, abrí la carpeta con: python -m http.server");
}

/* ---------------------------------------------------------------------
   Video de portada y barra superior
   --------------------------------------------------------------------- */
function iniciarPortada() {
  const video = $("hero-video"), boton = $("video-toggle"), barra = document.querySelector(".top"), hero = document.querySelector(".hero");
  // Barra superior transparente mientras está sobre el video
  // Arriba de todo es transparente; apenas se baja, toma fondo para que los textos no se pisen.
  const ajustarBarra = () => {
    barra.classList.toggle("sobre-video", hero.getBoundingClientRect().bottom > barra.offsetHeight + 8);
    barra.classList.toggle("desplazada", window.scrollY > 8);
  };
  ajustarBarra();
  window.addEventListener("scroll", ajustarBarra, { passive: true });
  if (!video || !boton) return;
  const pausar = () => { video.pause(); boton.setAttribute("aria-pressed", "true"); boton.textContent = "Reproducir video"; };
  const reproducir = () => { video.play().catch(() => {}); boton.setAttribute("aria-pressed", "false"); boton.textContent = "Pausar video"; };
  // Si la persona pidió menos movimiento en su dispositivo, el video queda quieto
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { video.removeAttribute("autoplay"); pausar(); }
  boton.addEventListener("click", () => (video.paused ? reproducir() : pausar()));
}

/* ---------------------------------------------------------------------
   Arranque: secciones fijas primero, luego los datos.
   --------------------------------------------------------------------- */
iniciarPortada();
chips("f-para", PARA, "para");
chips("f-area", AREAS, "area");
chips("f-estado", ESTADOS, "estado");
$("q").addEventListener("input", e => { filtro.q = e.target.value; renderList(); });
renderPortales();
renderBoletin();

fetch("convocatorias.json", { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(datos => {
    actualizado = datos.actualizado;
    const ORDEN = { pronto: 0, abierta: 1 };
    items = datos.convocatorias
      .map((c, i) => ({ areas: ["todas"], ...c, id: "c" + i, est: estadoDe(c) }))
      .filter(c => c.est !== "cerrada")
      .sort((a, b) => ORDEN[a.est] - ORDEN[b.est] || (a.cierre ? diasHasta(a.cierre) : 9999) - (b.cierre ? diasHasta(b.cierre) : 9999));
    renderNext(); renderStats(); renderTimeline(); renderList();
    if (location.hash) { const el = document.querySelector(location.hash); if (el) el.scrollIntoView(); }
  })
  .catch(mostrarError);
