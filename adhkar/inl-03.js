
mushafFont = Number(localStorage.getItem('quran-m09-mushaf-font') || 28);
document.documentElement.style.setProperty('--mushaf-font', mushafFont + 'px');
if (localStorage.getItem('quran-m09-mushaf-focus') === '1')
    document.body.classList.add('mushafFocus');
migrateOldFavorites();
renderFavorites('readers');
const RUQYAH_READERS = [
    { name: 'الرقية الشرعية الكاملة — مشاري راشد العفاسي', reader: 'مشاري راشد العفاسي', desc: 'مجموعة آيات وأدعية مشروعة للرقية بصوت بشري، مرتبة في مسار واحد.', source: 'تسجيلات تلاوة بشرية — EveryAyah / مشاري العفاسي', playlist: [
            ['سورة الفاتحة كاملة', 'https://everyayah.com/data/Alafasy_128kbps/001001.mp3', 'single'],
            ['آية الكرسي — البقرة 255', 'https://everyayah.com/data/Alafasy_128kbps/002255.mp3', 'single'],
            ['البقرة 102', 'https://everyayah.com/data/Alafasy_128kbps/002102.mp3', 'single'],
            ['الأعراف 117', 'https://everyayah.com/data/Alafasy_128kbps/007117.mp3', 'single'],
            ['الأعراف 118', 'https://everyayah.com/data/Alafasy_128kbps/007118.mp3', 'single'],
            ['الأعراف 119', 'https://everyayah.com/data/Alafasy_128kbps/007119.mp3', 'single'],
            ['الأعراف 120', 'https://everyayah.com/data/Alafasy_128kbps/007120.mp3', 'single'],
            ['الأعراف 121', 'https://everyayah.com/data/Alafasy_128kbps/007121.mp3', 'single'],
            ['الأعراف 122', 'https://everyayah.com/data/Alafasy_128kbps/007122.mp3', 'single'],
            ['يونس 81', 'https://everyayah.com/data/Alafasy_128kbps/010081.mp3', 'single'],
            ['يونس 82', 'https://everyayah.com/data/Alafasy_128kbps/010082.mp3', 'single'],
            ['طه 68', 'https://everyayah.com/data/Alafasy_128kbps/020068.mp3', 'single'],
            ['طه 69', 'https://everyayah.com/data/Alafasy_128kbps/020069.mp3', 'single'],
            ['طه 70', 'https://everyayah.com/data/Alafasy_128kbps/020070.mp3', 'single'],
            ['آخر آيتين من البقرة 285', 'https://everyayah.com/data/Alafasy_128kbps/002285.mp3', 'single'],
            ['آخر آيتين من البقرة 286', 'https://everyayah.com/data/Alafasy_128kbps/002286.mp3', 'single'],
            ['الإخلاص', 'https://everyayah.com/data/Alafasy_128kbps/112001.mp3', 'single'],
            ['الفلق', 'https://everyayah.com/data/Alafasy_128kbps/113001.mp3', 'single'],
            ['الناس', 'https://everyayah.com/data/Alafasy_128kbps/114001.mp3', 'single'],
            ['دعاء الشفاء', 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/001.mp3', 'single']
        ] },
];
const RUQYAH_TEXTS = [
    ['الفاتحة', 'الحمد لله رب العالمين...', 'القرآن الكريم'],
    ['آية الكرسي', 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...', 'سورة البقرة: 255'],
    ['الإخلاص', 'قُلْ هُوَ اللَّهُ أَحَدٌ...', 'سورة الإخلاص'],
    ['الفلق', 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ...', 'سورة الفلق'],
    ['الناس', 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ...', 'سورة الناس'],
    ['دعاء الشفاء', 'اللهم رب الناس، أذهب الباس، واشف أنت الشافي، لا شفاء إلا شفاؤك، شفاء لا يغادر سقما.', 'صحيح البخاري وصحيح مسلم']
];
function getRuqyahFavs() { const x = readFavStore(); return Array.isArray(x.ruqyah) ? x.ruqyah : []; }
function renderRuqyahTexts() { const b = document.getElementById('ruqyahTexts'); if (!b)
    return; const fav = getRuqyahFavs(); b.innerHTML = RUQYAH_TEXTS.map((x, i) => { const id = `rq-${i}`, active = fav.some(z => String(z.id) === id); return `<div class="ruqyahTextRow"><div><b>${xSafe(x[0])}</b><p>${xSafe(x[1])}</p><small class="mini">${xSafe(x[2])}</small></div><div class="controls"><button class="favBtn ${active ? 'active' : ''}" onclick="toggleRuqyahFavorite(${i})">${active ? '★' : '☆'}</button></div></div>`; }).join(''); }
function toggleRuqyahFavorite(i) { const z = RUQYAH_TEXTS[Number(i)]; if (!z)
    return; const id = `rq-${i}`; const x = readFavStore(); if ((x.ruqyah || []).some(a => String(a.id) === id))
    favRemove('ruqyah', id);
else
    favAdd('ruqyah', { id, index: Number(i), title: z[0], text: z[1], source: z[2] }); renderRuqyahTexts(); if (document.getElementById('favorites')?.classList.contains('active'))
    renderFavorites('ruqyah'); }
function renderRuqyah(q = '') { const box = document.getElementById('ruqyahList'); if (!box)
    return; const x = (q || document.getElementById('ruqyahSearch')?.value || '').trim(); const arr = RUQYAH_READERS.filter(r => !x || r.name.includes(x)); box.innerHTML = arr.map((r, i) => `<div class="ruqyahCard"><div class="title">🎙️ ${xSafe(r.name)}</div><div class="ruqyahMeta">${xSafe(r.desc)}</div><div class="ruqyahMeta">المصدر: ${xSafe(r.source)}</div><div class="controls"><button class="primary" onclick="openRuqyah(${i})">▶ تشغيل الرقية</button></div></div>`).join('') || '<div class="card favEmpty">لا توجد نتائج.</div>'; renderRuqyahTexts(); }
function openRuqyah(i) { const r = RUQYAH_READERS[i]; if (!r)
    return; const box = document.getElementById('ruqyahPlayer'); if (!box)
    return; box.style.display = 'block'; box.innerHTML = `<div class="detailHero"><h3>🕋 ${xSafe(r.name)}</h3><p class="mini">تسجيل بشري. يمكنك تحميل كل مقطع للاستماع إليه لاحقًا دون إنترنت.</p><div class="notice">🎙️ الصوت هنا تلاوة بشرية فعلية، وليس صوتًا آليًا.</div><div class="controls"><button class="primary" onclick="downloadRuqyahAll(${Number(i)})">⬇️ تحميل مقاطع الرقية</button></div><div id="ruqyahTracks" class="audioRow"></div></div>`; const list = document.getElementById('ruqyahTracks'); list.innerHTML = r.playlist.map((a, j) => { const url = a[1], safe = xSafe(url); return `<div class="card ruqyahAudioItem" data-audio-url="${safe}" style="margin:6px 0"><b>${xSafe(a[0])}</b><div class="mini">🎙️ صوت بشري — ${xSafe(r.reader || r.name)}</div><audio controls preload="none" style="width:100%" data-human-audio="${safe}" src="${safe}"></audio><div class="controls"><button class="downloadBtn" onclick="cacheRuqyahAudio(${JSON.stringify(url)},this)">⬇️ تحميل</button></div></div>`; }).join(''); list.querySelectorAll('audio[data-human-audio]').forEach(a => useCachedHumanAudio(a.dataset.humanAudio, a)); list.querySelectorAll('.downloadBtn').forEach(btn => { const u = btn.closest('.ruqyahAudioItem')?.dataset.audioUrl; if (u && localStorage.getItem('muslimHumanAudio:' + u) === '1') {
    btn.textContent = '✓ تم التحميل';
    btn.classList.add('downloaded');
} }); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
async function cacheRuqyahAudio(url, btn) { return cacheHumanAudio(url, btn); }
async function downloadRuqyahAll(i) { const r = RUQYAH_READERS[i]; if (!r)
    return; let ok = 0; for (const a of r.playlist) {
    try {
        const c = await caches.open(window._humanAudioCacheName);
        const res = await fetch(a[1], { mode: 'cors', cache: 'no-store' });
        if (res.ok) {
            await c.put(a[1], res.clone());
            localStorage.setItem('muslimHumanAudio:' + a[1], '1');
            ok++;
        }
    }
    catch (e) { }
} openRuqyah(i); alert(`تم تحميل ${ok} من ${r.playlist.length} مقطعًا. يمكنك تشغيلها دون إنترنت بعد اكتمال التحميل.`); }
const rqSearch = document.getElementById('ruqyahSearch');
if (rqSearch)
    rqSearch.oninput = e => renderRuqyah(e.target.value);
