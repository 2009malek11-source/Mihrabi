/* تفسير الآية في المصحف: من Quran.com (مؤسسة القرآن) عبر الوسيط quran-proxy. كتب مشهورة فقط، ولا يُنسخ شيء ولا يُخزَّن أكثر من الجلسة. */
(function () {
  'use strict';
  var P = 'https://eriawmjzdfbiszklhfrx.supabase.co/functions/v1/quran-proxy';
  var TAF = [[91, 'تفسير السعدي', 'عبد الرحمن بن ناصر السعدي'], [16, 'التفسير الميسر', 'نخبة من علماء التفسير'], [14, 'تفسير ابن كثير', 'الحافظ ابن كثير'], [15, 'تفسير الطبري', 'ابن جرير الطبري'], [90, 'تفسير القرطبي', 'الإمام القرطبي'], [94, 'تفسير البغوي', 'الإمام البغوي']];
  var S = { ch: 1, v: 1, tid: 91, mode: 'verse' }, CH = null, TC = {}, VC = {}, tok = 0;
  function $(id) { return document.getElementById(id); }
  function api(path, q) {
    var u = P + '?p=' + encodeURIComponent(path); for (var k in q) u += '&' + k + '=' + encodeURIComponent(q[k]);
    /* text()+JSON.parse عمدًا: Response.json مرشَّح عامًّا ويحذف وسوم HTML؛ التعقيم هنا بقائمة سماح */
    return fetch(u).then(function (r) { return r.text(); }).then(function (t) { return JSON.parse(t); }).then(function (j) { if (!j || !j.ok) { var er = new Error((j && j.error) || 'fail'); er.detail = j && j.detail; throw er; } return j.data; });
  }
  function chapters() {
    if (CH) return Promise.resolve(CH);
    return api('chapters', { language: 'ar' }).then(function (d) { CH = d.chapters.map(function (c) { return { id: c.id, name: c.name_arabic, n: c.verses_count }; }); return CH; });
  }
  function allPages(path, q, key) {
    var out = [];
    function go(p) { var qq = { per_page: 50, page: p }; for (var k in q) qq[k] = q[k]; return api(path, qq).then(function (d) { out = out.concat(d[key] || []); var pg = d.pagination; return pg && pg.next_page ? go(pg.next_page) : out; }); }
    return go(1);
  }
  function tafsir(tid, ch) {
    var k = tid + ':' + ch; if (TC[k]) return Promise.resolve(TC[k]);
    return allPages('tafsirs/' + tid + '/by_chapter/' + ch, {}, 'tafsirs').then(function (a) { var m = {}; a.forEach(function (t) { m[+String(t.verse_key).split(':')[1]] = t.text; }); TC[k] = m; return m; });
  }
  function ayat(ch) {
    if (VC[ch]) return Promise.resolve(VC[ch]);
    return allPages('verses/by_chapter/' + ch, { fields: 'text_uthmani' }, 'verses').then(function (a) { var m = {}; a.forEach(function (v) { m[+String(v.verse_key).split(':')[1]] = v.text_uthmani; }); VC[ch] = m; return m; });
  }
  function clean(h) {
    var d = new DOMParser().parseFromString('<div>' + h + '</div>', 'text/html').body.firstChild, out = document.createElement('div');
    (function w(src, dst) { src.childNodes.forEach(function (n) {
      if (n.nodeType === 3) dst.appendChild(document.createTextNode(n.nodeValue));
      else if (n.nodeType === 1) { var t = n.tagName.toLowerCase();
        if (t === 'br') dst.appendChild(document.createElement('br'));
        else if (/^(p|span|b|strong|i|em)$/.test(t)) { var e = document.createElement(t); if (t === 'span' && /arabic/.test(n.className || '')) e.className = 'tfAy'; dst.appendChild(e); w(n, e); }
        else if (!/^(script|style)$/.test(t)) w(n, dst); } }); })(d, out);
    return out;
  }
  function norm(s) { return String(s).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\bال/g, '').replace(/\s+/g, ' ').trim(); }
  function parseQ(q) {
    var s = norm(q), m = /^(\d{1,3})\s*[:\s]\s*(\d{1,3})$/.exec(s); if (m) return { ch: +m[1], v: +m[2] };
    m = /^(.*?)\s*[:\s]?\s*(\d{1,3})$/.exec(s); if (!m) return null;
    var name = m[1].trim(), hit = CH.filter(function (c) { return norm(c.name) === name; })[0] || CH.filter(function (c) { return name && norm(c.name).indexOf(name) === 0; })[0];
    return hit ? { ch: hit.id, v: +m[2] } : null;
  }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }
  function build() {
    if ($('tfOv')) return;
    var o = el('<div id="tfOv" class="tfOv" role="dialog" aria-modal="true" aria-label="تفسير الآية"><div class="tfBox"><div class="tfHd"><b id="tfT">التفسير</b><button type="button" id="tfX" aria-label="إغلاق">×</button></div>' +
      '<div class="tfCtl"><select id="tfSel" aria-label="كتاب التفسير"></select><form id="tfF" class="tfF"><input id="tfQ" type="search" inputmode="search" placeholder="سورة وآية، مثل: البقرة 255 أو 2:255" aria-label="بحث بالسورة والآية"><button type="submit">اذهب</button></form></div>' +
      '<div class="tfNav"><button type="button" id="tfPrev">الآية السابقة</button><button type="button" id="tfMode">تفسير السورة كاملة</button><button type="button" id="tfNext">الآية التالية</button></div>' +
      '<div class="tfBody" id="tfBody" aria-live="polite"></div><div class="tfSrc" id="tfSrc"></div></div></div>');
    document.body.appendChild(o);
    var sel = $('tfSel'); TAF.forEach(function (t) { var op = document.createElement('option'); op.value = t[0]; op.textContent = t[1]; sel.appendChild(op); });
    sel.onchange = function () { S.tid = +sel.value; render(); };
    $('tfX').onclick = close; o.onclick = function (e) { if (e.target === o) close(); };
    $('tfPrev').onclick = function () { step(-1); }; $('tfNext').onclick = function () { step(1); };
    $('tfMode').onclick = function () { S.mode = S.mode === 'verse' ? 'surah' : 'verse'; render(); };
    $('tfF').onsubmit = function (e) { e.preventDefault(); chapters().then(function () { var r = parseQ($('tfQ').value); if (!r || r.ch < 1 || r.ch > 114 || r.v < 1 || r.v > CH[r.ch - 1].n) { $('tfBody').textContent = 'لم أفهم السورة أو رقم الآية. اكتب مثلًا: البقرة 255'; return; } S.ch = r.ch; S.v = r.v; S.mode = 'verse'; render(); }); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  function close() { var o = $('tfOv'); if (o) o.classList.remove('show'); }
  function step(d) {
    chapters().then(function () {
      var v = S.v + d, c = S.ch;
      if (v < 1) { if (c === 1) return; c--; v = CH[c - 1].n; } else if (v > CH[c - 1].n) { if (c === 114) return; c++; v = 1; }
      S.ch = c; S.v = v; S.mode = 'verse'; render();
    });
  }
  function render() {
    var my = ++tok, body = $('tfBody'), t = TAF.filter(function (x) { return x[0] === S.tid; })[0];
    $('tfSel').value = S.tid; $('tfMode').textContent = S.mode === 'verse' ? 'تفسير السورة كاملة' : 'تفسير آية واحدة';
    $('tfPrev').hidden = $('tfNext').hidden = S.mode !== 'verse';
    body.innerHTML = '<div class="tfLoad">جارٍ التحميل…</div>';
    $('tfSrc').textContent = 'المصدر: Quran.com (مؤسسة القرآن) — ' + t[1] + ' · ' + t[2];
    chapters().then(function (C) {
      var c = C[S.ch - 1]; $('tfT').textContent = 'سورة ' + c.name + (S.mode === 'verse' ? ' — الآية ' + S.v : ' — كاملة');
      return Promise.all([tafsir(S.tid, S.ch), ayat(S.ch).catch(function () { return {}; })]).then(function (r) {
        if (my !== tok) return; var T = r[0], A = r[1]; body.innerHTML = '';
        function item(v) {
          var k = v, merged = false; while (k > 0 && !T[k]) k--; if (k !== v) merged = true;
          var box = document.createElement('div'); box.className = 'tfItem';
          if (A[v]) { var a = document.createElement('div'); a.className = 'tfVerse'; a.textContent = A[v] + ' ﴿' + v + '﴾'; box.appendChild(a); }
          if (!T[k]) { var n0 = document.createElement('p'); n0.textContent = 'لا يوجد تفسير لهذه الآية في هذا الكتاب.'; box.appendChild(n0); return box; }
          if (merged) { var n = document.createElement('p'); n.className = 'tfNote'; n.textContent = 'تفسير هذه الآية مدمج مع تفسير الآية ' + k + ' في هذا الكتاب.'; box.appendChild(n); }
          var tx = clean(T[k]); tx.className = 'tfTx'; box.appendChild(tx); return box;
        }
        if (S.mode === 'verse') body.appendChild(item(S.v));
        else for (var v = 1; v <= c.n; v++) { if (!T[v] && v > 1) continue; var h = document.createElement('div'); h.className = 'tfH'; h.textContent = 'الآية ' + v; body.appendChild(h); body.appendChild(item(v)); }
        body.scrollTop = 0;
      });
    }).catch(function (e) {
      if (my !== tok) return;
      var up = e && /^upstream-(\d+)/.exec(e.message || ''), why = up ? 'مصدر التفسير (Quran Foundation) رفض الطلب (رمز ' + up[1] + ') — الأمر متعلق بصلاحيات الخدمة وليس بجهازك أو اتصالك.' : 'تعذّر جلب التفسير الآن. تحقّق من الاتصال ثم أعد المحاولة.';
      body.innerHTML = '<div class="tfErr">' + why + '<br><button type="button" id="tfRetry">إعادة المحاولة</button></div>';
      $('tfRetry').onclick = render;
    });
  }
  function open(vk) {
    build(); var p = String(vk || '1:1').split(':'); S.ch = +p[0] || 1; S.v = +p[1] || 1; S.mode = 'verse';
    $('tfOv').classList.add('show'); render();
  }
  window.MushafTafsir = { open: open };
})();
