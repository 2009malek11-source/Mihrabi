/* sunan-notifications.js — مزوّد تذكيرات السنن والمواسم الأسبوعية (محلي بالكامل، بلا خادم).
 * كلها تُحسب من مواقيت الصلاة في الجهاز والتقويم الهجري؛ لا شيء يُرسَل خارج الجهاز.
 *  - الكهف: مساء الخميس (بعد المغرب بساعة) وصباح الجمعة (بعد الفجر بساعة).
 *  - صيام الاثنين والخميس: مساء الأحد والأربعاء.
 *  - الأيام البيض (13/14/15 هجري): مساء اليوم السابق.
 *  - الضحى: بعد الشروق بـ 20 دقيقة. الثلث الأخير: من منتصف الليل الشرعي بين المغرب والفجر.
 */
(function () {
    'use strict';
    var MN = window.MuslimNotify = window.MuslimNotify || {};
    function dayDate(off) { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + off); }
    function hij(d) { try { var a = MN.oldCfg().hijriAdj || 0; return window.v107Hijri ? window.v107Hijri(d, a) : null; } catch (e) { return null; } }
    function add(out, id, t, key, title, body, open) { out.push({ id: id, t: t, kind: 'sunan', key: key, title: title, body: body, open: open || 'home', audio: null, grace: 90 * 60e3 }); }

    MN.registerProvider('sunan', {
        build: function (ctx) {
            var s = ctx.settings.sunan || {}, out = [];
            if (!MN.hasLocation()) return out;
            ctx.days.forEach(function (off) {
                var date = dayDate(off), t = MN.times(date); if (!t) return; var ymd = MN.ymd(date), dow = date.getDay();
                var next = dayDate(off + 1), tn = MN.times(next);
                /* الكهف: صباح الجمعة وعصر الخميس بعد المغرب */
                if (s.kahf && dow === 5 && t.fajr) add(out, 'sunan:kahf:am:' + ymd, t.fajr.getTime() + 60 * 60e3, 'kahf', 'يوم الجمعة 🌿', 'لا تنسَ سورة الكهف والإكثار من الصلاة على النبي ﷺ.', 'mushaf');
                if (s.kahf && dow === 4 && t.maghrib) add(out, 'sunan:kahf:pm:' + ymd, t.maghrib.getTime() + 60 * 60e3, 'kahf', 'غدًا الجمعة', 'ابدأ ليلة الجمعة بسورة الكهف إن شئت، وأكثر من الصلاة على النبي ﷺ.', 'mushaf');
                /* صيام الاثنين والخميس: مساء الأحد والأربعاء */
                if (s.fast && (dow === 0 || dow === 3) && t.maghrib) add(out, 'sunan:fast:' + ymd, t.maghrib.getTime() + 90 * 60e3, 'fast', dow === 0 ? 'غدًا الاثنين' : 'غدًا الخميس', 'من السنن صيام هذا اليوم. انوِ الصيام من الليل إن أحببت.', 'home');
                /* الأيام البيض: مساء 12 و13 و14 هجري */
                if (s.white && t.maghrib) { var h = hij(date); if (h && h.day >= 12 && h.day <= 14 && h.month !== 9) add(out, 'sunan:white:' + ymd, t.maghrib.getTime() + 90 * 60e3, 'white', 'غدًا من الأيام البيض', 'يُستحب صيام 13 و14 و15 من كل شهر هجري.', 'home'); }
                /* الضحى */
                if (s.duha && t.sunrise) add(out, 'sunan:duha:' + ymd, t.sunrise.getTime() + 20 * 60e3, 'duha', 'وقت صلاة الضحى', 'دخل وقت الضحى، وأقلها ركعتان.', 'home');
                /* الثلث الأخير من الليل */
                if (s.night && t.maghrib && tn && tn.fajr) { var a = t.maghrib.getTime(), b = tn.fajr.getTime(), third = a + (b - a) * 2 / 3; add(out, 'sunan:night:' + ymd, third, 'night', 'الثلث الأخير من الليل', 'وقت قيام الليل والوتر والدعاء.', 'home'); }
            });
            return out;
        }
    });
    /* ساعات الهدوء: يُستخدم من notifications.js لكتم الصوت والإشعار الصوتي داخل المدى */
    MN.isQuiet = function (e, when) {
        var q = (MN.settings.get() || {}).quiet; if (!q || !q.enabled) return false;
        if (q.keepFajr && e && e.prayer === 'fajr' && e.kind === 'adhan') return false;
        var d = new Date(when || Date.now()), m = d.getHours() * 60 + d.getMinutes();
        function p(x) { var a = String(x).split(':'); return (+a[0]) * 60 + (+a[1] || 0); }
        var f = p(q.from), t = p(q.to);
        return f <= t ? (m >= f && m < t) : (m >= f || m < t);
    };
})();
