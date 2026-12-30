(function () {
    'use strict';
    var LSK = 'muslim-v115-push', CFG_CACHE = 'muslim-config-v1', CFG_KEY = './__push.json';
    var timer = null, lastHash = '', lastAt = 0, busy = false;
    function api() { return String(window.__BGU || '').replace(/\/+$/, ''); }
    function vkey() { return String(window.__BGK || ''); }
    function toast(m) { try {
        window.showToast ? window.showToast(m) : alert(m);
    }
    catch (e) { } }
    function st() { try {
        return JSON.parse(localStorage.getItem(LSK) || '{}') || {};
    }
    catch (e) {
        return {};
    } }
    function setSt(o) { try {
        localStorage.setItem(LSK, JSON.stringify(o));
    }
    catch (e) { } }
    function isIOS() { var u = navigator.userAgent || ''; return /iPad|iPhone|iPod/.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
    function standalone() { try {
        return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    }
    catch (e) {
        return false;
    } }
    function supported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
    function u8(b64) { b64 = String(b64).replace(/-/g, '+').replace(/_/g, '/'); while (b64.length % 4)
        b64 += '='; var s = atob(b64), o = new Uint8Array(s.length); for (var i = 0; i < s.length; i++)
        o[i] = s.charCodeAt(i); return o; }
    function sameKey(sub, key) {
        try {
            var k = sub.options && sub.options.applicationServerKey;
            if (!k)
                return true;
            var a = new Uint8Array(k), b = u8(key);
            if (a.length !== b.length)
                return false;
            for (var i = 0; i < a.length; i++)
                if (a[i] !== b[i])
                    return false;
            return true;
        }
        catch (e) {
            return true;
        }
    }
    async function getSub() {
        if (!supported())
            return null;
        try {
            var reg = await navigator.serviceWorker.ready;
            return await reg.pushManager.getSubscription();
        }
        catch (e) {
            return null;
        }
    }
    function clock(ts) { try {
        return new Date(ts).toLocaleString('ar', { hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' });
    }
    catch (e) {
        return '';
    } }
    function userOff() { try { return localStorage.getItem('muslim-notif-off') === '1'; } catch (e) { return false; } }
    async function setOffFlag(on) {
        try { if (on) localStorage.setItem('muslim-notif-off', '1'); else localStorage.removeItem('muslim-notif-off'); } catch (e) { }
        try {
            if (!window.caches) return;
            var ca = await caches.open(CFG_CACHE);
            if (on) await ca.put('./__off.json', new Response('1')); else await ca.delete('./__off.json');
        } catch (e) { }
    }
    async function status() {
        if (!supported()) {
            if (isIOS() && !standalone())
                return { code: 'ios-install', text: 'على الآيفون/الآيباد: ثبّت التطبيق على الشاشة الرئيسية (مشاركة ← إضافة إلى الشاشة الرئيسية) ثم افتحه من أيقونته لتفعيل الإشعارات في الخلفية (يلزم iOS 16.4 أو أحدث).' };
            return { code: 'unsupported', text: 'هذا المتصفح لا يدعم إشعارات الخلفية (الإشعارات). جرّب Chrome أو Edge أو Firefox، أو ثبّت التطبيق.' };
        }
        if (!api() || !vkey())
            return { code: 'unconfigured', text: '' };
        if (userOff())
            return { code: 'user-off', text: '🔕 الإشعارات متوقفة بطلبك على هذا الجهاز — لن يصلك أي تنبيه حتى تضغط «تفعيل الإشعارات».' };
        if (Notification.permission === 'denied')
            return { code: 'denied', text: 'الإشعارات محظورة لهذا الموقع. فعّلها من إعدادات المتصفح ثم أعد المحاولة.' };
        var sub = await getSub(), s = st();
        if (sub && Notification.permission === 'granted' && s.on)
            return { code: 'on', text: (s.needsLocation ? '⚠️ مفعّلة، لكن لن تصلك إشعارات الصلاة حتى تحدّد موقعك من صفحة المواقيت. ' : '') + '✅ الإشعارات في الخلفية مفعّلة على هذا الجهاز' + (s.syncedAt ? ' — آخر مزامنة مع الخدمة: ' + clock(s.syncedAt) : '') + (s.lastError ? ' (تنبيه: ' + s.lastError + ')' : '') };
        if (sub && Notification.permission === 'granted')
            return { code: 'needs-sync', text: 'الاشتراك موجود لكن لم يُسجَّل على الخدمة بعد — اضغط «تفعيل الإشعارات».' };
        return { code: 'off', text: 'الإشعارات في الخلفية غير مفعّلة على هذا الجهاز — اضغط «تفعيل الإشعارات».' };
    }
    async function refreshUI() {
        try {
            document.documentElement.classList.toggle('v117-push', !!(api() && vkey() && supported()));
        }
        catch (e) { }
        try {
            var s = await status(), els = document.querySelectorAll('[data-v115-state]');
            for (var i = 0; i < els.length; i++) {
                els[i].textContent = s.text;
                els[i].setAttribute('data-code', s.code);
            }
            var act = s.code === 'on' || s.code === 'needs-sync', onB = document.querySelector('#pushCard [data-pc=on]'), offB = document.querySelector('#pushCard [data-pc=off]');
            if (onB) onB.style.display = act ? 'none' : '';
            if (offB) offB.style.display = act || (Notification.permission === 'granted' && !userOff()) ? '' : 'none';
        }
        catch (e) { }
    }
    function round2(x) { return Math.round(x * 100) / 100; }
    function evs() { try {
        var P = window.v107Prayer, now = Date.now(), list = P && P.events ? P.events() : [];
        return list.filter(function (e) { return e && e.t > now - 600000 && e.t < now + 7 * 864e5; }).slice(0, 80).map(function (e) { return { t: e.t, kind: e.kind, key: e.key, title: String(e.title || '').slice(0, 80), body: String(e.body || '').slice(0, 160), tag: e.tag, adhan: !!e.adhan }; });
    }
    catch (e) { return []; } }
    function collect() {
        var P = window.v107Prayer, c = null, loc = null;
        try {
            c = P && P.cfg ? P.cfg() : null;
            loc = P && P.getLoc ? P.getLoc() : null;
        }
        catch (e) { }
        var tz = 'UTC';
        try {
            tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        }
        catch (e) { }
        var noPrayer = /\/(adhkar|quran)\//.test(location.pathname);
        if (noPrayer) c = null; /* لا أذان ولا إقامة من موقعي الأذكار والقرآن */
        var prayer = c ? { master: c.notif !== false, before: c.before, after: c.after, iqama: c.iqama, adhan: c.adhan !== false, method: c.method, asr: c.asr, hijriAdj: c.hijriAdj, on: c.on, tune: c.tune } : { master: false };
        return { tz: tz,
            loc: loc && isFinite(loc.lat) && isFinite(loc.lon) ? { lat: round2(loc.lat), lon: round2(loc.lon), elev: Math.round(loc.elev || 0) } : null,
            prefs: { site: (/\/(adhkar|quran|prayer)\//.exec(location.pathname) || [0, 'root'])[1], master: true, greet: true, prayer: prayer, deeds: window.__v115Deeds || [], events: noPrayer ? [] : evs() } };
    }
    function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++)
        h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
    async function saveForSW(on, payload) {
        try {
            if (!window.caches)
                return;
            var ca = await caches.open(CFG_CACHE), s = st();
            await ca.put(CFG_KEY, new Response(JSON.stringify({ on: !!on, api: api(), key: vkey(), syncedAt: s.syncedAt || 0, payload: payload || null }), { headers: { 'Content-Type': 'application/json' } }));
        }
        catch (e) { }
    }
    async function post(path, body) {
        /* إعادة المحاولة عند انقطاع الشبكة أو أخطاء الخادم المؤقتة (بدء بارد للدالة السحابية) */
        var delays = [0, 1500, 4000], last = null, i, r, j;
        for (i = 0; i < delays.length; i++) {
            if (delays[i]) await new Promise(function (ok) { setTimeout(ok, delays[i]); });
            try {
                r = await fetch(api() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
                j = null;
                try { j = await r.json(); } catch (e) { }
                if (r.status >= 500 || r.status === 429) { last = { status: r.status, json: j || {} }; continue; }
                return { status: r.status, json: j || {} };
            }
            catch (e) { last = null; if (i === delays.length - 1) throw e; }
        }
        return last || { status: 0, json: {} };
    }
    async function doSync(force, sub0) {
        if (busy)
            return false;
        if (!api() || !vkey() || !supported())
            return false;
        if (Notification.permission !== 'granted')
            return false;
        var sub = sub0 || await getSub();
        if (!sub)
            return false;
        var payload = collect(), h = hash(JSON.stringify(payload)), s = st();
        if (!force && h === s.hash && Date.now() - (s.syncedAt || 0) < 3 * 3600e3)
            return true;
        busy = true;
        try {
            var body = JSON.parse(JSON.stringify(payload));
            body.subscription = sub.toJSON();
            var r = await post('/subscribe', body);
            if (r.status === 200 && r.json.ok) {
                setSt({ on: true, hash: h, syncedAt: Date.now(), needsLocation: !!r.json.needsLocation, lastError: r.json.needsLocation ? 'حدّد موقعك من صفحة المواقيت لتصل إشعارات الصلاة' : '' });
                await saveForSW(true, payload);
                refreshUI();
                return true;
            }
            var msg = r.json && r.json.error ? r.json.error : ('HTTP ' + r.status);
            var s2 = st();
            s2.lastError = msg === 'capacity' ? 'الخدمة وصل لحده الأقصى من الأجهزة' : msg;
            setSt(s2);
            refreshUI();
            if (!r.status || r.status >= 500) retryLater();
            return false;
        }
        catch (e) {
            var s3 = st();
            s3.lastError = 'تعذّر الاتصال بالخدمة — ستُعاد المحاولة تلقائيًا';
            setSt(s3);
            refreshUI();
            retryLater();
            return false;
        }
        finally {
            busy = false;
        }
    }
    var retryN = 0, retryT = 0;
    function retryLater() {
        if (retryN >= 4) { retryN = 0; return; }
        clearTimeout(retryT); retryT = setTimeout(function () { retryN++; doSync(true).then(function (ok) { if (ok) retryN = 0; }); }, [20e3, 60e3, 180e3, 600e3][retryN]);
    }
    function schedSync() {
        if (!api() || !vkey())
            return;
        clearTimeout(timer);
        timer = setTimeout(function () { doSync(false); }, 2500);
    }
    async function enable() {
        await setOffFlag(false);
        if (!supported()) {
            var s0 = await status();
            toast(s0.text);
            refreshUI();
            return false;
        }
        var perm = Notification.permission;
        if (perm === 'default') {
            try {
                perm = await Notification.requestPermission();
            }
            catch (e) {
                perm = 'default';
            }
        }
        if (perm !== 'granted') {
            toast(perm === 'denied' ? 'الإشعارات محظورة؛ فعّلها من إعدادات المتصفح للموقع.' : 'لم يُمنح إذن الإشعارات.');
            refreshUI();
            return false;
        }
        if (!api() || !vkey()) {
            toast('فُعّلت الإشعارات داخل التطبيق.');
            refreshUI();
            return false;
        }
        try {
            var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
            if (sub && !sameKey(sub, vkey())) {
                try {
                    await sub.unsubscribe();
                }
                catch (e) { }
                sub = null;
            }
            if (!sub)
                sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(vkey()) });
            var ok = await doSync(true, sub);
            if (ok) {
                toast(st().needsLocation ? 'تم الاشتراك ✅ — حدّد موقعك من صفحة المواقيت لتصلك إشعارات الصلاة.' : 'تم تفعيل الإشعارات في الخلفية ✅');
                return true;
            }
            toast('تم إنشاء الاشتراك لكن تعذّر تسجيله على الخدمة: ' + (st().lastError || 'أعد المحاولة'));
            return false;
        }
        catch (e) {
            toast('تعذّر تفعيل إشعارات الخلفية: ' + String(e && e.message || e).slice(0, 120));
            refreshUI();
            return false;
        }
    }
    async function disable() {
        var sub = await getSub();
        try {
            if (sub && api())
                await post('/unsubscribe', { subscription: sub.toJSON(), endpoint: sub.endpoint });
        }
        catch (e) { }
        try {
            if (sub)
                await sub.unsubscribe();
        }
        catch (e) { }
        setSt({ on: false });
        await saveForSW(false, null);
        refreshUI();
        toast('أُلغي اشتراك الإشعارات على هذا الجهاز وحُذفت بياناته من الخدمة.');
    }
    /* إيقاف كل الإشعارات على هذا الجهاز (كل مواقع مِحْرَابِي): اشتراكات الخلفية + التذكيرات والأذان المحلية + المجدولة */
    async function stopAll() {
        await setOffFlag(true);
        try {
            var regs = navigator.serviceWorker && navigator.serviceWorker.getRegistrations ? await navigator.serviceWorker.getRegistrations() : [];
            for (var i = 0; i < regs.length; i++) {
                try {
                    var sb = regs[i].pushManager && await regs[i].pushManager.getSubscription();
                    if (sb) {
                        try { if (api()) await post('/unsubscribe', { subscription: sb.toJSON(), endpoint: sb.endpoint }); } catch (e) { }
                        try { await sb.unsubscribe(); } catch (e) { }
                    }
                    var ns = await regs[i].getNotifications({ includeTriggered: true });
                    ns.forEach(function (n) { try { n.close(); } catch (e) { } });
                } catch (e) { }
            }
        } catch (e) { }
        try {
            if (window.caches) {
                var ca = await caches.open(CFG_CACHE);
                await Promise.all(['./__push.json', './__prayer.json', './__reminders.json', './__greet.json'].map(function (k) { return ca.delete(k); }));
            }
        } catch (e) { }
        setSt({ on: false });
        try { document.dispatchEvent(new Event('muslimNotifOff')); } catch (e) { }
        refreshUI();
        toast('أُوقفت كل الإشعارات (الأذان والإقامة والأذكار والورد والرسائل) على هذا الجهاز. يمكنك إعادة تفعيلها متى شئت.');
    }
    async function test(delay) {
        if (!api() || !vkey()) {
            toast('تنبيهات الخلفية غير متاحة حاليًا.');
            return;
        }
        var sub = await getSub();
        if (!sub || Notification.permission !== 'granted') {
            toast('فعّل الإشعارات أولًا.');
            return;
        }
        try {
            var body = { subscription: sub.toJSON(), endpoint: sub.endpoint, delay: +delay || 0 };
            var r = await post('/test', body);
            if (r.status === 404) {
                await doSync(true, sub);
                r = await post('/test', body);
            }
            if (r.json && r.json.ok)
                toast(delay ? 'تمام ✅ أغلق التطبيق الآن أو اقفل الشاشة — سيصلك إشعار تجريبي بعد ' + delay + ' ثانية.' : 'أُرسل إشعار تجريبي من الخدمة — يجب أن يظهر خلال ثوانٍ.');
            else if (r.status === 429)
                toast('انتظر بضع ثوانٍ قبل إعادة الاختبار.');
            else if (r.status === 410) {
                setSt({ on: false });
                toast('انتهى الاشتراك؛ اضغط «تفعيل الإشعارات» من جديد.');
            }
            else
                toast('تعذّر الإرسال من الخدمة (رمز ' + (r.json && r.json.status || r.status) + ').');
        }
        catch (e) {
            toast('تعذّر الاتصال بالخدمة.');
        }
        refreshUI();
    }
    window.v115Push = { enable: enable, disable: disable, stopAll: stopAll, userOff: userOff, test: test, status: status, sync: function (f) { return doSync(!!f); }, refreshUI: refreshUI,
        active: function () { var s = st(); return !!(s.on && Date.now() - (s.syncedAt || 0) < 8 * 864e5); } };
    window.v115PushSync = schedSync;
    function boot() {
        refreshUI();
        setTimeout(function () { status().then(function (s) {
            if (s.code === 'on' || s.code === 'needs-sync') doSync(false);
            /* الإذن ممنوح لكن لا اشتراك (نسخة قديمة أو موقع آخر على نفس الجهاز): نشترك بصمت دون أي نافذة */
            else if (s.code === 'off' && Notification.permission === 'granted') enable();
        }); }, 4000);
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') {
            refreshUI();
            schedSync();
        } });
        document.addEventListener('muslimLocChanged', schedSync);
        setInterval(function () { doSync(false); }, 6 * 3600e3);
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 500); });
    else
        setTimeout(boot, 500);

    /* بطاقة «إشعارات الخلفية» داخل الإعدادات ← التنبيهات: الحالة + تفعيل + اختبار فوري + اختبار والتطبيق مغلق + إرشاد الهاتف */
    function mountCard() {
        var cat = document.getElementById('stgcat-alerts'); if (!cat) return false;
        if (document.getElementById('pushCard')) return true;
        var body = cat.querySelector('.stgCatBody') || cat;
        var ios = isIOS(), sa = !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
        var d = document.createElement('div'); d.id = 'pushCard'; d.className = 'stgGroup open';
        d.innerHTML = '<div class="pcH">🔔 إشعارات تصل والتطبيق مغلق</div>' +
            '<div class="pcS">الحالة: <b data-v115-state>…</b></div>' +
            '<div class="pcB"><button type="button" class="btn" data-pc="on">🔔 تفعيل الإشعارات</button><button type="button" class="btn" data-pc="off">🔕 إيقاف كل الإشعارات</button><button type="button" class="btn" data-pc="t0">اختبار الآن</button><button type="button" class="btn" data-pc="t30">اختبار بعد 30 ثانية</button></div>' +
            '<p class="pcN">اضغط «اختبار بعد 30 ثانية» ثم أغلق التطبيق أو اقفل الشاشة: يجب أن يصلك الإشعار على شاشة القفل. الأذان والإقامة والأذكار ورسائل الإدارة تُرسل من خادم مِحْرَابِي فتصل حتى والتطبيق مغلق.</p>' +
            (ios ? '<details class="pcI"><summary>لم يصل الإشعار على iPhone؟</summary><ol>' +
                (sa ? '' : '<li><b>أضف مِحْرَابِي إلى الشاشة الرئيسية</b> من زر المشاركة ← «إضافة إلى الشاشة الرئيسية» ثم افتحه من الأيقونة وفعّل الإشعارات من داخله (آبل لا تسمح بالإشعارات لمواقع Safari العادية).</li>') +
                '<li>الإعدادات ← الإشعارات ← مِحْرَابِي: فعّل «السماح بالإشعارات» و«شاشة القفل» و«مركز الإشعارات» و«الشرائط».</li>' +
                '<li>اجعل «التسليم» فوريًا لا «الملخص المجدول».</li>' +
                '<li>إن كان «التركيز / عدم الإزعاج» مفعّلًا فأضف مِحْرَابِي للتطبيقات المسموح بها.</li>' +
                '<li>لا تحذف مِحْرَابِي من قائمة التطبيقات المفتوحة باستمرار؛ الإشعارات تصل وهو مغلق أصلًا.</li></ol></details>'
                : '<details class="pcI"><summary>لم يصل الإشعار على أندرويد؟</summary><ol><li>ثبّت مِحْرَابِي (تثبيت التطبيق) وافتحه من الأيقونة.</li><li>إعدادات الهاتف ← التطبيقات ← Chrome (أو مِحْرَابِي) ← الإشعارات: مسموحة، وعلى شاشة القفل.</li><li>البطارية ← اجعل Chrome «بلا قيود» حتى لا يؤخّر الإشعارات.</li></ol></details>');
        body.insertBefore(d, body.firstChild);
        d.addEventListener('click', function (e) {
            var b = e.target.closest('[data-pc]'); if (!b) return;
            var a = b.getAttribute('data-pc');
            if (a === 'on') enable(); else if (a === 'off') { if (confirm('إيقاف كل الإشعارات على هذا الجهاز (الأذان والإقامة والأذكار والورد)؟ يمكنك تفعيلها لاحقًا.')) stopAll(); } else test(a === 't30' ? 30 : 0);
        });
        var st = document.createElement('style');
        st.textContent = '#pushCard{padding:12px;border-radius:16px;background:var(--card2,rgba(15,92,70,.06));border:1px solid var(--line,rgba(0,0,0,.08));margin-bottom:10px}#pushCard .pcH{font-weight:800;margin-bottom:6px}#pushCard .pcS{font-size:.9em;margin-bottom:8px}#pushCard .pcB{display:flex;flex-wrap:wrap;gap:8px}#pushCard .pcB .btn{flex:1 1 30%;min-width:120px}#pushCard .pcN{font-size:.82em;opacity:.85;line-height:1.7;margin:8px 0 4px}#pushCard .pcI summary{cursor:pointer;font-weight:700;font-size:.88em}#pushCard .pcI ol{font-size:.82em;line-height:1.8;padding-inline-start:18px;margin:6px 0}';
        document.head.appendChild(st);
        refreshUI();
        return true;
    }
    (function wait(n) { if (!mountCard() && n < 120) setTimeout(function () { wait(n + 1); }, 800); })(0);
})();
