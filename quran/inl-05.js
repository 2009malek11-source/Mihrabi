
(function () {
    window.favActionBtn = window.favActionBtn || function (label, action, cls) {
        const c = cls || '';
        return `<button class="${c}" onclick="${action}">${xSafe(label)}</button>`;
    };
    window.renderFavorites = function (type = 'readers') {
        const box = document.getElementById('favoritesList');
        if (!box)
            return;
        const valid = ['readers', 'hadiths', 'adhkar', 'quran', 'daily', 'ruqyah'];
        if (!valid.includes(type))
            type = 'readers';
        document.querySelectorAll('.favCategoryBtn').forEach(b => b.classList.toggle('active', b.dataset.fav === type));
        const x = readFavStore();
        const esc = v => xSafe(v == null ? '' : String(v));
        let html = '';
        if (type === 'readers') {
            const arr = Array.isArray(x.readers) ? x.readers : [];
            html = `<div class="favCategoryCard"><h3>🎙️ المشايخ والقراء</h3>${arr.length ? arr.map(r => `<div class="favItem"><div class="main"><b>${esc(r.name || 'قارئ')}</b><small class="mini">${esc(r.rewaya || '')}</small></div><div class="controls"><button class="primary" onclick="openFavoriteReader(${JSON.stringify(String(r.id || ''))})">فتح</button><button class="favBtn active" onclick="removeFavorite('readers',${JSON.stringify(String(r.id || ''))})">إزالة</button></div></div>`).join('') : '<div class="favEmpty">لم تضف أي شيخ أو قارئ بعد.</div>'}</div>`;
        }
        else if (type === 'hadiths') {
            const arr = Array.isArray(x.hadiths) ? x.hadiths : [];
            html = `<div class="favCategoryCard"><h3>📜 الأحاديث</h3>${arr.length ? arr.map(h => `<div class="favItem"><div class="main"><b>${esc(h.text || 'حديث')}</b><small class="mini">${esc(h.source || '')} • ${esc(h.grade || '')}</small></div><div class="controls"><button class="primary" onclick="openFavoriteHadith(${JSON.stringify(String(h.id || ''))})">فتح</button><button class="favBtn active" onclick="removeFavorite('hadiths',${JSON.stringify(String(h.id || ''))})">إزالة</button></div></div>`).join('') : '<div class="favEmpty">لم تضف أي حديث بعد.</div>'}</div>`;
        }
        else if (type === 'adhkar') {
            const arr = Array.isArray(x.adhkar) ? x.adhkar : [];
            html = `<div class="favCategoryCard"><h3>🤲 الأذكار والأدعية</h3>${arr.length ? arr.map(z => `<div class="favItem"><div class="main"><b>${esc(z.text || 'ذكر')}</b><small class="mini">${esc(z.kind || '')} • ${Number(z.count || 1)} مرات • ${esc(z.source || '')}</small></div><div class="controls"><button class="primary" onclick="openFavoriteAdhkar(${JSON.stringify(String(z.kind || 'صباح'))},${Number(z.index || 0)})">فتح</button><button class="favBtn active" onclick="removeFavorite('adhkar',${JSON.stringify(String(z.id || ''))})">إزالة</button></div></div>`).join('') : '<div class="favEmpty">لم تضف أي ذكر أو دعاء بعد.</div>'}</div>`;
        }
        else if (type === 'quran') {
            const arr = Array.isArray(x.quran) ? x.quran : [];
            html = `<div class="favCategoryCard"><h3>📖 القرآن والسور</h3>${arr.length ? arr.map(q => `<div class="favItem"><div class="main"><b>${Number(q.number || 0)}. ${esc(q.name || 'سورة')}</b><small class="mini">${esc(q.rewaya || '')}</small></div><div class="controls"><button class="primary" onclick="openSurahDetail(${Number(q.number || 0)})">فتح</button><button class="favBtn active" onclick="removeFavorite('quran',${JSON.stringify(String(q.id || ''))})">إزالة</button></div></div>`).join('') : '<div class="favEmpty">لم تضف أي سورة بعد.</div>'}</div>`;
        }
        else if (type === 'daily') {
            const arr = Array.isArray(x.daily) ? x.daily : [];
            const names = { morning: 'أذكار الصباح', evening: 'أذكار المساء', duha: 'صلاة الضحى', witr: 'الوتر وقيام الليل', quran: 'ورد القرآن', salawat: 'الصلاة على النبي ﷺ', kahf: 'سورة الكهف', fast: 'صيام الاثنين والخميس' };
            html = `<div class="favCategoryCard"><h3>☀️ أعمال اليوم</h3>${arr.length ? arr.map(id => `<div class="favItem"><div class="main"><b>${esc(names[id] || id)}</b></div><div class="controls"><button class="favBtn active" onclick="toggleDailyFavorite(${JSON.stringify(String(id))})">إزالة</button></div></div>`).join('') : '<div class="favEmpty">لم تضف أي عمل بعد.</div>'}</div>`;
        }
        else {
            const arr = Array.isArray(x.ruqyah) ? x.ruqyah : [];
            html = `<div class="favCategoryCard"><h3>🕋 الرقية الشرعية</h3>${arr.length ? arr.map(z => `<div class="favItem"><div class="main"><b>${esc(z.title || 'نص الرقية')}</b><small class="mini">${esc(z.source || '')}</small></div><div class="controls"><button class="primary" onclick="openFavoriteRuqyah(${Number(z.index || 0)})">فتح</button><button class="favBtn active" onclick="toggleRuqyahFavorite(${Number(z.index || 0)})">إزالة</button></div></div>`).join('') : '<div class="favEmpty">لم تضف أي نص للرقية بعد.</div>'}</div>`;
        }
        box.innerHTML = html;
    };
    const oldShow = window.show;
    window.show = function (id) { oldShow(id); if (id === 'favorites')
        setTimeout(() => renderFavorites('readers'), 0); if (id === 'ruqyah')
        setTimeout(() => { renderRuqyah(); renderRuqyahTexts(); }, 0); if (id === 'adhkar')
        setTimeout(() => renderAdhkar(currentAdhkarKind || 'صباح'), 0); };
    window.openAdhkarDetail = function (kind, i) {
        const z = (ADHKAR[kind] || [])[Number(i)];
        if (!z)
            return;
        const modal = document.getElementById('adhkarDetailModal'), box = document.getElementById('adhkarDetailContent');
        if (!modal || !box)
            return;
        const fav = isFavAdhkar(kind, i);
        box.innerHTML = `<div class="detailHero"><div class="detailIcon">🤲</div><h2>${xSafe(kind)}</h2><div class="detailText">${xSafe(z.text)}</div><p class="mini">${Number(z.count || 1)} مرات • ${xSafe(z.source || '')}</p><div class="controls" style="justify-content:center"><button class="favBtn ${fav ? 'active' : ''}" onclick="toggleFavAdhkar(${JSON.stringify(kind)},${Number(i)});openAdhkarDetail(${JSON.stringify(kind)},${Number(i)})">${fav ? '★ في المفضلة' : '☆ إضافة للمفضلة'}</button></div><div class="notice" style="margin-top:12px">🎙️ التسجيلات البشرية موجودة في قسم <b>الأذكار والأدعية</b> فقط.</div></div>`;
        modal.style.display = 'grid';
    };
    window.closeAdhkarDetail = function () { const m = document.getElementById('adhkarDetailModal'); if (m)
        m.style.display = 'none'; };
    const localDuas = [
        ['اللهم اقض ديني وأغنني من الفقر', 'قضاء الدين', 'دعاء'],
        ['اللهم اشف مرضانا ومرضى المسلمين', 'الشفاء', 'دعاء'],
        ['اللهم ارحم موتانا وموتى المسلمين', 'الرحمة للمتوفين', 'دعاء'],
        ['اللهم اجعلني لك ذكارًا لك شكارًا لك مطواعًا', 'كثرة الذكر والشكر', 'دعاء'],
        ['اللهم وفقني لما تحب وترضى', 'التوفيق', 'دعاء'],
        ['ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار', 'الدعاء الجامع', 'القرآن الكريم'],
        ['رب اشرح لي صدري ويسر لي أمري', 'تيسير الأمور', 'القرآن الكريم'],
        ['حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم', 'التوكل', 'القرآن الكريم']
    ];
    window._humanAdhkarAudio = {};
    window._humanAudioCacheName = 'muslim-human-audio-v41';
    window.loadHumanAdhkarAudio = async function () {
        try {
            const data = await fetch(V27_ADHKAR_JSON, { cache: 'no-store' }).then(r => r.json());
            const map = {};
            for (const g of (Array.isArray(data) ? data : []))
                for (const z of (g.array || []))
                    if (z.text && z.audio)
                        map[String(z.text).trim()] = V27_ADHKAR_AUDIO_BASE + z.audio;
            window._humanAdhkarAudio = map;
        }
        catch (e) {
            console.warn('human adhkar audio metadata', e);
        }
    };
    window.cacheHumanAudio = async function (url, btn) {
        if (!url)
            return;
        try {
            btn.disabled = true;
            btn.textContent = '⏳ جاري التحميل';
            const cache = await caches.open(window._humanAudioCacheName);
            const res = await fetch(url, { mode: 'cors', cache: 'no-store' });
            if (!res.ok)
                throw new Error('audio_http_' + res.status);
            await cache.put(url, res.clone());
            localStorage.setItem('muslimHumanAudio:' + url, '1');
            btn.textContent = '✓ تم التحميل';
            btn.classList.add('downloaded');
            const audio = btn.parentElement?.querySelector('audio');
            if (audio)
                window.useCachedHumanAudio(url, audio);
        }
        catch (e) {
            console.error(e);
            btn.disabled = false;
            btn.textContent = '⬇️ تحميل';
            alert('تعذر تحميل التسجيل الآن. تأكد من اتصال الإنترنت ثم أعد المحاولة.');
        }
    };
    window.useCachedHumanAudio = async function (url, audio) {
        try {
            if (!url || !audio || !('caches' in window))
                return false;
            const cache = await caches.open(window._humanAudioCacheName);
            const r = await cache.match(url);
            if (!r)
                return false;
            const blob = await r.blob();
            const obj = URL.createObjectURL(blob);
            audio.src = obj;
            audio.dataset.cached = '1';
            return true;
        }
        catch (e) {
            return false;
        }
    };
    window.initAdhkarHub = function () {
        const cat = document.getElementById('adhkarHubCategories'), list = document.getElementById('adhkarHubList'), search = document.getElementById('adhkarHubSearch');
        if (!cat || !list)
            return;
        const rows = [];
        Object.entries(ADHKAR || {}).forEach(([kind, items]) => (items || []).forEach((z, i) => rows.push({ text: z.text, count: z.count, category: kind, source: z.source, kind, index: i, fav: true, audio: null })));
        localDuas.forEach(z => rows.push({ text: z[0], count: 1, category: z[1], source: z[2], fav: false, audio: null }));
        window._v41HubRows = rows;
        const cats = ['الكل', ...new Set(rows.map(z => z.category))];
        const render = (filter = 'الكل') => {
            const q = (search?.value || '').trim();
            const out = rows.filter(z => (filter === 'الكل' || z.category === filter) && (!q || MSH(z.text,q) || MSH(z.category,q)));
            list.innerHTML = out.map((z, n) => {
                const audio = window._humanAdhkarAudio?.[String(z.text).trim()] || '';
                const key = 'adhkar-' + btoa(unescape(encodeURIComponent(z.text))).replace(/[^a-zA-Z0-9]/g, '').slice(0, 80);
                const open = z.fav ? `openAdhkarDetail(${JSON.stringify(z.kind)},${Number(z.index)})` : '';
                return `<div class=\"card v27Result humanAdhkarItem\" data-audio-url=\"${xSafe(audio)}\"><b>${xSafe(z.text)}</b><p class=\"mini\">${xSafe(z.category)} • ${Number(z.count || 1)} مرات • ${xSafe(z.source || '')}</p>${audio ? `<div class=\"humanRecording\"><div class=\"mini\">🎙️ تسجيل بشري</div><audio controls preload=\"none\" data-human-audio=\"${xSafe(audio)}\" src=\"${xSafe(audio)}\"></audio><div class=\"controls\"><button class=\"downloadBtn\" onclick=\"event.stopPropagation();cacheHumanAudio(${JSON.stringify(audio)},this)\">⬇️ تحميل للاستماع دون إنترنت</button></div></div>` : '<div class=\"mini\">لا يوجد تسجيل بشري مطابق لهذا الذكر في المصدر الحالي.</div>'}<div class=\"controls\"><button class=\"primary\" onclick=\"event.stopPropagation();${open || `alert('دعاء مختار')`}\">فتح</button>${z.fav ? `<button class=\"favBtn ${isFavAdhkar(z.kind, z.index) ? 'active' : ''}\" onclick=\"event.stopPropagation();toggleFavAdhkar(${JSON.stringify(z.kind)},${Number(z.index)});initAdhkarHub()\">${isFavAdhkar(z.kind, z.index) ? '★' : '☆'}</button>` : ''}</div></div>`;
            }).join('') || '<div class="card">لا توجد نتائج مطابقة.</div>';
            list.querySelectorAll('audio[data-human-audio]').forEach(a => useCachedHumanAudio(a.dataset.humanAudio, a));
            list.querySelectorAll('button.downloadBtn').forEach(btn => { const item = btn.closest('.humanAdhkarItem'); const u = item?.dataset.audioUrl; if (u && localStorage.getItem('muslimHumanAudio:' + u) === '1') {
                btn.textContent = '✓ تم التحميل';
                btn.classList.add('downloaded');
            } });
        };
        cat.innerHTML = cats.map((c, i) => `<button class="sourceChip ${i === 0 ? 'active' : ''}" data-cat="${xSafe(c)}">${xSafe(c)}</button>`).join('');
        cat.querySelectorAll('.sourceChip').forEach(b => b.onclick = () => { cat.querySelectorAll('.sourceChip').forEach(x => x.classList.remove('active')); b.classList.add('active'); render(b.dataset.cat); });
        if (search) {
            search.oninput = () => render(cat.querySelector('.active')?.dataset.cat || 'الكل');
        }
        render('الكل');
        loadHumanAdhkarAudio().then(() => render(cat.querySelector('.active')?.dataset.cat || 'الكل'));
    };
    window.renderDaily = function () {
        const box = document.getElementById('dailyList');
        if (!box)
            return;
        const fav = dailyFavs(), day = new Date().getDay(), ctx = dailyTimeContext(), rows = [];
        const add = (x, when) => rows.push({ ...x, when });
        if (day === 5)
            add({ id: 'kahf', title: 'سورة الكهف', desc: 'متاح اليوم — من أعمال يوم الجمعة', icon: '📜', action: "show('quran')" }, 'متاح اليوم');
        if (day === 1 || day === 4)
            add({ id: 'fast', title: 'صيام الاثنين والخميس', desc: 'اليوم صيام — جهّز نيتك من الليل', icon: '🌙', action: "alert('نسأل الله القبول')" }, 'اليوم');
        if (day === 0 || day === 3)
            add({ id: 'fast', title: 'تذكير صيام الغد', desc: 'غدًا الاثنين/الخميس — تذكّر السحور والنية من الليل', icon: '🌙', action: "alert('تذكير بالسحور والنية لصيام الغد')" }, 'غدًا');
        if (ctx.f != null && ctx.sr != null && ctx.inRange(ctx.f, ctx.sr))
            add({ id: 'morning', title: 'أذكار الصباح', desc: 'الوقت الحالي مناسب لأذكار الصباح', icon: '🌅', action: "show('adhkar');renderAdhkar('صباح')" }, 'متاح الآن');
        if (ctx.as != null && ctx.is != null && ctx.inRange(ctx.as, ctx.is))
            add({ id: 'evening', title: 'أذكار المساء', desc: 'الوقت الحالي مناسب لأذكار المساء', icon: '🌇', action: "show('adhkar');renderAdhkar('مساء')" }, 'متاح الآن');
        add({ id: 'quran', title: 'ورد القرآن', desc: 'يمكنك جعل لك وردًا من القرآن في أي وقت', icon: '📖', action: "show('quran')" }, 'متاح دائمًا');
        add({ id: 'salawat', title: 'الصلاة على النبي ﷺ', desc: 'ذكر صالح في جميع الأوقات', icon: '🤍', action: "alert('اللهم صل وسلم على نبينا محمد ﷺ')" }, 'متاح دائمًا');
        box.innerHTML = rows.map(x => `<div class="card dailyCard"><div class="dailyTop"><span class="dailyIcon">${x.icon}</span><div><h3>${xSafe(x.title)}</h3><p class="mini">${xSafe(x.desc)}</p><small class="timeBadge">${xSafe(x.when)}</small></div><button class="favBtn ${fav.includes(String(x.id)) ? 'active' : ''}" onclick="toggleDailyFavorite('${String(x.id).replaceAll("'", "\\'")}')">${fav.includes(String(x.id)) ? '★' : '☆'}</button></div><button class="primary" onclick="${x.action}">فتح</button></div>`).join('');
    };
    window.findMosques = async function () {
        const st = document.getElementById('mosqueStatus'), list = document.getElementById('mosqueList');
        if (!st || !list)
            return;
        const loc = getSelectedLocation();
        if (!loc) {
            st.textContent = '📍 حدد موقعك أولًا.';
            return;
        }
        st.textContent = '⏳ جارٍ البحث عن كل الأماكن التي يمكن العثور عليها…';
        list.innerHTML = '';
        try {
            const { lat, lon } = loc;
            const q = `[out:json][timeout:90];(node[amenity=place_of_worship][religion=muslim](around:30000,${lat},${lon});way[amenity=place_of_worship][religion=muslim](around:30000,${lat},${lon});relation[amenity=place_of_worship][religion=muslim](around:30000,${lat},${lon});node[building=mosque](around:30000,${lat},${lon});way[building=mosque](around:30000,${lat},${lon});relation[building=mosque](around:30000,${lat},${lon});node[place_of_worship=musalla](around:30000,${lat},${lon});way[place_of_worship=musalla](around:30000,${lat},${lon});node[name~"مسجد|جامع|زاوية|مصلى|mosque|masjid|musalla|mushalla",i](around:30000,${lat},${lon});way[name~"مسجد|جامع|زاوية|مصلى|mosque|masjid|musalla|mushalla",i](around:30000,${lat},${lon}););out center tags;`;
            const endpoints = ['https://overpass.private.coffee/api/interpreter'];
            const responses = await Promise.allSettled(endpoints.map(ep => fetch(ep + '?data=' + encodeURIComponent(q), { cache: 'no-store' }).then(r => { if (!r.ok)
                throw new Error('HTTP ' + r.status); return r.json(); })));
            const elements = [];
            for (const r of responses)
                if (r.status === 'fulfilled' && Array.isArray(r.value?.elements))
                    elements.push(...r.value.elements);
            const dist = e => { const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon; if (la == null || lo == null)
                return 99999; const R = 6371, rad = Math.PI / 180, a = Math.sin((la - lat) * rad / 2) ** 2 + Math.cos(lat * rad) * Math.cos(la * rad) * Math.sin((lo - lon) * rad / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(a)); };
            const seen = new Set(), arr = [];
            for (const e of elements) {
                const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
                if (la == null || lo == null)
                    continue;
                const d = dist(e);
                const t = e.tags || {};
                const worship = String(t.amenity || '').toLowerCase() === 'place_of_worship';
                const isMusalla = String(t.place_of_worship || '').toLowerCase() === 'musalla' || /مصلى|musalla|mushalla/i.test(String(t.name || ''));
                const women = mosqueWomenTagged(t) || (String(t.gender || '').toLowerCase() === 'female');
                if (selectedMosqueType === 'women') {
                    if (!mosqueWomenTagged(t) && !isMusalla)
                        continue;
                }
                else if (!worship && !isMusalla && !String(t.building || '').toLowerCase().includes('mosque'))
                    continue;
                const key = la.toFixed(5) + ',' + lo.toFixed(5);
                if (seen.has(key))
                    continue;
                seen.add(key);
                const name = t.name_ar || t['name:ar'] || t.name || (isMusalla ? 'مصلى' : 'مسجد');
                arr.push({ d, name, la, lo, t, isMusalla });
            }
            arr.sort((a, b) => a.d - b.d);
            const shown = arr.slice(0, 250);
            if (!shown.length) {
                st.textContent = selectedMosqueType === 'women' ? 'لم نجد مكانًا قريبًا ببيانات واضحة تدل على إتاحته للنساء.' : 'لم نجد أماكن مسجلة يمكن العثور عليها من مصادر الخريطة.';
                return;
            }
            list.innerHTML = shown.map(x => `<div class="mosqueItem"><div><b>${x.isMusalla ? '🤲' : '🕌'} ${xSafe(x.name)}</b><div class="mini">${x.d < 1 ? (x.d * 1000).toFixed(0) + ' متر' : x.d.toFixed(2) + ' كم'} تقريبًا • ${selectedMosqueType === 'women' ? 'بيانات النساء/مصلى من الخريطة' : 'OpenStreetMap'}</div></div><button onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}','_blank')">الاتجاهات</button></div>`).join('');
            st.textContent = `وجدنا ${shown.length} مكانًا يمكن العثور عليه، مرتبة من الأقرب إلى الأبعد. لا يوجد حد ثابت 10 كم.`;
        }
        catch (e) {
            st.textContent = 'تعذر البحث الآن. تحقق من الإنترنت ثم حاول مرة أخرى.';
            console.error(e);
        }
    };
    window.renderCalendarInfo = async function () {
        const box = document.getElementById('dateInfo'), occ = document.getElementById('occasionsList');
        if (!box || !occ)
            return;
        box.textContent = '⏳ جارٍ حساب المتبقي…';
        try {
            const d = new Date(), g = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
            const h = (await (await fetch(`https://api.aladhan.com/v1/gToH?date=${g}`)).json()).data?.hijri;
            box.innerHTML = `<div style="font-size:calc(22px*var(--v105-fs,1))">${d.toLocaleDateString('ar-LY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div><div style="font-size:calc(26px*var(--v105-fs,1));margin-top:8px">${h ? `${h.day} ${h.month.ar} ${h.year} هـ` : '—'}</div>`;
            const events = [['رمضان 1448', '2027-02-08'], ['عيد الفطر 1448', '2027-03-09'], ['يوم عرفة 1448', '2027-05-15'], ['عيد الأضحى 1448', '2027-05-16'], ['رأس السنة الهجرية 1449', '2027-06-06'], ['المولد النبوي 1449', '2027-08-14']];
            const now = new Date();
            now.setHours(0, 0, 0, 0);
            const remain = (iso) => { const target = new Date(iso + 'T00:00:00'); const days = Math.max(0, Math.ceil((target - now) / 86400000)); if (days < 30)
                return `متبقي ${days} يومًا`; const months = Math.floor(days / 30), rest = days % 30; return `متبقي ${months} شهر${months === 1 ? '' : 'ًا'}${rest ? ` و${rest} يومًا` : ''}`; };
            const future = events.filter(e => new Date(e[1] + 'T00:00:00') >= now);
            occ.innerHTML = `<div class="v40EventGrid">${future.map(e => `<div class="v40Event"><div><b>🌙 ${xSafe(e[0])}</b></div><span class="remain">${remain(e[1])}</span></div>`).join('')}</div><p class="mini" style="margin-top:12px">التواريخ المستقبلية تقديرية وقد تتغير بحسب ثبوت الهلال والإعلان المحلي.</p>`;
        }
        catch (e) {
            box.textContent = 'تعذر حساب التقويم الآن.';
            console.error(e);
        }
    };
    window.seekAudioBy = function (sec) { if (!audio || !audio.src)
        return; audio.currentTime = Math.max(0, Math.min(audio.duration || Infinity, audio.currentTime + Number(sec || 0))); updateAudioUI(); };
    const ac = document.querySelector('.audioControls');
    if (ac && !document.getElementById('audioBack10')) {
        const b = document.createElement('button');
        b.id = 'audioBack10';
        b.className = 'audioSkipBtn';
        b.textContent = '↶ 10 ثوانٍ';
        b.onclick = () => seekAudioBy(-10);
        const f = document.createElement('button');
        f.id = 'audioForward10';
        f.className = 'audioSkipBtn';
        f.textContent = '10 ثوانٍ ↷';
        f.onclick = () => seekAudioBy(10);
        ac.insertBefore(b, ac.firstChild);
        ac.appendChild(f);
    }
    const mt = document.querySelector('#mosques .section p');
    if (mt)
        mt.textContent = 'حدد موقعك ثم اختر مسجدًا أو مصلى نساء؛ سنعرض ما يمكن العثور عليه مرتبًا من الأقرب إلى الأبعد.';
    const tile = Array.from(document.querySelectorAll('#home .tile')).find(e => String(e.getAttribute('onclick') || '').includes("show('mosques')"))?.querySelector('small');
    if (tile)
        tile.textContent = 'ابحث عن الأماكن القريبة التي يمكن العثور عليها';
})();
