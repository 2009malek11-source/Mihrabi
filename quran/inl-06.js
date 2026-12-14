
(function () {
    'use strict';
    function esc(v) { return typeof xSafe === 'function' ? xSafe(v == null ? '' : String(v)) : String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
    function callSafe(fn) { try {
        fn();
    }
    catch (e) {
        console.error(e);
    } }
    window.removeFavorite = function (type, id) {
        try {
            favRemove(type, id);
        }
        catch (e) {
            console.error(e);
            return;
        }
        renderFavorites(type);
        if (type === 'adhkar')
            callSafe(() => window.initAdhkarHub?.());
        if (type === 'ruqyah')
            callSafe(() => window.renderRuqyah?.());
        if (type === 'readers')
            callSafe(() => loadReciterCards?.(document.getElementById('readerSearch')?.value || ''));
        if (type === 'hadiths')
            callSafe(() => renderHadith?.());
        if (type === 'quran')
            callSafe(() => renderSurahs?.(document.getElementById('qsearch')?.value || ''));
    };
    window.openFavoriteAdhkar = function (kind, index) {
        const i = Number(index);
        const z = (ADHKAR?.[kind] || [])[i];
        if (!z)
            return;
        show('adhkarHub');
        setTimeout(() => {
            callSafe(() => initAdhkarHub?.());
            setTimeout(() => {
                const row = document.querySelector(`.v44AdhkarItem[data-kind="${CSS.escape(String(kind))}"][data-index="${i}"]`)
                    || document.querySelector(`.v43HumanAdhkar[data-kind="${CSS.escape(String(kind))}"][data-index="${i}"]`)
                    || document.querySelector(`.humanAdhkarItem[data-kind="${CSS.escape(String(kind))}"][data-index="${i}"]`);
                row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 120);
        }, 80);
    };
    window.openFavoriteRuqyah = function (index) {
        show('ruqyah');
        setTimeout(() => {
            renderRuqyah();
            setTimeout(() => document.getElementById('ruqyahFullCard')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
        }, 80);
    };
    window.renderFavorites = function (type = 'readers') {
        const box = document.getElementById('favoritesList');
        if (!box)
            return;
        const valid = ['readers', 'hadiths', 'adhkar', 'quran', 'daily', 'ruqyah'];
        if (!valid.includes(type))
            type = 'readers';
        document.querySelectorAll('.favCategoryBtn').forEach(b => b.classList.toggle('active', b.dataset.fav === type));
        const x = readFavStore();
        const esc2 = esc;
        const btn = (label, fn, cls = '') => `<button type="button" class="${cls}" data-fav-action="1">${esc2(label)}</button>`;
        let items = [];
        if (type === 'readers') {
            items = x.readers || [];
            box.innerHTML = `<div class="favCategoryCard"><h3>🎙️ المشايخ والقراء</h3>${items.length ? items.map((r, i) => `<div class="favItem"><div class="main"><b>${esc2(r.name || 'قارئ')}</b><small class="mini">${esc2(r.rewaya || '')}</small></div><div class="controls">${btn('فتح', `reader:${i}`, 'primary')}${btn('إزالة', `remove:${JSON.stringify(String(r.id || ''))}`, 'favBtn active')}</div></div>`).join('') : '<div class="favEmpty">لم تضف أي شيخ أو قارئ بعد.</div>'}</div>`;
        }
        else if (type === 'hadiths') {
            items = x.hadiths || [];
            box.innerHTML = `<div class="favCategoryCard"><h3>📜 الأحاديث</h3>${items.length ? items.map((h, i) => `<div class="favItem"><div class="main"><b>${esc2(h.text || 'حديث')}</b><small class="mini">${esc2(h.source || '')} • ${esc2(h.grade || '')}</small></div><div class="controls">${btn('فتح', `hadith:${JSON.stringify(String(h.id || ''))}`, 'primary')}${btn('إزالة', `remove:${JSON.stringify(String(h.id || ''))}`, 'favBtn active')}</div></div>`).join('') : '<div class="favEmpty">لم تضف أي حديث بعد.</div>'}</div>`;
        }
        else if (type === 'adhkar') {
            items = x.adhkar || [];
            box.innerHTML = `<div class="favCategoryCard"><h3>🤲 الأذكار والأدعية</h3>${items.length ? items.map((z, i) => `<div class="favItem"><div class="main"><b>${esc2(z.text || 'ذكر')}</b><small class="mini">${esc2(z.kind || '')} • ${Number(z.count || 1)} مرات • ${esc2(z.source || '')}</small></div><div class="controls">${btn('فتح', `adhkar:${JSON.stringify(String(z.kind || 'صباح'))}:${Number(z.index ?? 0)}`, 'primary')}${btn('إزالة', `remove:${JSON.stringify(String(z.id || ''))}`, 'favBtn active')}</div></div>`).join('') : '<div class="favEmpty">لم تضف أي ذكر بعد.</div>'}</div>`;
        }
        else if (type === 'ruqyah') {
            items = x.ruqyah || [];
            box.innerHTML = `<div class="favCategoryCard"><h3>🕋 الرقية الشرعية</h3>${items.length ? items.map((z, i) => `<div class="favItem"><div class="main"><b>${esc2(z.title || 'الرقية الشرعية')}</b><small class="mini">${esc2(z.source || '')}</small></div><div class="controls">${btn('فتح', `ruqyah:${Number(z.index ?? 0)}`, 'primary')}${btn('إزالة', `remove:${JSON.stringify(String(z.id || ''))}`, 'favBtn active')}</div></div>`).join('') : '<div class="favEmpty">لم تضف أي جزء إلى المفضلة بعد.</div>'}</div>`;
        }
        else if (type === 'daily') {
            const arr = dailyFavs();
            const map = {};
            (DAILY_BASE || []).forEach(z => map[z.id] = z);
            map.morning = { title: 'أذكار الصباح', desc: 'بحسب الوقت' };
            map.evening = { title: 'أذكار المساء', desc: 'بحسب الوقت' };
            map.duha = { title: 'صلاة الضحى', desc: 'بحسب الوقت' };
            map.witr = { title: 'الوتر وقيام الليل', desc: 'بحسب الوقت' };
            map.fast = { title: 'الصيام', desc: 'تذكير بالصيام والسحور' };
            box.innerHTML = `<div class="favCategoryCard"><h3>☀️ أعمال اليوم</h3>${arr.length ? arr.map(id => `<div class="favItem"><div class="main"><b>${esc2(map[id]?.title || id)}</b><small class="mini">${esc2(map[id]?.desc || '')}</small></div><div class="controls">${btn('إزالة', `daily:${JSON.stringify(String(id))}`, 'favBtn active')}</div></div>`).join('') : '<div class="favEmpty">لم تضف أي عمل بعد.</div>'}</div>`;
        }
        else {
            items = x.quran || [];
            box.innerHTML = `<div class="favCategoryCard"><h3>📖 القرآن والسور</h3>${items.length ? items.map((q, i) => `<div class="favItem"><div class="main"><b>${Number(q.number || 0)}. ${esc2(q.name || 'سورة')}</b><small class="mini">${esc2(q.rewaya || '')}</small></div><div class="controls">${btn('فتح', `quran:${Number(q.number || 0)}`, 'primary')}${btn('إزالة', `remove:${JSON.stringify(String(q.id || ''))}`, 'favBtn active')}</div></div>`).join('') : '<div class="favEmpty">لم تضف أي سورة بعد.</div>'}</div>`;
        }
        box.querySelectorAll('[data-fav-action]').forEach(b => b.addEventListener('click', () => {
            const action = b.textContent === 'فتح' ? 'open' : b.textContent === 'إزالة' ? 'remove' : '';
        }));
        const rows = [...box.querySelectorAll('.favItem')];
        rows.forEach((row, ri) => {
            const controls = [...row.querySelectorAll('[data-fav-action]')];
            const getId = () => { const a = items[ri]; return a?.id; };
            if (type === 'readers') {
                controls[0]?.addEventListener('click', () => openFavoriteReader(items[ri]?.id));
                controls[1]?.addEventListener('click', () => removeFavorite('readers', getId()));
            }
            else if (type === 'hadiths') {
                controls[0]?.addEventListener('click', () => openFavoriteHadith(items[ri]?.id));
                controls[1]?.addEventListener('click', () => removeFavorite('hadiths', getId()));
            }
            else if (type === 'adhkar') {
                controls[0]?.addEventListener('click', () => openFavoriteAdhkar(items[ri]?.kind, items[ri]?.index));
                controls[1]?.addEventListener('click', () => removeFavorite('adhkar', getId()));
            }
            else if (type === 'ruqyah') {
                controls[0]?.addEventListener('click', () => openFavoriteRuqyah(items[ri]?.index));
                controls[1]?.addEventListener('click', () => removeFavorite('ruqyah', getId()));
            }
            else if (type === 'daily') {
                const id = dailyFavs()[ri];
                controls[0]?.addEventListener('click', () => toggleDailyFavorite(id));
            }
            else if (type === 'quran') {
                controls[0]?.addEventListener('click', () => openSurahDetail(Number(items[ri]?.number)));
                controls[1]?.addEventListener('click', () => removeFavorite('quran', getId()));
            }
        });
    };
    const V44_AUDIO_BASE = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master';
    let v44AudioMap = null;
    async function v44LoadAudioMap() {
        if (v44AudioMap)
            return v44AudioMap;
        v44AudioMap = {};
        try {
            const r = await fetch('https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json', { cache: 'no-store' });
            if (!r.ok)
                throw new Error('HTTP ' + r.status);
            const data = await r.json();
            for (const g of (Array.isArray(data) ? data : []))
                for (const z of (g.array || []))
                    if (z.text && z.audio)
                        v44AudioMap[String(z.text).trim()] = V44_AUDIO_BASE + z.audio;
        }
        catch (e) {
            console.warn('V44 adhkar audio map', e);
        }
        return v44AudioMap;
    }
    function v44Play(url, name, category) {
        if (typeof showBar === 'function') {
            showBar(url, name, category);
            return;
        }
        const a = document.getElementById('v43AudioElement') || document.querySelector('audio');
        if (a) {
            a.src = url;
            a.play().catch(() => { });
        }
    }
    window.toggleFavAdhkar = function (kind, i) {
        const z = (ADHKAR?.[kind] || [])[Number(i)];
        if (!z)
            return;
        const id = `z-${kind}-${Number(i)}`, x = readFavStore();
        if ((x.adhkar || []).some(a => String(a.id) === id))
            favRemove('adhkar', id);
        else
            favAdd('adhkar', { id, kind, index: Number(i), text: z.text, count: z.count, source: z.source || '' });
        try {
            initAdhkarHub();
        }
        catch (e) { }
        if (document.getElementById('favorites')?.classList.contains('active'))
            renderFavorites('adhkar');
    };
    window.initAdhkarHub = async function () {
        const cat = document.getElementById('adhkarHubCategories'), list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch');
        if (!cat || !list)
            return;
        const map = await v44LoadAudioMap();
        const rows = [];
        for (const [kind, arr] of Object.entries(ADHKAR || {}))
            for (let i = 0; i < (arr || []).length; i++) {
                const z = arr[i];
                rows.push({ kind, index: i, text: z.text, count: z.count, source: z.source || '', audio: map[String(z.text || '').trim()] || '' });
            }
        const cats = ['الكل', ...new Set(rows.map(x => x.kind))];
        cat.innerHTML = cats.map((c, i) => `<button class="sourceChip ${i ? '' : 'active'}" data-v44cat="${esc(c)}">${esc(c)}</button>`).join('');
        const render = (filter = 'الكل') => {
            const q = (search?.value || '').trim();
            const out = rows.filter(z => (filter === 'الكل' || z.kind === filter) && (!q || MSH(z.text,q) || MSH(z.kind,q)));
            list.innerHTML = out.map(z => { const fav = isFavAdhkar(z.kind, z.index); return `<div class="card v44AdhkarItem" data-kind="${esc(z.kind)}" data-index="${z.index}"><div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1"><b>${esc(z.text)}</b><p class="mini">${esc(z.kind)} • ${Number(z.count || 1)} مرات • ${esc(z.source)}</p></div><button type="button" class="favBtn ${fav ? 'active' : ''}" data-v44-fav="1">${fav ? '★' : '☆'}</button></div><div class="controls" style="margin-top:10px"><button type="button" class="primary" data-v44-open="1">فتح</button>${z.audio ? `<button type="button" data-v44-play="1">▶ صوت بشري</button><button type="button" class="downloadBtn" data-v44-download="1">⬇ تحميل</button>` : '<span class="mini">لا يوجد تسجيل مطابق في المصدر</span>'}</div></div>`; }).join('') || '<div class="card">لا توجد نتائج.</div>';
            list.querySelectorAll('[data-v44-fav]').forEach(b => b.onclick = () => { const r = b.closest('.v44AdhkarItem'); toggleFavAdhkar(r.dataset.kind, Number(r.dataset.index)); });
            list.querySelectorAll('[data-v44-open]').forEach(b => b.onclick = () => { const r = b.closest('.v44AdhkarItem'); openFavoriteAdhkar(r.dataset.kind, Number(r.dataset.index)); });
            list.querySelectorAll('[data-v44-play]').forEach(b => b.onclick = () => { const r = b.closest('.v44AdhkarItem'), u = map[rows.find(x => x.kind === r.dataset.kind && x.index === Number(r.dataset.index))?.text?.trim()]; if (u)
                v44Play(u, r.querySelector('b')?.textContent, r.dataset.kind); });
            list.querySelectorAll('[data-v44-download]').forEach(b => b.onclick = async () => { const r = b.closest('.v44AdhkarItem'), z = rows.find(x => x.kind === r.dataset.kind && x.index === Number(r.dataset.index)); if (!z?.audio)
                return; b.disabled = true; b.textContent = '⏳ جاري التحميل'; try {
                const c = await caches.open('muslim-human-audio-v44'), res = await fetch(z.audio, { cache: 'no-store' });
                if (!res.ok)
                    throw new Error(res.status);
                await c.put(z.audio, res.clone());
                b.textContent = '✓ تم التحميل';
            }
            catch (e) {
                b.disabled = false;
                b.textContent = '⬇ تحميل';
                alert('تعذر تحميل التسجيل. تحقق من الإنترنت وحاول مرة أخرى.');
            } });
        };
        cat.querySelectorAll('[data-v44cat]').forEach(b => b.onclick = () => { cat.querySelectorAll('[data-v44cat]').forEach(x => x.classList.remove('active')); b.classList.add('active'); render(b.dataset.v44cat); });
        if (search && !search.dataset.v44Bound) {
            search.dataset.v44Bound = '1';
            search.oninput = () => render(cat.querySelector('.active')?.dataset.v44cat || 'الكل');
        }
        render('الكل');
    };
    const V44_RUQYAH = [
        ['الفاتحة', 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/1.mp3'],
        ['آية الكرسي — البقرة 255', 'https://everyayah.com/data/Alafasy_128kbps/002255.mp3'],
        ['البقرة 102', 'https://everyayah.com/data/Alafasy_128kbps/002102.mp3'],
        ['الأعراف 117–122', 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/7.mp3'],
        ['يونس 81–82', 'https://everyayah.com/data/Alafasy_128kbps/010081.mp3'],
        ['طه 68–70', 'https://everyayah.com/data/Alafasy_128kbps/020068.mp3'],
        ['آخر آيتين من البقرة', 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/2.mp3'],
        ['الإخلاص', 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/112.mp3'],
        ['الفلق', 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/113.mp3'],
        ['الناس', 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/114.mp3']
    ];
    let v44RIndex = 0, v44RPlaying = false;
    window.renderRuqyah = function () {
        const box = document.getElementById('ruqyahList'), txt = document.getElementById('ruqyahTexts');
        if (!box)
            return;
        box.innerHTML = `<div id="ruqyahFullCard" class="card" style="grid-column:1/-1"><h3>🕋 الرقية الشرعية كاملة — بصوت بشري واحد</h3><p class="mini">تشغيل متواصل بصوت الشيخ مشاري راشد العفاسي. لن تحتاج إلى فتح الفاتحة ثم الآية التي بعدها يدويًا؛ يبدأ من أول الرقية وينتقل تلقائيًا حتى النهاية.</p><div class="controls"><button type="button" class="primary" id="v44RStart">▶ تشغيل الرقية كاملة</button><button type="button" id="v44RStop">⏹ إيقاف</button><button type="button" class="downloadBtn" id="v44RDownload">⬇ تحميل المقاطع للاستماع دون إنترنت</button></div><div id="v44RStatus" class="notice" style="margin-top:10px">الرقية جاهزة للتشغيل.</div></div>`;
        box.innerHTML += V44_RUQYAH.map((a, i) => `<div class="card"><b>🎙️ ${esc(a[0])}</b><p class="mini">مشاري راشد العفاسي — تسجيل بشري</p><audio controls preload="none" src="${esc(a[1])}"></audio></div>`).join('');
        txt && (txt.innerHTML = '<div class="notice">هذه قائمة الرقية المستخدمة للتشغيل المتواصل. لا نستخدم صوتًا آليًا.</div>');
        document.getElementById('v44RStart').onclick = () => v44StartRuqyah();
        document.getElementById('v44RStop').onclick = () => v44StopRuqyah();
        document.getElementById('v44RDownload').onclick = () => v44DownloadRuqyah();
    };
    function v44StartRuqyah() { v44RIndex = 0; v44RPlaying = true; v44PlayCurrent(); }
    function v44PlayCurrent() { const a = V44_RUQYAH[v44RIndex]; if (!a)
        return v44StopRuqyah(); const status = document.getElementById('v44RStatus'); if (status)
        status.textContent = `▶ الآن: ${a[0]} — وسيكمل تلقائيًا حتى نهاية الرقية.`; if (typeof showBar === 'function') {
        showBar(a[1], a[0], 'الرقية الشرعية • مشاري العفاسي');
        const el = document.getElementById('v43AudioElement');
        if (el) {
            el.onended = () => { if (!v44RPlaying)
                return; v44RIndex++; if (v44RIndex < V44_RUQYAH.length)
                v44PlayCurrent();
            else
                v44StopRuqyah(); };
        }
    }
    else {
        const el = document.querySelector('#ruqyah audio');
        if (el) {
            el.src = a[1];
            el.play().catch(() => { });
            el.onended = () => { v44RIndex++; v44PlayCurrent(); };
        }
    } }
    function v44StopRuqyah() { v44RPlaying = false; const el = document.getElementById('v43AudioElement'); if (el) {
        el.onended = null;
        el.pause();
    } const s = document.getElementById('v44RStatus'); if (s)
        s.textContent = '⏹ تم إيقاف الرقية.'; }
    async function v44DownloadRuqyah() { let ok = 0; const c = await caches.open('muslim-human-audio-v44'); for (const a of V44_RUQYAH) {
        try {
            const r = await fetch(a[1], { cache: 'no-store' });
            if (r.ok) {
                await c.put(a[1], r.clone());
                ok++;
            }
        }
        catch (e) { }
    } const s = document.getElementById('v44RStatus'); if (s)
        s.textContent = `✓ تم حفظ ${ok} من ${V44_RUQYAH.length} مقاطع. ويمكن تشغيلها لاحقًا من التطبيق إذا كانت المتصفحات تسمح بالتخزين المحلي.`; }
    let v44MosqueRun = 0;
    function v44Distance(a, b, c, d) { const R = 6371, rad = Math.PI / 180, da = (c - a) * rad, db = (d - b) * rad; const q = Math.sin(da / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(db / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(q)); }
    function v44Women(t) { const s = Object.values(t || {}).join(' ').toLowerCase(); return ['yes', 'designated', 'only', 'women', 'female', 'نساء', 'للنساء', 'مصلى نساء', 'نساء فقط'].some(x => s.includes(x)); }
    async function v44Overpass(query, ms = 12000) { const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), ms); try {
        const endpoints = ['https://overpass.private.coffee/api/interpreter'];
        const req = ep => fetch(ep + '?data=' + encodeURIComponent(query), { signal: ctrl.signal, cache: 'no-store' }).then(r => { if (!r.ok)
            throw new Error('HTTP ' + r.status); return r.json(); });
        const results = await Promise.allSettled(endpoints.map(req));
        const merged = [], seen = new Set();
        for (const r of results) {
            if (r.status !== 'fulfilled')
                continue;
            for (const e of (r.value?.elements || [])) {
                const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon, key = (la != null && lo != null) ? `${e.type}:${e.id}:${Number(la).toFixed(6)},${Number(lo).toFixed(6)}` : `${e.type}:${e.id}`;
                if (!seen.has(key)) {
                    seen.add(key);
                    merged.push(e);
                }
            }
        }
        return merged;
    }
    finally {
        clearTimeout(timer);
    } }
    window.findMosques = async function () {
        const st = document.getElementById('mosqueStatus'), list = document.getElementById('mosqueList');
        if (!st || !list)
            return;
        const loc = getSelectedLocation();
        if (!loc) {
            st.textContent = '📍 حدد موقعك أولًا.';
            return;
        }
        const run = ++v44MosqueRun;
        list.innerHTML = '';
        let all = [];
        const seen = new Set();
        const radii = [500, 1000, 3000, 7000, 15000];
        const appendResults = () => {
            all.sort((a, b) => a.d - b.d);
            const shown = all.slice(0, 100);
            list.innerHTML = shown.length ? shown.map(x => `<div class="mosqueItem"><div style="flex:1"><b>${x.isMusalla ? '🤲' : '🕌'} ${xSafe(x.name)}</b><div class="mini">${x.d < 1 ? (x.d * 1000).toFixed(0) + ' متر' : x.d.toFixed(2) + ' كم'} تقريبًا</div><div class="mini" style="margin-top:3px;color:var(--green)">✓ تم العثور عليه</div></div><div class="controls" style="margin:0"><button type="button" onclick="window.open('https://www.google.com/maps/search/?api=1&query=${x.la},${x.lo}','_blank')">📍 مكان المسجد</button><button type="button" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}','_blank')">🧭 الاتجاهات</button></div></div>`).join('') : '<div class="card mini">لم نجد نتائج في هذا النطاق حتى الآن… وسنواصل البحث.</div>';
        };
        for (const radius of radii) {
            if (run !== v44MosqueRun)
                return;
            st.textContent = `⏳ أبحث حتى ${radius / 1000} كم… إذا وجدت مسجدًا سأعرضه فورًا ثم أواصل البحث.`;
            const { lat, lon } = loc;
            const q = `[out:json][timeout:20];(nwr[amenity=place_of_worship][religion=muslim](around:${radius},${lat},${lon});nwr[building=mosque](around:${radius},${lat},${lon});nwr[place_of_worship=musalla](around:${radius},${lat},${lon});nwr[name~"مسجد|جامع|مصلى|mosque|masjid|musalla|mushalla",i](around:${radius},${lat},${lon}););out center tags;`;
            let els = [];
            try {
                els = await v44Overpass(q);
            }
            catch (e) {
                console.warn(e);
            }
            let added = 0;
            for (const e of els) {
                const t = e.tags || {}, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
                if (la == null || lo == null)
                    continue;
                const isMusalla = String(t.place_of_worship || '').toLowerCase() === 'musalla' || /مصلى|musalla|mushalla/i.test(String(t.name || ''));
                if (selectedMosqueType === 'women' && !v44Women(t) && !isMusalla)
                    continue;
                const key = `${Number(la).toFixed(5)},${Number(lo).toFixed(5)}`;
                if (seen.has(key))
                    continue;
                seen.add(key);
                all.push({ d: v44Distance(loc.lat, loc.lon, la, lo), name: t.name_ar || t['name:ar'] || t.name || (isMusalla ? 'مصلى' : 'مسجد'), la, lo, isMusalla });
                added++;
            }
            appendResults();
            st.textContent = all.length ? `✓ وجدت ${added ? added + ' أماكن جديدة، ' : ''}${all.length} مكانًا حتى ${radius / 1000} كم — وسأكمل البحث.` : `لم أجد مسجدًا في نطاق ${radius / 1000} كم — سأوسع البحث.`;
        }
        appendResults();
        st.textContent = all.length ? `✓ اكتمل البحث. تم العثور على ${all.length} مكانًا، والقائمة مرتبة من الأقرب إلى الأبعد.` : 'لم يتم العثور على أماكن مسجلة في المصادر المتاحة حاليًا. جرّب تحديث الموقع.';
    };
    async function v44GlobalAyahIndex(surah, ayah) {
        const r = await fetch('https://api.alquran.cloud/v1/surah', { cache: 'no-store' });
        if (!r.ok)
            throw new Error('surah_metadata');
        const j = await r.json();
        const arr = j.data || [];
        let total = 0;
        for (let i = 0; i < surah - 1; i++)
            total += Number(arr[i]?.numberOfAyahs || 0);
        return total + ayah;
    }
    window.startAyahRepeat = async function () {
        stopAyahRepeat(true);
        const surah = Number(document.getElementById('repeatSurah').value), from = Number(document.getElementById('repeatFrom').value), to = Number(document.getElementById('repeatTo').value), ri = Number(document.getElementById('repeatReciter').value), r = RECITERS[ri], status = document.getElementById('repeatAyahStatus');
        if (!r || from < 1 || to < from) {
            status.textContent = 'اختر نطاقًا صحيحًا.';
            return;
        }
        status.textContent = '⏳ تجهيز الآيات بدون قصّ أو قفز داخل التسجيل…';
        try {
            const edition = ayahEditionForReader(r);
            if (edition) {
                const urls = [];
                const offsets = Array.isArray(SURAH_AYAH_OFFSETS) ? SURAH_AYAH_OFFSETS : null;
                for (let a = from; a <= to; a++) {
                    const global = offsets ? Number(offsets[surah - 1] || 0) + a : await v44GlobalAyahIndex(surah, a);
                    urls.push(`https://cdn.islamic.network/quran/audio/128/${edition}/${global}.mp3`);
                }
                const player = new Audio();
                player.preload = 'auto';
                repeatAyahState = { mode: 'dedicated-ayah', surah, from, to, index: 0, urls, reader: r, player, stopped: false };
                window._ayahRepeatPlayer = player;
                const playIndex = async () => {
                    const st = repeatAyahState;
                    if (!st || st.stopped)
                        return;
                    const url = st.urls[st.index];
                    player.pause();
                    player.src = url;
                    player.load();
                    try {
                        await player.play();
                        status.textContent = `🔁 يكرر الآيات ${from}–${to} من ${S[surah - 1]} بصوت ${r.name} — الآية ${from + st.index}`;
                    }
                    catch (e) {
                        status.textContent = 'اضغط تشغيل مرة أخرى للسماح بالتشغيل الصوتي.';
                        return;
                    }
                };
                player.onended = () => { const st = repeatAyahState; if (!st || st.stopped)
                    return; st.index = (st.index + 1) % st.urls.length; playIndex().catch(() => { }); };
                player.onerror = () => { const st = repeatAyahState; if (!st || st.stopped)
                    return; status.textContent = 'تعذر تحميل إحدى الآيات؛ سيتم تجاوزها.'; st.index = (st.index + 1) % st.urls.length; setTimeout(() => playIndex().catch(() => { }), 80); };
                await playIndex();
                return;
            }
            const j = await fetch(`https://www.mp3quran.net/api/v3/ayat_timing?surah=${surah}&read=${encodeURIComponent(r.mp3Id || r.id)}`);
            if (!j.ok)
                throw new Error('timing');
            const timings = (await j.json()).filter(x => Number(x.ayah) >= from && Number(x.ayah) <= to);
            if (timings.length !== to - from + 1)
                throw new Error('range');
            const url = await ensureAudioUrlForReader(r, surah);
            const player = new Audio(url);
            player.preload = 'auto';
            repeatAyahState = { mode: 'dedicated-timing', surah, from, to, index: 0, timings, reader: r, player, stopped: false };
            window._ayahRepeatPlayer = player;
            const playTiming = async () => { const st = repeatAyahState; if (!st || st.stopped)
                return; player.currentTime = Number(st.timings[st.index].start_time) / 1000; try {
                await player.play();
                status.textContent = `🔁 يكرر الآيات ${from}–${to} من S${surah} بصوت ${r.name} — الآية ${from + st.index}`;
            }
            catch (e) { } };
            player.ontimeupdate = () => { const st = repeatAyahState; if (!st || st.stopped)
                return; const cur = st.timings[st.index]; if (player.currentTime * 1000 >= Number(cur.end_time) - 40) {
                st.index = (st.index + 1) % st.timings.length;
                playTiming().catch(() => { });
            } };
            await playTiming();
        }
        catch (e) {
            status.textContent = '❌ تعذر تشغيل النطاق. اختر قارئًا آخر أو حاول مرة أخرى.' + iosOldNote();
            console.error(e);
        }
    };
    window.stopAyahRepeat = window.stopAyahRepeat || function (silent = false) { };
    const _oldStopAyahRepeat = stopAyahRepeat;
    stopAyahRepeat = function (silent = false) { try {
        if (window._ayahRepeatPlayer) {
            window._ayahRepeatPlayer.pause();
            window._ayahRepeatPlayer.removeAttribute('src');
            window._ayahRepeatPlayer.load();
            window._ayahRepeatPlayer.onended = null;
            window._ayahRepeatPlayer.ontimeupdate = null;
            window._ayahRepeatPlayer.onerror = null;
            window._ayahRepeatPlayer = null;
        }
    }
    catch (e) { } ; repeatAyahState = null; if (!silent) {
        const el = document.getElementById('repeatAyahStatus');
        if (el)
            el.textContent = '⏹ تم إيقاف التكرار.';
    } try {
        _oldStopAyahRepeat(silent);
    }
    catch (e) { } };
    function v44AddSettings() { const s = document.querySelector('#settings .section')?.parentElement || document.getElementById('settings'); if (!s || document.getElementById('v44SettingsCard'))
        return; const card = document.createElement('div'); card.id = 'v44SettingsCard'; card.className = 'card'; card.style.marginTop = '12px'; card.innerHTML = `<h3>🛠️ أدوات التطبيق</h3><div class="controls"><button type="button" onclick="v44ClearAudioCache()">🗑️ مسح الأصوات المحمّلة</button><button type="button" onclick="v44TestInternet()">🌐 اختبار الاتصال</button></div><div id="v44SettingStatus" class="mini" style="margin-top:8px"></div>`; s.appendChild(card); }
    window.v44ClearAudioCache = async function () { try {
        await caches.delete('muslim-human-audio-v44');
        await caches.delete('muslim-human-audio-v43');
        localStorage.removeItem('muslimHumanAudio');
        document.getElementById('v44SettingStatus').textContent = '✓ تم مسح الأصوات المحلية.';
    }
    catch (e) {
        document.getElementById('v44SettingStatus').textContent = 'تعذر المسح.';
    } };
    window.v44TestInternet = async function () { const el = document.getElementById('v44SettingStatus'); try {
        await fetch('https://api.alquran.cloud/v1/surah/1/quran-uthmani', { cache: 'no-store' });
        el.textContent = '✓ الإنترنت يعمل.';
    }
    catch (e) {
        el.textContent = '✗ لا يوجد اتصال بالخدمة الآن.';
    } };
    const oldShow2 = window.show;
    window.show = function (id) { oldShow2(id); if (id === 'settings')
        setTimeout(v44AddSettings, 50); if (id === 'adhkarHub')
        setTimeout(() => initAdhkarHub(), 80); if (id === 'ruqyah')
        setTimeout(() => renderRuqyah(), 80); };
    document.addEventListener('DOMContentLoaded', () => { setTimeout(() => { try {
        v44AddSettings();
    }
    catch (e) { } }, 300); });
})();
