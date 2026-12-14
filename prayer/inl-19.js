
(function () {
    'use strict';
    const H66_BASE = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_book/the_9_books';
    const H66_AUDIO = '';
    const H66_TOPICS = {
        'الصبر والحزن': ['صبر', 'الصبر', 'حزن', 'الحزن', 'بلاء', 'البلاء', 'كرب', 'الكرب', 'هم', 'الهم', 'غم', 'الغم', 'مصيبة', 'المصيبة'],
        'الأخلاق': ['خلق', 'أخلاق', 'الخلق', 'الصدق', 'كذب', 'الأمانة', 'أمانة', 'رحمة', 'الرحمة', 'رفق', 'العفو', 'حلم', 'حياء', 'تواضع', 'بر', 'صلة الرحم'],
        'القرآن': ['قرآن', 'القرآن', 'كتاب الله', 'سورة', 'آية', 'الوحي', 'يتلو', 'تلاوة', 'حفظ القرآن'],
        'الصلاة': ['صلاة', 'الصلاة', 'صلى', 'ركوع', 'سجود', 'مسجد', 'الوتر', 'الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء', 'الإمامة'],
        'الإيمان والتوحيد': ['إيمان', 'الإيمان', 'الله', 'توحيد', 'شهادة', 'لا إله إلا الله', 'ملائكة', 'قدر', 'يوم القيامة', 'جنة', 'نار'],
        'الذكر والدعاء': ['ذكر', 'الدعاء', 'دعاء', 'استغفار', 'استغفر', 'تسبيح', 'تهليل', 'تكبير', 'صلاة على النبي'],
        'الصيام والزكاة': ['صوم', 'الصيام', 'رمضان', 'زكاة', 'الزكاة', 'فطر', 'صدقة'],
        'الأسرة والنساء': ['زوج', 'الزوجة', 'نساء', 'المرأة', 'النساء', 'أهل', 'ولد', 'أولاد', 'أم', 'أب', 'رحم'],
        'المعاملات والحقوق': ['بيع', 'شراء', 'دين', 'دَين', 'حق', 'حقوق', 'مال', 'تجارة', 'غش', 'أمانة', 'جار'],
        'الآخرة والموت': ['موت', 'الموت', 'قبر', 'القبر', 'قيامة', 'القيامة', 'جنة', 'الجنة', 'نار', 'النار', 'حساب', 'الحساب']
    };
    let h66Books = { bukhari: null, muslim: null };
    const h66Norm = x => String(x || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
    const h66Esc = x => String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    async function h66FetchBook(book) {
        if (h66Books[book])
            return h66Books[book];
        const key = 'muslim-hadith-book-v66-' + book;
        try {
            const c = await caches.open('muslim-hadith-v66');
            const hit = await c.match(H66_BASE + '/' + book + '.json');
            if (hit) {
                const j = await hit.json();
                h66Books[book] = j;
                return j;
            }
        }
        catch (e) { }
        const r = await fetch(H66_BASE + '/' + book + '.json', { cache: 'no-store' });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const j = await r.json();
        h66Books[book] = j;
        try {
            const c = await caches.open('muslim-hadith-v66');
            await c.put(H66_BASE + '/' + book + '.json', new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
        }
        catch (e) { }
        return j;
    }
    function h66Rows(j, book) {
        const chapters = j?.chapters || j?.metadata?.chapters || [];
        const chMap = new Map(chapters.map(c => [Number(c.id), c]));
        return (Array.isArray(j?.hadiths) ? j.hadiths : []).map((h, i) => { const ch = chMap.get(Number(h.chapterId || h.chapter?.id)) || h.chapter || {}; return { book, bookName: book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم', id: Number(h.idInBook || h.id || i + 1), text: h.arabic?.text || h.arabic || h.text || h.text_ar || '', chapterId: Number(h.chapterId || ch.id || 0), chapter: String(ch.arabic || ch.title || h.chapter?.arabic || h.chapter?.title || ('الباب ' + (h.chapterId || ''))) }; });
    }
    function h66TopicButtons() { const box = document.getElementById('hadithTopics66'); if (!box)
        return; box.innerHTML = Object.keys(H66_TOPICS).map(k => `<button type="button" class="sourceChip" data-topic66="${h66Esc(k)}">${h66Esc(k)}</button>`).join(''); box.querySelectorAll('[data-topic66]').forEach(b => b.onclick = () => { box.querySelectorAll('button').forEach(x => x.classList.remove('active')); b.classList.add('active'); document.getElementById('hadithTopicSearch66').value = b.dataset.topic66; h66SearchTopic(b.dataset.topic66); }); }
    function h66Score(row, words) { const t = h66Norm(row.text + ' ' + row.chapter); let n = 0; for (const w of words) {
        const x = h66Norm(w);
        if (x && t.includes(x))
            n += (h66Norm(row.chapter).includes(x) ? 3 : 1);
    } return n; }
    async function h66SearchTopic(q) { q = String(q || '').trim(); const box = document.getElementById('hadithTopicResults66'), st = document.getElementById('hadithTopicStatus66'); if (!box || !st)
        return; if (!q) {
        box.innerHTML = '';
        st.textContent = 'اختر موضوعًا أو اكتب موضوعًا للبحث.';
        return;
    } const words = H66_TOPICS[q] || q.split(/[\s،,]+/).filter(Boolean); st.textContent = '⏳ جارٍ البحث في الصحيحين…'; box.innerHTML = '<div class="card">تحميل الأحاديث مرة واحدة لتصبح نتائج الموضوع سريعة لاحقًا…</div>'; try {
        const [b, m] = await Promise.all([h66FetchBook('bukhari'), h66FetchBook('muslim')]);
        let rows = [...h66Rows(b, 'bukhari'), ...h66Rows(m, 'muslim')].map(r => ({ ...r, score: h66Score(r, words) })).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 40);
        box.innerHTML = rows.length ? `<div class="card"><h3>📚 نتائج: ${h66Esc(q)}</h3><p class="mini">النتائج من صحيح البخاري وصحيح مسلم. اضغط «فتح الحديث» لعرض الباب والنص والاستماع.</p></div>` + rows.map((r, i) => `<article class="hadithTopicItem" data-h66idx="${i}"><div class="hadithTopicHead"><span class="v50Badge">${h66Esc(r.bookName)}</span><span class="mini">حديث ${r.id}</span></div><h4>${h66Esc(r.chapter)}</h4><p>${h66Esc(r.text)}</p><div class="hadithTopicActions"><button type="button" class="primary" data-open-h66="${i}">📖 فتح الحديث</button><audio controls preload="none" src="${H66_AUDIO}/${r.book}/${encodeURIComponent(r.id)}"></audio></div></article>`).join('') : '<div class="card">لم أجد حديثًا مطابقًا مباشرة لهذا الموضوع في الصحيحين. جرّب موضوعًا آخر أو كلمة أكثر تحديدًا.</div>';
        st.textContent = `تم العثور على ${rows.length} نتيجة.`;
        window._h66Rows = rows;
        box.querySelectorAll('[data-open-h66]').forEach(b => b.onclick = () => h66Detail(window._h66Rows[Number(b.dataset.openH66)]));
    }
    catch (e) {
        console.error(e);
        box.innerHTML = '<div class="notice">تعذر تحميل الصحيحين الآن. تحقق من الإنترنت ثم أعد المحاولة.</div>';
        st.textContent = '';
    } }
    function h66Detail(r) { if (!r)
        return; const box = document.getElementById('hadithTopicResults66'); box.innerHTML = `<div class="card"><button type="button" onclick="h66BackResults()">← العودة إلى النتائج</button><div class="hadithTopicHead" style="margin-top:12px"><span class="v50Badge">${h66Esc(r.bookName)}</span><span class="mini">حديث رقم ${r.id}</span></div><h2>${h66Esc(r.chapter)}</h2><p class="mini">رقم الباب: ${r.chapterId || '—'}</p><div class="hadithFullText">${h66Esc(r.text)}</div></div>`; box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    window.h66BackResults = () => { const q = document.getElementById('hadithTopicSearch66')?.value || ''; h66SearchTopic(q); };
    window.h66SearchTopic = h66SearchTopic;
    window.initHadith = () => { h66TopicButtons(); const inp = document.getElementById('hadithTopicSearch66'); if (inp && !inp.dataset.bound) {
        inp.dataset.bound = '1';
        let tm;
        inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => h66SearchTopic(inp.value), 450); });
    } document.getElementById('hadithTopicStatus66').textContent = 'اختر موضوعًا من الأزرار أو اكتب موضوعًا بنفسك.'; };
    const oldLoadHadith = window.loadHadith;
    window.loadHadith = function () { show('hadith'); initHadith(); };
    window.openHadithCollection = function () { show('hadith'); initHadith(); document.getElementById('hadithTopicSearch66')?.focus(); };
    const D66 = D65.map(q => [q[0], q[1].slice(), q[2]]), Q66 = Q65.map(q => [q[0], q[1].slice(), q[2]]), P66 = P65.map(q => [q[0], q[1].slice(), q[2]]);
    function swap(q, from, to) { q[1] = q[1].map(x => x === from ? to : x); }
    swap(D66[1], 'سبحان الله', 'الله أكبر');
    swap(D66[1], 'الله أكبر', 'سبحان الله');
    swap(D66[5], 'سبحان الله', 'الله أكبر');
    swap(D66[5], 'الله أكبر', 'سبحان الله');
    swap(D66[6], 'حسبي الله', 'اللهم بارك لنا فيما رزقتنا');
    swap(D66[9], 'غفرانك', 'اللهم بارك لنا فيه');
    swap(D66[10], 'غفرانك', 'اللهم أعني على ذكرك وشكرك وحسن عبادتك');
    swap(D66[12], 'الله أكبر', 'لا حول ولا قوة إلا بالله');
    swap(D66[13], 'الله أكبر', 'لا إله إلا الله');
    swap(D66[14], 'حسبي الله', 'سبحان الله وبحمده');
    swap(D66[17], 'رب زدني علمًا', 'حسبي الله لا إله إلا هو عليه توكلت');
    swap(D66[18], 'الحمد لله', 'إنا لله وإنا إليه راجعون');
    swap(D66[20], 'الحمد لله على الطعام', 'اللهم باسمك أموت وأحيا');
    swap(D66[21], 'غفرانك', 'اللهم صيبًا نافعًا');
    swap(Q66[0], 'حسبي الله', 'رب اشرح لي صدري');
    swap(Q66[1], 'غفرانك', 'رب زدني علمًا');
    swap(Q66[3], 'غفرانك', 'اللهم يا مقلب القلوب ثبت قلبي على دينك');
    swap(Q66[4], 'غفرانك', 'اللهم إني أسألك الهدى والتقى والعفاف والغنى');
    swap(Q66[6], 'سبحان الله', 'ربنا أفرغ علينا صبرًا وتوفنا مسلمين');
    swap(Q66[8], 'غفرانك', 'اللهم أعني على ذكرك وشكرك وحسن عبادتك');
    swap(Q66[11], 'الحمد لله', 'اللهم رحمتك أرجو فلا تكلني إلى نفسي طرفة عين');
    swap(Q66[12], 'سبحان الله', 'ربنا آتنا تقوانا وزكها أنت خير من زكاها');
    swap(Q66[17], 'سبحان الله', 'اللهم إني أسألك رحمة من عندك');
    swap(Q66[21], 'غفرانك', 'اللهم إني أعوذ بك من شر نفسي ومن شر الشيطان وشركه');
    [['نوح عليه السلام', 'هود عليه السلام', 'صالح عليه السلام', 'لوط عليه السلام'], ['إبراهيم عليه السلام', 'إسماعيل عليه السلام', 'لوط عليه السلام', 'شعيب عليه السلام'], ['موسى عليه السلام', 'إبراهيم عليه السلام', 'لوط عليه السلام', 'شعيب عليه السلام']].forEach((vals, k) => { if (P66[k])
        P66[k][1] = vals; });
    P66[3][1] = ['يوسف عليه السلام', 'إسماعيل عليه السلام', 'يعقوب عليه السلام', 'يونس عليه السلام'];
    P66[4][1] = ['يونس عليه السلام', 'يوسف عليه السلام', 'أيوب عليه السلام', 'إسماعيل عليه السلام'];
    P66[5][1] = ['موسى عليه السلام', 'إبراهيم عليه السلام', 'عيسى عليه السلام', 'داود عليه السلام'];
    P66[6][1] = ['عيسى عليه السلام', 'موسى عليه السلام', 'داود عليه السلام', 'زكريا عليه السلام'];
    P66[7][1] = ['سليمان عليه السلام', 'داود عليه السلام', 'موسى عليه السلام', 'إبراهيم عليه السلام'];
    P66[8][1] = ['داود عليه السلام', 'سليمان عليه السلام', 'نوح عليه السلام', 'زكريا عليه السلام'];
    P66[9][1] = ['إبراهيم عليه السلام', 'إسماعيل عليه السلام', 'يعقوب عليه السلام', 'نوح عليه السلام'];
    P66[10][1] = ['نوح عليه السلام', 'هود عليه السلام', 'صالح عليه السلام', 'شعيب عليه السلام'];
    P66[15][1] = ['عاد', 'ثمود', 'مدين', 'قوم لوط'];
    P66[16][1] = ['ثمود', 'عاد', 'مدين', 'بنو إسرائيل'];
    function hardQuiz66(kind, name, questions) { const m = ensureChildModalV64(), c = document.getElementById('childContentV64'); let idx = 0, attempts = 0, score = 0; const qs = shuffle65(questions).slice(0, 20); function render() { const q = qs[idx]; attempts = 0; c.innerHTML = `<div class="quizMeta"><b>🎯 ${kind === 'prophets' ? 'تحدي قصص الأنبياء' : kind === 'dhikr' ? 'تحدي الأذكار' : 'تحدي الأدعية'}</b><span class="mini">${idx + 1} / ${qs.length} • النقاط ${score}</span></div><div class="quizProgress"><span style="width:${Math.round(idx / qs.length * 100)}%"></span></div><h3 style="font-size:calc(16px*var(--v105-fs,1));line-height:1.7;margin:14px 0">${esc65(q[0])}</h3>${q[1].map((o, i) => `<button type="button" class="quizOption" data-i="${i}">${esc65(o)}</button>`).join('')}<div id="q65feedback" class="mini" style="margin-top:10px"></div>`; c.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const i = Number(b.dataset.i); if (i === q[2]) {
        b.classList.add('correct');
        score++;
        c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
        c.querySelector('#q65feedback').textContent = 'أحسنت! إجابة صحيحة 🌟';
        setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 550);
    }
    else {
        attempts++;
        b.classList.add('wrong');
        b.disabled = true;
        c.querySelector('#q65feedback').textContent = attempts < 2 ? 'ليست الإجابة الصحيحة؛ فكّر في الخيارات المتقاربة ثم حاول مرة أخرى.' : 'انتهت المحاولتان؛ الإجابة الصحيحة محددة بالأخضر.';
        if (attempts >= 2) {
            c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
            c.querySelectorAll('.quizOption')[q[2]]?.classList.add('correct');
            setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 950);
        }
    } }); } function finish() { c.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:calc(46px*var(--v105-fs,1))">🏆</div><h2>انتهى التحدي</h2><p>نتيجتك: <b>${score} / ${qs.length}</b></p><div class="controls" style="justify-content:center"><button type="button" class="primary" id="q66again">تحدٍّ جديد</button><button type="button" id="q66back">عودة</button></div></div>`; c.querySelector('#q66again').onclick = () => hardQuiz66(kind, name, questions); c.querySelector('#q66back').onclick = () => show('children'); } render(); m.style.display = 'flex'; }
    window.startChildInteractiveV64 = name => hardQuiz66('prophets', name, P66);
    window.nextChildrenQuiz = () => hardQuiz66('dhikr', 'الأذكار', D66);
    window.startChildrenDuasV65 = () => hardQuiz66('duas', 'الأدعية', Q66);
    const oldLoad50 = window.loadV50Adhkar;
    window.loadV50Adhkar = async function () { const rows = await oldLoad50(); window._v50HubRows = Array.isArray(rows) ? rows : []; window._v50HubReady = true; return window._v50HubRows; };
    const n66 = s => String(s || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
    const fav66 = r => (readFavStore().adhkar || []).some(x => String(x.id) === String(r.id));
    const oldRenderHub = window.renderV50Hub;
    window.renderV50Hub = function (filter = 'الكل') { const list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch'); if (!list)
        return; const q = n66(search?.value || ''); const rows = window._v50HubRows.filter(r => (filter === 'الكل' || r.category === filter) && (!q || MSH(n66(r.text),q) || MSH(n66(r.category),q))); list.innerHTML = rows.length ? rows.map(r => { const fav = fav66(r), loaded = r.audio && localStorage.getItem('muslimHumanAudio:' + r.audio) === '1'; return `<div class="v50HubRow" data-id="${xSafe(r.id)}"><div class="v50HubTop"><div><div class="v50HubText">${xSafe(r.text)}</div><p class="mini">${xSafe(r.category)} • ${r.count || 1} مرات</p>${r.audio ? '<span class="v50Badge">🎙️ تسجيل بشري: حمد الدريهم</span>' : '<span class="v50Badge">📖 نص إضافي — لا يوجد تسجيل مطابق في المصدر الحالي</span>'}</div><button type="button" class="favBtn ${fav ? 'active' : ''}" onclick="event.stopPropagation();toggleV50HubFav(${JSON.stringify(r.id)})">${fav ? '★' : '☆'}</button></div><div class="v50Audio">${r.audio ? `<audio controls preload="none" src="${xSafe(r.audio)}"></audio><div class="v50Actions"><button type="button" class="primary" onclick="playV50HubAudio(${JSON.stringify(r.audio)},${JSON.stringify(r.text)},${JSON.stringify(r.category)})">▶ الاستماع</button><button type="button" class="downloadBtn" onclick="cacheV50HubAudio(${JSON.stringify(r.audio)},this)">${loaded ? '✓ تم التحميل' : '⬇️ تحميل دون إنترنت'}</button></div>` : ''}</div></div>`; }).join('') : '<div class="card">لا توجد نتائج.</div>'; };
    window.addEventListener('load', () => { const c = document.getElementById('hadithCategories'); if (c)
        c.remove(); const r = document.getElementById('rukhas'); if (r)
        r.remove(); initHadith(); });
})();
