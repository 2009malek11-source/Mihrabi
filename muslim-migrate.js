/* الانتقال من موقع «المسلم» القديم إلى «مِحْرَابِي»:
   1) استيراد حزمة بيانات من رابط الانتقال (#mv=...) أو من كود يُلصق يدويًا.
   2) إلغاء اشتراك الإشعارات القديم (مسار /Muslim/) بعد نجاح اشتراك مِحْرَابِي، لمنع الإشعار المزدوج.
   لا يحذف أي شيء من بيانات المستخدم؛ يضيف المفاتيح الناقصة فقط، ولا ينقل أي ملف صوتي (الملفات المنزَّلة تُعاد من مصدرها). */
(function () {
  'use strict';
  var KEY_RE = /^(muslim|quran-m09|mp-)/;
  var SKIP_RE = /adhkar-data|HumanAudio:|adhkar-json|muslim-upd-|muslim-ctl-seen|download|dlreg|-downloaded/i;
  var DONE = 'mv-imported';
  var LSG = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSS = function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  function toast(t) { try { if (typeof window.showToast === 'function') return window.showToast(t); } catch (e) { } try { alert(t); } catch (e) { } }

  function b64uToBytes(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), n = bin.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i); return u;
  }
  async function decode(code) {
    code = String(code || '').trim().replace(/^.*[#?&]mv=/, '').replace(/\s+/g, '');
    var m = /^([01])\.(.+)$/.exec(code); if (!m) throw new Error('bad');
    var bytes = b64uToBytes(m[2]);
    if (m[1] === '1') {
      if (typeof DecompressionStream === 'undefined') throw new Error('nodecomp');
      var ds = new DecompressionStream('gzip'), w = ds.writable.getWriter(); w.write(bytes).catch(function () { }); w.close().catch(function () { });
      bytes = new Uint8Array(await new Response(ds.readable).arrayBuffer());
    }
    var o = JSON.parse(new TextDecoder().decode(bytes));
    if (!o || o.app !== 'almuslim' || !o.data || typeof o.data !== 'object') throw new Error('bad');
    return o;
  }
  function apply(o) {
    var n = 0, d = o.data;
    Object.keys(d).forEach(function (k) {
      if (!KEY_RE.test(k) || SKIP_RE.test(k) || typeof d[k] !== 'string') return;
      if (k === 'muslim-vid') { if (/^[0-9a-f-]{16,64}$/i.test(d[k])) { LSS(k, d[k]); n++; } return; } /* هوية الجهاز: يبقى سجله في مركز الإدارة */
      if (k === 'muslim-stats-off') { if (d[k] === '1') { LSS(k, '1'); } return; } /* لا نفعّل الإحصائيات بدل المستخدم؛ نحفظ رفضه فقط */
      if (LSG(k) == null) { if (LSS(k, d[k])) n++; }
    });
    return n;
  }
  async function importCode(code, silent) {
    try {
      var sig = String(code).length + ':' + String(code).slice(-24);
      if (LSG(DONE) === sig) { if (!silent) toast('هذه البيانات مستوردة من قبل.'); return 0; }
      var o = await decode(code), n = apply(o);
      LSS(DONE, sig);
      toast(n ? 'تم نقل بياناتك من المسلم إلى مِحْرَابِي ✅ (' + n + ' عنصر).' : 'لا توجد عناصر جديدة للنقل.');
      if (n) setTimeout(function () { try { location.replace(location.pathname + location.search); } catch (e) { location.reload(); } }, 1200);
      return n;
    } catch (e) {
      toast(e && e.message === 'nodecomp' ? 'متصفحك لا يدعم فكّ هذا الكود، افتح رابط الانتقال من متصفح أحدث.' : 'الكود غير صالح أو ناقص. انسخه كاملًا من موقع المسلم.');
      return 0;
    }
  }

  function open() {
    var old = document.getElementById('mvBox'); if (old) old.remove();
    var b = document.createElement('div'); b.id = 'mvBox';
    b.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
    b.innerHTML = '<div style="background:var(--card,#fff);color:var(--text,#222);max-width:460px;width:100%;border-radius:16px;padding:18px;direction:rtl;font-family:inherit">' +
      '<h3 style="margin:0 0 8px">استيراد بيانات من موقع المسلم</h3>' +
      '<p style="margin:0 0 10px;font-size:.9em;opacity:.8">افتح الموقع القديم واضغط «انسخ كود الانتقال»، ثم الصقه هنا. يضيف الاستيراد ما ينقصك فقط ولا يحذف شيئًا.</p>' +
      '<textarea id="mvTxt" rows="4" dir="ltr" style="width:100%;box-sizing:border-box;border-radius:10px;padding:8px" placeholder="الصق الكود هنا"></textarea>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button id="mvGo" class="stgBtn" type="button" style="flex:1">استيراد</button><button id="mvX" class="stgBtn" type="button" style="flex:1">إغلاق</button></div></div>';
    document.body.appendChild(b);
    document.getElementById('mvX').onclick = function () { b.remove(); };
    document.getElementById('mvGo').onclick = function () { var t = document.getElementById('mvTxt').value; if (!t.trim()) return; importCode(t).then(function (n) { if (n) b.remove(); }); };
  }

  /* إلغاء اشتراك الإشعارات القديم بعد أن يصبح اشتراك مِحْرَابِي فعّالًا */
  function retireOldPush() {
    try {
      if (!('serviceWorker' in navigator) || !window.v115Push || !window.v115Push.active || !window.v115Push.active()) return;
      if (LSG('mv-push-retired') === '1') return;
      var scope = location.origin + '/Muslim/';
      navigator.serviceWorker.getRegistration(scope).then(function (r) {
        if (!r || r.scope !== scope || !r.pushManager) { LSS('mv-push-retired', '1'); return; }
        return r.pushManager.getSubscription().then(function (s) {
          if (s) return s.unsubscribe();
        }).then(function () { LSS('mv-push-retired', '1'); });
      }).catch(function () { });
    } catch (e) { }
  }

  window.MuslimMigrate = { importCode: importCode, open: open, retireOldPush: retireOldPush };

  function boot() {
    var m = /[#&?]mv=([^&]+)/.exec(location.hash + '&' + location.search.slice(1));
    if (m) {
      var code = decodeURIComponent(m[1]);
      try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]mv=[^&]*/, '')); } catch (e) { }
      importCode(code, true);
    }
    if (/[?&]open=migrate\b/.test(location.search)) setTimeout(open, 600);
    setTimeout(retireOldPush, 15000);
    setTimeout(retireOldPush, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
