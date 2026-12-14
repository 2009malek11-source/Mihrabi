
(function () {
    'use strict';
    const E = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const Q = s => JSON.stringify(String(s ?? '')).replace(/"/g, '&quot;');
    const CATS = ['readers', 'hadiths', 'adhkar', 'quran', 'daily', 'ruqyah'];
    let current = 'readers';
    function empty(msg) { return `<div class="favEmpty">${msg}</div>`; }
    function card(title, body) { return `<div class="favCategoryCard"><h3>${title}</h3>${body}</div>`; }
    function item(main, sub, actions) { return `<div class="favItem"><div class="main"><b>${main}</b>${sub ? `<small class="mini">${sub}</small>` : ''}</div><div class="controls">${actions}</div></div>`; }
    const btn = (label, js, cls) => `<button type="button" class="${cls || ''}" onclick="${js}">${label}</button>`;
    function dailyTitles() {
        const m = { morning: 'أذكار الصباح', evening: 'أذكار المساء', duha: 'صلاة الضحى', witr: 'الوتر وقيام الليل', kahf: 'سورة الكهف', fast: 'صيام الاثنين والخميس', quran: 'ورد القرآن', salawat: 'الصلاة على النبي ﷺ', jumuah: 'سورة الجمعة' };
        try {
            (DAILY_BASE || []).forEach(z => { m[z.id] = z.title; });
        }
        catch (e) { }
        return m;
    }
    function build(type) {
        const x = readFavStore();
        if (type === 'readers') {
            const a = x.readers || [];
            return card('🎙️ المشايخ والقراء', a.length ? a.map(r => item(E(r.name || 'قارئ'), E(r.rewaya || ''), btn('فتح', `openFavoriteReader(${Q(r.id)})`, 'primary') + btn('إزالة', `v100RemoveFav('readers',${Q(r.id)})`, 'favBtn active'))).join('') : empty('لم تضف أي شيخ أو قارئ بعد.'));
        }
        if (type === 'hadiths') {
            const a = x.hadiths || [];
            return card('📜 الأحاديث', a.length ? a.map(h => item(E(h.text || 'حديث'), E([h.source, h.grade].filter(Boolean).join(' • ')), btn('فتح', `openFavoriteHadith(${Q(h.id)})`, 'primary') + btn('إزالة', `v100RemoveFav('hadiths',${Q(h.id)})`, 'favBtn active'))).join('') : empty('لم تضف أي حديث بعد.'));
        }
        if (type === 'adhkar') {
            const a = x.adhkar || [];
            return card('🤲 الأذكار والأدعية', a.length ? a.map(z => item(E(z.text || 'ذكر'), E([z.category || z.kind, (z.count ? z.count + ' مرات' : '')].filter(Boolean).join(' • ')), btn('فتح', `openAdhkarFavorite(${Q((z.text || '').slice(0, 80))})`, 'primary') + btn('إزالة', `v100RemoveFav('adhkar',${Q(z.id)})`, 'favBtn active'))).join('') : empty('لم تضف أي ذكر أو دعاء بعد.'));
        }
        if (type === 'quran') {
            const a = x.quran || [];
            return card('📖 القرآن والسور', a.length ? a.map(q => item(E((q.number ? q.number + '. ' : '') + (q.name || 'سورة')), E(q.rewaya || ''), btn('فتح', `openSurahDetail(${Number(q.number) || 1})`, 'primary') + btn('إزالة', `v100RemoveFav('quran',${Q(q.id)})`, 'favBtn active'))).join('') : empty('لم تضف أي سورة بعد.'));
        }
        if (type === 'daily') {
            const a = Array.isArray(x.daily) ? x.daily : [];
            const t = dailyTitles();
            return card('☀️ أعمال اليوم', a.length ? a.map(id => item(E(t[id] || String(id)), '', btn('إزالة', `toggleDailyFavorite(${Q(id)})`, 'favBtn active'))).join('') : empty('لم تضف أي عمل بعد.'));
        }
        const a = x.ruqyah || [];
        return card('🕋 الرقية الشرعية', a.length ? a.map(z => item(E(z.title || 'نص الرقية'), E(z.source || ''), btn('فتح', `show('ruqyah')`, 'primary') + btn('إزالة', `v100RemoveFav('ruqyah',${Q(z.id != null ? z.id : z.index)})`, 'favBtn active'))).join('') : empty('لم تضف أي نص للرقية بعد.'));
    }
    window.renderFavorites = function (type) {
        const box = document.getElementById('favoritesList');
        if (!box)
            return;
        if (!CATS.includes(type))
            type = current;
        current = type;
        document.querySelectorAll('.favCategoryBtn').forEach(b => b.classList.toggle('active', b.dataset.fav === type));
        try {
            box.innerHTML = build(type);
        }
        catch (e) {
            console.error(e);
            box.innerHTML = empty('تعذّر عرض هذا القسم.');
        }
    };
    window.v100RemoveFav = function (type, id) {
        const x = readFavStore();
        x[type] = (x[type] || []).filter(a => { const k = (a && typeof a === 'object') ? (a.id != null ? a.id : a.index) : a; return String(k) !== String(id); });
        writeFavStore(x);
        renderFavorites(type);
        try {
            if (type === 'readers')
                loadReciterCards(document.getElementById('readerSearch')?.value || '');
        }
        catch (e) { }
    };
    window.removeFavorite = window.v100RemoveFav;
})();
