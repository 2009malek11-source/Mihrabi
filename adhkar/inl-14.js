
const V61_ADHKAR_SOURCES = [
    'https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json',
    'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@master/adhkar.json',
    'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json/adhkar.json'
];
async function v60FetchJson(urls) { let last = null; for (const u of urls) {
    try {
        const c = new AbortController();
        const t = setTimeout(() => c.abort(), 12000);
        const r = await fetch(u, { cache: 'no-store', mode: 'cors', signal: c.signal });
        clearTimeout(t);
        if (!r.ok)
            throw new Error('HTTP ' + r.status);
        const j = await r.json();
        if (Array.isArray(j) || j && typeof j === 'object')
            return j;
    }
    catch (e) {
        last = e;
    }
} throw last || new Error('network'); }
async function v60LoadAdhkar() {
    try {
        const cached = localStorage.getItem('muslim-adhkar-data-v60');
        if (cached) {
            const j = JSON.parse(cached);
            if (Array.isArray(j) && j.length)
                return j;
        }
    }
    catch (e) { }
    const j = await v60FetchJson(V61_ADHKAR_SOURCES);
    try {
        localStorage.setItem('muslim-adhkar-data-v60', JSON.stringify(j));
    }
    catch (e) { }
    return j;
}
window.initAdhkarHub = async function () {
    const cat = document.getElementById('adhkarHubCategories'), list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch');
    if (!cat || !list)
        return;
    list.innerHTML = '<div class="notice">⏳ جارٍ تجهيز الأذكار…</div>';
    try {
        window.V27_ADHKAR_CACHE = await v60LoadAdhkar();
        const rows = window.V27_ADHKAR_CACHE.flatMap(g => (g.array || []).map((z, i) => ({ ...z, category: g.category || 'أخرى', _index: i })));
        window._v61AdhkarRows = rows;
        const tabs = ['الكل', 'أذكار الصباح', 'أذكار المساء', 'أذكار النوم', 'بعد الصلاة', 'أذكار الاستيقاظ', 'أذكار المنزل', 'أذكار المسجد', 'السفر', 'الاستغفار', 'أدعية'];
        cat.innerHTML = tabs.map((c, i) => `<button type="button" class="sourceChip ${i === 0 ? 'active' : ''}" data-v61cat="${xSafe(c)}">${xSafe(c)}</button>`).join('');
        cat.querySelectorAll('[data-v61cat]').forEach(b => b.onclick = () => { cat.querySelectorAll('[data-v61cat]').forEach(x => x.classList.remove('active')); b.classList.add('active'); renderAdhkarHub(b.dataset.v61cat); });
        if (search && !search.dataset.v61) {
            search.dataset.v61 = '1';
            search.oninput = () => renderAdhkarHub(cat.querySelector('.active')?.dataset.v61cat || 'الكل');
        }
        renderAdhkarHub('الكل');
    }
    catch (e) {
        console.error(e);
        list.innerHTML = '<div class="notice">تعذر تحميل الأذكار الآن. أعد المحاولة.</div>';
    }
};
window.renderAdhkarHub = function (filter = 'الكل') {
    const list = document.getElementById('adhkarHubList'), q = v60Norm(document.getElementById('adhkarHubSearch')?.value || '');
    const rows = window._v61AdhkarRows || [];
    const matchCat = (z) => { if (filter === 'الكل')
        return true; const c = v60Norm(z.category), t = v60Norm(z.text); if (filter === 'أذكار الصباح')
        return /صباح/.test(c) || /الصباح/.test(t); if (filter === 'أذكار المساء')
        return /مساء/.test(c) || /المساء/.test(t); if (filter === 'أذكار النوم')
        return /نوم|النوم/.test(c); if (filter === 'أذكار الاستيقاظ')
        return /استيقاظ/.test(c); if (filter === 'أدعية')
        return /دعاء|ادعيه/.test(c); return c.includes(v60Norm(filter)); };
    const out = rows.filter(z => matchCat(z) && (!q || MSH(v60Norm(z.text),q) || MSH(v60Norm(z.category),q))).slice(0, 300);
    list.innerHTML = out.length ? out.map((z, i) => { const audio = z.audio ? (String(z.audio).startsWith('http') ? z.audio : 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master' + z.audio) : ''; const name = String(z.text || 'ذكر'); return `<div class="card v61AdhkarCard"><b>${xSafe(name)}</b><p class="mini">${xSafe(z.category)} • ${Number(z.count || 1)} مرات</p>${audio ? `<audio controls preload="none" src="${xSafe(audio)}" style="width:100%"></audio><div class="controls"><button type="button" class="primary" onclick="playV61AdhkarAudio(${JSON.stringify(audio)},${JSON.stringify(name)},${JSON.stringify(z.category)})">▶️ تشغيل في الشريط</button><button type="button" class="downloadBtn" onclick="downloadAdhkarV57(${JSON.stringify(audio)},this)">⬇️ تحميل</button></div>` : '<div class="mini">لا يوجد تسجيل صوتي لهذا الذكر في المصدر.</div>'}<div class="controls"><button type="button" class="favBtn ${isFavAdhkar(z.category, z._index) ? 'active' : ''}" onclick="toggleFavAdhkar(${JSON.stringify(z.category)},${Number(z._index)})">${isFavAdhkar(z.category, z._index) ? '★' : '☆'} المفضلة</button></div></div>`; }).join('') : '<div class="card">لا توجد أذكار في هذا القسم.</div>';
};
window.playV61AdhkarAudio = async function (url, name, cat) { const a = document.getElementById('v43AudioElement'), bar = document.getElementById('v43AudioBar'); if (!a || !url)
    return; document.getElementById('v43AudioTitle').textContent = name || 'الأذكار والأدعية'; document.getElementById('v43AudioSub').textContent = '🎙️ تسجيل بشري • ' + (cat || ''); window._v43CurrentUrl = url; bar?.classList.add('show'); try {
    const c = await caches.open(window._humanAudioCacheName || 'muslim-human-audio-v57');
    const cached = await c.match(url);
    if (cached) {
        if (window._v61BlobUrl)
            URL.revokeObjectURL(window._v61BlobUrl);
        window._v61BlobUrl = URL.createObjectURL(await cached.blob());
        a.src = window._v61BlobUrl;
    }
    else
        a.src = url;
    a.load();
    const p = a.play();
    if (p && p.catch)
        p.catch(() => { });
}
catch (e) {
    a.src = url;
    a.load();
    const p = a.play();
    if (p && p.catch)
        p.catch(() => { });
} };
function v60Norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[ـ]/g, '').replace(/[^\u0600-\u06FF\u0000-\u007F\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
function v61Norm(s) { return v60Norm(s); }
const V61_HADITH_API = 'https://i-muslim.com/api/v1/translations/hadith';
const V62_HADITH_CDN = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_chapter/the_9_books';
const V62_BOOK_CHAPTERS = { bukhari: Array.from({ length: 97 }, (_, i) => String(i + 1)), muslim: Array.from({ length: 56 }, (_, i) => String(i + 1)) };
async function v61FetchHadithBook(book) {
    const key = 'muslim-hadith-v61-' + book;
    try {
        const c = await caches.open(key), hit = await c.match(V61_HADITH_API + '/' + book + '/ar');
        if (hit) {
            const j = await hit.json();
            return j.data?.items || j.items || j.data || [];
        }
    }
    catch (e) { }
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000);
    try {
        const r = await fetch(V61_HADITH_API + '/' + book + '/ar', { cache: 'no-store', mode: 'cors', signal: ctl.signal });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const j = await r.json();
        try {
            const c = await caches.open(key);
            await c.put(V61_HADITH_API + '/' + book + '/ar', new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
        }
        catch (e) { }
        return j.data?.items || j.items || j.data || [];
    }
    finally {
        clearTimeout(tm);
    }
}
function v61HadithText(h) { return String(h?.text || h?.arabic?.text || h?.arabic || h?.text_ar || h?.ar || '').trim(); }
function v61HadithChapter(h) { const c = h?.chapter || h?.book || h?.section; return typeof c === 'object' ? (c.name_ar || c.arabic || c.name || c.title || c.arabic?.title || '') : (c || ''); }
async function v62FetchHadithChapter(book, chapter) {
    const url = V62_HADITH_CDN + '/' + book + '/' + encodeURIComponent(chapter) + '.json';
    const key = 'muslim-v62-chapter-' + book + '-' + chapter;
    try {
        const c = await caches.open(key), hit = await c.match(url);
        if (hit)
            return await hit.json();
    }
    catch (e) { }
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000);
    try {
        const r = await fetch(url, { cache: 'force-cache', mode: 'cors', signal: ctl.signal });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const j = await r.json();
        try {
            const c = await caches.open(key);
            await c.put(url, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
        }
        catch (e) { }
        return j;
    }
    finally {
        clearTimeout(tm);
    }
}
window.verifyHadithInput = async function () {
    const q = (document.getElementById('hadithVerifyInput')?.value || '').trim(), box = document.getElementById('hadithVerifyResult');
    if (!q) {
        box.innerHTML = '<div class="notice">اكتب نص الحديث أولًا.</div>';
        return;
    }
    const local = (typeof HADITHS !== 'undefined' ? HADITHS : []).map((h, i) => ({ ...h, i, score: v60Similarity(q, h.text || '') })).filter(x => x.score >= 0.28).sort((a, b) => b.score - a.score).slice(0, 3);
    if (local.length) {
        box.innerHTML = '<div class="notice">وجدت مطابقة في قاعدة الأحاديث المحلية:</div>' + local.map(x => `<div class="card"><div class="detailText" style="font-size:calc(18px*var(--v105-fs,1))">${xSafe(x.text)}</div><p class="mini">📚 ${xSafe(x.source)} • ${xSafe(x.grade)}</p></div>`).join('');
        return;
    }
    box.innerHTML = '<div class="notice">🔎 جارٍ التحقق في الصحيحين…</div>';
    try {
        const [b, m] = await Promise.all([v61FetchHadithBook('bukhari'), v61FetchHadithBook('muslim')]);
        const all = [...b.map((h, i) => ({ h, book: 'صحيح البخاري', i })), ...m.map((h, i) => ({ h, book: 'صحيح مسلم', i }))];
        const arr = all.map(x => ({ ...x, score: v60Similarity(q, v61HadithText(x.h)) })).filter(x => x.score >= 0.25).sort((a, b) => b.score - a.score).slice(0, 5);
        if (!arr.length)
            throw Error('nomatch');
        box.innerHTML = arr.map(x => `<div class="card"><b>وجدت نصًا مطابقًا/قريبًا</b><div class="detailText" style="font-size:calc(18px*var(--v105-fs,1))">${xSafe(v61HadithText(x.h))}</div><p class="mini">📚 ${xSafe(x.book)} • رقم ${xSafe(x.h.hadithNumber || x.h.number || x.h.id || '—')}</p></div>`).join('');
    }
    catch (e) {
        box.innerHTML = '<div class="notice">تعذر الاتصال بالمصدر الخارجي. جرّب نصًا أقصر أو أعد المحاولة عند توفر الإنترنت. لن يتم الحكم على الحديث من هذا الخطأ.</div>';
    }
};
window.openHadithCollection = async function (book) {
    show('hadithCollection');
    const title = document.getElementById('hadithCollectionTitle'), chap = document.getElementById('hadithCollectionChapters'), hs = document.getElementById('hadithCollectionHadiths');
    title.textContent = book === 'bukhari' ? '📗 صحيح البخاري' : '📘 صحيح مسلم';
    hs.innerHTML = '<div class="notice">اختر بابًا لعرض الأحاديث كاملة.</div>';
    const ids = V62_BOOK_CHAPTERS[book] || [];
    window._v62HadithChapterCache = window._v62HadithChapterCache || {};
    chap.innerHTML = `<div class="mini" style="margin-bottom:10px">${book === 'bukhari' ? '97' : '56'} بابًا — يتم جلب اسم الباب ومحتواه عند الحاجة لتقليل وقت الانتظار.</div><div id="v62ChapterGrid" class="hadithChapterGrid"></div>`;
    const grid = document.getElementById('v62ChapterGrid');
    grid.innerHTML = ids.map((id, i) => `<button type="button" class="hadithChapter" data-book="${book}" data-chapter="${id}" onclick="showHadithChapterV62('${book}','${id}')">📖 باب ${i + 1}<span class="mini">جارٍ تجهيز الاسم…</span></button>`).join('');
    for (let p = 0; p < ids.length; p += 6) {
        const batch = ids.slice(p, p + 6);
        await Promise.all(batch.map(async (id) => { try {
            const j = await v62FetchHadithChapter(book, id);
            window._v62HadithChapterCache[book + '|' + id] = j;
            const b = grid.querySelector(`[data-chapter="${CSS.escape(id)}"]`);
            const title = j?.metadata?.arabic?.introduction || j?.metadata?.arabic?.title || ('باب ' + id);
            if (b)
                b.innerHTML = `📖 ${xSafe(title)}<span class="mini">${Number(j?.metadata?.length || j?.hadiths?.length || 0)} حديث</span>`;
        }
        catch (e) {
            const b = grid.querySelector(`[data-chapter="${CSS.escape(id)}"]`);
            if (b)
                b.innerHTML = `📖 باب ${id}<span class="mini">اضغط للتحميل</span>`;
        } }));
        if (p === 0)
            grid.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
};
window.showHadithChapterV62 = async function (book, chapter) { const box = document.getElementById('hadithCollectionHadiths'); if (!box)
    return; box.innerHTML = '<div class="notice">⏳ جارٍ تحميل أحاديث الباب كاملة…</div>'; try {
    const j = window._v62HadithChapterCache?.[book + '|' + chapter] || await v62FetchHadithChapter(book, chapter);
    window._v62HadithChapterCache = window._v62HadithChapterCache || {};
    window._v62HadithChapterCache[book + '|' + chapter] = j;
    const title = j?.metadata?.arabic?.introduction || j?.metadata?.arabic?.title || ('الباب ' + chapter), items = j?.hadiths || [];
    box.innerHTML = `<div class="card"><h3>📖 ${xSafe(title)}</h3><p class="mini">${book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم'} • ${items.length} حديثًا</p>${items.map((h, i) => `<article class="hadithRemote"><b>حديث رقم ${xSafe(h.idInBook || h.id || i + 1)}</b><p>${xSafe(v61HadithText(h))}</p><small class="mini">${xSafe(book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم')} • ${xSafe(title)}</small></article>`).join('')}</div>`;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
catch (e) {
    box.innerHTML = '<div class="notice">تعذر تحميل هذا الباب الآن. اضغط الباب مرة أخرى عند توفر الإنترنت.</div>';
} };
const V61_TOPIC_MAP = {
    'حزن': ['حزن', 'حزنًا', 'حزين', 'هم', 'ضيق', 'كرب', 'مصيبة', 'بلاء', 'فقد'],
    'صبر': ['صبر', 'الصبر', 'بلاء', 'ابتلاء', 'مصيبة'],
    'خوف': ['خوف', 'خائف', 'خشية', 'امن', 'أمان', 'توكل'],
    'قلق': ['قلق', 'هم', 'ضيق', 'طمأنينة', 'سكينة', 'خوف'],
    'رزق': ['رزق', 'مال', 'معيشة', 'بركة', 'استغفار'],
    'شفاء': ['شفاء', 'مرض', 'مريض', 'ألم', 'دعاء'],
    'توبة': ['توبة', 'ذنب', 'ذنوب', 'استغفار', 'مغفرة'],
    'دعاء': ['دعاء', 'ادعو', 'سؤال', 'حاجة'],
    'شكر': ['شكر', 'نعمة', 'حمد'],
    'سفر': ['سفر', 'مسافر', 'طريق', 'رحلة'],
    'نوم': ['نوم', 'نائم', 'قبل النوم'],
    'صلاة': ['صلاة', 'صلوات', 'سجود', 'ركوع'],
    'علم': ['علم', 'تعلم', 'علماء', 'فقه'],
    'أسرة': ['أسرة', 'زوج', 'زوجة', 'والدين', 'أبناء', 'ولد'],
    'موت': ['موت', 'وفاة', 'آخرة', 'قبر']
};
const V62_SEARCH_DATA = {
    'حزن': { hadith: ['إنما الصبر عند الصدمة الأولى'], duas: ['اللهم إني أعوذ بك من الهم والحزن'], adhkar: ['أذكار الصباح', 'أذكار المساء'], quran: ['ألا بذكر الله تطمئن القلوب', 'فإن مع العسر يسرا'] },
    'صبر': { hadith: ['إنما الصبر عند الصدمة الأولى'], duas: ['ربنا أفرغ علينا صبرا'], adhkar: ['أذكار الصباح', 'أذكار المساء'], quran: ['واصبر وما صبرك إلا بالله'] },
    'خوف': { hadith: ['كان النبي صلى الله عليه وسلم يتعوذ من الجبن'], duas: ['حسبي الله ونعم الوكيل'], adhkar: ['أذكار المساء'], quran: ['ألا إن أولياء الله لا خوف عليهم'] },
    'قلق': { hadith: ['إنما الصبر عند الصدمة الأولى'], duas: ['اللهم إني أعوذ بك من الهم والحزن'], adhkar: ['أذكار المساء'], quran: ['ألا بذكر الله تطمئن القلوب'] },
    'رزق': { hadith: ['من أحب أن يبسط له في رزقه'], duas: ['اللهم اكفني بحلالك عن حرامك'], adhkar: ['الاستغفار'], quran: ['ومن يتق الله يجعل له مخرجا'] },
    'شفاء': { hadith: ['ضع يدك على الذي تألم من جسدك'], duas: ['اللهم رب الناس أذهب الباس واشف أنت الشافي'], adhkar: ['أدعية'], quran: ['وإذا مرضت فهو يشفين'] },
    'توبة': { hadith: ['التائب من الذنب كمن لا ذنب له'], duas: ['رب اغفر لي وتب علي'], adhkar: ['الاستغفار'], quran: ['قل يا عبادي الذين أسرفوا على أنفسهم لا تقنطوا'] },
    'دعاء': { hadith: ['الدعاء هو العبادة'], duas: ['ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة'], adhkar: ['أدعية'], quran: ['وقال ربكم ادعوني أستجب لكم'] },
    'شكر': { hadith: ['من لا يشكر الناس لا يشكر الله'], duas: ['اللهم أعني على ذكرك وشكرك وحسن عبادتك'], adhkar: ['أذكار الصباح'], quran: ['لئن شكرتم لأزيدنكم'] },
    'سفر': { hadith: ['كان رسول الله صلى الله عليه وسلم إذا ركب راحلته'], duas: ['سبحان الذي سخر لنا هذا وما كنا له مقرنين'], adhkar: ['السفر'], quran: ['فإذا ضربتم في الأرض'] },
    'نوم': { hadith: ['كان رسول الله صلى الله عليه وسلم إذا أوى إلى فراشه'], duas: ['باسمك اللهم أموت وأحيا'], adhkar: ['أذكار النوم'], quran: ['الله لا إله إلا هو الحي القيوم'] },
    'صلاة': { hadith: ['صلوا كما رأيتموني أصلي'], duas: ['رب اجعلني مقيم الصلاة'], adhkar: ['بعد الصلاة'], quran: ['حافظوا على الصلوات'] }
};
function v62DetectTopic(q) { const n = v60Norm(q); let best = null, bestScore = 0; for (const [topic, words] of Object.entries(V61_TOPIC_MAP)) {
    let score = 0;
    for (const w of words) {
        const nw = v60Norm(w);
        if (n === nw)
            score += 5;
        else if (n.includes(nw))
            score += 3;
        else if (nw.includes(n))
            score += 1;
    }
    if (score > bestScore) {
        bestScore = score;
        best = topic;
    }
} return best; }
function v62FindAdhkarForTopic(topic, q) { const rows = window._v61AdhkarRows || []; const keys = [...(V61_TOPIC_MAP[topic] || []), q]; const out = rows.map(z => ({ z, score: keys.reduce((n, k) => n + (v60Norm(z.text).includes(v60Norm(k)) ? 1 : 0), 0) })).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 5); return out; }
window.initSmartSearch = function () { const i = document.getElementById('smartSearchInput'); if (i && !i.dataset.v62) {
    i.dataset.v62 = '1';
    i.addEventListener('keydown', e => { if (e.key === 'Enter')
        runSmartSearch(); });
} };
window.runSmartSearch = async function () {
    const q = (document.getElementById('smartSearchInput')?.value || '').trim(), box = document.getElementById('smartSearchResults'), status = document.getElementById('smartSearchStatus');
    if (!q) {
        status.textContent = 'اكتب سؤالك أولًا.';
        return;
    }
    const topic = v62DetectTopic(q), data = topic ? V62_SEARCH_DATA[topic] : null;
    box.innerHTML = '';
    if (!topic) {
        box.innerHTML = '<div class="card"><b>🔎 لم أحدد موضوعًا واضحًا.</b><p class="mini">جرّب مثلًا: الحزن، الصبر، الخوف، الرزق، الشفاء، التوبة، الدعاء، السفر، النوم، الصلاة.</p></div>';
        status.textContent = 'لم أستخدم نتيجة قديمة لمجرد أن السؤال غير واضح.';
        return;
    }
    const localHad = (typeof HADITHS !== 'undefined' ? HADITHS : []).map((h, i) => ({ h, i, score: (V61_TOPIC_MAP[topic] || []).reduce((n, k) => n + (v60Norm(h.text).includes(v60Norm(k)) ? 1 : 0), 0) })).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
    box.innerHTML = `<div class="card"><b>🎯 الموضوع: ${xSafe(topic)}</b><p class="mini">تم تغيير النتائج حسب سؤالك الحالي، ولا يتم الاحتفاظ بنتيجة البحث السابق.</p></div>`;
    box.insertAdjacentHTML('beforeend', '<div class="benefitGroupTitle">📜 الحديث المناسب للموضوع</div>');
    if (localHad.length)
        box.insertAdjacentHTML('beforeend', localHad.map(x => `<div class="card"><div class="detailText" style="font-size:calc(19px*var(--v105-fs,1))">${xSafe(x.h.text)}</div><p class="mini">📚 ${xSafe(x.h.source)} • ${xSafe(x.h.grade)}</p></div>`).join(''));
    else
        box.insertAdjacentHTML('beforeend', `<div class="card"><p class="mini">اقتراح حديث للبحث: ${xSafe(data?.hadith?.[0] || '—')}</p></div>`);
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 4500);
    try {
        const terms = (V61_TOPIC_MAP[topic] || [topic]).slice(0, 3);
        const js = await Promise.all(terms.map(t => fetch('https://api.alquran.cloud/v1/search/' + encodeURIComponent(t) + '/all/ar', { cache: 'force-cache', signal: ctl.signal }).then(r => r.ok ? r.json() : null).catch(() => null)));
        const uniq = new Map();
        js.forEach(j => (j?.data?.matches || []).forEach(v => { const k = (v.surah?.number || 0) + '-' + (v.numberInSurah || 0); if (!uniq.has(k))
            uniq.set(k, v); }));
        const verses = [...uniq.values()].slice(0, 5);
        box.insertAdjacentHTML('beforeend', '<div class="benefitGroupTitle">📖 الآيات المناسبة</div>' + (verses.length ? verses.map(v => `<button type="button" class="benefitCard benefitLink" onclick="openBenefitQuranAyahV58(${Number(v.surah?.number || 0)},${Number(v.numberInSurah || 0)})"><div class="benefitSource">📖 ${xSafe(v.surah?.name || '')} — الآية ${xSafe(v.numberInSurah || '')}</div><div class="mini">فتح الآية في المصحف</div></button>`).join('') : '<div class="card mini">تعذر جلب الآيات الآن، لكن نتائج الحديث والدعاء تبقى موجودة.</div>'));
    }
    finally {
        clearTimeout(tm);
    }
    const adh = v62FindAdhkarForTopic(topic, q);
    box.insertAdjacentHTML('beforeend', '<div class="benefitGroupTitle">🤲 الذكر والدعاء المناسب</div>');
    if (adh.length) {
        box.insertAdjacentHTML('beforeend', adh.map(x => `<button type="button" class="benefitCard benefitLink" onclick="openSmartAdhkarV62(${JSON.stringify(x.z.text)})"><div class="benefitSource">🤲 ${xSafe(x.z.category)}</div><div>${xSafe(x.z.text)}</div><div class="mini">فتح هذا الذكر مباشرة في الأذكار والأدعية</div></button>`).join(''));
    }
    else {
        box.insertAdjacentHTML('beforeend', `<div class="card"><div>${xSafe(data?.duas?.[0] || 'دعاء مناسب للموضوع')}</div><button class="primary" onclick="openSmartAdhkarV62(${JSON.stringify(data?.duas?.[0] || '')})">فتح الأذكار والأدعية</button></div>`);
    }
    status.textContent = `اكتمل البحث عن «${topic}».`;
};
window.openSmartAdhkarV62 = async function (text) { show('adhkarHub'); try {
    await initAdhkarHub();
    const inp = document.getElementById('adhkarHubSearch');
    if (inp) {
        inp.value = text || '';
        renderAdhkarHub('الكل');
    }
    setTimeout(() => document.getElementById('adhkarHubList')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
}
catch (e) {
    console.error(e);
} };
const V61_STORIES = [
    ['آدم عليه السلام', '🌱', 'بداية خلق الإنسان والتوبة', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('قصة آدم عليه السلام للأطفال')],
    ['نوح عليه السلام', '🚢', 'الثبات والصبر في الدعوة', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('قصة نوح عليه السلام للأطفال')],
    ['إبراهيم عليه السلام', '🔥', 'التوحيد والثقة بالله', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('قصة إبراهيم عليه السلام للأطفال')],
    ['يوسف عليه السلام', '⭐', 'الصبر والعفو وحسن العاقبة', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('قصة يوسف عليه السلام للأطفال')],
    ['موسى عليه السلام', '🌊', 'الشجاعة والثقة بنصر الله', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('قصة موسى عليه السلام للأطفال')],
    ['يونس عليه السلام', '🐋', 'الدعاء والرجوع إلى الله', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('قصة يونس عليه السلام للأطفال')],
    ['أيوب عليه السلام', '🌿', 'الصبر عند البلاء', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('قصة أيوب عليه السلام للأطفال')],
    ['محمد صلى الله عليه وسلم', '🕌', 'الرحمة وحسن الخلق', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('السيرة النبوية للأطفال')]
];
const V61_STORY_TEXT = {
    'آدم عليه السلام': 'قصة بداية خلق آدم عليه السلام، وتعليم الإنسان التوبة والرجوع إلى الله تعالى.',
    'نوح عليه السلام': 'علّمنا نوح عليه السلام الصبر والثبات على الدعوة إلى الله مهما طال الطريق.',
    'إبراهيم عليه السلام': 'قصة إبراهيم عليه السلام في التوحيد والثقة بالله والثبات على الحق.',
    'يوسف عليه السلام': 'قصة يوسف عليه السلام بما فيها من الصبر والعفو وحسن العاقبة.',
    'موسى عليه السلام': 'قصة موسى عليه السلام وما فيها من الشجاعة والثقة بنصر الله.',
    'يونس عليه السلام': 'قصة يونس عليه السلام والدعاء والرجوع إلى الله تعالى.',
    'أيوب عليه السلام': 'قصة أيوب عليه السلام والصبر عند البلاء وحسن الظن بالله.',
    'محمد صلى الله عليه وسلم': 'مواقف مبسطة من السيرة النبوية في الرحمة وحسن الخلق.'
};
window.initChildren = function () { const box = document.getElementById('childrenStories'); if (!box)
    return; box.innerHTML = V61_STORIES.map(s => `<div class="childStory"><div class="storyIcon">${s[1]}</div><b>${xSafe(s[0])}</b><small>${xSafe(s[2])}</small><div class="controls"><button class="primary" type="button" onclick="showChildStoryV62(${JSON.stringify(s[0])})">📖 فتح القصة</button><button type="button" onclick="openChildVideoV62(${JSON.stringify(s[3])})">🎬 مشاهدة فيديو</button><button type="button" onclick="startChildInteractiveV62(${JSON.stringify(s[0])})">🎮 تفاعلي</button></div></div>`).join(''); nextChildrenQuiz(); };
window.openChildVideoV62 = function (url) { if (!url)
    return; try {
    location.assign(url);
}
catch (e) {
    location.href = url;
} };
window.ensureChildModalV62 = function () { let m = document.getElementById('childStoryModalV62'); if (!m) {
    m = document.createElement('div');
    m.id = 'childStoryModalV62';
    m.className = 'childStoryModalV62';
    m.innerHTML = '<div class="childStoryModalBoxV62"><button type="button" class="childStoryCloseV62" onclick="closeChildModalV62()">×</button><div id="childStoryModalContentV62"></div></div>';
    document.body.appendChild(m);
} return m; };
window.showChildStoryV62 = function (name) { const s = V61_STORIES.find(x => x[0] === name); if (!s)
    return; const m = ensureChildModalV62(), c = document.getElementById('childStoryModalContentV62'); c.innerHTML = `<div class="storyIcon">${s[1]}</div><h2>${xSafe(s[0])}</h2><p>${xSafe(V61_STORY_TEXT[s[0]] || s[2])}</p><div class="notice">قصة تعليمية مبسطة للأطفال.</div><div class="controls"><button class="primary" onclick="openChildVideoV62(${JSON.stringify(s[3])})">🎬 مشاهدة فيديو</button><button onclick="startChildInteractiveV62(${JSON.stringify(s[0])})">🎮 نشاط تفاعلي</button></div>`; m.style.display = 'flex'; };
window.closeChildModalV62 = function () { const m = document.getElementById('childStoryModalV62'); if (m)
    m.style.display = 'none'; };
window.startChildInteractiveV62 = function (name) { const qs = { 'آدم عليه السلام': ['ماذا نتعلم من قصة آدم عليه السلام؟', ['التوبة والرجوع إلى الله', 'ترك التوبة', 'عدم التعلم'], 0], 'نوح عليه السلام': ['ما أبرز درس من قصة نوح عليه السلام؟', ['الصبر والثبات', 'الاستسلام', 'ترك الدعوة'], 0], 'إبراهيم عليه السلام': ['ما الذي اشتهر به إبراهيم عليه السلام؟', ['التوحيد والثقة بالله', 'حب المال', 'ترك العبادة'], 0], 'يوسف عليه السلام': ['ماذا نتعلم من قصة يوسف عليه السلام؟', ['الصبر والعفو', 'الانتقام', 'اليأس'], 0], 'موسى عليه السلام': ['ما الذي نتعلمه من قصة موسى عليه السلام؟', ['الثقة بنصر الله', 'ترك الدعاء', 'الخوف من الحق'], 0], 'يونس عليه السلام': ['ماذا فعل يونس عليه السلام عند الكرب؟', ['دعا الله ورجع إليه', 'ترك الدعاء', 'غادر بلا رجوع'], 0], 'أيوب عليه السلام': ['ما أبرز درس من قصة أيوب عليه السلام؟', ['الصبر عند البلاء', 'اليأس', 'ترك العبادة'], 0], 'محمد صلى الله عليه وسلم': ['ما من أخلاق النبي محمد صلى الله عليه وسلم؟', ['الرحمة وحسن الخلق', 'القسوة', 'الظلم'], 0] }; const q = qs[name]; if (!q)
    return; const m = ensureChildModalV62(), c = document.getElementById('childStoryModalContentV62'); c.innerHTML = `<div class="storyIcon">🎮</div><h2>نشاط تفاعلي</h2><p>${xSafe(q[0])}</p>${q[1].map((o, i) => `<button class="quizOption" type="button" onclick="answerChildInteractiveV62(${i},${q[2]})">${xSafe(o)}</button>`).join('')}<div id="childInteractiveFeedbackV62" class="mini"></div>`; m.style.display = 'flex'; };
window.answerChildInteractiveV62 = function (i, c) { const f = document.getElementById('childInteractiveFeedbackV62'); document.querySelectorAll('#childStoryModalContentV62 .quizOption').forEach((b, n) => { b.disabled = true; if (n === c)
    b.classList.add('correct'); if (n === i && i !== c)
    b.classList.add('wrong'); }); if (f)
    f.textContent = i === c ? 'أحسنت! 🌟' : 'حاول مرة أخرى في نشاط جديد.'; };
