
(function () {
    const esc = x => String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const shuffle = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const FALL_D = [
        ['ما الذكر عند العطاس؟', ['الحمد لله', 'سبحان الله', 'الله أكبر', 'غفرانك'], 0],
        ['ما الدعاء عند دخول الخلاء؟', ['اللهم إني أعوذ بك من الخبث والخبائث', 'رب زدني علمًا', 'اللهم صيبًا نافعًا', 'غفرانك'], 0],
        ['ما الذكر بعد الأكل؟', ['الحمد لله', 'سبحان الله', 'الله أكبر', 'لا حول ولا قوة إلا بالله'], 0],
        ['ما الذكر قبل الطعام؟', ['بسم الله', 'غفرانك', 'الحمد لله', 'حسبي الله'], 0],
        ['ما الذكر عند دخول المسجد؟', ['اللهم افتح لي أبواب رحمتك', 'اللهم إني أسألك من فضلك', 'غفرانك', 'رب زدني علمًا'], 0],
        ['ما الذكر عند الخروج من المسجد؟', ['اللهم إني أسألك من فضلك', 'اللهم افتح لي أبواب رحمتك', 'سبحان الله', 'غفرانك'], 0],
        ['ما الذكر عند المصيبة؟', ['إنا لله وإنا إليه راجعون', 'غفرانك', 'بسم الله', 'الله أكبر فقط'], 0],
        ['ما الذكر عند نزول المطر؟', ['اللهم صيبًا نافعًا', 'غفرانك', 'حسبنا الله', 'سبحان الله فقط'], 0],
        ['ما الذكر عند السفر؟', ['سبحان الذي سخر لنا هذا وما كنا له مقرنين', 'الحمد لله على الطعام', 'غفرانك', 'رب اشرح لي صدري'], 0],
        ['ما الدعاء عند الهم والحزن؟', ['اللهم إني أعوذ بك من الهم والحزن', 'سبحان الله', 'بسم الله', 'الحمد لله'], 0],
        ['ما الذكر قبل النوم؟', ['باسمك اللهم أموت وأحيا', 'غفرانك', 'الحمد لله على الطعام', 'اللهم افتح لي أبواب رزقك'], 0],
        ['ما الذكر عند الاستيقاظ؟', ['الحمد لله الذي أحيانا بعدما أماتنا وإليه النشور', 'غفرانك', 'بسم الله', 'لا إله إلا الله عند الطعام'], 0]
    ];
    const FALL_Q = [
        ['ما دعاء طلب العلم؟', ['رب زدني علمًا', 'رب اغفر لي', 'اللهم صيبًا نافعًا', 'حسبي الله'], 0],
        ['ما دعاء موسى عليه السلام لتيسير الأمر؟', ['رب اشرح لي صدري ويسر لي أمري', 'ربنا آتنا في الدنيا حسنة', 'اللهم إني أعوذ بك من الهم', 'غفرانك'], 0],
        ['ما الدعاء الجامع للدنيا والآخرة؟', ['ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار', 'رب زدني علمًا', 'حسبي الله', 'اللهم اشفني'], 0],
        ['ما الدعاء عند الكرب؟', ['لا إله إلا الله العظيم الحليم', 'رب زدني علمًا', 'اللهم صيبًا نافعًا', 'الحمد لله'], 0],
        ['ما دعاء دخول المسجد؟', ['اللهم افتح لي أبواب رحمتك', 'اللهم صيبًا نافعًا', 'رب زدني علمًا', 'غفرانك'], 0],
        ['ما دعاء الخروج من المسجد؟', ['اللهم إني أسألك من فضلك', 'اللهم افتح لي أبواب رحمتك', 'ربنا آتنا في الدنيا حسنة', 'سبحان الله'], 0],
        ['ما الدعاء للاستعاذة من الهم والحزن؟', ['اللهم إني أعوذ بك من الهم والحزن', 'رب اغفر لي فقط', 'اللهم صيبًا نافعًا', 'سبحان الله'], 0],
        ['ما دعاء الوالدين؟', ['رب اغفر لي ولوالدي وللمؤمنين يوم يقوم الحساب', 'اللهم صيبًا نافعًا', 'غفرانك', 'الله أكبر'], 0],
        ['ما دعاء أيوب عليه السلام عند البلاء؟', ['أني مسني الضر وأنت أرحم الراحمين', 'رب زدني علمًا', 'غفرانك', 'الحمد لله'], 0],
        ['ما دعاء يونس عليه السلام في الكرب؟', ['لا إله إلا أنت سبحانك إني كنت من الظالمين', 'رب زدني علمًا', 'غفرانك', 'اللهم صيبًا نافعًا'], 0]
    ];
    function startQuiz(kind) {
        const box = document.getElementById('childrenQuiz');
        if (!box)
            return;
        const source = kind === 'dhikr' ? ((typeof D66 !== 'undefined' && Array.isArray(D66) && D66.length) ? D66 : (typeof D65 !== 'undefined' && Array.isArray(D65) ? D65 : FALL_D)) : ((typeof Q66 !== 'undefined' && Array.isArray(Q66) && Q66.length) ? Q66 : (typeof Q65 !== 'undefined' && Array.isArray(Q65) ? Q65 : FALL_Q));
        const qs = shuffle(source).slice(0, 30);
        let pos = 0, score = 0, tries = 0;
        function draw() {
            if (pos >= qs.length) {
                box.innerHTML = '<div class="card" style="text-align:center"><h3>🏆 انتهت المسابقة</h3><p>نتيجتك: <b>' + score + ' / ' + qs.length + '</b></p><div class="controls" style="justify-content:center"><button type="button" class="primary" id="v74again">إعادة المسابقة</button><button type="button" id="v74back">العودة لعالم الأطفال</button></div></div>';
                box.querySelector('#v74again').onclick = drawStart;
                box.querySelector('#v74back').onclick = () => window.initChildren?.();
                return;
            }
            const q = qs[pos];
            tries = 0;
            const opts = shuffle(q[1].map((text, i) => ({ text, i })));
            const correct = opts.findIndex(x => x.i === q[2]);
            box.innerHTML = '<div class="h69QuizBox"><div class="h69QuizMeta"><b>' + (kind === 'dhikr' ? '🎯 مسابقة الأذكار' : '🤲 مسابقة الأدعية') + '</b><span class="mini">سؤال ' + (pos + 1) + ' / ' + qs.length + ' • النقاط ' + score + '</span></div><h3>' + esc(q[0]) + '</h3>' + opts.map((o, i) => '<button type="button" class="quizOption" data-i="' + i + '">' + esc(o.text) + '</button>').join('') + '<div id="v74fb" class="mini" style="margin-top:8px"></div><div class="controls"><button type="button" id="v74next">سؤال جديد</button><button type="button" id="v74exit">خروج</button></div></div>';
            const fb = box.querySelector('#v74fb');
            box.querySelectorAll('.quizOption').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i === correct) {
                b.classList.add('correct');
                score++;
                box.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
                fb.textContent = 'أحسنت! إجابة صحيحة 🌟';
            }
            else {
                tries++;
                b.classList.add('wrong');
                b.disabled = true;
                fb.textContent = tries < 2 ? 'إجابة غير صحيحة، لديك محاولة أخرى.' : 'انتهت المحاولتان؛ الإجابة الصحيحة باللون الأخضر.';
                if (tries >= 2) {
                    box.querySelectorAll('.quizOption').forEach(x => x.disabled = true);
                    box.querySelectorAll('.quizOption')[correct]?.classList.add('correct');
                }
            } });
            box.querySelector('#v74next').onclick = () => { pos++; draw(); };
            box.querySelector('#v74exit').onclick = () => window.initChildren?.();
        }
        function drawStart() { pos = 0; score = 0; draw(); }
        draw();
    }
    window.nextChildrenQuiz = () => startQuiz('dhikr');
    window.startChildrenDuasV65 = () => startQuiz('duas');
    const AUDIO_API = '';
    const HADITH_API = 'https://api.hadith.to/v1/hadith';
    window.v74HadithAudio = function () { };
    window.findMosques = async function () {
        const st = document.getElementById('mosqueStatus'), list = document.getElementById('mosqueList');
        if (!st || !list)
            return;
        if (!window.isSecureContext || !navigator.geolocation) {
            st.textContent = 'يلزم HTTPS وتحديد الموقع في هذا الجهاز.';
            return;
        }
        st.textContent = '📍 جارٍ تحديد موقعك بدقة عالية…';
        list.innerHTML = '';
        let pos;
        try {
            pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 35000, maximumAge: 0 }));
        }
        catch (e) {
            st.innerHTML = '❌ تعذر الحصول على موقع GPS.<br><button type="button" class="primary" onclick="findMosques()">إعادة المحاولة</button>';
            return;
        }
        const lat = +pos.coords.latitude, lon = +pos.coords.longitude, acc = Math.round(pos.coords.accuracy || 0);
        setSelectedLocation(lat, lon, 'موقع الجهاز • دقة ' + acc + 'م', pos.coords.accuracy);
        updateLocationLabels();
        st.textContent = '📍 تم تحديد موقعك. جارٍ البحث الدقيق عن المساجد…';
        const endpoints = ['https://overpass.private.coffee/api/interpreter'];
        const radii = [2000, 5000, 10000];
        const seen = new Set(), all = [];
        const R = 6371;
        const dist = (a, b) => { const p = Math.PI / 180, dlat = (a - lat) * p, dlon = (b - lon) * p; const x = Math.sin(dlat / 2) ** 2 + Math.cos(lat * p) * Math.cos(a * p) * Math.sin(dlon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
        for (const radius of radii) {
            const q = `[out:json][timeout:30];(nwr[amenity=place_of_worship][religion=muslim](around:${radius},${lat},${lon});nwr[amenity=place_of_worship][name](around:${radius},${lat},${lon});nwr[building=mosque](around:${radius},${lat},${lon});nwr[place_of_worship=mosque](around:${radius},${lat},${lon}););out center tags;`;
            let success = false;
            for (const ep of endpoints) {
                try {
                    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
                    const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body: 'data=' + encodeURIComponent(q), cache: 'no-store', signal: ctl.signal });
                    clearTimeout(tm);
                    if (!r.ok)
                        continue;
                    const j = await r.json();
                    success = true;
                    (j.elements || []).forEach(e => { const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon; if (la == null || lo == null)
                        return; const t = e.tags || {}, name = t.name_ar || t['name:ar'] || t.name || 'مسجد'; const key = (+la).toFixed(5) + ',' + (+lo).toFixed(5); if (seen.has(key))
                        return; seen.add(key); all.push({ d: dist(+la, +lo), name, la: +la, lo: +lo, address: t['addr:street'] || t['addr:city'] || '' }); });
                    if (success)
                        break;
                }
                catch (e) {
                    console.warn('V74 Overpass', e);
                }
            }
            if (all.length >= 8)
                break;
        }
        all.sort((a, b) => a.d - b.d);
        if (all.length) {
            renderMosqueResults(all, st, list, all[all.length - 1]?.d * 1000 || 0);
            st.textContent = '📍 تم العثور على ' + all.length + ' مسجدًا، مرتبة من الأقرب إلى الأبعد.';
        }
        else {
            st.innerHTML = 'لم نجد مساجد مسجلة في الخرائط ضمن النطاق الحالي.<br><button type="button" class="primary" onclick="findMosques()">🔄 إعادة البحث</button>';
        }
    };
})();
