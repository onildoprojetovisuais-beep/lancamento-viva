/* Configuração da proposta. Edite só aqui. */
window.PROPOSTA = {
  whatsappNumber: "5519993977519" /* PLACEHOLDER: número do WhatsApp da Pixel Rain, só dígitos com DDI, ex.: 5521999999999 */,
  whatsappMessage: "Oi, Nil! Analisei a proposta do lançamento do VIVA e quero alinhar os próximos passos.",
  /* helper: URL do WhatsApp ou null se o número ainda não foi definido */
  whatsappUrl: function () {
    var n = String(this.whatsappNumber || "").replace(/\D/g, "");
    return n ? "https://wa.me/" + n + "?text=" + encodeURIComponent(this.whatsappMessage) : null;
  }
};
