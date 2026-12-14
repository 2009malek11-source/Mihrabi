
(function () {
    'use strict';
    const E = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const strip = s => String(s || '').replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    const CO = window.V100_COMPANIONS || [];
    const shortName = n => String(n).split(' رضي')[0];
    const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
    window.v100CompanionsHTML = function () {
        return `<div class="card"><h3>👥 قصص الصحابة رضي الله عنهم</h3><p class="mini">${CO.length} صحابيًّا وصحابية، لكلٍّ قصة باللغة العربية الفصحى مبنية على القرآن والسنة والسيرة الصحيحة، مع فيديوهات شرح.</p><input class="search v100Search" placeholder="🔎 ابحث عن صحابي" oninput="v100FilterCompanions(this.value)" autocomplete="off"></div>
 <div class="readerGrid" id="v100CompGrid">${CO.map((c, i) => `<article class="v100Comp" data-n="${E(strip(c[1]))}"><div class="ci">${c[2]}</div><h3>${E(c[1])}</h3><p>${E(c[3])}</p><div class="v100CompActs"><button type="button" class="primary" onclick="v100OpenCompanion(${i})">📖 اقرأ القصة</button><button type="button" onclick="v100CompanionVideo(${i},0)">🎬 فيديو</button></div></article>`).join('')}</div>`;
    };
    window.v100FilterCompanions = function (v) { const q = strip(v).trim(); document.querySelectorAll('#v100CompGrid .v100Comp').forEach(a => { a.style.display = (!q || MSH(a.dataset.n,q)) ? '' : 'none'; }); };
    window.v100CompanionVideo = function (i, k) {
        const c = CO[i];
        if (!c)
            return;
        const n = shortName(c[1]);
        const q = [c[7], n + ' من سلسلة الصحابة', ('سيرة ' + n + ' شرح')][k || 0];
        window.open(yt(q), '_blank', 'noopener');
    };
    window.v100OpenCompanion = function (i) {
        const c = CO[i];
        if (!c)
            return;
        const box = document.getElementById('childrenQuestionsV80'), s = document.getElementById('childrenStoriesV80');
        if (!box || !s)
            return;
        s.style.display = 'none';
        box.style.display = 'block';
        document.querySelectorAll('[data-child-tab]').forEach(b => b.classList.remove('primary'));
        const n = shortName(c[1]);
        const paras = String(c[4]).split(/\n\n+/).map(p => `<p>${E(p)}</p>`).join('');
        box.innerHTML = `<div class="v80QuestionCard"><button type="button" onclick="v100KidsBack('companions')">← العودة إلى الصحابة</button>
 <div style="font-size:calc(54px*var(--v105-fs,1));text-align:center;margin-top:12px">${c[2]}</div><h2 style="text-align:center">${E(c[1])}</h2>
 <div class="v100Story">${paras}</div><div class="v100Lesson">${E(c[5])}</div><p class="mini">المصدر: ${E(c[6])}</p>
 <h3>🎬 فيديوهات شرح القصة</h3><div class="v100Vids"><a href="${yt(c[7])}" target="_blank" rel="noopener">▶️ ${E(c[7])}</a><a href="${yt(n + ' من سلسلة الصحابة')}" target="_blank" rel="noopener">▶️ ${E(n)} — سلسلة الصحابة</a><a href="${yt('سيرة ' + n + ' شرح')}" target="_blank" rel="noopener">▶️ سيرة ${E(n)} — شرح</a></div>
 <p class="mini">تفتح الفيديوهات نتائج بحث موثوقة في يوتيوب لاختيار الأنسب لعمر الطفل.</p></div>`;
        scrollTo(0, 0);
    };
    window.v100KidsBack = function (sec) {
        try {
            window.initChildren();
        }
        catch (e) {
            console.error(e);
        }
        const s = document.getElementById('childrenStoriesV80'), q = document.getElementById('childrenQuestionsV80');
        if (s)
            s.style.display = 'grid';
        if (q)
            q.style.display = 'none';
        document.querySelectorAll('[data-child-tab]').forEach(b => b.classList.toggle('primary', b.dataset.childTab === 'stories'));
        const b = document.querySelector('[data-child-section="' + sec + '"]');
        if (b)
            b.click();
        scrollTo(0, 0);
    };
    const prevShow = window.show;
    window.show = function (id) {
        prevShow.apply(this, arguments);
        if (id === 'manasik')
            setTimeout(() => { try {
                initManasik();
            }
            catch (e) {
                console.error(e);
            } }, 0);
        else if (id === 'modes')
            setTimeout(() => { try {
                initModes();
            }
            catch (e) {
                console.error(e);
            } }, 0);
        else if (id === 'repeatAyah')
            setTimeout(() => { try {
                initRepeatAyah();
            }
            catch (e) {
                console.error(e);
            } }, 0);
        else if (id === 'favorites')
            setTimeout(() => { try {
                renderFavorites();
            }
            catch (e) {
                console.error(e);
            } }, 0);
        else if (id === 'adhkar')
            setTimeout(() => { try {
                initAdhkarV27();
            }
            catch (e) {
                console.error(e);
            } }, 0);
    };
    window.initChildren = window.initChildren || function () { };
    if (typeof window.v57get !== 'function') {
        window.v57get = function (k, d) { try {
            const x = localStorage.getItem(k);
            return x == null ? (d === undefined ? null : d) : JSON.parse(x);
        }
        catch (e) {
            return d === undefined ? null : d;
        } };
        window.v57set = function (k, v) { try {
            localStorage.setItem(k, JSON.stringify(v));
        }
        catch (e) { } };
    }
    function boot() {
        const q = new URLSearchParams(location.search).get('open');
        if (q === 'qibla') {
            show('qibla');
        }
        else if (q && q.indexOf('adhkar') === 0) {
            show('adhkar');
            renderAdhkar(q.indexOf('morning') > 0 ? 'صباح' : 'مساء');
        }
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 60));
    else
        setTimeout(boot, 60);
})();
