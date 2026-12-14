
(function () {
    'use strict';
    const esc80 = s => { try {
        return xSafe(String(s ?? ''));
    }
    catch {
        return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    } };
    const V80_STORIES = [
        ['قصة آدم عليه السلام', '🌱', 'نتعلم منها طاعة الله والتوبة إليه.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=0'],
        ['قصة نوح عليه السلام', '🚢', 'نتعلم منها الصبر والثبات على دعوة الله وطاعته.', 'https://www.youtube.com/embed/43phxxmP1j4'],
        ['قصة إبراهيم عليه السلام', '🕋', 'نتعلم منها التوحيد والثبات على الحق.', 'https://www.youtube.com/embed/RFsDCuUSw_E'],
        ['قصة إسماعيل عليه السلام', '🌟', 'نتعلم منها طاعة الله والوفاء بالوعد والصبر.', 'https://www.youtube.com/embed/cYe2aEplMsk'],
        ['قصة يوسف عليه السلام', '🌙', 'نتعلم منها الصبر والعفو وحسن الظن بالله.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=1527'],
        ['قصة موسى عليه السلام', '🌊', 'نتعلم منها الثقة بالله والشجاعة.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=2370'],
        ['قصة يونس عليه السلام', '🐋', 'نتعلم منها الرجوع إلى الله والدعاء.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=3380'],
        ['قصة أيوب عليه السلام', '🌿', 'نتعلم منها الصبر وحسن الرجاء بالله.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=0'],
        ['قصة داود عليه السلام', '⭐', 'نتعلم منها شكر النعمة والعدل.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=3070'],
        ['قصة سليمان عليه السلام', '👑', 'نتعلم منها شكر الله وعدم الاغترار بالنعمة.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=3380'],
        ['قصة عيسى عليه السلام', '✨', 'نتعلم منها الإيمان بالله وطاعته.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=4032'],
        ['قصة محمد ﷺ', '🕌', 'نتعلم منها الرحمة والصدق وحسن الخلق.', 'https://www.youtube.com/embed/AuNcSZD4dK8?start=0']
    ];
    const V80_COMPANIONS = window.V100_COMPANIONS || [];
    const V80_QUESTIONS = window.V101_HARD;
    function v80Shuffle(a) { return a.slice().sort(() => Math.random() - .5); }
    function v80RenderChildren() {
        const s = document.getElementById('childrenStoriesV80'), q = document.getElementById('childrenQuestionsV80');
        if (!s || !q)
            return;
        s.innerHTML = `<div class="card" style="grid-column:1/-1"><div class="controls"><button type="button" class="primary" data-child-section="prophets">📖 قصص الأنبياء</button><button type="button" data-child-section="companions">👥 قصص الصحابة</button></div></div><div id="v80ProphetStories" style="display:contents">${V80_STORIES.map((x, i) => `<article class="v80StoryCard"><div class="v80StoryIcon">${x[1]}</div><h3>${esc80(x[0])}</h3><div class="v80StoryText">${esc80(x[2])}</div><button type="button" class="primary" onclick="v80OpenStory(${i})">📖 فتح القصة</button><a class="v80StoryVideoBtn" href="${x[3]}" target="_blank" rel="noopener">▶️ فيديو القصة</a></article>`).join('')}</div><div id="v80CompanionStories" style="display:none;grid-column:1/-1">${window.v100CompanionsHTML()}</div>`;
        q.innerHTML = `<div class="v80QuestionCard"><h3>🎯 أسئلة عالم الأطفال</h3><p class="mini">أسئلة متنوعة، مع نتيجة في نهاية الجولة.</p><div id="v103BankTabs" class="v103BankTabs"><button type="button" data-b="easy" onclick="v103SetBank('easy')">🧒 أسئلة سهلة للأطفال</button><button type="button" data-b="general" onclick="v103SetBank('general')">📚 أسئلة عامة</button></div><div class="v101QRow"><label class="mini">عدد الأسئلة في الجولة</label><select id="v101QNSel" class="field" onchange="v101SetQN(this.value)"><option value="10">10 أسئلة</option><option value="15">15 سؤالًا</option><option value="25">25 سؤالًا</option><option value="40">40 سؤالًا</option></select></div><div id="v80QuizHost"></div></div>`;
        v80StartQuiz();
        document.querySelectorAll('[data-child-tab]').forEach(btn => btn.onclick = () => { document.querySelectorAll('[data-child-tab]').forEach(x => x.classList.remove('primary')); btn.classList.add('primary'); const k = btn.dataset.childTab; s.style.display = k === 'stories' ? 'grid' : 'none'; q.style.display = k === 'questions' ? 'block' : 'none'; });
        document.querySelectorAll('[data-child-section]').forEach(btn => btn.onclick = () => { document.querySelectorAll('[data-child-section]').forEach(x => x.classList.remove('primary')); btn.classList.add('primary'); const k = btn.dataset.childSection; document.getElementById('v80ProphetStories').style.display = k === 'prophets' ? 'contents' : 'none'; document.getElementById('v80CompanionStories').style.display = k === 'companions' ? 'block' : 'none'; });
    }
    window.v80OpenStory = function (i) { const x = V80_STORIES[Number(i)]; if (!x)
        return; const box = document.getElementById('childrenQuestionsV80'); if (!box)
        return; box.style.display = 'block'; document.getElementById('childrenStoriesV80').style.display = 'none'; document.querySelectorAll('[data-child-tab]').forEach(b => b.classList.toggle('primary', b.dataset.childTab === 'questions')); box.innerHTML = `<div class="v80QuestionCard"><button type="button" onclick="v100KidsBack('prophets')">← العودة للقصص</button><div class="v80StoryIcon" style="margin-top:14px">${x[1]}</div><h2>${esc80(x[0])}</h2><p style="line-height:2;font-size:calc(18px*var(--v105-fs,1))">${esc80(x[2])}</p><div class="v80StoryVideo"><iframe src="${x[3]}" title="${esc80(x[0])}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><p class="mini">القصة التعليمية الكاملة تُقرأ داخل التطبيق في خطوات قصيرة ومبسطة، دون فتح محتوى خارجي.</p></div>`; };
    window.v80StartQuiz = v80StartQuiz;
    function v80StartQuiz() { const host = document.getElementById('v80QuizHost'); if (!host)
        return; let bank = v80Shuffle(window.v103Bank ? v103Bank() : V80_QUESTIONS).slice(0, (window.v101QN ? v101QN() : 15)), i = 0, score = 0; function draw() { if (i >= bank.length) {
        host.innerHTML = `<div class="notice" style="margin-top:10px"><b>🏆 انتهت الجولة</b><br>نتيجتك: ${score} / ${bank.length}${window.v101Best ? v101Best(score, bank.length) : ''}</div><div class="controls"><button type="button" class="primary" id="v80QuizAgain">جولة جديدة</button></div>`;
        host.querySelector('#v80QuizAgain').onclick = () => { bank = v80Shuffle(window.v103Bank ? v103Bank() : V80_QUESTIONS).slice(0, (window.v101QN ? v101QN() : 15)); i = 0; score = 0; draw(); };
        return;
    } const q = bank[i], opts = v80Shuffle(q[1].map((t, n) => ({ t, n }))), right = opts.findIndex(o => o.n === q[2]); host.innerHTML = `<div class="mini">السؤال ${i + 1} من ${bank.length} • النقاط ${score}</div><h3>${esc80(q[0])}</h3>${opts.map((o, n) => `<button type="button" class="v80QuestionOption" data-n="${n}">${esc80(o.t)}</button>`).join('')}<div id="v80QuizFb" class="mini" style="margin-top:8px"></div>`; host.querySelectorAll('.v80QuestionOption').forEach(b => b.onclick = () => { const n = Number(b.dataset.n); host.querySelectorAll('.v80QuestionOption').forEach(x => x.disabled = true); if (n === right) {
        score++;
        b.classList.add('correct');
        host.querySelector('#v80QuizFb').textContent = 'أحسنت!';
    }
    else {
        b.classList.add('wrong');
        host.querySelectorAll('.v80QuestionOption')[right].classList.add('correct');
        host.querySelector('#v80QuizFb').textContent = 'الإجابة الصحيحة موضحة بالأخضر.';
    } setTimeout(() => { i++; draw(); }, 650); }); } draw(); }
    window.initChildren = v80RenderChildren;
    const V80_RUQYAH_READERS = [
        { name: 'مشاري راشد العفاسي', type: 'تلاوة آيات الرقية', audio: 'https://everyayah.com/data/Alafasy_128kbps/001001.mp3', source: 'EveryAyah', sourceUrl: 'https://everyayah.com/' },
        { name: 'سعد الغامدي', type: 'رقية شرعية مسجلة', audio: 'https://d1.islamhouse.com/data/ar/ih_sounds/single/ar_Alroqyah_alqamdy.mp3', source: 'IslamHouse', sourceUrl: 'https://islamhouse.com/ar/audios/151561/' },
        { name: 'أحمد العجمي', type: 'آيات للرقية الشرعية', audio: '', source: 'IslamHouse', sourceUrl: 'https://islamhouse.com/ar/audios/151559/' },
        { name: 'ياسر الدوسري', type: 'آيات للرقية الشرعية', audio: '', source: 'IslamHouse', sourceUrl: 'https://islamhouse.com/ar/audios/151569/' },
        { name: 'ناصر القطامي', type: 'الرقية الشرعية المطولة من القرآن والسنة', audio: '', source: 'IslamHouse', sourceUrl: 'https://islamhouse.com/ar/audios/545011/' },
        { name: 'عبد الرزاق البدر', type: 'رقية رسول الله ﷺ — أدعية ورقية من السنة', audio: '', source: 'IslamHouse', sourceUrl: 'https://islamhouse.com/ar/category/461342/audios/ar/1' }
    ];
    const V80_RUQYAH_DUA = [
        ['رقية رسول الله ﷺ', 'رقية وأدعية نبوية مشروعة، وليست قرآنًا فقط.', 'https://islamhouse.com/ar/category/461342/audios/ar/1'],
        ['دعاء الشفاء', 'اللهم رب الناس أذهب الباس، واشف أنت الشافي، لا شفاء إلا شفاؤك، شفاءً لا يغادر سقمًا.', ''],
        ['دعاء رفع الضر', 'أسأل الله العظيم رب العرش العظيم أن يشفيك.', ''],
        ['الاستعاذة من الشر', 'أعوذ بكلمات الله التامات من شر ما خلق.', '']
    ];
    window.RUQYAH_READERS = V80_RUQYAH_READERS;
    window.renderRuqyah = function () {
        const box = document.getElementById('ruqyahList');
        const txt = document.getElementById('ruqyahTexts');
        if (!box)
            return;
        box.innerHTML = `<div class="card v80RuqyahNotice"><h3>🕋 الرقية الشرعية</h3><p>عدة قراء وتسجيلات بشرية، مع قسم مستقل للأدعية والرقى من السنة حتى لا تعتمد الصفحة على تلاوة القرآن وحدها.</p><p class="mini">المصادر المبيّنة بجانب كل تسجيل. بعض المواد تُفتح من المصدر مباشرة إذا لم يتوفر ملف صوتي مباشر.</p></div><div class="v80RuqyahTabs"><button type="button" class="primary" data-rqtab="readers">🎙️ القراء</button><button type="button" data-rqtab="duas">🤲 الأدعية والرقى</button></div><div id="v80RuqyahReaderList"></div>`;
        const list = document.getElementById('v80RuqyahReaderList');
        list.innerHTML = V80_RUQYAH_READERS.map((r, i) => `<article class="v80RuqyahReader"><h3>🎙️ ${esc80(r.name)}</h3><div class="meta">${esc80(r.type)} • المصدر: ${esc80(r.source)}</div>${r.audio ? `<audio controls preload="none" playsinline src="${esc80(r.audio)}"></audio>` : '<div class="notice" style="margin-top:9px">ملف الصوت المباشر غير مضمّن من المصدر هنا.</div>'}<div class="v80RuqyahActions">${r.audio ? `<button type="button" onclick="v80PlayRuqyah('${esc80(r.audio)}','${esc80(r.name)}')">▶ تشغيل</button><button type="button" data-v80-rq-repeat="${i}" onclick="toggleV80ReaderRepeat(${i},this)">🔁 تكرار الرقية</button>` : ''}<a class="primary" href="${esc80(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">فتح التسجيل من المصدر</a></div><div class="v80RuqyahSource">المصدر: ${esc80(r.source)}</div></article>`).join('');
        const d = document.createElement('div');
        d.id = 'v80RuqyahDuas';
        d.style.display = 'none';
        d.innerHTML = '<div class="card"><h3>🤲 أدعية ورقى مشروعة</h3>' + V80_RUQYAH_DUA.map(x => `<div class="ruqyahTextRow"><div><b>${esc80(x[0])}</b><p>${esc80(x[1])}</p>${x[2] ? `<a class="primary" href="${esc80(x[2])}" target="_blank" rel="noopener noreferrer">المصدر الصوتي/العلمي</a>` : ''}</div></div>`).join('') + '</div>';
        list.parentElement.appendChild(d);
        box.querySelectorAll('[data-rqtab]').forEach(b => b.onclick = () => { box.querySelectorAll('[data-rqtab]').forEach(x => x.classList.remove('primary')); b.classList.add('primary'); list.style.display = b.dataset.rqtab === 'readers' ? 'block' : 'none'; d.style.display = b.dataset.rqtab === 'duas' ? 'block' : 'none'; });
    };
    window.v80PlayRuqyah = function (url, name) { if (typeof showBar === 'function') {
        showBar(url, 'الرقية الشرعية — ' + name, name);
        return;
    } const a = document.querySelector('#ruqyahList audio'); if (a) {
        a.src = url;
        a.play().catch(() => { });
    } };
    window.openRuqyah = function (i) { const r = V80_RUQYAH_READERS[Number(i)]; if (!r)
        return; window.renderRuqyah(); setTimeout(() => { const cards = document.querySelectorAll('.v80RuqyahReader'); cards[Number(i)]?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 40); };
    window.downloadRuqyahAll = async function (i = 0) { const r = V80_RUQYAH_READERS[Number(i)]; if (!r?.audio) {
        alert('هذا التسجيل يفتح من المصدر مباشرة ولا يملك رابط ملف مباشر داخل التطبيق.');
        return;
    } try {
        const res = await fetch(r.audio, { mode: 'cors', cache: 'no-store' });
        if (!res.ok)
            throw Error(res.status);
        const blob = await res.blob();
        const c = await caches.open('muslim-v80-ruqyah');
        await c.put(r.audio, new Response(blob, { headers: { 'Content-Type': res.headers.get('content-type') || 'audio/mpeg' } }));
        alert('تم حفظ التسجيل المتاح لهذا القارئ على هذا الجهاز.');
    }
    catch (e) {
        alert('تعذر حفظ التسجيل الآن. يمكنك الاستماع إليه أو فتح المصدر.');
    } };
    const oldShow80 = window.show;
    window.show = function (id) { oldShow80(id); if (id === 'children')
        setTimeout(v80RenderChildren, 30); if (id === 'adhkar') {
        setTimeout(() => { try {
            if (typeof window.initAdhkarV27 === 'function')
                window.initAdhkarV27();
            else if (typeof window.renderAdhkar === 'function')
                window.renderAdhkar('صباح');
        }
        catch (e) {
            console.error('adhkar-init', e);
        } }, 40);
    } if (id === 'ruqyah')
        setTimeout(() => window.renderRuqyah(), 30); };
    window.addEventListener('DOMContentLoaded', () => setTimeout(v80RenderChildren, 80));
    window.addEventListener('load', () => setTimeout(v80RenderChildren, 100));
})();
