// Cha Cha chat for the prototype pages (app.html, work-map.html).
// Same answer bank and matcher as the live home page: data/answers.json + js/chacha-match.js. No AI, no cost.
// Any element with id="askBtn" or [data-open-chat] opens it. The panel floats bottom-right (full sheet on phones).
import { answerQuestion } from '/js/chacha-match.js';

const PASSWORD = 'ctsaiwork2026';
const GREETING = "Woof! I'm Cha Cha 🐾, Chung-Han's assistant. I answer from his notes about his work. What would you like to know?";
const TREASURE = "Woof! You found the secret key! 🦴 Cha Cha was guarding the best treasure: all of Chung-Han's projects. Follow Cha Cha's tail, the door is open now!";
// answer-bank case ids -> prototype item keys + titles
const CASES = {
  udo: ['udo', 'Unified Data Observability', 'Pivoting from an unexecutable vision to something that shipped.'],
  onboarding: ['onb', 'Topology-Driven Onboarding', 'Cutting time-to-value from months to minutes with AI-guided setup.'],
  hitl: ['hitl', 'Human-in-the-loop AI', "Building the trust framework behind Splunk's AI."],
  uda: ['uda', 'Unified Data Acquisition', 'Unifying cloud data ingestion into one consistent, scalable portal.'],
  pm: ['pm', 'Process Mining UX', 'Turning a bypassed page into a report that showed value on first load.'],
};

const css = `
.cc { position: fixed; right: 24px; bottom: 24px; width: 380px; height: min(560px, calc(100dvh - 110px)); z-index: 80; display: flex; flex-direction: column;
  background: #fff; border-radius: 22px; box-shadow: 0 18px 50px -12px rgba(42,59,71,.28), 0 2px 8px rgba(42,59,71,.06); padding: 18px;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif; color: #2A3B47; visibility: hidden; opacity: 0; transform: translateY(16px);
  transition: opacity .25s ease, transform .3s ease, visibility 0s linear .3s; }
.cc.open { visibility: visible; opacity: 1; transform: none; transition: opacity .25s ease, transform .3s ease; }
.cc-head { display: flex; gap: 10px; align-items: center; padding-bottom: 12px; border-bottom: 1px solid #EFEBE3; }
.cc-head img { width: 40px; height: 40px; border-radius: 50%; }
.cc-head b { display: block; font-size: 15px; }
.cc-head small { font-size: 11.5px; color: #8A929A; }
.cc-x { margin-left: auto; border: 1.5px solid #E2DDD2; background: #fff; width: 34px; height: 34px; border-radius: 50%; font-size: 14px; color: #2A3B47; cursor: pointer; flex: none; }
.cc-x:hover, .cc-x:focus-visible { background: #2A3B47; color: #fff; border-color: #2A3B47; }
.cc-log { flex: 1; overflow-y: auto; padding: 14px 2px; display: flex; flex-direction: column; gap: 10px; }
.cc-msg { max-width: 86%; font-size: 14px; line-height: 1.55; padding: 10px 14px; border-radius: 16px; white-space: pre-wrap; overflow-wrap: anywhere; }
.cc-msg.bot { background: #F6F3EC; border-bottom-left-radius: 4px; }
.cc-msg.me { background: #2A3B47; color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }
.cc-msg.thinking { color: #8A929A; }
.cc-chips { display: flex; flex-wrap: wrap; gap: 7px; }
.cc-chip { border: 1.5px solid #cfd8cf; background: #fff; border-radius: 30px; padding: 7px 13px; font: 600 12.5px 'Plus Jakarta Sans', system-ui, sans-serif; color: #1E7A3D; cursor: pointer; text-align: left; }
.cc-chip:hover, .cc-chip:focus-visible { border-color: #1E9145; background: #F3FAF5; }
.cc-case { border: 1.5px solid #E2DDD2; border-radius: 12px; padding: 10px 12px; font: 13px 'Plus Jakarta Sans', system-ui, sans-serif; color: #2A3B47; cursor: pointer; background: #fff; max-width: 86%; text-align: left; }
.cc-case:hover, .cc-case:focus-visible { border-color: #2A3B47; }
.cc-case b { display: block; }
.cc-case span { color: #8A929A; font-size: 12px; }
.cc-in { display: flex; gap: 8px; border-top: 1px solid #EFEBE3; padding-top: 12px; }
.cc-in input { flex: 1; min-width: 0; border: 1.5px solid #D8D4CA; border-radius: 12px; padding: 11px 13px; font: 14px 'Plus Jakarta Sans', system-ui, sans-serif; color: #2A3B47; }
.cc-in input:focus { outline: none; border-color: #1E9145; }
.cc-in button { border: none; background: #1E9145; color: #fff; border-radius: 12px; padding: 0 16px; font: 700 14px 'Plus Jakarta Sans', system-ui, sans-serif; cursor: pointer; }
.cc-in button:disabled, .cc-chip:disabled { opacity: .5; cursor: default; }
.cc-disc { font-size: 10.5px; color: #A0A8AE; margin-top: 7px; text-align: center; }
@media (max-width: 719px) { .cc { inset: 0; width: auto; height: auto; border-radius: 0; padding: 16px 16px calc(16px + env(safe-area-inset-bottom)); } }
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
document.body.insertAdjacentHTML('beforeend', `
<section class="cc" id="cc" role="dialog" aria-label="Chat with Cha Cha" aria-hidden="true">
  <div class="cc-head"><img src="/site/img/chacha-head.png" alt=""><div><b>Cha Cha</b><small>Chung-Han's doggy assistant 🐾</small></div>
    <button class="cc-x" id="ccClose" type="button" aria-label="Close chat" title="Close (Esc)">&#x2715;</button></div>
  <div class="cc-log" id="ccLog" aria-live="polite"></div>
  <form class="cc-in" id="ccForm"><input id="ccQ" maxlength="500" autocomplete="off" placeholder="Ask anything about Chung-Han…" aria-label="Your question for Cha Cha"><button type="submit">Send</button></form>
  <p class="cc-disc">Cha Cha answers from notes Chung-Han wrote about his work. For anything important, talk to Chung-Han.</p>
</section>`);

const panel = document.getElementById('cc'), log = document.getElementById('ccLog'), q = document.getElementById('ccQ');
const sendBtn = panel.querySelector('.cc-in button');
const asked = new Set();
let bank = [], starters = [], greeted = false, busy = false, opener = null;
const ready = fetch('/data/answers.json').then((r) => r.json()).then((d) => { bank = d; starters = d.filter((e) => e.starter); }).catch(() => {});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const down = () => { log.scrollTop = log.scrollHeight; };
function add(cls, text, tag = 'div') { const el = document.createElement(tag); el.className = cls; el.textContent = text; log.appendChild(el); down(); return el; }
function setBusy(on) { busy = on; sendBtn.disabled = on; log.querySelectorAll('.cc-chip').forEach((c) => { c.disabled = on; }); }

function chips(list) {
  log.querySelectorAll('.cc-chips').forEach((c) => c.remove());
  if (!list.length) return;
  const wrap = add('cc-chips', '');
  list.forEach((s) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cc-chip'; b.textContent = s.q; b.onclick = () => ask(s.q, s); wrap.append(b); });
  down();
}
const nextChips = (n) => chips(starters.filter((s) => !asked.has(s.q)).slice(0, n));

function caseCard(id) {
  const c = CASES[id]; if (!c) return;
  const b = add('cc-case', '', 'button'); b.type = 'button';
  const t = document.createElement('b'); t.textContent = 'Case study · ' + c[1];
  const s = document.createElement('span'); s.textContent = c[2];
  b.append(t, s);
  b.onclick = () => { close(); if (window.ChaChaOpenCase) window.ChaChaOpenCase(c[0]); else location.href = '/app.html'; };
}

async function say(userText, answer, { caseId = null, suggestions = null } = {}) {
  setBusy(true);
  log.querySelectorAll('.cc-chips').forEach((c) => c.remove());
  add('cc-msg me', userText);
  const t = add('cc-msg bot thinking', 'Cha Cha is typing…');
  await wait(600);
  t.className = 'cc-msg bot'; t.textContent = answer;
  if (caseId) caseCard(caseId);
  setBusy(false);
  if (suggestions) chips(suggestions); else nextChips(3);
}

async function ask(text, starter = null) {
  text = String(text).trim().slice(0, 500);
  if (!text || busy) return;
  if (text === PASSWORD) {           // never echo the password
    setBusy(true);
    log.querySelectorAll('.cc-chips').forEach((c) => c.remove());
    add('cc-msg me', '🔑 ••••••••');
    const t = add('cc-msg bot thinking', 'Cha Cha is sniffing…');
    await wait(700); t.className = 'cc-msg bot'; t.textContent = TREASURE;
    try { sessionStorage.setItem('auth', '1'); } catch (e) {}
    setBusy(false); nextChips(3);
    return;
  }
  await ready;
  if (starter) { asked.add(starter.q); return say(text, starter.a, { caseId: starter.case }); }
  const m = answerQuestion(text, bank);
  if (m.type === 'answer') { asked.add(m.entry.q); return say(text, m.entry.a, { caseId: m.entry.case }); }
  return say(text, m.text, { suggestions: m.suggestions });
}

async function open() {
  if (!panel.classList.contains('open')) { opener = document.activeElement; panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); }
  q.focus({ preventScroll: true });
  if (!greeted) { greeted = true; add('cc-msg bot', GREETING); await ready; nextChips(6); }
}
function close() {
  if (!panel.classList.contains('open')) return;
  panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true');
  if (opener && opener.focus && opener.isConnected) opener.focus();
}

document.getElementById('ccClose').onclick = close;
document.getElementById('ccForm').addEventListener('submit', (e) => { e.preventDefault(); const v = q.value; q.value = ''; ask(v); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('open')) { e.stopPropagation(); close(); } }, true);
document.querySelectorAll('#askBtn, [data-open-chat]').forEach((b) => { b.onclick = (e) => { e.preventDefault(); panel.classList.contains('open') ? close() : open(); }; });
window.ChaChaChat = { open, close };
