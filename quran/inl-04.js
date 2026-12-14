
(function () {
    'use strict';
    window._speechState = { speaking: false, paused: false, text: '' };
    window._humanRuqyahAudio = null;
    window._humanRuqyahUrl = '';
    function humanRuqyahUrlForText(text) {
        const rows = window.RUQYAH_TEXTS || [];
        const tracks = window.V44_RUQYAH || [];
        const t = String(text || '').trim();
        let i = rows.findIndex(x => String(x?.[1] || '').trim() === t);
        if (i < 0)
            i = rows.findIndex(x => t.includes(String(x?.[0] || '').trim()) || String(x?.[1] || '').includes(t));
        return (i >= 0 && tracks[i] && tracks[i][1]) ? tracks[i][1] : '';
    }
    window.speakArabic = function (text) {
        const url = humanRuqyahUrlForText(text);
        if (!url) {
            alert('لا يوجد تسجيل صوتي بشري متاح لهذا النص حاليًا. لن يتم استخدام صوت آلي.');
            return;
        }
        try {
            if (window._humanRuqyahAudio) {
                window._humanRuqyahAudio.pause();
                window._humanRuqyahAudio.currentTime = 0;
            }
            const a = new Audio(url);
            a.preload = 'none';
            a.playsInline = true;
            window._humanRuqyahAudio = a;
            window._humanRuqyahUrl = url;
            window._speechState = { speaking: true, paused: false, text: String(text || '') };
            updateSpeechBar();
            a.onended = () => { window._speechState = { speaking: false, paused: false, text: '' }; updateSpeechBar(); };
            a.onerror = () => { window._speechState = { speaking: false, paused: false, text: '' }; updateSpeechBar(); alert('تعذر تشغيل التسجيل البشري من المصدر الآن.'); };
            a.play().catch(() => { window._speechState = { speaking: false, paused: false, text: '' }; updateSpeechBar(); alert('اضغط تشغيل مرة أخرى للسماح بتشغيل التسجيل.'); });
        }
        catch (e) {
            window._speechState = { speaking: false, paused: false, text: '' };
            updateSpeechBar();
        }
    };
    window.toggleSpeechPause = function () { const a = window._humanRuqyahAudio; if (!a)
        return; if (a.paused) {
        a.play().catch(() => { });
        window._speechState.paused = false;
    }
    else {
        a.pause();
        window._speechState.paused = true;
    } updateSpeechBar(); };
    window.stopSpeech = function () { const a = window._humanRuqyahAudio; if (a) {
        a.pause();
        a.currentTime = 0;
    } window._speechState = { speaking: false, paused: false, text: '' }; updateSpeechBar(); };
    window.updateSpeechBar = function () { const b = document.getElementById('speechMiniBar'); if (!b)
        return; const st = window._speechState; b.style.display = st.speaking ? 'flex' : 'none'; const t = document.getElementById('speechMiniText'); if (t)
        t.textContent = st.text ? '🎙️ ' + st.text.slice(0, 55) + (st.text.length > 55 ? '…' : '') : 'تشغيل صوت بشري'; const p = document.getElementById('speechPauseBtn'); if (p)
        p.textContent = st.paused ? '▶ متابعة' : '⏸ إيقاف مؤقت'; };
})();
