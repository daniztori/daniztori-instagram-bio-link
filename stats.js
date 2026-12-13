/*
 * Stats for the bio page (2026-12-13). Same rules as the main site (src/components/SiteFx.tsx, src/lib/track.ts):
 * Google Tag Manager `GTM-5PZ6L93R` (it carries GA4 + Clarity), loaded after the first touch/scroll/key or 4 s after
 * the page is loaded, never on the owner's own devices (localStorage `dz-me` = 1, set when the panel was opened).
 * If the container id changes in the panel (پنل ← آمارگیرها), change it here too.
 */
(function () {
    var GTM = 'GTM-5PZ6L93R';
    var started = false;

    try { if (localStorage.getItem('dz-me') === '1') return; } catch (e) {}

    function start() {
        if (started) return;
        started = true;
        ['pointerdown', 'scroll', 'keydown'].forEach(function (n) { removeEventListener(n, start); });
        var dl = (window.dataLayer = window.dataLayer || []);
        dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM;
        document.head.appendChild(s);
    }

    function armed() {
        setTimeout(start, 4000);
        ['pointerdown', 'scroll', 'keydown'].forEach(function (n) {
            addEventListener(n, start, { passive: true, once: true });
        });
    }

    if (document.readyState === 'complete') armed();
    else addEventListener('load', armed, { once: true });

    // Links that leave the page (YouTube, Telegram, the website): same «outbound» event the main site sends.
    document.addEventListener('click', function (e) {
        var a = e.target && e.target.closest ? e.target.closest('a') : null;
        if (!a || !/^https?:/.test(a.getAttribute('href') || '') || a.host === location.host) return;
        if (!started || !window.dataLayer) return;
        window.dataLayer.push({ ecommerce: null });
        window.dataLayer.push({ event: 'outbound', link_url: a.href });
    });
})();
