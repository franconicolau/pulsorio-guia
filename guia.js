/* PulsoRío · Guía: menú en celular y buscador sobre un índice estático (buscar-indice.js). */
(function () {
  "use strict";
  var raiz = document.body.getAttribute("data-raiz") || "";
  var btn = document.getElementById("menuBtn");
  if (btn) {
    btn.addEventListener("click", function () {
      var abierto = document.body.classList.toggle("menu-abierto");
      btn.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-abierto")) {
        document.body.classList.remove("menu-abierto"); btn.setAttribute("aria-expanded", "false"); btn.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (document.body.classList.contains("menu-abierto") && !e.target.closest(".lateral") && !e.target.closest("#menuBtn")) {
        document.body.classList.remove("menu-abierto"); btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  var input = document.getElementById("buscar"), caja = document.getElementById("resultados");
  if (!input || !caja) return;
  var norm = function (s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var indice = (window.PR_INDICE || []).map(function (p) { return { p: p, t: norm(p.t), x: norm(p.x), s: norm(p.s) }; });
  var sel = -1;

  function fragmento(p, termino) {
    var n = norm(p.x), i = n.indexOf(termino);
    if (i < 0) return p.x.slice(0, 110) + "…";
    var ini = Math.max(0, i - 45);
    return (ini > 0 ? "…" : "") + p.x.slice(ini, ini + 130) + "…";
  }
  function buscar() {
    var q = norm(input.value.trim());
    sel = -1;
    if (q.length < 2) { caja.classList.remove("abierto"); caja.innerHTML = ""; return; }
    var terms = q.split(/\s+/);
    var res = indice.map(function (e) {
      var pts = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], enT = e.t.indexOf(t) >= 0, enX = e.x.indexOf(t) >= 0, enS = e.s.indexOf(t) >= 0;
        if (!enT && !enX && !enS) return null;
        pts += (enT ? 10 : 0) + (enS ? 3 : 0) + (enX ? 1 : 0);
      }
      return { e: e, pts: pts };
    }).filter(Boolean).sort(function (a, b) { return b.pts - a.pts; }).slice(0, 8);
    if (!res.length) { caja.innerHTML = '<div class="vacio">No encontramos nada con «' + esc(input.value) + '». Probá con otra palabra o mirá el <a href="' + raiz + 'glosario.html">glosario</a>.</div>'; }
    else caja.innerHTML = res.map(function (r) {
      var p = r.e.p;
      return '<a href="' + raiz + p.u + '"><b>' + esc(p.t) + '</b><span>' + esc(p.s) + ' · ' + esc(fragmento(p, terms[0])) + '</span></a>';
    }).join("");
    caja.classList.add("abierto");
  }
  input.addEventListener("input", buscar);
  input.addEventListener("focus", buscar);
  input.addEventListener("keydown", function (e) {
    var links = caja.querySelectorAll("a[href]");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); if (!links.length) return;
      sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
      links.forEach(function (a, i) { a.classList.toggle("activo", i === sel); });
    } else if (e.key === "Enter") {
      var a = links[sel >= 0 ? sel : 0]; if (a) { e.preventDefault(); location.href = a.href; }
    } else if (e.key === "Escape") { caja.classList.remove("abierto"); }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".buscador")) caja.classList.remove("abierto"); });
})();
