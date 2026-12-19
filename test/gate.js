/* بوابة محرابي التجريبي: تتحقق من جلسة المدير في الخادم (RLS) ثم تفتح النسخة التجريبية. */
(function () {
    var U = 'https://eriawmjzdfbiszklhfrx.supabase.co', K = 'sb_publishable_GMCG88gSNKyZMqRj1g2eWg_8qv2YDn9';
    var msg = document.getElementById('m'), act = document.getElementById('a');
    function fail(t) { msg.textContent = t; act.hidden = false; }
    var S = null; try { S = JSON.parse(localStorage.getItem('al-admin-session') || 'null'); } catch (e) { }
    if (!S || !S.access) return fail('هذه الصفحة مخصّصة للإدارة. ادخل أولًا إلى مركز التحكم ثم اضغط زر «فتح محرابي التجريبي».');
    if (S.exp && S.exp < Date.now()) return fail('انتهت جلسة المدير. افتح مركز التحكم لتجديدها ثم اضغط الزر مرة أخرى.');
    fetch(U + '/rest/v1/admin_profiles?select=username,role', { headers: { apikey: K, Authorization: 'Bearer ' + S.access }, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (a) {
            if (!a || !a[0]) throw 0;
            try { sessionStorage.setItem('mihrabi-test-ok', String(Date.now() + 8 * 3600e3)); } catch (e) { }
            location.replace('app.html');
        })
        .catch(function () { fail('تعذّر التحقق من صلاحية المدير. ادخل إلى مركز التحكم وأعد المحاولة.'); });
})();
