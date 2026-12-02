/* s07 · CTA WhatsApp: abre wa.me em nova aba; sem número, estado placeholder identificado */
var btn = document.getElementById("s07-cta");
var ph = document.getElementById("s07-ph");
if (btn) {
  var url = window.PROPOSTA && typeof window.PROPOSTA.whatsappUrl === "function" ? window.PROPOSTA.whatsappUrl() : null;
  if (url) {
    btn.setAttribute("href", url);
    btn.setAttribute("target", "_blank");
    btn.setAttribute("rel", "noopener");
    btn.removeAttribute("aria-describedby");
    btn.removeAttribute("aria-disabled");
    if (ph) ph.remove();
  } else {
    btn.removeAttribute("href");
    btn.removeAttribute("target");
    btn.setAttribute("role", "link");
    btn.setAttribute("aria-disabled", "true");
    btn.setAttribute("tabindex", "0");
    if (ph) ph.hidden = false;
    var stop = function (e) { e.preventDefault(); };
    btn.addEventListener("click", stop);
    btn.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") e.preventDefault(); });
  }
}
