
(() => {
    let runId = 0;
    const originalFind = window.findMosques;
    function distanceKm(a, b, c, d) { const R = 6371, rad = Math.PI / 180, da = (c - a) * rad, db = (d - b) * rad; const q = Math.sin(da / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(db / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(q)); }
    function cleanName(t, isMusalla) { return t.name_ar || t['name:ar'] || t.int_name || t['name:en'] || t.name || (isMusalla ? 'مصلى' : 'مسجد'); }
    function isMuslimPlace(t) {
        const amen = String(t.amenity || '').toLowerCase(), rel = String(t.religion || '').toLowerCase(), pow = String(t.place_of_worship || '').toLowerCase(), bld = String(t.building || '').toLowerCase();
        const name = String(t.name || '') + ' ' + String(t['name:ar'] || '') + ' ' + String(t['name:en'] || '');
        return (amen === 'place_of_worship' && (rel === 'muslim' || rel === 'islam' || rel === '' || rel === '')) || bld === 'mosque' || pow === 'musalla' || /مسجد|جامع|مصلى|mosque|masjid|musalla|mushalla/i.test(name);
    }
    function womenPlace(t, isMusalla) { const all = Object.values(t || {}).join(' ').toLowerCase(); return isMusalla || ['female', 'women', 'women only', 'female only', 'designated', 'yes', 'نساء', 'للنساء', 'نساء فقط'].some(x => all.includes(x)); }
    async function queryOverpass(q) {
        const eps = ['https://overpass.private.coffee/api/interpreter'];
        const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 18000);
        try {
            const req = ep => fetch(ep + '?data=' + encodeURIComponent(q), { signal: ctrl.signal, cache: 'no-store' }).then(r => { if (!r.ok)
                throw Error('HTTP ' + r.status); return r.json(); });
            const rs = await Promise.allSettled(eps.map(req));
            const out = [], seen = new Set();
            for (const r of rs) {
                if (r.status !== 'fulfilled')
                    continue;
                for (const e of (r.value?.elements || [])) {
                    const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
                    if (la == null || lo == null)
                        continue;
                    const k = `${e.type}:${e.id}`;
                    if (!seen.has(k)) {
                        seen.add(k);
                        out.push(e);
                    }
                }
            }
            return out;
        }
        finally {
            clearTimeout(timer);
        }
    }
    function render(all, status, list, complete = false) {
        all.sort((a, b) => a.d - b.d);
        const shown = all.slice(0, 150);
        list.innerHTML = shown.length ? shown.map(x => `<div class="mosqueItem"><div style="flex:1;min-width:0"><b>${x.isMusalla ? '🤲' : '🕌'} ${xSafe(x.name)}</b><div class="mini">📍 ${x.d < 1 ? (x.d * 1000).toFixed(0) + ' متر' : x.d.toFixed(2) + ' كم'} تقريبًا</div><div class="mini v53Found">✓ تم العثور عليه وسيبقى في القائمة</div><div class="v53Source">المصدر: OpenStreetMap / Overpass</div></div><div class="mosqueActions"><button type="button" onclick="window.open('https://www.google.com/maps/search/?api=1&query=${x.la},${x.lo}','_blank','noopener')">📍 مكان المسجد</button><button type="button" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}','_blank','noopener')">🧭 الاتجاهات</button></div></div>`).join('') : '<div class="card mini">لم نجد مسجدًا بعد. سنواصل توسيع البحث تلقائيًا.</div>';
        status.textContent = complete ? (all.length ? `✓ اكتمل البحث: ${all.length} مسجدًا/مصلى مسجلاً، مرتبة حسب المسافة.` : 'لم نجد أماكن مسجلة في المصادر المتاحة.') : `✓ تم العثور على ${all.length} مكانًا حتى الآن — وسأكمل البحث دون حذف النتائج السابقة.`;
    }
    window.findMosques = async function () {
        const st = document.getElementById('mosqueStatus'), list = document.getElementById('mosqueList');
        if (!st || !list)
            return;
        const myRun = ++runId;
        list.innerHTML = '';
        try {
            await refreshLiveLocation('mosques');
        }
        catch (e) { }
        const loc = getSelectedLocation();
        if (!loc) {
            st.textContent = '📍 تعذر الحصول على موقع الجهاز. اسمح للموقع في المتصفح ثم اضغط البحث مرة أخرى.';
            return;
        }
        const all = [], seen = new Set(), radii = [500, 1000, 2000, 3000, 5000, 7000, 10000, 15000];
        for (const radius of radii) {
            if (myRun !== runId)
                return;
            st.textContent = `⏳ أبحث بدقة حول موقعك حتى ${radius >= 1000 ? (radius / 1000) + ' كم' : radius + ' متر'}…`;
            const q = `[out:json][timeout:25];(nwr[amenity=place_of_worship][religion=muslim](around:${radius},${loc.lat},${loc.lon});nwr[amenity=place_of_worship][place_of_worship=musalla](around:${radius},${loc.lat},${loc.lon});nwr[building=mosque](around:${radius},${loc.lat},${loc.lon});nwr[place_of_worship=musalla](around:${radius},${loc.lat},${loc.lon});nwr[name~"مسجد|جامع|مصلى|mosque|masjid|musalla|mushalla",i](around:${radius},${loc.lat},${loc.lon}););out center tags;`;
            let els = [];
            try {
                els = await queryOverpass(q);
            }
            catch (e) {
                console.warn('Overpass', e);
            }
            let added = 0;
            for (const e of els) {
                const t = e.tags || {}, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
                if (la == null || lo == null || !isMuslimPlace(t))
                    continue;
                const isMusalla = String(t.place_of_worship || '').toLowerCase() === 'musalla' || /مصلى|musalla|mushalla/i.test(String(t.name || ''));
                if (selectedMosqueType === 'women' && !womenPlace(t, isMusalla))
                    continue;
                const k = `${Number(la).toFixed(5)},${Number(lo).toFixed(5)}`;
                if (seen.has(k))
                    continue;
                seen.add(k);
                all.push({ d: distanceKm(loc.lat, loc.lon, la, lo), name: cleanName(t, isMusalla), la, lo, isMusalla });
                added++;
            }
            render(all, st, list, false);
            if (added)
                st.textContent = `✓ وجدت ${added} أماكن جديدة — أصبحت ${all.length} مكانًا في القائمة، وسأكمل البحث.`;
        }
        render(all, st, list, true);
    };
})();
