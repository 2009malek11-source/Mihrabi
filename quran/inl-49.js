
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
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
    const AUDIO_CACHE = 'muslim-audio-v1', FILE_CACHE = 'muslim-files-v1';
    const V103 = window.V103 = {};
    V103.persist = async function () { try {
        if (navigator.storage && navigator.storage.persist) {
            const ok = await navigator.storage.persisted();
            if (ok)
                return true;
            return await navigator.storage.persist();
        }
    }
    catch (e) { } return false; };
    V103.reg = function (key, o) { const r = J('muslim-v103-dlreg', {}); r[key] = { label: o.label, kind: o.kind, urls: o.urls, at: Date.now() }; LS.set('muslim-v103-dlreg', JSON.stringify(r)); V103.persist(); };
    function fmtSize(b) { if (!b)
        return '—'; return b > 1048576 ? (b / 1048576).toFixed(1) + ' ميغابايت' : Math.max(1, Math.round(b / 1024)) + ' كيلوبايت'; }
    async function sizeOf(urls) { let t = 0; try {
        const c = await caches.open(AUDIO_CACHE);
        for (const u of urls) {
            const r = await c.match(u);
            if (r) {
                const b = await r.clone().blob();
                t += b.size;
            }
        }
    }
    catch (e) { } return t; }
    async function renderDownloads() {
        const box = $('v103DlList');
        if (!box)
            return;
        const reg = J('muslim-v103-dlreg', {});
        const keys = Object.keys(reg).sort((a, b) => reg[b].at - reg[a].at);
        let html = '';
        for (const k of keys) {
            const r = reg[k];
            const flat = [].concat.apply([], r.urls || []);
            const ok = (await V101C.isCached([].concat((r.urls || []).map(x => x[0])))).valueOf();
            html += `<div class="v103Dl"><div><b>${E(r.label)}</b><div class="mini">${E(r.kind)} • ${ok ? 'محفوظ داخل التطبيق ✅' : 'غير مكتمل'}</div></div><button type="button" data-k="${E(k)}" class="danger">حذف</button></div>`;
        }
        const sur = [];
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                const m = /^quran-m09-download:(.+):(\d+)$/.exec(k || '');
                if (m && localStorage.getItem(k) === '1') {
                    const rc = (typeof RECITERS !== 'undefined' && RECITERS.find(x => String(x.id) === m[1])) || null;
                    sur.push({ k, name: (rc ? rc.name : m[1]) + ' — ' + ((typeof S !== 'undefined' && S[+m[2] - 1]) || ('سورة ' + m[2])), id: m[1], n: +m[2] });
                }
            }
        }
        catch (e) { }
        sur.forEach(x => { html += `<div class="v103Dl"><div><b>${E(x.name)}</b><div class="mini">تلاوة • محفوظة داخل التطبيق ✅</div></div><button type="button" data-s="${E(x.k)}" class="danger">حذف</button></div>`; });
        const files = await (async () => { try {
            const c = await caches.open(FILE_CACHE);
            return await c.keys();
        }
        catch (e) {
            return [];
        } })();
        files.forEach(rq => { html += `<div class="v103Dl"><div><b>${E(decodeURIComponent(rq.url.split('/').pop()))}</b><div class="mini">صورة • محفوظة داخل التطبيق ✅</div></div><span><button type="button" data-v="${E(rq.url)}">عرض</button> <button type="button" data-f="${E(rq.url)}" class="danger">حذف</button></span></div>`; });
        box.innerHTML = html || '<div class="notice">لا توجد تنزيلات بعد. عند تحميل رقية أو ذكر أو سورة تظهر هنا وتبقى داخل التطبيق حتى بعد التحديث.</div>';
        box.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => { const r = reg[b.dataset.k]; try {
            const c = await caches.open(AUDIO_CACHE);
            for (const us of (r.urls || []))
                for (const u of us)
                    await c.delete(u);
        }
        catch (e) { } delete reg[b.dataset.k]; LS.set('muslim-v103-dlreg', JSON.stringify(reg)); renderDownloads(); });
        box.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { const k = b.dataset.s; try {
            await new Promise((res, rej) => { const q = indexedDB.open('quran-m09-offline-v2', 1); q.onsuccess = () => { const db = q.result; const tx = db.transaction('audio', 'readwrite'); tx.objectStore('audio').delete(k); tx.oncomplete = () => { db.close(); res(); }; tx.onerror = () => rej(); }; q.onerror = () => rej(); });
        }
        catch (e) { } localStorage.removeItem(k); renderDownloads(); });
        box.querySelectorAll('[data-f]').forEach(b => b.onclick = async () => { try {
            const c = await caches.open(FILE_CACHE);
            await c.delete(b.dataset.f);
        }
        catch (e) { } renderDownloads(); });
        box.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => { try {
            const c = await caches.open(FILE_CACHE);
            const r = await c.match(b.dataset.v);
            if (r)
                showImg(URL.createObjectURL(await r.blob()));
        }
        catch (e) { } });
        const info = $('v103DlInfo');
        if (info) {
            let q = '';
            try {
                const e = await navigator.storage.estimate();
                q = `المستخدم ≈ ${fmtSize(e.usage)} من ${fmtSize(e.quota)}`;
            }
            catch (e) { }
            const p = await (navigator.storage && navigator.storage.persisted ? navigator.storage.persisted() : false).catch(() => false);
            info.textContent = (p ? '🔒 التخزين الدائم مفعّل — لن يمسح المتصفح تنزيلاتك تلقائيًا. ' : 'التخزين الدائم لم يُمنح بعد (قد يمنحه المتصفح عند تثبيت التطبيق). ') + q;
        }
    }
    function showImg(src) { const d = document.createElement('div'); d.className = 'v103Modal'; d.innerHTML = `<div class="v103ModalBox"><img src="${src}" alt=""><p class="mini">الصورة محفوظة داخل التطبيق. اضغط مطولًا على الصورة إن أردت نسخها إلى جهازك.</p><button type="button" class="primary">إغلاق</button></div>`; d.onclick = e => { if (e.target === d || e.target.tagName === 'BUTTON')
        d.remove(); }; document.body.appendChild(d); }
    function toast(t) { let d = $('v103Toast'); if (!d) {
        d = document.createElement('div');
        d.id = 'v103Toast';
        document.body.appendChild(d);
    } d.textContent = t; d.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => d.classList.remove('on'), 3200); }
    V103.toast = toast;
    (function () {
        const RX = /^(muslim-v10|muslim-digit|muslim-clock|quran-m09-(favorites|setting|v27|dark|repeat|language|font))/;
        const idb = () => new Promise((res, rej) => { const q = indexedDB.open('muslim-v103-mirror', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
        async function save() { try {
            const o = {};
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (RX.test(k) && !/adhkar-data|dlreg-tmp/.test(k))
                    o[k] = localStorage.getItem(k);
            }
            if (!Object.keys(o).length)
                return;
            const db = await idb();
            const tx = db.transaction('kv', 'readwrite');
            tx.objectStore('kv').put(o, 'snap');
            tx.oncomplete = () => db.close();
        }
        catch (e) { } }
        async function restore() { try {
            let n = 0;
            for (let i = 0; i < localStorage.length; i++)
                if (RX.test(localStorage.key(i)))
                    n++;
            if (n > 2)
                return;
            const db = await idb();
            const r = await new Promise(res => { const g = db.transaction('kv').objectStore('kv').get('snap'); g.onsuccess = () => res(g.result); g.onerror = () => res(null); });
            db.close();
            if (r) {
                Object.keys(r).forEach(k => { if (localStorage.getItem(k) == null)
                    LS.set(k, r[k]); });
                toast('تمت استعادة بياناتك المحفوظة');
            }
        }
        catch (e) { } }
        restore();
        setInterval(save, 45000);
        document.addEventListener('visibilitychange', () => { if (document.hidden)
            save(); });
        document.addEventListener('click', function once() { V103.persist(); document.removeEventListener('click', once, true); }, true);
        setTimeout(V103.persist, 3000);
    })();
    function mkPage(id, html) { if ($(id))
        return; const s = document.createElement('section'); s.id = id; s.className = 'page'; s.innerHTML = html; const ref = document.querySelector('section.page'); (ref ? ref.parentNode : document.body).appendChild(s); }
    const back = (t, d) => `<div class="section"><button class="back" onclick="show('home')">←</button><div><h2>${t}</h2><p>${d}</p></div></div>`;
    mkPage('downloads', back('📥 تنزيلاتي', 'كل ما حمّلته محفوظ داخل التطبyق نفسه ويبقى بعد التحديثات.').replace('التطبyق', 'التطبيق') + '<div class="card"><div id="v103DlInfo" class="notice">…</div></div><div id="v103DlList"></div>');
    mkPage('assistant', back('💬 مساعد مِحْرَابِي', 'اسأل عن محتويات التطبيق: قرّاء، رقية، أذكار، أقسام.') + '<div class="card v103Chat"><div id="v103Msgs" class="v103Msgs"></div><form id="v103Form" class="v103Form" autocomplete="off"><input id="v103In" class="field" placeholder="اكتب سؤالك عن التطبيق…" maxlength="200"><button class="primary" type="submit">إرسال</button></form><div class="mini" style="margin-top:6px">مساعد داخلي يعرف أقسام التطبيق وإعداداته وعلماءه ويفتحها لك، ويتسامح مع الأخطاء الإملائية. لا يجيب عن الفقه والفتاوى والتفسير.</div></div>');
    const os = window.show;
    window.show = function (id) {
        const r = os.call(this, id);
        try {
            if (id === 'downloads')
                (window.v106RenderDownloads || renderDownloads)();
            if (id === 'assistant')
                greet();
            if (id === 'mosques')
                setTimeout(function () { window.initNearbyMosques && window.initNearbyMosques(); }, 60);
            syncMini();
        }
        catch (e) {
            console.warn(e);
        }
        return r;
    };
    function homeTiles() {
        const menu = document.querySelector('#home .menu');
        if (!menu || $('v103Tile'))
            return;
        const t = document.createElement('div');
        t.id = 'v103Tile';
        t.className = 'tile';
        t.setAttribute('onclick', "show('assistant')");
        t.innerHTML = '<span class="ico">💬</span><b>مساعد مِحْرَابِي</b><small>اسأل عن محتويات التطبيق</small>';
        menu.insertBefore(t, menu.children[1] || null);
    }
    function syncMini() {
        const bar = $('globalMiniPlayer');
        if (!bar)
            return;
        const a = window.audio || $('audio');
        const has = a && a.src && !/^data:/.test(a.src);
        if (!has) {
            bar.style.display = 'none';
            bar.classList.remove('show');
            return;
        }
        bar.style.display = 'flex';
        bar.classList.add('show');
        const title = $('miniPlayerTitle'), reader = $('miniPlayerReader'), play = $('miniPlayBtn'), mute = $('miniMuteBtn');
        if (mute)
            mute.style.display = '';
        if (title)
            title.textContent = (typeof audioTitle !== 'undefined' && audioTitle.textContent) || 'تلاوة';
        if (reader)
            reader.textContent = (typeof currentReader !== 'undefined' && currentReader && currentReader.name) || 'القارئ';
        if (play)
            play.textContent = a.paused ? '▶ تشغيل' : '⏸ إيقاف';
        if (mute)
            mute.textContent = a.muted ? '🔇 مكتوم' : '🔊 صوت';
    }
    window.syncGlobalMiniPlayer = syncMini;
    const otg = window.toggleAudio;
    window.toggleAudio = function () { const a = window.audio || $('audio'); if (!a || !a.src || /^data:/.test(a.src)) {
        show('readers');
        return;
    } return otg.apply(this, arguments); };
    const ocr = window.openCurrentReaderFromMini;
    window.openCurrentReaderFromMini = function (ev) { if (ev && ev.target && ev.target.closest && ev.target.closest('.miniPlayerActions'))
        return; const a = window.audio || $('audio'); if (!a || !a.src || !(typeof currentReader !== 'undefined' && currentReader)) {
        show('readers');
        return;
    } return ocr.apply(this, arguments); };
    ['play', 'pause', 'volumechange', 'loadedmetadata', 'emptied', 'ended'].forEach(ev => { try {
        (window.audio || $('audio')).addEventListener(ev, () => setTimeout(syncMini, 0));
    }
    catch (e) { } });
    (function () {
        ['https://everyayah.com', 'https://cdn.islamic.network', 'https://www.mp3quran.net'].forEach(h => { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = ''; document.head.appendChild(l); });
        const of = window.fetch;
        window.fetch = function (u, o) {
            try {
                const url = typeof u === 'string' ? u : (u && u.url) || '';
                if (/mp3quran\.net\/api\/v3\/reciters/.test(url) && !(o && o.method && o.method !== 'GET')) {
                    const K = 'muslim-v103-reciters-' + (/language=([a-z]+)/.exec(url) || [0, 'ar'])[1];
                    const cached = LS.get(K, null);
                    const net = of.apply(this, arguments).then(async (r) => { if (r.ok) {
                        try {
                            LS.set(K, JSON.stringify({ t: Date.now(), d: await r.clone().text() }));
                        }
                        catch (e) { }
                    } return r; });
                    if (cached) {
                        try {
                            const c = JSON.parse(cached);
                            if (Date.now() - c.t < 6 * 3600e3) {
                                net.catch(() => { });
                                return Promise.resolve(new Response(c.d, { status: 200, headers: { 'Content-Type': 'application/json' } }));
                            }
                            return Promise.race([net, new Promise((res, rej) => setTimeout(() => rej(new Error('slow')), 4000))]).catch(() => new Response(c.d, { status: 200, headers: { 'Content-Type': 'application/json' } }));
                        }
                        catch (e) { }
                    }
                    return net;
                }
            }
            catch (e) { }
            return of.apply(this, arguments);
        };
        const ops = window.playSurah;
        window.playSurah = async function (num) {
            const a = window.audio || $('audio');
            let stall = null, tries = 0;
            const show1 = () => { try {
                const p = a.buffered.length ? Math.round(a.buffered.end(a.buffered.length - 1) / (a.duration || 1) * 100) : 0;
                if (typeof now !== 'undefined' && a.readyState < 3)
                    now.textContent = '⏳ جارٍ التحميل… ' + (p > 0 ? p + '%' : '');
            }
            catch (e) { } };
            const watch = () => { clearTimeout(stall); stall = setTimeout(() => { if (a.readyState < 3 && !a.paused && tries < 2) {
                tries++;
                const t = a.currentTime;
                try {
                    a.load();
                    a.currentTime = t;
                    a.play().catch(() => { });
                }
                catch (e) { }
                watch();
            } }, 15000); };
            try {
                const rc = (typeof currentReader !== 'undefined') ? currentReader : null;
                if (rc && /archive\.org/.test(rc.server || '')) {
                    setTimeout(() => { if (a.readyState < 3 && typeof now !== 'undefined')
                        now.textContent = '⏳ الخادم الخارجي بطيء الآن — الانتظار قد يطول، جرّب لاحقًا إن لم يبدأ'; }, 12000);
                }
            }
            catch (e) { }
            a.preload = 'auto';
            a.addEventListener('progress', show1);
            a.addEventListener('waiting', watch);
            a.addEventListener('playing', () => { clearTimeout(stall); }, { once: true });
            try {
                a.defaultPlaybackRate = 1;
                a.playbackRate = 1;
            }
            catch (e) { }
            try {
                return await ops.apply(this, arguments);
            }
            finally {
                watch();
                setTimeout(() => a.removeEventListener('progress', show1), 120000);
            }
        };
    })();
    const OVP = ['https://overpass.private.coffee/api/interpreter'];
    let mosqAll = [], mosqPos = null;
    const hav = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
    function womenTag(t) { const v = [t.female, t.women, t['female:access'], t['female:only'], t.gender].map(x => String(x || '').toLowerCase()); const tx = [t.name, t['name:ar'], t.description].map(x => x || '').join(' '); return v.some(x => ['yes', 'designated', 'only', 'female'].includes(x)) || /نساء|للنساء|women|female/i.test(tx); }
    function v105PickName(t) { for (const k of ['name:ar', 'name', 'alt_name:ar', 'alt_name', 'official_name:ar', 'official_name', 'short_name:ar', 'short_name', 'loc_name:ar', 'loc_name', 'name:en', 'int_name', 'old_name']) {
        const v = String(t[k] || '').trim();
        if (v)
            return v.split(';')[0].trim();
    } return ''; }
    function v105RadM() { const c = +((document.getElementById('v105MRadM') || {}).value); if (c >= 1 && c <= 40000)
        return Math.round(c); return Math.round((+((document.getElementById('v103MRad') || {}).value) || 5) * 1000); }
    function parseEls(els, lat, lon) { const out = []; els.forEach(e => { const la = e.lat ?? (e.center && e.center.lat), lo = e.lon ?? (e.center && e.center.lon); if (la == null || lo == null)
        return; const t = e.tags || {}; if (t.disused === 'yes' || t.abandoned === 'yes' || t['disused:amenity'] || t['abandoned:amenity'] || t['was:amenity'] || t.ruins === 'yes' || t.historic === 'ruins' || (t.religion && !/muslim|islam/i.test(t.religion)))
        return; const nm = v105PickName(t); const pow = String(t.place_of_worship || '').toLowerCase(); const musalla = pow === 'musalla' || /مصلى|musalla|mushalla/i.test(nm); out.push({ unnamed: !nm, name: nm || (musalla ? 'مصلى' : 'مسجد'), la: +la, lo: +lo, d: hav(lat, lon, +la, +lo), musalla, women: womenTag(t), addr: [t['addr:street'], t['addr:city']].filter(Boolean).join('، '), phone: t.phone || t['contact:phone'] || '' }); }); return out; }
    let ovpDown = 0;
    async function ovp(q, ms) {
        const eps = (window.OVERPASS_PROXY ? [window.OVERPASS_PROXY] : []).concat(OVP.slice().sort(() => Math.random() - .5));
        const ctl = new AbortController();
        const tm = setTimeout(() => ctl.abort(), ms);
        try {
            return await new Promise((resolve, reject) => {
                let failed = 0, done = false, next = 0;
                const start = () => {
                    if (next >= eps.length || done)
                        return;
                    const ep = eps[next++];
                    fetch(ep, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl.signal })
                        .then(async (r) => { if (!r.ok)
                        throw Error('http ' + r.status); const j = await r.json(); if (!j || !Array.isArray(j.elements))
                        throw Error('bad'); if (j.remark && /(timed out|out of memory|too busy|rate)/i.test(String(j.remark)))
                        throw Error('partial'); if (!done) {
                        done = true;
                        resolve(j.elements);
                    } })
                        .catch(err => { (window.__v105OvpErrs = window.__v105OvpErrs || []).push(String(ep).replace(/^https?:\/\//, '').split('/')[0] + ': ' + ((err && err.message) || err)); failed++; if (failed >= eps.length && !done) {
                        reject(Error('all failed'));
                    }
                    else
                        start(); });
                    setTimeout(() => { if (!done)
                        start(); }, 7000);
                };
                start();
            });
        }
        catch (e) {
            throw e;
        }
        finally {
            clearTimeout(tm);
            setTimeout(() => ctl.abort(), 50);
        }
    }
    function v105CachePrune() { try {
        const ks = [];
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.indexOf('v105ovp:') === 0) {
                let t = 0;
                try {
                    t = JSON.parse(localStorage.getItem(k)).t || 0;
                }
                catch (e) { }
                ks.push([k, t]);
            }
        }
        ks.sort((x, y) => y[1] - x[1]);
        ks.slice(2).forEach(x => localStorage.removeItem(x[0]));
    }
    catch (e) { } }
    async function v105OvpCached(q, cl, co, R) {
        const ck = 'v105ovp:' + cl + ',' + co + ',' + R;
        try {
            const c = JSON.parse(localStorage.getItem(ck) || 'null');
            if (c && Date.now() - c.t < 43200000 && Array.isArray(c.e))
                return c.e;
        }
        catch (e) { }
        const els = await ovp(q, R > 10000 ? 45000 : 25000);
        try {
            const js = JSON.stringify({ t: Date.now(), e: els });
            if (js.length < 450000) {
                v105CachePrune();
                localStorage.setItem(ck, js);
            }
        }
        catch (e) { }
        return els;
    }
    async function nominatim(lat, lon, ms) {
        const d = 0.25;
        const u = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=50&accept-language=ar&bounded=1&viewbox=${lon - d},${lat + d},${lon + d},${lat - d}&q=`;
        const ctl = new AbortController();
        const tm = setTimeout(() => ctl.abort(), ms);
        try {
            const res = [];
            for (const q of ['مسجد', 'mosque']) {
                const r = await fetch(u + encodeURIComponent(q), { signal: ctl.signal });
                if (!r.ok)
                    continue;
                (await r.json()).filter(x => (x.category === 'amenity' && x.type === 'place_of_worship') || (x.category === 'building' && x.type === 'mosque') || x.type === 'mosque').forEach(x => res.push({ lat: +x.lat, lon: +x.lon, tags: { name: (x.display_name || '').split(',')[0], 'name:ar': (x.namedetails || {})['name:ar'] } }));
            }
            return res;
        }
        finally {
            clearTimeout(tm);
        }
    }
    function mosqUI() {
        const page = $('mosques');
        if (!page || $('v103MosqTools'))
            return;
        const d = document.createElement('div');
        d.id = 'v103MosqTools';
        d.className = 'card';
        d.innerHTML = `<div class="v101Row"><label>المسافة القصوى<select id="v103MRad" class="field"><option value="0.5">500 متر</option><option value="1">1 كم</option><option value="2">2 كم</option><option value="5" selected>5 كم</option><option value="10">10 كم</option><option value="15">15 كم</option><option value="25">25 كم</option><option value="40">40 كم</option></select></label><label>الترتيب<select id="v103MSort" class="field"><option value="d">الأقرب</option><option value="n">الاسم</option></select></label></div><label class="mini">أو اكتب مسافة بالمتر (من 1 إلى 40000)</label><input id="v105MRadM" class="field" type="number" inputmode="numeric" min="1" max="40000" placeholder="مثال: 750"><input id="v103MQ" class="field" placeholder="🔎 ابحث بالاسم داخل النتائج"><div class="v101Row"><button type="button" id="v103Park">🚗 احفظ موقع سيارتي هنا</button><button type="button" id="v103ParkGo" style="display:none">↩ ارجع إلى سيارتي</button></div><div id="v103MInfo" class="mini"></div>`;
        $('mosqueList').insertAdjacentElement('beforebegin', d);
        function v105OnRad() { LS.set('muslim-v103-mrad', $('v103MRad').value); const need = v105RadM(); if (mosqPos && need > (window.__v105Searched || 0))
            window.findMosques(true);
        else
            mosqRender(true); }
        $('v103MRad').onchange = () => { $('v105MRadM').value = ''; v105OnRad(); };
        $('v105MRadM').onchange = v105OnRad;
        $('v103MSort').onchange = () => mosqRender(true);
        $('v103MQ').oninput = mosqRender;
        $('v103MRad').value = LS.get('muslim-v103-mrad', '5');
        const car = J('muslim-v103-car', null);
        const upd = () => { const c = J('muslim-v103-car', null); $('v103ParkGo').style.display = c ? '' : 'none'; $('v103MInfo').textContent = c ? '🚗 سيارتك محفوظة منذ ' + new Date(c.t).toLocaleString('ar') : ''; };
        upd();
        $('v103Park').onclick = () => navigator.geolocation.getCurrentPosition(p => { LS.set('muslim-v103-car', JSON.stringify({ la: p.coords.latitude, lo: p.coords.longitude, t: Date.now() })); upd(); toast('🚗 تم حفظ موقع سيارتك'); }, () => toast('اسمح بالموقع أولًا'), { enableHighAccuracy: true, timeout: 15000 });
        $('v103ParkGo').onclick = () => { const c = J('muslim-v103-car', null); if (c)
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${c.la},${c.lo}&travelmode=walking`, '_blank', 'noopener'); };
    }
    function mosqInit() { mosqUI(); const st = $('mosqueStatus'); if (st && !mosqAll.length)
        st.textContent = 'اضغط «البحث الآن» لإيجاد المساجد القريبة.'; }
    function mosqRender(final) {
        const list = $('mosqueList'), st = $('mosqueStatus');
        if (!list)
            return;
        const women = (LS.get('muslimMosqueType', 'mosques') === 'women');
        const rad = v105RadM() / 1000, q = (($('v103MQ') || {}).value || '').trim(), sort = (($('v103MSort') || {}).value || 'd');
        let a = v105Dedupe(mosqAll).filter(x => x.d <= rad && (!women || x.women || x.musalla) && (!q || x.name.includes(q)));
        a.sort(sort === 'n' ? (x, y) => x.name.localeCompare(y.name, 'ar') : (x, y) => x.d - y.d);
        if (!a.length) {
            list.innerHTML = final ? v105MapsCard() : '';
            if (st && final)
                st.textContent = mosqAll.length ? 'لا نتائج ضمن هذه المسافة — وسّع المسافة القصوى.' : 'لم نجد أماكن مسجّلة في الخرائط قرب موقعك.';
            return;
        }
        if (st)
            st.textContent = `✅ ${a.length} نتيجة` + (final ? '' : ' — يستمر البحث في نطاق أوسع…') + v105AccWarn();
        list.innerHTML = a.slice(0, 150).map(x => { const mins = Math.max(1, Math.round(x.d / 5 * 60)); return `<div class="mosqueItem"><div><b>${x.musalla ? '🤲' : '🕌'} ${x.unnamed ? 'مسجد <span class="mini">(الاسم غير مسجّل في الخريطة المفتوحة)</span>' : E(x.name)}</b><div class="mini">${x.d < 1 ? Math.round(x.d * 1000) + ' متر' : x.d.toFixed(2) + ' كم'} • 🚶 ≈ ${mins < 60 ? mins + ' د' : Math.floor(mins / 60) + ' س ' + mins % 60 + ' د'}${x.addr ? ' • ' + E(x.addr) : ''}</div>${x.phone ? `<div class="mini">📞 <a href="tel:${E(x.phone)}">${E(x.phone)}</a></div>` : ''}</div><div class="v103MBtns"><button type="button" onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}','_blank')">الاتجاهات</button><button type="button" onclick="window.open('https://waze.com/ul?ll=${x.la},${x.lo}&navigate=yes','_blank')">Waze</button>${x.unnamed ? `<button type="button" onclick="window.open('https://www.google.com/maps/search/?api=1&query=${x.la},${x.lo}','_blank')">🔎 اسمه في Google</button>` : ''}<button type="button" onclick="v103ShareM(${x.la},${x.lo},this)">↗ مشاركة</button></div></div>`; }).join('') + (final ? v105MapsCard() : '');
    }
    window.v103ShareM = async function (la, lo, b) { const u = `https://www.google.com/maps?q=${la},${lo}`; try {
        if (navigator.share)
            await navigator.share({ title: 'موقع مسجد', url: u });
        else {
            await navigator.clipboard.writeText(u);
            b.textContent = '📋 نُسخ';
        }
    }
    catch (e) { } };
    function v105Gps(st) {
        return new Promise((resolve, reject) => {
            let best = null, done = false, wid = null, tm = null;
            const stop = () => { try {
                navigator.geolocation.clearWatch(wid);
            }
            catch (e) { } clearTimeout(tm); };
            const fin = () => {
                if (done)
                    return;
                done = true;
                stop();
                if (best)
                    return resolve(best);
                navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 });
            };
            const t0 = Date.now();
            const ok = p => { if (done)
                return; if (!best || p.coords.accuracy < best.coords.accuracy)
                best = p; if (st)
                st.textContent = '📍 جارٍ تحسين دقة موقعك… ≈ ' + Math.round(best.coords.accuracy) + ' م'; if (p.coords.accuracy <= 50 || (p.coords.accuracy <= 120 && Date.now() - t0 > 9000))
                fin(); };
            const bad = e => { if (done)
                return; if (e && e.code === 1) {
                done = true;
                stop();
                reject(e);
            } };
            wid = navigator.geolocation.watchPosition(ok, bad, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
            tm = setTimeout(fin, 22000);
        });
    }
    function v105AccWarn() { const a = window.__v105Acc; return a > 1000 ? ' ⚠️ دقة موقعك ضعيفة (≈ ' + (a / 1000).toFixed(1) + ' كم) — فعّل «الموقع الدقيق» ثم اضغط «تحديث موقعي».' : ''; }
    function v105Dedupe(arr) {
        const named = x => !x.unnamed && x.name && !/^(مسجد|مصلى)$/.test(x.name);
        const nn = x => String(x.name || '').replace(/\s+/g, '').replace(/^(مسجد|جامع|مصلى)/, '');
        const sorted = arr.slice().sort((p, q) => (named(q) ? 1 : 0) - (named(p) ? 1 : 0) || p.d - q.d);
        const keep = [];
        for (const x of sorted) {
            const nx = named(x);
            const dup = keep.some(k => { const m = hav(k.la, k.lo, x.la, x.lo) * 1000; if (m < 12)
                return true; if (!nx)
                return m < 80; return named(k) && m < 150 && nn(k) && nn(k) === nn(x); });
            if (!dup)
                keep.push(x);
        }
        return keep;
    }
    function v105MapsCard() { const p = mosqPos; if (!p)
        return ''; return '<div class="card mini" style="margin-top:10px">لا تجد المسجد الذي تبحث عنه؟ بيانات الخرائط المفتوحة قد تكون ناقصة في بعض المناطق.<div class="v103MBtns" style="margin-top:8px"><button type="button" onclick="window.open(\'https://www.google.com/maps/search/%D9%85%D8%B3%D8%AC%D8%AF/@' + p.lat + ',' + p.lon + ',16z\',\'_blank\')">🗺️ ابحث في خرائط Google</button></div></div>'; }
    window.__v105Seq = 0;
    function v105LocCard(lat, lon, acc, src) {
        const list = $('mosqueList');
        if (!list)
            return;
        let c = $('v105LocCard');
        if (!c) {
            c = document.createElement('div');
            c.id = 'v105LocCard';
            c.className = 'card mini';
            list.parentNode.insertBefore(c, list);
        }
        const bad = acc > 150;
        const srcTxt = { overpass: 'خريطة OpenStreetMap (كاملة)', nominatim: '⚠️ بحث تقريبي (تعذّرت القاعدة الكاملة)', cache: '⚠️ نتائج محفوظة سابقًا' }[src] || '';
        c.innerHTML = '📍 موقعك: <b>' + lat.toFixed(5) + '، ' + lon.toFixed(5) + '</b> • الدقة ≈ <b>' + Math.round(acc) + ' م</b>' + (srcTxt ? ' • المصدر: ' + srcTxt : '')
            + (bad ? '<div class="notice" style="margin-top:6px">⚠️ دقة موقعك ضعيفة، لذلك قد تظهر المساجد بعيدة أو ناقصة. على الآيفون: الإعدادات ← الخصوصية والأمان ← خدمات الموقع ← Safari ← فعّل «الموقع الدقيق». على الأندرويد: فعّل «دقة الموقع العالية» ثم أعد التحديد.</div>' : '')
            + '<div class="v103MBtns" style="margin-top:6px"><button type="button" onclick="findMosques()">🔄 تحديث موقعي بدقة</button><button type="button" onclick="window.open(\'https://www.google.com/maps?q=' + lat + ',' + lon + '\',\'_blank\')">🗺️ موقعي على الخريطة</button></div>';
    }
    async function v105Nom(lat, lon, st) {
        const out = [], seen = new Set();
        for (const d of [0.012, 0.04, 0.12]) {
            for (const q of ['مسجد', 'mosque']) {
                try {
                    const u = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=40&accept-language=ar&bounded=1&viewbox=${lon - d},${lat + d},${lon + d},${lat - d}&q=${encodeURIComponent(q)}`;
                    const r = await fetch(u);
                    if (!r.ok)
                        continue;
                    for (const x of await r.json()) {
                        const ok = (x.category === 'amenity' && x.type === 'place_of_worship') || (x.category === 'building' && x.type === 'mosque') || x.type === 'mosque';
                        if (!ok || seen.has(x.place_id))
                            continue;
                        seen.add(x.place_id);
                        out.push({ type: 'node', id: x.place_id, lat: +x.lat, lon: +x.lon, tags: { amenity: 'place_of_worship', religion: 'muslim', name: String(x.display_name || '').split(',')[0] || '' } });
                    }
                }
                catch (e) { }
                await new Promise(r => setTimeout(r, 1100));
            }
            if (out.length >= 8)
                break;
        }
        return out;
    }
    window.findMosques = async function (reuse) {
        const st = $('mosqueStatus'), list = $('mosqueList');
        if (!st || !list)
            return;
        mosqUI();
        if (!navigator.geolocation) {
            st.textContent = 'هذا المتصفح لا يدعم تحديد الموقع.';
            return;
        }
        let lat, lon, acc;
        const P = window.__v105Pos;
        if (reuse === true && P && Date.now() - P.t < 180000) {
            lat = P.lat;
            lon = P.lon;
            acc = P.acc;
        }
        else {
            st.textContent = '📍 جارٍ تحديد موقعك…';
            let pos;
            try {
                pos = await v105Gps(st);
            }
            catch (e) {
                st.innerHTML = '❌ تعذّر تحديد الموقع. اسمح للموقع من إعدادات المتصفح (وفعّل «الموقع الدقيق») ثم أعد المحاولة.<br><button type="button" class="primary" onclick="findMosques()" style="margin-top:8px">📍 إعادة المحاولة</button>';
                return;
            }
            lat = pos.coords.latitude;
            lon = pos.coords.longitude;
            acc = pos.coords.accuracy || 0;
            window.__v105Pos = { lat, lon, acc, t: Date.now() };
        }
        window.__v105Acc = acc;
        mosqPos = { lat, lon };
        v105LocCard(lat, lon, acc, '');
        try {
            setSelectedLocation(lat, lon, 'GPS • دقة ' + Math.round(acc) + 'م', acc);
            updateLocationLabels();
        }
        catch (e) { }
        const maxM = v105RadM();
        const stages = [500, 1500].filter(r => r < maxM);
        stages.push(maxM);
        const seq = ++window.__v105Seq;
        let ok = false;
        mosqAll = [];
        for (const R of stages) {
            if (seq !== window.__v105Seq)
                return;
            st.textContent = '🔎 جارٍ البحث حتى ' + (R < 1000 ? R + ' متر' : (R / 1000) + ' كم') + '…';
            const cl = Math.round(lat * 100) / 100, co = Math.round(lon * 100) / 100, RR = R + 1500;
            const a = `(around:${RR},${cl},${co})`;
            const q = `[out:json][timeout:40];(nwr["amenity"="place_of_worship"]["religion"="muslim"]${a};nwr["building"="mosque"]${a};nwr["place_of_worship"~"mosque|musalla"]${a};nwr["name"~"مسجد|جامع|مصلى|زاوية|mosque|masjid|jami|jama|musalla",i]["amenity"="place_of_worship"]${a};nwr["name:ar"~"مسجد|جامع|مصلى|زاوية"]["amenity"="place_of_worship"]${a};nwr["amenity"="mosque"]${a};nwr["religion"="muslim"]["building"]${a};);out center tags;`;
            let done = false;
            for (let attempt = 0; attempt < 2 && !done; attempt++) {
                try {
                    const els = await v105OvpCached(q, cl, co, R);
                    if (seq !== window.__v105Seq)
                        return;
                    done = true;
                    ok = true;
                    mosqAll = parseEls(els, lat, lon);
                    window.__v105Searched = R;
                    window.__v105Src = 'overpass';
                    mosqRender(R >= maxM);
                }
                catch (e) {
                    console.warn('overpass', R, attempt, e);
                    if (attempt === 0) {
                        st.textContent = '⏳ خادم الخرائط مشغول، أعيد المحاولة…';
                        await new Promise(r => setTimeout(r, 1800));
                    }
                }
            }
        }
        if (seq !== window.__v105Seq)
            return;
        if (ok) {
            v105LocCard(lat, lon, acc, 'overpass');
        }
        if (!ok) {
            st.textContent = '⏳ أجرّب مصدرًا بديلًا للخرائط…';
            try {
                const els = await v105Nom(lat, lon, st);
                if (seq !== window.__v105Seq)
                    return;
                mosqAll = parseEls(els, lat, lon);
                ok = mosqAll.length > 0;
                window.__v105Searched = maxM;
                window.__v105Src = 'nominatim';
                if (ok) {
                    v105LocCard(lat, lon, acc, 'nominatim');
                    mosqRender(true);
                    return;
                }
            }
            catch (e) {
                console.warn('nominatim', e);
            }
        }
        if (!ok) {
            try {
                const c = J('muslim-v103-mcache', null);
                if (c && hav(lat, lon, c.lat, c.lon) < 0.7) {
                    mosqAll = c.list.map(x => ({ ...x, d: hav(lat, lon, x.la, x.lo) }));
                    v105LocCard(lat, lon, acc, 'cache');
                    mosqRender(true);
                    return;
                }
            }
            catch (e) { }
            st.innerHTML = '❌ تعذّر الوصول لخدمة الخرائط الآن (قد تكون مشغولة أو محجوبة على شبكتك). <button type="button" class="primary" onclick="findMosques(true)">إعادة المحاولة</button><div class="mini" dir="ltr" style="text-align:left;word-break:break-all">' + ((window.__v105OvpErrs || []).slice(-4).join('<br>')) + '</div>';
            return;
        }
        LS.set('muslim-v103-mcache', JSON.stringify({ lat, lon, t: Date.now(), list: v105Dedupe(mosqAll).sort((x, y) => x.d - y.d).slice(0, 200).map(({ name, la, lo, musalla, women, addr, phone, unnamed }) => ({ name, la, lo, musalla, women, addr, phone, unnamed })) }));
        mosqRender(true);
    };
    const HAD = [['«إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى»', 'متفق عليه'], ['«من حُسن إسلام المرء تركه ما لا يعنيه»', 'رواه الترمذي'], ['«لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه»', 'متفق عليه'], ['«الكلمة الطيبة صدقة»', 'متفق عليه'], ['«تبسمك في وجه أخيك لك صدقة»', 'رواه الترمذي'], ['«خيركم من تعلّم القرآن وعلّمه»', 'رواه البخاري'], ['«الدين النصيحة»', 'رواه مسلم'], ['«من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت»', 'متفق عليه'], ['«أحبّ الأعمال إلى الله أدومها وإن قلّ»', 'متفق عليه'], ['«ليس الشديد بالصُّرَعة، إنما الشديد الذي يملك نفسه عند الغضب»', 'متفق عليه'], ['«المسلم من سلم المسلمون من لسانه ويده»', 'متفق عليه'], ['«اتق الله حيثما كنت، وأتبع السيئة الحسنة تمحها، وخالق الناس بخلق حسن»', 'رواه الترمذي']];
    const dkey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    setInterval(() => { try {
        const els = [window.audio || $('audio')];
        try {
            els.push(V101C.audio());
        }
        catch (e) { }
        document.querySelectorAll('audio').forEach(x => els.push(x));
        if (els.some(a => a && !a.paused && !a.ended && a.currentTime > 0)) {
            const s = J('muslim-v103-stats', {});
            s[dkey()] = (s[dkey()] || 0) + 5;
            const ks = Object.keys(s);
            if (ks.length > 60)
                delete s[ks[0]];
            LS.set('muslim-v103-stats', JSON.stringify(s));
        }
    }
    catch (e) { } }, 5000);
    window.v103ToolsExtra = function () {
        const i = Math.floor(Date.now() / 864e5) % HAD.length, h = HAD[i];
        const s = J('muslim-v103-stats', {});
        const days = Object.keys(s);
        let tot = 0, week = 0;
        const now = Date.now();
        days.forEach(k => { tot += s[k]; const p = k.split('-'); if (now - new Date(+p[0], +p[1] - 1, +p[2]).getTime() < 7 * 864e5)
            week += s[k]; });
        const m = x => Math.round(x / 60);
        return `<div class="card"><h3>📊 إحصائيات استماعي</h3><div class="v101Row"><div class="notice">اليوم<br><b>${m(s[dkey()] || 0)} د</b></div><div class="notice">آخر 7 أيام<br><b>${m(week)} د</b></div><div class="notice">الإجمالي<br><b>${m(tot)} د</b></div></div><p class="mini">تُحسب مدة الاستماع على جهازك فقط.</p></div>`;
    };
    window.v103Restart = function () { try {
        window.v80StartQuiz && window.v80StartQuiz();
    }
    catch (e) { } };
    const norm = s => String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().replace(/\s+/g, ' ').trim();
    const FIQH = /(ما حكم|حكم |يجوز|لا يجوز|هل يجوز|حلال|حرام|فتوي|فتوى|افتني|يبطل|تبطل|كفاره|هل يصح|هل تصح|مباح|مكروه|يفطر|مفطر|نجس|طهاره|طلاق|ربا|زكاه|ميراث|نصاب|مذهب|شرعا)/;
    const SECTIONS = [['readers', 'القراء والتلاوات', /قارئ|قراء|تلاو|استمع|سور|مقرئ|صوت/], ['repeatAyah', 'تكرار الآية', /تكرار|حفظ|كرر|ايه/], ['adhkar', 'الأذكار والأدعية', /ذكر|اذكار|دعاء|ادعيه|صباح|مساء/], ['ruqyah', 'الرقية الشرعية', /رقي|رقيه/], ['khatmah', 'ختمة القرآن', /ختم|ورد/], ['qibla', 'القبلة', /قبل|كعب|اتجاه/], ['mosques', 'المساجد القريبة', /مسجد|مساجد|مصلي|جامع/], ['children', 'عالم الأطفال', /طفل|اطفال|صغار|اسئله|قصص/], ['manasik', 'المناسك والتقويم', /مناسك|حج|عمر|تقويم|هجري|تاريخ|مناسب/], ['daily', 'أعمال اليوم والليلة', /اعمال|يوم|ليل/], ['modes', 'الأوضاع', /وضع|اوضاع|نوم/], ['settings', 'الإعدادات', /اعداد|ضبط|حساب|سحاب|نسخ/], ['downloads', 'تنزيلاتي', /تنزيل|تحميل|محمل/]];
    const EXT = [['mp3quran.net', 'موقع «إم بي ثري قرآن» (تلاوات كثيرة)'], ['islamhouse.com', 'موقع islamhouse.com (مواد ومسموعات)'], ['ar.islamway.net', 'موقع islamway.net (تلاوات ومحاضرات)']];
    function botAdd(h, who) { const m = $('v103Msgs'); if (!m)
        return; const d = document.createElement('div'); d.className = 'v103Msg ' + who; d.innerHTML = h; m.appendChild(d); m.scrollTop = m.scrollHeight; return d; }
    let greeted = false;
    function greet() { const m = $('v103Msgs'); if (!m)
        return; if (!m.children.length) {
        botAdd('أهلًا بك في موقع مِحْرَابِي 🌙<br>أنا مساعد التطبيق. اسألني عن أي شيء في محتوياته، مثل: «هل لديكم القارئ …؟» أو «هل توجد رقية …؟» أو «أين أجد الأذكار؟».<br><span class="mini">لا أجيب عن الفقه والفتاوى والأحكام.</span>', 'bot');
        botAdd('<div class="v103Chips">' + ['هل لديكم القارئ ماهر المعيقلي', 'هل لديكم رقية', 'أين أجد القبلة', 'هل توجد أذكار الصباح', 'كيف أغيّر حجم الخط', 'كيف أحمّل المصحف دون إنترنت'].map(x => `<button type="button" data-q="${E(x)}">${E(x)}</button>`).join('') + '</div>', 'bot');
    } }
    function btn(label, js) { return `<button type="button" class="v103Go" onclick="${js}">${E(label)}</button>`; }
    function ext(extra) { return '<div class="mini" style="margin-top:6px">قد تجده في: ' + EXT.map(x => `<a href="https://${x[0]}" target="_blank" rel="noopener">${E(x[1])}</a>`).join(' • ') + '</div>'; }
    const STOP = new Set(('هل لديكم عندكم يوجد توجد موجود موجوده اريد ابحث عن ابي اين اجد الشيخ القارئ قاري قارئ الاستماع الي في لدكم ممكن لو سمحت التطبيق الموقع هذا هذه لكم ما هو هي رقيه سوره السوره قراءه قراء مقرئ تلاوه صوت بصوت اسمع استمع اسمعني ودي ابغي ابغى اي هناك عندك لديك فيه بوجود وجود متوفر متوفره تتوفر يتوفر شيخ الشيخ قاري').split(' ').map(norm));
    const bare = w => w.replace(/^(ال|وال|بال|لل)/, '');
    function strip(q) { return norm(q).split(' ').filter(w => w && !STOP.has(w) && !STOP.has(bare(w)) && !/^(ال)?قار[يئ]?$/.test(w)).join(' '); }
    function answer(q) {
        const n = norm(q);
        if (!n)
            return null;
        if (FIQH.test(n))
            return 'عذرًا، لا أستطيع الإجابة عن الأمور الفقهية والأحكام والفتاوى. يُرجى سؤال أهل العلم الثقات أو جهة الإفتاء الرسمية في بلدك. 🤍 ويسعدني مساعدتك في أي شيء داخل التطبيق.';
        if (/^(سلام|السلام|مرحبا|اهلا|هلا)/.test(n) && n.length < 22)
            return 'وعليكم السلام ورحمة الله 🌙 كيف أساعدك في محتويات التطبيق؟';
        if (/شكرا|جزاك/.test(n))
            return 'وإياك، بارك الله فيك 🤍';
        const k = strip(q);
        const out = [];
        if (k.length >= 2 || /رقي/.test(n)) {
            const words = k.split(' ').filter(w => w.length > 1);
            const ws = words.map(bare).filter(w => w.length >= 2);
            const rl = (typeof RECITERS !== 'undefined' ? RECITERS : []).map((r, i) => ({ r, i, nm: norm(r.name).replace(/ /g, '') }));
            const kj = ws.join('');
            let scored = rl.map(x => ({ ...x, sc: (kj && x.nm.includes(kj) ? 10 : 0) + ws.filter(w => x.nm.includes(w)).length })).filter(x => x.sc > 0);
            const top = scored.reduce((m, x) => Math.max(m, x.sc), 0);
            scored = scored.filter(x => x.sc === top);
            const uniq = [];
            const seen = new Set();
            scored.forEach(h => { if (!seen.has(h.nm)) {
                seen.add(h.nm);
                uniq.push(h);
            } });
            if (uniq.length)
                out.push(`✅ نعم، وجدت في قسم القرّاء:<div>${uniq.slice(0, 8).map(h => btn('🎧 ' + h.r.name.replace('⭐ ', '') + (h.r.rewaya ? ' — ' + h.r.rewaya : ''), `show('readers');openReader(${h.i})`)).join('')}</div>`);
            if (typeof S !== 'undefined') {
                const si = S.findIndex(s => ws.length && ws.every(w => norm(s).includes(w)));
                if (si >= 0 && !out.length)
                    out.push(`🎧 سورة «${E(S[si])}» موجودة بأصوات قرّاء كثيرين: ${btn('افتح القرّاء', "show('readers')")} ${btn('🔁 كرّر آياتها', "show('repeatAyah')")}<div class="mini">المصحف المكتوب غير متاح الآن.</div>`);
            }
            if (/رقي/.test(n) || (k.length >= 2 && out.length === 0)) {
                try {
                    const rq = V103_RQ();
                    const found = rq.full.filter(f => words.some(w => norm(f.name).includes(w)));
                    if (/رقي/.test(n) || found.length) {
                        out.push(`🤍 الرقية الشرعية متوفرة صوتيًا (آيات الرقية بأصوات قرّاء + تسجيلات كاملة)${found.length ? ':<div class="mini">' + found.slice(0, 4).map(f => E(f.name)).join('<br>') + '</div>' : ''}${btn('افتح الرقية', "show('ruqyah');renderRuqyah()")}`);
                    }
                }
                catch (e) { }
            }
            try {
                const g = V103_ADK();
                if (g) {
                    const kk = words;
                    const kk2 = ws;
                    const gr = g.filter(x => kk2.length && kk2.every(w => norm(x.c).includes(w)));
                    const it = [];
                    g.forEach(x => (x.items || []).forEach(z => { if (kk2.length && kk2.every(w => norm(z.t || '').includes(w)))
                        it.push({ g: x, z }); }));
                    if (gr.length)
                        out.push(`📿 قسم «${E(gr[0].c)}» موجود في الأذكار والأدعية: ${btn('افتح', "show('adhkar');initAdhkarV27&&initAdhkarV27();setTimeout(()=>{const s=document.getElementById('adhkarSearchV27');if(s){s.value='" + E(k).replace(/'/g, '') + "';s.dispatchEvent(new Event('input'))}},700)")}`);
                    else if (it.length)
                        out.push(`📿 وجدت ذكرًا/دعاءً يطابق سؤالك في «${E(it[0].g.c)}»: <div class="mini">${E(String(it[0].z.t).slice(0, 120))}…</div>${btn('افتح الأذكار', "show('adhkar');initAdhkarV27&&initAdhkarV27()")}`);
                }
            }
            catch (e) { }
        }
        if (!out.length) {
            const sec = SECTIONS.filter(s => s[2].test(n));
            if (sec.length) {
                const x = sec[0];
                out.push(`ستجد ذلك في قسم «${x[1]}»: ${btn('افتح القسم', `show('${x[0]}')`)}`);
            }
        }
        if (/مصحف|اقرا.*قران|قراءه القران|نص القران/.test(n))
            return '📖 المصحف متاح: صفحات مصحف المدينة بالتشكيل الكامل، ويمكن تحميله للقراءة دون إنترنت.<div>' + btn('📖 افتح المصحف', "show('mushaf107')") + btn('🎧 القرّاء', "show('readers')") + btn('🕋 الختمة', "show('khatmah')") + '</div>';
        if (out.length)
            return out.join('<hr class="v103hr">');
        return 'لم أجد «' + E(q) + '» في محتويات التطبيق حاليًا. جرّب كتابة الاسم بشكل أبسط، أو تصفّح الأقسام من الرئيسية.' + ext();
    }
    document.addEventListener('submit', e => { if (e.target && e.target.id === 'v103Form') {
        e.preventDefault();
        const i = $('v103In'), q = i.value.trim();
        if (!q)
            return;
        i.value = '';
        botAdd(E(q), 'me');
        setTimeout(async () => { let a; const th = window.v105Ask ? botAdd('<span class="mini">⏳ أفكّر في سؤالك…</span>', 'bot') : null; try {
            a = window.v105Ask ? await window.v105Ask(q, answer) : answer(q);
        }
        catch (err) {
            console.error(err);
            try {
                a = answer(q);
            }
            catch (e2) {
                a = 'حدث خطأ بسيط، أعد صياغة سؤالك.';
            }
        } if (th && th.remove)
            th.remove(); botAdd(a || 'اكتب سؤالك عن التطبيق.', 'bot'); }, 250);
    } });
    document.addEventListener('click', e => {
        const c = e.target.closest && e.target.closest('.v103Chips button');
        if (c) {
            $('v103In').value = c.dataset.q;
            $('v103Form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
        if (e.target.closest && e.target.closest('[data-child-tab="questions"]'))
            setTimeout(() => { const b = window.v103BankName && v103BankName(); document.querySelectorAll('#v103BankTabs button').forEach(x => x.classList.toggle('primary', x.dataset.b === b)); }, 150);
    });
    function setupSettings() {
        const g = [...document.querySelectorAll('#settings .stgGroup')].find(x => /التخزين/.test((x.querySelector('h3') || {}).textContent || ''));
        if (g && !$('v103DlRow')) {
            const r = document.createElement('div');
            r.id = 'v103DlRow';
            r.className = 'stgRow';
            r.innerHTML = '<div><b>📥 تنزيلاتي</b><small>كل ما حمّلته داخل التطبيق: عرض وحذف</small></div><button type="button" onclick="show(\'downloads\')">فتح</button>';
            g.appendChild(r);
        }
    }
    function boot() { homeTiles(); syncMini(); setupSettings(); setTimeout(setupSettings, 1500); }
    if (document.readyState === 'complete')
        setTimeout(boot, 200);
    else
        window.addEventListener('load', () => setTimeout(boot, 300));
})();
