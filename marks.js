/* علامات المصحف: بداية الجزء/الحزب/الأرباع وموضع السجدة. تُحسب من بيانات Quran.com (حقول rub_el_hizb وhizb وjuz وsajdah) لا من جدول مكتوب يدويًا. */
(function () {
  'use strict';
  var P = 'https://eriawmjzdfbiszklhfrx.supabase.co/functions/v1/quran-proxy', KEY = 'mihrabi-marks';
  var D = {}, LAST = {}, CHN = null, busy = 0, tip = null;
  function $(id) { return document.getElementById(id); }
  function on() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function setOn(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { } document.body.classList.toggle('mkOff', !v); hideTip(); }
  function api(path, q) {
    var u = P + '?p=' + encodeURIComponent(path); for (var k in q) u += '&' + k + '=' + encodeURIComponent(q[k]);
    return fetch(u).then(function (r) { return r.text(); }).then(function (t) { var j = JSON.parse(t); if (!j || !j.ok) throw new Error('x'); return j.data; });
  }
  function chapters() { if (CHN) return Promise.resolve(CHN); return api('chapters', { language: 'ar' }).then(function (d) { CHN = d.chapters.map(function (c) { return c.verses_count; }); return CHN; }); }
  function norm(a) { return a.map(function (v) { return { v: +v.verse_number, r: +v.rub_el_hizb_number, s: v.sajdah_number ? +v.sajdah_number : 0 }; }); }
  function chap(c) {
    if (D[c]) return Promise.resolve(D[c]);
    var out = [];
    function go(p) { return api('verses/by_chapter/' + c, { per_page: 50, page: p }).then(function (d) { out = out.concat(norm(d.verses || [])); var pg = d.pagination; return pg && pg.next_page ? go(pg.next_page) : out; }); }
    return go(1).then(function (a) { D[c] = a; return a; });
  }
  function lastOf(c) {
    if (c < 1) return Promise.resolve(null); if (D[c]) return Promise.resolve(D[c][D[c].length - 1]); if (LAST[c]) return Promise.resolve(LAST[c]);
    return chapters().then(function (n) { return api('verses/by_chapter/' + c, { per_page: 50, page: Math.ceil(n[c - 1] / 50) }); }).then(function (d) { var a = norm(d.verses || []); LAST[c] = a[a.length - 1]; return LAST[c]; });
  }
  function describe(r, s) {
    var out = [], h = Math.ceil(r / 4), q = ((r - 1) % 4) + 1, j = Math.ceil(h / 2), kind = '';
    if (q === 1) {
      if (h % 2 === 1) { out.push('بداية الجزء ' + j + ' (وهو بداية الحزب ' + h + ')'); kind = 'j'; }
      else { out.push('بداية الحزب ' + h); kind = 'h'; }
    } else if (q === 2) { out.push('بداية الربع الثاني من الحزب ' + h + ' (انقضى ربع الحزب)'); kind = 'q'; }
    else if (q === 3) { out.push('بداية الربع الثالث من الحزب ' + h + ' (انقضى نصف الحزب)'); kind = 'q'; }
    else { out.push('بداية الربع الأخير من الحزب ' + h + ' (انقضى ثلاثة أرباع الحزب)'); kind = 'q'; }
    return { text: out.join(' — ') + (kind === 'j' ? '' : ' — الجزء ' + j), kind: kind };
  }
  function badge(kind, text, sj) {
    var i = document.createElement('i'); i.className = 'mkb mk-' + kind; i.setAttribute('role', 'button'); i.setAttribute('tabindex', '0'); i.setAttribute('aria-label', text); i.dataset.mk = text; return i;
  }
  function mark(c, a, prev) {
    var pr = prev ? prev.r : 0;
    a.forEach(function (x, i) {
      var p = i ? a[i - 1].r : pr, parts = [], kind = '';
      if (x.r !== p && x.r) { var d = describe(x.r); parts.push(d.text); kind = d.kind; }
      if (x.s) { parts.push('موضع سجدة تلاوة'); kind = kind || 's'; }
      if (!parts.length) return;
      var w = document.querySelector('#mpLines .w[data-vk="' + c + ':' + x.v + '"]'); if (!w || w.querySelector('.mkb')) return;
      var b = badge(kind, parts.join(' — ')); if (x.s) b.classList.add('mk-s'); w.appendChild(b);
    });
  }
  function apply() {
    var box = $('mpLines'); if (!box || busy) return;
    var ws = box.querySelectorAll('.w[data-vk]'), cs = {}; ws.forEach(function (w) { cs[+w.dataset.vk.split(':')[0]] = 1; });
    var list = Object.keys(cs).map(Number); if (!list.length || box.querySelector('.mkb')) return;
    busy = 1;
    Promise.all(list.map(function (c) { return Promise.all([chap(c), c > 1 ? lastOf(c - 1) : Promise.resolve(null)]).then(function (r) { return [c, r[0], r[1]]; }); }))
      .then(function (rs) { busy = 0; if ($('mpLines') !== box) { setTimeout(apply, 60); return; } rs.forEach(function (r) { mark(r[0], r[1], r[2]); }); })
      .catch(function () { busy = 0; });
  }
  function hideTip() { if (tip) { tip.remove(); tip = null; } }
  function showTip(b) {
    hideTip(); tip = document.createElement('div'); tip.className = 'mkTip'; tip.setAttribute('role', 'status'); tip.textContent = b.dataset.mk;
    document.body.appendChild(tip); var r = b.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8) + 'px'; tip.style.left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8) + 'px';
    setTimeout(function () { if (tip && tip.textContent === b.dataset.mk) hideTip(); }, 6000);
  }
  function settings() {
    var host = document.querySelector('#mpSet .mpSetIn'); if (!host || $('mkRow')) return;
    var row = document.createElement('div'); row.className = 'mpSetRow'; row.id = 'mkRow';
    row.innerHTML = '<b>علامات الأجزاء والأحزاب والسجدة</b><label class="mkSw"><input type="checkbox" id="mkChk"> إظهار العلامات</label>' +
      '<div class="mini mkLeg"><span class="mkb mk-j mkDemo"></span> بداية جزء &nbsp; <span class="mkb mk-h mkDemo"></span> بداية حزب &nbsp; <span class="mkb mk-q mkDemo"></span> ربع الحزب &nbsp; <span class="mkb mk-s mkDemo"></span> سجدة تلاوة<br>اضغط على العلامة بجانب الآية لتعرف معناها.</div>';
    host.appendChild(row); var c = $('mkChk'); c.checked = on(); c.onchange = function () { setOn(c.checked); };
  }
  function init() {
    setOn(on());
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.mkb:not(.mkDemo)'); if (b) { e.stopPropagation(); e.preventDefault(); showTip(b); } else hideTip(); }, true);
    document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('mkb')) { e.preventDefault(); showTip(e.target); } });
    var t; new MutationObserver(function (ms) { if (!ms.some(function (m) { return m.target.closest && m.target.closest('#mushaf107'); })) return; clearTimeout(t); t = setTimeout(function () { settings(); apply(); }, 250); }).observe(document.body, { childList: true, subtree: true });
    settings(); apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
