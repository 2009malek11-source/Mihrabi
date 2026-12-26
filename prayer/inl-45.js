
(function () {
    'use strict';
    const au = document.getElementById('audio');
    if (!au)
        return;
    const LS = (k, d) => { try {
        const v = localStorage.getItem(k);
        return v == null ? d : v;
    }
    catch (e) {
        return d;
    } };
    let userPaused = false, retry = 0, lastT = 0, waitTimer = null;
    function meta() {
        try {
            if (!('mediaSession' in navigator))
                return;
            const t = (document.getElementById('audioTitle') || {}).textContent || 'تلاوة القرآن';
            const r = (typeof currentReader !== 'undefined' && currentReader && currentReader.name) || 'مِحْرَابِي';
            navigator.mediaSession.metadata = new MediaMetadata({ title: t.replace(/^🎙️\s*/, ''), artist: r, album: 'مِحْرَابِي' });
        }
        catch (e) { }
    }
    function handlers() {
        try {
            if (!('mediaSession' in navigator))
                return;
            const ms = navigator.mediaSession;
            ms.setActionHandler('play', () => { userPaused = false; au.play().catch(() => { }); });
            ms.setActionHandler('pause', () => { userPaused = true; au.pause(); });
            ms.setActionHandler('seekbackward', () => { au.currentTime = Math.max(0, au.currentTime - 15); });
            ms.setActionHandler('seekforward', () => { au.currentTime = Math.min(au.duration || 1e9, au.currentTime + 15); });
            ms.setActionHandler('seekto', e => { if (e.seekTime != null)
                au.currentTime = e.seekTime; });
            ms.setActionHandler('nexttrack', () => { try {
                nextSurah();
            }
            catch (e) { } });
            ms.setActionHandler('previoustrack', () => { try {
                previousSurah();
            }
            catch (e) { } });
        }
        catch (e) { }
    }
    au.addEventListener('play', () => { userPaused = false; retry = 0; meta(); handlers(); try {
        navigator.mediaSession.playbackState = 'playing';
    }
    catch (e) { } });
    au.addEventListener('playing', () => { clearTimeout(waitTimer); retry = 0; });
    au.addEventListener('timeupdate', () => { if (!au.paused)
        lastT = au.currentTime; });
    document.addEventListener('click', e => { const b = e.target.closest('#audioPlayBtn,#globalAudioPlayBtn,#miniPlayBtn'); if (b)
        userPaused = !au.paused; }, true);
    au.addEventListener('pause', () => {
        try {
            navigator.mediaSession.playbackState = 'paused';
        }
        catch (e) { }
        if (LS('muslim-v101-bgkeep', '1') !== '1')
            return;
        if (userPaused || au.ended || !au.src)
            return;
        if (Date.now() - (window.__v101Hide || 0) < 2500) {
            setTimeout(() => { if (!userPaused && au.src)
                au.play().catch(() => { }); }, 250);
        }
    });
    function recover() {
        if (!au.src || userPaused || retry >= 4)
            return;
        retry++;
        const t = lastT || au.currentTime || 0, src = au.src;
        au.src = src;
        au.load();
        const seek = () => { au.removeEventListener('loadedmetadata', seek); try {
            au.currentTime = t;
        }
        catch (e) { } au.play().catch(() => { }); };
        au.addEventListener('loadedmetadata', seek);
    }
    au.addEventListener('error', () => { if (au.error && au.error.code !== 1 && au.currentSrc && !au.src.startsWith('blob:'))
        setTimeout(recover, 800); });
    au.addEventListener('stalled', () => { clearTimeout(waitTimer); waitTimer = setTimeout(() => { if (!au.paused && au.readyState < 3)
        recover(); }, 9000); });
    au.addEventListener('waiting', () => { clearTimeout(waitTimer); waitTimer = setTimeout(() => { if (!au.paused && au.readyState < 3)
        recover(); }, 9000); });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            window.__v101Hide = Date.now();
        }
        else if (!userPaused && au.src && au.paused && !au.ended && LS('muslim-v101-bgkeep', '1') === '1' && lastT > 0 && Date.now() - (window.__v101Hide || 0) < 600000 && window.__v101WasPlaying) {
            au.play().catch(() => { });
        }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden)
        window.__v101WasPlaying = !au.paused && !userPaused; });
    window.addEventListener('pagehide', () => { window.__v101Hide = Date.now(); });
})();
