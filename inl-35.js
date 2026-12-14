
(function () {
    'use strict';
    const esc = s => { try {
        return xSafe(String(s ?? ''));
    }
    catch {
        return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    } };
    const V78_ENDPOINTS = ['https://overpass.private.coffee/api/interpreter'];
    let v78MosqueType = localStorage.getItem('muslimMosqueType') || 'mosques';
    window.setMosqueType = function (type) { v78MosqueType = type === 'women' ? 'women' : 'mosques'; localStorage.setItem('muslimMosqueType', v78MosqueType); document.querySelectorAll('#mosqueTypeChooser .pill').forEach(b => b.classList.toggle('active', b.dataset.mtype === v78MosqueType)); const st = document.getElementById('mosqueStatus'); if (st)
        st.textContent = v78MosqueType === 'women' ? 'سيظهر ما تشير بيانات الخرائط إلى أنه مناسب للنساء أو مصلى نساء.' : 'سيظهر كل مسجد/جامع إسلامي يمكن العثور عليه.'; };
    function v78Distance(lat1, lon1, lat2, lon2) { const R = 6371, p = Math.PI / 180, a = (lat2 - lat1) * p, b = (lon2 - lon1) * p; const q = Math.sin(a / 2) ** 2 + Math.cos(lat1 * p) * Math.cos(lat2 * p) * Math.sin(b / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(q)); }
    function v78Women(t) { const vals = [t.female, t.women, t['female:access'], t['female:only'], t['female:conditional'], t.gender].map(x => String(x || '').toLowerCase()); const txt = [t.name, t['name:ar'], t.description, t.note, t['description:ar']].map(x => String(x || '')).join(' '); return vals.some(x => ['yes', 'designated', 'only', 'female'].includes(x)) || /women|female|نساء|للنساء|مصلى نساء|نساء فقط|women prayer/i.test(txt); }
    function v78IsPlace(t) { const amen = String(t.amenity || '').toLowerCase(), bld = String(t.building || '').toLowerCase(), pow = String(t.place_of_worship || '').toLowerCase(), name = [t.name, t['name:ar'], t['name:en']].map(x => String(x || '')).join(' '); return (amen === 'place_of_worship' && (!t.religion || /muslim|islam/i.test(String(t.religion)))) || bld === 'mosque' || pow === 'mosque' || pow === 'musalla' || /مسجد|جامع|مصلى|زاوية|mosque|masjid|musalla|mushalla/i.test(name); }
    function v78Render(all, st, list, final = false) { all.sort((a, b) => a.d - b.d); if (!all.length) {
        if (final)
            st.textContent = 'لم نجد أماكن مسجلة في الخرائط ضمن النطاق الذي جرى البحث فيه.';
        return;
    } list.innerHTML = all.slice(0, 200).map(x => `<div class="v78MosqueItem"><div><b>${x.isMusalla ? '🤲' : '🕌'} ${esc(x.name)}</b><div class="mini">📍 ${x.d < 1 ? (x.d * 1000).toFixed(0) + ' متر' : x.d.toFixed(2) + ' كم'} تقريبًا${x.address ? ' • ' + esc(x.address) : ''}</div><div class="mini">${x.isMusalla ? 'مصلى' : 'مسجد/جامع'} • ${v78MosqueType === 'women' ? 'بيانات إتاحة النساء من الخريطة' : 'OpenStreetMap'}</div></div><div class="actions"><button type="button" onclick="window.open('https://www.google.com/maps/search/?api=1&query=${x.la},${x.lo}','_blank','noopener')">📍 الموقع</button><button type="button" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}','_blank','noopener')">🧭 الاتجاهات</button></div></div>`).join(''); st.textContent = `✓ عُثر حتى الآن على ${all.length} نتيجة، وتستمر عملية البحث في النطاق الأوسع.`; }
    window.initNearbyMosques = function () { setMosqueType(v78MosqueType); const list = document.getElementById('mosqueList'); if (list)
        list.innerHTML = ''; const st = document.getElementById('mosqueStatus'); if (st)
        st.textContent = 'اضغط «البحث الآن» لبدء البحث.'; };
    window.findMosques = async function () {
        const st = document.getElementById('mosqueStatus'), list = document.getElementById('mosqueList');
        if (!st || !list)
            return;
        st.textContent = '📍 جارٍ تحديد موقعك بدقة…';
        list.innerHTML = '';
        if (!navigator.geolocation) {
            st.textContent = 'هذا المتصفح لا يدعم تحديد الموقع.';
            return;
        }
        let pos;
        try {
            pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 25000, maximumAge: 60000 }));
        }
        catch (e) {
            st.innerHTML = '❌ تعذر تحديد الموقع. اسمح للموقع من إعدادات المتصفح ثم أعد المحاولة.';
            return;
        }
        const lat = +pos.coords.latitude, lon = +pos.coords.longitude;
        setSelectedLocation?.(lat, lon, 'GPS • دقة ' + Math.round(pos.coords.accuracy || 0) + 'م', pos.coords.accuracy);
        updateLocationLabels?.();
        const sel = document.getElementById('selectedLocationMosques');
        if (sel)
            sel.textContent = '📍 GPS • دقة تقريبية ' + Math.round(pos.coords.accuracy || 0) + ' متر';
        const all = [], seen = new Set();
        const radii = [1000, 3000, 7000, 15000, 30000];
        st.textContent = '🔎 بدأ البحث. ستظهر النتائج فور العثور عليها…';
        for (const radius of radii) {
            const q = `[out:json][timeout:35];(nwr[amenity=place_of_worship][religion=muslim](around:${radius},${lat},${lon});nwr[amenity=place_of_worship][name](around:${radius},${lat},${lon});nwr[building=mosque](around:${radius},${lat},${lon});nwr[place_of_worship=mosque](around:${radius},${lat},${lon});nwr[place_of_worship=musalla](around:${radius},${lat},${lon});nwr[name~"مسجد|جامع|مصلى|زاوية|mosque|masjid|musalla|mushalla",i](around:${radius},${lat},${lon}););out center tags;`;
            const jobs = V78_ENDPOINTS.map(async (ep) => { try {
                const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 14000);
                const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body: 'data=' + encodeURIComponent(q), cache: 'no-store', signal: ctl.signal });
                clearTimeout(tm);
                if (!r.ok)
                    throw Error(r.status);
                const j = await r.json();
                for (const e of (j.elements || [])) {
                    const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
                    if (la == null || lo == null)
                        continue;
                    const t = e.tags || {};
                    if (!v78IsPlace(t))
                        continue;
                    const isMusalla = String(t.place_of_worship || '').toLowerCase() === 'musalla' || /مصلى|musalla|mushalla/i.test(String(t.name || ''));
                    if (v78MosqueType === 'women' && !v78Women(t))
                        continue;
                    if (v78MosqueType === 'mosques' && isMusalla && String(t.female || t.women || '').toLowerCase() === 'no')
                        continue;
                    const key = (+la).toFixed(5) + ',' + (+lo).toFixed(5);
                    if (seen.has(key))
                        continue;
                    seen.add(key);
                    all.push({ d: v78Distance(lat, lon, +la, +lo), name: t['name:ar'] || t.name || t['name:en'] || (isMusalla ? 'مصلى' : 'مسجد'), address: [t['addr:street'], t['addr:city']].filter(Boolean).join(' — '), la: +la, lo: +lo, isMusalla });
                }
                v78Render(all, st, list, false);
            }
            catch (e) {
                console.warn('V78 Overpass', e);
            } });
            await Promise.allSettled(jobs);
            v78Render(all, st, list, false);
        }
        st.textContent = all.length ? `✓ تم العثور على ${all.length} نتيجة، مرتبة من الأقرب إلى الأبعد.` : 'لم نجد نتائج في الخرائط الحالية. جرّب البحث مرة أخرى.';
    };
    const V78_HADITH_AUDIO = 'https://api.hadith.to/v1/audio';
    window.v78HadithAudio = async function (btn, book, id) { const wrap = btn.parentElement.querySelector('.v78Audio'); if (!wrap)
        return; wrap.innerHTML = '<div class="mini">⏳ جارٍ تجهيز تسجيل الحديث…</div>'; try {
        const r = await fetch(`${V78_HADITH_AUDIO}/${book}/${encodeURIComponent(id)}`, { cache: 'no-store' });
        if (!r.ok)
            throw Error(r.status);
        const j = await r.json();
        const url = typeof j === 'string' ? j : (j?.audio?.url || j?.audioUrl || j?.url || j?.data?.audio?.url || j?.data?.url);
        if (!url)
            throw Error('no-audio');
        wrap.innerHTML = `<audio controls preload="none" src="${esc(url)}"></audio><div class="mini">🎙️ تسجيل صوتي للحديث • المصدر: Hadith.to</div>`;
        const a = wrap.querySelector('audio');
        a.play().catch(() => { });
    }
    catch (e) {
        wrap.innerHTML = '<div class="mini">تعذر جلب تسجيل هذا الحديث من المصدر الصوتي الآن.</div>';
    } };
    function v78HadithButton(book, id) { return `<div class="v78AudioBox"><button type="button" class="primary" onclick="v78HadithAudio(this,'${book}',${JSON.stringify(id)})">🎙️ استماع للحديث</button><div class="v78Audio"></div></div>`; }
    function v78PatchHadithRender() {
        if (typeof h67RenderHadiths === 'function') {
            const old = h67RenderHadiths;
            window.h67RenderHadiths = function (book, chapterNum, j) { const box = document.getElementById('hadithCollectionHadiths'); if (!box)
                return; const data = h67ChapterRows(j, book, chapterNum), name = book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم'; box.innerHTML = `<div class="card"><button type="button" onclick="h67OpenBook('${book}')">← العودة إلى الأبواب</button><div class="hadithCollectionTitleV67"><span class="v50Badge">${h67Esc(name)}</span><h2>${h67Esc(data.title)}</h2><p class="mini">الباب رقم ${chapterNum} • ${data.items.length} حديثًا</p></div></div>` + data.items.map(h => `<article class="hadithFullItemV67"><div class="hadithTopicHead"><span class="v50Badge">${h67Esc(name)}</span><span class="mini">حديث رقم ${h.id}</span></div><h3>${h67Esc(data.title)}</h3><div class="hadithFullText">${h67Esc(h.text)}</div>${v78HadithButton(book, h.id)}</article>`).join('') || '<div class="card">لا توجد أحاديث في هذا الباب.</div>'; window.scrollTo({ top: 0, behavior: 'smooth' }); };
        }
    }
    window.V78_CHILD = {
        stories: [
            ['من النبي الذي صنع السفينة؟', ['نوح عليه السلام', 'موسى عليه السلام', 'يوسف عليه السلام', 'إبراهيم عليه السلام'], 0], ['ماذا نتعلم من قصة يوسف؟', ['الصبر والعفو', 'الانتقام', 'ترك الدعاء', 'الكذب'], 0], ['من الذي أُلقي في النار فنجاه الله؟', ['إبراهيم عليه السلام', 'نوح عليه السلام', 'أيوب عليه السلام', 'يونس عليه السلام'], 0], ['ما أبرز درس من قصة أيوب؟', ['الصبر', 'ترك العبادة', 'اليأس', 'الغضب'], 0], ['ماذا فعل يونس عليه السلام عند الكرب؟', ['دعا الله وتاب إليه', 'ترك الدعاء', 'غادر قومه بلا رجوع', 'نام فقط'], 0], ['من النبي الذي كلمه الله؟', ['موسى عليه السلام', 'يوسف عليه السلام', 'نوح عليه السلام', 'هود عليه السلام'], 0], ['ما الذي اشتهر به سليمان عليه السلام؟', ['الملك والحكمة', 'الزراعة فقط', 'التجارة فقط', 'السفر فقط'], 0], ['من النبي الذي رأى في المنام أحد عشر كوكبًا؟', ['يوسف عليه السلام', 'موسى عليه السلام', 'إبراهيم عليه السلام', 'يونس عليه السلام'], 0], ['من والد إسماعيل عليه السلام؟', ['إبراهيم عليه السلام', 'نوح عليه السلام', 'يعقوب عليه السلام', 'داود عليه السلام'], 0], ['ما خلق النبي ﷺ الذي يحث عليه الإسلام؟', ['الرحمة وحسن الخلق', 'الظلم', 'الكبر', 'الأذى'], 0], ['من النبي الذي دعا قومه إلى التوحيد وصبر طويلًا؟', ['نوح عليه السلام', 'لوط عليه السلام', 'داود عليه السلام', 'زكريا عليه السلام'], 0], ['ماذا نتعلم من قصة إبراهيم؟', ['التوحيد والثقة بالله', 'ترك الصلاة', 'الغرور', 'الخصام'], 0], ['من النبي الذي ابتلعه الحوت؟', ['يونس عليه السلام', 'موسى عليه السلام', 'صالح عليه السلام', 'شعيب عليه السلام'], 0], ['ما موقف المسلم من التوبة؟', ['يرجع إلى الله', 'يتركها دائمًا', 'يسخر منها', 'لا يحتاجها'], 0], ['ماذا نتعلم من قصص الأنبياء؟', ['الإيمان والصبر والعمل الصالح', 'الكسل', 'الكذب', 'الظلم'], 0]
        ],
        adhkar: [
            ['ما الذكر عند الاستيقاظ؟', ['الحمد لله الذي أحيانا بعدما أماتنا', 'اللهم صيبًا نافعًا', 'سبحان الله وبحمده فقط', 'رب زدني علمًا'], 0], ['ماذا نقول قبل الطعام؟', ['بسم الله', 'الحمد لله بعد الطعام', 'السلام عليكم فقط', 'الله أكبر فقط'], 0], ['ما الذكر بعد الطعام؟', ['الحمد لله الذي أطعمني هذا ورزقنيه', 'سبحان ربي الأعلى', 'اللهم اغفر لي فقط', 'لا إله إلا الله فقط'], 0], ['ماذا نقول عند دخول المسجد؟', ['اللهم افتح لي أبواب رحمتك', 'رب اشرح لي صدري', 'اللهم صيبًا نافعًا', 'بسم الله فقط'], 0], ['ماذا نقول عند الخروج من المسجد؟', ['اللهم إني أسألك من فضلك', 'اللهم افتح لي أبواب رحمتك', 'الحمد لله الذي أحيانا', 'رب زدني علمًا'], 0], ['ما الذكر عند العطاس؟', ['الحمد لله', 'سبحان الله', 'الله أكبر', 'لا أدري'], 0], ['ماذا نكثر منه طلبًا للمغفرة؟', ['أستغفر الله', 'اللهم صيبًا نافعًا', 'حي على الصلاة', 'صبحنا وأصبح الملك'], 0], ['ما الذكر عند الركوب؟', ['سبحان الذي سخر لنا هذا', 'الحمد للطعام', 'رب اغفر لي', 'اللهم افتح لي'], 0], ['ماذا نقول عند الخوف؟', ['حسبنا الله ونعم الوكيل', 'الحمد لله على الطعام', 'سبحان الله فقط', 'أصبحنا وأصبح الملك'], 0], ['أي ذكر من أذكار المساء؟', ['أمسينا وأمسى الملك لله', 'أصبحنا وأصبح الملك لله', 'اللهم صيبًا نافعًا', 'رب زدني علمًا'], 0], ['ما الذكر الذي يبدأ به كثير من الأعمال؟', ['بسم الله', 'يا رب فقط', 'الحمد لله فقط', 'لا شيء'], 0], ['ماذا نقول عند رؤية ما يعجبنا من نعم الله؟', ['ما شاء الله', 'غفرانك', 'حي على الصلاة', 'الله أكبر فقط'], 0], ['ما الذكر الذي فيه توحيد لله؟', ['لا إله إلا الله', 'الحمد للطعام', 'اللهم صيبًا نافعًا', 'تصبحون على خير'], 0], ['ما الذكر في السجود؟', ['سبحان ربي الأعلى', 'سبحان ربي العظيم فقط', 'اللهم افتح لي', 'الحمد لله على الطعام'], 0], ['ماذا نقول عند دخول المنزل؟', ['بسم الله', 'اللهم صيبًا نافعًا', 'رب زدني علمًا فقط', 'لا شيء'], 0]
        ],
        duas: [
            ['ماذا ندعو للوالدين؟', ['رب ارحمهما كما ربياني صغيرًا', 'اللهم زدني مالًا فقط', 'رب زدني نومًا', 'اللهم لا تعلمني'], 0], ['ماذا ندعو عند طلب العلم؟', ['رب زدني علمًا', 'رب ارحمني فقط', 'اللهم صيبًا نافعًا', 'حسبنا الله'], 0], ['ماذا نقول عند الكرب؟', ['لا إله إلا الله العظيم الحليم', 'الحمد للطعام', 'تصبحون على خير', 'اللهم افتح لي فقط'], 0], ['ماذا ندعو للمريض؟', ['أسأل الله العظيم رب العرش العظيم أن يشفيك', 'اللهم صيبًا نافعًا', 'رب زدني علمًا فقط', 'لا شيء'], 0], ['ما الدعاء عند السفر؟', ['سبحان الذي سخر لنا هذا', 'رب ارحمني فقط', 'اللهم صيبًا نافعًا فقط', 'الحمد لله بعد الطعام'], 0], ['ماذا ندعو للميت؟', ['اللهم اغفر له وارحمه', 'رب زدني علمًا', 'اللهم صيبًا نافعًا', 'بسم الله'], 0], ['ماذا نسأل الله في الدنيا والآخرة؟', ['ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة', 'اللهم زدني نومًا', 'رب زدني علمًا فقط', 'لا شيء'], 0], ['ماذا ندعو عند دخول الخلاء؟', ['اللهم إني أعوذ بك من الخبث والخبائث', 'رب زدني علمًا', 'اللهم صيبًا نافعًا', 'الحمد لله'], 0], ['ماذا ندعو عند نزول المطر؟', ['اللهم صيبًا نافعًا', 'رب اغفر لي فقط', 'لا إله إلا الله فقط', 'صبحنا وأصبح الملك'], 0], ['ماذا نقول طلبًا للعفو؟', ['اللهم إنك عفو تحب العفو فاعف عني', 'الحمد لله', 'سبحان الله', 'رب زدني علمًا'], 0], ['ما دعاء الاستخارة يطلب؟', ['الخيرة من الله والتيسير فيما هو خير', 'المال فقط', 'النوم فقط', 'لا شيء'], 0], ['ماذا ندعو عند الهم والحزن؟', ['اللهم إني أعوذ بك من الهم والحزن', 'الحمد للطعام', 'اللهم صيبًا نافعًا فقط', 'لا شيء'], 0], ['ما الدعاء الذي نطلب به المغفرة؟', ['رب اغفر لي', 'اللهم صيبًا نافعًا', 'صبحنا وأصبح الملك', 'الله أكبر فقط'], 0], ['ماذا ندعو لأنفسنا ولأهلنا؟', ['ربنا هب لنا من أزواجنا وذرياتنا قرة أعين', 'الحمد لله فقط', 'سبحان الله فقط', 'لا شيء'], 0], ['ما أهم ما نتعلمه في الدعاء؟', ['ندعو الله وحده ونخلص له', 'نترك الدعاء', 'نسخر من الدعاء', 'ندعو بلا أدب'], 0]
        ]
    };
    function v78Quiz(kind) { const qs = V78_CHILD[kind] || V78_CHILD.adhkar; let i = 0, score = 0; const root = document.getElementById('v78ChildQuiz'); if (!root)
        return; function draw() { const q = qs[i]; root.innerHTML = `<div class="card v78QuizCard"><div class="mini">السؤال ${i + 1} من ${qs.length} • الإجابات الصحيحة ${score}</div><h3>${esc(q[0])}</h3>${q[1].map((o, n) => `<button type="button" class="v78QuizOption" data-i="${n}">${esc(o)}</button>`).join('')}<div id="v78QuizFeedback" class="mini" style="margin-top:8px"></div><div class="controls"><button type="button" id="v78Next" style="display:none">السؤال التالي</button></div></div>`; root.querySelectorAll('.v78QuizOption').forEach(b => b.onclick = () => { const n = +b.dataset.i; root.querySelectorAll('.v78QuizOption').forEach(x => x.disabled = true); if (n === q[2]) {
        score++;
        b.classList.add('correct');
        root.querySelector('#v78QuizFeedback').textContent = 'أحسنت! 🌟';
    }
    else {
        b.classList.add('wrong');
        root.querySelectorAll('.v78QuizOption')[q[2]].classList.add('correct');
        root.querySelector('#v78QuizFeedback').textContent = 'الإجابة الصحيحة موضحة بالأخضر.';
    } const nx = root.querySelector('#v78Next'); nx.style.display = 'inline-block'; nx.onclick = () => { i = (i + 1) % qs.length; draw(); }; }); } draw(); }
    function v78ChildrenPanel() { }
    async function v78Calendar() { const root = document.getElementById('upcomingOccasions'); if (!root)
        return; root.innerHTML = '<div class="notice">⏳ جارٍ حساب المناسبات القادمة…</div>'; const now = new Date(); const events = [['الإسراء والمعراج', new Date('2027-01-05T00:00:00')], ['ليلة النصف من شعبان', new Date('2027-01-23T00:00:00')], ['بداية رمضان 1448', new Date('2027-02-08T00:00:00')], ['ليلة القدر — 27 رمضان', new Date('2027-03-06T00:00:00')], ['عيد الفطر', new Date('2027-03-09T00:00:00')], ['يوم عرفة', new Date('2027-05-15T00:00:00')], ['عيد الأضحى', new Date('2027-05-16T00:00:00')]]; const future = events.filter(e => e[1] >= now).slice(0, 6); root.innerHTML = future.map(([name, date]) => { const days = Math.ceil((date - now) / 86400000); return `<div class="v78Occasion"><div><b>${esc(name)}</b><div class="mini">${date.toLocaleDateString('ar-LY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div></div><span class="v78Countdown">باقي ${days} يومًا</span></div>`; }).join(''); if (!future.length)
        root.innerHTML = '<div class="notice">سيتم تحديث قائمة المناسبات تلقائيًا للعام التالي.</div>'; }
    const oldRenderCal = window.renderCalendarInfo;
    window.renderCalendarInfo = async function () { await oldRenderCal?.(); await v78Calendar(); };
    const oldShow = window.show;
    window.show = function (id) { oldShow(id); if (id === 'children')
        setTimeout(v78ChildrenPanel, 30); if (id === 'calendar')
        setTimeout(v78Calendar, 30); if (id === 'mosques')
        setTimeout(initNearbyMosques, 30); };
    window.addEventListener('DOMContentLoaded', () => setTimeout(v78ChildrenPanel, 80));
    window.addEventListener('load', () => setTimeout(v78ChildrenPanel, 100));
    setTimeout(v78PatchHadithRender, 0);
})();
