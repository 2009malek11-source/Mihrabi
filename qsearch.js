(function () {
    'use strict';
    /* البحث الفوري في القرآن الكريم (بدون تشكيل) عبر api.alquran.cloud — نفس مصدر النص في المصحف */
    var $ = function (id) { return document.getElementById(id); };
    function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
    var AD = '٠١٢٣٤٥٦٧٨٩';
    function arNum(n) { return String(n).replace(/\d/g, function (d) { return AD[d]; }); }
    function norm(s) { return String(s || '').replace(/[٠-٩]/g, function (d) { return AD.indexOf(d); }).replace(/[ً-ٰٟـ]/g, '').replace(/\s+/g, ' ').trim(); }
    var CSS = '#quranSrch .qsIn{width:100%;font:inherit;font-size:1.05rem;padding:13px 14px;border-radius:14px;border:1px solid rgba(127,127,127,.35);background:rgba(127,127,127,.08);color:inherit;box-sizing:border-box}' +
        '#quranSrch .qsR{border:1px solid rgba(127,127,127,.22);border-radius:14px;padding:12px;margin:10px 0;cursor:pointer}' +
        '#quranSrch .qsR:active{background:rgba(42,138,112,.12)}#quranSrch .qsT{font-family:"Amiri Quran","Amiri","Scheherazade New",serif;font-size:1.3rem;line-height:2}' +
        '#quranSrch .qsM{font-size:.82rem;opacity:.75;margin-top:4px}#quranSrch mark{background:rgba(232,196,110,.45);color:inherit;border-radius:4px;padding:0 2px}' +
        '#quranSrch .qsN{opacity:.75;font-size:.9rem;padding:10px 2px}';
    var timer = 0, seq = 0;
    function build() {
        if ($('quranSrch')) return;
        var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
        var s = document.createElement('section'); s.id = 'quranSrch'; s.className = 'page';
        s.innerHTML = '<div class="section"><button class="back" onclick="show(\'home\')">←</button><div><h2>🔍 البحث في القرآن</h2><p>اكتب كلمة أو جزءًا من آية (بدون تشكيل).</p></div></div>' +
            '<div class="card"><input id="qsIn" class="qsIn" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="مثال: الصبر، رحمة، ولا تقربوا"><div id="qsOut"><div class="qsN">اكتب كلمتين على الأقل من حرفين.</div></div></div>';
        var ref = document.querySelector('section.page'); (ref ? ref.parentNode : document.body).appendChild(s);
        $('qsIn').addEventListener('input', function () { clearTimeout(timer); var q = this.value; timer = setTimeout(function () { run(q); }, 350); });
        $('qsOut').addEventListener('click', function (e) { var r = e.target.closest('.qsR'); if (r) openAt(+r.getAttribute('data-s'), +r.getAttribute('data-a')); });
    }
    function hl(text, q) {
        var t = esc(text), words = q.split(' ').filter(function (w) { return w.length > 1; });
        words.forEach(function (w) { try { t = t.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '<mark>$&</mark>'); } catch (e) { } });
        return t;
    }
    function run(raw) {
        var q = norm(raw), out = $('qsOut'), my = ++seq;
        if (q.length < 2) { out.innerHTML = '<div class="qsN">اكتب كلمتين على الأقل من حرفين.</div>'; return; }
        out.innerHTML = '<div class="qsN">جارٍ البحث…</div>';
        fetch('https://api.alquran.cloud/v1/search/' + encodeURIComponent(q) + '/all/quran-simple-clean').then(function (r) { if (r.status === 404) return { data: { matches: [], count: 0 } }; if (!r.ok) throw 0; return r.json(); }).then(function (j) {
            if (my !== seq) return;
            var m = (j.data && j.data.matches) || [];
            if (!m.length) { out.innerHTML = '<div class="qsN">لا توجد نتائج لـ «' + esc(q) + '».</div>'; return; }
            out.innerHTML = '<div class="qsN">' + arNum(j.data.count || m.length) + ' نتيجة' + (m.length > 40 ? ' (يظهر أول ٤٠)' : '') + '</div>' + m.slice(0, 40).map(function (x) {
                return '<div class="qsR" data-s="' + x.surah.number + '" data-a="' + x.numberInSurah + '"><div class="qsT">' + hl(x.text, q) + '</div><div class="qsM">سورة ' + esc(x.surah.name) + ' • الآية ' + arNum(x.numberInSurah) + '</div></div>';
            }).join('');
        }).catch(function () { if (my === seq) out.innerHTML = '<div class="qsN">تعذّر البحث. تأكد من الاتصال بالإنترنت.</div>'; });
    }
    function openAt(s, a) {
        fetch('https://api.alquran.cloud/v1/ayah/' + s + ':' + a + '/quran-uthmani').then(function (r) { return r.json(); }).then(function (j) {
            var pg = j && j.data && j.data.page; if (!pg) throw 0;
            show('mushaf107'); var M = window.v107Mushaf; if (M) { M.open(); M.go(pg); }
        }).catch(function () { show('mushaf107'); });
    }
    function tile() {
        var menu = document.querySelector('#home .menu'); if (!menu || $('qsTile')) return;
        var t = document.createElement('div'); t.id = 'qsTile'; t.className = 'tile'; t.setAttribute('onclick', "show('quranSrch')");
        t.innerHTML = '<span class="ico">🔍</span><b>البحث في القرآن</b><small>ابحث بكلمة أو جزء آية (بدون تشكيل)</small>';
        menu.insertBefore(t, menu.children[1] || null);
    }
    function init() { build(); tile(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 700); }); else setTimeout(init, 700);
    var n = 0, iv = setInterval(function () { tile(); if ($('qsTile') || ++n > 20) clearInterval(iv); }, 800);
})();

/* رابط مباشر ?open=quranSrch */
(function () { var q; try { q = new URLSearchParams(location.search).get('open'); } catch (e) { } if (q !== 'quranSrch') return; var n = 0, t = setInterval(function () { if (document.getElementById('quranSrch') && window.show) { clearInterval(t); try { show('quranSrch'); } catch (e) { } } else if (++n > 40) clearInterval(t); }, 300); })();
