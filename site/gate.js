// Password page in front of the portfolio (homepage and Experience / Principles).
// Same password and session flag as the case-study reader, so unlocking here also unlocks the case studies.
// Hand-written, lives in site/ only: scripts/publish-site.mjs does not overwrite it. Load it in <head>.
(function () {
  var PASSWORD = 'ctsaiwork2026';
  var root = document.documentElement;
  try { if (sessionStorage.getItem('auth') === '1') return; } catch (e) {}
  root.classList.add('locked');

  var css = document.createElement('style');
  css.textContent = [
    'html.locked body { overflow: hidden; }',
    'html.locked body > :not(#pwGate) { visibility: hidden; }',
    '#pwGate { position: fixed; inset: 0; z-index: 10000; background: #FAF8F3; display: flex; align-items: center; justify-content: center; padding: 16px; font-family: "Plus Jakarta Sans", system-ui, sans-serif; color: #2A3B47; transition: opacity .3s ease; }',
    '#pwGate.fading { opacity: 0; }',
    '#pwGate .pw-box { background: #fff; border: 1px solid #E8E6E0; border-radius: 20px; padding: 28px; width: 380px; max-width: 100%; text-align: center; overflow: hidden; box-shadow: 0 10px 40px rgba(42,59,71,.08); }',
    '#pwGate .pw-walk { width: 260px; max-width: 80%; margin: 0 auto; }',
    '#pwGate .pw-walk img { width: 100%; display: block; animation: gw-bob .85s ease-in-out infinite; }',
    '#pwGate .pw-walk.off { animation: gw-off .75s ease-in forwards; }',
    '#pwGate .pw-walk.off img { animation: none; }',
    '#pwGate h1 { font-size: 20px; margin: 6px 0 0; letter-spacing: -.02em; }',
    '#pwGate .pw-note { font-size: 13px; color: #6E7A82; margin: 6px 0 0; line-height: 1.5; }',
    '#pwGate form { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }',
    '#pwGate input { width: 100%; box-sizing: border-box; padding: 13px 16px; border: 1.5px solid #CDD1D3; border-radius: 12px; background: #fff; font: inherit; font-size: 15px; color: #2A3B47; outline: none; letter-spacing: .1em; transition: border-color .2s; }',
    '#pwGate input:focus { border-color: #2A3B47; }',
    '#pwGate input.shake { animation: gw-shake .4s ease; }',
    '#pwGate button { width: 100%; padding: 13px; background: #2A3B47; color: #FAF8F3; border: none; border-radius: 12px; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }',
    '#pwGate button:hover { opacity: .88; }',
    '#pwGate button.done, #pwGate button.done:disabled { background: #1E9145; opacity: 1; cursor: default; }',
    '#pwGate .err { font-size: 13px; color: #E05252; min-height: 18px; opacity: 0; transition: opacity .3s; }',
    '#pwGate .err.on { opacity: 1; }',
    '#pwGate a.gate-hello { display: inline-block; background: none; border: 0; padding: 0; border-radius: 0; box-shadow: none; font-size: 13px; font-weight: 700; color: #1E9145; text-decoration: none; margin-top: 12px; }',
    '#pwGate a.gate-hello:hover { text-decoration: underline; }',
    '@media (max-width: 720px) { #pwGate input { font-size: 16px; } }',
    '@keyframes gw-bob { 0%,50%,100% { transform: translateY(0) rotate(0); } 25% { transform: translateY(-8px) rotate(.6deg); } 75% { transform: translateY(-5px) rotate(-.4deg); } }',
    '@keyframes gw-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(6px); } }',
    '@keyframes gw-off { to { transform: translateX(110vw); opacity: .6; } }',
    '@media (prefers-reduced-motion: reduce) { #pwGate .pw-walk img { animation: none; } #pwGate .pw-walk.off { animation: none; opacity: 0; } }'
  ].join('\n');
  document.head.appendChild(css);

  function mount() {
    var g = document.createElement('div');
    g.id = 'pwGate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'pwGateTitle');
    g.innerHTML =
      '<div class="pw-box">' +
        '<div class="pw-walk"><img src="/assets/walking.svg" alt="Chung-Han walking Cha Cha"></div>' +
        '<h1 id="pwGateTitle">Chung-Han Tsai’s portfolio</h1>' +
        '<p class="pw-note">Some project details are under NDA, so the portfolio is behind a password. You’ll find it on Chung-Han’s resume.</p>' +
        '<form autocomplete="on">' +
          '<input type="password" autocomplete="current-password" placeholder="Password" aria-label="Password">' +
          '<div class="err" role="alert"></div>' +
          '<button type="submit">Enter portfolio &rarr;</button>' +
        '</form>' +
        '<a class="gate-hello" href="mailto:plmaxi@gmail.com?subject=Requesting%20Portfolio%20Password&body=Hi%20Chung-Han%2C%0A%0AI%27d%20love%20to%20see%20your%20portfolio.%20Could%20you%20share%20the%20password%3F">No password? Say hello &rarr;</a>' +
      '</div>';
    document.body.appendChild(g);
    var form = g.querySelector('form'), input = g.querySelector('input'), btn = g.querySelector('button'),
        err = g.querySelector('.err'), walk = g.querySelector('.pw-walk'), title = g.querySelector('h1'), note = g.querySelector('.pw-note');
    input.focus();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (input.value.trim() !== PASSWORD) {
        input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake');
        err.textContent = 'Not quite. Try again.'; err.classList.add('on');
        setTimeout(function () { err.classList.remove('on'); }, 1500);
        input.value = ''; input.focus();
        return;
      }
      try { sessionStorage.setItem('auth', '1'); } catch (e2) {}
      btn.disabled = true; input.disabled = true;
      title.textContent = "You're in! 🐾";
      note.textContent = 'Cha Cha is leading the way to the projects.';
      btn.classList.add('done'); btn.textContent = 'Unlocked ✓';
      setTimeout(function () { walk.classList.add('off'); }, 350);
      setTimeout(function () { root.classList.remove('locked'); g.classList.add('fading'); }, 1000);
      setTimeout(function () { g.remove(); dispatchEvent(new Event('resize')); }, 1300);
    });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
