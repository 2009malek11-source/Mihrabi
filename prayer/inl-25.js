
(function () {
    'use strict';
    const V72_CDN = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/by_chapter/the_9_books';
    const V72_RAW = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_chapter/the_9_books';
    const V72_BOOK = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/by_book/the_9_books';
    const V72_BOOK_RAW = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_book/the_9_books';
    const V72_AUDIO = '';
    const V72_COUNTS = { bukhari: 97, muslim: 56 };
    const V72_MEM = {};
    const v72Esc = window.h67Esc || window.xSafe || window.esc65 || ((x) => String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));
    function v72Norm(x) { return String(x || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().replace(/\s+/g, ' ').trim(); }
    async function v72Get(url) {
        const cache = await caches.open('muslim-hadith-v72').catch(() => null);
        if (cache) {
            try {
                const hit = await cache.match(url);
                if (hit)
                    return await hit.json();
            }
            catch (e) { }
        }
        const urls = [url, url.replace(V72_CDN, V72_RAW).replace(V72_BOOK, V72_BOOK_RAW)];
        let last;
        for (const u of urls) {
            const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 10000);
            try {
                const r = await fetch(u, { mode: 'cors', cache: 'default', signal: ctl.signal });
                if (!r.ok)
                    throw Error('HTTP ' + r.status);
                const j = await r.json();
                if (cache)
                    try {
                        await cache.put(u, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
                    }
                    catch (e) { }
                return j;
            }
            catch (e) {
                last = e;
            }
            finally {
                clearTimeout(tm);
            }
        }
        throw last || Error('network');
    }
    async function v72Chapter(book, n) {
        const key = book + '|' + n;
        if (V72_MEM[key])
            return V72_MEM[key];
        const j = await v72Get(V72_CDN + '/' + book + '/' + Number(n) + '.json');
        V72_MEM[key] = j;
        return j;
    }
    function v72ChapterData(j, book, n) {
        const items = Array.isArray(j?.hadiths) ? j.hadiths : Array.isArray(j?.data?.hadiths) ? j.data.hadiths : [];
        const meta = j?.metadata || j?.data?.metadata || {};
        const title = meta?.arabic?.introduction || meta?.arabic?.title || meta?.title || ('الباب ' + n);
        return { title, items: items.map((h, i) => ({ id: Number(h.idInBook || h.id || h.number || i + 1), text: String(h.arabic?.text || h.arabic || h.arab || h.text || h.text_ar || '').trim() })) };
    }
    function v72RenderChapter(j, book, n) {
        const ch = document.getElementById('hadithCollectionChapters'), box = document.getElementById('hadithCollectionHadiths');
        if (!box)
            return;
        const d = v72ChapterData(j, book, n), bn = book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم';
        if (ch)
            ch.style.display = 'none';
        box.innerHTML = '<div class="card"><button type="button" class="back" onclick="v72OpenBook(\'' + book + '\')">← العودة إلى الأبواب</button><h2>📖 ' + v72Esc(d.title) + '</h2><p class="mini">' + bn + ' • الباب ' + n + ' • ' + d.items.length + ' حديثًا</p></div>' + d.items.map(h => '<article class="hadithFullItemV67"><div class="hadithTopicHead"><span class="v50Badge">' + bn + '</span><span class="mini">حديث رقم ' + h.id + '</span></div><div class="hadithFullText">' + v72Esc(h.text) + '</div></article>').join('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.v72OpenBook = function (book) {
        const ch = document.getElementById('hadithCollectionChapters'), box = document.getElementById('hadithCollectionHadiths'), title = document.getElementById('hadithCollectionTitle');
        if (typeof show === 'function')
            show('hadithCollection');
        if (title)
            title.textContent = book === 'bukhari' ? '📗 صحيح البخاري — الأبواب' : '📘 صحيح مسلم — الأبواب';
        if (box)
            box.innerHTML = '<div class="card">اختر أي باب لفتحه. لا يتم تحميل الأحاديث حتى تختار الباب.</div>';
        if (!ch)
            return;
        ch.style.display = 'block';
        const n = V72_COUNTS[book] || 0;
        ch.innerHTML = '<div class="card"><p class="mini">' + n + ' بابًا — أسماء الأبواب تُجلب عند فتح الباب حتى لا يتعطل القسم.</p><div class="h68ChapterGrid">' + Array.from({ length: n }, (_, i) => { const num = i + 1; return '<button type="button" class="h68Chapter" data-v72="' + book + '|' + num + '"><span>📖 الباب ' + num + '</span><small>فتح</small></button>'; }).join('') + '</div></div>';
        ch.querySelectorAll('[data-v72]').forEach(b => b.onclick = () => { const [bk, num] = b.dataset.v72.split('|'); v72OpenChapter(bk, Number(num)); });
    };
    window.v72OpenChapter = async function (book, n) {
        const box = document.getElementById('hadithCollectionHadiths');
        if (!box)
            return;
        box.innerHTML = '<div class="v72-hadith-loading">⏳ جارٍ فتح الباب ' + n + '…</div>';
        try {
            const j = await v72Chapter(book, n);
            v72RenderChapter(j, book, n);
        }
        catch (e) {
            console.error('V72 chapter', e);
            box.innerHTML = '<div class="v72-hadith-error"><b>تعذر الاتصال بهذا الباب الآن.</b><p class="mini">البيانات لم تُحذف، والمشكلة من الاتصال بالمصدر الخارجي.</p><button type="button" class="primary" onclick="v72OpenChapter(\'' + book + '\',' + Number(n) + ')">🔄 إعادة المحاولة</button><button type="button" onclick="v72OpenBook(\'' + book + '\')">← العودة إلى الأبواب</button></div>';
        }
    };
    window.h67OpenBook = window.h68OpenBook = window.openHadithCollection = v72OpenBook;
    window.h67OpenChapter = window.h68OpenChapter = window.showHadithChapterV62 = window.showHadith65 = v72OpenChapter;
    const V72_BOOK_MEM = { bukhari: null, muslim: null };
    async function v72Book(book) {
        if (V72_BOOK_MEM[book])
            return V72_BOOK_MEM[book];
        const urls = [V72_BOOK + '/' + book + '.json', V72_BOOK_RAW + '/' + book + '.json'];
        let last;
        for (const u of urls) {
            try {
                const j = await v72Get(u);
                V72_BOOK_MEM[book] = j;
                return j;
            }
            catch (e) {
                last = e;
            }
        }
        throw last || Error('book search unavailable');
    }
    const V72_GROUPS = {
        'الصبر والحزن': [['صبر', 'الصبر', 'صابره'], ['حزن', 'الحزن', 'حزين', 'هم', 'غم', 'كرب', 'بلاء', 'مصيبه', 'مصيبة']],
        'الأخلاق': [['خلق', 'اخلاق', 'الخلق', 'حسن الخلق', 'ادب', 'امانه', 'أمانة', 'صدق', 'رحمه', 'رحمة', 'رفق', 'عفو', 'حلم', 'حياء', 'تواضع']],
        'القرآن': [['قران', 'القران', 'كتاب الله', 'سوره', 'ايه', 'وحي', 'يتلو', 'تلاوه', 'حفظ']],
        'الصلاة': [['صلاه', 'الصلاه', 'ركوع', 'سجود', 'مسجد', 'وتر', 'فجر', 'ظهر', 'عصر', 'مغرب', 'عشاء', 'امامه']],
        'الإيمان والتوحيد': [['ايمان', 'الايمان', 'توحيد', 'شهاده', 'ملائكه', 'قدر', 'قيامه', 'جنه', 'نار']],
        'الذكر والدعاء': [['ذكر', 'اذكار', 'دعاء', 'دعا', 'استغفار', 'تسبيح', 'تهليل', 'تكبير']],
        'الصيام والزكاة': [['صوم', 'صيام', 'رمضان', 'زكاه', 'فطر', 'صدقه']],
        'الأسرة والنساء': [['زوج', 'زوجه', 'نساء', 'مرأه', 'اهل', 'ولد', 'اولاد', 'ام', 'اب', 'رحم']],
        'المعاملات والحقوق': [['بيع', 'شراء', 'دين', 'حق', 'مال', 'تجاره', 'غش', 'جار']],
        'الآخرة والموت': [['موت', 'قبر', 'قيامه', 'جنه', 'نار', 'حساب', 'اخره']]
    };
    function v72Match(text, q) { const t = v72Norm(text); const groups = V72_GROUPS[q]; if (groups)
        return groups.every(g => g.some(k => t.includes(v72Norm(k)))); const ws = v72Norm(q).split(/[\s،,؛]+/).filter(w => w.length > 1); return ws.length > 0 && ws.every(w => t.includes(w)); }
    function v72Rows(j, book) {
        const chapters = new Map((j?.chapters || j?.data?.chapters || []).map(c => [Number(c.id), c]));
        const hs = Array.isArray(j?.hadiths) ? j.hadiths : Array.isArray(j?.data?.hadiths) ? j.data.hadiths : [];
        return hs.map((h, i) => { const cid = Number(h.chapterId || h.chapter?.id || 0), c = chapters.get(cid) || h.chapter || {}; return { book, bookName: book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم', id: Number(h.idInBook || h.id || h.number || i + 1), text: String(h.arabic?.text || h.arabic || h.arab || h.text || '').trim(), chapter: String(c.arabic || c.title || c.name || ''), chapterId: cid }; });
    }
    window.h72SearchTopic = async function (q) {
        q = String(q || '').trim();
        const box = document.getElementById('hadithTopicResults66'), st = document.getElementById('hadithTopicStatus66');
        if (!box || !st)
            return;
        if (!q) {
            box.innerHTML = '';
            st.textContent = 'اختر موضوعًا أو اكتب موضوعًا.';
            return;
        }
        st.textContent = '⏳ بحث سريع…';
        box.innerHTML = '<div class="card">يتم تجهيز فهرس الصحيحين مرة واحدة. بعد ذلك تصبح المواضيع سريعة جدًا.</div>';
        try {
            const [b, m] = await Promise.all([v72Book('bukhari'), v72Book('muslim')]);
            const all = [...v72Rows(b, 'bukhari'), ...v72Rows(m, 'muslim')];
            const rows = all.filter(r => v72Match(r.text + ' ' + r.chapter, q)).slice(0, 50);
            window._v72TopicRows = rows;
            box.innerHTML = rows.length ? '<div class="card"><h3>🔎 نتائج موضوع: ' + v72Esc(q) + '</h3><p class="mini">كل نتيجة تطابق الموضوع المطلوب داخل متن الحديث أو عنوان الباب.</p></div>' + rows.map(r => '<article class="hadithTopicItem v72-topic-row"><div class="hadithTopicHead"><span class="v50Badge">' + r.bookName + '</span><span class="mini">حديث ' + r.id + '</span></div><h4>' + v72Esc(r.chapter) + '</h4><p>' + v72Esc(r.text) + '</p></article>').join('') : '<div class="card">لم أجد حديثًا يطابق الموضوع بدقة في الصحيحين.</div>';
            st.textContent = 'تم العثور على ' + rows.length + ' نتيجة.';
        }
        catch (e) {
            console.error('V72 topic', e);
            box.innerHTML = '<div class="v72-hadith-error">تعذر تجهيز فهرس الصحيحين الآن. إذا كانت الشبكة تعمل، اضغط البحث مرة أخرى.</div>';
            st.textContent = '';
        }
    };
    const topicInput = document.getElementById('hadithTopicSearch66');
    if (topicInput) {
        topicInput.oninput = () => { clearTimeout(topicInput._v72t); topicInput._v72t = setTimeout(() => window.h72SearchTopic(topicInput.value), 220); };
    }
    window.renderDaily = function () {
        const box = document.getElementById('dailyList');
        if (!box)
            return;
        const now = new Date(), day = now.getDay(), hour = now.getHours(), rows = [];
        const currentMorning = hour >= 5 && hour < 15, currentEvening = hour >= 15 || hour < 5;
        if (day === 3)
            rows.push({ id: 'thu-fast', title: 'صيام الخميس غدًا', desc: 'تذكير بصيام يوم الخميس — يظهر طوال يوم الأربعاء', icon: '🌙', when: 'طوال اليوم', action: "alert('تذكير: صيام يوم الخميس غدًا بإذن الله')", current: true });
        rows.push({ id: 'morning', title: 'أذكار الصباح', desc: currentMorning ? 'حان وقت أذكار الصباح' : 'أذكار الصباح — متاحة للفتح في أي وقت', icon: '🌅', when: currentMorning ? 'الآن' : 'الصباح', action: "show('adhkar');setTimeout(()=>renderAdhkar('صباح'),60)", current: currentMorning });
        rows.push({ id: 'evening', title: 'أذكار المساء', desc: currentEvening ? 'حان وقت أذكار المساء' : 'أذكار المساء — متاحة للفتح في أي وقت', icon: '🌇', when: currentEvening ? 'الآن' : 'المساء', action: "show('adhkar');setTimeout(()=>renderAdhkar('مساء'),60)", current: currentEvening });
        if (day === 5)
            rows.push({ id: 'kahf', title: 'سورة الكهف', desc: 'من أعمال يوم الجمعة', icon: '📖', when: 'طوال اليوم', action: "show('quran')", current: true });
        rows.push({ id: 'quran', title: 'ورد القرآن', desc: 'متاح في جميع الأوقات', icon: '📖', when: 'طوال اليوم', action: "show('quran')", current: false });
        box.innerHTML = rows.map(x => `<div class="card dailyCard ${x.current ? 'v72-current' : ''}"><div class="dailyTop"><span class="dailyIcon">${x.icon}</span><div><h3>${v72Esc(x.title)}</h3><p class="mini">${v72Esc(x.desc)}</p><small class="timeBadge">${v72Esc(x.when)}</small></div></div><button type="button" class="primary" onclick="${x.action}">فتح</button></div>`).join('');
    };
    const baseShowV72 = window.show;
    window.show = function (id) { baseShowV72(id); if (id === 'daily')
        setTimeout(window.renderDaily, 0); if (id === 'hadithCollection')
        setTimeout(() => { document.getElementById('hadithCollectionHadiths')?.scrollIntoView({ block: 'start' }); }, 0); };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { try {
            window.renderDaily();
        }
        catch (e) { } });
    }
    else {
        try {
            window.renderDaily();
        }
        catch (e) { }
    }
})();
