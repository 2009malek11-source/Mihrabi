
(function () {
    'use strict';
    const MONTHS = ['محرّم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
    const WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const GMONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    let fmt = null;
    try {
        fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
        const t = fmt.formatToParts(new Date(Date.UTC(2026, 9, 11, 12))).reduce((a, x) => (a[x.type] = x.value, a), {});
        if (!(+t.year > 1400 && +t.year < 1600))
            fmt = null;
    }
    catch (e) {
        fmt = null;
    }
    function tabular(jd) {
        jd = Math.floor(jd) + 0.5;
        const l = jd - 1948440 + 10632;
        const n = Math.floor((l - 1) / 10631);
        const l2 = l - 10631 * n + 354;
        const j = (Math.floor((10985 - l2) / 5316)) * (Math.floor((50 * l2) / 17719)) + (Math.floor(l2 / 5670)) * (Math.floor((43 * l2) / 15238));
        const l3 = l2 - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
        const m = Math.floor((24 * l3) / 709);
        const d = l3 - Math.floor((709 * m) / 24);
        const y = 30 * n + j - 30;
        return { y, m, d };
    }
    const cache = new Map();
    function toHijri(y, m, d) {
        const key = y * 10000 + m * 100 + d;
        if (cache.has(key))
            return cache.get(key);
        let r;
        if (fmt) {
            const p = fmt.formatToParts(new Date(Date.UTC(y, m - 1, d, 12))).reduce((a, x) => (a[x.type] = x.value, a), {});
            r = { y: +p.year, m: +p.month, d: +p.day };
        }
        else {
            const jd = Date.UTC(y, m - 1, d) / 86400000 + 2440587.5;
            r = tabular(jd);
        }
        cache.set(key, r);
        return r;
    }
    function addDays(g, n) { const t = new Date(Date.UTC(g.y, g.m - 1, g.d) + n * 86400000); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
    function dow(g) { return new Date(Date.UTC(g.y, g.m - 1, g.d)).getUTCDay(); }
    function diffDays(a, b) { return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000); }
    function hij(g) { return toHijri(g.y, g.m, g.d); }
    function monthInfo(g) {
        const h = hij(g);
        let start = addDays(g, -(h.d - 1));
        let len = 29;
        const probe = addDays(start, 29);
        const hp = hij(probe);
        if (hp.m === h.m && hp.y === h.y) {
            len = 30;
            const p2 = addDays(start, 30);
            const h2 = hij(p2);
            if (h2.m === h.m && h2.y === h.y)
                len = 31;
        }
        return { start, len, h };
    }
    function nextOccurrence(g, month, day, maxDays) {
        maxDays = maxDays || 420;
        for (let i = 0; i <= maxDays; i++) {
            const c = addDays(g, i);
            const h = hij(c);
            if (h.m === month && h.d === day)
                return { g: c, days: i, h };
        }
        if (day === 30)
            return nextOccurrence(g, month, 29, maxDays);
        return null;
    }
    function nextMonthStart(g, month) { return nextOccurrence(g, month, 1); }
    function spanHijri(from, to) {
        let months = 0, cur = from;
        for (let guard = 0; guard < 40; guard++) {
            const mi = monthInfo(cur);
            const nextStart = addDays(mi.start, mi.len);
            const h = mi.h;
            const nm = nextStart;
            const nmi = monthInfo(nm);
            const targetDay = Math.min(h.d, nmi.len);
            const cand = addDays(nm, targetDay - 1);
            if (diffDays(cand, to) >= 0) {
                months++;
                cur = cand;
            }
            else
                break;
        }
        return { months, days: diffDays(cur, to) };
    }
    function arNum(n) { return String(n).replace(/[0-9]/g, c => '٠١٢٣٤٥٦٧٨٩'[+c]); }
    const UNITS = {
        days: (n, g) => n === 0 ? '' : n === 1 ? 'يوم' : n === 2 ? (g ? 'يومين' : 'يومان') : (n >= 3 && n <= 10) ? n + ' أيام' : n + ' يومًا',
        months: (n, g) => n === 0 ? '' : n === 1 ? 'شهر' : n === 2 ? (g ? 'شهرين' : 'شهران') : (n >= 3 && n <= 10) ? n + ' أشهر' : n + ' شهرًا'
    };
    function spanText(sp, gen) {
        const p = [];
        if (sp.months)
            p.push(UNITS.months(sp.months, gen));
        if (sp.days)
            p.push(UNITS.days(sp.days, gen));
        return p.length ? p.join(' و') : 'اليوم';
    }
    function gText(g) { return `${WEEK[dow(g)]} ${g.d} ${GMONTHS[g.m - 1]} ${g.y}م`; }
    function hText(h) { return `${h.d} ${MONTHS[h.m - 1]} ${h.y} هـ`; }
    window.MuslimHijri = { MONTHS, WEEK, GMONTHS, toHijri, addDays, dow, diffDays, hij, monthInfo, nextOccurrence, nextMonthStart, spanHijri, spanText, gText, hText, UNITS, usingIntl: () => !!fmt };
})();
