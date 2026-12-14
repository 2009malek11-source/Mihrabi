
const V63_TRAVEL_DEST_KEY = 'muslimTravelDestinationV63';
function loadTravelV63Dest() { try {
    return JSON.parse(localStorage.getItem(V63_TRAVEL_DEST_KEY) || 'null');
}
catch {
    return null;
} }
function saveTravelV63Dest(d) { localStorage.setItem(V63_TRAVEL_DEST_KEY, JSON.stringify(d)); }
function fmtDurationV63(sec) { sec = Math.max(0, Math.round(Number(sec) || 0)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? `${h} ساعة ${m} دقيقة` : `${m} دقيقة`; }
async function setTravelDestinationV63() { const q = (document.getElementById('travelDestinationInputV63')?.value || '').trim(), st = document.getElementById('travelDestinationStatusV63'); if (!q) {
    if (st)
        st.textContent = 'اكتب اسم المدينة أو المكان أولًا.';
    return;
} if (st)
    st.textContent = '⏳ جارٍ تحديد الوجهة…'; try {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=ar&q=' + encodeURIComponent(q), { headers: { Accept: 'application/json' } });
    if (!r.ok)
        throw Error('geocode');
    const a = await r.json();
    if (!a?.length)
        throw Error('notfound');
    const d = { name: a[0].display_name || q, lat: Number(a[0].lat), lon: Number(a[0].lon) };
    saveTravelV63Dest(d);
    const i = document.getElementById('travelDestinationInputV63');
    if (i)
        i.value = d.name.split(',').slice(0, 2).join(',');
    if (st)
        st.textContent = '✅ تم تحديد الوجهة.';
    await updateTravelRouteV63();
}
catch (e) {
    if (st)
        st.textContent = 'تعذر تحديد الوجهة. جرّب اسم مدينة أو دولة أو مكانًا أوضح.';
} }
async function updateTravelRouteV63() { const d = loadTravelV63Dest(); const a = JSON.parse(localStorage.getItem('muslimTravelV62') || 'null'); if (!d || !a?.lat || !a?.lon)
    return; const outD = document.getElementById('travelDestinationV63'), rd = document.getElementById('travelRouteDistanceV63'), rt = document.getElementById('travelRouteDurationV63'), eta = document.getElementById('travelEtaV63'), dt = document.getElementById('travelDestinationTimeV63'); if (outD)
    outD.textContent = d.name; try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${d.lon},${d.lat}?overview=false`, { mode: 'cors' });
    if (!r.ok)
        throw Error('route');
    const j = await r.json(), route = j.routes?.[0];
    if (!route)
        throw Error('noroute');
    const km = route.distance / 1000, sec = route.duration;
    if (rd)
        rd.textContent = km.toFixed(1) + ' كم';
    if (rt)
        rt.textContent = 'مدة القيادة التقريبية: ' + fmtDurationV63(sec);
    if (eta)
        eta.textContent = new Date(Date.now() + sec * 1000).toLocaleString('ar-LY', { dateStyle: 'medium', timeStyle: 'short' });
    try {
        const tz = await Promise.resolve(null);
        const iso = tz?.dateTime || tz?.currentLocalTime || tz?.dateTimeOffset;
        if (dt)
            dt.textContent = iso ? 'وقت الوجهة: ' + new Date(iso).toLocaleString('ar-LY', { dateStyle: 'medium', timeStyle: 'short' }) : 'وقت الوجهة: تعذر جلب المنطقة الزمنية الآن.';
    }
    catch (e) {
        if (dt)
            dt.textContent = 'وقت الوجهة: تعذر جلب المنطقة الزمنية الآن.';
    }
}
catch (e) {
    if (rd)
        rd.textContent = 'تعذر حساب الطريق';
    if (rt)
        rt.textContent = 'تحقق من الإنترنت والوجهة';
    if (eta)
        eta.textContent = '—';
    if (dt)
        dt.textContent = 'وقت الوجهة: —';
} }
window.setTravelDestinationV63 = setTravelDestinationV63;
window.initTravelModeV63 = function () { const d = loadTravelV63Dest(); if (d) {
    const i = document.getElementById('travelDestinationInputV63');
    if (i)
        i.value = d.name;
    const o = document.getElementById('travelDestinationV63');
    if (o)
        o.textContent = d.name;
} if (typeof window.initTravelMode === 'function' && window.initTravelMode !== window.initTravelModeV63)
    window.initTravelMode(); setTimeout(updateTravelRouteV63, 300); };
setInterval(() => { if (document.getElementById('travel')?.classList.contains('active'))
    updateTravelRouteV63(); }, 20000);
