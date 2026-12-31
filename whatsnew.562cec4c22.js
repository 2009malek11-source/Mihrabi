/* whatsnew.js — إشعار «ميزة جديدة»: لكل ميزة معرّف، وتُعرض الميزات التي لم يرها المستخدم مرة واحدة فقط.
 * لإضافة ميزة جديدة مستقبلًا: أضف سطرًا إلى FEATURES بمعرّف جديد. المستخدم الجديد كليًا لا يُزعَج بما كان موجودًا قبل أول زيارة. */
(function () {
    'use strict';
    var SEEN = 'muslim-wn-seen', FIRST = 'muslim-wn-first';
    /* k: نوع الإشعار — feature ميزة | riwaya رواية | reader قارئ | fix إصلاح. أضف عنصرًا جديدًا بمعرّف جديد عند كل إضافة (يُعرض مرة واحدة لكل مستخدم) */
    var KINDS = { feature: 'ميزة جديدة', riwaya: 'رواية جديدة', reader: 'قارئ جديد', fix: 'إصلاح' };
    var FEATURES = [
        { id: 'nova-look', k: 'feature', t: 'شكل جديد', d: 'شكل مختلف، نفس الهوية والمحتوى.', page: 'home' },
        { id: 'riwayat-1', k: 'riwaya', t: 'روايات جديدة في المصحف', d: 'ورش وقالون عن نافع، وشعبة عن عاصم، والدوري والسوسي عن أبي عمرو، والبزي عن ابن كثير — من إعدادات المصحف.', page: 'mushaf107' },
        { id: 'page-flip-1', k: 'feature', t: 'تقليب الصفحات الواقعي', d: 'اسحب الصفحة بإصبعك فتنثني كصفحة كتاب حقيقية (في وضع الصفحات).', page: 'mushaf107' },
        { id: 'qsearch-mushaf-1', k: 'feature', t: 'البحث في القرآن داخل المصحف', d: 'زر البحث بجانب كتب التفسير وفي شريط المصحف العلوي.', page: 'mushaf107' },
        { id: 'readers-search-1', k: 'feature', t: 'بحث أذكى في القرّاء', d: 'اكتب «حفص» أو «ورش» أو «مجوّد» فتظهر كل القراء الذين يقرؤون بها.', page: 'readers' },
        { id: 'riwaya-dl-1', k: 'feature', t: 'تحميل الروايات كلٌّ على حدة', d: 'اختر رواية فتُقرأ فورًا عبر الإنترنت، وحمّلها إن أردت أن تعمل بلا إنترنت. حفص المحفوظ يبقى حتى تحذفه.', page: 'mushaf107' },
        { id: 'home-simple-1', k: 'feature', t: 'رئيسية أبسط', d: 'أربع بطاقات: المصحف والمواقيت والأذكار والقرّاء، وبقية الأقسام تحت «كل الأقسام».', page: 'home' },
        { id: 'khatma-ask-1', k: 'feature', t: 'تسجيل ورد الختمة', d: 'عند إغلاق المصحف نسألك: هل تريد تسجيل وصولك إلى هذه الصفحة في ورد اليوم؟', page: 'mushaf107' },
        { id: 'modes-order-1', k: 'feature', t: 'رتّب الأوضاع كما تحب', d: 'قدّم الأوضاع أو أخّرها أو أخفِ ما لا تحتاجه، ويُحفظ اختيارك.', page: 'modes' },
        { id: 'notif-reliable-1', k: 'fix', t: 'إشعارات أوثق', d: 'تصلك إشعارات الصلاة والأذكار والتطبيق مغلق بشكل أدقّ، حتى لو تأخّر الاتصال لحظات.', page: 'settings' },
        { id: 'backup-ask-1', k: 'feature', t: 'تذكير بالنسخة الاحتياطية', d: 'تذكير لطيف كل أسبوعين بتصدير مفضلتك وإعداداتك وتقدّمك.', page: 'settings' },
        { id: 'autoscroll-fix-1', k: 'fix', t: 'إصلاح النزول التلقائي', d: 'يعمل الآن في الوضعين الطولي والعرضي، وبأيقونة واضحة.', page: 'mushaf107' }
    ];
    function ld(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
    function run() {
        var seen = ld(SEEN, null);
        if (seen === null) {
            // أول تشغيل لهذا الإشعار: إن كان المستخدم قديمًا (لديه بيانات سابقة) نعرض له الجديد، وإن كان جديدًا نعدّ كل شيء مرئيًا
            var old = false; try { old = localStorage.length > 3; } catch (e) { }
            seen = old ? [] : FEATURES.map(function (f) { return f.id; }); sv(SEEN, seen);
        }
        var fresh = FEATURES.filter(function (f) { return seen.indexOf(f.id) < 0; });
        if (!fresh.length || document.getElementById('wnCard')) return;
        var c = document.createElement('div'); c.id = 'wnCard'; c.setAttribute('role', 'dialog');
        c.innerHTML = '<b>تحديث جديد' + (window.MIHRABI_RELEASE ? ' — ' + window.MIHRABI_RELEASE.version + ' «' + window.MIHRABI_RELEASE.name + '»' : '') + '</b><ul>' + fresh.map(function (f) { return '<li>' + (KINDS[f.k] ? '<small class="wnK wnK-' + f.k + '">' + KINDS[f.k] + '</small> ' : '') + '<b style="display:inline">' + f.t + '</b> — ' + f.d + '</li>'; }).join('') + '</ul><div class="wnB"><button type="button" class="primary" id="wnGo">' + (fresh[0].open || fresh[0].page ? 'جرّبها الآن' : 'حسنًا') + '</button><button type="button" id="wnLater">حسنًا</button></div>';
        document.body.appendChild(c);
        function done() { sv(SEEN, seen.concat(fresh.map(function (f) { return f.id; }))); c.remove(); }
        document.getElementById('wnLater').onclick = done;
        document.getElementById('wnGo').onclick = function () { var f = fresh[0]; done(); try { if (f.open) f.open(); else if (f.page && window.show) window.show(f.page); } catch (e) { } };
    }
    setTimeout(run, 2500);
    window.v122WhatsNew = { features: FEATURES, kinds: KINDS, run: run };
})();
