
(function () {
    'use strict';
    const v71Stories = (typeof V61_STORIES !== 'undefined' && Array.isArray(V61_STORIES)) ? V61_STORIES : [];
    const v71FallbackP = [
        ['من هو النبي الذي ابتلعه الحوت؟', ['يونس عليه السلام', 'أيوب عليه السلام', 'إدريس عليه السلام', 'صالح عليه السلام'], 0],
        ['من هو أبو البشر؟', ['آدم عليه السلام', 'نوح عليه السلام', 'إبراهيم عليه السلام', 'إسماعيل عليه السلام'], 0],
        ['من النبي الذي صنع السفينة بأمر الله؟', ['نوح عليه السلام', 'هود عليه السلام', 'لوط عليه السلام', 'شعيب عليه السلام'], 0],
        ['من النبي الذي أُلقي في النار فلم تضره؟', ['إبراهيم عليه السلام', 'موسى عليه السلام', 'يوسف عليه السلام', 'زكريا عليه السلام'], 0],
        ['من النبي الذي كلّمه الله تكليمًا؟', ['موسى عليه السلام', 'عيسى عليه السلام', 'داود عليه السلام', 'سليمان عليه السلام'], 0],
        ['من النبي الذي كان ملكًا وسخر الله له الريح؟', ['سليمان عليه السلام', 'داود عليه السلام', 'يوسف عليه السلام', 'أيوب عليه السلام'], 0],
        ['من النبي الذي أوتي الزبور؟', ['داود عليه السلام', 'سليمان عليه السلام', 'موسى عليه السلام', 'إبراهيم عليه السلام'], 0],
        ['من النبي الذي اشتهر بالصبر على البلاء؟', ['أيوب عليه السلام', 'يونس عليه السلام', 'لوط عليه السلام', 'هود عليه السلام'], 0],
        ['من النبي الذي أُرسل إلى قوم عاد؟', ['هود عليه السلام', 'صالح عليه السلام', 'شعيب عليه السلام', 'نوح عليه السلام'], 0],
        ['من النبي الذي أُرسل إلى ثمود؟', ['صالح عليه السلام', 'هود عليه السلام', 'لوط عليه السلام', 'شعيب عليه السلام'], 0],
        ['ما اسم والد إسماعيل وإسحاق عليهما السلام؟', ['إبراهيم عليه السلام', 'يعقوب عليه السلام', 'يوسف عليه السلام', 'نوح عليه السلام'], 0],
        ['من النبي الذي رأى في المنام أحد عشر كوكبًا والشمس والقمر؟', ['يوسف عليه السلام', 'يعقوب عليه السلام', 'إسماعيل عليه السلام', 'إبراهيم عليه السلام'], 0],
        ['من النبي الذي كان أبوه يعقوب عليه السلام؟', ['يوسف عليه السلام', 'موسى عليه السلام', 'هارون عليه السلام', 'إسحاق عليه السلام'], 0],
        ['من النبي الذي أُرسل إلى مدين؟', ['شعيب عليه السلام', 'هود عليه السلام', 'صالح عليه السلام', 'لوط عليه السلام'], 0],
        ['من النبي الذي كان أخوه هارون عليه السلام؟', ['موسى عليه السلام', 'يوسف عليه السلام', 'داود عليه السلام', 'إسماعيل عليه السلام'], 0],
        ['من النبي الذي وُلد من غير أب؟', ['عيسى عليه السلام', 'يحيى عليه السلام', 'إسحاق عليه السلام', 'إسماعيل عليه السلام'], 0],
        ['من النبي الذي كانت أمه مريم عليها السلام؟', ['عيسى عليه السلام', 'يحيى عليه السلام', 'موسى عليه السلام', 'إبراهيم عليه السلام'], 0],
        ['من خاتم الأنبياء والمرسلين؟', ['محمد صلى الله عليه وسلم', 'عيسى عليه السلام', 'موسى عليه السلام', 'إبراهيم عليه السلام'], 0],
        ['من النبي الذي رفع الله ذكره وجعله إمامًا للناس في الابتلاء بالذرية؟', ['إبراهيم عليه السلام', 'نوح عليه السلام', 'لوط عليه السلام', 'صالح عليه السلام'], 0],
        ['من النبي الذي دعا ربه: رب إني مسني الضر وأنت أرحم الراحمين؟', ['أيوب عليه السلام', 'يونس عليه السلام', 'زكريا عليه السلام', 'يعقوب عليه السلام'], 0],
        ['من النبي الذي دعا: لا إله إلا أنت سبحانك إني كنت من الظالمين؟', ['يونس عليه السلام', 'أيوب عليه السلام', 'نوح عليه السلام', 'موسى عليه السلام'], 0],
        ['من النبي الذي دعا ربه بالولد مع كبر سنه؟', ['زكريا عليه السلام', 'إبراهيم عليه السلام', 'يعقوب عليه السلام', 'داود عليه السلام'], 0],
        ['من النبي الذي كانت له معجزة إحياء الموتى بإذن الله؟', ['عيسى عليه السلام', 'موسى عليه السلام', 'إبراهيم عليه السلام', 'داود عليه السلام'], 0],
        ['من النبي الذي انشق له البحر؟', ['موسى عليه السلام', 'نوح عليه السلام', 'إبراهيم عليه السلام', 'صالح عليه السلام'], 0],
        ['من النبي الذي كانت معجزته الناقة لقوم ثمود؟', ['صالح عليه السلام', 'هود عليه السلام', 'شعيب عليه السلام', 'لوط عليه السلام'], 0],
        ['من النبي الذي أرسل إلى قوم لوط؟', ['لوط عليه السلام', 'شعيب عليه السلام', 'هود عليه السلام', 'صالح عليه السلام'], 0],
        ['من النبي الذي فُتن بفتنة الإخوة ثم أصبح عزيزًا في مصر؟', ['يوسف عليه السلام', 'موسى عليه السلام', 'سليمان عليه السلام', 'داود عليه السلام'], 0],
        ['من النبي الذي كان ابنه إسحاق عليه السلام؟', ['إبراهيم عليه السلام', 'يعقوب عليه السلام', 'نوح عليه السلام', 'داود عليه السلام'], 0],
        ['من النبي الذي بنى الكعبة مع ابنه إسماعيل عليه السلام؟', ['إبراهيم عليه السلام', 'نوح عليه السلام', 'موسى عليه السلام', 'يعقوب عليه السلام'], 0],
        ['من النبي الذي دعا قومه ليلًا ونهارًا فترة طويلة؟', ['نوح عليه السلام', 'هود عليه السلام', 'شعيب عليه السلام', 'لوط عليه السلام'], 0]
    ];
    const v71D = (typeof D66 !== 'undefined' && Array.isArray(D66)) ? D66 : ((typeof D65 !== 'undefined' && Array.isArray(D65)) ? D65 : []);
    const v71Q = (typeof Q66 !== 'undefined' && Array.isArray(Q66)) ? Q66 : ((typeof Q65 !== 'undefined' && Array.isArray(Q65)) ? Q65 : []);
    const v71P = (typeof P66 !== 'undefined' && Array.isArray(P66) && P66.length) ? P66 : v71FallbackP;
    function v71esc(x) { return String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
    function v71shuffle(a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [x[i], x[j]] = [x[j], x[i]];
    } return x; }
    function v71RenderChildren() {
        const box = document.getElementById('childrenStories');
        if (!box)
            return;
        box.innerHTML = v71Stories.map(s => `<div class="childStory"><div class="storyIcon">${s[1]}</div><b>${v71esc(s[0])}</b><small>${v71esc(s[2])}</small><div class="controls"><button type="button" class="primary" data-v71-story="${v71esc(s[0])}">📖 فتح القصة</button><button type="button" data-v71-video="${v71esc(s[3])}">🎬 مشاهدة فيديو</button><button type="button" data-v71-storyquiz="${v71esc(s[0])}">🎮 أسئلة القصة</button></div></div>`).join('') || '<div class="card">ستظهر قصص الأنبياء هنا.</div>';
        box.querySelectorAll('[data-v71-story]').forEach(b => b.onclick = () => window.showChildStoryV64?.(b.dataset.v71Story));
        box.querySelectorAll('[data-v71-video]').forEach(b => b.onclick = () => window.openChildVideoV64?.(b.dataset.v71Video));
        box.querySelectorAll('[data-v71-storyquiz]').forEach(b => b.onclick = () => v71Quiz('قصص الأنبياء', v71P, b.dataset.v71Story));
        const q = document.getElementById('childrenQuiz');
        if (!q)
            return;
        q.innerHTML = `<div class="card"><h3>🎯 مسابقات عالم الأطفال</h3><p class="mini">اختر المسابقة التي تريدها. الأذكار والأدعية خياران داخل عالم الأطفال، وليسا قسمين مستقلين.</p><div class="v71ChildrenChoices"><button type="button" class="primary" id="v71Dhikr">📿 مسابقة الأذكار</button><button type="button" id="v71Dua">🤲 مسابقة الأدعية</button></div><div id="v71InlineQuiz" class="v71ChildQuiz"></div></div>`;
        document.getElementById('v71Dhikr').onclick = () => v71Quiz('مسابقة الأذكار', v71D, 'الأذكار');
        document.getElementById('v71Dua').onclick = () => v71Quiz('مسابقة الأدعية', v71Q, 'الأدعية');
    }
    function v71Quiz(title, bank, returnLabel) {
        const host = document.getElementById('v71InlineQuiz');
        if (!host)
            return;
        const qs = v71shuffle(bank).slice(0, Math.min(30, bank.length));
        if (!qs.length) {
            host.innerHTML = '<div class="v70Error">لا توجد أسئلة متاحة الآن.</div>';
            return;
        }
        let idx = 0, score = 0, attempts = 0;
        function finish() { host.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:calc(42px*var(--v105-fs,1))">🏆</div><h3>انتهت ${v71esc(title)}</h3><p>نتيجتك: <b>${score} / ${qs.length}</b></p><button type="button" class="primary" id="v71Again">مسابقة جديدة</button><button type="button" class="v71Back" id="v71Back">← العودة إلى عالم الأطفال</button></div>`; host.querySelector('#v71Again').onclick = () => v71Quiz(title, bank, returnLabel); host.querySelector('#v71Back').onclick = () => { host.innerHTML = ''; document.getElementById('children')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }
        function render() { const q = qs[idx]; attempts = 0; host.innerHTML = `<div class="card"><div class="quizMeta"><b>🎯 ${v71esc(title)}</b><span class="mini">${idx + 1} / ${qs.length} • النقاط ${score}</span></div><h3>${v71esc(q[0])}</h3>${q[1].map((o, i) => `<button type="button" class="quizOption" data-i="${i}">${v71esc(o)}</button>`).join('')}<div id="v71fb" class="mini"></div><button type="button" class="v71Back" id="v71Exit">← خروج من المسابقة</button></div>`; host.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const i = Number(b.dataset.i); if (i === q[2]) {
            b.classList.add('correct');
            score++;
            host.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
            host.querySelector('#v71fb').textContent = 'أحسنت! إجابة صحيحة 🌟';
            setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 400);
        }
        else {
            attempts++;
            b.classList.add('wrong');
            b.disabled = true;
            host.querySelector('#v71fb').textContent = attempts < 2 ? 'إجابة غير صحيحة؛ لديك محاولة أخرى.' : 'انتهت المحاولتان؛ الإجابة الصحيحة باللون الأخضر.';
            if (attempts >= 2) {
                host.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
                host.querySelectorAll('.quizOption')[q[2]]?.classList.add('correct');
                setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 700);
            }
        } }); host.querySelector('#v71Exit').onclick = () => { host.innerHTML = ''; }; }
        render();
        host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.initChildren = function () { v71RenderChildren(); };
    window.renderDaily = function () { const box = document.getElementById('dailyList'); if (!box)
        return; const now = new Date(), day = now.getDay(), hour = now.getHours(), prefs = v57get('muslim-v57-daily-reminders', { morning: true, evening: true, kahf: true, jumuah: false }), rows = []; if (day === 3)
        rows.push({ id: 'thu-fast', title: 'صيام الخميس غدًا', desc: 'تذكير بصيام يوم الخميس — يظهر طوال يوم الأربعاء', icon: '🌙', when: 'طوال اليوم', action: "alert('صيام الخميس غدًا بإذن الله')" }); if (prefs.morning && hour >= 5 && hour < 12)
        rows.push({ id: 'morning', title: 'أذكار الصباح', desc: 'حان وقت أذكار الصباح', icon: '🌅', when: 'الصباح', action: "show('adhkar');renderAdhkar('صباح')" }); if (prefs.evening && hour >= 15 && hour < 24)
        rows.push({ id: 'evening', title: 'أذكار المساء', desc: 'حان وقت أذكار المساء', icon: '🌇', when: 'المساء', action: "show('adhkar');renderAdhkar('مساء')" }); if (day === 5 && prefs.kahf)
        rows.push({ id: 'kahf', title: 'سورة الكهف', desc: 'من أعمال يوم الجمعة', icon: '📖', when: 'اليوم', action: "openKahfV57()" }); rows.push({ id: 'quran', title: 'ورد القرآن', desc: 'متاح في جميع الأوقات', icon: '📖', when: 'طوال اليوم', action: "show('quran')" }); box.innerHTML = rows.map(x => `<div class="card dailyCard"><div class="dailyTop"><span class="dailyIcon">${x.icon}</span><div><h3>${v71esc(x.title)}</h3><p class="mini">${v71esc(x.desc)}</p><small class="timeBadge">${v71esc(x.when)}</small></div></div><button type="button" class="primary" onclick="${x.action}">فتح</button></div>`).join('') || '<div class="card mini">لا توجد أعمال محددة لهذا الوقت.</div>'; };
    const v71HadithCDN = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/by_chapter/the_9_books';
    const v71HadithRaw = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_chapter/the_9_books';
    const oldGet68 = window.get68;
    async function v71Chapter(book, n) {
        const key = `${book}/${n}.json`;
        const urls = [v71HadithCDN + '/' + key, v71HadithRaw + '/' + key];
        for (const u of urls) {
            try {
                const c = await caches.open('muslim-hadith-v71');
                const hit = await c.match(u);
                if (hit)
                    return await hit.json();
                const ctl = new AbortController();
                const tm = setTimeout(() => ctl.abort(), 7000);
                try {
                    const r = await fetch(u, { cache: 'force-cache', signal: ctl.signal });
                    if (!r.ok)
                        continue;
                    const j = await r.json();
                    try {
                        await c.put(u, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=31536000' } }));
                    }
                    catch (e) { }
                    return j;
                }
                finally {
                    clearTimeout(tm);
                }
            }
            catch (e) { }
        }
        throw Error('hadith-source-failed');
    }
    window.h68OpenChapter = async function (book, n) { const chap = document.getElementById('hadithCollectionChapters'), box = document.getElementById('hadithCollectionHadiths'); if (box)
        box.innerHTML = '<div class="v70-loading">⏳ جارٍ فتح الباب…</div>'; try {
        const j = await v71Chapter(book, Number(n));
        if (chap)
            chap.style.display = 'none';
        if (typeof render68 === 'function')
            render68(j, book, Number(n));
        else if (window.h67OpenChapter)
            window.h67OpenChapter(book, n);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    catch (e) {
        console.error(e);
        if (box)
            box.innerHTML = '<div class="v70Error">تعذر الاتصال بمصدر الأحاديث. جرّب فتح الباب مرة أخرى بعد ثوانٍ.</div><button type="button" class="primary" onclick="h68OpenChapter(\'' + book + '\',' + Number(n) + ')">إعادة المحاولة</button>';
    } };
    const v71TopicCache = { bukhari: null, muslim: null };
    async function v71Book(book) { if (v71TopicCache[book])
        return v71TopicCache[book]; const u = v71HadithCDN + '/' + book + '.json'; const c = await caches.open('muslim-hadith-v71'); try {
        const hit = await c.match(u);
        if (hit) {
            return v71TopicCache[book] = await hit.json();
        }
    }
    catch (e) { } const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000); try {
        const r = await fetch(u, { cache: 'force-cache', signal: ctl.signal });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        return v71TopicCache[book] = await r.json();
    }
    finally {
        clearTimeout(tm);
    } }
    const v71Norm = x => String(x || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
    window.h71SearchTopic = async function (q) { q = String(q || '').trim(); const box = document.getElementById('hadithTopicResults66'), st = document.getElementById('hadithTopicStatus66'); if (!box || !st)
        return; if (!q) {
        box.innerHTML = '';
        st.textContent = '';
        return;
    } const words = q.split(/[\s،,؛]+/).map(v71Norm).filter(Boolean); st.textContent = '⏳ بحث سريع…'; try {
        const [b, m] = await Promise.all([v71Book('bukhari'), v71Book('muslim')]);
        function rows(j, book) { const ch = new Map((j.chapters || []).map(c => [Number(c.id), c])); return (j.hadiths || []).map((h, i) => { const c = ch.get(Number(h.chapterId || h.chapter?.id)) || h.chapter || {}; const text = h.arabic?.text || h.arabic || h.text || ''; return { book, bookName: book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم', id: Number(h.idInBook || h.id || i + 1), text, chapter: String(c.arabic || c.title || ''), chapterId: Number(h.chapterId || c.id || 0) }; }); }
        const all = [...rows(b, 'bukhari'), ...rows(m, 'muslim')];
        const out = all.map(r => { const t = v71Norm(r.text + ' ' + r.chapter); let matched = 0; for (const w of words) {
            if (w.length > 1 && t.includes(w))
                matched++;
        } return { ...r, matched }; }).filter(r => r.matched === words.length).sort((a, b) => b.matched - a.matched).slice(0, 30);
        box.innerHTML = out.length ? out.map(r => `<article class="hadithTopicItem"><div class="hadithTopicHead"><span class="v50Badge">${v71esc(r.bookName)}</span><span class="mini">حديث ${r.id}</span></div><h4>${v71esc(r.chapter)}</h4><p>${v71esc(r.text)}</p></article>`).join('') : '<div class="card">لم أجد أحاديث تجمع كل كلمات الموضوع في النص أو الباب. جرّب عبارة أقصر أو موضوعًا محددًا.</div>';
        st.textContent = `تم العثور على ${out.length} نتيجة.`;
    }
    catch (e) {
        console.error(e);
        st.textContent = 'تعذر البحث الآن';
        box.innerHTML = '<div class="v70Error">تعذر البحث في الصحيحين الآن.</div>';
    } };
    const inp = document.getElementById('hadithTopicSearch66');
    if (inp) {
        inp.oninput = () => { clearTimeout(inp._v71t); inp._v71t = setTimeout(() => window.h71SearchTopic(inp.value), 180); };
    }
    ;
    window.addEventListener('DOMContentLoaded', () => { try {
        v71RenderChildren();
        renderDaily();
    }
    catch (e) {
        console.error('V71 init', e);
    } });
    window.addEventListener('load', () => { try {
        v71RenderChildren();
        renderDaily();
    }
    catch (e) {
        console.error('V71 load', e);
    } });
})();
