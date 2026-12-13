/* Статистика «Полигона»: лёгкий клиент.
   Шлёт события open/start/finish на свой сборщик (Cloudflare Worker).
   Подключается одной строкой перед </body>: <script src="stats.js"></script>
   Ничего не блокирует и не роняет тренажёр: все ошибки проглатываются. */
(function () {
  var PROD = 'https://poligon-stats.drobik832.workers.dev';
  var EP =
    window.PG_STATS_ENDPOINT ||
    (location.hostname === 'localhost' || location.hostname === '127.0.0.1'
      ? 'http://127.0.0.1:8787'
      : PROD);

  function meta() {
    try {
      return (window.__DATA__ && window.__DATA__.META) || {};
    } catch (e) {
      return {};
    }
  }
  var M = meta();
  var SLUG = M.slug || '';
  var TITLE = M.brand || M.title || '';

  function send(kind, extra) {
    if (!SLUG) return;
    try {
      var payload = { kind: kind, slug: SLUG, title: TITLE };
      if (extra) {
        for (var k in extra) {
          if (Object.prototype.hasOwnProperty.call(extra, k)) payload[k] = extra[k];
        }
      }
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: 'text/plain;charset=UTF-8' });
        if (navigator.sendBeacon(EP + '/api/event', blob)) return;
      }
      fetch(EP + '/api/event', {
        method: 'POST',
        body: body,
        headers: { 'content-type': 'text/plain;charset=UTF-8' },
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  window.PGT = {
    open: function () { send('open'); },
    start: function (o) { send('start', o || {}); },
    finish: function (o) { send('finish', o || {}); },
    endpoint: EP,
    slug: SLUG
  };

  send('open');
})();
