
(function () {
    function cleanV62() { document.querySelectorAll('.page:not(#settings) .setting,.page:not(#settings) [data-home-utility]').forEach(e => e.remove()); document.querySelectorAll('.page:not(#settings) *').forEach(e => { const t = (e.textContent || '').replace(/\s+/g, ' ').trim(); if ((/بيانات الجهاز/.test(t) || /عن التطبيق/.test(t) || /مسح بيانات التطبيق المحلية/.test(t)) && e.children.length <= 3 && e !== document.body)
        e.remove(); }); }
    window.cleanUtilityCardsV61 = cleanV62;
    setTimeout(cleanV62, 120);
    setTimeout(cleanV62, 1500);
})();
const V62_TRAVEL_AIRPORTS = [['طرابلس', 'MJI', 32.894, -13.276], ['القاهرة', 'CAI', 30.121, 31.406], ['دبي', 'DXB', 25.253, 55.365], ['الدوحة', 'DOH', 25.273, 51.608], ['إسطنبول', 'IST', 41.276, 28.730], ['لندن', 'LHR', 51.470, -0.454], ['باريس', 'CDG', 49.009, 2.547], ['فرانكفورت', 'FRA', 50.037, 8.562], ['الرياض', 'RUH', 24.958, 46.699], ['جدة', 'JED', 21.680, 39.156], ['المدينة', 'MED', 24.553, 39.705], ['الدار البيضاء', 'CMN', 33.368, -7.590], ['تونس', 'TUN', 36.851, 10.227], ['الجزائر', 'ALG', 36.691, 3.216], ['الخرطوم', 'KRT', 15.590, 32.553], ['نيروبي', 'NBO', -1.319, 36.928], ['جوهانسبرغ', 'JNB', -26.133, 28.242], ['دلهي', 'DEL', 28.556, 77.100], ['كوالالمبور', 'KUL', 2.746, 101.710], ['جاكرتا', 'CGK', -6.126, 106.656], ['طوكيو', 'NRT', 35.773, 140.388], ['نيويورك', 'JFK', 40.642, -73.778], ['تورنتو', 'YYZ', 43.677, -79.625], ['سيدني', 'SYD', -33.946, 151.177]];
const V62_TRAVEL_ADHKAR = [['دعاء الركوب', 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنقَلِبُونَ.'], ['دعاء السفر', 'اللهم إنا نسألك في سفرنا هذا البر والتقوى، ومن العمل ما ترضى.'], ['العودة من السفر', 'آيبون، تائبون، عابدون، لربنا حامدون.']];
function haversineV62(a, b, c, d) { const R = 6371, rad = Math.PI / 180, x = (c - a) * rad, y = (d - b) * rad; const h = Math.sin(x / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function travelFmtTimeV62(sec) { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return [h, m, s].map((x, i) => i ? String(x).padStart(2, '0') : String(x).padStart(2, '0')).join(':'); }
function travelTZV62(lat, lon) { const off = Math.round(lon / 15); const sign = off >= 0 ? '+' : '−'; return 'UTC ' + sign + Math.abs(off); }
window.initTravelMode = function () { renderTravelMapV62(); renderTravelAdhkarV62(); travelUpdateUIV62(); if (window._travelTimerV62)
    clearInterval(window._travelTimerV62); window._travelTimerV62 = setInterval(() => { travelUpdateUIV62(); if (window._travelActiveV62)
    travelLocateV62(true); }, 15000); };
function travelUpdateUIV62() { const st = document.getElementById('travelStatusV62'), dist = document.getElementById('travelDistanceV62'), el = document.getElementById('travelElapsedV62'), loc = document.getElementById('travelLocationV62'), tz = document.getElementById('travelTimezoneV62'), lt = document.getElementById('travelLocalTimeV62'), note = document.getElementById('travelDistanceNoteV62'), fiqh = document.getElementById('travelFiqhV62'), btn = document.getElementById('travelToggleBtn'); if (!st)
    return; const a = JSON.parse(localStorage.getItem('muslimTravelV62') || 'null'); if (!a) {
    st.textContent = 'وضع السفر متوقف.';
    btn.textContent = '▶ تشغيل وضع السفر';
    return;
} const d = a.distance || 0; dist.textContent = d.toFixed(1) + ' كم'; el.textContent = travelFmtTimeV62((Date.now() - a.startedAt) / 1000); loc.textContent = a.lat != null ? `${a.lat.toFixed(5)}, ${a.lon.toFixed(5)}` : 'بانتظار GPS'; tz.textContent = a.lat != null ? travelTZV62(a.lat, a.lon) : '—'; lt.textContent = a.lat != null ? new Date().toLocaleString('ar-LY', { dateStyle: 'medium', timeStyle: 'short' }) : '—'; note.textContent = a.startedLat != null ? 'من نقطة البداية حتى الآن' : 'ابدأ الحركة للحصول على المسافة'; fiqh.innerHTML = d >= 80 ? '<b>📌 تم تجاوز 80 كم تقريبًا.</b><br>قد تكون في حكم المسافر من الناحية التنظيمية. راجع تفاصيل القصر والجمع وفق المذهب الذي تتبعه قبل اعتماد الحكم.' : '<b>📍 لم تبلغ 80 كم بعد.</b><br>سيواصل التطبيق الحساب تلقائيًا. هذا الرقم حد تنظيمي داخل التطبيق وليس حكمًا شرعيًا ملزمًا.'; btn.textContent = '⏸ إيقاف وضع السفر'; travelRenderPrayerV62(); }
window.toggleTravelModeV62 = function () { const a = JSON.parse(localStorage.getItem('muslimTravelV62') || 'null'); if (a) {
    localStorage.removeItem('muslimTravelV62');
    window._travelActiveV62 = false;
    travelUpdateUIV62();
    return;
} window._travelActiveV62 = true; localStorage.setItem('muslimTravelV62', JSON.stringify({ startedAt: Date.now(), startedLat: null, startedLon: null, lat: null, lon: null, distance: 0 })); travelLocateV62(false); };
window.resetTravelTripV62 = function () { localStorage.removeItem('muslimTravelV62'); window._travelActiveV62 = false; travelUpdateUIV62(); renderTravelMapV62(); };
function travelLocateV62(silent) { if (!navigator.geolocation) {
    if (!silent)
        document.getElementById('travelStatusV62').textContent = 'المتصفح لا يدعم الموقع.';
    return;
} navigator.geolocation.getCurrentPosition(pos => { const lat = pos.coords.latitude, lon = pos.coords.longitude, a = JSON.parse(localStorage.getItem('muslimTravelV62') || 'null'); if (!a)
    return; if (a.startedLat == null) {
    a.startedLat = lat;
    a.startedLon = lon;
} a.lat = lat; a.lon = lon; a.distance = haversineV62(a.startedLat, a.startedLon, lat, lon); localStorage.setItem('muslimTravelV62', JSON.stringify(a)); window._travelActiveV62 = true; document.getElementById('travelStatusV62').textContent = '🟢 وضع السفر يعمل ويتم تحديث الموقع عند توفر GPS.'; travelUpdateUIV62(); renderTravelMapV62(); }, err => { if (!silent)
    document.getElementById('travelStatusV62').textContent = 'تعذر الحصول على GPS. اسمح بالموقع ثم حاول مرة أخرى.'; }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }); }
function renderTravelAdhkarV62() { const b = document.getElementById('travelAdhkarV62'); if (!b)
    return; b.innerHTML = V62_TRAVEL_ADHKAR.map(x => `<div class="mutedBox travelPlaceV62"><b>${xSafe(x[0])}</b><p>${xSafe(x[1])}</p></div>`).join(''); }
window.saveCurrentPlaceV62 = function () { const a = JSON.parse(localStorage.getItem('muslimTravelV62') || 'null'); if (!a?.lat) {
    alert('شغّل وضع السفر وحدد موقعك أولًا.');
    return;
} const arr = JSON.parse(localStorage.getItem('muslimTravelPlacesV62') || '[]'); arr.push({ name: 'موقع محفوظ', lat: a.lat, lon: a.lon, at: new Date().toISOString() }); localStorage.setItem('muslimTravelPlacesV62', JSON.stringify(arr.slice(-30))); renderTravelMapV62(); };
window.renderTravelMapV62 = function () { const map = document.getElementById('travelWorldMapV62'), list = document.getElementById('travelPlacesV62'); if (!map || !list)
    return; map.innerHTML = ''; const points = [...V62_TRAVEL_AIRPORTS.map(x => ({ name: x[0] + ' ' + x[1], lat: x[2], lon: x[3], airport: true })), ...JSON.parse(localStorage.getItem('muslimTravelPlacesV62') || '[]')]; points.forEach(x => { const left = Math.max(2, Math.min(98, (x.lon + 180) / 360 * 100)), top = Math.max(5, Math.min(95, (90 - x.lat) / 180 * 100)); const pin = document.createElement('span'); pin.className = 'travelPinV62'; pin.style.left = left + '%'; pin.style.top = top + '%'; pin.textContent = x.airport ? '✈️' : '📍'; pin.title = x.name; map.appendChild(pin); }); list.innerHTML = points.filter(x => !x.airport).slice(-10).reverse().map(x => `<div class="travelPlaceV62"><b>📍 ${xSafe(x.name)}</b><div class="mini">${Number(x.lat).toFixed(4)}, ${Number(x.lon).toFixed(4)}</div></div>`).join('') || '<div class="mini">لا توجد أماكن محفوظة بعد.</div>'; };
