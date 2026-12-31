/* مؤشر الاتصال والتخزين: شارة صغيرة تظهر فقط عند انقطاع الإنترنت، وبنقرها تظهر المساحة المتبقية */
(function () {
  'use strict';
  var pill = null;
  function fmt(b) { return b > 1073741824 ? (b / 1073741824).toFixed(1) + ' غيغابايت' : Math.max(1, Math.round(b / 1048576)) + ' ميغابايت'; }
  function info() {
    if (!(navigator.storage && navigator.storage.estimate)) return Promise.resolve('');
    return navigator.storage.estimate().then(function (e) {
      if (!e || !e.quota) return '';
      return ' — المحفوظ على جهازك ' + fmt(e.usage || 0) + '، والمتاح نحو ' + fmt(Math.max(0, e.quota - (e.usage || 0)));
    }).catch(function () { return ''; });
  }
  function make() {
    if (pill) return pill;
    pill = document.createElement('button');
    pill.type = 'button'; pill.id = 'netPill'; pill.setAttribute('role', 'status');
    pill.style.cssText = 'position:fixed;top:calc(var(--nvTop,64px) + 6px);left:50%;transform:translateX(-50%);z-index:60;padding:6px 14px;border-radius:999px;border:1px solid var(--line,#ccc);background:var(--card,#fff);color:var(--text,#222);font:inherit;font-size:13px;box-shadow:0 2px 10px rgba(0,0,0,.15);max-width:92vw';
    pill.onclick = function () { info().then(function (s) { pill.textContent = 'بلا إنترنت — تعمل الأقسام المحفوظة من الذاكرة' + s; }); };
    document.body.appendChild(pill); return pill;
  }
  function paint() {
    if (navigator.onLine) { if (pill) pill.style.display = 'none'; return; }
    var p = make(); p.style.display = ''; p.textContent = 'بلا إنترنت — تعمل الأقسام المحفوظة من الذاكرة (اضغط لعرض المساحة)';
  }
  window.addEventListener('online', paint); window.addEventListener('offline', paint);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
})();

/* تذكير لطيف كل أسبوعين بتصدير نسخة احتياطية من بياناتك (المفضلة والإعدادات والتقدم) */
(function () {
  'use strict';
  var K = 'mh-bk-last', K2 = 'mh-bk-ask', GAP = 14 * 864e5;
  function get(k) { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }
  function set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { } }
  function wrap() {
    if (typeof window.v100ExportData !== 'function' || window.v100ExportData.__bk) return;
    var o = window.v100ExportData;
    window.v100ExportData = function () { set(K, Date.now()); set(K2, Date.now()); var b = document.getElementById('bkRemind'); if (b) b.remove(); return o.apply(this, arguments); };
    window.v100ExportData.__bk = 1;
  }
  function show() {
    if (document.getElementById('bkRemind') || typeof window.v100ExportData !== 'function') return;
    var d = document.createElement('div'); d.id = 'bkRemind'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;inset-inline:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:70;padding:12px 14px;border-radius:16px;border:1px solid var(--line,#ccc);background:var(--card,#fff);color:var(--text,#222);box-shadow:0 4px 18px rgba(0,0,0,.2);font-size:14px;line-height:1.7;max-width:460px;margin-inline:auto';
    d.innerHTML = '<div>💾 مرّت مدة على آخر نسخة احتياطية. صدّر مفضلتك وإعداداتك وتقدّمك في ملف على جهازك حتى لا تضيع إن مُسحت بيانات المتصفح.</div><div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="stgBtn" data-a="y">تصدير الآن</button><button type="button" class="stgBtn" data-a="n">لاحقًا</button></div>';
    d.onclick = function (e) { var a = e.target && e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return; set(K2, Date.now()); d.remove(); if (a === 'y') { try { window.v100ExportData(); } catch (x) { } } };
    document.body.appendChild(d);
  }
  function check() {
    wrap();
    var now = Date.now(), first = get('mh-bk-first');
    if (!first) { set('mh-bk-first', now); return; }
    if (now - Math.max(get(K), first) < GAP || now - get(K2) < GAP / 2) return;
    show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(check, 20000); }); else setTimeout(check, 20000);
})();
