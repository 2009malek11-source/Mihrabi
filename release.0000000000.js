/* رقم الإصدار واسمه وسجلّه: مصدر واحد يُقرأ منه كل شيء (الإعدادات، «عن مِحْرَابِي»، نافذة «تحديث جديد»، version.json).
 * قاعدة الترقيم: MAJOR.MINOR.PATCH — الأول لتغيير جوهري في الشكل أو البيانات، والثاني لميزة جديدة، والثالث لإصلاح.
 * عند كل إصدار جديد: أضف عنصرًا في أعلى LOG وغيّر CURRENT. */
(function () {
  'use strict';
  var LOG = [
    { v: '1.0.0', name: 'الانطلاقة', date: '2026-12-31', items: [
      'مصحف بصفحاته (مصحف المدينة) وقراءة نصية خفيفة بخط «أميري قرآن»، وروايات متعددة وتقليب واقعي للصفحات.',
      'تفسير الآية عند الضغط عليها (السعدي والميسّر وابن كثير والطبري والقرطبي والبغوي) عبر Quran.com.',
      'مواقيت الصلاة والإقامة والقبلة ومصليات المساجد، وإشعارات تصلك والتطبيق مغلقًا.',
      'القرّاء بالبث المباشر من مصادرهم، والأذكار والأحاديث والأوضاع (نوم، صباح، رقية…) مع ترتيبها وإخفائها كما تشاء.',
      'ورد الختمة مع سؤال تسجيل التقدّم عند إغلاق المصحف، وتذكير بنسخة احتياطية كل أسبوعين.',
      'رئيسية مبسّطة بأربع بطاقات، وإعدادات أساسية ومتقدمة، ومؤشر الاتصال والتخزين.',
      'خصوصية أولًا: بياناتك على جهازك، بلا حساب ولا إعلانات.'
    ] }
  ];
  var CUR = LOG[0];
  function ar(s) { return String(s).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function dt(s) { var p = String(s).split('-'); return p[2] + '‑' + p[1] + '‑' + p[0]; }
  function fill() {
    document.querySelectorAll('[data-rel]').forEach(function (e) {
      var k = e.getAttribute('data-rel');
      e.textContent = k === 'v' ? CUR.v : k === 'name' ? CUR.name : k === 'date' ? dt(CUR.date) : k === 'build' ? (window.__b || '') : k === 'full' ? CUR.v + ' «' + CUR.name + '» — ' + dt(CUR.date) : '';
    });
    var log = document.getElementById('relLog');
    if (log && !log.firstChild) {
      log.innerHTML = LOG.map(function (r) { return '<details><summary><b>' + r.v + '</b> «' + r.name + '» — ' + dt(r.date) + '</summary><ul>' + r.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></details>'; }).join('');
    }
  }
  window.MIHRABI_RELEASE = { version: CUR.v, name: CUR.name, date: CUR.date, log: LOG, fill: fill };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
  setTimeout(fill, 3000);
})();
