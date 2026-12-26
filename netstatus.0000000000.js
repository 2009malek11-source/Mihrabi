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
