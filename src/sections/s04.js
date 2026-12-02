// s04: parallax do tunel por scroll so em desktop com ponteiro fino (>=1024px). Celular/tablet e reduced motion: estatico, zero trabalho no scroll.
// Variaveis escopadas (--p no fundo, --flow no fluxo) para nao invalidar o estilo da secao inteira; escrita so quando o valor muda.
var sec = document.getElementById("s04");
if (sec) {
  var bg = sec.querySelector(".s04-bg");
  var flow = sec.querySelector(".s04-flow");
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduced = (window.PR && window.PR.reduced) || mq("(prefers-reduced-motion: reduce)");
  var rich = mq("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
  if (bg) bg.style.setProperty("--p", ".4");
  if (flow) flow.style.setProperty("--flow", "1");
  if (!reduced && rich && "IntersectionObserver" in window && bg) {
    var ticking = false, active = false, lp = -1, lf = -1;
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var update = function () {
      ticking = false;
      var vh = window.innerHeight, r = sec.getBoundingClientRect();
      var p = Math.round(clamp((vh - r.top) / (r.height + vh)) * 400) / 400;
      if (p !== lp) { lp = p; bg.style.setProperty("--p", p); }
      if (flow) {
        var f = flow.getBoundingClientRect();
        var v = Math.round(clamp((vh * 0.6 - f.top) / f.height) * 400) / 400;
        if (v !== lf) { lf = v; flow.style.setProperty("--flow", v); }
      }
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    var on = function () { if (active) return; active = true; window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll); update(); };
    var off = function () { if (!active) return; active = false; window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
    new IntersectionObserver(function (e) { (e[0].isIntersecting ? on : off)(); }, { rootMargin: "100px 0px" }).observe(sec);
  }
}
