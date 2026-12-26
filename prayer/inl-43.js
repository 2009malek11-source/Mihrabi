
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
    const REC = () => (window.V100_REC && V100_REC.list) || [];
    const sName = n => (typeof S !== 'undefined' && S[n - 1]) || ('سورة ' + n);
    const pad = (n, w) => String(n).padStart(w, '0');
    let Q = null, qa = null, tok = 0, sleepT = null, fadeT = null, wake = null, dimEl = null;
    function ensureBar() {
        let b = document.getElementById('v100Q');
        if (b)
            return b;
        b = document.createElement('div');
        b.id = 'v100Q';
        b.className = 'v100Q';
        b.style.display = 'none';
        b.innerHTML = '<div class="qInfo"><b id="qTitle">—</b><span id="qText">—</span><small id="qPos"></small><div class="qProg"><i id="qProgI"></i></div></div><div class="qBtns"><button type="button" id="qPrev" aria-label="السابق">⏮</button><button type="button" id="qPlay" aria-label="إيقاف مؤقت">⏸</button><button type="button" id="qNext" aria-label="التالي">⏭</button><button type="button" id="qStop" aria-label="إنهاء">✕</button></div>';
        document.body.appendChild(b);
        b.querySelector('#qPrev').onclick = () => go(Q ? Q.i - 1 : 0);
        b.querySelector('#qNext').onclick = () => go(Q ? Q.i + 1 : 0);
        b.querySelector('#qPlay').onclick = () => { if (!qa)
            return; if (qa.paused) {
            Q && (Q.userPaused = false);
            qa.play().catch(() => { });
        }
        else {
            Q && (Q.userPaused = true);
            qa.pause();
        } };
        b.querySelector('#qStop').onclick = () => stopQ();
        return b;
    }
    function speed() { return 1; }
    function gap() { const v = parseFloat(LS.get('muslim-v100-gap', '1')); return v >= 0 && v <= 10 ? v * 1000 : 1000; }
    function pauseOthers() {
        try {
            window.stopAdhkarAudio && stopAdhkarAudio();
        }
        catch (e) { }
        try {
            window.stopAyahRepeat && stopAyahRepeat(true);
        }
        catch (e) { }
        try {
            const a = document.getElementById('audio');
            if (a && !a.paused)
                a.pause();
        }
        catch (e) { }
        document.querySelectorAll('audio').forEach(a => { try {
            if (a !== qa && !a.paused)
                a.pause();
        }
        catch (e) { } });
    }
    function ui(note) {
        const b = ensureBar();
        if (!Q) {
            b.style.display = 'none';
            return;
        }
        b.style.display = 'flex';
        b.querySelector('#qTitle').textContent = Q.title || 'تشغيل متتالٍ';
        const t = Q.tracks[Q.i] || {};
        b.querySelector('#qText').textContent = note || (t.text || t.label || '').slice(0, 90);
        b.querySelector('#qPos').textContent = `${Q.i + 1} / ${Q.tracks.length}`;
        b.querySelector('#qPlay').textContent = qa && !qa.paused ? '⏸' : '▶';
        const pi = b.querySelector('#qProgI');
        if (pi)
            pi.style.width = (Q.tracks.length ? ((Q.i + 1) / Q.tracks.length * 100) : 0) + '%';
        try {
            if ('mediaSession' in navigator) {
                navigator.mediaSession.metadata = new MediaMetadata({ title: (t.text || t.label || '').slice(0, 80), artist: Q.title || 'مِحْرَابِي', album: 'مِحْرَابِي' });
            }
        }
        catch (e) { }
    }
    const CHUNK = 12;
    function buildUnits(tracks) {
        const units = [], unitOf = [];
        let cur = null;
        tracks.forEach((t, i) => {
            if (t.join) {
                if (!cur || cur.items.length >= CHUNK) {
                    cur = { join: true, items: [] };
                    units.push(cur);
                }
                cur.items.push(i);
            }
            else {
                cur = null;
                units.push({ join: false, items: [i] });
            }
            unitOf[i] = units.length - 1;
        });
        return { units, unitOf };
    }
    function getComp(u) {
        const un = Q.units[u];
        if (!un)
            return null;
        if (!Q.cache[u]) {
            const items = un.items.map(i => { const t = Q.tracks[i]; return { urls: t.urls, gap: t.gap != null ? t.gap : gap() }; });
            Q.cache[u] = V101C.compose(items, {});
            Q.cache[u].catch(() => { });
        }
        return Q.cache[u];
    }
    function dropOld(u) {
        if (!Q)
            return;
        Object.keys(Q.cache).forEach(k => { k = +k; if (k !== u && k !== u + 1) {
            const p = Q.cache[k];
            delete Q.cache[k];
            p && p.then(c => c && c.revoke && c.revoke()).catch(() => { });
        } });
    }
    function srcFor(t, u) {
        return V101C.playableSrc(t.urls).then(x => x || t.urls[u]);
    }
    function go(i) {
        if (!Q)
            return;
        if (i < 0)
            i = 0;
        if (i >= Q.tracks.length) {
            if (Q.loop) {
                go(0);
            }
            else if (Q.times > 1 && (Q.round = (Q.round || 1) + 1) <= Q.times) {
                go(0);
            }
            else
                finish();
            return;
        }
        const my = ++tok;
        Q.i = i;
        const ui_ = Q.unitOf[i], un = Q.units[ui_];
        if (!qa) {
            qa = V101C.reset();
            wireAudio();
        }
        qa.volume = Q.vol == null ? 1 : Q.vol;
        if (un.join && !un.failed) {
            if (Q.curUnit === ui_ && Q.comp) {
                const sg = Q.comp.segs[Q.unitPos(i)];
                qa.currentTime = sg.start + 0.001;
                qa.play().catch(() => { });
                ui();
                return;
            }
            ui('⏳ تجهيز المقاطع…');
            getComp(ui_).then(comp => {
                if (my !== tok || !Q)
                    return;
                Q.curUnit = ui_;
                Q.comp = comp;
                qa.src = comp.url;
                qa.playbackRate = speed();
                const start = comp.segs[Q.unitPos(i)].start;
                const seek = () => { qa.removeEventListener('loadedmetadata', seek); try {
                    if (start > 0.01)
                        qa.currentTime = start;
                }
                catch (e) { } };
                qa.addEventListener('loadedmetadata', seek);
                const p = qa.play();
                if (p && p.catch)
                    p.catch(() => { ui(); });
                dropOld(ui_);
                if (Q.units[ui_ + 1] && Q.units[ui_ + 1].join)
                    getComp(ui_ + 1);
                ui();
            }).catch(e => { console.warn('compose fail', e); if (my !== tok || !Q)
                return; un.failed = true; go(i); });
            return;
        }
        Q.curUnit = -1;
        Q.comp = null;
        const t = Q.tracks[i];
        let u = 0;
        const set = () => { srcFor(t, u).then(src => { if (my !== tok || !Q)
            return; qa.src = src; qa.playbackRate = speed(); const p = qa.play(); if (p && p.catch)
            p.catch(() => { }); }); };
        Q.onerr = () => { if (my !== tok)
            return; if (u < t.urls.length - 1) {
            u++;
            set();
        }
        else
            go(i + 1); };
        ui();
        set();
        const nu = Q.units[ui_ + 1];
        if (nu && nu.join)
            getComp(ui_ + 1);
    }
    function wireAudio() {
        qa.onended = () => {
            if (!Q)
                return;
            const my = tok;
            if (Q.comp) {
                const un = Q.units[Q.curUnit];
                go(un.items[un.items.length - 1] + 1);
                return;
            }
            const t = Q.tracks[Q.i] || {};
            setTimeout(() => { if (my === tok)
                go(Q.i + 1); }, t.gap != null ? t.gap : gap());
        };
        qa.onerror = () => { if (Q && Q.onerr && !Q.comp)
            Q.onerr(); };
        qa.onplay = qa.onpause = () => { if (Q)
            ui(); };
        qa.onpause = () => {
            if (!Q)
                return;
            ui();
            if (LS.get('muslim-v101-bgkeep', '1') === '1' && !Q.userPaused && !qa.ended && Date.now() - (window.__v101Hide || 0) < 2500) {
                setTimeout(() => { if (Q && !Q.userPaused)
                    qa.play().catch(() => { }); }, 250);
            }
        };
        qa.ontimeupdate = () => {
            if (!Q || !Q.comp)
                return;
            const t = qa.currentTime, segs = Q.comp.segs, un = Q.units[Q.curUnit];
            let k = 0;
            for (let j = segs.length - 1; j >= 0; j--) {
                if (t >= segs[j].start - 0.02) {
                    k = j;
                    break;
                }
            }
            const idx = un.items[k];
            if (idx !== Q.i) {
                Q.i = idx;
                ui();
            }
        };
    }
    function finish() { stopQ(true); }
    function stopQ() {
        tok++;
        clearTimeout(sleepT);
        clearInterval(fadeT);
        if (Q) {
            Object.values(Q.cache || {}).forEach(p => p && p.then(c => c && c.revoke && c.revoke()).catch(() => { }));
        }
        if (qa) {
            try {
                V101C.reset();
            }
            catch (e) { }
            qa = null;
        }
        Q = null;
        ui();
        releaseWake();
        hideDim();
        try {
            if ('mediaSession' in navigator)
                navigator.mediaSession.playbackState = 'none';
        }
        catch (e) { }
    }
    async function acquireWake() { try {
        if (LS.get('muslim-v100-wake', '0') === '1' && navigator.wakeLock) {
            wake = await navigator.wakeLock.request('screen');
        }
    }
    catch (e) { } }
    function releaseWake() { try {
        wake && wake.release();
    }
    catch (e) { } wake = null; }
    window.v100PlayQueue = function (tracks, opt) {
        opt = opt || {};
        tracks = (tracks || []).filter(t => t && t.urls && t.urls.length);
        if (!tracks.length) {
            alert('لا توجد مقاطع صوتية متاحة الآن.');
            return;
        }
        stopQ();
        pauseOthers();
        const bu = buildUnits(tracks);
        Q = { tracks, i: 0, title: opt.title || '', vol: (function () { const v = parseFloat(LS.get('muslim-v101-vol', '1')); return v > 0 && v <= 1 ? v : 1; })(), loop: !!opt.loop, times: +opt.times || 1, round: 1, units: bu.units, unitOf: bu.unitOf, cache: {}, curUnit: -1, comp: null, userPaused: false };
        Q.unitPos = i => Q.units[Q.unitOf[i]].items.indexOf(i);
        ensureBar();
        const mins = opt.minutes != null ? opt.minutes : 0;
        if (mins > 0) {
            sleepT = setTimeout(() => {
                let v = 1;
                clearInterval(fadeT);
                const base = Q.vol, fs = Math.max(2, parseFloat(LS.get('muslim-v101-fade', '7')) || 7);
                v = 1;
                fadeT = setInterval(() => { v -= 0.1; if (!Q || v <= 0) {
                    stopQ();
                    return;
                } Q.vol = base * v; try {
                    qa.volume = Q.vol;
                }
                catch (e) { } }, fs * 100);
            }, mins * 60000);
        }
        acquireWake();
        try {
            if ('mediaSession' in navigator) {
                navigator.mediaSession.setActionHandler('nexttrack', () => go(Q ? Q.i + 1 : 0));
                navigator.mediaSession.setActionHandler('previoustrack', () => go(Q ? Q.i - 1 : 0));
                navigator.mediaSession.setActionHandler('play', () => { if (Q) {
                    Q.userPaused = false;
                } qa && qa.play(); });
                navigator.mediaSession.setActionHandler('pause', () => { if (Q) {
                    Q.userPaused = true;
                } qa && qa.pause(); });
            }
        }
        catch (e) { }
        go(0);
        if (opt.dim)
            showDim();
    };
    window.v100StopQueue = stopQ;
    function showDim() {
        hideDim();
        dimEl = document.createElement('div');
        dimEl.className = 'v100Dim';
        dimEl.innerHTML = '<div>' + (LS.get('muslim-v101-dimclock', '1') === '1' ? '<div class="dClock" id="dClock"></div>' : '') + '<div class="dHint">اضغط على الشاشة لإظهار التطبيق<br>الصوت مستمر</div></div>';
        dimEl.onclick = hideDim;
        document.body.appendChild(dimEl);
        const tick = () => { const c = document.getElementById('dClock'); if (c)
            c.textContent = new Date().toLocaleTimeString('ar-LY', { hour: '2-digit', minute: '2-digit' }); };
        tick();
        dimEl._t = setInterval(tick, 20000);
    }
    function hideDim() { if (dimEl) {
        clearInterval(dimEl._t);
        dimEl.remove();
        dimEl = null;
    } }
    function ayahTracks(recIdx, surah, from, to, label) {
        const R = REC()[recIdx] || REC()[0];
        if (!R)
            return [];
        const out = [];
        for (let a = from; a <= to; a++) {
            out.push({ label: label || sName(surah), text: `${label || sName(surah)} — آية ${a}`, urls: V100_REC.urlsFor(R, surah, a), gap: a === to ? 900 : 150, join: true });
        }
        return out;
    }
    const MODES = [
        { id: 'sleep', icon: '🌙', name: 'وضع النوم', desc: 'أذكار النوم، ثم آية الكرسي وخواتيم البقرة والمعوذات وسورتا السجدة والملك.', adhkar: 'نوم', quran: [[2, 255, 255, 'آية الكرسي'], [2, 285, 286, 'خواتيم سورة البقرة'], [112, 1, 4], [113, 1, 5], [114, 1, 6], [32, 1, 30], [67, 1, 30]], dim: true, timer: true },
        { id: 'morning', icon: '🌅', name: 'وضع الصباح', desc: 'أذكار الصباح متتالية ثم الإخلاص والمعوذتان.', adhkar: 'صباح', quran: [[112, 1, 4], [113, 1, 5], [114, 1, 6]] },
        { id: 'evening', icon: '🌇', name: 'وضع المساء', desc: 'أذكار المساء متتالية ثم الإخلاص والمعوذتان.', adhkar: 'مساء', quran: [[112, 1, 4], [113, 1, 5], [114, 1, 6]] },
        { id: 'wake', icon: '☀️', name: 'وضع الاستيقاظ', desc: 'أذكار الاستيقاظ من النوم.', adhkar: 'استيقاظ' },
        { id: 'after', icon: '⏰', name: 'بعد الصلاة', desc: 'أذكار ما بعد الصلاة، وآية الكرسي والمعوذات.', adhkar: 'بعد الصلاة', quran: [[2, 255, 255, 'آية الكرسي'], [112, 1, 4], [113, 1, 5], [114, 1, 6]] },
        { id: 'travel', icon: '🧳', name: 'وضع السفر', desc: 'أدعية السفر والركوب.', adhkar: 'سفر' },
        { id: 'ruqyah', icon: '🤍', name: 'وضع الرقية', desc: 'الفاتحة وآية الكرسي وآيات الرقية والمعوذات بصوت القارئ الذي تختاره.', quran: [[1, 1, 7, 'الفاتحة'], [2, 255, 255, 'آية الكرسي'], [2, 285, 286, 'خواتيم البقرة'], [7, 117, 122, 'الأعراف'], [10, 81, 82, 'يونس'], [20, 68, 70, 'طه'], [112, 1, 4], [113, 1, 5], [114, 1, 6]], timer: true },
        { id: 'friday', icon: '📅', name: 'وضع الجمعة', desc: 'سورة الكهف كاملة بصوت القارئ الذي تختاره.', quran: [[18, 1, 110, 'سورة الكهف']] },
        { id: 'baqarah', icon: '🏠', name: 'وضع سورة البقرة', desc: 'سورة البقرة كاملة للبيت بصوت القارئ.', quran: [[2, 1, 286, 'سورة البقرة']], timer: true },
        { id: 'mulk', icon: '🌠', name: 'وضع السجدة والملك', desc: 'سورتا السجدة والملك بصوت القارئ.', quran: [[32, 1, 30], [67, 1, 30]], dim: true, timer: true },
        { id: 'protect', icon: '🛡️', name: 'وضع التحصين', desc: 'آية الكرسي ثم الإخلاص والمعوذتان ثلاث مرات.', quran: [[2, 255, 255, 'آية الكرسي'], [112, 1, 4], [113, 1, 5], [114, 1, 6], [112, 1, 4], [113, 1, 5], [114, 1, 6], [112, 1, 4], [113, 1, 5], [114, 1, 6]] },
        { id: 'istighfar', icon: '💧', name: 'وضع الاستغفار', desc: 'أذكار الاستغفار والتوبة متتالية.', adhkar: 'استغفار', timer: true },
        { id: 'home', icon: '🚪', name: 'وضع المنزل', desc: 'أذكار دخول المنزل والخروج منه.', adhkar: 'منزل' },
        { id: 'mosque', icon: '🕌', name: 'وضع المسجد', desc: 'أذكار الذهاب إلى المسجد ودخوله والخروج منه.', adhkar: 'مسجد' },
        { id: 'yasin', icon: '📖', name: 'وضع سورة يس', desc: 'سورة يس كاملة بصوت القارئ الذي تختاره.', quran: [[36, 1, 83, 'سورة يس']], timer: true },
        { id: 'rahman', icon: '🌿', name: 'وضع سورة الرحمن', desc: 'سورة الرحمن كاملة بصوت القارئ.', quran: [[55, 1, 78, 'سورة الرحمن']], timer: true },
        { id: 'waqiah', icon: '⛰️', name: 'وضع سورة الواقعة', desc: 'سورة الواقعة كاملة بصوت القارئ.', quran: [[56, 1, 96, 'سورة الواقعة']], timer: true },
        { id: 'sajda', icon: '🕋', name: 'وضع سورة السجدة', desc: 'سورة السجدة كاملة بصوت القارئ.', quran: [[32, 1, 30, 'سورة السجدة']], timer: true },
        { id: 'maryam', icon: '🌸', name: 'وضع سورة مريم', desc: 'سورة مريم كاملة بصوت القارئ.', quran: [[19, 1, 98, 'سورة مريم']], timer: true },
        { id: 'yusuf', icon: '🧾', name: 'وضع سورة يوسف', desc: 'سورة يوسف كاملة بصوت القارئ.', quran: [[12, 1, 111, 'سورة يوسف']], timer: true },
        { id: 'short', icon: '🧒', name: 'وضع قصار السور', desc: 'من الفيل إلى الناس: سور قصيرة تناسب الحفظ والأطفال.', quran: [[105, 1, 5],[106, 1, 4],[107, 1, 7],[108, 1, 3],[109, 1, 6],[110, 1, 3],[111, 1, 5],[112, 1, 4],[113, 1, 5],[114, 1, 6]], timer: true },
        { id: 'amma', icon: '🔰', name: 'وضع جزء عمّ', desc: 'من النبأ إلى الناس بصوت القارئ الذي تختاره.', quran: [[78, 1, 40],[79, 1, 46],[80, 1, 42],[81, 1, 29],[82, 1, 19],[83, 1, 36],[84, 1, 25],[85, 1, 22],[86, 1, 17],[87, 1, 19],[88, 1, 26],[89, 1, 30],[90, 1, 20],[91, 1, 15],[92, 1, 21],[93, 1, 11],[94, 1, 8],[95, 1, 8],[96, 1, 19],[97, 1, 5],[98, 1, 8],[99, 1, 8],[100, 1, 11],[101, 1, 11],[102, 1, 8],[103, 1, 3],[104, 1, 9],[105, 1, 5],[106, 1, 4],[107, 1, 7],[108, 1, 3],[109, 1, 6],[110, 1, 3],[111, 1, 5],[112, 1, 4],[113, 1, 5],[114, 1, 6]], timer: true },
    ];
    function recSelectHTML(id) { return `<select id="${id}" class="field">${REC().map((x, i) => `<option value="${i}">${E(x[0])}</option>`).join('')}</select>`; }
    window.initModes = function () {
        const root = document.getElementById('modesRoot');
        if (!root)
            return;
        const defRec = LS.get('muslim-v100-mode-rec', '0');
        const defMin = LS.get('muslim-v100-sleep-min', '30');
        root.innerHTML = `<div class="card modesTop"><label class="mini">القارئ للآيات والسور</label>${recSelectHTML('modeRec')}<label class="mini">مؤقت الإيقاف التلقائي</label><select id="modeTimer" class="field">${[0, 5, 10, 15, 20, 30, 45, 60, 90, 120].map(m => `<option value="${m}">${m ? m + ' دقيقة' : 'بدون مؤقت'}</option>`).join('')}</select><p class="mini">اختر وضعًا وسيُشغّل التطبيق كل ما فيه تلقائيًا ومتتاليًا. الأذكار الصوتية تحتاج اتصالًا بالإنترنت، أما الآيات فتُحمَّل مباشرة.</p></div>` +
            `<div class="modesGrid">${MODES.map(m => `<div class="modeCard"><div class="mIco">${m.icon}</div><div class="mBody"><b>${m.name}</b><p>${m.desc}</p><button type="button" class="primary" data-mode="${m.id}">▶ تشغيل</button></div></div>`).join('')}</div>` +
            `<label class="stgRow stgSw modeDimRow"><div><b>تعتيم الشاشة في وضع النوم</b><small>تظهر شاشة سوداء بالساعة والصوت مستمر</small></div><input type="checkbox" id="modeDim" ${LS.get('muslim-v101-dim', '1') === '1' ? 'checked' : ''}></label>` + v105ModesExtra();
        const r = document.getElementById('modeRec');
        r.value = defRec;
        r.onchange = () => LS.set('muslim-v100-mode-rec', r.value);
        const t = document.getElementById('modeTimer');
        t.value = defMin;
        (function () {
            const grid = root.querySelector('.modesGrid');
            if (!grid || root.querySelector('#modeSearch'))
                return;
            const w = document.createElement('div');
            w.className = 'card';
            w.innerHTML = '<input id="modeSearch" class="field" type="search" placeholder="🔍 ابحث عن وضع… (نوم، يس، الكهف، جزء عم)" autocomplete="off"><div class="mini" id="modeFound"></div>';
            grid.parentNode.insertBefore(w, grid);
            const nm = x => (window.v120F ? v120F.norm(x) : String(x).toLowerCase());
            w.querySelector('input').addEventListener('input', function () {
                const q = nm(this.value).trim(), qs = q ? q.split(/\s+/) : [];
                let n = 0;
                grid.querySelectorAll('.modeCard').forEach(c => { const t = nm(c.textContent); const ok = !qs.length || qs.every(k => t.indexOf(k) >= 0) || (window.v120F && v120F.score(v120F.toks(q), [c.textContent]) > 0); c.style.display = ok ? '' : 'none'; if (ok)
                    n++; });
                w.querySelector('#modeFound').textContent = q ? n + ' وضع' : '';
            });
        })();
        root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => runMode(b.dataset.mode, b));
        root.querySelectorAll('[data-lastmode]').forEach(b => b.onclick = () => runMode(b.dataset.lastmode, b));
        root.querySelectorAll('[data-custom-run]').forEach(b => b.onclick = () => runCustom(b));
    };
    const CB_ADK = [['صباح', '🌅 أذكار الصباح'], ['مساء', '🌇 أذكار المساء'], ['نوم', '🌙 أذكار النوم'], ['استيقاظ', '☀️ الاستيقاظ'], ['بعد الصلاة', '🕌 بعد الصلاة'], ['سفر', '🧳 السفر'], ['استغفار', '🤍 الاستغفار'], ['منزل', '🏠 المنزل'], ['مسجد', '🕌 المسجد']];
    const CB_Q = [['الفاتحة', [[1, 1, 7, 'الفاتحة']]], ['آية الكرسي', [[2, 255, 255, 'آية الكرسي']]], ['خواتيم البقرة', [[2, 285, 286, 'خواتيم سورة البقرة']]], ['الإخلاص والمعوذتان', [[112, 1, 4], [113, 1, 5], [114, 1, 6]]], ['سورة السجدة', [[32, 1, 30]]], ['سورة يس', [[36, 1, 83]]], ['سورة الرحمن', [[55, 1, 78]]], ['سورة الواقعة', [[56, 1, 96]]], ['سورة الملك', [[67, 1, 30]]], ['سورة الكهف', [[18, 1, 110, 'سورة الكهف']]], ['سورة البقرة', [[2, 1, 286, 'سورة البقرة']]]];
    function v105ModesExtra() {
        let saved = [];
        try {
            saved = JSON.parse(LS.get('muslim-v105-cb', '[]')) || [];
        }
        catch (e) { }
        const last = MODES.find(x => x.id === LS.get('muslim-v105-lastmode', ''));
        const gapV = LS.get('muslim-v100-gap', '1'), vol = LS.get('muslim-v101-vol', '1');
        let h = `<div class="card"><label class="mini">مستوى الصوت</label><input type="range" id="modeVol" min="0.2" max="1" step="0.05" value="${E(vol)}" style="width:100%" oninput="try{localStorage.setItem('muslim-v101-vol',this.value)}catch(e){}"><label class="mini">الفجوة بين المقاطع</label><select id="modeGap" class="field" onchange="try{localStorage.setItem('muslim-v100-gap',this.value)}catch(e){}">${[0, 1, 2, 3, 5].map(g => `<option value="${g}" ${String(g) === gapV ? 'selected' : ''}>${g ? g + ' ثانية' : 'بدون فجوة'}</option>`).join('')}</select></div>`;
        h += `<label class="stgRow stgSw modeDimRow"><div><b>إعادة الوضع بلا توقف</b><small>يكرّر الوضع كاملًا حتى تضغط إيقاف أو ينتهي المؤقت</small></div><input type="checkbox" id="modeLoop" ${LS.get('muslim-v105-modeloop', '0') === '1' ? 'checked' : ''} onchange="try{localStorage.setItem('muslim-v105-modeloop',this.checked?'1':'0')}catch(e){}"></label>`;
        if (last)
            h += `<div class="card"><button type="button" class="primary" data-lastmode="${E(last.id)}">↩️ تشغيل آخر وضع: ${E(last.icon + ' ' + last.name)}</button></div>`;
        h += `<div class="card" id="modeCustom"><h3>✨ ابنِ وضعك الخاص</h3><p class="mini">اختر ما تريده، وسيُشغَّل متتاليًا (الأذكار ثم القرآن) بصوت القارئ والمؤقت أعلاه.</p><div class="mini"><b>الأذكار</b></div><div class="khChips">${CB_ADK.map((x, i) => `<label class="adkChip"><input type="checkbox" data-cb="a:${i}" ${saved.includes('a:' + i) ? 'checked' : ''}> ${x[1]}</label>`).join('')}</div><div class="mini"><b>القرآن</b></div><div class="khChips">${CB_Q.map((x, i) => `<label class="adkChip"><input type="checkbox" data-cb="q:${i}" ${saved.includes('q:' + i) ? 'checked' : ''}> ${x[0]}</label>`).join('')}</div><button type="button" class="primary" data-custom-run="1">▶ تشغيل وضعي</button></div>`;
        return h;
    }
    async function runCustom(btn) {
        const boxes = [...document.querySelectorAll('#modeCustom [data-cb]:checked')].map(x => x.dataset.cb);
        if (!boxes.length) {
            alert('اختر عنصرًا واحدًا على الأقل.');
            return;
        }
        LS.set('muslim-v105-cb', JSON.stringify(boxes));
        const rec = +document.getElementById('modeRec').value || 0, mins = +(document.getElementById('modeTimer').value || 0);
        const old = btn.textContent;
        btn.textContent = '⏳ تجهيز…';
        btn.disabled = true;
        try {
            let tracks = [];
            for (const b of boxes.filter(x => x[0] === 'a')) {
                const k = CB_ADK[+b.slice(2)];
                if (k) {
                    try {
                        tracks = tracks.concat(await window.v100AdhkarTracks(k[0]));
                    }
                    catch (e) { }
                }
            }
            boxes.filter(x => x[0] === 'q').forEach(b => { const k = CB_Q[+b.slice(2)]; if (k)
                k[1].forEach(q => { tracks = tracks.concat(ayahTracks(rec, q[0], q[1], q[2], q[3])); }); });
            if (!tracks.length) {
                alert('تعذّر تجهيز المقاطع. تحقق من الاتصال.');
                return;
            }
            window.v100PlayQueue(tracks, { title: '✨ وضعي', minutes: mins, loop: !!(document.getElementById('modeLoop') && document.getElementById('modeLoop').checked) || mins > 0 });
        }
        finally {
            btn.textContent = old;
            btn.disabled = false;
        }
    }
    async function runMode(id, btn) {
        const m = MODES.find(x => x.id === id);
        if (!m)
            return;
        LS.set('muslim-v105-lastmode', id);
        const rec = +document.getElementById('modeRec').value || 0;
        const mins = +(document.getElementById('modeTimer').value || 0);
        const old = btn.textContent;
        btn.textContent = '⏳ تجهيز…';
        btn.disabled = true;
        try {
            let tracks = [];
            if (m.adhkar) {
                try {
                    tracks = tracks.concat(await window.v100AdhkarTracks(m.adhkar));
                }
                catch (e) { }
            }
            (m.quran || []).forEach(q => { tracks = tracks.concat(ayahTracks(rec, q[0], q[1], q[2], q[3])); });
            if (!tracks.length) {
                alert('تعذّر تجهيز المقاطع. تحقق من الاتصال.');
                return;
            }
            window.v100PlayQueue(tracks, { title: m.icon + ' ' + m.name, minutes: m.timer ? mins : 0, loop: LS.get('muslim-v101-loopall', '0') === '1' || (mins > 0 && m.timer) || !!(document.getElementById('modeLoop') && document.getElementById('modeLoop').checked), dim: !!(m.dim && document.getElementById('modeDim')?.checked) });
        }
        finally {
            btn.textContent = old;
            btn.disabled = false;
        }
    }
    const RQ_PARTS = [[1, 1, 7, 'الفاتحة'], [2, 255, 255, 'آية الكرسي'], [2, 102, 102, 'البقرة'], [7, 117, 122, 'الأعراف'], [10, 81, 82, 'يونس'], [20, 68, 70, 'طه'], [2, 285, 286, 'خواتيم البقرة'], [109, 1, 6, 'الكافرون'], [112, 1, 4, 'الإخلاص'], [113, 1, 5, 'الفلق'], [114, 1, 6, 'الناس']];
    window.V103_RQ = () => ({ parts: RQ_PARTS, full: RQ_FULL });
    const RQ_FULL = [
        { name: 'سعد الغامدي — الرقية الشرعية', url: 'https://d1.islamhouse.com/data/ar/ih_sounds/single/ar_Alroqyah_alqamdy.mp3', source: 'IslamHouse', len: '' }
    ];
    function rqTracks(R) {
        const tr = [];
        RQ_PARTS.forEach(p => { for (let a = p[1]; a <= p[2]; a++)
            tr.push({ label: p[3], text: `${p[3]} — آية ${a}`, urls: V100_REC.urlsFor(R, p[0], a), gap: a === p[2] ? 700 : 150, join: true }); });
        return tr;
    }
    const rqState = {};
    function rqCard(id, title, meta, source, btns) {
        return `<article class="v80RuqyahReader" data-rq-id="${E(id)}"><h3>🎙️ ${E(title)}</h3><div class="meta">${E(meta)}</div><div class="v80RuqyahActions">${btns}</div><div class="rqProg" style="display:none"><div class="rqBar"><i></i></div><small></small></div><div class="v80RuqyahSource">المصدر: ${E(source)}</div></article>`;
    }
    window.renderRuqyah = function (q) {
        const box = document.getElementById('ruqyahList');
        if (!box)
            return;
        const qs = String(q && q.target ? q.target.value : (q || document.getElementById('ruqyahSearch')?.value || '')).trim();
        const recs = REC().map((R, i) => ({ R, i })).filter(x => !qs || x.R[0].includes(qs));
        const fulls = RQ_FULL.map((f, i) => ({ f, i })).filter(x => !qs || x.f.name.includes(qs));
        box.innerHTML = `<div class="card v80RuqyahNotice"><h3>🕋 الرقية الشرعية</h3><p>آيات الرقية متتابعة بلا قطع بين آية وآية بصوت ${REC().length} قارئًا، وتسجيلات كاملة للرقية بالأدعية. تعمل داخل التطبيق ويمكن تحميلها للاستماع بلا إنترنت.</p><p class="mini">كل التسجيلات بشرية وليس فيها صوت مولَّد بالذكاء الاصطناعي. المصادر: EveryAyah وIslamHouse.</p></div>` +
            `<div class="card rqCtl"><h3>⚙️ خيارات التشغيل</h3><label class="mini">عدد مرات إعادة الرقية</label><select id="rqTimes" class="field"><option value="1">مرة واحدة</option><option value="3">3 مرات</option><option value="7">7 مرات</option><option value="21">21 مرة</option></select><label class="mini">إيقاف تلقائي بعد</label><select id="rqTimer" class="field"><option value="0">بدون مؤقت</option><option value="10">10 دقائق</option><option value="20">20 دقيقة</option><option value="30">30 دقيقة</option><option value="60">ساعة</option></select><p class="mini">زر «مع التكرار» يعيدها بلا نهاية حتى تضغط إيقاف.</p></div>` +
            (fulls.length ? `<h3 class="rqH">🤲 تسجيلات كاملة (آيات وأدعية)</h3>` + fulls.map(x => rqCard('full' + x.i, x.f.name, (x.f.len ? x.f.len + ' • ' : '') + 'تسجيل متصل واحد', x.f.source, `<button type="button" class="primary" data-rq="play">▶ تشغيل</button><button type="button" data-rq="loop">🔁 مع التكرار</button><button type="button" data-rq="dl">⬇️ تحميل</button>`)).join('') : '') +
            `<h3 class="rqH">📖 آيات الرقية بصوت القرّاء</h3>` +
            (recs.map(x => rqCard('r' + x.i, 'آيات الرقية الشرعية — ' + x.R[0], 'الفاتحة وآية الكرسي والسحر والكافرون والإخلاص والمعوذات وخواتيم البقرة • ' + rqTracks(x.R).length + ' مقطعًا', 'EveryAyah — تلاوة بشرية', `<button type="button" class="primary" data-rq="play">▶ تشغيل متتالٍ</button><button type="button" data-rq="loop">🔁 مع التكرار</button><button type="button" data-rq="dl">⬇️ تحميل</button>`)).join('') || '<div class="card favEmpty">لا توجد نتائج.</div>');
        box.querySelectorAll('[data-rq]').forEach(b => b.onclick = () => rqAct(b));
        const t1 = document.getElementById('rqTimes'), t2 = document.getElementById('rqTimer');
        if (t1) {
            t1.value = LS.get('muslim-v101-rq-times', '1');
            t1.onchange = () => LS.set('muslim-v101-rq-times', t1.value);
        }
        if (t2) {
            t2.value = LS.get('muslim-v101-rq-timer', '0');
            t2.onchange = () => LS.set('muslim-v101-rq-timer', t2.value);
        }
        box.querySelectorAll('[data-rq-id]').forEach(card => { rqCachedAll(rqUrls(card.dataset.rqId)).then(ok => { if (ok)
            rqDone(card); }); });
        try {
            renderRuqyahTexts();
        }
        catch (e) { }
    };
    async function rqCachedAll(groups) { if (!groups.length)
        return false; for (const g of groups) {
        let hit = false;
        for (const u of g) {
            if (await V101C.isCached([u])) {
                hit = true;
                break;
            }
        }
        if (!hit)
            return false;
    } return true; }
    function rqDone(card) { const d = card.querySelector('[data-rq="dl"]'); if (d)
        d.style.display = 'none'; const pr = card.querySelector('.rqProg'); if (pr) {
        pr.style.display = 'block';
        const i = pr.querySelector('i');
        if (i)
            i.style.width = '100%';
        const sm = pr.querySelector('small');
        if (sm)
            sm.textContent = '✅ محمّل — متاح بلا إنترنت';
    } }
    function rqUrls(id) {
        if (id.indexOf('full') === 0) {
            const f = RQ_FULL[+id.slice(4)];
            return f ? [[f.url]] : [];
        }
        const R = REC()[+id.slice(1)];
        if (!R)
            return [];
        const out = [];
        RQ_PARTS.forEach(p => { for (let a = p[1]; a <= p[2]; a++)
            out.push(V100_REC.urlsFor(R, p[0], a)); });
        return out;
    }
    function rqOpts() { return { times: +(document.getElementById('rqTimes') || { value: LS.get('muslim-v101-rq-times', '1') }).value || 1, minutes: +(document.getElementById('rqTimer') || { value: LS.get('muslim-v101-rq-timer', '0') }).value || 0 }; }
    function rqPlay(id, loop) {
        const O = rqOpts();
        if (id.indexOf('full') === 0) {
            const f = RQ_FULL[+id.slice(4)];
            if (!f)
                return;
            window.v100PlayQueue([{ label: f.name, text: f.name, urls: [f.url], gap: 900 }], { title: '🤍 ' + f.name, minutes: O.minutes, loop: loop, times: O.times });
            return;
        }
        const R = REC()[+id.slice(1)];
        if (!R)
            return;
        window.v100PlayQueue(rqTracks(R), { title: '🤍 رقية — ' + R[0], minutes: O.minutes, loop: loop, times: O.times });
    }
    async function rqDownload(card, btn) {
        const id = card.dataset.rqId;
        const urls = rqUrls(id);
        if (!urls.length)
            return;
        if (rqState[id]) {
            try {
                rqState[id].abort();
            }
            catch (e) { }
            delete rqState[id];
            btn.textContent = '⬇️ تحميل';
            card.querySelector('.rqProg').style.display = 'none';
            return;
        }
        const ctl = new AbortController();
        rqState[id] = ctl;
        const pr = card.querySelector('.rqProg'), bar = pr.querySelector('i'), sm = pr.querySelector('small');
        pr.style.display = 'block';
        bar.style.width = '0%';
        btn.textContent = '✖ إلغاء التحميل';
        try {
            await V101C.downloadAll(urls, { signal: ctl.signal, onProgress: (p, d, t) => { bar.style.width = Math.round(p * 100) + '%'; sm.textContent = `${Math.round(p * 100)}% — ${d} من ${t} ملفات`; } });
            try {
                const R0 = REC()[+id.slice(1)];
                window.V103 && V103.reg('rq:' + id, { label: 'رقية — ' + (id.indexOf('full') === 0 ? RQ_FULL[+id.slice(4)].name : (R0 ? R0[0] : id)), kind: 'رقية', urls: urls });
            }
            catch (e) { }
            bar.style.width = '100%';
            sm.textContent = '✅ اكتمل التحميل — متاح بلا إنترنت';
            btn.style.display = 'none';
        }
        catch (e) {
            sm.textContent = (ctl.signal.aborted ? 'تم إلغاء التحميل' : 'تعذّر إكمال التحميل — تحقق من الاتصال وأعد المحاولة');
            btn.textContent = '⬇️ تحميل';
        }
        delete rqState[id];
    }
    function rqAct(b) {
        const card = b.closest('[data-rq-id]');
        if (!card)
            return;
        const id = card.dataset.rqId, k = b.dataset.rq;
        if (k === 'dl') {
            rqDownload(card, b);
            return;
        }
        rqPlay(id, k === 'loop');
    }
    (function () { const s = document.getElementById('ruqyahSearch'); if (s)
        s.oninput = e => window.renderRuqyah(e.target.value); })();
    window.shareApp = async function () {
        const url = location.href.split('#')[0].split('?')[0];
        const data = { title: 'مِحْرَابِي', text: 'تطبيق مِحْرَابِي: قرآن وتلاوات وأذكار وأوضاع صوتية وتقويم هجري ومناسك.', url };
        try {
            if (navigator.share) {
                await navigator.share(data);
                return;
            }
        }
        catch (e) {
            if (e && e.name === 'AbortError')
                return;
        }
        try {
            await navigator.clipboard.writeText(url);
            alert('تم نسخ رابط التطبيق، شاركه مع من تحب.');
        }
        catch (e) {
            prompt('انسخ الرابط وشاركه:', url);
        }
    };
    const ACCENTS = { green: '', blue: '#1f5f8b', teal: '#0f766e', purple: '#6a4c93', brown: '#8a5a2b', rose: '#a8325e' };
    function applyAccent(k) {
        let st = document.getElementById('v100Accent');
        if (!st) {
            st = document.createElement('style');
            st.id = 'v100Accent';
            document.head.appendChild(st);
        }
        st.textContent = '';  /* الألوان صارت من identity.js */
    }
    function applyAdkFont(v) { document.documentElement.style.setProperty('--adk-font', ({ s: '17px', m: '20px', l: '24px', xl: '28px' })[v] || '20px'); }
    function bindSel(id, key, def, cb) { const e = document.getElementById(id); if (!e)
        return; e.value = LS.get(key, def); e.onchange = () => { LS.set(key, e.value); cb && cb(e.value); }; }
    function bindSw(id, key, def, cb) { const e = document.getElementById(id); if (!e)
        return; e.checked = LS.get(key, def) === '1'; e.onchange = () => { LS.set(key, e.checked ? '1' : '0'); cb && cb(e.checked); }; }
    window.v100InitSettings = function () {
        const rs = document.getElementById('stgModeRec');
        if (rs && !rs.options.length && REC().length) {
            rs.innerHTML = REC().map((x, i) => `<option value="${i}">${E(x[0])}</option>`).join('');
        }
        bindSel('stgModeRec', 'muslim-v100-mode-rec', '0');
        bindSel('stgSleepMin', 'muslim-v100-sleep-min', '30');
        bindSel('stgGap', 'muslim-v100-gap', '1');
        bindSel('stgRepGap', 'muslim-v100-repeat-gap', '0');
        bindSw('stgWake', 'muslim-v100-wake', '0');
        bindSel('stgAccent', 'muslim-v100-accent', 'green', applyAccent);
        bindSel('stgAdkFont', 'muslim-v100-adkfont', 'm', applyAdkFont);
    };
    window.v100ExportData = function () {
        const o = {};
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (/^(muslim|quran-m09)/.test(k) && !/adhkar-data|HumanAudio:|adhkar-json/.test(k))
                    o[k] = localStorage.getItem(k);
            }
        }
        catch (e) { }
        const blob = new Blob([JSON.stringify({ app: 'mihrabi', v: 100, data: o }, null, 1)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'mihrabi-backup-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    window.v100ImportData = function (inp) {
        const f = inp.files && inp.files[0];
        if (!f)
            return;
        const rd = new FileReader();
        rd.onload = () => { try {
            const j = JSON.parse(rd.result);
            if (!j || !j.data)
                throw 0;
            Object.entries(j.data).forEach(([k, v]) => { if (/^(muslim|quran-m09)/.test(k)) {
                if (/download|dlreg|HumanAudio|-downloaded/i.test(k) && localStorage.getItem(k) != null)
                    return; /* ما حمّله المستخدم يبقى كما هو ولا تمسّه النسخة المستردّة */
                LS.set(k, v);
            } });
            alert('تم استيراد النسخة الاحتياطية. سيُعاد تحميل التطبيق.');
            location.reload();
        }
        catch (e) {
            alert('ملف غير صالح.');
        } };
        rd.readAsText(f);
        inp.value = '';
    };
    applyAccent(LS.get('muslim-v100-accent', 'green'));
    applyAdkFont(LS.get('muslim-v100-adkfont', 'm'));
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', () => setTimeout(window.v100InitSettings, 200));
    else
        setTimeout(window.v100InitSettings, 200);
    window.addEventListener('load', () => setTimeout(window.v100InitSettings, 600));
    window.addEventListener('pagehide', () => { });
})();
