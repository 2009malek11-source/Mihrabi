
(function () {
    const ADHKAR_AUDIO_ROOT = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main';
    function hubAudio(z) {
        const p = String(z?.audio || '').trim();
        if (!p)
            return '';
        return p.startsWith('http') ? p : (ADHKAR_AUDIO_ROOT + (p.startsWith('/') ? p : '/audio/' + p));
    }
    window.hubAudio = hubAudio;
    window.toggleHubFavorite = function (i) {
        const rows = window._adhkarHubRows || [];
        const z = rows[Number(i)];
        if (!z)
            return;
        const id = 'hub-' + String(z.category || '') + '-' + String(z.id ?? i) + '-' + String(z.text || '').slice(0, 30);
        const x = readFavStore();
        x.adhkar = Array.isArray(x.adhkar) ? x.adhkar : [];
        if (x.adhkar.some(a => String(a.id) === id))
            favRemove('adhkar', id);
        else
            favAdd('adhkar', { id, kind: 'hub', index: Number(i), text: z.text, count: z.count, source: z._source || z.category, category: z.category, audio: hubAudio(z) });
        renderAdhkarHub(document.getElementById('adhkarHubSearch')?.value || '');
        if (document.getElementById('favorites')?.classList.contains('active'))
            renderFavorites('adhkar');
    };
    window.openFavoriteAdhkar = function (kind, index) {
        if (kind !== 'hub') {
            const z = (ADHKAR[kind] || [])[Number(index)];
            if (z) {
                document.getElementById('adhkarDetailContent').innerHTML = `<div class="detailHero"><h2>🤲 الذكر</h2><div class="detailText">${xSafe(z.text)}</div><p class="mini">${xSafe(z.source || '')}</p></div>`;
                document.getElementById('adhkarDetailModal').style.display = 'grid';
                return;
            }
        }
        show('adhkarHub');
        const start = async () => { try {
            await initAdhkarHub();
            const fav = readFavStore().adhkar.find(a => a.kind === 'hub' && String(a.index) === String(index));
            const q = document.getElementById('adhkarHubSearch');
            if (q) {
                q.value = fav?.text || '';
                renderAdhkarHub('');
            }
        }
        catch (e) {
            console.error(e);
        } };
        start();
    };
    window.renderAdhkarHub = function (filter) {
        const list = document.getElementById('adhkarHubList'), q = (document.getElementById('adhkarHubSearch')?.value || '').trim();
        if (!list || !Array.isArray(V27_ADHKAR_CACHE))
            return;
        let rows = [];
        for (const group of V27_ADHKAR_CACHE) {
            if (filter && group.category !== filter)
                continue;
            for (const z of (group.array || [])) {
                if (!q || MSH(z.text,q) || MSH(group.category,q))
                    rows.push({ ...z, category: group.category });
            }
        }
        if (!filter || filter === 'أدعية مختارة') {
            for (const z of V34_EXTRA_DUAS) {
                if (!q || MSH(z[0],q) || MSH(z[1],q))
                    rows.push({ id: 'extra-' + z[0], text: z[0], category: 'أدعية مختارة', count: 1, _source: z[2] });
            }
        }
        rows = rows.slice(0, 500);
        window._adhkarHubRows = rows;
        const favs = readFavStore().adhkar || [];
        list.innerHTML = rows.length ? rows.map((z, i) => {
            const audio = hubAudio(z);
            const id = 'hub-' + String(z.category || '') + '-' + String(z.id ?? i) + '-' + String(z.text || '').slice(0, 30);
            const active = favs.some(a => String(a.id) === id);
            return `<div class="card v27Result"><b>${v27Escape(z.text)}</b><p class="mini">${v27Escape(z.category)} • ${Number(z.count || 1)} مرات</p><div class="audioRow">${audio ? `<audio controls preload="none" data-adhkar-audio="${v27Escape(audio)}" src="${v27Escape(audio)}"></audio><span class="v27Source">🎙️ تسجيل بشري: حمد الدريهم</span><button class="downloadBtn" type="button" onclick="downloadHubAudio(${i},this)">⬇️ تحميل</button>` : '<span class="mini">لا يوجد تسجيل بشري مطابق لهذا الذكر في المصدر الحالي.</span>'}</div><div class="controls"><button class="favBtn ${active ? 'active' : ''}" type="button" onclick="toggleHubFavorite(${i})">${active ? '★ في المفضلة' : '☆ إضافة للمفضلة'}</button></div><div class="v27Source">المصدر النصي: ${xSafe(z._source || 'حصن المسلم — Adhkar-json')}</div></div>`;
        }).join('') : '<div class="card">لا توجد نتائج.</div>';
    };
    window.downloadHubAudio = async function (i, btn) {
        const z = (window._adhkarHubRows || [])[Number(i)], url = hubAudio(z);
        if (!url || !('caches' in window)) {
            alert('التنزيل غير متاح في هذا المتصفح.');
            return;
        }
        btn.disabled = true;
        btn.textContent = '⏳ جارٍ التحميل';
        try {
            const r = await fetch(url, { mode: 'cors' });
            if (!r.ok)
                throw new Error('audio');
            const cache = await caches.open('muslim-adhkar-audio-v46');
            await cache.put(url, r.clone());
            localStorage.setItem('muslim-adhkar-downloaded:' + url, '1');
            btn.textContent = '✓ تم التحميل';
        }
        catch (e) {
            btn.disabled = false;
            btn.textContent = '⬇️ تحميل';
            alert('تعذر تنزيل التسجيل الآن. تحقق من اتصال الإنترنت وحاول مرة أخرى.');
        }
    };
    const style = document.createElement('style');
    style.textContent = `
    
    
    
    @media(max-width:700px){}
    .v46SettingHint{margin-top:8px;font-size:calc(12px*var(--v105-fs,1));color:var(--muted)}
  `;
    document.head.appendChild(style);
    const tools = [...document.querySelectorAll('.setting')].find(x => x.textContent.includes('🛠️ أدوات إضافية'));
    if (tools && !document.getElementById('v46ResetLocation')) {
        const wrap = document.createElement('div');
        wrap.innerHTML = `<div class="v46SettingHint">خيارات إضافية للجهاز</div><div class="controls" style="margin-top:8px"><button type="button" onclick="localStorage.removeItem('muslimLiveLocation');updateLocationLabels();alert('تم حذف الموقع المحفوظ من هذا الجهاز.')">📍 مسح الموقع المحفوظ</button><button type="button" onclick="location.reload()">🔄 إعادة تشغيل كاملة</button></div>`;
        tools.appendChild(wrap);
    }
})();
