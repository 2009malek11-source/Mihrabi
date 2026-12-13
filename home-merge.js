/* دمج الأقسام المتقاربة: لا حذف للميزات، فقط إخفاء البلاطات المكررة وإتاحتها من داخل القسم الأم */
(function () {
  'use strict';
  var HIDE = ["show('khatmah')", "show('modes')", "show('repeatAyah')"];
  function tiles() {
    [].forEach.call(document.querySelectorAll('#home [onclick]'), function (e) {
      var o = e.getAttribute('onclick') || '';
      if (HIDE.some(function (h) { return o.indexOf(h) === 0; })) e.style.setProperty('display', 'none', 'important');
      if (o.indexOf("show('daily')") === 0 && !e.getAttribute('data-merged')) {
        e.setAttribute('data-merged', '1');
        var h = e.querySelector('b,strong,h3,.t,span'); var all = e.querySelectorAll('*');
        [].forEach.call(all, function (n) { if (n.children.length === 0) { var t = n.textContent.trim(); if (/^أعمال اليوم$/.test(t)) n.textContent = 'وردك اليومي'; else if (/^طاعات/.test(t)) n.textContent = 'الختمة • الطاعات • تنبيهات اليوم'; } });
      }
    });
  }
  function bar(id, items) {
    var sec = document.getElementById(id); if (!sec) return;
    var b = document.getElementById(id + 'MgBar');
    if (b && b.parentNode === sec) return;
    b = document.createElement('div'); b.id = id + 'MgBar'; b.className = 'mgBar';
    items.forEach(function (it) {
      var x = document.createElement('button'); x.type = 'button'; x.textContent = it[0];
      x.onclick = function () { try { (new Function(it[1]))(); } catch (e) { } };
      b.appendChild(x);
    });
    var first = sec.querySelector(':scope > .section'); if (first) sec.insertBefore(b, first.nextSibling); else sec.insertBefore(b, sec.firstChild);
  }
  function run() {
    tiles();
    bar('adhkar', [['الأوضاع: نوم • صباح • مساء • سفر', "show('modes');initModes()"]]);
    bar('daily', [['الختمة', "show('khatmah');renderKhatmah()"]]);
    bar('mushaf107', []);
    var rd = document.getElementById('readers');
    if (rd) bar('readers', [['تكرار الآية', "show('repeatAyah');initRepeatAyah()"]]);
  }
  var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 250); }).observe(document.body, { childList: true, subtree: true });
  if (document.readyState !== 'loading') run(); else document.addEventListener('DOMContentLoaded', run);
  setTimeout(run, 1500);
})();
