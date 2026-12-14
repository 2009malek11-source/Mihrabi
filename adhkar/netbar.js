/* شريط تقدّم رفيع أعلى الشاشة عند وجود طلب شبكة جارٍ أكثر من ربع ثانية — يطمئن المستخدم أن الضغطة استُلمت */
(function () {
  'use strict';
  if (!window.fetch || window.__netbar) return; window.__netbar = 1;
  var n = 0, bar = null, timer = 0, hideT = 0, orig = window.fetch;
  function el() {
    if (bar) return bar;
    bar = document.createElement('div'); bar.id = 'netBar'; bar.setAttribute('aria-hidden', 'true');
    (document.body || document.documentElement).appendChild(bar); return bar;
  }
  function start() { clearTimeout(hideT); if (timer) return; timer = setTimeout(function () { timer = 0; if (n > 0) el().className = 'on'; }, 250); }
  function end() { if (n > 0) return; clearTimeout(timer); timer = 0; if (bar) { bar.className = 'done'; hideT = setTimeout(function () { bar && (bar.className = ''); }, 350); } }
  window.fetch = function () {
    var u = arguments[0]; u = typeof u === 'string' ? u : (u && u.url) || '';
    if (/\.(mp3|m4a|ogg|wav)(\?|$)/i.test(u)) return orig.apply(this, arguments);
    n++; start();
    var p; try { p = orig.apply(this, arguments); } catch (e) { n--; end(); throw e; }
    var fin = function () { n = Math.max(0, n - 1); end(); };
    p.then(fin, fin); return p;
  };
})();
