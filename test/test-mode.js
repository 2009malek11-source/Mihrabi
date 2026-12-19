/* وضع التجربة: يمنع أي كتابة إلى الخادم الحقيقي (إحصاءات/إشعارات/حذف بيانات) ويُظهر لافتة واضحة. */
(function () {
    var BLOCK = /supabase\.co\/(functions\/v1\/(collect|push)|rest\/v1\/rpc\/delete_my_data)/;
    var rf = window.fetch;
    window.fetch = function (u, o) {
        try { var url = typeof u === 'string' ? u : (u && u.url) || ''; if (BLOCK.test(url)) return Promise.resolve(new Response('{"ok":true,"test":true}', { status: 200, headers: { 'Content-Type': 'application/json' } })); } catch (e) { }
        return rf.apply(this, arguments);
    };
    var sb = navigator.sendBeacon && navigator.sendBeacon.bind(navigator);
    if (sb) navigator.sendBeacon = function (u, d) { try { if (BLOCK.test(String(u))) return true; } catch (e) { } return sb(u, d); };
    try { if (window.PushManager) PushManager.prototype.subscribe = function () { return Promise.reject(new DOMException('نسخة تجريبية: الاشتراك في الإشعارات معطّل', 'NotAllowedError')); }; } catch (e) { }
    window.__MIHRABI_TEST = true;
    function t() { if (document.title.indexOf('تجريبي') < 0) document.title = 'محرابي تجريبي'; }
    function bar() {
        if (document.getElementById('mihrabiTestBadge')) return;
        var b = document.createElement('div'); b.id = 'mihrabiTestBadge'; b.textContent = 'نسخة تجريبية';
        b.setAttribute('style', 'position:fixed;top:6px;left:6px;z-index:2147483000;background:#c0392b;color:#fff;font:700 11px/1 system-ui,sans-serif;padding:5px 9px;border-radius:999px;opacity:.9;pointer-events:none');
        document.body.appendChild(b);
    }
    document.addEventListener('DOMContentLoaded', function () {
        t(); bar(); var ti = document.querySelector('title'); if (ti) new MutationObserver(t).observe(ti, { childList: true, characterData: true, subtree: true });
    });
})();
