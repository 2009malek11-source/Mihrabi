
(function () {
    'use strict';
    const E = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const AY = [7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6];
    const OFF = [];
    {
        let t = 0;
        for (const n of AY) {
            OFF.push(t);
            t += n;
        }
        if (t !== 6236)
            console.warn('ayah total', t);
    }
    const RECITERS = [
        ['مشاري راشد العفاسي', 'Alafasy_128kbps', 'ar.alafasy'],
        ['ماهر المعيقلي', 'MaherAlMuaiqly128kbps', 'ar.mahermuaiqly'],
        ['عبد الرحمن السديس', 'Abdurrahmaan_As-Sudais_192kbps', 'ar.abdurrahmaansudais'],
        ['سعود الشريم', 'Saood_ash-Shuraym_128kbps', 'ar.saoodshuraym'],
        ['أحمد بن علي العجمي', 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', 'ar.ahmedajamy'],
        ['أبو بكر الشاطري', 'Abu_Bakr_Ash-Shaatree_128kbps', 'ar.shaatree'],
        ['هاني الرفاعي', 'Hani_Rifai_192kbps', 'ar.hanirifai'],
        ['محمد أيوب', 'Muhammad_Ayyoub_128kbps', 'ar.muhammadayyoub'],
        ['محمد جبريل', 'Muhammad_Jibreel_128kbps', 'ar.muhammadjibreel'],
        ['عبد الباسط عبد الصمد (مرتل)', 'Abdul_Basit_Murattal_192kbps', 'ar.abdulsamad'],
        ['عبد الباسط عبد الصمد (مجوّد)', 'Abdul_Basit_Mujawwad_128kbps', ''],
        ['محمود خليل الحصري', 'Husary_128kbps', 'ar.husary'],
        ['محمود خليل الحصري (مجوّد)', 'Husary_128kbps_Mujawwad', ''],
        ['محمود خليل الحصري (المعلّم)', 'Husary_Muallim_128kbps', ''],
        ['محمد صديق المنشاوي (مرتل)', 'Minshawy_Murattal_128kbps', ''],
        ['محمد صديق المنشاوي (مجوّد)', 'Minshawy_Mujawwad_192kbps', ''],
        ['علي الحذيفي', 'Hudhaify_128kbps', 'ar.hudhaify'],
        ['سعد الغامدي', 'Ghamadi_40kbps', ''],
        ['ناصر القطامي', 'Nasser_Alqatami_128kbps', ''],
        ['ياسر الدوسري', 'Yasser_Ad-Dussary_128kbps', ''],
        ['عبد الله بصفر', 'Abdullah_Basfar_192kbps', ''],
        ['صلاح البدير', 'Salah_Al_Budair_128kbps', ''],
        ['صلاح بو خاطر', 'Salaah_AbdulRahman_Bukhatir_128kbps', ''],
        ['محسن القاسم', 'Muhsin_Al_Qasim_192kbps', ''],
        ['عبد الله الجهني', 'Abdullaah_3awwaad_Al-Juhaynee_128kbps', ''],
        ['عبد الله مطرود', 'Abdullah_Matroud_128kbps', ''],
        ['أحمد نعينع', 'Ahmed_Neana_128kbps', ''],
        ['محمد عبد الكريم', 'Muhammad_AbdulKareem_128kbps', ''],
        ['خالد القحطاني', 'Khaalid_Abdullaah_al-Qahtaanee_192kbps', ''],
        ['علي حجاج السويسي', 'Ali_Hajjaj_AlSuesy_128kbps', ''],
        ['ياسر سلامة', 'Yaser_Salamah_128kbps', ''],
        ['أكرم العلاقمي', 'Akram_AlAlaqimy_128kbps', ''],
        ['علي جابر', 'Ali_Jaber_64kbps', ''],
        ['فارس عباد', 'Fares_Abbad_64kbps', ''],
        ['أيمن سويد', 'Ayman_Sowaid_64kbps', ''],
        ['مصطفى إسماعيل', 'Mustafa_Ismail_48kbps', ''],
        ['محمد الطبلاوي', 'Mohammad_al_Tablaway_128kbps', ''],
        ['إبراهيم الأخضر', 'Ibrahim_Akhdar_64kbps', ''],
        ['سهل ياسين', 'Sahl_Yassin_128kbps', ''],
        ['خليفة الطنيجي', 'khalefa_al_tunaiji_64kbps', ''],
        ['محمود علي البنا', 'mahmoud_ali_al_banna_32kbps', ''],
        ['إبراهيم الدوسري (رواية ورش)', 'warsh/warsh_ibrahim_aldosary_128kbps', ''],
        ['ياسين الجزائري (رواية ورش)', 'warsh/warsh_yassin_al_jazaery_64kbps', ''],
        ['عبد الباسط عبد الصمد (رواية ورش)', 'warsh/warsh_Abdul_Basit_128kbps', '']
    ];
    function rwName(x) { const en = /^en/i.test(document.documentElement.lang || ''); const w = /^warsh\//.test(x[1]); const base = String(x[0]).replace(/\s*\(رواية[^)]*\)/, ''); return base + ' — ' + (en ? (w ? 'Warsh from Nafi' : 'Hafs from Asim') : (w ? 'رواية ورش عن نافع' : 'رواية حفص عن عاصم')); }
    const pad = (n, w) => String(n).padStart(w, '0');
    function urlsFor(rec, surah, a) {
        const out = [];
        out.push(`https://everyayah.com/data/${rec[1]}/${pad(surah, 3)}${pad(a, 3)}.mp3`);
        if (rec[2])
            out.push(`https://cdn.islamic.network/quran/audio/128/${rec[2]}/${OFF[surah - 1] + a}.mp3`);
        return out;
    }
    window.v122Rec = { list: RECITERS, urls: urlsFor, label: rwName };
    const SR = 32000;
    let dctx = null;
    function getCtx() { if (!dctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C)
            return null;
        dctx = new C();
    } return dctx; }
    function decode(c, buf) { return new Promise((res, rej) => { const p = c.decodeAudioData(buf, res, rej); if (p && p.then)
        p.then(res, rej); }); }
    const AUDIO_CACHE = 'muslim-audio-v1';
    async function cachedResponse(u) { try {
        if (window.caches) {
            const c = await caches.open(AUDIO_CACHE);
            return await c.match(u);
        }
    }
    catch (e) { } return null; }
    async function fetchTimed(u, signal, ms) {
        const ctl = new AbortController();
        const on = () => ctl.abort();
        if (signal) {
            if (signal.aborted)
                ctl.abort();
            else
                signal.addEventListener('abort', on, { once: true });
        }
        const tm = setTimeout(() => ctl.abort(), ms);
        try {
            const r = await fetch(u, { signal: ctl.signal });
            if (!r.ok)
                throw Error('http ' + r.status);
            return await r.arrayBuffer();
        }
        finally {
            clearTimeout(tm);
            if (signal)
                signal.removeEventListener('abort', on);
        }
    }
    async function fetchBytes(urls, signal) {
        let last = null;
        for (let i = 0; i < urls.length; i++) {
            const u = urls[i];
            try {
                const r = await cachedResponse(u);
                if (r)
                    return await r.arrayBuffer();
                try {
                    return await fetchTimed(u, signal, i < urls.length - 1 ? 8000 : 20000);
                }
                catch (e) {
                    if (signal && signal.aborted)
                        throw e;
                    if (i === 0)
                        return await fetchTimed(u, signal, 15000);
                    throw e;
                }
            }
            catch (e) {
                last = e;
                if (signal && signal.aborted)
                    throw e;
            }
        }
        throw last || Error('load');
    }
    function trimInfo(buf) {
        let s = 0, e = buf.length;
        const th = 0.0015, ch = [];
        for (let k = 0; k < buf.numberOfChannels; k++)
            ch.push(buf.getChannelData(k));
        const loud = i => { for (let k = 0; k < ch.length; k++)
            if (Math.abs(ch[k][i]) > th)
                return true; return false; };
        while (s < e && !loud(s))
            s++;
        while (e > s && !loud(e - 1))
            e--;
        const pre = Math.floor(buf.sampleRate * 0.025), post = Math.floor(buf.sampleRate * 0.12);
        s = Math.max(0, s - pre);
        e = Math.min(buf.length, e + post);
        if (e - s < buf.sampleRate * 0.2) {
            s = 0;
            e = buf.length;
        }
        return { s, e };
    }
    async function toMono(buf) {
        const t = trimInfo(buf), n = t.e - t.s, m = new Float32Array(n), nc = buf.numberOfChannels;
        for (let k = 0; k < nc; k++) {
            const d = buf.getChannelData(k);
            for (let i = 0; i < n; i++)
                m[i] += d[t.s + i] / nc;
        }
        if (buf.sampleRate === SR)
            return m;
        const outN = Math.max(1, Math.round(n * SR / buf.sampleRate));
        try {
            const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
            if (OC) {
                const ab = getCtx().createBuffer(1, n, buf.sampleRate);
                ab.copyToChannel ? ab.copyToChannel(m, 0) : ab.getChannelData(0).set(m);
                const oc = new OC(1, outN, SR), src = oc.createBufferSource();
                src.buffer = ab;
                src.connect(oc.destination);
                src.start(0);
                const r = await (oc.startRendering());
                return new Float32Array(r.getChannelData(0));
            }
        }
        catch (e) { }
        const o = new Float32Array(outN), k = buf.sampleRate / SR;
        for (let i = 0; i < outN; i++) {
            const p = i * k, i0 = Math.floor(p), f = p - i0;
            o[i] = (m[i0] || 0) * (1 - f) + (m[Math.min(n - 1, i0 + 1)] || 0) * f;
        }
        return o;
    }
    function wavBlob(i16) {
        const n = i16.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
        const w = (o, s) => { for (let i = 0; i < s.length; i++)
            v.setUint8(o + i, s.charCodeAt(i)); };
        w(0, 'RIFF');
        v.setUint32(4, 36 + n * 2, true);
        w(8, 'WAVE');
        w(12, 'fmt ');
        v.setUint32(16, 16, true);
        v.setUint16(20, 1, true);
        v.setUint16(22, 1, true);
        v.setUint32(24, SR, true);
        v.setUint32(28, SR * 2, true);
        v.setUint16(32, 2, true);
        v.setUint16(34, 16, true);
        w(36, 'data');
        v.setUint32(40, n * 2, true);
        new Int16Array(b, 44, n).set(i16);
        return new Blob([b], { type: 'audio/wav' });
    }
    const CLIPS = new Map();
    function clipPut(k, v) { CLIPS.set(k, v); if (CLIPS.size > 120) {
        CLIPS.delete(CLIPS.keys().next().value);
    } }
    async function loadClip(urls, sig) {
        const key = urls[0];
        if (CLIPS.has(key))
            return CLIPS.get(key);
        const c = getCtx();
        const ab = await fetchBytes(urls, sig);
        const buf = await decode(c, ab);
        const m = await toMono(buf);
        clipPut(key, m);
        return m;
    }
    async function compose(items, o) {
        o = o || {};
        const sig = o.signal;
        const c = getCtx();
        if (!c)
            throw Error('no-webaudio');
        const uniq = [], idx = new Map();
        items.forEach(it => { const k = it.urls[0]; if (!idx.has(k)) {
            idx.set(k, uniq.length);
            uniq.push(it.urls);
        } });
        const clipsU = new Array(uniq.length);
        let next = 0, done = 0, fail = null;
        const worker = async () => {
            while (!fail) {
                const k = next++;
                if (k >= uniq.length)
                    return;
                try {
                    clipsU[k] = await loadClip(uniq[k], sig);
                    done++;
                    if (o.onProgress)
                        o.onProgress(done, uniq.length);
                }
                catch (e) {
                    fail = e;
                }
            }
        };
        await Promise.all(Array.from({ length: Math.min(8, uniq.length) }, worker));
        if (fail)
            throw fail;
        if (sig && sig.aborted)
            throw Error('aborted');
        const clips = items.map(it => clipsU[idx.get(it.urls[0])]);
        const reps = Math.max(1, o.copies || 1);
        const gaps = items.map((it, k) => it.gap === -1 ? clips[k].length : Math.round(((it.gap == null ? 0 : it.gap) / 1000) * SR));
        let total = 0;
        for (let k = 0; k < items.length; k++)
            total += clips[k].length + gaps[k];
        total *= reps;
        if (total > SR * 60 * 14)
            throw Error('too-big');
        const out = new Int16Array(total), segs = [];
        let p = 0;
        const fade = Math.round(SR * 0.008);
        for (let r = 0; r < reps; r++) {
            for (let k = 0; k < items.length; k++) {
                const m = clips[k], st = p;
                for (let i = 0; i < m.length; i++) {
                    let x = m[i];
                    if (i < fade)
                        x *= i / fade;
                    else if (i > m.length - fade)
                        x *= (m.length - i) / fade;
                    x = Math.max(-1, Math.min(1, x));
                    out[p++] = x < 0 ? x * 32768 : x * 32767;
                }
                segs.push({ start: st / SR, end: p / SR, k: k, r: r });
                p += gaps[k];
            }
        }
        const blob = wavBlob(out);
        return { url: URL.createObjectURL(blob), segs, dur: total / SR, revoke() { try {
                URL.revokeObjectURL(this.url);
            }
            catch (e) { } } };
    }
    async function downloadAll(urlsList, o) {
        o = o || {};
        const total = urlsList.length;
        let doneFiles = 0;
        const cache = window.caches ? await caches.open(AUDIO_CACHE) : null;
        for (let k = 0; k < total; k++) {
            if (o.signal && o.signal.aborted)
                throw Error('aborted');
            const urls = urlsList[k];
            let ok = false, lastErr = null;
            for (const u of urls) {
                try {
                    if (cache && await cache.match(u)) {
                        ok = true;
                        break;
                    }
                    const r = await fetch(u, { signal: o.signal });
                    if (!r.ok)
                        throw Error('http ' + r.status);
                    const len = +r.headers.get('content-length') || 0;
                    let got = 0;
                    const chunks = [];
                    if (r.body && r.body.getReader) {
                        const rd = r.body.getReader();
                        for (;;) {
                            const x = await rd.read();
                            if (x.done)
                                break;
                            chunks.push(x.value);
                            got += x.value.length;
                            if (o.onProgress)
                                o.onProgress((doneFiles + (len ? Math.min(1, got / len) : 0.5)) / total, doneFiles, total);
                        }
                    }
                    else {
                        chunks.push(new Uint8Array(await r.arrayBuffer()));
                    }
                    const blob = new Blob(chunks, { type: 'audio/mpeg' });
                    if (cache)
                        await cache.put(u, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } }));
                    ok = true;
                    break;
                }
                catch (e) {
                    lastErr = e;
                    if (o.signal && o.signal.aborted)
                        throw e;
                }
            }
            if (!ok)
                throw lastErr || Error('download');
            doneFiles++;
            if (o.onProgress)
                o.onProgress(doneFiles / total, doneFiles, total);
        }
    }
    async function isCached(urls) { try {
        if (!window.caches)
            return false;
        const c = await caches.open(AUDIO_CACHE);
        for (const u of urls) {
            if (!(await c.match(u)))
                return false;
        }
        return true;
    }
    catch (e) {
        return false;
    } }
    async function playableSrc(urls) {
        try {
            if (window.caches) {
                const c = await caches.open(AUDIO_CACHE);
                for (const u of urls) {
                    const r = await c.match(u);
                    if (r)
                        return URL.createObjectURL(await r.blob());
                }
            }
        }
        catch (e) { }
        return null;
    }
    const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
    let shared = null, primed = false;
    function sharedAudio() { if (!shared) {
        shared = new Audio();
        shared.setAttribute('playsinline', '');
        shared.preload = 'auto';
    } return shared; }
    function prime() {
        if (primed)
            return;
        primed = true;
        try {
            const a = sharedAudio();
            if (a.src && a.src !== SILENT && !a.paused)
                return;
            a.src = SILENT;
            const p = a.play();
            if (p && p.then)
                p.then(() => { if (a.src === SILENT)
                    a.pause(); }).catch(() => { primed = false; });
        }
        catch (e) {
            primed = false;
        }
        try {
            const c = getCtx();
            if (c && c.state === 'suspended')
                c.resume();
        }
        catch (e) { }
    }
    ['touchend', 'pointerup', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, prime, { capture: true, passive: true }));
    function resetShared() { const a = sharedAudio(); a.onended = a.onpause = a.onerror = a.ontimeupdate = a.onplay = null; a.loop = false; try {
        a.pause();
        a.removeAttribute('src');
        a.load();
    }
    catch (e) { } return a; }
    window.V101C = { compose, downloadAll, isCached, playableSrc, getCtx, fetchBytes, audio: sharedAudio, reset: resetShared, prime };
    let state = null;
    function status(t) { const el = document.getElementById('repeatAyahStatus'); if (el)
        el.textContent = t; }
    function setMeta(title, artist) { try {
        if ('mediaSession' in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({ title: title, artist: artist, album: 'مِحْرَابِي — تكرار الآية' });
        }
    }
    catch (e) { } }
    function repeatGap() { let g = 0; try {
        g = parseFloat(localStorage.getItem('muslim-v100-repeat-gap') || '0');
    }
    catch (e) { } return isFinite(g) && g > 0 ? g : 0; }
    window.stopAyahRepeat = function (silent) {
        if (state) {
            state.stopped = true;
            try {
                state.ctl.abort();
            }
            catch (e) { }
            try {
                if (state.el) {
                    resetShared();
                }
            }
            catch (e) { }
            try {
                state.comp && state.comp.revoke();
            }
            catch (e) { }
            state = null;
        }
        try {
            if ('mediaSession' in navigator) {
                navigator.mediaSession.playbackState = 'none';
            }
        }
        catch (e) { }
        if (!silent)
            status('⏹ تم إيقاف التكرار.');
    };
    window.startAyahRepeat = async function () {
        stopAyahRepeat(true);
        try {
            window.v100StopQueue && v100StopQueue();
        }
        catch (e) { }
        try {
            const a = document.getElementById('audio');
            if (a && !a.paused)
                a.pause();
        }
        catch (e) { }
        const surah = +document.getElementById('repeatSurah').value, from = +document.getElementById('repeatFrom').value, to = +document.getElementById('repeatTo').value;
        const rec = RECITERS[+document.getElementById('repeatReciter').value];
        const count = 0;
        const max = AY[surah - 1];
        if (!rec || !(from >= 1) || !(to >= from) || to > max) {
            status('اختر نطاقًا صحيحًا (السورة فيها ' + (max || '—') + ' آية).');
            return;
        }
        try {
            localStorage.setItem('muslim-v101-repeat-last', JSON.stringify({ s: surah, f: from, t: to }));
        }
        catch (e) { }
        const n = to - from + 1;
        if (n > 200) {
            status('الحد الأقصى 200 آية في المرة الواحدة. قلّل النطاق.');
            return;
        }
        const st = state = { stopped: false, ctl: new AbortController() };
        const name = (typeof S !== 'undefined' && S[surah - 1]) || ('سورة ' + surah);
        status('⏳ تجهيز الآيات…');
        const each = Math.max(1, +((document.getElementById('repeatEach') || {}).value) || 1);
        const gs = +((document.getElementById('repeatGapSel') || {}).value);
        const gapV = (gs === -1) ? -1 : (gs > 0 ? gs * 1000 : Math.round(repeatGap() * 1000));
        try {
            localStorage.setItem('muslim-v105-repeat-gap', String(gs || 0));
            localStorage.setItem('muslim-v105-repeat-each', String(each));
        }
        catch (e) { }
        const items = [];
        for (let a = from; a <= to; a++)
            for (let q = 0; q < each; q++)
                items.push({ urls: urlsFor(rec, surah, a), gap: gapV });
        if (n > 40 || n * each > 120) {
            fallbackLoop(st, name, rec, surah, from, to, 0, each, gapV);
            return;
        }
        try {
            let comp = await compose(items, { signal: st.ctl.signal, copies: 1, onProgress: (d, t) => { if (!st.stopped)
                    status(`⏳ تحميل الآيات ${d}/${t}…`); } });
            if (st.stopped) {
                comp.revoke();
                return;
            }
            const one = comp.dur;
            let per;
            if (count > 0) {
                const cap = Math.max(1, Math.floor(300 / one));
                per = 1;
                for (let d = Math.min(count, cap); d >= 1; d--) {
                    if (count % d === 0) {
                        per = d;
                        break;
                    }
                }
            }
            else
                per = Math.max(1, Math.min(20, Math.floor(120 / one)));
            if (per > 1) {
                comp.revoke();
                comp = await compose(items, { signal: st.ctl.signal, copies: per });
                if (st.stopped) {
                    comp.revoke();
                    return;
                }
            }
            st.comp = comp;
            st.per = per;
            st.blobsLeft = count > 0 ? Math.ceil(count / per) : Infinity;
            st.plays = 0;
            const el = resetShared();
            el.src = comp.url;
            st.el = el;
            el.playbackRate = 1;
            el.loop = (count === 0);
            let lastLabel = '';
            el.ontimeupdate = () => { if (st.stopped)
                return; const t = el.currentTime; const sg = comp.segs.find(s => t >= s.start && t < s.end) || comp.segs[comp.segs.length - 1]; const a = from + Math.floor(sg.k / each); const rep = sg.r + 1 + st.plays * per; const lab = `🔁 ${name} — الآية ${a} (${rec[0]})` + (each > 1 ? ` • المرة ${(sg.k % each) + 1} من ${each}` : '') + ` • الدورة ${rep}`; if (lab !== lastLabel) {
                lastLabel = lab;
                status(lab);
                setMeta(`${name} — الآية ${a}`, rec[0]);
            } };
            el.onended = () => {
                if (st.stopped)
                    return;
                st.plays++;
                st.blobsLeft--;
                if (st.blobsLeft > 0) {
                    el.currentTime = 0;
                    el.play().catch(() => { });
                }
                else {
                    status('✅ اكتمل التكرار.');
                    stopAyahRepeat(true);
                }
            };
            el.onerror = () => { if (!st.stopped)
                status('تعذّر تشغيل الملف.'); };
            try {
                if ('mediaSession' in navigator) {
                    navigator.mediaSession.setActionHandler('pause', () => el.pause());
                    navigator.mediaSession.setActionHandler('play', () => el.play());
                    navigator.mediaSession.setActionHandler('stop', () => stopAyahRepeat());
                }
            }
            catch (e) { }
            setMeta(`${name} — الآية ${from}`, rec[0]);
            const p = el.play();
            if (p && p.catch)
                p.catch(e => { status('⚠️ منع المتصفح التشغيل التلقائي — اضغط هنا للتشغيل'); const btn = document.querySelector('#repeatAyah .primary'); st.needTap = true; const once = () => { document.removeEventListener('click', once, true); if (!st.stopped)
                    el.play().then(() => { st.needTap = false; }).catch(() => { }); }; document.addEventListener('click', once, true); });
            el.onpause = () => { if (st.stopped || el.ended || st.userPaused)
                return; if (Date.now() - (window.__v101Hide || 0) < 2500) {
                setTimeout(() => { if (!st.stopped)
                    el.play().catch(() => { }); }, 250);
            } };
        }
        catch (e) {
            if (st.stopped)
                return;
            console.warn('compose repeat failed, fallback', e);
            fallbackLoop(st, name, rec, surah, from, to, 0, each, gapV);
        }
    };
    function fallbackLoop(st, name, rec, surah, from, to, count, each, gapV) {
        const el = resetShared();
        st.el = el;
        each = Math.max(1, each || 1);
        let i = 0, q = 0, round = 1, fails = 0;
        const n = to - from + 1;
        const go = () => {
            if (st.stopped)
                return;
            const a = from + i, urls = urlsFor(rec, surah, a);
            let k = 0;
            const setUrl = () => { el.src = urls[k]; el.load(); };
            el.onerror = () => { if (st.stopped)
                return; if (k < urls.length - 1) {
                k++;
                setUrl();
                return;
            } fails++; if (fails >= Math.max(3, n)) {
                status('❌ تعذّر تحميل الآيات لهذا القارئ. جرّب قارئًا آخر أو تحقق من الاتصال.');
                stopAyahRepeat(true);
                return;
            } status('تعذّر تحميل الآية ' + a + ' — أنتقل للتي بعدها…'); q = 0; i++; if (i >= n) {
                i = 0;
                round++;
            } setTimeout(go, 900); };
            el.oncanplaythrough = () => { el.oncanplaythrough = null; if (st.stopped)
                return; fails = 0; try {
                const na = (q + 1 >= each) ? ((i + 1 >= n) ? 0 : i + 1) : i;
                if (!window.__v105pf)
                    window.__v105pf = new Audio();
                window.__v105pf.preload = 'auto';
                window.__v105pf.src = urlsFor(rec, surah, from + na)[0];
            }
            catch (e) { } el.currentTime = 0; const p = el.play(); if (p && p.catch)
                p.catch(() => status('اضغط «بدء التكرار» للسماح بالتشغيل.')); status(`🔁 ${name} — الآية ${a} (${rec[0]})` + (each > 1 ? ` • المرة ${q + 1} من ${each}` : '') + ` • الدورة ${round}`); setMeta(`${name} — الآية ${a}`, rec[0]); };
            el.onended = () => {
                if (st.stopped)
                    return;
                const wait = gapV === -1 ? Math.round((el.duration || 0) * 1000) : (gapV > 0 ? gapV : 0);
                q++;
                if (q >= each) {
                    q = 0;
                    i++;
                    if (i >= n) {
                        i = 0;
                        round++;
                    }
                }
                if (wait > 0)
                    setTimeout(go, wait);
                else
                    go();
            };
            setUrl();
        };
        go();
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden)
        window.__v101Hide = Date.now(); });
    window.addEventListener('pagehide', () => { window.__v101Hide = Date.now(); });
    window.initRepeatAyah = function () {
        const s = document.getElementById('repeatSurah'), r = document.getElementById('repeatReciter');
        if (!s || !r)
            return;
        if (!s.options.length) {
            const names = (typeof S !== 'undefined' && S) || [];
            s.innerHTML = AY.map((_, i) => `<option value="${i + 1}">${i + 1}. ${E(names[i] || 'سورة ' + (i + 1))}</option>`).join('');
        }
        let rv = 0;
        try {
            rv = Number(localStorage.getItem('muslim-v101-repeat-rec') || 0) || 0;
        }
        catch (e) { }
        r.innerHTML = RECITERS.map((x, i) => `<option value="${i}">${E(rwName(x))}</option>`).join('');
        r.value = String(Math.min(rv, RECITERS.length - 1));
        if (!r.__rw) {
            r.__rw = true;
            r.addEventListener('change', () => { try {
                localStorage.setItem('muslim-v101-repeat-rec', r.value);
            }
            catch (e) { } });
        }
        let sv = 1;
        try {
            sv = Number(localStorage.getItem('quran-m09-repeat-surah') || 1) || 1;
        }
        catch (e) { }
        if (!s.__rw) {
            s.__rw = true;
            s.value = String(sv);
            s.addEventListener('change', window.updateRepeatTo);
            try {
                const L = JSON.parse(localStorage.getItem('muslim-v101-repeat-last') || 'null');
                if (L && L.s) {
                    s.value = String(L.s);
                    window.updateRepeatTo();
                    document.getElementById('repeatFrom').value = L.f;
                    document.getElementById('repeatTo').value = L.t;
                    window.updateRepeatTo();
                }
            }
            catch (e) { }
        }
        const pr = document.getElementById('repeatPresets');
        if (pr && !pr.firstChild)
            pr.innerHTML = PRESETS.map((p, i) => `<button type="button" onclick="v101RepeatPreset(${i})">${p[0]}</button>`).join('');
        const c = document.getElementById('repeatCount');
        if (c && !c.__rw) {
            c.__rw = true;
            let cv = '0';
            try {
                cv = localStorage.getItem('muslim-v101-repeat-count') || '0';
            }
            catch (e) { }
            c.value = cv;
            c.addEventListener('change', () => { try {
                localStorage.setItem('muslim-v101-repeat-count', c.value);
            }
            catch (e) { } });
        }
        try {
            const g = document.getElementById('repeatGapSel');
            if (g && !g.__rw) {
                g.__rw = true;
                g.value = localStorage.getItem('muslim-v105-repeat-gap') || '0';
                const e = document.getElementById('repeatEach');
                if (e && !e.__rw) {
                    e.__rw = true;
                    const v = localStorage.getItem('muslim-v105-repeat-each');
                    if (v && [...e.options].some(o => o.value === v))
                        e.value = v;
                }
            }
        }
        catch (e) { }
        window.updateRepeatTo();
    };
    const PRESETS = [['الفاتحة', 1, 1, 7], ['آية الكرسي', 2, 255, 255], ['خواتيم البقرة', 2, 285, 286], ['الإخلاص', 112, 1, 4], ['الفلق', 113, 1, 5], ['الناس', 114, 1, 6], ['أول الكهف', 18, 1, 10], ['آخر الكهف', 18, 101, 110], ['الملك', 67, 1, 30]];
    window.v101RepeatPreset = function (i) { const p = PRESETS[i]; if (!p)
        return; const s = document.getElementById('repeatSurah'); s.value = String(p[1]); window.updateRepeatTo(); document.getElementById('repeatFrom').value = p[2]; document.getElementById('repeatTo').value = p[3]; window.updateRepeatTo(); status('تم اختيار: ' + p[0] + ' — اضغط «بدء التكرار».'); };
    window.updateRepeatTo = function () {
        const from = document.getElementById('repeatFrom'), to = document.getElementById('repeatTo'), s = document.getElementById('repeatSurah');
        if (!from || !to || !s)
            return;
        const max = AY[(+s.value || 1) - 1] || 1;
        from.max = max;
        to.max = max;
        if (+from.value > max)
            from.value = max;
        if (+to.value > max)
            to.value = max;
        if (+to.value < +from.value)
            to.value = from.value;
        try {
            localStorage.setItem('quran-m09-repeat-surah', String(s.value));
        }
        catch (e) { }
    };
    window.filterRepeatReaders = function () { };
    window.V100_REC = { list: RECITERS, AY: AY, urlsFor: urlsFor };
})();
