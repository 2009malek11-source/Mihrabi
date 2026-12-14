
(function () {
    /* مقدمة 5 ثوانٍ (4.6 عرض + 0.4 تلاشي) بلا شريط تقدّم؛ يجري خلالها فحص التحديث الإجباري (updater.js) فلا يرى المستخدم أي أثر لنسخة قديمة. إن أُعيد تحميل الصفحة أثناءها (تحديث صامت) تُكمل من اللحظة نفسها بتأخير سالب فلا يلاحظ المستخدم. */
    var done = 0, e = document.getElementById('v6Intro'), now = Date.now(), t0 = now;
    try { var o = +sessionStorage.getItem('v6t0'); if (o && now - o < 5000) t0 = o; else sessionStorage.setItem('v6t0', String(now)); } catch (x) { }
    var el = now - t0;
    function out() {
        if (done) return; done = 1;
        document.documentElement.classList.remove('v6-intro');
        try { sessionStorage.setItem('v6i', '1'); } catch (x) { }
        if (!e) return;
        e.classList.add('out');
        setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 700);
    }
    var seen = 0; try { seen = sessionStorage.getItem('v6i'); } catch (x) { }
    window.v6IntroSkip = out;
    /* زيارة ثانية في الجلسة نفسها: لا تُعاد المقدمة كاملة، لكن لا يُعرض الموقع قبل التأكد من أحدث نسخة (بحد أقصى قصير) */
    var quick = !!seen;
    if (navigator.onLine !== false && window.fetch) window.__mChecking = true;   /* يُغلق من updater.js بعد فحص version.json */
    if (seen && navigator.onLine === false) { out(); return; }
    if (el > 80 && e) {
        try {
            [].forEach.call(e.querySelectorAll('*'), function (n) {
                var cs = getComputedStyle(n), d = parseFloat(cs.animationDelay);
                if (cs.animationName && cs.animationName !== 'none' && isFinite(d)) n.style.animationDelay = (d - el / 1000) + 's';
            });
        } catch (x) { }
    }
    /* نقاط التحميل + انتظار فحص أحدث نسخة عند ضعف الإنترنت (حتى 9 ثوانٍ) ثم يُفتح الموقع بما هو متاح */
    var dots = null, t9 = Date.now() - el + 80000, tSlow = Date.now() - el + 7000, tSkel = Date.now() - el + 5100;
    if (e) { try {
        var st = document.createElement('style'); st.textContent = '#mDots{position:absolute;left:0;right:0;bottom:11%;text-align:center;z-index:5;pointer-events:none;font:600 .85rem/1.6 Tahoma,Arial,sans-serif;color:#ead397;direction:rtl}#mDots i{display:none}#mDots b{display:block;width:min(240px,62vw);height:8px;margin:0 auto;border-radius:99px;background:linear-gradient(100deg,rgba(240,194,90,.18) 30%,rgba(255,236,170,.85) 50%,rgba(240,194,90,.18) 70%);background-size:220% 100%;animation:mShim 1.3s linear infinite}#mDots small{display:block;margin-top:8px;opacity:0;transition:opacity .4s}#mDots.slow small{opacity:.9}@keyframes mShim{0%{background-position:120% 0}100%{background-position:-120% 0}}#mSkel{position:absolute;inset:0;z-index:4;display:none;padding:14px 14px 0;background:#0b3d30;direction:rtl}#v6Intro.skel>*:not(#mSkel):not(#mDots){opacity:0!important;transition:opacity .3s}#v6Intro.skel #mSkel{display:block}#v6Intro.skel #mDots{bottom:4%}#mSkel i,#mSkel .g i{display:block;border-radius:18px;background:linear-gradient(100deg,rgba(255,255,255,.06) 30%,rgba(255,236,170,.16) 50%,rgba(255,255,255,.06) 70%);background-size:220% 100%;animation:mShim 1.4s linear infinite}#mSkel .h{height:46px;border-radius:14px;margin-bottom:14px}#mSkel .b{height:min(34vw,210px);margin-bottom:14px;border-radius:22px}#mSkel .g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px}#mSkel .g i{height:104px}#mSkel .c{height:120px;margin-bottom:12px}#mSkel .c.s{height:80px;width:70%}@media (min-width:700px){#mSkel{padding:20px 8vw 0}#mSkel .g{grid-template-columns:repeat(6,1fr)}}@media (prefers-reduced-motion:reduce){#mSkel i,#mSkel .g i{animation:none}}@media (prefers-reduced-motion:reduce){#mDots b{animation:none}}';
        document.head.appendChild(st);
        var sk = document.createElement('div'); sk.id = 'mSkel'; sk.setAttribute('aria-hidden', 'true'); sk.innerHTML = '<i class="h"></i><i class="b"></i><div class="g"><i></i><i></i><i></i><i></i><i></i><i></i></div><i class="c"></i><i class="c s"></i>'; e.appendChild(sk);
        dots = document.createElement('div'); dots.id = 'mDots'; dots.setAttribute('aria-live', 'polite'); dots.innerHTML = '<b></b><small>الشبكة بطيئة… نتأكد من أحدث نسخة</small>'; e.appendChild(dots);
    } catch (x) { } }
    function waitOut() {
        if (done) return;
        /* لا يُعرض الموقع قبل التأكد من آخر نسخة: إن وُجدت نسخة أحدث وتُنزَّل الآن ننتظرها (حتى 80ث)، وإلا فحص سريع */
        var cap = window.__mReloading ? t9 : (quick ? t0q + 40000 : t9);
        if ((window.__mChecking || window.__mReloading || (!quick && window.__mRd)) && Date.now() < cap && navigator.onLine !== false) { if (e && (quick || Date.now() > tSkel)) e.classList.add('skel'); if (dots && Date.now() > tSlow) { dots.classList.add('slow'); var sm = dots.querySelector('small'); if (sm) sm.textContent = window.__mChecking ? 'انتظر قليلًا، الإنترنت لديك ضعيف — نتأكد من أحدث نسخة' : 'انتظر قليلًا، نحمّل قائمة القرّاء كاملة'; } return setTimeout(waitOut, 250); }
        out();
    }
    var t0q = Date.now();
    setTimeout(waitOut, quick ? 150 : Math.max(300, 5000 - el));
    if (e) e.addEventListener('click', function () { if (!(window.__mChecking || window.__mRd) || navigator.onLine === false) out(); });
})();
