/* تبويبات الإعدادات الأربعة: تصفية بطاقات الفئات فقط، دون تغيير محتواها */
(function () {
  'use strict';
  var TABS = [
    ['المظهر', /الخلفية|المظهر|الألوان|البدء|التنقّل/],
    ['المصحف والصوت', /إعدادات الأقسام|المصحف|الأحاديث|القرّاء|القراء|الأذكار|الرقية|تكرار|أعمال اليوم|الصوت/],
    ['مواقيت الصلاة', /مواقيت|الأذان|الإشعارات|القبلة|المساجد|المناسك|التقويم|السفر/],
    ['البيانات والنسخ', null]
  ];
  var cur = 0;
  try { cur = Math.min(3, Math.max(0, +localStorage.getItem('stg-tab') || 0)); } catch (e) { }
  function tabOf(t) { for (var i = 0; i < 3; i++) if (TABS[i][1].test(t)) return i; return 3; }
  function apply() {
    var sec = document.getElementById('settings'); if (!sec) return;
    var bar = document.getElementById('stgTabs');
    var grids = sec.querySelectorAll(':scope > .nvSetGrid:not(.nvSecGrid)');
    if (!grids.length) return;
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'stgTabs'; bar.className = 'stgTabs'; bar.setAttribute('role', 'tablist');
      TABS.forEach(function (t, i) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = t[0]; b.setAttribute('role', 'tab');
        b.onclick = function () { cur = i; try { localStorage.setItem('stg-tab', i); } catch (e) { } apply(); };
        bar.appendChild(b);
      });
      grids[0].parentNode.insertBefore(bar, grids[0]);
    }
    [].forEach.call(bar.children, function (b, i) { b.className = i === cur ? 'on' : ''; b.setAttribute('aria-selected', i === cur ? 'true' : 'false'); });
    [].forEach.call(grids, function (g) { [].forEach.call(g.children, function (c) {
      var show = tabOf(c.textContent) === cur; c.style.setProperty('display', show ? '' : 'none', show ? '' : 'important'); }); });
  }
  var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(apply, 200); }).observe(document.body, { childList: true, subtree: true });
  setTimeout(apply, 1500); document.addEventListener('DOMContentLoaded', apply);
})();
