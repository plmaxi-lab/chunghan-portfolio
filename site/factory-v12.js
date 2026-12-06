// Version H: the Muse "polished wide scene v12" data factory, rebuilt so every part is addressable and animated.
// Source mockup: ~/Downloads/polished-scene-wide-v12.svg (2640 x 520). Story per station follows the Muse briefs (round 23 is current).
// CSS keyframes only, translation first. The whole scene pauses as one when off screen.
import { MAN_ALL, DOG_WALK_1, DOG_WALK_2, DOG_WALK_3, DOG_WALK_4, DOG_SIT, DOG_LIE, CHAR_SRC } from './factory-v12-chars.js';
export const W = 2640, H = 520;
const CREAM = '#FAF6EE', INK = '#23282A', G = '#2F7D46', DG = '#1E5C33', TC = '#D96C3D', FAINT = '#C3C9C3';
// station -> project key, centre x (world px) for scrolling, number badge
export const STATIONS = [
  { id: 's1', gy: 255, key: 'uda', n: '01', cx: 225, zone: [0, 395], b: [318, 262] },
  { id: 's2', gy: 235, key: 'onb', n: '02', cx: 665, zone: [455, 425], b: [668, 100] },
  { id: 's3', gy: 265, key: 'udo', n: '03', cx: 1185, zone: [1015, 335], b: [1120, 124] },
  { id: 's4', gy: 320, key: 'hitl', n: '04', cx: 1462, zone: [1356, 224], b: [1432, 182] },
  { id: 's5', gy: 250, key: 'pm', n: '05', cx: 1826, zone: [1640, 370], b: [1826, 128] },
  { id: 's6', gy: 340, key: 'tff', n: '06', cx: 2150, zone: [2010, 320], b: [2140, 224] },
  { id: 's7', gy: 310, key: 'folio', n: '07', cx: 2455, zone: [2336, 262], b: [2455, 182] },
];
const ZONE_Y = 30, ZONE_H = 440; // each station's badge sits just above its main object (b)

// ---------- keyframe helpers: frames are [seconds, css] so timelines read like a script
const K = (name, dur, frames) => `@keyframes ${name}{${frames.map(([t, css]) => `${(t / dur * 100).toFixed(3)}%{${css}}`).join('')}}`;
const A = (sel, name, dur, extra = '') => `${sel}{animation:${name} ${dur}s ease-in-out infinite ${extra}}`;
const T = (x, y = 0) => `transform:translate(${x}px,${y}px)`;

// finished character art (v3 files, verbatim): one scale k for every pose, each anchored at its drawn bottom-centre (ax, ay)
const place = (box, k, ax, ay) => { const [x, y, w, h] = box; return `translate(${(ax - (x + w / 2) * k).toFixed(2)} ${(ay - (y + h) * k).toFixed(2)}) scale(${k.toFixed(5)})`; };
// the man at 04: wait / hold / down / up share one spot (x 1432), one ground line (the belt, y 410) and one scale
const MAN_CX = 1432, MAN_K = 0.157;                             // round 20 (v16, one face): ONE file holding all four poses, ONE transform
// all four poses share one 600 x 1450 canvas with his feet at y 1430: canvas centre x 300 on MAN_CX, feet on the belt (y 410)
const MAN_FIT = `translate(${(MAN_CX - 300 * MAN_K).toFixed(2)} ${(410 - 1430 * MAN_K).toFixed(2)}) scale(${MAN_K})`;
const PX = (fx, fy) => [+(MAN_CX + (fx - 300) * MAN_K).toFixed(2), +(410 - (1430 - fy) * MAN_K).toFixed(2)];
// the box drawn into each pose (canvas coordinates, measured in the v13 file; v14 shifts hold -6, up -2, down +5 to align the heads, applied below): hold x 212-415 / y 745-890 (waist), up x 208-398 /
// y 685-815 (chest), down x 140-360 / y 875-1050 (knee). The badge sits INSIDE the box's top-right corner (inset 26 canvas units),
// not on the jacket; "up" also hands off from the box's centre
const BADGE = { hold: PX(389 - 6, 771), down: PX(334 + 5, 901), up: PX(372 - 2, 711) };
const UPBOX = PX(303 - 2, 750);

// ---------- Cha Cha (round 9): walks the ground band on a four-frame cycle (v11 walk-1..4, round 22), stops now and then to sit (or, 1 in 3, lie down),
// flips at either end. Pose swaps only happen while she stands still, on one baseline, at one scale.
const DOG_Y = 490, DOG_H = 45, DOG_V = 30, DOG_X0 = 900, DOG_L = 70, DOG_R = 2570;
// round 22-23 (v11 walk/sit), round 18 (lie d3b9cdc4). Per-file scales from the round-18 note, verbatim, so walk, sit and lie all display
// 44 tall: walk 0.08968 (frames ~491 tall), sit 0.11587 (379), lie 0.10055 (the v7 lie scaled 1.10x inside its file: 602 x 427, feet y 620).
const LIE_K = 0.10055;
const DOG_STRIDE = DOG_V / 7, DOG_STEP = DOG_STRIDE / DOG_V;   // one walk frame per 4.3px of travel = 7 fps, on her own travel clock
const SIT_K = 0.11587, DOG_K = 0.08968, DW_K = DOG_K;
// placement: walk frames and sit share one 620 x 640 canvas (feet y 620), centred on her (walk x 309.5, sit x 310.5): she sits where
// she stood. Lying (620 x 640 canvas, feet y 620), her nose stays on the walking nose line (lie nose x 310 + (546 - 272) x 1.1 = 611.4)
const fitK = (k, cx, feet) => `translate(${(-cx * k).toFixed(2)} ${(-feet * k).toFixed(2)}) scale(${k.toFixed(5)})`;
const NOSE = (589 - 309.5) * DW_K;
const walkFit = fitK(DW_K, 309.5, 620), sitFit = fitK(SIT_K, 310.5, 620), lieFit = fitK(LIE_K, 611.4 - NOSE / LIE_K, 620);
const WALKS = [DOG_WALK_1, DOG_WALK_2, DOG_WALK_3, DOG_WALK_4];
function dogTimeline() {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // fixed seed: same "random" walk every load
  let t = 0, x = DOG_X0, dir = 1; const roam = [[0, x]], flips = [[0, 1]], poses = [[0, 'walk']], walks = [];
  for (const [goal, d] of [[DOG_R, 1], [DOG_L, -1], [DOG_X0, 1]]) {
    if (d !== dir) { t += 0.3; roam.push([t, x]); flips.push([t, dir], [t + 0.01, d]); dir = d; t += 0.3; roam.push([t, x]); }
    while (x !== goal) {
      const seg = (8 + rnd() * 7) * DOG_V, nx = Math.abs(goal - x) <= seg + 150 ? goal : x + d * seg;
      const n = Math.max(2, Math.round(Math.abs(nx - x) / DOG_STRIDE)); walks.push([t, n, Math.abs(nx - x) / DOG_V / n]);   // whole steps per leg
      t += Math.abs(nx - x) / DOG_V; x = nx; roam.push([t, x]);
      if (x === goal) break;
      const lie = rnd() < 1 / 3, dur = lie ? 3 + rnd() * 2 : 2 + rnd() * 2;
      poses.push([t, lie ? 'lie' : 'sit']); t += dur; roam.push([t, x]); poses.push([t, 'walk']);
    }
  }
  const D = +t.toFixed(2);
  const op = (name) => { const f = [[0, `opacity:${name === 'walk' ? 1 : 0}`]]; for (let i = 1; i < poses.length; i++) { const [tt, nm] = poses[i], prev = poses[i - 1][1]; f.push([tt, `opacity:${prev === name ? 1 : 0}`], [tt + 0.01, `opacity:${nm === name ? 1 : 0}`]); } f.push([D, `opacity:${name === 'walk' ? 1 : 0}`]); return f; };
  return `${K('fv-roam', D, roam.map(([tt, xx]) => [tt, `transform:translate(${xx.toFixed(1)}px,${DOG_Y}px)`]))}
#dog{animation:fv-roam ${D}s linear infinite}
${K('fv-dflip', D, [...flips.map(([tt, d]) => [tt, `transform:scaleX(${d})`]), [D, 'transform:scaleX(1)']])}
#dog-flip{animation:fv-dflip ${D}s linear infinite}
${['walk', 'sit', 'lie'].map((n) => `${K(`fv-d${n}`, D, op(n))}#dog-${n}{animation:fv-d${n} ${D}s linear infinite}`).join('\n')}
${(() => {   // walk-1 > 2 > 3 > 4 > 1, one frame per step of travel (step-end), the cycle carried across legs
  const ev = WALKS.map(() => []); let g = 0, cur = 0;
  for (const [t0, n, dt] of walks) for (let i = 0; i < n; i++) { const f = g++ % WALKS.length; if (f !== cur) { ev[cur].push([t0 + i * dt, 'opacity:0']); ev[f].push([t0 + i * dt, 'opacity:1']); cur = f; } }
  return ev.map((e, k) => `${K(`fv-dw${k + 1}`, D, [[0, `opacity:${k ? 0 : 1}`], ...e, [D, `opacity:${k === cur ? 1 : 0}`]])}#dog-walk-${k + 1}{animation:fv-dw${k + 1} ${D}s step-end infinite}`).join(''); })()}`;
}
// ---------- motion rules (rounds 10 - 13): one story along the belt, now dense
// 01 pours raw atoms onto the belt; 02's press comes down on each batch and lifts on one finished product (face = the panel's
// profile: pulse, layers, padlock) with a dashed "unknown" circle. 03 stops each product and checks it: "!" goes straight up
// to the branch, otherwise the circle goes. At 04 the man takes it (pose swaps): hold = inspect, down = check, up = X onto
// the branch. 06 sticks a label on each passing product; the labelled product rides on into 07's window.
// A product leaves the press every 24/9 = 2.67s, all on one 24s clock; each product rides one continuous track.
const V = 93;          // belt speed, px/s
const C = 24;          // shared clock for 01 atoms, 02 panel + press, 03, 04, 06, 07
const N = 9, GAP = C / N;
const SC = (k) => `transform:scale(${k})`;
const TT = (x, y) => T(+x.toFixed(2), +y.toFixed(2));
const track = (pts) => pts.map(([t, x, y, o = 1]) => [t, `${TT(x, y)};opacity:${o}`]);
const SPAWN = Array.from({ length: N }, (_, i) => +(i * GAP).toFixed(3));
// what each product is: its face follows the panel profile showing when it is made; outcomes keep 06 busy (two of every three pass)
const FACES = ['pulse', 'pulse', 'layers', 'layers', 'layers', 'lock', 'lock', 'lock', 'pulse'];
const FATE = ['ok', 'ok', 'bang', 'ok', 'ok', 'x', 'ok', 'ok', 'bang'];
const X0 = 668, HX = 1434, XEND = 2400;                          // the press; in front of him; inside 07's window
const BR = -171, BIN = -148;                                     // riding the branch; inside the bin
const SWAP = C - 0.79, RESET = C - 0.75;                         // under the lowered press: back to the start, marks reset
const XS = 1280, tS = (XS - X0) / V, tP = tS + 0.7;              // 03: stop under the scanner, 0.7s check
const tA = tP + (HX - XS) / V;                                   // stops in front of him at 04
const tHOLD = tA + 0.25, tDEC = tHOLD + 1.0;                     // cut to hold, 1s inspection, then down or up
const tOUT = tDEC + 0.4, tUPOFF = tDEC + 0.8;                    // product back on the belt / box leaves his hands (round 19: up pose 0.8s)
const XP = 2140, tPR = tOUT + (XP - HX) / V;                     // 06: stops under the press for a beat
const tG = tPR + 0.25;                                           // the press is down: the label is on, the product is standard
const UPY = +(UPBOX[1] - 398.6).toFixed(2);                      // product offset that puts it where the overhead box is
// round 19: a problem product rides the branch to its end, then hops in one smooth arc over the bin rim (rim top y ~204, so the
// base offset must clear -206) and drops into the opening, fading as it goes in; the bin's front wall covers the rest.
const XBE = 1500, HOP = 0.9;                                     // end of the branch (item centre); hop + drop duration
const binHop = (t1) => Array.from({ length: 19 }, (_, k) => {
  const u = k / 18, tt = t1 + u * HOP;
  const ex = Math.min(1, u / 0.55), x = XBE + (1547 - XBE) * (1 - (1 - ex) ** 2);                 // across, easing out, over by 55%
  const y = u < 0.4 ? BR + (-216 - BR) * (1 - (1 - u / 0.4) ** 2) : -216 + (BIN + 216) * ((u - 0.4) / 0.6) ** 2;   // up, then fall
  const o = u < 0.6 ? 1 : Math.max(0, 1 - (u - 0.6) / 0.4);                                        // fades once inside the rim
  return [tt, x, y, +o.toFixed(2)];
});
const TRACK = {
  ok: [[0, X0, 0], [tS, XS, 0], [tP, XS, 0], [tA, HX, 0], [tOUT, HX, 0], [tPR, XP, 0], [tPR + 1.0, XP, 0], [tPR + 1.0 + (XEND - XP) / V, XEND, 0], [SWAP - 0.01, XEND, 0], [SWAP, X0, 0], [C, X0, 0]],
  x: [[0, X0, 0], [tS, XS, 0], [tP, XS, 0], [tA, HX, 0], [tUPOFF - 0.01, HX, 0], [tUPOFF, UPBOX[0], UPY], [tUPOFF + 0.4, UPBOX[0], BR], ...binHop(tUPOFF + 0.4 + (XBE - UPBOX[0]) / V), [SWAP - 0.01, 1547, BIN, 0], [SWAP, X0, 0], [C, X0, 0]],
  bang: [[0, X0, 0], [tS, XS, 0], [tP, XS, 0], [tP + 0.8, XS, BR], [tP + 0.95, XS, BR], ...binHop(tP + 0.95 + (XBE - XS) / V), [SWAP - 0.01, 1547, BIN, 0], [SWAP, X0, 0], [C, X0, 0]],
};
// visible on the belt except while it is in his hands (the box drawn into the pose is the product then)
const VIS = { ok: [[tHOLD, tOUT]], x: [[tHOLD, tUPOFF]], bang: [] };
const flip = (t, on) => [[0, SC(on ? 1 : 0)], [t, SC(on ? 1 : 0)], [t + 0.15, SC(on ? 0 : 1.2)], [t + 0.25, SC(on ? 0 : 1)], [RESET - 0.01, SC(on ? 0 : 1)], [RESET, SC(on ? 1 : 0)], [C, SC(on ? 1 : 0)]];
// instant on/off over [start, end) intervals in abs time on the 24s clock (wraps), as step keyframes
function onOff(spans, invert = false) {
  const iv = [];
  for (const [a0, b0] of spans) { const a = ((a0 % C) + C) % C, b = a + (b0 - a0); if (b <= C) iv.push([a, b]); else { iv.push([a, C]); iv.push([0, b - C]); } }
  iv.sort((p, q) => p[0] - q[0]);
  const v = (on) => `opacity:${(on !== invert) ? 1 : 0}`, f = [];
  const startsOn = iv.length > 0 && iv[0][0] === 0;   // boolean: an empty span list must stay off
  f.push([0, v(startsOn)]);
  for (const [a, b] of iv) { if (a > 0) f.push([a, v(true)]); if (b < C) f.push([b, v(false)]); }
  f.push([C, v(startsOn)]);
  return f.sort((p, q) => p[0] - q[0]);
}
// the man's pose and the badge over the box in his hands, from every product that reaches him
const AT04 = SPAWN.map((s0, i) => ({ a: s0 + tA, fate: FATE[i] })).filter((p) => p.fate !== 'bang');
const MANSPAN = { hold: AT04.map(({ a }) => [a + 0.25, a + 1.25]), down: AT04.filter((p) => p.fate === 'ok').map(({ a }) => [a + 1.25, a + 1.65]), up: AT04.filter((p) => p.fate === 'x').map(({ a }) => [a + 1.25, a + 2.05]) };   // round 19: up 0.8s
MANSPAN.wait = [...MANSPAN.hold, ...MANSPAN.down, ...MANSPAN.up];   // wait = everything else (inverted)
const BADGESPAN = { 'mb-hold-u': MANSPAN.hold, 'mb-down-ok': MANSPAN.down, 'mb-up-u': [], 'mb-up-x': MANSPAN.up };   // round 19: the X sits on the box for the whole up pose, never on its own
// 06's press: down onto each passing product, a beat, back up; its own label goes onto the product and is reloaded at the top
const AT06 = SPAWN.map((s0, i) => FATE[i] === 'ok' ? s0 + tPR : null).filter((a) => a !== null);
const PRESS6 = (() => { const ev = AT06.map((a) => ((a % C) + C) % C).sort((a, b) => a - b), f = [[0, T(0)]];
  for (const a of ev) f.push([a, T(0)], [a + 0.25, T(0, 40)], [a + 0.7, T(0, 40)], [a + 1.0, T(0)]);
  f.push([C, T(0)]); return f.filter(([t]) => t <= C).sort((p, q) => p[0] - q[0]); })();
const LABEL6 = AT06.map((a) => [a + 0.25, a + 1.0]);   // the head's label is away (on the product) until the head is back up
// round 20: the stamp used to swap several things in one frame (raw -> standard shape, the check mark's corner, the ram's label),
// which read as a fast flicker under the press. Each swap is now a short crossfade / glide; timings are unchanged.
const FADE6 = 0.18;
const softSwap = (on0) => { const a = on0 ? 1 : 0, b = 1 - a, o = (v) => `opacity:${v}`;
  return [[0, o(a)], [tG, o(a)], [tG + FADE6, o(b)], [RESET - 0.01, o(b)], [RESET, o(a)], [C, o(a)]]; };
const LABEL6F = (() => { const o = (v) => `opacity:${v}`, f = [[0, o(1)]];
  for (const [a0, b0] of LABEL6) { const a = ((a0 % C) + C) % C, b = a + (b0 - a0);
    f.push([a, o(1)], [a + 0.06, o(0)], [b, o(0)], [Math.min(C, b + 0.25), o(1)]); }
  f.push([C, o(1)]); return f.filter(([t]) => t <= C).sort((p, q) => p[0] - q[0]); })();
// the press: down on each batch 1.4s before its product leaves, up again just before it rolls
const PRESS = (() => { const f = [[0, T(0)]]; for (const d of [...SPAWN.slice(1), C]) f.push([d - 1.4, T(0)], [d - 0.9, T(0, 38)], [d - 0.6, T(0, 38)], [d - 0.1, T(0)]); f.push([C, T(0)]); return f; })();
// 01 atoms: four per product. Twelve atoms in three phases; each one makes a trip every 8s (three products apart)
const ALEAD = 7.24, APER = 8;
function atomTrack(k) {
  const st = 7.4 - ALEAD + 0.3 * k, stop = 690 - 14 * k;
  return track([[0, 235, -40], [st, 235, -40], [st + 0.4, 235, 0], [st + 0.4 + (stop - 235) / V, stop, 0], [7.4 - 0.71, stop, 0], [7.4 - 0.7, 235, -40], [APER, 235, -40]]);
}
// a product's state at abs time t, for the still frame (reduced motion): position, visibility, marks
const lerpTrack = (pts, t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, x0, y0] = pts[i - 1], [t1, x1, y1] = pts[i], u = t1 > t0 ? (t - t0) / (t1 - t0) : 1; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]; } const l = pts[pts.length - 1]; return [l[1], l[2]]; };
const STILL = 9.5;   // the still frame: product 0 is in his hands
const stillOf = (i) => { const t = ((STILL - SPAWN[i]) % C + C) % C, fate = FATE[i], [x, y] = lerpTrack(TRACK[fate], t);
  return { x, y, vis: !VIS[fate].some(([a, b]) => t >= a && t < b), u: t < tP, ok: fate === 'ok' && t >= tDEC, xx: fate === 'x' && t >= tDEC, bang: fate === 'bang' && t >= tP - 0.05, tag: fate === 'ok' && t >= tG }; };
const manStill = (name) => { const inS = (sp) => sp.some(([a, b]) => { const tt = ((STILL - a) % C + C) % C; return tt < b - a; }); return name === 'wait' ? !inS(MANSPAN.wait) : inS(MANSPAN[name] || BADGESPAN[name]); };

// 02 (24s): three condition profiles. Real-time shows while product 0 is made, audit while product 1, compliance while product 2
const P2 = C;
const W0 = [20.6, 4.6, 12.6], W1 = [4.0, 12.0, 20.0];             // each profile's window (start, end); real-time wraps round
const hold3 = (a, b, c) => [[0, a], [4.0, a], [4.6, b], [12.0, b], [12.6, c], [20.0, c], [20.6, a], [C, a]];
const ARR = [
  // profile 1, real-time: cloud -> edge (with the storage detour) -> ingest -> index
  { k: 0, c: G, d: 'M546 212 H589', h: [589, 212, 1, 0] },
  { k: 0, c: G, d: 'M524 234 C524 268 548 286 589 286', h: [589, 286, 1, 0] },
  { k: 0, c: G, d: 'M628 264 C646 256 646 244 631 237', h: [631, 237, -15, -7] },
  { k: 0, c: G, d: 'M636 212 H679', h: [679, 212, 1, 0] },
  { k: 0, c: G, d: 'M726 212 H769', h: [769, 212, 1, 0] },
  // profile 2, audit: database -> storage -> (batch) transform -> index
  { k: 1, c: INK, d: 'M524 234 C524 268 548 286 589 286', h: [589, 286, 1, 0] },
  { k: 1, c: INK, d: 'M636 286 H680', dot: true },
  { k: 1, c: INK, d: 'M726 286 C760 286 794 276 794 238', h: [794, 238, 0, -1] },
  // profile 3, compliance: log file -> review -> locked archive -> index, retention down to storage
  { k: 2, c: G, d: 'M546 212 H589', h: [589, 212, 1, 0] },
  { k: 2, c: G, d: 'M636 212 H679', h: [679, 212, 1, 0] },
  { k: 2, c: G, d: 'M726 212 H769', h: [769, 212, 1, 0] },
  { k: 2, c: INK, d: 'M704 234 C700 256 672 274 640 282', dot: true },
];
const chev = ([x, y, dx, dy]) => { const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, bx = x - ux * 5, by = y - uy * 5; return ` M${(bx - uy * 3.6).toFixed(1)} ${(by + ux * 3.6).toFixed(1)} L${x} ${y} L${(bx + uy * 3.6).toFixed(1)} ${(by - ux * 3.6).toFixed(1)}`; };
const arrStart = (a, i) => W0[a.k] + 0.15 + 0.25 * ARR.filter((b, j) => b.k === a.k && j < i).length;
const arrFrames = (a, i) => { const s0 = arrStart(a, i), e = W1[a.k] - 0.6, o = (v) => `stroke-dashoffset:${v}`;
  return a.k === 0 ? [[0, o(0)], [e, o(0)], [e + 0.45, o(-1)], [s0 - 0.02, o(-1)], [s0 - 0.01, o(1)], [s0 + 0.45, o(0)], [C, o(0)]]
    : [[0, o(1)], [s0, o(1)], [s0 + 0.45, o(0)], [e, o(0)], [e + 0.45, o(-1)], [C, o(-1)]]; };

const CSS = () => `
#fv .lift{transition:transform .2s ease}
#fv .station{cursor:pointer;outline:none}
#fv .station .badge .disc,#fv .station .badge text{transition:stroke .2s,fill .2s}
#fv .station:hover .lift,#fv .station:focus-visible .lift,#fv .station.hl .lift,#fv .station.sel .lift{transform:translateY(-2px)}
#fv .station:hover .badge .disc,#fv .station:focus-visible .badge .disc,#fv .station.hl .badge .disc,#fv .station.sel .badge .disc{fill:${G};stroke:${G}}
#fv .station:hover .badge text,#fv .station:focus-visible .badge text,#fv .station.hl .badge text,#fv .station.sel .badge text{fill:#FFFFFF}
#fv .station:focus-visible .badge .ring{opacity:1}
#fv .badge .ring{opacity:0;transition:opacity .2s}
#fv .plate{opacity:0;transform:scale(.85);transform-box:fill-box;transform-origin:center;transition:opacity .3s,transform .3s ease}
#fv .station:hover .plate,#fv .station:focus-visible .plate,#fv .station.hl .plate,#fv .station.sel .plate{opacity:1;transform:scale(1)}
#fv .station{transition:opacity .25s}
#fv.paused *{animation-play-state:paused!important}
#fv .pop{transform-box:fill-box;transform-origin:center}
.belt-layer,#bin-front,#s4-person{pointer-events:none}
${dogTimeline()}

/* ---- 01 acquire (6s): dots run the pipes and drop into the funnel; a package leaves the spout and rides into 02's tunnel */
.s1-dot{offset-rotate:0deg}
${['A', 'B', 'C'].map((n, i) => K(`fv-dot${n}`, 6, [[0, 'offset-distance:0%'], [i * 0.5, 'offset-distance:0%'], [i * 0.5 + 2.6, 'offset-distance:100%'], [6, 'offset-distance:100%']])).join('')}
#s1-flow-dots .a{offset-path:path('M36 142 H168 V300 L232 352');animation:fv-dotA 6s ease-in-out infinite}
#s1-flow-dots .b{offset-path:path('M36 207 H218 V300 L236 352');animation:fv-dotB 6s ease-in-out infinite}
#s1-flow-dots .c{offset-path:path('M36 272 H268 V300 L238 352');animation:fv-dotC 6s ease-in-out infinite}
${K('fv-swirl', 6, [[0, 'transform:rotate(0deg)'], [1.6, 'transform:rotate(0deg)'], [2.6, 'transform:rotate(14deg)'], [3.2, 'transform:rotate(0deg)'], [6, 'transform:rotate(0deg)']])}
#s1-swirl{transform-origin:235px 330px;animation:fv-swirl 6s ease-in-out infinite}
${[0, 1, 2, 3].map((k) => K(`fv-atom${k}`, APER, atomTrack(k))).join('')}
${[0, 1, 2].flatMap((j) => [0, 1, 2, 3].map((k) => `#atom${j}${k}{animation:fv-atom${k} ${APER}s linear infinite ${(j * GAP - 7.4).toFixed(3)}s}`)).join(' ')}

/* ---- 02 connect (28s): conditions in, architecture out. The ring slides to the active condition, the coins fill or drain,
   each card's icon slides up to the next profile's, the flow lines draw in, the check badge travels to the card that earns it,
   and the press under the panel assembles each batch of atoms into the product for that profile */
${K('fv-ring2', P2, hold3(T(0), T(112), T(56)))}
#s2-ring{animation:fv-ring2 ${C}s ease-in-out infinite}
${K('fv-strip2', P2, [[0, T(0, 0)], [4.0, T(0, 0)], [4.6, T(0, -44)], [12.0, T(0, -44)], [12.6, T(0, -88)], [20.0, T(0, -88)], [20.6, T(0, -132)], [C, T(0, -132)]])}
#s2-strip-src,#s2-strip-a,#s2-strip-b{animation:fv-strip2 ${C}s ease-in-out infinite}
${K('fv-ok2', P2, hold3(T(0, 0), T(0, 74), T(90, 0)))}
#s2-ok{animation:fv-ok2 ${C}s ease-in-out infinite}
${K('fv-coin2', P2, hold3(T(0, 0), T(0, 19), T(0, 0)))}${K('fv-coin3', P2, hold3(T(0, 0), T(0, 19), T(0, 19)))}
#s2-c2{animation:fv-coin2 ${C}s ease-in-out infinite} #s2-c3{animation:fv-coin3 ${C}s ease-in-out infinite}
${K('fv-cardAB', P2, hold3(`stroke:${INK};stroke-dasharray:60 0`, `stroke:${FAINT};stroke-dasharray:3 4`, `stroke:${INK};stroke-dasharray:60 0`))}
${K('fv-cardT', P2, hold3(`stroke:${FAINT};stroke-dasharray:3 4`, `stroke:${INK};stroke-dasharray:60 0`, `stroke:${FAINT};stroke-dasharray:3 4`))}
${K('fv-dotAB', P2, hold3(`fill:${G}`, `fill:${FAINT}`, `fill:${G}`))}${K('fv-dotT', P2, hold3(`fill:${FAINT}`, `fill:${G}`, `fill:${FAINT}`))}
#s2-a .cf,#s2-b .cf{animation:fv-cardAB ${C}s ease-in-out infinite} #s2-t .cf{animation:fv-cardT ${C}s ease-in-out infinite}
#s2-a .sd,#s2-b .sd{animation:fv-dotAB ${C}s ease-in-out infinite} #s2-t .sd{animation:fv-dotT ${C}s ease-in-out infinite}
${ARR.map((a, i) => K(`fv-fl${i}`, P2, arrFrames(a, i)) + `#s2-fl${i}{stroke-dasharray:1 1;animation:fv-fl${i} ${C}s ease-in-out infinite}`).join('\n')}
${K('fv-press', C, PRESS)}#s2-press{animation:fv-press ${C}s ease-in-out infinite}

/* ---- 03 observe (machine) + 04 approve (human), 24s, a product every 2.67s. Each product stops under the scanner; at the end
   of the 0.7s pause the dashed circle resolves: "!" and straight up, or it simply goes. At 04 the man's pose swaps carry it:
   hold (1s inspection, badge on the box in his hands), down (check) or up (X, then onto the branch) */
${K('fv-ecg', 3, [[0, 'stroke-dashoffset:1'], [3, 'stroke-dashoffset:-1']])}
#s3-ecg{stroke-dasharray:1 1;animation:fv-ecg 3s linear infinite}
${['ok', 'x', 'bang'].map((f) => K(`fv-tr-${f}`, C, track(TRACK[f]))).join('')}
${['ok', 'x'].map((f) => K(`fv-vis-${f}`, C, onOff(VIS[f], true))).join('')}
${K('fv-pu', C, flip(tP, true))}${K('fv-pok', C, flip(tDEC, false))}${K('fv-px', C, flip(tDEC, false))}${K('fv-pb', C, flip(tP - 0.05, false))}${K('fv-ptag', C, flip(tG, false))}${K('fv-raw', C, softSwap(true))}${K('fv-std', C, softSwap(false))}
${SPAWN.map((_, i) => FATE[i] !== 'ok' ? '' : K(`fv-mk${i}`, C, [[0, T(RAW[i][0] / 2 - 17, 26 - RAW[i][1])], [tG, T(RAW[i][0] / 2 - 17, 26 - RAW[i][1])], [tG + FADE6, T(0)], [RESET - 0.01, T(0)], [RESET, T(RAW[i][0] / 2 - 17, 26 - RAW[i][1])], [C, T(RAW[i][0] / 2 - 17, 26 - RAW[i][1])]])).join('')}
${SPAWN.map((s0, i) => { const d = `${(s0 - C).toFixed(3)}s`, f = FATE[i];
  return `#p${i}{animation:fv-tr-${f} ${C}s linear infinite ${d}}` + (f !== 'bang' ? ` #p${i}-v{animation:fv-vis-${f} ${C}s step-end infinite ${d}}` : '') +
    ` #p${i}-u{animation:fv-pu ${C}s ease-in-out infinite ${d}}` + (f === 'ok' ? ` #p${i}-ok{animation:fv-pok ${C}s ease-in-out infinite ${d}} #p${i}-tag{transform-origin:50% 100%;animation:fv-ptag ${C}s ease-in-out infinite ${d}}` : '') +
    (f === 'ok' ? ` #p${i}-raw{animation:fv-raw ${C}s linear infinite ${d}} #p${i}-std{animation:fv-std ${C}s linear infinite ${d}} #p${i}-mk{animation:fv-mk${i} ${C}s linear infinite ${d}}` : '') +
    (f === 'x' ? ` #p${i}-x{animation:fv-px ${C}s ease-in-out infinite ${d}}` : '') + (f === 'bang' ? ` #p${i}-b{animation:fv-pb ${C}s ease-in-out infinite ${d}}` : ''); }).join('\n')}
${['hold', 'down', 'up'].map((n) => `${K(`fv-man-${n}`, C, onOff(MANSPAN[n]))}#man-${n}{animation:fv-man-${n} ${C}s step-end infinite}`).join('\n')}
${['wait', 'hold', 'down', 'up'].map((n) => `#man-${n}{opacity:${manStill(n) ? 1 : 0}}`).join(' ')}
${K('fv-man-wait', C, onOff(MANSPAN.wait, true))}#man-wait{animation:fv-man-wait ${C}s step-end infinite}
${Object.entries(BADGESPAN).map(([id, sp]) => `${K(`fv-${id}`, C, onOff(sp))}#${id}{animation:fv-${id} ${C}s step-end infinite}`).join('\n')}
/* the scanner catches a problem product: the bell shakes and its badge pulses */
${(() => { const rings = SPAWN.filter((_, i) => FATE[i] === 'bang').map((s0) => s0 + tP).sort((a, b) => a - b);
  const bell = [[0, 'transform:rotate(0)']], badge = [[0, SC(1)]];
  for (const r of rings) { bell.push([r - 0.1, 'transform:rotate(0)'], [r + 0.1, 'transform:rotate(14deg)'], [r + 0.3, 'transform:rotate(-12deg)'], [r + 0.5, 'transform:rotate(9deg)'], [r + 0.7, 'transform:rotate(-6deg)'], [r + 0.9, 'transform:rotate(0)']); badge.push([r - 0.1, SC(1)], [r + 0.1, SC(1.35)], [r + 0.3, SC(1)]); }
  bell.push([C, 'transform:rotate(0)']); badge.push([C, SC(1)]);
  return `${K('fv-bell', C, bell)}#s3-bell{transform-origin:1246px 118px;animation:fv-bell ${C}s ease-in-out infinite}
${K('fv-badge', C, badge)}#s3-badge{transform-origin:1258px 119px;animation:fv-badge ${C}s ease-in-out infinite}`; })()}

/* ---- 05 analyze (9s; round 17: one colour until the threshold, red held ~4s, a scanner under the card sweeps the belt and drives
   the card's sweep). A report card that never stops watching. A light sweep keeps crossing A-D and the healthy bars breathe;
   inside that, the B->C bar grows slowly, then faster and faster (ease-in, no jump), green -> amber -> red. When it crosses the
   threshold the bell swells and swings, arcs radiate, a red dot appears, a dashed signal line joins the segment to the bell,
   and the bar pulses with the ringing. Then it resets */
${(() => {   // round 17: green while it grows (ease-in); the instant its bottom edge crosses the threshold (scale 3.1) it is red, held
  const GR = 'fill:#2F7D46', R = 'fill:#C9452E', f = [];
  for (let n = 0; n <= 20; n++) { const t = 3.95 * n / 20, k = 1 + 2.1 * (n / 20) ** 2.4; f.push([t, `transform:scale(1,${k.toFixed(3)});${GR}`]); }
  f.push([3.96, `transform:scale(1,3.12);${R}`], [4.4, `transform:scale(1,3.5);${R}`]);
  f.push(...[0, 1, 2, 3, 4, 5].flatMap((n) => [[4.62 + n * 0.45, `transform:scale(1.07,3.5);${R}`], [4.84 + n * 0.45, `transform:scale(1,3.5);${R}`]]), [8.2, `transform:scale(1,3.5);${R}`], [8.21, `transform:scale(1,3.5);${GR}`], [8.7, `transform:scale(1,1);${GR}`], [9, `transform:scale(1,1);${GR}`]);
  return K('fv-bc', 9, f); })()}
#s5-bc{transform-box:fill-box;transform-origin:50% 0;animation:fv-bc 9s linear infinite}
${K('fv-ab', 2.6, [[0, 'transform:scaleY(1)'], [1.3, 'transform:scaleY(1.14)'], [2.6, 'transform:scaleY(1)']])}${K('fv-cd', 3.4, [[0, 'transform:scaleY(1.1)'], [1.7, 'transform:scaleY(.92)'], [3.4, 'transform:scaleY(1.1)']])}
#s5-ab{transform-box:fill-box;transform-origin:50% 0;animation:fv-ab 2.6s ease-in-out infinite} #s5-cd{transform-box:fill-box;transform-origin:50% 0;animation:fv-cd 3.4s ease-in-out infinite}
${K('fv-scan5', 6, [[0, T(0)], [3, T(250)], [6, T(0)]])}#s5-sweep,#s5-scan{animation:fv-scan5 6s ease-in-out infinite}
${K('fv-bell5', 9, [[0, 'transform:scale(1) rotate(0)'], [3.9, 'transform:scale(1) rotate(0)'], [4.15, 'transform:scale(1.5) rotate(0)'],
  ...[0, 1, 2, 3, 4, 5].flatMap((n) => [[4.37 + n * 0.45, `transform:scale(1.35) rotate(${n % 2 ? -26 : 26}deg)`], [4.6 + n * 0.45, 'transform:scale(1.35) rotate(0)']]), [8.2, 'transform:scale(1) rotate(0)'], [9, 'transform:scale(1) rotate(0)']])}
#s5-bell{transform-origin:1955px 164px;animation:fv-bell5 9s ease-in-out infinite}
${K('fv-arc5', 9, [[0, 'transform:scale(.6);opacity:0'], ...[0, 1, 2, 3, 4].flatMap((n) => [[3.95 + n * 0.6, 'transform:scale(.6);opacity:0'], [3.97 + n * 0.6, 'transform:scale(.7);opacity:1'], [4.5 + n * 0.6, 'transform:scale(1.6);opacity:0']]), [9, 'transform:scale(1.6);opacity:0']])}
#s5-arcs path{transform-box:view-box;transform-origin:1955px 180px;animation:fv-arc5 9s ease-out infinite}
${K('fv-dot5', 9, [[0, SC(0)], [3.95, SC(0)], [4.1, SC(1.3)], [4.25, SC(1)], [8.0, SC(1)], [8.2, SC(0)], [9, SC(0)]])}
#s5-dot{animation:fv-dot5 9s ease-in-out infinite}
${K('fv-sig5', 9, [[0, 'stroke-dashoffset:1'], [3.9, 'stroke-dashoffset:1'], [4.25, 'stroke-dashoffset:0'], [8.0, 'stroke-dashoffset:0'], [8.4, 'stroke-dashoffset:-1'], [9, 'stroke-dashoffset:-1']])}
#s5-sig-m{stroke-dasharray:1 1;animation:fv-sig5 9s ease-in-out infinite}

/* ---- 06 output (round 17): a MASTER MODULE plate (the preset: 3 lines + a checkbox) sits on top of the press; a dashed link runs
   from it down to the ram, so the ram stamps from the module. Products arrive in different raw shapes; each stops 1s under the
   press, the ram comes down on every one, and it leaves as the standard shape with the identical label. No text */
${K('fv-press6', C, PRESS6)}#s6-head{animation:fv-press6 ${C}s ease-in-out infinite}
${K('fv-link6', C, PRESS6.map(([t, c]) => [t, c.includes('40px') ? 'transform:scaleY(2.54)' : 'transform:scaleY(1)']))}#s6-link{transform-box:fill-box;transform-origin:50% 0;animation:fv-link6 ${C}s ease-in-out infinite}
${K('fv-label6', C, LABEL6F)}#s6-hlabel{animation:fv-label6 ${C}s linear infinite}

/* ---- 07 this site: the labelled product rides on into the window at the end of the line (product 0's track); the tiles take turns */
${K('fv-tile', 9, [[0, SC(1)], [0.35, SC(1.08)], [0.7, SC(1)], [9, SC(1)]])}
#s7-tiles .tile{animation:fv-tile 9s ease-in-out infinite}
#s7-t1{transform-origin:2532px 194px} #s7-t2{transform-origin:2532px 264px;animation-delay:-6s!important} #s7-t3{transform-origin:2532px 334px;animation-delay:-3s!important}
${K('fv-type', 1.2, [[0, 'transform:translateY(0)'], [0.3, 'transform:translateY(-2.5px)'], [0.6, 'transform:translateY(0)'], [1.2, 'transform:translateY(0)']])}
#s7-dots circle{animation:fv-type 1.2s ease-in-out infinite} #s7-dots circle:nth-child(2){animation-delay:.2s} #s7-dots circle:nth-child(3){animation-delay:.4s}
${K('fv-play', 1.4, [[0, SC(1)], [0.7, SC(1.18)], [1.4, SC(1)]])}
#s7-play{transform-origin:2527px 264px;animation:fv-play 1.4s ease-in-out infinite}
${K('fv-click', 2, [[0, T(0)], [0.8, T(-3, -3)], [1.0, 'transform:translate(0,0) scale(.88)'], [1.2, T(0)], [2, T(0)]])}
#s7-cursor{transform-origin:2540px 340px;animation:fv-click 2s ease-in-out infinite}
${K('fv-spark', 2, [[0, 'transform:scale(.5) rotate(0)'], [1.0, 'transform:scale(.5) rotate(0)'], [1.25, 'transform:scale(1.3) rotate(30deg)'], [1.7, 'transform:scale(.8) rotate(45deg)'], [2, 'transform:scale(.5) rotate(45deg)']])}
#s7-spark{transform-origin:2552px 324px;animation:fv-spark 2s ease-out infinite}

@media (prefers-reduced-motion: reduce){#fv *{animation:none!important}}
`;

// ---------- line style (round 6): thin ink outlines, white / warm fills, colour only as small accents
const LW = 1.4, DW = 1.1, WARM = '#F3EEE3';
const tick = (x, y, s = 1, w = 1.5) => `<path d="M${x - 4 * s} ${y} l${3 * s} ${3 * s} l${5.5 * s} -${6.5 * s}" fill="none" stroke="${G}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cross = (x, y, r = 4, w = 1.5) => `<path d="M${x - r} ${y - r} l${2 * r} ${2 * r} M${x + r} ${y - r} l-${2 * r} ${2 * r}" stroke="${TC}" stroke-width="${w}" stroke-linecap="round"/>`;
// package marks: "!" = known problem (terracotta disc), "?" = uncertain (white disc, terracotta outline)
const bang = (x, y, id, on = false) => `<g id="${id}" class="pop" style="transform:scale(${on ? 1 : 0})"><circle cx="${x}" cy="${y}" r="6" fill="${TC}" stroke="${CREAM}" stroke-width="1.4"/><path d="M${x} ${y - 3.2}v3.4" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/><circle cx="${x}" cy="${y + 2.6}" r="0.9" fill="#FFFFFF"/></g>`;
const qmark = (x, y, id, on = true) => `<g id="${id}" class="pop" style="transform:scale(${on ? 1 : 0})"><circle cx="${x}" cy="${y}" r="6" fill="#FFFFFF" stroke="${TC}" stroke-width="1.4"/><path d="M${x - 2.1} ${y - 1.9} a2.2 2.2 0 1 1 3.2 1.9 q-1.1 .6 -1.1 1.6" fill="none" stroke="${TC}" stroke-width="1.4" stroke-linecap="round"/><circle cx="${x}" cy="${y + 3.2}" r="0.85" fill="${TC}"/></g>`;
// a package: white box, thin outline, a strip of tape across the top flap
const box = (x, y, s = 32, extra = '') => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s / 8}" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/><path d="M${x + s / 2 - s * 0.09} ${y} v${s * 0.26} M${x + s / 2 + s * 0.09} ${y} v${s * 0.26}" stroke="${INK}" stroke-width="${DW * 0.8}" opacity="0.55"/>${extra}`;
// sliders: the master's knob positions; every copy carries the same two
const K1 = 0.66, K2 = 0.3;
const slider = (x, y, w, k, r, sw, id = '') => `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${INK}" stroke-width="${DW}"/><line x1="${x}" y1="${y}" x2="${x + w * k}" y2="${y}" stroke="${G}" stroke-width="${sw}"/>
  <circle${id ? ` id="${id}"` : ''} cx="${x + w * k}" cy="${y}" r="${r}" fill="#FFFFFF" stroke="${G}" stroke-width="${sw}"/>`;
const copyCard = (style) => `<g class="copy" style="${style}">
  <rect x="2040" y="350" width="60" height="60" rx="6" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
  <line x1="2040" y1="364" x2="2100" y2="364" stroke="${INK}" stroke-width="${DW}"/>
  ${tick(2090, 357.5, 0.75, 1.3)}<path d="M2047 357 h16" stroke="${INK}" stroke-width="${DW}" opacity="0.5" stroke-linecap="round"/>
  ${slider(2048, 379, 44, K1, 2.8, 1.2)}${slider(2048, 396, 44, K2, 2.8, 1.2)}</g>`;
const win = (x, y, w, h, hb = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/><line x1="${x}" y1="${y + hb}" x2="${x + w}" y2="${y + hb}" stroke="${INK}" stroke-width="${LW}"/>
  <g fill="none" stroke="${INK}" stroke-width="${LW}" opacity="0.6">${[0, 1, 2].map((i) => `<circle cx="${x + 13 + i * 11}" cy="${y + hb / 2}" r="2.6"/>`).join('')}</g>`;
const gear = (cx, cy, r) => `<g fill="none" stroke="${INK}" stroke-width="${DW}">${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a); return `<line x1="${(cx + c * r).toFixed(1)}" y1="${(cy + s * r).toFixed(1)}" x2="${(cx + c * (r + 2.4)).toFixed(1)}" y2="${(cy + s * (r + 2.4)).toFixed(1)}" stroke-linecap="round"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF"/><circle cx="${cx}" cy="${cy}" r="${r * 0.4}"/></g>`;
// the finished product (02's output): a small module, 34 x 26, sitting on the belt; its face shows the profile it was made for
const RAW = [[34, 24, 3], [28, 22, 11], [40, 26, 8], [30, 28, 2], [38, 22, 11], [32, 26, 13], [36, 28, 4], [28, 24, 9], [40, 22, 2]];
const prodShape = (w, h, r) => `<rect x="${-w / 2}" y="${410 - h}" width="${w}" height="${h}" rx="${r}" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/><line x1="${-w / 2}" y1="${417 - h}" x2="${w / 2}" y2="${417 - h}" stroke="${INK}" stroke-width="${DW}" opacity="0.45"/>`;
const PROD = `<rect x="-17" y="384" width="34" height="26" rx="5" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/><line x1="-17" y1="391" x2="17" y2="391" stroke="${INK}" stroke-width="${DW}" opacity="0.45"/>`;
const FACE = {
  pulse: `<path d="M-10 401 h5 l2 -5 l3 9 l2 -4 h8" fill="none" stroke="${G}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  layers: `<path d="M-9 396.5 h18 M-9 400.5 h18 M-9 404.5 h18" stroke="${INK}" stroke-width="${DW}" stroke-linecap="round"/><path d="M-9 396.5 h7" stroke="${G}" stroke-width="1.4" stroke-linecap="round"/>`,
  lock: `<path d="M-3 399.5 v-2.6 a3 3 0 0 1 6 0 v2.6" fill="none" stroke="${INK}" stroke-width="1.2"/><rect x="-5" y="399.5" width="10" height="7" rx="1.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>`,
  slider: `<line x1="-10" y1="401" x2="10" y2="401" stroke="${INK}" stroke-width="${DW}"/><line x1="-10" y1="401" x2="${(-10 + 20 * 0.66).toFixed(1)}" y2="401" stroke="${G}" stroke-width="1.4"/><circle cx="${(-10 + 20 * 0.66).toFixed(1)}" cy="401" r="2.6" fill="#FFFFFF" stroke="${G}" stroke-width="1.2"/>`,
};
// 06's output: a small label (a form: three text lines and a checkbox) stuck to the product's top edge
const TAG = `<rect x="-11" y="376" width="22" height="10" rx="1.6" fill="#FFFFFF" stroke="${INK}" stroke-width="${DW}"/><path d="M-8 378.8 h9 M-8 381 h9 M-8 383.2 h6" stroke="${INK}" stroke-width="0.8" stroke-linecap="round"/><rect x="3.6" y="378.6" width="4.6" height="4.6" rx="0.8" fill="none" stroke="${G}" stroke-width="0.9"/>`;
// marks at the product's top-right corner: dashed empty circle = unknown, "!" = machine found a problem, check / X = his call
const MK0 = [15, 385];
const unknown = (id) => `<g id="${id}" class="pop"><circle cx="${MK0[0]}" cy="${MK0[1]}" r="5.5" fill="none" stroke="${INK}" stroke-width="1.1" stroke-dasharray="2 2"/></g>`;
const okBadge = (id) => `<g id="${id}" class="pop" style="transform:scale(0)"><circle cx="${MK0[0]}" cy="${MK0[1]}" r="6" fill="${G}" stroke="${CREAM}" stroke-width="1.4"/><path d="M${MK0[0] - 3} ${MK0[1]} l2 2 l3.8 -4.2" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const xBadge = (id) => `<g id="${id}" class="pop" style="transform:scale(0)"><circle cx="${MK0[0]}" cy="${MK0[1]}" r="6" fill="${TC}" stroke="${CREAM}" stroke-width="1.4"/><path d="M${MK0[0] - 2.4} ${MK0[1] - 2.4} l4.8 4.8 M${MK0[0] + 2.4} ${MK0[1] - 2.4} l-4.8 4.8" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/></g>`;
// 01's raw atoms, each drawn sitting on the belt around x = 0
const ATOMS = [
  `<rect x="-4" y="402" width="8" height="8" rx="1.2" fill="#FFFFFF" stroke="${INK}" stroke-width="${DW}"/>`,
  `<ellipse cx="0" cy="406.4" rx="5.2" ry="3.6" fill="${WARM}" stroke="${INK}" stroke-width="${DW}"/>`,
  `<path d="M-4.5 410 L0.5 400.5 L4.5 410 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${DW}" stroke-linejoin="round"/>`,
  `<path d="M0 400 C2.6 403.4 4 405.2 4 406.6 a4 3.6 0 0 1 -8 0 C-4 405.2 -2.6 403.4 0 400 Z" fill="#FFFFFF" stroke="${G}" stroke-width="${DW}" stroke-linejoin="round"/>`,
];
// a low hood over the belt: packages slide in one side and out the other
const hood = (x0, x1, top) => `<path d="M${x0} 410 V${top + 8} a8 8 0 0 1 8 -8 H${x1 - 8} a8 8 0 0 1 8 8 V410" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
  <path d="M${x0 + 6} ${top + 5} V408 M${x1 - 6} ${top + 5} V408" stroke="${INK}" stroke-width="${DW}" opacity="0.35" stroke-dasharray="4 3"/>`;

// ---------- 02 icons, each drawn around its card's centre (cx, cy)
const I2 = {
  cloud: (cx, cy) => `<path transform="translate(${cx - 31} ${cy - 210})" d="M22 218 a8 8 0 1 1 3-15.4 a9.5 9.5 0 0 1 18 3 a6.6 6.6 0 0 1 -2 12.4 Z"/>`,
  db: (cx, cy) => `<g transform="translate(${cx - 32} ${cy - 142.5})"><ellipse cx="32" cy="133" rx="9" ry="3.6"/><path d="M23 133 v18 q9 4.5 18 0 v-18 M23 142 q9 4.5 18 0"/></g>`,
  file: (cx, cy) => `<g transform="translate(${cx - 33} ${cy - 275})"><path d="M25 264 h10 l6 6 v16 h-16 Z M35 264 v6 h6"/><line x1="28" y1="277" x2="37" y2="277"/><line x1="28" y1="282" x2="35" y2="282"/></g>`,
  chip: (cx, cy) => `<rect x="${cx - 8}" y="${cy - 8}" width="16" height="16" rx="2.5"/><rect x="${cx - 3.5}" y="${cy - 3.5}" width="7" height="7" rx="1"/>
    <path d="M${cx - 4} ${cy - 8} v-3.5 M${cx + 4} ${cy - 8} v-3.5 M${cx - 4} ${cy + 8} v3.5 M${cx + 4} ${cy + 8} v3.5 M${cx - 8} ${cy - 4} h-3.5 M${cx - 8} ${cy + 4} h-3.5 M${cx + 8} ${cy - 4} h3.5 M${cx + 8} ${cy + 4} h3.5" stroke-linecap="round"/>`,
  nodes: (cx, cy) => `<circle cx="${cx - 7}" cy="${cy - 5}" r="3"/><circle cx="${cx + 7}" cy="${cy - 5}" r="3"/><circle cx="${cx}" cy="${cy + 7}" r="3"/>
    <path d="M${cx - 4} ${cy - 5} H${cx + 4} M${cx - 5.4} ${cy - 2.4} L${cx - 1.6} ${cy + 4.4} M${cx + 5.4} ${cy - 2.4} L${cx + 1.6} ${cy + 4.4}"/>`,
  doc: (cx, cy) => `<rect x="${cx - 8}" y="${cy - 10}" width="16" height="20" rx="2.5"/><path d="M${cx - 4.5} ${cy - 5} h9 M${cx - 4.5} ${cy - 1} h6" stroke-linecap="round"/>${tick(cx + 0.5, cy + 4.5, 0.75, 1.4)}`,
  lock: (cx, cy) => `<path d="M${cx - 5} ${cy - 2} v-3.5 a5 5 0 0 1 10 0 v3.5"/><rect x="${cx - 8}" y="${cy - 2}" width="16" height="12" rx="2.5"/><circle cx="${cx}" cy="${cy + 3.6}" r="1.6" fill="${INK}" stroke="none"/>`,
  list: (cx, cy) => `<path d="M${cx - 4} ${cy - 6} h12 M${cx - 4} ${cy} h12 M${cx - 4} ${cy + 6} h8" stroke-linecap="round"/><g fill="${INK}" stroke="none"><circle cx="${cx - 8}" cy="${cy - 6}" r="1.3"/><circle cx="${cx - 8}" cy="${cy}" r="1.3"/><circle cx="${cx - 8}" cy="${cy + 6}" r="1.3"/></g>`,
  cyl: (cx, cy) => `<ellipse cx="${cx}" cy="${cy - 8}" rx="10" ry="3.6"/><path d="M${cx - 10} ${cy - 8} v15 a10 3.6 0 0 0 20 0 v-15 M${cx - 10} ${cy - 0.5} a10 3.6 0 0 0 20 0"/>`,
  xform: (cx, cy) => `<path d="M${cx - 9} ${cy - 4} h15 M${cx + 2.5} ${cy - 7.5} l3.5 3.5 l-3.5 3.5 M${cx + 9} ${cy + 4} h-15 M${cx - 2.5} ${cy + 0.5} l-3.5 3.5 l3.5 3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  none: () => '',
};
// a card: rounded square, one centred icon (or a strip of icons that slides up one card per profile), status dot top right
const card = (id, x, y, icons, faint = false) => {
  const cx = x + 22, cy = y + 22, sw = 1.25;
  const inner = Array.isArray(icons)
    ? `<g clip-path="url(#clip-${id})"><g id="s2-strip-${id.slice(3)}">${icons.map((n, k) => `<g fill="none" stroke="${INK}" stroke-width="${sw}">${I2[n](cx, cy + 44 * k)}</g>`).join('')}</g></g>`
    : `<g fill="none" stroke="${INK}" stroke-width="${sw}">${I2[icons](cx, cy)}</g>`;
  return `<g id="${id}"><clipPath id="clip-${id}"><rect x="${x + 1.5}" y="${y + 1.5}" width="41" height="41" rx="8"/></clipPath>
    <rect class="cf" x="${x}" y="${y}" width="44" height="44" rx="9" fill="#FFFFFF" stroke="${faint ? FAINT : INK}" stroke-width="${LW}" style="stroke-dasharray:${faint ? '3 4' : '60 0'}"/>
    ${inner}<circle class="sd" cx="${x + 38}" cy="${y + 6}" r="2.3" fill="${faint ? FAINT : G}"/></g>`;
};
// a budget coin with a "$": filled green = one level of budget, hollow = unused. The green (and the white $ on it) rises or
// drains through a mask, so the coin face never moves
const dollar = (cx, col) => `<path d="M${cx + 2.7} 144.6 C${cx + 2.1} 143.6 ${cx + 1.1} 143.2 ${cx} 143.2 C${cx - 1.6} 143.2 ${cx - 2.7} 144.1 ${cx - 2.7} 145.4 C${cx - 2.7} 148.3 ${cx + 2.7} 147.5 ${cx + 2.7} 150.5 C${cx + 2.7} 151.9 ${cx + 1.6} 152.8 ${cx} 152.8 C${cx - 1.2} 152.8 ${cx - 2.2} 152.4 ${cx - 2.8} 151.3 M${cx} 141.4 V154.6" fill="none" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/>`;
const coin = (i, cx, id) => `<mask id="m-coin${i}" maskUnits="userSpaceOnUse" x="${cx - 10}" y="137" width="20" height="40"><rect${id ? ` id="${id}"` : ''} x="${cx - 10}" y="139" width="20" height="19" fill="#FFFFFF"/></mask>
  <circle cx="${cx}" cy="148" r="8.5" fill="#FFFFFF"/>${dollar(cx, INK)}
  <g mask="url(#m-coin${i})"><circle cx="${cx}" cy="148" r="8.5" fill="${G}"/>${dollar(cx, '#FFFFFF')}</g>
  <circle cx="${cx}" cy="148" r="8.5" fill="none" stroke="${INK}" stroke-width="${LW}"/>`;

// ---------- station art (only the fixed parts; everything that travels lives in movers() below)
const ART = {
  s1: `
    <g fill="none"><g stroke="${INK}" stroke-width="6.6"><path d="M54 142 H168 V284"/><path d="M54 207 H218 V284"/><path d="M54 272 H268 V284"/></g>
      <g stroke="${CREAM}" stroke-width="4"><path d="M54 142 H168 V284"/><path d="M54 207 H218 V284"/><path d="M54 272 H268 V284"/></g></g>
    <g id="s1-flow-dots" fill="${G}"><circle class="s1-dot a" r="2.4"/><circle class="s1-dot b" r="2.4"/><circle class="s1-dot c" r="2.4"/></g>
    <g stroke="${INK}" stroke-width="${LW}" fill="#FFFFFF">${[120, 185, 250].map((y) => `<rect x="10" y="${y}" width="44" height="44" rx="9"/>`).join('')}</g>
    <g fill="none" stroke="${INK}" stroke-width="${DW}"><ellipse cx="32" cy="133" rx="9" ry="3.6"/><path d="M23 133 v18 q9 4.5 18 0 v-18 M23 142 q9 4.5 18 0"/>
      <path d="M22 218 a8 8 0 1 1 3-15.4 a9.5 9.5 0 0 1 18 3 a6.6 6.6 0 0 1 -2 12.4 Z"/>
      <path d="M25 264 h10 l6 6 v16 h-16 Z M35 264 v6 h6"/><line x1="28" y1="277" x2="37" y2="277"/><line x1="28" y1="282" x2="35" y2="282"/></g>
    <path d="M140 296 H330 L252 372 H218 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
    <path d="M152 304 H318" stroke="${INK}" stroke-width="${DW}" opacity="0.5"/><path d="M206 352 q14 6 30 0" fill="none" stroke="${INK}" stroke-width="${DW}" opacity="0.4"/>
    <g id="s1-swirl" fill="${G}"><circle cx="182" cy="316" r="2.4"/><circle cx="232" cy="326" r="2.4"/><circle cx="272" cy="314" r="2.4"/><circle cx="228" cy="344" r="2.4"/><circle cx="238" cy="360" r="2.4"/></g>
    <rect x="221" y="372" width="28" height="12" rx="2" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>`,
  s2: `
    <g id="s2-press"><rect x="664" y="290" width="8" height="60" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
      <rect x="632" y="344" width="72" height="30" rx="5" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/><line x1="640" y1="367" x2="696" y2="367" stroke="${INK}" stroke-width="${DW}" opacity="0.4"/></g>
    <rect x="476" y="118" width="384" height="218" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
    <g fill="none" stroke="${FAINT}" stroke-width="${LW}"><circle cx="560" cy="148" r="13"/><circle cx="616" cy="148" r="13"/><circle cx="672" cy="148" r="13"/></g>
    <g fill="none" stroke="${INK}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="560" cy="148" r="6.5"/><path d="M560 144 v4 l3 2"/>
      <path d="M616 140 v14 M611 154 h10 M607 143 h18 M607 143 l-3 6 M607 143 l3 6 M625 143 l-3 6 M625 143 l3 6 M603.5 149 h7 a3.5 2.6 0 0 1 -7 0 Z M621.5 149 h7 a3.5 2.6 0 0 1 -7 0 Z"/>
      <path d="M662 148 q10 -8 20 0 q-10 8 -20 0 Z"/><circle cx="672" cy="148" r="2.6"/></g>
    ${coin(1, 742)}${coin(2, 764, 's2-c2')}${coin(3, 786, 's2-c3')}
    <g id="s2-ring"><circle cx="560" cy="148" r="13" fill="none" stroke="${G}" stroke-width="1.8"/><circle cx="560" cy="167" r="2" fill="${G}"/></g>
    <line x1="494" y1="176" x2="842" y2="176" stroke="${INK}" stroke-width="${DW}" opacity="0.18"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <defs>${ARR.map((a, i) => a.dot ? `<mask id="m-fl${i}" maskUnits="userSpaceOnUse" x="470" y="110" width="400" height="230"><path id="s2-fl${i}" pathLength="1" d="${a.d}" stroke="#FFFFFF" stroke-width="6" fill="none" style="stroke-dashoffset:${a.k ? 1 : 0}"/></mask>` : '').join('')}</defs>
      ${ARR.map((a, i) => a.dot
        ? `<path d="${a.d}" stroke="${a.c}" stroke-width="1.5" stroke-dasharray="0.1 4.5" mask="url(#m-fl${i})"/>`
        : `<path id="s2-fl${i}" pathLength="1" d="${a.d}${a.h ? chev(a.h) : ''}" stroke="${a.c}" stroke-width="1.6" style="stroke-dashoffset:${a.k ? 1 : 0}"/>`).join('\n      ')}</g>
    ${card('s2-src', 502, 190, ['cloud', 'db', 'file', 'cloud'])}
    ${card('s2-a', 592, 190, ['chip', 'none', 'doc', 'chip'])}
    ${card('s2-b', 682, 190, ['nodes', 'none', 'lock', 'nodes'])}
    ${card('s2-idx', 772, 190, 'list')}
    ${card('s2-sto', 592, 264, 'cyl')}
    ${card('s2-t', 682, 264, 'xform', true)}
    <g id="s2-ok"><circle cx="637" cy="190" r="7" fill="${G}" stroke="${CREAM}" stroke-width="1.4"/><path d="M633.6 190.2 l2.3 2.3 l4.2 -4.6" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  s3: `
    <line x1="1250" y1="255" x2="1282" y2="300" stroke="${INK}" stroke-width="${DW}" stroke-dasharray="3 5" opacity="0.35"/>
    <rect x="1070" y="148" width="190" height="102" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
    <rect x="1078" y="156" width="174" height="86" rx="7" fill="none" stroke="${INK}" stroke-width="${DW * 0.8}" opacity="0.3"/>
    <path d="M1084 196 h26 l6 -13 l9 26 l6 -13 h30" fill="none" stroke="${G}" stroke-width="1.6" opacity=".2"/>
    <path id="s3-ecg" pathLength="1" d="M1084 196 h26 l6 -13 l9 26 l6 -13 h30" fill="none" stroke="${G}" stroke-width="1.6"/>
    <g fill="${WARM}" stroke="${INK}" stroke-width="${DW}"><rect x="1180" y="196" width="13" height="30" rx="1.5"/><rect x="1201" y="186" width="13" height="40" rx="1.5"/><rect x="1222" y="206" width="13" height="20" rx="1.5"/></g>
    <line x1="1174" y1="226" x2="1242" y2="226" stroke="${INK}" stroke-width="${DW}"/>
    <circle cx="1100" cy="232" r="3.2" fill="${G}"/><g fill="none" stroke="${INK}" stroke-width="${DW}"><circle cx="1124" cy="232" r="3.2"/><circle cx="1148" cy="232" r="3.2"/></g>
    <g id="s3-bell"><path d="M1246 118 a12 12 0 0 1 12 12 c0 9 3.5 11 3.5 11 h-31 s3.5 -2 3.5 -11 a12 12 0 0 1 12 -12 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
      <path d="M1240 128 q2 -4 6 -5" fill="none" stroke="${INK}" stroke-width="${DW}" opacity="0.5"/><circle cx="1246" cy="145" r="2.6" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/></g>
    <g id="s3-badge"><circle cx="1258" cy="119" r="7" fill="${TC}" stroke="${CREAM}" stroke-width="1.5"/><path d="M1258 115.2v4.3" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round"/><circle cx="1258" cy="122.3" r="1" fill="#FFFFFF"/></g>
    <g id="s3-scanner"><g stroke="${INK}" stroke-width="${LW}"><line x1="1252" y1="247" x2="1252" y2="308"/><line x1="1308" y1="247" x2="1308" y2="308"/></g>
      <rect x="1228" y="308" width="104" height="13" rx="6.5" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
      <g fill="${G}"><circle cx="1264" cy="314.5" r="1.9"/><circle cx="1280" cy="314.5" r="1.9"/><circle cx="1296" cy="314.5" r="1.9"/></g></g>
    <g id="s3-cone"><path d="M1242 321 L1210 410 M1318 321 L1350 410" stroke="${G}" stroke-width="${DW}" stroke-dasharray="3 4" opacity="0.6"/></g>`,
  s4: '',
  s5: `
    <g id="s5-scan"><line x1="1700" y1="346" x2="1700" y2="352" stroke="${INK}" stroke-width="${LW}"/>
      <path d="M1680 364 L1662 410 M1720 364 L1738 410" stroke="${G}" stroke-width="${DW}" stroke-dasharray="3 4" opacity="0.6"/>
      <rect x="1672" y="352" width="56" height="12" rx="6" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
      <g fill="${G}"><circle cx="1688" cy="358" r="1.8"/><circle cx="1700" cy="358" r="1.8"/><circle cx="1712" cy="358" r="1.8"/></g></g>
    <rect x="1668" y="146" width="316" height="200" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
    <line x1="1700" y1="194" x2="1928" y2="194" stroke="${INK}" stroke-width="${LW}"/>
    <line x1="1684" y1="274" x2="1968" y2="274" stroke="${TC}" stroke-width="${DW}" stroke-dasharray="4 4" opacity="0.8"/>
    <clipPath id="clip-s5card"><rect x="1676" y="154" width="300" height="184" rx="8"/></clipPath>
    <g clip-path="url(#clip-s5card)"><rect id="s5-sweep" x="1683" y="154" width="34" height="184" rx="14" fill="${G}" opacity="0.08"/></g>
    <g fill="${G}"><rect id="s5-ab" x="1712" y="212" width="52" height="22" rx="3"/><rect id="s5-bc" x="1788" y="212" width="52" height="20" rx="3"/><rect id="s5-cd" x="1864" y="212" width="52" height="18" rx="3"/></g>
    <defs><mask id="m-sig5" maskUnits="userSpaceOnUse" x="1780" y="150" width="200" height="120"><path id="s5-sig-m" pathLength="1" d="M1840 222 C1886 222 1918 200 1940 182" stroke="#FFFFFF" stroke-width="6" fill="none" style="stroke-dashoffset:1"/></mask></defs>
    <path d="M1840 222 C1886 222 1918 200 1940 182" fill="none" stroke="#C9452E" stroke-width="1.4" stroke-dasharray="3 3.5" mask="url(#m-sig5)"/>
    <g font-size="10" font-weight="700" fill="${INK}" text-anchor="middle">${['A', 'B', 'C', 'D'].map((l, n) => `<circle cx="${1700 + 76 * n}" cy="194" r="10" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/><text x="${1700 + 76 * n}" y="197.6">${l}</text>`).join('')}</g>
    <g id="s5-arcs" fill="none" stroke="#C9452E" stroke-width="1.4" stroke-linecap="round"><path d="M1936 170 a22 22 0 0 0 0 22" style="opacity:0"/><path d="M1974 170 a22 22 0 0 1 0 22" style="opacity:0"/></g>
    <g id="s5-bell"><path d="M1955 164 a11 11 0 0 1 11 11 c0 8 3.2 10 3.2 10 h-28.4 s3.2 -2 3.2 -10 a11 11 0 0 1 11 -11 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
      <circle cx="1955" cy="188.6" r="2.4" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/></g>
    <g id="s5-dot" class="pop" style="transform:scale(0)"><circle cx="1965" cy="166" r="4.2" fill="#C9452E" stroke="#FFFFFF" stroke-width="1.2"/></g>`,
  s6: `
    <line id="s6-link" x1="2153" y1="292" x2="2153" y2="318" stroke="${G}" stroke-width="${DW}" stroke-dasharray="3 3"/>
    <g id="s6-head"><rect x="2137" y="282" width="6" height="44" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
      <rect x="2114" y="318" width="52" height="22" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/><line x1="2120" y1="325" x2="2160" y2="325" stroke="${INK}" stroke-width="${DW}" opacity="0.4"/>
      <g id="s6-hlabel"><g transform="translate(${XP} -40) translate(0 410) scale(.88) translate(0 -410)">${TAG}</g></g></g>
    <g fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"><rect x="2098" y="280" width="84" height="12" rx="3"/></g>
    <g id="s6-module"><line x1="2126" y1="274" x2="2126" y2="280" stroke="${INK}" stroke-width="${LW}"/><line x1="2154" y1="274" x2="2154" y2="280" stroke="${INK}" stroke-width="${LW}"/>
      <rect x="2116" y="246" width="48" height="28" rx="4" fill="#FFFFFF" stroke="${G}" stroke-width="${LW * 1.3}"/>
      <path d="M2123 254 h20 M2123 260 h20 M2123 266 h13" stroke="${INK}" stroke-width="${LW}" stroke-linecap="round"/>
      <rect x="2148" y="254" width="9" height="9" rx="1.6" fill="none" stroke="${G}" stroke-width="${LW}"/></g>`,
  s7: `
    <g stroke="${INK}" stroke-width="${DW}" stroke-dasharray="3 4" opacity="0.45"><line x1="2412" y1="300" x2="2394" y2="254"/><line x1="2455" y1="300" x2="2455" y2="254"/><line x1="2498" y1="300" x2="2518" y2="254"/></g>
    <g fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"><rect x="2396" y="436" width="6" height="54"/><rect x="2508" y="436" width="6" height="54"/></g>
    ${win(2380, 300, 150, 136, 24)}
    <g transform="translate(2455 380) scale(1.25) translate(-2406 -272)">
    <g id="s7-mini" stroke="${INK}" fill="none" stroke-width="${(LW / 1.25).toFixed(3)}">
      <path d="M2354 252 h22 l-7.5 11 h-7 Z" fill="#FFFFFF"/><line x1="2365" y1="263" x2="2365" y2="272"/>
      <line x1="2354" y1="284" x2="2458" y2="284"/><line x1="2354" y1="292" x2="2458" y2="292"/>
      <g fill="#FFFFFF">${[2366, 2390, 2414, 2438].map((x) => `<circle cx="${x}" cy="288" r="1.8"/>`).join('')}</g>
      <rect x="2361" y="274" width="9" height="9" rx="1.8" fill="#FFFFFF" stroke="${G}"/>
      <rect x="2390" y="274" width="9" height="9" rx="1.8" fill="#FFFFFF"/>
      <rect x="2418" y="274" width="9" height="9" rx="1.8" fill="#FFFFFF"/></g>
    </g>
    <rect x="2482" y="303" width="40" height="18" rx="9" fill="#FFFFFF" stroke="${TC}" stroke-width="${LW}"/>
    <text x="2502" y="316" font-size="11" font-weight="700" fill="${TC}" text-anchor="middle">AI</text>
    <g id="s7-tiles">
      <g transform="translate(241 63.2) scale(.85)"><g class="tile" id="s7-t1"><rect x="2500" y="168" width="64" height="52" rx="10" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
        <path d="M2512 182 h40 a4 4 0 0 1 4 4 v16 a4 4 0 0 1 -4 4 h-22 l-9 8 v-8 h-9 a4 4 0 0 1 -4 -4 v-16 a4 4 0 0 1 4 -4 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${DW}"/>
        <line x1="2532" y1="182" x2="2532" y2="177" stroke="${INK}" stroke-width="${DW}"/><circle cx="2532" cy="175.5" r="1.8" fill="${G}"/>
        <g id="s7-dots" fill="${INK}"><circle cx="2522" cy="194" r="1.6"/><circle cx="2532" cy="194" r="1.6"/><circle cx="2542" cy="194" r="1.6"/></g></g></g>
      <g transform="translate(303.5 3.7) scale(.85)"><g class="tile" id="s7-t2"><rect x="2500" y="238" width="64" height="52" rx="10" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
        <rect x="2510" y="250" width="34" height="28" rx="5" fill="none" stroke="${INK}" stroke-width="${DW}"/><path id="s7-play" d="M2522 257.5 l10 6.5 l-10 6.5 Z" fill="none" stroke="${G}" stroke-width="${LW}" stroke-linejoin="round"/>
        <path d="M2550 254 a13 13 0 0 1 0 20 M2555 250 a19 19 0 0 1 0 28" fill="none" stroke="${INK}" stroke-width="${DW}" stroke-linecap="round" opacity="0.6"/></g></g>
      <g transform="translate(366 -55.8) scale(.85)"><g class="tile" id="s7-t3"><rect x="2500" y="308" width="64" height="52" rx="10" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
        <rect x="2510" y="318" width="34" height="26" rx="4" fill="none" stroke="${INK}" stroke-width="${DW}"/><line x1="2510" y1="326" x2="2544" y2="326" stroke="${INK}" stroke-width="${DW}"/>
        <g fill="none" stroke="${INK}" stroke-width="0.9" opacity="0.6"><circle cx="2516" cy="322" r="1.5"/><circle cx="2522" cy="322" r="1.5"/></g>
        <path id="s7-cursor" d="M2536 334 l11 11 l-4.2 1 l2.8 5.6 l-2.8 1.4 l-2.8 -5.6 l-4.2 2.4 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${DW}" stroke-linejoin="round"/>
        <path id="s7-spark" d="M2552 318 l1.6 4.4 l4.4 1.6 l-4.4 1.6 l-1.6 4.4 l-1.6 -4.4 l-4.4 -1.6 l4.4 -1.6 Z" fill="none" stroke="${G}" stroke-width="${DW}" stroke-linejoin="round"/></g></g>
    </g>`,
};

// ---------- everything that travels. Drawn under the stations, so atoms hide in the funnel and under the press, copies hide
// and products drop into the bin behind its front or ride into 07's window.
// a product on the belt: scaled to 0.88 about its bottom edge so it matches the box drawn into the man's poses
const prodEl = (i) => { const f = FATE[i], st = stillOf(i), sc = (on) => `style="transform:scale(${on ? 1 : 0})"`;
  const [rw, rh, rr] = RAW[i], std = f === 'ok' && st.tag, mk = std ? [0, 0] : [rw / 2 - 17, 26 - rh];
  return `<g id="p${i}" style="${TT(st.x, st.y)}"><g id="p${i}-v" style="opacity:${st.vis ? 1 : 0}"><g transform="translate(0 410) scale(.88) translate(0 -410)"><g id="p${i}-raw" style="opacity:${std ? 0 : 1}">${prodShape(rw, rh, rr)}</g>${f === 'ok' ? `<g id="p${i}-std" style="opacity:${std ? 1 : 0}">${PROD}</g>` : ''}<g class="pop">${FACE[FACES[i]]}</g>
    ${f === 'ok' ? `<g id="p${i}-tag" class="pop" ${sc(st.tag)}>${TAG}</g>` : ''}
    <g id="p${i}-mk" style="${T(mk[0], mk[1])}"><g id="p${i}-u" class="pop" ${sc(st.u)}><circle cx="${MK0[0]}" cy="${MK0[1]}" r="5.5" fill="none" stroke="${INK}" stroke-width="1.1" stroke-dasharray="2 2"/></g>
    ${f === 'ok' ? okBadge(`p${i}-ok`).replace('style="transform:scale(0)"', sc(st.ok)) : ''}${f === 'x' ? xBadge(`p${i}-x`).replace('style="transform:scale(0)"', sc(st.xx)) : ''}${f === 'bang' ? bang(MK0[0], MK0[1], `p${i}-b`, st.bang) : ''}</g></g></g></g>`; };
function movers() {
  return `
<g id="movers">
  ${[0, 1, 2].map((j) => ATOMS.map((a, k) => `<g id="atom${j}${k}" style="${j === 0 ? T(300 + 34 * k) : T(235, -40)}">${a}</g>`).join('')).join('')}
  ${SPAWN.map((_, i) => prodEl(i)).join('\n  ')}
</g>`;
}

// the man (v3 files, verbatim): four poses stacked at one spot; only one shows at a time (instant cuts). The product's badge
// rides over the box drawn into the hold / down / up pose.
const badgeAt = ([x, y], inner) => `<g transform="translate(${(x - MK0[0] * 0.88).toFixed(2)} ${(y - (410 + (MK0[1] - 410) * 0.88)).toFixed(2)}) translate(0 410) scale(.88) translate(0 -410)">${inner}</g>`;
const man = () => `<g id="s4-person"><g data-src="${CHAR_SRC.MAN_ALL}" transform="${MAN_FIT}">${MAN_ALL}</g>
  <g id="mb-hold-u" style="opacity:${manStill('mb-hold-u') ? 1 : 0}">${badgeAt(BADGE.hold, `<circle cx="${MK0[0]}" cy="${MK0[1]}" r="5.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.1" stroke-dasharray="2 2"/>`)}</g>
  <g id="mb-down-ok" style="opacity:0">${badgeAt(BADGE.down, okBadge('mbd').replace('style="transform:scale(0)"', ''))}</g>
  <g id="mb-up-u" style="opacity:0">${badgeAt(BADGE.up, `<circle cx="${MK0[0]}" cy="${MK0[1]}" r="5.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.1" stroke-dasharray="2 2"/>`)}</g>
  <g id="mb-up-x" style="opacity:0">${badgeAt(BADGE.up, xBadge('mbx').replace('style="transform:scale(0)"', ''))}</g></g>`;

function scene() {
  const rollers = Array.from({ length: 15 }, (_, i) => `<circle cx="${290 + i * 140}" cy="423" r="4.2"/>`).join('');
  const branchRollers = Array.from({ length: 12 }, (_, i) => `<circle cx="${1250 + i * 24}" cy="243" r="2.2"/>`).join('');
  const station = (s) => {
    const [zx, zw] = s.zone, [bx, by] = s.b;
    return `<g class="station" id="${s.id}" data-key="${s.key}" tabindex="0" role="button" aria-label="Station ${s.n}">
    <ellipse class="plate" cx="${s.cx}" cy="${s.gy}" rx="${Math.max(zw / 2 + 30, 170)}" ry="175" fill="url(#fv-glow)"/>
    <g class="lift">${ART[s.id]}
      <g class="badge"><circle class="ring" cx="${bx}" cy="${by}" r="19" fill="none" stroke="${G}" stroke-width="${LW}"/>
        <circle class="disc" cx="${bx}" cy="${by}" r="13" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/><text x="${bx}" y="${by + 4.3}" font-size="12" font-weight="600" fill="${INK}" text-anchor="middle">${s.n}</text></g></g>
    <rect x="${zx}" y="${ZONE_Y}" width="${zw}" height="${ZONE_H}" fill="transparent"/></g>`;
  };
  return `<style>${CSS()}</style>
<defs><!-- round 18: masks the stray trace speck left of the lying dog (lie canvas x<60, y<370); her paths stay verbatim -->
<clipPath id="fv-liespeck" clipPathUnits="userSpaceOnUse"><path d="M60 0 H620 V640 H0 V370 H60 Z"/></clipPath><filter id="fv-dogfill" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/><feMorphology in="d" operator="erode" radius="9" result="c"/><feFlood flood-color="#FBF3E6"/><feComposite in2="c" operator="in" result="bk"/><feMerge><feMergeNode in="bk"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="fv-glow"><stop offset="0" stop-color="${G}" stop-opacity="0.16"/><stop offset="0.5" stop-color="${G}" stop-opacity="0.07"/><stop offset="1" stop-color="${G}" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="${CREAM}"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <line x1="20" y1="490" x2="2620" y2="490" stroke="${INK}" stroke-width="${DW}" opacity="0.3"/>
  <g id="branch"><line x1="1236" y1="239" x2="1518" y2="239" stroke="${INK}" stroke-width="${LW}"/><line x1="1236" y1="247" x2="1518" y2="247" stroke="${INK}" stroke-width="${LW}"/>
    <g fill="${CREAM}" stroke="${INK}" stroke-width="${DW * 0.9}">${branchRollers}</g></g>
</g>
${man()}
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <rect x="1162" y="250" width="6" height="240" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
  <rect x="1544" y="271" width="6" height="219" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
  <ellipse id="bin-back" cx="1547" cy="210" rx="27" ry="5.5" fill="${WARM}" stroke="${INK}" stroke-width="${LW}"/>
</g>
<!-- round 20: 06's press legs sit behind the products, so a product rides through the frame instead of being sliced by a white leg
     as it enters and leaves the press (that slicing, every 2.67s at both legs, read as a fast blink under the press) -->
<g id="s6-legs" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"><rect x="2106" y="288" width="6" height="122"/><rect x="2168" y="288" width="6" height="122"/></g>
${movers()}
<g id="bin-front" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M1520 210 L1527 268 Q1527.5 271 1531 271 H1563 Q1566.5 271 1567 268 L1574 210 A27 5.5 0 0 1 1520 210 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${LW}"/>
  <path d="M1537 221 V263 M1547 222 V264 M1557 221 V263" stroke="${INK}" stroke-width="${DW}" opacity="0.35"/>
</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Plus Jakarta Sans, system-ui, sans-serif">
${STATIONS.map(station).join('\n')}
</g>
<g class="belt-layer" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <line x1="235" y1="410" x2="2380" y2="410" stroke="${INK}" stroke-width="${LW}"/><line x1="235" y1="436" x2="2380" y2="436" stroke="${INK}" stroke-width="${LW}"/>
  <g fill="${CREAM}" stroke="${INK}" stroke-width="${DW}">${rollers}</g>
  <g stroke="${INK}" stroke-width="${LW}"><line x1="665" y1="436" x2="665" y2="490"/></g>
</g>
<!-- Cha Cha is drawn last: in front of the stations, the belt and the products. A backing (fv-dogfill) under her verbatim paths
     seals the small unfilled gaps in the traced fur, so nothing shows through her -->
<g id="dog" style="transform:translate(${DOG_X0}px,${DOG_Y}px);pointer-events:none" aria-hidden="true"><g id="dog-flip">
  <g id="dog-walk">${WALKS.map((art, k) => `<g id="dog-walk-${k + 1}"${k ? ' style="opacity:0"' : ''}><g data-src="${CHAR_SRC['DOG_WALK_' + (k + 1)]}" transform="${walkFit}" filter="url(#fv-dogfill)">${art}</g></g>`).join('')}</g>
  <g id="dog-sit" style="opacity:0"><g data-src="${CHAR_SRC.DOG_SIT}" transform="${sitFit}" filter="url(#fv-dogfill)">${DOG_SIT}</g></g>
  <g id="dog-lie" style="opacity:0"><g data-src="${CHAR_SRC.DOG_LIE}" transform="${lieFit}" filter="url(#fv-dogfill)" clip-path="url(#fv-liespeck)">${DOG_LIE}</g></g></g></g>`;
}


export const sceneSVG = () => `<svg xmlns="http://www.w3.org/2000/svg" id="fv" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${scene()}</svg>`;

// mount live. hooks: onHover(key|null), onPick(key). Returns { highlight(key), select(key) }.
export function mountFactoryV12(svg, { onHover = () => {}, onPick = () => {} } = {}) {
  svg.id = 'fv';
  svg.innerHTML = scene();
  const groups = [...svg.querySelectorAll('.station')];
  let hl = null, sel = null;
  const paint = () => { groups.forEach((g) => { g.classList.toggle('hl', g.dataset.key === hl); g.classList.toggle('sel', g.dataset.key === sel); }); svg.classList.toggle('hovering', !!(hl || sel)); };
  groups.forEach((g) => {
    const key = g.dataset.key;
    g.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; hl = key; paint(); onHover(key); });
    g.addEventListener('pointerleave', () => { if (hl === key) { hl = null; paint(); onHover(null); } });
    g.addEventListener('click', () => onPick(key));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(key); } });
    g.addEventListener('focus', () => onHover(key)); g.addEventListener('blur', () => onHover(null));
  });
  // the whole scene pauses as one when it leaves the screen, so 03 -> 04 -> 05 hand-offs stay in step
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => svg.classList.toggle('paused', !e.isIntersecting)), { threshold: 0 });
    io.observe(svg);
  }
  return { highlight(key) { hl = key; paint(); }, select(key) { sel = key; paint(); } };
}
