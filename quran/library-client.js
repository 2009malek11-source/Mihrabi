/* يضيف إلى قائمة القرّاء المعتمدين فقط من library/catalog.json (status=approved و rights_verified=true). لا يغيّر المصادر الحالية. */
(function () {
    'use strict';
    var PM = { 'direct-only': 1, 'download-allowed': 1, 'rehost-allowed': 1 };
    function go() {
        fetch('library/catalog.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r : fetch('../library/catalog.json', { cache: 'no-cache' }); }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
            if (!j || !Array.isArray(j.reciters) || typeof RECITERS === 'undefined') return;
            var have = {}; RECITERS.forEach(function (r) { have[r.id] = 1; }); var add = 0;
            j.reciters.forEach(function (c) {
                if (!c || c.status !== 'approved' || c.rights_verified !== true || !PM[c.play_mode] || !(c.name_ar || c.name_en) || have['lib-' + c.id]) return;
                if (!(c.server || c.edition) || !Array.isArray(c.surahs) || !c.surahs.length) return;
                if (c.server && !/^https:\/\/[^\s]+\/$/.test(c.server)) return;
                var r = { id: 'lib-' + c.id, name: c.name_ar || c.name_en, rewaya: c.rewaya || '', surahList: c.surahs.slice(), search: [c.name_en || ''], srcName: String(c.source || '').slice(0, 60) };
                if (c.server) { r.edition = 'mp3quran'; r.server = c.server; } else { r.edition = c.edition; }
                RECITERS.push(r); add++;
            });
            if (add) { try { loadReciterCards((document.getElementById('readerSearch') || {}).value || ''); } catch (e) { } }
        }).catch(function () { });
    }
    (window.requestIdleCallback || function (f) { setTimeout(f, 3000); })(function () { setTimeout(go, 2000); }, { timeout: 9000 });
})();
