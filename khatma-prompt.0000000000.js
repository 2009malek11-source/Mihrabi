/* عند إغلاق المصحف: سؤال لطيف «هل تريد تسجيل وصولك إلى صفحة كذا في ورد اليوم؟» لمن يستعمل الختمة */
(function () {
  'use strict';
  var KA = 'mh-kp-ask';
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  var sess = { maxPage: 0, start: 0 };
  function note() { try { var p = window.v107Mushaf && window.v107Mushaf.page && window.v107Mushaf.page(); if (p) { if (!sess.start) sess.start = p; if (p > sess.maxPage) sess.maxPage = p; } } catch (e) { } }
  setInterval(function () { if (document.body.classList.contains('mpReading')) note(); }, 2500);
  document.addEventListener('click', function () { setTimeout(note, 400); }, true);
  function ask(page, s, a) {
    if (document.getElementById('kpAsk')) return;
    var d = document.createElement('div'); d.id = 'kpAsk'; d.setAttribute('role', 'dialog');
    d.style.cssText = 'position:fixed;inset-inline:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:80;padding:14px;border-radius:16px;border:1px solid var(--line,#ccc);background:var(--card,#fff);color:var(--text,#222);box-shadow:0 4px 18px rgba(0,0,0,.25);font-size:14px;line-height:1.8;max-width:460px;margin-inline:auto';
    d.innerHTML = '<div>📖 هل تريد تسجيل وصولك إلى <b>صفحة ' + page + '</b> في ورد اليوم (ختمتك)؟</div><div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="stgBtn" data-a="y">نعم، سجّل</button><button type="button" class="stgBtn" data-a="n">لا</button></div>';
    d.onclick = function (e) { var x = e.target && e.target.getAttribute && e.target.getAttribute('data-a'); if (!x) return; if (x === 'y') { try { window.khatmahApi.mark(s, a); if (window.showToast) window.showToast('سُجّل تقدّمك في الختمة ✅'); } catch (er) { } } d.remove(); };
    document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.remove(); }, 20000);
  }
  function onClose() {
    var api = window.khatmahApi, M = window.v107Mushaf;
    note();
    var page = sess.maxPage; sess.maxPage = 0; sess.start = 0;
    if (!api || !M || !page || !api.used()) return;
    var day = new Date().toISOString().slice(0, 10), key = day + ':' + page;
    if (ls(KA) === key) return;
    M.pageKeys(page).then(function (keys) {
      if (!keys || !keys.length) return;
      var last = keys[keys.length - 1].split(':'), s = +last[0], a = +last[1];
      if (api.gOf(s, a) <= api.pos()) return; /* لم تتقدم عن موضعك المسجّل */
      set(KA, key); ask(page, s, a);
    }).catch(function () { });
  }
  /* الخروج من المصحف إلى قسم آخر */
  var hooked = false;
  function hook() {
    if (hooked || typeof window.show !== 'function') return; hooked = true;
    var o = window.show;
    window.show = function (id) { var wasMushaf = !!(document.getElementById('mushaf107') && document.getElementById('mushaf107').classList.contains('active')); var r = o.apply(this, arguments); if (wasMushaf && id !== 'mushaf107') onClose(); return r; };
  }
  /* الرجوع من القراءة إلى قائمة المصحف */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#mpBack');
    if (b && !document.body.classList.contains('mpReading')) onClose();
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(hook, 800); }); else setTimeout(hook, 800);
})();
