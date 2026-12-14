
(function () {
    'use strict';
    const H = window.MuslimHijri;
    const E = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const LS = { get(k, d) { try {
            const v = localStorage.getItem(k);
            return v == null ? d : v;
        }
        catch (e) {
            return d;
        } }, set(k, v) { try {
            localStorage.setItem(k, v);
        }
        catch (e) { } } };
    const AR = '٠١٢٣٤٥٦٧٨٩';
    const D = v => { const s = String(v); return LS.get('muslim-digit-mode', 'arabic') === 'arabic' ? s.replace(/[0-9]/g, c => AR[+c]) : s; };
    const VIRTUE = [
        'أحد الأشهر الحرم، وفيه يوم عاشوراء (10 محرّم) ويُستحب صيامه مع يوم قبله أو بعده، وقد قال النبي ﷺ: «أفضل الصيام بعد رمضان شهر الله المحرَّم» (رواه مسلم).',
        'لا يُخصّ بعبادة معيّنة، ولا صحّة للتشاؤم به؛ فقد قال النبي ﷺ: «لا عدوى ولا طِيَرة ولا هامة ولا صفر» (متفق عليه).',
        'فيه هجرة النبي ﷺ إلى المدينة، وفيه وُلد ﷺ على القول المشهور، وفيه كانت وفاته ﷺ.',
        'شهر من شهور السنة يُشرع فيه ما يُشرع في غيره من الصيام والقيام والذكر دون تخصيص.',
        'شهر من شهور السنة يُشرع فيه ما يُشرع في غيره من الطاعات دون تخصيص بعبادة.',
        'شهر من شهور السنة يُشرع فيه ما يُشرع في غيره من الطاعات دون تخصيص بعبادة.',
        'أحد الأشهر الحرم، وقيل: فيه كان الإسراء والمعراج، ولم يثبت دليل صحيح في تخصيصه بصيام أو قيام.',
        'تُرفع فيه الأعمال إلى الله، وكان النبي ﷺ يكثر الصيام فيه (متفق عليه)، وهو تهيئة لرمضان.',
        'شهر الصيام والقرآن، تُفتح فيه أبواب الجنة، وفيه ليلة القدر خير من ألف شهر.',
        'أول أيامه عيد الفطر، ويُستحب صيام ستة أيام منه؛ قال ﷺ: «من صام رمضان ثم أتبعه ستًّا من شوال كان كصيام الدهر» (رواه مسلم).',
        'أحد الأشهر الحرم، وهو من أشهر الحج، وفيه اعتمر النبي ﷺ عُمَره كلها (متفق عليه).',
        'أحد الأشهر الحرم وفيه الحج؛ عشره الأول أفضل أيام الدنيا، وفيه يوم عرفة وعيد الأضحى وأيام التشريق.'
    ];
    const EVENTS = [
        { id: 'newyear', name: 'رأس السنة الهجرية', m: 1, d: 1, note: 'بداية العام الهجري الجديد، وتأريخ المسلمين مرتبط بهجرة النبي ﷺ.', big: 1 },
        { id: 'ashura', name: 'يوم عاشوراء', m: 1, d: 10, note: 'يُستحب صيامه مع التاسع أو الحادي عشر، ويكفّر الله به ذنوب السنة الماضية (صحيح مسلم).', big: 1 },
        { id: 'mawlid', name: 'المولد النبوي (12 ربيع الأول)', m: 3, d: 12, note: 'تاريخ مشهور لمولد النبي ﷺ وليس قطعيًّا، والاحتفال به محلّ خلاف بين العلماء.' },
        { id: 'isra', name: 'ذكرى الإسراء والمعراج', m: 7, d: 27, note: 'اشتُهر أنها في 27 رجب ولم يثبت تعيين ليلتها، ولا يُشرع تخصيصها بعبادة.' },
        { id: 'nisf', name: 'ليلة النصف من شعبان', m: 8, d: 15, note: 'لم يصحّ تخصيص ليلتها بقيام ولا نهارها بصيام، وللمسلم أن يصوم الأيام البيض (13 و14 و15).' },
        { id: 'ramadan', name: 'شهر رمضان', m: 9, d: 1, note: 'شهر الصيام والقيام والقرآن، وهو الركن الرابع من أركان الإسلام.', big: 1 },
        { id: 'qadr', name: 'ليلة القدر (تُلتمس في العشر الأواخر)', m: 9, d: 27, note: 'تُلتمس في الوتر من العشر الأواخر من رمضان، والليلة 27 هي الأشهر ولا يُجزم بها.' },
        { id: 'fitr', name: 'عيد الفطر', m: 10, d: 1, note: 'يوم الجائزة بعد رمضان: صلاة العيد وزكاة الفطر قبلها.', big: 1 },
        { id: 'six', name: 'بدء صيام ستة من شوال', m: 10, d: 2, note: 'يُستحب صيام ستة أيام من شوال متتابعة أو متفرقة.' },
        { id: 'dhulhijja', name: 'بداية ذي الحجة (العشر الأول)', m: 12, d: 1, note: 'أفضل أيام الدنيا؛ يُكثر فيها من الذكر والصيام (غير يوم العيد) والعمل الصالح.' },
        { id: 'tarwiya', name: 'يوم التروية (8 ذو الحجة)', m: 12, d: 8, note: 'أول أيام مناسك الحج: الإحرام بالحج والتوجه إلى منى.' },
        { id: 'arafah', name: 'يوم عرفة', m: 12, d: 9, note: 'الوقوف بعرفة ركن الحج الأعظم، ويُسنّ لغير الحاج صيامه ويكفّر السنة التي قبله والتي بعده (صحيح مسلم).', big: 1 },
        { id: 'adha', name: 'عيد الأضحى', m: 12, d: 10, note: 'يوم النحر: صلاة العيد والأضحية.', big: 1 },
        { id: 'tashriq', name: 'أيام التشريق (11–13 ذو الحجة)', m: 12, d: 11, note: 'أيام أكل وشرب وذكر لله، ولا يُصام فيها إلا لمن لم يجد الهدي.' }
    ];
    const HAJJ = {
        overview: 'الحج ركن من أركان الإسلام يجب على المسلم المكلَّف المستطيع مرة في العمر، وهو قصد مكة المكرمة في أيام مخصوصة لأداء مناسك مخصوصة. قال تعالى: «وَلِلَّهِ عَلَى النَّاسِ حِجُّ الْبَيْتِ مَنِ اسْتَطَاعَ إِلَيْهِ سَبِيلًا».',
        types: [
            ['التمتع', 'عمرة في أشهر الحج ثم التحلل منها، ثم الإحرام بالحج في العام نفسه، وعلى المتمتع هدي. وهو الأفضل عند جمهور الفقهاء لمن لم يسق الهدي.'],
            ['القِران', 'الإحرام بالعمرة والحج معًا، أو إدخال الحج على العمرة قبل طوافها، ويبقى محرمًا إلى يوم النحر، وعليه هدي.'],
            ['الإفراد', 'الإحرام بالحج وحده دون عمرة، ولا هدي واجب فيه.']
        ],
        timeline: [
            { day: '8 ذو الحجة — يوم التروية', steps: ['الاغتسال والتطيب ثم الإحرام بالحج (للمتمتع من مكان إقامته)، ويقول: «لبيك حجًّا».', 'التوجه إلى منى قبل الظهر، وصلاة الظهر والعصر والمغرب والعشاء والفجر فيها، مع قصر الرباعية دون جمع.', 'الإكثار من التلبية والذكر والدعاء.'], dua: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ.' },
            { day: '9 ذو الحجة — يوم عرفة', steps: ['بعد طلوع الشمس السير إلى عرفة، وصلاة الظهر والعصر جمع تقديم مع قصر خلف الإمام أو جماعةً.', 'الوقوف بعرفة إلى غروب الشمس مع الإكثار من الذكر والدعاء والتضرع؛ وكل عرفة موقف إلا بطن عُرَنة.', 'بعد الغروب الدفع إلى مزدلفة بسكينة، وصلاة المغرب والعشاء جمعًا (مع قصر العشاء)، والمبيت بها وصلاة الفجر.', 'الوقوف عند المشعر الحرام بالدعاء حتى الإسفار.'], dua: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. (ورد أن خير الدعاء دعاء يوم عرفة)' },
            { day: '10 ذو الحجة — يوم النحر', steps: ['الدفع من مزدلفة إلى منى قبل طلوع الشمس (ويجوز للضعفة والنساء بعد منتصف الليل).', 'رمي جمرة العقبة الكبرى بسبع حصيات متعاقبات، يكبّر مع كل حصاة.', 'ذبح الهدي (للمتمتع والقارن).', 'الحلق أو التقصير، والحلق أفضل للرجال، وتقصّر المرأة قدر أنملة. وبرمي العقبة والحلق يحصل التحلل الأول.', 'طواف الإفاضة (وهو ركن) ثم السعي للمتمتع، وبه يحصل التحلل الكامل. ولا حرج في تقديم بعض هذه الأعمال على بعض.'], dua: '' },
            { day: '11 و12 و13 ذو الحجة — أيام التشريق', steps: ['المبيت بمنى ليالي التشريق.', 'رمي الجمرات الثلاث كل يوم بعد الزوال: الصغرى ثم الوسطى ثم الكبرى (العقبة)، بسبع حصيات لكل جمرة مع التكبير.', 'يجوز التعجّل في اليوم الثاني عشر بعد الرمي والخروج من منى قبل غروب الشمس، والتأخر إلى الثالث عشر أفضل.'], dua: 'قال تعالى: «وَاذْكُرُوا اللَّهَ فِي أَيَّامٍ مَعْدُودَاتٍ».' },
            { day: 'عند مغادرة مكة — طواف الوداع', steps: ['يطوف الحاج طواف الوداع سبعة أشواط عند الرحيل، ويكون آخر عهده بالبيت.', 'يسقط عن المرأة الحائض والنفساء.'], dua: '' }
        ],
        pillars: ['الإحرام (نية الدخول في النسك)', 'الوقوف بعرفة', 'طواف الإفاضة', 'السعي بين الصفا والمروة (عند الجمهور؛ وهو واجب عند الحنفية)'],
        obligations: ['الإحرام من الميقات', 'الوقوف بعرفة إلى غروب الشمس لمن وقف نهارًا', 'المبيت بمزدلفة', 'رمي الجمرات', 'الحلق أو التقصير', 'المبيت بمنى ليالي التشريق', 'طواف الوداع']
    };
    const UMRAH = {
        overview: 'العمرة زيارة البيت الحرام لأداء مناسك مخصوصة في أي وقت من السنة، وهي واجبة مرة في العمر عند الشافعية والحنابلة، وسنة مؤكدة عند الحنفية والمالكية.',
        steps: [
            ['الإحرام من الميقات', 'يغتسل ويتطيب في بدنه، ويلبس الرجل إزارًا ورداءً أبيضين، وتلبس المرأة ما شاءت من الثياب الساترة غير المتبرجة. ينوي العمرة بقوله: «لبيك عمرة» ويكثر من التلبية.', 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ.'],
            ['الطواف', 'يقطع التلبية عند بدء الطواف، ويبدأ من الحجر الأسود فيستلمه أو يشير إليه ويكبّر، ثم يطوف سبعة أشواط تكون الكعبة عن يساره. ويُسنّ للرجل الاضطباع والرمل في الأشواط الثلاثة الأولى.', 'بين الركن اليماني والحجر الأسود: «رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ».'],
            ['ركعتا الطواف وشرب زمزم', 'يصلي ركعتين خلف مقام إبراهيم إن تيسّر وإلا في أي موضع من المسجد، يقرأ في الأولى «الكافرون» وفي الثانية «الإخلاص». ثم يشرب من ماء زمزم ويدعو.', ''],
            ['السعي بين الصفا والمروة', 'يخرج إلى الصفا ويقرأ عند اقترابه: «إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ»، ويقول: «أبدأ بما بدأ الله به». يرقى الصفا ويستقبل الكعبة ويكبّر ويدعو، ثم ينزل إلى المروة، فالذهاب شوط والعودة شوط، فيتم سبعة أشواط تنتهي بالمروة. ويهرول الرجل بين العلمين الأخضرين.', 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.'],
            ['الحلق أو التقصير', 'يحلق الرجل رأسه أو يقصّر، والحلق أفضل، وتقصّر المرأة قدر أنملة من شعرها. وبذلك تتم العمرة ويحلّ من إحرامه.', '']
        ],
        pillars: ['الإحرام', 'الطواف', 'السعي (عند الجمهور)'],
        obligations: ['الإحرام من الميقات', 'الحلق أو التقصير']
    };
    const PROHIBITIONS = ['إزالة الشعر وقصّ الأظافر', 'الطِّيب بعد الإحرام (في البدن أو الثوب)', 'تغطية الرأس للرجل', 'لبس المخيط للرجل', 'لبس القفازين والنقاب للمرأة', 'قتل الصيد البري أو تنفيره', 'عقد النكاح', 'الجماع ومقدماته', 'الفسوق والجدال'];
    const TIPS = ['تعلّم المناسك قبل السفر واسأل أهل العلم الثقات عند الاشتباه.', 'أخلص النية لله، وتجنب الأذى والزحام الشديد، وقدّم الرفق بالناس.', 'اشرب الماء بانتظام واتّقِ الشمس، وخذ الأدوية الضرورية معك.', 'لا حرج في الترتيب بين أعمال يوم النحر عند الجهل أو النسيان.', 'تأكد من نظام الجهات الرسمية وتصاريح الحج قبل الخروج.'];
    let mode = LS.get('muslim-v100-cal-tab', 'cal');
    const opt = { adj: parseInt(LS.get('muslim-v100-hijri-adj', '0')) || 0 };
    function civToday() {
        let tz = 'Africa/Tripoli';
        try {
            tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz;
        }
        catch (e) { }
        const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
        const p = {};
        f.formatToParts(new Date()).forEach(x => p[x.type] = x.value);
        let g = { y: +p.year, m: +p.month, d: +p.day };
        return opt.adj ? H.addDays(g, opt.adj) : g;
    }
    const spanFor = (from, to, gen) => H.spanText(H.spanHijri(from, to), gen);
    function eventRow(ev, today) {
        const o = H.nextOccurrence(today, ev.m, ev.d);
        if (!o)
            return '';
        const sp = o.days === 0 ? 'اليوم' : spanFor(today, o.g, true);
        const tot = o.days === 0 ? '' : ` <span class="calTot">(${D(o.days)} يومًا)</span>`;
        return `<article class="calEv ${ev.big ? 'big' : ''} ${o.days === 0 ? 'today' : ''}"><div class="calEvTop"><b>${E(ev.name)}</b><span class="calIn">${o.days === 0 ? 'اليوم 🎉' : 'بعد ' + D(sp)}${tot}</span></div><div class="calEvDate">${E(D(H.hText(o.h)))} • ${E(D(H.gText(o.g)))}</div><p class="mini">${E(ev.note)}</p></article>`;
    }
    function monthRows(today) {
        const cur = H.hij(today);
        return H.MONTHS.map((nm, idx) => {
            const m = idx + 1;
            const o = H.nextOccurrence(today, m, 1);
            const isCur = cur.m === m;
            let status;
            if (isCur) {
                const mi = H.monthInfo(today);
                const left = mi.len - cur.d;
                status = `<span class="calNow">الشهر الحالي</span> — اليوم ${D(cur.d)} من ${D(mi.len)}، وتبقى ${D(left)} ${left === 1 ? 'يوم' : 'أيام'}`;
            }
            else
                status = o ? (o.days === 0 ? `يبدأ اليوم • ${D(H.gText(o.g))}` : `يبدأ بعد ${D(spanFor(today, o.g, true))} • ${D(H.gText(o.g))}`) : '';
            return `<article class="calMonth ${isCur ? 'cur' : ''}"><div class="calMonthTop"><b>${m}. ${nm}</b>${[1, 7, 11, 12].includes(m) ? '<span class="calHaram">شهر حرام</span>' : ''}</div><div class="mini">${status}</div><p class="mini">${E(VIRTUE[idx])}</p></article>`;
        }).join('');
    }
    function todayCard(today) {
        const h = H.hij(today), mi = H.monthInfo(today);
        const pct = Math.round(h.d / mi.len * 100);
        const nextM = h.m === 12 ? 1 : h.m + 1;
        const left = mi.len - h.d;
        let extra = '';
        if (h.m === 9) {
            extra = `<div class="calExtra">🌙 نحن في رمضان — تبقى ${D(left)} ${left === 1 ? 'يوم' : 'أيام'} على نهاية الشهر</div>`;
        }
        const nm = H.nextOccurrence(today, nextM, 1);
        return `<div class="calToday"><div class="calWd">${H.WEEK[H.dow(today)]}</div><div class="calBig">${D(h.d)} ${H.MONTHS[h.m - 1]} ${D(h.y)} هـ</div><div class="calG">الموافق ${E(D(H.gText(today)))}</div>
 <div class="calBar"><i style="width:${pct}%"></i></div>
 <div class="mini">اليوم ${D(h.d)} من ${D(mi.len)} في شهر ${H.MONTHS[h.m - 1]} • يبدأ ${H.MONTHS[nextM - 1]} بعد ${D(nm && nm.days ? spanFor(today, nm.g, true) : 'اليوم')}</div>${extra}</div>`;
    }
    function converter() {
        const t = civToday();
        return `<div class="card calConv"><h3>🔄 تحويل التاريخ</h3>
 <div class="mini">من ميلادي إلى هجري</div>
 <div class="calRow"><input id="calGd" type="number" min="1" max="31" value="${t.d}" aria-label="اليوم"><input id="calGm" type="number" min="1" max="12" value="${t.m}" aria-label="الشهر"><input id="calGy" type="number" min="1900" max="2100" value="${t.y}" aria-label="السنة"><button type="button" class="primary" onclick="v100CalG2H()">تحويل</button></div>
 <div id="calGOut" class="calOut"></div>
 <div class="mini" style="margin-top:10px">من هجري إلى ميلادي</div>
 <div class="calRow"><input id="calHd" type="number" min="1" max="30" value="1" aria-label="اليوم"><select id="calHm">${H.MONTHS.map((n, i) => `<option value="${i + 1}">${n}</option>`).join('')}</select><input id="calHy" type="number" min="1300" max="1600" value="${H.hij(t).y}" aria-label="السنة"><button type="button" class="primary" onclick="v100CalH2G()">تحويل</button></div>
 <div id="calHOut" class="calOut"></div></div>`;
    }
    function settingsCard() {
        return `<div class="card calSet"> <div class="calAdjRow"><span class="mini">تعديل يدوي لاختلاف رؤية الهلال:</span><button type="button" onclick="v100CalAdj(-1)">−</button><b id="calAdjV">${opt.adj > 0 ? '+' : ''}${D(opt.adj)}</b><button type="button" onclick="v100CalAdj(1)">+</button></div>
 <p class="mini">الحساب وفق تقويم أم القرى المعتمد في السعودية. قد تختلف بعض الدول بيومٍ واحدٍ بحسب رؤية الهلال (مثل ليبيا ومصر)، فاستخدم التعديل اليدوي عند الحاجة.</p></div>`;
    }
    function calTab() {
        const today = civToday();
        const evs = EVENTS.map(ev => ({ ev, o: H.nextOccurrence(today, ev.m, ev.d) })).filter(x => x.o).sort((a, b) => a.o.days - b.o.days);
        const bigNext = evs.find(x => x.ev.big && x.o.days > 0) || evs[0];
        let hero = '';
        if (bigNext) {
            const sp = bigNext.o.days === 0 ? 'اليوم' : spanFor(today, bigNext.o.g);
            hero = `<div class="calHero"><small>أقرب مناسبة كبرى</small><b>${E(bigNext.ev.name)}</b><div class="calHeroIn">بقي ${D(sp)}</div><div class="mini">${D(bigNext.o.days)} يومًا • ${E(D(H.gText(bigNext.o.g)))}</div></div>`;
        }
        return `${todayCard(today)}${hero}${settingsCard()}
 <h3 class="calH">⏳ المناسبات القادمة</h3><div class="calList">${evs.map(x => eventRow(x.ev, today)).join('')}</div>
 <h3 class="calH">🗓️ الأشهر الهجرية</h3><div class="calList">${monthRows(today)}</div>${converter()}`;
    }
    function acc(title, body, open) { return `<details class="calAcc" ${open ? 'open' : ''}><summary>${title}</summary><div class="calAccBody">${body}</div></details>`; }
    const ul = a => `<ul class="calUl">${a.map(x => `<li>${E(x)}</li>`).join('')}</ul>`;
    function manTab() {
        const today = civToday();
        const ar = H.nextOccurrence(today, 12, 9), ad = H.nextOccurrence(today, 12, 10);
        const hajjBox = ar ? `<div class="calHero"><small>الحج هذا العام</small><b>يوم عرفة</b><div class="calHeroIn">بقي ${D(ar.days === 0 ? 'اليوم' : spanFor(today, ar.g))}</div><div class="mini">${E(D(H.gText(ar.g)))} • العيد: ${E(D(H.gText(ad.g)))}</div></div>` : '';
        const hajj = `<p>${E(HAJJ.overview)}</p>` + acc('أنواع النسك', HAJJ.types.map(t => `<p><b>${E(t[0])}:</b> ${E(t[1])}</p>`).join(''))
            + HAJJ.timeline.map(t => acc('🕋 ' + t.day, ul(t.steps) + (t.dua ? `<div class="calDua">${E(t.dua)}</div>` : ''))).join('')
            + acc('أركان الحج', ul(HAJJ.pillars)) + acc('واجبات الحج', ul(HAJJ.obligations));
        const umrah = `<p>${E(UMRAH.overview)}</p>` + UMRAH.steps.map((s, i) => acc(`${D(i + 1)}. ${s[0]}`, `<p>${E(s[1])}</p>${s[2] ? `<div class="calDua">${E(s[2])}</div>` : ''}`)).join('') + acc('أركان العمرة', ul(UMRAH.pillars)) + acc('واجبات العمرة', ul(UMRAH.obligations));
        return `${hajjBox}<div class="calSubTabs"><button type="button" class="primary" data-sub="hajj">الحج</button><button type="button" data-sub="umrah">العمرة</button><button type="button" data-sub="more">المحظورات والإرشادات</button></div>
 <div class="calSub" data-sub="hajj">${hajj}</div><div class="calSub" data-sub="umrah" style="display:none">${umrah}</div>
 <div class="calSub" data-sub="more" style="display:none">${acc('محظورات الإحرام', ul(PROHIBITIONS), true)}${acc('إرشادات عامة', ul(TIPS), true)}<p class="mini">هذا ملخّص تعليمي، وللفتوى في الحالات الخاصة يُرجع إلى أهل العلم الثقات.</p></div>`;
    }
    function fastDays(today) {
        const out = [];
        for (let i = 0; i < 70 && out.length < 14; i++) {
            const g = H.addDays(today, i), h = H.hij(g), w = H.dow(g);
            const tags = [];
            const forbid = (h.m === 10 && h.d === 1) || (h.m === 12 && (h.d === 10 || h.d === 11 || h.d === 12 || h.d === 13));
            if (forbid)
                continue;
            if (h.m === 9)
                continue;
            if (h.m === 12 && h.d === 9)
                tags.push('يوم عرفة (لغير الحاج)');
            if (h.m === 1 && h.d === 9)
                tags.push('تاسوعاء');
            if (h.m === 1 && h.d === 10)
                tags.push('عاشوراء');
            if (h.m === 10 && h.d >= 2 && h.d <= 7)
                tags.push('من ست شوال');
            if (h.d >= 13 && h.d <= 15)
                tags.push('من الأيام البيض');
            if (w === 1)
                tags.push('الاثنين');
            if (w === 4)
                tags.push('الخميس');
            if (tags.length)
                out.push({ g, h, tags, days: i });
        }
        return out;
    }
    function zakatVals() { try {
        return JSON.parse(LS.get('muslim-v101-zakat', '{}')) || {};
    }
    catch (e) {
        return {};
    } }
    const ZF = [['cash', 'النقد والمدخرات'], ['gold', 'الذهب (جرام)'], ['goldp', 'سعر جرام الذهب (عيار 24)'], ['silver', 'الفضة (جرام)'], ['silverp', 'سعر جرام الفضة'], ['trade', 'عروض التجارة (قيمتها)'], ['debt', 'ديون حالّة عليك (تُطرح)']];
    function zakatCard() {
        const v = zakatVals();
        return `<div class="card calZakat"><h3>🧮 حاسبة الزكاة</h3><p class="mini">أدخل قيمك بعملتك المحلية. الزكاة 2.5% إذا بلغ مالك النصاب (ما يعادل 85 جرام ذهب) ومرّ عليه سنة هجرية كاملة.</p>${ZF.map(f => `<label class="mini">${f[1]}</label><input class="field" inputmode="decimal" id="zk_${f[0]}" value="${E(v[f[0]] || '')}" oninput="v101Zakat()">`).join('')}<div id="zkOut" class="notice" style="margin-top:10px">أدخل القيم لحساب الزكاة.</div><p class="mini">الحاسبة تقريبية للتيسير؛ وللمسائل الخاصة (الأسهم، الدَّين، المال المستفاد…) يُرجع لأهل العلم.</p></div>`;
    }
    window.v101Zakat = function () {
        const v = {};
        ZF.forEach(f => { v[f[0]] = (document.getElementById('zk_' + f[0]) || {}).value || ''; });
        LS.set('muslim-v101-zakat', JSON.stringify(v));
        const n = k => { const x = parseFloat(String(v[k]).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(',', '.')); return isFinite(x) && x > 0 ? x : 0; };
        const total = n('cash') + n('gold') * n('goldp') + n('silver') * n('silverp') + n('trade') - n('debt');
        const nisab = 85 * n('goldp'), out = document.getElementById('zkOut');
        if (!out)
            return;
        const f = x => D((Math.round(x * 100) / 100).toLocaleString('en-US'));
        if (!n('goldp')) {
            out.textContent = 'أدخل سعر جرام الذهب لتحديد النصاب.';
            return;
        }
        if (total <= 0) {
            out.textContent = 'لا مال زكوي بعد خصم الديون.';
            return;
        }
        out.innerHTML = `إجمالي المال الزكوي: <b>${f(total)}</b><br>النصاب (85 جم ذهب): <b>${f(nisab)}</b><br>` + (total >= nisab ? `✅ بلغ النصاب — الزكاة الواجبة: <b>${f(total * 0.025)}</b>` : `لم يبلغ النصاب، فلا زكاة عليك إلا أن تتطوع.`);
    };
    const PACK = ['جواز السفر والتأشيرة', 'ثياب الإحرام (للرجال)', 'حذاء مريح وجوارب', 'حقيبة خفيفة ومظلة', 'أدوية شخصية', 'ماء وتمر خفيف', 'شاحن ومصحف صغير', 'دفتر أدعية', 'أدوات نظافة غير معطّرة', 'نسخة من الحجز والتطعيمات'];
    function packCard() {
        let st = {};
        try {
            st = JSON.parse(LS.get('muslim-v101-pack', '{}')) || {};
        }
        catch (e) { }
        return `<div class="card"><h3>🎒 قائمة تجهيزات العمرة</h3>${PACK.map((p, i) => `<label class="stgChk" style="display:flex;margin:6px 0"><input type="checkbox" ${st[i] ? 'checked' : ''} onchange="v101Pack(${i},this.checked)"> ${p}</label>`).join('')}</div>`;
    }
    window.v101Pack = function (i, on) { let st = {}; try {
        st = JSON.parse(LS.get('muslim-v101-pack', '{}')) || {};
    }
    catch (e) { } st[i] = on; LS.set('muslim-v101-pack', JSON.stringify(st)); };
    function toolsTab() {
        const today = civToday(), fd = fastDays(today);
        return `<div class="card"><h3>🌙 أيام الصيام المستحبة القادمة</h3><div class="calList">${fd.map(x => `<article class="calEv"><div class="calEvTop"><b>${E(x.tags.join(' • '))}</b><span class="calIn">${x.days === 0 ? 'اليوم' : 'بعد ' + D(x.days) + ' يومًا'}</span></div><div class="calEvDate">${E(D(H.gText(x.g)))} — ${E(D(H.hText(x.h)))}</div></article>`).join('')}</div><p class="mini">لا يُصام يوم العيدين ولا أيام التشريق، ويُكره إفراد الجمعة بالصيام.</p></div>` + packCard() + (window.v103ToolsExtra ? window.v103ToolsExtra() : "");
    }
    function render() {
        const root = document.getElementById('manasikRoot');
        if (!root)
            return;
        let html = '';
        try {
            html = `<div class="calTabs"><button type="button" class="${mode === 'cal' ? 'primary' : ''}" data-tab="cal">📅 التقويم الهجري</button><button type="button" class="${mode === 'man' ? 'primary' : ''}" data-tab="man">🕋 المناسك</button><button type="button" class="${mode === 'tools' ? 'primary' : ''}" data-tab="tools">🧰 أدوات</button></div>` + (mode === 'cal' ? calTab() : mode === 'tools' ? toolsTab() : manTab());
        }
        catch (e) {
            console.error(e);
            html = '<div class="notice">تعذّر عرض التقويم.</div>';
        }
        root.innerHTML = html;
    }
    function wire() {
        const root = document.getElementById('manasikRoot');
        if (!root || root.__w)
            return;
        root.__w = true;
        root.addEventListener('click', e => {
            const t = e.target.closest('[data-tab],[data-sub]');
            if (!t)
                return;
            if (t.dataset.tab) {
                mode = t.dataset.tab;
                LS.set('muslim-v100-cal-tab', mode);
                render();
                return;
            }
            if (t.dataset.sub && t.tagName === 'BUTTON') {
                root.querySelectorAll('.calSubTabs button').forEach(b => b.classList.toggle('primary', b === t));
                root.querySelectorAll('.calSub').forEach(s => s.style.display = s.dataset.sub === t.dataset.sub ? 'block' : 'none');
            }
        });
    }
    window.v100CalAdj = function (n) { opt.adj = Math.max(-2, Math.min(2, opt.adj + n)); LS.set('muslim-v100-hijri-adj', String(opt.adj)); render(); };
    window.v100CalG2H = function () {
        const d = +document.getElementById('calGd').value, m = +document.getElementById('calGm').value, y = +document.getElementById('calGy').value;
        const out = document.getElementById('calGOut');
        if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100)) {
            out.textContent = 'أدخل تاريخًا صحيحًا.';
            return;
        }
        const chk = new Date(Date.UTC(y, m - 1, d));
        if (chk.getUTCDate() !== d) {
            out.textContent = 'هذا اليوم غير موجود في الشهر المختار.';
            return;
        }
        const g = { y, m, d };
        out.textContent = D(H.gText(g)) + '  ⇐  ' + D(H.hText(H.hij(g)));
    };
    window.v100CalH2G = function () {
        const d = +document.getElementById('calHd').value, m = +document.getElementById('calHm').value, y = +document.getElementById('calHy').value;
        const out = document.getElementById('calHOut');
        if (!(d >= 1 && d <= 30 && y >= 1300 && y <= 1600)) {
            out.textContent = 'أدخل تاريخًا صحيحًا.';
            return;
        }
        const base = Date.UTC(1900, 0, 1) / 86400000;
        let lo = 0, hi = Math.round((Date.UTC(2100, 0, 1) / 86400000) - base);
        const key = (h) => h.y * 10000 + h.m * 100 + h.d;
        const target = y * 10000 + m * 100 + d;
        const gAt = n => { const t = new Date((base + n) * 86400000); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (key(H.hij(gAt(mid))) < target)
                lo = mid + 1;
            else
                hi = mid;
        }
        const g = gAt(lo), h = H.hij(g);
        out.textContent = (key(h) === target) ? D(H.hText({ y, m, d })) + '  ⇒  ' + D(H.gText(g)) : 'هذا التاريخ الهجري غير موجود (الشهر ٢٩ يومًا).';
    };
    window.initManasik = function () { wire(); render(); };
    window.MuslimCalendarRender = render;
    let lastDay = '';
    setInterval(() => { const pg = document.getElementById('manasik'); if (!pg || !pg.classList.contains('active'))
        return; const t = civToday(); const k = t.y + '-' + t.m + '-' + t.d; if (lastDay && lastDay !== k)
        render(); lastDay = k; }, 30000);
})();
