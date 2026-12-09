/* مكتبة Quran.com: الآيات والترجمات والتفاسير عبر وسيط Supabase (المصدر: Quran.com). الذاكرة المؤقتة قصيرة ولا إعادة استضافة. */
(function () {
    'use strict';
    var API = 'https://eriawmjzdfbiszklhfrx.supabase.co/functions/v1/quran-proxy', MEM = {};
    function q(p, o) {
        var u = API + '?p=' + encodeURIComponent(p).replace(/%2F/g, '/'), k;
        for (k in (o || {})) u += '&' + k + '=' + encodeURIComponent(o[k]);
        if (MEM[u]) return Promise.resolve(MEM[u]);
        return fetch(u).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || 'err'); MEM[u] = j; return j; });
    }
    function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function plain(h) { try { return new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent || ''; } catch (e) { return ''; } }
    var sec, ui = {}, state = { ch: 1, tr: '', tf: '', page: 1 };
    function build() {
        if (sec) return;
        sec = document.createElement('section'); sec.id = 'qfLib'; sec.className = 'page';
        var box = el('div', 'section'), back = el('button', 'back', '←'); back.type = 'button'; back.onclick = function () { window.show('readers'); };
        var hd = el('div'); hd.appendChild(el('h2', '', '📚 مكتبة Quran.com')); hd.appendChild(el('p', '', 'آيات وترجمات وتفاسير. المصدر: Quran.com (مؤسسة القرآن).'));
        box.appendChild(back); box.appendChild(hd); sec.appendChild(box);
        var row = el('div', 'card mini'); row.style.cssText = 'display:grid;gap:8px';
        ui.ch = el('select', 'search'); ui.tr = el('select', 'search'); ui.tf = el('select', 'search'); ui.mode = el('select', 'search');
        [['v', 'عرض الآيات مع الترجمة'], ['t', 'عرض التفسير']].forEach(function (a) { var o = el('option', '', a[1]); o.value = a[0]; ui.mode.appendChild(o); });
        row.appendChild(ui.mode); row.appendChild(ui.ch); row.appendChild(ui.tr); row.appendChild(ui.tf);
        ui.out = el('div'); ui.more = el('button', 'primary', 'المزيد'); ui.more.type = 'button'; ui.more.style.display = 'none';
        ui.note = el('div', 'notice', 'جاري التحميل…'); ui.note.style.margin = '10px 0';
        sec.appendChild(row); sec.appendChild(ui.note); sec.appendChild(ui.out); sec.appendChild(ui.more);
        var rd = document.getElementById('readers'), host = (rd && rd.parentNode) || document.querySelector('.app') || document.body; host.appendChild(sec); /* نفس حاوية بقية الصفحات (حشوة جانبية وسفلية) */
        ui.ch.onchange = function () { state.ch = +ui.ch.value; state.page = 1; render(true); };
        ui.tr.onchange = ui.tf.onchange = ui.mode.onchange = function () { state.page = 1; sync(); render(true); };
        ui.more.onclick = function () { state.page++; render(false); };
    }
    function sync() { var t = ui.mode.value === 't'; ui.tr.style.display = t ? 'none' : ''; ui.tf.style.display = t ? '' : 'none'; }
    function fill(sel, items, label, pick) {
        sel.textContent = '';
        items.forEach(function (x) { var o = el('option', '', label(x)); o.value = x.id; sel.appendChild(o); });
        if (pick) sel.value = pick;
    }
    function init() {
        build(); sync();
        Promise.all([q('chapters', { language: 'ar' }), q('resources/translations', { language: 'ar' }), q('resources/tafsirs', { language: 'ar' })]).then(function (r) {
            var chs = r[0].data.chapters || [], trs = r[1].data.translations || [], tfs = r[2].data.tafsirs || [];
            if (r[0].env !== 'production') { ui.note.textContent = 'هذه الميزة تحتاج مفتاح Quran.com الفعلي.'; return; }
            fill(ui.ch, chs, function (c) { return c.id + ' — ' + (c.name_arabic || c.name_simple); }, 1);
            fill(ui.tr, trs, function (t) { return 'ترجمة: ' + t.name + ' (' + (t.language_name || '') + ')'; });
            fill(ui.tf, tfs, function (t) { return 'تفسير: ' + t.name + ' (' + (t.language_name || '') + ')'; });
            var ar = tfs.filter(function (t) { return /arabic/i.test(t.language_name || ''); })[0]; if (ar) ui.tf.value = ar.id;
            render(true);
        }).catch(function () { ui.note.textContent = 'تعذّر الاتصال بـ Quran.com الآن. حاول لاحقًا.'; });
    }
    function render(reset) {
        if (reset) ui.out.textContent = '';
        ui.note.textContent = 'جاري التحميل…'; ui.more.style.display = 'none';
        var ch = +ui.ch.value || 1, isT = ui.mode.value === 't';
        var req = isT ? q('tafsirs/' + ui.tf.value + '/by_chapter/' + ch, { per_page: 20, page: state.page })
            : q('verses/by_chapter/' + ch, { language: 'ar', words: 'false', fields: 'text_uthmani', translations: ui.tr.value || '', per_page: 20, page: state.page });
        req.then(function (j) {
            var d = j.data, rows = isT ? (d.tafsirs || []) : (d.verses || []);
            rows.forEach(function (v) {
                var c = el('div', 'card mini'); c.style.lineHeight = '2';
                if (isT) { c.appendChild(el('b', '', v.verse_key || '')); c.appendChild(el('div', '', plain(v.text))); }
                else {
                    var a = el('div', '', (v.text_uthmani || '') + ' ﴿' + (v.verse_key || '').split(':')[1] + '﴾'); a.style.cssText = 'font-size:1.25em;font-family:inherit';
                    c.appendChild(a); (v.translations || []).forEach(function (t) { var s = el('small', '', plain(t.text)); s.style.display = 'block'; c.appendChild(s); });
                }
                ui.out.appendChild(c);
            });
            var pg = d.pagination || {}; ui.more.style.display = pg.next_page ? '' : 'none';
            ui.note.textContent = rows.length ? 'المصدر: Quran.com' : 'لا توجد بيانات لهذا الاختيار.';
        }).catch(function () { ui.note.textContent = 'تعذّر التحميل. حاول لاحقًا.'; });
    }
    window.v300OpenQfLib = function () { var first = !sec; build(); window.show('qfLib'); if (first) init(); };
    function addBtn() {
        var r = document.getElementById('readers'); if (!r || document.getElementById('qfOpenBtn')) return;
        var b = el('button', 'primary', '📚 مكتبة Quran.com: ترجمات وتفاسير'); b.id = 'qfOpenBtn'; b.type = 'button'; b.style.margin = '8px 0'; b.onclick = window.v300OpenQfLib;
        var s = document.getElementById('readerSearch'); if (s && s.parentNode) s.parentNode.insertBefore(b, s);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBtn); else addBtn();
})();
