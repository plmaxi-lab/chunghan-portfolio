// The Work / Experience / Principles pages are behind the password on the landing page (index.html).
// No password this visit -> back to the landing, which opens the password modal (#unlock).
// Same session flag as the landing and the case-study reader. Hand-written: scripts/publish-site.mjs does not overwrite it.
(function () {
  var ok = false;
  try { ok = sessionStorage.getItem('auth') === '1'; } catch (e) {}
  if (!ok) { document.documentElement.style.visibility = 'hidden'; location.replace('/#unlock'); }
})();
