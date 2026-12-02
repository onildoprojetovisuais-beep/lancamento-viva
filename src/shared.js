/* shared.js — reveal, header/tema, menu mobile, progresso, âncoras, acordeão. NÃO EDITAR por seção.
   API: window.PR = { reduced, initReveal(root), revealAll(), initAcc(root), toggleAcc(item, open), refresh() } */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var PR = (window.PR = { reduced: mq.matches });
  if (mq.addEventListener) mq.addEventListener("change", function (e) { PR.reduced = e.matches; });
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }

  /* ---------- Reveal */
  var io = null;
  function showEl(el) {
    if (el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    var d = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
    if (d) setTimeout(function () { el.style.setProperty("--reveal-delay", "0ms"); }, d + 1100); /* não atrasar hovers depois */
  }
  PR.initReveal = function (scope) {
    scope = scope || doc;
    $$("[data-reveal-stagger]", scope).forEach(function (p) {
      var step = parseInt(p.getAttribute("data-reveal-stagger"), 10) || 90;
      Array.prototype.forEach.call(p.children, function (c, i) {
        if (!c.hasAttribute("data-reveal")) c.setAttribute("data-reveal", p.getAttribute("data-reveal-child") || "up");
        if (!c.hasAttribute("data-reveal-delay")) c.setAttribute("data-reveal-delay", String(i * step));
      });
    });
    var els = $$("[data-reveal]:not(.is-in)", scope);
    els.forEach(function (el) {
      var d = parseInt(el.getAttribute("data-reveal-delay"), 10);
      if (d) el.style.setProperty("--reveal-delay", d + "ms");
    });
    if (PR.reduced || !("IntersectionObserver" in window)) { els.forEach(showEl); return; }
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { showEl(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) {
      /* mask: o clip-path do próprio alvo zera a interseção do IO -> checagem geométrica por rolagem */
      if (el.getAttribute("data-reveal") === "mask") { maskPending.push(el); } else io.observe(el);
    });
    if (maskPending.length) { bindMask(); checkMask(); }
  };
  var maskPending = [], maskBound = false;
  function checkMask() {
    var vh = window.innerHeight || root.clientHeight;
    maskPending = maskPending.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 && r.top < 0 && window.scrollY > 0) { showEl(el); return false; } /* já passou (salto de âncora) */
      if (r.height === 0 && r.width === 0) return true;
      if (r.top + Math.min(r.height, vh) * 0.12 < vh * 0.94 && r.bottom > 0) { showEl(el); return false; }
      return true;
    });
  }
  function bindMask() {
    if (maskBound) return; maskBound = true;
    var t = false;
    function r() { if (!t) { t = true; requestAnimationFrame(function () { t = false; checkMask(); }); } }
    window.addEventListener("scroll", r, { passive: true });
    window.addEventListener("resize", r);
    window.addEventListener("load", r);
  }
  PR.revealAll = function () { $$("[data-reveal]").forEach(showEl); };

  /* ---------- Acordeão */
  PR.toggleAcc = function (item, open) {
    var btn = $(".acc__btn", item); if (!btn) return;
    if (typeof open !== "boolean") open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    item.classList.toggle("is-open", open);
    item.dispatchEvent(new CustomEvent("acc:toggle", { bubbles: true, detail: { open: open } }));
  };
  PR.initAcc = function (scope) {
    $$(".acc", scope || doc).forEach(function (item) {
      if (item.__accInit) return; item.__accInit = true;
      var btn = $(".acc__btn", item), panel = $(".acc__panel", item); if (!btn || !panel) return;
      panel.removeAttribute("hidden"); /* a animação usa grid-template-rows; a visibilidade fica no CSS */
      var open = btn.getAttribute("aria-expanded") === "true";
      item.classList.toggle("is-open", open);
      btn.addEventListener("click", function () { PR.toggleAcc(item); });
    });
  };

  /* ---------- Header: tema, ativo, progresso, menu */
  var hdr = $(".hdr"), sections = $$(".sec"), links = $$(".hdr__link"), toggle = $(".hdr__toggle");
  var ticking = false;
  function themeBlocks() { return sections.concat($$(".ftr")); }
  function update() {
    ticking = false;
    var vh = window.innerHeight, y = hdr ? hdr.offsetHeight / 2 : 0, blocks = themeBlocks(), theme = null, current = null, probe = vh * 0.38;
    blocks.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) theme = s.getAttribute("data-theme") || "light";
      if (s.id && r.top <= probe && r.bottom > probe) current = s.id;
    });
    if (hdr && theme && hdr.getAttribute("data-theme") !== theme) hdr.setAttribute("data-theme", theme);
    links.forEach(function (a) {
      if (a.getAttribute("data-nav") === current) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    var max = Math.max(1, root.scrollHeight - vh);
    var bar = hdr && hdr.querySelector(".hdr__progress span");
    if (bar) bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, window.scrollY / max)).toFixed(3) + ")";
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  PR.refresh = function () { sections = $$(".sec"); update(); };

  function setMenu(open, refocus) {
    if (!hdr || !toggle) return;
    hdr.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    if (!open && refocus) toggle.focus();
  }

  /* ---------- Âncoras suaves */
  function goTo(id, push) {
    var t = doc.getElementById(id); if (!t) return false;
    t.scrollIntoView({ behavior: PR.reduced ? "auto" : "smooth", block: "start" });
    if (push && history.replaceState) history.replaceState(null, "", "#" + id);
    if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
    t.focus({ preventScroll: true });
    return true;
  }

  function init() {
    PR.initReveal(); PR.initAcc();
    if (toggle) {
      toggle.addEventListener("click", function () { setMenu(!hdr.classList.contains("is-open")); });
      doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && hdr.classList.contains("is-open")) setMenu(false, true); });
      doc.addEventListener("click", function (e) { if (hdr.classList.contains("is-open") && !hdr.contains(e.target)) setMenu(false); });
      hdr.addEventListener("focusout", function (e) { if (hdr.classList.contains("is-open") && e.relatedTarget && !hdr.contains(e.relatedTarget)) setMenu(false); });
      window.addEventListener("resize", function () { if (window.innerWidth >= 1180) setMenu(false); });
    }
    doc.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute("href").slice(1); if (!id) return;
      if (goTo(id, true)) { e.preventDefault(); if (hdr) setMenu(false); }
    });
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    window.addEventListener("load", req);
    update();
    if (location.hash.length > 1) setTimeout(function () { goTo(location.hash.slice(1), false); }, 60);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})();
