
(function () {
    'use strict';
    const E = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const J = (k, d) => { try {
        const v = JSON.parse(localStorage.getItem(k) || 'null');
        return v == null ? d : v;
    }
    catch (e) {
        return d;
    } };
    const W = (k, v) => { try {
        localStorage.setItem(k, JSON.stringify(v));
    }
    catch (e) { } };
    const K_POS = 'quran-m09-v27-khatmah', K_PLAN = 'muslim-v101-khatmah-plan', K_LOG = 'muslim-v101-khatmah-log', K_DONE = 'muslim-v101-khatmah-done';
    const AY = () => V100_REC.AY;
    const OFF = () => { const o = []; let t = 0; for (const n of AY()) {
        o.push(t);
        t += n;
    } return o; };
    const TOTAL = 6236;
    const JUZ = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
    const sName = n => (typeof S !== 'undefined' && S[n - 1]) || ('سورة ' + n);
    const toG = (s, a) => OFF()[s - 1] + a;
    function fromG(g) { g = Math.max(0, Math.min(TOTAL, g)); if (g === 0)
        return { s: 1, a: 0 }; const o = OFF(); let s = 1; for (let i = 0; i < 114; i++) {
        if (o[i] < g)
            s = i + 1;
        else
            break;
    } return { s, a: g - o[s - 1] }; }
    function juzOf(g) { if (g <= 0)
        return 0; let j = 1; for (let i = 0; i < 30; i++) {
        if (toG(JUZ[i][0], JUZ[i][1]) <= g)
            j = i + 1;
    } return j; }
    const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const dnum = s => { const p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); };
    const posG = () => { const p = J(K_POS, { surah: 1, ayah: 0 }); return toG(+p.surah || 1, +p.ayah || 0); };
    function setG(g, logIt) {
        const old = posG();
        g = Math.max(0, Math.min(TOTAL, g));
        const p = fromG(g);
        W(K_POS, { surah: p.s, ayah: p.a });
        if (logIt && g > old) {
            const L = J(K_LOG, []);
            const t = today();
            const last = L[L.length - 1];
            if (last && last.d === t) {
                last.to = g;
                last.n += g - old;
            }
            else
                L.push({ d: t, from: old, to: g, n: g - old });
            W(K_LOG, L.slice(-400));
        }
        if (g >= TOTAL) {
            W(K_DONE, (J(K_DONE, 0) || 0) + 1);
            setTimeout(() => alert('🎉 بارك الله فيك، أتممت ختمة القرآن الكريم!\nاللهم ارحمنا بالقرآن واجعله لنا إمامًا ونورًا وهدًى ورحمة.'), 50);
            W(K_POS, { surah: 1, ayah: 0 });
            W(K_PLAN, null);
        }
    }
    function streak() {
        const L = J(K_LOG, []);
        const days = new Set(L.map(x => x.d));
        let n = 0;
        let d = dnum(today());
        if (!days.has(today()))
            d--;
        for (;; d--) {
            const dt = new Date(d * 864e5);
            const k = dt.getUTCFullYear() + '-' + String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
            if (days.has(k))
                n++;
            else
                break;
        }
        return n;
    }
    function readToday() { const t = today(); return (J(K_LOG, []) || []).filter(x => x.d === t).reduce((a, x) => a + x.n, 0); }
    function plan() { return J(K_PLAN, null); }
    function planInfo() {
        const p = plan();
        if (!p)
            return null;
        const g = posG();
        const elapsed = Math.max(0, dnum(today()) - dnum(p.start));
        const daysLeft = Math.max(1, p.days - elapsed);
        const left = TOTAL - g;
        const perDay = Math.ceil(TOTAL / p.days);
        const need = Math.ceil(left / daysLeft);
        const expected = Math.min(TOTAL, perDay * (elapsed));
        const diff = g - expected;
        const endMs = (dnum(p.start) + p.days) * 864e5;
        return { p, elapsed, daysLeft, left, perDay, need, diff, end: new Date(endMs) };
    }
    function pages(n) { return Math.round(n / 6236 * 604 * 10) / 10; }
    function render() {
        const root = document.getElementById('khatmahRoot');
        if (!root || !window.V100_REC)
            return;
        const g = posG(), pc = g / TOTAL * 100, pos = fromG(g), jz = juzOf(g), done = J(K_DONE, 0) || 0, pi = planInfo(), st = streak(), rt = readToday();
        let planHTML;
        if (pi) {
            const st2 = pi.diff >= 0 ? `<b class="kOk">متقدّم بـ ${pi.diff} آية عن الخطة</b>` : `<b class="kBad">متأخر ${-pi.diff} آية عن الخطة</b>`;
            const rem = Math.max(0, pi.need - rt);
            planHTML = `<div class="card khPlan"><h3>🎯 خطتك</h3><div class="khRows"><div><small>مدة الختمة</small><b>${pi.p.days} يومًا</b></div><div><small>المتبقي</small><b>${pi.daysLeft} يومًا</b></div><div><small>ورد اليوم</small><b>${pi.need} آية (≈ ${pages(pi.need)} صفحة)</b></div><div><small>المتبقي من ورد اليوم</small><b>${rem} آية</b></div><div><small>تنتهي في</small><b>${pi.end.toLocaleDateString('ar-LY', { day: 'numeric', month: 'long', year: 'numeric' })}</b></div></div><p class="mini">${st2}</p><div class="controls"><button class="primary" data-kh="addday">✅ أتممت ورد اليوم (+${pi.need})</button><button data-kh="listen">🎧 استمع لورد اليوم</button><button data-kh="endplan">إلغاء الخطة</button></div></div>`;
        }
        else {
            planHTML = `<div class="card khPlan"><h3>🎯 ضع خطة للختمة</h3><p class="mini">اختر مدة الختمة وسنحسب لك ورد كل يوم تلقائيًا.</p><div class="khChips">${[[7, 'أسبوع'], [15, '15 يومًا'], [30, 'شهر'], [60, 'شهران'], [90, '3 أشهر'], [180, '6 أشهر'], [365, 'سنة']].map(x => `<button type="button" data-kh="plan" data-days="${x[0]}">${x[1]}</button>`).join('')}</div><label class="mini">أو مدة مخصصة (بالأيام)</label><div class="khInline"><input id="khDays" class="field" type="number" min="1" max="1000" value="30"><button class="primary" data-kh="plancustom">ابدأ</button></div></div>`;
        }
        const L = J(K_LOG, []);
        const bars = [];
        for (let i = 6; i >= 0; i--) {
            const d = dnum(today()) - i;
            const dt = new Date(d * 864e5);
            const k = dt.getUTCFullYear() + '-' + String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
            const n = L.filter(x => x.d === k).reduce((a, x) => a + x.n, 0);
            bars.push({ k, n, l: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'][dt.getUTCDay()] });
        }
        const mx = Math.max(20, ...bars.map(b => b.n));
        const hist = L.slice(-8).reverse().map(x => { const a = fromG(x.from), b = fromG(x.to); return `<div class="khRow"><span>${x.d}</span><span>${E(sName(a.s))} ${a.a} ← ${E(sName(b.s))} ${b.a}</span><b>${x.n} آية</b></div>`; }).join('') || '<p class="mini">لا يوجد سجل بعد.</p>';
        root.innerHTML = `<div class="card khatmahCard"><div class="khatmahCircle" style="--p:${pc}">${Math.round(pc)}%</div><h3>${g ? `وصلت إلى ${E(sName(pos.s))} • الآية ${pos.a}` : 'لم تبدأ الختمة بعد'}</h3><div class="khStats"><div><b>${jz || '—'}</b><small>الجزء</small></div><div><b>${st}</b><small>أيام متتالية 🔥</small></div><div><b>${done}</b><small>ختمات مكتملة</small></div><div><b>${rt}</b><small>آيات اليوم</small></div></div><div class="khBar"><i style="width:${pc}%"></i></div>
 <p class="mini">المقروء ${g} من ${TOTAL} آية • المتبقي ${TOTAL - g} آية (≈ ${pages(TOTAL - g)} صفحة)</p></div>` + planHTML +
            `<div class="card"><h3>📝 تحديث التقدم</h3><label class="mini">السورة</label><select id="khatmahSurah" class="field">${AY().map((_, i) => `<option value="${i + 1}">${i + 1}. ${E(sName(i + 1))}</option>`).join('')}</select><label class="mini">آخر آية قرأتها</label><input id="khatmahAyah" class="field" type="number" min="0" value="${pos.a}"><div class="controls"><button class="primary" data-kh="save">💾 حفظ التقدم</button><button data-kh="p10">+10 آيات</button><button data-kh="p1page">+ صفحة</button><button data-kh="pjuz">+ جزء</button><button data-kh="undo">↩ تراجع</button></div></div>` +
            `<div class="card"><h3>📊 آخر 7 أيام</h3><div class="khChart">${bars.map(b => `<div><i style="height:${Math.round(b.n / mx * 100)}%" title="${b.n}"></i><span>${b.l}</span><small>${b.n}</small></div>`).join('')}</div></div>` +
            `<div class="card"><h3>🕘 السجل</h3>${hist}</div>` +
            `<div class="card"><div class="controls"><button data-kh="listen2">🎧 استمع من موضع التوقف</button><button class="danger" data-kh="reset">بدء ختمة جديدة</button></div></div>`;
        const sel = document.getElementById('khatmahSurah');
        if (sel)
            sel.value = String(pos.s || 1);
        root.querySelectorAll('[data-kh]').forEach(b => b.onclick = () => act(b));
    }
    function listen(n) {
        const g = posG();
        const parts = [];
        let a = g + 1, end = Math.min(TOTAL, g + n);
        if (a > TOTAL) {
            alert('انتهت الختمة.');
            return;
        }
        const rec = +(localStorage.getItem('muslim-v100-mode-rec') || 0) || 0;
        const R = V100_REC.list[rec] || V100_REC.list[0];
        const tracks = [];
        while (a <= end) {
            const p = fromG(a);
            tracks.push({ label: sName(p.s), text: `${sName(p.s)} — آية ${p.a}`, urls: V100_REC.urlsFor(R, p.s, p.a), gap: 60, join: true });
            a++;
        }
        window.v100PlayQueue(tracks, { title: '📖 ورد الختمة — ' + R[0] });
    }
    function act(b) {
        const k = b.dataset.kh, pi = planInfo();
        if (k === 'save') {
            const s = +document.getElementById('khatmahSurah').value || 1, a = Math.max(0, Math.min(AY()[s - 1], +document.getElementById('khatmahAyah').value || 0));
            setG(toG(s, a), true);
        }
        else if (k === 'p10')
            setG(posG() + 10, true);
        else if (k === 'p1page')
            setG(posG() + Math.ceil(TOTAL / 604), true);
        else if (k === 'pjuz')
            setG(posG() + Math.ceil(TOTAL / 30), true);
        else if (k === 'addday' && pi)
            setG(posG() + pi.need, true);
        else if (k === 'undo') {
            const L = J(K_LOG, []);
            const x = L.pop();
            if (x) {
                W(K_LOG, L);
                const p = fromG(x.from);
                W(K_POS, { surah: p.s, ayah: p.a });
            }
        }
        else if (k === 'plan') {
            W(K_PLAN, { start: today(), days: +b.dataset.days });
        }
        else if (k === 'plancustom') {
            const d = Math.max(1, Math.min(1000, +document.getElementById('khDays').value || 30));
            W(K_PLAN, { start: today(), days: d });
        }
        else if (k === 'endplan') {
            if (confirm('إلغاء الخطة؟'))
                W(K_PLAN, null);
        }
        else if (k === 'listen' && pi) {
            listen(pi.need);
            return;
        }
        else if (k === 'listen2') {
            listen(30);
            return;
        }
        else if (k === 'reset') {
            if (!confirm('بدء ختمة جديدة وتصفير التقدم؟'))
                return;
            W(K_POS, { surah: 1, ayah: 0 });
            W(K_PLAN, null);
        }
        render();
    }
    window.V101_JUZ = JUZ;
    window.renderKhatmah = render;
    window.saveKhatmah = () => act({ dataset: { kh: 'save' } });
    /* واجهة لسؤال «سجّل وصولك» عند إغلاق المصحف */
    window.khatmahApi = {
        used: () => !!(plan() || (J(K_LOG, []) || []).length || posG() > 0),
        gOf: (s, a) => toG(+s, +a),
        pos: () => posG(),
        mark: (s, a) => { setG(toG(+s, +a), true); render(); },
        total: TOTAL
    };
    window.resetKhatmah = () => act({ dataset: { kh: 'reset' } });
})();
