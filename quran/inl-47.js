
(function () {
    'use strict';
    const E = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const LS = { get(k, d) { try {
            const v = localStorage.getItem(k);
            return v == null ? d : v;
        }
        catch (e) {
            return d;
        } }, set(k, v) { try {
            localStorage.setItem(k, String(v));
        }
        catch (e) { } } };
    const J = (k, d) => { try {
        const v = JSON.parse(LS.get(k, 'null'));
        return v == null ? d : v;
    }
    catch (e) {
        return d;
    } };
    const $ = id => document.getElementById(id);
    const au = $('audio');
    const AR = '٠١٢٣٤٥٦٧٨٩';
    (function () {
        if (!au)
            return;
        let tick = 0;
        au.addEventListener('timeupdate', () => { const n = Date.now(); if (n - tick < 5000 || !au.src || au.paused)
            return; try {
            if (!currentReader)
                return;
            tick = n;
            LS.set('muslim-v101-last-listen', JSON.stringify({ id: currentReader.id || '', name: currentReader.name, surah: currentSurah, t: Math.floor(au.currentTime) }));
        }
        catch (e) { } });
        let favOnly = false, fullOnly = false;
        function resume() {
            const box = $('v101Resume');
            if (!box)
                return;
            const L = J('muslim-v101-last-listen', null);
            if (!L || !L.name) {
                box.innerHTML = '';
                return;
            }
            const sn = (typeof S !== 'undefined' && S[L.surah - 1]) || ('سورة ' + L.surah);
            const m = Math.floor((L.t || 0) / 60), s = (L.t || 0) % 60;
            box.innerHTML = `<div class="card v101ResumeCard"><div><small>🎧 تابع الاستماع</small><b>${E(L.name)} — ${E(sn)}</b><span class="mini"> عند ${m}:${String(s).padStart(2, '0')}</span></div><button type="button" class="primary" id="v101ResumeBtn">▶ متابعة</button></div>`;
            $('v101ResumeBtn').onclick = async () => {
                const i = RECITERS.findIndex(r => (L.id && r.id === L.id) || r.name === L.name);
                if (i < 0) {
                    alert('القارئ غير متاح الآن.');
                    return;
                }
                try {
                    await openReader(i);
                }
                catch (e) { }
                await playSurah(L.surah);
                const go = () => { au.removeEventListener('loadedmetadata', go); try {
                    if (L.t > 2)
                        au.currentTime = L.t;
                }
                catch (e) { } };
                if (au.readyState >= 1)
                    go();
                else
                    au.addEventListener('loadedmetadata', go);
            };
        }
        function tools() {
            const page = $('readers');
            if (!page)
                return;
            if (!$('v101Resume')) {
                const d = document.createElement('div');
                d.id = 'v101Resume';
                page.insertBefore(d, $('readerSearch'));
            }
            if (!$('v101RdrTools')) {
                const d = document.createElement('div');
                d.id = 'v101RdrTools';
                d.className = 'khChips';
                d.innerHTML = '<button type="button" data-f="fav"><svg class="idStar" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z"/></svg> المفضلة فقط</button><button type="button" data-f="full">📚 كاملة 114 سورة</button><span id="v101RdrCount" class="mini" style="align-self:center"></span>';
                $('readerFilters').insertAdjacentElement('afterend', d);
                d.addEventListener('click', e => { const b = e.target.closest('button[data-f]'); if (!b)
                    return; if (b.dataset.f === 'fav')
                    favOnly = !favOnly;
                else
                    fullOnly = !fullOnly; b.classList.toggle('primary', b.dataset.f === 'fav' ? favOnly : fullOnly); apply(); });
                new MutationObserver(() => { clearTimeout(tools._t); tools._t = setTimeout(apply, 30); }).observe($('readerList'), { childList: true });
            }
            resume();
            apply();
        }
        function apply() {
            const list = $('readerList');
            if (!list)
                return;
            let shown = 0, tot = 0;
            const okR = r => { if (!r) return true; if (favOnly && !isFavReader(r)) return false; if (fullOnly && !(r.surahList && r.surahList.length >= 114)) return false; return true; };
            if (Array.isArray(list.__items)) {
                tot = list.__items.length;
                list.__items.forEach(i => { if (okR(RECITERS[i])) shown++; });
                list.querySelectorAll('.reader[data-reciter-index]').forEach(c => { c.style.display = okR(RECITERS[+c.dataset.reciterIndex]) ? '' : 'none'; });
            } else {
                list.querySelectorAll('.reader[data-reciter-index]').forEach(c => {
                    tot++;
                    const ok = okR(RECITERS[+c.dataset.reciterIndex]);
                    c.style.display = ok ? '' : 'none';
                    if (ok) shown++;
                });
            }
            const n = $('v101RdrCount');
            if (n)
                n.textContent = tot ? `${shown} من ${tot}` : '';
        }
        let sleepT = null, sleepI = null, endAt = 0;
        function setSleep(min) {
            clearTimeout(sleepT);
            clearInterval(sleepI);
            const lab = $('v101SleepLab');
            if (lab)
                lab.textContent = '';
            if (!min)
                return;
            endAt = Date.now() + min * 60000;
            sleepI = setInterval(() => { const l = $('v101SleepLab'); if (l) {
                const r = Math.max(0, Math.round((endAt - Date.now()) / 1000));
                l.textContent = '⏱ ' + Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0');
            } }, 1000);
            sleepT = setTimeout(() => {
                clearInterval(sleepI);
                const v0 = au.volume;
                let k = 0;
                const f = setInterval(() => { k++; au.volume = Math.max(0, v0 * (1 - k / 20)); if (k >= 20) {
                    clearInterval(f);
                    au.pause();
                    au.volume = v0;
                    const l = $('v101SleepLab');
                    if (l)
                        l.textContent = 'تم الإيقاف';
                } }, 400);
            }, min * 60000);
        }
        function bar() {
            if (!$('readerProfile') || $('v101RdrBar'))
                return;
            const d = document.createElement('div');
            d.id = 'v101RdrBar';
            d.className = 'card v101RdrBar';
            d.innerHTML = `<div class="v101Row"><label>مؤقت النوم<select id="v101Sleep" class="field"><option value="0">بدون</option><option value="10">10 د</option><option value="15">15 د</option><option value="30">30 د</option><option value="45">45 د</option><option value="60">60 د</option><option value="90">90 د</option></select></label><span id="v101SleepLab" class="mini"></span></div><div class="v101Row"><button type="button" id="v101Mark">🔖 احفظ موضعي</button><button type="button" id="v101Share">↗ شارك التلاوة</button></div><div id="v101MarkMsg" class="mini"></div>`;
            $('readerProfile').insertAdjacentElement('afterend', d);
            try {
                au.defaultPlaybackRate = 1;
                au.playbackRate = 1;
            }
            catch (e) { }
            $('v101Sleep').onchange = e => setSleep(+e.target.value);
            $('v101Mark').onclick = () => { try {
                const r = (typeof currentReader !== 'undefined' && currentReader) || {};
                const o = { rid: r.id, name: r.name, surah: (typeof currentSurah !== 'undefined' ? currentSurah : 0), t: Math.floor(au.currentTime || 0), at: Date.now() };
                const a = J('muslim-v103-marks', []);
                a.unshift(o);
                LS.set('muslim-v103-marks', JSON.stringify(a.slice(0, 30)));
                $('v101MarkMsg').textContent = '✅ تم حفظ الموضع (' + Math.floor(o.t / 60) + ':' + String(o.t % 60).padStart(2, '0') + ') — تجده في «علاماتي» أسفل قائمة القراء';
            }
            catch (e) {
                $('v101MarkMsg').textContent = 'تعذّر الحفظ';
            } };
            $('v101Share').onclick = async () => { const r = (typeof currentReader !== 'undefined' && currentReader) || {}; const t = 'أستمع إلى ' + (typeof S !== 'undefined' && S[currentSurah - 1] || 'القرآن') + ' بصوت ' + (r.name || '') + ' على تطبيق مِحْرَابِي\n' + location.origin + location.pathname; try {
                if (navigator.share)
                    await navigator.share({ title: 'مِحْرَابِي', text: t });
                else {
                    await navigator.clipboard.writeText(t);
                    $('v101MarkMsg').textContent = '📋 تم نسخ الرابط';
                }
            }
            catch (e) { } };
        }
        window.v101ReadersInit = () => { tools(); bar(); };
    })();
    (function () {
        const K = { lat: 21.4225, lon: 39.8262 }, rad = Math.PI / 180;
        function calc(loc) {
            const p1 = loc.lat * rad, p2 = K.lat * rad, dl = (K.lon - loc.lon) * rad;
            const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
            const brg = (Math.atan2(y, x) / rad + 360) % 360;
            const d = 2 * 6371 * Math.asin(Math.sqrt(Math.sin((K.lat - loc.lat) * rad / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2));
            return { brg, d };
        }
        const dir = a => ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'][Math.round(a / 45) % 8];
        let lastVib = 0;
        function upd() {
            const page = $('qibla');
            if (!page || !page.classList.contains('active'))
                return;
            let box = $('v101QiblaInfo');
            if (!box) {
                box = document.createElement('div');
                box.id = 'v101QiblaInfo';
                box.className = 'card v101QiblaInfo';
                const ro = page.querySelector('.qiblaReadout');
                if (!ro)
                    return;
                ro.insertAdjacentElement('afterend', box);
                box.innerHTML = '<div id="v101QiblaTxt" class="mini">حدّد موقعك لعرض المسافة إلى الكعبة.</div><label class="stgChk" style="display:flex;margin-top:8px"><input type="checkbox" id="v101QVib"> اهتزاز خفيف عند مواجهة القبلة</label><div class="controls"><button type="button" id="v101QMap">🗺️ الكعبة على الخريطة</button><button type="button" id="v101QCopy">📋 نسخ إحداثياتي</button></div>';
                const vb = $('v101QVib');
                vb.checked = LS.get('muslim-v101-qvib', '1') === '1';
                vb.onchange = () => LS.set('muslim-v101-qvib', vb.checked ? '1' : '0');
                $('v101QMap').onclick = () => window.open('https://www.google.com/maps/search/?api=1&query=21.4225,39.8262', '_blank', 'noopener');
                $('v101QCopy').onclick = async () => { const l = getSelectedLocation(); if (!l) {
                    alert('حدّد موقعك أولًا.');
                    return;
                } try {
                    await navigator.clipboard.writeText(l.lat.toFixed(6) + ',' + l.lon.toFixed(6));
                    $('v101QCopy').textContent = '✅ تم النسخ';
                }
                catch (e) {
                    prompt('انسخ الإحداثيات:', l.lat.toFixed(6) + ',' + l.lon.toFixed(6));
                } setTimeout(() => { $('v101QCopy').textContent = '📋 نسخ إحداثياتي'; }, 1500); };
            }
            let l = null;
            try {
                l = getSelectedLocation();
            }
            catch (e) { }
            const t = $('v101QiblaTxt');
            if (!t)
                return;
            if (!l) {
                t.textContent = 'حدّد موقعك لعرض المسافة إلى الكعبة.';
                return;
            }
            const c = calc(l), dd = c.d < 10 ? c.d.toFixed(1) : Math.round(c.d).toLocaleString('en-US');
            const f = s => LS.get('muslim-digit-mode', 'arabic') === 'arabic' ? String(s).replace(/[0-9]/g, x => AR[+x]) : String(s);
            t.innerHTML = `📏 المسافة إلى الكعبة: <b>${f(dd)} كم</b><br>🧭 زاوية القبلة: <b>${f(Math.round(c.brg))}°</b> من الشمال (${dir(c.brg)})<br>📍 موقعك: ${f(l.lat.toFixed(4))}، ${f(l.lon.toFixed(4))}`;
            try {
                if ($('v101QVib').checked && typeof qiblaHeading === 'number' && qiblaHeading != null && qiblaBearing != null) {
                    let dl = Math.abs(((qiblaBearing - qiblaHeading + 540) % 360) - 180);
                    if (dl < 3 && Date.now() - lastVib > 6000 && navigator.vibrate) {
                        lastVib = Date.now();
                        navigator.vibrate([40, 40, 40]);
                    }
                }
            }
            catch (e) { }
        }
        setInterval(upd, 1500);
        window.v101QiblaInit = upd;
    })();
    (function () {
        const K = 'muslim-v101-saved-mosques';
        const get = () => J(K, []);
        function dist(a, b) { const r = Math.PI / 180; return 2 * 6371 * Math.asin(Math.sqrt(Math.sin((b.la - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.la * r) * Math.sin((b.lo - a.lon) * r / 2) ** 2)); }
        function saved() {
            const page = $('mosques');
            if (!page)
                return;
            let box = $('v101SavedMosques');
            const list = get();
            if (!box) {
                box = document.createElement('div');
                box.id = 'v101SavedMosques';
                $('mosqueList').insertAdjacentElement('beforebegin', box);
            }
            let loc = null;
            try {
                loc = getSelectedLocation();
            }
            catch (e) { }
            box.innerHTML = list.length ? `<div class="card"><h3>📌 أماكني المحفوظة</h3>${list.map((m, i) => `<div class="mosqueItem"><div><b>${E(m.name)}</b>${loc ? `<div class="mini">${dist(loc, m) < 1 ? Math.round(dist(loc, m) * 1000) + ' متر' : dist(loc, m).toFixed(1) + ' كم'}</div>` : ''}</div><div><button type="button" data-nav="${i}">الاتجاهات</button> <button type="button" data-del="${i}">✕</button></div></div>`).join('')}</div>` : '';
            box.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { const m = list[+b.dataset.nav]; window.open(`https://www.google.com/maps/dir/?api=1&destination=${m.la},${m.lo}`, '_blank', 'noopener'); });
            box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const l = get(); l.splice(+b.dataset.del, 1); LS.set(K, JSON.stringify(l)); saved(); });
        }
        function decorate() {
            const list = $('mosqueList');
            if (!list)
                return;
            list.querySelectorAll('.mosqueItem:not([data-v101])').forEach(it => {
                it.dataset.v101 = '1';
                const btn = it.querySelector('button[onclick*="destination="]');
                if (!btn)
                    return;
                const m = /destination=(-?[\d.]+),(-?[\d.]+)/.exec(btn.getAttribute('onclick'));
                if (!m)
                    return;
                const name = (it.querySelector('b') || {}).textContent || 'مسجد';
                const s = document.createElement('button');
                s.type = 'button';
                s.textContent = '⭐ حفظ';
                s.style.marginInlineStart = '6px';
                s.onclick = () => { const l = get(); if (!l.some(x => Math.abs(x.la - +m[1]) < 1e-5 && Math.abs(x.lo - +m[2]) < 1e-5)) {
                    l.push({ name: name.replace(/^[^\p{L}]+/u, ''), la: +m[1], lo: +m[2] });
                    LS.set(K, JSON.stringify(l));
                } s.textContent = '✅ محفوظ'; saved(); };
                btn.insertAdjacentElement('afterend', s);
            });
        }
        window.v101MosquesInit = () => { saved(); const l = $('mosqueList'); if (l && !l.__o) {
            l.__o = 1;
            new MutationObserver(() => { clearTimeout(decorate._t); decorate._t = setTimeout(decorate, 40); }).observe(l, { childList: true });
        } decorate(); };
    })();
    (function () {
        const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
        const K = 'muslim-v101-daily-done', KC = 'muslim-v101-daily-custom';
        const done = () => { const o = J(K, {}); return o[today()] || []; };
        function setDone(t, on) { const o = J(K, {}); const a = new Set(o[today()] || []); on ? a.add(t) : a.delete(t); const keys = Object.keys(o).slice(-30); const n = {}; keys.forEach(k => n[k] = o[k]); n[today()] = [...a]; LS.set(K, JSON.stringify(n)); }
        function streak() { const o = J(K, {}); let n = 0; const d = new Date(); if (!(o[today()] || []).length)
            d.setDate(d.getDate() - 1); for (;; d.setDate(d.getDate() - 1)) {
            const k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
            if ((o[k] || []).length)
                n++;
            else
                break;
        } return n; }
        function decorate() {
            const list = $('dailyList');
            if (!list)
                return;
            const dn = done();
            list.querySelectorAll('.dailyCard:not([data-v101])').forEach(c => {
                c.dataset.v101 = '1';
                const title = ((c.querySelector('h3') || {}).textContent || '').trim();
                if (!title)
                    return;
                const l = document.createElement('label');
                l.className = 'stgChk v101Done';
                l.innerHTML = `<input type="checkbox" ${dn.includes(title) ? 'checked' : ''}> تم اليوم`;
                l.querySelector('input').onchange = e => { setDone(title, e.target.checked); bar(); };
                c.appendChild(l);
            });
            bar();
        }
        function custom() {
            const list = $('dailyList');
            if (!list)
                return;
            let box = $('v101Custom');
            if (!box) {
                box = document.createElement('div');
                box.id = 'v101Custom';
                box.className = 'card';
                list.insertAdjacentElement('afterend', box);
            }
            const c = J(KC, []), dn = done();
            box.innerHTML = `<h3>➕ أعمالي الخاصة</h3>${c.map((t, i) => `<div class="mosqueItem"><label class="stgChk"><input type="checkbox" data-c="${i}" ${dn.includes('•' + t) ? 'checked' : ''}> ${E(t)}</label><button type="button" data-d="${i}">✕</button></div>`).join('') || '<p class="mini">أضف ورد الصيام أو الصدقة أو أي عمل تريد المداومة عليه.</p>'}<div class="khInline"><input id="v101CustomIn" class="field" placeholder="مثال: ركعتا الضحى"><button type="button" class="primary" id="v101CustomAdd">إضافة</button></div>`;
            $('v101CustomAdd').onclick = () => { const v = $('v101CustomIn').value.trim(); if (!v)
                return; const a = J(KC, []); a.push(v.slice(0, 80)); LS.set(KC, JSON.stringify(a)); custom(); bar(); };
            box.querySelectorAll('[data-c]').forEach(i => i.onchange = () => { setDone('•' + c[+i.dataset.c], i.checked); bar(); });
            box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const a = J(KC, []); a.splice(+b.dataset.d, 1); LS.set(KC, JSON.stringify(a)); custom(); bar(); });
        }
        function bar() {
            const list = $('dailyList');
            if (!list)
                return;
            let b = $('v101DailyBar');
            if (!b) {
                b = document.createElement('div');
                b.id = 'v101DailyBar';
                b.className = 'card';
                list.insertAdjacentElement('beforebegin', b);
            }
            const total = list.querySelectorAll('.dailyCard').length + J(KC, []).length, d = done().length;
            const f = s => LS.get('muslim-digit-mode', 'arabic') === 'arabic' ? String(s).replace(/[0-9]/g, x => AR[+x]) : String(s);
            b.innerHTML = `<div class="khStats" style="grid-template-columns:repeat(3,1fr)"><div><b>${f(d)}</b><small>أنجزت اليوم</small></div><div><b>${f(Math.max(0, total))}</b><small>أعمال اليوم</small></div><div><b>${f(streak())}</b><small>أيام متتالية 🔥</small></div></div><div class="khBar"><i style="width:${total ? Math.min(100, Math.round(d / total * 100)) : 0}%"></i></div>`;
        }
        window.v101DailyInit = () => { const l = $('dailyList'); if (!l)
            return; if (!l.__o) {
            l.__o = 1;
            new MutationObserver(() => { clearTimeout(decorate._t); decorate._t = setTimeout(decorate, 40); }).observe(l, { childList: true });
        } decorate(); custom(); };
    })();
    (function () {
        const o = window.openSurahDetail;
        if (typeof o === 'function') {
            window.openSurahDetail = function (n) { LS.set('muslim-v101-last-surah', n); return o.apply(this, arguments); };
        }
        window.v101QuranInit = function () {
            const page = $('quran');
            if (!page || $('v101QuranTools'))
                return;
            const d = document.createElement('div');
            d.id = 'v101QuranTools';
            d.className = 'card';
            const last = +LS.get('muslim-v101-last-surah', 0);
            const sn = n => (typeof S !== 'undefined' && S[n - 1]) || ('سورة ' + n);
            d.innerHTML = `${last ? `<div class="v101ResumeCard"><div><small>📖 تابع القراءة</small><b>${sn(last)}</b></div><button type="button" class="primary" id="v101QRes">متابعة</button></div>` : ''}<div class="khInline" style="margin-top:8px"><input id="v101QGo" class="field" type="number" min="1" max="114" placeholder="رقم السورة (1–114)"><button type="button" id="v101QGoBtn">انتقال</button></div><details style="margin-top:8px"><summary class="mini">⚡ الانتقال إلى بداية جزء</summary><div class="khChips" id="v101Juz"></div></details>`;
            page.insertBefore(d, $('qsearch'));
            const r = $('v101QRes');
            if (r)
                r.onclick = () => openSurahDetail(last);
            $('v101QGoBtn').onclick = () => { const n = +$('v101QGo').value; if (n >= 1 && n <= 114)
                openSurahDetail(n); };
            const J30 = window.V101_JUZ || [];
            $('v101Juz').innerHTML = J30.map((j, i) => `<button type="button" data-s="${j[0]}">الجزء ${i + 1}</button>`).join('');
            $('v101Juz').onclick = e => { const b = e.target.closest('[data-s]'); if (b)
                openSurahDetail(+b.dataset.s); };
        };
    })();
    const ps = window.show;
    window.show = function (id) {
        const r = ps.apply(this, arguments);
        const run = f => setTimeout(() => { try {
            f();
        }
        catch (e) {
            console.warn(e);
        } }, 0);
        if (id === 'readers' || id === 'readerDetail')
            run(window.v101ReadersInit);
        else if (id === 'qibla')
            run(window.v101QiblaInit);
        else if (id === 'mosques')
            run(window.v101MosquesInit);
        else if (id === 'daily')
            run(window.v101DailyInit);
        else if (id === 'quran')
            run(window.v101QuranInit);
        return r;
    };
})();
