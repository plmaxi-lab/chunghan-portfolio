// Microsoft Clarity (project zphmm32iqs): session recordings + heatmaps for chunghan.work.
// Hand-written; scripts/publish-site.mjs adds it to work.html / app.html / reader.html, index.html loads it directly.
// - only on the live domain (not localhost, not Vercel previews)
// - visit once with ?me to stop tracking yourself in this browser (?notme turns it back on)
// - pages call track(event, tags) through window.ctTrack, which does nothing when Clarity is off
(function () {
  var off = function () {};
  window.ctTrack = off;
  try {
    var q = location.search;
    if (/[?&]notme\b/.test(q)) localStorage.removeItem('ct-me');
    else if (/[?&]me\b/.test(q)) localStorage.setItem('ct-me', '1');
    if (localStorage.getItem('ct-me') === '1') return;
  } catch (e) {}
  if (location.hostname !== 'chunghan.work') return;

  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', 'zphmm32iqs');

  var unlocked = false;
  try { unlocked = sessionStorage.getItem('auth') === '1'; } catch (e) {}
  clarity('set', 'unlocked', unlocked ? 'yes' : 'no');

  // event: a name shown under Clarity's "Smart events / Custom events"; tags: { key: value } filters for recordings
  window.ctTrack = function (event, tags) {
    try {
      if (tags) for (var k in tags) clarity('set', k, String(tags[k]));
      if (event) clarity('event', event);
    } catch (e) {}
  };
})();
