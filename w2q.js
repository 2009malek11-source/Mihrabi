/* قرّاء ليبيا من Way2Quran عبر واجهتهم العامة الرسمية (https://way2quran.com/api/public/v1).
   شروطهم المنفَّذة: بثّ فقط من media.way2quran.com (لا تحميل ولا تخزين للصوت ولا إعادة استضافة)،
   إظهار «Way2Quran» مع رابط صفحة القارئ، وتخزين مؤقت لقوائم القرّاء 24 ساعة في المتصفح لعدم تجاوز 1000 طلب يوميًا. */
(function () {
    'use strict';
    var API = 'https://way2quran.com/api/public/v1', TTL = 24 * 3600e3, SRC = 'Way2Quran';
    var ST = { mujawwad: 'مجوّد', murattal: 'مرتّل', muallim: 'معلّم' };
    function lsGet(k) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && Date.now() - o.t < TTL ? o.d : null; } catch (e) { return null; } }
    function lsSet(k, d) { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d: d })); } catch (e) { } }
    function call(path) {
        return fetch(API + path).then(function (r) {
            if (r.status === 429) { var e = new Error('w2q_limit'); throw e; }
            return r.json();
        }).then(function (j) { if (!j || j.status !== 'success') throw new Error((j && j.message) || 'w2q'); return j; });
    }
    var nk = function (t) { return String(t || '').replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\bال/g, '').replace(/\s+/g, ''); };
    function list() {
        var c = lsGet('mihrabi-w2q:list2'); if (c) return Promise.resolve(c);
        var out = [];
        function pg(p) { return call('/reciters?page=' + p + '&pageSize=100').then(function (j) { out = out.concat(j.data || []); var t = j.pagination || {}; return p < (t.totalPages || 1) && p < 10 ? pg(p + 1) : out; }); }
        return pg(1).then(function (a) { var ly = a.map(function (r) { return { slug: r.slug, nameAr: r.nameAr, nameEn: r.nameEn, pageUrl: r.pageUrl, cc: r.countryCode }; }); lsSet('mihrabi-w2q:list2', ly); return ly; });
    }
    function detail(slug) {
        var c = lsGet('mihrabi-w2q:d:' + slug); if (c) return Promise.resolve(c);
        return call('/reciters/' + encodeURIComponent(slug)).then(function (j) { lsSet('mihrabi-w2q:d:' + slug, j.data); return j.data; });
    }
    function build(rc, d) {
        var recs = (d && d.recitations) || [], out = [];
        recs.forEach(function (x, i) {
            var sl = (x.surahs || []).filter(function (n) { return n >= 1 && n <= 114; }); if (!sl.length) return;
            var multi = recs.length > 1, stl = x.style ? (ST[x.style] || x.style) : '';
            out.push({ id: 'w2q-' + rc.slug + '-' + x.slug + '-' + (x.style || 'none'), name: rc.nameAr, rewaya: (x.nameAr || 'غير محددة') + (stl ? ' — ' + stl : ''), edition: 'w2q', w2q: { slug: rc.slug, rec: x.slug, style: x.style || 'none', pageUrl: rc.pageUrl }, srcName: SRC, surahList: sl, search: [rc.nameAr, rc.nameEn] });
        });
        return out;
    }
    function boot() {
        if (typeof RECITERS === 'undefined' || !Array.isArray(RECITERS)) return;
        list().then(function (ly) {
            var have = {}; RECITERS.forEach(function (r) { if (r.edition !== 'w2q') have[nk(r.name)] = 1; });
            var fresh = ly.filter(function (r) { return !have[nk(r.nameAr)]; }), todo = fresh.filter(function (r) { return r.cc === 'LY'; }), i = 0, added = [];
            var all114 = []; for (var q = 1; q <= 114; q++) all114.push(q);
            var eager = {}; todo.forEach(function (r) { eager[r.slug] = 1; });
            fresh.forEach(function (r) { if (!eager[r.slug]) added.push({ id: 'w2q-' + r.slug + '-lazy', name: r.nameAr, rewaya: 'تُحدَّد عند فتح القارئ', edition: 'w2q', w2q: { slug: r.slug, pageUrl: r.pageUrl, lazy: true }, srcName: SRC, surahList: all114, search: [r.nameAr, r.nameEn] }); });
            function next() {
                if (i >= todo.length) { if (added.length) { window.__W2Q = (window.__W2Q || []).concat(added); added.forEach(function (r) { RECITERS.push(r); }); try { loadReciterCards((document.getElementById('readerSearch') || {}).value || ''); } catch (e) { } } return; }
                var rc = todo[i++];
                detail(rc.slug).then(function (d) { build(rc, d).forEach(function (r) { added.push(r); }); }).catch(function (e) { if (e && e.message === 'w2q_limit') { i = todo.length; } }).then(next);
            }
            window.__w2qState = 'ok:' + fresh.length;
            next();
        }).catch(function (e) { window.__w2qState = 'err:' + ((e && e.message) || 'w2q'); if (!boot.retried && !(e && e.message === 'w2q_limit')) { boot.retried = 1; setTimeout(boot, 30000); } });
    }
    /* ---- التشغيل: رابط الصوت من الواجهة نفسها (حقل url) ولا نخمّنه ---- */
    var isW = function (r) { return r && r.edition === 'w2q'; };
    var AUD = {};
    function audioFor(r, num) {
        var k = r.id + ':' + num; if (AUD[k]) return Promise.resolve(AUD[k]);
        var w = r.w2q;
        return call('/audio/' + encodeURIComponent(w.slug) + '/' + encodeURIComponent(w.rec) + '/' + num + '?style=' + encodeURIComponent(w.style)).then(function (j) {
            var u = j.data && j.data.url; if (!u || !/^https:\/\/media\.way2quran\.com\//.test(u)) throw new Error('w2q_audio');
            AUD[k] = { url: u, credit: j.data.credit }; return AUD[k];
        });
    }
    function showCredit(r, credit) {
        var host = document.getElementById('readerProfile'); if (!host) return;
        var el = document.getElementById('w2qCredit');
        if (!isW(r)) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('p'); el.id = 'w2qCredit'; el.className = 'mini'; host.appendChild(el); }
        el.textContent = ''; var c = credit || { text: r.name + ' — ' + SRC, url: r.w2q.pageUrl };
        el.appendChild(document.createTextNode('المصدر: '));
        var a = document.createElement('a'); a.href = c.url; a.target = '_blank'; a.rel = 'noopener';
        /* اسم المصدر بحروف لاتينية ثابتة: إعداد «الأرقام العربية» في الموقع يحوّل الرقم 2 إلى ٢ داخل النص، فنرسمه بمحتوى CSS */
        var parts = String(c.text || '').split('Way2Quran'); a.appendChild(document.createTextNode(parts[0] || ''));
        var nm = document.createElement('bdi'); nm.className = 'w2qN'; nm.setAttribute('data-t', 'Way2Quran'); a.appendChild(nm); if (parts[1]) a.appendChild(document.createTextNode(parts[1])); el.appendChild(a);
        var tg = document.getElementById('readerSrcTag'); if (tg) { tg.textContent = 'المصدر: '; var n2 = document.createElement('bdi'); n2.className = 'w2qN'; n2.setAttribute('data-t', 'Way2Quran'); tg.appendChild(n2); }
        el.appendChild(document.createTextNode(' — بثّ مباشر فقط'));
    }
    function hook() {
        if (typeof resolveAudioUrl !== 'function') return false;
        var _res = window.resolveAudioUrl; window.resolveAudioUrl = async function (num) { if (isW(currentReader)) { var a = await audioFor(currentReader, num); showCredit(currentReader, a.credit); return a.url; } return _res.apply(this, arguments); };
        var _eu = window.ensureAudioUrl; window.ensureAudioUrl = async function (num) { if (isW(currentReader)) { currentReader._resolvedUrls = currentReader._resolvedUrls || {}; if (!currentReader._resolvedUrls[num]) currentReader._resolvedUrls[num] = await window.resolveAudioUrl(num); return currentReader._resolvedUrls[num]; } return _eu.apply(this, arguments); };
        var _au = window.audioUrl; window.audioUrl = function (num) { if (isW(currentReader)) return (currentReader._resolvedUrls || {})[num] || ''; return _au.apply(this, arguments); };
        var _efr = window.ensureAudioUrlForReader; window.ensureAudioUrlForReader = async function (r, num) { if (isW(r)) { r._resolvedUrls = r._resolvedUrls || {}; if (!r._resolvedUrls[num]) { var a = await audioFor(r, num); r._resolvedUrls[num] = a.url; } return r._resolvedUrls[num]; } return _efr.apply(this, arguments); };
        var _ds = window.downloadSurah; window.downloadSurah = function (n) { if (isW(currentReader)) { try { window.showToast ? showToast('تلاوات Way2Quran للبثّ المباشر فقط، ولا يُسمح بتحميلها.') : alert('تلاوات Way2Quran للبثّ المباشر فقط، ولا يُسمح بتحميلها.'); } catch (e) { } return; } return _ds.apply(this, arguments); };
        var _rs = window.renderSongs; window.renderSongs = function () { var r = _rs.apply(this, arguments); if (isW(currentReader)) document.querySelectorAll('#songList [onclick*="downloadSurah"]').forEach(function (b) { b.remove(); }); return r; };
        var _or = window.openReader; window.openReader = async function (i) { var rd = RECITERS[i]; if (rd && rd.edition === 'w2q' && rd.w2q.lazy) { try { var d = await detail(rd.w2q.slug), bl = build({ slug: rd.w2q.slug, nameAr: rd.name, nameEn: (rd.search || [])[1], pageUrl: rd.w2q.pageUrl }, d); if (bl.length) { Object.assign(rd, bl[0]); bl.slice(1).forEach(function (x) { RECITERS.push(x); (window.__W2Q = window.__W2Q || []).push(x); }); } else { rd.rewaya = 'غير متاحة حاليًا'; rd.surahList = []; } rd.w2q.lazy = false; } catch (e) { } } var r = await _or.apply(this, arguments); try { showCredit(currentReader); } catch (e) { } return r; };
        return true;
    }
    var n = 0, iv = setInterval(function () { if (hook() || ++n > 60) { clearInterval(iv); if (n <= 60) (window.requestIdleCallback || function (f) { setTimeout(f, 3500); })(function () { setTimeout(boot, 2500); }, { timeout: 9000 }); } }, 250);
})();
