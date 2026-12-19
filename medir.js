/* MERO · medir.js — cuenta visitas de forma anónima con GoatCounter (goatcounter.com).
   Sin cookies, sin datos personales y sin lista de personas: solo cuántas visitas hay,
   qué sección abren, de dónde llegan y algunos clics (Biblia, PDF, video, Escribinos).

   - No contar tus propias visitas: abrir una vez, en cada dispositivo, la web con
     #toggle-goatcounter al final de la dirección.
   - Saber de qué red llega la gente: compartir el link con ?utm_source=instagram
     (o youtube, tiktok, whatsapp, facebook) al final.
   - Apagar todo: borrar la línea <script src="medir.js"> de index.html y de juegos/index.html. */
(function () {
  "use strict";
  var CUENTA = "https://mero2027.goatcounter.com/count";

  /* Cada sección cuenta como una página: "/", "/#biblia", "/#libro-rt", "/juegos/#rosco"... */
  function ruta() {
    var p = location.pathname.replace(/index\.html$/, ""), h = "";
    try { h = decodeURIComponent(location.hash.slice(1)); } catch (_) {}
    if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(h) || h === "inicio" || h === "editar" || h === "toggle-goatcounter") h = "";
    if (h === "temario") h = "iglesia";
    return p + (h ? "#" + h : "");
  }

  window.goatcounter = { path: ruta, no_events: true };
  function listo() { return window.goatcounter && typeof window.goatcounter.count === "function"; }

  /* Cambios de sección dentro de la misma página */
  var ultima = ruta(), espera = null;
  window.addEventListener("hashchange", function () {
    clearTimeout(espera);
    espera = setTimeout(function () {
      var r = ruta();
      if (r === ultima) return;
      ultima = r;
      if (listo()) window.goatcounter.count();
    }, 500);
  });

  /* Clics que importan: ir a la Biblia, abrir un PDF, salir a YouTube, escribir */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || !listo()) return;
    var h = a.getAttribute("href") || "", n = null, m;
    if (h.indexOf("mailto:") === 0) n = "clic: escribinos";
    else if (h.indexOf("https://www.bible.com/") === 0) { m = /\/149\/([0-9A-Z]{3})/.exec(h); n = "clic: biblia" + (m ? " " + m[1] : ""); }
    else if (/\.pdf$/.test(h)) n = "clic: pdf " + h.split("/").pop().slice(0, -4);
    else if ((m = /^https:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=)([\w-]{6,})/.exec(h))) n = "clic: youtube " + m[1];
    if (n) window.goatcounter.count({ path: n, title: (a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80) || n, event: true });
  }, true);

  /* Video de YouTube incrustado: el primer toque sobre el reproductor cuenta como "video" */
  window.addEventListener("blur", function () {
    setTimeout(function () {
      var f = document.activeElement;
      if (!f || f.tagName !== "IFRAME" || f.getAttribute("data-medido") || !listo()) return;
      var m = /youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/.exec(f.src || "");
      if (!m) return;
      f.setAttribute("data-medido", "1");
      window.goatcounter.count({ path: "video: " + m[1], title: f.title || "Video", event: true });
    }, 0);
  });

  /* Carga el contador oficial; la primera visita la cuenta solo al cargar */
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", CUENTA);
  document.head.appendChild(s);
})();
