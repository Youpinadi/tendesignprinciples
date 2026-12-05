// Ten principles for good design – no dependencies.

/* ─── Theme toggle ─────────────────────────────────────── */

(function () {
    var root = document.documentElement;
    var dark = window.matchMedia('(prefers-color-scheme: dark)');

    function isDark() {
        return root.dataset.theme ? root.dataset.theme === 'dark' : dark.matches;
    }

    var button = document.querySelector('.theme-toggle');
    function sync() { button.setAttribute('aria-pressed', String(isDark())); }

    button.addEventListener('click', function () {
        root.dataset.theme = isDark() ? 'light' : 'dark';
        try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
        sync();
    });
    dark.addEventListener('change', sync);
    sync();
})();

/* ─── Slab headings ────────────────────────────────────────
 * Each heading is split into lines that are each scaled to fill the column,
 * like a typographic poster. Line breaks are chosen so that every line
 * ends up close to a target size for the current width: short words are
 * grouped instead of being blown up, long words get a line of their own.
 */

(function () {
    var headings = document.querySelectorAll('.principles h2, .author h2');
    var canvas = document.createElement('canvas').getContext('2d');
    var REF = 100; // measuring font size, px
    var MAX_RATIO = 1.8; // largest line, relative to the target size

    // Keep the original words, the heading gets rebuilt on every resize.
    headings.forEach(function (h) { h.dataset.words = h.textContent.trim().replace(/\s+/g, ' '); });

    function measure(text, font) {
        canvas.font = font;
        return canvas.measureText(text.toUpperCase()).width;
    }

    // Best split of `words` into lines, by dynamic programming over every possible break.
    function slab(words, width, target, font) {
        var n = words.length;
        var best = [0];
        var from = [];
        for (var j = 1; j <= n; j++) {
            best[j] = Infinity;
            for (var i = 0; i < j; i++) {
                var size = (width / measure(words.slice(i, j).join(' '), font)) * REF;
                var ratio = Math.log(size / target);
                // Lines smaller than the target look weak: they cost four times as much as bigger ones.
                var cost = ratio * ratio * (ratio < 0 ? 4 : 1);
                if (size > target * MAX_RATIO) cost += 10; // a lone short word would get huge
                if (best[i] + cost < best[j]) { best[j] = best[i] + cost; from[j] = i; }
            }
        }
        var lines = [];
        for (var k = n; k > 0; k = from[k]) lines.unshift(words.slice(from[k], k).join(' '));
        return lines;
    }

    function fit() {
        headings.forEach(function (h) {
            var style = getComputedStyle(h);
            var font = REF + 'px ' + style.fontFamily;
            var width = h.clientWidth - 1; // keep a pixel of slack against rounding
            if (width <= 0) return;
            // Target line height: big on wide screens, still a few words per line on phones.
            var target = Math.max(44, Math.min(width * (h.closest('.author') ? 0.12 : 0.16), 150));
            var lines = slab(h.dataset.words.split(' '), width, target, font);

            h.textContent = '';
            lines.forEach(function (line, i) {
                var span = document.createElement('span');
                span.className = 'line';
                span.textContent = line;
                var size = Math.min((width / measure(line, font)) * REF, target * MAX_RATIO);
                span.style.fontSize = size.toFixed(2) + 'px';
                h.appendChild(span);
                // A real space between lines keeps the heading readable for screen readers and copy/paste.
                if (i < lines.length - 1) h.appendChild(document.createTextNode(' '));
            });
            h.classList.add('fitted');
        });
    }

    // Refit when the column width changes (not its height, which fitting itself changes).
    var main = document.querySelector('main');
    var lastWidth = 0;
    var frame = null;
    function schedule() {
        if (main.clientWidth === lastWidth) return;
        lastWidth = main.clientWidth;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(fit);
    }

    // Measure only once the display font is loaded, otherwise the fallback font's widths are used.
    var ready = document.fonts ? document.fonts.load('100px Anton').then(function () { return document.fonts.ready; }) : Promise.resolve();
    ready.then(function () {
        lastWidth = main.clientWidth;
        fit();
        if (window.ResizeObserver) new ResizeObserver(schedule).observe(main);
        else window.addEventListener('resize', schedule);
    });
})();
