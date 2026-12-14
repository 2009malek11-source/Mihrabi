
(function () {
    'use strict';
    const C69_D = (typeof D66 !== 'undefined' && Array.isArray(D66) && D66.length ? D66 : (typeof D65 !== 'undefined' && Array.isArray(D65) ? D65 : []));
    const C69_Q = (typeof Q66 !== 'undefined' && Array.isArray(Q66) && Q66.length ? Q66 : (typeof Q65 !== 'undefined' && Array.isArray(Q65) ? Q65 : []));
    const C69_P = (typeof P66 !== 'undefined' && Array.isArray(P66) && P66.length ? P66 : (typeof P65 !== 'undefined' && Array.isArray(P65) ? P65 : []));
    const C69_FALLBACK_D = [
        ['ما الذكر الذي يقال بعد الوضوء؟', ['أشهد أن لا إله إلا الله وحده لا شريك له', 'سبحان الله وبحمده', 'الله أكبر فقط', 'حسبي الله'], 0],
        ['أي ذكر يقال عند دخول الخلاء؟', ['اللهم إني أعوذ بك من الخبث والخبائث', 'غفرانك', 'رب زدني علمًا', 'الحمد لله'], 0],
        ['ما الذكر عند الخروج من الخلاء؟', ['غفرانك', 'الله أكبر', 'سبحان الله', 'حسبي الله'], 0],
        ['ما الذكر عند سماع الأذان؟', ['يقول مثل ما يقول المؤذن إلا عند الحيعلتين', 'يقول سبحان الله فقط', 'يصمت دائمًا', 'يقول الله أكبر بعد كل كلمة'], 0],
        ['أي ذكر يقال في الصباح والمساء مائة مرة؟', ['سبحان الله وبحمده', 'رب اغفر لي', 'الله أكبر فقط', 'حسبي الله'], 0],
        ['ما أفضل ما يقال في الذكر بعد الصلاة؟', ['سبحان الله والحمد لله والله أكبر', 'اللهم صيبًا نافعًا', 'غفرانك فقط', 'رب زدني علمًا'], 0],
        ['ما الذكر عند رؤية ما يعجب الإنسان؟', ['ما شاء الله لا قوة إلا بالله', 'غفرانك', 'الله أكبر فقط', 'رب اشرح لي صدري'], 0],
        ['ما الذكر عند نزول المطر؟', ['اللهم صيبًا نافعًا', 'غفرانك', 'رب زدني علمًا', 'لا إله إلا الله فقط'], 0],
        ['ما الذكر عند دخول المسجد؟', ['اللهم افتح لي أبواب رحمتك', 'غفرانك', 'اللهم إني أعوذ بك من الخبث والخبائث', 'سبحان الله'], 0],
        ['ما الذكر عند الخروج من المسجد؟', ['اللهم إني أسألك من فضلك', 'غفرانك', 'الله أكبر', 'ربنا آتنا'], 0]
    ];
    const C69_FALLBACK_Q = [
        ['ما الدعاء الذي دعا به يونس عليه السلام في الكرب؟', ['لا إله إلا أنت سبحانك إني كنت من الظالمين', 'رب زدني علمًا', 'غفرانك', 'اللهم صيبًا نافعًا'], 0],
        ['ما الدعاء لطلب زيادة العلم؟', ['رب زدني علمًا', 'رب اشرح لي صدري', 'حسبي الله', 'غفرانك'], 0],
        ['ما الدعاء عند طلب المغفرة للوالدين؟', ['رب اغفر لي ولوالدي وللمؤمنين يوم يقوم الحساب', 'اللهم صيبًا نافعًا', 'سبحان الله', 'الله أكبر'], 0],
        ['ما دعاء أيوب عليه السلام عند البلاء؟', ['أني مسني الضر وأنت أرحم الراحمين', 'رب زدني علمًا', 'غفرانك', 'الحمد لله'], 0],
        ['ما الدعاء لطلب الهداية والتقى؟', ['اللهم إني أسألك الهدى والتقى والعفاف والغنى', 'رب اشرح لي صدري', 'سبحان الله', 'غفرانك'], 0]
    ];
    function c69Shuffle(a) { return a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }
    function c69Modal() { if (typeof ensureChildModalV64 === 'function')
        return ensureChildModalV64(); let m = document.getElementById('childModalV69'); if (!m) {
        m = document.createElement('div');
        m.id = 'childModalV69';
        m.className = 'childStoryModalV62';
        m.innerHTML = '<div class="childStoryModalBoxV62"><button type="button" class="childStoryCloseV62" id="c69close">×</button><div id="childContentV69"></div></div>';
        document.body.appendChild(m);
        document.getElementById('c69close').onclick = () => m.style.display = 'none';
    } return m; }
    function c69ModalContent(m) { return document.getElementById('childContentV64') || document.getElementById('childContentV69'); }
    function c69ProphetQuiz(name) { const qs = c69Shuffle(C69_P.length ? C69_P : []).slice(0, Math.min(30, C69_P.length)); if (!qs.length) {
        alert('أسئلة قصص الأنبياء غير متاحة حاليًا.');
        return;
    } const m = c69Modal(), c = c69ModalContent(m); let i = 0, score = 0, tries = 0; function draw() { const q = qs[i]; tries = 0; c.innerHTML = '<div class="h69QuizMeta"><b>🎯 قصة ' + String(name || 'النبي').replace(/[&<>]/g, '') + '</b><span class="mini">' + (i + 1) + ' / ' + qs.length + ' • النقاط ' + score + '</span></div><div class="quizProgress"><span style="width:' + Math.round(i / qs.length * 100) + '%"></span></div><h3>' + String(q[0]).replace(/[&<>]/g, '') + '</h3>' + q[1].map((o, n) => '<button type="button" class="quizOption" data-i="' + n + '">' + String(o).replace(/[&<>]/g, '') + '</button>').join('') + '<div id="c69fb" class="mini"></div>'; c.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const n = +b.dataset.i; if (n === q[2]) {
        b.classList.add('correct');
        score++;
        c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
        c.querySelector('#c69fb').textContent = 'أحسنت! إجابة صحيحة 🌟';
        setTimeout(() => { i++; i < qs.length ? draw() : finish(); }, 350);
    }
    else {
        tries++;
        b.classList.add('wrong');
        b.disabled = true;
        c.querySelector('#c69fb').textContent = tries < 2 ? 'إجابة غير صحيحة؛ حاول مرة أخرى.' : 'انتهت المحاولتان؛ الإجابة الصحيحة باللون الأخضر.';
        if (tries >= 2) {
            c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
            c.querySelectorAll('.quizOption')[q[2]]?.classList.add('correct');
            setTimeout(() => { i++; i < qs.length ? draw() : finish(); }, 700);
        }
    } }); } function finish() { c.innerHTML = '<div class="card" style="text-align:center"><h2>🏆 انتهى الاختبار</h2><p>نتيجتك: <b>' + score + ' / ' + qs.length + '</b></p><button class="primary" id="c69again">اختبار جديد</button></div>'; c.querySelector('#c69again').onclick = draw; } draw(); m.style.display = 'flex'; }
    window.startChildInteractiveV64 = function (name) { c69ProphetQuiz(name); };
    function c69Inline(kind, questions) { const box = document.getElementById('childrenQuiz'); if (!box)
        return; const source = questions.length ? questions : (kind === 'dhikr' ? C69_FALLBACK_D : C69_FALLBACK_Q); let q = c69Shuffle(source)[0], tries = 0; box.innerHTML = '<div class="h69QuizBox"><div class="h69QuizMeta"><b>🎯 ' + (kind === 'dhikr' ? 'مسابقة الأذكار' : 'مسابقة الأدعية') + '</b><span class="mini">سؤال جديد</span></div><h3>' + String(q[0]).replace(/[&<>]/g, '') + '</h3>' + q[1].map((o, n) => '<button type="button" class="quizOption" data-i="' + n + '">' + String(o).replace(/[&<>]/g, '') + '</button>').join('') + '<div id="c69inlinefb" class="mini" style="margin-top:8px"></div><button type="button" id="c69next" class="primary" style="margin-top:10px">سؤال جديد</button></div>'; const fb = box.querySelector('#c69inlinefb'); box.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const n = +b.dataset.i; if (n === q[2]) {
        b.classList.add('correct');
        box.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
        fb.textContent = 'أحسنت! 🌟';
    }
    else {
        tries++;
        b.classList.add('wrong');
        b.disabled = true;
        fb.textContent = tries < 2 ? 'إجابة غير صحيحة، لديك محاولة أخرى.' : 'انتهت المحاولتان؛ الإجابة الصحيحة بالأخضر.';
        if (tries >= 2) {
            box.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
            box.querySelectorAll('.quizOption')[q[2]]?.classList.add('correct');
        }
    } }); box.querySelector('#c69next').onclick = () => c69Inline(kind, source); }
    window.nextChildrenQuiz = function () { c69Inline('dhikr', C69_D); };
    window.startChildrenDuasV65 = function () { c69Inline('duas', C69_Q); };
    window.initChildren = function () { const box = document.getElementById('childrenStories'); if (!box)
        return; const stories = (typeof V61_STORIES !== 'undefined' ? V61_STORIES : []); box.innerHTML = stories.map(s => '<div class="childStory"><div class="storyIcon">' + s[1] + '</div><b>' + String(s[0]).replace(/[&<>]/g, '') + '</b><small>' + String(s[2]).replace(/[&<>]/g, '') + '</small><div class="controls"><button type="button" class="primary" data-c69s="' + String(s[0]).replace(/"/g, '&quot;') + '">📖 فتح القصة</button><button type="button" data-c69v="' + String(s[3]).replace(/"/g, '&quot;') + '">🎬 مشاهدة فيديو</button><button type="button" data-c69p="' + String(s[0]).replace(/"/g, '&quot;') + '">🎮 أسئلة القصة</button></div></div>').join(''); box.querySelectorAll('[data-c69s]').forEach(b => b.onclick = () => window.showChildStoryV64?.(b.dataset.c69s)); box.querySelectorAll('[data-c69v]').forEach(b => b.onclick = () => window.openChildVideoV64?.(b.dataset.c69v)); box.querySelectorAll('[data-c69p]').forEach(b => b.onclick = () => c69ProphetQuiz(b.dataset.c69p)); const q = document.getElementById('childrenQuiz'); if (q) {
        q.innerHTML = '<div class="mini">اختر مسابقة الأذكار أو الأدعية، ولن يظهر أي سؤال عند فتح القسم.</div><div class="controls" style="margin-top:8px"><button type="button" class="primary" id="c69dh">🎯 ابدأ مسابقة الأذكار</button><button type="button" id="c69du">🤲 ابدأ مسابقة الأدعية</button></div>';
        document.getElementById('c69dh').onclick = window.nextChildrenQuiz;
        document.getElementById('c69du').onclick = window.startChildrenDuasV65;
    } };
    const H69_API = 'https://hadith-json.vercel.app';
    const H69_RAW = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_chapter/the_9_books';
    const H69_AUDIO = '';
    const H69_COUNT = { bukhari: 97, muslim: 56 };
    const H69_MEM = {};
    async function h69GetChapter(book, n) { const k = book + '|' + n; if (H69_MEM[k])
        return H69_MEM[k]; const urls = [H69_API + '/chapter/' + book + '/' + n, H69_RAW + '/' + book + '/' + n + '.json']; for (const u of urls) {
        try {
            const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 9000);
            const r = await fetch(u, { cache: 'force-cache', signal: ctl.signal });
            clearTimeout(tm);
            if (!r.ok)
                continue;
            const j = await r.json();
            H69_MEM[k] = j;
            try {
                const c = await caches.open('muslim-hadith-v69');
                await c.put(u, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
            }
            catch (e) { }
            return j;
        }
        catch (e) { }
    } throw Error('chapter unavailable'); }
    function h69Items(j, book, n) { const arr = Array.isArray(j?.hadiths) ? j.hadiths : Array.isArray(j?.data?.hadiths) ? j.data.hadiths : []; const meta = j?.metadata || j?.data?.metadata || {}; const t = meta?.arabic?.title || meta?.arabic?.introduction || meta?.title || ('الباب ' + n); return { title: t, items: arr.map((h, i) => ({ id: Number(h.idInBook || h.id || h.number || i + 1), text: h.arabic?.text || h.arabic || h.arab || h.text || '', book, chapter: n })) }; }
    function h69Render(j, book, n) { const box = document.getElementById('hadithCollectionHadiths'); if (!box)
        return; const d = h69Items(j, book, n), bn = book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم'; box.innerHTML = '<div class="card"><button type="button" onclick="h69OpenBook(\'' + book + '\')">← العودة إلى الأبواب</button><h2>📖 ' + h67Esc(d.title) + '</h2><p class="mini">' + bn + ' • الباب ' + n + ' • ' + d.items.length + ' حديثًا</p></div>' + d.items.map(h => '<article class="hadithFullItemV67"><div class="hadithTopicHead"><span class="v50Badge">' + bn + '</span><span class="mini">حديث رقم ' + h.id + '</span></div><div class="hadithFullText">' + h67Esc(h.text) + '</div></article>').join(''); }
    window.h69OpenBook = function (book) { show('hadithCollection'); const ch = document.getElementById('hadithCollectionChapters'), ha = document.getElementById('hadithCollectionHadiths'); if (ha)
        ha.innerHTML = ''; if (ch) {
        ch.style.display = 'block';
        ch.innerHTML = '<div class="card"><p class="mini">الأبواب تظهر فورًا. لا يتم تحميل أحاديث أي باب حتى تضغط عليه.</p><div class="h68ChapterGrid">' + Array.from({ length: H69_COUNT[book] }, (_, i) => { const n = i + 1; return '<button type="button" class="h68Chapter" data-h69="' + book + '|' + n + '"><span>📖 الباب ' + n + '</span><small>فتح</small></button>'; }).join('') + '</div></div>';
        ch.querySelectorAll('[data-h69]').forEach(b => b.onclick = () => { const [bk, n] = b.dataset.h69.split('|'); window.h69OpenChapter(bk, +n); });
    } };
    window.h69OpenChapter = async function (book, n) { const ch = document.getElementById('hadithCollectionChapters'), ha = document.getElementById('hadithCollectionHadiths'); if (ha)
        ha.innerHTML = '<div class="card">⏳ جارٍ فتح الباب…</div>'; try {
        const j = await h69GetChapter(book, n);
        if (ch)
            ch.style.display = 'none';
        h69Render(j, book, n);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    catch (e) {
        console.error(e);
        if (ha)
            ha.innerHTML = '<div class="notice">تعذر فتح هذا الباب الآن. اضغط «إعادة المحاولة».</div><button type="button" class="primary" onclick="h69OpenChapter(\'' + book + '\',' + n + ')">إعادة المحاولة</button>';
    } };
    window.h67OpenBook = window.h68OpenBook = window.openHadithCollection = function (book) { window.h69OpenBook(book); };
    window.h67OpenChapter = window.h68OpenChapter = window.showHadithChapterV62 = window.showHadith65 = function (book, n) { window.h69OpenChapter(book, n); };
    const H69_GROUPS = { 'الصبر والحزن': [['صبر', 'الصبر', 'صابره'], ['حزن', 'الحزن', 'حزين', 'حزنًا', 'بثي', 'هم', 'غم', 'كرب', 'بلاء', 'مصيبه']], 'الأخلاق': [['خلق', 'اخلاق', 'الخلق', 'حسن الخلق', 'ادب', 'أمانه', 'صدق', 'رحمه', 'رفق', 'عفو', 'حلم', 'حياء', 'تواضع']], 'القرآن': [['قران', 'القران', 'كتاب الله', 'سوره', 'ايه', 'وحي', 'يتلو', 'تلاوه', 'حفظ']], 'الصلاة': [['صلاه', 'الصلاه', 'ركوع', 'سجود', 'مسجد', 'وتر', 'فجر', 'ظهر', 'عصر', 'مغرب', 'عشاء', 'امامه']], 'الإيمان والتوحيد': [['ايمان', 'الايمان', 'توحيد', 'شهاده', 'ملائكه', 'قدر', 'قيامه', 'جنه', 'نار']], 'الذكر والدعاء': [['ذكر', 'اذكار', 'دعاء', 'دعا', 'استغفار', 'تسبيح', 'تهليل', 'تكبير']], 'الصيام والزكاة': [['صوم', 'صيام', 'رمضان', 'زكاه', 'فطر', 'صدقه']], 'الأسرة والنساء': [['زوج', 'زوجه', 'نساء', 'مرأه', 'اهل', 'ولد', 'اولاد', 'ام', 'اب', 'رحم']], 'المعاملات والحقوق': [['بيع', 'شراء', 'دين', 'حق', 'مال', 'تجاره', 'غش', 'جار']], 'الآخرة والموت': [['موت', 'قبر', 'قيامه', 'جنه', 'نار', 'حساب', 'اخره']] };
    function h69Norm(x) { return String(x || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase(); }
    function h69Matches(text, q) { const t = h69Norm(text); if (H69_GROUPS[q])
        return H69_GROUPS[q].every(group => group.some(k => t.includes(h69Norm(k)))); const words = h69Norm(q).split(/[\s،,]+/).filter(w => w.length > 1); return words.length ? words.every(w => t.includes(w)) : false; }
    async function h69Topic(q) { q = String(q || '').trim(); const box = document.getElementById('hadithTopicResults66'), st = document.getElementById('hadithTopicStatus66'); if (!box || !st)
        return; if (!q) {
        box.innerHTML = '';
        st.textContent = 'اختر موضوعًا أو اكتب موضوعًا.';
        return;
    } st.textContent = '⏳ أبحث بدقة في الصحيحين…'; box.innerHTML = '<div class="card">البحث الآن في نصوص الصحيحين، ولن أعرض حديثًا لم يطابق الموضوع المطلوب.</div>'; try {
        let rows = [];
        for (const book of ['bukhari', 'muslim']) {
            const hits = await Promise.all(Array.from({ length: H69_COUNT[book] }, (_, i) => h69GetChapter(book, i + 1).catch(() => null)));
            hits.forEach((j, ci) => { const d = h69Items(j, book, ci + 1); d.items.forEach(h => { if (h69Matches(h.text + ' ' + d.title, q))
                rows.push({ ...h, bookName: book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم', chapter: d.title }); }); });
        }
        rows = rows.slice(0, 60);
        window._h69Rows = rows;
        box.innerHTML = rows.length ? '<div class="card"><h3>نتائج البحث الدقيقة: ' + h67Esc(q) + '</h3><p class="mini">كل نتيجة تحتوي كلمات الموضوع المطلوبة داخل متن الحديث أو عنوان الباب.</p></div>' + rows.map((r, i) => '<article class="hadithTopicItem"><div class="hadithTopicHead"><span class="v50Badge">' + r.bookName + '</span><span class="mini">حديث ' + r.id + '</span></div><h4>' + h67Esc(r.chapter) + '</h4><p>' + h67Esc(r.text) + '</p><div class="hadithTopicActions"><audio controls preload="none" src="' + H69_AUDIO + '/' + r.book + '/' + r.id + '"></audio></div></article>').join('') : '<div class="card">لم أجد حديثًا يطابق الموضوع بدقة في الصحيحين. جرّب صياغة أقصر أو أوضح.</div>';
        st.textContent = 'تم العثور على ' + rows.length + ' نتيجة دقيقة.';
    }
    catch (e) {
        console.error(e);
        box.innerHTML = '<div class="notice">تعذر تنفيذ البحث الآن. حاول مرة أخرى.</div>';
        st.textContent = '';
    } }
    window.h66SearchTopic = h69Topic;
    window.h69SearchTopic = h69Topic;
    window.addEventListener('DOMContentLoaded', () => { const inp = document.getElementById('hadithTopicSearch66'); if (inp) {
        inp.oninput = () => { clearTimeout(inp._t); inp._t = setTimeout(() => h69Topic(inp.value), 500); };
    } ; try {
        window.initChildren();
    }
    catch (e) {
        console.error(e);
    } });
    window.addEventListener('load', () => { try {
        window.initChildren();
    }
    catch (e) {
        console.error(e);
    } });
})();
