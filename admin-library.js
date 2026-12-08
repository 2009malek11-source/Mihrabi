/* مكتبة القرّاء — تبويب داخل مركز التحكم الحالي (نفس تسجيل دخول المدير، بلا حساب جديد). البيانات تُحفظ في متصفحك وتُصدَّر إلى library/catalog.json. */
(function () {
    'use strict';
    var WK = 'mihrabi-lib-work-v1', BK = 'mihrabi-lib-bak-v1';
    var STATUS = { draft: 'مسودة', review: 'قيد المراجعة', approved: 'معتمد', hidden: 'مخفي' };
    var PMODE = { 'direct-only': 'تشغيل مباشر فقط', 'download-allowed': 'تنزيل مسموح', 'rehost-allowed': 'إعادة استضافة مسموحة', 'needs-permission': 'يحتاج إذنًا', 'unverified': 'غير مؤكد' };
    function ld(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
    function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
    function pad3(n) { return String(n).padStart(3, '0'); }
    function parseSurahs(t) {
        var o = {}, bad = false; String(t || '').split(/[,\s،]+/).forEach(function (p) {
            if (!p) return; var m = /^(\d{1,3})(?:-(\d{1,3}))?$/.exec(p); if (!m) { bad = true; return; }
            var a = +m[1], b = m[2] ? +m[2] : a; if (a < 1 || b > 114 || a > b) { bad = true; return; } for (var i = a; i <= b; i++) o[i] = 1;
        });
        return bad ? null : Object.keys(o).map(Number).sort(function (a, b) { return a - b; });
    }
    function fmtSurahs(a) {
        a = (a || []).slice(); if (!a.length) return ''; var out = [], s = a[0], p = a[0];
        for (var i = 1; i <= a.length; i++) { if (a[i] === p + 1) { p = a[i]; continue; } out.push(s === p ? String(s) : s + '-' + p); s = a[i]; p = a[i]; }
        return out.join(',');
    }
    function urlOf(r, n) {
        if (r.server) return r.server + pad3(n) + '.mp3';
        if (r.edition) return 'https://cdn.islamic.network/quran/audio-surah/128/' + r.edition + '/' + n + '.mp3';
        return '';
    }
    function probe(url, ms) {
        return new Promise(function (res) {
            var a = new Audio(), done = false, t; a.preload = 'metadata';
            function f(ok) { if (done) return; done = true; clearTimeout(t); try { a.removeAttribute('src'); a.load(); } catch (e) { } res(ok); }
            t = setTimeout(function () { f(false); }, ms || 9000); a.onloadedmetadata = function () { f(true); }; a.onerror = function () { f(false); }; a.src = url;
        });
    }
    function nk(t) { return String(t || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^a-z0-9؀-ۿ]/g, ''); }
    function clean(r) {
        var o = { id: String(r.id || '').replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 80), name_ar: r.name_ar ? String(r.name_ar).slice(0, 80) : null, name_en: r.name_en ? String(r.name_en).slice(0, 80) : null, country: r.country ? String(r.country).slice(0, 60) : null, rewaya: r.rewaya ? String(r.rewaya).slice(0, 80) : null, quality: r.quality || null, source: r.source ? String(r.source).slice(0, 80) : null, source_url: /^https:\/\//.test(r.source_url || '') ? String(r.source_url).slice(0, 300) : (r.source_url ? null : null), rights: r.rights ? String(r.rights).slice(0, 300) : null, play_mode: PMODE[r.play_mode] ? r.play_mode : 'unverified', rights_verified: r.rights_verified === true, server: /^https:\/\/[^\s]+\/$/.test(r.server || '') ? r.server : null, edition: /^[A-Za-z0-9._-]{2,80}$/.test(r.edition || '') ? r.edition : null, surahs: Array.isArray(r.surahs) ? r.surahs.filter(function (n) { return n >= 1 && n <= 114; }) : [], status: STATUS[r.status] ? r.status : 'draft', notes: r.notes ? String(r.notes).slice(0, 400) : null };
        if (r.type) o.type = String(r.type).slice(0, 30);
        return o;
    }
    function tab(A) {
        var h = A.h, work = ld(WK, null), view = { q: '', st: '', src: '', n: 60 }, root = h('div'), body = h('div');
        function save() { if (!sv(WK, work)) A.toast('تعذّر الحفظ في المتصفح'); }
        function download(name, obj) { var b = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
        function backup(why) { var b = ld(BK, []); b.unshift({ t: Date.now(), why: why || '', data: work }); sv(BK, b.slice(0, 5)); }
        function dupGroups() { var m = {}; work.reciters.forEach(function (r) { var k = nk(r.name_ar || r.name_en) + '|' + nk(r.rewaya || ''); (m[k] = m[k] || []).push(r.id); }); return Object.keys(m).filter(function (k) { return m[k].length > 1 && k.split('|')[0]; }).map(function (k) { return m[k]; }); }
        function field(label, el) { return h('label', { cls: 'lb-f' }, [h('span', { text: label }), el]); }
        function sel(opts, cur) { var s = h('select'); Object.keys(opts).forEach(function (k) { var o = h('option', { value: k, text: opts[k] }); if (k === cur) o.selected = true; s.appendChild(o); }); return s; }
        function inp(v, ph) { var i = h('input', { type: 'text', placeholder: ph || '' }); i.value = v == null ? '' : v; return i; }
        function editor(r, isNew) {
            var f = { id: inp(r.id, 'مثال: ar-ahmad'), name_ar: inp(r.name_ar, 'لا تخمّن الاسم'), name_en: inp(r.name_en), country: inp(r.country, 'اتركه فارغًا إن لم يُؤكَّد'), rewaya: inp(r.rewaya, 'اتركه فارغًا إن لم تُؤكَّد'), quality: inp(r.quality, '128kbps'), source: inp(r.source, 'اسم المصدر'), source_url: inp(r.source_url, 'https://… شروط المصدر أو دليل الإذن'), rights: inp(r.rights), server: inp(r.server, 'https://…/ (ينتهي بـ /)'), edition: inp(r.edition, 'إصدار Islamic Network'), surahs: inp(fmtSurahs(r.surahs), '1-114 أو 1,18,36'), notes: inp(r.notes), play: sel(PMODE, r.play_mode || 'unverified'), st: sel(STATUS, r.status || 'draft') };
            var rv = h('input', { type: 'checkbox' }); rv.checked = r.rights_verified === true;
            var box = h('div', { cls: 'card lb-edit' }, [h('h3', { text: isNew ? 'إضافة قارئ' : 'تعديل: ' + (r.name_ar || r.name_en || r.id) }),
                field('المعرّف', f.id), field('الاسم العربي', f.name_ar), field('الاسم الإنجليزي', f.name_en), field('الدولة', f.country), field('الرواية', f.rewaya), field('الجودة', f.quality),
                field('المصدر (يظهر للمستخدم)', f.source), field('رابط الشروط/الإذن', f.source_url), field('وصف الحقوق', f.rights), field('نمط الاستخدام', f.play),
                field('رابط الخادم (server)', f.server), field('أو معرّف الإصدار (edition)', f.edition), field('السور المتاحة', f.surahs), field('ملاحظات', f.notes), field('الحالة', f.st),
                h('label', { cls: 'lb-f lb-ck' }, [rv, h('span', { text: 'تحققتُ من الإذن/الرخصة (شرط للظهور للمستخدمين)' })]),
                h('div', { cls: 'row' }, [h('button', { cls: 'btn', type: 'button', text: 'حفظ', onclick: function () {
                    var sa = parseSurahs(f.surahs.value); if (sa === null) { A.toast('صيغة السور غير صحيحة'); return; }
                    var n = clean({ id: f.id.value, name_ar: f.name_ar.value.trim(), name_en: f.name_en.value.trim(), country: f.country.value.trim(), rewaya: f.rewaya.value.trim(), quality: f.quality.value.trim(), source: f.source.value.trim(), source_url: f.source_url.value.trim(), rights: f.rights.value.trim(), play_mode: f.play.value, rights_verified: rv.checked, server: f.server.value.trim(), edition: f.edition.value.trim(), surahs: sa, status: f.st.value, notes: f.notes.value.trim(), type: r.type });
                    if (!n.id) { A.toast('المعرّف مطلوب'); return; } if (!n.name_ar && !n.name_en) { A.toast('أدخل اسمًا'); return; }
                    if (n.status === 'approved' && !(n.rights_verified && n.source && n.source_url && (n.server || n.edition) && n.surahs.length && n.play_mode !== 'unverified' && n.play_mode !== 'needs-permission')) { A.toast('لا يُعتمد القارئ قبل: تأكيد الإذن، المصدر، رابط الشروط، رابط تشغيل، السور، ونمط استخدام مسموح'); return; }
                    var i = work.reciters.findIndex(function (x) { return x.id === (isNew ? n.id : r.id); });
                    if (isNew && i >= 0) { A.toast('المعرّف مستخدم'); return; } if (!isNew && n.id !== r.id && work.reciters.some(function (x) { return x.id === n.id; })) { A.toast('المعرّف مستخدم'); return; }
                    backup('تعديل ' + n.id); if (i >= 0) work.reciters[i] = n; else work.reciters.unshift(n); save(); draw(); A.toast('تم الحفظ');
                } }), h('button', { cls: 'btn alt', type: 'button', text: 'إلغاء', onclick: draw })])]);
            return box;
        }
        function check(r, all, out) {
            var list = all ? (r.surahs.length ? r.surahs : []) : [1, 18, 112].filter(function (n) { return !r.surahs.length || r.surahs.indexOf(n) >= 0; });
            if (!urlOf(r, 1)) { out.textContent = 'لا رابط تشغيل (server/edition).'; return; }
            var ok = 0, bad = [], i = 0, run = 0; out.textContent = 'جارٍ الفحص…';
            function next() { while (run < 3 && i < list.length) { (function (n) { run++; probe(urlOf(r, n), 9000).then(function (g) { run--; if (g) ok++; else bad.push(n); out.textContent = 'تم ' + (ok + bad.length) + '/' + list.length + ' — يعمل ' + ok + (bad.length ? ' — معطّل: ' + fmtSurahs(bad.sort(function (a, b) { return a - b; })) : ''); if (ok + bad.length === list.length) { var k = work.reciters.findIndex(function (x) { return x.id === r.id; }); if (k >= 0) { work.reciters[k].last_check = { t: Date.now(), ok: ok, bad: bad }; save(); } } else next(); }); })(list[i++]); } }
            if (!list.length) { out.textContent = 'لا سور محدّدة للفحص.'; return; } next();
        }
        function row(r) {
            var miss = r.surahs.length && r.surahs.length < 114 ? 114 - r.surahs.length : (r.surahs.length ? 0 : 114);
            var out = h('div', { cls: 'mut' }), lc = r.last_check ? 'آخر فحص: يعمل ' + r.last_check.ok + (r.last_check.bad.length ? '، معطّل ' + r.last_check.bad.length : '') : '';
            if (lc) out.textContent = lc;
            return h('div', { cls: 'card lb-row lb-' + r.status }, [
                h('b', { text: (r.name_ar || r.name_en || r.id) }), h('div', { cls: 'mut', text: [r.name_ar && r.name_en ? r.name_en : '', r.rewaya || 'الرواية: غير مؤكدة', r.country || 'الدولة: غير مؤكدة'].filter(Boolean).join(' • ') }),
                h('div', { cls: 'mut', text: (r.source || 'المصدر: غير محدد') + ' • ' + PMODE[r.play_mode] + ' • ' + STATUS[r.status] + (r.rights_verified ? ' • الحقوق مؤكدة' : ' • الحقوق غير مؤكدة') + ' • السور: ' + r.surahs.length + (miss ? ' (ناقص ' + miss + ')' : '') }), out,
                h('div', { cls: 'row' }, [h('button', { cls: 'btn alt', type: 'button', text: 'تعديل', onclick: function () { clear(); body.appendChild(editor(r, false)); } }), h('button', { cls: 'btn alt', type: 'button', text: 'فحص سريع', onclick: function () { check(r, false, out); } }), h('button', { cls: 'btn alt', type: 'button', text: 'فحص كل السور', onclick: function () { check(r, true, out); } }),
                    h('button', { cls: 'btn alt', type: 'button', text: r.status === 'hidden' ? 'إظهار' : 'إخفاء', onclick: function () { backup('إخفاء'); r.status = r.status === 'hidden' ? 'draft' : 'hidden'; save(); draw(); } }),
                    h('button', { cls: 'btn alt', type: 'button', text: 'إزالة من الفهرس', onclick: function () { A.confirmBox('إزالة ' + (r.name_ar || r.name_en || r.id) + ' من الفهرس؟ (لا تُحذف أي ملفات)', true).then(function (y) { if (!y) return; backup('إزالة ' + r.id); work.reciters = work.reciters.filter(function (x) { return x !== r; }); save(); draw(); }); } })])]);
        }
        function clear() { while (body.firstChild) body.removeChild(body.firstChild); }
        function loadFile(cb) { var i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json'; i.onchange = function () { var f = i.files && i.files[0]; if (!f) return; if (f.size > 4e6) { A.toast('الملف كبير'); return; } var fr = new FileReader(); fr.onload = function () { try { cb(JSON.parse(String(fr.result))); } catch (e) { A.toast('ملف غير صالح'); } }; fr.readAsText(f); }; i.click(); }
        function mergeIn(j, label) {
            var src = j && Array.isArray(j.reciters) ? j.reciters : null; if (!src) { A.toast('لا قائمة قرّاء في الملف'); return; }
            var have = {}; work.reciters.forEach(function (r) { have[r.id] = 1; }); var add = [];
            src.forEach(function (x) { var c = clean(x); c.status = c.status === 'approved' && !x.rights_verified ? 'draft' : c.status; if (c.id && !have[c.id] && (c.name_ar || c.name_en)) add.push(c); });
            A.confirmBox('إضافة ' + add.length + ' قارئ جديد من ' + label + ' (الموجودون لا يُستبدلون)؟').then(function (y) { if (!y) return; backup('استيراد'); work.reciters = work.reciters.concat(add); save(); draw(); });
        }
        function draw() {
            clear(); var R = work.reciters, srcs = {}; R.forEach(function (r) { srcs[r.source || ''] = 1; });
            var cnt = { draft: 0, review: 0, approved: 0, hidden: 0 }; R.forEach(function (r) { cnt[r.status]++; });
            var q = inp(view.q, 'ابحث بالاسم'); q.oninput = function () { view.q = q.value; list(); };
            var st = sel(Object.assign({ '': 'كل الحالات' }, STATUS), view.st); st.onchange = function () { view.st = st.value; list(); };
            var sr = sel(Object.assign({ '': 'كل المصادر' }, (function () { var o = {}; Object.keys(srcs).forEach(function (k) { o[k || '—'] = k || 'بلا مصدر'; }); return o; })()), view.src); sr.onchange = function () { view.src = sr.value === '—' ? '' : sr.value; list(); };
            var dups = dupGroups();
            body.appendChild(h('div', { cls: 'card' }, [h('b', { text: 'مكتبة القرّاء' }), h('div', { cls: 'mut', text: 'الإجمالي ' + R.length + ' — معتمد ' + cnt.approved + ' — قيد المراجعة ' + cnt.review + ' — مسودة ' + cnt.draft + ' — مخفي ' + cnt.hidden + (dups.length ? ' — تكرار محتمل: ' + dups.length + ' مجموعة' : '') }),
                h('div', { cls: 'mut', text: 'لا يظهر للمستخدمين إلا «المعتمد» الذي أُكِّد إذنه، بعد تصدير الفهرس المنشور ورفعه إلى المستودع.' }),
                h('div', { cls: 'row' }, [h('button', { cls: 'btn', type: 'button', text: '+ إضافة قارئ', onclick: function () { clear(); body.appendChild(editor({ status: 'draft', play_mode: 'unverified', surahs: [] }, true)); } }),
                    h('button', { cls: 'btn alt', type: 'button', text: 'تحميل مسودة Islamic Network', onclick: function () { fetch('library-draft/islamic-network-draft.json').then(function (r) { return r.json(); }).then(function (j) { mergeIn(j, 'مسودة Islamic Network'); }).catch(function () { A.toast('تعذّر تحميل المسودة'); }); } }),
                    h('button', { cls: 'btn alt', type: 'button', text: 'استيراد JSON', onclick: function () { loadFile(function (j) { mergeIn(j, 'الملف'); }); } }),
                    h('button', { cls: 'btn alt', type: 'button', text: 'تصدير الكل (نسخة احتياطية)', onclick: function () { download('mihrabi-library-backup-' + new Date().toISOString().slice(0, 10) + '.json', work); } }),
                    h('button', { cls: 'btn alt', type: 'button', text: 'تصدير الفهرس المنشور (المعتمد فقط)', onclick: function () { var ok = R.filter(function (r) { return r.status === 'approved' && r.rights_verified; }); download('catalog.json', { version: 1, generated: new Date().toISOString(), reciters: ok }); A.toast('صُدِّر ' + ok.length + ' قارئ'); } }),
                    h('button', { cls: 'btn alt', type: 'button', text: 'استعادة نسخة سابقة', onclick: function () { var b = ld(BK, []); if (!b.length) { A.toast('لا نسخ'); return; } A.confirmBox('استعادة آخر نسخة (' + new Date(b[0].t).toLocaleString('ar') + ' — ' + (b[0].why || '') + ')؟ تُحفظ النسخة الحالية قبل الاستعادة.', true).then(function (y) { if (!y) return; var cur = work; work = b[0].data; b.shift(); b.unshift({ t: Date.now(), why: 'قبل الاستعادة', data: cur }); sv(BK, b.slice(0, 5)); save(); draw(); }); } })])]));
            if (dups.length) body.appendChild(h('details', { cls: 'card' }, [h('summary', { text: 'التكرار المحتمل (' + dups.length + ')' }), h('div', { cls: 'mut', text: dups.map(function (g) { return g.join(' ، '); }).join('\n'), style: null })]));
            body.appendChild(h('div', { cls: 'card lb-bar' }, [q, st, sr])); body.appendChild(h('div', { id: 'lbList' })); list();
        }
        function list() {
            var L = document.getElementById('lbList'); if (!L) return; while (L.firstChild) L.removeChild(L.firstChild);
            var f = work.reciters.filter(function (r) { return (!view.st || r.status === view.st) && (!view.src || (r.source || '') === view.src) && (!view.q || nk(r.name_ar + ' ' + r.name_en + ' ' + r.id).indexOf(nk(view.q)) >= 0); });
            f.slice(0, view.n).forEach(function (r) { L.appendChild(row(r)); });
            if (f.length > view.n) L.appendChild(h('button', { cls: 'btn alt', type: 'button', text: 'عرض المزيد (' + (f.length - view.n) + ')', onclick: function () { view.n += 60; list(); } }));
            if (!f.length) L.appendChild(h('div', { cls: 'mut', text: 'لا نتائج.' }));
        }
        function init() { if (!work || !Array.isArray(work.reciters)) { work = { version: 1, reciters: [] }; fetch('library/catalog.json').then(function (r) { return r.json(); }).then(function (j) { if (j && Array.isArray(j.reciters)) { work.reciters = j.reciters.map(clean); save(); } draw(); }).catch(draw); } else draw(); }
        root.appendChild(body); init(); return root;
    }
    var X = window.__admX = window.__admX || {}; X.tabs = (X.tabs || []).concat([['lib', 'مكتبة القرّاء', function (A) { return tab(A); }]]);
    X.tips = X.tips || {}; X.tips.lib = 'أضِف القرّاء وعدّل بياناتهم واختبر روابط السور. لا يُعتمد قارئ قبل تأكيد الإذن. بعد المراجعة صدِّر «الفهرس المنشور» وسلّمه للرفع إلى library/catalog.json. البيانات هنا محفوظة في هذا المتصفح فقط، فصدِّر نسخة احتياطية دوريًا.';
})();
