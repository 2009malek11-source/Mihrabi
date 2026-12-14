if (typeof formatBytes === 'undefined') { window.formatBytes = function (n) { n = +n || 0; var u = ['B', 'KB', 'MB', 'GB'], i = 0; while (n >= 1024 && i < 3) { n /= 1024; i++; } return (i ? n.toFixed(1) : n) + ' ' + u[i]; }; }

(function () {
    'use strict';
    const HUB_URL = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json';
    const HUB_BASE = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master';
    const HUB_CACHE = 'muslim-adhkar-human-v50';
    window._v50HubRows = [];
    window._v50HubReady = false;
    const norm = s => String(s || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[“”"'`()\[\]{}]/g, '').replace(/\s+/g, ' ').trim();
    function audioUrl(v) { const s = String(v || '').trim(); if (!s)
        return ''; if (/^https?:\/\//i.test(s))
        return s; return HUB_BASE + (s.startsWith('/') ? s : '/' + s); }
    async function loadV50Adhkar() { if (window._v50HubReady)
        return window._v50HubRows; try {
        const r = await fetch(HUB_URL, { cache: 'no-store' });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const data = await r.json();
        const rows = [];
        for (const g of (Array.isArray(data) ? data : [])) {
            for (const z of (g.array || [])) {
                if (!z.text)
                    continue;
                const u = audioUrl(z.audio);
                rows.push({ id: `v50-${g.id}-${z.id}`, text: z.text, count: Number(z.count || 1), category: g.category || 'أذكار وأدعية', source: 'حصن المسلم — تسجيل حمد الدريهم', audio: u, filename: z.filename || '' });
            }
        }
        window._v50HubRows = rows;
        window._v50HubReady = true;
        return rows;
    }
    catch (e) {
        console.error('V50 adhkar source', e);
        return [];
    } }
    function hubFav(r) { return (readFavStore().adhkar || []).some(x => String(x.id) === String(r.id)); }
    window.toggleV50HubFav = function (id) { const r = window._v50HubRows.find(x => String(x.id) === String(id)); if (!r)
        return; const st = readFavStore(); if ((st.adhkar || []).some(x => String(x.id) === String(r.id)))
        favRemove('adhkar', r.id);
    else
        favAdd('adhkar', { id: r.id, hub: true, text: r.text, count: r.count, category: r.category, source: r.source, audio: r.audio, filename: r.filename }); renderV50Hub(document.querySelector('#adhkarHubCategories .sourceChip.active')?.dataset.cat || 'الكل'); };
    window.playV50HubAudio = async function (url, name, category) { const a = document.getElementById('v43AudioElement'), bar = document.getElementById('v43AudioBar'); if (!a || !url)
        return; const t = document.getElementById('v43AudioTitle'), s = document.getElementById('v43AudioSub'); if (t)
        t.textContent = name || 'الأذكار والأدعية'; if (s)
        s.textContent = '🎙️ تسجيل بشري — حمد الدريهم • ' + (category || ''); bar?.classList.add('show'); window._v43CurrentUrl = url; try {
        const c = await caches.open(HUB_CACHE);
        const cached = await c.match(url);
        if (cached) {
            if (window._v50BlobUrl)
                URL.revokeObjectURL(window._v50BlobUrl);
            window._v50BlobUrl = URL.createObjectURL(await cached.blob());
            a.src = window._v50BlobUrl;
        }
        else
            a.src = url;
        await a.play();
    }
    catch (e) {
        a.src = url;
        await a.play().catch(() => { });
    } };
    window.cacheV50HubAudio = async function (url, btn) { if (!url)
        return; const old = btn.textContent; btn.disabled = true; btn.textContent = '⏳ جاري التحميل'; try {
        const c = await caches.open(HUB_CACHE);
        const r = await fetch(url, { mode: 'cors', cache: 'no-store' });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        await c.put(url, r.clone());
        localStorage.setItem('muslimHumanAudio:' + url, '1');
        btn.textContent = '✓ تم التحميل';
        btn.classList.add('downloaded');
    }
    catch (e) {
        btn.disabled = false;
        btn.textContent = old;
        alert('تعذر تحميل التسجيل الآن. تحقق من الاتصال ثم حاول مرة أخرى.');
    } };
    window.renderV50Hub = function (filter = 'الكل') { const list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch'); if (!list)
        return; const q = norm(search?.value || ''); const rows = window._v50HubRows.filter(r => (filter === 'الكل' || r.category === filter) && (!q || MSH(n66(r.text),q) || MSH(n66(r.category),q))); list.innerHTML = rows.length ? rows.map(r => { const fav = fav66(r), loaded = r.audio && localStorage.getItem('muslimHumanAudio:' + r.audio) === '1'; return `<div class="v50HubRow" data-id="${xSafe(r.id)}"><div class="v50HubTop"><div><div class="v50HubText">${xSafe(r.text)}</div><p class="mini">${xSafe(r.category)} • ${r.count} مرات</p><span class="v50Badge">🎙️ تسجيل بشري: حمد الدريهم</span></div><button type="button" class="favBtn ${fav ? 'active' : ''}" onclick="event.stopPropagation();toggleV50HubFav(${JSON.stringify(r.id)})">${fav ? '★' : '☆'}</button></div><div class="v50Audio"><audio controls preload="none" src="${xSafe(r.audio)}"></audio><div class="v50Actions"><button type="button" class="primary" onclick="playV50HubAudio(${JSON.stringify(r.audio)},${JSON.stringify(r.text)},${JSON.stringify(r.category)})">▶ الاستماع</button><button type="button" class="downloadBtn" onclick="cacheV50HubAudio(${JSON.stringify(r.audio)},this)">${loaded ? '✓ تم التحميل' : '⬇️ تحميل دون إنترنت'}</button></div></div></div>`; }).join('') : '<div class="card">لا توجد نتائج.</div>'; };
    window.initAdhkarHub = async function () { const list = document.getElementById('adhkarHubList'), cat = document.getElementById('adhkarHubCategories'), search = document.getElementById('adhkarHubSearch'); if (!list || !cat)
        return; list.innerHTML = '<div class="card">⏳ جارٍ تحميل الأذكار والتسجيلات البشرية…</div>'; const rows = await loadV50Adhkar(); if (!rows.length) {
        list.innerHTML = '<div class="notice">تعذر تحميل قاعدة الأذكار الآن. تحقق من الإنترنت ثم أعد فتح القسم.</div>';
        return;
    } const cats = ['الكل', ...new Set(rows.map(r => r.category))]; cat.innerHTML = cats.map((c, i) => `<button type="button" class="sourceChip ${i === 0 ? 'active' : ''}" data-cat="${xSafe(c)}">${xSafe(c)}</button>`).join(''); cat.querySelectorAll('.sourceChip').forEach(b => b.onclick = () => { cat.querySelectorAll('.sourceChip').forEach(x => x.classList.remove('active')); b.classList.add('active'); renderV50Hub(b.dataset.cat); }); if (search) {
        search.oninput = () => renderV50Hub(cat.querySelector('.active')?.dataset.cat || 'الكل');
    } renderV50Hub('الكل'); };
    const prevRF = window.renderFavorites;
    window.renderFavorites = function (type = 'readers') { if (type !== 'adhkar')
        return prevRF(type); const box = document.getElementById('favoritesList'); if (!box)
        return; document.querySelectorAll('.favCategoryBtn').forEach(b => b.classList.toggle('active', b.dataset.fav === type)); const arr = readFavStore().adhkar || []; box.innerHTML = `<div class="favCategoryCard"><h3>🤲 الأذكار والأدعية</h3>${arr.length ? arr.map(z => `<div class="favItem"><div class="main"><b>${xSafe(z.text || 'ذكر')}</b><small class="mini">${xSafe(z.category || '')} • ${Number(z.count || 1)} مرات</small></div><div class="controls"><button type="button" class="primary" onclick="openV50HubFavorite(${JSON.stringify(String(z.id))})">فتح</button><button type="button" class="favBtn active" onclick="removeFavorite('adhkar',${JSON.stringify(String(z.id))})">إزالة</button></div></div>`).join('') : '<div class="favEmpty">لم تضف أي ذكر أو دعاء بعد.</div>'}</div>`; };
    window.openV50HubFavorite = async function (id) { await loadV50Adhkar(); show('adhkarHub'); setTimeout(() => { const el = document.querySelector(`.v50HubRow[data-id="${CSS.escape(String(id))}"]`); if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.outline = '2px solid var(--gold)';
        setTimeout(() => el.style.outline = '', 1800);
    } }, 150); };
    function usageCenter() {
        const s = document.getElementById('settings');
        if (!s)
            return;
        const grid = s.querySelector('.settingsGrid');
        if (!grid)
            return;
        grid.querySelectorAll('.setting').forEach(el => { const t = el.textContent || ''; if (/المظهر|أدوات إضافية|البوصلة|السفر/.test(t))
            el.remove(); });
        let old = document.getElementById('v50UsageCenter');
        if (old)
            old.remove();
        let dl = document.getElementById('v51DownloadsSetting');
        if (dl)
            dl.remove();
        const card = document.createElement('div');
        card.className = 'setting';
        card.id = 'v50UsageCenter';
        card.innerHTML = `<h3>🛠️ مركز الاستخدام</h3><p class="muted">المساحة، التسجيلات المحملة، التخزين المؤقت، وحالة الاتصال في مكان واحد.</p><div class="v49-center-grid"><div class="v49-center-stat"><b id="v50Storage">—</b><span>المساحة المستخدمة</span></div><div class="v49-center-stat"><b id="v50AudioCount">—</b><span>التسجيلات المحفوظة</span></div><div class="v49-center-stat"><b id="v50CacheCount">—</b><span>مخازن التطبيق</span></div><div class="v49-center-stat"><b id="v50Online">—</b><span>الاتصال</span></div></div><div class="controls" style="margin-top:10px"><button class="primary" onclick="v50RefreshUsage()">🔄 تحديث</button><button onclick="v50ClearAudio()">🗑️ مسح الأصوات</button><button onclick="v50ClearCaches()">🧹 تنظيف المؤقت</button><button onclick="v50TestConnection()">🌐 اختبار الاتصال</button></div><div id="v50UsageStatus" class="mini" style="margin-top:8px"></div>`;
        grid.appendChild(card);
        dl = document.createElement('div');
        dl.className = 'setting';
        dl.id = 'v51DownloadsSetting';
        dl.innerHTML = `<h3>⬇️ التنزيلات</h3><p class="muted">كل السور والتسجيلات التي حفظتها للاستماع دون إنترنت تظهر هنا. هذه القائمة تبقى متاحة من الإعدادات.</p><div class="controls"><button class="primary" type="button" onclick="showDownloadsInSettings()">📥 فتح التنزيلات</button></div><div id="settingsDownloads" style="margin-top:12px"></div>`;
        grid.appendChild(dl);
        v50RefreshUsage();
    }
    window.v50RefreshUsage = async function () { const u = document.getElementById('v50Storage'); if (!u)
        return; document.getElementById('v50Online').textContent = navigator.onLine ? 'متصل' : 'غير متصل'; try {
        const e = await navigator.storage?.estimate?.();
        u.textContent = e?.usage != null ? formatBytes(e.usage) : 'غير متاح';
        const keys = await caches.keys();
        document.getElementById('v50CacheCount').textContent = keys.length;
        document.getElementById('v50AudioCount').textContent = String(keys.filter(k => /adhkar-human|human-audio/i.test(k)).length);
    }
    catch (e) {
        u.textContent = 'غير متاح';
    } };
    window.v50ClearCaches = async function () { try {
        const keys = await caches.keys();
        await Promise.all(keys.filter(k => /adhkar-human|human-audio/i.test(k)).map(k => caches.delete(k)));
        Object.keys(localStorage).filter(k => k.startsWith('muslimHumanAudio:')).forEach(k => localStorage.removeItem(k));
        alert('تم تنظيف التخزين المؤقت للأصوات.');
        v50RefreshUsage();
    }
    catch (e) {
        alert('تعذر التنظيف الآن.');
    } };
    window.v50ClearAudio = window.v50ClearCaches;
    window.v50TestConnection = async function () { const s = document.getElementById('v50UsageStatus'); if (s)
        s.textContent = '⏳ جارٍ الاختبار…'; try {
        const r = await fetch(HUB_URL, { cache: 'no-store' });
        if (s)
            s.textContent = r.ok ? '✅ الاتصال بمصدر الأذكار يعمل.' : '⚠️ المصدر لم يستجب.';
    }
    catch (e) {
        if (s)
            s.textContent = '❌ تعذر الاتصال بمصدر الأذكار.';
    } v50RefreshUsage(); };
    startHighAccuracyLocationWatch();
    updateLocationLabels();
    const oldShow = window.show;
    window.show = function (id) { oldShow(id); if (id === 'adhkarHub')
        setTimeout(initAdhkarHub, 30); if (id === 'settings')
        setTimeout(usageCenter, 30); if (id === 'mosques')
        setTimeout(() => { updateLocationLabels(); if (getSelectedLocation())
            findMosques(); }, 80); if (id === 'qibla')
        setTimeout(updateLocationLabels, 80); };
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', () => { usageCenter(); });
    else {
        usageCenter();
    }
})();
