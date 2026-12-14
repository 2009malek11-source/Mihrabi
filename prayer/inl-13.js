
(function () {
    'use strict';
    const V57_ADHKAR_URL = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json';
    const V57_ADHKAR_BASE = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master';
    const V57_ADHKAR_CACHE = 'muslim-v57-adhkar-json';
    function v57get(k, d = null) { try {
        const x = localStorage.getItem(k);
        return x == null ? d : JSON.parse(x);
    }
    catch (e) {
        return d;
    } }
    function v57set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
    window.v57get = v57get; window.v57set = v57set;
    function v57norm(x) { return String(x || '').replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ًٌٍَُِّْـ]/g, '').toLowerCase().trim(); }
    function v57escape(x) { return typeof xSafe === 'function' ? xSafe(String(x ?? '')) : String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
    window.initAdhkarHub = async function () {
        const cat = document.getElementById('adhkarHubCategories'), list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch');
        if (!cat || !list)
            return;
        list.innerHTML = '<div class="card notice">⏳ جارٍ تحميل الأذكار والتسجيلات الصوتية…</div>';
        let data = null;
        try {
            data = v57get(V57_ADHKAR_CACHE);
            if (!Array.isArray(data))
                throw 0;
        }
        catch (e) {
            data = null;
        }
        if (!data) {
            try {
                const r = await fetch(V57_ADHKAR_URL, { cache: 'no-store' });
                if (!r.ok)
                    throw new Error('adhkar ' + r.status);
                data = await r.json();
                v57set(V57_ADHKAR_CACHE, data);
            }
            catch (e) {
                list.innerHTML = '<div class="card notice">تعذر تحميل الأذكار الآن. افتح الموقع مع الإنترنت مرة واحدة ثم أعد المحاولة.</div>';
                return;
            }
        }
        const rows = [];
        (data || []).forEach((group, gi) => (group.array || []).forEach((z, zi) => rows.push({ id: z.id, text: z.text, count: z.count || 1, category: group.category || 'أذكار وأدعية', audio: z.audio ? (V57_ADHKAR_BASE + z.audio) : '', groupAudio: group.audio ? (V57_ADHKAR_BASE + group.audio) : '', gi, zi })));
        window._v57AdhkarRows = rows;
        const cats = ['الكل', ...new Set(rows.map(x => x.category))];
        const render = (filter = 'الكل') => {
            const q = v57norm(search?.value);
            const out = rows.filter(x => (filter === 'الكل' || x.category === filter) && (!q || MSH(v57norm(x.text),q) || MSH(v57norm(x.category),q)));
            list.innerHTML = out.slice(0, 120).map(z => {
                const done = z.audio && localStorage.getItem('muslimHumanAudio:' + z.audio) === '1';
                return `<div class="card humanAdhkarItem" data-audio-url="${v57escape(z.audio)}"><b>${v57escape(z.text)}</b><p class="mini">${v57escape(z.category)} • ${Number(z.count)} مرات • تسجيل حصن المسلم</p>${z.audio ? `<div class="humanRecording"><div class="mini">🎙️ تسجيل بشري</div><audio controls preload="none" data-human-audio="${v57escape(z.audio)}" src="${v57escape(z.audio)}"></audio><div class="adhkarDownloadBar"><button class="downloadBtn ${done ? 'downloaded' : ''}" onclick="downloadAdhkarV57(${JSON.stringify(z.audio)},this)">${done ? '✓ تم التحميل' : '⬇️ تحميل التسجيل'}</button><div class="progress" style="display:none"><span></span></div><div class="mini downloadProgressText" style="display:none"><span>جاري التنزيل…</span><span>0%</span></div></div></div>` : '<div class="mini">لا يوجد ملف صوتي لهذا العنصر.</div>'}</div>`;
            }).join('') || '<div class="card">لا توجد نتائج مطابقة.</div>';
            list.querySelectorAll('audio[data-human-audio]').forEach(a => useCachedHumanAudio(a.dataset.humanAudio, a));
        };
        cat.innerHTML = cats.map((c, i) => `<button class="sourceChip ${i === 0 ? 'active' : ''}" data-cat="${v57escape(c)}">${v57escape(c)}</button>`).join('');
        cat.querySelectorAll('.sourceChip').forEach(b => b.onclick = () => { cat.querySelectorAll('.sourceChip').forEach(x => x.classList.remove('active')); b.classList.add('active'); render(b.dataset.cat); });
        if (search)
            search.oninput = () => render(cat.querySelector('.active')?.dataset.cat || 'الكل');
        render('الكل');
    };
    window.downloadAdhkarV57 = async function (url, btn) { if (!url || !btn)
        return; const bar = btn.parentElement?.querySelector('.progress'), fill = bar?.querySelector('span'), txt = btn.parentElement?.querySelector('.downloadProgressText'); btn.disabled = true; btn.textContent = '⏳ جاري التحميل 0%'; if (bar)
        bar.style.display = 'block'; if (txt)
        txt.style.display = 'flex'; try {
        const res = await fetch(url, { mode: 'cors', cache: 'no-store' });
        if (!res.ok)
            throw new Error('HTTP ' + res.status);
        const total = Number(res.headers.get('content-length') || 0);
        const reader = res.body?.getReader();
        let received = 0, chunks = [];
        if (reader) {
            while (true) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                chunks.push(value);
                received += value.byteLength;
                let pct = total ? Math.min(99, Math.round(received / total * 100)) : 0;
                if (total && fill)
                    fill.style.width = pct + '%';
                btn.textContent = total ? `⏳ جاري التحميل ${pct}%` : '⏳ جاري التحميل…';
                if (txt)
                    txt.lastElementChild.textContent = total ? pct + '%' : Math.round(received / 1024) + ' KB';
            }
        }
        else {
            chunks = [new Uint8Array(await res.arrayBuffer())];
            received = chunks[0].byteLength;
        }
        const blob = new Blob(chunks, { type: res.headers.get('content-type') || 'audio/mpeg' });
        const cache = await caches.open(window._humanAudioCacheName || 'muslim-human-audio-v57');
        await cache.put(url, new Response(blob));
        localStorage.setItem('muslimHumanAudio:' + url, '1');
        if (fill)
            fill.style.width = '100%';
        if (txt)
            txt.lastElementChild.textContent = '100%';
        btn.textContent = '✓ تم التحميل';
        btn.classList.add('downloaded');
        btn.disabled = false;
    }
    catch (e) {
        console.error(e);
        btn.disabled = false;
        btn.textContent = '⬇️ تحميل التسجيل';
        if (txt)
            txt.lastElementChild.textContent = 'فشل';
        alert('تعذر تنزيل التسجيل. تأكد من اتصال الإنترنت ثم أعد المحاولة.');
    } };
    window.openRuqyah = function (i) { const r = RUQYAH_READERS[i]; if (!r)
        return; const box = document.getElementById('ruqyahPlayer'); if (!box)
        return; box.style.display = 'block'; box.innerHTML = `<div class="detailHero"><h3>🕋 ${v57escape(r.name)}</h3><p class="mini">رقية مرتبة من القرآن والأدعية المشروعة، مع تلاوة بشرية.</p><div class="notice">🎙️ تلاوة بشرية — بدون صوت آلي.</div><div class="progressPanel"><div class="downloadProgressText"><b>📥 تحميل الرقية كاملة</b><span id="rqAllPct">0%</span></div><div class="progress"><span id="rqAllFill"></span></div><div id="rqAllText" class="mini" style="margin-top:7px">لم يبدأ التنزيل بعد</div><button class="primary" style="margin-top:10px" onclick="downloadRuqyahAllV57(${Number(i)})">⬇️ تنزيل الرقية كاملة</button></div><div id="ruqyahTracks" class="audioRow"></div></div>`; const list = document.getElementById('ruqyahTracks'); list.innerHTML = r.playlist.map(a => { const url = a[1], done = localStorage.getItem('muslimHumanAudio:' + url) === '1'; return `<div class="card ruqyahAudioItem" data-audio-url="${v57escape(url)}"><b>${v57escape(a[0])}</b><div class="mini">🎙️ صوت بشري — مشاري العفاسي</div><audio controls preload="none" data-human-audio="${v57escape(url)}" src="${v57escape(url)}"></audio><div class="adhkarDownloadBar"><button class="downloadBtn ${done ? 'downloaded' : ''}" onclick="downloadRuqyahOneV57(${JSON.stringify(url)},this)">${done ? '✓ تم التحميل' : '⬇️ تحميل'}</button><div class="progress" style="display:none"><span></span></div><div class="mini downloadProgressText" style="display:none"><span>جاري التنزيل…</span><span>0%</span></div></div></div>`; }).join(''); list.querySelectorAll('audio[data-human-audio]').forEach(a => useCachedHumanAudio(a.dataset.humanAudio, a)); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    async function v57download(url, btn) { return downloadAdhkarV57(url, btn); }
    window.downloadRuqyahOneV57 = v57download;
    window.downloadRuqyahAllV57 = async function (i) { const r = RUQYAH_READERS[i]; if (!r)
        return; const fill = document.getElementById('rqAllFill'), pct = document.getElementById('rqAllPct'), txt = document.getElementById('rqAllText'); let ok = 0; for (let n = 0; n < r.playlist.length; n++) {
        try {
            const url = r.playlist[n][1], res = await fetch(url, { mode: 'cors', cache: 'no-store' });
            if (!res.ok)
                throw 0;
            const blob = await res.blob();
            const c = await caches.open(window._humanAudioCacheName || 'muslim-human-audio-v57');
            await c.put(url, new Response(blob, { headers: { 'Content-Type': res.headers.get('content-type') || 'audio/mpeg' } }));
            localStorage.setItem('muslimHumanAudio:' + url, '1');
            ok++;
        }
        catch (e) { }
        const p = Math.round((n + 1) / r.playlist.length * 100);
        if (fill)
            fill.style.width = p + '%';
        if (pct)
            pct.textContent = p + '%';
        if (txt)
            txt.textContent = `تم حفظ ${ok} من ${r.playlist.length} مقطعًا`;
    } if (txt)
        txt.textContent = `اكتمل التنزيل: ${ok} من ${r.playlist.length} مقطعًا`; openRuqyah(i); };
    const BENEFIT_MAP = {
        'الصبر': ['صبر', 'اصبر', 'الصابر', 'الصابرين', 'الصابرات'], 'الحزن': ['حزن', 'تحزن', 'يحزن', 'حزين'], 'الضيق': ['ضيق', 'كرب', 'يكشف الكرب'], 'الهم': ['هم', 'غم', 'كرب'], 'الرزق': ['رزق', 'يرزق', 'الرزاق', 'رزقكم'], 'الخوف': ['خوف', 'خائف', 'تخافوا', 'الخوف'], 'الطمأنينة': ['طمأنينة', 'تطمئن', 'القلوب'], 'القلق': ['تطمئن', 'سكينة', 'خوف'], 'الشفاء': ['شفاء', 'يشفي', 'مرض'], 'المرض': ['مرض', 'مريض', 'شفاء'], 'التوبة': ['توب', 'يغفر', 'غفور'], 'المغفرة': ['غفر', 'يغفر', 'غفور', 'مغفرة'], 'الدعاء': ['ادعوني', 'دعاء', 'يدعون'], 'الشكر': ['اشكر', 'شكر', 'شاكر'], 'التوكل': ['توكل', 'يتوكل'], 'النجاح': ['فلاح', 'يفلح', 'نجح'], 'المال': ['مال', 'أموال'], 'الدين': ['دين', 'دَين', 'ديون'], 'الأسرة': ['أهل', 'والدين', 'زوج', 'ذرية', 'أولاد'], 'الموت': ['موت', 'يموت', 'وفاة'], 'الجنة': ['جنة', 'جنات'], 'النار': ['نار', 'جهنم'], 'الهداية': ['هدى', 'يهدي', 'هداية'], 'الذنوب': ['ذنب', 'ذنوب', 'سيئات']
    };
    window.initQuranBenefits = function () { const i = document.getElementById('benefitSearch'); if (i && !i.dataset.bound) {
        i.dataset.bound = '1';
        i.addEventListener('keydown', e => { if (e.key === 'Enter')
            searchQuranBenefits(); });
    } ; if (i)
        i.focus(); };
    window.clearQuranBenefits = function () { const b = document.getElementById('benefitResults'); if (b)
        b.innerHTML = ''; const st = document.getElementById('benefitStatus'); if (st)
        st.textContent = ''; };
    window._fromQuranBenefitsV58 = false;
    window.returnToQuranBenefitsV58 = function () { window._fromQuranBenefitsV58 = false; const b = document.getElementById('benefitReturnBar'); if (b)
        b.style.display = 'none'; show('quranBenefits'); };
    window.openBenefitQuranAyahV58 = async function (surah, ayah) { try {
        window._fromQuranBenefitsV58 = true;
        selectedRewaya = selectedRewaya || 'حفص عن عاصم';
        show('quran');
        await openSurahDetail(Number(surah));
        const bar = document.getElementById('benefitReturnBar');
        if (bar)
            bar.style.display = 'block';
        setTimeout(() => { const el = [...document.querySelectorAll('#mushafText .ayah')].find(x => Number(x.querySelector('.ayahNum')?.textContent || 0) === Number(ayah)); if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.style.outline = '3px solid var(--gold)';
            el.style.borderRadius = '14px';
            el.style.padding = '10px';
            setTimeout(() => { el.style.outline = ''; el.style.padding = ''; }, 2600);
        } }, 120);
    }
    catch (e) {
        console.error(e);
        alert('تعذر فتح الآية الآن. تحقق من الاتصال بالإنترنت.');
    } };
    window.openBenefitHadithV58 = function (index) { const h = (typeof HADITHS !== 'undefined' ? HADITHS : [])[Number(index)]; if (!h)
        return; const box = document.getElementById('hadithDetailBox'); if (!box)
        return; box.innerHTML = `<div class="detailHero card"><div class="detailIcon">📜</div><h2>الحديث</h2><div class="detailText">${xSafe(h.text || '')}</div><p class="mini">📚 ${xSafe(h.source || '')} • الدرجة: ${xSafe(h.grade || '')}</p><div class="controls" style="justify-content:center"></div></div>`; show('hadithDetail'); };
    window.openBenefitDuaV58 = async function (id) { await loadV50Adhkar(); show('adhkarHub'); setTimeout(() => { const el = document.querySelector(`.v50HubRow[data-id="${CSS.escape(String(id))}"]`) || document.querySelector(`[data-id="${CSS.escape(String(id))}"]`); if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.outline = '3px solid var(--gold)';
        setTimeout(() => el.style.outline = '', 2200);
    } }, 180); };
    window.searchQuranBenefits = async function () { const input = document.getElementById('benefitSearch'), box = document.getElementById('benefitResults'), st = document.getElementById('benefitStatus'), q = (input?.value || '').trim(); if (!q) {
        st.textContent = 'اكتب كلمة أو موضوعًا أولًا.';
        return;
    } st.textContent = '⏳ أبحث في القرآن والأحاديث والأدعية…'; box.innerHTML = ''; const keys = BENEFIT_MAP[v57norm(q)] || [q], keyNorm = keys.map(v57norm); let verses = []; try {
        const r = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/ar`, { cache: 'no-store' });
        if (r.ok) {
            const j = await r.json();
            verses = (j.data?.matches || []).slice(0, 30);
        }
    }
    catch (e) {
        console.error(e);
    } const had = (typeof HADITHS !== 'undefined' ? HADITHS : []).map((h, i) => ({ h, i })).filter(({ h }) => keyNorm.some(k => v57norm(h.text || '').includes(k) || v57norm(h.category || '').includes(k))).slice(0, 15); let duas = []; try {
        const rows = await loadV50Adhkar();
        duas = (rows || []).filter(z => keyNorm.some(k => v57norm(z.text || '').includes(k) || v57norm(z.category || '').includes(k))).slice(0, 15);
    }
    catch (e) {
        console.error(e);
    } let html = ''; if (verses.length)
        html += '<div class="benefitGroupTitle">📖 من القرآن — اضغط على النتيجة لفتح الآية نفسها</div>' + verses.map(v => `<button type="button" class="benefitCard benefitLink" onclick="openBenefitQuranAyahV58(${Number(v.surah?.number || 0)},${Number(v.numberInSurah || 0)})"><span class="benefitType">آية</span><div class="benefitSource">📖 ${v57escape(v.surah?.name || 'القرآن')} — الآية ${v57escape(v.numberInSurah || '')}</div><div class="mini">اضغط لفتح الآية في المصحف</div></button>`).join(''); if (had.length)
        html += '<div class="benefitGroupTitle">📜 من الأحاديث — اضغط لفتح الحديث</div>' + had.map(({ h, i }) => `<button type="button" class="benefitCard benefitLink" onclick="openBenefitHadithV58(${i})"><span class="benefitType">حديث</span><div class="benefitSource">📜 ${v57escape(h.source || '')} • ${v57escape(h.grade || '')}</div><div class="mini">اضغط لفتح الحديث</div></button>`).join(''); if (duas.length)
        html += '<div class="benefitGroupTitle">🤲 من الأدعية والأذكار — اضغط لفتح الدعاء</div>' + duas.map(z => `<button type="button" class="benefitCard benefitLink" onclick="openBenefitDuaV58(${JSON.stringify(String(z.id))})"><span class="benefitType">دعاء / ذكر</span><div class="benefitSource">${v57escape(z.category || 'أذكار وأدعية')}</div><div class="mini">اضغط لفتح الدعاء والتسجيل</div></button>`).join(''); box.innerHTML = html || '<div class="card">لم أجد نتيجة موثوقة مباشرة بهذه الكلمة. جرّب كلمة أخرى أو مرادفًا لها.</div>'; st.textContent = `تم العثور على ${verses.length} آية و${had.length} حديث و${duas.length} دعاء/ذكر.`; };
    function parseTime(v) { const m = String(v || '').match(/(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; }
    window.renderDaily = function () { const box = document.getElementById('dailyList'); if (!box)
        return; const d = new Date().getDay(), prefs = v57get('muslim-v57-daily-reminders', { morning: true, evening: true, kahf: true, jumuah: true }), rows = []; if (d === 5 && prefs.kahf)
        rows.push({ id: 'kahf', title: 'سورة الكهف', desc: 'عمل يوم الجمعة', icon: '📖', action: "openKahfV57()", when: 'اليوم' }); if (prefs.morning)
        rows.push({ id: 'morning', title: 'أذكار الصباح', desc: 'تذكير يومي', icon: '🌅', action: "show('adhkar');renderAdhkar('صباح')", when: 'يُعرض حسب التفعيل' }); if (prefs.evening)
        rows.push({ id: 'evening', title: 'أذكار المساء', desc: 'تذكير يومي', icon: '🌇', action: "show('adhkar');renderAdhkar('مساء')", when: 'يُعرض حسب التفعيل' }); if (d === 5 && prefs.jumuah)
        rows.push({ id: 'jumuah', title: 'سورة الجمعة', desc: 'قراءة سورة الجمعة', icon: '📜', action: "openSurahDirectV57(62)", when: 'اليوم' }); rows.push({ id: 'quran', title: 'ورد القرآن', desc: 'يمكنك جعل لك وردًا من القرآن في أي وقت', icon: '📖', action: "show('quran')", when: 'متاح دائمًا' }); box.innerHTML = rows.map(x => `<div class="card dailyCard"><div class="dailyTop">${(x.id === 'kahf' || x.id === 'jumuah') ? '' : `<span class="dailyIcon">${x.icon}</span>`}<div><h3>${v57escape(x.title)}</h3><p class="mini">${v57escape(x.desc)}</p><small class="timeBadge">${v57escape(x.when)}</small></div></div><div class="controls">${x.id === 'kahf' ? '<button class="primary" onclick="openKahfV57()">📖 فتح القراءة</button><button onclick="listenKahfV57()">🎧 الاستماع</button>' : `<button class="primary" onclick="${x.action}">فتح</button>`}</div></div>`).join(''); };
    window.openKahfV57 = function () { selectedRewaya = selectedRewaya || 'حفص عن عاصم'; show('quran'); setTimeout(() => { try {
        openSurahDetail(18);
    }
    catch (e) {
        console.error(e);
    } }, 120); };
    window.listenKahfV57 = function () { show('readers'); setTimeout(() => { const input = document.getElementById('readerSearch'); if (input)
        input.value = ''; loadReciterCards(''); alert('اختر القارئ الذي تريد الاستماع إليه لسورة الكهف.'); }, 50); };
    window.openSurahDirectV57 = function (n) { show('quran'); setTimeout(() => openSurahDetail(n), 100); };
    window.renderDailyReminderSettings = function () { const b = document.getElementById('dailyReminderSettingsBox'); if (!b)
        return; const p = v57get('muslim-v57-daily-reminders', { morning: true, evening: true, kahf: true, jumuah: true }); b.innerHTML = [['morning', '🌅 أذكار الصباح'], ['evening', '🌇 أذكار المساء'], ['kahf', '📖 سورة الكهف يوم الجمعة'], ['jumuah', '📜 سورة الجمعة يوم الجمعة']].map(x => `<label style="display:block;margin:8px 0"><input type="checkbox" data-dr="${x[0]}" ${p[x[0]] ? 'checked' : ''}> ${x[1]}</label>`).join('') + '<button class="primary" onclick="saveDailyReminderSettings()">💾 حفظ التذكيرات</button>'; };
    window.saveDailyReminderSettings = function () { const p = {}; document.querySelectorAll('[data-dr]').forEach(x => p[x.dataset.dr] = x.checked); v57set('muslim-v57-daily-reminders', p); renderDaily(); alert('تم حفظ اختيارات التذكيرات.'); };
    function v57init() { renderDailyReminderSettings(); }
    setTimeout(v57init, 250);
})();
