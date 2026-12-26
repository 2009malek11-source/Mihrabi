
(function () {
    'use strict';
    const E = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const LS = { get(k) { try {
            return JSON.parse(localStorage.getItem(k) || 'null');
        }
        catch (e) {
            return null;
        } }, set(k, v) { try {
            localStorage.setItem(k, JSON.stringify(v));
        }
        catch (e) { } } };
    const strip = s => String(s || '').replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    function hash(s) { let h = 5381; s = String(s); for (let i = 0; i < s.length; i++)
        h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
    const SRC = ['https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/adhkar.json', 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main/adhkar.json', 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master/adhkar.json', 'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@master/adhkar.json'];
    const BASES = ['https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main', 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main', 'https://raw.githubusercontent.com/rn0x/Adhkar-json/master'];
    const CACHE_KEY = 'muslim-v100-adhkar-data';
    const QUICK = [['صباح', '🌅 الصباح', /صباح/], ['مساء', '🌇 المساء', /مساء/], ['نوم', '🌙 النوم', /النوم/], ['استيقاظ', '☀️ الاستيقاظ', /استيقاظ|الانتباه|اليقظ/], ['بعد الصلاة', '🕌 بعد الصلاة', /بعد الصلاة|بعد السلام/], ['منزل', '🏠 المنزل', /المنزل|البيت/], ['مسجد', '🕌 المسجد', /المسجد/], ['سفر', '🧳 السفر', /السفر|الركوب/], ['استغفار', '🤍 الاستغفار', /الاستغفار|التوبه|التوبة/]];
    window.V103_ADK = () => groups;
    let groups = null, loading = null, audioEl = null, playingId = null, netTried = false;
    const view = { mode: 'cat', cat: 0, q: '', limit: 30 };
    let lastSig = '', counts = {};
    function getKind() { try {
        return currentAdhkarKind;
    }
    catch (e) {
        return 'صباح';
    } }
    function setKind(k) { try {
        currentAdhkarKind = k;
    }
    catch (e) { } }
    function syncKind() { if (!groups)
        return; let k = '__other'; if (view.mode === 'cat') {
        const g = groups[view.cat];
        if (g) {
            const q = QUICK.find(x => x[2].test(strip(g.c)) || x[2].test(g.c));
            if (q)
                k = q[0];
        }
    } setKind(k); }
    function norm(j) {
        const arr = Array.isArray(j) ? j : (j && (j.data || j.adhkar || j.items)) || [];
        const out = [];
        for (const g of arr) {
            const items = [];
            for (const z of (g.array || g.items || [])) {
                const t = String(z.text || '').trim();
                if (!t)
                    continue;
                items.push({ t, n: Math.max(1, parseInt(z.count) || 1), a: String(z.audio || '') });
            }
            if (items.length)
                out.push({ c: String(g.category || 'أذكار وأدعية'), ga: String(g.audio || ''), items });
        }
        return out;
    }
    function embedded() {
        const names = { 'صباح': 'أذكار الصباح', 'مساء': 'أذكار المساء', 'نوم': 'أذكار النوم', 'بعد الصلاة': 'أذكار بعد الصلاة', 'صلاة': 'أذكار الصلاة', 'طعام': 'أذكار الطعام', 'استيقاظ': 'أذكار الاستيقاظ', 'منزل': 'أذكار المنزل', 'مسجد': 'أذكار المسجد', 'سفر': 'أدعية السفر', 'استغفار': 'الاستغفار' };
        try {
            return Object.entries(window.ADHKAR || ADHKAR).map(([k, arr]) => ({ c: names[k] || k, ga: '', items: (arr || []).map(z => ({ t: z.text, n: z.count || 1, a: '' })) })).filter(g => g.items.length);
        }
        catch (e) {
            return [];
        }
    }
    async function getJSON(url, ms) {
        const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const t = setTimeout(() => { try {
            ctl && ctl.abort();
        }
        catch (e) { } }, ms || 9000);
        try {
            const r = await fetch(url, ctl ? { signal: ctl.signal } : {});
            if (!r.ok)
                throw Error('http ' + r.status);
            return await r.json();
        }
        finally {
            clearTimeout(t);
        }
    }
    async function fromNetwork() {
        for (const u of SRC) {
            try {
                const g = norm(await getJSON(u));
                if (g.length > 5)
                    return g;
            }
            catch (e) { }
        }
        return null;
    }
    function ensureData() {
        if (groups)
            return Promise.resolve(groups);
        if (loading)
            return loading;
        loading = (async () => {
            const cached = LS.get(CACHE_KEY);
            if (Array.isArray(cached) && cached.length > 5) {
                groups = cached;
                if (!netTried) {
                    netTried = true;
                    fromNetwork().then(g => { if (g) {
                        LS.set(CACHE_KEY, g);
                        if (g.length !== groups.length) {
                            groups = g;
                            lastSig = '';
                        }
                    } }).catch(() => { });
                }
            }
            else {
                netTried = true;
                const g = await fromNetwork();
                if (g) {
                    groups = g;
                    LS.set(CACHE_KEY, g);
                }
                else {
                    groups = embedded();
                    groups._offline = true;
                }
            }
            loading = null;
            return groups;
        })();
        return loading;
    }
    function audioUrl(path, base) {
        if (!path)
            return '';
        if (/^https?:\/\//i.test(path))
            return path;
        return (base || BASES[0]) + (path.charAt(0) === '/' ? '' : '/') + path;
    }
    function items() {
        if (!groups)
            return [];
        if (view.mode === 'search') {
            const q = strip(view.q).trim();
            if (!q)
                return [];
            const out = [];
            groups.forEach((g, gi) => g.items.forEach((z, i) => { if (MSH(strip(z.t),q) || MSH(strip(g.c),q))
                out.push({ g, gi, z, i }); }));
            return out;
        }
        if (view.mode === 'favs') {
            const out = [];
            groups.forEach((g, gi) => g.items.forEach((z, i) => { if (isFav(g, z))
                out.push({ g, gi, z, i }); }));
            return out;
        }
        const g = groups[view.cat];
        if (!g)
            return [];
        return g.items.map((z, i) => ({ g, gi: view.cat, z, i }));
    }
    const favs = () => { try {
        return (readFavStore().adhkar || []);
    }
    catch (e) {
        return [];
    } };
    const itemId = (g, z) => 'adk-' + hash(g.c + '|' + z.t);
    function isFav(g, z) { const id = itemId(g, z); const t = strip(z.t); return favs().some(f => String(f.id) === id || (f.text && strip(f.text) === t)); }
    function cardHTML(o) {
        const { g, gi, z, i } = o;
        const id = itemId(g, z);
        const aud = z.a || g.ga;
        const c = counts[id] || 0;
        return `<article class="adk" data-id="${E(id)}" data-g="${gi}" data-i="${i}">
 <p class="adkText">${E(z.t)}</p>
 <div class="adkMeta">${E(g.c)} • التكرار: ${z.n}</div>
 <div class="adkActs">
  ${z.n > 1 ? `<button type="button" class="adkBtn adkCnt" data-act="cnt">${c} / ${z.n}</button>` : `<button type="button" class="adkBtn adkCnt" data-act="cnt">${c ? '✓ تم' : 'اضغط عند القراءة'}</button>`}
  ${aud ? `<button type="button" class="adkBtn adkPlay" data-act="play">▶ استماع</button>` : `<span class="adkNoAudio">لا يتوفر تسجيل</span>`}
  ${aud ? `<button type="button" class="adkBtn adkDl" data-act="dl">⬇️ تحميل</button>` : ''}
  <button type="button" class="adkBtn adkFav ${isFav(g, z) ? 'on' : ''}" data-act="fav">${isFav(g, z) ? '★' : '☆'}</button>
  <button type="button" class="adkBtn" data-act="copy" aria-label="نسخ">📋</button><button type="button" class="adkBtn" data-act="share" aria-label="مشاركة">📤</button>
 </div></article>`;
    }
    function render(force) {
        const box = document.getElementById('adhkarList');
        if (!box)
            return;
        const sig = [view.mode, view.cat, view.q, view.limit, groups ? groups.length : -1].join('|');
        if (!force && sig === lastSig && box.firstChild)
            return;
        lastSig = sig;
        if (!groups) {
            box.innerHTML = '<div class="notice">⏳ جارٍ تحميل الأذكار والأدعية…</div>';
            return;
        }
        renderChips();
        syncKind();
        if (view.mode === 'all') {
            box.innerHTML = `<div class="adkCats">${groups.map((g, i) => `<button type="button" class="adkCat" data-cat="${i}"><b>${E(g.c)}</b><small>${g.items.length} ${g.items.length > 10 ? 'ذكرًا' : 'أذكار'}</small></button>`).join('')}</div>`;
            return;
        }
        const list = items();
        const note = groups._offline ? '<div class="notice" style="margin-bottom:10px">أنت غير متصل: تظهر النصوص المحفوظة داخل التطبيق دون التسجيلات الصوتية. عند عودة الاتصال تُحمَّل كل الأذكار والتسجيلات.</div>' : '';
        let head = '';
        if (view.mode === 'cat' && groups[view.cat])
            head = `<div class="adkHead"><b>${E(groups[view.cat].c)}</b><span>${groups[view.cat].items.length} ذكر</span><button type="button" class="adkPlayAll" data-act="playall">▶ تشغيل الكل متتاليًا</button><button type="button" class="adkReset" data-act="reset">↺ تصفير العدّادات</button></div>`;
        if (view.mode === 'favs')
            head = `<div class="adkHead"><b><svg class="idStar" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z"/></svg> المفضلة</b><span>${list.length}</span></div>`;
        if (view.mode === 'search')
            head = `<div class="adkHead"><b>نتائج البحث</b><span>${list.length}</span></div>`;
        if (!list.length) {
            box.innerHTML = note + head + '<div class="card favEmpty">لا توجد نتائج مطابقة.</div>';
            return;
        }
        const shown = list.slice(0, view.limit);
        box.innerHTML = note + head + shown.map(cardHTML).join('') + (list.length > shown.length ? `<button type="button" class="adkMore" data-act="more">عرض المزيد (${list.length - shown.length})</button>` : '');
        markDl();
    }
    function renderChips() {
        const ch = document.getElementById('adkChips');
        if (!ch || !groups)
            return;
        const active = view.mode === 'cat' ? view.cat : -1;
        const used = new Set();
        const chips = QUICK.map(q => { const gi = groups.findIndex(g => q[2].test(strip(g.c)) || q[2].test(g.c)); if (gi < 0 || used.has(gi))
            return ''; used.add(gi); return `<button type="button" class="adkChip ${active === gi && view.mode === 'cat' ? 'on' : ''}" data-cat="${gi}">${q[1]}</button>`; }).join('');
        ch.innerHTML = chips + `<button type="button" class="adkChip ${view.mode === 'favs' ? 'on' : ''}" data-mode="favs"><svg class="idStar" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z"/></svg> المفضلة</button><button type="button" class="adkChip ${view.mode === 'all' ? 'on' : ''}" data-mode="all">📚 كل الفئات</button>`;
    }
    function findCat(kind) {
        if (!groups)
            return 0;
        const q = QUICK.find(x => x[0] === kind);
        const re = q ? q[2] : new RegExp(strip(kind));
        const gi = groups.findIndex(g => re.test(strip(g.c)) || re.test(g.c));
        return gi < 0 ? 0 : gi;
    }
    function stopAudio() { try {
        if (audioEl) {
            audioEl.pause();
            audioEl.removeAttribute('src');
            audioEl.load();
        }
    }
    catch (e) { } playingId = null; document.querySelectorAll('.adkPlay.playing').forEach(b => { b.classList.remove('playing'); b.textContent = '▶ استماع'; }); }
    function play(btn) {
        const card = btn.closest('.adk');
        if (!card)
            return;
        const id = card.dataset.id;
        if (playingId === id) {
            stopAudio();
            return;
        }
        const o = items().find(x => itemId(x.g, x.z) === id);
        if (!o)
            return;
        const path = o.z.a || o.g.ga;
        if (!path)
            return;
        stopAudio();
        try {
            const qa = document.getElementById('audio');
            if (qa && !qa.paused)
                qa.pause();
        }
        catch (e) { }
        if (!audioEl) {
            audioEl = new Audio();
            audioEl.preload = 'none';
            audioEl.setAttribute('playsinline', '');
        }
        let bi = 0;
        playingId = id;
        btn.classList.add('playing');
        btn.textContent = '⏳ جارٍ التحميل…';
        const setSrc = () => { audioEl.src = audioUrl(path, BASES[bi]); audioEl.load(); const p = audioEl.play(); if (p && p.catch)
            p.catch(() => { }); };
        audioEl.onplaying = () => { if (playingId === id)
            btn.textContent = '⏸ إيقاف'; };
        audioEl.onended = () => { if (playingId === id) {
            stopAudio();
        } };
        audioEl.onerror = () => { if (playingId !== id)
            return; if (bi < BASES.length - 1 && !/^https?:/i.test(path)) {
            bi++;
            setSrc();
        }
        else {
            stopAudio();
            btn.textContent = 'تعذّر التحميل — أعد المحاولة';
        } };
        V101C.playableSrc(fileUrls(path)).then(src => { if (playingId !== id)
            return; if (src) {
            audioEl.src = src;
            audioEl.load();
            const p = audioEl.play();
            if (p && p.catch)
                p.catch(() => { });
        }
        else
            setSrc(); }).catch(() => setSrc());
    }
    function fileUrls(path) { return /^https?:/i.test(path) ? [path] : BASES.map(b => audioUrl(path, b)); }
    async function download(btn) {
        const card = btn.closest('.adk');
        if (!card || btn.dataset.busy)
            return;
        const o = items().find(x => itemId(x.g, x.z) === card.dataset.id);
        if (!o)
            return;
        const path = o.z.a || o.g.ga;
        if (!path)
            return;
        const urls = fileUrls(path);
        const old = btn.textContent;
        btn.dataset.busy = '1';
        btn.textContent = '⏳ 0%';
        try {
            await V101C.downloadAll([urls], { onProgress: p => { btn.textContent = '⏳ ' + Math.round(p * 100) + '%'; } });
            try {
                window.V103 && V103.reg('adk:' + hash(path), { label: (o.g.c || 'ذكر') + ' — ' + String(o.z.t || '').slice(0, 40), kind: 'ذكر/دعاء', urls: [urls] });
            }
            catch (e) { }
            btn.replaceWith(dlBadge());
            return;
        }
        catch (e) {
            btn.textContent = 'تعذّر التحميل';
        }
        setTimeout(() => { btn.textContent = old; delete btn.dataset.busy; }, 2500);
    }
    async function pathCached(path) { try {
        for (const u of fileUrls(path)) {
            if (await V101C.isCached([u]))
                return true;
        }
    }
    catch (e) { } return false; }
    function dlBadge() { const sp = document.createElement('span'); sp.className = 'adkBtn adkDone'; sp.textContent = '✅ محمّل'; return sp; }
    function markDl() { document.querySelectorAll('#adhkarList .adkDl[data-act="dl"]').forEach(async (b) => { if (b.dataset.chk)
        return; b.dataset.chk = '1'; const card = b.closest('.adk'); if (!card)
        return; const o = items().find(x => itemId(x.g, x.z) === card.dataset.id); if (!o)
        return; const path = o.z.a || o.g.ga; if (path && await pathCached(path) && b.isConnected)
        b.replaceWith(dlBadge()); }); }
    function textOf(btn) { const card = btn.closest('.adk'); if (!card)
        return ''; const o = items().find(x => itemId(x.g, x.z) === card.dataset.id); return o ? `${o.z.t}\n\n— ${o.g.c} • مِحْرَابِي` : ''; }
    async function copyText(btn) { const t = textOf(btn); if (!t)
        return; try {
        await navigator.clipboard.writeText(t);
    }
    catch (e) {
        const ta = document.createElement('textarea');
        ta.value = t;
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
        }
        catch (x) { }
        ta.remove();
    } const o = btn.textContent; btn.textContent = '✅'; setTimeout(() => btn.textContent = o, 1200); }
    async function shareText(btn) { const t = textOf(btn); if (!t)
        return; try {
        if (navigator.share) {
            await navigator.share({ text: t });
            return;
        }
    }
    catch (e) {
        if (e && e.name === 'AbortError')
            return;
    } copyText(btn); }
    function tracksOf(gi) {
        const g = groups && groups[gi];
        if (!g)
            return [];
        return g.items.map(z => { const p = z.a || g.ga; if (!p)
            return null; const urls = /^https?:/i.test(p) ? [p] : BASES.map(b => audioUrl(p, b)); return { label: g.c, text: z.t, urls, join: true }; }).filter(Boolean);
    }
    function playAll() {
        const gi = view.cat, g = groups && groups[gi];
        if (!g)
            return;
        const tr = tracksOf(gi);
        if (!tr.length) {
            alert('التسجيلات الصوتية غير متاحة الآن (تحتاج اتصالًا بالإنترنت).');
            return;
        }
        stopAudio();
        if (window.v100PlayQueue)
            window.v100PlayQueue(tr, { title: g.c });
    }
    window.v100AdhkarTracks = async function (kind) { await ensureData(); return tracksOf(findCat(kind)); };
    function toggleFav(btn) {
        const card = btn.closest('.adk');
        if (!card)
            return;
        const gi = +card.dataset.g, i = +card.dataset.i;
        const g = groups[gi], z = g && g.items[i];
        if (!z)
            return;
        const x = readFavStore();
        x.adhkar = Array.isArray(x.adhkar) ? x.adhkar : [];
        const id = itemId(g, z), t = strip(z.t);
        const idx = x.adhkar.findIndex(f => String(f.id) === id || (f.text && strip(f.text) === t));
        if (idx >= 0)
            x.adhkar.splice(idx, 1);
        else
            x.adhkar.push({ id, text: z.t, category: g.c, count: z.n, kind: g.c });
        writeFavStore(x);
        const on = idx < 0;
        btn.classList.toggle('on', on);
        btn.textContent = on ? '★' : '☆';
    }
    function count(btn) {
        const card = btn.closest('.adk');
        if (!card)
            return;
        const id = card.dataset.id;
        const gi = +card.dataset.g, i = +card.dataset.i;
        const z = groups[gi].items[i];
        let c = (counts[id] || 0) + 1;
        if (c > z.n) {
            c = 0;
        }
        counts[id] = c;
        btn.textContent = z.n > 1 ? `${c} / ${z.n}` : (c ? '✓ تم' : 'اضغط عند القراءة');
        btn.classList.toggle('done', c === z.n);
        if (c === z.n) {
            if (navigator.vibrate && localStorage.getItem('muslim-v101-vibrate') !== '0') {
                try {
                    navigator.vibrate(30);
                }
                catch (e) { }
            }
            if (localStorage.getItem('muslim-v101-adk-next') === '1') {
                const nx = card.nextElementSibling;
                if (nx && nx.classList.contains('adk'))
                    setTimeout(() => nx.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350);
            }
        }
    }
    function onClick(e) {
        const t = e.target.closest('[data-act],[data-cat],[data-mode]');
        if (!t)
            return;
        if (t.dataset.cat != null && t.dataset.cat !== '') {
            view.mode = 'cat';
            view.cat = +t.dataset.cat;
            view.q = '';
            view.limit = 30;
            const s = document.getElementById('adhkarSearchV27');
            if (s)
                s.value = '';
            render(true);
            return;
        }
        if (t.dataset.mode === 'all') {
            view.mode = 'all';
            render(true);
            return;
        }
        if (t.dataset.mode === 'favs') {
            view.mode = 'favs';
            view.limit = 60;
            render(true);
            return;
        }
        const a = t.dataset.act;
        if (a === 'play')
            play(t);
        else if (a === 'fav')
            toggleFav(t);
        else if (a === 'cnt')
            count(t);
        else if (a === 'more') {
            view.limit += 30;
            render(true);
        }
        else if (a === 'playall')
            playAll();
        else if (a === 'copy')
            copyText(t);
        else if (a === 'share')
            shareText(t);
        else if (a === 'reset') {
            counts = {};
            render(true);
        }
        else if (a === 'dl')
            download(t);
    }
    let searchTimer = null;
    function onSearch(e) {
        clearTimeout(searchTimer);
        const v = e.target.value;
        searchTimer = setTimeout(() => { view.q = v; view.limit = 30; if (strip(v).trim()) {
            view.mode = 'search';
        }
        else {
            view.mode = 'cat';
        } render(true); }, 200);
    }
    function wire() {
        const page = document.getElementById('adhkar');
        if (!page || page.__adkWired)
            return;
        page.__adkWired = true;
        page.addEventListener('click', onClick);
        const s = document.getElementById('adhkarSearchV27');
        if (s) {
            s.oninput = null;
            s.addEventListener('input', onSearch);
        }
    }
    async function init() {
        wire();
        if (!groups)
            render(true);
        await ensureData();
        if (!view.__init) {
            view.__init = true;
            view.cat = findCat(getKind());
        }
        render();
    }
    window.initAdhkarV27 = init;
    window.renderAdhkar = function (kind) {
        wire();
        const k = (typeof kind === 'string') ? kind : '';
        ensureData().then(() => {
            if (k && k.indexOf('__') !== 0 && !(view.__init && k === getKind())) {
                view.mode = 'cat';
                view.q = '';
                view.cat = findCat(k);
                view.__init = true;
                const s = document.getElementById('adhkarSearchV27');
                if (s)
                    s.value = '';
            }
            render();
        });
        if (!groups)
            render();
    };
    window.openAdhkarFavorite = function (text, category) {
        show('adhkar');
        wire();
        ensureData().then(() => {
            const s = document.getElementById('adhkarSearchV27');
            const t = String(text || '').slice(0, 60);
            view.mode = 'search';
            view.q = t;
            view.limit = 30;
            view.__init = true;
            if (s)
                s.value = t;
            render(true);
            setTimeout(() => { const c = document.querySelector('#adhkarList .adk'); if (c)
                c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
        });
    };
    window.stopAdhkarAudio = stopAudio;
})();
