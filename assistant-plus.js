(function () {
    'use strict';
    /* مساعد مِحْرَابِي — طبقة ذكاء محلي إضافية (بلا أي خدمة خارجية):
       ١) أوامر مركّبة: «افتح القارئ العفاسي سورة المسد الآية ٢ دقيقة ٢» / «كرر سورة الإخلاص من آية ١ إلى ٣ للقارئ …».
       ٢) فتح أدوات الصلاة والتدبّر وتبويباتها.
       ٣) أسئلة وأجوبة عن ميزات الموقع (لا فتاوى ولا أحكام). */
    var AD = '٠١٢٣٤٥٦٧٨٩';
    function norm(s) {
        return String(s || '').replace(/[٠-٩]/g, function (d) { return AD.indexOf(d); })
            .replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
            .replace(/[^؀-ۿa-zA-Z0-9\s]/g, ' ').toLowerCase().replace(/\s+/g, ' ').trim();
    }
    function has(n, re) { return re.test(' ' + n + ' '); }
    function btn(label, a) { return '<button type="button" class="v103Go" data-v105=\'' + JSON.stringify(a).replace(/'/g, '&#39;') + '\'>' + label + '</button>'; }

    var TOOLS = [
        ['read', /( ماذا اقرا | ماذا اقرء | وش اقرا | ايش اقرا | ماذا اقرا في صلاتي | سور للصلاه | سور قصيره للصلاه | ماذا اقرا بعد الفاتحه )/, 'ماذا أقرأ في صلاتي'],
        ['sahw', /( سجود السهو | سجده السهو | سهوت | نسيت في الصلاه | شككت في الصلاه | شك في الركعات )/, 'سجود السهو'],
        ['istid', /( الاستدراك | مسبوق | المسبوق | فاتتني ركعه | فاتني ركعه | ادركت الامام | لحقت الامام | لحقت بالامام )/, 'الاستدراك'],
        ['breath', /( ضبط النفس | ينقطع نفسي | انقطاع النفس | نفسي قصير | نفسي ينقطع | تعلم التنفس | حبس النفس | طول النفس | اطول نفسي | مساعد التنفس )/, 'ضبط النفَس'],
        ['heart', /( ايه لقلبي | اشعر بالضيق | اشعر بالحزن | اشعر بالخوف | ايات للحزن | ايات للضيق | ايات للخوف | ايات الطمانينه | اريد سكينه )/, 'آية لقلبك'],
        ['imam', /(  وضع الامامه | امام البيت | الصلاه بالاهل | اصلي بالناس )/, 'وضع الإمامة']
    ];

    /* أسئلة وأجوبة عن الموقع: [كلمات مفتاحية (كلها يجب أن تظهر في مجموعة واحدة)، الجواب، زر اختياري] */
    var FAQ = [
        [['اشعارات فعل', 'تفعيل الاشعارات', 'اشعارات الاذان', 'تنبيه الاذان'], 'لتفعيل الإشعارات: من بطاقة «تفعيل الإشعارات» في الصفحة الرئيسية اضغط «تفعيل» ثم اسمح للمتصفح. بعد التفعيل الأول لا يُطلب منك ثانية، ويُعاد تفعيلها تلقائيًا عند دخولك الموقع.', { t: 'section', id: 'settings' }, 'الإعدادات'],
        [['تنزيل', 'تحميل', 'حفظ التلاوه', 'بدون انترنت', 'اوفلاين', 'offline'], 'يمكنك تنزيل التلاوات من قرّاء MP3Quran من صفحة القارئ ثم الاستماع بلا إنترنت من «تنزيلاتي». أما قرّاء Way2Quran فبثّ مباشر فقط، لأن شروط مصدرهم تمنع التنزيل.', { t: 'section', id: 'downloads' }, 'تنزيلاتي'],
        [['بث مباشر فقط', 'ليش بث مباشر', 'لماذا بث مباشر', 'لا يمكن التنزيل'], 'بعض القرّاء مصدرهم يسمح بالبثّ فقط ولا يسمح بالنسخ أو التنزيل، فنحترم شروطه ونعرض الاسم والمصدر بوضوح.'],
        [['الوان', 'لون الموقع', 'تغيير اللون', 'ثيم', 'مظهر', 'الوضع الليلي', 'الوضع المظلم', 'دارك'], 'يمكنك تغيير الألوان والمظهر من الإعدادات ثم «المظهر». زر ☀ في أعلى الصفحة يبدّل بين الفاتح والداكن.', { t: 'section', id: 'settings' }, 'الإعدادات'],
        [['لفظ الجلاله احمر', 'كلمه الله بالاحمر', 'الوان المصحف', 'تلوين المصحف', 'الاحمر'], 'في المصحف بوضع النص يظهر لفظ الجلالة «الله» وكلمة «ربّ» وتصريفاتها باللون الأحمر لتسهيل التدبّر.', { t: 'section', id: 'mushaf107' }, 'المصحف'],
        [['ملء الشاشه', 'ملء شاشه المصحف', 'المصحف الصامت', 'وضع التركيز', 'اخفاء الازرار'], 'اضغط على المصحف لدخول وضع القراءة بملء الشاشة: تختفي الأزرار، وتظهر 6 ثوانٍ عند لمس الشاشة، ولمس آية يُظهر أدواتها.'],
        [['قبله', 'اتجاه القبله', 'بوصله'], 'قسم «القبلة» يحدد اتجاه الكعبة بحسب موقعك، وتحتاج السماح بالموقع والبوصلة في الجهاز.', { t: 'section', id: 'qibla' }, 'القبلة'],
        [['مواقيت', 'اوقات الصلاه', 'الاذان'], 'قسم «مواقيت الصلاة» يحسب الأوقات من موقعك مع طرق حساب متعددة، ويمكنك ضبط التنبيه من الإعدادات.', { t: 'section', id: 'prayer' }, 'مواقيت الصلاة'],
        [['تثبيت', 'نزل التطبيق', 'اضافه للشاشه', 'ايقونه على الشاشه'], 'لتثبيت مِحْرَابِي كتطبيق: من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية» أو استخدم قسم «تثبيت التطبيق».', { t: 'section', id: 'install' }, 'تثبيت التطبيق'],
        [['كيف اغير القارئ', 'تغيير القارئ', 'قارئ اخر', 'اضافه قارئ', 'قراء جدد'], 'افتح «القرّاء والتلاوات» وابحث بالاسم أو الدولة أو الرواية، ثم اختر السورة. يمكنك أيضًا أن تقول لي: «افتح القارئ فلان».', { t: 'section', id: 'readers' }, 'القرّاء'],
        [['ختمه', 'خطه ختم', 'ختم القران'], 'قسم «ختمة القرآن» يضع لك خطة يومية ويتابع تقدّمك وسلسلة أيامك.', { t: 'section', id: 'khatmah' }, 'الختمة'],
        [['حفظ', 'تكرار', 'كرر الايه', 'مراجعه'], 'قسم «تكرار الآية» يكرر مقطعًا من آية إلى آية بصوت القارئ الذي تختاره لعدد مرات تحدده؛ قل لي مثلًا: «كرر سورة الإخلاص من آية 1 إلى 3».', { t: 'section', id: 'repeatAyah' }, 'تكرار الآية'],
        [['رقيه'], 'قسم «الرقية الشرعية» فيه تلاوات برقية متعددة القرّاء، ويمكنك قول: «شغّل الرقية بصوت فلان».', { t: 'section', id: 'ruqyah' }, 'الرقية'],
        [['اذكار الصباح', 'اذكار المساء', 'اذكار النوم', 'اذكار بعد الصلاه', 'اذكار'], 'قسم «الأذكار» يحوي أذكار الصباح والمساء والنوم وبعد الصلاة وغيرها، مع عدّاد للتكرار.', { t: 'section', id: 'adhkar' }, 'الأذكار'],
        [['حديث', 'احاديث', 'صحيح البخاري', 'صحيح مسلم'], 'قسم «الأحاديث» يتيح تصفح كتب الحديث بالأبواب والبحث فيها.', { t: 'section', id: 'hadith' }, 'الأحاديث'],
        [['مشاركه ايه', 'صوره ايه', 'تصميم ايه', 'بطاقه ايه'], 'في «أدوات الصلاة والتدبّر» ثم «آية لقلبك» زر «تصميم كصورة» يصنع بطاقة أنيقة للآية جاهزة للمشاركة أو الحفظ.', { t: 'ptools', tab: 'heart' }, 'آية لقلبك'],
        [['اللغه', 'تغيير اللغه'], 'الواجهة حاليًا بالعربية.'],
        [['بياناتي', 'خصوصيه', 'خصوصية'], 'بياناتك تُحفظ على جهازك، ولا نبيع بياناتك. التفاصيل في صفحة الخصوصية.'],
        [['حقوق', 'مصادر', 'مصدر التلاوات', 'ترخيص'], 'مصادر التلاوات والنصوص وحقوقها مذكورة في صفحة «الحقوق والمصادر»، ونعرض اسم القارئ والمصدر بوضوح.'],
        [['من صنع', 'من طور', 'من المطور', 'تواصل', 'اتصل'], 'تجد وسائل التواصل في قسم «مشاريعنا» وصفحة «من نحن».', { t: 'section', id: 'about' }, 'من نحن'],
        [['غير مفتوح', 'لا يعمل', 'مشكله', 'بطيء', 'يعلق'], 'جرّب إعادة تحميل الصفحة، وتأكد من الاتصال بالإنترنت. إن استمرت المشكلة فأخبرنا من قسم التواصل بوصف ما حدث.'],
        [['مصحف قالون', 'مصحف ورش', 'روايه ورش', 'روايه قالون', 'روايات اخرى'], 'المصحف المكتوب حاليًا برواية حفص عن عاصم. روايات أخرى (قالون وورش…) يُنظر في إضافتها إن توفرت نصوص مرخصة للاستخدام؛ التلاوات الصوتية متوفرة لعدة روايات في قسم القرّاء.', { t: 'section', id: 'readers' }, 'القرّاء']
    ];

    function ptools(tab) {
        show('ptools');
        setTimeout(function () {
            var b = document.querySelector('#ptTabs .ptTab[data-t="' + tab + '"]'); if (b) b.click();
        }, 120);
    }
    function ptRun(a) { if (a && a.t === 'ptools') { ptools(a.tab || 'read'); return true; } return false; }
    document.addEventListener('click', function (e) {
        var b = e.target && e.target.closest && e.target.closest('[data-v105]'); if (!b) return;
        try { var a = JSON.parse(b.getAttribute('data-v105')); if (ptRun(a)) { e.stopImmediatePropagation(); e.preventDefault(); } } catch (x) { }
    }, true);

    function surahOf(n, u) {
        try { if (u && u.surah) return u.surah; } catch (e) { }
        try {
            var f = window.__v105 && window.__v105.findSurah ? window.__v105.findSurah(n) : null;
            if (f && f.num) return f.num;
        } catch (e) { }
        return 0;
    }
    function range(n) {
        var m = /(?:من )?(?:الايه|ايه|الايات|آيه)? ?(\d{1,3}) (?:الي|الى|حتي|حتى|ل|-|ـ) ?(?:الايه |ايه )?(\d{1,3})/.exec(n);
        if (m) return [+m[1], +m[2]];
        m = /(?:الايه|ايه|اية) ?(?:رقم )?(\d{1,3})/.exec(n);
        if (m) return [+m[1], +m[1]];
        return null;
    }
    function seek(mins) {
        var t0 = Date.now();
        (function tick() {
            var a = (typeof audio !== 'undefined' && audio) || document.querySelector('audio');
            if (a && a.src && a.readyState >= 1 && isFinite(a.duration)) { try { a.currentTime = Math.min(mins * 60, Math.max(0, a.duration - 1)); } catch (e) { } return; }
            if (Date.now() - t0 < 12000) setTimeout(tick, 300);
        })();
    }

    function direct(q) {
        var n = norm(q); if (!n) return null;
        var pn = ' ' + n + ' ';
        if (/( ما حكم | حكم | يجوز | حلال | حرام | فتوي | فتوى | افتني | يبطل | تبطل | كفاره )/.test(pn)) return null;
        var verb = /( افتح | افتحي | شغل | شغلي | اسمع | اسمعني | كرر | كررلي | ابغي | اريد | ابي | روح | خذني )/.test(pn);
        /* أدوات الصلاة */
        for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i][1].test(pn)) {
            var tab = TOOLS[i][0];
            if (tab === 'imam') { ptools('read'); return '🕌 فتحتُ <b>أدوات الصلاة</b>؛ اختر ما تريد قراءته ثم اضغط «اعرض بخط كبير (وضع الإمامة)».'; }
            ptools(tab); return '🕌 فتحتُ لك <b>' + TOOLS[i][2] + '</b> في أدوات الصلاة والتدبّر.';
        }
        if (/( ادوات الصلاه | ادوات التدبر | ادوات الصلاة والتدبر )/.test(pn)) { ptools('read'); return '🕌 فتحتُ لك <b>أدوات الصلاة والتدبّر</b>.'; }
        /* تكرار الآية بتفاصيل */
        var u = null; try { u = window.__v105 && window.__v105.understand ? window.__v105.understand(q) : null; } catch (e) { }
        var rg = range(n), sNo = surahOf(n, u);
        if (/( كرر | تكرار | كررلي )/.test(pn) && sNo) {
            var a = { t: 'repeat', s: sNo, f: rg ? rg[0] : 1, to: rg ? rg[1] : 0, go: true };
            var rc = u && u.reciters && u.reciters[0] ? String(u.reciters[0].r.name).replace('⭐ ', '') : '';
            if (rc) a.nm = rc;
            var ev = /(\d{1,2}) (?:مره|مرات)/.exec(n); if (ev) a.e = +ev[1];
            var b = document.createElement('button'); b.style.display = 'none'; b.setAttribute('data-v105', JSON.stringify(a)); document.body.appendChild(b); b.click(); b.remove();
            return '🔁 فتحتُ <b>تكرار الآية</b> لسورة ' + sNo + (rg ? ' من الآية ' + rg[0] + ' إلى ' + rg[1] : '') + (rc ? ' بصوت ' + rc : '') + ' وبدأتُ التشغيل.';
        }
        /* قارئ + سورة + دقيقة */
        var mm = /دقيقه (\d{1,3})|الدقيقه (\d{1,3})|(\d{1,3}) دقيقه/.exec(n);
        if (verb && mm && u && u.reciters && u.reciters.length && sNo) {
            var min = +(mm[1] || mm[2] || mm[3]);
            var nm = String(u.reciters[0].r.name).replace('⭐ ', '');
            var b2 = document.createElement('button'); b2.style.display = 'none'; b2.setAttribute('data-v105', JSON.stringify({ t: 'reciter', id: u.reciters[0].r.id, nm: nm, s: sNo })); document.body.appendChild(b2); b2.click(); b2.remove();
            seek(min);
            return '🎧 فتحتُ <b>' + nm + '</b> وشغّلتُ السورة ' + sNo + ' وسأنتقل إلى الدقيقة ' + min + ' عند جاهزية الصوت.';
        }
        /* أسئلة الموقع */
        if (verb) return null;
        var best = null, bs = 0;
        FAQ.forEach(function (f) {
            f[0].forEach(function (k) {
                var kn = norm(k); if (!kn) return;
                var words = kn.split(' '), sc = 0;
                if (pn.indexOf(' ' + kn + ' ') >= 0) sc = 10 + words.length;
                else if (words.length === 1 && kn.length >= 4 && pn.indexOf(kn) >= 0) sc = 4;
                else { var hit = words.filter(function (w) { return w.length >= 3 && pn.indexOf(w) >= 0; }).length; if (hit === words.length && words.length > 1) sc = 6 + hit; }
                if (sc > bs) { bs = sc; best = f; }
            });
        });
        if (best && bs >= 4) {
            var out = best[1];
            if (best[2]) out += '<div style="margin-top:8px">' + btn('فتح ' + (best[3] || 'القسم'), best[2]) + '</div>';
            return out;
        }
        return null;
    }
    function install() {
        var prev = window.v105Ask;
        if (typeof prev !== 'function') return false;
        if (prev.__plus) return true;
        var w = async function (q, legacy) {
            var r = null;
            try { r = direct(q); } catch (e) { console.warn('assistant-plus', e); }
            if (r) return r;
            return prev.call(this, q, legacy);
        };
        w.__cmd = 1; w.__plus = 1; window.v105Ask = w; return true;
    }
    setInterval(install, 1500);
    window.v130Plus = { direct: direct, norm: norm };
})();
