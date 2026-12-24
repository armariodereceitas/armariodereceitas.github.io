// Repasse automatico de parametros UTM e SRC da Pagina de Vendas para o Checkout Cakto
(function () {
  const search = window.location.search;
  if (!search) return;

  const incomingParams = new URLSearchParams(search);

  function updateCaktoLinks() {
    const links = document.querySelectorAll('a[href*="pay.cakto.com.br"]');
    links.forEach(function (link) {
      try {
        const targetUrl = new URL(link.href);
        incomingParams.forEach(function (value, key) {
          targetUrl.searchParams.set(key, value);
        });
        link.href = targetUrl.toString();
      } catch (e) {
        // Ignora links malformados
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateCaktoLinks);
  } else {
    updateCaktoLinks();
  }
})();
