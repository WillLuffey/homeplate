/* HomePlate: college celebrations. Each school has its own campus on the skyline, a neon drawing and a scene built on
   something its fans actually do or say. A school's scene serves all of its college sports, so nothing here names one
   sport's score. Art is drawn here or in img/fx/: no school logos. Loads after js/fx-kit.js. */
(function (HP) {
  'use strict';
  const K = HP.fxKit;
  const { W, H, LOOP, line, dot, act, svg, burst, far, text } = K;

  /* ---------------- masonry ----------------
     Campus buildings are told apart by their stone, roofs and openings, so each is drawn in its own colours. */
  const R = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
  const P = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
  /** Round-headed openings, and pointed (Gothic) ones. */
  const arch = (x, y, w, h, f) => P(`M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`, f);
  const lancet = (x, y, w, h, f) => P(`M${x} ${y + h}V${y + w * 0.8}Q${x} ${y + w * 0.2} ${x + w / 2} ${y}Q${x + w} ${y + w * 0.2} ${x + w} ${y + w * 0.8}V${y + h}Z`, f);
  const row = (n, x, step, draw) => Array.from({ length: n }, (_, i) => draw(x + i * step, i)).join('');
  const clock = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d6" stroke="#3a2c1a" stroke-width="2"/>${line(`M${x} ${y - r * 0.7}V${y}L${x + r * 0.5} ${y + r * 0.2}`, '#2a1c10', 2)}`;
  const columns = (n, x, y, step, h, w, f) => row(n, x, step, (cx) => R(cx, y, w, h, f) + R(cx - 2, y - 3, w + 4, 4, f) + R(cx - 2, y + h, w + 4, 4, f));
  /** A stadium's light bank on its mast. */
  const lights = (x, y) => line(`M${x} 600V${y}`, '#8d98ad', 5) + R(x - 30, y - 24, 60, 26, '#2b3242')
    + row(5, x - 22, 11, (cx) => dot(cx, y - 17, 3.6, '#fffbe0') + dot(cx, y - 6, 3.6, '#fffbe0'));
  const hills = (pts, color) => `<path d="M-20 600 ${pts.map(([x, y]) => `L${x} ${y}`).join(' ')} L980 600Z" fill="${color}"/>`;
  /** Tree crowns along the ground. */
  const trees = (S, list, color) => list.map(([x, r]) => `<g fill="${color}">${dot(x, H - r, r)}${dot(x - r * 0.6, H - r * 0.6, r * 0.7)}${dot(x + r * 0.6, H - r * 0.6, r * 0.7)}</g>`.replace(/fill="undefined"/g, '')).join('');
  const glow = (x, y, rx, ry, c, o = 0.35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" style="filter:blur(18px)"/>`;

  /* ---------------- pieces ---------------- */
  /** A banner that drops or rises into view: `lines` of lettering on a panel. */
  function sign(S, x, y, w, h, fill, ink, edge, lines, frames) {
    const size = Math.min(Math.round(h / (lines.length + 0.9)), Math.floor((w - 40) / (0.8 * Math.max(...lines.map((t) => t.length)))));
    const art = svg(`<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="10" fill="${fill}" stroke="${edge}" stroke-width="6"/>${lines.map((t, i) => text(w / 2, Math.round(h / 2 + size * (i - (lines.length - 1) / 2) * 1.08 + size * 0.35), size, ink, t)).join('')}`, w, h);
    act(S, art, w, h, frames || [[0, x, H + 40], [8, x, H + 40], [18, x, y - 14], [24, x, y], [84, x, y], [94, x, H + 40], [100, x, H + 40]]);
  }
  /** Two-colour trim running along the top of the screen, whatever its shape. */
  function trim(S, c1, c2) {
    const run = S.kf('from{background-position:0 0}to{background-position:113px 0}');
    S.add(`<div style="position:absolute;left:-480px;top:var(--sky,0px);width:1920px;height:20px;background:repeating-linear-gradient(45deg,${c1} 0 40px,${c2} 40px 80px);animation:${run} .9s linear infinite"></div>`, true);
  }
  /** A cloud of smoke and a flash at a muzzle, on each of `whens`. */
  function volley(S, x, y, whens) {
    whens.forEach((at) => {
      act(S, '<div style="width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,#fff 12%,#ffd23f 30%,#ff7a18 48%,rgba(201,206,216,.8) 60%,transparent 72%)"></div>', 120, 120, [[0, x, y, 0, 0], [at, x, y, 0, 0], [at + 2, x + 20, y - 6], [at + 9, x + 70, y - 30, 0, 1.6], [at + 10, x, y, 0, 0], [100, x, y, 0, 0]]);
      act(S, svg('<g fill="#dfe3ea" opacity=".6"><circle cx="34" cy="62" r="24"/><circle cx="62" cy="46" r="30"/><circle cx="68" cy="72" r="20"/></g>', 100, 100), 100, 100, [[0, x, y, 0, 0], [at + 2, x + 30, y, 0, 0], [at + 4, x + 50, y - 10, 0, 0.8], [at + 18, x + 150, y - 70, 30, 1.6], [at + 20, x + 150, y - 70, 30, 0], [100, x + 150, y - 70, 30, 0]]);
    });
  }


  /* ---------------- drawn in full ----------------
     The centrepieces. Each is drawn from photographs of the real thing. */
  const n = (v) => Math.round(v * 10) / 10;
  /** One flight feather, from (x, y) out along angle `a`. */
  function feather(x, y, a, l, w, fill, stroke, bars, tip) {
    let s = `<path d="M0 ${-w * 0.5}Q${n(l * 0.45)} ${-w * 1.15} ${n(l * 0.9)} ${n(-w * 0.75)}Q${l} ${n(-w*.2)} ${l} ${n(w*.2)}Q${n(l * 0.9)} ${w} ${n(l * 0.5)} ${w}Q${n(l * 0.2)} ${w} 0 ${w * 0.5}Z" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
    if (tip) s += `<path d="M${n(l * 0.84)} ${n(-w * 0.85)}Q${l} ${n(-w * .5)} ${l} ${n(w * .1)}Q${n(l * 0.93)} ${n(w * .9)} ${n(l * 0.82)} ${n(w*.95)}Z" fill="${tip}"/>`;
    for (let i = 1; i <= bars; i++) { const u = n(l * (0.3 + (0.5 * i) / (bars + 1))); s += `<path d="M${u} ${n(-w * .9)}L${u + 2} ${n(w * .9)}" stroke="${stroke}" stroke-width="2.2" opacity=".55"/>`; }
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${s}</g>`;
  }
  function hawkWing(o) { // right wing, shoulder at 0,0, reaching right/up
    const { fe: C, ed: D, tip: T, c1, c2, arm, armHi, bars } = o;
    let out = '';
    const wrist = [118, -66];
    // primaries
    const P = [[-58, 150], [-47, 168], [-36, 178], [-25, 180], [-14, 172], [-2, 158], [11, 142], [25, 128]];
    for (let i = P.length - 1; i >= 0; i--) out += feather(wrist[0] + i * -2, wrist[1] + i * 5, P[i][0], P[i][1], 12, C, D, bars, T);
    // secondaries along arm
    for (let i = 0; i < 9; i++) { const u = i / 8; out += feather(104 - u * 92, -36 + u * 36, 38 + u * 44, 112 - u * 22, 11, C, D, bars && bars - 1, T); }
    // coverts
    for (let i = 0; i < 9; i++) { const u = i / 8; out += feather(118 - u * 100, -58 + u * 46, 10 + u * 66, 62 - u * 6, 10, c1, D, bars ? 1 : 0, ''); }
    for (let i = 0; i < 8; i++) { const u = i / 7; out += feather(122 - u * 108, -66 + u * 50, 0 + u * 74, 36, 9, c2, D, 0, ''); }
    out += `<path d="M-4 -22Q50 -58 92 -84Q118 -96 136 -84Q140 -66 124 -58Q84 -38 50 -14Q24 2 0 10Z" fill="${arm}" stroke="${D}" stroke-width="2"/><path d="M10 -18Q64 -52 112 -80" stroke="${armHi}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    return out;
  }
  function hawk(wrap = (w) => w, opts = {}) {
    const o = { fe: '#f3e2c4', ed: '#6b3a1e', tip: '#2c1710', c1: '#e0b98a', c2: '#b9733f', arm: '#7a3f1f', armHi: '#a9622f', bars: 4, tail: '#c8331f', tailHi: '#e8674a', band: '#2c1710', chest: '#f6e8cf', side: '#a9622f', streak: '#6b3a1e', hd: '#7a3f1f', hdEdge: '#3d1f10', brow: '#a9622f', bib: '#d79a5c', beak: '#3a4250', cere: '#f5b921', iris: '#ffcf2e', leg: '#ead2a8', foot: '#f5b921', owl: false, crest: '', ...opts };
    let tail = '';
    for (const a of [-34, 34, -25, 25, -16, 16, -8, 8, 0]) tail += `<g transform="translate(0 62) rotate(${90 + a})"><path d="M0 -6L84 -13Q94 0 84 13L0 6Z" fill="${o.tail}" stroke="${o.ed}" stroke-width="1.6"/><path d="M76 -12.4L80 -12.6Q88 0 80 12.6L76 12.4Q84 0 76 -12.4Z" fill="${o.band}"/><path d="M8 0H82" stroke="${o.tailHi}" stroke-width="2"/></g>`;
    const w = hawkWing(o);
    const wings = `<g transform="translate(24 -18)">${wrap(w, 0)}</g><g transform="translate(-24 -18) scale(-1 1)">${wrap(w, 1)}</g>`;
    const streaks = [[-22, 22], [-13, 28], [-4, 24], [5, 29], [14, 25], [23, 21], [-17, 36], [-7, 40], [3, 38], [12, 39], [20, 34]].map(([x, y]) => `<path d="M${x} ${y}q3 6 0 12q-4 -5 0 -12Z" fill="${o.streak}"/>`).join('');
    const body = `<path d="M-34 -26Q-42 20 -24 56Q-10 78 0 80Q10 78 24 56Q42 20 34 -26Q18 -44 0 -44Q-18 -44 -34 -26Z" fill="${o.chest}" stroke="${o.ed}" stroke-width="2"/><path d="M-34 -26Q-38 -6 -36 8Q-20 -4 -14 -26Z M34 -26Q38 -6 36 8Q20 -4 14 -26Z" fill="${o.side}"/>${streaks}`;
    const leg = `<path d="M8 50Q26 46 30 60Q30 78 22 88L12 86Q4 70 8 50Z" fill="${o.leg}" stroke="${o.ed}" stroke-width="2"/><path d="M17 86V100" stroke="${o.foot}" stroke-width="9" stroke-linecap="round"/><path d="M17 100L2 110M17 100L15 116M17 100L32 110" stroke="${o.foot}" stroke-width="7" stroke-linecap="round"/><path d="M4 106Q-8 110 -6 124Q0 116 6 113ZM11 114Q10 126 16 132Q20 124 19 114ZM30 106Q42 110 40 124Q34 116 28 113Z" fill="#1a1210"/>`;
    const head = `<path d="M-27 -50Q-30 -84 0 -88Q30 -84 27 -50Q20 -30 0 -28Q-20 -30 -27 -50Z" fill="${o.hd}" stroke="${o.hdEdge}" stroke-width="2"/><path d="M-18 -38Q0 -24 18 -38Q12 -28 0 -27Q-12 -28 -18 -38Z" fill="${o.bib}"/><path d="M-14 -84Q0 -74 14 -84M-20 -76Q-8 -70 -4 -66M20 -76Q8 -70 4 -66" stroke="${o.brow}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-25 -63L-6 -54Q-8 -47 -15 -47Q-23 -50 -25 -63ZM25 -63L6 -54Q8 -47 15 -47Q23 -50 25 -63Z" fill="${o.iris}"/><circle cx="-13.500" cy="-53" r="3.6" fill="#140c08"/><circle cx="13.500" cy="-53" r="3.6" fill="#140c08"/><path d="M-29 -69L-5 -57L-6 -51L-27 -61ZM29 -69L5 -57L6 -51L27 -61Z" fill="${o.hdEdge}"/>
    <path d="M-9 -54Q0 -60 9 -54Q11 -44 4 -36Q1 -28 0 -22Q-1 -28 -4 -36Q-11 -44 -9 -54Z" fill="${o.beak}"/><path d="M-9 -54Q0 -60 9 -54Q9 -48 0 -47Q-9 -48 -9 -54Z" fill="${o.cere}"/><path d="M0 -45V-26" stroke="#6d7788" stroke-width="2"/>`;
    const face = `<path d="M-40 -46Q-46 -92 0 -94Q46 -92 40 -46Q28 -20 0 -18Q-28 -20 -40 -46Z" fill="${o.hd}" stroke="${o.hdEdge}" stroke-width="2"/><path d="M-36 -80L-46 -112L-16 -92ZM36 -80L46 -112L16 -92Z" fill="${o.hdEdge}"/><path d="M0 -76Q-36 -84 -34 -52Q-28 -28 0 -30Q28 -28 34 -52Q36 -84 0 -76Z" fill="${o.bib}"/><circle cx="-16" cy="-56" r="13" fill="${o.iris}" stroke="${o.hdEdge}" stroke-width="3"/><circle cx="16" cy="-56" r="13" fill="${o.iris}" stroke="${o.hdEdge}" stroke-width="3"/><circle cx="-15" cy="-56" r="6.500" fill="#140c08"/><circle cx="15" cy="-56" r="6.500" fill="#140c08"/><circle cx="-12.500" cy="-59" r="2" fill="#fff"/><circle cx="17.500" cy="-59" r="2" fill="#fff"/><path d="M-36 -76L-4 -64L-5 -58L-34 -68ZM36 -76L4 -64L5 -58L34 -68Z" fill="${o.hdEdge}"/><path d="M-6 -50Q0 -54 6 -50Q6 -40 0 -32Q-6 -40 -6 -50Z" fill="${o.cere}"/>`;
    return tail + wings + body + leg + `<g transform="scale(-1 1)">${leg}</g>` + (o.crest ? `<path d="M-16 -82Q-14 -118 0 -132Q14 -118 16 -82Z" fill="${o.crest}"/>` : '') + (o.owl ? face : head);
  }
  /** A galloping buffalo, facing right, on a 420 by 270 box. `k` holds the four legs' animations. */
  function bison(k) {
    const leg=(x,y,a,b,c,hoof,an)=>`<g style="transform-origin:${x}px ${y}px;${an?`animation:${an}`:`transform:rotate(${a}deg)`}">`
      +`<path d="M${x-15} ${y-16}Q${x} ${y-24} ${x+16} ${y-14}L${x+9} ${y+36}L${x-7} ${y+36}Z" fill="${c}"/><g style="transform-origin:${x}px ${y+34}px;transform:rotate(${b}deg)"><path d="M${x-8} ${y+28}H${x+9}L${x+6} ${y+68}H${x-5}Z" fill="${c}"/><path d="M${x-7} ${y+66}H${x+7}L${x+13} ${y+80}H${x-8}Z" fill="${hoof}"/></g></g>`;
    const far='#3a2014', near='#5a3220', H='#17100d';
    let s='';
    s+=leg(100,168,38,30,far,H,k&&k[1])+leg(262,178,-52,34,far,H,k&&k[0]);
    // tail
    s+=`<path d="M44 104Q18 84 6 58" stroke="#6e3f26" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M12 66Q-10 50 -4 26Q12 36 18 60Z" fill="#1e120d"/>`;
    // body: rump, back, hump
    s+=`<path d="M40 120Q40 88 78 80Q130 78 166 54Q206 18 254 26Q306 40 318 92L306 168Q260 206 206 186Q160 176 128 184Q84 196 58 172Q40 152 40 120Z" fill="url(#bsB)"/>`;
    s+=`<path d="M60 168Q100 182 128 176Q166 168 206 178L204 187Q160 176 128 184Q84 196 58 172Z" fill="#3a2014" opacity=".6"/><path d="M62 96Q84 86 110 86" stroke="#b97a4a" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`;
    s+=leg(74,166,58,40,near,H,k&&k[2])+leg(236,180,-34,46,near,H,k&&k[3]);
    // shaggy cape over shoulder, chest
    s+=`<path d="M172 56Q206 16 256 24Q316 36 330 84L338 150L322 176L314 166L306 196L294 180L282 212L268 190L252 214L242 190L224 206L218 184L200 190L202 168L184 164L192 144L174 134L184 116L168 102L180 86Z" fill="#4a2a1a"/>`;
    s+=`<path d="M186 62Q216 30 256 34Q300 42 316 80L310 120L296 104L288 134L270 112L258 140L242 114L226 136L218 108L200 118L204 92L188 90Z" fill="#8a5230"/><path d="M200 62Q228 40 262 46" stroke="#c08250" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    // head, low
    s+=`<path d="M290 84Q320 62 350 84Q384 112 396 158Q402 180 386 190Q368 196 354 182Q330 176 312 160Q286 124 290 84Z" fill="#2e1a11"/>`;
    s+=`<path d="M352 98Q384 124 396 160Q402 180 386 190Q370 194 358 180Q346 140 352 98Z" fill="#4a2a1c"/><path d="M378 166Q394 160 399 172Q400 186 386 190Q374 188 374 176Z" fill="#17100d"/><path d="M384 174q5 -4 9 0" stroke="#6b4a3c" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    // beard
    s+=`<path d="M314 158Q334 180 360 184L352 206L344 194L338 226L328 200L318 218L314 190L304 196Z" fill="#1e110b"/>`;
    // mop
    s+=`<path d="M294 82Q310 54 344 66Q366 76 372 100L358 96L362 114L346 104L342 124L328 106L318 120L312 100L298 106Z" fill="#150c08"/>`;
    // horns
    s+=`<path d="M350 84Q376 82 378 46Q366 62 340 64Q334 74 350 84Z" fill="#e9dcc0" stroke="#8d7a5a" stroke-width="2"/><path d="M308 92Q336 96 346 58Q332 70 306 68Q294 80 308 92Z" fill="#fff6e0" stroke="#8d7a5a" stroke-width="2"/>`;
    // eye
    s+=`<circle cx="356" cy="130" r="6.5" fill="#f5c542"/><circle cx="358" cy="131" r="3.6" fill="#0b0705"/><path d="M344 122L366 126" stroke="#0b0705" stroke-width="5" stroke-linecap="round"/>`;
    return `<defs><linearGradient id="bsB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8683c"/><stop offset="1" stop-color="#5e3420"/></linearGradient></defs>${s}`;
  }
  /* ---------------- buildings ----------------
     Each stands on the ground at y 600 and is told its stone (`c`), its shaded side (`d`), trim (`t`) and roof (`r`). */
  const LIT = '#ffe0a8', DARK = '#2a1c1c';
  const pane = (kind, x, y, w, h, f) => (kind === 'a' ? arch(x, y, w, h, f) : kind === 'l' ? lancet(x, y, w, h, f) : R(x, y, w, h, f));
  /** A long building: `n` bays of `fl` floors, `win` rect, arched or lancet, under a `rt` roof; `gap` leaves bays out for a centrepiece. */
  function hall(x, w, y, o = {}) {
    const { c = '#a8482f', t = '#f3ead6', r = '#3b4152', rt = 'hip', rh = 26, fl = 2, n: bays = Math.round(w / 26), win = 'r', lit = LIT, dark = DARK, gap = [0, 0], cap = 6, dorm = 0, mix = 2 } = o;
    const fh = (594 - y) / fl, step = (w - 12) / bays, ww = Math.min(13, step * 0.52), skip = (cx) => cx + ww > gap[0] && cx < gap[1];
    const roof = { hip: `M${x - 6} ${y}L${x + rh * 0.8} ${y - rh}H${x + w - rh * 0.8}L${x + w + 6} ${y}Z`, gable: `M${x - 6} ${y}L${x + w / 2} ${y - rh}L${x + w + 6} ${y}Z`, flat: '', mansard: `M${x - 3} ${y}L${x + 6} ${y - rh}H${x + w - 6}L${x + w + 3} ${y}Z`, slab: `M${x - 6} ${y}L${x + 2} ${y - rh}H${x + w - 2}L${x + w + 6} ${y}Z` }[rt];
    let s = (roof ? P(roof, r) : '') + R(x, y, w, 600 - y, c) + (cap ? R(x - 4, y - 1, w + 8, cap, t) : '');
    if (rt === 'battle') s += row(Math.floor(w / 12), x, w / Math.floor(w / 12), (cx) => R(cx, y - 8, 7, 9, t));
    for (let i = 0; i < dorm; i++) { const cx = x + (w * (i + 0.5)) / dorm; if (!skip(cx - 6)) s += P(`M${cx - 9} ${y - 2}V${y - rh * 0.5}L${cx} ${y - rh * 0.85}L${cx + 9} ${y - rh * 0.5}V${y - 2}Z`, t) + R(cx - 4, y - rh * 0.5, 8, rh * 0.38, lit); }
    for (let f = 0; f < fl; f++) for (let i = 0; i < bays; i++) {
      const cx = n(x + 6 + step * (i + 0.5) - ww / 2), cy = n(y + cap + fh * f + fh * 0.2), h = n(fh * 0.58);
      if (!skip(cx)) s += pane(win, cx - 1.5, cy - 1.5, ww + 3, h + 1.5, t) + pane(win, cx, cy, ww, h, (i * 3 + f * 2 + Math.floor(x)) % 5 < mix + 1 ? lit : dark);
    }
    return s;
  }
  /** A tower: shaft, then an optional clock, belfry openings and a top. */
  function tower(x, w, y, o = {}) {
    const { c = '#a8482f', d = '#7e3322', t = '#f3ead6', r = '#3b4152', clk = 0, bel = 0, bh = 34, win = 'a', top = 'pyr', th = w * 0.8, slits = 0, pin = '#e8c474', taper = 0, open = DARK } = o;
    const cx = x + w / 2, sh = w * 0.2;
    let s = (taper ? P(`M${x - taper} 600L${x} ${y}H${x + w}L${x + w + taper} 600Z`, c) + P(`M${x + w - sh} ${y}H${x + w}L${x + w + taper} 600H${x + w - sh * 0.6}Z`, d) : R(x, y, w, 600 - y, c) + R(x + w - sh, y, sh, 600 - y, d));
    let at = y + 8;
    if (bel) { const bw = (w - sh - 4) / bel; s += R(x - 3, y - 2, w + 6, 6, t) + row(bel, x + 3, bw, (bx) => pane(win, n(bx), at, n(bw - 4), bh, t) + pane(win, n(bx + 1.5), at + 2, n(bw - 7), bh - 2, open)) + R(x - 2, at + bh + 2, w + 4, 4, t); at += bh + 12; }
    if (clk) { const cr = Math.min(w * 0.3, 18); s += clock(cx - sh * 0.3, at + cr + 2, n(cr)); at += cr * 2 + 12; }
    for (let i = 0; i < slits; i++) s += row(Math.max(1, Math.round(w / 26)), x + w * 0.24, 22, (bx) => pane(win, bx, at + 8 + i * 44, 7, 24, t) + pane(win, bx + 1.5, at + 9.5 + i * 44, 4, 22, open));
    const peak = { pyr: P(`M${x - 5} ${y}L${cx} ${y - th}L${x + w + 5} ${y}Z`, r), spire: P(`M${x} ${y}L${cx} ${y - th}L${x + w} ${y}Z`, r) + P(`M${cx} ${y - th}L${x + w} ${y}H${cx + 3}Z`, '#000', 'opacity=".22"'),
      dome: P(`M${x + 2} ${y}Q${x + 2} ${y - th} ${cx} ${y - th}Q${x + w - 2} ${y - th} ${x + w - 2} ${y}Z`, r), flat: R(x - 4, y - 6, w + 8, 8, t),
      crown: R(x - 4, y - 4, w + 8, 7, t) + row(4, x - 4, (w + 1) / 3, (bx) => R(n(bx), y - 15, n(w * 0.16), 13, t)),
      pins: R(x - 2, y - 4, w + 4, 6, t) + [x - 3, x + w - 5].map((bx) => R(bx, y - 20, 8, 22, t) + P(`M${bx - 1} ${y - 20}L${bx + 4} ${y - 20 - th * 0.5}L${bx + 9} ${y - 20}Z`, t)).join(''),
      lantern: R(x + w * 0.2, y - th * 0.5, w * 0.6, th * 0.5, t) + row(2, x + w * 0.27, w * 0.24, (bx) => arch(n(bx), y - th * 0.44, n(w * 0.18), n(th * 0.44), open)) + P(`M${x + w * 0.16} ${y - th * 0.5}Q${x + w * 0.2} ${y - th} ${cx} ${y - th}Q${x + w * 0.8} ${y - th} ${x + w * 0.84} ${y - th * 0.5}Z`, r) + R(x - 4, y - 4, w + 8, 6, t) }[top];
    return s + peak + (pin && top !== 'pins' && top !== 'flat' && top !== 'crown' ? line(`M${cx} ${y - th}V${y - th - 16}`, pin, 3) : '');
  }
  /** A columned porch under a pediment. */
  const portico = (x, w, y, o = {}) => { const { c = '#f3ead6', d = '#a8482f', cols = 6, h = 24 } = o; return R(x, y, w, 600 - y, d) + R(x + w / 2 - 9, 556, 18, 44, '#3a2018') + P(`M${x - 7} ${y}L${x + w / 2} ${y - h}L${x + w + 7} ${y}Z`, c) + P(`M${x + 8} ${y - 4}L${x + w / 2} ${y - h + 5}L${x + w - 8} ${y - 4}Z`, '#000', 'opacity=".16"') + R(x - 5, y, w + 10, 8, c) + columns(cols, x + 2, y + 12, (w - 11) / (cols - 1), 584 - y, 7, c); };
  /** A dome on its drum: centre, base line, radius. */
  const dome = (cx, y, r, o = {}) => { const { c = '#e8b71e', t = '#f3ead6', drum = r * 0.5, lan = 1, pin = '#e8c474' } = o; return R(cx - r * 0.92, y - drum, r * 1.84, drum, t) + row(7, cx - r * 0.84, r * 0.27, (x) => R(n(x), n(y - drum + 4), 3, n(drum - 5), '#000', 'opacity=".25"')) + P(`M${cx - r} ${y - drum}Q${cx - r} ${y - drum - r * 1.25} ${cx} ${y - drum - r * 1.25}Q${cx + r} ${y - drum - r * 1.25} ${cx + r} ${y - drum}Z`, c) + line(`M${cx - r * 0.5} ${y - drum - 2}Q${cx - r * 0.5} ${y - drum - r} ${cx - 3} ${y - drum - r * 1.2}M${cx + r * 0.5} ${y - drum - 2}Q${cx + r * 0.5} ${y - drum - r} ${cx + 3} ${y - drum - r * 1.2}`, 'rgba(255,255,255,.3)', 2) + (lan ? R(cx - r * 0.16, y - drum - r * 1.55, r * 0.32, r * 0.34, t) + P(`M${cx - r * 0.2} ${y - drum - r * 1.53}Q${cx} ${y - drum - r * 2} ${cx + r * 0.2} ${y - drum - r * 1.53}Z`, c) : '') + line(`M${cx} ${y - drum - r * (lan ? 1.75 : 1.2)}v-${n(r * 0.3 + 4)}`, pin, 3); };
  /** A stadium's stand, packed with fans in `cs`. Slopes from y0 on the left to y1 on the right. */
  function stand(S, x0, x1, y0, y1, cs, wall = '#3a3f4e') {
    let s = P(`M${x0} 600V${y0}L${x1} ${y1}V600Z`, wall);
    for (let r = 0; r < 12; r++) for (let x = x0 + 8 + (r % 2) * 6; x < x1 - 4; x += 13) { const y = y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + 12 + r * 14; if (y < 606) s += dot(n(x), n(y), 4.6, cs[Math.floor(S.R(0, cs.length))]); }
    return s + line(`M${x0} ${y0}L${x1} ${y1}`, '#e9eef5', 5);
  }
  /** The outside of a stadium: a wall of arches with its name along the top. */
  const arena = (x, w, y, o = {}) => { const { c = '#8a3226', t = '#e8e0cc', name = '', ink = '#fff', lit = LIT, size = 16, lamps = true, a = Math.round(w / 30) } = o, s = (w - 10) / a; return (lamps ? lights(x + 20, y - 58) + lights(x + w - 20, y - 58) : '') + R(x, y, w, 600 - y, c) + R(x - 5, y - 8, w + 10, 10, t) + row(a, x + 8, s, (cx) => arch(n(cx), y + 52, n(s * 0.62), 548 - y, '#1c0c0c') + R(n(cx), y + 12, n(s * 0.62), 10, lit, 'opacity=".55"')) + (name ? text(x + w / 2, y + 44, size, ink, name) : ''); };

  /* ---------------- country ---------------- */
  /** Mountains from a list of peaks [x, y], with snow down to `snow` of their height, the sunlit side to the left. */
  function peaks(list, c, shade, snow = 0, base = 600) {
    return list.map(([x, y, k = 1]) => { const h = base - y, l = h * 0.95 * k, r = h * 1.05 * k; return P(`M${n(x - l)} ${base}L${n(x - l * 0.5)} ${n(y + h * 0.46)}L${n(x - l * 0.24)} ${n(y + h * 0.3)}L${x} ${y}L${n(x + r * 0.2)} ${n(y + h * 0.16)}L${n(x + r * 0.42)} ${n(y + h * 0.46)}L${n(x + r)} ${base}Z`, c) + P(`M${x} ${y}L${n(x + r * 0.2)} ${n(y + h * 0.16)}L${n(x + r * 0.42)} ${n(y + h * 0.46)}L${n(x + r)} ${base}H${n(x + r * 0.2)}L${n(x + r * 0.06)} ${n(y + h * 0.5)}L${n(x + r * 0.1)} ${n(y + h * 0.28)}Z`, shade) + (snow ? P(`M${x} ${y}L${n(x + r * 0.2 * snow * 2)} ${n(y + h * 0.16 * snow * 2)}L${n(x + r * 0.16 * snow * 2)} ${n(y + h * snow)}L${n(x + r * 0.08)} ${n(y + h * snow * 0.72)}L${n(x - l * 0.05)} ${n(y + h * snow * 1.1)}L${n(x - l * 0.14)} ${n(y + h * snow * 0.74)}L${n(x - l * 0.24 * snow * 3)} ${n(y + h * 0.3 * snow * 3)}Z`, '#eef6ff') : ''); }).join('');
  }
  const pine = (x, h, c = '#163024') => P(`M${x} ${600 - h}L${n(x + h * 0.18)} ${n(600 - h * 0.62)}H${n(x + h * 0.1)}L${n(x + h * 0.26)} ${n(600 - h * 0.3)}H${n(x + h * 0.14)}L${n(x + h * 0.32)} 600H${n(x - h * 0.32)}L${n(x - h * 0.14)} ${n(600 - h * 0.3)}H${n(x - h * 0.26)}L${n(x - h * 0.1)} ${n(600 - h * 0.62)}H${n(x - h * 0.18)}Z`, c);
  const pines = (list, c) => list.map(([x, h]) => pine(x, h, c)).join('');
  const palmRow = (list, c = '#0f2a22') => `<g fill="${c}">${K.palms(list)}</g>`;
  const ground = (y, c, edge) => P(`M-500 ${y}Q480 ${y - 14} 1460 ${y}V640H-500Z`, c) + (edge ? line(`M-500 ${y}Q480 ${y - 14} 1460 ${y}`, edge, 4) : '');
  const water = (S, c = '#2a6aa8', h = 46) => K.sea(S, c, 0.92, h);
  const stars = (S, count, c = '#fff') => { const tw = S.kf('0%,100%{opacity:.2}50%{opacity:1}'); return row(count, 0, 1, () => `<circle cx="${n(S.R(0, 960))}" cy="${n(S.R(0, 360))}" r="${n(S.R(1, 3))}" fill="${c}" style="animation:${tw} ${n(S.R(0.7, 2))}s ease-in-out infinite"/>`); };

  /* ---------------- motion ---------------- */
  /** Comes up from below the screen, stays and goes back down. */
  const risen = (S, d = 260) => `${S.kf(`0%,3%{translate:0 ${d}px}15%{translate:0 -10px}19%,90%{translate:0 0}100%{translate:0 ${d}px}`)} ${LOOP}s ease-out infinite`;
  const up = (S, art, front = true, d = 260) => S.svg(art, 0, 0, W, H, risen(S, d), front);
  const swing = (S, a = 8, t = 1) => `${S.kf(`0%,100%{rotate:-${a}deg}50%{rotate:${a}deg}`)} ${t}s ease-in-out infinite`;
  const pulse = (S, lo = 0.4, t = 1) => `${S.kf(`0%,100%{opacity:${lo}}50%{opacity:1}`)} ${t}s ease-in-out infinite`;
  /** Small drawings drifting down (or up, with `rise`), rocking as they go. `art` is drawn on a `w` by `h` box. */
  function drift(S, art, w, h, count, { lo = 18, hi = 30, rise = false, dur = [3.4, 5.2], tilt = 50, front = false } = {}) {
    const go = S.kf(rise ? 'from{translate:0 760px}to{translate:0 -700px}' : 'from{translate:0 -700px}to{translate:0 760px}');
    const rockIt = S.kf(`from{rotate:-${tilt}deg;transform:translateX(-30px)}to{rotate:${tilt}deg;transform:translateX(30px)}`);
    const pic = svg(art, w, h);
    for (let i = 0; i < count; i++) { const ww = n(S.R(lo, hi)), d = S.R(...dur); S.add(`<div style="position:absolute;left:${Math.round(S.R(0, 930))}px;top:0;width:${ww}px;height:${n((ww * h) / w)}px;animation:${go} ${d.toFixed(2)}s linear -${S.R(0, d).toFixed(2)}s infinite"><div style="height:100%;animation:${rockIt} ${S.R(0.9, 1.5).toFixed(2)}s ease-in-out -${S.R(0, 1).toFixed(2)}s infinite alternate">${pic}</div></div>`, front); }
  }
  /** Across the stage and out the other side; `right` is the way it faces as drawn and as it travels. */
  function pass(S, art, w, h, y, { from = 4, to = 60, right = true, front = true, bob = 0, hop = 0.5 } = {}) {
    const a = right ? -w - 500 : W + 500, b = right ? W + 500 : -w - 500;
    const move = bob ? `animation:${S.kf(`0%,100%{translate:0 0;rotate:-${bob / 6}deg}50%{translate:0 -${bob}px;rotate:${bob / 6}deg}`)} ${hop}s ease-in-out infinite` : '';
    act(S, `<div style="width:100%;height:100%;${right ? '' : 'scale:-1 1;'}"><div style="width:100%;height:100%;${move}">${art}</div></div>`, w, h, [[0, a, y], [from, a, y], [to, b, y], [100, b, y]], { front });
  }
  const puffs = (S, c, w, y, count = 10) => { const k = S.kf('0%{scale:.2;opacity:0;translate:0 0}20%{opacity:.85}100%{scale:1.5;opacity:0;translate:-120px -60px}'); return row(count, 0, 1, (_, i) => `<div style="position:absolute;left:${-20 + ((i * 53) % w)}px;top:${y + ((i * 31) % 50)}px;width:${70 + ((i * 17) % 50)}px;height:${70 + ((i * 17) % 50)}px;border-radius:50%;background:radial-gradient(circle,${c},transparent 70%);animation:${k} ${(0.7 + (i % 4) * 0.12).toFixed(2)}s ease-out -${(i * 0.09).toFixed(2)}s infinite"></div>`); };
  /** The four strides of a galloping animal, for its drawing's first argument. */
  function legsOf(S, t = 0.46) {
    const fore = S.kf('0%,100%{transform:rotate(-58deg)}50%{transform:rotate(34deg)}'), hind = S.kf('0%,100%{transform:rotate(48deg)}50%{transform:rotate(-34deg)}'), e = `${t}s ease-in-out`;
    return [`${fore} ${e} -.06s infinite`, `${hind} ${e} -.06s infinite`, `${hind} ${e} infinite`, `${fore} ${e} infinite`];
  }
  /** An animal (`draw(legs)`, on a 420 by 270 box, facing right) galloping across and, with `back`, home again. */
  function gallop(S, draw, { w = 400, y = 352, dust = '#d8b06a', back = true, t = 0.46, count = 1, gap = 340, gait = legsOf } = {}) {
    const legs = gait(S, t);
    const heave = S.kf('0%,100%{translate:0 0;rotate:-3.5deg}50%{translate:0 -20px;rotate:3.5deg}'), e = `${t}s ease-in-out`;
    const one = (i) => `<div style="position:absolute;left:${-i * gap}px;top:0;width:100%;height:100%"><div style="position:absolute;inset:0">${dust ? puffs(S, dust, 260, 168 * (w / 400)) : ''}</div><div style="width:100%;height:100%;animation:${heave} ${e} -${(i * 0.17).toFixed(2)}s infinite">${svg(draw(legs, i), 420, 270)}</div></div>`;
    const herd = row(count, 0, 1, (_, i) => one(i)), h = Math.round(w * 0.643), off = 660 + (count - 1) * gap;
    act(S, herd, w, h, [[0, -660, y], [3, -660, y], [back ? 49 : 88, 500 + off, y], [100, 500 + off, y]]);
    const home = herd.replace(/<text x="([\d.]+)"/g, (t, x) => `<text transform="translate(${2 * x} 0) scale(-1 1)" x="${x}"`); // a number on a flank still reads the right way round
    if (back) act(S, `<div style="width:100%;height:100%;scale:-1 1">${home}</div>`, w, h, [[0, 1180, y], [49, 1180, y], [96, -off, y], [100, -off, y]]);
  }
  /** A great face or a prowling animal looming out from under the card. `draw({ jaw, lid, look })` draws it centred on x 480. */
  function loom(S, draw, { roar = true, scale = 0.57, x = n(480 - 480 * scale), y = n(604 - 611 * scale) } = {}) {
    const open = S.kf('0%,9%{scale:1 1}14%,40%{scale:1 0}42%{scale:1 1}44%,92%{scale:1 0}97%,100%{scale:1 1}');
    const look = S.kf('0%,20%{translate:0 0}25%,34%{translate:-11px 2px}42%,50%{translate:11px 2px}56%,100%{translate:0 0}');
    const jaw = S.kf('0%,54%{translate:0 -84px}62%{translate:0 8px}66%,80%{translate:0 0}90%,100%{translate:0 -84px}');
    const k = S.kf(`0%{opacity:0;scale:.72;translate:0 90px}12%{opacity:1;scale:1.06;translate:0 -8px}18%{scale:1;translate:0 0}54%{scale:.98;rotate:0deg}62%{scale:1.09}66%{scale:1.07;rotate:-.6deg}70%{rotate:.6deg}74%{rotate:-.6deg}78%{scale:1.045;rotate:.4deg}88%{scale:1;rotate:0deg;opacity:1}100%{opacity:0;scale:.9}`);
    far(S, `<g style="transform-origin:480px 420px;animation:${k} ${LOOP}s ease-in-out infinite"><g transform="translate(${x} ${y}) scale(${scale})">${draw({ jaw: roar ? `animation:${jaw} ${LOOP}s ease-in-out infinite` : 'translate:0 -84px', lid: `animation:${open} ${LOOP}s ease-in-out infinite`, look: `animation:${look} ${LOOP}s ease-in-out infinite` })}</g></g>`);
  }
  /** A bird with spread wings dropping in from one side, hanging there and climbing away. */
  function swoop(S, o = {}, { w = 560, y = 300, from = 1 } = {}) {
    const beat = S.kf('0%,100%{rotate:-9deg;scale:1 1}50%{rotate:15deg;scale:.97 .86}');
    const bird = svg(`<g transform="translate(330 200)">${hawk((art) => `<g style="animation:${beat} .7s ease-in-out infinite">${art}</g>`, o)}</g>`, 660, 360), x = 480 - w / 2, far1 = from > 0 ? 900 : -500, far2 = from > 0 ? -760 : 1200;
    act(S, bird, w, n(w * 0.546), [[0, far1, -460, -24 * from, 0.4], [6, far1, -460, -24 * from, 0.4], [20, x + 130 * from, y + 30, -8 * from, 0.96], [25, x, y + 18, 0, 1.08], [30, x, y + 4], [45, x - 10, y - 8, -2], [60, x + 10, y, 2], [74, x, y - 8], [80, x, y + 18, 0, 1.06], [95, far2, -420, 20 * from, 1.2], [100, far2, -420, 20 * from, 1.2]], { ease: 'ease-in-out', front: false });
  }
  /** A fire on the ground at x, as wide as `w`, in three coats and a white heart. */
  function blaze(S, x, w, { cs = ['#e8420f', '#ff8a1f', '#ffd23f', '#fff6c8'], front = true, y = 598, still = false } = {}) {
    const lick = S.kf('0%{scale:1 .82;transform:skewX(-4deg)}50%{scale:.94 1.08;transform:skewX(3deg)}100%{scale:1.04 .9;transform:skewX(-2deg)}');
    const grow = S.kf('0%,10%{scale:.2 0}26%{scale:1.06 1.12}32%,88%{scale:1 1}98%,100%{scale:.2 0}'), k = w / 300;
    const coats = ['M-130 0C-162 -58 -134 -102 -108 -132C-104 -106 -92 -96 -84 -98C-92 -146 -68 -178 -40 -210C-40 -174 -24 -162 -14 -162C-20 -198 -2 -226 26 -252C22 -210 44 -198 50 -168C66 -174 70 -190 68 -206C100 -174 110 -140 102 -104C116 -108 122 -120 122 -134C152 -94 160 -42 130 0Z', 'M-102 0C-124 -44 -104 -72 -84 -92C-78 -72 -68 -68 -60 -72C-66 -114 -42 -136 -24 -158C-20 -132 -8 -124 2 -126C0 -154 14 -174 28 -190C30 -158 48 -146 48 -120C60 -124 66 -134 66 -146C88 -116 90 -92 82 -70C94 -72 98 -80 100 -88C120 -54 120 -24 104 0Z', 'M-70 0C-84 -34 -70 -52 -54 -68C-50 -52 -42 -48 -34 -52C-36 -82 -20 -98 -6 -112C-2 -92 6 -84 16 -88C18 -104 22 -112 28 -122C38 -96 50 -86 48 -62C56 -64 60 -70 62 -76C78 -46 78 -20 68 0Z', 'M-34 0C-42 -22 -32 -36 -20 -46C-16 -36 -10 -34 -4 -38C-2 -52 4 -60 10 -68C16 -46 30 -38 28 -20C34 -22 36 -26 38 -30C44 -16 44 -8 40 0Z'];
    S.svg(`<g transform="translate(${x} ${y}) scale(${n(k * 100) / 100})"><g style="${still ? '' : `animation:${grow} ${LOOP}s ease-out infinite`}">${glow(0, -60, 220, 120, cs[1], 0.45)}${coats.map((d, i) => `<path d="${d}" fill="${cs[i]}" style="animation:${lick} ${[0.42, 0.34, 0.28, 0.24][i]}s ease-in-out infinite alternate"/>`).join('')}</g></g>`, 0, 0, W, H, '', front);
  }
  function embers(S, x, y, cs = ['#ffb02e', '#ff6a1f'], count = 22, spread = 90) {
    const k = S.kf('0%{translate:0 0;opacity:0}12%{opacity:1}100%{translate:var(--dx) -420px;opacity:0}');
    for (let i = 0; i < count; i++) { const w = Math.round(S.R(4, 9)), d = S.R(1.6, 3); S.add(`<i style="position:absolute;left:${Math.round(x + S.R(-spread, spread))}px;top:${Math.round(y + S.R(-40, 40))}px;width:${w}px;height:${w}px;border-radius:50%;background:${cs[i % cs.length]};--dx:${Math.round(S.R(-260, 260))}px;animation:${k} ${d.toFixed(2)}s ease-out -${S.R(0, d).toFixed(2)}s infinite"></i>`, true); }
  }

  /* ---------------- faces and prowling animals ----------------
     Drawn as half an animal and mirrored, about 610 deep and 960 wide, for `loom`. */
  const halves = (f) => `<g transform="translate(-1.5 0)">${f}</g><g transform="scale(-1 1) translate(-1.5 0)">${f}</g>`;
  const eyeOf = (x, y, r, iris, lidColor, { look = '', lid = '' }, rim = '#120a14', tilt = 0) => `<g transform="rotate(${tilt} ${x} ${y})"><path d="M${x - r * 1.5} ${y + r * 0.35}Q${x - r * 0.9} ${y - r * 0.95} ${x + r * 0.2} ${y - r * 0.9}Q${x + r * 1.2} ${y - r * 0.7} ${x + r * 1.6} ${y - r * 0.1}Q${x + r * 0.7} ${y + r * 0.95} ${x - r * 0.3} ${y + r * 0.85}Q${x - r} ${y + r * 0.8} ${x - r * 1.5} ${y + r * 0.35}Z" fill="${rim}"/><clipPath id="ey${Math.round(x)}"><path d="M${x - r * 1.15} ${y + r * 0.25}Q${x - r * 0.7} ${y - r * 0.7} ${x + r * 0.2} ${y - r * 0.68}Q${x + r} ${y - r * 0.5} ${x + r * 1.25} ${y - r * 0.05}Q${x + r * 0.6} ${y + r * 0.7} ${x - r * 0.25} ${y + r * 0.64}Q${x - r * 0.8} ${y + r * 0.6} ${x - r * 1.15} ${y + r * 0.25}Z"/></clipPath><g clip-path="url(#ey${Math.round(x)})"><rect x="${x - r * 1.6}" y="${y - r}" width="${r * 3.3}" height="${r * 2}" fill="#fffaf0"/><g style="${look}"><circle cx="${x}" cy="${y}" r="${n(r * 0.72)}" fill="${iris}"/><circle cx="${x}" cy="${y}" r="${n(r * 0.36)}" fill="#0c0710"/><circle cx="${x + r * 0.24}" cy="${y - r * 0.26}" r="${n(r * 0.16)}" fill="#fff"/></g><rect x="${x - r * 1.6}" y="${y - r}" width="${r * 3.3}" height="${n(r * 0.5)}" fill="#000" opacity=".3"/>${lid ? `<rect x="${x - r * 1.7}" y="${y - r}" width="${r * 3.5}" height="${r * 2}" fill="${lidColor}" style="transform-origin:${x}px ${n(y - r * 0.9)}px;${lid}"/>` : ''}</g></g>`;
  const tuft = (x, y, a, l, w, c, ed) => `<path d="M0 ${n(-w / 2)}Q${n(l * 0.55)} ${n(-w * 0.72)} ${l} 0Q${n(l * 0.5)} ${n(w * 0.66)} 0 ${n(w / 2)}Z" transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" fill="${c}" stroke="${ed}" stroke-width="3"/>`;
  /** Tufts in a fan about (cx, cy), from angle a0 to a1, the lowest last so that each lies over the one above it. */
  const fan = (cx, cy, rx, ry, a0, a1, count, l, w, cs, ed, lean = 0) => { let s = ''; for (let i = 0; i < count; i++) { const a = a0 + ((a1 - a0) * i) / (count - 1), r = (a * Math.PI) / 180; s += tuft(cx + rx * Math.cos(r), cy + ry * Math.sin(r), a + lean, l + (i % 2) * l * 0.16, w, cs[i % cs.length], ed); } return s; };
  /** A hunter's eye: an iris that all but fills it, lit from below, under a heavy slanting brow. `white` shows in the corners, as a bulldog's does. */
  const glare = (x, y, a, { iris, lid, ed, r = 25, flip = false, white = '' }) => `<g transform="translate(${x} ${y}) scale(1.14)"><path d="M-44 20Q-26 -10 6 -20Q38 -25 60 -12Q52 18 20 28Q-12 34 -44 20Z" fill="${ed}"/><clipPath id="fx-glare"><path d="M-32 16Q-16 -8 10 -15Q36 -18 51 -8Q44 14 18 21Q-8 26 -32 16Z"/></clipPath><g clip-path="url(#fx-glare)"><path d="M-44 -24H60V30H-44Z" fill="${white || iris[1]}"/>${white ? '' : '<path d="M-44 -24H60V30H-44Z" fill="#160804" opacity=".55"/>'}<g${flip ? ' transform="translate(20 0) scale(-1 1)"' : ''}><g style="${a.look || ''}"><circle cx="10" cy="2" r="${r}" fill="${iris[1]}" stroke="#160804" stroke-width="3" stroke-opacity=".7"/><path d="M${n(10 - r * 0.76)} 5A${n(r * 0.78)} ${n(r * 0.78)} 0 0 0 ${n(10 + r * 0.76)} 5Q10 15 ${n(10 - r * 0.76)} 5Z" fill="${iris[0] === iris[1] ? '#fff' : iris[0]}" opacity="${iris[0] === iris[1] ? 0.45 : 0.9}"/><ellipse cx="10" cy="2" rx="8" ry="10.5" fill="#0c0710"/><circle cx="19" cy="-3" r="4.8" fill="#fff"/><circle cx="3" cy="10" r="2.2" fill="#fff" opacity=".8"/></g></g><path d="M-40 18Q-20 -12 8 -19Q36 -24 60 -14V-3Q34 -8 12 -3Q-14 4 -32 20Z" fill="#000" opacity=".36"/></g><path d="M-54 34Q-44 6 -14 -14Q22 -36 72 -36Q60 -16 50 -10Q28 -14 8 -8Q-20 2 -36 24Z" fill="${ed}"/>${a.lid ? `<path d="M-36 18Q-18 -10 8 -18Q36 -22 55 -10Q46 17 18 24Q-10 29 -36 18Z" fill="${lid}" style="transform-origin:0px -20px;${a.lid}"/>` : ''}</g>`;
  /** The pair of them. The iris is turned back over in the mirrored eye, so that both look, and catch the light, the same way. */
  const eyes = (x, y, a, o) => `<g transform="scale(-1 1) translate(-1.5 0)">${glare(x, y, a, { ...o, flip: true })}</g><g transform="translate(-1.5 0)">${glare(x, y, a, o)}</g>`;
  /** A lower jaw and the mouth it opens. Shut, it slides up behind the lip, which cuts it off so that none shows above. */
  const jawOf = (a, art) => `<clipPath id="fx-lip"><path d="M-10 434H320V760H-10Z"/></clipPath><g clip-path="url(#fx-lip)"><g style="${a.jaw || ''}">${art}</g></g>`;
  const inked = (ed, w = 5) => `stroke="${ed}" stroke-width="${w}" stroke-linejoin="round"`;
  /** The back and shoulders the beasts share, in layered fur. */
  const shoulders = ({ fd, ed, coat, deep }) => halves(P('M0 30Q150 10 262 110Q360 220 372 380Q380 520 330 640V900H0', fd, inked(ed)) + fan(90, 330, 250, 230, -62, 62, 12, 78, 46, deep, ed, 26) + fan(70, 340, 205, 190, -58, 70, 11, 82, 48, coat, ed, 28));
  /** A big cat on the prowl, head on: a tiger by default, or a lion, cougar, panther, leopard or bobcat by its coat. */
  function cat(a = {}, { st = 'tiger', f = ['#8a3a08', '#f07f18', '#ffa63a'], ear = '#c9640f', ch = '#fff3e2', k = '#120a14', br = '#f08a24', sh = '#a84a0c', lidc = '#d9730f', nose = '#e0707a', mz = '#fffaf0', chin = ch, mane = '', maneD = '', tuft: ears = '' } = {}) {
    // Each cat's own eyes: gold for a tiger, amber for a lion, green-gold for the spotted ones, and so on. [glow, iris]
    const iris = mane ? ['#ffdf8a', '#d98a1a'] : { tiger: ['#fff2a0', '#f2bc1e'], spots: ['#f2f8b0', '#a9b83a'], plain: ['#fff6b0', '#f5c81e'], bob: ['#fff0a8', '#d8ac2c'] }[st] || ['#ffeaa8', '#dda032'];
    const ed = k, [fd, fm, fl] = f, tiger = st === 'tiger';
    const coat = tiger ? [fm, fm, ed, fm, sh] : [fm, sh, fl];
    const spot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${sh}" stroke="${ed}" stroke-width="${n(r * 0.6)}" stroke-dasharray="${n(r * 1.3)} ${n(r * 0.6)}"/>`;
    const back = shoulders({ fd, ed, coat, deep: tiger ? [fd, ed, sh] : [fd, sh] });
    const ruffs = mane
      ? fan(0, 290, 250, 240, -100, 84, 16, 150, 62, [maneD, mane], ed) + fan(0, 290, 205, 200, -98, 88, 15, 132, 58, [mane, maneD, mane], ed) + fan(0, 300, 170, 170, -96, 90, 14, 110, 50, [mane, fd], ed)
      : fan(0, 320, 190, 170, 2, 92, 9, 118, 50, [sh, fd], ed) + fan(0, 320, 172, 150, -8, 88, 10, 110, 48, tiger ? [ch, ch, ed] : [ch, fl], ed);
    const earArt = (ears ? tuft(224, 20, -58, 84, 22, ears, ed) : '') + P('M104 130Q118 20 196 -2Q276 12 262 132Q254 180 214 214Z', ear, `stroke="${ed}" stroke-width="5"`) + P('M142 120Q156 52 202 38Q242 58 232 128Q222 158 198 176Z', ed) + [-118, -100, -84].map((q, i) => tuft(172 + i * 16, 150, q, 74 - i * 6, 18, '#f4e2cc', ed)).join('');
    const skull = P('M0 66Q100 58 176 124Q250 196 246 290Q238 372 178 420L0 440', fm, `stroke="${ed}" stroke-width="5"`) + P('M0 68Q88 62 158 120Q96 128 60 200Q30 170 0 168Z', fd) + P('M210 190Q250 250 238 320Q222 380 178 418Q214 330 192 250Z', sh);
    const marks = tiger ? ['M0 72Q16 112 8 168L0 190Z', 'M30 70Q72 98 70 148Q50 118 18 98Z', 'M84 82Q130 112 130 166Q108 130 66 108Z', 'M26 124Q60 148 62 196Q42 168 14 154Z', 'M140 112Q184 152 186 206Q160 166 118 138Z', 'M246 262Q212 246 182 260Q216 270 238 300Z', 'M240 330Q206 306 168 318Q204 332 222 366Z', 'M196 404Q176 364 138 362Q168 384 176 424Z'] : st === 'bob' ? ['M34 70Q66 110 56 176Q38 130 20 100Z', 'M92 84Q126 130 116 180Q98 138 70 110Z', 'M246 262Q212 246 182 260Q216 270 238 300Z', 'M240 330Q206 306 168 318Q204 332 222 366Z'] : st === 'plain' ? [] : [];
    const spots = st === 'spots' ? [[26, 96, 10], [66, 92, 10], [104, 116, 11], [44, 134, 10], [86, 156, 10], [146, 150, 11], [26, 176, 8], [212, 226, 10], [224, 276, 11], [206, 322, 10], [200, 372, 11], [170, 392, 9]].map(([x, y, r]) => spot(x, y, r)).join('') : '';
    const mask = P('M70 232Q112 184 176 192Q206 206 210 232Q170 214 126 226Q92 238 70 262Z', ch) + P('M92 322Q160 330 206 280Q232 320 214 366Q186 424 130 430Q110 380 92 322Z', ch);
    const bridge = P('M0 150Q40 196 46 272Q74 322 82 374L0 390Z', br) + P('M46 272Q74 322 82 374L60 380Q58 326 34 280Z', sh) + line('M20 300Q40 306 52 322M18 326Q42 330 60 348M20 352Q40 352 56 366', ed, 5);
    const inner = jawOf(a, `${P('M0 430Q92 430 150 462Q164 540 112 606Q62 640 0 640', '#2c0610', `stroke="${ed}" stroke-width="5"`)}${P('M0 520Q48 500 66 548Q70 600 0 612Z', '#e05a6c')}${line('M0 524V600', '#a8324a', 6)}${P('M66 606Q58 548 88 516Q108 556 104 592Z', '#fffdf2', `stroke="${ed}" stroke-width="3"`)}${P('M4 604q8 -24 20 -2zM26 604q9 -24 22 -4z', '#fffdf2')}${P('M0 598Q70 600 104 556L146 500Q166 560 124 622Q70 662 0 662', chin, `stroke="${ed}" stroke-width="5"`)}`);
    const teeth = P('M52 452Q60 462 100 466Q104 530 82 566Q58 524 52 452Z', '#fffdf2', `stroke="${ed}" stroke-width="3"`) + P('M88 464L100 466Q104 530 82 566Q92 516 88 464Z', '#d8cbaa') + P('M4 448q9 26 20 2zM26 450q9 26 22 4z', '#fffdf2');
    const pads = P('M0 386Q72 358 134 394Q176 426 160 476Q128 492 92 474Q44 448 0 458', mz, `stroke="${ed}" stroke-width="4"`) + [[84, 406], [114, 412], [142, 428], [88, 430], [118, 438], [144, 454]].map(([x, y]) => dot(x, y, 4.5, ed)).join('')
      + P('M0 354Q46 344 70 360Q72 388 38 404Q14 412 0 424', nose, `stroke="${ed}" stroke-width="4"`) + P('M28 384Q48 370 60 380Q52 396 34 398Z', '#3a0c16') + P('M4 360Q38 354 56 364Q34 370 4 368Z', '#fff', 'opacity=".4"') + line('M0 420V456', ed, 6);
    const wh = [[150, 418, 330, 372], [158, 436, 346, 420], [154, 456, 330, 474]].map(([x, y, u, v]) => line(`M${x} ${y}Q${(x + u) / 2} ${(y + v) / 2 - 22} ${u} ${v}`, '#fff', 3.2)).join('');
    return `<g transform="translate(480 0)">${back}${halves(ruffs)}${halves(earArt + skull + marks.map((d) => P(d, ed)).join('') + spots + mask + bridge)}${eyes(118, 258, a, { iris, lid: lidc, ed })}${halves(inner)}${halves(teeth)}${halves(pads + wh)}</g>`;
  }

  /** A bear rearing up: small round ears, a long pale muzzle and a coat in heavy shags. */
  function bear(a = {}, { f = '#7a4a2a', fd = '#54301a', m = '#c99a68', k = '#1a1010', iris = '#a8621e', hi = '#9a6438' } = {}) {
    const ed = k;
    const back = shoulders({ fd, ed, coat: [f, hi, f], deep: [fd, f] });
    const ruffs = fan(0, 310, 214, 190, -38, 92, 13, 112, 58, [fd, f], ed) + fan(0, 320, 184, 168, -20, 92, 11, 106, 56, [f, hi, f], ed);
    const earArt = P('M116 128Q106 24 178 10Q258 8 262 88Q258 148 206 180Z', fd, inked(ed)) + P('M146 118Q140 54 184 42Q230 44 230 94Q224 130 194 150Z', ed) + [-110, -92, -74].map((q, i) => tuft(166 + i * 16, 148, q, 64, 20, m, ed)).join('');
    const skull = P('M0 76Q100 66 172 126Q244 196 240 292Q230 372 166 420L0 440', f, inked(ed)) + P('M0 78Q94 70 160 122Q92 136 66 210Q30 186 0 184Z', hi) + P('M206 186Q246 246 234 316Q216 378 166 418Q206 330 190 250Z', fd)
      + [[40, 84, 78], [84, 92, 66], [124, 110, 54], [20, 122, 86], [66, 130, 72]].map(([x, y, q]) => tuft(x, y, q, 54, 20, fd, ed)).join('')
      + [[206, 236, 62], [212, 286, 78], [196, 334, 100]].map(([x, y, q]) => tuft(x, y, q, 66, 28, f, ed)).join('');
    const bridge = P('M0 190Q48 214 62 280Q96 320 104 384L0 396Z', m) + P('M62 280Q96 320 104 384L82 388Q80 330 48 290Z', fd, 'opacity=".55"') + line('M26 306Q50 310 66 328M22 332Q48 334 74 354M24 358Q46 358 66 372', ed, 5);
    const inner = jawOf(a, `${P('M0 430Q92 430 146 462Q158 540 108 606Q60 640 0 640', '#2c0610', inked(ed))}${P('M0 516Q50 498 68 546Q70 602 0 612Z', '#d9505f')}${line('M0 522V600', '#a8324a', 6)}${P('M66 608Q60 552 88 524Q106 560 102 594Z', '#fffdf2', inked(ed, 3))}${P('M4 606q8 -24 20 -2zM26 606q9 -24 22 -4z', '#fffdf2')}${P('M0 600Q70 602 102 558L142 500Q162 562 120 624Q68 664 0 664', m, inked(ed))}`);
    const teeth = P('M54 456Q66 466 102 468Q104 522 84 554Q62 520 54 456Z', '#fffdf2', inked(ed, 3)) + P('M90 467L102 468Q104 522 84 554Q94 510 90 467Z', '#d8cbaa') + P('M4 448q9 26 20 2zM26 450q9 26 22 4z', '#fffdf2');
    const snout = P('M0 380Q84 352 138 396Q170 430 152 476Q122 492 90 474Q44 448 0 458', m, inked(ed, 4)) + [[92, 414], [120, 424], [96, 440], [128, 450]].map(([x, y]) => dot(x, y, 4.5, ed)).join('')
      + P('M0 336Q64 326 88 352Q92 388 52 406Q20 416 0 426', ed) + P('M6 346Q52 340 70 356Q40 366 6 362Z', '#8a8290') + P('M34 380Q58 364 70 376Q60 396 42 396Z', '#000') + line('M0 420V456', ed, 7);
    return `<g transform="translate(480 0)">${back}${halves(ruffs)}${halves(earArt + skull + bridge)}${eyes(116, 262, a, { iris: [iris, iris], lid: f, ed })}${halves(inner)}${halves(teeth)}${halves(snout)}</g>`;
  }
  /** A wolf, husky, coyote or fox leaping: pricked ears, a pale mask and a narrow snarling muzzle. `m` is the mask, `k` the dark markings. */
  function wolf(a = {}, { f = '#8d98ad', fd = '#5c667c', m = '#f4f6fa', k = '#2a3040', iris = '#f0b429', ear = '#e8c9c0', nose = '#15151a' } = {}) {
    const ed = '#10131c';
    const back = shoulders({ fd, ed, coat: [f, fd, f], deep: [fd, k] });
    const ruffs = fan(0, 300, 214, 190, -34, 92, 14, 140, 48, [fd, k, f], ed) + fan(0, 310, 180, 170, -14, 92, 12, 134, 46, [f, m], ed) + fan(0, 320, 140, 140, 10, 92, 9, 120, 44, [m, m, f], ed);
    const earArt = P('M84 146Q104 -20 182 -82Q260 10 244 190Z', fd, inked(ed)) + P('M120 130Q138 20 184 -36Q226 40 218 156Z', ear) + [-106, -92, -78, -66].map((q, i) => tuft(134 + i * 20, 158, q, 88 - i * 12, 22, m, ed)).join('');
    const skull = P('M0 92Q90 82 164 140Q232 206 236 288Q206 350 150 410L0 436', f, inked(ed)) + P('M0 94Q60 88 104 110Q70 168 60 244Q30 210 0 206Z', k) + P('M196 172Q236 232 236 288Q214 336 176 380Q200 296 174 226Z', fd)
      + [[34, 96, 84], [74, 102, 70], [112, 118, 58]].map(([x, y, q]) => tuft(x, y, q, 58, 20, fd, ed)).join('')
      + P('M72 216Q112 176 178 190Q202 204 208 228Q164 212 124 222Q92 232 72 254Z', m) + P('M84 312Q150 322 232 288Q218 352 170 396Q140 428 108 420Q100 370 84 312Z', m);
    const bridge = P('M0 200Q36 214 46 276Q66 330 76 384L0 396Z', fd) + P('M0 206Q18 220 24 280Q30 330 34 372L0 376Z', f) + line('M26 314Q46 318 56 334M28 338Q48 342 64 360M30 362Q48 364 62 378', ed, 5);
    const inner = jawOf(a, `${P('M0 430Q80 430 124 462Q136 540 92 606Q50 640 0 640', '#2c0610', inked(ed))}${P('M0 506Q38 490 52 540Q56 602 0 614Z', '#e05a6c')}${line('M0 512V602', '#a8324a', 6)}${P('M54 608Q48 556 74 524Q90 560 86 596Z', '#fffdf2', inked(ed, 3))}${P('M4 606q7 -22 17 -2zM22 606q8 -22 19 -4zM92 556l8 -26l10 8z', '#fffdf2')}${P('M0 602Q56 602 86 556L120 498Q138 562 102 626Q56 664 0 664', m, inked(ed))}`);
    const teeth = P('M44 454Q54 464 82 466Q86 526 66 562Q48 522 44 454Z', '#fffdf2', inked(ed, 3)) + P('M70 465L82 466Q86 526 66 562Q76 512 70 465Z', '#d8cbaa') + P('M4 448q8 24 17 2zM22 450q8 24 19 4zM92 468l8 26l10 -22zM112 474l6 20l8 -18z', '#fffdf2');
    const snout = P('M0 382Q62 362 106 394Q146 426 134 476Q108 490 76 472Q38 448 0 458', m, inked(ed, 4)) + [[72, 410], [98, 420], [76, 434], [106, 446]].map(([x, y]) => dot(x, y, 4, ed)).join('')
      + P('M0 340Q52 332 72 354Q76 386 42 404Q16 412 0 424', nose, inked(ed, 4)) + P('M6 350Q42 344 56 358Q34 366 6 364Z', '#8a90a8') + P('M28 378Q48 364 58 376Q50 392 34 392Z', '#000') + line('M0 420V456', ed, 6);
    return `<g transform="translate(480 0)">${back}${halves(ruffs)}${halves(earArt + skull + bridge)}${eyes(118, 258, a, { iris: [iris, iris], lid: f, ed })}${halves(inner)}${halves(teeth)}${halves(snout)}</g>`;
  }
  /** A bulldog charging: loose jowls, an underbite, folded ears and a deep chest. `p` patches one eye. */
  function bulldog(a = {}, { f = '#f6efe4', fd = '#d3bfa6', p = '', k = '#2a2022', iris = '#8a5a2a' } = {}) {
    const ed = k;
    const back = halves(P('M0 120Q230 130 320 260Q440 330 456 520V900H0Z', f, inked(ed)) + P('M300 250Q352 350 322 480Q300 580 220 660V900H400Q300 700 372 520Q392 380 300 250Z', fd) + line('M392 420Q420 520 400 640', ed, 6));
    const chest = halves(P('M0 130Q262 130 312 290Q340 440 276 590Q200 690 0 700Z', f, inked(ed)) + P('M286 250Q318 420 262 560Q220 650 130 690Q220 690 276 590Q340 440 286 250Z', fd) + line('M296 330Q310 420 284 500', ed, 5));
    const side = (patch) => P('M0 74Q120 58 206 122Q276 190 282 290Q300 380 264 470L0 480', f, inked(ed)) + (patch ? P('M70 232Q84 130 170 116Q262 150 274 262Q250 328 176 322Q92 312 70 232Z', patch) : '')
      + P('M248 190Q284 250 284 320Q296 390 264 468Q262 350 226 262Z', fd) + P('M136 96Q186 22 274 44Q336 74 342 148Q308 136 290 160Q262 194 214 176Q160 150 136 96Z', patch || fd, inked(ed)) + P('M182 92Q232 62 280 82Q308 100 316 126Q286 120 272 142Q226 138 182 92Z', '#b98078')
      + line('M52 92Q92 116 96 170M74 196Q40 220 36 262', ed, 6) + line('M206 300Q236 330 232 372M180 318Q206 340 206 380', fd, 8);
    const eye = (lid, flip) => glare(134, 250, a, { iris: [iris, iris], lid, ed, flip, r: 27, white: '#f4ece0' });
    const jaw = jawOf(a, `${P('M0 430Q110 430 176 470Q186 560 130 612Q66 642 0 642', '#2c0610', inked(ed))}${P('M0 530Q60 512 80 560Q76 612 0 618Z', '#e0707a')}${line('M0 536V606', '#a8324a', 6)}${P('M66 626Q60 576 80 544Q100 578 102 622Z', '#fffdf2', inked(ed, 3))}${P('M4 616q12 -36 28 0zM34 616q12 -36 28 0z', '#fffdf2')}${P('M0 606Q96 608 140 556L190 486Q212 570 148 634Q84 672 0 672', f, inked(ed))}${line('M0 642Q60 648 104 628', fd, 6)}`);
    const fangs = P('M100 440H150Q152 510 126 552Q104 512 100 440Z', '#fffdf2', inked(ed, 3)) + P('M138 440H150Q152 510 126 552Q140 508 138 440Z', '#d8cbaa');
    const jowl = P('M0 312Q66 290 116 326Q226 342 262 430Q284 520 244 574Q206 594 176 548Q160 500 120 480Q60 458 0 462', f, inked(ed)) + P('M120 480Q160 500 176 548Q206 594 244 574Q268 540 268 486Q250 552 214 542Q190 480 120 462Q60 446 0 450V462Q60 458 120 480Z', fd)
      + line('M78 330Q160 322 206 372M120 372Q196 384 220 448', fd, 8) + [[104, 400], [138, 414], [112, 436], [158, 446], [188, 470]].map(([x, y]) => dot(x, y, 5, ed)).join('')
      + P('M0 288Q64 276 90 306Q96 348 50 370Q18 380 0 388', ed) + P('M8 298Q50 290 68 308Q40 318 8 314Z', '#8d7c84') + P('M32 340Q58 322 74 336Q64 358 44 358Z', '#000') + line('M0 384V462', ed, 7);
    return `<g transform="translate(480 0)">${back}${chest}<g transform="scale(-1 1) translate(-1.5 0)">${side('')}${eye(f, true)}</g><g transform="translate(-1.5 0)">${side(p)}${eye(p || f)}</g>${halves(jaw)}${halves(fangs)}${halves(jowl)}</g>`;
  }
  /** A ram or a bull, head on. `horn` curls (ram), sweeps wide (longhorn) or hooks up (bull, buffalo). */
  function horned(a = {}, { f = '#e8dcc6', fd = '#b9a684', k = '#2a2022', horn = 'ram', iris = horn === 'ram' ? '#e0a32e' : '#8a4e24', hc = '#c9a46a', hd = '#8a6636', m = '', ring = '' } = {}) {
    const ribs = (pts) => pts.map(([x, y, r, q]) => `<path d="M${x - r} ${y}Q${x} ${y - r * 0.5} ${x + r} ${y}" transform="rotate(${q} ${x} ${y})" fill="none" stroke="${hd}" stroke-width="7" stroke-linecap="round"/>`).join('');
    const horns = { ram: `<path d="M110 70Q170 -60 320 -30Q470 20 470 200Q460 380 330 392Q226 380 236 280Q258 226 312 246Q338 268 320 300Q380 290 376 200Q360 90 260 96Q190 104 158 166Z" fill="${hc}" stroke="${hd}" stroke-width="8" stroke-linejoin="round"/>${ribs([[178, 54, 46, -40], [238, 28, 54, -12], [308, 34, 56, 18], [372, 76, 54, 46], [418, 140, 50, 72], [428, 214, 46, 96], [406, 286, 44, 124], [352, 340, 40, 156], [284, 342, 34, 200]])}`,
      long: `<path d="M120 90Q260 110 380 60Q520 -10 640 -120Q600 60 470 140Q330 210 130 170Z" fill="#f4ead2" stroke="#a08a62" stroke-width="7" stroke-linejoin="round"/><path d="M560 -60Q610 -90 640 -120Q628 -60 596 -6Z" fill="#3a2a20"/>`,
      bull: `<path d="M130 80Q280 90 340 20Q372 -50 356 -140Q450 -40 420 70Q370 180 140 166Z" fill="#f4ead2" stroke="#a08a62" stroke-width="7" stroke-linejoin="round"/><path d="M350 -70Q362 -110 356 -140Q396 -100 412 -50Z" fill="#3a2a20"/>` }[horn];
    const half = (horn === 'ram' ? '' : horns) + P('M170 170Q260 150 352 190Q360 250 270 262Q210 258 168 230Z', fd) + P('M190 190Q260 176 320 200Q310 232 250 236Z', '#d99a8a')
      + P('M0 -10Q110 -16 166 70Q206 150 196 240Q188 360 150 470Q136 570 90 606H0', f, inked(k)) + P('M166 70Q206 150 196 240Q188 360 150 470Q136 570 90 606H60Q112 470 124 330Q150 190 166 70Z', fd) + (m ? P(m, '#fff') : '')
      + P('M66 176Q110 160 170 190Q120 180 76 204Z', fd) + (horn === 'ram' ? horns : '');
    const nose = P('M0 420Q90 410 128 470Q140 540 92 580Q50 604 0 604Z', horn === 'ram' ? f : '#d9a08c') + P('M36 486Q64 462 92 484Q94 512 66 520Q44 512 36 486Z', k) + line('M0 540Q40 566 84 548M0 510V542', k, 7);
    const ed = k, back = P('M0 10Q170 -6 300 120Q392 250 400 420L372 640V900H0', fd, inked(ed)) + fan(90, 320, 290, 250, -70, 66, 13, 92, 54, [fd, f], ed, 24) + fan(50, 330, 220, 210, -40, 84, 12, 116, 58, [f, fd, f], ed, 10) + fan(20, 340, 160, 200, -10, 88, 10, 118, 52, [fd, f], ed);
    return `<g transform="translate(480 0)">${halves(back)}${halves(half)}${eyes(118, 232, a, { iris: [iris, iris], lid: f, ed: k })}${P('M-90 -30Q-60 60 -40 40Q-20 110 0 70Q20 110 40 40Q60 60 90 -30Z', fd)}${halves(nose)}${ring ? `<path d="M-40 530Q-46 620 0 624Q46 620 40 530" fill="none" stroke="${ring}" stroke-width="13" stroke-linecap="round"/>` : ''}</g>`;
  }

  /* ---------------- whole animals, galloping right ---------------- */
  const limb = (x, y, a, b, c, hoof, an, len = 1, th = 1) => `<g style="transform-origin:${x}px ${y}px;${an ? `animation:${an}` : `transform:rotate(${a}deg)`}"><path d="M${x - 15 * th} ${y - 16}Q${x} ${y - 24} ${x + 16 * th} ${y - 14}L${x + 8 * th} ${y + 38 * len}L${x - 7 * th} ${y + 38 * len}Z" fill="${c}"/><g style="transform-origin:${x}px ${y + 34 * len}px;transform:rotate(${b}deg)"><path d="M${x - 7 * th} ${y + 30 * len}H${x + 8 * th}L${x + 5 * th} ${y + 72 * len}H${x - 5 * th}Z" fill="${c}"/><path d="M${x - 7 * th} ${y + 70 * len}H${x + 7 * th}L${x + 12 * th} ${y + 84 * len}H${x - 8 * th}Z" fill="${hoof}"/></g></g>`;
  function horse(k, { f = '#7a4526', fd = '#532c17', hi = '#a8683c', mane = '#1e120d', hoof = '#17100d', sock = '', blaze: bl = '', tack = '' } = {}) {
    const s = sock || hoof;
    return limb(112, 156, 38, 30, fd, s, k && k[1], 1.16, 0.86) + limb(262, 164, -52, 34, fd, s, k && k[0], 1.16, 0.8)
      + P('M62 104Q20 70 -24 92Q-44 110 -30 138Q-20 112 6 116Q-16 130 -8 156Q12 128 40 134Q56 126 66 120Z', mane)
      + P('M58 124Q54 88 96 80Q150 84 200 82Q240 84 262 62Q286 26 318 12Q338 20 340 40Q322 72 306 112Q300 164 262 180Q206 190 160 170Q118 184 82 172Q58 156 58 124Z', f) + P('M84 172Q118 184 160 170Q206 190 262 180Q292 170 300 140Q262 166 206 162Q150 154 110 160Q92 166 84 172Z', fd) + line('M84 96Q120 88 164 92', hi, 6)
      + limb(86, 156, 58, 40, f, s, k && k[2], 1.18, 0.95) + limb(236, 168, -34, 46, f, s, k && k[3], 1.14, 0.86)
      + P('M306 20Q318 -4 334 -12L338 8Q356 14 372 42L400 76Q408 92 394 98Q378 102 366 92Q346 86 332 70Q314 56 306 20Z', f) + P('M388 74Q402 80 402 92Q392 102 378 96Q376 82 388 74Z', fd) + (bl ? P('M346 16Q362 30 378 60L392 76L380 78Q356 54 342 22Z', bl) : '')
      + P('M320 -8Q292 -10 278 14Q256 22 254 46Q236 52 236 76Q258 74 272 58Q268 76 282 70Q288 50 300 44Q300 54 312 40Q322 20 338 4Z', mane) + dot(352, 38, 5, '#0b0705') + dot(353.5, 36.5, 1.6, '#fff') + line('M382 90Q390 94 398 90', '#0b0705', 2.5)
      + (tack ? line('M330 52Q356 62 376 58M376 58L366 92M330 52L336 8M330 54Q290 100 232 98', tack, 4) : '');
  }
  /** A heavy animal: bull, steer, boar or ram by its head and coat. */
  function beast(k, { kind = 'bull', f = '#4a2f22', fd = '#2e1b13', hi = '#7a5138', hoof = '#17100d', patch = '', horn = '#f4ead2', eye = '#f5c542' } = {}) {
    const body = { bull: 'M52 118Q52 82 92 76Q160 74 214 58Q262 40 300 62Q330 88 318 140Q300 190 250 190Q190 196 130 184Q84 192 62 166Q50 146 52 118Z', boar: 'M60 126Q58 92 100 80Q150 56 210 44Q268 44 306 84Q326 120 306 160Q270 194 206 188Q150 186 120 180Q84 182 68 160Q58 146 60 126Z', ram: 'M62 120Q56 92 84 84Q100 66 124 76Q146 60 168 74Q194 58 214 72Q244 62 258 82Q286 84 288 112Q300 136 282 156Q276 182 246 180Q226 196 202 184Q178 196 156 184Q132 194 114 182Q84 188 78 164Q58 150 62 120Z' }[kind];
    const head = { bull: P('M282 70Q320 52 354 78Q386 104 394 142Q394 164 376 168Q350 170 334 150Q300 140 284 110Z', f) + P('M372 130Q394 130 396 150Q392 168 376 168Q362 160 364 142Z', '#c99a86') + dot(384, 148, 4, hoof) + P('M344 72Q384 66 396 22Q376 40 334 46Q326 60 344 72Z', horn) + P('M300 74Q280 78 268 96Q288 104 308 90Z', fd) + dot(346, 104, 5, eye) + dot(347, 105, 2.8, '#0b0705'),
      boar: P('M276 80Q320 66 350 100L402 138Q410 156 396 166Q376 172 356 162Q320 170 290 146Z', f) + P('M394 136Q408 146 406 160Q400 170 390 166Q384 150 394 136Z', '#c98a7c') + P('M364 160Q378 140 372 122Q396 138 384 166Z', '#fffdf4') + P('M296 82Q300 52 322 44Q330 70 322 90Z', fd) + dot(346, 116, 5, eye) + dot(347, 117, 2.8, '#0b0705') + P('M96 82L92 58L112 74L116 46L134 66L142 36L158 58L172 28L186 52L204 26L214 50L236 28L242 54L264 40L266 62L288 62L296 90Q200 44 96 82Z', fd),
      ram: P('M272 86Q306 68 334 92Q362 120 374 146Q374 162 356 164Q334 164 320 148Q286 146 274 120Z', fd) + P('M360 142Q374 144 374 154Q368 164 356 164Q350 154 360 142Z', hoof) + dot(338, 112, 5, eye) + dot(339, 113, 2.8, '#0b0705') + `<path d="M314 92Q290 48 252 66Q222 92 244 128Q274 146 290 120Q288 100 270 104" fill="none" stroke="${horn}" stroke-width="19" stroke-linecap="round"/><path d="M300 74l-10 14M276 60l-2 18M250 70l10 12M236 92l16 4M242 120l14 -8M266 132l2 -16" stroke="#8a6636" stroke-width="4" stroke-linecap="round"/>` }[kind];
    return limb(104, 166, 38, 30, fd, hoof, k && k[1]) + limb(258, 172, -52, 34, fd, hoof, k && k[0]) + (kind === 'ram' ? '' : line('M58 108Q30 92 22 60', f, 6) + P('M26 70Q8 56 16 36Q32 48 32 66Z', fd))
      + P(body, f) + (patch ? P(patch, '#fffaf0') : '') + line(kind === 'ram' ? 'M96 98q12 -14 26 0M150 90q14 -14 28 0M204 92q14 -12 28 2M110 136q14 -12 28 0M170 134q14 -12 28 0M226 136q12 -12 26 0' : 'M88 96Q130 86 176 88', hi, 6)
      + limb(80, 164, 58, 40, f, hoof, k && k[2]) + limb(232, 176, -34, 46, f, hoof, k && k[3]) + head;
  }

  /* ---------------- things ---------------- */
  /** A big bell swinging in a timber frame, its mouth at y 560 or so. */
  function belfry(S, x, { c = '#c99a2e', d = '#8a6418', wood = '#5a3a22', y = 404, k = 1, ring = '#ffd23f' } = {}) {
    const sw = S.kf('0%,100%{rotate:-24deg}50%{rotate:24deg}'), clap = S.kf('0%,100%{rotate:16deg}50%{rotate:-16deg}'), wave = S.kf('0%{scale:.3;opacity:.9}100%{scale:1.9;opacity:0}');
    up(S, `<g transform="translate(${x} ${y}) scale(${k})">${[0, 0.5].map((z) => `<circle cy="84" r="120" fill="none" stroke="${ring}" stroke-width="5" style="transform-origin:0 84px;animation:${wave} 1.2s ease-out ${z}s infinite"/>`).join('')}${P('M-112 200L-96 -6H-78L-84 200ZM112 200L96 -6H78L84 200Z', wood)}<rect x="-118" y="-16" width="236" height="20" rx="4" fill="${wood}"/><rect x="-118" y="-16" width="236" height="6" rx="3" fill="#fff" opacity=".18"/><g style="transform-origin:0 0;animation:${sw} 1.2s ease-in-out infinite"><g style="transform-origin:0 30px;animation:${clap} 1.2s ease-in-out infinite"><path d="M0 30V140" stroke="#3a2a1a" stroke-width="7"/><circle cy="146" r="14" fill="#3a2a1a"/></g><path d="M-16 4H16V20H-16Z" fill="${d}"/><path d="M-26 20Q-30 14 0 12Q30 14 26 20Q50 50 52 92Q56 116 78 128V138H-78V128Q-56 116 -52 92Q-50 50 -26 20Z" fill="${c}"/><path d="M26 20Q50 50 52 92Q56 116 78 128V138H30Q34 70 8 13Q24 14 26 20Z" fill="${d}"/><path d="M-30 34Q-40 60 -40 92" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5" fill="none"/><path d="M-60 118H60" stroke="${d}" stroke-width="4"/></g></g>`);
  }
  /** A helmet seen from the side, facing right, on a 240 by 240 box: a Spartan's or Trojan's crest, or a knight's visor. */
  function helm({ c = '#c9ced8', d = '#8d98ad', crest = '#18453b', cd = '#0c2a22', kind = 'spartan', slit = '#120d14' } = {}) {
    const plume = `<path d="M58 78Q40 20 110 8Q190 -4 214 62Q224 90 214 112Q204 58 150 44Q96 40 84 92Q70 150 46 196Q16 204 8 184Q52 140 58 78Z" fill="${crest}"/><path d="${row(9, 0, 1, (_, i) => `M${n(92 + i * 12)} ${n(46 - Math.sin(i / 2.6) * 12 + i * 1.6)}l${n(-9 + i * 3)} -${26 - i}`)}M72 92l-20 -12M66 120l-22 -8M58 146l-22 -4M46 170l-22 2" stroke="${cd}" stroke-width="4" stroke-linecap="round"/>`;
    if (kind === 'knight') return `<path d="M70 60Q20 20 30 120Q40 60 92 52Z" fill="${crest}"/><path d="M62 104Q60 34 132 32Q200 36 204 104V176Q196 214 150 226Q96 222 70 190Z" fill="${c}"/><path d="M110 96H220L232 132L204 196L150 210L112 178Z" fill="${d}"/><path d="M122 118H222" stroke="${slit}" stroke-width="13"/>${row(5, 146, 15, (x) => `<path d="M${x} 148V186" stroke="${slit}" stroke-width="5" stroke-linecap="round"/>`)}<circle cx="104" cy="112" r="10" fill="#e8c474"/>`;
    return `${plume}<path d="M72 112Q70 44 138 42Q206 48 210 112L214 130L198 126L196 176L176 222L160 168Q158 142 176 128L132 120Q138 168 126 226Q84 214 66 220Q84 170 72 112Z" fill="${c}"/><path d="M72 112Q70 44 138 42Q110 62 104 120Q112 180 96 218Q84 214 66 220Q84 170 72 112Z" fill="${d}"/><path d="M132 120Q160 104 198 126L176 130Q156 142 132 120Z" fill="${slit}"/><path d="M146 46Q196 58 204 108" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><path d="M84 124Q140 96 212 118" stroke="#e8c474" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }
  /** A steam engine facing right, on a 420 by 190 box. */
  const engine = (S, { c = '#1b1f29', t = '#e8b838', w = '#c9ced8', red = '#c8102e' } = {}) => { const roll = S.kf('to{rotate:360deg}'), wheel = (x, r) => `<g style="transform-origin:${x}px ${186 - r}px;animation:${roll} .7s linear infinite"><circle cx="${x}" cy="${186 - r}" r="${r}" fill="${c}" stroke="${t}" stroke-width="5"/>${row(4, 0, 1, (_, i) => `<path d="M${x - r} ${186 - r}H${x + r}" stroke="${w}" stroke-width="3" transform="rotate(${i * 45} ${x} ${186 - r})"/>`)}</g>`; return `<path d="M6 48H120V150H6Z" fill="${c}"/><path d="M0 36H128V50H0Z" fill="${t}"/><path d="M24 62H58V98H24ZM70 62H104V98H70Z" fill="#ffe0a8"/><path d="M116 74H330Q350 76 350 108T330 142H116Z" fill="${c}"/><path d="M330 74Q350 76 350 108T330 142Z" fill="${w}"/><path d="M150 74V142M206 74V142M262 74V142" stroke="${t}" stroke-width="5"/><path d="M286 74V40L276 18H326L316 40V74Z" fill="${c}"/><path d="M272 12H330V24H272Z" fill="${t}"/><path d="M196 74Q196 48 214 48T232 74Z" fill="${t}"/><path d="M160 74V58H176V74Z" fill="${t}"/><circle cx="352" cy="62" r="15" fill="#fff6c8" stroke="${t}" stroke-width="5"/><path d="M6 142H362V158H6Z" fill="${red}"/><path d="M350 150L410 186H336Z" fill="${red}"/><path d="M366 158l22 26M356 158l6 26" stroke="${c}" stroke-width="4"/>${wheel(44, 30)}${wheel(122, 30)}${wheel(200, 30)}${wheel(272, 20)}${wheel(318, 20)}<path d="M44 158H200" stroke="${w}" stroke-width="8" stroke-linecap="round"/>`; };
  /** A sailing ship facing right, on a 300 by 260 box; `sail` is its colour and `mark` a drawing on the mainsail. */
  const galleon = ({ hull = '#5a3a22', d = '#3a2414', sail = '#f4ead2', stripe = '', flag = '#15151a', mark = '' } = {}) => `<path d="M150 20V200M78 50V200M222 56V200" stroke="${d}" stroke-width="8"/><path d="M104 44Q196 30 198 42Q218 80 198 120Q150 112 104 122Q126 84 104 44Z" fill="${sail}"/><path d="M108 128Q194 120 200 130Q216 156 200 182Q150 174 104 184Q122 156 108 128Z" fill="${sail}"/><path d="M40 72Q104 62 108 70Q120 100 108 130Q72 124 38 132Q54 100 40 72Z" fill="${sail}"/><path d="M196 78Q252 68 256 78Q268 104 256 134Q226 128 194 136Q208 106 196 78Z" fill="${sail}"/>${stripe ? `<g stroke="${stripe}" stroke-width="12" fill="none"><path d="M128 42Q148 80 128 118M160 38Q180 78 160 115M130 128Q146 156 128 180M164 125Q180 152 166 177M62 70Q74 100 60 128M84 67Q96 98 84 127M216 76Q228 104 214 132M236 74Q248 102 236 130"/></g>` : ''}${mark}<path d="M150 20L190 12L150 4ZM78 50L106 43L78 36ZM222 56L248 49L222 42Z" fill="${flag}"/><path d="M14 184Q70 206 150 202Q230 204 268 176L300 160L276 210Q256 254 220 258H64Q24 240 14 184Z" fill="${hull}"/><path d="M20 204Q70 224 150 220Q236 222 282 198" stroke="#e8b838" stroke-width="5" fill="none"/>${row(5, 70, 36, (x) => R(x, 228, 14, 11, d))}`;
  /** A torch: flame, bowl and handle, its foot at (x, 600). */
  const torch = (S, x, h, { c = '#c9a46a', d = '#8a6636', cs = ['#ff7a18', '#ffd23f'] } = {}) => { const k = S.kf('from{scale:1 .8}to{scale:.94 1.14}'); return `<path d="M${x - 9} 600L${x - 13} ${600 - h + 40}H${x + 13}L${x + 9} 600Z" fill="${c}"/><path d="M${x + 3} 600L${x + 4} ${600 - h + 40}H${x + 13}L${x + 9} 600Z" fill="${d}"/><path d="M${x - 30} ${600 - h + 14}H${x + 30}L${x + 15} ${600 - h + 44}H${x - 15}Z" fill="${c}"/><path d="M${x - 34} ${600 - h + 8}h68v9h-68z" fill="${d}"/><path d="M${x - 26} ${600 - h + 10}C${x - 50} ${600 - h - 30} ${x - 14} ${600 - h - 40} ${x - 14} ${600 - h - 82}C${x + 18} ${600 - h - 60} ${x + 12} ${600 - h - 42} ${x + 24} ${600 - h - 58}C${x + 48} ${600 - h - 22} ${x + 38} ${600 - h} ${x + 24} ${600 - h + 10}Z" fill="${cs[0]}" style="transform-origin:${x}px ${600 - h + 10}px;animation:${k} .32s ease-in-out infinite alternate"/><path d="M${x - 12} ${600 - h + 10}C${x - 24} ${600 - h - 14} ${x - 4} ${600 - h - 22} ${x - 2} ${600 - h - 44}C${x + 18} ${600 - h - 24} ${x + 20} ${600 - h - 6} ${x + 12} ${600 - h + 10}Z" fill="${cs[1]}" style="transform-origin:${x}px ${600 - h + 10}px;animation:${k} .24s ease-in-out infinite alternate"/>`; };

  /* ---------------- neon ----------------
     Line drawings on a 600 by 600 board, for a school to light in its own colour. */
  const NEON = {
    anvil: 'M60 180H210V150H540Q520 250 400 270Q360 290 360 350Q370 410 440 440V490H170V440Q240 410 240 350Q240 290 200 270Q90 260 60 180ZM150 540H470',
    hammers: 'M120 560L380 220M480 560L220 220M330 120L470 230L420 290L280 180ZM270 120L130 230L180 290L320 180Z',
    picks: 'M110 560L400 170M490 560L200 170M240 90Q430 90 540 290Q420 170 240 90ZM360 90Q170 90 60 290Q180 170 360 90Z',
    twister: 'M60 80H540M100 150H520M140 220H460M190 290H430M210 360H380M260 430H370M270 500H330M300 560H310',
    ship: 'M60 420H540L470 540H140ZM300 420V60M180 420V130M420 420V130M220 100Q350 130 380 100Q400 200 380 260Q300 240 220 260Q250 180 220 100ZM120 170Q160 190 190 170M120 340Q160 320 200 340M400 170Q450 190 490 170M400 340Q450 320 490 340',
    wagon: 'M180 400a80 80 0 1 0 1 0M430 400a80 80 0 1 0 1 0M180 400V560M100 480H260M430 400V560M350 480H510M90 390L60 180Q150 60 300 80Q450 60 540 180L510 390ZM180 90L170 390M300 80V390M420 90L430 390',
    horseshoe: 'M150 540H230Q160 400 180 250Q210 120 300 120Q390 120 420 250Q440 400 370 540H450Q540 400 510 220Q460 40 300 40Q140 40 90 220Q60 400 150 540ZM132 300v1M148 210v1M200 125v1M400 125v1M452 210v1M468 300v1',
    shield: 'M300 40Q410 110 530 100Q550 420 300 570Q50 420 70 100Q190 110 300 40ZM300 110V500M110 270H490',
    swords: 'M90 60L430 430M510 60L170 430M90 60L130 150M510 60L470 150M370 490L490 370M230 490L110 370M430 430L520 540M170 430L80 540',
    axe: 'M180 570L390 90L430 110L230 580ZM370 130Q260 60 130 110Q170 200 130 320Q260 300 330 240M430 120L470 60',
    axes: 'M120 570L430 120M480 570L170 120M390 90Q480 40 560 90Q530 200 450 250Q440 160 370 130ZM210 90Q120 40 40 90Q70 200 150 250Q160 160 230 130Z',
    oak: 'M300 570V300M300 420L200 320M300 380L400 290M170 400Q40 380 80 270Q40 160 160 140Q190 40 300 60Q410 40 440 140Q560 160 520 270Q560 380 430 400Q360 440 300 400Q240 440 170 400Z',
    pine: 'M300 30L400 190H350L460 350H390L520 500H330V570H270V500H80L210 350H140L250 190H200Z',
    owl: 'M130 60L220 130Q300 100 380 130L470 60Q510 200 470 330Q480 500 300 570Q120 500 130 330Q90 200 130 60ZM215 170a65 65 0 1 0 1 0M385 170a65 65 0 1 0 1 0M215 220v20M385 220v20M270 300L300 360L330 300M220 430q40 40 80 0q40 40 80 0',
    feather: 'M90 570Q220 340 470 90M140 480Q60 260 320 90Q440 20 530 40Q560 200 470 330Q360 480 200 490M200 400H350M270 300H440M170 310L180 440M270 190L280 300',
    book: 'M300 150Q200 80 50 110V480Q200 450 300 520Q400 450 550 480V110Q400 80 300 150ZM300 150V520M110 200Q180 190 240 220M110 280Q180 270 240 300M360 220Q420 190 490 200M360 300Q420 270 490 280',
    key: 'M180 60a120 120 0 1 0 1 0M180 130a50 50 0 1 0 1 0M262 268L530 540M420 430L490 360M470 480L530 420',
    lantern: 'M220 180H380L420 480H180ZM160 480H440V540H160ZM240 180L270 110H330L360 180M300 110V80M240 80a60 50 0 0 1 120 0M300 240C360 320 360 420 300 420C240 420 240 320 300 240Z',
    lighthouse: 'M230 560L255 220H345L370 560ZM240 220V140H360V220M230 140L300 70L370 140ZM245 320H355M238 430H362M200 170L40 110M200 190L40 240M400 170L560 110M400 190L560 240M170 560H430',
    sunrise: 'M60 420H540M110 480H490M170 540H430M140 420a160 160 0 0 1 320 0M300 200V80M180 240L110 140M420 240L490 140M100 330L20 290M500 330L580 290',
    surf: 'M40 500Q60 180 330 120Q500 100 560 230Q470 170 400 230Q340 300 420 360Q500 400 560 380M130 500Q160 330 300 280M230 500Q250 420 320 380M30 560q67 -50 135 0t135 0t135 0t135 0',
    trident: 'M300 580V120M300 20L340 130H260ZM150 100Q120 330 300 340Q480 330 450 100M150 40L190 140H110ZM450 40L490 140H410ZM230 440H370',
    rose: 'M300 60Q420 40 450 150Q470 290 300 330Q130 290 150 150Q180 40 300 60ZM220 150Q300 90 380 150Q390 230 300 250Q220 230 220 150ZM270 160Q300 190 340 160M300 330V570M300 470Q200 380 120 430Q180 520 300 490M300 420Q390 330 470 380Q430 460 300 450',
    acorn: 'M130 210H470Q480 90 300 80Q120 90 130 210ZM160 210Q160 440 300 540Q440 440 440 210M300 80Q290 30 330 10M200 110L260 210M300 85V210M400 110L340 210',
    corn: 'M300 40Q400 130 390 300Q380 430 300 500Q220 430 210 300Q200 130 300 40ZM300 560Q100 500 90 240Q190 300 250 470M300 560Q500 500 510 240Q410 300 350 470M240 180H360M222 260H378M222 340H378M240 420H360M300 50V490',
    wheat: 'M300 580V180M300 40Q350 100 300 180Q250 100 300 40ZM300 280Q310 180 420 140Q420 250 300 280ZM300 280Q290 180 180 140Q180 250 300 280ZM300 390Q310 290 430 250Q430 360 300 390ZM300 390Q290 290 170 250Q170 360 300 390ZM300 500Q310 400 440 360Q440 470 300 500ZM300 500Q290 400 160 360Q160 470 300 500Z',
    boot: 'M190 40H390Q360 200 380 330Q400 390 520 420Q560 450 540 500H200V550H130V470Q170 300 190 40ZM190 40Q290 90 390 40M540 500H130M240 130L290 220L340 130M220 280q60 -40 120 0',
    stetson: 'M40 340Q150 420 300 420Q450 420 560 340Q580 470 300 490Q20 470 40 340ZM170 400Q160 200 210 130Q260 90 300 140Q340 90 390 130Q440 200 430 400M168 340Q300 380 432 340',
    tricorn: 'M30 250Q180 300 300 180Q420 300 570 250Q520 420 300 440Q80 420 30 250ZM150 290Q200 110 300 100Q400 110 450 290M110 360Q300 410 490 360M420 330L470 280L500 330L450 380Z',
    rocketship: 'M300 30Q400 130 400 300V420H200V300Q200 130 300 30ZM300 190a45 45 0 1 0 1 0M200 320L120 420V510L200 440M400 320L480 420V510L400 440M240 420V470H360V420M250 510L300 590L350 510',
    planet: 'M300 130a170 170 0 1 0 1 0M150 240Q20 250 30 330Q100 420 300 380Q520 330 570 220Q560 160 440 200M160 380L440 210',
    comet: 'M430 60L462 148L556 150L482 208L508 298L430 245L352 298L378 208L304 150L398 148ZM340 300L40 560M420 300L180 570M300 220L40 430',
    gearwheel: 'M260 40H340L352 110L410 134L468 92L508 132L466 190L490 248L560 260V340L490 352L466 410L508 468L468 508L410 466L352 490L340 560H260L248 490L190 466L132 508L92 468L134 410L110 352L40 340V260L110 248L134 190L92 132L132 92L190 134L248 110ZM300 200a100 100 0 1 0 1 0',
    atom: 'M300 270a30 30 0 1 0 1 0M300 190Q570 190 570 300Q570 410 300 410Q30 410 30 300Q30 190 300 190ZM205 245Q340 11 435 66Q530 121 395 355Q260 589 165 534Q70 479 205 245ZM395 245Q260 11 165 66Q70 121 205 355Q340 589 435 534Q530 479 395 245Z',
    compass: 'M300 40a260 260 0 1 0 1 0M300 100L340 260L500 300L340 340L300 500L260 340L100 300L260 260ZM410 190L340 260M190 190L260 260M410 410L340 340M190 410L260 340',
    gate: 'M60 560V220H150V560M450 560V220H540V560M150 250Q300 60 450 250M50 220H160M440 220H550M105 220V150M495 220V150M105 110a20 20 0 1 0 1 0M495 110a20 20 0 1 0 1 0M220 560V210M300 560V170M380 560V210M150 360H450',
    bridge: 'M20 430H580M160 540V90H190V540M410 540V90H440V540M20 330Q120 320 175 100Q300 480 425 100Q480 320 580 330M230 430V260M300 430V300M370 430V260M90 430V300M510 430V300',
    riverboat: 'M40 400H560L530 500H70ZM100 400V320H440V400M140 320V250H400V320M170 250V90H200V250M250 250V90H280V250M150 90H220M230 90H300M440 300a80 80 0 1 0 1 0M440 300V460M360 380H520M40 550q65 -40 130 0t130 0t130 0t130 0',
    loco: 'M60 440H540M90 440V230H260V440M110 180H240V230M260 280H480V440M420 280V180H460V280M400 180H480M310 280V230H350V280M150 400a60 60 0 1 0 1 0M330 420a50 50 0 1 0 1 0M450 420a50 50 0 1 0 1 0M480 400L560 500M130 270H220V340H130Z',
    biplane: 'M40 180H560M40 350H560M120 180V350M220 180V350M380 180V350M480 180V350M300 150Q350 200 340 300L320 480H280L260 300Q250 200 300 150ZM210 500H390M300 80V150M230 100H370',
    hive: 'M220 90H380Q430 110 430 160Q490 180 490 240Q530 270 530 330Q540 400 490 430Q480 500 410 510H190Q120 500 110 430Q60 400 70 330Q70 270 110 240Q110 180 170 160Q170 110 220 90ZM170 160H430M110 240H490M72 335H528M110 430H490M260 510V450a40 40 0 0 1 80 0V510',
    web: 'M300 20V580M20 300H580M100 100L500 500M500 100L100 500M300 210L364 236L390 300L364 364L300 390L236 364L210 300L236 236ZM300 120L427 173L480 300L427 427L300 480L173 427L120 300L173 173ZM300 30L491 109L570 300L491 491L300 570L109 491L30 300L109 109Z',
    saguaro: 'M260 570V110Q260 50 300 50Q340 50 340 110V570M260 400H190Q130 400 130 330V240Q130 205 160 205Q190 205 190 240V330H260M340 350H410V230Q410 190 440 190Q470 190 470 230V350Q470 420 410 420H340M60 570H540',
    citrus: 'M300 60a240 240 0 1 0 1 0M300 110a190 190 0 1 0 1 0M300 120V480M120 300H480M172 172L428 428M428 172L172 428',
    pineapple: 'M300 230Q420 240 420 400Q400 560 300 570Q200 560 180 400Q180 240 300 230ZM200 310L390 500M400 310L210 500M260 240L415 390M340 240L185 390M300 230Q300 120 300 30M300 230Q260 110 190 80M300 230Q340 110 410 80M300 230Q220 170 140 180M300 230Q380 170 460 180',
    knot: 'M300 40Q400 160 300 300Q200 160 300 40ZM300 300Q400 440 300 560Q200 440 300 300ZM40 300Q160 200 300 300Q160 400 40 300ZM300 300Q440 200 560 300Q440 400 300 300ZM300 130a170 170 0 1 0 1 0',
    drumkit: 'M60 200Q300 100 540 200Q540 250 300 300Q60 250 60 200ZM60 200V430Q300 540 540 430V200M60 240L180 480L300 300L420 480L540 240M150 60L300 190M450 60L300 190',
    banjo: 'M200 330a115 115 0 1 0 1 0M200 370a75 75 0 1 0 1 0M270 350L470 120M300 380L500 150M470 120L500 60L560 110L500 150M250 400L170 480',
    horn: 'M50 250L170 270H430L560 130V470L430 330H170L50 350ZM200 270V200M260 270V200M320 270V200M180 330Q170 440 270 440Q370 440 360 330',
    harp: 'M180 540L140 130Q200 40 270 130Q350 220 490 110L260 540ZM200 540V160M240 540V120M290 490V170M340 400V205M390 310V190M440 220V150',
    candle: 'M240 560V260H360V560ZM300 260V220M300 220Q220 150 300 30Q380 150 300 220ZM180 560H420M150 130L90 90M450 130L510 90M140 210H70M460 210H530',
    scales: 'M300 60V540M180 540H420M90 150H510M90 150L30 340H150ZM510 150L450 340H570ZM30 340Q90 420 150 340M450 340Q510 420 570 340',
    spade: 'M300 40Q380 180 500 270Q560 330 500 400Q420 460 330 380Q340 490 400 550H200Q260 490 270 380Q180 460 100 400Q40 330 100 270Q220 180 300 40Z',
    arrow: 'M60 540L500 100M360 70L540 60L530 240ZM60 540L50 430M60 540L170 550M120 480L110 370M120 480L230 490',
    bow: 'M160 50Q520 120 500 300Q520 480 160 550L160 50M60 300H560M490 250L560 300L490 350M60 300L20 260M60 300L20 340M100 300L60 260M100 300L60 340',
    oars: 'M110 560L440 140M490 560L160 140M420 160Q440 60 520 30Q560 90 470 200ZM180 160Q160 60 80 30Q40 90 130 200Z',
    fishy: 'M40 300Q180 130 400 220Q440 240 480 300Q440 360 400 380Q180 470 40 300ZM470 300L570 190V410ZM140 290v1M220 200Q260 300 220 400M300 230Q330 300 300 370',
    bone: 'M150 180Q60 150 80 240Q20 300 110 330Q160 340 190 300L380 480Q350 530 400 560Q470 570 470 500Q560 490 530 420Q500 370 440 400L250 220Q290 160 230 120Q170 100 150 180Z',
    claw: 'M120 40Q210 260 90 560Q260 330 180 40ZM270 40Q360 260 240 560Q410 330 330 40ZM420 40Q510 260 390 560Q560 330 480 40Z',
    antlers: 'M300 520Q240 420 170 400Q60 360 60 160M110 310L40 280M80 240L20 190M170 400Q130 250 190 110M150 240L230 180M300 520Q360 420 430 400Q540 360 540 160M490 310L560 280M520 240L580 190M430 400Q470 250 410 110M450 240L370 180',
    longhorn: 'M20 120Q80 250 220 240Q300 220 380 240Q520 250 580 120Q570 320 400 320L360 520Q300 570 240 520L200 320Q30 320 20 120Z',
    ramhorns: 'M300 200Q190 20 80 140Q0 270 110 400Q220 470 250 350Q250 270 180 290Q150 330 190 350M300 200Q410 20 520 140Q600 270 490 400Q380 470 350 350Q350 270 420 290Q450 330 410 350M240 300L270 540H330L360 300',
    drill: 'M300 30L470 560H130ZM300 30V560M200 340H400M240 220H360M160 460H440M200 340L440 460M400 340L160 460M240 220L400 340M360 220L200 340',
    plow: 'M40 180L250 260L420 480M90 120L300 220L480 440M250 260L210 480Q330 540 480 440M210 480L60 560H540',
    tractor: 'M170 300a130 130 0 1 0 1 0M170 380a50 50 0 1 0 1 0M460 400a80 80 0 1 0 1 0M300 440H380M180 300V120H360V290H520V400M140 120H400M450 290V180',
    gull: 'M40 260Q160 120 300 300Q440 120 560 260Q440 220 340 360Q320 420 260 420Q230 360 260 340Q160 220 40 260Z',
    wings: 'M300 320Q220 160 40 130Q60 230 130 250Q100 270 90 290Q130 340 190 330Q180 350 190 380Q250 400 300 360M300 320Q380 160 560 130Q540 230 470 250Q500 270 510 290Q470 340 410 330Q420 350 410 380Q350 400 300 360M300 260V470',
    bulb: 'M300 50Q470 50 470 220Q460 310 390 380V450H210V380Q140 310 130 220Q130 50 300 50ZM220 490H380M240 530H360M250 380L230 230L270 280L300 230L330 280L370 230L350 380',
    dice: 'M60 230L250 150L340 330L150 420ZM320 210L500 170L560 350L380 400ZM130 260v1M200 290v1M270 310v1M420 250v1M470 320v1',
    guitarra: 'M250 300Q130 280 110 400Q40 470 130 540Q220 590 300 500Q410 480 380 370Q360 310 310 300L500 110L460 70ZM225 400a45 45 0 1 0 1 0M460 70L500 20L560 80L500 110',
    flask: 'M240 50H360M260 50V220L110 490Q90 550 160 560H440Q510 550 490 490L340 220V50M170 390H430M250 460v1M330 490v1M300 430v1',
    flag: 'M110 570V40M110 70Q220 20 320 80T530 80V330Q420 380 320 330T110 330',
    bridle: 'M200 60Q420 20 480 180L560 330Q540 420 440 400Q380 370 330 350Q300 450 340 560H80Q60 260 200 60ZM200 60L230 20L270 50M400 180v1M180 90Q100 260 130 560',
    bison: 'M60 200Q30 60 120 50Q110 130 190 160Q300 90 410 160Q490 130 480 50Q570 60 540 200Q520 260 450 260Q450 400 380 480Q300 570 220 480Q150 400 150 260Q80 260 60 200ZM230 290v1M370 290v1M250 470Q300 500 350 470',
    turtle: 'M300 140Q480 150 500 360H100Q120 150 300 140ZM500 320Q580 260 580 340Q570 390 500 380M130 360L90 460H180L210 380M400 380L430 460H510L470 380M300 140V360M190 180L240 260L180 360M410 180L360 260L420 360M240 260H360',
    spruce: 'M20 540L140 260L210 400L300 120L400 400L470 260L580 540M300 120V60M140 260V220M470 260V220M20 540H580',
    bagpipes: 'M180 330Q250 250 380 290Q500 340 430 440Q330 520 220 450Q150 410 180 330ZM240 290L160 60M300 275L270 40M360 285L390 60M190 430L80 560M430 340L540 260',
    sundial: 'M300 60a230 230 0 1 0 1 0M300 290L300 120L430 290ZM300 90v1M500 290v1M300 490v1M100 290v1M440 150v1M440 430v1M160 430v1M160 150v1',
  };

  /* ---------------- acts ----------------
     Set pieces a scene is built from. Each enters, plays and leaves within the loop. */
  /** Pieces flung up from the ground in a fan: streamers, rolls, caps. `art` is drawn on a `w` by `h` box. */
  function toss(S, art, w, h, count, { lo = 40, hi = 70, at = 6, every = 5, front = true, peak = 20 } = {}) {
    for (let i = 0; i < count; i++) {
      const ww = S.R(lo, hi), x = S.R(0, 900), dx = S.R(-180, 180), top = S.R(peak - 60, peak + 120), a = Math.min(at + (i * every) % 46, 52), q = S.R(-400, 400);
      act(S, svg(art, w, h), ww, (ww * h) / w, [[0, x, 680], [a, x, 680], [a + 12, x + dx * 0.5, top + 90, q * 0.4], [a + 18, x + dx * 0.7, top, q * 0.6], [a + 25, x + dx * 0.85, top + 100, q * 0.8], [a + 42, x + dx, 720, q], [100, x + dx, 720, q]], { front });
    }
  }
  const streamer = (c) => `<path d="M10 200Q-14 160 12 130T10 70T12 10" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
  /** A roll trailing its paper, for Toomer's Corner and streamer throws. */
  const rollOf = (c, core) => `<path d="M20 30Q0 90 24 130T14 220" fill="none" stroke="${c}" stroke-width="18" opacity=".9"/><circle cx="34" cy="26" r="24" fill="${c}" stroke="#9aa4b8" stroke-width="2"/><circle cx="34" cy="26" r="9" fill="${core}"/>`;
  /** A funnel cloud wandering along the ground, with what it has picked up going round it. */
  function twister(S, { c = ['#8d98ad', '#5c667c', '#c9d2de'], x = 480, debris = '#e9eef5', w = 1, y = 0, front = false } = {}) {
    const spin = S.kf('from{stroke-dashoffset:0}to{stroke-dashoffset:-180}'), walk = S.kf('0%{translate:-760px 0}18%{translate:-250px 0}50%{translate:210px 0}78%{translate:-120px 0}100%{translate:900px 0}');
    let s = '';
    for (let i = 0; i < 15; i++) {
      const sway = S.kf(`0%,100%{translate:${-14 + i}px 0}50%{translate:${14 - i * 0.4}px 0}`), rx = n((15 + (14 - i) ** 1.72 * 3) * w), cy = 596 - (14 - i) * 40 + y;
      s += `<g style="animation:${sway} ${n(0.9 + i * 0.03)}s ease-in-out -${n(i * 0.11)}s infinite"><ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${n(rx * 0.16 + 12)}" fill="${c[i % 2]}" opacity=".62"/><ellipse cx="${x}" cy="${cy}" rx="${n(rx * 0.94)}" ry="${n(rx * 0.14 + 8)}" fill="none" stroke="${c[2]}" stroke-width="${i > 10 ? 3 : 5}" stroke-dasharray="${n(rx * 0.7 + 20)} ${n(rx * 0.4 + 16)}" opacity=".75" style="animation:${spin} ${n(0.35 + i * 0.01)}s linear infinite"/></g>`;
    }
    for (let i = 0; i < 16; i++) { const o = S.kf(`0%{translate:${-60 - i * 9}px 0;opacity:1}49%{translate:${60 + i * 9}px 14px;opacity:1}50%{opacity:.15}99%{translate:${-60 - i * 9}px -6px;opacity:.15}`); s += `<rect x="${x - 6}" y="${n(570 - i * 30)}" width="${8 + (i % 4) * 4}" height="${6 + (i % 3) * 4}" fill="${debris}" transform="rotate(${i * 31} ${x} ${n(570 - i * 30)})" style="animation:${o} ${n(0.5 + i * 0.05)}s ease-in-out infinite"/>`; }
    S.svg(`<g style="animation:${walk} ${LOOP}s ease-in-out infinite">${s}</g>`, 0, 0, W, H, '', front);
  }
  /** Forked lightning down at each x, one after another, lighting the sky as it lands. */
  function strikes(S, xs, c = '#ffe14d', { at = 8, every = 14, front = false } = {}) {
    xs.forEach((x, i) => {
      const a = at + i * every, k = S.kf(`0%,${a}%{opacity:0}${a + 0.6}%{opacity:1}${a + 2}%{opacity:.25}${a + 3}%{opacity:1}${a + 8}%,100%{opacity:0}`);
      let d = `M${x} -500L${x - 30} -300L${x + 20} -260`, cx = x + 20, cy = -260;
      while (cy < 590) { cx += S.R(-64, 64); cy += S.R(50, 90); d += `L${n(cx)} ${n(Math.min(cy, 596))}`; }
      const f = `M${n(cx)} 380l${n(S.R(60, 120))} 70l-20 30l${n(S.R(40, 80))} 70`;
      S.svg(`<path d="${d}" fill="none" stroke="${c}" stroke-width="24" opacity=".35" stroke-linejoin="round"/><path d="${d}${f}" fill="none" stroke="${c}" stroke-width="9" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>${glow(cx, 590, 170, 40, c, 0.8)}`, 0, 0, W, H, `${k} ${LOOP}s linear infinite`, front);
      S.sky.push(`<div style="position:absolute;inset:0;background:${c};opacity:0;mix-blend-mode:screen;animation:${S.kf(`0%,${a}%{opacity:0}${a + 0.6}%{opacity:.34}${a + 4}%,100%{opacity:0}`)} ${LOOP}s linear infinite"></div>`);
    });
  }
  /** Rockets leaving the ground at each x on a column of fire. */
  function launch(S, xs, { c = '#e9eef5', t = '#ffcd00', k = '#0b2240', w = 110, at = 10, every = 14 } = {}) {
    const lick = S.kf('from{scale:1 .7}to{scale:.9 1.25}');
    const art = svg(`<g style="transform-origin:60px 236px;animation:${lick} .14s linear infinite alternate">${P('M34 232Q20 320 60 400Q100 320 86 232Z', '#ff7a18')}${P('M44 232Q36 290 60 340Q84 290 76 232Z', '#ffe88a')}</g>${P('M60 0Q100 46 96 120V230H24V120Q20 46 60 0Z', c)}${P('M60 0Q100 46 96 120V230H74V90Q76 40 60 0Z', '#000', 'opacity=".14"')}${P('M60 0Q82 26 91 60H29Q38 26 60 0Z', t)}${P('M24 150L0 214V252L26 230ZM96 150L120 214V252L94 230Z', t)}${R(24, 176, 72, 14, k)}<circle cx="60" cy="100" r="16" fill="${k}" stroke="${t}" stroke-width="5"/>${R(38, 228, 44, 12, '#5c667c')}`, 120, 400);
    xs.forEach((x, i) => {
      const a = at + i * every, h = (w * 400) / 120;
      act(S, `<div style="width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,rgba(255,240,214,.95),rgba(200,206,216,.7) 45%,transparent 70%)"></div>`, 300, 170, [[0, x - 95, 490, 0, 0], [a - 2, x - 95, 490, 0, 0], [a + 6, x - 95, 480, 0, 1], [a + 24, x - 95, 470, 0, 1.5], [a + 30, x - 95, 470, 0, 0], [100, x - 95, 470, 0, 0]], { front: false });
      act(S, art, w, h, [[0, x, 620], [a - 8, x, 620], [a - 2, x, 356], [a + 4, x, 340], [a + 14, x, 40], [a + 26, x, -1100], [100, x, -1100]], { ease: 'ease-in' });
    });
  }
  /** Jets in formation climbing across the sky with coloured smoke behind them. */
  function flyover(S, { c = '#c9d2de', d = '#7d889c', trail = ['#fff'], count = 5, y = 120, w = 120, at = 6, dur = 30, front = true } = {}) {
    const jet = `${P('M198 50L150 42L128 40L92 4H74L92 40L40 42L22 20H8L18 50L8 80H22L40 58L92 60L74 96H92L128 60L150 58Z', c)}${P('M198 50H18L8 80H22L40 58L92 60L74 96H92L128 60L150 58Z', d)}${P('M166 46Q150 42 138 47L142 50H168Z', '#1b2233')}`;
    for (let i = 0; i < count; i++) {
      const row2 = Math.ceil(i / 2), side = i % 2 ? -1 : 1, dx = -row2 * w * 0.95, dy = side * row2 * w * 0.62, c2 = trail[i % trail.length];
      act(S, `<div style="position:absolute;right:88%;top:44%;width:900px;height:${Math.round(w * 0.16)}px;border-radius:40px;background:linear-gradient(to left,${c2},${c2}99 40%,transparent)"></div>${svg(jet, 200, 100)}`, w, w / 2, [[0, -500 + dx, y + dy + 260, -14], [at, -500 + dx, y + dy + 260, -14], [at + dur, 1900 + dx, y + dy - 330, -14], [100, 1900 + dx, y + dy - 330, -14]], { front });
    }
  }
  /** Tiles held up by a whole stand, turning over to spell `word` and then a pattern. */
  const FIVE = { A: 'ehvhh', B: 'uhuhu', C: 'fgggf', D: 'uhhhu', E: 'vgugv', F: 'vgugg', G: 'fgjhf', H: 'hhvhh', I: 'e444e', J: '111he', K: 'ikoki', L: 'ggggv', M: 'hrlhh', N: 'hpljh', O: 'ehhhe', P: 'uhugg', Q: 'ehlid', R: 'uhuih', S: 'fge1u', T: 'v4444', U: 'hhhhe', V: 'hhha4', W: 'hhlla', X: 'ha4ah', Y: 'ha444', Z: 'v248v', '&': 'cicid', '!': '44404', '.': '00004', ' ': '00000', 0: 'ehhhe', 1: '4c44e', 2: 'u1egv', 3: 'u1e1u', 4: 'hhv11', 5: 'vgu1u', 6: 'fguhe', 7: 'v1244', 8: 'ehehe', 9: 'ehf1u' };
  const bits = { 0: 0, 1: 1, 2: 2, 4: 4, 8: 8, 9: 9 };
  const rowBits = (ch) => (ch in bits ? bits[ch] : parseInt(ch, 32));
  function cardStunt(S, word, c, ink, { y = 428, cs = [c, ink], rows = 9, cell = 18 } = {}) {
    const letters = [...word], cols = Math.floor(960 / cell), wide = letters.length * 6 - 1, x0 = Math.floor((cols - wide) / 2), y0 = Math.floor((rows - 5) / 2);
    const on = (r, q) => { const u = q - x0, v = r - y0; if (v < 0 || v > 4 || u < 0 || u >= wide || u % 6 === 5) return false; return !!((rowBits((FIVE[letters[Math.floor(u / 6)]] || '00000')[v]) >> (4 - (u % 6))) & 1); };
    const turns = Array.from({ length: 9 }, (_, i) => { const a = 12 + i * 2.2; return S.kf(`0%,${n(a)}%{transform:rotateY(0)}${n(a + 4)}%,82%{transform:rotateY(180deg)}88%,100%{transform:rotateY(0)}`); });
    let s = '';
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const back = on(r, q) ? ink : c, front = cs[(Math.floor(q / 4) + Math.floor(r / 3)) % cs.length];
      s += `<g style="transform-box:fill-box;transform-origin:center;animation:${turns[(Math.floor(q / 6) + r) % 9]} ${LOOP}s linear infinite">${R(q * cell, y + r * cell, cell - 2, cell - 2, front)}</g><g style="transform-box:fill-box;transform-origin:center;animation:${turns[(Math.floor(q / 6) + r) % 9]}b ${LOOP}s linear infinite">${R(q * cell, y + r * cell, cell - 2, cell - 2, back)}</g>`;
    }
    turns.forEach((name, i) => { const a = 12 + i * 2.2; S.css.push(`@keyframes ${name}b{0%,${n(a + 2)}%{opacity:0;transform:scaleX(.05)}${n(a + 4)}%,82%{opacity:1;transform:none}86%,100%{opacity:0;transform:scaleX(.05)}}`); });
    S.svg(R(0, y - 4, 960, 180, '#07090f') + s, 0, 0, W, H, risen(S, 220), true);
  }
  /** Searching beams turning about a lamp. */
  function beacon(S, x, y, c = '#fff3b0', { t = 4, len = 900, wide = 90 } = {}) {
    const turn = S.kf('0%{rotate:-70deg;opacity:.2}25%{opacity:.9}50%{rotate:70deg;opacity:.2}75%{opacity:.9}100%{rotate:-70deg;opacity:.2}');
    S.svg(`<defs><linearGradient id="bc${Math.round(x)}${c.replace('#', '-')}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>${[0, 1].map((i) => `<g style="transform-origin:${x}px ${y}px;animation:${turn} ${t}s ease-in-out -${i * t * 0.5}s infinite">${P(`M${x - 6} ${y}L${x - wide} ${y - len}H${x + wide}L${x + 6} ${y}Z`, `url(#bc${Math.round(x)}${c.replace('#', '-')})`)}</g>`).join('')}${dot(x, y, 10, '#fff')}${glow(x, y, 50, 40, c, 0.8)}`, 0, 0, W, H, '', false);
  }
  /** Northern lights. */
  function aurora(S, cs = ['#5dffb0', '#38c6ff', '#b36bff']) {
    const sway = S.kf('0%,100%{transform:skewX(-14deg) scaleY(.9)}50%{transform:skewX(14deg) scaleY(1.15)}'), fade = pulse(S, 0.35, 2.4);
    cs.forEach((c, i) => S.sky.push(`<div style="position:absolute;left:${-10 + i * 22}%;top:-6%;width:70%;height:${62 - i * 6}%;background:repeating-linear-gradient(90deg,transparent 0 ${3 + i}%,${c} ${7 + i}%,transparent ${13 + i}%);-webkit-mask:linear-gradient(transparent,#000 60%,transparent);mask:linear-gradient(transparent,#000 60%,transparent);filter:blur(9px);opacity:.7;transform-origin:50% 0;animation:${sway} ${5 + i}s ease-in-out -${i * 1.3}s infinite,${fade}"></div>`));
  }
  const balloonOf = (c, hi = '#fff') => `<path d="M30 78Q24 110 34 150" fill="none" stroke="#cfd6e2" stroke-width="2"/><path d="M30 0Q60 0 60 34Q56 64 30 76Q4 64 0 34Q0 0 30 0ZM24 76H36L40 84H20Z" fill="${c}"/><path d="M14 30Q14 14 28 10" fill="none" stroke="${hi}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
  const balloons = (S, cs, count = 20) => cs.forEach((c) => drift(S, balloonOf(c), 60, 150, Math.round(count / cs.length), { lo: 34, hi: 62, rise: true, tilt: 9, dur: [2.8, 4.4] }));
  const skyLantern = (c = '#ff9a3c') => `<path d="M8 4Q30 -6 52 4L58 58Q30 70 2 58Z" fill="${c}"/><path d="M18 20Q30 12 42 20L44 56Q30 62 16 56Z" fill="#fff0b8" opacity=".85"/>`;
  /** Rally towels whirling along the front row. */
  function towels(S, cs, count = 9) {
    const whirl = S.kf('0%{transform:rotate(0) scaleX(1)}25%{transform:rotate(90deg) scaleX(.8)}50%{transform:rotate(180deg) scaleX(1.05)}75%{transform:rotate(270deg) scaleX(.8)}100%{transform:rotate(360deg) scaleX(1)}');
    up(S, row(count, 0, 1, (_, i) => { const x = (960 / count) * (i + 0.5), y = 536 + (i % 2) * 34, c = cs[i % cs.length]; return `<g style="transform-origin:${n(x)}px ${y}px;animation:${whirl} ${n(0.62 + (i % 3) * 0.07)}s linear -${n(i * 0.17)}s infinite">${P(`M${n(x)} ${y - 8}Q${n(x + 30)} ${y - 34} ${n(x + 62)} ${y - 22}Q${n(x + 92)} ${y - 10} ${n(x + 104)} ${y - 30}L${n(x + 108)} ${y + 20}Q${n(x + 84)} ${y + 34} ${n(x + 58)} ${y + 18}Q${n(x + 28)} ${y + 6} ${n(x)} ${y + 8}Z`, c)}${line(`M${n(x + 20)} ${y - 4}Q${n(x + 50)} ${y - 18} ${n(x + 92)} ${y}`, 'rgba(0,0,0,.25)', 3)}</g>`; }));
  }
  /** A great axe swinging down into a log and throwing chips. */
  function chop(S, { blade = '#c9ced8', edge = '#fff', helve = '#a86f3c', wood = '#7a4a2a', ring = '#e3bd86', x = 480, band = '' } = {}) {
    const hit = [20, 42, 64], log = `${P(`M${x - 190} 516H${x + 170}Q${x + 200} 552 ${x + 170} 590H${x - 190}Z`, wood)}${line(`M${x - 150} 534H${x + 120}M${x - 120} 560H${x + 150}M${x - 160} 576H${x + 60}`, '#4e2c17', 4)}<ellipse cx="${x - 190}" cy="553" rx="24" ry="38" fill="${ring}"/><ellipse cx="${x - 190}" cy="553" rx="14" ry="23" fill="none" stroke="#a8743f" stroke-width="3"/><ellipse cx="${x - 190}" cy="553" rx="5" ry="9" fill="#a8743f"/>${P(`M${x - 34} 514L${x} 566L${x + 32} 514Z`, '#f0d3a2')}`;
    up(S, log);
    const axe = svg(`${P('M150 0L172 4L196 300H168Z', helve)}${band ? R(160, 120, 24, 18, band) : ''}${P('M196 222Q216 240 206 300L20 330Q-8 270 30 210L140 236Z', blade)}${P('M30 210Q-8 270 20 330L48 326Q24 270 56 216Z', edge)}${R(150, 226, 62, 62, '#7d889c')}`, 220, 340);
    const fr = [[0, x - 60, 760, 0], [6, x - 60, 760, 0], [12, x - 10, 230, 62]];
    hit.forEach((h) => fr.push([h - 5, x + 20, 190, 74], [h, x - 30, 242, -14], [h + 3, x - 30, 236, -14], [h + 9, x, 210, 56]));
    fr.push([86, x + 20, 190, 74], [96, x - 60, 780, 0], [100, x - 60, 780, 0]);
    act(S, axe, 220, 340, fr, { origin: '82% 4%', ease: 'ease-in' });
    hit.forEach((h) => burst(S, x, 520, [ring, '#f0d3a2', wood], h, 9, 200));
  }
  /** Something long (a spear, trident or sword, drawn upright on a `w` by 420 box, point down) thrown in to stand quivering at x. */
  function plant(S, art, w, x, { at = 12, h = 250, from = 1, lean = 7, lit = '', front = true } = {}) {
    const ww = (w * h) / 420;
    act(S, svg(art, w, 420), ww, h, [[0, x + 560 * from, -620, 40 * from], [at, x + 560 * from, -620, 40 * from], [at + 8, x - ww / 2, 604 - h, lean * from], [at + 10, x - ww / 2, 604 - h, lean * from - 6], [at + 12, x - ww / 2, 604 - h, lean * from + 4], [at + 14, x - ww / 2, 604 - h, lean * from - 2], [at + 16, x - ww / 2, 604 - h, lean * from], [88, x - ww / 2, 604 - h, lean * from], [97, x - ww / 2, 640, lean * from], [100, x - ww / 2, 640, lean * from]], { origin: '50% 100%', front });
    burst(S, x, 590, lit ? [lit, '#fff'] : ['#8a6a44', '#c9a46a'], at + 8, 10, 130);
  }
  const spearOf = (shaft = '#a86f3c', tip = '#e9eef5', wrap = '#c8102e') => `${P('M27 0H35V330H27Z', shaft)}${P('M31 420L12 336Q31 312 50 336Z', tip)}${P('M31 420V322Q44 324 50 336Z', '#000', 'opacity=".2"')}${R(22, 296, 18, 34, wrap)}${R(24, 40, 14, 12, wrap)}`;
  const tridentOf = (c = '#ffcd00', d = '#a8841a') => `${P('M55 0H67V300H55Z', c)}${P('M61 0H67V300H61Z', d)}${P('M4 300V268H118V300H108V380L122 372L102 420L84 372L98 380V300H67V384L80 376L61 420L42 376L55 384V300H24V380L38 372L20 420L0 372L14 380V300Z', c)}`;
  const swordOf = (blade = '#dfe5ee', shade = '#9aa6ba', hilt = '#e8b838', grip = '#5a1a1a') => `${P('M40 96H64L60 388L52 420L44 388Z', blade)}${P('M52 96H64L60 388L52 420Z', shade)}${R(6, 84, 92, 15, hilt)}${R(44, 22, 16, 64, grip)}${dot(52, 14, 14, hilt)}${dot(8, 91, 9, hilt)}${dot(96, 91, 9, hilt)}`;
  /** Two blades that swing in from the sides and clash over the town, striking sparks. */
  function clash(S, art, w, { h = 330, y = 250, sparks = ['#fff', '#ffd23f'], front = false } = {}) {
    const ww = (w * h) / 420, a = svg(art, w, 420);
    [[1, 300], [-1, 660]].forEach(([side, cx]) => {
      const x = cx - ww / 2, out = cx - side * 640 - ww / 2, t = -side * 128;
      act(S, a, ww, h, [[0, out, y + 160, t - side * 60], [6, out, y + 160, t - side * 60], [16, x + side * 60, y, t], [18, x + side * 52, y, t - side * 7], [34, x - side * 40, y + 20, t - side * 30], [42, x + side * 60, y, t], [44, x + side * 52, y, t - side * 7], [60, x - side * 40, y + 20, t - side * 30], [68, x + side * 60, y, t], [86, x + side * 60, y, t], [97, out, y + 200, t - side * 60], [100, out, y + 200, t - side * 60]], { front });
    });
    [16, 42, 68].forEach((p) => burst(S, 480, y + h * 0.32, sparks, p, 12, 170));
  }
  /** Columns of fire along the ground, all at once, three times. */
  function pyro(S, xs, cs = ['#ff6a1f', '#ffd23f', '#fff6c8'], h = 300) {
    const k = S.kf('0%,8%{scale:1 0}11%{scale:1 1}17%{scale:.7 .9}22%,36%{scale:.4 0}39%{scale:1 1.1}46%{scale:.7 .9}51%,66%{scale:.4 0}69%{scale:1.1 1.2}78%{scale:.7 1}84%,100%{scale:.4 0}');
    S.svg(xs.map((x) => `<g style="transform-origin:${x}px 600px;animation:${k} ${LOOP}s ease-out infinite">${cs.map((c, i) => P(`M${x - 26 + i * 8} 600Q${x - 40 + i * 12} ${n(600 - h * (0.5 - i * 0.1))} ${x - 6} ${n(600 - h * (1 - i * 0.2))}Q${x + 4} ${n(600 - h * (0.86 - i * 0.2))} ${x + 12} ${n(600 - h * (0.94 - i * 0.2))}Q${x + 44 - i * 12} ${n(600 - h * (0.45 - i * 0.1))} ${x + 26 - i * 8} 600Z`, c)).join('')}</g>`).join(''), 0, 0, W, H, '', true);
  }
  /** Coloured smoke rolling up from both sides of the ground. */
  function smoke(S, cs, count = 20) {
    const k = S.kf('0%{transform:scale(.2);opacity:0}25%{opacity:.85}100%{transform:scale(1.9) translateY(-110px);opacity:0}');
    for (let i = 0; i < count; i++) { const x = i % 2 ? S.R(600, 920) : S.R(-100, 220), w = Math.round(S.R(120, 210)); S.add(`<div style="position:absolute;left:${Math.round(x)}px;top:${Math.round(S.R(360, 530))}px;width:${w}px;height:${w}px;border-radius:50%;background:radial-gradient(circle,${cs[i % cs.length]},transparent 68%);opacity:0;animation:${k} ${n(S.R(2.2, 3.4))}s ease-out -${n(S.R(0, 3))}s infinite"></div>`, i % 3 === 0); }
  }
  /** Leaping out of the water and back, over and over, from one side to the other. `art` faces right on a `w` by `h` box. */
  function leap(S, art, w, h, { size = 190, count = 3, c = '#9fd8ff', y = 560, reach = 210, hops = 3 } = {}) {
    for (let i = 0; i < count; i++) {
      const fr = [[0, -size - 500, y + 60, -40]], st = 4 + i * 9, span = 72 / hops, hh = (size * h) / w;
      for (let j = 0; j < hops; j++) { const a = st + j * span * 0.92, x = -160 + j * 420 - i * 30; fr.push([a, x - 90, y + 90, -52], [a + span * 0.24, x + 60, y - reach * 0.8, -30], [a + span * 0.4, x + 150, y - reach, 0], [a + span * 0.56, x + 240, y - reach * 0.8, 30], [a + span * 0.8, x + 390, y + 90, 56]); burst(S, x + 30, y + 20, [c, '#fff'], a + 2, 5, 90); }
      fr.push([100, 1700, y + 90, 50]);
      act(S, svg(art, w, h), size, hh, fr, { front: true });
    }
  }
  /** A moon or sun coming up behind the town, with what stands against it. */
  const orb = (S, x, y, r, c = '#fff3c4', { rays = false, mark = '', halo = 0.35 } = {}) => far(S, `${glow(x, y, r * 1.8, r * 1.8, c, halo)}${rays ? `<g style="transform-origin:${x}px ${y}px;animation:${S.kf('to{rotate:360deg}')} 40s linear infinite">${row(16, 0, 1, (_, i) => `<path d="M${x - 15} ${y - r * 1.12}L${x} ${y - r * 1.12 - (i % 2 ? 150 : 90)}L${x + 15} ${y - r * 1.12}Z" fill="${c}" opacity=".6" transform="rotate(${i * 22.5} ${x} ${y})"/>`)}</g>` : ''}${dot(x, y, r, c)}${mark}`, `${S.kf('0%{translate:0 300px}22%,90%{translate:0 0}100%{translate:0 300px}')} ${LOOP}s ease-out infinite`);
  /** A banner the width of the stage, sailing across with `label` on it. */
  function banner(S, c, ink, label, { y = 420, h = 130, stripe = '', size = 74, front = true, w = 900 } = {}) {
    const wave = S.kf('from{d:path("M0 20Q110 -14 225 20T450 20T675 20T900 20V150Q787 184 675 150T450 150T225 150T0 150Z")}to{d:path("M0 20Q110 54 225 20T450 20T675 20T900 20V150Q787 116 675 150T450 150T225 150T0 150Z")}');
    act(S, svg(`<path d="M0 20Q110 -14 225 20T450 20T675 20T900 20V150Q787 184 675 150T450 150T225 150T0 150Z" fill="${c}" stroke="${stripe || ink}" stroke-width="7" style="animation:${wave} .5s ease-in-out infinite alternate"/>${text(450, 85 + size * 0.36, size, ink, label)}`, 900, 170), w, h, [[0, -1500, y], [5, -1500, y], [22, (W - w) / 2, y], [78, (W - w) / 2 + 20, y], [95, 1500, y], [100, 1500, y]], { front, ease: 'ease-in-out' });
  }
  /** Claws raking the screen. */
  function rake(S, c, edge = '#fff') {
    const d = [0, 110, 220].map((x) => P(`M${90 + x} 20Q${60 + x} 250 ${-80 + x} 560Q${96 + x} 300 ${124 + x} 30Z`, c, `stroke="${edge}" stroke-width="4"`)).join(''), k = S.kf('0%,9%{clip-path:inset(0 -400px 100% -400px)}17%,84%{clip-path:inset(0 -400px 0 -400px);opacity:1}94%,100%{clip-path:inset(0 -400px 0 -400px);opacity:0}');
    S.svg(d, 0, 0, W, H, `${k} ${LOOP}s ease-in infinite`); S.svg(d, 640, 0, W, H, `${k} ${LOOP}s ease-in .25s infinite`);
  }
  /** Pairs of eyes opening in the dark at the foot of the screen. */
  function eyesUp(S, c, spots, slit = true) {
    S.svg(spots.map(([x, y, r], i) => { const a = 6 + i * 6, k = S.kf(`0%,${a}%{scale:1 0}${a + 4}%,${a + 24}%{scale:1 1}${a + 26}%{scale:1 0}${a + 28}%,90%{scale:1 1}95%,100%{scale:1 0}`); return `<g style="transform-origin:${x}px ${y}px;animation:${k} ${LOOP}s linear infinite">${glow(x, y, r * 4, r * 2, c, 0.5)}${[-1, 1].map((q) => `<g transform="translate(${x + q * r * 1.5} ${y}) rotate(${q * 14})">${P(`M${-r} 0Q0 ${-r * 1.1} ${r} 0Q0 ${r * 0.9} ${-r} 0Z`, c)}<ellipse rx="${n(r * (slit ? 0.16 : 0.34))}" ry="${n(r * (slit ? 0.48 : 0.34))}" fill="#08060c"/></g>`).join('')}</g>`; }).join(''), 0, 0, W, H, '', true);
  }
  /** A web spun out from the corners and a spider let down on its thread. */
  function webs(S, c = '#dfe5ee', body = '#1a0c10', mark = '#c8102e') {
    const web = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${[6, 24, 45, 66, 84].map((a) => line(`M0 0L${n(330 * Math.cos((a * Math.PI) / 180))} ${n(330 * Math.sin((a * Math.PI) / 180))}`, c, 2.5)).join('')}${[70, 130, 190, 250, 310].map((r) => line(`M${row(5, 0, 1, (_, i) => { const a = ([6, 24, 45, 66, 84][i] * Math.PI) / 180, p = `${n(r * Math.cos(a))} ${n(r * Math.sin(a))}`, m = i ? ([6, 24, 45, 66, 84][i] + [6, 24, 45, 66, 84][i - 1]) * Math.PI / 360 : 0; return i ? `Q${n(r * 0.86 * Math.cos(m))} ${n(r * 0.86 * Math.sin(m))} ${p}` : p; })}`, c, 2.5)).join('')}</g>`;
    const spin = S.kf('0%{stroke-dashoffset:700}35%,88%{stroke-dashoffset:0;opacity:1}98%,100%{stroke-dashoffset:0;opacity:0}');
    S.svg(`<g style="stroke-dasharray:700;animation:${spin} ${LOOP}s ease-out infinite">${web(0, 600, 1, -1)}${web(960, 600, -1, -1)}</g>`, 0, 0, W, H);
    const wig = S.kf('0%,100%{rotate:-5deg}50%{rotate:5deg}'), legs = [-1, 1].map((q) => `<g transform="scale(${q} 1)" style="animation:${wig} .3s ease-in-out infinite">${['M14 30Q70 -20 96 40L110 90', 'M18 44Q80 16 104 74L112 130', 'M18 60Q76 60 92 116L84 168', 'M12 72Q50 96 56 150L40 196'].map((d) => line(d, body, 9) + line(d, mark, 2)).join('')}</g>`).join('');
    act(S, svg(`<path d="M120 -900V40" stroke="${c}" stroke-width="3"/><g transform="translate(120 40)">${legs}<ellipse cy="98" rx="44" ry="54" fill="${body}" stroke="${mark}" stroke-width="3"/>${P('M0 62L18 84L6 98L18 126H-18L-6 98L-18 84Z', mark)}<circle cy="34" r="26" fill="${body}" stroke="${mark}" stroke-width="3"/>${[-9, 9].map((x) => dot(x, 42, 5, '#ffe14d')).join('')}${[-4, 4].map((x) => dot(x, 52, 3, '#ffe14d')).join('')}</g>`, 240, 260), 240, 260, [[0, 360, -700], [8, 360, -700], [28, 360, 356], [34, 360, 326], [40, 360, 348], [78, 360, 340], [94, 360, -700], [100, 360, -700]], { ease: 'ease-in-out' });
  }
  /** The great bass drum, struck as it stands there. */
  function bassDrum(S, { c = '#15151a', rim = '#ceb888', head = '#fffaf0', ink = '#15151a', label = [], x = 480 } = {}) {
    const hit = S.kf('0%,100%{scale:1}12%{scale:1.05 .97}30%{scale:.99 1.01}'), ring = S.kf('0%{scale:.9;opacity:.9}100%{scale:2.1;opacity:0}'), mal = S.kf('0%,100%{rotate:0deg}50%{rotate:-34deg}'), size = label.length > 1 ? 32 : 46;
    up(S, `<circle cx="${x}" cy="486" r="116" fill="none" stroke="${rim}" stroke-width="6" style="transform-origin:${x}px 486px;animation:${ring} .9s ease-out infinite"/><g style="transform-origin:${x}px 486px;animation:${hit} .9s ease-out infinite">${dot(x + 22, 486, 112, c)}${dot(x, 486, 116, rim)}${dot(x, 486, 101, head)}${row(12, 0, 1, (_, i) => dot(n(x + 109 * Math.cos(i * 0.5236)), n(486 + 109 * Math.sin(i * 0.5236)), 5, c))}${label.map((t, i) => text(x, Math.round(486 + size * 0.36 + (i - (label.length - 1) / 2) * size * 1.15), size, ink, t)).join('')}</g>${[[-1, 0], [1, 0.45]].map(([q, d]) => `<g style="transform-origin:${x + q * 300}px 560px;animation:${mal} .9s ease-in ${d}s infinite"><g transform="translate(${x + q * 300} 560) scale(${q} 1)">${line('M0 0L-150 -96', '#c9a46a', 12)}${dot(-160, -102, 30, head)}${dot(-160, -102, 30, 'rgba(0,0,0,.12)')}</g></g>`).join('')}`);
  }
  /** Ripples and an oncoming curl of surf that rolls right across the foot of the screen. */
  function breaker(S, { c = '#1f78b8', hi = '#9fe0ff', foam = '#fff' } = {}) {
    const art = svg(`${P('M0 300Q120 290 210 160Q300 20 470 24Q600 34 640 130Q570 84 500 110Q430 150 470 220Q520 290 700 300Z', c)}${P('M470 24Q600 34 640 130Q570 84 500 110Q440 140 454 196Q380 130 400 70Q420 30 470 24Z', hi)}${line('M130 282Q260 200 330 90M210 290Q320 220 372 110M300 294Q380 250 410 180', hi, 6)}${P('M470 20Q606 26 650 136Q630 128 622 112Q606 120 598 98Q578 104 570 86Q548 92 540 76Q520 82 512 68Q490 72 470 56Z', foam)}${row(12, 0, 1, (_, i) => dot(450 + i * 20, 272 + (i % 3) * 9, 14 + (i % 4) * 4, foam))}`, 700, 300);
    act(S, art, 760, 326, [[0, -1300, 330], [6, -1300, 330], [48, 60, 270], [60, 190, 276], [96, 1500, 360], [100, 1500, 360]]);
    K.sea(S, c, 0.92, 52);
  }
  /** Prints walking up the screen from the bottom corners. */
  const PRINT = { paw: 'M50 54Q76 54 84 78Q84 98 66 94Q50 88 34 94Q16 98 16 78Q24 54 50 54ZM14 30a11 15 -20 1 0 1 0ZM36 12a11 16 -6 1 0 1 0ZM64 12a11 16 6 1 0 1 0ZM86 30a11 15 20 1 0 1 0Z', hoof: 'M46 10Q20 20 18 60Q20 88 44 92ZM54 10Q80 20 82 60Q80 88 56 92Z', shoe: 'M22 94H40Q20 50 50 34Q80 50 60 94H78Q100 40 50 8Q0 40 22 94Z', bird: 'M46 96L50 50L10 24L16 14L48 34L46 0H56L54 34L86 14L92 24L54 50L56 96Z' };
  function prints(S, c, kind = 'paw', { size = 84, count = 12, front = false } = {}) {
    for (let i = 0; i < count; i++) { const t = i / count, a = 6 + t * 58, side = i % 2 ? 1 : -1, x = 60 + t * 800, y = 530 - Math.sin(t * Math.PI) * 50 + side * 32, k = S.kf(`0%,${n(a)}%{opacity:0;scale:1.5}${n(a + 2)}%{opacity:1;scale:1}88%{opacity:.9}96%,100%{opacity:0}`); S.svg(P(PRINT[kind], c), n(x), n(y), 100, 100, `${k} ${LOOP}s linear infinite`, front, `rotate:${78 + side * 6}deg;zoom:${size / 100};`); }
  }
  /** Something striking an anvil or a rock and throwing sparks: `tool` upright on a 220 by 300 box, its head at the top. */
  function forge(S, { base = '', cs = ['#ffd23f', '#ff8a1f', '#fff'], tool, x = 480, at = [20, 40, 60] } = {}) {
    up(S, base || `${P(`M${x - 150} 440H${x - 70}V426H${x + 140}Q${x + 130} 476 ${x + 60} 486Q${x + 40} 500 ${x + 44} 540L${x + 90} 572V600H${x - 90}V572L${x - 44} 540Q${x - 40} 500 ${x - 60} 486Q${x - 130} 480 ${x - 150} 440Z`, '#3b4152')}${P(`M${x - 150} 440H${x - 70}V426H${x + 140}L${x + 136} 442H${x - 146}Z`, '#8d98ad')}`);
    const art = svg(tool || `${P('M100 80H122V300H100Z', '#a86f3c')}${P('M46 20H176V96H46Z', '#8d98ad')}${P('M46 20H176V44H46Z', '#c9ced8')}`, 220, 300), fr = [[0, x + 110, 760, 30], [6, x + 110, 760, 30]];
    at.forEach((h) => fr.push([h - 7, x + 110, 220, 40], [h, x + 70, 300, -78], [h + 3, x + 78, 294, -70], [h + 10, x + 110, 220, 40]));
    fr.push([88, x + 110, 220, 40], [97, x + 110, 760, 30], [100, x + 110, 760, 30]);
    act(S, art, 176, 240, fr, { origin: '50% 96%', ease: 'ease-in' });
    at.forEach((h) => { burst(S, x, 426, cs, h, 14, 250); S.svg(glow(x, 440, 150, 64, cs[1], 0.7), 0, 0, W, H, `${S.kf(`0%,${h}%{opacity:0}${h + 1}%{opacity:1}${h + 8}%,100%{opacity:0}`)} ${LOOP}s linear infinite`, true); });
  }
  /** A cannon at each side of the ground, fired by turns. Drawn in the school's paint. */
  function guns(S, { c = '#b0862e', d = '#6e5216', w = '#5a3a22', whens = [16, 38, 60], xs = [40, 700] } = {}) {
    const art = `${P('M70 78L214 34Q226 32 230 44Q232 56 222 60L92 124Q60 126 56 104Q56 86 70 78Z', c)}${P('M62 112Q72 128 92 124L222 60Q232 56 230 44L92 104Z', d)}${dot(50, 106, 10, d)}${R(198, 32, 12, 30, d, 'transform="rotate(-18 204 46)"')}${P('M110 110L10 176L20 184L134 130Z', w)}<circle cx="112" cy="134" r="46" fill="none" stroke="${w}" stroke-width="11"/>${row(6, 0, 1, (_, i) => line(`M112 134L${n(112 + 44 * Math.cos(i * 1.047))} ${n(134 + 44 * Math.sin(i * 1.047))}`, w, 7))}${dot(112, 134, 11, d)}`;
    xs.forEach((x, i) => {
      const right = i % 2 === 0, fr = [[0, x, 660], [8, x, 400]], mine = whens.filter((_, j) => j % xs.length === i % xs.length);
      mine.forEach((a) => fr.push([a, x, 400], [a + 1.5, x - (right ? 26 : -26), 394, right ? -4 : 4], [a + 8, x, 400]));
      fr.push([88, x, 400], [97, x, 680], [100, x, 680]);
      act(S, `<div style="width:100%;height:100%;${right ? '' : 'scale:-1 1;'}">${svg(art, 240, 190)}</div>`, 240, 190, fr, { ease: 'ease-out' });
      mine.forEach((a) => { if (right) volley(S, x + 190, 380, [a]); else { const back = S.front.length; volley(S, W - x - 50, 380, [a]); S.front.splice(back, S.front.length - back, `<div style="position:absolute;inset:0;scale:-1 1">${S.front.slice(back).join('')}</div>`); } });
    });
  }

  /* ---------------- more animals ---------------- */
  /** An alligator's head side-on, mouth opening, on a 520 by 260 box, facing right. */
  const gator = (S, { f = '#3f7a3a', fd = '#28522a', hi = '#6aa84f', belly = '#d8dca0', eye = '#ffd23f' } = {}) => {
    const snap = S.kf('0%,12%{rotate:0deg}22%{rotate:-27deg}28%{rotate:-27deg}31%{rotate:0deg}40%{rotate:-27deg}45%{rotate:0deg}56%{rotate:-27deg}61%,100%{rotate:0deg}');
    const teeth = (x0, x1, y, q) => row(11, x0, (x1 - x0) / 11, (x, i) => P(`M${n(x)} ${y}L${n(x + 9)} ${y + q * (i % 3 ? 22 : 32)}L${n(x + 19)} ${y}Z`, '#fffdf4'));
    return `${P('M0 150Q80 120 170 168L500 176Q520 190 500 206Q300 236 160 232Q60 236 0 250Z', fd)}${P('M40 214Q200 232 500 200Q380 232 160 234Q90 236 40 244Z', belly)}${teeth(210, 490, 178, -1)}${P('M150 168H480V180H150Z', '#8a2a2a')}<g style="transform-origin:170px 164px;animation:${snap} ${LOOP}s ease-in infinite">${teeth(200, 496, 158, 1)}${P('M0 150Q20 70 90 62Q110 30 146 40Q170 52 176 80Q260 104 400 112Q440 96 478 110Q516 122 512 156Q500 168 470 164L180 170Q80 176 0 250Z', f)}${P('M0 150Q20 70 90 62Q150 84 180 100Q300 126 400 126Q300 140 180 132Q80 120 0 190Z', hi, 'opacity=".55"')}${row(9, 196, 26, (x, i) => dot(x, 110 + i * 1.2, 5, fd))}${P('M108 70Q128 48 152 62Q156 82 132 86Q112 86 108 70Z', eye)}<ellipse cx="133" cy="70" rx="4" ry="11" fill="#0b0705"/>${line('M98 62Q124 38 156 56', fd, 8)}${dot(486, 124, 6, fd)}${row(6, -4, 18, (x, i) => P(`M${x} ${122 - i * 10}l10 -20l10 12Z`, fd))}</g>`;
  };
  /** A fighting cock in full feather, facing right, on a 300 by 300 box. */
  const rooster = ({ f = '#7a0a12', fd = '#3a0508', hack = '#e8a33c', hi = '#b81a24', tail = ['#0e0e12', '#73000a', '#1d1d26'], comb = '#e0202c', leg = '#f5b921' } = {}) => `${[-4, 16, 36, 56, 76].map((a, i) => `<g transform="translate(92 160) rotate(${a + 2})"><path d="M0 -12Q${-60 - i * 4} -60 ${-130 + i * 8} -18Q${-154 + i * 10} 10 ${-136 + i * 10} 52Q-116 10 -70 6Q-30 6 0 12Z" fill="${tail[i % 3]}" stroke="${fd}" stroke-width="2"/></g>`).join('')}${P('M78 168Q84 112 150 120Q176 92 184 58Q212 40 226 66Q232 130 206 178Q188 216 140 214Q92 212 78 168Z', f)}${P('M166 116Q184 86 186 58Q214 42 226 66Q232 112 218 148L206 134L200 156L190 138L180 158L172 136L158 146Z', hack)}${P('M96 150Q140 126 176 158Q166 196 120 196L132 184L106 184L118 170L92 170Z', fd)}${P('M104 152Q140 136 168 160Q150 178 122 176Z', hi)}${P('M186 58Q180 34 192 20L198 34Q202 12 214 8L216 28Q228 12 236 16L230 40Q232 52 226 66Q206 42 186 58Z', comb)}${P('M224 54L254 64L226 74Z', '#f0b43c')}${P('M218 76Q236 78 230 104Q218 108 214 86Z', comb)}${dot(212, 56, 5.500, '#ffe14d')}${dot(213, 56, 2.8, '#0b0705')}${P('M118 208H142L138 232L124 232ZM152 208H176L168 230L156 230Z', f)}${line('M130 230L126 278M126 278L148 286M126 278L104 288M127 262L110 256M162 230L176 272M176 272L198 276M176 272L160 286M172 258L156 254', leg, 7)}`;
  /* ---------------- running dogs ----------------
     Facing right on the 420 by 270 box `gallop` uses. Every leg has three joints, so that it reaches, lands and folds as a dog's does. */
  /** The gait `hound` needs, for `gallop`: a turn for each joint, and a flap for the ears and tail. */
  function stride(S, t = 0.46) {
    const k = (...a) => S.kf(a.map((r, i) => `${i * 25}%{rotate:${r}deg}`).join(''));
    const fore = [k(-50, 8, 44, 18, -50), k(-16, 4, 16, -78, -16), k(4, -14, 34, 84, 4)], hind = [k(44, 4, -66, -26, 44), k(26, 84, 44, 40, 26), k(-8, -52, -36, -34, -8)];
    const flap = k(-4, 6, 22, 12, -4), wag = k(8, 0, -12, -2, 8), go = (names, z) => names.map((a) => `animation:${a} ${t}s linear -${(t * z).toFixed(3)}s infinite`);
    return { fore: [go(fore, 0.12), go(fore, 0)], hind: [go(hind, 0.12), go(hind, 0)], flap: go([flap], 0.1)[0], wag: go([wag], 0)[0] };
  }
  const LEAN = 'M62 116Q62 92 100 85Q150 76 200 84Q234 88 254 76Q282 56 302 36L336 66Q314 92 302 114Q300 148 272 166Q244 176 216 158Q182 130 148 126Q112 138 88 144Q62 140 62 116Z';
  const FULL = 'M58 116Q60 88 100 83Q150 82 204 82Q236 82 256 68Q282 46 300 30L344 72Q326 98 310 118Q306 152 276 168Q242 178 210 166Q180 152 150 147Q116 150 92 156Q58 148 58 116Z';
  const STOUT = 'M100 112Q100 86 134 82Q170 80 208 82Q238 80 256 66Q280 46 298 28L344 72Q328 98 312 120Q308 156 276 172Q242 180 212 166Q186 154 166 152Q146 154 130 152Q100 146 100 112Z';
  /** Build, leg thickness and length, tail, head and ear of each breed; `shag` is a rough coat. */
  const BREEDS = {
    greyhound: { body: LEAN, leg: 0.82, tail: 'whip', head: 'fine', ear: 'rose' },
    saluki: { body: LEAN, leg: 0.78, tail: 'plume', head: 'fine', ear: 'silk' },
    dane: { body: FULL, leg: 1, tail: 'whip', head: 'square', ear: 'drop' },
    dalmatian: { body: FULL, leg: 0.92, tail: 'whip', head: 'broad', ear: 'drop' },
    coonhound: { body: FULL, leg: 0.95, tail: 'sabre', head: 'square', ear: 'long' },
    retriever: { body: FULL, leg: 1.12, tail: 'otter', head: 'broad', ear: 'drop' },
    collie: { body: FULL, leg: 0.95, tail: 'plume', head: 'broad', ear: 'tipped', shag: 1 },
    wolfhound: { body: FULL, leg: 1, tail: 'sabre', head: 'square', ear: 'rose', shag: 2 },
    wolf: { body: FULL, leg: 0.95, tail: 'brush', head: 'wolf', ear: 'prick', shag: 1 },
    boston: { body: STOUT, hip: 138, leg: 0.95, tail: 'stub', head: 'short', ear: 'bat' },
  };
  const DOG_HEADS = { // skull and muzzle; where the nose, eye and ear go; then the lower jaw
    fine: ['M-34 12Q-32 -18 -6 -23Q14 -26 30 -15Q58 -9 86 0Q95 5 90 13Q82 18 62 17L30 19Q10 30 -12 30Z', [87, 4], [20, -8], [-10, -18], 'M4 18Q34 30 62 30Q70 35 60 39Q28 42 0 30Z'],
    broad: ['M-36 14Q-38 -22 -8 -31Q18 -36 32 -19Q38 -11 50 -10L76 -8Q88 -5 86 7Q84 17 70 18L36 20Q16 36 -12 36Z', [81, -2], [20, -13], [-12, -24], 'M4 20Q32 33 58 33Q68 39 57 44Q26 48 0 34Z'],
    square: ['M-36 14Q-38 -20 -10 -28Q16 -33 32 -20Q38 -15 50 -15L84 -13Q94 -9 92 6Q92 22 80 24Q66 26 54 20L34 22Q16 36 -12 36Z', [88, -7], [20, -11], [-12, -20], 'M4 22Q34 36 64 36Q74 42 63 47Q28 51 0 34Z'],
    wolf: ['M-38 18Q-40 -20 -8 -29Q16 -33 32 -18Q58 -12 84 -4Q92 1 87 10Q80 16 62 16L32 19L22 32L8 28L-2 42L-14 34L-26 44Z', [84, 0], [22, -10], [-12, -24], 'M4 18Q34 31 60 31Q69 36 58 41Q28 45 0 32Z'],
    short: ['M-38 16Q-42 -26 -10 -38Q24 -44 40 -22Q44 -14 56 -13Q68 -10 67 6Q67 22 54 24L32 24Q14 38 -12 38Z', [63, -9], [28, -14], [-8, -32], 'M4 24Q26 37 48 37Q58 42 47 47Q24 50 0 36Z'],
  };
  const DOG_EARS = { // hung from the spot above; the second drawing is the lining, if it shows
    rose: ['M10 -2Q-12 -14 -44 -2Q-30 12 -2 12Z'], silk: ['M8 -4Q-18 -12 -40 10Q-58 30 -54 50Q-36 48 -22 34Q0 26 8 10Z'],
    drop: ['M14 -4Q-2 -14 -20 -6Q-34 8 -36 32Q-34 48 -22 50Q-4 42 4 24Q14 12 14 -4Z'], long: ['M12 0Q-4 -10 -20 0Q-38 20 -44 48Q-44 70 -30 72Q-10 62 0 36Q12 16 12 0Z'],
    tipped: ['M14 2Q2 -30 -20 -34Q-34 -28 -36 -12L-20 -16Q-16 2 -8 10Z'], prick: ['M16 2Q8 -26 -10 -38Q-24 -16 -20 10Z', 'M8 -1Q3 -18 -9 -27Q-16 -12 -13 4Z'],
    bat: ['M18 0Q18 -32 4 -44Q-20 -30 -20 8Z', 'M10 -3Q10 -24 2 -33Q-12 -22 -12 3Z'],
  };
  const DOG_TAILS = {
    whip: (f) => line('M0 0Q-34 14 -62 -2Q-78 -12 -84 -26', f, 7), sabre: (f, tip) => P('M8 -12Q-26 -10 -44 -34Q-56 -52 -60 -76Q-72 -46 -56 -20Q-36 10 8 14Z', f) + (tip === f ? '' : P('M-60 -76Q-58 -60 -50 -44L-66 -42Q-68 -58 -60 -76Z', tip)),
    otter: (f) => P('M4 -12Q-40 -14 -84 -32Q-90 -28 -84 -22Q-40 10 4 14Z', f), stub: (f) => P('M4 -8Q-12 -14 -18 -6Q-12 6 6 8Z', f),
    plume: (f, tip) => P('M4 -8Q-40 0 -84 -32Q-88 -12 -74 0L-80 6L-60 10L-62 18L-42 18L-42 26Q-14 24 6 10Z', f) + P('M-84 -32Q-88 -12 -74 0L-80 6L-60 10Q-60 -8 -84 -32Z', tip),
    brush: (f, tip) => P('M6 -12Q-30 -22 -66 -10Q-92 0 -116 -4Q-106 8 -88 14L-94 20Q-76 26 -62 24L-58 30Q-20 26 8 12Z', f) + P('M-84 -5Q-102 -2 -116 -4Q-106 8 -88 14L-94 20Q-82 24 -72 24Q-70 8 -84 -5Z', tip),
  };
  /** A dog of any of the BREEDS at full gallop. `sock` is the colour below the knee, `mask` the muzzle's, `chest` the throat's; `marks` is drawn on the body, cut to its shape, and `carry` is held in the mouth, on the head's own small scale. */
  function hound(k, breed, { f, fd, hi = f, ear = fd, sock = '', mask = '', chest = '', tip = f, blaze: bl = '', collar = '', eye = '#2a1608', marks = '', carry = '' } = {}) {
    const { body, hip = 98, leg: w, tail, head, ear: lug, shag = 0 } = BREEDS[breed], [skull, nose, [ex, ey], [lx, ly], jaw] = DOG_HEADS[head], id = `fx-dog-${body === LEAN ? 'lean' : body === FULL ? 'full' : 'stout'}`;
    const bone = (a, b, l, c) => P(`M${n(-a)} 0A${n(a)} ${n(a)} 0 0 1 ${n(a)} 0L${n(b)} ${l}A${n(b)} ${n(b)} 0 0 1 ${n(-b)} ${l}Z`, c);
    const paw = (c) => P(`M${n(-6 * w)} -5H${n(5 * w)}Q${n(17 * w)} -1 ${n(17 * w)} 7Q${n(15 * w)} 10 ${n(-5 * w)} 9Z`, c);
    const leg = (x, y, turns, parts, c, s) => `<g transform="translate(${x} ${y})">${parts.reduceRight((inner, [a, b, l], i) => `<g style="${turns[i]}">${bone(a * w, b * w, l, i > 1 ? s : c)}${i === 1 && s !== c ? P(`M${n(-b * 1.28 * w)} ${l * 0.5}L${n(b * 1.28 * w)} ${l * 0.62}L${n(b * w)} ${l}H${n(-b * w)}Z`, s) : ''}<g transform="translate(0 ${l})">${inner}</g></g>`, paw(s))}</g>`;
    const FORE = [[22, 11.5, 40], [11.5, 6.5, 48], [6.5, 5.5, 20]], HIND = [[31, 13.5, 52], [13.5, 6.5, 48], [6.5, 5.5, 30]];
    const pair = (i, c, s) => leg(hip + (i ? 0 : 14), 114, k.hind[i], HIND, c, s) + leg(268 + (i ? 0 : 12), 128, k.fore[i], FORE, c, s);
    const rough = (pts, c) => pts.map(([x, y, a]) => `<path d="M-9 -4Q2 8 -3 ${14 + shag * 5}Q12 10 9 -4Z" transform="translate(${x} ${y}) rotate(${a})" fill="${c}"/>`).join('');
    const fringe = shag ? rough([[68, 126, 50], [76, 144, 55], [150, 142, 64], [172, 146, 64], [194, 154, 62], [216, 162, 60], [238, 167, 58], [260, 167, 54], [280, 160, 46], [296, 144, 38], [306, 124, 32], [314, 104, 28]], fd) + rough(shag > 1 ? [[84, 90, 74], [114, 86, 80], [146, 84, 84], [178, 85, 84], [210, 86, 88], [240, 82, 80], [264, 68, 62], [282, 50, 54]] : [[236, 84, 82], [256, 74, 70], [272, 60, 58], [286, 46, 52]], f) : '';
    const beard = shag > 1 ? P('M92 8Q92 30 84 40Q80 34 76 32Q72 42 62 46Q60 36 54 32Q48 36 40 36Q42 24 54 16Z', hi) + P('M36 -14Q22 -12 12 -22Q16 -10 4 -10Q-2 -24 6 -32Q24 -36 36 -14Z', hi) : '';
    return `<clipPath id="${id}">${P(body, '#000')}</clipPath><g transform="translate(${hip - 30} 102)"><g style="${k.wag}">${DOG_TAILS[tail](f, tip)}</g></g>${pair(0, fd, fd)}${fringe}${P(body, f)}<g clip-path="url(#${id})">${P('M50 150Q100 128 150 126Q210 130 246 152Q290 150 320 96V190H50Z', fd, 'opacity=".55"')}${P('M70 96Q130 84 204 90Q244 88 300 34L290 24Q240 74 200 78Q120 76 70 96Z', hi)}${chest ? P('M344 60Q312 78 296 108Q282 136 258 180H330Z', chest) : ''}${marks}</g>${pair(1, f, sock || f)}${line(`M${hip + 8} 92Q${hip + 36} 104 ${hip + 28} 134M${246} 108Q244 130 256 146`, fd, 4)}`
      + (collar ? line('M284 50Q296 78 322 90', collar, 9) + dot(320, 97, 5.500, '#ffe08a') : '') + `<g transform="translate(326 48) rotate(4)"><path d="M8 12H${nose[0] - 20}L${nose[0] - 26} 38L6 30Z" fill="#4a0f18"/>${P(jaw, mask || f)}${carry || P('M24 27Q38 20 48 26Q52 32 46 40Q43 54 33 56Q25 54 29 44Q30 36 24 27Z', '#f08a98')}${P(skull, f)}${mask ? `<clipPath id="fx-dog-${head}">${P(skull, '#000')}</clipPath><g clip-path="url(#fx-dog-${head})">${P(head === 'wolf' ? 'M96 6L44 0Q22 2 8 14L-34 30V50H96Z' : 'M46 -30Q34 -4 40 8L20 40H100V-30Z', mask)}</g>` : ''}${bl ? P('M4 -34Q22 -34 34 -20L52 -12L50 -6Q34 -8 24 -18Q16 -26 4 -34Z', bl) : ''}${beard}<ellipse cx="${nose[0]}" cy="${nose[1]}" rx="8" ry="6.500" fill="#15151a"/>${dot(nose[0] + 1, nose[1] - 3, 1.800, '#8a8d98')}<ellipse cx="${ex}" cy="${ey}" rx="5.600" ry="6" fill="${eye}"/>${dot(ex + 1.800, ey - 2, 1.900, '#fff')}`
      + `<g transform="translate(${lx} ${ly})"><g style="${k.flap}">${P(DOG_EARS[lug][0], ear)}${DOG_EARS[lug][1] ? P(DOG_EARS[lug][1], '#d9a094') : ''}</g></g></g>`;
  }
  /** A bounding hare, stag or antelope for `gallop`: `head` chooses ears or horns. */
  const deer = (k, { f = '#a8713f', fd = '#7a4c26', belly = '#f4e6cf', horn = '#e9dcc0', kind = 'stag', hoof = '#17100d' } = {}) => limb(108, 152, 38, 30, fd, hoof, k && k[1], 1.2, 0.6) + limb(256, 158, -52, 34, fd, hoof, k && k[0], 1.2, 0.55)
    + P('M58 118Q50 92 88 86Q150 92 206 82Q250 76 272 40Q300 20 318 34Q312 76 298 116Q288 162 244 168Q190 164 150 158Q104 172 74 158Q58 142 58 118Z', f) + P('M90 160Q150 154 244 168Q282 162 294 130Q250 148 200 146Q140 142 90 160Z', belly) + P('M60 104Q40 96 38 116Q46 134 64 128Z', belly)
    + limb(84, 150, 58, 40, f, hoof, k && k[2], 1.22, 0.7) + limb(238, 162, -34, 46, f, hoof, k && k[3], 1.2, 0.62)
    + P('M286 40Q292 4 326 4Q344 10 352 28L386 48Q392 62 378 68Q346 66 326 62Q300 64 286 40Z', f) + P('M376 46Q392 50 390 62Q378 68 370 60Z', hoof) + P('M296 12Q276 -4 256 2Q268 22 292 26Z', fd) + dot(338, 26, 5, '#0b0705') + P('M330 62Q350 68 372 66Q350 76 328 72Z', belly)
    + (kind === 'stag' ? line('M312 6Q300 -40 262 -66M306 -14Q284 -26 262 -22M294 -38Q300 -60 296 -82M322 4Q336 -38 316 -84M330 -18Q350 -30 356 -54M328 -44Q342 -60 340 -80', horn, 8) : kind === 'lope' ? line('M314 6Q310 -50 270 -92M324 4Q330 -48 300 -98', horn, 9) + line('M308 -16l12 -4M302 -34l12 -5M292 -54l12 -6', fd, 3) : '');
  /** A two-humped camel for `gallop`, with a blanket over its back. */
  const camel = (k, { f = '#c9935a', fd = '#8a5c30', hi = '#f0cc98', rug = '#ea7125', trim: tr = '#15151a' } = {}) => limb(104, 148, 30, 24, fd, fd, k && k[1], 1.35, 0.72) + limb(262, 150, -40, 28, fd, fd, k && k[0], 1.35, 0.68)
    + line('M62 112Q34 124 38 166', fd, 7) + dot(38, 170, 7, fd) + P('M56 126Q52 92 84 84Q104 76 112 46Q128 6 154 40Q164 74 184 76Q200 72 208 40Q224 4 250 40Q262 76 280 88Q306 126 326 112Q340 92 342 54L372 62Q372 112 350 142Q326 168 286 158Q246 174 190 170Q120 174 82 164Q60 152 56 126Z', f) + P('M84 164Q160 152 286 158Q246 174 190 170Q120 174 84 164Z', fd)
    + limb(82, 148, 46, 32, f, fd, k && k[2], 1.38, 0.8) + limb(240, 154, -26, 36, f, fd, k && k[3], 1.38, 0.76)
    + P('M338 62Q334 34 358 28Q376 24 392 38L422 48Q432 60 420 70Q398 74 382 70Q362 78 338 62Z', f) + P('M420 50Q432 60 420 70L400 70Z', fd) + P('M344 34Q336 12 350 14Q360 20 358 32Z', fd) + dot(372, 44, 5, '#15151a') + P('M360 38L384 36L382 41L362 44Z', fd) + line('M122 42Q136 24 150 46M218 38Q232 22 246 46', hi, 6)
    + P('M158 72Q184 84 206 70L214 132Q186 140 156 132Z', rug) + line('M156 122Q186 130 213 122', tr, 6) + row(3, 168, 16, (x) => P(`M${x} 92l8 11l-8 11l-8 -11Z`, tr));
  /** A hare in full leap. */
  const hare = (k, { f = '#b08a5e', fd = '#7d5e3c', belly = '#f4e6cf' } = {}) => limb(110, 160, 38, 30, fd, fd, k && k[1], 1.1, 0.85) + limb(256, 160, -52, 34, fd, fd, k && k[0], 0.9, 0.55) + dot(62, 128, 20, '#fffaf0') + P('M64 140Q56 84 120 78Q190 74 240 92Q284 92 294 120Q286 160 236 166Q170 172 120 178Q70 178 64 140Z', f) + P('M120 178Q180 170 236 166Q280 158 292 130Q240 148 180 150Q140 152 120 178Z', belly) + limb(88, 156, 58, 40, f, fd, k && k[2], 1.16, 1.2) + limb(240, 160, -34, 46, f, fd, k && k[3], 0.9, 0.6) + P('M262 104Q264 64 306 60Q342 62 356 92Q358 112 336 118Q290 130 262 104Z', f) + P('M290 64Q240 30 196 34Q212 62 280 82Z', fd) + P('M304 62Q270 10 226 0Q232 36 292 74Z', f) + P('M298 60Q268 20 240 12Q250 38 290 66Z', '#e8b0a0') + dot(326, 84, 6, '#15100c') + dot(328, 82, 2, '#fff') + dot(354, 98, 5, '#6a3a34') + line('M340 104L372 100M340 108L370 114', '#fff', 2);
  /** A shark or dolphin arching, facing right, on a 300 by 160 box. */
  const finned = ({ f = '#5c7f9c', belly = '#e6eef4', kind = 'dolphin' } = {}) => kind === 'shark' ? `${P('M10 30Q40 60 60 78Q150 30 240 56Q284 70 296 92Q270 110 236 112Q140 124 62 96Q40 118 14 140Q24 104 36 86Q18 62 10 30Z', f)}${P('M136 46Q150 4 182 0Q176 30 190 48ZM150 108Q150 140 122 156Q124 126 120 108Z', f)}${P('M62 96Q150 100 290 88Q270 110 236 112Q140 124 62 96Z', belly)}${P('M236 98L284 92Q270 110 244 110Z', '#7a1a24')}${row(5, 240, 8, (x) => P(`M${x} 98l4 7l4 -8Z`, '#fff'))}${dot(246, 72, 5, '#0b0705')}${line('M206 66v26M214 66v24M198 66v26', 'rgba(0,0,0,.35)', 3)}` : `${P('M8 118Q34 96 54 100Q100 30 190 34Q240 40 262 66Q292 72 298 82Q288 92 262 90Q230 108 190 104Q130 104 72 118Q60 140 30 152Q34 130 8 118Z', f)}${P('M130 42Q132 10 104 0Q160 2 172 36ZM176 98Q176 130 148 146Q150 118 146 102Z', f)}${P('M72 118Q130 104 190 104Q230 108 262 90L290 88Q240 76 200 84Q130 90 72 118Z', belly)}${dot(244, 66, 5, '#0b0705')}`;
  /** A hornet from above, wings out, on a 300 by 260 box. */
  const hornet = (S, { f = '#ffb81c', k = '#15151a', wing = '#dff2ff' } = {}) => { const buzz = S.kf('from{transform:scaleY(1)}to{transform:scaleY(.55)}'); return `<g style="transform-origin:150px 96px;animation:${buzz} .07s linear infinite alternate"><path d="M150 96Q60 -30 6 20Q-4 80 140 112ZM150 96Q240 -30 294 20Q304 80 160 112Z" fill="${wing}" opacity=".82"/><path d="M146 110Q60 90 30 130Q50 160 146 124ZM154 110Q240 90 270 130Q250 160 154 124Z" fill="${wing}" opacity=".62"/></g>${line('M126 100L84 84L70 104M128 116L80 130L66 158M174 100L216 84L230 104M172 116L220 130L234 158', k, 6)}${P('M150 124Q192 130 188 176Q180 222 150 256Q120 222 112 176Q108 130 150 124Z', f)}${P('M113 150Q150 166 187 150L189 168Q150 186 111 168ZM116 188Q150 204 184 188L176 208Q150 220 124 208ZM134 232Q150 240 166 232L150 260Z', k)}${P('M150 76Q184 80 180 108Q174 130 150 132Q126 130 120 108Q116 80 150 76Z', k)}${P('M150 84Q170 88 168 104Q150 112 132 104Q130 88 150 84Z', f)}${P('M150 30Q186 34 182 64Q170 84 150 84Q130 84 118 64Q114 34 150 30Z', f)}${P('M118 46Q128 34 142 48Q142 68 126 70Q116 62 118 46ZM182 46Q172 34 158 48Q158 68 174 70Q184 62 182 46Z', k)}${line('M138 32Q130 6 104 2M162 32Q170 6 196 2', k, 5)}${line('M142 82L148 92M158 82L152 92', k, 5)}`; };
  /** A terrapin from the side, striding right, on a 320 by 190 box. */
  const terrapin = (S, { shell = '#5a4a1e', mark = '#e8b838', skin = '#7d9a4a', edge = '#e03a3e' } = {}) => { const a = S.kf('0%,100%{rotate:24deg}50%{rotate:-24deg}'), leg = (x, d) => `<g style="transform-origin:${x}px 124px;animation:${a} .6s ease-in-out -${d}s infinite">${P(`M${x - 20} 116H${x + 20}L${x + 22} 176Q${x + 30} 186 ${x - 16} 186Z`, skin)}</g>`; return `${leg(102, 0.3)}${leg(222, 0)}${P('M244 122Q270 74 302 78Q324 92 312 116Q290 132 262 138Z', skin)}${dot(298, 94, 5, '#15100c')}${line('M298 112Q308 112 314 106', '#3a4a1e', 3)}${line('M262 116Q276 96 290 96M266 126Q284 120 296 120', mark, 3)}${P('M40 126L14 142L44 140Z', skin)}${P('M34 132Q50 30 150 26Q252 30 270 132Q150 156 34 132Z', shell)}${[[150, 62, 30], [98, 86, 26], [204, 86, 26], [150, 112, 24], [62, 114, 16], [242, 114, 16]].map(([x, y, r]) => P(`M${x - r} ${y}L${x - r / 2} ${y - r * 0.8}H${x + r / 2}L${x + r} ${y}L${x + r / 2} ${y + r * 0.8}H${x - r / 2}Z`, 'none', `stroke="${mark}" stroke-width="5" stroke-linejoin="round"`)).join('')}${P('M30 130Q150 156 274 130L270 142Q150 168 36 142Z', edge)}${leg(74, 0)}${leg(250, 0.3)}`; };

  /** A roadrunner at top speed, facing right, on a 340 by 240 box. */
  const roadrunner = (S, { f = '#4a4038', fd = '#2a2420', hi = '#e9dfc9', crest = '#f15a22', eye = '#4f9fe0' } = {}) => {
    const spin = S.kf('to{rotate:360deg}'), legs = [0, 0.5].map((z) => `<g style="transform-origin:170px 168px;animation:${spin} .28s linear -${z * 0.28}s infinite">${line('M170 168L196 196L176 222L196 224', '#c98a4a', 7)}</g>`).join('');
    return `${P('M118 130L-20 64L-8 86L-34 84L-10 108L-28 112L112 158Z', fd)}${line('M100 130L0 82M100 138L-4 98', hi, 3)}${legs}<ellipse cx="170" cy="170" rx="50" ry="46" fill="none" stroke="#c98a4a" stroke-width="5" stroke-dasharray="30 24" opacity=".5"/>${P('M104 126Q140 88 210 98Q236 86 250 54L282 48Q284 96 250 140Q216 176 156 170Q112 158 104 126Z', f)}${P('M140 168Q216 176 250 140Q262 124 268 106Q216 146 148 150Z', hi)}${row(5, 0, 1, (_, i) => line(`M${150 + i * 20} ${112 + (i % 2) * 12}l-16 10`, hi, 4))}${P('M110 120Q150 100 204 116Q180 142 124 148L140 134L108 138Z', fd)}${P('M248 60Q246 26 276 20L246 -6L262 2L254 -20L274 -4L274 -22L288 2Q310 20 298 44Q284 66 248 60Z', f)}${P('M276 20L246 -6L262 2L254 -20L274 -4L274 -22L288 2Z', crest)}${P('M296 26L350 30L344 38L296 44Z', '#3a3f4a')}${dot(280, 28, 7, '#fff')}${dot(282, 28, 4, '#0b0705')}${P('M262 34L280 38L264 44Z', eye)}`;
  };
  /** A row of sousaphones swinging to the beat, one letter on each bell. */
  function sousas(S, word, { c = '#e8b838', d = '#a87410', face = '#fff6d8', ink = '#15151a', y = 462 } = {}) {
    const sw = S.kf('0%,100%{rotate:-12deg;translate:0 0}25%,75%{translate:0 -12px}50%{rotate:12deg;translate:0 0}'), gap = Math.min(150, 880 / word.length), r = gap * 0.44;
    up(S, [...word].map((ch, i) => {
      const x = n(480 + (i - (word.length - 1) / 2) * gap);
      return `<g style="transform-origin:${x}px 640px;animation:${sw} 1s ease-in-out ${i % 2 ? '-.5s' : '0s'} infinite"><path d="M${x} ${n(y + r * 0.8)}V620M${n(x - r * 0.5)} 620V${n(y + r * 1.7)}Q${n(x - r * 0.5)} ${n(y + r * 1.3)} ${x} ${n(y + r * 1.3)}" fill="none" stroke="${d}" stroke-width="${n(r * 0.3)}"/>${dot(x, y, n(r), d)}${dot(x, y, n(r * 0.93), c)}${dot(x, y, n(r * 0.76), face)}${text(x, n(y + r * 0.36), n(r * 1.05), ink, ch)}</g>`;
    }).join(''), true, 360);
  }
  /** A rattlesnake, coiled and buzzing, that strikes three times. */
  function rattler(S, { f = '#c98a3a', fd = '#6a3f16', belly = '#f4e2b8', eye = '#ffe14d', k = '#15151a' } = {}) {
    const buzz = S.kf('from{rotate:-7deg}to{rotate:7deg}'), hit = S.kf('0%,16%{rotate:0deg;scale:1}20%,23%{rotate:30deg;scale:1.3}30%,38%{rotate:-4deg;scale:1}42%,45%{rotate:34deg;scale:1.36}52%,60%{rotate:-4deg;scale:1}64%,68%{rotate:38deg;scale:1.44}77%,100%{rotate:0deg;scale:1}');
    const coil = (y, rx) => `<ellipse cx="400" cy="${y}" rx="${rx}" ry="34" fill="${fd}"/><ellipse cx="400" cy="${y - 6}" rx="${rx}" ry="32" fill="${f}"/>${row(Math.round(rx / 24), 400 - rx * 0.8, 38, (x) => P(`M${n(x)} ${y}l16 -14l16 14l-16 14Z`, fd))}`;
    up(S, `<g style="transform-origin:590px 590px;animation:${buzz} .07s linear infinite alternate">${row(6, 0, 1, (_, i) => `<ellipse cx="${598 + i * 5}" cy="${560 - i * 21}" rx="${17 - i * 1.6}" ry="12" fill="${i % 2 ? belly : '#d8b06a'}"/>`)}</g>${line('M560 590Q592 594 598 566', f, 22)}${coil(570, 200)}${coil(524, 150)}<g style="transform-origin:400px 510px;animation:${hit} ${LOOP}s ease-out infinite"><path d="M400 520Q300 470 360 400Q410 350 440 318" fill="none" stroke="${fd}" stroke-width="62" stroke-linecap="round"/><path d="M400 520Q300 470 360 400Q410 350 440 318" fill="none" stroke="${f}" stroke-width="52" stroke-linecap="round"/><path d="M386 512Q300 462 362 394Q408 346 436 318" fill="none" stroke="${belly}" stroke-width="12" stroke-dasharray="6 9"/>${P('M404 322Q400 262 456 250Q520 244 578 276Q590 290 574 298L470 306Q440 340 404 322Z', f)}${P('M440 322Q486 346 562 330Q572 322 556 316L470 306Z', belly)}${P('M470 304L576 296L560 318Z', '#7a0f1a')}${P('M548 298l6 24l7 -25Z', '#fff')}${P('M410 276Q446 244 500 254L484 268Q440 264 412 292Z', fd)}${dot(498, 274, 11, eye)}${R(495.5, 265, 5, 18, k)}${line('M482 262L516 268', fd, 6)}${line('M574 308Q606 312 622 300M604 310L624 320', '#e0202c', 4)}</g>`, true, 330);
  }

  /* ---------------- the schools ----------------
     Each is a file of its own, js/fx-ncaa/<ESPN id>.js, fetched when that school is followed or is about to celebrate. */
  const COLLEGES = '1 2 5 6 8 9 12 13 16 21 23 24 25 26 27 28 30 36 38 41 43 44 45 46 47 48 50 52 55 56 57 58 59 61 62 66 68 70 71 77 79 82 84 85 87 88 91 93 94 96 97 98 99 103 104 107 108 111 113 116 118 119 120 127 128 130 132 134 135 139 140 142 145 147 149 150 151 152 153 154 155 156 158 159 160 161 163 164 166 167 171 172 174 178 179 183 189 193 194 195 197 198 201 202 204 213 218 219 221 222 225 227 228 231 232 233 235 236 238 239 242 245 248 249 250 251 252 253 254 256 257 258 259 260 261 264 265 269 270 275 276 277 278 279 282 284 285 288 290 292 294 295 298 299 300 301 302 304 305 309 311 314 315 322 324 325 326 328 331 333 338 339 344 349 350 356 357 399 430 526 2000 2005 2006 2010 2011 2016 2026 2029 2031 2032 2043 2046 2050 2057 2060 2065 2066 2083 2084 2086 2097 2099 2110 2115 2116 2117 2127 2130 2132 2137 2142 2144 2154 2166 2168 2169 2172 2174 2181 2182 2184 2193 2197 2198 2199 2210 2217 2222 2226 2229 2230 2239 2241 2244 2247 2250 2253 2261 2272 2275 2277 2287 2294 2296 2305 2306 2309 2320 2325 2329 2330 2335 2341 2344 2348 2349 2350 2351 2352 2363 2364 2368 2377 2378 2379 2382 2385 2390 2392 2393 2400 2405 2413 2415 2426 2427 2428 2429 2430 2433 2437 2439 2440 2441 2443 2447 2448 2449 2450 2453 2454 2458 2459 2460 2463 2464 2466 2473 2483 2492 2501 2502 2504 2506 2507 2509 2511 2514 2515 2520 2523 2528 2529 2534 2535 2539 2540 2541 2545 2546 2547 2550 2561 2565 2567 2569 2571 2572 2579 2582 2594 2599 2603 2608 2612 2617 2619 2623 2627 2628 2630 2633 2634 2635 2636 2638 2640 2641 2643 2649 2653 2655 2670 2674 2678 2681 2692 2697 2698 2710 2711 2717 2724 2729 2737 2739 2747 2750 2751 2752 2754 2755 2771 2779 2785 2803 2815 2830 2837 2856 2870 2885 2900 2908 2916 2934 3084 3101 110133 112358 121934 127962'.split(' ');
  /** What a school's file calls: its tint, small line, banner picture, neon ([colour, drawing, big?]), campus and scene. */
  function college(id, { glow: tint, eyebrow, icon, neon, town, scene, cover = false }) {
    const key = `c${id}`, path = NEON[neon[1]] || (/^M/.test(neon[1]) ? neon[1] : ''), shape = path ? key : neon[1];
    K.add({ towns: { [key]: town }, shapes: path ? { [key]: path } : {}, motifs: { [key]: [shape, neon[0]] }, big: neon[2] ? [shape] : [], teams: [['ncaaf', id, key, tint, eyebrow, icon, scene, cover]] });
  }

  Object.assign(K, {
    sousas, rattler, legsOf, camel, feather, R, P, arch, lancet, row, clock, columns, lights, hills, trees, glow, sign, trim, volley, n, hawk, cat, bison, LIT, pane, hall, tower, portico, dome, stand, arena, peaks, pine, pines, palmRow, ground, water, stars, risen, up, swing, pulse, drift, pass, puffs, gallop, loom, swoop, blaze, embers, halves, eyeOf, wolf, bulldog, bear, horned, limb, horse, beast, belfry, helm, engine, galleon, torch, toss, streamer, rollOf, twister, strikes, launch, flyover, cardStunt, beacon, aurora, balloonOf, balloons, skyLantern, towels, chop, plant, spearOf, tridentOf, swordOf, clash, pyro, smoke, leap, orb, banner, rake, eyesUp, webs, bassDrum, breaker, prints, forge, guns, gator, rooster, hound, stride, deer, hare, finned, hornet, terrapin, roadrunner, college });
  HP.fxTeams.offer('ncaaf', COLLEGES);
})(window.HP);
