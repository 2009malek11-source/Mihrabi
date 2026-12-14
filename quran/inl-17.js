
(function () {
    'use strict';
    const esc64 = v => typeof xSafe === 'function' ? xSafe(String(v ?? '')) : String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const norm64 = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
    function remove64() {
        document.getElementById('smartSearch')?.remove();
        document.querySelectorAll('#home .tile').forEach(t => { const x = (t.textContent || '').trim(); if (x.includes('البحث الذكي'))
            t.remove(); });
        document.querySelectorAll('#hadith .card').forEach(c => { if ((c.textContent || '').includes('التحقق من حديث'))
            c.remove(); });
    }
    remove64();
    setTimeout(remove64, 100);
    setTimeout(remove64, 500);
    window.renderHadith = function () {
        const box = document.getElementById('hadithList');
        if (!box)
            return;
        const q = norm64(document.getElementById('hadithSearch')?.value || '');
        const data = (typeof HADITHS !== 'undefined' && Array.isArray(HADITHS)) ? HADITHS : [];
        const words = q.split(/\s+/).filter(Boolean);
        let rows = data.map((h, i) => {
            const text = norm64((h.text || '') + ' ' + (h.source || '') + ' ' + (h.category || ''));
            let score = 0;
            if (!q)
                score = 1;
            else {
                for (const w of words)
                    if (text.includes(w))
                        score += 1;
                if (text.includes(q))
                    score += 2;
            }
            return { h, i, score };
        }).filter(x => x.score > 0 && (currentHadithCategory === 'الكل' || x.h.category === currentHadithCategory)).sort((a, b) => b.score - a.score);
        rows = rows.slice(0, 120);
        box.innerHTML = rows.length ? rows.map(o => `<div class="card"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div style="font-size:calc(21px*var(--v105-fs,1));line-height:1.95">${esc64(o.h.text)}</div><button type="button" class="favBtn ${isFavHadith(o.i) ? 'active' : ''}" onclick="toggleFavHadith(${o.i})">${isFavHadith(o.i) ? '★' : '☆'}</button></div><p class="mini">📚 ${esc64(o.h.source)} • الدرجة: ${esc64(o.h.grade)} • التصنيف: ${esc64(o.h.category)}</p></div>`).join('') : '<div class="card favEmpty">لا توجد نتائج مطابقة في قاعدة الأحاديث المحلية.</div>';
    };
    function favRows64() { return Array.isArray(window._v61AdhkarRows) ? window._v61AdhkarRows : []; }
    function hubId64(z) { return 'hub64-' + String(z._hubIndex ?? z._index ?? 0); }
    function hubFavs64() { const x = readFavStore(); x.adhkar = Array.isArray(x.adhkar) ? x.adhkar : []; return x.adhkar; }
    function hubIsFav64(z) { const id = hubId64(z); return hubFavs64().some(a => String(a.id) === id); }
    window.toggleHubAdhkarFavoriteV64 = function (idx) {
        const z = favRows64()[Number(idx)];
        if (!z)
            return;
        const x = readFavStore();
        x.adhkar = Array.isArray(x.adhkar) ? x.adhkar : [];
        const id = hubId64(z), i = x.adhkar.findIndex(a => String(a.id) === id);
        if (i >= 0)
            x.adhkar.splice(i, 1);
        else
            x.adhkar.push({ id, kind: 'hub', index: Number(z._hubIndex ?? idx), text: String(z.text || 'ذكر'), count: Number(z.count || 1), category: String(z.category || 'أخرى'), audio: z.audio || '' });
        writeFavStore(x);
        renderAdhkarHub(document.getElementById('adhkarHubCategories')?.querySelector('.active')?.dataset?.v61cat || 'الكل');
    };
    window.downloadHubAdhkarV64 = async function (url, btn) {
        if (!url || !btn)
            return;
        const old = btn.textContent;
        btn.disabled = true;
        btn.textContent = '⏳ جاري التحميل…';
        try {
            const r = await fetch(url, { mode: 'cors', cache: 'no-store' });
            if (!r.ok)
                throw Error('HTTP ' + r.status);
            const blob = await r.blob();
            const c = await caches.open(window._humanAudioCacheName || 'muslim-human-audio-v57');
            await c.put(url, new Response(blob));
            localStorage.setItem('muslimHubAudio:' + url, '1');
            btn.textContent = '✓ تم التحميل';
        }
        catch (e) {
            console.error(e);
            btn.textContent = old;
            alert('تعذر تنزيل التسجيل. تأكد من الإنترنت ثم أعد المحاولة.');
        }
        finally {
            btn.disabled = false;
        }
    };
    window.playHubAdhkarV64 = async function (url, name, cat) {
        const a = document.getElementById('v43AudioElement'), bar = document.getElementById('v43AudioBar');
        if (!a || !url)
            return;
        document.getElementById('v43AudioTitle').textContent = name || 'الأذكار والأدعية';
        document.getElementById('v43AudioSub').textContent = '🎙️ تسجيل بشري • ' + (cat || '');
        window._v43CurrentUrl = url;
        bar?.classList.add('show');
        try {
            const c = await caches.open(window._humanAudioCacheName || 'muslim-human-audio-v57');
            const hit = await c.match(url);
            if (window._v64BlobUrl)
                URL.revokeObjectURL(window._v64BlobUrl);
            if (hit) {
                window._v64BlobUrl = URL.createObjectURL(await hit.blob());
                a.src = window._v64BlobUrl;
            }
            else
                a.src = url;
            a.load();
            await a.play();
        }
        catch (e) {
            console.error(e);
            a.src = url;
            a.load();
            const p = a.play();
            if (p?.catch)
                p.catch(() => { });
        }
    };
    window.renderAdhkarHub = function (filter = 'الكل') {
        const list = document.getElementById('adhkarHubList');
        if (!list)
            return;
        const q = norm64(document.getElementById('adhkarHubSearch')?.value || '');
        const rows = favRows64();
        const catMatch = (z) => { if (filter === 'الكل')
            return true; const c = norm64(z.category), t = norm64(z.text); if (filter === 'أذكار الصباح')
            return /صباح/.test(c) || /الصباح/.test(t); if (filter === 'أذكار المساء')
            return /مساء/.test(c) || /المساء/.test(t); if (filter === 'أذكار النوم')
            return /نوم|النوم/.test(c); if (filter === 'أذكار الاستيقاظ')
            return /استيقاظ/.test(c); if (filter === 'أدعية')
            return /دعاء|ادعيه/.test(c); return c.includes(norm64(filter)); };
        const out = rows.filter(z => catMatch(z) && (!q || MSH(norm64(z.text),q) || MSH(norm64(z.category),q))).slice(0, 300);
        list.innerHTML = out.length ? out.map(z => { const audio = z.audio ? (String(z.audio).startsWith('http') ? String(z.audio) : 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master' + z.audio) : ''; const name = String(z.text || 'ذكر'); const idx = Number(z._hubIndex ?? z._index ?? 0); const fav = hubIsFav64(z); const downloaded = audio && localStorage.getItem('muslimHubAudio:' + audio) === '1'; return `<div class="card v64AdhkarCard"><b>${esc64(name)}</b><p class="mini">${esc64(z.category || 'أخرى')} • ${Number(z.count || 1)} مرات</p>${audio ? `<audio controls preload="none" src="${esc64(audio)}" style="width:100%"></audio><div class="controls"><button type="button" class="primary" onclick="playHubAdhkarV64(${JSON.stringify(audio)},${JSON.stringify(name)},${JSON.stringify(z.category || '')})">▶️ تشغيل في الشريط</button><button type="button" class="downloadBtn" onclick="downloadHubAdhkarV64(${JSON.stringify(audio)},this)">${downloaded ? '✓ تم التحميل' : '⬇️ تحميل'}</button></div>` : '<div class="mini">لا يوجد تسجيل صوتي لهذا الذكر في المصدر.</div>'}<div class="controls"><button type="button" class="favBtn ${fav ? 'active' : ''}" onclick="toggleHubAdhkarFavoriteV64(${idx})">${fav ? '★ محفوظ في المفضلة' : '☆ إضافة للمفضلة'}</button></div></div>`; }).join('') : '<div class="card">لا توجد نتائج. جرّب قسمًا آخر أو ابحث بكلمة مختلفة.</div>';
    };
    const oldInitHub = window.initAdhkarHub;
    window.initAdhkarHub = async function () { try {
        await oldInitHub?.();
    }
    catch (e) {
        console.error(e);
    } const rows = favRows64(); rows.forEach((z, i) => { if (z._hubIndex == null)
        z._hubIndex = i; }); window._v61AdhkarRows = rows; renderAdhkarHub('الكل'); };
    window.openV64HubFavorite = async function (id) { const z = hubFavs64().find(a => String(a.id) === String(id)); if (!z)
        return; show('adhkarHub'); await window.initAdhkarHub(); const inp = document.getElementById('adhkarHubSearch'); if (inp) {
        inp.value = z.text || '';
        renderAdhkarHub('الكل');
    } setTimeout(() => document.getElementById('adhkarHubList')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); };
    window.renderFavorites = function (type = 'readers') { const box = document.getElementById('favoritesList'); if (!box)
        return; document.querySelectorAll('.favCategoryBtn').forEach(b => b.classList.toggle('active', b.dataset.fav === type)); if (type === 'adhkar') {
        const arr = hubFavs64();
        box.innerHTML = `<div class="favCategoryCard"><h3>🤲 الأذكار والأدعية</h3>${arr.length ? arr.map(z => `<div class="favItem"><div class="main"><b>${esc64(z.text || 'ذكر')}</b><small class="mini">${esc64(z.category || '')} • ${Number(z.count || 1)} مرات</small></div><div class="controls"><button type="button" class="primary" onclick="openV64HubFavorite(${JSON.stringify(String(z.id))})">فتح</button><button type="button" class="favBtn active" onclick="removeFavorite('adhkar',${JSON.stringify(String(z.id))})">إزالة</button></div></div>`).join('') : '<div class="favEmpty">لم تضف أي ذكر أو دعاء بعد.</div>'}</div>`;
        return;
    } const old = window._renderFavoritesBaseV63; if (old)
        old(type); };
    const oldRemove = window.removeFavorite;
    window.removeFavorite = function (type, id) { if (type === 'adhkar' && String(id).startsWith('hub64-')) {
        const x = readFavStore();
        x.adhkar = (x.adhkar || []).filter(a => String(a.id) !== String(id));
        writeFavStore(x);
        renderFavorites('adhkar');
        return;
    } return oldRemove?.(type, id); };
    const childTexts = {};
    window.ensureChildModalV64 = function () { let m = document.getElementById('childModalV64'); if (!m) {
        m = document.createElement('div');
        m.id = 'childModalV64';
        m.className = 'childStoryModalV62';
        m.innerHTML = '<div class="childStoryModalBoxV62"><button type="button" class="childStoryCloseV62" id="childClose64">×</button><div id="childContentV64"></div></div>';
        document.body.appendChild(m);
        document.getElementById('childClose64').onclick = () => m.style.display = 'none';
    } return m; };
    window.showChildStoryV64 = function (name) { const s = V61_STORIES.find(x => x[0] === name); if (!s)
        return; const m = ensureChildModalV64(), c = document.getElementById('childContentV64'); c.innerHTML = `<div class="storyIcon">${s[1]}</div><h2>${esc64(s[0])}</h2><p>${esc64(V61_STORY_TEXT[s[0]] || s[2])}</p><div class="notice">قصة تعليمية مبسطة للأطفال.</div><div class="controls"><button type="button" class="primary" id="childVideo64">🎬 مشاهدة فيديو</button><button type="button" id="childQuiz64">🎮 نشاط تفاعلي</button></div>`; document.getElementById('childVideo64').onclick = () => window.openChildVideoV64(s[3]); document.getElementById('childQuiz64').onclick = () => window.startChildInteractiveV64(s[0]); m.style.display = 'flex'; };
    window.openChildVideoV64 = function (url) { if (!url)
        return; location.href = url; };
    window.startChildInteractiveV64 = function (name) { const qs = { 'آدم عليه السلام': ['ماذا نتعلم من قصة آدم عليه السلام؟', ['التوبة والرجوع إلى الله', 'ترك التوبة', 'عدم التعلم'], 0], 'نوح عليه السلام': ['ما أبرز درس من قصة نوح عليه السلام؟', ['الصبر والثبات', 'الاستسلام', 'ترك الدعوة'], 0], 'إبراهيم عليه السلام': ['ما الذي اشتهر به إبراهيم عليه السلام؟', ['التوحيد والثقة بالله', 'حب المال', 'ترك العبادة'], 0], 'يوسف عليه السلام': ['ماذا نتعلم من قصة يوسف عليه السلام؟', ['الصبر والعفو', 'الانتقام', 'اليأس'], 0], 'موسى عليه السلام': ['ما الذي نتعلمه من قصة موسى عليه السلام؟', ['الثقة بنصر الله', 'ترك الدعاء', 'الخوف من الحق'], 0], 'يونس عليه السلام': ['ماذا فعل يونس عليه السلام عند الكرب؟', ['دعا الله ورجع إليه', 'ترك الدعاء', 'غادر بلا رجوع'], 0], 'أيوب عليه السلام': ['ما أبرز درس من قصة أيوب عليه السلام؟', ['الصبر عند البلاء', 'اليأس', 'ترك العبادة'], 0], 'محمد صلى الله عليه وسلم': ['ما من أخلاق النبي محمد صلى الله عليه وسلم؟', ['الرحمة وحسن الخلق', 'القسوة', 'الظلم'], 0] }; const q = qs[name]; if (!q)
        return; const m = ensureChildModalV64(), c = document.getElementById('childContentV64'); c.innerHTML = `<div class="storyIcon">🎮</div><h2>نشاط تفاعلي</h2><p>${esc64(q[0])}</p>${q[1].map((o, i) => `<button type="button" class="quizOption" data-a="${i}">${esc64(o)}</button>`).join('')}<div id="childFeedback64" class="mini"></div>`; c.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const i = Number(b.dataset.a); c.querySelectorAll('.quizOption').forEach(x => x.disabled = true); if (i === q[2]) {
        b.classList.add('correct');
        document.getElementById('childFeedback64').textContent = 'أحسنت! 🌟';
    }
    else {
        b.classList.add('wrong');
        c.querySelectorAll('.quizOption')[q[2]]?.classList.add('correct');
        document.getElementById('childFeedback64').textContent = 'حاول مرة أخرى في نشاط جديد.';
    } }); m.style.display = 'flex'; };
    window.initChildren = function () { const box = document.getElementById('childrenStories'); if (!box)
        return; box.innerHTML = V61_STORIES.map(s => `<div class="childStory"><div class="storyIcon">${s[1]}</div><b>${esc64(s[0])}</b><small>${esc64(s[2])}</small><div class="controls"><button type="button" class="primary" data-child-story="${esc64(s[0])}">📖 فتح القصة</button><button type="button" data-child-video="${esc64(s[3])}">🎬 مشاهدة فيديو</button><button type="button" data-child-interactive="${esc64(s[0])}">🎮 تفاعلي</button></div></div>`).join(''); box.querySelectorAll('[data-child-story]').forEach(b => b.onclick = () => showChildStoryV64(b.dataset.childStory)); box.querySelectorAll('[data-child-video]').forEach(b => b.onclick = () => openChildVideoV64(b.dataset.childVideo)); box.querySelectorAll('[data-child-interactive]').forEach(b => b.onclick = () => startChildInteractiveV64(b.dataset.childInteractive)); nextChildrenQuiz?.(); };
    window.nextChildrenQuiz = function () { const box = document.getElementById('childrenQuiz'); if (!box)
        return; const qs = [['ما الذكر الذي نقوله عند الركوب؟', ['سبحان الذي سخر لنا هذا', 'الحمد للطعام', 'تصبحون على خير'], 0], ['ما الذي نبدأ به قبل العمل الصالح؟', ['بسم الله', 'لا شيء', 'بالغضب'], 0], ['ما الذكر الذي نكثر منه طلبًا للمغفرة؟', ['أستغفر الله', 'يا ليتني', 'لا أدري'], 0]]; const q = qs[Math.floor(Math.random() * qs.length)]; box.innerHTML = `<div class="card"><b>${q[0]}</b><div class="controls">${q[1].map((o, i) => `<button type="button" data-quiz="${i}">${esc64(o)}</button>`).join('')}</div><div id="childrenQuizFeedback64" class="mini"></div></div>`; box.querySelectorAll('[data-quiz]').forEach(b => b.onclick = () => { const i = Number(b.dataset.quiz); box.querySelectorAll('[data-quiz]').forEach(x => x.disabled = true); document.getElementById('childrenQuizFeedback64').textContent = i === q[2] ? 'أحسنت! 🌟' : 'إجابة أخرى؛ جرّب سؤالًا جديدًا.'; }); };
})();
