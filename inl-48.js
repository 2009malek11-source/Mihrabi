
(function () {
    'use strict';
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
    const $ = id => document.getElementById(id);
    function bindSel(id, key, def, cb) { const e = $(id); if (!e || e.__b)
        return; e.__b = 1; e.value = LS.get(key, def); e.onchange = () => { LS.set(key, e.value); cb && cb(e.value); }; }
    function bindSw(id, key, def, cb) { const e = $(id); if (!e || e.__b)
        return; e.__b = 1; e.checked = LS.get(key, def) === '1'; e.onchange = () => { LS.set(key, e.checked ? '1' : '0'); cb && cb(e.checked); }; }
    const root = document.documentElement;
    function applyLook() {
        root.classList.toggle('warmMode', LS.get('muslim-v101-warm', '0') === '1');
        const lh = ({ n: '2', w: '2.4', x: '2.9' })[LS.get('muslim-v101-adk-lh', 'n')] || '2';
        root.style.setProperty('--adk-lh', lh);
        root.style.setProperty('--adk-align', LS.get('muslim-v101-adk-align', 'start') === 'center' ? 'center' : 'start');
        root.classList.toggle('noAnim', LS.get('muslim-v101-noanim', '0') === '1');
        const rd = ({ s: '10px', m: '18px', l: '26px' })[LS.get('muslim-v101-radius', 'm')] || '18px';
        root.style.setProperty('--r101', rd);
    }
    function hiddenTiles() { try {
        return JSON.parse(LS.get('muslim-v101-hidden-tiles', '[]')) || [];
    }
    catch (e) {
        return [];
    } }
    function applyTiles() {
        const h = hiddenTiles();
        document.querySelectorAll('.menu .tile').forEach(t => { const n = (t.querySelector('b') || {}).textContent || ''; t.style.display = h.indexOf(n.trim()) >= 0 ? 'none' : ''; });
    }
    function buildTilesBox() {
        const box = $('stgTilesBox');
        if (!box)
            return;
        const h = hiddenTiles();
        const names = [...document.querySelectorAll('.menu .tile b')].map(b => b.textContent.trim()).filter(Boolean);
        box.innerHTML = names.map(n => `<label class="stgChk"><input type="checkbox" data-t="${n.replace(/"/g, '&quot;')}" ${h.indexOf(n) < 0 ? 'checked' : ''}> ${n}</label>`).join('');
        box.querySelectorAll('input').forEach(i => i.onchange = () => { let hh = hiddenTiles(); const n = i.dataset.t; hh = hh.filter(x => x !== n); if (!i.checked)
            hh.push(n); LS.set('muslim-v101-hidden-tiles', JSON.stringify(hh)); applyTiles(); });
    }
    async function storageInfo() {
        const el = $('stgStorage');
        if (!el)
            return;
        let n = 0, bytes = 0;
        try {
            if (window.caches) {
                const c = await caches.open('muslim-audio-v1');
                const ks = await c.keys();
                n = ks.length;
                for (const k of ks) {
                    const r = await c.match(k);
                    if (r) {
                        const l = +r.headers.get('content-length');
                        if (l)
                            bytes += l;
                        else {
                            try {
                                bytes += (await r.clone().blob()).size;
                            }
                            catch (e) { }
                        }
                    }
                }
            }
        }
        catch (e) { }
        el.textContent = n ? `${n} ملفًا صوتيًا محمّلًا (${(bytes / 1048576).toFixed(1)} م.ب)` : 'لا توجد ملفات صوتية محمّلة.';
    }
    window.v101ClearAudio = async function () {
        if (!confirm('حذف كل الملفات الصوتية المحمّلة للاستماع بلا إنترنت؟'))
            return;
        try {
            await caches.delete('muslim-audio-v1');
        }
        catch (e) { }
        storageInfo();
    };
    window.v101ResetSettings = function () {
        if (!confirm('إعادة كل إعدادات التشغيل والمظهر الإضافية إلى الوضع الافتراضي؟ (لا تُحذف المفضلة ولا الختمة)'))
            return;
        try {
            Object.keys(localStorage).filter(k => /^muslim-v10[01]-(speed|gap|sleep-min|mode-rec|wake|accent|adkfont|repeat-gap)|^muslim-v101-(?!khatmah)/.test(k)).forEach(k => localStorage.removeItem(k));
        }
        catch (e) { }
        location.reload();
    };
    window.v101InitSettings = function () {
        accordion();
        if (!$('stgStart'))
            return;
        const rc = $('stgRepCount');
        bindSel('stgStart', 'muslim-v101-start', 'home');
        bindSel('stgRepCount', 'muslim-v101-repeat-count', '0');
        const rr = $('stgRepRec');
        if (rr && !rr.options.length && window.V100_REC) {
            rr.innerHTML = V100_REC.list.map((x, i) => `<option value="${i}">${x[0]}</option>`).join('');
        }
        bindSel('stgRepRec', 'muslim-v101-repeat-rec', '0');
        bindSel('stgVol', 'muslim-v101-vol', '1', () => { });
        bindSel('stgFade', 'muslim-v101-fade', '7');
        bindSel('stgAdkLh', 'muslim-v101-adk-lh', 'n', applyLook);
        bindSel('stgAdkAlign', 'muslim-v101-adk-align', 'start', applyLook);
        bindSel('stgRadius', 'muslim-v101-radius', 'm', applyLook);
        bindSw('stgWarm', 'muslim-v101-warm', '0', applyLook);
        bindSw('stgNoAnim', 'muslim-v101-noanim', '0', applyLook);
        bindSw('stgVibrate', 'muslim-v101-vibrate', '1');
        bindSw('stgAdkNext', 'muslim-v101-adk-next', '0');
        bindSw('stgLoopAll', 'muslim-v101-loopall', '0');
        bindSw('stgDimClock', 'muslim-v101-dimclock', '1');
        bindSw('stgDimDefault', 'muslim-v101-dim', '1');
        bindSw('stgBgKeep', 'muslim-v101-bgkeep', '1');
        buildTilesBox();
        storageInfo();
    };
    function accordion() {
        const sec = $('settings');
        if (!sec || sec.__acc)
            return;
        sec.__acc = 1;
        sec.querySelectorAll('.stgGroup').forEach(g => { const h = g.querySelector(':scope>h3'); if (h) {
            h.setAttribute('role', 'button');
            h.setAttribute('tabindex', '0');
            h.setAttribute('aria-expanded', 'false');
        } });
        sec.addEventListener('click', e => { const h = e.target.closest('.stgGroup>h3'); if (!h)
            return; const g = h.parentNode; const o = !g.classList.contains('open'); g.classList.toggle('open', o); h.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o)
            setTimeout(() => h.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50); });
        sec.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.stgGroup>h3')) {
            e.preventDefault();
            e.target.click();
        } });
    }
    applyLook();
    const start = () => {
        applyTiles();
        setTimeout(window.v101InitSettings, 300);
        const sp = LS.get('muslim-v101-start', 'home');
        if (sp !== 'home' && !new URLSearchParams(location.search).get('open')) {
            setTimeout(() => { try {
                show(sp);
                if (sp === 'khatmah')
                    renderKhatmah();
            }
            catch (e) { } }, 400);
        }
    };
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start);
    else
        start();
    window.addEventListener('load', () => setTimeout(() => { applyTiles(); window.v101InitSettings(); }, 800));
    const ps = window.show;
    window.show = function (id) { const r = ps.apply(this, arguments); if (id === 'settings')
        setTimeout(() => { window.v101InitSettings(); buildTilesBox(); storageInfo(); try {
            v100InitSettings();
        }
        catch (e) { } }, 50); if (id === 'khatmah')
        setTimeout(() => { try {
            renderKhatmah();
        }
        catch (e) { } }, 0); return r; };
})();
