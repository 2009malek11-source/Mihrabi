
(function () {
    'use strict';
    window.renderDaily = function () {
        const box = document.getElementById('dailyList');
        if (!box)
            return;
        try {
            const day = new Date().getDay(), rows = [];
            if (day === 5)
                rows.push({ id: 'kahf', title: 'سورة الكهف', desc: 'من أعمال يوم الجمعة', icon: '📖', when: 'اليوم', action: "show('quran')" });
            rows.push({ id: 'morning', title: 'أذكار الصباح', desc: 'تذكير يومي بأذكار الصباح', icon: '🌅', when: 'كل يوم', action: "show('adhkar');renderAdhkar('صباح')" });
            rows.push({ id: 'evening', title: 'أذكار المساء', desc: 'تذكير يومي بأذكار المساء', icon: '🌇', when: 'كل يوم', action: "show('adhkar');renderAdhkar('مساء')" });
            rows.push({ id: 'quran', title: 'ورد القرآن', desc: 'ورد متاح في جميع الأوقات', icon: '📖', when: 'متاح دائمًا', action: "show('quran')" });
            rows.push({ id: 'salawat', title: 'الصلاة على النبي ﷺ', desc: 'ذكر صالح في جميع الأوقات', icon: '🤍', when: 'متاح دائمًا', action: "alert('اللهم صل وسلم على نبينا محمد ﷺ')" });
            const fav = (() => { try {
                return Array.isArray(readFavStore()?.daily) ? readFavStore().daily : [];
            }
            catch (e) {
                return [];
            } })();
            box.innerHTML = rows.map(x => `<div class="card dailyCard"><div class="dailyTop"><span class="dailyIcon">${x.icon}</span><div><h3>${xSafe(x.title)}</h3><p class="mini">${xSafe(x.desc)}</p><small class="timeBadge">${xSafe(x.when)}</small></div><button type="button" class="favBtn ${fav.includes(x.id) ? 'active' : ''}" onclick="toggleDailyFavorite('${x.id}')">${fav.includes(x.id) ? '★' : '☆'}</button></div><button type="button" class="primary" onclick="${x.action}">فتح</button></div>`).join('');
        }
        catch (e) {
            console.error('daily v70', e);
            box.innerHTML = '<div class="v70Error">تعذر عرض أعمال اليوم. اضغط إعادة المحاولة.</div><button type="button" class="primary" onclick="renderDaily()">🔄 إعادة المحاولة</button>';
        }
    };
    const P70 = (typeof P66 !== 'undefined' ? P66 : (typeof P65 !== 'undefined' ? P65 : []));
    function child70Quiz(name) {
        const m = window.ensureChildModalV64?.();
        const c = document.getElementById('childContentV64');
        if (!m || !c) {
            const box = document.getElementById('childrenQuiz');
            if (box)
                box.innerHTML = '<div class="v70Error">تعذر فتح الاختبار. أعد فتح عالم الأطفال.</div>';
            return;
        }
        let idx = 0, score = 0, attempts = 0;
        const qs = (typeof shuffle65 === 'function' ? shuffle65(P70) : P70.slice()).slice(0, 30);
        function finish() { c.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:calc(46px*var(--v105-fs,1))">🏆</div><h2>انتهى اختبار قصة الأنبياء</h2><p>نتيجتك: <b>${score} / ${qs.length}</b></p><div class="controls" style="justify-content:center"><button type="button" class="primary" id="v70again">اختبار جديد</button><button type="button" id="v70back">عودة</button></div></div>`; c.querySelector('#v70again').onclick = () => child70Quiz(name); c.querySelector('#v70back').onclick = () => { m.style.display = 'none'; show('children'); }; }
        function render() { const q = qs[idx]; attempts = 0; c.innerHTML = `<div class="quizMeta"><b>📖 قصة ${esc65(name || 'النبي')}</b><span class="mini">${idx + 1} / ${qs.length} • النقاط ${score}</span></div><div class="quizProgress"><span style="width:${Math.round(idx / qs.length * 100)}%"></span></div><h3 style="font-size:calc(17px*var(--v105-fs,1));line-height:1.7;margin:14px 0">${esc65(q[0])}</h3>${q[1].map((o, i) => `<button type="button" class="quizOption" data-i="${i}">${esc65(o)}</button>`).join('')}<div id="v70fb" class="mini" style="margin-top:10px"></div>`; c.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i === q[2]) {
            b.classList.add('correct');
            score++;
            c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
            c.querySelector('#v70fb').textContent = 'أحسنت! إجابة صحيحة 🌟';
            setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 350);
        }
        else {
            attempts++;
            b.classList.add('wrong');
            b.disabled = true;
            c.querySelector('#v70fb').textContent = attempts < 2 ? 'إجابة غير صحيحة، لديك محاولة أخرى.' : 'انتهت المحاولتان؛ الإجابة الصحيحة محددة بالأخضر.';
            if (attempts >= 2) {
                c.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
                c.querySelectorAll('.quizOption')[q[2]]?.classList.add('correct');
                setTimeout(() => { idx++; idx < qs.length ? render() : finish(); }, 700);
            }
        } }); m.style.display = 'flex'; }
        if (!qs.length) {
            c.innerHTML = '<div class="v70Error">لا توجد أسئلة متاحة الآن.</div>';
            m.style.display = 'flex';
            return;
        }
        render();
    }
    window.startChildInteractiveV64 = child70Quiz;
    window.startChildInteractiveV62 = child70Quiz;
    window.startChildInteractiveV70 = child70Quiz;
    window.initChildren = function () {
        const box = document.getElementById('childrenStories');
        if (!box)
            return;
        const stories = Array.isArray(window.V61_STORIES) ? V61_STORIES : [];
        box.innerHTML = stories.map(s => `<div class="childStory"><div class="storyIcon">${s[1]}</div><b>${esc65(s[0])}</b><small>${esc65(s[2])}</small><div class="controls"><button type="button" class="primary" data-v70story="${esc65(s[0])}">📖 فتح القصة</button><button type="button" data-v70video="${esc65(s[3])}">🎬 مشاهدة فيديو</button><button type="button" data-v70quiz="${esc65(s[0])}">🎮 اختبار 30 سؤالًا</button></div></div>`).join('');
        box.querySelectorAll('[data-v70story]').forEach(b => b.onclick = () => window.showChildStoryV64?.(b.dataset.v70story));
        box.querySelectorAll('[data-v70video]').forEach(b => b.onclick = () => window.openChildVideoV64?.(b.dataset.v70video));
        box.querySelectorAll('[data-v70quiz]').forEach(b => b.onclick = () => child70Quiz(b.dataset.v70quiz));
        const q = document.getElementById('childrenQuiz');
        if (q) {
            q.innerHTML = '<div class="mini">اختر المسابقة التي تريدها؛ لا يبدأ أي سؤال تلقائيًا.</div><div class="controls" style="margin-top:8px"><button type="button" class="primary" id="v70dhikr">🎯 مسابقة الأذكار</button><button type="button" id="v70dua">🤲 مسابقة الأدعية</button></div>';
            document.getElementById('v70dhikr').onclick = () => window.nextChildrenQuiz?.();
            document.getElementById('v70dua').onclick = () => window.startChildrenDuasV65?.();
        }
    };
    const V70_ADHKAR_JSON = 'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@master/adhkar.json';
    const V70_ADHKAR_BASE = 'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@master';
    window.initAdhkarHub = async function () {
        const cat = document.getElementById('adhkarHubCategories'), list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch');
        if (!cat || !list)
            return;
        const localRows = [];
        try {
            Object.entries(ADHKAR || {}).forEach(([kind, items]) => (items || []).forEach((z, i) => localRows.push({ text: z.text, count: z.count, category: kind, source: z.source, kind, index: i, audio: null })));
        }
        catch (e) { }
        const extra = typeof localDuas !== 'undefined' ? localDuas : [];
        extra.forEach(z => localRows.push({ text: z[0], count: 1, category: z[1], source: z[2], audio: null }));
        let remote = null;
        try {
            const r = await fetch(V70_ADHKAR_JSON, { cache: 'force-cache' });
            if (r.ok)
                remote = await r.json();
        }
        catch (e) {
            console.warn('v70 adhkar remote', e);
        }
        const rows = remote ? (() => { const a = []; for (const g of (Array.isArray(remote) ? remote : []))
            for (const z of (g.array || []))
                a.push({ ...z, category: g.category, kind: g.category, index: a.length }); return a.length ? a : localRows; })() : localRows;
        window._v70AdhkarRows = rows;
        const cats = ['الكل', ...new Set(rows.map(x => x.category).filter(Boolean))];
        function render(filter) { const q = (search?.value || '').trim(); const out = rows.filter(z => (filter === 'الكل' || z.category === filter) && (!q || MSH(z.text,q) || MSH(z.category,q))).slice(0, 500); list.innerHTML = out.length ? out.map(z => { const audio = z.audio ? (String(z.audio).startsWith('http') ? z.audio : V70_ADHKAR_BASE + z.audio) : ''; return `<div class="card humanAdhkarItem"><b>${xSafe(z.text || '')}</b><p class="mini">${xSafe(z.category || '')} • ${Number(z.count || 1)} مرات • ${xSafe(z.source || 'حصن المسلم')}</p>${audio ? `<div class="humanRecording"><div class="mini">🎙️ تسجيل بشري</div><audio controls preload="none" playsinline src="${xSafe(audio)}"></audio><div class="mini">المصدر الصوتي: تسجيل بشري</div></div>` : '<div class="mini">لا يوجد تسجيل صوتي لهذا النص في المصدر.</div>'}</div>`; }).join('') : '<div class="card">لا توجد أذكار أو أدعية مطابقة.</div>'; }
        cat.innerHTML = cats.map((x, i) => `<button type="button" class="sourceChip ${i === 0 ? 'active' : ''}" data-v70cat="${xSafe(x)}">${xSafe(x)}</button>`).join('');
        cat.querySelectorAll('[data-v70cat]').forEach(b => b.onclick = () => { cat.querySelectorAll('button').forEach(x => x.classList.remove('active')); b.classList.add('active'); render(b.dataset.v70cat); });
        if (search && !search.dataset.v70) {
            search.dataset.v70 = '1';
            search.oninput = () => render(cat.querySelector('.active')?.dataset.v70cat || 'الكل');
        }
        render('الكل');
    };
    window.renderAdhkar = function (kind = 'صباح') { currentAdhkarKind = kind; const box = document.getElementById('adhkarList'); if (!box)
        return; try {
        const arr = ADHKAR[kind] || [];
        box.innerHTML = arr.length ? arr.map((z, i) => `<div class="card clickableDetail"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><b>${xSafe(z.text)}</b><p class="mini">${Number(z.count || 1)} مرات • ${xSafe(z.source || '')}</p></div><button type="button" class="favBtn ${isFavAdhkar(kind, i) ? 'active' : ''}" onclick="event.stopPropagation();toggleFavAdhkar('${kind}',${i})">${isFavAdhkar(kind, i) ? '★' : '☆'}</button></div><div class="controls"><button type="button" class="primary" onclick="openAdhkarDetail('${kind}',${i})">فتح الذكر</button></div></div>`).join('') : '<div class="card">لا توجد أذكار في هذا القسم.</div>';
    }
    catch (e) {
        console.error(e);
        box.innerHTML = '<div class="v70Error">تعذر عرض الأذكار.</div>';
    } };
    const V70_HBASE = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/by_chapter/the_9_books';
    const V70_HCDN = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/by_chapter/the_9_books';
    const V70_HAUDIO = '';
    const v70HCache = {};
    async function v70FetchChapter(book, n) {
        const key = book + '|' + n;
        if (v70HCache[key])
            return v70HCache[key];
        const urls = [V70_HBASE + '/' + book + '/' + n + '.json', V70_HCDN + '/' + book + '/' + n + '.json'];
        for (const url of urls) {
            try {
                const c = await caches.open('muslim-hadith-v70');
                const hit = await c.match(url);
                if (hit) {
                    const j = await hit.json();
                    v70HCache[key] = j;
                    return j;
                }
            }
            catch (e) { }
        }
        for (const url of urls) {
            const ctl = new AbortController();
            const tm = setTimeout(() => ctl.abort(), 9000);
            try {
                const r = await fetch(url, { cache: 'force-cache', mode: 'cors', signal: ctl.signal });
                if (!r.ok)
                    throw Error('HTTP ' + r.status);
                const j = await r.json();
                v70HCache[key] = j;
                try {
                    const c = await caches.open('muslim-hadith-v70');
                    await c.put(url, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=31536000' } }));
                }
                catch (e) { }
                return j;
            }
            catch (e) {
                console.warn('chapter source failed', url, e);
            }
            finally {
                clearTimeout(tm);
            }
        }
        throw Error('chapter_unavailable');
    }
    function v70BookTitle(j, n) { return j?.metadata?.arabic?.title || j?.metadata?.arabic?.introduction || j?.metadata?.arabic?.name || 'الباب ' + n; }
    window.h68OpenBook = function (book) { show('hadithCollection'); const title = document.getElementById('hadithCollectionTitle'), chap = document.getElementById('hadithCollectionChapters'), had = document.getElementById('hadithCollectionHadiths'); if (title)
        title.textContent = book === 'bukhari' ? '📗 صحيح البخاري — الأبواب' : '📘 صحيح مسلم — الأبواب'; if (had)
        had.innerHTML = ''; if (chap) {
        const n = book === 'bukhari' ? 97 : 56;
        chap.style.display = 'block';
        chap.innerHTML = `<div class="card"><p class="mini">الأبواب جاهزة مباشرة. لا يتم تنزيل الكتاب كاملًا.</p><div class="h68ChapterGrid">${Array.from({ length: n }, (_, i) => `<button type="button" class="h68Chapter" data-v70ch="${book}|${i + 1}"><span>📖 الباب ${i + 1}</span><small>فتح الباب</small></button>`).join('')}</div></div>`;
        chap.querySelectorAll('[data-v70ch]').forEach(b => b.onclick = () => window.h68OpenChapter(...b.dataset.v70ch.split('|')));
    } };
    window.h68OpenChapter = async function (book, n) { const chap = document.getElementById('hadithCollectionChapters'), box = document.getElementById('hadithCollectionHadiths'); if (box)
        box.innerHTML = '<div class="v70-loading">⏳ جارٍ فتح الباب…</div>'; try {
        const j = await v70FetchChapter(book, Number(n));
        if (chap)
            chap.style.display = 'none';
        const items = Array.isArray(j?.hadiths) ? j.hadiths : [], title = v70BookTitle(j, n), bn = book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم';
        if (box)
            box.innerHTML = `<div class="card"><button type="button" onclick="h68OpenBook('${book}')">← العودة إلى الأبواب</button><h2>📖 ${h67Esc(title)}</h2><p class="mini">${bn} • الباب ${n} • ${items.length} حديثًا</p></div>${items.map((h, i) => { const id = Number(h.idInBook || h.id || i + 1), txt = h.arabic?.text || h.arabic || h.text || h.text_ar || ''; return `<article class="hadithFullItemV67"><div class="hadithTopicHead"><span class="v50Badge">${h67Esc(bn)}</span><span class="mini">حديث رقم ${id}</span></div><div class="hadithFullText">${h67Esc(txt)}</div></article>`; }).join('')}`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    catch (e) {
        if (box)
            box.innerHTML = '<div class="v70Error">تعذر فتح هذا الباب الآن. جرّب «إعادة المحاولة»؛ إذا سبق فتحه فسيُستخدم التخزين المحلي.</div><button type="button" class="primary" onclick="h68OpenChapter(\'' + book + '\',' + Number(n) + ')">🔄 إعادة المحاولة</button>';
    } };
    window.openHadithCollection = function (book) { return window.h68OpenBook(book); };
    const topicGroups70 = {
        'الصبر والحزن': [['صبر', 'صبر'], ['حزن', 'حزن']], 'الأخلاق': [['خلق', 'أخلاق'], ['صدق', 'أمانة', 'رحمة', 'رفق', 'عفو', 'حلم', 'حياء', 'تواضع']], 'القرآن': [['قران', 'قرآن', 'كتاب الله', 'سورة', 'اية', 'آية']], 'الصلاة': [['صلاه', 'صلاة', 'ركوع', 'سجود', 'فجر', 'ظهر', 'عصر', 'مغرب', 'عشاء']], 'الذكر والدعاء': [['ذكر', 'دعاء', 'استغفار', 'تسبيح', 'تهليل', 'تكبير']], 'الإيمان والتوحيد': [['ايمان', 'إيمان', 'توحيد', 'شهادة', 'قدر', 'قيامة']], 'الصيام والزكاة': [['صيام', 'صوم', 'رمضان', 'زكاة', 'صدقة']], 'الأسرة والنساء': [['زوج', 'نساء', 'مرأة', 'أهل', 'ولد', 'والدين', 'رحم']], 'المعاملات والحقوق': [['بيع', 'شراء', 'دين', 'حق', 'مال', 'تجارة', 'جار']], 'الآخرة والموت': [['موت', 'قبر', 'قيامة', 'جنة', 'نار', 'حساب']]
    };
    const n70 = x => String(x || '').normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
    function groups70(q) { if (topicGroups70[q])
        return topicGroups70[q]; const ws = n70(q).split(/[\s،,]+/).filter(Boolean); return ws.map(w => [w]); }
    function score70(row, q) { const t = n70(row.text + ' ' + row.chapter), gs = groups70(q); let hits = 0; for (const g of gs)
        if (g.some(w => t.includes(n70(w))))
            hits++; return gs.length ? hits / gs.length : 0; }
    function localTopic70(q) { return (typeof HADITHS !== 'undefined' ? HADITHS : []).map((h, i) => ({ bookName: h.source || 'الصحيحان', id: h.id || i + 1, text: h.text, chapter: h.category || '', score: score70({ text: h.text, chapter: h.category }, q), local: true })).filter(x => x.score >= 1).slice(0, 20); }
    function renderTopic70(rows, q, st, box) { box.innerHTML = rows.length ? `<div class="card"><h3>📚 نتائج: ${h67Esc(q)}</h3><p class="mini">النتائج تطابق الموضوع المطلوب، ثم تُستكمل من بيانات الصحيحين عند توفرها.</p></div>` + rows.slice(0, 40).map((r, i) => `<article class="hadithTopicItem"><div class="hadithTopicHead"><span class="v50Badge">${h67Esc(r.bookName)}</span><span class="mini">${r.id ? 'حديث ' + r.id : ''}</span></div><h4>${h67Esc(r.chapter || '')}</h4><p>${h67Esc(r.text || '')}</p>${r.local ? '' : '<div class="hadithTopicActions"><audio controls preload="none" playsinline src="' + V70_HAUDIO + '/' + r.book + '/' + encodeURIComponent(r.id) + '"></audio></div>'}</article>`).join('') : '<div class="card">لم أجد حديثًا يطابق الموضوع بدقة.</div>'; st.textContent = `تم العثور على ${rows.length} نتيجة.`; }
    window.h66SearchTopic = async function (q) { q = String(q || '').trim(); const box = document.getElementById('hadithTopicResults66'), st = document.getElementById('hadithTopicStatus66'); if (!box || !st)
        return; if (!q) {
        box.innerHTML = '';
        st.textContent = 'اختر موضوعًا أو اكتب موضوعًا بنفسك.';
        return;
    } const quick = localTopic70(q); renderTopic70(quick, q, st, box); try {
        st.textContent = '⏳ جارٍ استكمال البحث في الصحيحين…';
        const urls = [V70_HBASE + '/bukhari/1.json', V70_HBASE + '/muslim/1.json'];
        const [b1, m1] = await Promise.all(urls.map(u => fetch(u, { cache: 'force-cache' }).then(r => r.ok ? r.json() : null).catch(() => null)));
        let seed = [];
        for (const [j, bk] of [[b1, 'bukhari'], [m1, 'muslim']])
            if (j)
                seed.push(...(Array.isArray(j.hadiths) ? j.hadiths : []).map((h, i) => ({ book: bk, bookName: bk === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم', id: Number(h.idInBook || h.id || i + 1), text: h.arabic?.text || h.arabic || '', chapter: h.chapter?.arabic || '', score: score70({ text: h.arabic?.text || h.arabic || '', chapter: h.chapter?.arabic || '' }, q) })));
        const full = seed.filter(x => x.score >= 1).sort((a, b) => b.score - a.score).slice(0, 40);
        if (full.length)
            renderTopic70(full, q, st, box);
        else if (!quick.length)
            renderTopic70([], q, st, box);
        else
            st.textContent = `تم العثور على ${quick.length} نتيجة سريعة.`;
    }
    catch (e) {
        console.warn('topic v70', e);
        if (!quick.length)
            renderTopic70([], q, st, box);
    } };
    window.findMosques = async function () { const st = document.getElementById('mosqueStatus'); if (st)
        st.textContent = '📍 جارٍ طلب الموقع من iPhone…'; if (!window.isSecureContext) {
        if (st)
            st.innerHTML = 'يجب فتح الموقع عبر HTTPS حتى يسمح iPhone بتحديد الموقع.';
        return;
    } if (!navigator.geolocation) {
        if (st)
            st.textContent = 'هذا الجهاز لا يتيح تحديد الموقع من المتصفح.';
        return;
    } try {
        const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }));
        setSelectedLocation(pos.coords.latitude, pos.coords.longitude, 'موقع iPhone • GPS', pos.coords.accuracy);
        updateLocationLabels();
        if (typeof oldFind === 'function')
            return oldFind();
        if (st)
            st.textContent = '✓ تم تحديد الموقع.';
    }
    catch (e) {
        console.warn('gps v70', e);
        if (st)
            st.innerHTML = (e?.code === 1 ? '❌ لم يُسمح للموقع. فعّل الموقع للموقع المثبت من إعدادات iPhone ثم اضغط «البحث الآن».' : e?.code === 2 ? '❌ تعذر تحديد الموقع. تأكد من تفعيل خدمات الموقع.' : '❌ انتهت مهلة تحديد الموقع.') + '<br><button type="button" class="primary" onclick="findMosques()" style="margin-top:8px">📍 إعادة المحاولة</button>';
    } };
    window.addEventListener('load', () => { setTimeout(() => { try {
        renderDaily();
    }
    catch (e) { } }, 50); });
})();
