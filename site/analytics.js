// Analytics for chunghan.work: Microsoft Clarity (recordings + heatmaps, project zphmm32iqs)
// and Google Analytics 4 (traffic + funnel numbers, G-59FEN57N42).
// Hand-written; scripts/publish-site.mjs adds it to work.html / app.html / reader.html, index.html loads it directly.
// - only on the live domain (not localhost, not Vercel previews)
// - visit once with ?me to stop tracking yourself in this browser (?notme turns it back on)
// - pages call ctTrack(event, tags); it goes to both tools, and does nothing when tracking is off
(function () {
  window.ctTrack = function () {};
  try {
    var q = location.search;
    if (/[?&]notme\b/.test(q)) localStorage.removeItem('ct-me');
    else if (/[?&]me\b/.test(q)) localStorage.setItem('ct-me', '1');
    if (localStorage.getItem('ct-me') === '1') return;
  } catch (e) {}
  if (location.hostname !== 'chunghan.work') return;

  var unlocked = false;
  try { unlocked = sessionStorage.getItem('auth') === '1'; } catch (e) {}

  // Microsoft Clarity
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', 'zphmm32iqs');
  clarity('set', 'unlocked', unlocked ? 'yes' : 'no');

  // Google Analytics 4
  var GA = 'G-59FEN57N42';
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('set', 'user_properties', { unlocked: unlocked ? 'yes' : 'no' });
  gtag('config', GA);

  // event: shown in Clarity (Custom events) and GA (Events); tags: Clarity filters + GA event parameters
  window.ctTrack = function (event, tags) {
    try {
      if (tags) for (var k in tags) clarity('set', k, String(tags[k]));
      if (event) clarity('event', event);
      if (tags && tags.unlocked) gtag('set', 'user_properties', { unlocked: tags.unlocked });
      if (event) gtag('event', event, tags || {});
    } catch (e) {}
  };
})();
