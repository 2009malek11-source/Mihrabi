/* sites.js — هوية المواقع الفرعية لمِحْرَابِي (الأذكار / القرآن / الصلاة) + قسم «من مشاريعنا» في كل المواقع.
 * الموقع الأصلي: لا يتغيّر تصميمه؛ يُضاف له فقط قسم «من مشاريعنا» أسفل الرئيسية.
 * المواقع الفرعية: بانر خاص + صف بلاطات خاص + بطاقة خاصة (ذكر/دعاء بلا عدّاد في الأذكار، «آخر قراءة» في القرآن). */
(function () {
    'use strict';
    var P = location.pathname;
    var SITE = /\/adhkar\//.test(P) ? 'adhkar' : /\/quran\//.test(P) ? 'quran' : /\/prayer\//.test(P) ? 'prayer' : 'root';
    var BASE = SITE === 'root' ? P.replace(/[^/]*$/, '') : P.replace(new RegExp('/' + SITE + '/.*$'), '/');
    var ROOT = location.origin + BASE;
    window.MihrabiSite = SITE;
    document.documentElement.setAttribute('data-site', SITE);

    function $(id) { return document.getElementById(id); }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function LG(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function go(page, after) { try { window.show(page); } catch (e) { } if (after) setTimeout(function () { try { after(); } catch (e) { } }, 60); }
    function toast(m) { try { window.showToast ? window.showToast(m) : alert(m); } catch (e) { } }

    /* ---------------- أيقونات ذهبية ---------------- */
    var G = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
    var IC = {
        hands: '<svg viewBox="0 0 24 24" ' + G + '><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4M22 4h-4"/><circle cx="4" cy="20" r="2"/></svg>',
        mosque: '<svg viewBox="0 0 24 24" ' + G + '><path d="M10 18v-7m1.119-8.795a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949zM14 18v-7m4 7v-7M3 22h18M6 18v-7"/></svg>',
        moon: '<svg viewBox="0 0 24 24" ' + G + '><path d="M18 5h4m-2-2v4m.985 5.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></svg>',
        sun: '<svg viewBox="0 0 24 24" ' + G + '><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
        bed: '<svg viewBox="0 0 24 24" ' + G + '><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/></svg>',
        star: '<svg viewBox="0 0 24 24" ' + G + '><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"/></svg>',
        book: '<svg viewBox="0 0 24 24" ' + G + '><path d="M12 5v16m8.001-2A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2a5 5 0 0 1 4-2z"/></svg>',
        headphones: '<svg viewBox="0 0 24 24" ' + G + '><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>',
        repeat: '<svg viewBox="0 0 24 24" ' + G + '><path d="m17 2l4 4l-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
        bookmark: '<svg viewBox="0 0 24 24" ' + G + '><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/></svg>',
        quiz: '<svg viewBox="0 0 24 24" ' + G + '><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14l2 2l4-4"/></svg>',
        clock: '<svg viewBox="0 0 24 24" ' + G + '><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
        compass: '<svg viewBox="0 0 24 24" ' + G + '><circle cx="12" cy="12" r="10"/><path d="m16.24 7.76l-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/></svg>',
        list: '<svg viewBox="0 0 24 24" ' + G + '><path d="M13 5h8m-8 7h8m-8 7h8M3 17l2 2l4-4M3 7l2 2l4-4"/></svg>',
        travel: '<svg viewBox="0 0 24 24" ' + G + '><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8L4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1l3 2l2 3l1-1v-3l3-2l3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2"/></svg>',
        calendar: '<svg viewBox="0 0 24 24" ' + G + '><path d="M8 2v4m8-4v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
        arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
        next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
        share: '<svg viewBox="0 0 24 24" ' + G + '><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51l6.83 3.98m-.01-10.98l-6.82 3.98"/></svg>',
        qr: '<svg viewBox="0 0 24 24" ' + G + '><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3m5 0v.01M12 7v3a2 2 0 0 1-2 2H7m-4 0h.01M12 3h.01M12 16v.01M16 12h1m4 0v.01M12 21v-1"/></svg>',
        open: '<svg viewBox="0 0 24 24" ' + G + '><path d="M15 3h6v6m-11 5L21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
        bot: '<svg viewBox="0 0 24 24" ' + G + '><path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04zM20.7 3.3L9.34 14.66"/></svg>',
        shield: '<svg viewBox="0 0 24 24" ' + G + '><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
        play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>'
    };

    /* ---------------- فتح أقسام الأذكار ---------------- */
    function adk(kind) {
        go('adhkar');
        if (kind === 'favs' || kind === 'all') {
            try { window.initAdhkarV27 && window.initAdhkarV27(); } catch (e) { }
            var n = 0, t = setInterval(function () {
                var b = document.querySelector('#adkChips [data-mode="' + kind + '"]');
                if (b) { clearInterval(t); b.click(); } else if (++n > 40) clearInterval(t);
            }, 150);
        } else {
            try { window.renderAdhkar ? window.renderAdhkar(kind) : (window.initAdhkarV27 && window.initAdhkarV27()); } catch (e) { }
        }
    }
    function clickId(id, fallbackPage) { var el = $(id); if (el) el.click(); else if (fallbackPage) go(fallbackPage); }

    /* ---------------- البلاطات لكل موقع ---------------- */
    var TILES = {
        adhkar: [
            { t: 'أدعية وأذكار خاصة', s: 'مفضّلتك المحفوظة', ic: 'hands', f: function () { adk('favs'); } },
            { t: 'أذكار الصلاة', s: 'بعد السلام', ic: 'mosque', f: function () { adk('بعد الصلاة'); } },
            { t: 'أذكار المساء', s: 'حصن المسلم', ic: 'moon', f: function () { adk('مساء'); } },
            { t: 'أذكار الصباح', s: 'حصن المسلم', ic: 'sun', f: function () { adk('صباح'); } },
            { t: 'أذكار النوم', s: 'قبل أن تنام', ic: 'bed', f: function () { adk('نوم'); } },
            { t: 'أذكار متنوعة', s: 'كل الفئات', ic: 'star', f: function () { adk('all'); } },
            { t: 'الرقية الشرعية', s: 'قراءة واستماع', ic: 'shield', f: function () { go('ruqyah', function () { window.renderRuqyah && window.renderRuqyah(); }); } }
        ],
        quran: [
            { t: 'قراءة القرآن', s: 'مصحف المدينة', ic: 'book', f: function () { go('mushaf107'); } },
            { t: 'الاستماع', s: 'مئات القرّاء والروايات', ic: 'headphones', f: function () { go('readers'); } },
            { t: 'التكرار', s: 'للحفظ والمراجعة', ic: 'repeat', f: function () { go('repeatAyah', function () { window.initRepeatAyah && window.initRepeatAyah(); }); } },
            { t: 'ختمة القرآن', s: 'تابع ختمتك', ic: 'bookmark', f: function () { go('khatmah', function () { window.renderKhatmah && window.renderKhatmah(); }); } },
            { t: 'اختبار القرآن', s: 'اختبر حفظك', ic: 'quiz', f: function () { clickId('qtTile', 'quran'); } }
        ],
        prayer: [
            { t: 'مواقيت الصلاة', s: 'بحسب موقعك', ic: 'clock', gold: 1, f: function () { go('prayer'); } },
            { t: 'القبلة', s: 'اتجاه دقيق', ic: 'compass', f: function () { go('qibla'); } },
            { t: 'المساجد', s: 'ومصليات النساء', ic: 'mosque', f: function () { go('mosques', function () { window.initNearbyMosques && window.initNearbyMosques(); }); } },
            { t: 'أذكار الصلاة', s: 'بعد السلام', ic: 'hands', f: function () { adk('بعد الصلاة'); } },
            { t: 'أعمال اليوم', s: 'طاعات وتنبيهات', ic: 'list', f: function () { go('daily', function () { window.renderDaily && window.renderDaily(); }); } },
            { t: 'وضع السفر', s: 'القصر والجمع', ic: 'travel', f: function () { clickId('travelTile', 'prayer'); } },
            { t: 'المناسبات والتقويم', s: 'الهجري والمناسك', ic: 'calendar', f: function () { go('manasik', function () { window.initManasik && window.initManasik(); }); } }
        ]
    };
    /* بلاطات «كل الأقسام» التي صار لها مكان في الصف الجديد تُخفى لئلا تتكرر */
    var DUP = {
        adhkar: /show\('adhkar'\)/,
        quran: /show\('(mushaf107|readers|khatmah|repeatAyah)'\)/,
        prayer: /show\('(prayer|qibla|mosques|daily|manasik)'\)/
    };

    /* ---------------- أذكار البطاقة (نصوص صحيحة من حصن المسلم) ---------------- */
    var DH = {
        morning: { t: 'أذكار الصباح', k: 'صباح', l: [
            ['أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 'رواه مسلم'],
            ['اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', 'رواه الترمذي'],
            ['بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', 'ثلاث مرات — رواه أبو داود والترمذي'],
            ['رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا', 'ثلاث مرات — رواه أبو داود'],
            ['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', 'مئة مرة — رواه مسلم'],
            ['يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ', 'رواه الحاكم وحسّنه الألباني']
        ] },
        evening: { t: 'أذكار المساء', k: 'مساء', l: [
            ['أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 'رواه مسلم'],
            ['اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ', 'رواه الترمذي'],
            ['أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', 'ثلاث مرات — رواه مسلم'],
            ['بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', 'ثلاث مرات — رواه أبو داود والترمذي'],
            ['حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', 'سبع مرات — رواه أبو داود موقوفًا'],
            ['اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ', 'ثلاث مرات — رواه أبو داود']
        ] },
        sleep: { t: 'أذكار النوم', k: 'نوم', l: [
            ['بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'رواه البخاري'],
            ['اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ', 'رواه أبو داود والترمذي'],
            ['بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ', 'متفق عليه'],
            ['سُبْحَانَ اللَّهِ (٣٣)، وَالْحَمْدُ لِلَّهِ (٣٣)، وَاللَّهُ أَكْبَرُ (٣٤)', 'متفق عليه']
        ] },
        dua: { t: 'دعاء', k: 'all', l: [
            ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', 'سورة البقرة ٢٠١'],
            ['اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى', 'رواه مسلم'],
            ['يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ', 'رواه الترمذي'],
            ['لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ', 'سورة الأنبياء ٨٧']
        ] }
    };
    function dhSet() { var h = new Date().getHours(); return h >= 4 && h < 12 ? 'morning' : h >= 15 && h < 21 ? 'evening' : h >= 21 || h < 2 ? 'sleep' : 'dua'; }

    /* ---------------- آخر قراءة ---------------- */
    var SN = 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ').map(function (x) { return x.replace(/_/g, ' '); });
    var SP = [1, 2, 50, 77, 106, 128, 151, 177, 187, 208, 221, 235, 249, 255, 262, 267, 282, 293, 305, 312, 322, 332, 342, 350, 359, 367, 377, 385, 396, 404, 411, 415, 418, 428, 434, 440, 446, 453, 458, 467, 477, 483, 489, 496, 499, 502, 507, 511, 515, 518, 520, 523, 526, 528, 531, 534, 537, 542, 545, 549, 551, 553, 554, 556, 558, 560, 562, 564, 566, 568, 570, 572, 574, 575, 577, 578, 580, 582, 583, 585, 586, 587, 587, 589, 590, 591, 591, 592, 593, 594, 595, 595, 596, 596, 597, 597, 598, 598, 599, 599, 600, 600, 601, 601, 601, 602, 602, 602, 603, 603, 603, 604, 604, 604];
    var JP = [1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];
    function lastRead() {
        var c = LG('muslim-v107-mushaf', null), page = c && +c.page;
        if (!page || page < 1 || page > 604) return null;
        var s = 0; for (var i = 0; i < 114; i++) if (SP[i] <= page) s = i;
        var j = 0; for (var k = 0; k < 30; k++) if (JP[k] <= page) j = k;
        return { page: page, surah: SN[s], juz: j + 1 };
    }

    /* ---------------- بناء الواجهة ---------------- */
    function tilesHTML(list) {
        return list.map(function (x, i) {
            return '<button type="button" class="stTile' + (x.gold ? ' gold' : '') + '" data-i="' + i + '"><span class="stIc">' + IC[x.ic] + '</span><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small><span class="stGo">' + IC.arrow + '</span></button>';
        }).join('');
    }
    function heroHTML() {
        if (SITE === 'prayer') return '<div class="stHeroTx"><span class="stK">مِحْرَابِي</span><b>الصلاة</b><i class="stOrn"></i><span class="stSub">حافظوا على الصلوات .. نورٌ وطمأنينة</span></div>';
        var alt = SITE === 'adhkar' ? 'مِحْرَابِي الأذكار — ذكر الله راحة للقلب وطمأنينة للنفس' : 'القرآن الكريم — نور قلبك وهدايتك في كل وقت';
        return '<img src="hero-' + SITE + '.webp" alt="' + alt + '" width="' + (SITE === 'adhkar' ? 1112 : 1400) + '" height="' + (SITE === 'adhkar' ? 306 : 279) + '" decoding="async" fetchpriority="high">';
    }
    var dhIdx = 0, dhKey = dhSet();
    function dhRender() {
        var box = $('stCard'); if (!box) return;
        var set = DH[dhKey], it = set.l[(dhIdx % set.l.length + set.l.length) % set.l.length];
        box.querySelector('.stPill span').textContent = set.t;
        box.querySelector('.stDh').textContent = it[0];
        box.querySelector('.stSrc').textContent = it[1];
    }
    function cardHTML() {
        if (SITE === 'adhkar') {
            return '<div class="stPill">' + IC.star + '<span></span></div>' +
                '<div class="stNav"><button type="button" class="stArr" data-d="-1" aria-label="السابق">' + IC.next + '</button><button type="button" class="stArr" data-d="1" aria-label="التالي">' + IC.arrow + '</button></div>' +
                '<p class="stDh"></p><div class="stSrc"></div><button type="button" class="stMore">عرض كل الأذكار ←</button><i class="stOrn"></i>';
        }
        if (SITE === 'quran') {
            var r = lastRead();
            var badge = '<div class="stJuz"><span>الجزء</span><b>' + (r ? r.juz : 1) + '</b><span>من 30</span></div>';
            var mid = r ? '<div class="stLr"><span class="stLrH">آخر قراءة</span><b>سورة ' + esc(r.surah) + '</b><span>الصفحة ' + r.page + ' من 604</span></div>'
                : '<div class="stLr"><span class="stLrH">ابدأ القراءة</span><b>سورة الفاتحة</b><span>من الصفحة 1 في مصحف المدينة</span></div>';
            return badge + mid + '<button type="button" class="stCont">' + IC.play + (r ? 'متابعة القراءة' : 'ابدأ الآن') + '</button>';
        }
        return '';
    }
    function buildSub() {
        var home = $('home'); if (!home || $('stHero')) return !!$('stHero');
        var menu = home.querySelector('.menu'); if (!menu) return false;
        var hero = document.createElement('section'); hero.id = 'stHero'; hero.className = 'stHero'; hero.innerHTML = heroHTML();
        var tiles = document.createElement('div'); tiles.id = 'stTiles'; tiles.className = 'stTiles n' + TILES[SITE].length; tiles.innerHTML = tilesHTML(TILES[SITE]);
        tiles.addEventListener('click', function (e) { var b = e.target.closest('.stTile'); if (b) TILES[SITE][+b.getAttribute('data-i')].f(); });
        var first = $('nvHero') || menu;
        first.parentNode.insertBefore(hero, first);
        hero.parentNode.insertBefore(tiles, hero.nextSibling);
        var html = cardHTML(), card = null;
        if (html) {
            card = document.createElement('section'); card.id = 'stCard'; card.className = 'stCard st-' + SITE; card.innerHTML = html;
            tiles.parentNode.insertBefore(card, tiles.nextSibling);
            if (SITE === 'adhkar') {
                dhIdx = Math.floor(Math.random() * DH[dhKey].l.length); dhRender();
                card.addEventListener('click', function (e) {
                    var a = e.target.closest('.stArr'); if (a) { dhIdx += +a.getAttribute('data-d'); dhRender(); return; }
                    if (e.target.closest('.stMore')) adk(DH[dhKey].k);
                });
            } else if (SITE === 'quran') {
                card.addEventListener('click', function (e) { if (e.target.closest('.stCont')) go('mushaf107', function () { var b = $('mpContinue'); if (b && lastRead()) b.click(); }); });
                document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshLr(); });
            }
        }
        placePray(); placeVerse();
        fitHero(); window.addEventListener('resize', fitHero);
        markDup();
        return true;
    }
    /* البانر يبدأ تحت الشريط العلوي الثابت فلا يغطي نصه */
    function fitHero() {
        var h = $('stHero'), hd = document.querySelector('header.top'); if (!h || !hd) return;
        h.style.marginTop = '0px';
        var bot = hd.getBoundingClientRect().bottom;
        [].forEach.call(hd.querySelectorAll('*'), function (x) { var r = x.getBoundingClientRect(); if (r.height && r.bottom < 160 && r.bottom > bot) bot = r.bottom; });
        var gap = bot - (h.getBoundingClientRect().top + (window.pageYOffset || 0)) + 8;
        if (gap > 0) h.style.marginTop = gap + 'px';
    }
    function placePray() {
        if (SITE !== 'prayer') return;
        var pr = $('nvPray'), after = $('stCard') || $('stTiles');
        if (pr && after && after.nextSibling !== pr) after.parentNode.insertBefore(pr, after.nextSibling);
    }
    function refreshLr() { var c = $('stCard'); if (c && SITE === 'quran') c.innerHTML = cardHTML(); }
    function markDup() {
        var re = DUP[SITE]; if (!re) return;
        document.querySelectorAll('#home .menu > .tile').forEach(function (t) {
            var oc = t.getAttribute('onclick') || '';
            if (re.test(oc) || (SITE === 'quran' && t.id === 'qtTile') || (SITE === 'prayer' && (t.id === 'travelTile' || t.id === 'v107TilePr'))) t.setAttribute('data-st-dup', '1');
        });
    }


    /* ---------------- دعوة تفعيل إشعارات الخلفية (لكل موقع إذنه الخاص على الجهاز) ---------------- */
    function pushAsk() {
        var home = $('home'), P = window.v115Push; if (!home || !P || $('stPush')) return false;
        var dis = LG('mihrabi-pushask', 0); if (dis && Date.now() - dis < 3 * 864e5) return true;
        P.status().then(function (s) {
            if ((s.code !== 'off' && s.code !== 'needs-sync') || $('stPush')) return;
            var d = document.createElement('section'); d.id = 'stPush'; d.className = 'stPush';
            d.innerHTML = '<span class="stPi">' + IC.star + '</span><div><b>فعّل الإشعارات</b><small>لتصلك التذكيرات على شاشة القفل حتى والتطبيق مغلق</small></div><button type="button" class="stPb">تفعيل</button><button type="button" class="stPx" aria-label="إخفاء">×</button>';
            var hr = $('stHero'); if (hr && hr.parentNode === home) home.insertBefore(d, hr.nextSibling); else home.insertBefore(d, home.firstChild);
            d.querySelector('.stPb').onclick = function () { var b = this; b.disabled = true; b.textContent = '…'; var fin = function (ok) { if (!ok) { try { localStorage.setItem('mihrabi-pushask', JSON.stringify(Date.now())); } catch (e) { } } d.remove(); fitHero(); }; P.enable().then(fin, function () { fin(false); }); };
            d.querySelector('.stPx').onclick = function () { try { localStorage.setItem('mihrabi-pushask', JSON.stringify(Date.now())); } catch (e) { } d.remove(); fitHero(); };
        }).catch(function () { });
        return true;
    }
    (function () { var n = 0, iv = setInterval(function () { if (pushAsk() || ++n > 30) clearInterval(iv); }, 1500); })();


    /* ---------------- «المزيد» في المواقع الفرعية: أقسام الموقع نفسه فقط ---------------- */
    window.stMoreItems = function () {
        if (SITE === 'root' || !TILES[SITE]) return null;
        return TILES[SITE].map(function (x) { return { t: esc(x.t), ic: IC[x.ic], f: x.f }; });
    };

    /* ---------------- ترتيب الصفحة الرئيسية وإزالة ما لا يخص الموقع ---------------- */
    function placeVerse() {
        if (SITE !== 'quran') return;
        var v = document.querySelector('.nvVerse'), after = $('stCard') || $('stTiles');
        if (v && after && after.nextSibling !== v) after.parentNode.insertBefore(v, after.nextSibling);
    }
    /* الإعدادات: نُخفي فئات وصفوفًا لا علاقة لها بهذا الموقع */
    var SET_OFF = {
        adhkar: ['prayer', 'hadith', 'mushaf', 'reader', 'repeat', 'calendar', 'daily', 'place', 'travel'],
        quran: ['prayer', 'hadith', 'adhkar', 'modes', 'calendar', 'daily', 'place', 'travel'],
        prayer: ['hadith', 'mushaf', 'reader', 'adhkar', 'modes', 'repeat']
    };
    function trimSettings() {
        var off = SET_OFF[SITE]; if (!off) return;
        off.forEach(function (k) {
            var c = $('stgcat-' + k); if (!c) return;
            var sm = c.querySelector('summary'), t = ''; if (sm) [].forEach.call(sm.childNodes, function (n) { if (n.nodeType === 3) t += n.textContent; }); t = t.trim();
            c.remove();
            if (t) [].forEach.call(document.querySelectorAll('#settings .nvSetGrid button'), function (b) { var bb = b.querySelector('b'); if (bb && bb.textContent.trim() === t) b.remove(); });
        });
        if (SITE === 'prayer') return;
        var body = document.querySelector('#stgcat-alerts .stgCatBody'); if (!body) return;
        var grp = body.querySelector('.stgGroup') || body, kids = [].slice.call(grp.children), hide = false;
        kids.forEach(function (n) {
            var t = (n.textContent || '').trim();
            if (n.tagName === 'H4') hide = /الأذان|الإقامة|التذكيرات/.test(t) && !/الأذكار/.test(t);
            if (/الصلوات التي تُنبَّه لها/.test(t.slice(0, 40))) n.setAttribute('data-st-off', '1');
            if (hide) n.setAttribute('data-st-off', '1'); else if (n.tagName === 'H4') n.removeAttribute('data-st-off');
        });
    }
    document.addEventListener('click', function () { setTimeout(trimSettings, 60); setTimeout(trimSettings, 500); }, true);
    (function () { var n = 0, iv = setInterval(function () { trimSettings(); placeVerse(); placeDaily(); if (++n > 60) clearInterval(iv); }, 800); })();


    /* أذكار: «حديث اليوم» و«ذكر/دعاء» يبقيان، ويُنقلان من القائمة المخفية إلى ما بعد البطاقة */
    function placeDaily() {
        if (SITE !== 'adhkar') return;
        var after = $('stCard') || $('stTiles'); if (!after) return;
        var d = $('deedsNow'), v = $('vcDaily'), ref = after;
        if (d && d.previousElementSibling !== ref) { ref.parentNode.insertBefore(d, ref.nextSibling); }
        ref = d || ref;
        if (v && v.previousElementSibling !== ref) ref.parentNode.insertBefore(v, ref.nextSibling);
    }

    /* ---------------- بطاقة التاريخ الهجري والمناسبة (أسفل كل موقع فرعي) ---------------- */
    function hj() {
        try {
            var adj = 0; try { adj = +(JSON.parse(localStorage.getItem('muslim-v108-prayer') || '{}').hijriAdj) || 0; } catch (e) { }
            var d = new Date(Date.now() + adj * 864e5), o = {};
            new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d).forEach(function (x) { o[x.type] = +x.value; });
            var txt = new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura-nu-arab', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
            return o.day ? { d: o.day, m: o.month, y: o.year, wd: d.getDay(), txt: txt } : null;
        } catch (e) { return null; }
    }
    function occasion(h) {
        var k = h.m + '/' + h.d;
        var M = { '1/1': 'رأس السنة الهجرية', '1/9': 'يوم تاسوعاء — يُستحب صيامه', '1/10': 'يوم عاشوراء — يُستحب صيامه', '3/12': 'المولد النبوي الشريف (ربيع الأول)', '7/27': 'ذكرى الإسراء والمعراج', '9/1': 'أول أيام شهر رمضان المبارك', '9/27': 'ليلة السابع والعشرين — تُرجى فيها ليلة القدر', '10/1': 'عيد الفطر المبارك', '12/9': 'يوم عرفة — يُستحب صيامه لغير الحاج', '12/10': 'عيد الأضحى المبارك', '12/11': 'من أيام التشريق', '12/12': 'من أيام التشريق', '12/13': 'من أيام التشريق' };
        if (M[k]) return M[k];
        if (h.m === 9) return 'شهر رمضان المبارك';
        if (h.d >= 13 && h.d <= 15 && h.m !== 12 && !(h.m === 9)) return 'من الأيام البيض — يُستحب صيامها';
        if (h.wd === 5) return 'يوم الجمعة — يوم العيد الأسبوعي';
        return '';
    }
    function buildDate() {
        var home = $('home'); if (!home || SITE === 'root') return true;
        var h = hj(); if (!h) return true;
        var c = $('stDate'), oc = occasion(h);
        if (!c) {
            c = document.createElement('section'); c.id = 'stDate'; c.className = 'stDate';
            var ref = $('stProj') || home.querySelector('.mLegalLinks'); if (!ref) return false;
            home.insertBefore(c, ref);
        }
        c.innerHTML = '<span class="stDi">' + IC.calendar + '</span><div><b>' + esc(h.txt) + '</b>' + (oc ? '<small>' + esc(oc) + '</small>' : '') + '</div>';
        return true;
    }
    (function () { var n = 0, iv = setInterval(function () { var ok = buildDate(); placeDaily(); if ((ok && $('stDate') && $('stProj')) || ++n > 40) clearInterval(iv); }, 700); document.addEventListener('visibilitychange', function () { if (!document.hidden) buildDate(); }); })();

    /* ---------------- من مشاريعنا ---------------- */
    var PROJ = [
        { id: 'root', n: 'مِحْرَابِي', d: 'الموقع الأم: القرآن والأذكار والصلاة والقبلة في مكان واحد', u: ROOT, qr: 'qr-main.png', ic: 'mosque' },
        { id: 'prayer', n: 'مِحْرَابِي الصلاة', d: 'مواقيت دقيقة، أذان وإقامة، القبلة والمساجد', u: ROOT + 'prayer/', qr: 'qr-prayer.png', ic: 'clock' },
        { id: 'adhkar', n: 'مِحْرَابِي الأذكار', d: 'أذكار الصباح والمساء والنوم والأدعية', u: ROOT + 'adhkar/', qr: 'qr-adhkar.png', ic: 'hands' },
        { id: 'quran', n: 'مِحْرَابِي القرآن', d: 'قراءة واستماع وتكرار وختمة واختبار', u: ROOT + 'quran/', qr: 'qr-quran.png', ic: 'book' },
        { id: 'bot', n: 'بوت مِحْرَابِي', d: 'مساعد مِحْرَابِي على تيليجرام', u: 'https://t.me/MyMihrabiBot', qr: 'qr-bot.png', ic: 'bot', ach: 1 }
    ];
    function projHTML() {
        return '<div class="nvHd stPjHd"><h3>من مشاريعنا</h3><span>مواقع مِحْرَابِي وإنجازاتنا</span></div><div class="stPj">' + PROJ.map(function (p, i) {
            var here = p.id === SITE;
            return '<div class="stPjC' + (here ? ' here' : '') + (p.ach ? ' ach' : '') + '" data-i="' + i + '">' +
                (p.ach ? '<span class="stTag">من إنجازاتنا</span>' : here ? '<span class="stTag here">أنت هنا</span>' : '') +
                '<span class="stPjI">' + IC[p.ic] + '</span><b>' + esc(p.n) + '</b><small>' + esc(p.d) + '</small>' +
                '<div class="stPjB"><button type="button" data-a="open" aria-label="فتح">' + IC.open + '<span>فتح</span></button><button type="button" data-a="share" aria-label="مشاركة">' + IC.share + '</button><button type="button" data-a="qr" aria-label="رمز QR">' + IC.qr + '</button></div></div>';
        }).join('') + '</div>';
    }
    function share(p) {
        var data = { title: p.n, text: p.n + ' — ' + p.d, url: p.u };
        if (navigator.share) navigator.share(data).catch(function () { });
        else { try { navigator.clipboard.writeText(p.u).then(function () { toast('تم نسخ الرابط'); }); } catch (e) { prompt('انسخ الرابط', p.u); } }
    }
    function qrModal(p) {
        var m = document.createElement('div'); m.className = 'stQrM'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'رمز QR — ' + p.n);
        m.innerHTML = '<div class="stQrBox"><button type="button" class="stX" aria-label="إغلاق">×</button><h3>' + esc(p.n) + '</h3><img src="' + ROOT + p.qr + '" alt="رمز QR لـ ' + esc(p.n) + '" width="300" height="300"><a href="' + esc(p.u) + '" target="_blank" rel="noopener" dir="ltr">' + esc(p.u.replace(/^https:\/\//, '')) + '</a><div class="stQrA"><button type="button" data-a="share">' + IC.share + ' مشاركة</button><a download="' + p.qr + '" href="' + ROOT + p.qr + '">' + IC.qr + ' حفظ الرمز</a></div></div>';
        m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.stX')) m.remove(); else if (e.target.closest('[data-a="share"]')) share(p); });
        document.body.appendChild(m);
    }
    function buildProj() {
        var home = $('home'); if (!home || $('stProj')) return;
        var sec = document.createElement('section'); sec.id = 'stProj'; sec.className = 'stProj'; sec.innerHTML = '<button type="button" class="stPjOpen" aria-haspopup="dialog"><span class="stPjOi">' + IC.star + '</span><span class="stPjOt"><b>من مشاريعنا</b><small>مواقع مِحْرَابِي وإنجازاتنا</small></span><span class="stPjOg">' + IC.next + '</span></button><div class="stPjSheet" role="dialog" aria-label="من مشاريعنا" hidden><div class="stPjIn"><div class="stPjBar"><button type="button" class="stPjClose stPjBack" aria-label="رجوع">' + IC.next + '<span>رجوع</span></button><b>من مشاريعنا</b></div>' + projHTML() + '</div></div>';
        var sheet = sec.querySelector('.stPjSheet');
        document.body.appendChild(sheet); /* خارج أي حاوية بها transform حتى يثبت فوق كل شيء ولا يظهر فراغ */
        function pj(o, fromPop) { if (!!o === !sheet.hidden) return; sheet.hidden = !o; document.documentElement.classList.toggle('stNoScroll', o); if (o) { sheet.scrollTop = 0; try { history.pushState({ stPj: 1 }, ''); } catch (e) { } } else if (!fromPop && history.state && history.state.stPj) { try { history.back(); } catch (e) { } } }
        window.addEventListener('popstate', function () { if (!sheet.hidden) pj(false, true); });
        sec.querySelector('.stPjOpen').onclick = function () { pj(true); };
        sheet.addEventListener('click', function (e) { if (e.target.closest('.stPjClose')) pj(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) pj(false); });
        var legal = home.querySelector('.mLegalLinks');
        if (legal) home.insertBefore(sec, legal); else home.appendChild(sec);
        var pjClick = function (e) {
            var b = e.target.closest('button[data-a]'), c = e.target.closest('.stPjC'); if (!c) return;
            var p = PROJ[+c.getAttribute('data-i')], a = b ? b.getAttribute('data-a') : 'open';
            if (a === 'share') share(p); else if (a === 'qr') qrModal(p);
            else if (p.id === SITE) pj(false);
            else if (p.ach) window.open(p.u, '_blank', 'noopener');
            else location.href = p.u;
        };
        sec.addEventListener('click', pjClick); sheet.addEventListener('click', pjClick);
    }

    /* ---------------- الأنماط ---------------- */
    var css = '' +
        '[data-st-off]{display:none!important}' +
        'html[data-site=adhkar] #home .menu,html[data-site=quran] #home .menu,html[data-site=prayer] #home .menu{display:none!important}' +
        'html[data-site=adhkar] .nvVerse,html[data-site=prayer] .nvVerse,html[data-site=quran] #deedsNow,html[data-site=prayer] #deedsNow.dnQuiet{display:none!important}' +
        'html[data-site=adhkar],html[data-site=quran],html[data-site=prayer],html[data-site=adhkar] body,html[data-site=quran] body,html[data-site=prayer] body{overscroll-behavior-y:none}' +
        '.stTiles.n7 .stTile:nth-child(n+4){grid-column:span 3}' +
        'html[data-site=quran] body.nova .nvVerse{position:relative;margin:12px 0;padding:20px 18px 16px;border-radius:24px;background:radial-gradient(circle at 88% 0,rgba(241,207,114,.24),transparent 46%),linear-gradient(160deg,#0f5c46,#083b2d);color:#fff;border:1px solid rgba(241,207,114,.5);box-shadow:0 10px 28px rgba(8,50,38,.28),inset 0 0 0 4px #0a4535,inset 0 0 0 5px rgba(241,207,114,.28);overflow:hidden}' +
        'html[data-site=quran] body.nova .nvVerse .nvQp{display:none}html[data-site=quran] body.nova .nvVerse .nvVb{display:block;position:relative}' +
        'html[data-site=quran] body.nova .nvVerse .nvVh{display:flex;align-items:center;justify-content:center;gap:8px;color:#f1cf72;font-weight:700;position:relative}html[data-site=quran] body.nova .nvVerse .nvVh svg{width:22px;height:22px}' +
        'html[data-site=quran] body.nova .nvVerse .nvShare{position:absolute;left:0;top:-4px;background:rgba(255,255,255,.14);color:#fff;border:0;border-radius:50%;width:34px;height:34px}' +
        'html[data-site=quran] body.nova .nvVerse .nvV{font-family:"Amiri Quran","Scheherazade New","Traditional Arabic",serif;font-size:1.4em;line-height:2.1;text-align:center;color:#fff;margin:12px 4px 6px}html[data-site=quran] body.nova .nvVerse .nvV i{color:#f1cf72;font-style:normal}' +
        'html[data-site=quran] body.nova .nvVerse small{display:block;text-align:center;color:#e8d89c;margin-top:4px}' +
        'html[data-site=quran] body.nova .nvVerse .nvV{text-align:center!important;display:block;width:100%;font-size:1.5em!important;text-shadow:0 2px 10px rgba(0,0,0,.25)}html[data-site=quran] body.nova .nvVerse .nvV i{display:none}html[data-site=quran] body.nova .nvVerse .nvV:before{content:"\\FD3F";color:#f1cf72;margin-inline-start:6px}html[data-site=quran] body.nova .nvVerse .nvV:after{content:"\\FD3E";color:#f1cf72;margin-inline-end:6px}' +
        'html[data-site=quran] body.nova .nvVerse .nvVh{justify-content:center!important;width:100%;padding:0 40px}html[data-site=quran] body.nova .nvVerse .nvVh span{color:#f1cf72;font-weight:700}html[data-site=quran] body.nova .nvVerse .nvVh svg{color:#f1cf72}' +
        'html[data-site=quran] body.nova .nvVerse button.nvShare{position:absolute!important;left:0;top:-6px;width:32px!important;height:32px!important;min-width:0;padding:0;background:rgba(255,255,255,.14)!important;color:#fff!important;border:1px solid rgba(241,207,114,.4)!important;border-radius:50%;display:grid;place-items:center;box-shadow:none}html[data-site=quran] body.nova .nvVerse button.nvShare svg{width:16px;height:16px;color:#fff}' +
        'html[data-site=quran] body.nova .nvVerse small{text-align:center!important;color:#e8d89c!important}' +
        '.stDate{display:flex;align-items:center;gap:12px;margin:14px 0 8px;padding:12px 14px;border-radius:18px;background:linear-gradient(160deg,#fffaf0,#f3e6c3);border:1px solid rgba(180,140,40,.35);color:#4a3a10}.stDate b{display:block;font-size:1.02em}.stDate small{display:block;margin-top:2px;color:#8a5a00;font-weight:700}.stDi{width:30px;height:30px;color:#9a6b00;flex:none}.stDi svg{width:100%;height:100%}' +
        'html[data-site=quran] body.nova .nvVerse .nvV{text-align:justify!important;text-align-last:center;text-justify:inter-word}' +
        '.stPush{display:flex;align-items:center;gap:10px;margin:8px 0;padding:10px 12px;border-radius:16px;background:linear-gradient(160deg,#0f5c46,#0a3f30);color:#fff}.stPush b{display:block}.stPush small{display:block;color:#d9efe6}.stPush>div{flex:1}.stPi{width:24px;height:24px;color:#f1cf72}.stPi svg{width:100%;height:100%}.stPb{border:0;border-radius:12px;padding:8px 14px;background:#f1cf72;color:#3b2d00;font-weight:700;cursor:pointer}.stPx{border:0;background:none;color:#fff;font-size:1.4em;cursor:pointer}' +
        '.stPjOpen{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:18px;padding:14px 16px;background:linear-gradient(160deg,#0f5c46,#0a3f30);color:#fff;cursor:pointer;text-align:right;box-shadow:0 6px 18px rgba(8,50,38,.2)}.stPjOi{width:30px;height:30px;color:#f1cf72}.stPjOi svg,.stPjOg svg{width:100%;height:100%}.stPjOt{flex:1}.stPjOt b{display:block;color:#fff}.stPjOt small{display:block;color:#d9efe6;margin-top:2px}.stPjOg{width:22px;height:22px;color:#fff}' +
        '.stPjSheet{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}.stPjSheet[hidden]{display:none}.stPjIn{position:relative;width:100%;max-width:none;height:100%;max-height:none;overflow:auto;background:var(--bg,#f7f3ea);color:var(--text,#1c2b25);border-radius:0;padding:0 16px 40px}.stPjSheet{background:var(--bg,#f7f3ea)!important}.stPjBar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;margin:0 -16px 12px;padding:calc(10px + env(safe-area-inset-top)) 16px 10px;background:var(--bg,#f7f3ea);border-bottom:1px solid rgba(128,128,128,.25)}.stPjBar b{font-size:18px}.stPjBack{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:1px solid var(--green,#24533C);border-radius:999px;background:transparent;color:var(--green,#24533C);font:inherit;font-weight:700;cursor:pointer}.stPjBack svg{width:18px;height:18px}.stPj{max-width:760px;margin-inline:auto}.stNoScroll{overflow:hidden}' +
        '.stProj{margin:18px 0 8px}.stPjHd{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.stPjHd h3{margin:0}.stPjHd span{opacity:.7;font-size:.86em}' +
        '.stPj{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:10px}' +
        '.stPjC{position:relative;display:flex;flex-direction:column;gap:4px;padding:14px 12px 12px;border-radius:18px;background:linear-gradient(160deg,#0f5c46,#0a3f30);color:#fff;box-shadow:0 6px 18px rgba(8,50,38,.22);cursor:pointer;min-height:150px}' +
        '.stPjC.ach{background:linear-gradient(160deg,#8a6a1f,#5b4412);grid-column:1/-1;min-height:0}.stPjC.here{outline:2px solid #e3c06a}' +
        '.stPjI{width:34px;height:34px;color:#f1cf72}.stPjI svg{width:100%;height:100%}.stPjC b{font-size:1.02em}.stPjC b{color:#fff}.stPjC small{color:#d9ece2;font-size:.78em;line-height:1.5;flex:1}.stPjC.ach small{color:#fbeccb}' +
        '.stTag{position:absolute;top:10px;left:10px;font-size:.66em;background:#f1cf72;color:#3b2c06;border-radius:20px;padding:2px 8px;font-weight:700}.stTag.here{background:#fff;color:#0f5c46}' +
        '.stPjB{display:flex;gap:6px;margin-top:6px}.stPjB button{display:inline-flex;align-items:center;gap:4px;border:0;border-radius:12px;background:rgba(255,255,255,.16);color:#fff;padding:6px 8px;font:inherit;font-size:.78em;cursor:pointer}.stPjB button svg{width:16px;height:16px}.stPjB button:first-child{flex:1;justify-content:center;background:rgba(241,207,114,.25)}' +
        '.stQrM{position:fixed;inset:0;z-index:100000;background:rgba(3,20,15,.62);display:grid;place-items:center;padding:16px;backdrop-filter:blur(4px)}' +
        '.stQrBox{position:relative;background:var(--card,#fffdf6);color:var(--text,#123);border-radius:24px;padding:20px;max-width:340px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35)}.stQrBox h3{margin:2px 0 12px}.stQrBox img{width:100%;height:auto;border-radius:18px}.stQrBox a[dir]{display:block;margin:10px 0;font-size:.85em;word-break:break-all}' +
        '.stX{position:absolute;top:8px;left:10px;border:0;background:none;font-size:1.6em;cursor:pointer;color:inherit}.stQrA{display:flex;gap:8px;justify-content:center}.stQrA>*{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:14px;padding:9px 14px;background:#0f5c46;color:#fff;font:inherit;font-size:.88em;text-decoration:none;cursor:pointer}.stQrA svg{width:18px;height:18px}' +
        /* ===== المواقع الفرعية ===== */
        'html[data-site=adhkar] #nvHero,html[data-site=quran] #nvHero,html[data-site=prayer] #nvHero{display:none!important}' +
        'html[data-site=adhkar] #nvPray,html[data-site=quran] #nvPray{display:none!important}' +
        '#home .menu>.tile[data-st-dup]{display:none!important}' +
        '.stHero{position:relative;margin:0 0 12px;border-radius:26px;overflow:hidden;background:#0c4a39;box-shadow:0 10px 26px rgba(6,45,34,.25)}' +
        '.stHero img{display:block;width:100%;height:clamp(150px,30vw,300px);object-fit:cover;object-position:right center}' +
        'html[data-site=quran] .stHero img{object-position:100% center}' +
        '@media (orientation:landscape) and (max-height:560px){.stHero img{height:min(42vh,200px)}html[data-site=prayer] .stHero{min-height:min(42vh,200px)}}' +
        'html[data-site=prayer] .stHero{min-height:clamp(170px,30vw,300px);background:linear-gradient(90deg,rgba(9,62,47,.0) 0,rgba(9,62,47,.0) 30%,rgba(9,62,47,.92) 58%,#0b4a39 100%),url(hero-prayer.webp) left center/auto 100% no-repeat,#0b4a39;display:flex;align-items:center;justify-content:flex-start}' +
        '.stHeroTx{display:flex;flex-direction:column;align-items:center;padding:16px clamp(18px,6vw,70px);text-align:center;color:#fff}' +
        '.stHeroTx .stK,.stHeroTx b{background:linear-gradient(180deg,#fff3c4,#e0b450 55%,#b7862a);-webkit-background-clip:text;background-clip:text;color:transparent}' +
        '.stHeroTx .stK{font-size:clamp(1.3em,4vw,2.2em);font-weight:800;line-height:1}.stHeroTx b{font-size:clamp(2.6em,9vw,5em);line-height:1.15;font-weight:900}' +
        '.stOrn{display:block;width:min(240px,60%);height:14px;margin:4px auto;background:linear-gradient(90deg,transparent,#d9b35a 30%,#d9b35a 70%,transparent) center/100% 1.5px no-repeat}' +
        '.stHeroTx .stSub{font-size:clamp(.85em,2.4vw,1.15em);opacity:.95}' +
        '.stTiles{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin:0 0 14px}' +
        '.stTile{grid-column:span 2;position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:14px 6px 12px;border:0;border-radius:20px;background:linear-gradient(165deg,#1f7a5f,#0f5641);color:#fff;font:inherit;cursor:pointer;box-shadow:0 8px 18px rgba(10,70,52,.22),inset 0 1px 0 rgba(255,255,255,.14);transition:transform .15s}' +
        '.stTile:active{transform:scale(.97)}.stTile.gold{background:linear-gradient(165deg,#c9a24a,#94701f)}' +
        '.stTiles.n5 .stTile:nth-child(n+4){grid-column:span 3}' +
        '.stIc{width:40px;height:40px;color:#f3d27a}.stTile.gold .stIc{color:#fff6d8}.stIc svg{width:100%;height:100%}' +
        '.stTile b{font-size:.95em;line-height:1.3;color:#fff}.stTile small{font-size:.72em;color:#cfe6da;opacity:1}.stTile.gold small{color:#fff3cf}' +
        '.stGo{margin-top:6px;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.16);display:grid;place-items:center}.stGo svg{width:15px;height:15px}' +
        '@media (min-width:640px){.stTiles{grid-template-columns:repeat(var(--stn,6),1fr)}.stTiles .stTile,.stTiles.n5 .stTile:nth-child(n+4){grid-column:auto}.stTiles.n5{--stn:5}.stTiles.n7 .stTile:nth-child(n+4){grid-column:auto}.stTiles.n7{--stn:7}}' +
        'html[data-site=adhkar] .stTile{background:linear-gradient(165deg,#2b8a6e,#13664d)}' +
        'html[data-site=quran] .stTile{background:linear-gradient(165deg,#17654f,#0b4434)}' +
        /* بطاقة الأذكار — ذكر/دعاء فقط بلا عدّاد */
        '.stCard{position:relative;margin:0 0 16px;border-radius:24px;padding:16px 18px 18px;background:linear-gradient(180deg,#fbf6e6,#f1ead3);color:#2a3a2f;border:1.5px solid rgba(201,162,74,.55);box-shadow:0 10px 26px rgba(40,60,40,.12);overflow:hidden}' +
        '.stCard.st-adhkar{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center}' +
        '.stPill{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(165deg,#17654f,#0c4636);color:#fff;border-radius:16px;padding:8px 16px;font-weight:700;width:max-content}.stPill svg{width:20px;height:20px;color:#f3d27a}' +
        '.stNav{display:flex;gap:8px}.stArr{width:40px;height:40px;border-radius:50%;border:0;background:#fff;color:#0f5641;box-shadow:0 4px 12px rgba(0,0,0,.12);display:grid;place-items:center;cursor:pointer}.stArr svg{width:20px;height:20px}' +
        '.stDh{grid-column:1/-1;margin:6px 0 0;font-family:var(--quranFont,"Amiri",serif);font-size:clamp(1.15em,3.6vw,1.55em);line-height:2;text-align:center;color:#1b3a2c}' +
        '.stSrc{grid-column:1/-1;text-align:center;font-size:.8em;opacity:.7}.stMore{grid-column:1/-1;justify-self:center;border:0;background:none;color:#0f5641;font:inherit;font-weight:700;cursor:pointer;padding:4px 10px}' +
        '.stCard .stOrn{grid-column:1/-1}' +
        /* بطاقة آخر قراءة */
        '.stCard.st-quran{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center}' +
        '.stJuz{width:84px;height:84px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;background:radial-gradient(circle,#17654f 58%,#0b4434 60%);border-radius:50%;box-shadow:0 0 0 3px #d9b35a,0 0 0 6px rgba(217,179,90,.3);line-height:1.05}.stJuz b{font-size:1.7em}.stJuz span{font-size:.72em;opacity:.9}' +
        '.stLr{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}.stLrH{font-size:.85em;color:#7a5d1d;font-weight:700}.stLr b{font-size:1.35em;color:#13402f}.stLr span{font-size:.85em;opacity:.8}' +
        '.stCont{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:22px;padding:12px 18px;background:linear-gradient(165deg,#17654f,#0b4434);color:#fff;font:inherit;font-weight:700;cursor:pointer;box-shadow:0 0 0 2px #d9b35a}.stCont svg{width:18px;height:18px;color:#f3d27a}' +
        '@media (max-width:560px){.stCard.st-quran{grid-template-columns:auto 1fr}.stCont{grid-column:1/-1;justify-content:center}}' +
        '@media (prefers-color-scheme:dark){html:not([data-theme=light]) .stCard{background:linear-gradient(180deg,#1d2a23,#16211b);color:#e9e2c9}html:not([data-theme=light]) .stDh,html:not([data-theme=light]) .stLr b{color:#f3e7c0}html:not([data-theme=light]) .stLrH{color:#e0b450}html:not([data-theme=light]) .stMore{color:#e0b450}}' +
        'html[data-theme=dark] .stCard{background:linear-gradient(180deg,#1d2a23,#16211b);color:#e9e2c9}html[data-theme=dark] .stDh,html[data-theme=dark] .stLr b{color:#f3e7c0}html[data-theme=dark] .stLrH,html[data-theme=dark] .stMore{color:#e0b450}';
    var st = document.createElement('style'); st.id = 'stCss'; st.textContent = css; document.head.appendChild(st);

    /* ---------------- التشغيل ---------------- */
    var tries = 0;
    function boot() {
        var ok = true;
        if (SITE !== 'root') ok = buildSub() && ok;
        buildProj();
        if (SITE !== 'root') { markDup(); placePray(); }
        if ((!ok || !$('stProj')) && ++tries < 60) setTimeout(boot, 250);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    window.addEventListener('load', function () { setTimeout(function () { if (SITE !== 'root') { markDup(); placePray(); fitHero(); } refreshLr(); }, 800); });
})();
