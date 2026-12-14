
(function () {
    'use strict';
    const esc79 = s => { try {
        return xSafe(String(s ?? ''));
    }
    catch {
        return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    } };
    const V79_ADHKAR_JSON = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main/adhkar.json';
    const V79_ADHKAR_BASE = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main';
    function v79AdhkarAudioUrl(path) {
        if (!path)
            return '';
        const s = String(path);
        return /^https?:\/\//i.test(s) ? s : V79_ADHKAR_BASE + (s.startsWith('/') ? s : '/' + s);
    }
    let v79AdhkarRows = [];
    function v79Id(z) { let h = 5381; const t = String(z.text || ''); for (let i = 0; i < t.length; i++)
        h = ((h << 5) + h + t.charCodeAt(i)) | 0; return 'v-' + (h >>> 0).toString(36); }
    function v79IsFav(z) { try {
        return readFavStore().adhkar.some(a => String(a.id) === v79Id(z));
    }
    catch (e) {
        return false;
    } }
    window.v79Fav = function (i, btn) { const z = v79AdhkarRows[i]; if (!z)
        return; const id = v79Id(z); try {
        if (v79IsFav(z))
            favRemove('adhkar', id);
        else
            favAdd('adhkar', { id, kind: z.category || 'ذكر', text: z.text, count: z.count || 1, source: z.source || '' });
        const on = v79IsFav(z);
        if (btn) {
            btn.classList.toggle('active', on);
            btn.textContent = on ? '★' : '☆';
        }
        if (document.getElementById('favorites')?.classList.contains('active'))
            renderFavorites('adhkar');
    }
    catch (e) {
        if (window.showToast)
            showToast('تعذّر حفظ المفضلة');
    } };
    function v79RenderAdhkarWithAudio(filter = 'الكل') {
        const list = document.getElementById('adhkarList'), search = document.getElementById('adhkarSearchV27');
        if (!list)
            return;
        const term = String(search?.value || '').trim();
        const rows = v79AdhkarRows.filter(x => (filter === 'الكل' || x.category === filter) && (!term || (String(x.text || '') + ' ' + String(x.category || '')).includes(term))).slice(0, 250);
        list.innerHTML = rows.length ? rows.map(z => `
    <article class="card">
      <div class="v79Top"><b>${esc79(z.category || 'ذكر')}</b><button type="button" class="favBtn v79Star ${v79IsFav(z) ? 'active' : ''}" aria-label="المفضلة" onclick="v79Fav(${Number(z._i)},this)">${v79IsFav(z) ? '★' : '☆'}</button></div>
      <p class="v76reader">${esc79(z.text || '')}</p>
      <p class="mini">${Number(z.count || 1)} مرة • ${esc79(z.source || 'حصن المسلم')}</p>
      ${z.audio ? `<div class="v79AudioBox"><div class="v79AudioMeta"><b>🎙️ تسجيل صوتي بشري</b><span class="mini">متاح من المصدر</span></div><audio controls preload="none" playsinline src="${esc79(v79AdhkarAudioUrl(z.audio))}"></audio><div class="v79AudioSource">المصدر الصوتي: بيانات حصن المسلم</div></div>` : `<div class="mini">لا يوجد ملف صوتي مستقل لهذا النص في المصدر الحالي.</div>`}
    </article>`).join('') : '<div class="card">لم أجد نتيجة. جرّب كلمة أخرى.</div>';
    }
    window.initAdhkarV27 = async function () {
        const list = document.getElementById('adhkarList');
        if (!list)
            return;
        list.innerHTML = '<div class="card">⏳ جارٍ تحميل الأذكار والأدعية والتسجيلات…</div>';
        try {
            const r = await fetch(V79_ADHKAR_JSON, { cache: 'force-cache' });
            if (!r.ok)
                throw Error(r.status);
            const groups = await r.json();
            v79AdhkarRows = [];
            for (const g of (Array.isArray(groups) ? groups : [])) {
                for (const z of (g.array || [])) {
                    v79AdhkarRows.push({ category: g.category, text: z.text || '', count: z.count || 1, audio: z.audio || g.audio || '', source: 'حصن المسلم — بيانات المصدر الصوتي', _i: v79AdhkarRows.length });
                }
            }
            if (!v79AdhkarRows.length)
                throw Error('empty');
            v79RenderAdhkarWithAudio('الكل');
        }
        catch (e) {
            console.warn('V79 adhkar audio', e);
            list.innerHTML = '<div class="card">تعذر تحميل التسجيلات الآن. أعد المحاولة بعد اتصال الإنترنت.</div>';
        }
    };
    document.getElementById('adhkarSearchV27')?.addEventListener('input', () => v79RenderAdhkarWithAudio('الكل'));
    async function v79HadithAudio(book, id) {
        const collection = book === 'bukhari' ? 'bukhari' : 'muslim';
        const r = await fetch('https://api.hadith.to/v1/hadith/' + collection + '/' + encodeURIComponent(String(id)), { cache: 'no-store' });
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const j = await r.json();
        const d = j?.data || j;
        const audio = d?.audio?.url || d?.audioUrl || d?.audio_url || d?.audio || d?.data?.audio?.url;
        const synthetic = Boolean(d?.audio?.synthetic || d?.synthetic || d?.audioSynthetic);
        if (!audio)
            throw Error('no-audio');
        return { url: String(audio), synthetic };
    }
    function v79BookFromPage() {
        const title = (document.getElementById('hadithCollectionTitle')?.textContent || '') + ' ' + (document.getElementById('hadithCollectionHadiths')?.textContent || '');
        return /مسلم/.test(title) ? 'muslim' : 'bukhari';
    }
    function v79AttachHadithAudio() {
        const root = document.getElementById('hadithCollectionHadiths');
        if (!root)
            return;
        const book = v79BookFromPage();
        root.querySelectorAll('article').forEach(article => {
            if (article.dataset.v79AudioBound === '1')
                return;
            const m = (article.textContent || '').match(/حديث رقم\s*(\d+)/);
            if (!m)
                return;
            const id = m[1];
            article.dataset.v79AudioBound = '1';
            const box = document.createElement('div');
            box.className = 'v79AudioBox';
            box.innerHTML = '<div class="v79AudioMeta"><b>🎙️ استماع للحديث</b><span class="mini">جارٍ التحقق من التسجيل…</span></div><div class="v79AudioStatus mini">يتم جلب التسجيل الصوتي من المصدر.</div>';
            article.appendChild(box);
            v79HadithAudio(book, id).then(info => {
                box.innerHTML = `<div class="v79AudioMeta"><b>🎙️ تسجيل صوتي للحديث</b><span class="mini">${info.synthetic ? 'تسجيل مولد آليًا' : 'تسجيل متاح من المصدر'}</span></div><audio controls preload="none" playsinline src="${esc79(info.url)}"></audio><div class="v79AudioSource">المصدر: Hadith.to • الحديث رقم ${esc79(id)}</div>`;
            }).catch(() => {
                box.innerHTML = '<div class="v79AudioMeta"><b>🎙️ الصوت</b></div><div class="v79AudioStatus mini">لا يتوفر تسجيل مستقل لهذا الحديث من المصدر الصوتي الآن.</div>';
            });
        });
    }
    const hadRoot = document.getElementById('hadithCollectionHadiths');
    if (hadRoot) {
        new MutationObserver(() => setTimeout(v79AttachHadithAudio, 20)).observe(hadRoot, { childList: true, subtree: true });
        setTimeout(v79AttachHadithAudio, 100);
    }
    const extraStories = [
        ['من الذي بنى الكعبة مع إبراهيم عليه السلام؟', ['إسماعيل عليه السلام', 'موسى عليه السلام', 'نوح عليه السلام', 'يونس عليه السلام'], 0],
        ['ما الدرس من قصة نوح عليه السلام؟', ['الصبر والطاعة', 'الكذب', 'ترك الدعاء', 'الظلم'], 0],
        ['ماذا كان يوسف عليه السلام مثالًا فيه؟', ['العفة والصبر', 'الغضب', 'الكسل', 'الظلم'], 0],
        ['من النبي الذي كان نجارًا وصنع السفينة بأمر الله؟', ['نوح عليه السلام', 'إبراهيم عليه السلام', 'داود عليه السلام', 'صالح عليه السلام'], 0],
        ['ما اسم أم موسى عليه السلام؟', ['أم موسى', 'آسية', 'هاجر', 'مريم'], 0],
        ['من النبي الذي أُعطي الزبور؟', ['داود عليه السلام', 'سليمان عليه السلام', 'موسى عليه السلام', 'عيسى عليه السلام'], 0],
        ['من النبي الذي رفعه الله إليه؟', ['عيسى عليه السلام', 'يوسف عليه السلام', 'أيوب عليه السلام', 'شعيب عليه السلام'], 0],
        ['ما الذي نتعلمه من صبر أيوب عليه السلام؟', ['الثبات وحسن الظن بالله', 'ترك العبادة', 'اليأس', 'الغضب'], 0],
        ['من النبي الذي أرسل إلى قوم عاد؟', ['هود عليه السلام', 'صالح عليه السلام', 'شعيب عليه السلام', 'لوط عليه السلام'], 0],
        ['من النبي الذي أرسل إلى ثمود؟', ['صالح عليه السلام', 'هود عليه السلام', 'يونس عليه السلام', 'زكريا عليه السلام'], 0]
    ];
    const extraDhikr = [
        ['ماذا نقول عند دخول الخلاء؟', ['أعوذ بالله من الخبث والخبائث', 'الحمد لله', 'سبحان الله', 'بسم الله فقط'], 0],
        ['ماذا نقول عند الخروج من الخلاء؟', ['غفرانك', 'اللهم صيبًا نافعًا', 'رب زدني علمًا', 'الله أكبر'], 0],
        ['ما الذكر بعد الوضوء؟', ['أشهد أن لا إله إلا الله وأشهد أن محمدًا عبده ورسوله', 'سبحان الله فقط', 'الحمد لله على الطعام', 'أصبحنا وأصبح الملك'], 0],
        ['ما الذكر عند لبس الثوب الجديد؟', ['اللهم لك الحمد أنت كسوتنيه', 'حسبنا الله', 'رب زدني علمًا', 'لا إله إلا الله فقط'], 0],
        ['ماذا نقول عند رؤية الهلال؟', ['اللهم أهله علينا باليمن والإيمان', 'اللهم اشفني', 'رب ارحمني فقط', 'بسم الله'], 0],
        ['ما الذكر عند سماع الرعد؟', ['سبحان الذي يسبح الرعد بحمده', 'الحمد لله على الطعام', 'رب زدني علمًا', 'الله أكبر فقط'], 0],
        ['ما الذكر عند نزول المطر؟', ['اللهم صيبًا نافعًا', 'أستغفر الله فقط', 'بسم الله', 'رب اغفر لي فقط'], 0],
        ['ماذا نقول لمن أحسن إلينا؟', ['جزاك الله خيرًا', 'تصبح على خير', 'اللهم صيبًا نافعًا', 'سبحان ربي الأعلى'], 0],
        ['ما الذكر الذي نحافظ عليه بعد الصلاة؟', ['أذكار ما بعد الصلاة', 'دعاء السفر فقط', 'دعاء المطر فقط', 'دعاء النوم فقط'], 0],
        ['ماذا نقول في الصباح؟', ['أصبحنا وأصبح الملك لله', 'أمسينا وأمسى الملك لله', 'اللهم صيبًا نافعًا فقط', 'غفرانك'], 0]
    ];
    const extraDuas = [
        ['ما الدعاء للوالدين؟', ['رب ارحمهما كما ربياني صغيرًا', 'رب زدني نومًا', 'اللهم زدني مالًا فقط', 'لا شيء'], 0],
        ['ماذا نسأل الله في الهداية؟', ['اهدنا الصراط المستقيم', 'زدني مالًا', 'اللهم صيبًا نافعًا', 'غفرانك فقط'], 0],
        ['ما دعاء طلب المغفرة؟', ['رب اغفر لي', 'الحمد لله على الطعام', 'صبحنا وأصبح الملك', 'سبحان ربي الأعلى'], 0],
        ['ماذا نقول عند الخوف من شيء؟', ['حسبنا الله ونعم الوكيل', 'اللهم صيبًا نافعًا', 'رب زدني علمًا فقط', 'غفرانك'], 0],
        ['ما الدعاء عند المرض؟', ['أسأل الله العظيم رب العرش العظيم أن يشفيك', 'رب زدني مالًا', 'اللهم صيبًا نافعًا فقط', 'بسم الله'], 0],
        ['ماذا ندعو لمن عطس وحمد الله؟', ['يرحمك الله', 'جزاك الله خيرًا فقط', 'غفرانك', 'اللهم صيبًا نافعًا'], 0],
        ['ما الدعاء عند الاستخارة؟', ['دعاء الاستخارة وسؤال الله الخير', 'دعاء الطعام فقط', 'دعاء المطر فقط', 'لا دعاء'], 0],
        ['ماذا ندعو عند الهم؟', ['اللهم إني أعوذ بك من الهم والحزن', 'الحمد لله على الطعام', 'سبحان الله فقط', 'رب زدني نومًا'], 0],
        ['ماذا نقول عند دخول المنزل؟', ['بسم الله', 'اللهم صيبًا نافعًا', 'رب زدني علمًا فقط', 'غفرانك'], 0],
        ['ما أفضل ما نتعلمه من الدعاء؟', ['الإخلاص لله وحسن الرجاء به', 'ترك الدعاء', 'الدعاء للسخرية', 'الدعاء بغير أدب'], 0]
    ];
    try {
        if (window.V78_CHILD) {
            window.V78_CHILD.stories.push(...extraStories);
            window.V78_CHILD.adhkar.push(...extraDhikr);
            window.V78_CHILD.duas.push(...extraDuas);
            const panel = document.getElementById('children');
            const tabs = panel?.querySelector('.v78QuizTabs');
            if (tabs) {
                const bs = tabs.querySelectorAll('button');
                if (bs[0])
                    bs[0].textContent = '📖 القصص (25 سؤالًا)';
                if (bs[1])
                    bs[1].textContent = '🤲 الأذكار (25 سؤالًا)';
                if (bs[2])
                    bs[2].textContent = '🕊️ الأدعية (25 سؤالًا)';
            }
            if (document.getElementById('v78ChildQuiz')) {
                const first = tabs?.querySelector('button[data-k="stories"]');
                first?.click();
            }
            else {
                setTimeout(() => {
                    const t = document.querySelector('#children .v78QuizTabs button[data-k="stories"]');
                    t?.click();
                }, 500);
            }
        }
    }
    catch (e) {
        console.warn('V79 child banks', e);
    }
})();
