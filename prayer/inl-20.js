
(function () {
    'use strict';
    const H67_CHAPTER = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_chapter/the_9_books';
    const H67_BOOK = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_book/the_9_books';
    const H67_AUDIO = '';
    const h67Esc = x => String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const h67Norm = x => String(x || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
    let h67BookCache = {};
    async function h67FetchBook(book) {
        if (h67BookCache[book])
            return h67BookCache[book];
        const r = await fetch(H67_BOOK + '/' + book + '.json', { cache: 'no-store' });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const j = await r.json();
        h67BookCache[book] = j;
        return j;
    }
    async function h67FetchChapter(book, num) {
        const key = 'muslim-hadith-v67-' + book + '-' + num;
        try {
            const c = await caches.open('muslim-hadith-v67');
            const hit = await c.match(H67_CHAPTER + '/' + book + '/' + num + '.json');
            if (hit)
                return await hit.json();
        }
        catch (e) { }
        const r = await fetch(H67_CHAPTER + '/' + book + '/' + num + '.json', { cache: 'no-store' });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const j = await r.json();
        try {
            const c = await caches.open('muslim-hadith-v67');
            await c.put(H67_CHAPTER + '/' + book + '/' + num + '.json', new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
        }
        catch (e) { }
        return j;
    }
    function h67ChapterRows(j, book, chapterNum) {
        const arr = Array.isArray(j?.hadiths) ? j.hadiths : [];
        const meta = j?.metadata || {};
        const title = meta?.arabic?.title || meta?.arabic?.name || meta?.title || ('الباب ' + chapterNum);
        return { title, items: arr.map((h, i) => ({ book, chapterId: Number(chapterNum), chapter: title, id: Number(h.idInBook || h.id || i + 1), text: h.arabic?.text || h.arabic || h.text || h.text_ar || '' })) };
    }
    function h67RenderHadiths(book, chapterNum, j) {
        const box = document.getElementById('hadithCollectionHadiths');
        if (!box)
            return;
        const data = h67ChapterRows(j, book, chapterNum), name = book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم';
        box.innerHTML = `<div class="card"><button type="button" onclick="h67OpenBook('${book}')">← العودة إلى الأبواب</button><div class="hadithCollectionTitleV67"><span class="v50Badge">${h67Esc(name)}</span><h2>${h67Esc(data.title)}</h2><p class="mini">الباب رقم ${chapterNum} • ${data.items.length} حديثًا</p></div></div>` +
            data.items.map((h, i) => `<article class="hadithFullItemV67"><div class="hadithTopicHead"><span class="v50Badge">${h67Esc(name)}</span><span class="mini">حديث رقم ${h.id}</span></div><h3>${h67Esc(data.title)}</h3><div class="hadithFullText">${h67Esc(h.text)}</div></article>`).join('') || '<div class="card">لا توجد أحاديث في هذا الباب.</div>';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.h67OpenBook = async function (book) {
        show('hadithCollection');
        const title = document.getElementById('hadithCollectionTitle'), chapters = document.getElementById('hadithCollectionChapters'), had = document.getElementById('hadithCollectionHadiths');
        if (title)
            title.textContent = book === 'bukhari' ? '📗 صحيح البخاري — الأبواب' : '📘 صحيح مسلم — الأبواب';
        if (had)
            had.innerHTML = '';
        if (chapters)
            chapters.innerHTML = '<div class="notice">⏳ جارٍ تحميل جميع الأبواب…</div>';
        try {
            const j = await h67FetchBook(book), chs = Array.isArray(j?.chapters) ? j.chapters : [];
            if (chapters)
                chapters.innerHTML = chs.map((c, i) => { const id = Number(c.id || i + 1), t = c.arabic || c.title || c.name || ('الباب ' + id); return `<button type="button" class="hadithChapterV67" onclick="h67OpenChapter('${book}',${id})"><span>📖 الباب ${id}</span><b>${h67Esc(t)}</b></button>`; }).join('') || '<div class="notice">تعذر العثور على الأبواب.</div>';
        }
        catch (e) {
            console.error(e);
            if (chapters)
                chapters.innerHTML = '<div class="notice">تعذر تحميل أبواب الكتاب. تحقق من الإنترنت ثم حاول مرة أخرى.</div>';
        }
    };
    window.h67OpenChapter = async function (book, num) {
        const chapters = document.getElementById('hadithCollectionChapters'), had = document.getElementById('hadithCollectionHadiths');
        if (chapters)
            chapters.style.display = 'none';
        if (had)
            had.innerHTML = '<div class="card">⏳ جارٍ تحميل أحاديث الباب…</div>';
        try {
            const j = await h67FetchChapter(book, num);
            h67RenderHadiths(book, num, j);
        }
        catch (e) {
            console.error(e);
            if (had)
                had.innerHTML = '<div class="notice">تعذر تحميل أحاديث هذا الباب. تحقق من الإنترنت ثم حاول مرة أخرى.</div>';
        }
    };
    if (window.h66SearchTopic) {
        const oldTopic = window.h66SearchTopic;
        window.h66SearchTopic = async function (q) { await oldTopic(q); const box = document.getElementById('hadithTopicResults66'); if (!box)
            return; box.querySelectorAll('audio[src*="api.hadith.to"]').forEach(a => { a.setAttribute('preload', 'none'); }); };
    }
    const h67InitChildren = window.initChildren;
    window.initChildren = function () {
        const box = document.getElementById('childrenStories');
        if (!box)
            return;
        box.innerHTML = V61_STORIES.map(s => `<div class="childStory"><div class="storyIcon">${s[1]}</div><b>${esc65(s[0])}</b><small>${esc65(s[2])}</small><div class="controls"><button type="button" class="primary" data-child-story="${esc65(s[0])}">📖 فتح القصة</button><button type="button" data-child-video="${esc65(s[3])}">🎬 مشاهدة فيديو</button><button type="button" data-child-interactive="${esc65(s[0])}">🎮 30 سؤالًا</button></div></div>`).join('');
        box.querySelectorAll('[data-child-story]').forEach(b => b.onclick = () => showChildStoryV64(b.dataset.childStory));
        box.querySelectorAll('[data-child-video]').forEach(b => b.onclick = () => openChildVideoV64(b.dataset.childVideo));
        box.querySelectorAll('[data-child-interactive]').forEach(b => b.onclick = () => startChildInteractiveV64(b.dataset.childInteractive));
        const qbox = document.getElementById('childrenQuiz');
        if (qbox && !qbox.querySelector('[data-duas67]'))
            qbox.insertAdjacentHTML('afterend', '<div class="controls" style="margin-top:8px"><button type="button" data-duas67>🤲 مسابقة الأدعية — 30 سؤالًا</button></div>');
        qbox?.parentElement?.querySelector('[data-duas67]')?.addEventListener('click', () => startChildrenDuasV65());
    };
    const oldHardQuiz = window.startChildInteractiveV64;
    window.startChildInteractiveV64 = function (name) {
        const m = ensureChildModalV64(), c = document.getElementById('childContentV64');
        let idx = 0, attempts = 0, score = 0;
        const qs = shuffle65(P66).slice(0, 30);
        function render() { const q = qs[idx]; attempts = 0; c.innerHTML = `<div class="quizMeta"><b>🎯 تحدي قصص الأنبياء</b><span class="mini">${idx + 1} / ${qs.length} • النقاط ${score}</span></div><div class="quizProgress"><span style="width:${Math.round(idx / qs.length * 100)}%"></span></div><h3 style="font-size:calc(16px*var(--v105-fs,1));line-height:1.7;margin:14px 0">${esc65(q[0])}</h3>${q[1].map((o, i) => `<button type="button" class="quizOption" data-i="${i}">${esc65(o)}</button>`).join('')}<div id="q67feedback" class="mini" style="margin-top:10px"></div>`; c.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const i = Number(b.dataset.i); if (i === q[2]) {
            b.classList.add('correct');
            score++;
            c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
            c.querySelector('#q67feedback').textContent = 'أحسنت! إجابة صحيحة 🌟';
            setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 500);
        }
        else {
            attempts++;
            b.classList.add('wrong');
            b.disabled = true;
            c.querySelector('#q67feedback').textContent = attempts < 2 ? 'إجابة غير صحيحة. لديك محاولة أخرى.' : 'انتهت المحاولتان؛ الإجابة الصحيحة محددة بالأخضر.';
            if (attempts >= 2) {
                c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
                c.querySelectorAll('.quizOption')[q[2]]?.classList.add('correct');
                setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 850);
            }
        } }); }
        function finish() { c.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:calc(46px*var(--v105-fs,1))">🏆</div><h2>انتهى التحدي</h2><p>نتيجتك: <b>${score} / ${qs.length}</b></p><div class="controls" style="justify-content:center"><button type="button" class="primary" id="q67again">تحدٍّ جديد</button><button type="button" id="q67back">عودة</button></div></div>`; c.querySelector('#q67again').onclick = () => window.startChildInteractiveV64(name); c.querySelector('#q67back').onclick = () => show('children'); }
        render();
        m.style.display = 'flex';
    };
    window.nextChildrenQuiz = function () { hardQuiz67('dhikr', 'الأذكار', D66); };
    window.startChildrenDuasV65 = function () { hardQuiz67('duas', 'الأدعية', Q66); };
    function hardQuiz67(kind, name, questions) { const m = ensureChildModalV64(), c = document.getElementById('childContentV64'); let idx = 0, attempts = 0, score = 0; const qs = shuffle65(questions).slice(0, 30); function render() { const q = qs[idx]; attempts = 0; c.innerHTML = `<div class="quizMeta"><b>🎯 ${kind === 'dhikr' ? 'مسابقة الأذكار' : 'مسابقة الأدعية'}</b><span class="mini">${idx + 1} / ${qs.length} • النقاط ${score}</span></div><div class="quizProgress"><span style="width:${Math.round(idx / qs.length * 100)}%"></span></div><h3 style="font-size:calc(16px*var(--v105-fs,1));line-height:1.7;margin:14px 0">${esc65(q[0])}</h3>${q[1].map((o, i) => `<button type="button" class="quizOption" data-i="${i}">${esc65(o)}</button>`).join('')}<div id="q67feedback" class="mini" style="margin-top:10px"></div>`; c.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const i = Number(b.dataset.i); if (i === q[2]) {
        b.classList.add('correct');
        score++;
        c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
        c.querySelector('#q67feedback').textContent = 'أحسنت! إجابة صحيحة 🌟';
        setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 500);
    }
    else {
        attempts++;
        b.classList.add('wrong');
        b.disabled = true;
        c.querySelector('#q67feedback').textContent = attempts < 2 ? 'إجابة غير صحيحة. لديك محاولة أخرى.' : 'انتهت المحاولتان؛ الإجابة الصحيحة محددة بالأخضر.';
        if (attempts >= 2) {
            c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
            c.querySelectorAll('.quizOption')[q[2]]?.classList.add('correct');
            setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 850);
        }
    } }); } function finish() { c.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:calc(46px*var(--v105-fs,1))">🏆</div><h2>انتهت المسابقة</h2><p>نتيجتك: <b>${score} / ${qs.length}</b></p><div class="controls" style="justify-content:center"><button type="button" class="primary" id="q67again">مسابقة جديدة</button><button type="button" id="q67back">عودة</button></div></div>`; c.querySelector('#q67again').onclick = () => hardQuiz67(kind, name, questions); c.querySelector('#q67back').onclick = () => show('children'); } render(); m.style.display = 'flex'; }
    const oldDRS = window.renderDailyReminderSettings;
    window.renderDailyReminderSettings = function () { const b = document.getElementById('dailyReminderSettingsBox'); if (!b)
        return; const p = v57get('muslim-v57-daily-reminders', { morning: true, evening: true, kahf: true, jumuah: false }); b.innerHTML = [['morning', '🌅 أذكار الصباح'], ['evening', '🌇 أذكار المساء'], ['kahf', '📖 سورة الكهف يوم الجمعة']].map(x => `<label style="display:block;margin:8px 0"><input type="checkbox" data-dr="${x[0]}" ${p[x[0]] !== false ? 'checked' : ''}> ${x[1]}</label>`).join('') + '<button class="primary" onclick="saveDailyReminderSettings()">💾 حفظ التذكيرات</button>'; };
    window.renderDaily = function () { const box = document.getElementById('dailyList'); if (!box)
        return; const d = new Date().getDay(), prefs = v57get('muslim-v57-daily-reminders', { morning: true, evening: true, kahf: true, jumuah: false }), rows = []; if (d === 5 && prefs.kahf)
        rows.push({ id: 'kahf', title: 'سورة الكهف', desc: 'عمل يوم الجمعة', icon: '📖', action: "openKahfV57()", when: 'اليوم' }); if (prefs.morning)
        rows.push({ id: 'morning', title: 'أذكار الصباح', desc: 'تذكير يومي', icon: '🌅', action: "show('adhkar');renderAdhkar('صباح')", when: 'يُعرض حسب التفعيل' }); if (prefs.evening)
        rows.push({ id: 'evening', title: 'أذكار المساء', desc: 'تذكير يومي', icon: '🌇', action: "show('adhkar');renderAdhkar('مساء')", when: 'يُعرض حسب التفعيل' }); rows.push({ id: 'quran', title: 'ورد القرآن', desc: 'يمكنك جعل لك وردًا من القرآن في أي وقت', icon: '📖', action: "show('quran')", when: 'متاح دائمًا' }); box.innerHTML = rows.map(x => `<div class="card dailyCard"><div class="dailyTop"><span class="dailyIcon">${x.icon}</span><div><h3>${v57escape(x.title)}</h3><p class="mini">${v57escape(x.desc)}</p><small class="timeBadge">${v57escape(x.when)}</small></div></div><button class="primary" onclick="${x.action}">فتح</button></div>`).join(''); };
    try {
        const p = v57get('muslim-v57-daily-reminders', {});
        if (p && Object.prototype.hasOwnProperty.call(p, 'jumuah')) {
            delete p.jumuah;
            v57set('muslim-v57-daily-reminders', p);
        }
    }
    catch (e) { }
    window.loadHadith = function () { show('hadith'); initHadith(); };
    window.addEventListener('load', () => { try {
        const p = v57get('muslim-v57-daily-reminders', {});
        if (p.jumuah !== undefined) {
            delete p.jumuah;
            v57set('muslim-v57-daily-reminders', p);
        }
    }
    catch (e) { } ; try {
        initHadith();
    }
    catch (e) {
        console.error(e);
    } });
})();
