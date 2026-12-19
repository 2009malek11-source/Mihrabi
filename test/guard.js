/* حارس محرابي التجريبي: لا يعمل التطبيق إلا بعد مرور بوابة المدير في هذه الجلسة. (ليس سرًّا مشفّرًا؛ هو بوابة تنظيمية، والتطبيق التجريبي لا يرسل شيئًا للخادم الحقيقي) */
(function () {
    var ok = false;
    try { ok = (+sessionStorage.getItem('mihrabi-test-ok') || 0) > Date.now(); } catch (e) { }
    if (!ok) { var d = location.pathname.replace(/[^\/]*$/, ''); location.replace(d); document.documentElement.style.display = 'none'; throw new Error('test-gate'); }
})();
