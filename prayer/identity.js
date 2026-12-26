/* هوية مِحْرَابِي: ثيمات جاهزة + لون حر + هدوء الحركة + انتقال ناعم للوضع الليلي */
(function () {
  'use strict';
  var K = 'mihrabi-pal', KC = 'mihrabi-pal-custom', KM = 'mihrabi-motion';
  var root = document.documentElement;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
  var PALS = [['default', 'الافتراضي (أخضر)', '#24533C'], ['teal', 'أخضر داكن فيروزي', '#0F5C54'], ['navy', 'كحلي', '#1F3A5F'], ['honey', 'ذهبي عسلي دافئ', '#8F5F12'], ['sand', 'بيج رملي دافئ', '#6F5238']];
  var OK = /^#[0-9a-fA-F]{6}$/;
  function lighten(h) { var n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = .45; function f(c) { return Math.round(c + (255 - c) * m).toString(16).padStart(2, '0'); } return '#' + f(r) + f(g) + f(b); }
  function setCustom(c) {
    root.style.setProperty('--idp', c.p); root.style.setProperty('--idpd', lighten(c.p));
    if (c.a && OK.test(c.a)) { root.style.setProperty('--ida', c.a); root.style.setProperty('--idad', lighten(c.a)); } else { root.style.removeProperty('--ida'); root.style.removeProperty('--idad'); }
  }
  /* يحوّل اللون الأساسي إلى درجة/كثافة تتبعها كل أسطح الواجهة المبنية بـ hsl(var(--ah)) (الهيرو والبطاقات والتنقل) */
  function hueOf(hex) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); if (mx === r) h = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; }
    return { h: h, s: s };
  }
  function surf(hex) {
    if (!hex || !OK.test(hex)) { root.style.removeProperty('--ah'); root.style.removeProperty('--as'); return; }
    var c = hueOf(hex); root.style.setProperty('--ah', c.h.toFixed(1)); root.style.setProperty('--as', Math.max(.25, Math.min(1.7, c.s / .55)).toFixed(3));
  }
  function apply(p) {
    if (p === 'custom') { var c; try { c = JSON.parse(ls(KC) || 'null'); } catch (e) { } if (c && OK.test(c.p)) { setCustom(c); surf(c.p); root.setAttribute('data-pal', 'custom'); return; } p = 'default'; }
    var hit = PALS.filter(function (x) { return x[0] === p; })[0];
    surf(p && p !== 'default' && hit ? hit[2] : '');
    root.setAttribute('data-pal', p || 'default');
  }
  function motion(v) { root.classList.toggle('idCalm', v === 'calm'); }
  function themeMeta() { var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', document.body && document.body.classList.contains('dark') ? '#111614' : '#FAF8F5'); }
  apply(ls(K) || 'default'); motion(ls(KM) || 'normal');
  function watch() {
    if (!document.body) return;
    var was = document.body.classList.contains('dark'), t;
    new MutationObserver(function () {
      var now = document.body.classList.contains('dark'); if (now === was) return; was = now;
      root.classList.add('idFade'); clearTimeout(t); t = setTimeout(function () { root.classList.remove('idFade'); }, 450); themeMeta();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    themeMeta();
  }
  function build(host) {
    var cur = ls(K) || 'default', mo = ls(KM) || 'normal', cc = {}; try { cc = JSON.parse(ls(KC) || '{}') || {}; } catch (e) { }
    host.innerHTML = '<div class="idRow"><div><b>ألوان التطبيق</b><small>الخلفية ثابتة؛ يتغيّر الأساسي واللمسة فقط</small></div><div class="idSw" id="idSw"></div></div>' +
      '<div class="idRow"><div><b>لون حر (hex)</b><small>أدخل لونًا مثل #24533C للأساسي، ولمسة اختيارية</small></div>' +
      '<div class="idHex"><input type="color" id="idCp" value="' + (OK.test(cc.p || '') ? cc.p : '#24533C') + '" aria-label="اللون الأساسي"><input type="text" id="idCpT" maxlength="7" placeholder="#24533C" value="' + (cc.p || '') + '" aria-label="hex الأساسي">' +
      '<input type="color" id="idCa" value="' + (OK.test(cc.a || '') ? cc.a : '#C59B27') + '" aria-label="لون اللمسة"><input type="text" id="idCaT" maxlength="7" placeholder="#C59B27" value="' + (cc.a || '') + '" aria-label="hex اللمسة"><button type="button" class="stgBtn" id="idGo">تطبيق</button></div></div>';
    var sw = host.querySelector('#idSw');
    function paint() { sw.innerHTML = ''; PALS.forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(cur === p[0])); b.innerHTML = '<i style="background:' + p[2] + '"></i>' + p[1]; b.onclick = function () { cur = p[0]; ls(K, cur); apply(cur); paint(); }; sw.appendChild(b); }); }
    paint();
    function sync(a, b) { a.oninput = function () { b.value = a.value.toUpperCase(); b.classList.remove('bad'); }; b.oninput = function () { var v = b.value.trim(); if (v && v[0] !== '#') v = '#' + v; b.classList.toggle('bad', !!b.value && !OK.test(v)); if (OK.test(v)) a.value = v; }; }
    sync(host.querySelector('#idCp'), host.querySelector('#idCpT')); sync(host.querySelector('#idCa'), host.querySelector('#idCaT'));
    host.querySelector('#idGo').onclick = function () {
      var p = host.querySelector('#idCpT').value.trim(), a = host.querySelector('#idCaT').value.trim();
      if (p && p[0] !== '#') p = '#' + p; if (a && a[0] !== '#') a = '#' + a;
      if (!OK.test(p)) { host.querySelector('#idCpT').classList.add('bad'); return; }
      if (a && !OK.test(a)) { host.querySelector('#idCaT').classList.add('bad'); return; }
      ls(KC, JSON.stringify({ p: p, a: a || '' })); cur = 'custom'; ls(K, cur); apply('custom'); paint();
    };
  }
  function mount() { var h = document.getElementById('idPalRow'); if (h && !h.__b) { h.__b = 1; build(h); } }
  document.addEventListener('DOMContentLoaded', function () { watch(); mount(); });
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  window.mihrabiIdentity = { apply: apply, mount: mount };
})();

/* سلاسة فتح الأقسام: رسم محتوى القسم الثقيل يُؤجَّل إلى ما بعد ظهور الصفحة (إطار واحد) بدل أن يحجب أول رسم */
(function () {
  var NAMES = ['renderRuqyah', 'renderKhatmah', 'loadHadith', 'initChildren', 'initModes', 'initManasik', 'renderDaily', 'initAdhkarV27', 'initNearbyMosques', 'initRepeatAyah'];
  function wrap() {
    NAMES.forEach(function (n) {
      var f = window[n]; if (typeof f !== 'function' || f.__defer) return;
      var w = function () { var a = arguments, self = this; requestAnimationFrame(function () { setTimeout(function () { try { f.apply(self, a); } catch (e) { } }, 0); }); };
      w.__defer = 1; window[n] = w;
    });
  }
  if (document.readyState === 'complete') setTimeout(wrap, 400); else window.addEventListener('load', function () { setTimeout(wrap, 400); });
})();
