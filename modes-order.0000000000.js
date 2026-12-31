/* الأوضاع: ترتيب البطاقات بالأسهم وإخفاء ما لا تحتاجه، ويُحفظ اختيارك على جهازك */
(function () {
  'use strict';
  var K = 'mh-modes-order';
  function load() { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); return o && typeof o === 'object' ? { order: Array.isArray(o.order) ? o.order : [], hidden: Array.isArray(o.hidden) ? o.hidden : [] } : { order: [], hidden: [] }; } catch (e) { return { order: [], hidden: [] }; } }
  function save(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) { } }
  var css = document.createElement('style');
  css.textContent = '.modesGrid:not(.mEdit) .modeCard.mHid{display:none!important}.modesGrid.mEdit .modeCard.mHid{opacity:.45}.modeCard .mCtl{display:none;gap:6px;margin-top:8px}.modesGrid.mEdit .modeCard .mCtl{display:flex}.modeCard .mCtl button{min-width:38px;min-height:34px;border-radius:10px;border:1px solid var(--line,#ccc);background:var(--card2,rgba(0,0,0,.04));color:inherit;font:inherit;cursor:pointer}#mOrdBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#mOrdBar .mini{flex:1 1 100%;margin:0}';
  document.head.appendChild(css);
  function idOf(card) { var b = card.querySelector('[data-mode]'); return b ? b.getAttribute('data-mode') : ''; }
  function apply(grid) {
    var st = load(), cards = [].slice.call(grid.querySelectorAll('.modeCard'));
    var pos = {}; st.order.forEach(function (id, i) { pos[id] = i; });
    var base = {}; cards.forEach(function (c, i) { base[idOf(c)] = i; });
    cards.sort(function (a, b) { var ia = idOf(a), ib = idOf(b), pa = ia in pos ? pos[ia] : 1e4 + base[ia], pb = ib in pos ? pos[ib] : 1e4 + base[ib]; return pa - pb; });
    cards.forEach(function (c) { grid.appendChild(c); c.classList.toggle('mHid', st.hidden.indexOf(idOf(c)) > -1); var h = c.querySelector('.mCtl [data-m=hide]'); if (h) h.textContent = c.classList.contains('mHid') ? '👁 إظهار' : '🙈 إخفاء'; });
  }
  function persistOrder(grid) { var st = load(); st.order = [].map.call(grid.querySelectorAll('.modeCard'), idOf); save(st); }
  function enhance() {
    var root = document.getElementById('modesRoot'), grid = root && root.querySelector('.modesGrid');
    if (!grid || root.querySelector('#mOrdBar')) return;
    [].forEach.call(grid.querySelectorAll('.modeCard'), function (c) {
      if (c.querySelector('.mCtl')) return;
      var d = document.createElement('div'); d.className = 'mCtl';
      d.innerHTML = '<button type="button" data-m="up" aria-label="تقديم">▲</button><button type="button" data-m="down" aria-label="تأخير">▼</button><button type="button" data-m="hide">🙈 إخفاء</button>';
      (c.querySelector('.mBody') || c).appendChild(d);
    });
    var bar = document.createElement('div'); bar.id = 'mOrdBar'; bar.className = 'card';
    bar.innerHTML = '<button type="button" class="stgBtn" id="mOrdTg">⚙️ ترتيب الأوضاع وإخفاؤها</button><button type="button" class="stgBtn" id="mOrdRs" style="display:none">↩️ الترتيب الأصلي</button><div class="mini" id="mOrdHint" style="display:none">استعمل ▲ ▼ لتحريك البطاقة، و«إخفاء» لإزالتها من القائمة. يمكنك إظهارها لاحقًا من هنا.</div>';
    grid.parentNode.insertBefore(bar, grid);
    bar.querySelector('#mOrdTg').onclick = function () { var on = !grid.classList.contains('mEdit'); grid.classList.toggle('mEdit', on); this.textContent = on ? '✔ تم' : '⚙️ ترتيب الأوضاع وإخفاؤها'; bar.querySelector('#mOrdRs').style.display = on ? '' : 'none'; bar.querySelector('#mOrdHint').style.display = on ? '' : 'none'; };
    bar.querySelector('#mOrdRs').onclick = function () { save({ order: [], hidden: [] }); location.reload(); };
    grid.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.mCtl [data-m]'); if (!b) return;
      var c = b.closest('.modeCard'), a = b.getAttribute('data-m');
      if (a === 'up' && c.previousElementSibling) grid.insertBefore(c, c.previousElementSibling);
      else if (a === 'down' && c.nextElementSibling) grid.insertBefore(c.nextElementSibling, c);
      else if (a === 'hide') { var st = load(), id = idOf(c), i = st.hidden.indexOf(id); if (i > -1) st.hidden.splice(i, 1); else st.hidden.push(id); save(st); }
      persistOrder(grid); apply(grid);
    });
    apply(grid);
  }
  function wrap() {
    if (typeof window.initModes !== 'function' || window.initModes.__ord) return false;
    var o = window.initModes;
    window.initModes = function () { var r = o.apply(this, arguments); try { enhance(); } catch (e) { } return r; };
    window.initModes.__ord = 1; return true;
  }
  var n = 0; (function t() { if (!wrap() && n++ < 40) setTimeout(t, 250); })();
})();
