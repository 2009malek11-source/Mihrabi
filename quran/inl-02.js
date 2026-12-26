
const audio = document.getElementById('audio');
const audioSeek = document.getElementById('audioSeek'), audioPlayBtn = document.getElementById('audioPlayBtn'), audioTime = document.getElementById('audioTime'), audioTitle = document.getElementById('audioTitle');
function fmtTime(v) { if (!Number.isFinite(v))
    return '0:00'; const m = Math.floor(v / 60), s = Math.floor(v % 60); return m + ':' + String(s).padStart(2, '0'); }
function updateAudioUI() { if (!audio)
    return; const playing = !audio.paused; audioPlayBtn.textContent = playing ? '⏸ إيقاف' : '▶ تشغيل'; audioSeek.value = audio.duration ? audio.currentTime / audio.duration * 100 : 0; audioTime.textContent = fmtTime(audio.currentTime) + ' / ' + fmtTime(audio.duration); const bar = document.getElementById('globalAudioBar'), gp = document.getElementById('globalAudioPlayBtn'), gm = document.getElementById('globalAudioMuteBtn'), gt = document.getElementById('globalAudioTitle'), gr = document.getElementById('globalAudioReciter'); if (bar) {
    bar.classList.toggle('show', !!audio.src);
    if (gp)
        gp.textContent = playing ? '⏸ إيقاف' : '▶ تشغيل';
    if (gm)
        gm.textContent = audio.muted ? '🔇 مكتوم' : '🔊 الصوت';
    if (gt)
        gt.textContent = audioTitle?.textContent || 'تلاوة القرآن';
    if (gr)
        gr.textContent = playerReciter?.textContent || 'القارئ';
} }
function syncGlobalMiniPlayer() { const bar = document.getElementById('globalMiniPlayer'); if (!bar)
    return; if (!audio.src) {
    bar.style.display = 'none';
    bar.classList.remove('show');
    return;
} if (document.getElementById('readerDetail')?.classList.contains('active')) {
    bar.style.display = 'none';
    bar.classList.remove('show');
    return;
} bar.style.display = 'flex'; bar.classList.add('show'); const title = document.getElementById('miniPlayerTitle'), reader = document.getElementById('miniPlayerReader'), play = document.getElementById('miniPlayBtn'), mute = document.getElementById('miniMuteBtn'); if (title)
    title.textContent = audioTitle?.textContent || now?.textContent || 'تلاوة'; if (reader)
    reader.textContent = currentReader?.name || 'القارئ'; if (play)
    play.textContent = audio.paused ? '▶ تشغيل' : '⏸ إيقاف'; if (mute)
    mute.textContent = audio.muted ? '🔇 مكتوم' : '🔊 صوت'; }
audio.addEventListener('play', syncGlobalMiniPlayer);
audio.addEventListener('pause', syncGlobalMiniPlayer);
audio.addEventListener('volumechange', syncGlobalMiniPlayer);
audio.addEventListener('loadedmetadata', syncGlobalMiniPlayer);
audio.addEventListener('emptied', syncGlobalMiniPlayer);
function closeMiniReaderPlayer() { try {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    audio.currentTime = 0;
    repeatAyahState = null;
    audio.onended = null;
    audio.ontimeupdate = null;
    syncGlobalMiniPlayer();
}
catch (e) {
    console.warn(e);
} }
function openCurrentReaderFromMini(ev) { if (ev?.target?.closest('.miniPlayerActions'))
    return; if (!currentReader)
    return; show('readerDetail'); document.getElementById('readerTitle').textContent = currentReader.name || 'القارئ'; document.getElementById('readerDetailSubtitle').textContent = 'صفحة القارئ • اختر سورة واستمع'; renderSongs(document.getElementById('songSearch')?.value || ''); }
function toggleAudio() { if (!audio.src)
    return; if (audio.paused)
    audio.play().catch(() => { });
else
    audio.pause(); }
function stopAudio() { audio.pause(); audio.currentTime = 0; updateAudioUI(); }
function toggleMute() { audio.muted = !audio.muted; document.getElementById('audioMuteBtn').textContent = audio.muted ? '🔇 مكتوم' : '🔊 الصوت'; updateAudioUI(); }
audio.addEventListener('timeupdate', updateAudioUI);
audio.addEventListener('loadedmetadata', updateAudioUI);
audio.addEventListener('play', updateAudioUI);
audio.addEventListener('pause', updateAudioUI);
audio.addEventListener('ended', updateAudioUI);
audioSeek.addEventListener('input', () => { if (audio.duration)
    audio.currentTime = Number(audioSeek.value) / 100 * audio.duration; });
const S = ["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس", "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];
const RECITERS = [
    { name: 'إبراهيم الأخضر', edition: 'mp3quran', search: ['إبراهيم الأخضر', 'Ibrahim Al-Akdar'] },
    { name: 'أحمد بن علي العجمي', edition: 'mp3quran', search: ['أحمد بن علي العجمي', 'Ahmad Al-Ajmy'] },
    { name: 'إدريس أبكر', edition: 'mp3quran', search: ['إدريس أبكر', 'Idrees Abkr', 'Idrees Abkar'] },
    { name: 'أبو بكر الشاطري', edition: 'mp3quran', search: ['أبو بكر الشاطري', 'Abu Bakr Al Shatri'] },
    { name: 'خالد الجليل', edition: 'mp3quran', search: ['خالد الجليل', 'Khalid Al-Jileel', 'Khalid Al Jileel'] },
    { name: 'سعد الغامدي', edition: 'mp3quran', search: ['سعد الغامدي', 'Saad Al-Ghamdi'] },
    { name: 'سعود الشريم', edition: 'mp3quran', search: ['سعود الشريم', 'Saud Al-Shuraim'] },
    { name: 'صلاح بو خاطر', edition: 'mp3quran', search: ['صلاح بو خاطر', 'Slaah Bukhatir', 'Salah Bukhatir'] },
    { name: 'عبدالباسط عبدالصمد', edition: 'mp3quran', search: ['عبدالباسط عبدالصمد', 'Abdulbasit Abdulsamad'] },
    { name: 'عبدالرحمن السديس', edition: 'mp3quran', search: ['عبدالرحمن السديس', 'Abdulrahman Alsudaes'] },
    { name: 'ناصر القطامي', edition: 'mp3quran', search: ['ناصر القطامي', 'Nasser Al Qatami'] },
    { name: 'ياسر الدوسري', edition: 'mp3quran', search: ['ياسر الدوسري', 'Yasser Al-Dossary'] },
    { name: 'هزاع البلوشي', edition: 'mp3quran', search: ['هزاع البلوشي', 'Hazza Al-Balushi'] },
    { name: 'أحمد النفيس', edition: 'mp3quran', search: ['أحمد النفيس', 'Ahmad Al Nufais'] },
    { name: 'مشاري راشد العفاسي', edition: 'mp3quran', search: ['مشاري راشد العفاسي', 'مشاري العفاسي', 'Mishary Rashid Alafasy'] },
    { name: 'فارس عباد', edition: 'mp3quran', search: ['فارس عباد', 'Fares Abbad'] },
    { name: 'صلاح البدير', edition: 'mp3quran', search: ['صلاح البدير', 'Salah Albudair'] },
    { name: 'أحمد سعود', edition: 'mp3quran', search: ['أحمد سعود', 'Ahmad Saud'] },
    { name: 'خليفة الطنيجي', edition: 'mp3quran', search: ['خليفة الطنيجي', 'Khalifa Altunaiji'] },
    { name: 'صالح آل طالب', edition: 'mp3quran', search: ['صالح آل طالب', 'Saleh Al-Talib'] }
];
RECITERS.forEach((r, i) => { r.id = r.id || ('reader-' + i); });
let currentReader = null, currentSurah = 1, repeat = 'none', n = 0, supabaseClient = null, currentUser = null, readerToken = 0;
function show(id) {
    document.querySelectorAll('.page').forEach(x => x.classList.remove('active'));
    const el = document.getElementById(id);
    if (!el)
        return;
    el.classList.add('active');
    scrollTo(0, 0);
    if (id === 'quranDetail') {
        const rb = document.getElementById('benefitReturnBar');
        if (rb)
            rb.style.display = window._fromQuranBenefitsV58 ? 'block' : 'none';
    }
    if (id === 'adhkar')
        renderAdhkar(currentAdhkarKind || 'صباح');
    if (id === 'adhkarHub') {
        try {
            initAdhkarHub();
        }
        catch (e) {
            console.error(e);
        }
    }
    if (id === 'ruqyah') {
        try {
            renderRuqyah();
            renderRuqyahTexts();
        }
        catch (e) {
            console.error(e);
        }
    }
    if (id === 'mosques') {
        setTimeout(() => setMosqueType(selectedMosqueType), 90);
    }
    const bar = document.getElementById('globalMiniPlayer');
    if (bar && audio && audio.src) {
        bar.classList.toggle('show', id !== 'readerDetail');
        bar.style.display = (id !== 'readerDetail') ? 'flex' : 'none';
    }
}
function toggleDark() { document.body.classList.toggle('dark'); saveSettings(); }
function saveSettings() { try {
    localStorage.setItem('quran-m09-dark', document.body.classList.contains('dark') ? '1' : '0');
}
catch (e) { } }
function loadSettings() { }
let selectedRewaya = 'حفص عن عاصم';
const REWAYA_OPTIONS = ['حفص عن عاصم', 'قالون عن نافع', 'ورش عن نافع', 'الدوري عن أبي عمرو', 'السوسي عن أبي عمرو', 'شعبة عن عاصم', 'البزي عن ابن كثير', 'قنبل عن ابن كثير', 'خلف عن حمزة', 'خلاد عن حمزة', 'أخرى'];
function initRewayaChooser() { const box = document.getElementById('rewayaChooser'); if (!box)
    return; box.innerHTML = REWAYA_OPTIONS.map(r => `<button class="rewayaBtn ${r === selectedRewaya ? 'active' : ''}" onclick="selectRewaya('${r}')">${r}</button>`).join(''); document.getElementById('selectedRewaya').textContent = 'الرواية المختارة: ' + selectedRewaya; }
function selectRewaya(r) { selectedRewaya = r; localStorage.setItem('quran-m09-rewaya', r); initRewayaChooser(); renderSurahs(); initAppLanguage(); }
async function loadSurah(num) { try {
    const edition = selectedRewaya.includes('ورش') ? 'warsh' : selectedRewaya.includes('قالون') ? 'qalon' : 'quran-uthmani';
    const r = await fetch(`https://api.alquran.cloud/v1/surah/${num}/${edition}`);
    const j = await r.json();
    const d = j.data;
    if (!d)
        throw new Error('تعذر تحميل السورة');
    document.getElementById('surahs').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><div><b>${d.number}. ${d.name}</b><div class="mini">الرواية: ${xSafe(selectedRewaya)}</div></div><button class="back" onclick="renderSurahs()">رجوع</button></div><div class="card">${d.ayahs.map(a => `<div class="ayah">${a.text} <span class="mini">﴿${a.numberInSurah}﴾</span></div>`).join('')}</div>`;
    currentSurah = num;
    saveSettings();
}
catch (e) {
    document.getElementById('surahs').innerHTML = '<div class="notice">تعذر تحميل هذه الرواية من المصدر الحالي. جرّب رواية أخرى.</div>';
} }
async function openSurahDetail(num) { try {
    const edition = selectedRewaya.includes('ورش') ? 'warsh' : selectedRewaya.includes('قالون') ? 'qalon' : 'quran-uthmani';
    const r = await fetch(`https://api.alquran.cloud/v1/surah/${num}/${edition}`);
    const j = await r.json();
    const d = j.data;
    if (!d)
        throw new Error('تعذر تحميل السورة');
    currentSurah = num;
    document.getElementById('quranDetailTitle').textContent = `📖 ${d.name}`;
    document.getElementById('quranDetailSubtitle').textContent = `السورة ${d.number} • ${selectedRewaya}`;
    document.getElementById('quranDetailBox').innerHTML = `<div class="mushafToolbar"><div class="group"><button class="zoomBtn" onclick="changeMushafFont(-2)">A−</button><button class="zoomBtn" onclick="changeMushafFont(2)">A+</button><button class="zoomBtn" onclick="changeMushafFont(-4)">تصغير</button><button class="zoomBtn" onclick="changeMushafFont(4)">تكبير</button></div><div class="group"><button onclick="toggleMushafFocus()">📖 وضع القراءة</button><button class="favBtn ${isFavQuran(num) ? 'active' : ''}" onclick="toggleFavQuran(${num});openSurahDetail(${num})">${isFavQuran(num) ? '★ في المفضلة' : '☆ إضافة للمفضلة'}</button></div></div><div class="mushafHeader"><h2>${xSafe(d.name)}</h2><div class="mini">${d.numberOfAyahs} آية • ${xSafe(selectedRewaya)}</div><div class="basmala">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</div></div><div class="quranAyahs" id="mushafText">${d.ayahs.map(a => `<div class="ayah"><span class="ayahNum">${a.numberInSurah}</span>${xSafe(a.text)}</div>`).join('')}</div>`;
    saveSettings();
    show('quranDetail');
}
catch (e) {
    document.getElementById('quranDetailBox').innerHTML = '<div class="notice">تعذر تحميل السورة من المصدر الحالي. جرّب رواية أخرى.</div>';
    show('quranDetail');
} }
let mushafFont = 28;
function changeMushafFont(delta) { mushafFont = Math.max(20, Math.min(38, mushafFont + delta)); document.querySelectorAll('#mushafText .ayah').forEach(x => x.style.fontSize = mushafFont + 'px'); localStorage.setItem('quran-m09-mushaf-font', String(mushafFont)); }
function toggleMushafFocus() { document.body.classList.toggle('mushafFocus'); localStorage.setItem('quran-m09-mushaf-focus', document.body.classList.contains('mushafFocus') ? '1' : '0'); }
function isFavQuran(num) { return readFavStore().quran.some(a => Number(a.number) === Number(num)); }
function toggleFavQuran(num) { const id = `q-${num}`, x = readFavStore(); if (x.quran.some(a => a.id === id))
    favRemove('quran', id);
else
    favAdd('quran', { id, number: Number(num), name: S[num - 1] || 'سورة', rewaya: selectedRewaya }); renderSurahs(document.getElementById('qsearch')?.value || ''); if (document.getElementById('favorites')?.classList.contains('active'))
    renderFavorites('quran'); }
function renderSurahs(q = '') { surahs.innerHTML = S.map((x, i) => ({ x, i })).filter(o => MSH(o.x,q)).map(o => `<div class="listrow" onclick="openSurahDetail(${o.i + 1})"><span class="num">${o.i + 1}</span><b>${o.x}</b><span class="mini">${selectedRewaya}</span><button class="favBtn ${isFavQuran(o.i + 1) ? 'active' : ''}" onclick="event.stopPropagation();toggleFavQuran(${o.i + 1})">${isFavQuran(o.i + 1) ? '★' : '☆'}</button></div>`).join(''); }
qsearch.oninput = e => renderSurahs(e.target.value);
selectedRewaya = localStorage.getItem('quran-m09-rewaya') || selectedRewaya;
initRewayaChooser();
renderSurahs();
async function loadReciters() { readerList.innerHTML = '<div class="notice">⏳ جارٍ تحميل القراء والروايات…</div>'; try {
    const rs = await getMp3QuranReciters();
    const all = [];
    for (const r of rs) {
        for (const m of (r.moshaf || [])) {
            if (!m?.server)
                continue;
            const list = String(m.surah_list || '').split(',').filter(Boolean).map(Number);
            all.push({ id: `mp3-${r.id}-${m.id}`, mp3Id: r.id, name: r.name, edition: 'mp3quran', server: m.server, moshafId: m.id, surahList: list, rewaya: m.name || 'رواية غير محددة', search: [r.name, m.name || ''] });
        }
    }
    all.sort((a, b) => a.name.localeCompare(b.name, 'ar') || a.rewaya.localeCompare(b.rewaya, 'ar'));
    const __all114 = Array.from({ length: 114 }, (_, k) => k + 1);
    for (let k = all.length - 1; k >= 0; k--) {
        const e = all[k];
        if (e.ext && all.some(y => !y.ext && y.name.replace(/\s+/g, '') === e.name.replace(/\s+/g, '')))
            all.splice(k, 1);
    }
    all.sort((a, b) => a.name.localeCompare(b.name, 'ar') || String(a.rewaya).localeCompare(String(b.rewaya), 'ar'));
    RECITERS.splice(0, RECITERS.length, ...all);
    try { relinkCurrentReader(); } catch (e) { }
    migrateOldFavorites();
    buildReaderFilters();
    loadReciterCards();
    initRepeatAyah();
}
catch (e) {
    readerList.innerHTML = '<div class="notice">❌ تعذر تحميل قائمة القراء الآن. أعد المحاولة.</div>';
    console.error(e);
} }
async function openReader(i) { readerToken++; currentReader = RECITERS[i]; if (!currentReader)
    return; readerTitle.textContent = currentReader.name; document.getElementById('readerDetailSubtitle').textContent = 'صفحة القارئ • اختر سورة واستمع'; const readerIndex = RECITERS.indexOf(currentReader); document.getElementById('readerProfile').innerHTML = `<h3>${xSafe(currentReader.name)}</h3><p class="mini">الرواية: ${xSafe(currentReader.rewaya || 'غير محددة')} • ${currentReader.surahList?.length || 0} سورة متاحة</p><button class="favBtn ${isFavReader(currentReader) ? 'active' : ''}" onclick="toggleFavReader(${readerIndex})">${isFavReader(currentReader) ? '★ في المفضلة' : '☆ إضافة للمفضلة'}</button></div>`; playerReciter.textContent = '🎙️ ' + currentReader.name + ' • ' + currentReader.rewaya; const st = document.getElementById('downloadStatus'); st.style.display = 'block'; st.innerHTML = '⏳ جارٍ التحقق من التلاوة…'; renderSongs(); show('readerDetail'); try {
    await ensureAudioUrl((currentReader.surahList || [1])[0]);
    st.style.display = 'none';
    st.innerHTML = '';
}
catch (e) {
    st.innerHTML = '❌ هذه القراءة غير متاحة حاليًا. اختر قراءة أخرى.';
} }
let readerFilter = 'الكل';
function buildReaderFilters() { const box = document.getElementById('readerFilters'); if (!box)
    return; const cats = ['الكل', 'حفص', 'قالون', 'ورش', 'الدوري', 'شعبة', 'البزي', 'قنبل', 'خلف', 'خلاد', 'أخرى']; box.innerHTML = cats.map(c => `<button class="favBtn rwFilter ${readerFilter === c ? 'active' : ''}" onclick="readerFilter='${c}';buildReaderFilters();loadReciterCards(document.getElementById('readerSearch')?.value||'')">${c}</button>`).join(''); }
function readerMatchesFilter(r) { if (readerFilter === 'الكل')
    return true; const x = (r.rewaya || '') + ' ' + (r.name || ''); if (readerFilter === 'أخرى')
    return !/حفص|قالون|ورش|الدوري|شعبة|البزي|قنبل|خلف|خلاد/i.test(x); return x.includes(readerFilter); }
let mp3QuranRecitersPromise = null;
async function getMp3QuranReciters() {
    if (!mp3QuranRecitersPromise)
        mp3QuranRecitersPromise = fetch('https://www.mp3quran.net/api/v3/reciters?language=ar').then(r => { if (!r.ok)
            throw new Error('reciters'); return r.json(); }).then(j => j.reciters || []);
    return mp3QuranRecitersPromise;
}
async function resolveAudioUrl(num) {
    if (currentReader.edition === 'qf') {   /* Quran.com عبر الوسيط (المصدر: Quran.com) */
        const r = await fetch('https://eriawmjzdfbiszklhfrx.supabase.co/functions/v1/quran-proxy?p=chapter_recitations/' + currentReader.qfId + '/' + num), j = await r.json();
        const u = j && j.ok && j.data && j.data.audio_file && j.data.audio_file.audio_url;
        if (!u) throw new Error('qf_audio');
        return /^https?:/i.test(u) ? u : 'https://verses.quran.com/' + u.replace(/^\/+/, '');
    }
    if (currentReader.edition !== 'mp3quran') {
        const bitrate = currentReader.bitrate || 128;
        return `https://cdn.islamic.network/quran/audio-surah/${bitrate}/${currentReader.edition}/${String(num)}.mp3`;
    }
    if (currentReader.server)
        return `${currentReader.server}${String(num).padStart(3, '0')}.mp3`;
    throw new Error('reciter_not_found');
}
function audioUrl(num) {
    if (currentReader?.edition === 'qf')
        return currentReader._resolvedUrls?.[num] || '';
    if (currentReader?.edition === 'mp3quran')
        return currentReader._resolvedUrls?.[num] || '';
    const bitrate = currentReader?.bitrate || 128;
    return `https://cdn.islamic.network/quran/audio-surah/${bitrate}/${currentReader.edition}/${String(num)}.mp3`;
}
async function ensureAudioUrl(num) {
    if (currentReader?.edition !== 'mp3quran' && currentReader?.edition !== 'qf')
        return audioUrl(num);
    currentReader._resolvedUrls = currentReader._resolvedUrls || {};
    if (currentReader._resolvedUrls[num])
        return currentReader._resolvedUrls[num];
    const u = await resolveAudioUrl(num);
    currentReader._resolvedUrls[num] = u;
    return u;
}
const FAV_KEY = 'quran-m09-favorites-v26';
function favDefaults() { return { readers: [], hadiths: [], adhkar: [], quran: [], daily: [], ruqyah: [] }; }
function favScope() { return 'local'; }
function readFavStore() { try {
    const x = JSON.parse(localStorage.getItem(FAV_KEY) || 'null');
    if (x && typeof x === 'object') {
        const out = { ...favDefaults(), ...x };
        for (const k of Object.keys(favDefaults()))
            if (!Array.isArray(out[k]))
                out[k] = [];
        return out;
    }
}
catch { } return favDefaults(); }
function writeFavStore(x) { localStorage.setItem(FAV_KEY, JSON.stringify(x)); }
function migrateDailyFavorites() { try {
    const old = JSON.parse(localStorage.getItem('muslimDailyFavorites') || '[]');
    if (!Array.isArray(old) || !old.length)
        return;
    const x = readFavStore();
    const merged = [...new Set([...(x.daily || []), ...old.map(String)])];
    x.daily = merged;
    writeFavStore(x);
    localStorage.removeItem('muslimDailyFavorites');
}
catch (e) {
    console.warn('daily favorites migration', e);
} }
function normalizeFavId(v) { return String(v ?? '').trim(); }
function favAdd(type, item) { const x = readFavStore(); x[type] = Array.isArray(x[type]) ? x[type] : []; const id = normalizeFavId(item.id); if (!id)
    return; if (!x[type].some(a => normalizeFavId(a.id) === id))
    x[type].push(item); writeFavStore(x); }
function favRemove(type, id) { const x = readFavStore(); x[type] = (x[type] || []).filter(a => normalizeFavId(a.id) !== normalizeFavId(id)); writeFavStore(x); }
function migrateOldFavorites() {
    const x = readFavStore();
    try {
        const old = (type) => JSON.parse(localStorage.getItem(`quran-m09-favorites:guest:${type}`) || '[]');
        for (const id of old('readers')) {
            const r = RECITERS.find(r => readerFavId(r) === String(id));
            if (r)
                favAdd('readers', { id: readerFavId(r), name: r.name, rewaya: r.rewaya || '', mp3Id: r.mp3Id || '', server: r.server || '', edition: r.edition || 'mp3quran', surahList: r.surahList || [] });
        }
        for (const i of old('hadiths')) {
            const h = HADITHS[Number(i)];
            if (h)
                favAdd('hadiths', { id: `h-${i}`, text: h.text, source: h.source, grade: h.grade, category: h.category });
        }
        for (const id of old('adhkar')) {
            const [kind, i] = String(id).split(':');
            const z = (ADHKAR[kind] || [])[Number(i)];
            if (z)
                favAdd('adhkar', { id: `z-${kind}-${i}`, kind, index: Number(i), text: z.text, count: z.count, source: z.source });
        }
        for (const id of old('quran')) {
            const n = Number(id);
            if (S[n - 1])
                favAdd('quran', { id: `q-${n}`, number: n, name: S[n - 1], rewaya: selectedRewaya });
        }
    }
    catch (e) {
        console.warn('favorite migration', e);
    }
    try {
        const oldR = JSON.parse(localStorage.getItem('muslimRuqyahFavorites') || '[]');
        if (Array.isArray(oldR) && oldR.length) {
            for (const i of oldR) {
                const idx = Number(i);
                if (Number.isInteger(idx))
                    favAdd('ruqyah', { id: `rq-${idx}`, index: idx, title: 'نص الرقية', text: '', source: '' });
            }
        }
    }
    catch (e) { }
    try {
        const legacy = JSON.parse(localStorage.getItem('quran_m09alaroud_favorites_v2510') || 'null');
        if (legacy) {
            for (const r of legacy.reciters || []) {
                if (r?.name)
                    favAdd('readers', { id: readerFavId(r), name: r.name, rewaya: r.rewaya || '', mp3Id: r.mp3Id || '' });
            }
            for (const h of legacy.hadiths || []) {
                if (h?.text)
                    favAdd('hadiths', { id: normalizeFavId(h.id) || `h-${Date.now()}-${Math.random()}`, text: h.text, source: h.source || '', grade: h.grade || '', category: h.category || '' });
            }
            for (const z of legacy.adhkar || []) {
                if (z?.text)
                    favAdd('adhkar', { id: normalizeFavId(z.id) || `z-${Date.now()}-${Math.random()}`, text: z.text, count: z.count || 1, source: z.source || '', kind: z.kind || '' });
            }
            for (const q of legacy.quran || []) {
                const n = Number(q.number || q.id);
                if (S[n - 1])
                    favAdd('quran', { id: `q-${n}`, number: n, name: S[n - 1], rewaya: q.rewaya || selectedRewaya });
            }
        }
    }
    catch (e) { }
}
function readFavs(type) { const x = readFavStore(); return (x[type] || []).map(a => a.id); }
function writeFavs(type, arr) { const x = readFavStore(); const old = x[type] || []; x[type] = arr.map(id => old.find(a => String(a.id) === String(id)) || ({ id: String(id) })); writeFavStore(x); }
function toggleFavHadith(i) { const h = HADITHS[Number(i)]; if (!h)
    return; const id = `h-${i}`, x = readFavStore(); if ((x.hadiths || []).some(a => a.id === id))
    favRemove('hadiths', id);
else
    favAdd('hadiths', { id, text: h.text, source: h.source, grade: h.grade, category: h.category }); renderHadith(); renderFavorites('hadiths'); }
function toggleFavAdhkar(kind, i) { const z = (ADHKAR[kind] || [])[Number(i)]; if (!z)
    return; const id = `z-${kind}-${i}`, x = readFavStore(); if ((x.adhkar || []).some(a => a.id === id))
    favRemove('adhkar', id);
else
    favAdd('adhkar', { id, kind, index: Number(i), text: z.text, count: z.count, source: z.source }); renderAdhkar(currentAdhkarKind || 'صباح'); renderFavorites('adhkar'); }
function isFavHadith(i) { return readFavStore().hadiths.some(a => a.id === `h-${i}`); }
function isFavAdhkar(kind, i) { return readFavStore().adhkar.some(a => a.id === `z-${kind}-${i}`); }
/* آيفون/آيباد بنظام قديم (iOS 15 فما دون) لا يشغّل بعض الملفات الصوتية: نوضّح أن السبب من النظام لا من الموقع */
function iosOldNote() { const m = /(iPhone|iPad|iPod).*? OS (\d+)[_.]/.exec(navigator.userAgent || ''); return m && +m[2] <= 15 ? ' — السبب من نظام iOS لديك لأنه قديم، حدّث النظام' : ''; }
/* بحث القرّاء: بالاسم أو الرواية (حفص، ورش…) أو الأسلوب (حدر، تحقيق، مجوّد، مرتّل) — كل كلمة يجب أن تتطابق مع أي حقل */
function rdrNorm(t) { return String(t == null ? '' : t).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي'); }
const RDR_AL = [[/حفص/, 'حفص hafs hafz'], [/شعبه/, 'شعبه shuba shuaba shubah'], [/ورش/, 'ورش warsh'], [/قالون/, 'قالون qalun qaloon'], [/دوري/, 'الدوري دوري douri duri'], [/سوسي/, 'السوسي سوسي susi soosi'], [/بزي/, 'البزي بزي bazzi'], [/قنبل/, 'قنبل qunbul'], [/خلاد/, 'خلاد khallad'], [/هشام/, 'هشام hisham'], [/ذكوان/, 'ابن ذكوان ibn dhakwan'], [/خلف/, 'خلف khalaf'], [/حدر/, 'حدر الحدر hadr'], [/تحقيق/, 'تحقيق tahqiq'], [/تدوير/, 'تدوير tadweer'], [/مجود/, 'مجود مجوّد تجويد mujawwad'], [/مرتل|ترتيل/, 'مرتل ترتيل murattal'], [/معلم/, 'المصحف المعلم معلم teacher']];
function rdrMatch(r, q) {
    const tokens = rdrNorm(q).replace(/حذر/g, 'حدر').split(/\s+/).filter(Boolean); if (!tokens.length) return true;
    const base = [r.name, r.rewaya].concat(r.search || []).map(rdrNorm), joined = base.join(' ');
    RDR_AL.forEach(a => { if (a[0].test(joined)) base.push(rdrNorm(a[1])); });
    return tokens.every(t => base.some(h => h.includes(t)) || base.some(h => { try { return MSH(h, t); } catch (e) { return false; } }));
}
function loadReciterCards(q = '') { const query = (q || '').trim().toLowerCase(); const items = RECITERS.map((r, i) => ({ r, i })).filter(o => readerMatchesFilter(o.r) && (!query || rdrMatch(o.r, query))); readerList.innerHTML = items.map(o => `<div class="reader" data-reciter-index="${o.i}" onclick="openReader(${o.i})"><div class="readerTop"><button class="favBtn ${isFavReader(o.r) ? 'active' : ''}" onclick="event.stopPropagation();toggleFavReader(${o.i})">${isFavReader(o.r) ? '★ مفضل' : '☆ مفضل'}</button></div><b>${xSafe(o.r.name)}</b><small>${xSafe(o.r.rewaya)} • ${o.r.surahList.length} سورة</small></div>`).join('') || '<div class="favEmpty" style="grid-column:1/-1">لا يوجد قارئ/رواية مطابقة.</div>';  }
function renderFavorites(type = 'readers') {
    const box = document.getElementById('favoritesList');
    if (!box)
        return;
    document.querySelectorAll('.favCategoryBtn').forEach(b => b.classList.toggle('active', b.dataset.fav === type));
    const x = readFavStore();
    if (type === 'readers') {
        const arr = x.readers || [];
        box.innerHTML = `<div class="favCategoryCard"><h3>🎙️ المشايخ والقراء</h3>${arr.length ? arr.map(r => `<div class="favItem"><div class="main"><b>${xSafe(r.name || 'قارئ')}</b><small class="mini">${xSafe(r.rewaya || '')}</small></div><div class="controls">${favActionBtn('فتح', 'openFavoriteReader(\'' + String(r.id).replaceAll("'", "\\'") + '\')', 'primary')}${favActionBtn('إزالة', 'toggleFavReaderById(\'' + String(r.id).replaceAll("'", "\\'") + '\')', 'favBtn active')}</div></div>`).join('') : '<div class="v2510-empty">لم تضف أي شيخ أو قارئ بعد.</div>'}</div>`;
    }
    else if (type === 'hadiths') {
        const arr = x.hadiths || [];
        box.innerHTML = `<div class="favCategoryCard"><h3>📜 الأحاديث</h3>${arr.length ? arr.map(h => `<div class="favItem"><div class="main"><b>${xSafe(h.text || 'حديث')}</b><small class="mini">${xSafe(h.source || '')} • ${xSafe(h.grade || '')}</small></div><div class="controls">${String(h.id).startsWith('hb-') ? '' : favActionBtn('فتح', 'openFavoriteHadith(\'' + String(h.id).replaceAll("'", "\\'") + '\')', 'primary')}${favActionBtn('إزالة', 'removeFavorite(\'hadiths\',\'' + String(h.id).replaceAll("'", "\\'") + '\')', 'favBtn active')}</div></div>`).join('') : '<div class="v2510-empty">لم تضف أي حديث بعد.</div>'}</div>`;
    }
    else if (type === 'adhkar') {
        const arr = x.adhkar || [];
        box.innerHTML = `<div class="favCategoryCard"><h3>🤲 الأذكار</h3>${arr.length ? arr.map(z => `<div class="favItem"><div class="main"><b>${xSafe(z.text || 'ذكر')}</b><small class="mini">${xSafe(z.kind || '')} • ${z.count || 1} مرات • ${xSafe(z.source || '')}</small></div><div class="controls">${z.index == null ? '' : favActionBtn('فتح', 'openFavoriteAdhkar(\'' + String(z.kind || 'صباح').replaceAll("'", "\\'") + '\',' + Number(z.index ?? 0) + ')', 'primary')}${favActionBtn('إزالة', 'removeFavorite(\'adhkar\',\'' + String(z.id).replaceAll("'", "\\'") + '\')', 'favBtn active')}</div></div>`).join('') : '<div class="v2510-empty">لم تضف أي ذكر بعد.</div>'}</div>`;
    }
    else if (type === 'daily') {
        const arr = dailyFavs();
        const all = DAILY_BASE.reduce((a, z) => { a[z.id] = z; return a; }, {});
        all.morning = { id: 'morning', title: 'أذكار الصباح', desc: 'بحسب الوقت الحالي' };
        all.evening = { id: 'evening', title: 'أذكار المساء', desc: 'بحسب الوقت الحالي' };
        all.duha = { id: 'duha', title: 'صلاة الضحى', desc: 'بحسب وقت الشروق والظهر' };
        all.witr = { id: 'witr', title: 'الوتر وقيام الليل', desc: 'من بعد العشاء إلى الفجر' };
        if (new Date().getDay() === 5)
            all.kahf = { id: 'kahf', title: 'سورة الكهف', desc: 'من أعمال يوم الجمعة' };
        if (new Date().getDay() === 1 || new Date().getDay() === 4)
            all.fast = { id: 'fast', title: 'صيام الاثنين والخميس', desc: 'عمل اليوم' };
        box.innerHTML = `<div class="favCategoryCard"><h3>☀️ أعمال اليوم</h3>${arr.length ? arr.map(id => { const z = all[id] || { id, title: id, desc: '' }; return `<div class="favItem"><div class="main"><b>${xSafe(z.title)}</b><small class="mini">${xSafe(z.desc)}</small></div><div class="controls">${favActionBtn('إزالة', 'toggleDailyFavorite(\'' + String(id).replaceAll("'", "\\'") + "\')", 'favBtn active')}</div></div>`; }).join('') : '<div class="v2510-empty">لم تضف أي عمل بعد.</div>'}</div>`;
    }
    else if (type === 'ruqyah') {
        const arr = x.ruqyah || [];
        box.innerHTML = `<div class="favCategoryCard"><h3>🕋 الرقية الشرعية</h3>${arr.length ? arr.map(z => `<div class="favItem"><div class="main"><b>${xSafe(z.title || 'نص الرقية')}</b><small class="mini">${xSafe(z.source || '')}</small></div><div class="controls"><button class="primary" onclick="openFavoriteRuqyah(${Number(z.index ?? 0)})">فتح</button><button class="favBtn active" onclick="toggleRuqyahFavorite(${Number(z.index ?? 0)})">إزالة</button></div></div>`).join('') : '<div class="v2510-empty">لم تضف أي نص للرقية بعد.</div>'}</div>`;
    }
    else {
        const arr = x.quran || [];
        box.innerHTML = `<div class="favCategoryCard"><h3>📖 القرآن والسور</h3>${arr.length ? arr.map(q => `<div class="favItem"><div class="main"><b>${q.number || ''}. ${xSafe(q.name || 'سورة')}</b><small class="mini">${xSafe(q.rewaya || '')}</small></div><div class="controls">${favActionBtn('فتح', 'openSurahDetail(' + Number(q.number) + ')', 'primary')}${favActionBtn('إزالة', 'removeFavorite(\'quran\',\'' + String(q.id).replaceAll("'", "\\'") + '\')', 'favBtn active')}</div></div>`).join('') : '<div class="v2510-empty">لم تضف أي سورة بعد.</div>'}</div>`;
    }
}
function openFavoriteReader(id) { const r = RECITERS.find(r => readerFavId(r) === String(id)); if (r) {
    openReader(RECITERS.indexOf(r));
    return;
} const saved = readFavStore().readers.find(r => String(r.id) === String(id)); if (saved) {
    currentReader = { ...saved, edition: 'mp3quran', server: saved.server || '', surahList: saved.surahList || [] };
    readerTitle.textContent = saved.name;
    playerReciter.textContent = '🎙️ ' + saved.name + ' • ' + (saved.rewaya || '');
    document.getElementById('readerProfile').innerHTML = `<div class="detailIcon">🎙️</div><h3>${xSafe(saved.name)}</h3><p class="mini">الرواية: ${xSafe(saved.rewaya || '')}</p>`;
    renderSongs();
    show('readerDetail');
} }
function openFavoriteHadith(id) {
    const h = readFavStore().hadiths.find(x => String(x.id) === String(id));
    if (!h)
        return;
    const idx = (HADITHS || []).findIndex(x => String(x.id || '') === String(h.originalId || '') || x.text === h.text);
    document.getElementById('hadithDetailBox').innerHTML = `<div class="detailHero card"><div class="detailIcon">📜</div><h2>الحديث</h2><div class="detailText">${xSafe(h.text || '')}</div><p class="mini">📚 ${xSafe(h.source || '')} • الدرجة: ${xSafe(h.grade || '')}</p><div class="controls" style="justify-content:center"><button class="favBtn active" onclick="removeFavorite('hadiths','${String(h.id).replaceAll("'", "\\'")}');show('hadithDetail')">إزالة من المفضلة</button></div></div>`;
    show('hadithDetail');
}
function openFavoriteAdhkar(kind, i) { openAdhkarDetail(kind, i); }
function openFavoriteRuqyah(i) { show('ruqyah'); setTimeout(() => { const el = document.getElementById('ruqyahTexts'); el?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); }
function removeFavorite(type, id) { favRemove(type, id); renderFavorites(document.getElementById('favoritesType')?.value || type); if (type === 'hadiths')
    renderHadith(); if (type === 'adhkar')
    renderAdhkar(currentAdhkarKind || 'صباح'); if (type === 'quran')
    renderSurahs(document.getElementById('qsearch')?.value || ''); if (type === 'readers')
    loadReciterCards(document.getElementById('readerSearch')?.value || ''); }
function readerFavId(r) { return String(r?.id || r?.mp3Id || r?.name || '').trim(); }
function isFavReader(r) { return readFavStore().readers.some(a => String(a.id) === readerFavId(r)); }
function toggleFavReader(i) { const r = RECITERS[i]; if (!r)
    return; const id = readerFavId(r), x = readFavStore(); if (x.readers.some(a => String(a.id) === id))
    favRemove('readers', id);
else
    favAdd('readers', { id, name: r.name, rewaya: r.rewaya || '', mp3Id: r.mp3Id || '', server: r.server || '', edition: r.edition || 'mp3quran', surahList: r.surahList || [] }); loadReciterCards(document.getElementById('readerSearch')?.value || ''); if (document.getElementById('favorites')?.classList.contains('active'))
    renderFavorites('readers'); }
function toggleFavReaderById(id) { if (readFavStore().readers.some(a => String(a.id) === String(id)))
    favRemove('readers', id);
else {
    const r = RECITERS.find(r => readerFavId(r) === String(id));
    if (r)
        favAdd('readers', { id: readerFavId(r), name: r.name, rewaya: r.rewaya || '', mp3Id: r.mp3Id || '', server: r.server || '', edition: r.edition || 'mp3quran', surahList: r.surahList || [] });
} renderFavorites('readers'); loadReciterCards(document.getElementById('readerSearch')?.value || ''); }
function downloadedKey(num) { return `quran-m09-download:${currentReader?.id || 'unknown'}:${num}`; }
function downloadLabel(num) { return isDownloaded(num) ? '✓ محفوظ' : '⬇ تحميل'; }
function isDownloaded(num) { return localStorage.getItem(downloadedKey(num)) === '1'; }
function renderSongs(q = '') { const avail = new Set(currentReader?.surahList?.length ? currentReader.surahList : Array.from({ length: 114 }, (_, i) => i + 1)); songList.innerHTML = S.map((x, i) => ({ x, i })).filter(o => avail.has(o.i + 1) && MSH(o.x,q)).map(o => { const num = o.i + 1; const done = isDownloaded(num); return `<div class="listrow" onclick="playSurah(${num})"><div class="rowMain"><span class="num">${num}</span><b>${xSafe(o.x)}</b></div><button class="downloadBtn" onclick="event.stopPropagation();playSurah(${num})">▶ استماع</button><button class="downloadBtn ${done ? 'downloaded' : ''}" onclick="event.stopPropagation();downloadSurah(${num})">${downloadLabel(num)}</button></div>`; }).join(''); }
function xSafe(v) { return v.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); }
const DB_NAME = 'quran-m09-offline-v2', DB_STORE = 'audio';
function openAudioDB() { return new Promise((resolve, reject) => { const r = indexedDB.open(DB_NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore(DB_STORE); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); }
async function saveBlob(key, blob) { const db = await openAudioDB(); return new Promise((resolve, reject) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).put(blob, key); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); }; }); }
async function getBlob(key) { const db = await openAudioDB(); return new Promise((resolve, reject) => { const tx = db.transaction(DB_STORE, 'readonly'); const r = tx.objectStore(DB_STORE).get(key); r.onsuccess = () => { db.close(); resolve(r.result || null); }; r.onerror = () => { db.close(); reject(r.error); }; }); }
async function downloadSurah(num) {
    if (!currentReader)
        return;
    const token = readerToken;
    const status = document.getElementById('downloadStatus');
    status.style.display = 'block';
    status.innerHTML = 'جارٍ تحديد ملف السورة…';
    let url;
    try {
        url = await ensureAudioUrl(num);
    }
    catch (e) {
        status.innerHTML = '❌ تعذر العثور على تلاوة هذا القارئ الآن.';
        return;
    }
    if (token !== readerToken)
        return;
    status.innerHTML = `جارٍ تحميل <b>${xSafe(S[num - 1])}</b>…<div class="progress"><span id="downloadProgress"></span></div><div class="mini" id="downloadText">0%</div><div class="controls" style="margin-top:10px"><button id="pauseDownloadBtn" onclick="pauseDownload()">⏸ إيقاف مؤقت</button><button id="resumeDownloadBtn" onclick="resumeDownload()" style="display:none">▶ استئناف</button><button onclick="cancelDownload()">✕ إلغاء</button></div>`;
    try {
        if (window.downloadTask)
            cancelDownload(true);
        const task = window.downloadTask = { num, url, token, chunks: [], received: 0, total: 0, type: 'audio/mpeg', paused: false, cancelled: false, reader: null };
        await continueDownload(task);
    }
    catch (e) {
        if (window.downloadTask && window.downloadTask.token === token && !window.downloadTask.cancelled) {
            status.innerHTML = '❌ تعذر تنزيل السورة. جرّب مرة أخرى مع اتصال إنترنت ثابت.';
            console.error(e);
        }
    }
}
async function continueDownload(task) {
    const status = document.getElementById('downloadStatus');
    const headers = { mode: 'cors', cache: 'no-store' };
    if (task.received > 0)
        headers.headers = { 'Range': `bytes=${task.received}-` };
    const response = await fetch(task.url, headers);
    if (!response.ok && !(task.received > 0 && response.status === 416))
        throw new Error('network');
    if (task.received > 0 && response.status === 200) {
        task.chunks = [];
        task.received = 0;
        task.total = Number(response.headers.get('Content-Length')) || 0;
    }
    else if (!task.total) {
        const length = Number(response.headers.get('Content-Length')) || 0;
        task.total = task.received + length;
    }
    task.type = response.headers.get('Content-Type') || task.type;
    const reader = response.body?.getReader();
    task.reader = reader;
    if (!reader) {
        const blob = await response.blob();
        task.chunks = [blob];
        task.received += blob.size;
        task.total = task.total || task.received;
        return finishDownload(task);
    }
    while (true) {
        const part = await reader.read();
        if (part.done)
            break;
        task.chunks.push(part.value);
        task.received += part.value.byteLength;
        if (task.cancelled)
            return;
        if (task.paused) {
            try {
                await reader.cancel();
            }
            catch (e) { }
            ;
            task.reader = null;
            return updateDownloadUI(task);
        }
        updateDownloadUI(task);
    }
    task.reader = null;
    if (task.total && task.received >= task.total)
        return finishDownload(task);
    if (!task.total)
        return finishDownload(task);
    throw new Error('incomplete');
}
function updateDownloadUI(task) {
    const bar = document.getElementById('downloadProgress'), txt = document.getElementById('downloadText'), pause = document.getElementById('pauseDownloadBtn'), resume = document.getElementById('resumeDownloadBtn');
    const pct = task.total ? Math.min(100, Math.round(task.received / task.total * 100)) : 0;
    if (bar && task.total)
        bar.style.width = pct + '%';
    if (txt)
        txt.textContent = task.total ? `${pct}% — ${(task.received / 1024 / 1024).toFixed(1)} MB` : `تم تنزيل ${(task.received / 1024 / 1024).toFixed(1)} MB`;
    if (pause)
        pause.style.display = task.paused ? 'none' : 'inline-block';
    if (resume)
        resume.style.display = task.paused ? 'inline-block' : 'none';
    if (task.paused && txt)
        txt.textContent = '⏸ متوقف مؤقتًا — ' + (task.total ? `${Math.round(task.received / task.total * 100)}%` : `${(task.received / 1024 / 1024).toFixed(1)} MB`);
}
function pauseDownload() { const t = window.downloadTask; if (!t)
    return; t.paused = true; updateDownloadUI(t); }
async function resumeDownload() { const t = window.downloadTask; if (!t || !t.paused)
    return; t.paused = false; updateDownloadUI(t); try {
    await continueDownload(t);
}
catch (e) {
    if (!t.cancelled) {
        document.getElementById('downloadStatus').innerHTML = '❌ تعذر استئناف التنزيل. جرّب مرة أخرى.';
        console.error(e);
    }
} }
function cancelDownload(silent = false) { const t = window.downloadTask; if (!t)
    return; t.cancelled = true; t.paused = false; try {
    t.reader?.cancel();
}
catch (e) { } ; window.downloadTask = null; if (!silent) {
    const status = document.getElementById('downloadStatus');
    status.innerHTML = 'تم إلغاء التنزيل.';
    renderSongs(songSearch.value);
} }
async function finishDownload(task) {
    if (task.cancelled)
        return;
    const blob = new Blob(task.chunks, { type: task.type });
    await saveBlob(downloadedKey(task.num), blob);
    localStorage.setItem(downloadedKey(task.num), '1');
    localStorage.setItem('quran-m09-download-meta:' + downloadedKey(task.num), JSON.stringify({ readerId: currentReader?.id || '', readerName: currentReader?.name || 'القارئ', readerRewaya: currentReader?.rewaya || '', surah: Number(task.num), surahName: S[task.num - 1] || '' }));
    const bar = document.getElementById('downloadProgress');
    if (bar)
        bar.style.width = '100%';
    const txt = document.getElementById('downloadText');
    if (txt)
        txt.textContent = '100%';
    const status = document.getElementById('downloadStatus');
    status.innerHTML = `✅ تم حفظ <b>${xSafe(S[task.num - 1])}</b> للاستماع بدون إنترنت.`;
    window.downloadTask = null;
    renderSongs(songSearch.value);
}
async function getOfflineBlob(num) { try {
    return await getBlob(downloadedKey(num));
}
catch (e) {
    return null;
} }
songSearch.oninput = e => renderSongs(e.target.value);
async function playSurah(num) { if (!currentReader)
    return; currentSurah = num; now.textContent = '⏳ جاري تجهيز ' + S[num - 1]; try {
    const blob = await getOfflineBlob(num);
    if (blob) {
        if (window._offlineObjectUrl)
            URL.revokeObjectURL(window._offlineObjectUrl);
        window._offlineObjectUrl = URL.createObjectURL(blob);
        audio.src = window._offlineObjectUrl;
    }
    else {
        const url = await ensureAudioUrl(num);
        audio.src = url;
    }
    now.textContent = '▶ ' + S[num - 1];
    audioTitle.textContent = '🎙️ ' + (currentReader.name || 'القارئ') + ' — ' + S[num - 1];
    await audio.play();
    updateAudioUI();
    syncGlobalMiniPlayer();
}
catch (e) {
    const _ec = audio.error ? audio.error.code : 0;
    const _em = { 1: 'أُلغي التحميل', 2: 'خطأ في الشبكة', 3: 'تعذّر فك الترميز', 4: 'الملف غير موجود أو غير مدعوم' }[_ec] || (e && e.name === 'NotAllowedError' ? 'منع المتصفح التشغيل — اضغط تشغيل مرة أخرى' : (e && e.message) || '');
    now.dataset.mFail = '1';
    now.textContent = window.__mAuto ? '🔄 نجرّب مصدرًا آخر لـ ' + S[num - 1] + '…' : '❌ تعذر تشغيل ' + S[num - 1] + ' لهذا القارئ الآن' + (_em ? ' (' + _em + ')' : '') + iosOldNote();
    console.error(e, audio.src);
} saveSettings(); }
function nextSurah() { const a = currentReader?.surahList?.length ? currentReader.surahList : Array.from({ length: 114 }, (_, i) => i + 1), k = a.indexOf(currentSurah), n = a[k < 0 ? 0 : (k + 1) % a.length]; playSurah(n); }
function previousSurah() { const a = currentReader?.surahList?.length ? currentReader.surahList : Array.from({ length: 114 }, (_, i) => i + 1), k = a.indexOf(currentSurah), n = a[k <= 0 ? a.length - 1 : k - 1]; playSurah(n); }
function repeatMode(m) {
    repeat = repeat === m ? 'none' : m;
    [repeatOne, repeatAll].forEach(btn => btn?.classList.remove('active'));
    const activeBtn = repeat === 'one' ? repeatOne : repeat === 'all' ? repeatAll : null;
    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.setAttribute('aria-pressed', 'true');
    }
    [repeatOne, repeatAll].forEach(btn => { if (btn && btn !== activeBtn)
        btn.setAttribute('aria-pressed', 'false'); });
    syncGlobalMiniPlayer?.();
}
audio.addEventListener('ended', () => { if (repeat === 'one') {
    audio.currentTime = 0;
    audio.play();
}
else if (repeat === 'all') {
    nextSurah();
} });
const ADHKAR = {
    'صباح': [
        { text: 'أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.', count: 1, source: 'حصن المسلم' },
        { text: 'رضيت بالله ربًا، وبالإسلام دينًا، وبمحمد صلى الله عليه وسلم نبيًا.', count: 3, source: 'حصن المسلم' },
        { text: 'سبحان الله وبحمده.', count: 100, source: 'صحيح مسلم' }
    ],
    'مساء': [
        { text: 'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.', count: 1, source: 'حصن المسلم' },
        { text: 'رضيت بالله ربًا، وبالإسلام دينًا، وبمحمد صلى الله عليه وسلم نبيًا.', count: 3, source: 'حصن المسلم' },
        { text: 'سبحان الله وبحمده.', count: 100, source: 'صحيح مسلم' }
    ],
    'نوم': [
        { text: 'باسمك اللهم أموت وأحيا.', count: 1, source: 'صحيح البخاري' },
        { text: 'سبحان الله.', count: 33, source: 'صحيح البخاري ومسلم' },
        { text: 'الحمد لله.', count: 33, source: 'صحيح البخاري ومسلم' },
        { text: 'الله أكبر.', count: 34, source: 'صحيح البخاري ومسلم' }
    ],
    'صلاة': [
        { text: 'سبحان ربي العظيم.', count: 3, source: 'ذكر مشروع في الركوع' },
        { text: 'سبحان ربي الأعلى.', count: 3, source: 'ذكر مشروع في السجود' },
        { text: 'رب اغفر لي.', count: 3, source: 'من أذكار الصلاة' }
    ],
    'طعام': [
        { text: 'بسم الله.', count: 1, source: 'من هدي النبي صلى الله عليه وسلم' },
        { text: 'الحمد لله الذي أطعمني هذا ورزقنيه من غير حول مني ولا قوة.', count: 1, source: 'سنن أبي داود والترمذي' }
    ]
};
ADHKAR['بعد الصلاة'] = [
    { text: 'أستغفر الله.', count: 3, source: 'صحيح مسلم' },
    { text: 'اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام.', count: 1, source: 'صحيح مسلم' },
    { text: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.', count: 1, source: 'صحيح مسلم' }
];
ADHKAR['استيقاظ'] = [
    { text: 'الحمد لله الذي أحيانا بعدما أماتنا وإليه النشور.', count: 1, source: 'صحيح البخاري' },
    { text: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، الحمد لله وسبحان الله والله أكبر.', count: 1, source: 'صحيح البخاري' }
];
ADHKAR['منزل'] = [
    { text: 'بسم الله ولجنا، وبسم الله خرجنا، وعلى ربنا توكلنا.', count: 1, source: 'سنن أبي داود' },
    { text: 'اللهم إني أسألك خير المولج وخير المخرج، بسم الله ولجنا وبسم الله خرجنا وعلى الله ربنا توكلنا.', count: 1, source: 'سنن أبي داود' }
];
ADHKAR['مسجد'] = [
    { text: 'اللهم افتح لي أبواب رحمتك.', count: 1, source: 'صحيح مسلم' },
    { text: 'اللهم إني أسألك من فضلك.', count: 1, source: 'صحيح مسلم' }
];
ADHKAR['سفر'] = [
    { text: 'سبحان الذي سخر لنا هذا وما كنا له مقرنين وإنا إلى ربنا لمنقلبون.', count: 1, source: 'القرآن الكريم، الزخرف 13-14' },
    { text: 'اللهم إنا نسألك في سفرنا هذا البر والتقوى، ومن العمل ما ترضى.', count: 1, source: 'صحيح مسلم' }
];
ADHKAR['استغفار'] = [
    { text: 'أستغفر الله وأتوب إليه.', count: 100, source: 'صحيح البخاري' },
    { text: 'رب اغفر لي وتب علي إنك أنت التواب الرحيم.', count: 100, source: 'سنن أبي داود والترمذي' }
];
ADHKAR['صباح'].push({ text: 'اللهم إني أسألك العفو والعافية في الدنيا والآخرة.', count: 1, source: 'سنن أبي داود وابن ماجه' }, { text: 'اللهم فاطر السماوات والأرض، عالم الغيب والشهادة، رب كل شيء ومليكه، أعوذ بك من شر نفسي ومن شر الشيطان وشركه.', count: 1, source: 'سنن أبي داود والترمذي' });
ADHKAR['مساء'].push({ text: 'اللهم إني أسألك العفو والعافية في الدنيا والآخرة.', count: 1, source: 'سنن أبي داود وابن ماجه' }, { text: 'أعوذ بكلمات الله التامات من شر ما خلق.', count: 3, source: 'صحيح مسلم' });
ADHKAR['نوم'].push({ text: 'اللهم قني عذابك يوم تبعث عبادك.', count: 3, source: 'سنن أبي داود والترمذي' }, { text: 'اللهم باسمك أموت وأحيا.', count: 1, source: 'صحيح البخاري' });
ADHKAR['بعد الصلاة'].push({ text: 'سبحان الله والحمد لله والله أكبر، ثلاثًا وثلاثين، ويختم المائة بلا إله إلا الله وحده لا شريك له.', count: 1, source: 'صحيح مسلم' });
let currentAdhkarKind = 'صباح';
function renderAdhkar(kind = 'صباح') { currentAdhkarKind = kind; const box = document.getElementById('adhkarList'); if (!box)
    return; box.innerHTML = (ADHKAR[kind] || []).map((z, i) => `<div class="card clickableDetail" onclick="openAdhkarDetail('${kind}',${i})"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><b>${xSafe(z.text)}</b><p class="mini">${z.count} مرات • ${xSafe(z.source)}</p></div><button class="favBtn ${isFavAdhkar(kind, i) ? 'active' : ''}" onclick="event.stopPropagation();toggleFavAdhkar('${kind}',${i})">${isFavAdhkar(kind, i) ? '★' : '☆'}</button></div><div class="controls"><button class="primary" onclick="event.stopPropagation();openAdhkarDetail('${kind}',${i})">فتح الذكر</button></div></div>`).join(''); }
function hadithAudioUrl(book, id) { return ''; }
function hadithBookFromSource(source) {
    const t = String(source || '');
    if (t.includes('البخاري'))
        return 'bukhari';
    if (t.includes('مسلم'))
        return 'muslim';
    return '';
}
function hadithNumberFromSource(source) {
    const t = String(source || '');
    const m = t.match(/(?:حديث|Hadith)\s*(\d+)/i);
    return m ? m[1] : '';
}
function playHumanHadith(i, bookOverride = '', idOverride = '') {
    const h = (HADITHS || [])[Number(i)];
    if (!h)
        return;
    const book = bookOverride || hadithBookFromSource(h.source);
    const id = idOverride || hadithNumberFromSource(h.source);
    if (!book || !id) {
        showToast('لا يوجد تسجيل بشري موثّق مرتبط بهذا الحديث حاليًا. لن يتم تشغيل صوت آلي.');
        return;
    }
    playHadithHumanUrl(hadithAudioUrl(book, id), `${book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم'} • حديث ${id}`);
}
let hadithHumanAudio = null;
function playHadithHumanUrl(url, label = 'تسجيل بشري للحديث') { showToast('تمت إزالة تسجيلات الصوت من الصحيحين.'); }
function showHumanAudioNotice(kind) {
    showToast(kind === 'hadith' ? 'التسجيلات هنا بشرية فقط. لا يوجد صوت روبوتي.' : 'التسجيلات هنا بشرية فقط. لا يوجد صوت روبوتي.');
}
function showToast(msg) { let t = document.getElementById('appToast'); if (!t) {
    t = document.createElement('div');
    t.id = 'appToast';
    t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:9999;background:#173f34;color:#fff;padding:12px 16px;border-radius:12px;box-shadow:0 8px 30px #0003;max-width:min(90vw,520px);text-align:center';
    document.body.appendChild(t);
} t.textContent = msg; t.style.display = 'block'; clearTimeout(window.__toastTimer); window.__toastTimer = setTimeout(() => t.style.display = 'none', 4200); }
function playHumanAdhkar(kind, i) {
    const z = (ADHKAR[kind] || [])[Number(i)];
    if (!z)
        return;
    const url = z.audio || z.audioUrl || z.mp3 || '';
    if (url)
        playHadithHumanUrl(url, 'تسجيل بشري للذكر');
    else
        showHumanAudioNotice('adhkar');
}
const HADITHS = [
    { text: 'إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى.', source: 'صحيح البخاري، حديث 1؛ وصحيح مسلم، حديث 1907', grade: 'صحيح', category: 'عام' },
    { text: 'إنما الصبر عند الصدمة الأولى.', source: 'صحيح البخاري، حديث 1283؛ وصحيح مسلم، حديث 926', grade: 'صحيح', category: 'الصبر والحزن' },
    { text: 'ما يصيب المسلم من نصب ولا وصب ولا هم ولا حزن ولا أذى ولا غم حتى الشوكة يشاكها إلا كفّر الله بها من خطاياه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'البلاء والصبر' },
    { text: 'من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'المسلم من سلم المسلمون من لسانه ويده.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'خيركم من تعلم القرآن وعلمه.', source: 'صحيح البخاري، حديث 5027', grade: 'صحيح', category: 'القرآن' },
    { text: 'من صام رمضان إيمانًا واحتسابًا غفر له ما تقدم من ذنبه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصيام' },
    { text: 'بني الإسلام على خمس.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'العبادات' },
    { text: 'إن الصدق يهدي إلى البر، وإن البر يهدي إلى الجنة.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'من يرد الله به خيرًا يفقهه في الدين.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'العلم' },
    { text: 'الدين النصيحة.', source: 'صحيح مسلم', grade: 'صحيح', category: 'الآداب' },
    { text: 'من لا يرحم لا يرحم.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الرحمة' },
    { text: 'المؤمن للمؤمن كالبنيان يشد بعضه بعضًا.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخوة' },
    { text: 'يسروا ولا تعسروا، وبشروا ولا تنفروا.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الآداب' },
    { text: 'الطهور شطر الإيمان.', source: 'صحيح مسلم', grade: 'صحيح', category: 'الطهارة' },
    { text: 'أحب الأعمال إلى الله أدومها وإن قل.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'العبادات' },
    { text: 'من قام رمضان إيمانًا واحتسابًا غفر له ما تقدم من ذنبه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصيام' },
    { text: 'من حج هذا البيت فلم يرفث ولم يفسق رجع كيوم ولدته أمه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الحج' },
    { text: 'الصدقة لا تنقص المال.', source: 'صحيح مسلم', grade: 'صحيح', category: 'الصدقة' },
    { text: 'من سلك طريقًا يلتمس فيه علمًا سهل الله له به طريقًا إلى الجنة.', source: 'صحيح مسلم', grade: 'صحيح', category: 'العلم' },
    { text: 'الكلمة الطيبة صدقة.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصدقة' },
    { text: 'من كان يؤمن بالله واليوم الآخر فليكرم ضيفه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الآداب' },
    { text: 'ليس الشديد بالصرعة، إنما الشديد الذي يملك نفسه عند الغضب.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'تبسمك في وجه أخيك لك صدقة.', source: 'سنن الترمذي', grade: 'حسن', category: 'الأخلاق' },
    { text: 'اتقوا النار ولو بشق تمرة، فمن لم يجد فبكلمة طيبة.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصدقة' },
    { text: 'الدين النصيحة.', source: 'صحيح مسلم', grade: 'صحيح', category: 'الدين' },
    { text: 'يسروا ولا تعسروا، وبشروا ولا تنفروا.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'من لا يرحم لا يرحم.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الرحمة' },
    { text: 'المؤمن للمؤمن كالبنيان يشد بعضه بعضًا.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخوة' },
    { text: 'الطهور شطر الإيمان.', source: 'صحيح مسلم', grade: 'صحيح', category: 'الطهارة' },
    { text: 'اتق الله حيثما كنت، وأتبع السيئة الحسنة تمحها، وخالق الناس بخلق حسن.', source: 'سنن الترمذي، حديث 1987', grade: 'حسن', category: 'الأخلاق' },
    { text: 'قل آمنت بالله ثم استقم.', source: 'صحيح مسلم، حديث 38', grade: 'صحيح', category: 'الاستقامة' },
    { text: 'لا تحقرن من المعروف شيئًا ولو أن تلقى أخاك بوجه طلق.', source: 'صحيح مسلم، حديث 2626', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'من غشنا فليس منا.', source: 'صحيح مسلم، حديث 101', grade: 'صحيح', category: 'المعاملات' },
    { text: 'المسلم أخو المسلم لا يظلمه ولا يخذله ولا يحقره.', source: 'صحيح مسلم، حديث 2564', grade: 'صحيح', category: 'الأخوة' },
    { text: 'لا ضرر ولا ضرار.', source: 'سنن ابن ماجه، حديث 2340؛ وله شواهد', grade: 'صحيح بمجموع طرقه عند عدد من أهل العلم', category: 'المعاملات' },
    { text: 'من سلك طريقًا يلتمس فيه علمًا سهل الله له به طريقًا إلى الجنة.', source: 'صحيح مسلم، حديث 2699', grade: 'صحيح', category: 'العلم' },
    { text: 'إذا مات ابن آدم انقطع عمله إلا من ثلاث: صدقة جارية، أو علم ينتفع به، أو ولد صالح يدعو له.', source: 'صحيح مسلم، حديث 1631', grade: 'صحيح', category: 'الصدقة' },
    { text: 'من دل على خير فله مثل أجر فاعله.', source: 'صحيح مسلم، حديث 1893', grade: 'صحيح', category: 'الخير' },
    { text: 'من صلى علي واحدة صلى الله عليه بها عشرًا.', source: 'صحيح مسلم، حديث 408', grade: 'صحيح', category: 'الصلاة على النبي' },
    { text: 'البخيل من ذكرت عنده فلم يصل علي.', source: 'سنن الترمذي، حديث 3546', grade: 'حسن صحيح عند الترمذي', category: 'الصلاة على النبي' },
    { text: 'أكثروا من الصلاة علي يوم الجمعة وليلة الجمعة.', source: 'سنن البيهقي، وله شواهد', grade: 'وردت فيه روايات، ودرجاتها متفاوتة', category: 'الجمعة' },
    { text: 'من قرأ حرفًا من كتاب الله فله به حسنة، والحسنة بعشر أمثالها.', source: 'سنن الترمذي، حديث 2910', grade: 'حسن صحيح', category: 'القرآن' },
    { text: 'اقرؤوا القرآن فإنه يأتي يوم القيامة شفيعًا لأصحابه.', source: 'صحيح مسلم، حديث 804', grade: 'صحيح', category: 'القرآن' },
    { text: 'خيركم من تعلم القرآن وعلمه.', source: 'صحيح البخاري، حديث 5027', grade: 'صحيح', category: 'القرآن' },
    { text: 'لا تجعلوا بيوتكم مقابر، إن الشيطان ينفر من البيت الذي تقرأ فيه سورة البقرة.', source: 'صحيح مسلم، حديث 780', grade: 'صحيح', category: 'القرآن' },
    { text: 'الصلوات الخمس والجمعة إلى الجمعة ورمضان إلى رمضان مكفرات لما بينهن إذا اجتنبت الكبائر.', source: 'صحيح مسلم، حديث 233', grade: 'صحيح', category: 'الصلاة' },
    { text: 'أقرب ما يكون العبد من ربه وهو ساجد، فأكثروا الدعاء.', source: 'صحيح مسلم، حديث 482', grade: 'صحيح', category: 'الصلاة' },
    { text: 'صلوا كما رأيتموني أصلي.', source: 'صحيح البخاري، حديث 631', grade: 'صحيح', category: 'الصلاة' },
    { text: 'مفتاح الصلاة الطهور، وتحريمها التكبير، وتحليلها التسليم.', source: 'سنن أبي داود والترمذي، بألفاظ متقاربة', grade: 'صححه عدد من أهل العلم', category: 'الصلاة' },
    { text: 'إذا أقيمت الصلاة فلا صلاة إلا المكتوبة.', source: 'صحيح مسلم، حديث 710', grade: 'صحيح', category: 'الصلاة' },
    { text: 'من حافظ على أربع ركعات قبل الظهر وأربع بعدها حرمه الله على النار.', source: 'سنن الترمذي، حديث 428', grade: 'حسن', category: 'النوافل' },
    { text: 'ركعتا الفجر خير من الدنيا وما فيها.', source: 'صحيح مسلم، حديث 725', grade: 'صحيح', category: 'النوافل' },
    { text: 'من صلى البردين دخل الجنة.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصلاة' },
    { text: 'أحب الصلاة إلى الله صلاة داود، وأحب الصيام إلى الله صيام داود.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصيام' },
    { text: 'تسحروا فإن في السحور بركة.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصيام' },
    { text: 'إذا جاء رمضان فتحت أبواب الجنة وغلقت أبواب النار وصفدت الشياطين.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'رمضان' },
    { text: 'من فطر صائمًا كان له مثل أجره غير أنه لا ينقص من أجر الصائم شيئًا.', source: 'سنن الترمذي، حديث 807', grade: 'صحيح', category: 'الصيام' },
    { text: 'الحج المبرور ليس له جزاء إلا الجنة.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الحج' },
    { text: 'العمرة إلى العمرة كفارة لما بينهما، والحج المبرور ليس له جزاء إلا الجنة.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الحج' },
    { text: 'من كان يؤمن بالله واليوم الآخر فلا يؤذ جاره.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الجوار' },
    { text: 'والله لا يؤمن، والله لا يؤمن، والله لا يؤمن. قيل: من يا رسول الله؟ قال: الذي لا يأمن جاره بوائقه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الجوار' },
    { text: 'من كان يؤمن بالله واليوم الآخر فليصل رحمه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'صلة الرحم' },
    { text: 'ليس الواصل بالمكافئ، ولكن الواصل الذي إذا قطعت رحمه وصلها.', source: 'صحيح البخاري، حديث 5991', grade: 'صحيح', category: 'صلة الرحم' },
    { text: 'من أحب أن يبسط له في رزقه وينسأ له في أثره فليصل رحمه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'صلة الرحم' },
    { text: 'أنا وكافل اليتيم في الجنة هكذا.', source: 'صحيح البخاري، حديث 5304', grade: 'صحيح', category: 'الرحمة' },
    { text: 'الساعي على الأرملة والمسكين كالمجاهد في سبيل الله.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصدقة' },
    { text: 'من لا يرحم الناس لا يرحمه الله.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الرحمة' },
    { text: 'ليس منا من لم يرحم صغيرنا ويعرف شرف كبيرنا.', source: 'سنن الترمذي، حديث 1920', grade: 'حسن صحيح', category: 'الرحمة' },
    { text: 'إن الله كتب الإحسان على كل شيء.', source: 'صحيح مسلم، حديث 1955', grade: 'صحيح', category: 'الإحسان' },
    { text: 'إن الله جميل يحب الجمال.', source: 'صحيح مسلم، حديث 91', grade: 'صحيح', category: 'الآداب' },
    { text: 'لا يدخل الجنة من كان في قلبه مثقال ذرة من كبر.', source: 'صحيح مسلم، حديث 91', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'الحياء لا يأتي إلا بخير.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الأخلاق' },
    { text: 'من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'اللسان' },
    { text: 'من حسن إسلام المرء تركه ما لا يعنيه.', source: 'سنن الترمذي، حديث 2317', grade: 'حسن', category: 'الآداب' },
    { text: 'اتقوا الظلم فإن الظلم ظلمات يوم القيامة.', source: 'صحيح مسلم، حديث 2578', grade: 'صحيح', category: 'العدل' },
    { text: 'أد الأمانة إلى من ائتمنك، ولا تخن من خانك.', source: 'سنن أبي داود والترمذي، بألفاظ متقاربة', grade: 'حسن عند عدد من أهل العلم', category: 'المعاملات' },
    { text: 'المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف، وفي كل خير.', source: 'صحيح مسلم، حديث 2664', grade: 'صحيح', category: 'الإيمان' },
    { text: 'احرص على ما ينفعك، واستعن بالله، ولا تعجز.', source: 'صحيح مسلم، حديث 2664', grade: 'صحيح', category: 'الإيمان' },
    { text: 'عجبًا لأمر المؤمن إن أمره كله خير.', source: 'صحيح مسلم، حديث 2999', grade: 'صحيح', category: 'الإيمان' },
    { text: 'ما يصيب المسلم من نصب ولا وصب ولا هم ولا حزن ولا أذى ولا غم حتى الشوكة يشاكها إلا كفر الله بها من خطاياه.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصبر' },
    { text: 'إنما الصبر عند الصدمة الأولى.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الصبر' },
    { text: 'من يرد الله به خيرًا يصب منه.', source: 'صحيح البخاري، حديث 5645', grade: 'صحيح', category: 'الصبر' },
    { text: 'لا طيرة، ويعجبني الفأل الصالح.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'التوكل' },
    { text: 'احفظ الله يحفظك، احفظ الله تجده تجاهك.', source: 'سنن الترمذي، حديث 2516', grade: 'حسن صحيح', category: 'الإيمان' },
    { text: 'إذا سألت فاسأل الله، وإذا استعنت فاستعن بالله.', source: 'سنن الترمذي، حديث 2516', grade: 'حسن صحيح', category: 'التوكل' },
    { text: 'الطهور شطر الإيمان، والحمد لله تملأ الميزان.', source: 'صحيح مسلم، حديث 223', grade: 'صحيح', category: 'الذكر' },
    { text: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن: سبحان الله وبحمده، سبحان الله العظيم.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الذكر' },
    { text: 'من قال سبحان الله وبحمده في يوم مائة مرة حطت خطاياه وإن كانت مثل زبد البحر.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الذكر' },
    { text: 'لا حول ولا قوة إلا بالله كنز من كنوز الجنة.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الذكر' },
    { text: 'من قال لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، في يوم مائة مرة كانت له عدل عشر رقاب.', source: 'صحيح البخاري وصحيح مسلم', grade: 'صحيح', category: 'الذكر' }
];
let currentHadithCategory = 'الكل';
function renderHadith() { if (!document.getElementById('hadithList'))
    return; const q = (document.getElementById('hadithSearch')?.value || '').trim(); const list = HADITHS.map((h, i) => ({ h, i })).filter(o => (currentHadithCategory === 'الكل' || o.h.category === currentHadithCategory) && (!q || MSH(o.h.text,q) || MSH(o.h.source,q) || MSH(o.h.category,q))); const box = document.getElementById('hadithList'); box.innerHTML = list.length ? list.map(o => `<div class="card"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div style="font-size:calc(21px*var(--v105-fs,1));line-height:1.95">${xSafe(o.h.text)}</div><button class="favBtn ${isFavHadith(o.i) ? 'active' : ''}" onclick="toggleFavHadith(${o.i})">${isFavHadith(o.i) ? '★' : '☆'}</button></div><p class="mini">📚 ${xSafe(o.h.source)} • الدرجة: ${xSafe(o.h.grade)} • التصنيف: ${xSafe(o.h.category)}</p></div>`).join('') : '<div class="card favEmpty">لا توجد نتائج.</div>'; }
function initHadithCategories() { if (!document.getElementById('hadithCategories'))
    return; const cats = ['الكل', ...new Set(HADITHS.map(h => h.category))]; document.getElementById('hadithCategories').innerHTML = cats.map(c => `<button class="${c === 'الكل' ? 'active' : ''}" onclick="currentHadithCategory='${c}';initHadithCategories();renderHadith()">${c}</button>`).join(''); }
function loadHadith() { initHadithCategories(); renderHadith(); }
async function initRepeatAyah() {
    const s = document.getElementById('repeatSurah'), r = document.getElementById('repeatReciter');
    if (!s || !r)
        return;
    s.innerHTML = S.map((name, i) => `<option value="${i + 1}">${i + 1}. ${xSafe(name)}</option>`).join('');
    r.innerHTML = RECITERS.map((x, i) => `<option value="${i}">${xSafe(x.name)} — ${xSafe(x.rewaya)}</option>`).join('');
    document.getElementById('repeatReaderSearch')?.addEventListener('input', filterRepeatReaders);
    const saved = Number(localStorage.getItem('quran-m09-repeat-surah') || 1);
    s.value = saved;
    updateRepeatTo();
}
async function updateRepeatTo() {
    const from = document.getElementById('repeatFrom'), to = document.getElementById('repeatTo'), surah = document.getElementById('repeatSurah');
    if (!from || !to || !surah)
        return;
    const n = Number(surah.value || 1);
    try {
        const j = await fetch(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`);
        const d = await j.json();
        const max = d.data?.numberOfAyahs || 1;
        from.max = max;
        to.max = max;
        if (Number(from.value) > max)
            from.value = max;
        if (Number(to.value) > max)
            to.value = max;
        to.value = Math.max(Number(to.value || 1), Number(from.value || 1));
    }
    catch (e) { }
}
let repeatAyahState = null;
function filterRepeatReaders() { const q = (document.getElementById('repeatReaderSearch')?.value || '').toLowerCase(); const r = document.getElementById('repeatReciter'); if (!r)
    return; const keep = RECITERS.map((x, i) => ({ x, i })).filter(o => !q || MSH(o.x.name,q) || MSH(o.x.rewaya,q)); r.innerHTML = keep.map(o => `<option value="${o.i}">${xSafe(o.x.name)} — ${xSafe(o.x.rewaya)}</option>`).join(''); }
const AYAH_AUDIO_EDITIONS = {
    'ماهر المعيقلي': 'ar.mahermuaiqly', 'مشاري راشد العفاسي': 'ar.alafasy', 'مشاري العفاسي': 'ar.alafasy', 'عبدالرحمن السديس': 'ar.abdurrahmaansudais', 'سعود الشريم': 'ar.saoodshuraym', 'أحمد بن علي العجمي': 'ar.ahmedajamy', 'أحمد العجمي': 'ar.ahmedajamy', 'أبو بكر الشاطري': 'ar.shaatree', 'عبدالباسط عبدالصمد': 'ar.abdulsamad', 'عبد الباسط عبدالصمد': 'ar.abdulsamad', 'هاني الرفاعي': 'ar.hanirifai', 'محمد أيوب': 'ar.muhammadayyoub', 'محمد جبريل': 'ar.muhammadjibreel', 'الحصري': 'ar.husary'
};
const SURAH_AYAH_OFFSETS = [0, 7, 286, 493, 669, 789, 954, 1160, 1235, 1364, 1473, 1596, 1705, 1750, 1802, 1900, 2029, 2140, 2250, 2348, 2483, 2595, 2673, 2791, 2855, 2935, 3159, 3252, 3340, 3409, 3469, 3503, 3533, 3606, 3660, 3705, 3788, 3876, 3945, 3994, 4058, 4133, 4218, 4272, 4325, 4414, 4473, 4517, 4545, 4583, 4612, 4630, 4675, 4722, 4774, 4799, 4841, 4885, 4945, 4983, 5076, 5104, 5150, 5168, 5187, 5209, 5223, 5264, 5316, 5375, 5414, 5455, 5493, 5531, 5596, 5622, 5672, 5692, 5710, 5731, 5758, 5800, 5831, 5851, 5864, 5881, 5893, 5909, 5930, 5948, 5967, 5993, 6016, 6043, 6058, 6073, 6083, 6090, 6098, 6106, 6115, 6124, 6130, 6138, 6146, 6154, 6161, 6168, 6176, 6183, 6190, 6197, 6204, 6211, 6218, 6225, 6232];
function ayahEditionForReader(r) { const name = String(r?.name || ''); for (const k of Object.keys(AYAH_AUDIO_EDITIONS)) {
    if (name.includes(k))
        return AYAH_AUDIO_EDITIONS[k];
} return null; }
let repeatAyahAudio = null;
async function startAyahRepeat() {
    stopAyahRepeat(true);
    const surah = Number(document.getElementById('repeatSurah').value), from = Number(document.getElementById('repeatFrom').value), to = Number(document.getElementById('repeatTo').value), ri = Number(document.getElementById('repeatReciter').value), r = RECITERS[ri], status = document.getElementById('repeatAyahStatus');
    if (!r || from < 1 || to < from) {
        status.textContent = 'اختر نطاقًا صحيحًا.';
        return;
    }
    const edition = ayahEditionForReader(r);
    if (!edition) {
        status.textContent = '⚠️ التكرار المتتابع غير متاح لهذا القارئ.';
        return;
    }
    const urls = [];
    for (let a = from; a <= to; a++) {
        const global = (SURAH_AYAH_OFFSETS[surah - 1] || 0) + a;
        urls.push(`https://cdn.islamic.network/quran/audio/128/${edition}/${global}.mp3`);
    }
    repeatAyahState = { mode: 'ayah-dedicated', surah, from, to, index: 0, urls, reader: r, stopped: false };
    repeatAyahAudio = document.createElement('audio');
    repeatAyahAudio.preload = 'auto';
    repeatAyahAudio.playsInline = true;
    repeatAyahAudio.setAttribute('playsinline', '');
    repeatAyahAudio.setAttribute('webkit-playsinline', '');
    const playIndex = async () => { const st = repeatAyahState; if (!st || st.stopped)
        return; const u = st.urls[st.index]; repeatAyahAudio.pause(); repeatAyahAudio.src = u; repeatAyahAudio.load(); status.textContent = `⏳ تجهيز الآية ${st.from + st.index} من ${S[surah - 1]} — ${r.name}`; try {
        await new Promise((resolve, reject) => { let done = false; const ok = () => { if (done)
            return; done = true; cleanup(); resolve(); }; const bad = () => { if (done)
            return; done = true; cleanup(); reject(new Error('audio')); }; const cleanup = () => { repeatAyahAudio.removeEventListener('canplay', ok); repeatAyahAudio.removeEventListener('error', bad); }; repeatAyahAudio.addEventListener('canplay', ok, { once: true }); repeatAyahAudio.addEventListener('error', bad, { once: true }); setTimeout(ok, 5000); });
        await repeatAyahAudio.play();
        status.textContent = `🔁 الآية ${st.from + st.index} من ${S[surah - 1]} — ${r.name}`;
    }
    catch (e) {
        status.textContent = 'اضغط بدء التكرار مرة أخرى للسماح بتشغيل الصوت.';
    } };
    repeatAyahAudio.onended = async () => { const st = repeatAyahState; if (!st || st.stopped)
        return; st.index = (st.index + 1) % st.urls.length; await playIndex(); };
    document.body.appendChild(repeatAyahAudio);
    await playIndex();
    localStorage.setItem('quran-m09-repeat-surah', String(surah));
}
function stopAyahRepeat(silent = false) { if (repeatAyahState)
    repeatAyahState.stopped = true; repeatAyahState = null; if (repeatAyahAudio) {
    repeatAyahAudio.onended = null;
    repeatAyahAudio.pause();
    repeatAyahAudio.removeAttribute('src');
    repeatAyahAudio.load();
    repeatAyahAudio.remove();
    repeatAyahAudio = null;
} if (!silent)
    document.getElementById('repeatAyahStatus').textContent = '⏹ تم إيقاف التكرار والتلاوة نهائيًا.'; }
async function ensureAudioUrlForReader(reader, num) { if (reader._resolvedUrls?.[num])
    return reader._resolvedUrls[num]; if (reader.server) {
    reader._resolvedUrls = reader._resolvedUrls || {};
    reader._resolvedUrls[num] = `${reader.server}${String(num).padStart(3, '0')}.mp3`;
    return reader._resolvedUrls[num];
} throw new Error('no-audio'); }
const DAILY_BASE = [
    { id: 'morning', title: 'أذكار الصباح', desc: 'ابدأ يومك بذكر الله', icon: '🌅', action: "show('adhkar');renderAdhkar('صباح')" },
    { id: 'quran', title: 'ورد القرآن', desc: 'اقرأ ما تيسر من كتاب الله', icon: '📖', action: "show('quran')" },
    { id: 'evening', title: 'أذكار المساء', desc: 'اختم يومك بذكر الله', icon: '🌇', action: "show('adhkar');renderAdhkar('مساء')" },
    { id: 'salawat', title: 'الصلاة على النبي ﷺ', desc: 'أكثر من الصلاة والسلام على محمد ﷺ', icon: '🤍', action: "alert('اللهم صل وسلم على نبينا محمد ﷺ')" }
];
function dailyFavs() { try {
    return readFavStore().daily || [];
}
catch (e) {
    return [];
} }
function toggleDailyFavorite(id) { const x = readFavStore(); x.daily = Array.isArray(x.daily) ? x.daily : []; const key = String(id); const i = x.daily.indexOf(key); if (i >= 0)
    x.daily.splice(i, 1);
else
    x.daily.push(key); writeFavStore(x); renderDaily(); if (document.getElementById('favorites')?.classList.contains('active'))
    renderFavorites('daily'); }
function dailyTimeContext() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const t = {};
    const toMin = v => { if (!v)
        return null; const m = String(v).match(/(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
    const f = toMin(t.Fajr), sr = toMin(t.Sunrise), du = toMin(t.Dhuhr), as = toMin(t.Asr), ma = toMin(t.Maghrib), is = toMin(t.Isha);
    const inRange = (a, b) => a != null && b != null && (a <= b ? mins >= a && mins < b : mins >= a || mins < b);
    return { mins, f, sr, du, as, ma, is, inRange };
}
function renderDaily() {
    const box = document.getElementById('dailyList');
    if (!box)
        return;
    const fav = dailyFavs(), day = new Date().getDay(), ctx = dailyTimeContext();
    const rows = [];
    const add = (x, when) => rows.push({ ...x, when });
    if (day === 5)
        add({ id: 'kahf', title: 'سورة الكهف', desc: 'متاح اليوم — من أعمال يوم الجمعة', icon: '📜', action: "show('quran')", extraButtons: [['🎧 الاستماع', "show('readers')"]] }, 'اليوم');
    if (day === 1 || day === 4)
        add({ id: 'fast', title: 'صيام الاثنين والخميس', desc: 'عمل مرتبط بيوم الاثنين أو الخميس', icon: '🌙', action: "alert('نسأل الله القبول')" }, 'اليوم');
    if (ctx.f != null && ctx.sr != null && ctx.inRange(ctx.f, ctx.sr))
        add({ id: 'morning', title: 'أذكار الصباح', desc: 'الوقت الحالي مناسب لأذكار الصباح', icon: '🌅', action: "show('adhkar');renderAdhkar('صباح')" }, 'متاح الآن');
    if (ctx.as != null && ctx.is != null && ctx.inRange(ctx.as, ctx.is))
        add({ id: 'evening', title: 'أذكار المساء', desc: 'الوقت الحالي مناسب لأذكار المساء', icon: '🌇', action: "show('adhkar');renderAdhkar('مساء')" }, 'متاح الآن');
    add({ id: 'quran', title: 'ورد القرآن', desc: 'يمكنك جعل لك وردًا من القرآن في أي وقت', icon: '📖', action: "show('quran')" }, 'متاح دائمًا');
    add({ id: 'salawat', title: 'الصلاة على النبي ﷺ', desc: 'ذكر صالح في جميع الأوقات', icon: '🤍', action: "alert('اللهم صل وسلم على نبينا محمد ﷺ')" }, 'متاح دائمًا');
    if (!rows.length)
        return box.innerHTML = '<div class="card favEmpty">لا يوجد عمل مرتبط بهذا الوقت حاليًا.</div>';
    box.innerHTML = rows.map(x => `<div class="card dailyCard"><div class="dailyTop"><span class="dailyIcon">${x.icon}</span><div><h3>${xSafe(x.title)}</h3><p class="mini">${xSafe(x.desc)}</p><small class="timeBadge">${xSafe(x.when)}</small></div><button class="favBtn ${fav.includes(String(x.id)) ? 'active' : ''}" onclick="toggleDailyFavorite('${String(x.id).replaceAll("'", "\\'")}')">${fav.includes(String(x.id)) ? '★' : '☆'}</button></div><button class="primary" onclick="${x.action}">فتح</button></div>`).join('');
}
let selectedMosqueType = localStorage.getItem('muslimMosqueType') || 'mosques';
window._liveLocation = null;
function getSelectedLocation() { return window._liveLocation || null; }
function setSelectedLocation(lat, lon, label, accuracy) { window._liveLocation = { lat: Number(lat), lon: Number(lon), label: label || 'موقع GPS', accuracy: Number(accuracy || 0) }; updateLocationLabels(); return window._liveLocation; }
function updateLocationLabels() { const x = getSelectedLocation(); const text = x ? `📍 الموقع الحالي • دقة تقريبية ${Math.round(x.accuracy || 0)}م` : '📍 جارٍ تحديد موقعك بدقة عالية…'; ['selectedLocationQibla', 'selectedLocationMosques'].forEach(id => { const e = document.getElementById(id); if (e)
    e.textContent = text; }); }
function handleLivePosition(p) { return setSelectedLocation(p.coords.latitude, p.coords.longitude, 'موقع GPS', p.coords.accuracy); }
function startHighAccuracyLocationWatch() {
    if (!navigator.geolocation) {
        updateLocationLabels();
        return;
    }
    if (window._geoWatchId != null)
        return;
    const opts = { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 };
    window._geoWatchId = navigator.geolocation.watchPosition(p => { handleLivePosition(p); updateLocationLabels(); }, () => { updateLocationLabels(); }, opts);
    navigator.geolocation.getCurrentPosition(p => { handleLivePosition(p); updateLocationLabels(); }, () => { }, opts);
}
function refreshLiveLocation(target) {
    const el = target === 'qibla' ? document.getElementById('qiblaText') : document.getElementById('mosqueStatus');
    if (el)
        el.textContent = '⏳ جارٍ تحديث موقعك بدقة عالية…';
    if (!navigator.geolocation) {
        if (el)
            el.textContent = 'المتصفح لا يدعم تحديد الموقع.';
        return;
    }
    navigator.geolocation.getCurrentPosition(p => { handleLivePosition(p); updateLocationLabels(); if (el)
        el.textContent = `✓ تم تحديث الموقع • دقة تقريبية ${Math.round(p.coords.accuracy || 0)}م`; if (target === 'mosques')
        findMosques(); }, () => { if (el)
        el.textContent = 'تعذر الحصول على الموقع. اسمح بالموقع من إعدادات المتصفح.'; }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
}
function useDeviceLocation(target) { refreshLiveLocation(target); }
function setMosqueType(type) { selectedMosqueType = type === 'women' ? 'women' : 'mosques'; localStorage.setItem('muslimMosqueType', selectedMosqueType); document.querySelectorAll('#mosqueTypeChooser .pill').forEach(b => b.classList.toggle('active', b.dataset.mtype === selectedMosqueType)); const st = document.getElementById('mosqueStatus'); if (st)
    st.textContent = selectedMosqueType === 'women' ? 'سيتم البحث عن مصليات/أماكن صلاة تشير بياناتها بوضوح إلى إتاحة النساء.' : 'سيتم البحث عن المساجد الأقرب.'; }
function mosqueWomenTagged(t) { const female = String(t.female || t.women || t['female:access'] || '').toLowerCase(); return ['yes', 'designated', 'only'].includes(female) || String(t['female:conditional'] || '').trim() !== '' || /women|female|نساء|للنساء|مصلى نساء|نساء فقط/i.test(String(t.description || '')); }
async function findMosques() {
    const st = document.getElementById('mosqueStatus'), list = document.getElementById('mosqueList');
    if (!st || !list)
        return;
    const loc = getSelectedLocation();
    if (!loc) {
        st.textContent = '📍 جارٍ تحديد موقعك تلقائيًا…';
        refreshLiveLocation('mosques');
        return;
    }
    list.innerHTML = '';
    st.textContent = '⏳ يبحث عن الأقرب ثم يوسع البحث تلقائيًا…';
    const endpoints = ['https://overpass.private.coffee/api/interpreter'];
    const radii = [1000, 3000, 7000, 15000];
    const all = [];
    const seen = new Set();
    try {
        for (const radius of radii) {
            const { lat, lon } = loc;
            const q = `[out:json][timeout:35];(nwr[amenity=place_of_worship][religion=muslim](around:${radius},${lat},${lon});nwr[building=mosque](around:${radius},${lat},${lon});nwr[place_of_worship=mosque](around:${radius},${lat},${lon});nwr[place_of_worship=musalla](around:${radius},${lat},${lon});nwr[name~"مسجد|جامع|مصلى|mosque|masjid|musalla|mushalla",i](around:${radius},${lat},${lon}););out center tags;`;
            const responses = await Promise.allSettled(endpoints.map(ep => fetch(ep + '?data=' + encodeURIComponent(q), { cache: 'no-store' }).then(r => { if (!r.ok)
                throw Error('HTTP ' + r.status); return r.json(); })));
            for (const rr of responses)
                if (rr.status === 'fulfilled')
                    for (const e of (rr.value?.elements || [])) {
                        const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
                        if (la == null || lo == null)
                            continue;
                        const t = e.tags || {};
                        const isMusalla = String(t.place_of_worship || '').toLowerCase() === 'musalla' || /مصلى|musalla|mushalla/i.test(String(t.name || ''));
                        if (selectedMosqueType === 'women' && !mosqueWomenTagged(t))
                            continue;
                        if (selectedMosqueType !== 'women' && isMusalla && String(t.female || t.women || '').toLowerCase() === 'no')
                            continue;
                        const rad = Math.PI / 180, R = 6371, d = 2 * R * Math.asin(Math.sqrt(Math.sin((la - lat) * rad / 2) ** 2 + Math.cos(lat * rad) * Math.cos(la * rad) * Math.sin((lo - lon) * rad / 2) ** 2));
                        const key = (la.toFixed(5) + ',' + lo.toFixed(5));
                        if (seen.has(key))
                            continue;
                        seen.add(key);
                        all.push({ d, name: t.name_ar || t['name:ar'] || t.name || (isMusalla ? 'مصلى' : 'مسجد'), la, lo, isMusalla });
                    }
            all.sort((a, b) => a.d - b.d);
            renderMosqueResults(all, st, list, radius);
            if (all.length >= 12)
                break;
        }
        all.sort((a, b) => a.d - b.d);
        renderMosqueResults(all, st, list, radii[radii.length - 1]);
    }
    catch (e) {
        st.textContent = 'تعذر البحث الآن. تحقق من الإنترنت وحاول مرة أخرى.';
        console.error(e);
    }
}
function renderMosqueResults(arr, st, list, radius) { const shown = arr.slice(0, 100); if (!shown.length) {
    st.textContent = `لم نجد نتائج في نطاق ${radius / 1000} كم من بيانات المصادر الحالية. سنستمر عند توسيع البحث.`;
    return;
} list.innerHTML = shown.map(x => `<div class="mosqueItem"><div><b>${x.isMusalla ? '🤲' : '🕌'} ${xSafe(x.name)}</b><div class="mini">${x.d < 1 ? (x.d * 1000).toFixed(0) + ' متر' : x.d.toFixed(2) + ' كم'} تقريبًا</div></div><button onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}','_blank')">الاتجاهات</button></div>`).join(''); st.textContent = `✓ وجدنا ${shown.length} نتيجة، مرتبة من الأقرب إلى الأبعد.`; }
function hijriToGregorianDay(hy, hm, hd) { return null; }
async function renderCalendarInfo() { const box = document.getElementById('dateInfo'), occ = document.getElementById('occasionsList'); if (!box)
    return; box.textContent = '⏳ جارٍ جلب التاريخ الهجري…'; try {
    const d = new Date(), g = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
    const r = await fetch(`https://api.aladhan.com/v1/gToH?date=${g}`);
    const j = await r.json();
    const h = j.data?.hijri;
    box.innerHTML = `<div style="font-size:calc(22px*var(--v105-fs,1))">${d.toLocaleDateString('ar-LY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div><div style="font-size:calc(26px*var(--v105-fs,1));margin-top:8px">${h ? `${h.day} ${h.month.ar} ${h.year} هـ` : '—'}</div>`;
    const occasions = [['1', 'محرم', 'رأس السنة الهجرية'], ['10', 'محرم', 'عاشوراء'], ['12', 'ربيع الأول', 'المولد النبوي'], ['27', 'رجب', 'الإسراء والمعراج'], ['15', 'شعبان', 'ليلة النصف من شعبان'], ['1', 'رمضان', 'بداية رمضان'], ['1', 'شوال', 'عيد الفطر'], ['9', 'ذو الحجة', 'يوم عرفة'], ['10', 'ذو الحجة', 'عيد الأضحى']];
    occ.innerHTML = occasions.map(o => `<div class="mosqueItem"><b>${o[0]} ${o[1]}</b><span>${o[2]}</span></div>`).join('');
}
catch (e) {
    box.textContent = 'تعذر جلب التاريخ الهجري.';
} }
async function convertTodayToHijri() { const d = new Date(), g = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`; try {
    const j = await (await fetch(`https://api.aladhan.com/v1/gToH?date=${g}`)).json();
    const h = j.data?.hijri;
    document.getElementById('conversionResult').textContent = h ? `${g} ميلادي = ${h.day} ${h.month.ar} ${h.year} هجري` : 'تعذر التحويل';
}
catch (e) {
    document.getElementById('conversionResult').textContent = 'تعذر التحويل الآن.';
} }
async function convertHijriToday() { try {
    const d = new Date(), g = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
    const h = (await (await fetch(`https://api.aladhan.com/v1/gToH?date=${g}`)).json()).data?.hijri;
    if (!h)
        throw 0;
    const r = await (await fetch(`https://api.aladhan.com/v1/hToG?date=${h.day}-${h.month.number}-${h.year}`)).json();
    const x = r.data?.gregorian;
    document.getElementById('conversionResult').textContent = x ? `${h.day} ${h.month.ar} ${h.year} هجري = ${x.day} ${x.month.en} ${x.year} ميلادي` : 'تعذر التحويل';
}
catch (e) {
    document.getElementById('conversionResult').textContent = 'تعذر التحويل الآن.';
} }
async function showDownloadsInSettings() {
    const box = document.getElementById('settingsDownloads');
    if (!box)
        return;
    box.innerHTML = '<div class="notice">⏳ جارٍ قراءة كل التنزيلات: القرآن، الأذكار والأدعية، والرقية الشرعية…</div>';
    const esc = s => xSafe(String(s ?? ''));
    const items = [];
    try {
        const db = await openAudioDB();
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).getAllKeys();
        const keys = await new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result || []); req.onerror = () => reject(req.error); });
        db.close();
        for (const k of keys) {
            const key = String(k), parts = key.split(':'), num = Number(parts.pop());
            let meta = null;
            try {
                meta = JSON.parse(localStorage.getItem('quran-m09-download-meta:' + key) || 'null');
            }
            catch (e) { }
            const rid = meta?.readerId || parts.slice(1).join(':') || '';
            const readerName = meta?.readerName || RECITERS.find(r => String(r.id) === String(rid))?.name || 'القارئ';
            const surahName = meta?.surahName || S[num - 1] || ('سورة ' + num);
            const readerIndex = RECITERS.findIndex(r => String(r.id) === String(rid));
            items.push({ type: 'quran', key, id: key, title: surahName, sub: '🎧 ' + readerName + (meta?.readerRewaya ? ' • ' + meta.readerRewaya : ''), readerIndex, num });
        }
    }
    catch (e) {
        console.warn('downloads quran', e);
    }
    const adhkarCaches = ['muslim-adhkar-audio-v46', 'muslim-adhkar-human-v50', 'muslim-human-audio-v43', 'muslim-human-audio-v44'];
    const ruqyahCaches = ['muslim-human-audio-v43', 'muslim-human-audio-v44'];
    const seenAudio = new Set();
    async function collectCache(cacheName, type) {
        try {
            const c = await caches.open(cacheName);
            const reqs = await c.keys();
            for (const r of reqs) {
                const url = r.url;
                if (seenAudio.has(url))
                    continue;
                seenAudio.add(url);
                let title = url.split('/').pop() || 'تسجيل محفوظ';
                let sub = type === 'adhkar' ? '🤲 الأذكار والأدعية' : '🕋 الرقية الشرعية';
                try {
                    if (type === 'adhkar' && window._v50HubRows?.length) {
                        const z = window._v50HubRows.find(x => x.audio === url);
                        if (z) {
                            title = z.text;
                            sub = `🤲 ${z.category} • تسجيل حمد الدريهم`;
                        }
                    }
                    if (type === 'ruqyah') {
                        const all = (window.V44_RUQYAH || []);
                        const z = all.find(x => x[1] === url);
                        if (z)
                            title = z[0];
                    }
                }
                catch (e) { }
                items.push({ type, url, title, sub, cache: cacheName });
            }
        }
        catch (e) { }
    }
    for (const c of adhkarCaches)
        await collectCache(c, 'adhkar');
    for (const c of ruqyahCaches)
        await collectCache(c, 'ruqyah');
    if (!items.length) {
        box.innerHTML = '<div class="item muted">لا توجد تنزيلات محفوظة حاليًا. عندما تضغط «تحميل» على سورة أو ذكر أو دعاء أو مقطع من الرقية سيظهر هنا.</div>';
        return;
    }
    const grouped = [['quran', '📖 تلاوات القرآن'], ['adhkar', '🤲 الأذكار والأدعية'], ['ruqyah', '🕋 الرقية الشرعية']];
    box.innerHTML = `<div class="downloadManagerHead"><div><b>التنزيلات المحفوظة</b><div class="mini">${items.length} ملف محفوظ على هذا الجهاز</div></div><button type="button" class="danger" onclick="deleteAllMuslimDownloads()">🗑️ حذف الكل</button></div>` +
        grouped.map(([type, label]) => { const arr = items.filter(x => x.type === type); if (!arr.length)
            return ''; return `<div class="downloadGroup"><h4>${label} <span class="mini">(${arr.length})</span></h4>${arr.map((x, i) => `<div class="downloadItem" data-dl-type="${esc(x.type)}" data-dl-url="${esc(x.url || '')}" data-dl-cache="${esc(x.cache || '')}" data-dl-key="${esc(x.key || '')}"><div class="downloadInfo"><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></div><div class="controls"><button type="button" class="primary" onclick="listenMuslimDownload(this)">▶ استماع</button><button type="button" onclick="openMuslimDownload(this)">فتح</button><button type="button" class="danger" onclick="removeMuslimDownload(this)">🗑️ إزالة</button></div></div>`).join('')}</div>`; }).join('');
}
window.listenMuslimDownload = async function (btn) { const item = btn.closest('.downloadItem'); if (!item)
    return; const type = item.dataset.dlType, url = item.dataset.dlUrl; if (type === 'quran') {
    const n = Number(item.dataset.dlKey?.split(':').pop());
    const rid = (item.dataset.dlKey || '').split(':').slice(1, -1).join(':');
    const ri = RECITERS.findIndex(r => String(r.id) === String(rid));
    if (ri >= 0) {
        show('readerDetail');
        await openReader(ri);
        setTimeout(() => playSurah(n), 80);
    }
    else
        alert('بيانات القارئ غير متاحة حاليًا.');
}
else if (url) {
    try {
        const c = await caches.open(item.dataset.dlCache || 'muslim-adhkar-human-v50');
        const r = await c.match(url);
        const src = r ? URL.createObjectURL(await r.blob()) : url;
        const audio = document.getElementById('v43AudioElement');
        if (audio) {
            audio.src = src;
            audio.currentTime = 0;
            await audio.play();
            const bar = document.getElementById('v43AudioBar');
            bar?.classList.add('show');
            document.getElementById('v43AudioTitle').textContent = item.querySelector('.downloadInfo b')?.textContent || 'تسجيل محفوظ';
            document.getElementById('v43AudioSub').textContent = type === 'adhkar' ? 'الأذكار والأدعية • دون إنترنت' : 'الرقية الشرعية • دون إنترنت';
        }
    }
    catch (e) {
        alert('تعذر تشغيل التسجيل المحفوظ.');
    }
} };
window.openMuslimDownload = async function (btn) { const item = btn.closest('.downloadItem'); if (!item)
    return; const type = item.dataset.dlType; if (type === 'quran') {
    await listenMuslimDownload(btn);
    return;
} const url = item.dataset.dlUrl; if (url)
    window.open(url, '_blank', 'noopener'); };
window.removeMuslimDownload = async function (btn) { const item = btn.closest('.downloadItem'); if (!item)
    return; if (!confirm('حذف هذا التنزيل من الجهاز؟'))
    return; try {
    if (item.dataset.dlType === 'quran') {
        const key = item.dataset.dlKey;
        const db = await openAudioDB();
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).delete(key);
        localStorage.removeItem('quran-m09-download-meta:' + key);
        await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
        db.close();
    }
    else {
        const c = await caches.open(item.dataset.dlCache);
        await c.delete(item.dataset.dlUrl);
        localStorage.removeItem('muslimHumanAudio:' + item.dataset.dlUrl);
        localStorage.removeItem('muslim-adhkar-downloaded:' + item.dataset.dlUrl);
    }
    item.remove();
    document.getElementById('settingsDownloads')?.querySelectorAll('.downloadGroup').forEach(g => { if (!g.querySelector('.downloadItem'))
        g.remove(); });
}
catch (e) {
    alert('تعذر حذف التنزيل الآن.');
} };
window.deleteAllMuslimDownloads = async function () { if (!confirm('حذف جميع تنزيلات القرآن والأذكار والأدعية والرقية من هذا الجهاز؟'))
    return; try {
    const db = await openAudioDB();
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).clear();
    await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    db.close();
    for (const k of Object.keys(localStorage)) {
        if (k.startsWith('quran-m09-download-meta:') || k.startsWith('muslimHumanAudio:') || k.startsWith('muslim-adhkar-downloaded:'))
            localStorage.removeItem(k);
    }
    for (const c of ['muslim-adhkar-audio-v46', 'muslim-adhkar-human-v50', 'muslim-human-audio-v43', 'muslim-human-audio-v44']) {
        try {
            await caches.delete(c);
        }
        catch (e) { }
    }
    await showDownloadsInSettings();
    v50RefreshUsage();
}
catch (e) {
    alert('تعذر حذف كل التنزيلات الآن.');
} };
const APP_LANGS = ['ar', 'en', 'fr', 'tr', 'ur', 'id', 'ms', 'es', 'de', 'pt', 'ru', 'bn', 'hi', 'fa', 'sw', 'zh', 'ja', 'ko', 'it', 'nl'];
const UI_TRANSLATIONS = {
    en: { 'الإعدادات': 'Settings', 'تطبيق مِحْرَابِي': 'Muslim App', 'المظهر': 'Appearance', 'فاتح أو مظلم.': 'Light or dark.', 'تبديل المظهر': 'Toggle appearance', 'التنزيلات': 'Downloads', 'فتح التنزيلات': 'Open downloads', 'اللغات': 'Languages', 'غيّر لغة واجهة التطبيق. نص المصحف والآيات يبقى باللغة العربية.': 'Change the app interface language. Quran text and verses remain Arabic.', 'المفضلة': 'Favorites', 'فتح المفضلة': 'Open favorites', 'آخر قراءة': 'Last reading', 'حجم الخط': 'Font size', 'الخصوصية والموقع': 'Privacy & location', 'عن التطبيق': 'About the app', 'الرئيسية': 'Home', 'المصحف': 'Quran', 'القبلة': 'Qibla', 'مركز إسلامي': 'Islamic Center', 'أعمال اليوم': 'Today’s deeds', 'الأذكار والأدعية': 'Adhkar & Duas', 'تسميع القرآن': 'Quran recitation check', 'مِحْرَابِي': 'Muslim', 'مرحبا بكم في تطبيق مِحْرَابِي': 'Welcome to the Muslim App', 'أحمد النفيس': 'Ahmed Al-Nufais', 'استماع': 'Listen', 'محفوظ': 'Saved', 'لا توجد تلاوات محفوظة حاليًا.': 'No saved recitations on this device.' },
    fr: { 'الإعدادات': 'Paramètres', 'تطبيق مِحْرَابِي': 'Application Muslim', 'المظهر': 'Apparence', 'فاتح أو مظلم.': 'Clair ou sombre.', 'تبديل المظهر': 'Changer le thème', 'التنزيلات': 'Téléchargements', 'فتح التنزيلات': 'Ouvrir les téléchargements', 'اللغات': 'Langues', 'الرئيسية': 'Accueil', 'المصحف': 'Coran', 'القبلة': 'Qibla', 'مركز إسلامي': 'Centre islamique', 'أعمال اليوم': 'Actions du jour', 'الأذكار والأدعية': 'Adhkar et invocations', 'تسميع القرآن': 'Vérification de récitation', 'المفضلة': 'Favoris', 'استماع': 'Écouter', 'محفوظ': 'Enregistré' },
    tr: { 'الإعدادات': 'Ayarlar', 'المظهر': 'Görünüm', 'التنزيلات': 'İndirilenler', 'فتح التنزيلات': 'İndirilenleri aç', 'اللغات': 'Diller', 'الرئيسية': 'Ana sayfa', 'المصحف': 'Kur’an', 'القبلة': 'Kıble', 'مركز إسلامي': 'İslami Merkez', 'أعمال اليوم': 'Bugünün amelleri', 'الأذكار والأدعية': 'Zikirler ve dualar', 'المفضلة': 'Favoriler', 'استماع': 'Dinle', 'محفوظ': 'Kaydedildi' },
    ur: { 'الإعدادات': 'ترتیبات', 'المظهر': 'ظاہری شکل', 'التنزيلات': 'ڈاؤن لوڈز', 'فتح التنزيلات': 'ڈاؤن لوڈز کھولیں', 'اللغات': 'زبانیں', 'الرئيسية': 'ہوم', 'المصحف': 'قرآن', 'القبلة': 'قبلہ', 'مركز إسلامي': 'اسلامی مرکز', 'أعمال اليوم': 'آج کے اعمال', 'الأذكار والأدعية': 'اذکار و دعائیں', 'المفضلة': 'پسندیدہ', 'استماع': 'سنیں', 'محفوظ': 'محفوظ' },
    id: { 'الإعدادات': 'Pengaturan', 'المظهر': 'Tampilan', 'التنزيلات': 'Unduhan', 'فتح التنزيلات': 'Buka unduhan', 'اللغات': 'Bahasa', 'الرئيسية': 'Beranda', 'المصحف': 'Al-Qur’an', 'القبلة': 'Kiblat', 'مركز إسلامي': 'Pusat Islam', 'أعمال اليوم': 'Amal hari ini', 'الأذكار والأدعية': 'Dzikir & doa', 'المفضلة': 'Favorit', 'استماع': 'Dengarkan', 'محفوظ': 'Tersimpan' },
    ms: { 'الإعدادات': 'Tetapan', 'المظهر': 'Penampilan', 'التنزيلات': 'Muat turun', 'فتح التنزيلات': 'Buka muat turun', 'اللغات': 'Bahasa', 'الرئيسية': 'Utama', 'المصحف': 'Al-Quran', 'القبلة': 'Kiblat', 'مركز إسلامي': 'Pusat Islam', 'أعمال اليوم': 'Amalan hari ini', 'الأذكار والأدعية': 'Zikir & doa', 'المفضلة': 'Kegemaran', 'استماع': 'Dengar', 'محفوظ': 'Disimpan' },
    es: { 'الإعدادات': 'Ajustes', 'المظهر': 'Apariencia', 'التنزيلات': 'Descargas', 'فتح التنزيلات': 'Abrir descargas', 'اللغات': 'Idiomas', 'الرئيسية': 'Inicio', 'المصحف': 'Corán', 'القبلة': 'Qibla', 'مركز إسلامي': 'Centro islámico', 'أعمال اليوم': 'Obras de hoy', 'الأذكار والأدعية': 'Adhkar y súplicas', 'المفضلة': 'Favoritos', 'استماع': 'Escuchar', 'محفوظ': 'Guardado' },
    de: { 'الإعدادات': 'Einstellungen', 'المظهر': 'Darstellung', 'التنزيلات': 'Downloads', 'فتح التنزيلات': 'Downloads öffnen', 'اللغات': 'Sprachen', 'الرئيسية': 'Startseite', 'المصحف': 'Koran', 'القبلة': 'Qibla', 'مركز إسلامي': 'Islamisches Zentrum', 'أعمال اليوم': 'Taten des Tages', 'الأذكار والأدعية': 'Adhkar & Bittgebete', 'المفضلة': 'Favoriten', 'استماع': 'Anhören', 'محفوظ': 'Gespeichert' },
    pt: { 'الإعدادات': 'Configurações', 'المظهر': 'Aparência', 'التنزيلات': 'Downloads', 'فتح التنزيلات': 'Abrir downloads', 'اللغات': 'Idiomas', 'الرئيسية': 'Início', 'المصحف': 'Alcorão', 'القبلة': 'Qibla', 'مركز إسلامي': 'Centro Islâmico', 'أعمال اليوم': 'Ações de hoje', 'الأذكار والأدعية': 'Adhkar e súplicas', 'المفضلة': 'Favoritos', 'استماع': 'Ouvir', 'محفوظ': 'Salvo' },
    ru: { 'الإعدادات': 'Настройки', 'المظهر': 'Оформление', 'التنزيلات': 'Загрузки', 'فتح التنزيلات': 'Открыть загрузки', 'اللغات': 'Языки', 'الرئيسية': 'Главная', 'المصحف': 'Коран', 'القبلة': 'Кыбла', 'مركز إسلامي': 'Исламский центр', 'أعمال اليوم': 'Дела дня', 'الأذكار والأدعية': 'Зикры и дуа', 'المفضلة': 'Избранное', 'استماع': 'Слушать', 'محفوظ': 'Сохранено' },
    bn: { 'الإعدادات': 'সেটিংস', 'المظهر': 'চেহারা', 'التنزيلات': 'ডাউনলোড', 'فتح التنزيلات': 'ডাউনলোড খুলুন', 'اللغات': 'ভাষা', 'الرئيسية': 'হোম', 'المصحف': 'কুরআন', 'القبلة': 'কিবলা', 'مركز إسلامي': 'ইসলামিক সেন্টার', 'أعمال اليوم': 'আজকের আমল', 'الأذكار والأدعية': 'যিকর ও দোয়া', 'المفضلة': 'পছন্দের', 'استماع': 'শুনুন', 'محفوظ': 'সংরক্ষিত' },
    hi: { 'الإعدادات': 'सेटिंग्स', 'المظهر': 'दिखावट', 'التنزيلات': 'डाउनलोड', 'فتح التنزيلات': 'डाउनलोड खोलें', 'اللغات': 'भाषाएँ', 'الرئيسية': 'होम', 'المصحف': 'क़ुरआन', 'القبلة': 'क़िबला', 'مركز إسلامي': 'इस्लामी केंद्र', 'أعمال اليوم': 'आज के अमल', 'الأذكار والأدعية': 'अज़कार और दुआएँ', 'المفضلة': 'पसंदीदा', 'استماع': 'सुनें', 'محفوظ': 'सहेजा गया' },
    fa: { 'الإعدادات': 'تنظیمات', 'المظهر': 'ظاهر', 'التنزيلات': 'دانلودها', 'فتح التنزيلات': 'باز کردن دانلودها', 'اللغات': 'زبان‌ها', 'الرئيسية': 'خانه', 'المصحف': 'قرآن', 'القبلة': 'قبله', 'مركز إسلامي': 'مرکز اسلامی', 'أعمال اليوم': 'اعمال امروز', 'الأذكار والأدعية': 'اذکار و دعاها', 'المفضلة': 'موارد دلخواه', 'استماع': 'گوش دادن', 'محفوظ': 'ذخیره شده' },
    sw: { 'الإعدادات': 'Mipangilio', 'المظهر': 'Muonekano', 'التنزيلات': 'Vipakuliwa', 'فتح التنزيلات': 'Fungua vipakuliwa', 'اللغات': 'Lugha', 'الرئيسية': 'Nyumbani', 'المصحف': 'Qurani', 'القبلة': 'Qibla', 'مركز إسلامي': 'Kituo cha Kiislamu', 'أعمال اليوم': 'Matendo ya leo', 'الأذكار والأدعية': 'Dhikri na dua', 'المفضلة': 'Vipendwa', 'استماع': 'Sikiliza', 'محفوظ': 'Imehifadhiwa' },
    zh: { 'الإعدادات': '设置', 'المظهر': '外观', 'التنزيلات': '下载', 'فتح التنزيلات': '打开下载', 'اللغات': '语言', 'الرئيسية': '首页', 'المصحف': '古兰经', 'القبلة': '朝拜方向', 'مركز إسلامي': '伊斯兰中心', 'أعمال اليوم': '今日功修', 'الأذكار والأدعية': '赞念与祈祷', 'المفضلة': '收藏', 'استماع': '收听', 'محفوظ': '已保存' },
    ja: { 'الإعدادات': '設定', 'المظهر': '外観', 'التنزيلات': 'ダウンロード', 'فتح التنزيلات': 'ダウンロードを開く', 'اللغات': '言語', 'الرئيسية': 'ホーム', 'المصحف': 'クルアーン', 'القبلة': 'キブラ', 'مركز إسلامي': 'イスラムセンター', 'أعمال اليوم': '今日の行い', 'الأذكار والأدعية': 'ズィクルとドゥアー', 'المفضلة': 'お気に入り', 'استماع': '聴く', 'محفوظ': '保存済み' },
    ko: { 'الإعدادات': '설정', 'المظهر': '화면', 'التنزيلات': '다운로드', 'فتح التنزيلات': '다운로드 열기', 'اللغات': '언어', 'الرئيسية': '홈', 'المصحف': '꾸란', 'القبلة': '키블라', 'مركز إسلامي': '이슬람 센터', 'أعمال اليوم': '오늘의 예배', 'الأذكار والأدعية': '즈크르와 두아', 'المفضلة': '즐겨찾기', 'استماع': '듣기', 'محفوظ': '저장됨' },
    it: { 'الإعدادات': 'Impostazioni', 'المظهر': 'Aspetto', 'التنزيلات': 'Download', 'فتح التنزيلات': 'Apri download', 'اللغات': 'Lingue', 'الرئيسية': 'Home', 'المصحف': 'Corano', 'القبلة': 'Qibla', 'مركز إسلامي': 'Centro islamico', 'أعمال اليوم': 'Opere di oggi', 'الأذكار والأدعية': 'Adhkar e suppliche', 'المفضلة': 'Preferiti', 'استماع': 'Ascolta', 'محفوظ': 'Salvato' },
    nl: { 'الإعدادات': 'Instellingen', 'المظهر': 'Uiterlijk', 'التنزيلات': 'Downloads', 'فتح التنزيلات': 'Downloads openen', 'اللغات': 'Talen', 'الرئيسية': 'Home', 'المصحف': 'Koran', 'القبلة': 'Qibla', 'مركز إسلامي': 'Islamitisch centrum', 'أعمال اليوم': 'Daden van vandaag', 'الأذكار والأدعية': 'Dhikr en smeekbeden', 'المفضلة': 'Favorieten', 'استماع': 'Luisteren', 'محفوظ': 'Opgeslagen' }
};
const RTL_LANGS = new Set(['ar', 'ur', 'fa']);
function setAppLanguage(lang) {
    if (!APP_LANGS.includes(lang))
        lang = 'ar';
    localStorage.setItem('quran-m09-language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL_LANGS.has(lang) ? 'rtl' : 'ltr';
    const dict = UI_TRANSLATIONS[lang] || {};
    document.querySelectorAll('body *').forEach(el => {
        if (el.closest('.quranAyahs'))
            return;
        if (el.children.length === 0) {
            if (!el.dataset.uiOriginal)
                el.dataset.uiOriginal = el.textContent.trim();
            const raw = el.dataset.uiOriginal;
            el.textContent = dict[raw] || raw;
        }
    });
    const sel = document.getElementById('appLanguage');
    if (sel)
        sel.value = lang;
}
function initAppLanguage() { setAppLanguage(localStorage.getItem('quran-m09-language') || 'ar'); }
function saveLocalSetting(k, v) { localStorage.setItem('quran-m09-setting-' + k, v ? '1' : '0'); }
function setFontScale(v) { document.documentElement.style.setProperty('--font-scale', String(v)); localStorage.setItem('quran-m09-font-scale', String(v)); }
function clearLocalAppData() { if (confirm('هل تريد حذف المفضلة وإعدادات هذا الجهاز؟')) {
    Object.keys(localStorage).filter(k => k.startsWith('quran-m09')).forEach(k => localStorage.removeItem(k));
    location.reload();
} }
function boot() { migrateDailyFavorites(); const dark = localStorage.getItem('quran-m09-dark'); if (dark === '1')
    document.body.classList.add('dark'); const fs = localStorage.getItem('quran-m09-font-scale'); if (fs)
    document.documentElement.style.setProperty('--font-scale', fs); const oc = localStorage.getItem('quran-m09-setting-occasions'); const b = document.getElementById('settingOccasions'); if (b)
    b.checked = oc !== '0'; initRewayaChooser(); renderSurahs(); }
renderAdhkar('صباح');
loadReciters();
document.getElementById('readerSearch')?.addEventListener('input', e => loadReciterCards(e.target.value));
document.getElementById('hadithSearch')?.addEventListener('input', renderHadith);
renderDaily();
renderCalendarInfo();
boot();
const _v26OpenReader = window.openReader;
function relinkCurrentReader() {
    /* القائمة تُستبدل بعد التحميل (ترتيب جديد): نعيد ربط القارئ المفتوح بنفس العنصر الجديد حتى لا تتغيّر هويته */
    if (typeof currentReader === 'undefined' || !currentReader) return;
    if (RECITERS.indexOf(currentReader) >= 0) return;
    const c = currentReader;
    const n = RECITERS.find(x => String(x.id) === String(c.id)) || RECITERS.find(x => x.name === c.name && x.rewaya === c.rewaya && x.server === c.server);
    if (n) currentReader = n;
}
window.relinkCurrentReader = relinkCurrentReader;
window.openReader = async function (i) {
    const picked = (i && typeof i === 'object') ? i : RECITERS[i];
    if (picked && RECITERS.indexOf(picked) < 0) RECITERS.push(picked);
    await _v26OpenReader(picked ? RECITERS.indexOf(picked) : i);
    const r = (typeof currentReader !== 'undefined' && currentReader) || picked;
    const box = document.getElementById('readerProfile');
    if (!r || !box)
        return;
    box.innerHTML = `<h3>${xSafe(r.name)}</h3><p class="mini">الرواية: ${xSafe(r.rewaya || 'غير محددة')} • ${r.surahList?.length || 0} سورة متاحة</p><button class="favBtn ${isFavReader(r) ? 'active' : ''}" onclick="toggleFavReader(${RECITERS.indexOf(r)})">${isFavReader(r) ? '★ في المفضلة' : '☆ إضافة للمفضلة'}</button>`;
};
const QP_V27_BASE = 'https://api.quranpedia.net/v1';
const V27_ADHKAR_JSON = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json';
const V27_ADHKAR_AUDIO_BASE = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master';
function v27Escape(v) { return xSafe(String(v ?? '')); }
function v27SourceLink(url, title) { return `<a class="sourceLink" href="${v27Escape(url)}" target="_blank" rel="noopener noreferrer">${v27Escape(title || url)}</a>`; }
const V34_EXTRA_DUAS = [
    ['اللهم إنك عفو تحب العفو فاعف عني', 'دعاء ليلة القدر', 'حديث صحيح'],
    ['ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار', 'دعاء جامع', 'القرآن الكريم'],
    ['رب اشرح لي صدري ويسر لي أمري', 'دعاء موسى عليه السلام', 'القرآن الكريم'],
    ['رب زدني علما', 'طلب العلم', 'القرآن الكريم'],
    ['رب اغفر لي ولوالدي وللمؤمنين يوم يقوم الحساب', 'دعاء للمغفرة', 'القرآن الكريم'],
    ['ربنا هب لنا من أزواجنا وذرياتنا قرة أعين واجعلنا للمتقين إماما', 'دعاء للأسرة', 'القرآن الكريم'],
    ['ربنا لا تزغ قلوبنا بعد إذ هديتنا وهب لنا من لدنك رحمة إنك أنت الوهاب', 'الثبات على الهدى', 'القرآن الكريم'],
    ['حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم', 'التوكل على الله', 'ورد في القرآن'],
    ['اللهم أعني على ذكرك وشكرك وحسن عبادتك', 'الإعانة على العبادة', 'حديث صحيح'],
    ['اللهم إني أسألك الهدى والتقى والعفاف والغنى', 'طلب الهدى والتقى', 'حديث صحيح'],
    ['اللهم إني أسألك علما نافعا ورزقا طيبا وعملا متقبلا', 'دعاء نافع', 'حديث حسن'],
    ['اللهم اغفر لي وارحمني واهدني وعافني وارزقني', 'دعاء جامع', 'حديث صحيح'],
    ['اللهم أصلح لي ديني الذي هو عصمة أمري وأصلح لي دنياي التي فيها معاشي وأصلح لي آخرتي التي فيها معادي', 'صلاح الدين والدنيا والآخرة', 'حديث صحيح'],
    ['اللهم إني أعوذ بك من الهم والحزن والعجز والكسل والجبن والبخل وضلع الدين وغلبة الرجال', 'الاستعاذة من الهم والدين', 'حديث صحيح'],
    ['اللهم إني أعوذ برضاك من سخطك وبمعافاتك من عقوبتك وأعوذ بك منك لا أحصي ثناء عليك أنت كما أثنيت على نفسك', 'دعاء جامع', 'حديث صحيح'],
    ['يا مقلب القلوب ثبت قلبي على دينك', 'الثبات على الدين', 'حديث صحيح'],
    ['اللهم يا مصرف القلوب صرف قلوبنا على طاعتك', 'الثبات على الطاعة', 'حديث صحيح'],
    ['اللهم إني أسألك حسن الخاتمة', 'حسن الخاتمة', 'دعاء'],
    ['اللهم ارزقني قلبا سليما ولسانا صادقا وعملا صالحا', 'صلاح القلب والعمل', 'دعاء'],
    ['اللهم بارك لي فيما رزقتني وقني عذاب النار', 'البركة في الرزق', 'دعاء'],
    ['اللهم اجعل القرآن ربيع قلبي ونور صدري وجلاء حزني وذهاب همي', 'محبة القرآن', 'دعاء مشهور'],
    ['اللهم علمني ما ينفعني وانفعني بما علمتني وزدني علما', 'طلب العلم', 'دعاء'],
    ['اللهم إني أسألك العفو والعافية في الدنيا والآخرة', 'العفو والعافية', 'حديث صحيح'],
    ['اللهم استر عوراتي وآمن روعاتي', 'الستر والأمان', 'حديث صحيح'],
    ['اللهم اكفني بحلالك عن حرامك وأغنني بفضلك عمن سواك', 'قضاء الدين', 'حديث مشهور'],
    ['اللهم اقض ديني وأغنني من الفقر', 'قضاء الدين', 'دعاء'],
    ['اللهم اشف مرضانا ومرضى المسلمين', 'الشفاء', 'دعاء'],
    ['اللهم ارحم موتانا وموتى المسلمين', 'الرحمة للمتوفين', 'دعاء'],
    ['اللهم اجعلني لك ذكارا لك شكارا لك مطواعا', 'كثرة الذكر والشكر', 'حديث حسن'],
    ['اللهم وفقني لما تحب وترضى', 'التوفيق', 'دعاء']
];
let V27_ADHKAR_CACHE = null;
async function initAdhkarHub() {
    const cat = document.getElementById('adhkarHubCategories'), list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch');
    if (!cat || !list)
        return;
    if (!V27_ADHKAR_CACHE) {
        list.innerHTML = '⏳ جارٍ تحميل الأذكار والتسجيلات البشرية…';
        try {
            V27_ADHKAR_CACHE = await fetch(V27_ADHKAR_JSON, { cache: 'no-store' }).then(r => r.json());
        }
        catch (e) {
            list.innerHTML = '<div class="notice">تعذر تحميل مصدر الأذكار الآن.</div>';
            return;
        }
    }
    const cats = [...new Set([...V27_ADHKAR_CACHE.map(x => x.category).filter(Boolean), 'أدعية مختارة'])];
    cat.innerHTML = cats.slice(0, 24).map((c, i) => `<button class="sourceChip ${i === 0 ? 'active' : ''}" onclick="renderAdhkarHub(${JSON.stringify(c)})">${v27Escape(c)}</button>`).join('');
    if (search && !search.dataset.v27) {
        search.dataset.v27 = '1';
        search.oninput = () => renderAdhkarHub(search.value);
    }
    renderAdhkarHub('');
}
function renderAdhkarHub(filter) {
    const list = document.getElementById('adhkarHubList'), q = (document.getElementById('adhkarHubSearch')?.value || '').trim();
    if (!list || !Array.isArray(V27_ADHKAR_CACHE))
        return;
    let rows = [];
    for (const group of V27_ADHKAR_CACHE) {
        if (filter && group.category !== filter)
            continue;
        for (const z of (group.array || [])) {
            if (!q || MSH(z.text,q) || MSH(group.category,q))
                rows.push({ ...z, category: group.category });
        }
    }
    if (!filter || filter === 'أدعية مختارة') {
        for (const z of V34_EXTRA_DUAS) {
            if (!q || MSH(z[0],q) || MSH(z[1],q))
                rows.push({ text: z[0], category: 'أدعية مختارة', count: 1, _source: z[2] });
        }
    }
    rows = rows.slice(0, 500);
    list.innerHTML = rows.length ? rows.map((z, i) => {
        const audio = z.audio ? V27_ADHKAR_AUDIO_BASE + z.audio : '';
        return `<div class="card v27Result"><b>${v27Escape(z.text)}</b><p class="mini">${v27Escape(z.category)} • ${Number(z.count || 1)} مرات</p><div class="audioRow">${audio ? `<audio controls preload="none" src="${v27Escape(audio)}"></audio><span class="v27Source">تسجيل بشري: حمد الدريهم</span>` : '<span class="mini">لا يوجد تسجيل مطابق لهذا الذكر.</span>'}</div><div class="v27Source">المصدر النصي: ${xSafe(z._source || 'حصن المسلم — Adhkar-json')}</div></div>`;
    }).join('') : '<div class="card">لا توجد نتائج.</div>';
}
function playHumanHadith() { showToast('تمت إزالة تسجيلات الصوت من الصحيحين.'); }
function renderKhatmah() {
    const s = document.getElementById('khatmahSurah');
    if (!s)
        return;
    if (!s.options.length)
        s.innerHTML = S.map((n, i) => `<option value="${i + 1}">${i + 1}. ${v27Escape(n)}</option>`).join('');
    let saved = null; try { saved = JSON.parse(localStorage.getItem('quran-m09-v27-khatmah') || 'null'); } catch (e) { } if (!saved || typeof saved !== 'object') saved = { surah: 1, ayah: 0 };
    s.value = String(saved.surah || 1);
    document.getElementById('khatmahAyah').value = String(saved.ayah || 0);
    const done = (Number(SURAH_AYAH_OFFSETS?.[Number(saved.surah) - 1] || 0) + Number(saved.ayah || 0)), total = 6236, p = Math.min(100, Math.round(done / total * 100));
    document.getElementById('khatmahPercent').textContent = p + '%';
    document.getElementById('khatmahText').textContent = p ? `تقدمك التقريبي: ${p}%` : 'لم تبدأ الختمة بعد';
}
function saveKhatmah() {
    const surah = Number(document.getElementById('khatmahSurah')?.value || 1), ayah = Math.max(0, Number(document.getElementById('khatmahAyah')?.value || 0));
    localStorage.setItem('quran-m09-v27-khatmah', JSON.stringify({ surah, ayah }));
    renderKhatmah();
}
function resetKhatmah() { localStorage.removeItem('quran-m09-v27-khatmah'); renderKhatmah(); }
function initV27() {
    try {
        renderKhatmah();
        updateLocationLabels();
    }
    catch (e) { }
}
initV27();
setInterval(() => { try {
    renderDaily();
    0;
}
catch (e) { } }, 60000);
