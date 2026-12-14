
(function () {
    const JSON_URL = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json';
    const JSON_CACHE = 'muslim-adhkar-data-v54';
    const MAX_FIRST = 45, MAX_MORE = 45;
    let renderLimit = MAX_FIRST, loadingPromise = null;
    async function fetchWithTimeout(url, ms = 12000) {
        const c = new AbortController();
        const timer = setTimeout(() => c.abort(), ms);
        try {
            return await fetch(url, { cache: 'no-store', signal: c.signal });
        }
        finally {
            clearTimeout(timer);
        }
    }
    async function loadData() {
        if (window._v54AdhkarRows?.length)
            return window._v54AdhkarRows;
        if (loadingPromise)
            return loadingPromise;
        loadingPromise = (async () => {
            try {
                let raw = localStorage.getItem(JSON_CACHE);
                let data;
                if (raw) {
                    try {
                        data = JSON.parse(raw);
                    }
                    catch (e) {
                        localStorage.removeItem(JSON_CACHE);
                    }
                }
                if (!data) {
                    const r = await fetchWithTimeout(JSON_URL);
                    if (!r.ok)
                        throw Error('HTTP ' + r.status);
                    data = await r.json();
                    try {
                        localStorage.setItem(JSON_CACHE, JSON.stringify(data));
                    }
                    catch (e) { }
                }
                const rows = [];
                for (const g of (Array.isArray(data) ? data : [])) {
                    for (const z of (g.array || [])) {
                        if (!z?.text)
                            continue;
                        const u = z.audio ? ('https://raw.githubusercontent.com/rn0x/Adhkar-json/master/' + String(z.audio).replace(/^\//, '')) : '';
                        rows.push({ id: `v54-${g.id}-${z.id}`, text: z.text, count: Number(z.count || 1), category: g.category || 'أذكار وأدعية', source: 'حصن المسلم — تسجيل حمد الدريهم', audio: u, filename: z.filename || '' });
                    }
                }
                window._v54AdhkarRows = rows;
                return rows;
            }
            catch (e) {
                console.error('V54 adhkar', e);
                if (Array.isArray(window._v50HubRows) && window._v50HubRows.length) {
                    window._v54AdhkarRows = window._v50HubRows;
                    return window._v54AdhkarRows;
                }
                return [];
            }
            finally {
                loadingPromise = null;
            }
        })();
        return loadingPromise;
    }
    function getFiltered(rows, filter, q) {
        const n = typeof norm === 'function' ? norm : (x) => String(x || '').toLowerCase();
        return rows.filter(r => (filter === 'الكل' || r.category === filter) && (!q || n(r.text).includes(n(q)) || n(r.category).includes(n(q))));
    }
    window.renderV54Adhkar = function (filter = 'الكل') {
        const list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch');
        if (!list)
            return;
        const rows = window._v54AdhkarRows || [], q = (search?.value || '').trim();
        const all = getFiltered(rows, filter, q);
        const shown = all.slice(0, renderLimit);
        list.innerHTML = shown.length ? shown.map(r => {
            const fav = (typeof hubFav === 'function') ? hubFav(r) : false;
            const loaded = r.audio && localStorage.getItem('muslimHumanAudio:' + r.audio) === '1';
            return `<div class="v50HubRow" data-id="${xSafe(r.id)}"><div class="v50HubTop"><div><div class="v50HubText">${xSafe(r.text)}</div><p class="mini">${xSafe(r.category)} • ${r.count} مرات</p><span class="v50Badge">🎙️ تسجيل بشري: حمد الدريهم</span></div><button type="button" class="favBtn ${fav ? 'active' : ''}" onclick="event.stopPropagation();toggleV50HubFav(${JSON.stringify(r.id)})">${fav ? '★' : '☆'}</button></div><div class="v50Audio">${r.audio ? `<audio controls preload="none" src="${xSafe(r.audio)}"></audio><div class="v50Actions"><button type="button" class="primary" onclick="playV50HubAudio(${JSON.stringify(r.audio)},${JSON.stringify(r.text)},${JSON.stringify(r.category)})">▶ الاستماع</button><button type="button" class="downloadBtn" onclick="cacheV50HubAudio(${JSON.stringify(r.audio)},this)">${loaded ? '✓ تم التحميل' : '⬇️ تحميل دون إنترنت'}</button></div>` : '<div class="mini">لا يوجد تسجيل صوتي لهذا الذكر في المصدر الحالي.</div>'}</div></div>`;
        }).join('') : '<div class="card">لا توجد نتائج.</div>';
        if (all.length > shown.length) {
            const more = document.createElement('button');
            more.className = 'v54More';
            more.textContent = `عرض ${Math.min(MAX_MORE, all.length - shown.length)} إضافية`;
            more.onclick = () => { renderLimit += MAX_MORE; window.renderV54Adhkar(filter); };
            list.appendChild(more);
        }
    };
    window.initAdhkarHub = async function () {
        const list = document.getElementById('adhkarHubList'), cat = document.getElementById('adhkarHubCategories'), search = document.getElementById('adhkarHubSearch');
        if (!list || !cat)
            return;
        list.innerHTML = '<div class="card">⏳ جارٍ تحميل الأذكار والتسجيلات البشرية…</div>';
        const rows = await loadData();
        if (!rows.length) {
            list.innerHTML = '<div class="notice">تعذر تحميل الأذكار الآن. تحقق من الإنترنت ثم اضغط مرة أخرى لفتح القسم.</div>';
            return;
        }
        const cats = ['الكل', ...new Set(rows.map(r => r.category))];
        cat.innerHTML = cats.map((c, i) => `<button type="button" class="sourceChip ${i === 0 ? 'active' : ''}" data-cat="${xSafe(c)}">${xSafe(c)}</button>`).join('');
        cat.querySelectorAll('.sourceChip').forEach(b => b.onclick = () => { renderLimit = MAX_FIRST; cat.querySelectorAll('.sourceChip').forEach(x => x.classList.remove('active')); b.classList.add('active'); renderV54Adhkar(b.dataset.cat); });
        if (search) {
            search.oninput = () => { renderLimit = MAX_FIRST; renderV54Adhkar(cat.querySelector('.active')?.dataset.cat || 'الكل'); };
        }
        renderLimit = MAX_FIRST;
        renderV54Adhkar('الكل');
    };
    const oldShow = window.show;
    window.show = function (id) {
        oldShow(id);
        if (id === 'adhkarHub')
            setTimeout(() => window.initAdhkarHub(), 40);
        if (id === 'settings')
            setTimeout(() => window.usageCenter?.(), 40);
    };
})();
