/* HomePlate: team celebrations. Each NHL team (and the Bengals, Reds and Crew) has its own scene behind and
   around the scoring card when a followed team scores: a night sky, its home town's landmarks, neon art and a few
   moving pieces. celebrate.js loads this file and draws the card; everything here is decoration.

   A scene is drawn on a 960 by 600 stage that is scaled to the screen and stands on its bottom edge, so skylines sit on
   the ground at any size. The sky and the neon art are laid out against the screen itself. All art is drawn here or is
   one of the pictures in img/fx/ (Fluent Emoji, MIT, and our own drawings): no team logos, and no other host. */
(function (HP) {
  'use strict';
  const W = 960, H = 600, LOOP = 6;

  /* ---------------- the scene being built ---------------- */
  function scene(key, seed) {
    let s = seed, n = 0;
    const R = (a, b) => { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a); };
    const S = { key, css: [], sky: [], back: [], front: [], R };
    const px = (v) => Math.round(v);
    S.kf = (frames) => { const name = `fxt-${key}-${++n}`; S.css.push(`@keyframes ${name}{${frames}}`); return name; };
    S.add = (html, front) => { (front ? S.front : S.back).push(html); };
    S.src = (name) => `img/fx/${name}.svg`;
    S.img = (name, x, y, w, anim = '', front = true, extra = '') => S.add(`<img alt="" src="${S.src(name)}" style="position:absolute;left:${px(x)}px;top:${px(y)}px;width:${px(w)}px;height:${px(w)}px;${extra}${anim ? `animation:${anim}` : ''}">`, front);
    S.svg = (body, x = 0, y = 0, w = W, h = H, anim = '', front = false, extra = '') => S.add(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:${x}px;top:${y}px;overflow:visible;${extra}${anim ? `animation:${anim}` : ''}">${body}</svg>`, front);
    /* ---- shared motions ---- */
    S.fall = (name, count, lo, hi, dur = [2.2, 3.6], spin = 360, front = false) => {
      const k = S.kf(`from{translate:0 -660px;rotate:0deg}to{translate:0 660px;rotate:${spin}deg}`);
      for (let i = 0; i < count; i++) { const d = R(...dur); S.img(name, R(0, 920), R(0, 540), R(lo, hi), `${k} ${d.toFixed(2)}s linear -${R(0, d).toFixed(2)}s infinite`, front); }
    };
    S.rise = (name, count, lo, hi, dur = [2.4, 4]) => {
      const k = S.kf('from{translate:0 640px}to{translate:0 -660px}');
      for (let i = 0; i < count; i++) { const d = R(...dur); S.img(name, R(0, 920), R(0, 540), R(lo, hi), `${k} ${d.toFixed(2)}s linear -${R(0, d).toFixed(2)}s infinite`, false); }
    };
    /** A line of animals crossing the ice. `flip` sends them leftwards; the pictures face left, so rightward ones are mirrored. */
    S.waddle = (name, count, w, y, gap, dur = LOOP, flip = false, front = true) => {
      const k = S.kf(`from{translate:0 0}to{translate:${(flip ? -1 : 1) * (W + count * gap + w)}px 0}`);
      const b = S.kf('0%,100%{rotate:-10deg}50%{rotate:10deg;transform:translateY(-14px)}');
      for (let i = 0; i < count; i++) {
        const x = flip ? W + i * gap : -w - i * gap;
        S.add(`<div style="position:absolute;left:${x}px;top:${y}px;animation:${k} ${dur}s linear -${(dur * 0.45).toFixed(2)}s infinite"><img alt="" src="${S.src(name)}" style="display:block;width:${w}px;height:${w}px;scale:${flip ? 1 : -1} 1;animation:${b} .5s ease-in-out ${(i * 0.12).toFixed(2)}s infinite"></div>`, front);
      }
    };
    S.pop = (name, x, y, w, delay = 0) => {
      const d = (delay / LOOP) * 100;
      const k = S.kf(`0%,${(6 + d).toFixed(1)}%{transform:scale(0)}${(14 + d).toFixed(1)}%{transform:scale(1.35)}${(20 + d).toFixed(1)}%,88%{transform:scale(1)}96%,100%{transform:scale(0)}`);
      S.img(name, x, y, w, `${k} ${LOOP}s ease-out infinite`);
    };
    S.peek = (name, x, w, delay = 0, front = true) => {
      const d = (delay / LOOP) * 100;
      const k = S.kf(`0%,${(6 + d).toFixed(1)}%{translate:0 130%}${(18 + d).toFixed(1)}%{translate:0 -8%}${(24 + d).toFixed(1)}%,82%{translate:0 0}93%,100%{translate:0 130%}`);
      S.img(name, x, H - w - 8, w, `${k} ${LOOP}s ease-out infinite`, front);
    };
    /** Something lobbed onto the ice: flies in, splats, then slides off the bottom. */
    S.lob = (html, x, y, w, delay, side) => {
      const d = (delay / LOOP) * 100;
      const k = S.kf(`0%,${d.toFixed(1)}%{translate:${side * 620}px -420px;rotate:${side * 540}deg;scale:1 1}${(22 + d).toFixed(1)}%{translate:0 0;rotate:0deg;scale:1 1}${(26 + d).toFixed(1)}%{scale:1.35 .65}${(32 + d).toFixed(1)}%,76%{translate:0 0;rotate:0deg;scale:1 1}94%,100%{translate:${-side * 90}px 260px;rotate:${-side * 60}deg;scale:1 1}`);
      S.add(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w}px;transform-origin:50% 100%;animation:${k} ${LOOP}s ease-in infinite">${html}</div>`, true);
    };
    S.pulse = (name, x, y, w, rot = 10, dur = 0.7, delay = 0) => {
      const k = S.kf(`0%,100%{rotate:-${rot}deg;scale:1}50%{rotate:${rot}deg;scale:1.12}`);
      S.img(name, x, y, w, `${k} ${dur}s ease-in-out ${delay}s infinite`);
    };
    S.wash = (color, dur = 1.2) => {
      const k = S.kf('0%,100%{opacity:.15}50%{opacity:.6}');
      S.sky.push(`<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 100%,${color},transparent 70%);animation:${k} ${dur}s ease-in-out infinite"></div>`);
    };
    S.spots = (color, dur = 3) => {
      const k = S.kf('from{rotate:-22deg}to{rotate:22deg}');
      [80, 330, 630, 880].forEach((x, i) => S.add(`<div style="position:absolute;left:${x - 90}px;bottom:-20px;width:180px;height:700px;transform-origin:50% 100%;background:linear-gradient(to top,${color},transparent);clip-path:polygon(45% 100%,55% 100%,100% 0,0 0);opacity:.55;animation:${k} ${dur}s ease-in-out -${(i * 0.9).toFixed(1)}s infinite alternate"></div>`));
    };
    S.confetti = (colors, count = 20) => {
      for (let i = 0; i < count; i++) S.add(`<i style="position:absolute;left:${R(0, 99).toFixed(1)}%;top:${R(0, 92).toFixed(1)}%;width:${px(R(6, 11))}px;height:${px(R(8, 16))}px;background:${colors[i % colors.length]};rotate:${px(R(0, 180))}deg;animation:fxt-drift ${R(2.4, 3.8).toFixed(2)}s linear ${R(0, 2.5).toFixed(2)}s infinite"></i>`, true);
    };
    S.fireworks = (spots) => {
      const k = S.kf('0%,10%{scale:0;opacity:0}30%{scale:1;opacity:1}60%,100%{scale:1.25;opacity:0}');
      spots.forEach(([x, y, c, d]) => {
        let rays = '';
        for (let a = 0; a < 360; a += 20) rays += `<line x1="0" y1="-30" x2="0" y2="-76" transform="rotate(${a})"/><circle cx="0" cy="-90" r="4" transform="rotate(${a + 10})"/>`;
        S.add(`<svg width="220" height="220" viewBox="-110 -110 220 220" style="position:absolute;left:${x - 110}px;top:${y - 110}px;animation:${k} 2.4s ease-out ${d}s infinite"><g stroke="${c}" fill="${c}" stroke-width="5" stroke-linecap="round">${rays}</g></svg>`);
      });
    };
    S.stripes = (c1, c2, h = 30) => {
      const k = S.kf('from{background-position:0 0}to{background-position:113px 0}');
      [['top', 'normal'], ['bottom', 'reverse']].forEach(([side, d]) => S.add(`<div style="position:absolute;left:0;${side}:0;width:100%;height:${h}px;background:repeating-linear-gradient(45deg,${c1} 0 40px,${c2} 40px 80px);animation:${k} .9s linear ${d} infinite"></div>`));
    };
    return S;
  }

  const waves = (y, width = 1200, step = 240, h = 34, bottom = 90) => {
    let d = `M0 ${y} `;
    for (let x = 0; x < width; x += step) d += `Q${x + step / 4} ${y - h} ${x + step / 2} ${y} T${x + step} ${y} `;
    return `${d}V${bottom} H0 Z`;
  };
  /** A band of water rolling along the bottom. */
  function sea(S, color, opacity = 0.6, h = 90) {
    const k = S.kf('to{translate:-240px 0}');
    S.svg(`<path d="${waves(40, 1200, 240, 34, h)}" fill="${color}" opacity="${opacity}"/>`, 0, H - h, 1200, h, `${k} 2s linear infinite`, true);
  }
  function flames(S, colors, n, h) {
    const k = S.kf('from{scale:1 .65}to{scale:1 1.2}');
    for (let i = 0; i < n; i++) {
      const x = (i * W) / n - 20, hh = h * S.R(0.6, 1.1);
      S.add(`<svg width="120" height="${Math.round(hh)}" viewBox="0 0 120 200" preserveAspectRatio="none" style="position:absolute;left:${Math.round(x)}px;bottom:0;transform-origin:50% 100%;animation:${k} ${S.R(0.22, 0.45).toFixed(2)}s ease-in-out -${S.R(0, 1).toFixed(2)}s infinite alternate"><path d="M10 200C-15 120 40 110 35 40 75 90 55 105 80 70 130 120 125 160 108 200Z" fill="${colors[0]}"/><path d="M32 200C20 150 55 140 55 100 90 140 95 170 82 200Z" fill="${colors[1]}"/></svg>`);
    }
  }

  /* ---------------- home towns ----------------
     Silhouettes of real landmarks, on the stage's bottom edge. `f` is the dark fill, `a` the team's accent for lights. */
  const box = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${H - y}"/>`;
  const boxes = (list) => list.map(([x, y, w]) => box(x, y, w)).join('');
  const shape = (d) => `<path d="${d}"/>`;
  const line = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const ridge = (pts) => shape(`M0 600 ${pts.map((p) => `L${p[0]} ${p[1]}`).join(' ')} L960 600Z`);
  /** Plain towers filling the gaps between the landmarks, low enough not to compete with them. */
  const fill = (S, lo = 520, hi = 565) => {
    let out = '', x = 0;
    while (x < W) { const w = S.R(30, 70); out += box(Math.round(x), Math.round(S.R(lo, hi)), Math.round(w)); x += w + S.R(3, 14); }
    return out;
  };
  /** Lit windows on the buildings only: every place a pane fits inside one of the plain dark rects of `art`
      (rounded ones from below their crown), then `n` of those picked at random. */
  const windows = (S, art, a, n) => {
    const spots = new Map();
    for (const [, x, y, w, h, r = 0] of art.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"(?: rx="([\d.]+)")?\/>/g)) {
      const left = +x, right = left + +w - 8, bottom = Math.min(+y + +h, H - 10) - 8;
      for (let py = Math.ceil((+y + Math.max(5, +r)) / 14) * 14; py <= bottom; py += 14) {
        for (let px = Math.ceil((left + 3) / 11) * 11; px <= right; px += 11) spots.set(`${px} ${py}`, [px, py]);
      }
    }
    const free = [...spots.values()];
    let out = '';
    for (let i = 0; i < n && free.length; i++) {
      const [px, py] = free.splice(Math.floor(S.R(0, free.length)), 1)[0];
      out += `<rect x="${px}" y="${py}" width="5" height="8" fill="${a}" opacity="${S.R(0.4, 1).toFixed(2)}"/>`;
    }
    return out;
  };
  const palms = (list) => list.map(([x, h]) => {
    const top = H - h;
    let out = shape(`M${x - 6} 600Q${x + 10} ${top + h / 2} ${x + 14} ${top}l10 2Q${x + 24} ${top + h / 2} ${x + 8} 600Z`);
    [[-70, 26], [-52, -18], [-10, -38], [40, -26], [68, 18], [30, 40]].forEach(([dx, dy]) => { out += shape(`M${x + 18} ${top}q${dx / 2} ${dy - 28} ${dx} ${dy}q${-dx * 0.45} ${-dy * 0.2 - 6} ${-dx} ${-dy}Z`); });
    return out;
  }).join('');
  /** A suspension bridge: two towers, the main cables and their hangers. */
  const suspension = (x0, x1, top, deck, c) => {
    const mid = (x0 + x1) / 2, span = x1 - x0;
    let out = line(`M${x0 - 90} ${deck}H${x1 + 90}M${x0} ${H}V${top}M${x1} ${H}V${top}`, c, 6)
      + line(`M${x0 - 90} ${deck}Q${x0 - 30} ${deck - 20} ${x0} ${top}Q${mid} ${deck + (deck - top) * 0.6} ${x1} ${top}Q${x1 + 30} ${deck - 20} ${x1 + 90} ${deck}`, c, 3);
    for (let i = 1; i < 8; i++) { const t = i / 8, y = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * (deck + (deck - top) * 0.6) + t * t * top; out += line(`M${x0 + span * t} ${Math.round(y)}V${deck}`, c, 1.5); }
    return out;
  };

  /** Each town: [dark fill, window light, landmarks(S, accent) -> svg, lit windows?]. */
  const TOWNS = {
    // Angel Stadium's Big A and its halo, palms, and Saddleback's two peaks.
    ANA: ['#2a170c', '#ffb36b', () => ridge([[0, 545], [180, 520], [300, 470], [360, 500], [420, 462], [520, 525], [700, 535], [960, 545]]) + palms([[60, 200], [140, 140], [830, 150], [910, 220]])
      + line('M300 585L345 420L390 585M322 505H368', '#fc4c02', 8) + '<ellipse cx="345" cy="420" rx="30" ry="9" fill="none" stroke="#ffd23f" stroke-width="5"/>', false],
    // The Zakim Bridge's two obelisk-topped towers, 200 Clarendon, the Prudential and the Custom House clock tower.
    BOS: ['#1c1a10', '#ffc52e', (S) => fill(S, 535, 570) + box(60, 388, 46) + box(150, 412, 62) + line('M181 412V372', '#fdb71a', 3)
      + boxes([[228, 500, 66]]) + box(248, 440, 26) + shape('M244 440L261 408L278 440Z') + dot(261, 458, 7, '#fff3c4')
      + [680, 840].map((x) => line(`M${x - 24} 600L${x} 470L${x + 24} 600M${x} 470V420`, '#e9eef5', 7) + shape(`M${x - 7} 420L${x} 398L${x + 7} 420Z`)).join('')
      + [-4, -3, -2, -1, 1, 2, 3, 4].map((i) => line(`M680 ${452 + Math.abs(i) * 8}L${680 + i * 24} 548M840 ${452 + Math.abs(i) * 8}L${840 + i * 24} 548`, '#fdb71a', 1.5)).join('') + line('M560 550H960', '#fdb71a', 4), true],
    // City Hall's stepped Art Deco crown, the Liberty Building's two statues, Seneca One, and the 1833 lighthouse.
    BUF: ['#0d1f3d', '#bfe3ff', (S) => fill(S, 535, 565) + boxes([[150, 500, 190], [185, 452, 120], [208, 420, 74], [226, 398, 38]]) + shape('M226 398Q245 366 264 398Z')
      + box(640, 470, 110) + [662, 728].map((x) => line(`M${x} 470V446M${x} 450l9 -16`, '#8fe0c8', 5) + dot(x, 440, 5, '#8fe0c8')).join('') + box(780, 405, 70)
      + shape('M62 600L70 480H104L112 600Z') + '<rect x="66" y="460" width="42" height="20" fill="#ffe28a"/>' + shape('M62 460L87 440L112 460Z'), true],
    // The Calgary Tower, the curved crown of The Bow, the Saddledome's saddle roof, and the Rockies.
    CGY: ['#2a0d10', '#ffb020', (S) => ridge([[0, 505], [110, 430], [180, 480], [300, 410], [420, 500], [560, 440], [660, 495], [790, 415], [880, 480], [960, 455]]) + fill(S, 525, 565)
      + shape('M196 600L204 420H216L224 600Z') + shape('M188 420L182 396H238L232 420Z') + box(196, 384, 28) + line('M210 384V358', '#dd1a32', 4) + line('M184 402H236', '#ffb020', 3)
      + shape('M690 600V430Q735 380 780 430V600Q735 560 690 600Z') + box(800, 440, 54)
      + shape('M300 600V548Q390 585 480 548V600Z') + line('M296 546Q390 590 484 546', '#dd1a32', 6), true],
    // LeVeque Tower's tiered top, the Rhodes State Office Tower and the Main Street Bridge's single leaning arch.
    CBJ: ['#0f1c38', '#6fa0ff', (S) => fill(S, 530, 565) + box(108, 440, 62) + box(118, 400, 42) + box(126, 376, 26) + shape('M126 376L139 344L152 376Z') + line('M139 344V326', '#c9ced8', 3)
      + box(196, 368, 58) + box(770, 430, 70) + box(852, 462, 56)
      + line('M330 566H640', '#c9ced8', 5) + line('M370 566Q500 420 590 566', '#e31937', 9) + [400, 430, 460, 490, 520, 550].map((x) => line(`M${x} 566L${x + 18} ${x < 470 ? 512 : x < 520 ? 505 : 528}`, '#c9ced8', 1.5)).join(''), true],
    // Willis Tower's stepped black tubes and twin antennas, 875 North Michigan's tapered X bracing, Aon Center and Navy Pier's wheel.
    CHI: ['#24406e', '#ffd23f', (S) => fill(S, 470, 500) + boxes([[150, 390, 26], [176, 326, 28], [204, 352, 24]]) + line('M183 326V270M197 326V282', '#c9ced8', 4)
      + shape('M680 600L696 350H740L756 600Z') + line('M708 350V296M728 350V306', '#c9ced8', 4) + line('M694 392L744 440M742 392L692 440M690 446L748 496M746 446L688 496', '#8fb4e8', 2)
      + box(770, 372, 40) + boxes([[266, 420, 44], [316, 446, 34]])
      + '<circle cx="880" cy="430" r="58" fill="none" stroke="#c9ced8" stroke-width="4"/>' + [0, 30, 60, 90, 120, 150].map((d) => `<path d="M822 430H938" stroke="#c9ced8" stroke-width="1.5" transform="rotate(${d} 880 430)"/>`).join('') + line('M850 500L880 430L910 500', '#c9ced8', 5), false],
    // Denver: Republic Plaza, the "cash register" curve of Wells Fargo Center and the D&F clock tower, under the Front Range.
    COL: ['#1b1230', '#bfe0ff', (S) => fill(S, 535, 570) + box(150, 410, 60) + shape('M230 600V450Q230 412 270 412L290 440V600Z') + box(690, 450, 40) + box(696, 420, 28) + shape('M694 420L710 392L726 420Z') + dot(710, 436, 7, '#fff3c4') + box(760, 466, 66), true],
    // Reunion Tower's lit ball, the green-edged Bank of America Plaza, Fountain Place's slanted prism and the Margaret Hunt Hill Bridge's arch.
    DAL: ['#12281f', '#b9ffd8', (S) => fill(S, 530, 565) + box(130, 372, 54) + line('M130 600V372H184V600', '#00e676', 3) + shape('M240 600V430L290 385V600Z') + box(330, 470, 52)
      + line('M560 572Q640 400 720 572M520 572H760', '#e9eef5', 6) + line('M866 600V420M884 600V420M848 600L866 440M902 600L884 440', '#1d3a2e', 8)
      + '<circle cx="875" cy="392" r="42" fill="#0d2419" stroke="#00e676" stroke-width="4"/>' + [-28, -14, 0, 14, 28].map((dx) => [-28, -14, 0, 14, 28].filter((dy) => dx * dx + dy * dy < 1300).map((dy) => dot(875 + dx, 392 + dy, 4, '#b9ffd8')).join('')).join(''), true],
    // The Renaissance Center's five glass cylinders, the Ambassador Bridge and the Penobscot Building's red beacon; the bridge is painted teal.
    DET: ['#2a0a10', '#ff8a96', (S) => fill(S, 535, 570) + [[742, 430], [790, 430], [838, 430], [886, 430]].map(([x, y]) => `<rect x="${x}" y="${y}" width="42" height="180" rx="19"/>`).join('') + '<rect x="806" y="356" width="56" height="260" rx="26"/>'
      + boxes([[330, 500, 70], [342, 462, 46], [352, 436, 26]]) + line('M365 436V410', '#c9ced8', 3) + dot(365, 404, 7, '#ff3b4f') + suspension(90, 240, 420, 530, '#3fb8af'), true],
    // Stantec Tower, the Walterdale Bridge's white arches and the Alberta Legislature's dome.
    EDM: ['#0a1430', '#ff9a5a', (S) => fill(S, 535, 570) + box(268, 372, 46) + shape('M268 372L314 372L314 354Z') + box(330, 438, 40)
      + boxes([[560, 510, 150], [608, 486, 54]]) + shape('M610 486Q635 420 660 486Z') + line('M635 436V416', '#e8c474', 4) + [570, 586, 602, 668, 684, 698].map((x) => line(`M${x} 516V560`, '#8d98ad', 3)).join('')
      + line('M300 560Q430 448 560 560M340 560Q430 480 520 560M270 560H600', '#e9eef5', 5), true],
    // Downtown Los Angeles: US Bank Tower's round crown, the Wilshire Grand's sail and spire, City Hall, and the Hollywood Sign.
    LAK: ['#171226', '#d8c2ff', (S) => ridge([[0, 545], [90, 520], [300, 462], [420, 505], [600, 540], [960, 545]])
      + '<text x="190" y="505" font-family="system-ui,sans-serif" font-weight="900" font-size="20" letter-spacing="3" fill="#fff">HOLLYWOOD</text>'
      + fill(S, 545, 575) + box(664, 420, 48) + box(670, 392, 36) + box(677, 374, 22) + line('M670 392H706M677 374H699', '#fff', 3)
      + shape('M730 600V430Q736 378 772 366V600Z') + line('M772 366V328', '#c9ced8', 3)
      + boxes([[824, 500, 90], [850, 438, 36]]) + shape('M850 438L868 406L886 438Z') + palms([[60, 210], [128, 160], [926, 230]]), true],
    // Saint Paul: the Cathedral's dome and the red "1st" sign, behind the north woods.
    MIN: ['#061a12', '#ffd9a0', (S) => {
      let trees = '';
      for (let i = 0; i < 46; i++) { const x = Math.round(S.R(0, W)), h = Math.round(x > 250 && x < 710 ? S.R(30, 60) : S.R(50, 140)); trees += shape(`M${x} ${H - h}l${h * 0.26} ${h * 0.45}h-${h * 0.1}l${h * 0.24} ${h * 0.55}h-${h * 0.8}l${h * 0.24} -${h * 0.55}h-${h * 0.1}Z`); }
      return '<g fill="#10261f">' + box(330, 510, 110) + box(362, 484, 46) + shape('M360 484Q385 424 410 484Z') + line('M385 440V420', '#10261f', 5) + box(590, 470, 44) + '</g><text x="594" y="490" font-family="system-ui,sans-serif" font-weight="900" font-size="20" fill="#ff5a5a">1st</text>'
        + ridge([[0, 540], [170, 520], [330, 565], [520, 550], [700, 570], [860, 525], [960, 540]]) + trees;
    }, false],
    // Mount Royal and its cross, the Olympic Stadium's leaning tower, Place Ville Marie and the Jacques Cartier Bridge.
    MTL: ['#240a12', '#ff8a96', (S) => ridge([[0, 545], [160, 480], [300, 418], [430, 430], [560, 520], [960, 545]]) + line('M350 418V372M334 390H366', '#fff', 6)
      + fill(S, 540, 572) + box(470, 440, 30) + box(452, 462, 66) + line('M485 440V424', '#c9ced8', 3)
      + shape('M640 600Q660 540 730 535Q800 540 815 600Z') + shape('M780 560Q800 470 744 390L766 382Q842 470 822 565Z') + line('M752 392L712 535M758 400L736 535', '#c9ced8', 1.5)
      + line('M40 560H290M70 560L120 470L170 520L220 470L270 560M120 470V560M220 470V560M120 470L170 560L220 470', '#8d98ad', 4), true],
    // The twin-spired AT&T "Batman" building, the Ryman Auditorium and the Cumberland pedestrian bridge.
    NSH: ['#0d1a30', '#ffd98a', (S) => fill(S, 530, 565) + shape('M756 600V410Q756 394 772 390L778 318L790 392Q815 400 840 392L852 318L858 390Q874 394 874 410V600Z')
      + shape('M150 600V500L215 450L280 500V600Z') + [170, 196, 222, 248].map((x) => `<path d="M${x} 560v-30q9-20 18 0v30z" fill="#ffd98a"/>`).join('') + box(660, 446, 44) + box(80, 470, 36)
      + line('M300 572H640M320 572Q390 500 460 572Q530 500 620 572', '#fdba31', 4), true],
    // Newark: the Cathedral Basilica's two spires, the National Newark Building, 1180 Raymond and the Pulaski Skyway.
    NJD: ['#240608', '#ff8a8a', (S) => fill(S, 535, 570) + [110, 190].map((x) => box(x, 450, 30) + shape(`M${x} 450L${x + 15} 386L${x + 30} 450Z`)).join('') + box(140, 490, 50) + '<circle cx="165" cy="488" r="15" fill="#e30b2b" opacity=".7"/>'
      + boxes([[660, 470, 74], [672, 420, 50], [684, 398, 26]]) + shape('M684 398L697 376L710 398Z') + box(750, 440, 58) + box(764, 424, 30)
      + line('M250 562H640M270 562Q350 470 430 562M430 562Q510 470 590 562M310 562V522M350 562V515M390 562V522M470 562V522M510 562V515M550 562V522', '#c9ced8', 3), true],
    // Long Island's low dunes; the Montauk lighthouse itself is part of the scene.
    NYI: ['#08203c', '#f47d31', () => ridge([[0, 545], [200, 525], [400, 558], [600, 540], [780, 556], [960, 538]]), false],
    // The Empire State Building, the Chrysler's arched crown, One World Trade and the Brooklyn Bridge's Gothic towers.
    NYR: ['#0a1c40', '#ffd23f', (S) => fill(S, 520, 560) + box(150, 440, 72) + box(162, 390, 48) + box(174, 364, 24) + line('M186 364V318', '#c9ced8', 4)
      + box(262, 440, 38) + shape('M262 440Q262 398 281 372Q300 398 300 440Z') + line('M281 372V340', '#c9ced8', 3) + [426, 410, 396].map((y, i) => line(`M${268 + i * 3} ${y + 8}Q281 ${y - 10} ${294 - i * 3} ${y + 8}`, '#ffe9a8', 2)).join('')
      + shape('M716 600L724 376H756L764 600Z') + line('M740 376V322', '#c9ced8', 3)
      + [820, 912].map((x) => shape(`M${x - 22} 600V462H${x + 22}V600H${x + 12}V500Q${x + 12} 482 ${x} 476Q${x - 12} 482 ${x - 12} 500V600Z`)).join('') + line('M780 548H960M780 540Q810 520 820 462Q866 556 912 462Q930 520 960 535', '#c9ced8', 2.5), true],
    // Parliament Hill's Peace Tower and round Library, and the Château Laurier's steep copper roofs.
    OTT: ['#22090c', '#e8c474', () => ridge([[0, 560], [240, 540], [720, 540], [960, 565]]) + box(590, 500, 290) + [600, 640, 790, 830].map((x) => shape(`M${x} 500L${x + 18} 472L${x + 36} 500Z`)).join('')
      + box(712, 392, 42) + '<path d="M708 392L733 318L758 392Z" fill="#3f8f7a"/>' + dot(733, 420, 13, '#fff3c4') + line('M733 318V292', '#b79257', 3) + line('M733 296h30v16h-30', '#dd1a32', 8)
      + box(530, 505, 56) + '<path d="M524 505L558 455L592 505Z" fill="#3f8f7a"/>'
      + box(80, 490, 170) + [80, 150, 220].map((x) => box(x, 462, 30) + `<path d="M${x - 4} 462L${x + 15} 418L${x + 34} 462Z" fill="#3f8f7a"/>`).join(''), true],
    // City Hall with William Penn on top, the two pointed Liberty Place towers, the Comcast Center and the Ben Franklin Bridge.
    PHI: ['#2a1206', '#ffa060', (S) => fill(S, 535, 570) + [[150, 380], [210, 410]].map(([x, y]) => box(x, y, 42) + shape(`M${x} ${y}L${x + 7} ${y - 16}L${x + 14} ${y - 16}L${x + 21} ${y - 44}L${x + 28} ${y - 16}L${x + 35} ${y - 16}L${x + 42} ${y}Z`)).join('') + box(266, 356, 40)
      + box(640, 500, 112) + box(678, 424, 36) + shape('M678 424Q696 396 714 424Z') + dot(696, 446, 9, '#fff3c4') + line('M696 404V384', '#c9ced8', 4) + dot(696, 378, 5, '#c9ced8') + suspension(800, 900, 440, 540, '#5f8fd0'), true],
    // The yellow Three Sisters bridges, PPG Place's glass castle, the black U.S. Steel Tower and the Gulf Tower's stepped pyramid.
    PIT: ['#1a1606', '#ffd23f', (S) => fill(S, 530, 560) + shape('M120 600V396L134 386H190L204 396V600Z') + box(250, 470, 70) + [250, 264, 278, 292, 306].map((x, i) => shape(`M${x} 470L${x + 7} ${i === 2 ? 390 : 432}L${x + 14} 470Z`)).join('')
      + box(720, 450, 56) + box(728, 430, 40) + box(736, 414, 24) + shape('M736 414L748 394L760 414Z') + box(800, 440, 46)
      + [60, 370, 680].map((x) => line(`M${x} 560Q${x + 110} 440 ${x + 220} 560M${x} 560H${x + 220}M${x + 55} 515V560M${x + 110} 500V560M${x + 165} 515V560`, '#fdb71a', 6)).join(''), true],
    SJS: ['#04242a', '#21c2cc', () => ridge([[0, 540], [90, 500], [180, 560], [300, 520], [420, 570], [600, 540], [720, 500], [830, 560], [960, 515]]) + [40, 110, 850, 915].map((x) => line(`M${x} 600q-24-40 0-70t0-70`, '#21c2cc', 6)).join(''), false],
    // The Old Courthouse's dome under the Arch (which the scene draws).
    STL: ['#07203c', '#ffd23f', (S) => fill(S, 530, 565) + boxes([[420, 520, 120], [452, 490, 56]]) + shape('M452 490Q480 420 508 490Z') + line('M480 438V416', '#c9ced8', 4) + box(130, 450, 56) + box(770, 440, 50) + box(832, 470, 42), true],
    // The round-topped Rivergate "beer can" tower, the silver minarets of the University of Tampa's Plant Hall and 100 North Tampa.
    TBL: ['#071a36', '#9fd0ff', (S) => fill(S, 530, 565) + '<path d="M240 600V440Q240 414 270 410Q300 414 300 440V600Z"/>' + box(330, 392, 48) + box(640, 430, 54) + box(710, 470, 44)
      + box(770, 520, 150) + [786, 840, 894].map((x) => box(x, 470, 14) + `<path d="M${x - 3} 470Q${x - 6} 456 ${x + 7} 438Q${x + 20} 456 ${x + 17} 470Z" fill="#c9ced8"/>` + line(`M${x + 7} 438V424`, '#c9ced8', 2)).join('')
      + line('M0 578H960M0 592q60-10 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0', '#4fa3ff', 3), true],
    // The CN Tower's two pods, the Rogers Centre's dome and the bank towers.
    TOR: ['#071c3c', '#cfe0ff', (S) => fill(S, 530, 565) + shape('M166 600L180 330H188L202 600Z') + '<ellipse cx="184" cy="360" rx="34" ry="13"/><ellipse cx="184" cy="306" rx="14" ry="7"/>' + line('M184 330V306', '#071c3c', 7) + line('M184 300V232', '#c9ced8', 3) + line('M156 362H212', '#fff', 3) + dot(184, 230, 4, '#ff5a5a')
      + shape('M236 600V548Q300 480 364 548V600Z') + boxes([[660, 402, 46], [716, 440, 40], [764, 380, 44], [822, 430, 52]]), true],
    // The Wasatch range and the Utah State Capitol's colonnade and dome.
    UTA: ['#122035', '#cfe6f7', () => ridge([[0, 520], [90, 420], [180, 480], [280, 396], [380, 505], [520, 470], [640, 420], [760, 470], [850, 400], [960, 480]])
      + line('M64 447L90 420L120 440M250 423L280 396L312 428M820 432L850 400L880 434', '#eef6ff', 5)
      + '<g fill="#24395c">' + box(160, 530, 150) + box(206, 500, 58) + shape('M208 500Q235 440 262 500Z') + line('M235 456V438', '#c9ced8', 3) + '</g>' + [170, 182, 194, 274, 286, 298].map((x) => line(`M${x} 536V566`, '#c9ced8', 3)).join(''), false],
    // Canada Place's white sails, the Harbour Centre lookout, BC Place's masts and the North Shore mountains.
    VAN: ['#06222c', '#9fe8d0', (S) => ridge([[0, 470], [140, 390], [270, 480], [420, 370], [560, 470], [700, 400], [830, 480], [960, 420]]) + line('M110 408L140 390L170 410M385 392L420 370L455 394M668 420L700 400L732 422', '#eef6ff', 7)
      + '<g fill="#0c3a48">' + fill(S, 535, 570) + box(236, 430, 22) + '<ellipse cx="247" cy="424" rx="30" ry="11"/></g>' + line('M247 413V386', '#c9ced8', 3)
      + [590, 626, 662, 698, 734].map((x) => `<path d="M${x} 552Q${x + 6} 500 ${x + 26} 486Q${x + 28} 525 ${x + 38} 552Z" fill="#eef6ff"/>`).join('')
      + '<path d="M780 600V540Q850 505 920 540V600Z" fill="#0c3a48"/>' + [792, 824, 856, 888, 910].map((x) => line(`M${x} 535L${x + (x - 850) * 0.15} 490`, '#c9ced8', 3)).join(''), false],
    // The Strip: the STRAT's tower, Luxor's pyramid and sky beam, the Eiffel Tower replica, the High Roller and the welcome sign.
    VGK: ['#1b1710', '#ffe28a', (S) => fill(S, 535, 570) + shape('M100 600L112 400H122L134 600Z') + shape('M94 400L86 372H148L140 400Z') + line('M117 372V330', '#c9ced8', 3)
      + '<path d="M250 440L242 200H258Z" fill="#fff" opacity=".35"/>' + shape('M180 600L250 440L320 600Z') + line('M250 440L180 600M250 440L320 600', '#ffe28a', 2)
      + line('M660 600Q690 520 697 400Q704 520 734 600M676 548H718M686 490H708M697 400V376', '#e8c474', 5)
      + '<circle cx="820" cy="450" r="66" fill="none" stroke="#ff5a8a" stroke-width="5"/>' + [0, 45, 90, 135].map((d) => `<path d="M754 450H886" stroke="#ff5a8a" stroke-width="1.5" transform="rotate(${d} 820 450)"/>`).join('') + line('M796 560L820 450L844 560', '#c9ced8', 4)
      + '<path d="M905 505l34 22-10 36h-48l-10-36z" fill="#fff" stroke="#c8102e" stroke-width="3"/><text x="905" y="548" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="11" fill="#c8102e">VEGAS</text>' + line('M905 563V600', '#c9ced8', 4), true],
    // Washington's low skyline: the Washington Monument and the Lincoln Memorial (the Capitol is in the scene).
    WSH: ['#160a1c', '#ffe9b0', (S) => fill(S, 550, 578) + shape('M120 600L132 330L142 305L152 330L164 600Z') + dot(142, 345, 4, '#ff5a5a')
      + '<g fill="#b9b4c4">' + box(820, 520, 120) + '<rect x="812" y="506" width="136" height="14"/></g>' + [830, 848, 866, 884, 902, 920].map((x) => line(`M${x} 528V584`, '#160a1c', 6)).join(''), true],
    // The Manitoba Legislature's dome and Golden Boy, the Esplanade Riel's leaning mast and the Canadian Museum for Human Rights.
    WPG: ['#0a1730', '#cfe0ff', (S) => fill(S, 535, 570) + boxes([[120, 510, 160], [172, 478, 56]]) + shape('M174 478Q200 420 226 478Z') + box(194, 420, 12) + line('M200 420V398M200 402l10 -12', '#ffd23f', 4) + dot(200, 394, 5, '#ffd23f')
      + line('M420 566H640M540 566L500 420', '#e9eef5', 5) + [440, 462, 484, 580, 602, 624].map((x) => line(`M502 ${x < 540 ? 440 : 432}L${x} 566`, '#8fb4ff', 1.5)).join('')
      + '<path d="M700 600Q690 500 760 486Q830 490 850 600Z"/><path d="M768 488L782 396L796 490Z" fill="#8fb4ff" opacity=".8"/>', true],
  };
  /** The lit sky and home town behind a scene. */
  function scenery(S, key, glow) {
    const tw = S.kf('0%,100%{opacity:.2}50%{opacity:1}');
    let stars = '';
    for (let i = 0; i < 70; i++) stars += `<circle cx="${S.R(0, 100).toFixed(1)}%" cy="${S.R(0, 72).toFixed(1)}%" r="${S.R(0.8, 2.6).toFixed(1)}" fill="#fff" style="animation:${tw} ${S.R(0.6, 1.8).toFixed(2)}s ease-in-out -${S.R(0, 1).toFixed(2)}s infinite"/>`;
    S.sky.unshift(`<div style="position:absolute;inset:0;background:linear-gradient(to bottom,transparent 10%,${glow}55 100%)"></div>`, `<svg width="100%" height="100%" style="position:absolute;inset:0">${stars}</svg>`);
    const town = TOWNS[key];
    if (!town) return;
    const [dark, light, draw, lit] = town;
    const rise = S.kf('0%{translate:0 270px}16%,100%{translate:0 0}');
    const land = draw(S);
    const art = `<g fill="${dark}">${land}</g>${lit ? windows(S, land, light, 45) : ''}`;
    S.back.unshift(...(S.far || []), `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;left:0;top:0;animation:${rise} ${LOOP}s ease-out infinite">${art}</svg>`);
  }

  /* ---------------- neon art: drawings on a 600 by 600 board ---------------- */
  const SHAPES = {
    paw: 'M300 290C190 290 110 420 150 500C190 570 250 500 300 500S410 570 450 500C490 420 410 290 300 290ZM90 250a48 66 -20 1 0 1 0ZM210 90a50 70 -6 1 0 1 0ZM390 90a50 70 6 1 0 1 0ZM510 250a48 66 20 1 0 1 0Z',
    sabres: 'M60 50Q340 150 500 450L470 470Q300 240 60 50ZM540 50Q260 150 100 450L130 470Q300 240 540 50ZM430 500L540 430M470 470L520 550M170 500L60 430M130 470L80 550',
    flame: 'M300 580C130 580 80 440 140 330C170 380 200 390 215 385C170 260 230 130 340 20C320 140 400 170 440 260C460 230 460 200 450 170C560 300 560 440 500 500C450 560 380 580 300 580ZM300 530C230 530 200 460 260 390C270 430 300 440 300 440C290 390 320 350 350 320C350 390 410 420 390 480C375 515 340 530 300 530Z',
    cannons: 'M270 120L322 259L470 265L354 357L393 500L270 418L147 500L186 357L70 265L218 259ZM470 10L492 69L556 72L506 112L523 173L470 138L417 173L434 112L384 72L448 69ZM110 35L124 71L162 73L132 97L142 134L110 113L78 134L88 97L58 73L96 71Z',
    snowflake: 'M300 30V570M66 165L534 435M534 165L66 435M250 70L300 125L350 70M250 530L300 475L350 530M70 232L140 208L126 135M530 368L460 392L474 465M70 368L140 392L126 465M530 232L460 208L474 135',
    spokes: 'M300 60a240 240 0 1 0 1 0M300 130a170 170 0 1 0 1 0M300 60V540M60 300H540M130 130L470 470M470 130L130 470',
    drop: 'M300 20C300 20 110 260 110 400A190 180 0 0 0 490 400C490 260 300 20 300 20ZM180 400Q190 490 270 520',
    palm: 'M270 580Q330 400 300 200L330 195Q380 400 330 580ZM312 195Q230 80 80 160Q200 140 312 195ZM312 195Q200 170 130 300Q220 210 312 195ZM312 195Q300 60 180 30Q280 90 312 195ZM312 195Q380 40 500 60Q380 90 312 195ZM312 195Q450 110 550 230Q440 170 312 195ZM312 195Q420 220 450 350Q390 240 312 195Z',
    crown: 'M70 480L40 130L180 290L300 40L420 290L560 130L530 480ZM70 530H530M40 130a18 18 0 1 0 1 0M300 40a18 18 0 1 0 1 0M560 130a18 18 0 1 0 1 0',
    wolf: 'M170 570C175 480 190 410 235 355L170 345L215 310L150 250L245 260C270 235 300 230 330 225L455 50Q490 45 495 80L420 190L505 150Q515 190 480 215L400 275C385 300 375 320 380 350C430 420 450 490 445 570M300 285q25 -5 40 -25M170 570h275',
    torch: 'M250 580L270 340H330L350 580ZM230 340H370V300H230ZM300 300C200 270 200 180 270 130C260 180 290 200 300 190C270 110 320 50 360 20C350 100 420 140 400 220C390 280 350 300 300 300Z',
    pick: 'M300 560C200 460 70 250 90 140C130 40 470 40 510 140C530 250 400 460 300 560ZM230 150V300a36 30 0 1 0 1 0M230 150L390 120V270a36 30 0 1 0 1 0',
    fork: 'M300 580V140M300 20L330 90H270ZM140 80L175 150H105ZM460 80L495 150H425ZM140 150V220Q150 330 300 330Q450 330 460 220V150M260 440H340',
    anchor: 'M300 60a40 40 0 1 0 1 0M300 140V540M200 210H400M70 350Q100 540 300 540Q500 540 530 350L470 390M530 350L560 430M70 350L40 430M70 350L130 390',
    laurel: 'M250 560Q60 480 60 260Q60 120 160 40M350 560Q540 480 540 260Q540 120 440 40M70 330q60-10 60 50q-60 10-60-50M60 230q60-30 80 30q-60 30-80-30M80 140q60-40 90 10q-50 40-90-10M530 330q-60-10-60 50q60 10 60-50M540 230q-60-30-80 30q60 30 80-30M520 140q-60-40-90 10q50 40 90-10',
    bell: 'M300 40a30 30 0 1 0 1 0M300 100Q180 110 170 280Q165 400 90 470H510Q435 400 430 280Q420 110 300 100ZM250 480a50 50 0 0 0 100 0M330 300L290 370L325 405L300 470',
    penguin: 'M300 30C200 30 190 130 200 200C120 280 100 400 140 500L200 540H400L460 500C500 400 480 280 400 200C410 130 400 30 300 30ZM300 190C220 250 200 400 240 510H360C400 400 380 250 300 190ZM270 110a10 10 0 1 0 1 0M330 110a10 10 0 1 0 1 0M270 145L300 175L330 145Z',
    fin: 'M70 470Q260 420 290 40Q380 180 420 330Q450 440 540 470M40 500q65 40 130 0t130 0t130 0t130 0M70 560q58 34 116 0t116 0t116 0t116 0',
    note: 'M200 440a70 55 -15 1 0 1 0ZM460 390a70 55 -15 1 0 1 0ZM265 455V90L525 40V405M265 170L525 120',
    bolt: 'M350 10L130 330H270L220 590L490 230H330L420 10Z',
    leaf: 'M300 20L350 130L410 100L390 250L470 180L485 230L570 215L535 320L580 345L430 455L450 510L315 490L320 590H280L285 490L150 510L170 455L20 345L65 320L30 215L115 230L130 180L210 250L190 100L250 130Z',
    tusks: 'M470 40C465 260 390 390 270 390C200 390 170 330 200 250C80 300 60 520 270 540C470 550 590 350 580 40ZM470 95H579M468 150H574',
    peaks: 'M20 470L190 180L270 300L360 90L580 470ZM300 188L330 230L360 200L390 240L420 195M20 520q70-40 140 0t140 0t140 0t140 0',
    gem: 'M150 80H450L560 230L300 540L40 230ZM40 230H560M150 80L220 230L300 540L380 230L450 80M220 230L300 80L380 230',
    stars3: 'M60 440H540M60 520H540M110 130l28 82h86l-70 52 27 84-71-51-71 51 27-84-70-52h86zM300 130l28 82h86l-70 52 27 84-71-51-71 51 27-84-70-52h86zM490 130l28 82h86l-70 52 27 84-71-51-71 51 27-84-70-52h86z',
    lonestar: 'M300 20L365 220H576L406 344L470 545L300 421L130 545L194 344L24 220H235Z',
    jet: 'M300 20Q340 60 340 190L570 350V400L340 320L330 470L400 530V565L300 535L200 565V530L270 470L260 320L30 400V350L260 190Q260 60 300 20Z',
    sticks: 'M90 40L380 470Q400 500 440 500H540V560H410Q360 560 330 520L40 70ZM510 40L220 470Q200 500 160 500H60V560H190Q240 560 270 520L560 70Z',
    liberty: 'M160 420Q170 250 300 250Q430 250 440 420ZM300 250L300 20M230 262L150 70M370 262L450 70M185 300L40 180M415 300L560 180M130 420H470V480H130Z',
  };
  const MOTIF = {
    ANA: ['sticks', '#ff7a2e'], BOS: ['paw', '#ffc52e'], BUF: ['sabres', '#ffc52e'], CGY: ['flame', '#ff6a2a'], CBJ: ['cannons', '#4f8cff'], COL: ['snowflake', '#bfe0ff'], DAL: ['lonestar', '#00e676'], DET: ['spokes', '#ff3b4f'], EDM: ['drop', '#ff6a1f'], FLA: ['palm', '#ff5468'], LAK: ['crown', '#c79bff'], MIN: ['wolf', '#4dffb0'], MTL: ['torch', '#ff4a5e'], NSH: ['pick', '#ffc52e'], NJD: ['fork', '#ff3040'], NYI: ['anchor', '#ff9a4a'], NYR: ['liberty', '#5ff0c8'], OTT: ['laurel', '#e8c474'], PHI: ['bell', '#ff8a3d'], PIT: ['penguin', '#ffd23f'], SJS: ['fin', '#35e0ea'], STL: ['note', '#ffc52e'], TBL: ['bolt', '#7fc4ff'], TOR: ['leaf', '#6fb0ff'], UTA: ['tusks', '#9fd4ff'], VAN: ['peaks', '#3fe08a'], VGK: ['gem', '#f0d080'], WSH: ['stars3', '#ff4a5e'], WPG: ['jet', '#8fb4ff'],
  };
  const BIG = ['spokes', 'leaf', 'bolt', 'sabres', 'laurel', 'bell', 'drop', 'sticks', 'lonestar']; // the rest stand in a pair
  /** The team's neon drawing, tracing itself: a ring of light behind the card, or a mirrored pair beside it. */
  function neonArt(S, key) {
    if (!MOTIF[key] || !SHAPES[MOTIF[key][0]]) return '';
    const [name, color] = MOTIF[key];
    const big = BIG.includes(name), k = big ? 1 : name === 'duck' ? 1.5 : 2.3;
    const draw = S.kf('0%,4%{stroke-dashoffset:1000}34%,100%{stroke-dashoffset:0}');
    const move = S.kf(name === 'bell' ? '0%,100%{rotate:-11deg}50%{rotate:11deg}' : '0%,100%{scale:1}50%{scale:1.04}');
    const paths = [[color, 40, 0.14], [color, 17, 0.4], ['#ffffff', 5, 0.85]].map(([c, w, o]) => `<path d="${SHAPES[name]}" fill="none" stroke="${c}" stroke-width="${Math.round(w * k)}" stroke-linejoin="round" stroke-linecap="round" opacity="${o}" pathLength="1000" stroke-dasharray="1000 1000" style="animation:${draw} ${LOOP}s ease-out infinite"/>`).join('');
    const svg = `<svg viewBox="0 0 600 600" style="display:block;width:100%;height:100%;overflow:visible;animation:${move} .9s ease-in-out infinite">${paths}</svg>`;
    return big ? `<div class="fxt-ring">${svg}</div>` : `<div class="fxt-pair l">${svg}</div><div class="fxt-pair r">${svg}</div>`;
  }

  /* ---------------- one scene per team ----------------
     Each draws its moving pieces on the stage. `S.R(a, b)` is a random number fixed per team, so a scene looks the same
     every time. */
  const towel = '<g><path d="M40 8H150Q138 50 152 92Q140 120 150 150H40Q52 116 40 84Q52 46 40 8Z" fill="#fff" stroke="#9aa9bd" stroke-width="2"/><path d="M43 30H145V44H44Z M45 114H146V128H47Z" fill="#00205b"/><path d="M44 46H145V54H45Z M46 104H145V112H46Z" fill="#008752"/><circle cx="96" cy="79" r="16" fill="none" stroke="#00205b" stroke-width="7"/><path d="M44 150v14M53 150v14M62 150v14M71 150v14M80 150v14M89 150v14M98 150v14M107 150v14M116 150v14M125 150v14M134 150v14M143 150v14" stroke="#fff" stroke-width="4"/><circle cx="40" cy="10" r="15" fill="#e8b48a"/><path d="M28 18L-6 70" stroke="#00205b" stroke-width="20" stroke-linecap="round"/></g>';
  const orca = '<path d="M16 96C40 52 104 34 170 46C210 54 244 70 254 90C230 112 180 124 124 118C90 114 62 108 44 100L8 132Q14 108 16 96L0 72Q20 78 16 96Z" fill="#0b0f16" stroke="#9fd8ff" stroke-width="3"/><path d="M112 46Q120 6 152 0Q146 24 164 46Z" fill="#0b0f16" stroke="#9fd8ff" stroke-width="3"/><path d="M250 92C222 112 176 122 128 117C150 100 176 102 196 90C214 80 236 82 250 92Z" fill="#fff"/><ellipse cx="208" cy="68" rx="18" ry="8" fill="#fff"/><circle cx="224" cy="76" r="4" fill="#fff"/><path d="M132 108Q126 146 100 156Q100 130 108 112Z" fill="#0b0f16" stroke="#9fd8ff" stroke-width="3"/>';
  const star6 = (x, y, r) => `<path d="M${Array.from({ length: 12 }, (_, i) => { const q = i % 2 === 0 ? r : r * 0.5; return `${(x + q * Math.sin((i * Math.PI) / 6)).toFixed(1)} ${(y - q * Math.cos((i * Math.PI) / 6)).toFixed(1)}`; }).join(' L')}Z" fill="#e31937" stroke="#fff" stroke-width="4"/>`;

  function ANA(S) { S.wash('#fc4c02'); S.waddle('duck', 7, 100, 486, 150); S.waddle('duck', 4, 54, 20, 260, 5, true, false); S.confetti(['#fc4c02', '#b9975b', '#fff']); }
  function BOS(S) {
    S.spots('#fdb71a');
    const claws = [170, 240, 310].map((x) => `<path d="M${x} 20 Q${x - 40} 140 ${x - 130} 300 Q${x - 10} 150 ${x + 22} 28Z" fill="#fdb71a"/>`).join('');
    const k = S.kf('0%,8%{clip-path:inset(0 0 100% 0)}18%,100%{clip-path:inset(0 0 0 0)}');
    S.svg(claws, 0, 0, W, H, `${k} ${LOOP}s ease-in infinite`);
    S.svg(claws, 0, 0, W, H, `${k} ${LOOP}s ease-in .2s infinite`, false, 'transform:translate(620px,300px);');
    S.peek('bear', 370, 220); S.confetti(['#fdb71a', '#fff', '#111']);
  }
  function BUF(S) {
    const k = S.kf('0%,8%{clip-path:inset(0 100% 0 0)}20%,100%{clip-path:inset(0 0 0 0)}');
    S.svg('<path d="M-20 80 Q480 180 980 520 Q470 240 -20 80Z" fill="#fff" stroke="#fdb71a" stroke-width="6"/>', 0, 0, W, H, `${k} ${LOOP}s ease-in infinite`);
    S.svg('<path d="M980 80 Q480 180 -20 520 Q490 240 980 80Z" fill="#fff" stroke="#fdb71a" stroke-width="6"/>', 0, 0, W, H, `${k} ${LOOP}s ease-in .35s infinite`);
    S.pulse('crossed-swords', 410, 24, 140, 8, 1); S.waddle('bison', 3, 130, 458, 170); S.confetti(['#00468b', '#fdb71a', '#fff']);
  }
  function CGY(S) { S.wash('#dd1a32', 0.8); flames(S, ['#dd1a32', '#ffb020'], 15, 300); S.confetti(['#dd1a32', '#ffb020', '#fff']); }
  function CAR(S) {
    const arm = (a0, r1, width, color, op) => {
      const outer = [], inner = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40, r = 40 + (r1 - 40) * t ** 1.3, a = a0 + t * 4.4;
        const w = width * Math.sin(Math.PI * Math.min(t * 0.92 + 0.04, 1)) * (0.35 + t * 0.65);
        outer.push(`${Math.round((r + w / 2) * Math.cos(a))} ${Math.round((r + w / 2) * Math.sin(a))}`);
        inner.push(`${Math.round((r - w / 2) * Math.cos(a - 0.08))} ${Math.round((r - w / 2) * Math.sin(a - 0.08))}`);
      }
      return `<path d="M${outer.join(' L')} L${inner.reverse().join(' L')}Z" fill="${color}" opacity="${op}"/>`;
    };
    [[5, 620, 120, ['#8d98a8', '#5c6675'], 0.45, 0], [3, 520, 80, ['#e30426', '#e30426'], 0.7, 0.7], [2, 430, 34, ['#ffffff', '#dfe6ee'], 0.75, 1.4]].forEach(([dur, r1, w, cols, op, off]) => {
      const k = S.kf('to{rotate:-360deg}');
      let arms = '';
      for (let i = 0; i < 4; i++) arms += arm(off + (i * Math.PI) / 2, r1 * S.R(0.9, 1.05), w, cols[i % 2], op);
      S.add(`<svg width="1300" height="1300" viewBox="-650 -650 1300 1300" style="position:absolute;left:-170px;top:-380px;animation:${k} ${dur}s linear infinite">${arms}</svg>`);
    });
    const rain = S.kf('from{translate:0 0}to{translate:-220px 640px}');
    for (let i = 0; i < 50; i++) { const d = S.R(0.5, 0.9); S.add(`<i style="position:absolute;left:${Math.round(S.R(0, 1200))}px;top:${Math.round(S.R(-60, 0))}px;width:2px;height:34px;background:#bcd8ff;opacity:.5;rotate:19deg;animation:${rain} ${d.toFixed(2)}s linear -${S.R(0, d).toFixed(2)}s infinite"></i>`); }
    const wave = S.kf('from{d:path("M8 12Q45 -2 80 14T150 12V92Q115 106 80 92T8 94Z")}to{d:path("M8 12Q45 30 80 12T150 20V98Q115 82 80 96T8 94Z")}');
    [[30, ''], [780, 'transform:scaleX(-1);']].forEach(([x, mirror]) => S.svg(`<rect x="0" y="0" width="9" height="230" rx="4" fill="#c9ced8"/><path fill="#e30426" d="M8 12Q45 -2 80 14T150 12V92Q115 106 80 92T8 94Z" style="animation:${wave} .35s ease-in-out infinite alternate"/><rect x="58" y="34" width="44" height="40" fill="#111"/>`, x, 370, 160, 230, '', true, mirror));
    const pig = S.kf('0%{translate:-160px 440px}40%,60%{translate:410px 450px}100%{translate:1100px 420px}');
    S.img('pig', 0, 0, 130, `${pig} ${LOOP}s ease-in-out infinite`, true, 'scale:-1 1;');
    S.confetti(['#e30426', '#fff', '#111'], 14);
  }
  function CHI(S) {
    S.spots('#e31937', 1.8);
    const rise = S.kf('0%{translate:0 320px}14%,86%{translate:0 0}96%,100%{translate:0 320px}');
    S.svg('<rect y="496" width="960" height="104" fill="#fff"/><rect y="504" width="960" height="14" fill="#7ccdef"/><rect y="576" width="960" height="14" fill="#7ccdef"/>', 0, 0, W, H, `${rise} ${LOOP}s ease-out infinite`, true);
    [180, 380, 580, 780].forEach((x, i) => {
      const d = 14 + i * 5, k = S.kf(`0%,${d}%{scale:0;rotate:-180deg}${d + 7}%{scale:1.4}${d + 12}%,86%{scale:1;rotate:0deg}94%,100%{scale:0}`);
      S.add(`<svg width="90" height="90" viewBox="0 0 90 90" style="position:absolute;left:${x - 45}px;top:502px;animation:${k} ${LOOP}s ease-out infinite">${star6(45, 45, 36)}</svg>`, true);
    });
    const hop = S.kf('0%,100%{translate:0 0;scale:1}50%{translate:0 -22px;scale:1.15}');
    [[0, 30], [1, 100]].forEach(([row, y]) => {
      const words = Array.from({ length: 6 }, (_, i) => `<span style="color:${(i + row) % 2 ? '#fff' : '#ff4256'};animation:${hop} .46s ease-in-out ${(i * 0.08 + row * 0.2).toFixed(2)}s infinite">DOO</span>`).join('');
      S.add(`<div style="position:absolute;left:0;top:calc(${y}px + var(--cut, 0px));width:100%;display:flex;justify-content:center;gap:28px;font-size:${40 - row * 8}px;font-weight:900;font-style:italic">${words}</div>`, row === 0);
    });
    S.pulse('musical-note', 60, 200, 90, 18, 0.46); S.pulse('musical-note', 810, 200, 90, 18, 0.46, 0.23);
    S.confetti(['#e31937', '#fff', '#111'], 18);
  }
  function CBJ(S) {
    const mx = 247, my = 473, slope = 0.2588; // the muzzle, and the barrel's 14.5 degree rise
    const rec = S.kf('0%,8%{translate:0 0}10%{translate:-28px 7px}20%,100%{translate:0 0}');
    let frames = '0%,8%{translate:0 0;opacity:0}';
    for (let i = 0; i <= 12; i++) {
      const x = mx + ((868 - mx) * i) / 12, y = my - (x - mx) * slope + ((x - mx) ** 2 * slope) / 660;
      frames += `${(8.2 + i * 2).toFixed(1)}%{translate:${Math.round(x - mx)}px ${Math.round(y - my)}px;opacity:1}`;
    }
    const ball = S.kf(`${frames}36%{translate:640px -8px;opacity:1}42%,100%{translate:622px 62px;opacity:1}`);
    const bulge = S.kf('0%,31%{scale:1 1}35%{scale:1.16 1.02}40%{scale:.96 1}45%,100%{scale:1 1}');
    // A goal seen three-quarters on, mouth toward the gun: shallow top shelf, netting sweeping down and out, white padded base.
    const side = 'M812 432L848 436C856 492 890 540 946 556C932 574 872 578 812 572Z';
    const back = 'M848 436L886 406C894 458 920 508 956 532L946 556C890 540 856 492 848 436Z';
    const top = 'M812 432L850 402L886 406L848 436Z', inside = 'M850 402L886 406C894 458 920 508 956 532L850 532Z';
    const mesh = '<defs><pattern id="fx-mesh" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0H9M0 0V9" fill="none" stroke="#f2f6fb" stroke-width="1.5"/></pattern></defs>'
      + [[inside, 0.35], [back, 0.8], [top, 0.8], [side, 0.65]].map(([d, o]) => `<path d="${d}" fill="#08142c" fill-opacity=".35"/><path d="${d}" fill="url(#fx-mesh)" opacity="${o}"/>`).join('')
      + '<path d="M812 432L848 436C856 492 890 540 946 556M850 402L886 406C894 458 920 508 956 532M848 436L886 406" fill="none" stroke="#eef2f8" stroke-width="3.5" stroke-linecap="round"/>';
    const shaking = `style="transform-origin:830px 500px;animation:${bulge} ${LOOP}s ease-out infinite"`;
    S.spots('#c8102e', 2);
    S.svg('<path d="M812 576C752 576 738 556 752 544C772 530 808 532 850 532L812 572Z" fill="#4f9be8" opacity=".75" stroke="#e31937" stroke-width="3"/>'
      + '<path d="M850 532C900 530 940 528 956 532L946 556" fill="none" stroke="#c3ccda" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
      + `<path d="M850 532V402" fill="none" stroke="#a3122a" stroke-width="9" stroke-linecap="round"/><g ${shaking}>${mesh}</g>`);
    S.add(`<div class="fx-cannon" style="position:absolute;left:0;bottom:0;width:280px;animation:${rec} ${LOOP}s ease-out infinite"><img alt="" src="${S.src('cannon')}" width="280" height="191" style="display:block"></div>`, true);
    S.add(`<div style="position:absolute;left:${mx - 22}px;top:${my - 22}px;width:44px;height:44px;border-radius:50%;background:#20242c;border:3px solid #c9ced8;box-sizing:border-box;animation:${ball} ${LOOP}s linear infinite"></div>`, true);
    S.svg(`<g ${shaking}><path d="${side}" fill="url(#fx-mesh)" opacity=".35"/></g><path d="M812 556C866 560 916 556 940 551L946 556C932 574 872 578 812 572Z" fill="#eef2f8"/><path d="M812 573C872 579 932 575 946 556" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M812 572V432L850 402" fill="none" stroke="#e31937" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M809.5 566V433L847 403" fill="none" stroke="#ff8a98" stroke-width="2.5" stroke-linecap="round"/>`, 0, 0, W, H, '', true);
    const puff = S.kf('0%,8%{scale:.1;opacity:0}11%{opacity:.8}40%,100%{scale:1.8;opacity:0;translate:90px -30px}');
    for (let i = 0; i < 16; i++) {
      const w = S.R(40, 90);
      S.add(`<div style="position:absolute;left:${Math.round(mx - w / 2 + S.R(0, 45))}px;top:${Math.round(my - w / 2 + S.R(-22, 10))}px;width:${Math.round(w)}px;height:${Math.round(w)}px;border-radius:50%;background:${i % 4 === 0 ? '#ffb020' : '#c9ced8'};opacity:0;animation:${puff} ${LOOP}s ease-out infinite"></div>`);
    }
    S.confetti(['#002d62', '#e31937', '#fff'], 28);
  }
  function COL(S) {
    S.svg('<path d="M-40 600 L200 250 290 360 430 190 620 420 720 300 1000 600Z" fill="#5a1430" opacity=".85"/><path d="M430 190 L378 256 410 246 436 274 462 244 490 262Z M200 250 L160 308 196 296 214 322 246 298Z M720 300 L682 348 716 340 736 362 764 344Z" fill="#fff"/>');
    const k = S.kf('0%,3%{translate:-130px -760px}84%,100%{translate:90px 720px}');
    const puffs = (n, x, y, r, o) => Array.from({ length: n }, () => `<circle cx="${Math.round(S.R(...x))}" cy="${Math.round(S.R(...y))}" r="${Math.round(S.R(...r))}" opacity="${o}"/>`).join('');
    let lead = '';
    for (let x = -60; x < 1040; x += 55) lead += `<circle cx="${Math.round(x + S.R(-30, 30))}" cy="${Math.round(470 + (x - 480) * 0.16 + S.R(-40, 70))}" r="${Math.round(S.R(40, 95))}" opacity=".95"/>`;
    S.svg(`<g fill="#eef6ff">${puffs(60, [-60, 1020], [-260, 90], [14, 70], 0.4)}${puffs(90, [-60, 1020], [60, 440], [60, 120], 0.9)}${lead}${puffs(30, [0, 960], [520, 680], [5, 18], 0.9)}</g>`, 0, 0, W, H, `${k} ${LOOP}s cubic-bezier(.35,.2,.7,.8) infinite`, false, 'filter:blur(2px);');
    S.fall('snowflake', 22, 20, 46, [2.2, 3.6], 360, true);
  }
  function DAL(S) {
    for (let i = 0; i < 4; i++) {
      const [x, y] = [[60, 60], [700, 30], [820, 190], [30, 250]][i];
      const k = S.kf('0%{translate:0 0;opacity:0}8%{opacity:1}45%,100%{translate:220px 120px;opacity:0}');
      S.add(`<div style="position:absolute;left:${x - 60}px;top:${y}px;width:150px;height:5px;border-radius:3px;rotate:28.6deg;background:linear-gradient(to right,transparent,#fff);animation:${k} 1.5s ease-in ${(i * 0.37).toFixed(2)}s infinite"></div>`);
    }
    S.confetti(['#00e676', '#fff', '#c0c6cc'], 18);
  }
  function DET(S) {
    S.svg('<path d="M0 520H960V600H0Z" fill="#e8f1f8"/><path d="M480 520V600" stroke="#e30526" stroke-width="10"/>');
    const octopus = `<img alt="" src="${S.src('octopus')}" style="width:100%;height:100%">`;
    [[150, 400, 190, 0, -1], [620, 420, 160, 0.5, 1], [390, 445, 120, 1.1, -1]].forEach(([x, y, w, d, side]) => S.lob(octopus, x, y, w, d, side));
    S.confetti(['#e30526', '#fff'], 24);
  }
  function EDM(S) {
    // A lattice derrick each side: tapered legs, braced bays, two decks, a crown block and a warning light.
    const at = (y) => { const t = (y - 70) / 360; return [100 - (22 + 58 * t), 100 + (22 + 58 * t)]; };
    const levels = [70, 128, 192, 262, 340, 430];
    const brace = levels.slice(1).map((b, i) => { const a = levels[i]; return `M${Math.round(at(a)[0])} ${a}L${Math.round(at(b)[1])} ${b}M${Math.round(at(a)[1])} ${a}L${Math.round(at(b)[0])} ${b}`; }).join('');
    const girts = levels.slice(1, -1).map((y) => `M${Math.round(at(y)[0])} ${y}H${Math.round(at(y)[1])}`).join('');
    const legs = 'M78 70L20 430M122 70L180 430';
    const deck = (y) => { const [a, b] = at(y).map(Math.round); return `<path d="M${a - 14} ${y}H${b + 14}v9H${a - 14}Z" fill="#ff4c00"/><path d="M${a - 12} ${y}v-18H${b + 12}v18M${a + 8} ${y}v-18M100 ${y}v-18M${b - 8} ${y}v-18" fill="none" stroke="#e8edf5" stroke-width="2.5"/>`; };
    const rig = `<path d="${legs}" stroke="#05070c" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${brace}" stroke="#8d98ad" stroke-width="3.5" fill="none"/><path d="${girts}" stroke="#c9ced8" stroke-width="5" fill="none"/><path d="${legs}" stroke="#dfe4ee" stroke-width="8" fill="none" stroke-linecap="round"/>${deck(192)}${deck(74)}<path d="M82 56L88 30H112L118 56Z" fill="#00205b" stroke="#dfe4ee" stroke-width="4"/><circle cx="100" cy="24" r="7" fill="#ff5a5a"/><path d="M2 430H198V444H2Z" fill="#05070c" stroke="#ff4c00" stroke-width="3"/>`;
    const gush = S.kf('0%,100%{scale:1 .9}50%{scale:1.07 1.06}');
    const spray = S.kf('0%{translate:0 0;opacity:1}30%{translate:calc(var(--dx) * .45) -46px;opacity:1}100%{translate:var(--dx) 250px;opacity:0}');
    const jet = 'M-9 0C-9 -50 -16 -84 -40 -96C-58 -104 -70 -84 -62 -62C-96 -82 -84 -146 -38 -134C-46 -182 46 -182 38 -134C84 -146 96 -82 62 -62C70 -84 58 -104 40 -96C16 -84 9 -50 9 0Z';
    [20, 740].forEach((x) => {
      S.svg(rig, x, 156, 200, 444);
      const cx = x + 100;
      S.add(`<svg width="200" height="190" viewBox="-100 -180 200 190" style="position:absolute;left:${cx - 100}px;top:2px;overflow:visible;transform-origin:50% 100%;animation:${gush} .35s ease-in-out infinite"><path d="${jet}" fill="#05070c" stroke="#ff4c00" stroke-width="5"/><path d="M0 -4C-2 -70 -30 -124 -48 -112M0 -4C2 -80 8 -130 0 -148M0 -4C4 -66 32 -122 50 -110" fill="none" stroke="#ff8a3d" stroke-width="5" stroke-linecap="round"/></svg>`);
      for (let i = 0; i < 26; i++) {
        const w = S.R(7, 13);
        S.add(`<i style="--dx:${Math.round(S.R(-120, 120))}px;position:absolute;left:${Math.round(cx + S.R(-24, 20))}px;top:${Math.round(S.R(58, 92))}px;width:${Math.round(w)}px;height:${Math.round(w * 1.5)}px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:${['#05070c', '#05070c', '#ff8a3d'][i % 3]};border:1.5px solid #ff4c00;animation:${spray} ${S.R(0.9, 1.6).toFixed(2)}s ease-in -${S.R(0, 1.6).toFixed(2)}s infinite"></i>`);
      }
    });
    S.pulse('oil-drum', 300, 440, 130, 6, 0.5); S.pulse('oil-drum', 530, 440, 130, 6, 0.5, 0.25); S.confetti(['#ff4c00', '#fff', '#00205b']);
  }
  function FLA(S) {
    // Sunset over the Atlantic. The colour runs from dusk overhead to orange on the horizon, so everything in front reads.
    S.sky.push('<div style="position:absolute;inset:0;background:linear-gradient(to bottom,transparent 8%,#3b1a5c 34%,#a52a66 56%,#f0553f 70%,#ffb347 calc(100% - 172px * var(--s, 1)),transparent 0)"></div>');
    const sink = S.kf('0%{translate:0 -46px}100%{translate:0 12px}');
    S.svg(`<defs><linearGradient id="fx-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a6"/><stop offset=".55" stop-color="#ffb02e"/><stop offset="1" stop-color="#ff4f5e"/></linearGradient><clipPath id="fx-horizon"><rect x="0" y="0" width="960" height="430"/></clipPath></defs><g clip-path="url(#fx-horizon)"><circle cx="640" cy="414" r="112" fill="url(#fx-sun)" style="animation:${sink} ${LOOP}s ease-out infinite"/></g>`);
    // The sea, with the sun's broken reflection running toward the shore.
    const shimmer = S.kf('from{translate:-14px 0;opacity:.55}to{translate:14px 0;opacity:1}');
    let glints = '';
    [[436, 210], [446, 150], [457, 182], [469, 108], [481, 132], [493, 70]].forEach(([y, w], i) => { glints += `<path d="M${640 - w / 2} ${y}H${640 + w / 2}" stroke="${i % 2 ? '#ff7a4d' : '#ffd36b'}" stroke-width="5" stroke-linecap="round" style="animation:${shimmer} ${(0.7 + i * 0.13).toFixed(2)}s ease-in-out infinite alternate"/>`; });
    for (let i = 0; i < 26; i++) { const x = Math.round(S.R(0, 920)), y = Math.round(S.R(440, 500)); glints += `<path d="M${x} ${y}h${Math.round(S.R(14, 40))}" stroke="#8fd3ff" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; }
    S.svg(`<rect y="430" width="960" height="80" fill="#1d2f63"/><path d="M0 431H960" stroke="#ffcf7a" stroke-width="3"/>${glints}`);
    // Palms along the shore and the Hillsboro Inlet Lighthouse: a skeleton tower, white below and black above.
    const beam = S.kf('0%,100%{opacity:.15}50%{opacity:.9}');
    const tower = line('M822 506L850 372M898 506L870 372', '#fff', 7) + line('M850 372L856 300M870 372L864 300', '#14081f', 7)
      + line('M832 460L888 460M841 416H879M828 506L888 460L841 416L870 372M892 506L832 460L879 416L850 372', '#fff', 3) + line('M850 372L866 336L856 300M870 372L854 336L864 300', '#14081f', 3)
      + line('M860 506V300', '#2a0f3d', 9) + `<path d="M842 300H878" stroke="#14081f" stroke-width="8"/><rect x="848" y="272" width="24" height="26" fill="#fff3a6" stroke="#14081f" stroke-width="4"/><path d="M844 272L860 254L876 272Z" fill="#14081f"/><path d="M848 285L640 250V320Z" fill="#fff3a6" style="animation:${beam} 1.5s ease-in-out infinite" opacity=".3"/>`;
    S.svg(`<g fill="#14081f">${palms([[28, 250], [180, 205], [392, 150], [760, 172], [930, 262]])}</g>${tower}`);
    // The rink in front: boards, blue lines, the red centre line, and its circle.
    S.svg('<path d="M0 512H960V600H0Z" fill="#eef6fd"/><path d="M0 505H960" stroke="#e51937" stroke-width="8"/><path d="M0 513H960" stroke="#ffd23f" stroke-width="7"/>'
      + '<path d="M304 517L272 600H296L322 517Z M638 517L664 600H688L656 517Z" fill="#1f5fd0"/><path d="M473 517L468 600H492L487 517Z" fill="#e51937"/>'
      + '<ellipse cx="480" cy="558" rx="112" ry="30" fill="none" stroke="#1f5fd0" stroke-width="5"/><ellipse cx="480" cy="558" rx="11" ry="5" fill="#1f5fd0"/>'
      + '<path d="M40 517L-20 600M920 517L980 600" stroke="#e51937" stroke-width="5"/>');
    S.fall('rat', 18, 30, 60, [1.6, 2.8], 500); S.waddle('rat', 9, 66, 526, 120, 4); S.confetti(['#e51937', '#b9975b', '#fff'], 14);
  }
  function LAK(S) {
    S.spots('#a2aaad', 2.6);
    const drop = S.kf('0%,12%{translate:0 -300px;rotate:-20deg}28%{translate:0 0;rotate:0deg}32%{translate:0 -30px}36%,94%{translate:0 0}100%{translate:0 -300px}');
    S.img('crown', 390, 8, 180, `${drop} ${LOOP}s ease-in infinite`);
    S.rise('crown', 6, 22, 38); S.confetti(['#a2aaad', '#fff', '#6b3fa0', '#ffd23f'], 30);
  }
  function MIN(S) {
    const k = S.kf('0%,100%{translate:-60px 0;opacity:.55}50%{translate:60px 14px;opacity:.95}');
    S.add(`<div style="position:absolute;left:-80px;top:-40px;width:1120px;height:230px;background:linear-gradient(100deg,transparent 8%,#2affa0 28%,#1b8f6a 46%,#7a5cff 66%,transparent 90%);filter:blur(34px);animation:${k} 2.6s ease-in-out infinite"></div>`);
    S.img('full-moon', 790, 28, 100);
    [[20, 110], [130, 80], [224, 64], [670, 64], [744, 90], [850, 118]].forEach(([x, w]) => S.img('evergreen-tree', x, 598 - w, w));
    S.peek('wolf', 390, 180);
    const howl = S.kf('0%,30%{opacity:0;scale:.4}40%,80%{opacity:1;scale:1}88%,100%{opacity:0}');
    S.add(`<div style="position:absolute;left:575px;top:440px;font-size:34px;font-weight:900;font-style:italic;color:#d9fff0;animation:${howl} ${LOOP}s ease-out infinite">AWOOOO!</div>`, true);
    S.confetti(['#2affa0', '#fff', '#a6192e'], 12);
  }
  function MTL(S) {
    S.wash('#c41230', 0.9);
    const flick = S.kf('from{scale:1 .8}to{scale:1.05 1.2}');
    [[70, 440], [140, 455], [750, 455], [820, 440]].forEach(([x, y], i) => S.svg(`<g style="transform-origin:40px 70px;animation:${flick} .2s ease-in-out -${(i * 0.07).toFixed(2)}s infinite alternate"><path d="M20 72C-4 40 30 30 28 0 62 26 46 40 62 24 82 52 72 66 60 72Z" fill="#ff7a18"/><path d="M30 72C20 52 42 46 40 30 60 48 60 62 52 72Z" fill="#ffd23f"/></g><path d="M16 72H64L52 160H28Z" fill="#b79257"/><rect x="14" y="70" width="52" height="12" rx="4" fill="#fff"/>`, x, y, 80, 160, '', true));
    const hop = S.kf('0%,100%{translate:0 0}50%{translate:0 -20px}');
    const words = ['OLÉ', 'OLÉ,', 'OLÉ'].map((t, i) => `<span style="color:${i === 1 ? '#ff4256' : '#fff'};animation:${hop} .55s ease-in-out ${(i * 0.12).toFixed(2)}s infinite">${t}</span>`).join('');
    S.add(`<div style="position:absolute;left:0;bottom:30px;width:100%;display:flex;justify-content:center;gap:22px;font-size:52px;font-weight:900;font-style:italic">${words}</div>`, true);
    S.confetti(['#c41230', '#fff', '#2a5fc4'], 24);
  }
  function NSH(S) {
    S.wash('#ffb81c', 0.9);
    S.svg('<path d="M0 548H960V600H0Z" fill="#e8f1f8"/>');
    const catfish = `<img alt="" src="${S.src('catfish')}" style="width:100%">`;
    [[60, -1, 0], [230, 1, 0.3], [580, -1, 0.6], [740, 1, 0.9]].forEach(([x, side, d]) => S.lob(catfish, x, 470, 170, d, side));
    const fang = S.kf('0%,6%{translate:0 -260px}20%,84%{translate:0 0}92%,100%{translate:0 -260px}');
    S.svg('<path d="M0 0H960V26H0Z" fill="#fdba31"/><path d="M110 26h80q-10 120-55 190 8-100-25-190Z M850 26h-80q10 120 55 190 -8-100 25-190Z" fill="#fff"/>', 0, 0, W, H, `${fang} ${LOOP}s ease-in infinite`);
    S.pulse('guitar', 405, 430, 150, 14, 0.6); S.confetti(['#fdba31', '#002d62', '#fff']);
  }
  function NJD(S) {
    S.wash('#e30b2b', 0.9); flames(S, ['#8f0015', '#e30b2b'], 12, 200);
    const k = S.kf('0%,6%{translate:0 -260px}20%,90%{translate:0 0}100%{translate:0 -260px}');
    S.svg('<path d="M330 150C230 130 200 60 250 0 250 60 300 90 380 92Z M630 150C730 130 760 60 710 0 710 60 660 90 580 92Z" fill="#e30b2b" stroke="#fff" stroke-width="4"/>', 0, 0, W, H, `${k} ${LOOP}s ease-out infinite`);
    S.peek('smiling-face-with-horns', 400, 160); S.confetti(['#e30b2b', '#111', '#fff'], 16);
  }
  function NYI(S) {
    const sweep = S.kf('from{rotate:-28deg}to{rotate:28deg}');
    S.add(`<div style="position:absolute;left:-330px;top:178px;width:900px;height:200px;background:linear-gradient(to right,transparent 40%,rgba(255,225,140,.85),transparent 95%);clip-path:polygon(50% 50%,100% 0,100% 100%);transform-origin:450px 100px;animation:${sweep} 1.6s ease-in-out infinite alternate"></div>`);
    // Montauk Point: a white tower with one broad brown band and a dark lantern.
    S.svg('<path d="M75 600 L95 300 H145 L165 600Z" fill="#fff"/><path d="M86 436H154L159 508H82Z" fill="#8a3b2a"/><rect x="92" y="262" width="56" height="38" fill="#ffe28a" stroke="#2b303a" stroke-width="6"/><path d="M84 262L120 232 156 262Z" fill="#8a3b2a"/><path d="M80 300H160" stroke="#2b303a" stroke-width="7"/>');
    const bob = S.kf('0%,100%{rotate:-8deg;translate:0 0}50%{rotate:8deg;translate:0 -18px}');
    S.svg('<path d="M96 8V150" stroke="#c9ced8" stroke-width="6"/><path d="M90 16Q20 70 16 138H90Z" fill="#fff"/><path d="M104 34Q160 90 166 138H104Z" fill="#f47d31"/><path d="M96 8L130 18 96 30Z" fill="#f47d31"/><path d="M4 150H188L160 192H36Z" fill="#8a4b25" stroke="#fff" stroke-width="3"/>', 690, 370, 192, 196, `${bob} 1.6s ease-in-out infinite`, true, 'transform-origin:50% 90%;');
    sea(S, '#1d7fd1', 0.95, 100); S.confetti(['#f47d31', '#00529b', '#fff']);
  }
  function NYR(S) {
    S.fireworks([[130, 130, '#e51937', 0], [830, 110, '#fff', 0.6], [480, 80, '#4fa3ff', 1.2], [300, 180, '#fff', 1.8], [680, 190, '#e51937', 0.3]]);
    S.peek('statue-of-liberty', 60, 230); S.peek('statue-of-liberty', 670, 230, 0.3); S.confetti(['#0056ae', '#e51937', '#fff']);
  }
  function OTT(S) {
    const column = (x) => `<g fill="#b79257"><rect x="${x}" y="120" width="70" height="460"/><rect x="${x - 14}" y="96" width="98" height="28"/><rect x="${x - 14}" y="576" width="98" height="24"/></g><path d="M${x + 18} 130V570 M${x + 35} 130V570 M${x + 52} 130V570" stroke="#8a6a38" stroke-width="6"/>`;
    S.svg(column(40) + column(850));
    const march = S.kf('0%,100%{translate:0 0;rotate:-6deg}50%{translate:0 -26px;rotate:6deg}');
    const helm = '<path d="M20 52C16 8 100 -2 110 40 92 24 46 24 34 50Z" fill="#dd1a32" stroke="#fff" stroke-width="2"/><path d="M24 78C22 30 98 30 96 78L96 112 78 104 74 76 64 76 60 96 56 76 46 76 42 104 24 112Z" fill="#d9bd7a" stroke="#6e5428" stroke-width="4"/><path d="M24 70H96" stroke="#6e5428" stroke-width="6"/>';
    [175, 295, 555, 675].forEach((x, i) => S.svg(helm, x, 462, 120, 120, `${march} .7s ease-in-out ${(i % 2) * 0.35}s infinite`, true));
    S.pulse('shield', 420, 450, 130, 5, 0.7); S.pop('classical-building', 420, 14, 130); S.confetti(['#dd1a32', '#b79257', '#fff']);
  }
  function PHI(S) {
    const ring = S.kf('0%{transform:scale(.3);opacity:.9}100%{transform:scale(2.6);opacity:0}');
    for (let i = 0; i < 4; i++) S.add(`<div style="position:absolute;left:330px;top:-30px;width:300px;height:300px;border-radius:50%;border:8px solid #fe5823;box-sizing:border-box;animation:${ring} 1.6s ease-out ${(i * 0.4).toFixed(1)}s infinite"></div>`);
    S.stripes('#fe5823', '#111', 54); S.fall('bell', 10, 26, 44); S.confetti(['#fe5823', '#fff', '#111'], 28);
  }
  function PIT(S) {
    S.spots('#fdb71a', 2.4); S.svg('<path d="M0 548Q200 520 420 548T960 540V600H0Z" fill="#eaf4ff"/>');
    S.waddle('penguin', 8, 104, 460, 135); S.fall('snowflake', 14, 16, 30); S.confetti(['#fdb71a', '#fff', '#111']);
  }
  function SJS(S) {
    const jawT = S.kf('0%,8%{translate:0 -100%}22%{translate:0 0}28%{translate:0 -45%}36%{translate:0 0}44%{translate:0 -45%}52%{translate:0 0}66%,100%{translate:0 -68%}');
    const jawB = S.kf('0%,8%{translate:0 100%}22%{translate:0 0}28%{translate:0 45%}36%{translate:0 0}44%{translate:0 45%}52%{translate:0 0}66%,100%{translate:0 68%}');
    const bubble = S.kf('0%{translate:0 0;opacity:.9}100%{translate:0 -520px;opacity:0}');
    for (let i = 0; i < 28; i++) { const w = Math.round(S.R(8, 26)); S.add(`<div style="position:absolute;left:${Math.round(S.R(0, 940))}px;top:${Math.round(S.R(300, 590))}px;width:${w}px;height:${w}px;border-radius:50%;border:2px solid #9fe8ee;animation:${bubble} ${S.R(2, 4).toFixed(2)}s linear ${S.R(0, 3).toFixed(2)}s infinite"></div>`); }
    let teeth = '';
    for (let x = 0; x < W; x += 80) teeth += `${x},180 ${x + 40},300 ${x + 80},180 `;
    const fin = 'fill="#4f7f8c" stroke="#9fe8ee" stroke-width="4" stroke-linejoin="round"';
    S.add(`<svg width="960" height="300" viewBox="0 0 960 300" style="position:absolute;left:0;top:0;animation:${jawT} ${LOOP}s ease-in infinite"><path d="M0 0H960V180H0Z" fill="#006d75"/><polygon points="${teeth}" fill="#fff" stroke="#b9c6cc" stroke-width="3"/></svg>`, true);
    const leap = S.kf('0%,54%{translate:20px 640px;rotate:-50deg}64%{translate:170px 450px;rotate:-28deg}73%{translate:320px 395px;rotate:0deg}82%{translate:470px 450px;rotate:28deg}92%,100%{translate:620px 660px;rotate:50deg}');
    S.add(`<div style="position:absolute;left:0;top:0;width:320px;height:171px;animation:${leap} ${LOOP}s linear infinite"><svg width="320" height="171" viewBox="0 0 300 160" style="overflow:visible"><path d="M12 18C40 40 58 62 80 70C105 58 130 52 146 50L170 4C184 28 196 44 208 52C244 58 274 70 296 86C276 96 256 100 240 102C210 120 160 122 120 108C100 102 90 98 78 94L34 136C44 112 50 96 54 82C44 62 26 40 12 18Z" ${fin}/><path d="M290 89C262 94 230 90 200 96C170 102 130 102 100 97C130 116 200 122 240 101Z" fill="#eef9fa"/><path d="M166 100L132 150C160 146 190 130 206 106Z" ${fin}/><path d="M190 66q-8 14 0 30M204 68q-8 14 0 28M218 70q-7 13 0 25" fill="none" stroke="#9fe8ee" stroke-width="3" stroke-linecap="round"/><path d="M294 89C276 91 262 92 244 91L250 101 256 93 262 100 268 93 274 97 280 91Z" fill="#06222a"/><circle cx="250" cy="74" r="6" fill="#06222a"/><circle cx="248" cy="72" r="2" fill="#fff"/></svg></div>`, true);
    S.add(`<svg width="960" height="300" viewBox="0 0 960 300" style="position:absolute;left:0;bottom:0;animation:${jawB} ${LOOP}s ease-in infinite"><g transform="translate(-40,300) scale(1,-1)"><path d="M0 0H1040V180H0Z" fill="#006d75"/><polygon points="${teeth}960,180 1000,300 1040,180" fill="#fff" stroke="#b9c6cc" stroke-width="3"/></g></svg>`, true);
  }
  function SEA(S) {
    const tent = S.kf('0%,6%{translate:0 100%}28%,88%{translate:0 0}100%{translate:0 100%}');
    const sway = S.kf('from{rotate:-6deg}to{rotate:6deg}');
    const path = 'M60 600 C20 460 30 330 110 240 C170 170 230 130 200 70 C180 30 120 45 135 90 C145 115 175 100 165 80 C190 85 185 130 140 140 C80 150 65 60 130 25 C215 -15 285 70 250 160 C215 250 130 290 140 420 C145 500 165 550 180 600 Z';
    const dots = [[78, 520, 15], [72, 450, 14], [78, 382, 13], [100, 320, 12], [133, 272, 10], [172, 230, 9], [205, 188, 8], [225, 145, 7]].map(([x, y, r]) => dot(x, y, r, '#99d9d9')).join('');
    [[-30, 520, 1], [120, 330, 1], [650, 350, -1], [790, 540, -1]].forEach(([x, h, flip], i) => S.add(`<div style="position:absolute;left:${x}px;bottom:0;width:240px;height:${h}px;animation:${tent} ${LOOP}s ease-out infinite"><svg width="240" height="${h}" viewBox="0 0 300 600" preserveAspectRatio="none" style="transform:scaleX(${flip});transform-origin:50% 100%"><g style="transform-origin:120px 600px;animation:${sway} ${(1.1 + i * 0.15).toFixed(2)}s ease-in-out infinite alternate"><path d="${path}" fill="#0f5c70" stroke="#99d9d9" stroke-width="5"/>${dots}</g></svg></div>`));
    // The head surfaces between the arms.
    const surface = S.kf('0%,12%{translate:0 260px}34%,86%{translate:0 0}97%,100%{translate:0 260px}');
    const blink = S.kf('0%,44%,52%,100%{scale:1 1}48%{scale:1 .1}');
    const eye = (x) => `<g style="transform-origin:${x}px 148px;animation:${blink} 3s linear infinite"><ellipse cx="${x}" cy="148" rx="27" ry="21" fill="#ffd23f"/><ellipse cx="${x}" cy="148" rx="7" ry="19" fill="#000d33"/><circle cx="${x - 9}" cy="140" r="5" fill="#fff"/></g>`;
    S.add(`<svg width="300" height="225" viewBox="0 0 360 270" style="position:absolute;left:330px;bottom:0;overflow:visible;animation:${surface} ${LOOP}s ease-out infinite"><g fill="#0f5c70" stroke="#99d9d9" stroke-width="5" stroke-linejoin="round"><path d="M96 236C40 250 10 214 22 184C30 164 58 168 52 188C36 188 36 214 62 216C84 218 92 196 112 190Z"/><path d="M264 236C320 250 350 214 338 184C330 164 302 168 308 188C324 188 324 214 298 216C276 218 268 196 248 190Z"/><path d="M180 6C98 6 62 78 78 140C88 176 70 206 60 270H300C290 206 272 176 282 140C298 78 262 6 180 6Z"/></g><g fill="#99d9d9" opacity=".55"><circle cx="132" cy="50" r="9"/><circle cx="160" cy="34" r="6"/><circle cx="222" cy="56" r="11"/><circle cx="244" cy="86" r="6"/><circle cx="112" cy="84" r="5"/></g><path d="M92 112Q132 96 170 126M268 112Q228 96 190 126" fill="none" stroke="#99d9d9" stroke-width="10" stroke-linecap="round"/>${eye(136)}${eye(224)}</svg>`, true);
    const roll = S.kf('to{translate:-240px 0}');
    let d = 'M0 40';
    for (let x = 0; x < 1200; x += 240) d += ` Q${x + 60} 0 ${x + 120} 40 T${x + 240} 40`;
    S.add(`<svg width="1200" height="90" viewBox="0 0 1200 90" style="position:absolute;left:0;bottom:0;animation:${roll} 2s linear infinite"><path d="${d} V90 H0 Z" fill="#99d9d9" opacity=".55"/></svg>`, true);
    S.confetti(['#99d9d9', '#e9072b', '#fff'], 16);
  }
  function STL(S) {
    S.wash('#0070b9', 1.4);
    // The Gateway Arch: a steep catenary, drawn up from both feet.
    const k = S.kf('0%,8%{stroke-dashoffset:900}40%,100%{stroke-dashoffset:0}');
    S.svg(`<path d="M70 600C110 -120 850 -120 890 600" fill="none" stroke="#e8edf2" stroke-width="30" stroke-dasharray="900 900" pathLength="900" style="animation:${k} ${LOOP}s ease-out infinite"/>`);
    S.rise('musical-note', 20, 28, 60); S.pulse('saxophone', 180, 400, 170, 12, 0.6); S.pulse('saxophone', 610, 400, 170, 12, 0.6, 0.3); S.confetti(['#0070b9', '#fdb71a', '#fff']);
  }
  function TBL(S) {
    const flash = S.kf('0%,18%,26%,44%,52%,100%{opacity:0}20%,46%{opacity:.6}');
    S.sky.push(`<div style="position:absolute;inset:0;background:#bcd8ff;animation:${flash} 3s linear infinite"></div>`);
    const bolt = S.kf('0%,6%{clip-path:inset(0 0 100% 0);opacity:1}14%,60%{clip-path:inset(0 0 0 0);opacity:1}75%,100%{clip-path:inset(0 0 0 0);opacity:.25}');
    [60, 210, 700, 860].forEach((x, i) => S.svg('<path d="M40 0L0 200 30 196 -10 430 90 160 55 166 95 0Z" fill="#fff" stroke="#4fa3ff" stroke-width="5"/>', x, 0, 100, 430, `${bolt} ${(2 + i * 0.3).toFixed(1)}s linear ${(i * 0.4).toFixed(1)}s infinite`));
    S.confetti(['#fff', '#4fa3ff', '#003e7e']);
  }
  function TOR(S) { S.wash('#1f6fd0', 1.5); S.fall('maple-leaf', 40, 26, 74, [2, 4], 420); S.confetti(['#fff', '#1f6fd0'], 14); }
  function UTA(S) {
    const shake = S.kf('0%,12%{translate:0 0}14%{translate:-12px 8px}17%{translate:10px -6px}20%{translate:-6px 4px}23%,100%{translate:0 0}');
    S.svg('<path d="M0 560H960V600H0Z" fill="#cfe6f7"/><path d="M480 560l-30 14 40 10-60 16 M480 560l50 18-20 8 70 14" stroke="#05070c" stroke-width="4" fill="none"/>', 0, 0, W, H, `${shake} ${LOOP}s linear infinite`);
    const stomp = S.kf('0%,8%{translate:0 -700px}16%{translate:0 0;scale:1.25 .75}22%,92%{translate:0 0;scale:1 1}100%{translate:0 -700px}');
    S.img('mammoth', 345, 375, 230, `${stomp} ${LOOP}s ease-in infinite`);
    S.fall('snowflake', 26, 16, 34, [1.6, 3], 360, true); S.confetti(['#7ab2e1', '#fff'], 14);
  }
  function VAN(S) {
    const jump = S.kf('0%,4%{translate:0 300px;rotate:-55deg}26%{translate:55px -20px;rotate:-18deg}52%{translate:110px -40px;rotate:8deg}84%,100%{translate:190px 320px;rotate:55deg}');
    S.svg(orca, 20, 370, 256, 160, `${jump} ${LOOP}s linear infinite`);
    S.add(`<div style="position:absolute;left:684px;top:370px;width:256px;height:160px;transform:scaleX(-1)"><svg width="256" height="160" style="overflow:visible;animation:${jump} ${LOOP}s linear .3s infinite">${orca}</svg></div>`);
    [['#0a5fa8', 1, 500, 3], ['#1f9be0', 0.9, 532, 2]].forEach(([color, op, y, dur]) => {
      const k = S.kf('to{translate:-240px 0}');
      S.svg(`<path d="${waves(40, 1200, 240, 34, 130)}" fill="${color}" opacity="${op}"/><path d="${waves(40, 1200, 240, 34, 40).split(' V')[0]}" fill="none" stroke="#d6f2ff" stroke-width="5"/>`, 0, y, 1200, 130, `${k} ${dur}s linear infinite`, true);
    });
    const wave = S.kf('from{rotate:-28deg}to{rotate:30deg}');
    S.svg(towel, 40, 52, 170, 170, `${wave} .45s ease-in-out infinite alternate`, false, 'transform-origin:8% 40%;');
    S.add(`<div style="position:absolute;left:750px;top:52px;width:170px;height:170px;transform:scaleX(-1)"><svg width="170" height="170" style="overflow:visible;transform-origin:8% 40%;animation:${wave} .45s ease-in-out -.2s infinite alternate">${towel}</svg></div>`);
    S.confetti(['#1f9be0', '#fff', '#008752'], 10);
  }
  function VGK(S) {
    const blink = S.kf('0%,100%{opacity:1}50%{opacity:.2}');
    for (let i = 0; i < 48; i++) S.add(`<i style="position:absolute;left:${(i % 24) * 40 + 10}px;top:${i < 24 ? 6 : 580}px;width:16px;height:16px;border-radius:50%;background:#ffe28a;box-shadow:0 0 14px #ffb020;animation:${blink} .5s steps(1) ${(i % 2) * 0.25}s infinite"></i>`);
    const spin = S.kf('0%,10%{translate:0 -600px}45%,100%{translate:0 0}');
    const reels = [0, 1, 2].map((i) => `<div style="width:90px;height:96px;background:#fff;border-radius:10px;overflow:hidden;position:relative"><div style="position:absolute;left:0;top:0;animation:${spin} ${LOOP}s cubic-bezier(.2,.7,.3,1.1) ${(i * 0.4).toFixed(1)}s infinite;font:900 70px/96px Georgia,serif;color:#c8102e;width:90px;text-align:center">7${['♠', '♦', '7', '♣', '♥', '7'].map((t, j) => `<div style="position:absolute;top:${(j + 1) * 100}px;width:90px">${t}</div>`).join('')}</div></div>`).join('');
    S.add(`<div style="position:absolute;left:315px;top:444px;display:flex;gap:14px;padding:14px;background:#b4975a;border-radius:18px">${reels}</div>`, true);
    S.pop('crossed-swords', 80, 390, 150); S.pop('game-die', 740, 400, 130, 0.4); S.confetti(['#b4975a', '#fff', '#c8102e'], 26);
  }
  function WSH(S) {
    S.wash('#d71830', 0.7);
    S.fireworks([[120, 120, '#d71830', 0], [840, 120, '#4f7fd8', 0.5], [480, 60, '#fff', 1.1], [270, 70, '#fff', 1.7], [700, 70, '#d71830', 0.8]]);
    // The U.S. Capitol: stepped wings, the columned drum, the dome and the Statue of Freedom.
    S.svg('<g fill="#e8edf2"><path d="M300 600V540H660V600Z M360 540V490H600V540Z M400 490Q400 410 480 404Q560 410 560 490Z"/><rect x="470" y="372" width="20" height="34"/></g><path d="M330 550V590M390 550V590M450 550V590M510 550V590M570 550V590M630 550V590" stroke="#0b1f41" stroke-width="8"/>');
    const k = S.kf('0%,6%{scale:0}14%{scale:1.5}20%,100%{scale:1}');
    [50, 150, 720, 820].forEach((x, i) => S.add(`<div style="position:absolute;left:${x}px;top:470px;width:90px;height:90px;border-radius:14px;background:${i % 2 === 0 ? '#d71830' : '#0b1f41'};border:4px solid #fff;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:54px;font-weight:900;animation:${k} ${LOOP}s ease-out ${(i * 0.4).toFixed(1)}s infinite">${'CAPS'[i]}</div>`, true));
    S.confetti(['#d71830', '#fff', '#4f7fd8'], 24);
  }
  function WPG(S) {
    const fly = S.kf('from{translate:0 0}to{translate:1500px -420px}');
    [[-260, 520, 130], [-440, 500, 100], [-420, 640, 100], [-600, 720, 80]].forEach(([x, y, w]) => S.add(`<div style="position:absolute;left:${x}px;top:${y}px;animation:${fly} 3s linear infinite"><div style="position:absolute;right:${Math.round(w * 0.7)}px;top:${Math.round(w * 0.8)}px;width:520px;height:12px;transform-origin:100% 50%;rotate:-15.6deg;background:linear-gradient(to left,#fff,transparent)"></div><img alt="" src="${S.src('small-airplane')}" style="display:block;width:${w}px;height:${w}px;rotate:28deg"></div>`, true));
    S.stripes('#fff', '#dce3ec', 26); S.fall('snowflake', 18, 14, 30); S.confetti(['#002d62', '#c41230', '#fff'], 28);
  }

  /* ---------------- the other sports' teams ---------------- */
  function bengals(S) {
    const stripe = '0,0 100,30 250,55 90,70 0,110 0,150 140,175 300,215 130,220 0,250 0,300 90,315 210,370 60,365 0,390 0,450 170,470 280,540 90,520 0,540 0,600';
    [['left', -100, `<polygon points="${stripe}" fill="#fb4f14"/>`], ['right', 100, `<g transform="translate(320,0) scale(-1,1)"><polygon points="${stripe}" fill="#fb4f14"/></g>`]].forEach(([side, from, body]) => {
      const k = S.kf(`0%{translate:${from}% 0}12%,92%{translate:0 0}100%{translate:${from}% 0}`);
      S.add(`<svg width="320" height="600" viewBox="0 0 320 600" style="position:absolute;${side}:0;top:0;animation:${k} ${LOOP}s ease-out infinite">${body}</svg>`);
    });
    const claw = S.kf('0%,14%{clip-path:inset(0 0 100% 0)}24%,92%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 0);opacity:0}');
    const claws = [560, 680, 800].map((x) => `<path d="M${x} 30Q${x - 70} 260 ${x - 210} 570Q${x - 30} 300 ${x + 26} 40Z" fill="#fff" stroke="#fb4f14" stroke-width="5"/>`).join('');
    S.svg(claws, 0, 0, W, H, `${claw} ${LOOP}s ease-in infinite`, true, 'opacity:.85;');
    S.peek('tiger-face', 370, 220);
    S.pulse('american-football', 852, 40, 90, 18, 0.9);
    S.confetti(['#fb4f14', '#fff', '#111'], 26);
  }
  function reds(S) {
    const flame = S.kf('from{scale:1 .6}to{scale:1 1.15}');
    const stack = (x) => `<g style="transform-origin:${x + 45}px 280px;animation:${flame} .25s ease-in-out infinite alternate"><path d="M${x + 10} 282C${x - 20} 200 ${x + 30} 190 ${x + 25} 130C${x + 75} 180 ${x + 55} 195 ${x + 80} 160C${x + 115} 220 ${x + 100} 250 ${x + 80} 282Z" fill="#ff7a18"/><path d="M${x + 28} 282C${x + 15} 235 ${x + 45} 225 ${x + 45} 190C${x + 75} 230 ${x + 75} 255 ${x + 62} 282Z" fill="#ffd23f"/></g><rect x="${x + 12}" y="300" width="66" height="300" fill="#14161c" stroke="#c9ced8" stroke-width="3"/><path d="M${x} 280h90l-8 32h-74z" fill="#c6011f" stroke="#fff" stroke-width="3"/><rect x="${x + 12}" y="380" width="66" height="22" fill="#c6011f"/>`;
    S.fireworks([[150, 120, '#ff4256', 0], [800, 100, '#fff', 0.5], [480, 90, '#ffd23f', 1], [300, 170, '#fff', 1.6], [690, 190, '#ff4256', 2.1]]);
    S.svg([40, 150, 720, 830].map(stack).join(''));
    const homer = S.kf('0%,8%{translate:0 0;rotate:0deg;opacity:1}55%{translate:760px -520px;rotate:900deg;opacity:1}56%,100%{translate:760px -520px;rotate:900deg;opacity:0}');
    S.img('baseball', 120, 488, 72, `${homer} ${LOOP}s cubic-bezier(.3,.5,.6,1) infinite`);
    S.confetti(['#c6011f', '#fff'], 22);
  }
  function crew(S) {
    const puff = S.kf('0%,10%{transform:scale(.2);opacity:0}30%{opacity:.9}100%{transform:scale(1.7) translateY(-90px);opacity:0}');
    for (let i = 0; i < 22; i++) {
      const x = i % 2 === 0 ? S.R(-60, 200) : S.R(640, 900), w = Math.round(S.R(120, 200));
      S.add(`<div style="position:absolute;left:${Math.round(x)}px;top:${Math.round(S.R(330, 520))}px;width:${w}px;height:${w}px;border-radius:50%;background:radial-gradient(circle,${['#fedd00', '#f5c400', '#fff27a'][i % 3]} 0,transparent 68%);opacity:.75;animation:${puff} ${S.R(2.2, 3.4).toFixed(2)}s ease-out ${S.R(0, 2).toFixed(2)}s infinite"></div>`);
    }
    S.stripes('#fedd00', '#111', 36);
    const jump = S.kf('0%,14%{translate:0 130%}24%{translate:0 0}34%{translate:0 -40px}44%{translate:0 0}54%{translate:0 -40px}64%,90%{translate:0 0}100%{translate:0 130%}');
    S.img('construction-worker', 56, 334, 230, `${jump} ${LOOP}s ease-out infinite`);
    S.img('construction-worker', 674, 334, 230, `${jump} ${LOOP}s ease-out .25s infinite`, true, 'scale:-1 1;');
    const kick = S.kf('0%,8%{translate:0 0;rotate:0deg}45%,100%{translate:-1100px -200px;rotate:-1080deg}');
    S.img('soccer-ball', 970, 200, 80, `${kick} ${LOOP}s ease-in infinite`);
    S.confetti(['#fedd00', '#111', '#fff'], 26);
  }
  /* ---------------- who has a scene ----------------
     [league, ESPN id, key, sky tint, the card's small line, the picture for the bottom banner, scene, fills the screen].
     The last flag is for scenes that must reach every edge (jaws, an avalanche, a hurricane). */
  const TEAMS = [
    ['nhl', '25', 'ANA', '#fc4c02', 'Quack, quack, quack', 'duck', ANA],
    ['nhl', '1', 'BOS', '#b8860b', 'The bear is awake', 'bear', BOS],
    ['nhl', '2', 'BUF', '#00468b', 'Sabres drawn', 'bison', BUF],
    ['nhl', '3', 'CGY', '#dd1a32', 'The Sea of Red', 'fire', CGY],
    ['nhl', '7', 'CAR', '#e30426', 'Storm surge', 'pig', CAR, true],
    ['nhl', '4', 'CHI', '#e31937', 'Cue the goal song', 'musical-note', CHI],
    ['nhl', '29', 'CBJ', '#002d62', 'BOOM! The cannon fires', 'cannon', CBJ],
    ['nhl', '17', 'COL', '#860038', 'Avalanche warning', 'snowflake', COL, true],
    ['nhl', '9', 'DAL', '#20864c', 'The stars at night', 'glowing-star', DAL],
    ['nhl', '5', 'DET', '#e30526', 'Here comes the octopus', 'octopus', DET],
    ['nhl', '6', 'EDM', '#00205b', 'Gusher!', 'oil-drum', EDM],
    ['nhl', '26', 'FLA', '#002d62', 'The rats are coming', 'rat', FLA],
    ['nhl', '8', 'LAK', '#6b3fa0', 'All hail', 'crown', LAK],
    ['nhl', '30', 'MIN', '#124734', 'The Wild is howling', 'wolf', MIN],
    ['nhl', '10', 'MTL', '#c41230', 'The torch is lit', 'fire', MTL],
    ['nhl', '27', 'NSH', '#b8860b', 'Catfish on the ice', 'catfish', NSH],
    ['nhl', '11', 'NJD', '#e30b2b', 'Raise a little hell', 'smiling-face-with-horns', NJD],
    ['nhl', '12', 'NYI', '#00529b', 'Light the lighthouse', 'lighthouse', NYI],
    ['nhl', '13', 'NYR', '#0056ae', 'Lights on Broadway', 'statue-of-liberty', NYR],
    ['nhl', '14', 'OTT', '#dd1a32', 'The army marches', 'helmet', OTT],
    ['nhl', '15', 'PHI', '#fe5823', 'Ring the bell', 'bell', PHI],
    ['nhl', '16', 'PIT', '#b8860b', 'March of the Penguins', 'penguin', PIT],
    ['nhl', '18', 'SJS', '#006d75', 'Chomp!', 'shark', SJS, true],
    ['nhl', '124292', 'SEA', '#0f7f98', 'Release the Kraken', 'kraken', SEA],
    ['nhl', '19', 'STL', '#0070b9', 'Strike up the band', 'saxophone', STL],
    ['nhl', '20', 'TBL', '#1f6fd0', 'Thunderstruck', 'high-voltage', TBL],
    ['nhl', '21', 'TOR', '#1f6fd0', 'Leafs Nation, rise', 'maple-leaf', TOR],
    ['nhl', '129764', 'UTA', '#4a82b0', 'Feel the ground shake', 'mammoth', UTA],
    ['nhl', '22', 'VAN', '#008752', 'Towel power', 'orca', VAN],
    ['nhl', '37', 'VGK', '#b4975a', 'Jackpot!', 'game-die', VGK],
    ['nhl', '23', 'WSH', '#d71830', 'Unleash the fury', 'star', WSH],
    ['nhl', '28', 'WPG', '#002d62', 'Cleared for takeoff', 'small-airplane', WPG],
    ['nfl', '4', 'CIN', '#fb4f14', 'Who dey!', 'tiger-face', bengals],
    ['mlb', '17', 'REDS', '#c6011f', 'The stacks are lit', 'baseball', reds],
    ['mls', '183', 'CREW', '#fedd00', 'The Crew goes to work', 'construction-worker', crew],
  ];
  const FACES_LEFT = ['duck', 'bear', 'bison', 'pig', 'rat', 'shark', 'mammoth', 'catfish', 'eagle', 'leopard', 'ox', 'ram', 'dolphin', 'horse', 'deer', 'gorilla', 'honeybee', 'racing-car', 't-rex', 'cardinal', 'falcon', 'raven', 'hawk', 'seahawk', 'pelican', 'elephant', 'chipmunk', 'snake', 'fire-engine', 'taxi', 'spouting-whale', 'flamingo', 'badger', 'beaver', 'bird', 'black-cat', 'boar', 'dragon-face', 'goat', 'hippopotamus', 'kangaroo', 'locomotive', 'rooster', 'turkey', 'turtle', 'automobile', 'carousel-horse', 'fish', 'guide-dog', 'motorcycle', 'parrot', 'ferry'];
  /** A school's scene is filed under college football and serves every college sport, which share ESPN's school ids. */
  const find = (lg, id) => { const as = String(lg).startsWith('ncaa') ? 'ncaaf' : lg; return TEAMS.find((t) => t[0] === as && t[1] === String(id)); };

  /** The NFL, NBA, MLB, MLS and college scenes live in their own files (js/fx-nfl.js and the like); js/fx-kit.js holds what they share. */
  const FIXED = TEAMS.length;
  const seedOf = (row) => (TEAMS.indexOf(row) < FIXED ? 1000 + TEAMS.indexOf(row) : [...row[2]].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 2147483646, 7) + 1);
  HP.fxKit = {
    W, H, LOOP, box, boxes, shape, line, dot, ridge, fill, palms, suspension, sea, flames, waves,
    /** `towns` and `motifs` are by scene key; a town given as text borrows another's. */
    add({ towns = {}, shapes = {}, motifs = {}, big = [], teams = [] }) {
      Object.entries(towns).forEach(([k, t]) => { TOWNS[k] = typeof t === 'string' ? TOWNS[t] : t; });
      Object.assign(SHAPES, shapes); Object.assign(MOTIF, motifs); BIG.push(...big);
      teams.forEach((row) => { if (find(row[0], row[1])) return; TEAMS.push(row); HP.fxTeams.teams.push({ lg: row[0], id: row[1] }); });
    },
  };

  /* Schools whose art is a file of its own, fetched when it is first wanted: 'ncaaf:2' -> its loading, once asked for. */
  const offered = new Map();
  const slot = (lg, id) => `${String(lg).startsWith('ncaa') ? 'ncaaf' : lg}:${id}`;

  HP.fxTeams = {
    teams: TEAMS.map(([lg, id]) => ({ lg, id })),
    /** Whether a team has art, here already or to fetch. */
    has: (lg, id) => !!find(lg, id) || offered.has(slot(lg, id)),
    offer(lg, ids) { ids.forEach((id) => { if (!offered.has(slot(lg, id))) offered.set(slot(lg, id), null); }); },
    offered: () => [...offered.keys()].map((key) => { const [lg, id] = key.split(':'); return { lg, id }; }),
    /** Fetches a team's art if it is still to come: a promise, or null when there is nothing to wait for. One that fails is
        asked for again next time; until it is here the team has the standard look. */
    fetch(lg, id) {
      const key = slot(lg, id);
      if (!offered.has(key) || find(lg, id)) return null;
      if (!offered.get(key)) offered.set(key, HP.loadScript(`js/fx-ncaa/${id}.js`).catch(() => { offered.set(key, null); }));
      return offered.get(key);
    },
    /** The layers of a team's scene, or null. `icon` is the banner's picture, shown twice; `flips` turns the pair inward. */
    build(lg, id) {
      const row = find(lg, id);
      if (!row) return null;
      const [, , key, glow, eyebrow, icon, draw, cover] = row;
      const S = scene(key, seedOf(row));
      draw(S);
      scenery(S, key, glow);
      const flips = icon === 'cannon' || icon === 'orca' ? [1, -1] : FACES_LEFT.includes(icon) ? [-1, 1] : [1, 1];
      const neon = neonArt(S, key); // before the css is joined: it adds its own keyframes
      return {
        key, eyebrow, cover: !!cover, icon: S.src(icon), flips,
        css: S.css.join('\n'), sky: S.sky.join(''), neon, back: S.back.join(''), front: S.front.join(''),
      };
    },
  };
})(window.HP = window.HP || {});
