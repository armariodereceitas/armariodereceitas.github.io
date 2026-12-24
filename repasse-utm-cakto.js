// Repasse de parametros de rastreamento (SRC, SCK e UTMs) para checkout
// Compativel com Cakto, Hotmart e Kiwify. Salva na sessao do navegador (sessionStorage).
(function () {
  var TRACK_KEYS = [
    'src', 'sck',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'
  ];
  var CHECKOUT_DOMAINS = [
    'pay.cakto.com.br',
    'pay.hotmart.com',
    'go.hotmart.com',
    'pay.kiwify.com.br',
    'kiwify.app'
  ];
  var STORAGE_KEY = 'rastreio_origem_v2';

  function getSavedParams() {
    var saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
    } catch (e) {
      saved = {};
    }

    var incoming = new URLSearchParams(window.location.search);
    var changed = false;

    TRACK_KEYS.forEach(function (key) {
      var val = incoming.get(key);
      if (val) {
        saved[key] = val;
        changed = true;
      }
    });

    if (changed) {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch (e) {
        // Ignora bloqueio de storage
      }
    }

    return saved;
  }

  function isTargetCheckout(href) {
    if (!href) return false;
    for (var i = 0; i < CHECKOUT_DOMAINS.length; i++) {
      if (href.indexOf(CHECKOUT_DOMAINS[i]) !== -1) return true;
    }
    return false;
  }

  function applyParamsToLinks() {
    var params = getSavedParams();
    var keys = Object.keys(params);
    if (!keys.length) return;

    var anchors = document.querySelectorAll('a[href]');
    anchors.forEach(function (link) {
      var rawHref = link.getAttribute('href');
      if (!isTargetCheckout(rawHref)) return;

      try {
        var url = new URL(link.href);
        keys.forEach(function (k) {
          url.searchParams.set(k, params[k]);
        });
        link.href = url.toString();
      } catch (e) {
        // Ignora URL invalida
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyParamsToLinks);
  } else {
    applyParamsToLinks();
  }

  // Reaplica automaticamente se botoes com delay (VSL) aparecerem depois
  if (typeof MutationObserver !== 'undefined') {
    var observer = new MutationObserver(function () {
      applyParamsToLinks();
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener('DOMContentLoaded', function () {
        observer.observe(document.body, { childList: true, subtree: true });
      });
    }
  }
})();
