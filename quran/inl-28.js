
(function () {
    const A = '١٢٣٤٥٦٧٨٩٠', E = '1234567890';
    function arabicDigits(v) { return String(v).replace(/[0-9]/g, c => A[E.indexOf(c)]); }
    function englishDigits(v) { return String(v).replace(/[٠-٩]/g, c => String(A.indexOf(c))); }
    let applying = false;
    function transformNode(n, mode) { if (n.nodeType !== 3 || !n.nodeValue.trim())
        return; const par = n.parentElement?.tagName; if (par === 'SCRIPT' || par === 'STYLE' || par === 'NOSCRIPT')
        return; const x = mode === 'arabic' ? arabicDigits(n.nodeValue) : englishDigits(n.nodeValue); if (x !== n.nodeValue)
        n.nodeValue = x; }
    window.applyDigitMode = function (mode) { localStorage.setItem('muslim-digit-mode', mode); const root = document.body; const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const nodes = []; while (walker.nextNode())
        nodes.push(walker.currentNode); applying = true; nodes.forEach(n => transformNode(n, mode)); applying = false; document.documentElement.dataset.digitMode = mode; const s = document.getElementById('digitMode'); if (s)
        s.value = mode; };
    window.setDigitMode = function (mode) { applyDigitMode(mode); };
    window.getClockMode = function () { return localStorage.getItem('muslim-clock-mode') || '24'; };
    window.setClockMode = function (mode) { localStorage.setItem('muslim-clock-mode', mode); const s = document.getElementById('clockMode'); if (s)
        s.value = mode; document.dispatchEvent(new CustomEvent('muslimClockModeChanged', { detail: mode })); };
    window.formatAppTime = function (date = new Date()) { const mode = getClockMode(); return date.toLocaleTimeString('ar-LY', { hour: '2-digit', minute: '2-digit', hour12: mode === '12' }); };
    window.toggleSettingsCategory = function (btn) { const cat = btn.closest('.settingsCategory'); if (!cat)
        return; cat.classList.toggle('open'); };
    document.addEventListener('DOMContentLoaded', function () {
        const dm = localStorage.getItem('muslim-digit-mode') || 'arabic', cm = localStorage.getItem('muslim-clock-mode') || '24';
        const ds = document.getElementById('digitMode');
        if (ds)
            ds.value = dm;
        const cs = document.getElementById('clockMode');
        if (cs)
            cs.value = cm;
        applyDigitMode(dm);
        const obs = new MutationObserver(function (muts) { if (applying)
            return; const mode = localStorage.getItem('muslim-digit-mode') || 'arabic'; applying = true; try {
            for (const m of muts) {
                if (m.type === 'characterData') {
                    transformNode(m.target, mode);
                    continue;
                }
                for (const n of m.addedNodes) {
                    if (n.nodeType === 3) {
                        transformNode(n, mode);
                    }
                    else if (n.nodeType === 1) {
                        const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
                        let x;
                        while ((x = w.nextNode()))
                            transformNode(x, mode);
                    }
                }
            }
        }
        finally {
            applying = false;
            try {
                obs.takeRecords();
            }
            catch (e) { }
        } });
        obs.observe(document.body, { subtree: true, childList: true, characterData: true });
    });
})();
