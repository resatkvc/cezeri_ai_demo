// Starts the app once the service worker is ready, so that even the first visit uses the pack. Without one it starts directly.
(function () {
  var files = __SCRIPTS__;
  var started = false;
  function wait(n) {
    return Math.min(6000, 500 * Math.pow(1.6, n)) * (0.5 + Math.random());
  }
  function next() {
    var src = files.shift();
    if (src) add(src, 1);
  }
  function add(src, n) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = next;
    s.onerror = function () {
      s.remove();
      if (n < 9) setTimeout(function () { add(src, n + 1); }, wait(n));
      else document.getElementById('wait').textContent = 'Bağlantı kurulamadı. Lütfen sayfayı yenile. / Could not connect. Please reload.';
    };
    document.body.appendChild(s);
  }
  function go() {
    if (started) return;
    started = true;
    next();
  }
  var sw = navigator.serviceWorker;
  if (!sw) return go();
  // The worker file itself may be refused for a moment; a browser that does not allow workers starts at once.
  function register(n) {
    sw.register('/sw.js').catch(function (e) {
      if (e && e.name === 'SecurityError') go();
      else if (n < 9) setTimeout(function () { register(n + 1); }, wait(n));
      else go();
    });
  }
  if (sw.controller) go();
  else {
    sw.addEventListener('controllerchange', go);
    setTimeout(go, 25000);
  }
  register(1);
})();
