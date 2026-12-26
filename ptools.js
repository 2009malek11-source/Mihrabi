(function () {
    'use strict';
    /* أدوات الصلاة والتدبّر: ماذا أقرأ، وضع الإمامة، سجود السهو، الاستدراك، ضبط النفَس، آية لقلبك.
       المحتوى الفقهي مختصر ومبسّط وليس فتوى. نص القرآن يُجلب من api.alquran.cloud (رواية حفص، الرسم العثماني) كما يفعل المصحف. */
    var $ = function (id) { return document.getElementById(id); };
    function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
    var AD = '٠١٢٣٤٥٦٧٨٩';
    function arNum(n) { return String(n).replace(/\d/g, function (d) { return AD[d]; }); }
    var SN = ['', 'الفاتحة', 'البقرة', 'آل عمران', 'النساء', 'المائدة', 'الأنعام', 'الأعراف', 'الأنفال', 'التوبة', 'يونس', 'هود', 'يوسف', 'الرعد', 'إبراهيم', 'الحجر', 'النحل', 'الإسراء', 'الكهف', 'مريم', 'طه', 'الأنبياء', 'الحج', 'المؤمنون', 'النور', 'الفرقان', 'الشعراء', 'النمل', 'القصص', 'العنكبوت', 'الروم', 'لقمان', 'السجدة', 'الأحزاب', 'سبأ', 'فاطر', 'يس', 'الصافات', 'ص', 'الزمر', 'غافر', 'فصلت', 'الشورى', 'الزخرف', 'الدخان', 'الجاثية', 'الأحقاف', 'محمد', 'الفتح', 'الحجرات', 'ق', 'الذاريات', 'الطور', 'النجم', 'القمر', 'الرحمن', 'الواقعة', 'الحديد', 'المجادلة', 'الحشر', 'الممتحنة', 'الصف', 'الجمعة', 'المنافقون', 'التغابن', 'الطلاق', 'التحريم', 'الملك', 'القلم', 'الحاقة', 'المعارج', 'نوح', 'الجن', 'المزمل', 'المدثر', 'القيامة', 'الإنسان', 'المرسلات', 'النبأ', 'النازعات', 'عبس', 'التكوير', 'الانفطار', 'المطففين', 'الانشقاق', 'البروج', 'الطارق', 'الأعلى', 'الغاشية', 'الفجر', 'البلد', 'الشمس', 'الليل', 'الضحى', 'الشرح', 'التين', 'العلق', 'القدر', 'البينة', 'الزلزلة', 'العاديات', 'القارعة', 'التكاثر', 'العصر', 'الهمزة', 'الفيل', 'قريش', 'الماعون', 'الكوثر', 'الكافرون', 'النصر', 'المسد', 'الإخلاص', 'الفلق', 'الناس'];

    /* ---------- جلب النص ---------- */
    var cache = {};
    function surah(n) {
        if (cache[n]) return cache[n];
        cache[n] = fetch('https://api.alquran.cloud/v1/surah/' + n + '/quran-uthmani').then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (j) { return j.data.ayahs.map(function (a) { return a.text; }); }).catch(function (e) { delete cache[n]; throw e; });
        return cache[n];
    }
    function rng(s, from, to) {
        return surah(s).then(function (list) {
            var out = [];
            for (var i = from; i <= (to || from); i++) {
                var t = list[i - 1]; if (t == null) break;
                if (i === 1 && s !== 1 && s !== 9) { var w = t.split(' '); if (/^بِسْمِ/.test(w[0]) && w.length > 4) t = w.slice(4).join(' '); }
                out.push({ s: s, a: i, t: t });
            }
            return out;
        });
    }
    function ayahsHtml(arr) { return arr.map(function (x) { return esc(x.t) + ' <span class="ptN">﴿' + arNum(x.a) + '﴾</span>'; }).join(' '); }

    /* ---------- بيانات ---------- */
    var RAK = {
        short: { n: 'قصيرة', d: 'للسنن والصلوات السريعة', items: [[[108], [112]], [[103], [109]], [[105], [106]], [[102], [110]], [[107], [108]], [[111], [112]]] },
        mid: { n: 'متوسطة', d: 'للفرائض وإمامة الأهل', items: [[[87], [88]], [[91], [92]], [[93], [94]], [[95], [97]], [[99], [100]], [[85], [86]]] },
        long: { n: 'طويلة', d: 'لقيام الليل', items: [[[67], [69]], [[73], [76]], [[32], [67]], [[55], [56]], [[78], [79]], [[36, 1, 27], [36, 28, 54]]] }
    };
    function lbl(p) { return SN[p[0]] + (p[1] ? ' (' + arNum(p[1]) + '–' + arNum(p[2]) + ')' : ''); }

    var HEART = {
        'ضيق': { e: '😔', v: [[94, 5, 6], [13, 28, 28], [65, 2, 3], [2, 286, 286]] },
        'حزن': { e: '😢', v: [[12, 86, 86], [3, 139, 139], [93, 3, 5], [9, 40, 40]] },
        'خوف': { e: '😟', v: [[3, 173, 173], [9, 51, 51], [41, 30, 30], [2, 112, 112]] },
        'ذنب': { e: '🥀', v: [[39, 53, 53], [4, 110, 110], [3, 135, 135], [42, 25, 25]] },
        'حيرة': { e: '🧭', v: [[3, 159, 159], [65, 3, 3], [2, 216, 216], [40, 44, 44]] },
        'شكر': { e: '🌿', v: [[14, 7, 7], [93, 11, 11], [10, 58, 58], [16, 18, 18]] }
    };

    var PR = { fajr: ['الفجر', 2], dhuhr: ['الظهر', 4], asr: ['العصر', 4], maghrib: ['المغرب', 3], isha: ['العشاء', 4] };

    /* ---------- الواجهة ---------- */
    var CSS = '#ptools .ptTabs{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:none}#ptools .ptTabs::-webkit-scrollbar{display:none}' +
        '#ptools .ptTab{flex:0 0 auto;border:1px solid rgba(127,127,127,.3);background:rgba(127,127,127,.08);color:inherit;border-radius:999px;padding:9px 15px;font:inherit;font-size:.92rem;cursor:pointer;min-height:40px}' +
        '#ptools .ptTab.on{background:linear-gradient(135deg,#1d624f,#2a8a70);color:#fff;border-color:transparent}' +
        '#ptools .ptP{display:none}#ptools .ptP.on{display:block}' +
        '#ptools .ptRow{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}' +
        '#ptools .ptB{border:1px solid rgba(127,127,127,.3);background:rgba(127,127,127,.08);color:inherit;border-radius:12px;padding:10px 14px;font:inherit;cursor:pointer;min-height:44px}' +
        '#ptools .ptB.on{background:rgba(42,138,112,.18);border-color:#2a8a70}' +
        '#ptools .ptGo{background:linear-gradient(135deg,#1d624f,#2a8a70);color:#fff;border:0;font-weight:700}' +
        '#ptools .ptTxt{font-family:"Amiri Quran","Amiri","Scheherazade New",serif;line-height:2.3;font-size:1.45rem;text-align:center;padding:10px 4px}' +
        '#ptools .ptN{font-size:.85em;opacity:.7}' +
        '#ptools .ptAns{border-inline-start:4px solid #2a8a70;background:rgba(42,138,112,.1);border-radius:10px;padding:12px 14px;margin:10px 0;line-height:1.9}' +
        '#ptools .ptNote{font-size:.82rem;opacity:.75;line-height:1.7;margin-top:10px}' +
        '#ptools ol.ptSteps{padding-inline-start:22px;line-height:2}' +
        '#ptImam{position:fixed;inset:0;z-index:2147482000;background:#0e2a22;color:#f7f1dc;display:none;flex-direction:column}' +
        '#ptImam.on{display:flex}#ptImam .bar{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:rgba(0,0,0,.25)}' +
        '#ptImam button{border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;border-radius:10px;padding:8px 14px;font:inherit;min-height:42px}' +
        '#ptImam .body{flex:1;overflow:auto;padding:24px 18px 140px;font-family:"Amiri Quran","Amiri","Scheherazade New",serif;font-size:clamp(34px,9vw,54px);line-height:2.2;text-align:center}' +
        '#ptBreath{width:150px;height:150px;border-radius:50%;margin:14px auto;background:radial-gradient(circle,#4fb596,#1d624f);display:grid;place-items:center;color:#fff;font-weight:700;transition:transform linear}' +
        '#ptools .ptCard{border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:12px;margin:10px 0}';

    function build() {
        if ($('ptools')) return;
        var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
        var s = document.createElement('section'); s.id = 'ptools'; s.className = 'page';
        s.innerHTML = '<div class="section"><button class="back" onclick="show(\'home\')">←</button><div><h2>🕌 أدوات الصلاة والتدبّر</h2><p>ماذا أقرأ، سجود السهو، الاستدراك، ضبط النفَس، وآية لقلبك.</p></div></div>' +
            '<div class="card"><div class="ptTabs" id="ptTabs"></div><div id="ptBody"></div></div>';
        var ref = document.querySelector('section.page'); (ref ? ref.parentNode : document.body).appendChild(s);
        var tabs = [['read', 'ماذا أقرأ؟'], ['sahw', 'سجود السهو'], ['istid', 'الاستدراك'], ['breath', 'ضبط النفَس'], ['heart', 'آية لقلبك']];
        $('ptTabs').innerHTML = tabs.map(function (t, i) { return '<button class="ptTab' + (i ? '' : ' on') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('');
        $('ptTabs').addEventListener('click', function (e) { var b = e.target.closest('.ptTab'); if (!b) return; [].forEach.call(document.querySelectorAll('#ptTabs .ptTab'), function (x) { x.classList.toggle('on', x === b); }); view(b.getAttribute('data-t')); });
        var im = document.createElement('div'); im.id = 'ptImam'; im.innerHTML = '<div class="bar"><button id="ptImX">✕ إغلاق</button><b id="ptImT"></b><span><button id="ptImP">⏸</button> <button id="ptImS">سرعة: <span id="ptImV">٢</span></button></span></div><div class="body" id="ptImB"></div>';
        document.body.appendChild(im);
        view('read');
    }

    var cur = 'read';
    function view(t) { cur = t; var b = $('ptBody'); if (!b) return; ({ read: vRead, sahw: vSahw, istid: vIstid, breath: vBreath, heart: vHeart })[t](b); }

    /* ماذا أقرأ */
    function vRead(b) {
        var lv = 'short';
        function draw() {
            var h = '<div class="ptRow">' + Object.keys(RAK).map(function (k) { return '<button class="ptB' + (k === lv ? ' on' : '') + '" data-lv="' + k + '">' + RAK[k].n + '<br><small>' + RAK[k].d + '</small></button>'; }).join('') + '</div>';
            h += RAK[lv].items.map(function (it, i) { return '<div class="ptCard"><b>الركعة الأولى:</b> ' + lbl(it[0]) + '<br><b>الركعة الثانية:</b> ' + lbl(it[1]) + '<div class="ptRow"><button class="ptB ptGo" data-i="' + i + '">اعرض بخط كبير (وضع الإمامة)</button></div></div>'; }).join('');
            h += '<div class="ptNote">بعد الفاتحة في كل ركعة. الاقتراحات للتنويع فقط؛ يجوز أي مقدار من القرآن بعد الفاتحة.</div>';
            b.innerHTML = h;
        }
        draw();
        b.onclick = function (e) {
            var l = e.target.closest('[data-lv]'); if (l) { lv = l.getAttribute('data-lv'); draw(); return; }
            var g = e.target.closest('[data-i]'); if (!g) return;
            var it = RAK[lv].items[+g.getAttribute('data-i')];
            imam(it);
        };
    }
    function part(p) { return rng(p[0], p[1] || 1, p[2] || 9999); }
    var imT = 0, imSpeed = 2, imPaused = false;
    function imam(it) {
        var o = $('ptImam'), body = $('ptImB'); o.classList.add('on'); document.body.style.overflow = 'hidden';
        $('ptImT').textContent = 'وضع الإمامة'; body.innerHTML = '<p style="opacity:.7;font-size:.5em">جارٍ التحميل…</p>'; body.scrollTop = 0;
        Promise.all([part(it[0]), part(it[1])]).then(function (r) {
            body.innerHTML = '<div style="font-size:.4em;opacity:.7">الركعة الأولى — ' + esc(lbl(it[0])) + '</div>' + ayahsHtml(r[0]) + '<hr style="opacity:.2;margin:40px 0"><div style="font-size:.4em;opacity:.7">الركعة الثانية — ' + esc(lbl(it[1])) + '</div>' + ayahsHtml(r[1]);
            imPaused = false; $('ptImP').textContent = '⏸'; run();
        }).catch(function () { body.innerHTML = '<p style="font-size:.5em">تعذّر تحميل النص. تأكد من الاتصال بالإنترنت.</p>'; });
    }
    function run() { clearInterval(imT); imT = setInterval(function () { if (!imPaused) $('ptImB').scrollTop += imSpeed * 0.5; }, 30); }
    document.addEventListener('click', function (e) {
        if (e.target.id === 'ptImX') { clearInterval(imT); $('ptImam').classList.remove('on'); document.body.style.overflow = ''; }
        else if (e.target.id === 'ptImP') { imPaused = !imPaused; e.target.textContent = imPaused ? '▶' : '⏸'; }
        else if (e.target.closest && e.target.closest('#ptImS')) { imSpeed = imSpeed % 5 + 1; $('ptImV').textContent = arNum(imSpeed); }
    });

    /* سجود السهو (على المذهب المالكي، مع التنبيه) */
    function vSahw(b) {
        b.innerHTML = '<div class="ptCard"><b>ماذا حدث في صلاتك؟</b><div class="ptRow">' +
            '<button class="ptB" data-q="add">زدتُ شيئًا</button><button class="ptB" data-q="miss">نقصتُ شيئًا</button><button class="ptB" data-q="doubt">شككتُ</button></div></div><div id="ptSahwA"></div>' +
            '<div class="ptNote">مختصر على المذهب المالكي المعتمد في ليبيا والمغرب العربي، وقد يختلف موضع السجود عند غيرهم (فالشافعية مثلًا يجعلونه قبل السلام دائمًا). هذه أداة تعليمية مبسّطة وليست فتوى؛ في الحالات المعقدة اسأل أهل العلم.</div>';
        var A = $('ptSahwA');
        var ans = {
            add: '<div class="ptAns"><b>زدتَ شيئًا:</b> كزيادة ركعة أو سجدة أو فعل من جنس الصلاة سهوًا.<br>ارجع إلى الصواب متى تذكرت، وأتمّ صلاتك، ثم <b>اسجد سجدتين بعد السلام</b>، ثم سلّم مرة أخرى.</div><div class="ptNote">إن تذكرتَ الزيادة بعد الإتيان بركعة كاملة زائدة فاسأل أهل العلم عن حالتك.</div>',
            miss: '<div class="ptRow"><button class="ptB" data-m="sunna">نسيت سنة مؤكدة (كالتشهد الأول أو سورة بعد الفاتحة أو الجهر/السر)</button><button class="ptB" data-m="rukn">نسيت ركنًا (كركوع أو سجدة أو الفاتحة)</button><button class="ptB" data-m="light">نسيت أمرًا مستحبًّا خفيفًا (كتسبيحة أو دعاء)</button></div>',
            doubt: '<div class="ptAns"><b>إذا شككتَ في عدد الركعات:</b> ابنِ على الأقل (اليقين)، وأتمّ ما بقي، ثم <b>اسجد سجدتين قبل السلام</b> ثم سلّم (حديث أبي سعيد في صحيح مسلم).<br><br>إن كنتَ كثير الشك (وسواسًا) فأعرض عنه ولا سجود عليك.</div>'
        };
        var mm = {
            sunna: '<div class="ptAns"><b>نسيتَ سنة مؤكدة:</b> أتمّ صلاتك، ثم <b>اسجد سجدتين قبل السلام</b> ثم سلّم.</div>',
            rukn: '<div class="ptAns"><b>نسيتَ ركنًا:</b> السجود لا يجبر الركن. إن تذكّرته قبل أن تصل إلى مثله في الركعة التالية فارجع إليه وأتِ به وما بعده ثم اسجد (بعد السلام لأنك زدت). وإن لم تتذكره إلا بعد ذلك فالركعة التي نسيته منها لا تُحسب، فأتِ بركعة بدلها.</div><div class="ptNote">تفاصيل هذه الحالة تختلف بحسب الركن ومتى تذكرته؛ يُستحسن سؤال عالم.</div>',
            light: '<div class="ptAns"><b>نسيتَ مستحبًّا خفيفًا:</b> لا سجود عليك، وصلاتك صحيحة.</div>'
        };
        b.onclick = function (e) {
            var q = e.target.closest('[data-q]'); if (q) { [].forEach.call(b.querySelectorAll('[data-q]'), function (x) { x.classList.toggle('on', x === q); }); A.innerHTML = ans[q.getAttribute('data-q')]; return; }
            var m = e.target.closest('[data-m]'); if (m) { A.insertAdjacentHTML('beforeend', mm[m.getAttribute('data-m')]); m.parentNode.style.display = 'none'; }
        };
    }

    /* الاستدراك */
    function plan(N, c, mode) {
        var m = N - c, out = [];
        for (var j = 1; j <= m; j++) {
            var own = c + j, rec;
            if (mode === 'maliki') rec = j <= 2 ? 'الفاتحة وسورة' : 'الفاتحة فقط';
            else rec = own <= 2 ? 'الفاتحة وسورة' : 'الفاتحة فقط';
            var sit = (own === N) ? 'اجلس للتشهد الأخير ثم سلّم' : (own === 2 ? 'اجلس للتشهد الأول ثم قم' : '');
            out.push('ركعة ' + (j === 1 ? '<b>تقوم لها مكبّرًا</b>' : '') + ': اقرأ ' + rec + '، اركع واسجد' + (sit ? '، ثم ' + sit : '') + '.');
        }
        return out;
    }
    function vIstid(b) {
        var st = { p: 'dhuhr', c: 1, mode: 'maliki' };
        function draw() {
            var N = PR[st.p][1], maxc = N - 1;
            if (st.c > maxc) st.c = maxc;
            var h = '<div class="ptCard"><b>الصلاة:</b><div class="ptRow">' + Object.keys(PR).map(function (k) { return '<button class="ptB' + (k === st.p ? ' on' : '') + '" data-p="' + k + '">' + PR[k][0] + '</button>'; }).join('') + '</div>' +
                '<b>أدركتُ مع الإمام الركعة (ركوعًا فما بعده):</b><div class="ptRow">';
            for (var i = 1; i <= maxc; i++) h += '<button class="ptB' + (i === st.c ? ' on' : '') + '" data-c="' + i + '">' + (i === 1 ? 'الأخيرة فقط' : 'آخر ' + arNum(i) + ' ركعات') + '</button>';
            h += '</div><b>طريقة القضاء:</b><div class="ptRow"><button class="ptB' + (st.mode === 'maliki' ? ' on' : '') + '" data-md="maliki">المالكية (القول قضاء، الفعل بناء)</button><button class="ptB' + (st.mode === 'jumhur' ? ' on' : '') + '" data-md="jumhur">الجمهور (ما أدركت أول صلاتك)</button></div></div>';
            h += '<div class="ptAns"><b>بعد أن يسلّم الإمام:</b><ol class="ptSteps">' + plan(N, st.c, st.mode).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>';
            h += '<div class="ptNote">من أدرك الركوع مع الإمام فقد أدرك الركعة؛ ومن فاته الركوع فتلك الركعة لا تُحسب له. في الجمعة: من أدرك أقل من ركعة أتمّها ظهرًا أربعًا. هذه خطوات مبسّطة وليست فتوى؛ التفاصيل (كالجهر في القضاء) يُرجع فيها لأهل العلم.</div>';
            b.innerHTML = h;
        }
        draw();
        b.onclick = function (e) {
            var p = e.target.closest('[data-p]'), c = e.target.closest('[data-c]'), md = e.target.closest('[data-md]');
            if (p) st.p = p.getAttribute('data-p'); else if (c) st.c = +c.getAttribute('data-c'); else if (md) st.mode = md.getAttribute('data-md'); else return;
            draw();
        };
    }

    /* ضبط النفَس */
    var LV = [[4, 6], [4, 8], [4, 10], [5, 12], [5, 15], [5, 18]];
    var bt = 0;
    function vBreath(b) {
        b.innerHTML = '<div class="ptCard"><b>لماذا ينقطع نفَسك أثناء التلاوة؟</b><div style="line-height:1.9;margin-top:6px">غالبًا لثلاثة أسباب: التنفّس السطحي من الصدر، وسرعة القراءة بلا تدبير للهواء، والبدء بزفير جزء من الهواء قبل الكلام. العلاج تدريب تدريجي لعضلة الحجاب الحاجز، وتقسيم القراءة على علامات الوقف.</div></div>' +
            '<div class="ptCard"><b>تمرين التنفّس البطني</b><ol class="ptSteps"><li>اجلس معتدلًا وضع يدًا على بطنك.</li><li>شهيق من الأنف ببطء حتى ينتفخ بطنك لا صدرك.</li><li>زفير طويل هادئ من الفم كأنك تقرأ بصوت منخفض، دون إجهاد.</li><li>لا تحبس نفَسك إلى حد الألم؛ توقف عند أي دوخة.</li></ol>' +
            '<div class="ptRow" id="ptLv">' + LV.map(function (l, i) { return '<button class="ptB' + (i ? '' : ' on') + '" data-l="' + i + '">المستوى ' + arNum(i + 1) + '<br><small>شهيق ' + arNum(l[0]) + ' / زفير ' + arNum(l[1]) + '</small></button>'; }).join('') + '</div>' +
            '<div id="ptBreath">ابدأ</div><div class="ptRow" style="justify-content:center"><button class="ptB ptGo" id="ptBS">ابدأ التمرين</button></div><div class="ptNote">ابدأ بالمستوى ١ لأسبوع، ثم ارتقِ كلما صار الزفير مريحًا. تمرين يومي ٥ دقائق يكفي.</div></div>' +
            '<div class="ptCard"><b>دروس عملية في التلاوة</b><ol class="ptSteps"><li><b>الدرس ١:</b> اقرأ سورة الإخلاص بنَفَس واحد بهدوء. إن لم تستطع فقف عند نهاية الآية، فالوقف عند رأس الآية سنّة.</li><li><b>الدرس ٢:</b> خذ شهيقًا سريعًا بين الآيات القصيرة دون أن يظهر في صوتك.</li><li><b>الدرس ٣:</b> في الآية الطويلة ابحث عن أقرب موضع يتم عنده المعنى للوقوف عند انقطاع النفَس، وعُد بكلمة أو كلمتين قبله ولا تبدأ من منتصف الجملة.</li><li><b>الدرس ٤:</b> لا ترفع صوتك أكثر من حاجتك؛ الجهر الشديد يستهلك الهواء بسرعة.</li><li><b>الدرس ٥:</b> رتّل ولا تستعجل؛ التمهّل يوفّر النفَس ويحسّن التجويد.</li></ol></div>';
        b.onclick = function (e) {
            var l = e.target.closest('[data-l]'); if (l) { [].forEach.call(b.querySelectorAll('[data-l]'), function (x) { x.classList.toggle('on', x === l); }); lvSel = +l.getAttribute('data-l'); return; }
            if (e.target.id === 'ptBS') toggleBreath();
        };
    }
    var lvSel = 0;
    function toggleBreath() {
        var c = $('ptBreath'), btn = $('ptBS'); if (!c) return;
        if (bt) { clearTimeout(bt); bt = 0; c.style.transition = 'none'; c.style.transform = 'none'; c.textContent = 'ابدأ'; btn.textContent = 'ابدأ التمرين'; return; }
        btn.textContent = 'إيقاف'; var L = LV[lvSel];
        (function cyc() {
            c.textContent = 'شهيق'; c.style.transition = 'transform ' + L[0] + 's linear'; c.style.transform = 'scale(1.35)';
            bt = setTimeout(function () {
                c.textContent = 'زفير'; c.style.transition = 'transform ' + L[1] + 's linear'; c.style.transform = 'scale(1)';
                bt = setTimeout(cyc, L[1] * 1000);
            }, L[0] * 1000);
        })();
    }

    /* آية لقلبك */
    function vHeart(b) {
        b.innerHTML = '<div class="ptRow">' + Object.keys(HEART).map(function (k) { return '<button class="ptB" data-h="' + k + '">' + HEART[k].e + ' أشعر ب' + (k === 'شكر' ? 'الشكر' : k === 'حيرة' ? 'الحيرة' : k === 'ضيق' ? 'الضيق' : k === 'حزن' ? 'الحزن' : k === 'خوف' ? 'الخوف' : 'الذنب') + '</button>'; }).join('') + '</div><div id="ptHA"></div>';
        b.onclick = function (e) {
            var h = e.target.closest('[data-h]');
            if (h) {
                [].forEach.call(b.querySelectorAll('[data-h]'), function (x) { x.classList.toggle('on', x === h); });
                var A = $('ptHA'); A.innerHTML = '<p>…</p>';
                Promise.all(HEART[h.getAttribute('data-h')].v.map(function (v) { return rng(v[0], v[1], v[2]); })).then(function (r) {
                    A.innerHTML = r.map(function (arr) { return '<div class="ptCard"><div class="ptTxt">' + ayahsHtml(arr) + '</div><div class="ptNote" style="text-align:center">سورة ' + SN[arr[0].s] + ' • ' + arNum(arr[0].a) + (arr.length > 1 ? '–' + arNum(arr[arr.length - 1].a) : '') + '</div><div class="ptRow" style="justify-content:center"><button class="ptB" data-card="' + arr[0].s + ':' + arr[0].a + ':' + arr[arr.length - 1].a + '">🖼 تصميم كصورة</button></div></div>'; }).join('');
                }).catch(function () { A.innerHTML = '<p>تعذّر التحميل. تأكد من الاتصال بالإنترنت.</p>'; });
                return;
            }
            var c = e.target.closest('[data-card]'); if (c) { var p = c.getAttribute('data-card').split(':'); verseCard(+p[0], +p[1], +p[2]); }
        };
    }

    /* بطاقة صورة (Canvas) — بخلفية هادئة، بلا تطبيقات خارجية */
    function wrap(ctx, text, maxW) {
        var words = text.split(' '), lines = [], l = '';
        words.forEach(function (w) { var t = l ? l + ' ' + w : w; if (ctx.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; });
        if (l) lines.push(l); return lines;
    }
    function verseCard(s, a, b2) {
        rng(s, a, b2).then(function (arr) {
            var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d');
            var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0f3d31'); g.addColorStop(1, '#1d624f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
            x.strokeStyle = 'rgba(232,196,110,.6)'; x.lineWidth = 3; x.strokeRect(40, 40, W - 80, H - 80); x.strokeStyle = 'rgba(232,196,110,.25)'; x.strokeRect(54, 54, W - 108, H - 108);
            x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#f7f1dc';
            var txt = arr.map(function (y) { return y.t + ' ﴿' + arNum(y.a) + '﴾'; }).join(' ');
            var fs = txt.length > 220 ? 46 : txt.length > 120 ? 56 : 68; x.font = fs + 'px "Amiri Quran","Amiri","Scheherazade New","Traditional Arabic",serif';
            var lines = wrap(x, txt, W - 220), lh = fs * 1.9, y = (H - lines.length * lh) / 2 + fs;
            lines.forEach(function (ln, i) { x.fillText(ln, W / 2, y + i * lh); });
            x.font = '40px "Amiri","Scheherazade New",serif'; x.fillStyle = '#e8c46e';
            x.fillText('سورة ' + SN[s] + ' • الآية ' + arNum(a) + (b2 > a ? '–' + arNum(b2) : ''), W / 2, H - 150);
            x.font = '30px "Amiri",serif'; x.fillStyle = 'rgba(247,241,220,.7)'; x.fillText('مِحْرَابِي', W / 2, H - 95);
            cv.toBlob(function (bl) {
                var f = new File([bl], 'ayah.png', { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () { });
                else { var u = URL.createObjectURL(bl), l = document.createElement('a'); l.href = u; l.download = 'ayah.png'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
            }, 'image/png');
        }).catch(function () { alert('تعذّر إنشاء البطاقة. تأكد من الاتصال بالإنترنت.'); });
    }
    window.mihrabiVerseCard = verseCard;

    /* بلاطة في الرئيسية + ربط show */
    function tile() {
        var menu = document.querySelector('#home .menu'); if (!menu || $('ptTile')) return;
        var t = document.createElement('div'); t.id = 'ptTile'; t.className = 'tile'; t.setAttribute('onclick', "show('ptools')");
        t.innerHTML = '<span class="ico">🕌</span><b>أدوات الصلاة والتدبّر</b><small>ماذا أقرأ • سجود السهو • الاستدراك • ضبط النفَس</small>';
        menu.insertBefore(t, menu.children[2] || null);
    }
    function init() { build(); tile(); var os = window.show; if (os && !os.__pt) { var n = function (id) { var r = os.apply(this, arguments); if (id === 'ptools') view(cur); return r; }; n.__pt = 1; window.show = n; } }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 600); }); else setTimeout(init, 600);
    var tries = 0, iv = setInterval(function () { tile(); if ($('ptTile') || ++tries > 20) clearInterval(iv); }, 800);
})();

/* رابط مباشر ?open=ptools */
(function () { var q; try { q = new URLSearchParams(location.search).get('open'); } catch (e) { } if (q !== 'ptools') return; var n = 0, t = setInterval(function () { if (document.getElementById('ptools') && window.show) { clearInterval(t); try { show('ptools'); } catch (e) { } } else if (++n > 40) clearInterval(t); }, 300); })();
