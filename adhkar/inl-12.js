
(function () {
    'use strict';
    const V56_ADHKAR_URL = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json';
    const V56_ADHKAR_BASE = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master/';
    const V56_ADHKAR_CACHE = 'muslim-adhkar-data-v56';
    let v56AdhkarPromise = null;
    async function v56LoadAdhkar() {
        if (Array.isArray(window._v56AdhkarRows) && window._v56AdhkarRows.length)
            return window._v56AdhkarRows;
        if (v56AdhkarPromise)
            return v56AdhkarPromise;
        v56AdhkarPromise = (async () => {
            try {
                let data = null;
                try {
                    data = JSON.parse(localStorage.getItem(V56_ADHKAR_CACHE) || 'null');
                }
                catch (e) { }
                if (!data) {
                    const c = new AbortController(), tm = setTimeout(() => c.abort(), 15000);
                    try {
                        const r = await fetch(V56_ADHKAR_URL, { cache: 'no-store', signal: c.signal });
                        if (!r.ok)
                            throw Error('HTTP ' + r.status);
                        data = await r.json();
                        try {
                            localStorage.setItem(V56_ADHKAR_CACHE, JSON.stringify(data));
                        }
                        catch (e) { }
                    }
                    finally {
                        clearTimeout(tm);
                    }
                }
                const rows = [];
                for (const g of (Array.isArray(data) ? data : []))
                    for (const z of (g.array || [])) {
                        if (!z?.text)
                            continue;
                        const audio = z.audio ? V56_ADHKAR_BASE + String(z.audio).replace(/^\//, '') : '';
                        rows.push({ id: `v56-${g.id}-${z.id}`, text: String(z.text), count: Number(z.count || 1), category: g.category || 'أذكار وأدعية', source: 'حصن المسلم — تسجيل حمد الدريهم', audio, filename: z.filename || '' });
                    }
                if (!rows.length)
                    throw Error('empty-data');
                window._v56AdhkarRows = rows;
                window._v54AdhkarRows = rows;
                window._v50HubRows = rows;
                return rows;
            }
            catch (e) {
                console.error('V56 adhkar source', e);
                const fall = Array.isArray(window._v50HubRows) && window._v50HubRows.length ? window._v50HubRows : (Array.isArray(window._v54AdhkarRows) ? window._v54AdhkarRows : []);
                if (fall.length) {
                    window._v56AdhkarRows = fall;
                    return fall;
                }
                return [];
            }
            finally {
                v56AdhkarPromise = null;
            }
        })();
        return v56AdhkarPromise;
    }
    function v56AdhkarNorm(x) { return String(x || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim(); }
    window.initAdhkarHub = async function () {
        const list = document.getElementById('adhkarHubList'), cat = document.getElementById('adhkarHubCategories'), search = document.getElementById('adhkarHubSearch');
        if (!list || !cat)
            return;
        list.innerHTML = '<div class="card">⏳ جارٍ تحميل الأذكار والتسجيلات الصوتية البشرية…</div>';
        const rows = await v56LoadAdhkar();
        if (!rows.length) {
            list.innerHTML = '<div class="notice">تعذر تحميل الأذكار الآن. افتح القسم مع اتصال بالإنترنت ثم أعد المحاولة.</div>';
            return;
        }
        const cats = ['الكل', ...new Set(rows.map(r => r.category))];
        cat.innerHTML = cats.map((c, i) => `<button type="button" class="sourceChip ${i === 0 ? 'active' : ''}" data-cat="${xSafe(c)}">${xSafe(c)}</button>`).join('');
        const render = (filter = 'الكل') => {
            const q = v56AdhkarNorm(search?.value || '');
            const all = rows.filter(r => (filter === 'الكل' || r.category === filter) && (!q || MSH(v56AdhkarNorm(r.text),q) || MSH(v56AdhkarNorm(r.category),q))).slice(0, 60);
            list.innerHTML = all.length ? all.map(r => {
                const fav = typeof hubFav === 'function' && hubFav(r), loaded = localStorage.getItem('muslimHumanAudio:' + r.audio) === '1';
                return `<div class="v50HubRow" data-id="${xSafe(r.id)}"><div class="v50HubTop"><div><div class="v50HubText">${xSafe(r.text)}</div><p class="mini">${xSafe(r.category)} • ${r.count} مرات</p><span class="v50Badge">🎙️ تسجيل بشري: حمد الدريهم</span></div><button type="button" class="favBtn ${fav ? 'active' : ''}" onclick="event.stopPropagation();toggleV50HubFav(${JSON.stringify(r.id)})">${fav ? '★' : '☆'}</button></div><div class="v50Audio"><audio controls preload="none" data-human-audio="${xSafe(r.audio)}" src="${xSafe(r.audio)}"></audio><div class="v50Actions"><button type="button" class="primary" onclick="playV50HubAudio(${JSON.stringify(r.audio)},${JSON.stringify(r.text)},${JSON.stringify(r.category)})">▶ الاستماع</button></div><div class="mediaDownloadBar"><div class="mediaDlIcon">⬇️</div><div class="mediaDlText"><b>${loaded ? 'تم حفظ التسجيل' : 'تحميل التسجيل'}</b><small>${loaded ? 'محفوظ على هذا الجهاز ويمكن تشغيله لاحقًا' : 'تسجيل بشري • للاستماع دون إنترنت'}</small></div><button type="button" class="${loaded ? 'downloaded' : ''}" onclick="cacheV50HubAudio(${JSON.stringify(r.audio)},this)">${loaded ? '✓ محفوظ' : '⬇ تحميل'}</button></div></div></div>`;
            }).join('') : '<div class="card">لا توجد نتائج.</div>';
            list.querySelectorAll('audio[data-human-audio]').forEach(a => { if (typeof useCachedHumanAudio === 'function')
                useCachedHumanAudio(a.dataset.humanAudio, a); });
        };
        cat.querySelectorAll('.sourceChip').forEach(b => b.onclick = () => { cat.querySelectorAll('.sourceChip').forEach(x => x.classList.remove('active')); b.classList.add('active'); render(b.dataset.cat); });
        if (search)
            search.oninput = () => render(cat.querySelector('.active')?.dataset.cat || 'الكل');
        render('الكل');
    };
    const V56_RUQYAH_PLAYLIST = [
        ['الفاتحة 1-7', 'https://everyayah.com/data/Alafasy_128kbps/001001.mp3'],
        ['البقرة 255 — آية الكرسي', 'https://everyayah.com/data/Alafasy_128kbps/002255.mp3'],
        ['البقرة 285', 'https://everyayah.com/data/Alafasy_128kbps/002285.mp3'], ['البقرة 286', 'https://everyayah.com/data/Alafasy_128kbps/002286.mp3'],
        ['البقرة 102', 'https://everyayah.com/data/Alafasy_128kbps/002102.mp3'],
        ['الأعراف 117', 'https://everyayah.com/data/Alafasy_128kbps/007117.mp3'], ['الأعراف 118', 'https://everyayah.com/data/Alafasy_128kbps/007118.mp3'], ['الأعراف 119', 'https://everyayah.com/data/Alafasy_128kbps/007119.mp3'], ['الأعراف 120', 'https://everyayah.com/data/Alafasy_128kbps/007120.mp3'], ['الأعراف 121', 'https://everyayah.com/data/Alafasy_128kbps/007121.mp3'], ['الأعراف 122', 'https://everyayah.com/data/Alafasy_128kbps/007122.mp3'],
        ['يونس 81', 'https://everyayah.com/data/Alafasy_128kbps/010081.mp3'], ['يونس 82', 'https://everyayah.com/data/Alafasy_128kbps/010082.mp3'],
        ['طه 68', 'https://everyayah.com/data/Alafasy_128kbps/020068.mp3'], ['طه 69', 'https://everyayah.com/data/Alafasy_128kbps/020069.mp3'], ['طه 70', 'https://everyayah.com/data/Alafasy_128kbps/020070.mp3'],
        ['المؤمنون 115', 'https://everyayah.com/data/Alafasy_128kbps/023115.mp3'], ['المؤمنون 116', 'https://everyayah.com/data/Alafasy_128kbps/023116.mp3'], ['المؤمنون 117', 'https://everyayah.com/data/Alafasy_128kbps/023117.mp3'], ['المؤمنون 118', 'https://everyayah.com/data/Alafasy_128kbps/023118.mp3'],
        ['الصافات 1', 'https://everyayah.com/data/Alafasy_128kbps/037001.mp3'], ['الصافات 2', 'https://everyayah.com/data/Alafasy_128kbps/037002.mp3'], ['الصافات 3', 'https://everyayah.com/data/Alafasy_128kbps/037003.mp3'], ['الصافات 4', 'https://everyayah.com/data/Alafasy_128kbps/037004.mp3'], ['الصافات 5', 'https://everyayah.com/data/Alafasy_128kbps/037005.mp3'], ['الصافات 6', 'https://everyayah.com/data/Alafasy_128kbps/037006.mp3'], ['الصافات 7', 'https://everyayah.com/data/Alafasy_128kbps/037007.mp3'], ['الصافات 8', 'https://everyayah.com/data/Alafasy_128kbps/037008.mp3'], ['الصافات 9', 'https://everyayah.com/data/Alafasy_128kbps/037009.mp3'], ['الصافات 10', 'https://everyayah.com/data/Alafasy_128kbps/037010.mp3'],
        ['الحشر 21', 'https://everyayah.com/data/Alafasy_128kbps/059021.mp3'], ['الحشر 22', 'https://everyayah.com/data/Alafasy_128kbps/059022.mp3'], ['الحشر 23', 'https://everyayah.com/data/Alafasy_128kbps/059023.mp3'], ['الحشر 24', 'https://everyayah.com/data/Alafasy_128kbps/059024.mp3'],
        ['الإخلاص', 'https://everyayah.com/data/Alafasy_128kbps/112001.mp3'], ['الفلق', 'https://everyayah.com/data/Alafasy_128kbps/113001.mp3'], ['الناس', 'https://everyayah.com/data/Alafasy_128kbps/114001.mp3']
    ];
    const v56RuqyahReader = { name: 'الرقية الشرعية الكاملة — القرآن الكريم بصوت مشاري راشد العفاسي', desc: 'ترتيب متكامل من آيات القرآن المستخدمة في الرقية الشرعية، تشغيل متواصل مع تحميل ومؤشر تقدم.', source: 'تلاوة بشرية من ملفات القرآن', playlist: V56_RUQYAH_PLAYLIST.map(x => [x[0], x[1], 'single']) };
    window.RUQYAH_READERS = [v56RuqyahReader];
    window.openRuqyah = async function (i = 0) {
        const r = window.RUQYAH_READERS[i];
        if (!r)
            return;
        const box = document.getElementById('ruqyahPlayer');
        if (!box)
            return;
        const saved = r.playlist.filter(a => localStorage.getItem('muslimHumanAudio:' + a[1]) === '1').length;
        box.style.display = 'block';
        box.innerHTML = `<div class="detailHero"><h3>🕋 ${xSafe(r.name)}</h3><p class="mini">رقية شرعية مرتبة من آيات القرآن الكريم. التشغيل متواصل من أول القائمة إلى آخرها.</p><div class="notice">هذه ليست تسجيلًا واحدًا من يوتيوب؛ بل تجميع من تلاوات القرآن نفسها حتى تبقى الملفات واضحة وقابلة للتحميل داخل التطبيق.</div><div class="mediaDownloadBar"><div class="mediaDlIcon">🕋</div><div class="mediaDlText"><b>تنزيل الرقية كاملة</b><small id="v56RuqyahCount">${saved} من ${r.playlist.length} مقطعًا محفوظًا</small></div><button type="button" onclick="downloadRuqyahAll(0)">⬇ تحميل الكل</button></div><div id="v56RuqyahProgress" class="ruqyahProgressWrap" style="display:none"><div class="ruqyahProgressTrack"><div id="v56RuqyahFill" class="ruqyahProgressFill"></div></div><div class="ruqyahProgressText"><span id="v56RuqyahProgressText">0%</span><span id="v56RuqyahFileText">0 / ${r.playlist.length}</span></div></div><div id="ruqyahTracks" class="audioRow"></div></div>`;
        const list = document.getElementById('ruqyahTracks');
        list.innerHTML = r.playlist.map(a => { const u = a[1], loaded = localStorage.getItem('muslimHumanAudio:' + u) === '1'; return `<div class="card ruqyahAudioItem" data-audio-url="${xSafe(u)}" style="margin:6px 0"><b>${xSafe(a[0])}</b><div class="mini">🎙️ تلاوة بشرية — مشاري راشد العفاسي</div><audio controls preload="none" data-human-audio="${xSafe(u)}" src="${xSafe(u)}"></audio><div class="mediaDownloadBar"><div class="mediaDlIcon">⬇️</div><div class="mediaDlText"><b>${loaded ? 'تم حفظ التسجيل' : 'تحميل التسجيل'}</b><small>${loaded ? 'محفوظ على هذا الجهاز' : 'يمكن تشغيله دون إنترنت بعد الحفظ'}</small></div><button type="button" class="${loaded ? 'downloaded' : ''}" onclick="cacheRuqyahAudio(${JSON.stringify(u)},this)">${loaded ? '✓ محفوظ' : '⬇ تحميل'}</button></div></div>`; }).join('');
        list.querySelectorAll('audio[data-human-audio]').forEach(a => typeof useCachedHumanAudio === 'function' && useCachedHumanAudio(a.dataset.humanAudio, a));
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    window.downloadRuqyahAll = async function (i = 0) {
        const r = window.RUQYAH_READERS[i];
        if (!r)
            return;
        const wrap = document.getElementById('v56RuqyahProgress');
        if (wrap)
            wrap.style.display = 'block';
        let done = 0, totalBytes = 0, loadedBytes = 0;
        for (const a of r.playlist) {
            try {
                const res = await fetch(a[1], { mode: 'cors', cache: 'no-store' });
                if (!res.ok)
                    throw Error(res.status);
                const total = Number(res.headers.get('Content-Length')) || 0;
                let blob;
                if (res.body && res.body.getReader) {
                    const reader = res.body.getReader(), chunks = [];
                    let n;
                    while (!(n = await reader.read()).done) {
                        chunks.push(n.value);
                        loadedBytes += n.value.byteLength;
                        const percent = totalBytes + total ? Math.min(99, Math.round((loadedBytes / (totalBytes + total)) * 100)) : Math.round(done / r.playlist.length * 100);
                        const fill = document.getElementById('v56RuqyahFill'), pt = document.getElementById('v56RuqyahProgressText');
                        if (fill)
                            fill.style.width = percent + '%';
                        if (pt)
                            pt.textContent = percent + '%';
                    }
                    blob = new Blob(chunks, { type: res.headers.get('Content-Type') || 'audio/mpeg' });
                }
                else
                    blob = await res.blob();
                await (await caches.open(window._humanAudioCacheName || 'muslim-human-audio-v41')).put(a[1], new Response(blob));
                localStorage.setItem('muslimHumanAudio:' + a[1], '1');
                done++;
                totalBytes += total;
                const ft = document.getElementById('v56RuqyahFileText');
                if (ft)
                    ft.textContent = `${done} / ${r.playlist.length}`;
                const ct = document.getElementById('v56RuqyahCount');
                if (ct)
                    ct.textContent = `${done} من ${r.playlist.length} مقطعًا محفوظًا`;
                const fill = document.getElementById('v56RuqyahFill');
                if (fill)
                    fill.style.width = Math.round(done / r.playlist.length * 100) + '%';
                const pt = document.getElementById('v56RuqyahProgressText');
                if (pt)
                    pt.textContent = Math.round(done / r.playlist.length * 100) + '%';
            }
            catch (e) {
                console.warn('V56 ruqyah download', a[0], e);
            }
        }
        const pt = document.getElementById('v56RuqyahProgressText');
        if (pt)
            pt.textContent = `اكتمل ${done} من ${r.playlist.length}`;
        await openRuqyah(i);
    };
    const oldDailyFinal = window.renderDaily;
    window.renderDaily = function () {
        try {
            oldDailyFinal();
        }
        catch (e) {
            console.error(e);
        }
        const box = document.getElementById('dailyList');
        if (!box || new Date().getDay() !== 5)
            return;
        const cards = box.querySelectorAll('.dailyCard');
        for (const card of cards) {
            const title = card.querySelector('h3')?.textContent || '';
            if (title.includes('سورة الكهف')) {
                const primary = card.querySelector('button.primary');
                if (primary) {
                    primary.textContent = '📖 فتح القراءة';
                    primary.setAttribute('onclick', "show('quran')");
                }
                let actions = card.querySelector('.dailyActions');
                if (!actions) {
                    actions = document.createElement('div');
                    actions.className = 'dailyActions';
                    card.appendChild(actions);
                }
                actions.innerHTML = `<button type="button" onclick="show('readers')">🎧 الاستماع</button>`;
            }
        }
    };
})();
