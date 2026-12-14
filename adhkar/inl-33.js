
(function () {
    'use strict';
    const A73_JSON = 'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@master/adhkar.json';
    const A73_BASE = 'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@master';
    function a73Local() { const rows = []; try {
        Object.entries(window.ADHKAR || {}).forEach(([kind, items]) => (items || []).forEach((z, i) => rows.push({ ...z, category: kind, kind, index: rows.length })));
    }
    catch (e) { } try {
        (window.localDuas || []).forEach((z, i) => { if (Array.isArray(z))
            rows.push({ text: z[0], category: z[1] || 'أدعية', source: z[2] || '', count: 1, index: rows.length }); });
    }
    catch (e) { } return rows; }
    function a73Audio(u) { return u ? (String(u).startsWith('http') ? String(u) : A73_BASE + u) : ''; }
    function a73Render(rows, filter = 'الكل') {
        const list = document.getElementById('adhkarHubList'), cat = document.getElementById('adhkarHubCategories'), search = document.getElementById('adhkarHubSearch');
        if (!list || !cat)
            return;
        const q = String(search?.value || '').trim();
        const cats = ['الكل', ...new Set(rows.map(x => x.category).filter(Boolean))];
        cat.innerHTML = cats.map((x, i) => `<button type="button" class="sourceChip ${x === filter || (!filter && i === 0) ? 'active' : ''}" data-a73cat="${xSafe(String(x))}">${xSafe(String(x))}</button>`).join('');
        const out = rows.filter(z => (filter === 'الكل' || z.category === filter) && (!q || MSH(z.text,q) || MSH(z.category,q))).slice(0, 500);
        list.innerHTML = out.length ? out.map(z => { const audio = a73Audio(z.audio); return `<div class="card humanAdhkarItem"><b>${xSafe(z.text || '')}</b><p class="mini">${xSafe(z.category || 'أخرى')} • ${Number(z.count || 1)} مرات • ${xSafe(z.source || 'حصن المسلم')}</p>${audio ? `<div class="humanRecording"><div class="mini">🎙️ تسجيل بشري</div><audio controls preload="none" playsinline src="${xSafe(audio)}"></audio></div>` : '<div class="mini">يُضاف الصوت عند توفره من المصدر.</div>'}</div>`; }).join('') : '<div class="card">لا توجد أذكار أو أدعية مطابقة.</div>';
        cat.querySelectorAll('[data-a73cat]').forEach(b => b.onclick = () => a73Render(rows, b.dataset.a73cat));
        if (search && !search.dataset.a73) {
            search.dataset.a73 = '1';
            search.oninput = () => a73Render(rows, cat.querySelector('.active')?.dataset?.a73cat || 'الكل');
        }
    }
    window.initAdhkarHub = async function () {
        const list = document.getElementById('adhkarHubList');
        if (!list)
            return;
        let rows = a73Local();
        window._a73Rows = rows;
        a73Render(rows, 'الكل');
        try {
            const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 7000);
            const r = await fetch(A73_JSON, { cache: 'force-cache', mode: 'cors', signal: ctl.signal });
            clearTimeout(tm);
            if (r.ok) {
                const j = await r.json(), remote = [];
                for (const g of (Array.isArray(j) ? j : []))
                    for (const z of (g.array || []))
                        remote.push({ ...z, category: g.category, index: remote.length });
                if (remote.length) {
                    window._a73Rows = remote;
                    a73Render(remote, 'الكل');
                }
            }
        }
        catch (e) {
            console.warn('V73 adhkar remote skipped', e);
        }
    };
    window.findMosques = async function () {
        const st = document.getElementById('mosqueStatus'), list = document.getElementById('mosqueList');
        if (!st || !list)
            return;
        if (!window.isSecureContext) {
            st.textContent = 'يجب فتح الموقع عبر HTTPS حتى يعمل تحديد الموقع.';
            return;
        }
        if (!navigator.geolocation) {
            st.textContent = 'هذا الجهاز لا يدعم تحديد الموقع.';
            return;
        }
        st.textContent = '📍 جارٍ تحديد موقعك بدقة عالية…';
        let pos;
        try {
            pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }));
        }
        catch (e) {
            st.innerHTML = (e?.code === 1 ? '❌ لم يُسمح بالموقع.' : e?.code === 2 ? '❌ تعذر الحصول على موقع GPS.' : '❌ انتهت مهلة GPS.') + '<br><button type="button" class="primary" onclick="findMosques()">📍 إعادة المحاولة</button>';
            return;
        }
        const lat = Number(pos.coords.latitude), lon = Number(pos.coords.longitude), acc = Math.round(pos.coords.accuracy || 0);
        setSelectedLocation(lat, lon, 'موقع الجهاز • دقة ' + acc + 'م', pos.coords.accuracy);
        updateLocationLabels();
        list.innerHTML = '';
        st.textContent = `📍 تم تحديد موقعك (دقة تقريبية ${acc}م)… يبحث عن المساجد الأقرب الآن`;
        const endpoints = ['https://overpass.private.coffee/api/interpreter'];
        const radii = [1500, 5000, 12000];
        const all = [];
        const seen = new Set();
        const calc = (la, lo) => { const R = 6371, rad = Math.PI / 180, a = (la - lat) * rad, b = (lo - lon) * rad; return 2 * R * Math.asin(Math.sqrt(Math.sin(a / 2) ** 2 + Math.cos(lat * rad) * Math.cos(la * rad) * Math.sin(b / 2) ** 2)); };
        try {
            for (const radius of radii) {
                const q = `[out:json][timeout:25];(nwr[amenity=place_of_worship][religion=muslim](around:${radius},${lat},${lon});nwr[building=mosque](around:${radius},${lat},${lon});nwr[place_of_worship=mosque](around:${radius},${lat},${lon});nwr[place_of_worship=musalla](around:${radius},${lat},${lon}););out center tags;`;
                let got = false;
                for (const ep of endpoints) {
                    try {
                        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000);
                        const r = await fetch(ep + '?data=' + encodeURIComponent(q), { cache: 'no-store', mode: 'cors', signal: ctl.signal });
                        clearTimeout(tm);
                        if (!r.ok)
                            continue;
                        const j = await r.json();
                        got = true;
                        for (const e of (j.elements || [])) {
                            const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
                            if (la == null || lo == null)
                                continue;
                            const t = e.tags || {};
                            const name = t.name_ar || t['name:ar'] || t.name || 'مسجد';
                            const key = Number(la).toFixed(5) + ',' + Number(lo).toFixed(5);
                            if (seen.has(key))
                                continue;
                            seen.add(key);
                            all.push({ d: calc(Number(la), Number(lo)), name, la: Number(la), lo: Number(lo) });
                        }
                        if (got)
                            break;
                    }
                    catch (e) {
                        console.warn('V73 overpass', e);
                    }
                }
                all.sort((a, b) => a.d - b.d);
                if (all.length) {
                    renderMosqueResults(all, st, list, radius);
                    if (all.length >= 10)
                        break;
                }
                else if (radius === radii[radii.length - 1])
                    st.textContent = 'لم نجد مساجد قريبة في مصادر الخرائط الحالية.';
            }
            all.sort((a, b) => a.d - b.d);
            if (all.length)
                renderMosqueResults(all, st, list, radii[Math.min(radii.length - 1, 2)]);
        }
        catch (e) {
            console.error(e);
            st.innerHTML = '❌ تعذر البحث عن المساجد الآن.<br><button type="button" class="primary" onclick="findMosques()">🔄 إعادة البحث</button>';
        }
    };
    window.addEventListener('pageshow', () => { try {
        const list = document.getElementById('mosqueList');
        if (list && list.dataset.v73Bound !== '1')
            list.dataset.v73Bound = '1';
    }
    catch (e) { } });
})();
