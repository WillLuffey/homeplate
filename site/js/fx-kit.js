/* HomePlate: what the NFL and NBA celebrations share: more home towns, a few drawn props and the ways things move.
   Loads after js/fx-teams.js. Everything here is drawn on the same 960 by 600 stage, and anything that travels starts and
   ends fully out of view, so nothing appears halfway or vanishes on the spot. */
(function (HP) {
  'use strict';
  const K = HP.fxKit;
  const { W, H, LOOP, box, boxes, shape, line, dot, ridge, fill, palms, suspension } = K;
  const n1 = (v) => Math.round(v * 10) / 10;

  /* ---------------- moving things ---------------- */
  /** Plays `html` (w by h) along `frames`: [percent of the loop, left, top, degrees, scale]. */
  const act = (S, html, w, h, frames, { front = true, ease = 'linear', origin = '50% 50%', high = false } = {}) => {
    const k = S.kf(frames.map(([p, x, y, r = 0, s = 1]) => `${n1(p)}%{translate:${Math.round(x)}px ${Math.round(y)}px;rotate:${r}deg;scale:${s}}`).join(''));
    S.add(`<div style="position:absolute;left:0;top:0;width:${w}px;height:${h}px;${high ? 'margin-top:var(--cut,0px);' : ''}transform-origin:${origin};animation:${k} ${LOOP}s ${ease} infinite">${html}</div>`, front);
  };
  /** A picture filling its actor; `flip` turns a left-facing animal round. */
  const pic = (S, name, flip) => `<img alt="" src="${S.src(name)}" style="display:block;width:100%;height:100%;${flip ? 'scale:-1 1;' : ''}">`;
  const svg = (body, vw, vh) => `<svg viewBox="0 0 ${vw} ${vh}" width="100%" height="100%" style="display:block;overflow:visible">${body}</svg>`;
  /** Drawn behind the home town: a sun, a moon or the mountains. */
  const far = (S, body, anim = '') => (S.far = S.far || []).push(`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;left:0;top:0;overflow:visible;${anim ? `animation:${anim}` : ''}">${body}</svg>`);
  /** A snow-capped range behind the town, its peaks low enough to show under the card. */
  const range = (S, color) => far(S, `<path d="M-20 600V500L90 430L170 480L280 392L390 484L500 446L620 500L740 400L860 486L980 436V600Z" fill="${color}"/><path d="M280 392L244 421L272 416L292 436L316 414L338 432Z M740 400L702 430L732 424L752 444L774 422L798 436Z" fill="#fff"/>`);
  /** A line of animals running or flying right across, from fully off one side to fully off the other. */
  const cross = (S, name, { y, w, count = 1, gap = 9, start = 4, dur = 70, right = true, bob = 16, tilt = 8, front = true }) => {
    const from = right ? -w - 220 : W + 220, to = right ? W + 220 : -w - 220;
    const span = Math.min(dur, 99 - start - (count - 1) * gap);
    for (let i = 0; i < count; i++) {
      const a = start + i * gap, frames = [[0, from, y]];
      for (let j = 0; j <= 8; j++) frames.push([a + (span * j) / 8, from + ((to - from) * j) / 8, y - (j % 2) * bob, (j % 2 ? 1 : -1) * tilt]);
      frames.push([100, to, y]);
      act(S, pic(S, name, right), w, w, frames, { front });
    }
  };
  /** Something that jumps up from under the screen, stays, and drops back out. */
  const rear = (S, html, x, w, h, { at = 8, top = H - h - 6, front = true } = {}) => act(S, html, w, h,
    [[0, x, H + 40], [at, x, H + 40], [at + 10, x, top - 26, 0, 1.06], [at + 15, x, top], [80, x, top], [92, x, H + 40], [100, x, H + 40]], { front, ease: 'ease-out' });
  /** Where a row of words starts: one near the top stays by the top of the screen, whether the scene's own top is above
      it (a wide screen) or well below it (a squarer one, where the words would otherwise land on the card). */
  const fromTop = (y) => (y < 200 ? `calc(${y}px + var(--sky, 0px))` : `${y}px`);
  /** Roughly how many times its font size a run of heavy slanted capitals is wide. */
  const ems = (t) => [...t].reduce((n, c) => n + (/[MW]/.test(c) ? 0.95 : /[GOQ]/.test(c) ? 0.82 : /[I1!'’.,-]/.test(c) ? 0.38 : 0.74), 0);
  /** Words that pop in one after another and keep bouncing: a crowd's chant. They shrink to fit a narrow screen. */
  const chant = (S, words, { y, size = 60, colors = ['#fff'], at = 6, step = 7, front = true, gap = 20 }) => {
    const hop = S.kf('0%,100%{translate:0 0}50%{translate:0 -16px}');
    const spans = words.map((t, i) => {
      const a = at + i * step;
      const k = S.kf(`0%,${a}%{scale:0}${a + 5}%{scale:1.45}${a + 9}%,90%{scale:1}97%,100%{scale:0}`);
      return `<span style="display:inline-block;animation:${k} ${LOOP}s ease-out infinite"><b style="display:inline-block;color:${colors[i % colors.length]};animation:${hop} .55s ease-in-out ${(i * 0.1).toFixed(2)}s infinite">${t}</b></span>`;
    }).join('');
    const room = `(100vw / var(--s, 1) - ${gap * words.length + 50}px) / ${words.reduce((m, t) => m + ems(t), 0).toFixed(2)}`;
    S.add(`<div style="position:absolute;left:0;top:${fromTop(y)};width:100%;display:flex;justify-content:center;gap:${gap}px;font-size:min(${size}px, calc(${room}));font-weight:900;font-style:italic;text-shadow:0 0 12px #000,0 4px 0 rgba(0,0,0,.6)">${spans}</div>`, front);
  };
  /** Small birds, bees or bats of the team's colours, flapping across in a loose flock. */
  const flock = (S, body, wing, n, { y = 40, spread = 150, size = [44, 80] } = {}) => {
    const flap = S.kf('from{scale:1 1}to{scale:1 -.55}');
    for (let i = 0; i < n; i++) {
      const w = Math.round(S.R(...size)), top = Math.round(y + S.R(0, spread)), a = n1(S.R(2, 34));
      const art = svg(`<path d="M50 34Q34 -2 2 4Q22 14 22 26Q34 26 46 40Z M50 34Q66 -2 98 4Q78 14 78 26Q66 26 54 40Z" fill="${wing}" style="transform-origin:50px 36px;animation:${flap} ${S.R(0.18, 0.3).toFixed(2)}s ease-in-out infinite alternate"/><ellipse cx="50" cy="38" rx="9" ry="16" fill="${body}"/><circle cx="50" cy="22" r="8" fill="${body}"/>`, 100, 60);
      act(S, art, w, Math.round(w * 0.6), [[0, -w - 220, top + 60], [a, -w - 220, top + 60], [a + 30, 450, top], [a + 62, W + 220, top - 50], [100, W + 220, top - 50]]);
    }
  };
  /** A burst of bits thrown out from one spot: sparks, splinters, splashes. */
  const burst = (S, x, y, colors, when, n = 18, reach = 190) => {
    const at = Math.min(when, 72); // its last frame is 27 later
    for (let i = 0; i < n; i++) {
      const a = S.R(-Math.PI, 0.1), r = S.R(reach * 0.4, reach), w = Math.round(S.R(6, 13));
      act(S, `<i style="display:block;width:100%;height:100%;background:${colors[i % colors.length]};border-radius:${i % 2 ? 50 : 2}%"></i>`, w, w,
        [[0, x, y, 0, 0], [at, x, y, 0, 0], [at + 1, x, y], [at + 12, x + r * Math.cos(a), y + r * Math.sin(a), 200], [at + 26, x + r * 1.35 * Math.cos(a), y + r * Math.sin(a) + 150, 420, 0.6], [at + 27, x, y, 0, 0], [100, x, y, 0, 0]]);
    }
  };
  /** A flag on a pole, rippling. `label` is written on it. */
  const flag = (S, x, y, color, label, { ink = '#fff', mirror = false, size = 46, anim = '' } = {}) => {
    const wave = S.kf('from{d:path("M8 10Q50 -6 90 14T170 12V100Q128 118 90 100T8 102Z")}to{d:path("M8 10Q50 30 90 12T170 20V108Q128 90 90 104T8 102Z")}');
    S.svg(`<g${mirror ? ' transform="translate(184,0) scale(-1,1)"' : ''}><rect x="0" y="0" width="9" height="${H - y}" rx="4" fill="#c9ced8"/><path fill="${color}" stroke="#fff" stroke-width="3" d="M8 10Q50 -6 90 14T170 12V100Q128 118 90 100T8 102Z" style="animation:${wave} .4s ease-in-out infinite alternate"/></g><text x="${mirror ? 95 : 89}" y="${56 + size * 0.36}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-style="italic" font-size="${size}" fill="${ink}">${label}</text>`, x, y, 184, H - y, anim, true);
  };
  /** A water fountain's three arcing jets. */
  const fountain = (S, x, color, h = 150) => {
    const rise = S.kf('from{scale:1 .72}to{scale:1 1.05}');
    const jets = [[0, 1], [-40, 0.62], [40, 0.62]].map(([dx, s]) => `<g style="transform-origin:${100 + dx}px 200px;animation:${rise} ${(0.5 + s * 0.2).toFixed(2)}s ease-in-out infinite alternate"><path d="M${100 + dx} 200V${200 - 160 * s}M${100 + dx} ${200 - 160 * s}q-24 -16 -34 ${64 * s}M${100 + dx} ${200 - 160 * s}q24 -16 34 ${64 * s}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 7"/></g>`).join('');
    S.svg(`${jets}<path d="M20 196H180L164 216H36Z" fill="#c9ced8"/>`, x - 100, H - 16 - h - 60, 200, h + 76, '', true);
  };

  /* ---------------- home towns ----------------
     As in js/fx-teams.js: [dark fill, window light, landmarks(S) -> svg, lit windows?]. */
  const text = (x, y, size, color, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="${size}" letter-spacing="2" fill="${color}">${t}</text>`;
  const tower = (x, y, w) => box(x, y, w);
  const spire = (x, y, w, h) => shape(`M${x} ${y}L${x + w / 2} ${y - h}L${x + w} ${y}Z`);
  const cactus = (x, h) => line(`M${x} 600V${600 - h}M${x} ${600 - h * 0.45}h-22v-${h * 0.3}M${x} ${600 - h * 0.6}h22v-${h * 0.26}`, '#0c2a1c', 15);
  const pines = (S, list, color) => `<g fill="${color}">${list.map(([x, h]) => shape(`M${x} ${H - h}L${x + h * 0.3} 600H${x - h * 0.3}Z`)).join('')}</g>`;

  const towns = {
    // Camelback Mountain's two humps, saguaros, State Farm Stadium's domed roof and downtown Phoenix.
    PHX: ['#2b130c', '#ffc27a', (S) => shape('M0 600V540Q70 530 120 480Q160 440 200 462Q228 478 250 470Q300 410 350 424Q395 440 420 505Q470 545 540 560V600Z')
      + fill(S, 545, 575) + boxes([[560, 470, 44], [612, 440, 36], [656, 492, 50]]) + shape('M730 600V545Q830 470 930 545V600Z') + line('M730 545Q830 500 930 545', '#c9ced8', 4)
      + cactus(46, 150) + cactus(150, 96) + cactus(512, 112) + cactus(720, 84) + cactus(944, 140), true],
    // Bank of America Plaza's gold open spire, the round Westin Peachtree Plaza and Mercedes-Benz Stadium's pinwheel roof.
    ATL: ['#1d0a10', '#ffd98a', (S) => fill(S, 530, 565) + tower(150, 400, 56) + line('M150 400L178 340L206 400M164 372H192M178 340V318', '#f0c040', 5)
      + '<rect x="240" y="372" width="44" height="228" rx="20"/>' + line('M242 392H282', '#c9ced8', 4) + boxes([[298, 446, 50], [660, 452, 46], [712, 424, 40]]) + spire(712, 424, 40, 30)
      + shape('M760 600V520L800 486L880 470L940 505V600Z') + [800, 835, 870, 905].map((x, i) => line(`M852 500L${x} ${486 - (i % 3) * 6}`, '#e9eef5', 3)).join(''), true],
    // The Bromo Seltzer Arts Tower's clock, Camden Yards' long brick warehouse, the Washington Monument and Fort McHenry's flag.
    BAL: ['#130f2a', '#ffcf8a', (S) => fill(S, 535, 570) + tower(120, 410, 44) + tower(112, 396, 60) + [116, 132, 148, 164].map((x) => box(x - 4, 384, 8)).join('') + dot(142, 436, 15, '#fff3c4') + line('M142 436V425M142 436h8', '#130f2a', 3)
      + '<g fill="#4a1f22">' + box(230, 512, 200) + '</g>' + [244, 268, 292, 316, 340, 364, 388, 412].map((x) => line(`M${x} 528v20M${x} 560v20`, '#ffcf8a', 5)).join('')
      + shape('M636 600L640 450H656L660 600Z') + dot(648, 440, 9, '#e9eef5') + boxes([[690, 470, 52], [750, 430, 40]]) + shape('M800 600L822 556H912L940 600Z') + line('M868 556V470', '#c9ced8', 4)
      + '<path d="M870 472h46v28h-46z" fill="#d8212f"/><path d="M870 481h46M870 491h46" stroke="#fff" stroke-width="3"/><path d="M870 472h20v14h-20z" fill="#24407a"/>', true],
    // Bank of America Corporate Center's crown of spires, the Duke Energy Center's lit top and the stadium bowl.
    CLT: ['#08202c', '#9fe8ff', (S) => fill(S, 530, 565) + tower(176, 390, 62) + [176, 188, 200, 212, 224].map((x, i) => spire(x, 392, 14, [24, 40, 62, 40, 24][i])).join('')
      + tower(262, 424, 50) + line('M262 424H312M268 412H306', '#28d3e0', 5) + boxes([[330, 470, 44], [640, 448, 48], [696, 484, 56]]) + shape('M760 600V520Q850 488 940 520V600Z') + [776, 924].map((x) => line(`M${x} 520V480h-10h20`, '#c9ced8', 4)).join(''), true],
    // Carew Tower's stepped Art Deco top, Great American Tower's tiara and the Roebling Suspension Bridge's blue span.
    CIN: ['#1a0d05', '#ffb060', (S) => fill(S, 535, 570) + boxes([[150, 470, 80], [164, 420, 52], [178, 392, 24]]) + tower(250, 440, 54) + '<path d="M250 440Q258 380 277 372Q296 380 304 440" fill="none" stroke="#e9eef5" stroke-width="3"/>' + [258, 268, 277, 286, 296].map((x) => line(`M${x} 440L277 376`, '#e9eef5', 1.5)).join('')
      + boxes([[318, 488, 46]]) + [690, 830].map((x) => shape(`M${x - 22} 600V430H${x + 22}V600H${x + 10}V486Q${x} 460 ${x - 10} 486V600Z`) + dot(x, 420, 8, '#e8c474')).join('')
      + line('M610 548H920M610 540Q660 520 690 430Q760 560 830 430Q870 520 920 540', '#4f8fe0', 4), true],
    // Terminal Tower's spire, Key Tower's pyramid, and the Rock Hall's glass pyramid by the lake.
    CLE: ['#1c0e06', '#ffb46a', (S) => fill(S, 535, 570) + boxes([[120, 500, 96], [146, 436, 44], [156, 408, 24]]) + spire(156, 408, 24, 58) + line('M168 350V326', '#c9ced8', 3)
      + tower(250, 392, 52) + spire(250, 392, 52, 40) + line('M276 352V332', '#c9ced8', 3) + boxes([[318, 466, 44], [640, 478, 60]])
      + '<path d="M740 600L824 468L908 600Z" fill="#1f5a78" stroke="#bfe8ff" stroke-width="4"/>' + line('M824 468V600M782 534H866M782 534L824 600L866 534', '#bfe8ff', 2) + box(904, 520, 48), true],
    // Lambeau Field's brick front and lit entrance, with north-woods pines.
    GB: ['#0d2016', '#ffe28a', (S) => pines(S, [[30, 130], [74, 92], [122, 112], [838, 108], [890, 140], [938, 96]], '#06150d')
      + '<g fill="#5a2a1c">' + boxes([[230, 500, 500], [330, 462, 300]]) + '</g>' + shape('M400 600V436H560V600Z') + '<path d="M412 448H548V520H412Z" fill="#bfe8ff" opacity=".5"/>'
      + line('M446 448V520M480 448V520M514 448V520M412 484H548', '#0d2016', 4) + text(480, 540, 26, '#ffd23f', 'LAMBEAU FIELD') + [250, 290, 670, 710].map((x) => line(`M${x} 520v50`, '#ffe28a', 8)).join(''), false],
    // Williams Tower's beacon, the pointed JPMorgan Chase Tower, Heritage Plaza's stepped Mayan crown and NRG Stadium.
    HOU: ['#22070c', '#ff9a8a', (S) => fill(S, 535, 570) + tower(90, 420, 40) + spire(90, 420, 40, 26) + line('M110 394V372', '#fff', 3) + dot(110, 370, 5, '#fff3c4')
      + shape('M186 600V390L216 366L246 390V600Z') + boxes([[262, 434, 56]]) + boxes([[270, 420, 40], [278, 406, 24]]) + boxes([[650, 452, 50], [712, 416, 44]])
      + shape('M780 600V520H940V600Z') + line('M776 520Q860 466 944 520M800 520V486M920 520V486', '#c9ced8', 5), true],
    // The Soldiers and Sailors Monument, Salesforce Tower's twin masts and Lucas Oil Stadium's brick gable.
    IND: ['#08142e', '#cfe0ff', (S) => fill(S, 535, 570) + tower(170, 386, 66) + line('M186 386V338M220 386V350', '#c9ced8', 5) + boxes([[252, 452, 46]])
      + shape('M664 600L672 420H690L698 600Z') + box(650, 560, 62) + box(660, 410, 42) + dot(681, 396, 10, '#e8c474') + line('M681 386V372', '#e8c474', 4)
      + '<g fill="#3c1c1c">' + shape('M756 600V500L850 440L944 500V600Z') + '</g>' + '<path d="M806 520Q850 470 894 520V600H806Z" fill="#bfe8ff" opacity=".35"/>' + line('M756 500L850 440L944 500', '#c9ced8', 5), true],
    // The blue Main Street lift bridge, the Wells Fargo Center and the river.
    JAX: ['#03232c', '#8ff0e0', (S) => fill(S, 535, 565) + tower(150, 424, 60) + shape('M150 424Q180 396 210 424Z') + boxes([[230, 472, 46], [850, 452, 52]])
      + [560, 760].map((x) => line(`M${x - 18} 600V440M${x + 18} 600V440M${x - 18} 440H${x + 18}M${x - 18} 440L${x + 18} 500L${x - 18} 560`, '#2f7fd8', 6)).join('') + line('M500 540H820M578 500H742M578 540L618 500L660 540L702 500L742 540', '#2f7fd8', 6)
      + line('M0 584q60-10 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0', '#2aa6b8', 4), true],
    // Union Station's three arched windows, the Liberty Memorial's flame tower and the Power and Light Building.
    KC: ['#240506', '#ffd27a', (S) => fill(S, 540, 570) + shape('M130 600L140 372H166L176 600Z') + '<ellipse cx="153" cy="360" rx="12" ry="18" fill="#ffb020"/>'
      + boxes([[230, 470, 62], [240, 428, 42], [250, 404, 22]]) + dot(261, 396, 9, '#ff7a4d')
      + box(620, 512, 300) + box(700, 484, 140) + [730, 770, 810].map((x) => `<path d="M${x - 15} 570V522Q${x} 496 ${x + 15} 522V570Z" fill="#ffd27a"/>`).join('') + [640, 668, 866, 894].map((x) => line(`M${x} 530v40`, '#ffd27a', 7)).join(''), true],
    // Miami's bayfront: the Freedom Tower, the Southeast Financial Center and the Panorama Tower, with palms.
    MIA: ['#14102c', '#ff9ad5', (S) => fill(S, 535, 568) + boxes([[150, 494, 70], [168, 430, 34]]) + shape('M168 430Q185 396 202 430Z') + line('M185 402V380', '#ffd9a0', 3)
      + shape('M236 600V420H262V406H286V600Z') + tower(302, 380, 36) + boxes([[356, 470, 50], [640, 440, 40], [690, 402, 44], [744, 462, 52]]) + palms([[46, 180], [104, 130], [880, 150], [936, 210]]), true],
    // Downtown Minneapolis: the IDS Center, Capella Tower's halo, U.S. Bank Stadium's glass prow and the Stone Arch Bridge.
    MPLS: ['#140c2e', '#cdb8ff', (S) => fill(S, 535, 570) + shape('M150 600V388L164 372H196L210 388V600Z') + tower(232, 420, 48) + '<ellipse cx="256" cy="410" rx="28" ry="9" fill="none" stroke="#e9eef5" stroke-width="5"/>' + boxes([[298, 462, 44]])
      + shape('M640 600V500L800 440L940 540V600Z') + line('M800 440V600M800 440L704 476V600M800 440L872 490', '#8fb4ff', 2)
      + line('M330 566H620', '#d8c2a0', 10) + [358, 418, 478, 538, 598].map((x) => line(`M${x - 24} 600Q${x - 24} 570 ${x} 570T${x + 24} 600`, '#d8c2a0', 6)).join(''), true],
    // The Superdome's wide bronze crown, St. Louis Cathedral's three slate spires and the Crescent City Connection.
    NOLA: ['#181206', '#ffd98a', (S) => fill(S, 540, 570) + '<g fill="#4a3a16">' + shape('M70 600V540Q70 492 190 482Q310 492 310 540V600Z') + '</g>' + line('M70 540Q190 516 310 540', '#d3bc8d', 5)
      + box(380, 520, 180) + [[392, 30, 56], [452, 36, 86], [518, 30, 56]].map(([x, w, h]) => box(x, 500, w) + `<path d="M${x} 500L${x + w / 2} ${500 - h}L${x + w} 500Z" fill="#46556f"/>`).join('') + dot(470, 516, 9, '#fff3c4')
      + line('M660 556H960M690 600V470M850 600V470M660 556L690 470L770 530L850 470L940 556M690 470H720M850 470H880', '#8fa4c0', 5), true],
    // San Francisco: the Golden Gate Bridge, the Transamerica Pyramid, Coit Tower and Salesforce Tower.
    SF: ['#1d0b10', '#ffc07a', (S) => ridge([[0, 560], [260, 556], [330, 520], [400, 556], [960, 565]]) + fill(S, 545, 575) + shape('M318 522V470H342V522Z') + line('M316 470H344', '#e8d8c0', 5)
      + shape('M430 600L462 356L494 600Z') + line('M462 356V334', '#c9ced8', 3) + '<rect x="520" y="398" width="46" height="202" rx="20"/>' + boxes([[386, 480, 36], [580, 462, 40]])
      + suspension(720, 880, 400, 540, '#e0452c'), true],
    // Seattle: the Space Needle, the Smith Tower's pointed cap, the Columbia Center, a ferry and Mount Rainier.
    SEAT: ['#06182a', '#a8f08a', (S) => '<path d="M520 560L700 392L736 410L756 396L920 560Z" fill="#41607f"/><path d="M700 392L736 410L756 396L800 438L776 432L752 450L726 432L696 444L660 430Z" fill="#eef6ff"/>'
      + fill(S, 540, 570) + line('M160 600L180 420L200 600M180 420V372', '#e9eef5', 6) + '<ellipse cx="180" cy="420" rx="38" ry="10" fill="#e9eef5"/><ellipse cx="180" cy="411" rx="22" ry="7" fill="#69be28"/>' + line('M180 372V346', '#c9ced8', 3)
      + tower(270, 470, 34) + spire(270, 470, 34, 36) + boxes([[330, 410, 58], [396, 462, 44]])
      + '<path d="M600 560H720L704 580H616Z" fill="#eef6ff"/><path d="M630 546H690V560H630Z" fill="#eef6ff"/>' + line('M0 584q60-10 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0', '#2f6f9a', 4), true],
    // FedExForum's city: the steel Pyramid and the M-shaped Hernando de Soto Bridge over the Mississippi.
    MEM: ['#0c1530', '#9fc4ff', (S) => fill(S, 535, 570) + '<path d="M90 600L204 420L318 600Z" fill="#3b4a6c" stroke="#c9ced8" stroke-width="4"/>' + line('M204 420V600M147 510H261', '#c9ced8', 2)
      + line('M420 560H920M460 600V520M670 600V520M880 600V520', '#8d98ad', 6) + line('M460 560Q565 410 670 560Q775 410 880 560', '#e9eef5', 6) + [500, 540, 590, 630, 710, 750, 800, 840].map((x) => line(`M${x} 560V${x % 210 > 100 ? 494 : 514}`, '#8d98ad', 2)).join('')
      + line('M0 586q60-10 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0', '#3a6ea8', 4), true],
    // Milwaukee City Hall's tall clock tower and the Art Museum's white wings, on Lake Michigan.
    MIL: ['#06190f', '#eee1c6', (S) => fill(S, 535, 570) + box(150, 440, 90) + box(178, 380, 34) + spire(172, 380, 46, 58) + dot(195, 410, 12, '#fff3c4') + boxes([[262, 484, 56], [334, 462, 40]])
      + [0, 1, 2, 3, 4, 5, 6].map((i) => line(`M780 556Q${740 - i * 10} ${520 - i * 17} ${648 + i * 6} ${540 - i * 22}M780 556Q${820 + i * 10} ${520 - i * 17} ${912 - i * 6} ${540 - i * 22}`, '#eef6ff', 4)).join('') + line('M780 556L780 440M700 564H860', '#eef6ff', 5)
      + line('M0 586q60-10 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0', '#2f6f9a', 4), true],
    // Devon Tower, the Skydance Bridge's scissortail sculpture and the Crystal Bridge conservatory.
    OKC: ['#061c34', '#8fd0ff', (S) => fill(S, 540, 570) + shape('M160 600V372L196 350L214 372V600Z') + boxes([[236, 480, 52], [304, 500, 46], [870, 488, 50]])
      + line('M430 566H650', '#c9ced8', 8) + line('M470 566Q520 500 540 420Q560 500 610 566M540 420L492 388M540 420L588 388', '#e9eef5', 5)
      + '<path d="M700 600V540Q760 500 820 540V600Z" fill="#1f5a78"/>' + line('M700 540Q760 500 820 540M730 600V520M760 600V512M790 600V520', '#bfe8ff', 2), true],
    // Lake Eola's domed fountain, the SunTrust Center's pyramid crown and 55 West.
    ORL: ['#06122e', '#9fd0ff', (S) => fill(S, 535, 570) + tower(160, 420, 54) + spire(160, 420, 54, 30) + boxes([[232, 462, 42], [680, 444, 50], [744, 480, 60], [830, 430, 36]])
      + '<path d="M420 566Q480 500 540 566Z" fill="#2f6fd0"/>' + line('M480 510V484M430 566h100M448 560q-30-44 -66 -10M512 560q30-44 66 -10M480 500q-26 -34 -50 -6M480 500q26 -34 50 -6', '#bfe8ff', 4), true],
    // Mount Hood, the St. Johns Bridge's green Gothic towers and the Portland skyline.
    PDX: ['#14100f', '#ffd9a0', (S) => '<path d="M520 560L712 372L904 560Z" fill="#39465e"/><path d="M712 372L762 420L740 418L722 440L700 416L676 436L664 420Z" fill="#eef6ff"/>' + fill(S, 535, 570) + tower(80, 440, 56) + tower(146, 470, 40)
      + [280, 440].map((x) => line(`M${x - 18} 600V470Q${x - 16} 420 ${x} 392Q${x + 16} 420 ${x + 18} 470V600`, '#3fae7a', 7)).join('') + line('M200 540H520M200 534Q240 520 280 400Q360 560 440 400Q480 520 520 534', '#3fae7a', 3), true],
    // The gold Tower Bridge and the California State Capitol's dome.
    SAC: ['#160c2a', '#d8c2ff', (S) => fill(S, 540, 570) + box(130, 520, 170) + box(182, 488, 66) + shape('M184 488Q215 420 246 488Z') + line('M215 444V420', '#e8c474', 4) + [146, 166, 264, 284].map((x) => line(`M${x} 528V570`, '#c9ced8', 4)).join('')
      + [680, 800].map((x) => line(`M${x - 18} 600V440M${x + 18} 600V440M${x - 18} 440H${x + 18}M${x - 18} 480L${x + 18} 530M${x + 18} 480L${x - 18} 530`, '#e8b838', 7)).join('') + line('M610 548H880M698 470H782', '#e8b838', 8), true],
    // The Tower of the Americas and the Alamo's curved gable.
    SAS: ['#101216', '#ffd9a0', (S) => fill(S, 540, 570) + shape('M172 600L180 380H190L198 600Z') + '<path d="M150 362H220L210 392H160Z"/>' + box(166, 346, 38) + line('M185 346V308', '#c9ced8', 3) + line('M152 372H218', '#ffd9a0', 4)
      + boxes([[260, 488, 48], [322, 464, 36]])
      + '<path d="M660 600V508H720Q724 488 744 486Q752 456 780 450Q808 456 816 486Q836 488 840 508H900V600Z" fill="#8a7350"/><path d="M760 600V556Q780 528 800 556V600Z" fill="#101216"/>' + [690, 870].map((x) => `<path d="M${x - 10} 556V536Q${x} 522 ${x + 10} 536V556Z" fill="#101216"/>`).join(''), true],
    // Brooklyn: the Williamsburgh Savings Bank clock tower, a row of brownstones and the Brooklyn Bridge.
    BKN: ['#101014', '#ffd27a', (S) => fill(S, 545, 575) + boxes([[150, 470, 70], [162, 410, 46]]) + shape('M162 410Q185 368 208 410Z') + dot(185, 436, 12, '#fff3c4') + line('M185 372V352', '#c9ced8', 3)
      + [250, 298, 346, 394].map((x) => `<path d="M${x} 600V512H${x + 44}V600Z" fill="#5a2c20"/>` + line(`M${x - 2} 512H${x + 46}M${x + 12} 530v14M${x + 32} 530v14M${x + 12} 560v14`, '#ffd27a', 5)).join('')
      + [690, 850].map((x) => shape(`M${x - 24} 600V436H${x + 24}V600H${x + 13}V486Q${x + 13} 466 ${x} 458Q${x - 13} 466 ${x - 13} 486V600Z`)).join('') + line('M630 548H920M630 540Q670 520 690 436Q770 580 850 436Q880 520 920 540', '#c9ced8', 3), true],
    // Washington: the Capitol's dome, the Washington Monument and the Lincoln Memorial.
    DC: ['#160a1c', '#ffe9b0', (S) => fill(S, 550, 578) + shape('M120 600L132 350L142 326L152 350L164 600Z') + dot(142, 362, 4, '#ff5a5a')
      + '<g fill="#b9b4c4">' + box(380, 540, 200) + box(420, 500, 120) + '<path d="M430 500Q430 440 480 434Q530 440 530 500Z"/><rect x="472" y="408" width="16" height="30"/>' + box(820, 520, 120) + '<rect x="812" y="506" width="136" height="14"/></g>'
      + [444, 468, 492, 516].map((x) => line(`M${x} 508V536`, '#160a1c', 5)).join('') + [830, 848, 866, 884, 902, 920].map((x) => line(`M${x} 528V584`, '#160a1c', 6)).join(''), true],
  };

  // Neon drawings both leagues use.
  K.add({
    shapes: {
      wings: 'M300 330Q250 200 40 120Q70 200 130 230Q80 230 60 220Q100 300 180 310Q130 320 110 315Q170 390 300 370Q430 390 490 315Q470 320 420 310Q500 300 540 220Q520 230 470 230Q530 200 560 120Q350 200 300 330ZM300 370L260 480L300 450L340 480Z',
      claws3: 'M180 40Q150 320 50 540Q200 340 240 50ZM330 30Q300 340 200 570Q360 360 390 40ZM480 40Q450 320 350 540Q500 340 540 50Z',
      horns: 'M300 360Q220 360 170 320Q40 300 40 90Q110 220 200 220Q260 220 300 270Q340 220 400 220Q490 220 560 90Q560 300 430 320Q380 360 300 360ZM240 360Q250 500 300 500T360 360',
      fleur: 'M300 30C380 140 380 240 320 350H280C220 240 220 140 300 30ZM280 350C250 220 80 180 70 300C60 390 160 420 190 360C140 380 130 300 180 300C230 300 250 350 250 390ZM320 350C350 220 520 180 530 300C540 390 440 420 410 360C460 380 470 300 420 300C370 300 350 350 350 390ZM200 390H400V430H200ZM270 430L250 540L300 500L350 540L330 430',
      empire: 'M220 580V330H250V230H275V140H295V30H305V140H325V230H350V330H380V580ZM180 580V420H220M380 420H420V580M120 580H480',
      pickaxe: 'M70 250Q300 20 530 250Q420 170 330 175V560H270V175Q180 170 70 250Z',
      sword: 'M300 30L340 100V400H260V100ZM180 400H420V440H180ZM275 440H325V530H275ZM300 530a28 28 0 1 0 1 0',
    },
    big: ['horns'],
  });

  Object.assign(K, { far, range, act, pic, svg, cross, rear, chant, flock, burst, flag, fountain, text, towns });
})(window.HP);
