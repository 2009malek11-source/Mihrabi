
(() => {
    const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const D = window.V75_D || window.D65 || [['ما الذكر عند الركوب؟', ['سبحان الذي سخر لنا هذا', 'الحمد للطعام', 'تصبحون على خير'], 0]];
    const Q = window.V75_Q || window.Q65 || [['ما دعاء طلب العلم؟', ['رب زدني علمًا', 'رب زدني مالًا', 'رب زدني نومًا'], 0]];
    const P = window.V75_P || window.P65 || [['من بنى السفينة؟', ['نوح عليه السلام', 'موسى عليه السلام', 'يوسف عليه السلام'], 0]];
    function quiz(bank, host, title) { let a = bank.slice().sort(() => Math.random() - .5), i = 0, score = 0, tries = 0; function draw() { if (i >= a.length) {
        host.innerHTML = '<div class="v76card"><h3>🎉 انتهت ' + esc(title) + '</h3><p>النتيجة: ' + score + ' / ' + a.length + '</p><div class="v76grid"><button class="primary v76btn" id="v76again">جولة جديدة</button><button class="v76btn" id="v76back">← العودة</button></div></div>';
        host.querySelector('#v76again').onclick = () => { a = bank.slice().sort(() => Math.random() - .5); i = 0; score = 0; draw(); };
        host.querySelector('#v76back').onclick = () => initChildren();
        return;
    } const q = a[i], right = q[2]; tries = 0; host.innerHTML = '<div class="v76card"><p class="mini">السؤال ' + (i + 1) + ' من ' + a.length + ' • النتيجة ' + score + '</p><h3>' + esc(q[0]) + '</h3><div class="v76grid">' + q[1].map((o, n) => '<button class="v76btn" data-a="' + n + '">' + esc(o) + '</button>').join('') + '</div><p id="v76fb" class="mini">لديك محاولتان</p><button id="v76exit" class="v76btn">← خروج</button></div>'; host.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const n = +b.dataset.a; tries++; if (n === right) {
        b.style.border = '3px solid #198754';
        host.querySelectorAll('[data-a]').forEach(x => x.disabled = true);
        host.querySelector('#v76fb').textContent = 'أحسنت! 🌟';
        score++;
        setTimeout(() => { i++; draw(); }, 650);
    }
    else {
        b.style.border = '3px solid #dc3545';
        b.disabled = true;
        host.querySelector('#v76fb').textContent = tries < 2 ? 'إجابة غير صحيحة، حاول مرة أخرى.' : 'الإجابة الصحيحة: ' + esc(q[1][right]);
        if (tries >= 2) {
            host.querySelectorAll('[data-a]').forEach(x => x.disabled = true);
            setTimeout(() => { i++; draw(); }, 900);
        }
    } }); host.querySelector('#v76exit').onclick = () => initChildren(); } draw(); }
    window.initChildren = function () { const s = document.getElementById('childrenStories'), qbox = document.getElementById('childrenQuiz'); if (s && typeof V61_STORIES !== 'undefined') {
        s.innerHTML = V61_STORIES.map(x => '<div class="card"><b>' + esc(x[0]) + '</b><p class="mini">' + esc(x[2] || '') + '</p><div class="controls"><button class="primary" data-s="' + esc(x[0]) + '">📖 القصة</button><button data-v="' + esc(x[3] || '') + '">🎬 فيديو</button><button data-q="1">🎯 أسئلة القصة</button></div></div>').join('');
        s.querySelectorAll('[data-s]').forEach(b => b.onclick = () => window.showChildStoryV64?.(b.dataset.s));
        s.querySelectorAll('[data-v]').forEach(b => b.onclick = () => window.openChildVideoV64?.(b.dataset.v));
        s.querySelectorAll('[data-q]').forEach(b => b.onclick = () => quiz(P, qbox, 'أسئلة قصص الأنبياء'));
    } if (qbox) {
        qbox.innerHTML = '<div class="v76card"><h3>🎯 مسابقات عالم الأطفال</h3><p class="mini">الأذكار والأدعية خياران داخل عالم الأطفال.</p><div class="v76grid"><button class="primary v76btn" id="v76dh">📿 مسابقة الأذكار</button><button class="v76btn" id="v76du">🤲 مسابقة الأدعية</button></div></div>';
        qbox.querySelector('#v76dh').onclick = () => quiz(D, qbox, 'مسابقة الأذكار');
        qbox.querySelector('#v76du').onclick = () => quiz(Q, qbox, 'مسابقة الأدعية');
    } };
    const H1 = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/by_chapter/the_9_books';
    const H2 = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_chapter/the_9_books';
    const ADHKAR_JSON = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main/adhkar.json';
    const ADHKAR_BASE = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main';
    async function getJ(u) { const c = await caches.open('muslim-hadith-v27'); const h = await c.match(u); if (h)
        return h.json(); const r = await fetch(u, { cache: 'no-store' }); if (!r.ok)
        throw Error(r.status); const j = await r.json(); try {
        await c.put(u, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
    }
    catch (e) { } return j; }
    async function chapter(book, n) { for (const u of [H1 + '/' + book + '/' + n + '.json', H2 + '/' + book + '/' + n + '.json']) {
        try {
            const j = await getJ(u);
            if ((j.hadiths || j.data?.hadiths || []).length)
                return j;
        }
        catch (e) { }
    } throw Error('chapter'); }
    function ht(h) { return h?.arabic?.text || h?.arabic || h?.text || h?.text_ar || ''; }
    function hadithApiUrl(book, id) { return 'https://api.hadith.to/v1/hadith/' + book + '/' + encodeURIComponent(String(id)); }
    async function resolveHadithAudio(book, id) { return ''; }
    function speakHadithAudio(btn) { const a = btn.closest('.v27audio')?.querySelector('audio'); if (!a)
        return; a.play().catch(() => { }); }
    window.v76OpenBook = function (book) { const c = document.getElementById('hadithCollectionChapters'), b = document.getElementById('hadithCollectionHadiths'); show('hadithCollection'); c.style.display = 'block'; b.innerHTML = ''; const n = book === 'bukhari' ? 97 : 56; c.innerHTML = '<div class="v76card"><h3>' + (book === 'bukhari' ? '📗 صحيح البخاري' : '📘 صحيح مسلم') + '</h3><p class="mini">اختر بابًا لعرض جميع أحاديثه.</p><div class="v76grid">' + Array.from({ length: n }, (_, i) => '<button class="v76btn" data-c="' + book + '|' + (i + 1) + '">📖 الباب ' + (i + 1) + '</button>').join('') + '</div></div>'; c.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { let z = x.dataset.c.split('|'); v76OpenChapter(z[0], +z[1]); }); };
    window.v76OpenChapter = async function (book, n) { const c = document.getElementById('hadithCollectionChapters'), b = document.getElementById('hadithCollectionHadiths'); b.innerHTML = '<div class="v76card">⏳ جارٍ فتح الباب…</div>'; try {
        const j = await chapter(book, n), hs = j.hadiths || j.data?.hadiths || [], m = j.metadata || j.data?.metadata || {}, title = m?.arabic?.introduction || m?.arabic?.title || 'الباب ' + n;
        if (!hs.length)
            throw Error();
        c.style.display = 'none';
        b.innerHTML = '<div class="v76card"><button class="primary" id="v76bk">← الأبواب</button><h2>' + esc(title) + '</h2><p class="mini">' + (book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم') + ' • ' + hs.length + ' حديثًا</p></div>' + hs.map((h, i) => { let id = Number(h.id || h.hadithnumber || h.number || h.idInBook || i + 1), t = ht(h); return '<article class="v76card"><b>حديث رقم ' + id + '</b><div class="v76reader">' + esc(t) + '</div></article>'; }).join('');
        b.querySelector('#v76bk').onclick = () => v76OpenBook(book);
        b.querySelectorAll('.v27audio').forEach(box => { const a = box.querySelector('audio'), btn = box.querySelector('[data-play]'), st = box.querySelector('[data-status]'), id = a.dataset.id; resolveHadithAudio(book, id).then(url => { a.src = url; a.load(); st.textContent = 'تسجيل بشري جاهز — اضغط ▶'; }).catch(() => { st.textContent = 'تعذر تجهيز التسجيل من المصدر الآن.'; }); btn.onclick = () => { if (!a.src) {
            st.textContent = 'انتظر لحظة حتى يجهز التسجيل…';
            return;
        } a.play().then(() => st.textContent = '▶ يعمل الآن').catch(() => st.textContent = 'اضغط ▶ داخل المشغل لبدء التسجيل.'); }; a.onended = () => st.textContent = 'انتهى التسجيل'; a.onerror = () => { st.textContent = 'تعذر تشغيل هذا التسجيل من المصدر الحالي.'; }; });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    catch (e) {
        b.innerHTML = '<div class="v76card"><b>تعذر فتح الباب الآن.</b><p class="mini">أعد المحاولة؛ سيُستخدم التخزين المؤقت إذا كان الباب قد فُتح سابقًا.</p><button class="primary v76btn" id="v76retry">🔄 إعادة المحاولة</button></div>';
        b.querySelector('#v76retry').onclick = () => v76OpenChapter(book, n);
    } };
    window.h68OpenBook = window.openHadithCollection = window.v76OpenBook;
    window.h68OpenChapter = window.h69OpenChapter = window.showHadithChapterV62 = window.showHadith65 = window.v72OpenChapter = window.v76OpenChapter;
    let v27AdhkarRows = [];
    function v27AudioUrl(path) { return path ? ADHKAR_BASE + String(path) : ''; }
    async function initAdhkarV27() {
        const list = document.getElementById('adhkarList');
        if (!list)
            return;
        list.innerHTML = '<div class="card">⏳ جارٍ تحميل الأذكار والأدعية…</div>';
        try {
            const r = await fetch(ADHKAR_JSON, { cache: 'no-store' });
            if (!r.ok)
                throw Error(r.status);
            const groups = await r.json();
            v27AdhkarRows = [];
            for (const g of (Array.isArray(groups) ? groups : []))
                for (const z of (g.array || [])) {
                    if (!z.text)
                        continue;
                    const audio = v27AudioUrl(z.audio || g.audio || '');
                    v27AdhkarRows.push({ id: `v27-${g.id || 'g'}-${z.id || Math.random().toString(36).slice(2)}`, category: g.category || 'أذكار وأدعية', text: z.text, count: z.count || 1, audio, source: 'حصن المسلم' });
                }
            if (!v27AdhkarRows.length)
                throw Error('empty');
        }
        catch (e) {
            console.warn('Adhkar remote source unavailable; using embedded fallback', e);
            v27AdhkarRows = [];
            Object.entries(ADHKAR || {}).forEach(([category, items]) => (items || []).forEach((z, i) => v27AdhkarRows.push({ id: `embedded-${category}-${i}`, category, text: z.text, count: z.count || 1, audio: '', source: z.source || 'حصن المسلم' })));
        }
        renderAdhkarV27('');
    }
    window.initAdhkarV27 = initAdhkarV27;
    const adhSearch = document.getElementById('adhkarSearchV27');
    if (adhSearch)
        adhSearch.oninput = () => renderAdhkarV27(adhSearch.value);
    window.findMosques = async function () {
        const st = document.getElementById('mosqueStatus'), list = document.getElementById('mosqueList');
        if (!st || !list)
            return;
        st.textContent = '📍 جارٍ تحديد موقعك…';
        list.innerHTML = '';
        let p = null;
        try {
            p = await new Promise((r, j) => navigator.geolocation.getCurrentPosition(r, j, { enableHighAccuracy: true, timeout: 8000, maximumAge: 120000 }));
        }
        catch (e) {
            try {
                p = await new Promise((r, j) => navigator.geolocation.getCurrentPosition(r, j, { enableHighAccuracy: false, timeout: 4000, maximumAge: 600000 }));
            }
            catch (e2) {
                st.innerHTML = '❌ تعذر تحديد الموقع. فعّل الموقع للموقع ثم اضغط إعادة البحث.<br><button class="primary" onclick="findMosques()">🔄 إعادة المحاولة</button>';
                return;
            }
        }
        const lat = p.coords.latitude, lon = p.coords.longitude;
        const q = `[out:json][timeout:18];(nwr[amenity=place_of_worship][religion=muslim](around:12000,${lat},${lon});nwr[building=mosque](around:12000,${lat},${lon});nwr[place_of_worship=musalla](around:12000,${lat},${lon});nwr[name~"مسجد|جامع|مصلى|mosque|masjid|musalla|mushalla",i](around:12000,${lat},${lon}););out center tags;`;
        const endpoints = ['https://overpass.private.coffee/api/interpreter'];
        async function ask(ep) { const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 6500); try {
            const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q), signal: ctl.signal });
            if (!r.ok)
                throw Error(r.status);
            return await r.json();
        }
        finally {
            clearTimeout(timer);
        } }
        let d = null;
        const answers = await Promise.all(endpoints.map(ask));
        for (const x of answers) {
            if (x?.elements?.length) {
                d = x;
                break;
            }
        }
        const R = 6371000, rad = Math.PI / 180, ds = (a, b) => 2 * R * Math.asin(Math.sqrt(Math.sin((a - lat) * rad / 2) ** 2 + Math.cos(lat * rad) * Math.cos(a * rad) * Math.sin((b - lon) * rad / 2) ** 2));
        const a = [], seen = new Set();
        for (const x of d?.elements || []) {
            let la = x.lat ?? x.center?.lat, lo = x.lon ?? x.center?.lon;
            if (la == null || lo == null)
                continue;
            let k = la.toFixed(5) + ',' + lo.toFixed(5);
            if (seen.has(k))
                continue;
            seen.add(k);
            let t = x.tags || {};
            a.push({ d: ds(+la, +lo), name: t['name:ar'] || t.name || t['name:en'] || 'مسجد', address: [t['addr:street'], t['addr:city']].filter(Boolean).join(' — '), la: +la, lo: +lo });
        }
        a.sort((x, y) => x.d - y.d);
        if (a.length) {
            renderMosqueResults(a, st, list, 12000);
            st.textContent = '📍 تم العثور على ' + a.length + ' مسجدًا قريبًا، مرتبة حسب المسافة.';
        }
        else {
            st.innerHTML = 'لم نجد نتائج من المصدر الأول الآن. أعد البحث وسيجرب التطبيق المصادر الاحتياطية.<br><button class="primary" onclick="findMosques()">🔄 إعادة البحث</button>';
        }
    };
    window.addEventListener('DOMContentLoaded', () => { try {
        initChildren();
    }
    catch (e) { } try {
        renderDaily?.();
    }
    catch (e) { } });
    window.addEventListener('load', () => { try {
        initChildren();
    }
    catch (e) { } });
})();
