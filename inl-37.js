
(function () {
    function organize() {
        var settings = document.getElementById('settings');
        if (!settings)
            return;
        var grid = settings.querySelector('.settingsGrid');
        if (!grid)
            return;
        var cats = settings.querySelector('.settingsCategories');
        if (!cats) {
            cats = document.createElement('div');
            cats.className = 'settingsCategories';
            grid.parentNode.insertBefore(cats, grid);
        }
        var definitions = [
            ['appearance', '🎨', 'المظهر والواجهة'],
            ['language', '🌐', 'اللغة'],
            ['audio', '🔊', 'الصوت والتلاوات'],
            ['reminders', '🔔', 'التذكيرات والتنبيهات'],
            ['content', '🗂️', 'المحتوى والتفضيلات'],
            ['privacy', '🔐', 'الخصوصية والموقع'],
            ['reading', '📖', 'القراءة'],
            ['downloads', '⬇️', 'التنزيلات والمشاركة'],
            ['access', '♿', 'سهولة الاستخدام'],
            ['device', '🧹', 'بيانات الجهاز'],
            ['about', 'ℹ️', 'عن التطبيق']
        ];
        var map = {};
        definitions.forEach(function (d) {
            var box = cats.querySelector('[data-settings-cat="' + d[0] + '"]');
            if (!box) {
                box = document.createElement('section');
                box.className = 'settingsCategory';
                box.dataset.settingsCat = d[0];
                box.innerHTML = '<div class="settingsCategoryTitle"><span>' + d[1] + '</span><b>' + d[2] + '</b></div><div class="settingsCategoryGrid"></div>';
                cats.appendChild(box);
            }
            map[d[0]] = box.querySelector('.settingsCategoryGrid');
        });
        function text(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
        function catFor(el) {
            var t = text(el);
            if (/اللغا|Language|Français|English/.test(t))
                return 'language';
            if (/الصوت|الأذان/.test(t))
                return 'audio';
            if (/تذكيرات|التنبيهات|الإشعارات/.test(t))
                return 'reminders';
            if (/الخصوصية والموقع/.test(t))
                return 'privacy';
            if (/آخر قراءة|قراءة القرآن/.test(t))
                return 'reading';
            if (/QR|التنزيلات/.test(t))
                return 'downloads';
            if (/حجم الخط|الاهتزاز|سهولة الاستخدام|المظهر|الوضع/.test(t))
                return /سهولة الاستخدام|الاهتزاز|حجم الخط/.test(t) ? 'access' : 'appearance';
            if (/بيانات الجهاز/.test(t))
                return 'device';
            if (/عن التطبيق/.test(t))
                return 'about';
            if (/المناسبات|المفضلة|البحث/.test(t))
                return 'content';
            return 'content';
        }
        Array.from(grid.children).forEach(function (el) {
            if (el.nodeType !== 1)
                return;
            map[catFor(el)].appendChild(el);
        });
        grid.style.display = 'none';
        Array.from(cats.children).forEach(function (cat) {
            var body = cat.querySelector('.settingsCategoryGrid');
            cat.style.display = body && body.children.length ? '' : 'none';
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', function () { setTimeout(organize, 120); setTimeout(organize, 700); });
    else {
        setTimeout(organize, 120);
        setTimeout(organize, 700);
    }
    window.organizeMuslimSettings = organize;
})();
