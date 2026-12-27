// Roda antes de a página aparecer, para não piscar no idioma errado.
// Ordem: ?lang= no endereço, a última escolha da pessoa e o idioma do navegador.
{
  let guardado = null;
  try { guardado = localStorage.getItem("idioma"); } catch { /* navegador sem armazenamento */ }
  const pedido = new URLSearchParams(location.search).get("lang") || guardado || navigator.language || "pt";
  document.documentElement.lang = pedido.toLowerCase().startsWith("pt") ? "pt-BR" : "en";
}
