
(function () {
    'use strict';
    function removeBenefitsUI() {
        const page = document.getElementById('quranBenefits');
        if (page)
            page.remove();
        document.querySelectorAll('[onclick]').forEach(el => { const x = el.getAttribute('onclick') || ''; if (/quranBenefits|searchQuranBenefits|initQuranBenefits/.test(x))
            el.remove(); });
        document.querySelectorAll('a[href="#quranBenefits"]').forEach(el => el.remove());
    }
    window.initChildren = function () {
        const box = document.getElementById('childrenStories');
        if (!box)
            return;
        box.innerHTML = (typeof V61_STORIES !== "undefined" ? V61_STORIES : []).map(s => `<div class="childStory"><div class="storyIcon">${s[1]}</div><b>${esc65(s[0])}</b><small>${esc65(s[2])}</small><div class="controls"><button type="button" class="primary" data-c68-story="${esc65(s[0])}">📖 فتح القصة</button><button type="button" data-c68-video="${esc65(s[3])}">🎬 مشاهدة فيديو</button><button type="button" data-c68-quiz="${esc65(s[0])}">🎮 اختبار قصة النبي</button></div></div>`).join('');
        box.querySelectorAll('[data-c68-story]').forEach(b => b.onclick = () => window.showChildStoryV64(b.dataset.c68Story));
        box.querySelectorAll('[data-c68-video]').forEach(b => b.onclick = () => window.openChildVideoV64(b.dataset.c68Video));
        box.querySelectorAll('[data-c68-quiz]').forEach(b => b.onclick = () => window.startChildInteractiveV64(b.dataset.c68Quiz));
        const q = document.getElementById('childrenQuiz');
        if (q) {
            q.innerHTML = '<div class="mini">اختر مسابقة من هنا، ولن يبدأ أي سؤال تلقائيًا عند دخول القسم.</div><div class="controls" style="margin-top:8px"><button type="button" class="primary" id="c68Dhikr">🎯 مسابقة الأذكار — 30 سؤالًا</button><button type="button" id="c68Dua">🤲 مسابقة الأدعية — 30 سؤالًا</button></div>';
            document.getElementById('c68Dhikr').onclick = () => window.nextChildrenQuiz();
            document.getElementById('c68Dua').onclick = () => window.startChildrenDuasV65();
        }
    };
    const C68 = { bukhari: 97, muslim: 56 };
    const U68 = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_chapter/the_9_books';
    const A68 = '';
    const mem68 = {};
    function cacheKey(book, n) { return 'muslim-v68-hadith-' + book + '-' + n; }
    async function get68(book, n) {
        const k = book + '|' + n;
        if (mem68[k])
            return mem68[k];
        const url = U68 + '/' + book + '/' + n + '.json';
        try {
            const c = await caches.open('muslim-hadith-v68');
            const h = await c.match(url);
            if (h) {
                const j = await h.json();
                mem68[k] = j;
                return j;
            }
        }
        catch (e) { }
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000);
        try {
            const r = await fetch(url, { cache: 'force-cache', signal: ctl.signal });
            if (!r.ok)
                throw Error('HTTP ' + r.status);
            const j = await r.json();
            mem68[k] = j;
            try {
                const c = await caches.open('muslim-hadith-v68');
                await c.put(url, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=31536000' } }));
            }
            catch (e) { }
            ;
            return j;
        }
        finally {
            clearTimeout(tm);
        }
    }
    function title68(j, n) { return j?.metadata?.arabic?.title || j?.metadata?.arabic?.introduction || j?.metadata?.arabic?.name || j?.metadata?.title || ('الباب ' + n); }
    function render68(j, book, n) {
        const box = document.getElementById('hadithCollectionHadiths');
        if (!box)
            return;
        const items = Array.isArray(j?.hadiths) ? j.hadiths : [], t = title68(j, n), bn = book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم';
        box.innerHTML = `<div class="card"><button type="button" onclick="h68OpenBook('${book}')">← العودة إلى الأبواب</button><h2>📖 ${h67Esc(t)}</h2><p class="mini">${bn} • الباب ${n} • ${items.length} حديثًا</p></div>` + items.map((h, i) => { const id = Number(h.idInBook || h.id || i + 1), text = h.arabic?.text || h.arabic || h.text || h.text_ar || ''; return `<article class="hadithFullItemV67"><div class="hadithTopicHead"><span class="v50Badge">${h67Esc(bn)}</span><span class="mini">حديث رقم ${id}</span></div><h3>${h67Esc(t)}</h3><div class="hadithFullText">${h67Esc(text)}</div></article>`; }).join('') || '<div class="card">لا توجد أحاديث في هذا الباب.</div>';
    }
    window.h68OpenBook = function (book) {
        show('hadithCollection');
        const title = document.getElementById('hadithCollectionTitle'), chap = document.getElementById('hadithCollectionChapters'), had = document.getElementById('hadithCollectionHadiths');
        if (title)
            title.textContent = book === 'bukhari' ? '📗 صحيح البخاري — الأبواب' : '📘 صحيح مسلم — الأبواب';
        if (had)
            had.innerHTML = '';
        if (chap) {
            chap.style.display = 'block';
            chap.innerHTML = `<div class="card"><p class="mini">الأبواب جاهزة فورًا. تُحمّل تفاصيل الباب فقط عند اختياره، وتُحفظ محليًا بعد أول تحميل.</p><div class="h68ChapterGrid">${Array.from({ length: C68[book] }, (_, i) => { const n = i + 1; return `<button type="button" class="h68Chapter" data-c68="${book}|${n}"><span>📖 الباب ${n}</span><small>اضغط للفتح</small></button>`; }).join('')}</div></div>`;
            chap.querySelectorAll('[data-c68]').forEach(b => b.onclick = () => window.h68OpenChapter(...b.dataset.c68.split('|')));
        }
    };
    window.h68OpenChapter = async function (book, n) {
        const chap = document.getElementById('hadithCollectionChapters'), box = document.getElementById('hadithCollectionHadiths');
        if (box)
            box.innerHTML = '<div class="card">⏳ جارٍ تحميل أحاديث هذا الباب…</div>';
        try {
            const j = await get68(book, Number(n));
            if (chap)
                chap.style.display = 'none';
            render68(j, book, Number(n));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        catch (e) {
            console.error(e);
            if (box)
                box.innerHTML = `<div class="notice">تعذر تحميل الباب الآن. اضغط مرة أخرى، وسيُستخدم التخزين المحلي إذا كان الباب قد حُمّل سابقًا.</div><button type="button" class="primary" onclick="h68OpenChapter('${book}',${Number(n)})">إعادة المحاولة</button>`;
        }
    };
    window.openHadithCollection = function (book) { return window.h68OpenBook(book); };
    window.h67OpenBook = function (book) { return window.h68OpenBook(book); };
    window.h67OpenChapter = function (book, n) { return window.h68OpenChapter(book, n); };
    window.showHadithChapterV62 = function (book, n) { return window.h68OpenChapter(book, n); };
    window.showHadith65 = function (book, n) { return window.h68OpenChapter(book, n); };
    window.addEventListener('DOMContentLoaded', () => { removeBenefitsUI(); try {
        window.initChildren();
    }
    catch (e) {
        console.error('children init', e);
    } });
    window.addEventListener('load', () => { removeBenefitsUI(); try {
        window.initChildren();
    }
    catch (e) {
        console.error('children init', e);
    } });
})();
