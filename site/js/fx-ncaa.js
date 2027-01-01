/* HomePlate: college celebrations. Each school has its own campus on the skyline, a neon drawing and a scene built on
   something its fans actually do or say. A school's scene serves all of its college sports, so nothing here names one
   sport's score. Art is drawn here or in img/fx/: no school logos. Loads after js/fx-kit.js. */
(function (HP) {
  'use strict';
  const K = HP.fxKit;
  const { W, H, LOOP, line, dot, act, svg, rear, chant, burst, far, text } = K;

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

  /* ---------------- campuses ----------------
     As in js/fx-teams.js: [dark fill, window light, landmarks(S) -> svg, lit windows?]. */
  const towns = {
    // Ohio Stadium's north rotunda (its half dome and great arch), Orton Hall's round-cornered sandstone bell tower and the
    // Thompson Library's tower stacks.
    cOSU: ['#1c0a0c', '#ffd9a0', (S) => {
      // Orton Hall: rough orange sandstone, an open belfry and a low pointed cap.
      const orton = R(96, 392, 66, 208, '#9a5a34') + R(90, 380, 78, 14, '#b56f42') + row(3, 104, 19, (x) => arch(x, 402, 13, 34, '#1c0a0c'))
        + P('M92 380L129 336L166 380Z', '#6e3526') + line('M129 336V320', '#d8c2a0', 3) + row(3, 108, 18, (x) => arch(x, 470, 10, 22, '#ffd9a0'))
        + R(30, 500, 66, 100, '#7e472a') + P('M26 500L63 470L100 500Z', '#6e3526') + R(162, 520, 60, 80, '#7e472a') + row(3, 40, 19, (x) => arch(x, 524, 11, 26, '#ffd9a0'));
      // The rotunda: a tall brick-and-stone front around a half dome set in a deep arch, between two square towers.
      const rot = R(726, 430, 210, 170, '#a9a294') + R(716, 400, 42, 200, '#bdb6a6') + R(904, 400, 42, 200, '#bdb6a6')
        + R(712, 390, 50, 12, '#d8d2c2') + R(900, 390, 50, 12, '#d8d2c2')
        + arch(766, 438, 130, 162, '#4a3a30') + arch(778, 452, 106, 148, '#c9a46a')
        + row(5, 786, 20, (x) => line(`M831 505L${x + 5} 462`, '#8a6a42', 1.5))
        + R(766, 512, 130, 12, '#d8d2c2') + row(4, 776, 30, (x) => arch(x, 532, 20, 68, '#2a1c18'))
        + row(3, 722, 12, (x) => lancet(x, 420, 8, 60, '#3a2a24')) + row(3, 910, 12, (x) => lancet(x, 420, 8, 60, '#3a2a24'));
      // Thompson Library: the old front with its arched windows and the stack tower rising behind.
      const thompson = R(322, 470, 96, 80, '#8c8474') + row(5, 330, 17, (x) => R(x, 478, 7, 54, '#ffd9a0', 'opacity=".55"'))
        + R(270, 526, 200, 74, '#b4ab99') + R(264, 518, 212, 10, '#d8d2c2') + row(7, 280, 27, (x) => arch(x, 540, 15, 40, '#3a2a24'));
      return thompson + orton + rot;
    }, false],
    // Burton Memorial Tower's limestone shaft and clock, the Big House with its lights, and Angell Hall's columns.
    cMICH: ['#071228', '#ffcb05', () => {
      const burton = R(108, 372, 66, 228, '#b9b2a2') + R(118, 346, 46, 28, '#cfc8b6') + R(128, 332, 26, 16, '#b9b2a2')
        + row(3, 116, 20, (x) => R(x, 384, 10, 34, '#23304d')) + clock(141, 448, 18) + row(3, 118, 18, (x) => R(x, 478, 8, 100, '#6f6a60'));
      const angell = R(232, 520, 200, 80, '#c9c2b0') + R(226, 506, 212, 16, '#ded8c6') + columns(8, 244, 526, 24, 70, 9, '#f1ecdd');
      const stadium = P('M690 600V556Q812 530 950 556V600Z', '#7c3a26') + line('M690 556Q812 530 950 556', '#ffcb05', 6)
        + row(9, 706, 27, (x) => arch(x, 568, 14, 32, '#1a0c0a')) + R(762, 486, 116, 48, '#0e1a36', 'stroke="#ffcb05" stroke-width="3"')
        + text(820, 518, 20, '#ffcb05', 'MICHIGAN') + line('M780 534V552M860 534V552', '#8d98ad', 5) + lights(716, 440) + lights(926, 440);
      return angell + burton + stadium;
    }, false],
    // The Main Building's golden dome with Mary on top, the Basilica's single spire, and the Hesburgh Library's
    // "Word of Life" mural (the figure with raised arms).
    cND: ['#0a1633', '#ffd873', () => {
      const dome = R(36, 520, 190, 80, '#c9a66a') + R(76, 486, 110, 40, '#d6b57a') + P('M70 486L131 466L192 486Z', '#8a6a42')
        + row(7, 46, 27, (x) => arch(x, 540, 12, 32, '#2a1c10')) + R(101, 446, 60, 30, '#e0c48c') + columns(5, 106, 450, 12, 22, 4, '#fff0cc')
        + glow(131, 420, 62, 52, '#ffcf4a', 0.6) + P('M101 446Q101 392 131 386Q161 392 161 446Z', '#e8b71e')
        + line('M131 388V444M116 396Q110 420 110 444M146 396Q152 420 152 444', '#fff0a8', 2)
        + R(124, 370, 14, 18, '#e8b71e') + P('M131 338Q141 352 138 370H124Q121 352 131 338Z', '#ffe066') + dot(131, 336, 5, '#ffe066')
        + row(12, 0, 1, (_, i) => dot(131 + 11 * Math.cos((i * Math.PI) / 6), 336 + 11 * Math.sin((i * Math.PI) / 6), 1.6, '#fff6c0'));
      const basilica = R(236, 500, 44, 100, '#b98f5a') + R(242, 452, 32, 50, '#c9a06a') + arch(250, 462, 16, 30, '#2a1c10') + clock(258, 512, 11)
        + P('M240 452L258 372L276 452Z', '#4a5672') + line('M258 372V354M251 362H265', '#ffd873', 3) + P('M280 600V528L340 500L400 528V600Z', '#a88050')
        + row(4, 292, 27, (x) => lancet(x, 536, 14, 44, '#ffd873'));
      const figure = '#f4d9a0';
      const library = R(748, 350, 156, 250, '#cbbd9c') + R(742, 340, 168, 12, '#e4d8ba') + R(766, 362, 120, 196, '#27406e')
        + glow(826, 420, 50, 70, '#ffd873', 0.4)
        + dot(826, 402, 12, figure) + '<circle cx="826" cy="402" r="19" fill="none" stroke="#e8b71e" stroke-width="4"/>'
        + P('M812 416H840L852 520H800Z', '#b9362e') + line('M814 424L790 398L788 370M838 424L862 398L864 370', figure, 9)
        + row(5, 776, 22, (x, i) => dot(x + 6, 528, 6, figure) + P(`M${x} 556L${x + 3} 536H${x + 10}L${x + 13} 556Z`, i % 2 ? '#3f8f7a' : '#c9882e'))
        + R(716, 560, 224, 40, '#b3a483') + row(8, 724, 27, (x) => R(x, 570, 14, 30, '#2a2418'));
      return basilica + dome + library;
    }, false],
    // Denny Chimes (the brick bell tower with its white belfry), the columned President's Mansion and Bryant-Denny Stadium.
    cBAMA: ['#1a060c', '#ffd9a0', () => {
      const denny = R(110, 396, 52, 204, '#9b3b2c') + R(104, 590, 64, 10, '#d8d2c2') + arch(124, 552, 24, 48, '#2a0c0c') + clock(136, 430, 13)
        + R(104, 384, 64, 14, '#efe9da') + R(112, 340, 48, 46, '#efe9da') + arch(118, 348, 15, 36, '#2a0c0c') + arch(139, 348, 15, 36, '#2a0c0c')
        + R(106, 332, 60, 10, '#fff8e8') + R(120, 314, 32, 20, '#efe9da') + P('M116 314L136 286L156 314Z', '#6a7488') + line('M136 286V272', '#d8d2c2', 3)
        + row(3, 116, 16, (x) => R(x, 470, 6, 70, '#6a2018'));
      const mansion = R(222, 512, 210, 88, '#e8e0cc') + P('M216 512L327 478L438 512Z', '#f4eee0') + columns(6, 240, 520, 34, 74, 10, '#fffaf0')
        + row(5, 256, 34, (x) => R(x, 530, 14, 22, '#3a2a24') + R(x, 566, 14, 24, '#3a2a24'));
      const stadium = R(700, 452, 246, 148, '#8a3226') + R(694, 442, 258, 12, '#e8e0cc') + row(8, 712, 29, (x) => arch(x, 520, 19, 80, '#220808') + R(x + 2, 466, 15, 34, '#ffd9a0', 'opacity=".6"'))
        + text(823, 512, 17, '#fff', 'BRYANT-DENNY') + lights(716, 390) + lights(930, 390);
      return mansion + denny + stadium;
    }, false],
    // The cast-iron Arch (three slim columns under a span), the white Chapel with its six Doric columns, and Sanford Stadium.
    cUGA: ['#17070a', '#ffd9a0', (S) => {
      const iron = '#d9dde6';
      const theArch = R(40, 590, 180, 10, '#8d98ad') + columns(3, 62, 470, 64, 118, 10, iron)
        + R(52, 448, 156, 20, '#2b303c', `stroke="${iron}" stroke-width="3"`) + `<path d="M67 448Q131 380 195 448" fill="none" stroke="${iron}" stroke-width="9"/>`
        + line('M131 415V448M99 426L107 448M163 426L155 448', iron, 3);
      const chapel = R(726, 476, 208, 124, '#e9e4d6') + P('M714 476L830 420L946 476Z', '#f6f2e6') + R(716, 470, 228, 12, '#fffaf0')
        + R(742, 488, 176, 112, '#b9b3a4') + columns(6, 742, 490, 33, 104, 13, '#fffdf4') + R(812, 532, 36, 68, '#5a3a24');
      const stadium = P('M250 600V544Q480 512 710 544V600Z', '#6e1a20') + line('M250 544Q480 512 710 544', '#e9e4d6', 5) + lights(282, 452) + lights(678, 452);
      return stadium + theArch + chapel + trees(S, [[244, 26], [700, 26]], '#0c2a16');
    }, false],
    // The UT Tower lit burnt orange, with its clock and columned crown, the pink granite Capitol and the Frost Bank's glass crown.
    cTEX: ['#1c0e05', '#ffb25a', () => {
      const t = '#e8811f';
      const tower = glow(132, 440, 84, 190, '#bf5700', 0.5) + R(48, 520, 172, 80, '#c9b18a') + P('M42 520L72 500H196L226 520Z', '#a4502a') + row(6, 60, 27, (x) => arch(x, 534, 14, 40, '#3a2210'))
        + R(104, 352, 60, 150, t) + row(3, 114, 16, (x) => row(9, 0, 1, (_, j) => R(x, 366 + j * 15, 8, 9, '#fff0c8')))
        + R(98, 318, 72, 36, '#f2941f') + clock(134, 336, 14) + R(94, 310, 80, 10, '#ffb347')
        + R(108, 276, 52, 36, '#a85a10') + columns(5, 111, 280, 11, 28, 4, '#ffd08a') + R(102, 270, 64, 8, '#ffb347')
        + P('M110 270L134 248L158 270Z', '#f2941f') + line('M134 248V226', '#ffd08a', 3);
      const pink = '#c9867a';
      const capitol = R(700, 528, 250, 72, pink) + R(770, 496, 110, 36, '#d6968a') + row(9, 710, 27, (x) => arch(x, 544, 12, 34, '#3a1c18'))
        + R(794, 456, 62, 42, '#d6968a') + columns(6, 798, 462, 11, 30, 4, '#f4cfc4') + P('M794 456Q794 408 825 402Q856 408 856 456Z', pink)
        + line('M825 404V454M808 412Q802 434 802 454M842 412Q848 434 848 454', '#f4cfc4', 2) + R(817, 386, 16, 18, '#f4cfc4') + dot(825, 378, 6, '#ffd873') + line('M825 374V362', '#ffd873', 3);
      const frost = R(884, 420, 52, 110, '#3f7f9a') + P('M884 420L897 392L910 406L923 392L936 420Z', '#9fe0f0') + row(3, 894, 14, (x) => line(`M${x} 428V520`, '#bff0ff', 2));
      return frost + tower + capitol;
    }, false],
    // Memorial Tower (the Italianate clock tower), the Art Deco State Capitol and Tiger Stadium's walls and light banks.
    cLSU: ['#150b26', '#fdd023', (S) => {
      const memorial = R(104, 402, 56, 198, '#d8c49a') + R(96, 396, 72, 10, '#f0e0ba') + clock(132, 432, 14) + R(112, 344, 40, 54, '#d8c49a') + arch(122, 354, 20, 40, '#2a1c3a')
        + R(106, 336, 52, 10, '#f0e0ba') + R(119, 318, 26, 20, '#d8c49a') + P('M115 318L132 296L149 318Z', '#a4502a') + line('M132 296V282', '#f0e0ba', 3)
        + row(3, 112, 15, (x) => R(x, 462, 7, 70, '#8a744c')) + arch(120, 552, 24, 48, '#2a1c3a') + R(40, 548, 64, 52, '#c9b286') + R(160, 548, 64, 52, '#c9b286') + row(6, 48, 30, (x) => arch(x, 562, 14, 38, '#2a1c3a'));
      const cap = '#b7b2c4';
      const capitol = R(244, 520, 190, 80, cap) + R(316, 390, 46, 134, '#c9c4d6') + R(322, 372, 34, 20, cap) + R(328, 356, 22, 18, '#c9c4d6') + P('M328 356L339 336L350 356Z', cap) + line('M339 336V322', '#fdd023', 3)
        + row(3, 323, 13, (x) => line(`M${x + 2} 398V516`, '#5a5470', 4)) + row(6, 256, 30, (x) => R(x, 536, 10, 46, '#3a3450'));
      const stadium = R(700, 482, 250, 118, '#c8b48c') + R(694, 472, 262, 12, '#ecdcb4') + row(8, 712, 30, (x) => arch(x, 498, 18, 46, '#46207a') + arch(x, 552, 18, 48, '#2a1240'))
        + lights(724, 396) + lights(826, 372) + lights(928, 396);
      return capitol + memorial + stadium + trees(S, [[226, 20], [680, 24]], '#16301c');
    }, false],
    // Ayres Hall's collegiate Gothic tower on the Hill, Knoxville's gold Sunsphere and the Henley Street Bridge.
    cTENN: ['#1c0f04', '#ffd9a0', () => {
      const brick = '#9c4a2a', stone = '#e0d3b4';
      const ayres = hills([[0, 540], [90, 516], [210, 514], [330, 560], [420, 600]], '#15240f') + R(40, 470, 190, 56, brick) + row(6, 50, 30, (x) => lancet(x, 482, 12, 32, '#ffd9a0'))
        + R(104, 380, 62, 144, brick) + R(98, 372, 12, 152, '#b35a34') + R(160, 372, 12, 152, '#b35a34') + lancet(122, 394, 26, 54, stone) + lancet(127, 402, 16, 42, '#2a1408') + clock(135, 472, 13)
        + row(4, 98, 20, (x) => R(x, 356, 12, 18, stone)) + R(96, 370, 78, 8, stone) + P('M98 356L104 336L110 356ZM160 356L166 336L172 356Z', stone) + lancet(124, 496, 22, 28, '#2a1408');
      const sphere = '<g>' + line('M826 600L840 436M874 600L860 436M850 600V436M830 560L866 512M870 560L834 512M834 512L862 470M866 512L838 470', '#8d98ad', 4)
        + glow(850, 392, 62, 62, '#ffb020', 0.55) + dot(850, 392, 50, '#d99a1e') + row(5, 814, 18, (x) => line(`M${x} ${392 - Math.sqrt(2500 - (x - 850) ** 2)}V${392 + Math.sqrt(2500 - (x - 850) ** 2)}`, '#ffe08a', 1.5))
        + line('M804 374H896M800 392H900M804 410H896', '#ffe08a', 1.5) + '</g>';
      const bridge = line('M560 548H960', stone, 9) + row(5, 566, 80, (x) => `<path d="M${x} 600Q${x + 40} 536 ${x + 80} 600" fill="none" stroke="${stone}" stroke-width="7"/>`);
      return ayres + bridge + sphere;
    }, false],
    // Tillman Hall's red brick clock tower and Memorial Stadium's bowl, with the Blue Ridge behind.
    cCLEM: ['#1e0d04', '#ffd9a0', () => {
      const brick = '#a2452a', stone = '#ead9bc';
      const tillman = '<g transform="translate(228,0)">' + R(36, 500, 220, 100, brick) + P('M30 500L72 474L114 500ZM180 500L222 474L262 500Z', '#6a3a2a') + row(8, 46, 26, (x) => arch(x, 516, 13, 32, '#ffd9a0') + R(x, 564, 13, 22, '#3a160c'))
        + R(112, 372, 62, 130, brick) + R(106, 364, 74, 12, stone) + clock(143, 398, 17) + row(3, 120, 17, (x) => arch(x, 428, 11, 44, '#2a1008'))
        + R(118, 326, 50, 40, brick) + arch(126, 332, 14, 34, '#2a1008') + arch(146, 332, 14, 34, '#2a1008') + R(112, 318, 62, 10, stone) + P('M116 318L143 262L170 318Z', '#7a4a36') + line('M143 262V244', stone, 3) + '</g>';
      const stadium = '<g transform="translate(-668,0)">' + P('M690 600V500Q720 482 748 500L760 540H880L892 500Q920 482 950 500V600Z', '#6f6a7a') + line('M690 500Q720 482 748 500L760 540H880L892 500Q920 482 950 500', '#f56600', 6)
        + lights(708, 430) + lights(934, 430) + text(820, 578, 19, '#fff', 'DEATH VALLEY') + '</g>';
      return tillman + stadium;
    }, false],
    // Autzen Stadium's low bowl in its grassy berm, University Hall's twin mansard towers, and Spencer Butte behind.
    cORE: ['#04180f', '#fee123', (S) => {
      const hall = R(44, 486, 200, 114, '#c9c0ac') + R(62, 420, 56, 70, '#d8d0bc') + R(170, 420, 56, 70, '#d8d0bc') + P('M56 420L72 372H108L124 420ZM164 420L180 372H216L232 420Z', '#3f4a5c')
        + line('M90 372V354M198 372V354', '#d8d0bc', 3) + R(118, 458, 52, 30, '#bfb6a2') + P('M114 458L144 434L174 458Z', '#3f4a5c')
        + arch(80, 440, 20, 36, '#2a3a2a') + arch(188, 440, 20, 36, '#2a3a2a') + row(7, 54, 27, (x) => arch(x, 502, 13, 34, '#2a3a2a') + arch(x, 552, 13, 34, '#fee123'));
      const autzen = P('M640 600Q690 536 730 536H900Q930 540 960 570V600Z', '#1c5a32') + P('M700 540L678 482Q815 508 952 482L930 540Z', '#8f97a6')
        + line('M678 482Q815 508 952 482', '#fee123', 6) + row(7, 712, 34, (x) => line(`M${x} 500L${x + 2} 536`, '#3f4a5c', 4)) + text(815, 574, 21, '#fee123', 'AUTZEN') + lights(668, 440) + lights(950, 440);
      return hall + autzen + trees(S, [[282, 22], [652, 26]], '#0d3a22');
    }, false],
    // Duke Chapel's single Gothic tower with its four pinnacles and the nave's pointed window, and Cameron Indoor Stadium.
    cDUKE: ['#050d2a', '#9fc4ff', (S) => {
      const stone = '#9b968a', light = '#c6c1b2';
      const chapel = R(108, 340, 76, 260, stone) + R(104, 420, 10, 180, light) + R(178, 420, 10, 180, light)
        + row(4, 104, 25, (x, i) => R(x, i === 0 || i === 3 ? 318 : 330, 9, i === 0 || i === 3 ? 30 : 18, light) + P(`M${x - 1} ${i === 0 || i === 3 ? 318 : 330}L${x + 4.5} ${i === 0 || i === 3 ? 282 : 312}L${x + 10} ${i === 0 || i === 3 ? 318 : 330}Z`, light))
        + lancet(122, 354, 20, 84, '#16204a') + lancet(150, 354, 20, 84, '#16204a') + line('M122 392H142M150 392H170', light, 2) + lancet(132, 464, 28, 62, '#ffd9a0') + lancet(131, 548, 30, 52, '#1a1410')
        + P('M186 600V500L240 464L294 500V600Z', stone) + lancet(222, 508, 36, 76, '#9fc4ff') + line('M240 512V584M222 548H258', '#2a3a6a', 2) + line('M240 464V446M233 452H247', light, 3)
        + R(46, 520, 62, 80, '#86816f') + row(2, 56, 26, (x) => lancet(x, 536, 14, 40, '#ffd9a0'));
      const cameron = P('M700 600V508L740 482H892L932 508V600Z', '#8f8a7c') + R(724, 470, 184, 16, light) + P('M740 470L816 438L892 470Z', '#5a6478')
        + row(5, 736, 34, (x) => lancet(x, 508, 20, 44, '#9fc4ff')) + R(752, 558, 128, 22, '#00206a') + text(816, 575, 17, '#fff', 'CAMERON') + row(3, 770, 36, (x) => lancet(x, 584, 20, 16, '#1a1410'));
      return chapel + cameron + trees(S, [[316, 20], [668, 26], [944, 22]], '#0c2418');
    }, false],
    // The Memorial Campanile, Fraser Hall's twin red-roofed towers with their flags, and Allen Fieldhouse, up on Mount Oread.
    cKU: ['#06102e', '#ffd9a0', () => {
      const lime = '#d9c9a0';
      const hill = hills([[0, 548], [200, 528], [420, 566], [620, 560], [780, 530], [960, 548]], '#14240f');
      const campanile = R(106, 386, 60, 180, lime) + R(100, 376, 72, 14, '#efe2bc') + arch(120, 400, 13, 40, '#2a1c10') + arch(139, 400, 13, 40, '#2a1c10') + clock(136, 468, 14)
        + R(112, 344, 48, 34, lime) + row(3, 118, 13, (x) => arch(x, 350, 9, 26, '#2a1c10')) + R(108, 338, 56, 8, '#efe2bc') + P('M112 338L136 310L160 338Z', '#5f8a7c') + line('M136 310V296', '#efe2bc', 3) + arch(122, 524, 28, 42, '#2a1c10');
      const fraser = R(708, 476, 236, 100, lime) + P('M702 476L730 458H920L950 476Z', '#a8432c')
        + [736, 872].map((x) => R(x, 392, 44, 90, '#e4d5ac') + arch(x + 8, 404, 12, 30, '#2a1c10') + arch(x + 24, 404, 12, 30, '#2a1c10') + P(`M${x - 5} 392L${x + 22} 352L${x + 49} 392Z`, '#a8432c')
          + line(`M${x + 22} 352V318`, '#efe2bc', 3) + R(x + 23, 320, 30, 18, '#0051ba') + R(x + 23, 329, 30, 9, '#e8000d')).join('')
        + row(8, 718, 28, (x) => arch(x, 490, 13, 30, '#2a1c10') + arch(x, 536, 13, 30, '#ffd9a0'));
      const allen = P('M300 600V544Q480 478 660 544V600Z', '#8a7a5c') + line('M300 544Q480 478 660 544', '#efe2bc', 5) + R(372, 552, 216, 26, '#0051ba') + text(480, 571, 17, '#fff', 'ALLEN FIELDHOUSE') + row(7, 390, 28, (x) => arch(x, 582, 13, 18, '#1a1008'));
      return hill + campanile + fraser + allen;
    }, false],
  };

  /* ---------------- neon drawings ---------------- */
  const shapes = {
    buckleaf: 'M300 380C260 280 250 120 300 30C350 120 340 280 300 380ZM300 380C220 340 110 240 90 110C190 140 280 260 300 380ZM300 380C380 340 490 240 510 110C410 140 320 260 300 380ZM300 380C230 400 110 390 30 320C120 280 240 320 300 380ZM300 380C370 400 490 390 570 320C480 280 360 320 300 380ZM300 380Q310 480 280 570',
    winghelmet: 'M90 340C80 160 230 70 350 80C480 90 550 200 540 300L430 310L410 400L300 390Q240 470 130 440ZM100 300C200 300 240 230 330 225C280 180 190 200 110 250M330 225C400 150 470 150 525 210M250 85C330 120 420 130 475 125M430 310L560 330V420H470L410 400M470 420L520 320M315 300a30 30 0 1 0 1 0',
    knot: 'M300 60C420 160 440 310 300 420C160 310 180 160 300 60ZM300 420C440 310 500 340 540 450C430 540 330 520 300 420ZM300 420C160 310 100 340 60 450C170 540 270 520 300 420ZM300 210a110 110 0 1 0 1 0',
    houndhat: 'M40 400Q150 470 300 470T560 400Q520 370 450 380L420 190Q400 100 340 130Q300 160 260 130Q200 100 180 190L150 380Q80 370 40 400ZM160 310Q300 350 440 310M165 355Q300 395 435 355M230 325l40 40M300 330l40 40M370 325l30 30',
    hookem: 'M200 580V430C150 390 130 330 150 270L150 70Q180 40 210 70L220 260Q250 235 280 265Q310 230 345 265Q370 240 390 255L420 70Q450 40 480 70L450 330Q440 390 400 430V580M150 300Q200 350 290 330Q330 320 330 280M200 520H400',
    goalposts: 'M90 40V330H510V40M300 330V560M230 560H370M270 360V530M330 360V530',
    banjo: 'M200 270a140 140 0 1 0 1 0M200 310a100 100 0 1 0 1 0M272 322L470 124M308 358L506 160M470 124L480 70L545 50L560 65L540 130L506 160M482 100L450 80M512 68L492 36M542 112L574 124M165 445L505 110M178 425a12 12 0 1 0 1 0',
    tigerhead: 'M150 190L100 50L220 100Q300 80 380 100L500 50L450 190Q540 300 470 420Q420 520 300 540Q180 520 130 420Q60 300 150 190ZM180 260Q230 240 260 290Q210 310 180 260ZM420 260Q370 240 340 290Q390 310 420 260ZM260 380H340L300 420ZM300 420V460Q260 490 220 460M300 460Q340 490 380 460M300 100V180M250 110L265 170M350 110L335 170M90 330L180 350M100 400L185 390M510 330L420 350M500 400L415 390',
    pines: 'M190 40L290 210H240L330 360H270L370 500H210V580H170V500H10L110 360H50L140 210H90ZM440 130L520 270H480L555 390H510L590 500H460V580H420V500',
    trident: 'M300 580V160M300 20L345 120H320V160H280V120H255ZM120 130V250Q130 340 300 340Q470 340 480 250V130M120 40L165 140H75ZM480 40L525 140H435ZM240 470H360M270 580H330',
    peachbasket: 'M110 150Q300 100 490 150Q300 200 110 150ZM110 150L180 520Q300 560 420 520L490 150M140 300Q300 345 460 300M165 430Q300 470 435 430M210 180L240 538M300 190V545M390 180L360 538M300 100V20',
  };
  const motifs = {
    cOSU: ['buckleaf', '#ff4a5e'], cMICH: ['winghelmet', '#ffcb05'], cND: ['knot', '#ffd23f'], cBAMA: ['houndhat', '#ff4a6a'], cUGA: ['paw', '#ff3040'],
    cTEX: ['hookem', '#ff8a2a'], cLSU: ['goalposts', '#c79bff'], cTENN: ['banjo', '#ff9a2a'], cCLEM: ['tigerhead', '#ff8a2a'], cORE: ['pines', '#4dff8a'],
    cDUKE: ['trident', '#5f8fff'], cKU: ['peachbasket', '#ffc94a'],
  };

  /* ---------------- pieces ---------------- */
  /** A banner that drops or rises into view: `lines` of lettering on a panel. */
  function sign(S, x, y, w, h, fill, ink, edge, lines, frames) {
    const size = Math.min(Math.round(h / (lines.length + 0.9)), Math.floor((w - 40) / (0.8 * Math.max(...lines.map((t) => t.length)))));
    const art = svg(`<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="10" fill="${fill}" stroke="${edge}" stroke-width="6"/>${lines.map((t, i) => text(w / 2, Math.round(h / 2 + size * (i - (lines.length - 1) / 2) * 1.08 + size * 0.35), size, ink, t)).join('')}`, w, h);
    act(S, art, w, h, frames || [[0, x, H + 40], [8, x, H + 40], [18, x, y - 14], [24, x, y], [84, x, y], [94, x, H + 40], [100, x, H + 40]]);
  }
  const person = (shirt, skin, face = '') => svg(`<path d="M24 70L6 22M76 70L94 22" stroke="${skin}" stroke-width="12" stroke-linecap="round"/><path d="M22 130V82Q24 62 50 62T78 82V130Z" fill="${shirt}"/><circle cx="50" cy="40" r="20" fill="${skin}"/>${face}`, 100, 130);
  /** A row of the crowd bouncing along the bottom. */
  function crowd(S, n, shirts, face, { y = 500, w = 78, dur = 0.5 } = {}) {
    const rise = S.kf('0%,6%{translate:0 180px}20%,86%{translate:0 0}96%,100%{translate:0 180px}');
    const hop = S.kf('from{translate:0 0}to{translate:0 -22px}');
    const skins = ['#e8b48a', '#c68a62', '#8d5a3c', '#f1c7a0'];
    for (let i = 0; i < n; i++) {
      const x = Math.round((i * (W - w)) / (n - 1) + S.R(-8, 8));
      S.add(`<div style="position:absolute;left:${x}px;top:${y + Math.round(S.R(-8, 12))}px;width:${w}px;height:${Math.round(w * 1.3)}px;animation:${rise} ${LOOP}s ease-out infinite"><div style="width:100%;height:100%;animation:${hop} ${dur}s ease-in-out -${S.R(0, dur).toFixed(2)}s infinite alternate">${person(shirts[i % shirts.length], skins[i % 4], face)}</div></div>`, true);
    }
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

  /** Our own duck, facing right: white, a yellow bill and feet, a green cap and sweater. */
  const DUCK = '<path d="M74 178l-18 16h40zM130 178l-14 16h42z" fill="#ff9a1f"/><path d="M30 120Q22 96 44 100Q60 106 66 118Q100 100 140 112Q172 130 158 162Q140 186 96 182Q40 178 30 120Z" fill="#fff" stroke="#9aa9bd" stroke-width="3"/><path d="M76 118Q120 100 150 122Q164 142 156 164Q130 184 92 180Q74 150 76 118Z" fill="#154733" stroke="#fee123" stroke-width="5"/><path d="M104 112Q96 78 112 60Q130 42 152 56Q170 72 160 96Q152 112 140 116Z" fill="#fff" stroke="#9aa9bd" stroke-width="3"/><path d="M156 74Q196 72 194 84Q188 94 158 92Q166 96 184 98Q170 110 152 98Z" fill="#ffb21f" stroke="#c9720a" stroke-width="2.5"/><circle cx="142" cy="74" r="7" fill="#15151a"/><circle cx="144" cy="72" r="2.5" fill="#fff"/><path d="M108 62Q112 32 142 36Q162 42 162 58Q136 50 108 62Z" fill="#154733" stroke="#fee123" stroke-width="4"/><path d="M156 52Q184 50 188 62Q170 62 158 62Z" fill="#fee123"/>';

  /* ---------------- one scene per school ---------------- */
  function OSU(S) {
    // Script Ohio: the band writes it out, then the sousaphone struts out to dot the "i". Buckeyes fall around it.
    S.fall('chestnut', 18, 26, 54, [2, 3.4], 360);
    const write = S.kf('0%,6%{stroke-dashoffset:1600}52%,100%{stroke-dashoffset:0}');
    const script = 'M152 66C100 70 88 140 132 140C180 138 196 68 154 66C132 66 128 92 152 94C178 96 200 78 214 58M214 58Q204 100 196 140M199 122C212 92 240 86 238 104Q234 124 232 132Q232 146 250 134L270 100Q262 126 262 134Q266 148 288 132C296 118 308 100 326 100C346 102 340 140 314 140C292 140 294 104 326 100Q340 112 362 106';
    S.svg(`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${[['#ff4a5e', 16, 0.45], ['#fff', 7, 1]].map(([c, w, o]) => `<path d="${script}" stroke="${c}" stroke-width="${w}" opacity="${o}" pathLength="1600" stroke-dasharray="1600 1600" style="animation:${write} ${LOOP}s ease-in-out infinite"/>`).join('')}</g>`, 252, 420, 480, 160, '', true);
    const player = svg('<path d="M62 96L50 138M84 96L100 136" stroke="#e9eef5" stroke-width="13" stroke-linecap="round"/><path d="M52 56Q74 44 94 58L90 102H56Z" fill="#b00" stroke="#fff" stroke-width="3"/><circle cx="74" cy="36" r="15" fill="#e8b48a"/><path d="M60 28V6H88V28Z" fill="#b00" stroke="#fff" stroke-width="2"/><path d="M52 58C18 60 10 104 44 112C74 120 104 100 100 70C98 44 110 34 126 30" fill="none" stroke="#e8c04a" stroke-width="12" stroke-linecap="round"/><ellipse cx="128" cy="24" rx="12" ry="24" fill="#fff3c4" stroke="#e8c04a" stroke-width="6" transform="rotate(35 128 24)"/>', 150, 145);
    const dotAt = [421, 346];
    act(S, player, 120, 116, [[0, 1240, 478], [22, 1240, 478], [40, 760, 478, -8], [46, 690, 470, 8], [52, 620, 478, -8], [60, dotAt[0], dotAt[1] + 20, 0], [66, dotAt[0], dotAt[1], -22, 1.15], [72, dotAt[0], dotAt[1] + 8, 14], [78, dotAt[0], dotAt[1]], [90, dotAt[0], dotAt[1]], [98, 1240, 478], [100, 1240, 478]]);
    burst(S, 478, 428, ['#fff', '#ff4a5e', '#c9ced8'], 66, 18, 200);
    chant(S, ['O', 'H', 'I', 'O'], { y: 40, size: 96, colors: ['#fff', '#ff4a5e', '#fff', '#ff4a5e'], step: 9, gap: 54 });
    trim(S, '#b00', '#9a9a9a');
  }
  function MICH(S) {
    // "GO BLUE, M CLUB SUPPORTS YOU": the banner goes up at midfield and the team leaps to touch it as they run under.
    S.spots('#ffcb05', 2.2);
    S.svg('<path d="M292 520V600M668 520V600" stroke="#c9ced8" stroke-width="9" stroke-linecap="round"/>', 0, 0, W, H, '', true);
    const jumper = (shirt) => svg(`<path d="M46 96L30 132M62 96L82 124" stroke="#ffcb05" stroke-width="13" stroke-linecap="round"/><path d="M44 54L26 14M66 54L86 12" stroke="${shirt}" stroke-width="12" stroke-linecap="round"/><path d="M36 50Q54 40 72 50L68 100H40Z" fill="${shirt}"/><circle cx="54" cy="30" r="17" fill="#00274c"/><path d="M40 24Q54 8 68 24M54 14V28" stroke="#ffcb05" stroke-width="4" fill="none"/>`, 110, 140);
    for (let i = 0; i < 6; i++) {
      const at = 14 + i * 9;
      act(S, jumper('#123a6b'), 88, 112, [[0, -320, 486], [at, -320, 486], [at + 10, 230, 486, 6], [at + 16, 430, 368, 12], [at + 22, 640, 486, -6], [at + 34, 1240, 486], [100, 1240, 486]]);
      burst(S, 478, 420, ['#ffcb05', '#fff'], at + 16, 7, 110);
    }
    sign(S, 270, 440, 420, 112, '#ffcb05', '#00274c', '#00274c', ['GO BLUE', 'M CLUB SUPPORTS YOU']);
    S.fireworks([[120, 130, '#ffcb05', 0], [840, 110, '#5f9bff', 0.6], [480, 70, '#ffcb05', 1.2]]);
    chant(S, ['HAIL!', 'TO THE', 'VICTORS'], { y: 40, size: 58, colors: ['#ffcb05', '#fff', '#ffcb05'], step: 12 });
    S.confetti(['#ffcb05', '#00274c', '#fff'], 24);
  }
  function ND(S) {
    // "Play Like A Champion Today": the gold sign over the tunnel steps, slapped on the way out, and shamrocks in the air.
    S.wash('#c99700', 1.6);
    S.rise('shamrock', 12, 24, 48);
    sign(S, 290, 452, 380, 120, '#f5c518', '#0c2340', '#fff', ['PLAY LIKE A', 'CHAMPION', 'TODAY']);
    const hand = svg('<path d="M34 120V66L16 46Q8 34 18 30Q26 28 38 46L34 12Q40 2 48 12L52 48L56 6Q66-2 70 8L68 50L80 14Q90 8 92 18L82 58L94 40Q104 36 104 46L84 92V120Z" fill="#e8b48a" stroke="#6b4423" stroke-width="3" stroke-linejoin="round"/><path d="M28 118H90V150H28Z" fill="#c99700" stroke="#fff" stroke-width="3"/>', 120, 150);
    [[26, 210, 1], [40, 470, -1], [54, 300, 1], [68, 560, -1]].forEach(([at, x, side]) => {
      act(S, hand, 88, 110, [[0, x - side * 200, 660, -40 * side], [at, x - side * 200, 660, -40 * side], [at + 6, x + 40, 420, 10 * side, 1.15], [at + 8, x + 46, 436, 14 * side], [at + 16, x - side * 200, 660, -40 * side], [100, x - side * 200, 660, -40 * side]]);
      burst(S, x + 85, 462, ['#ffd23f', '#fff'], at + 6, 10, 130);
    });
    S.fireworks([[140, 130, '#ffd23f', 0], [820, 120, '#4dffb0', 0.7], [480, 70, '#fff', 1.4]]);
    chant(S, ['GO', 'IRISH!'], { y: 40, size: 84, colors: ['#ffd23f', '#4dffb0'], step: 11 });
    S.confetti(['#c99700', '#0c2340', '#00843d', '#fff'], 24);
  }
  function BAMA(S) {
    // "Roll Tide": a crimson tide rolls clean across the field with Big Al's elephants charging ahead of it.
    const surf = S.kf('0%,4%{translate:-1500px 0}46%{translate:-220px 0}70%{translate:120px 0}100%{translate:1180px 0}');
    let crest = 'M0 600V552';
    for (let x = 0; x < 1120; x += 160) crest += `C${x + 30} ${522} ${x + 90} ${482} ${x + 150} ${502}C${x + 112} ${504} ${x + 100} ${532} ${x + 160} 552`;
    S.svg(`<path d="${crest}L1400 552V600Z" fill="#9e1b32"/><path d="${crest}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M0 578q80-22 160 0t160 0t160 0t160 0t160 0t160 0t160 0t160 0" fill="none" stroke="#e85a72" stroke-width="6"/>`, 0, 0, 1400, H, `${surf} ${LOOP}s ease-in-out infinite`, true);
    K.cross(S, 'elephant', { y: 420, w: 160, count: 3, gap: 11, start: 18, dur: 56, bob: 22, tilt: 6 });
    K.sea(S, '#7a0f24', 0.96, 56);
    for (let i = 0; i < 4; i++) burst(S, 160 + i * 220, 570, ['#fff', '#ff8fa0', '#9e1b32'], 22 + i * 12, 14, 180);
    // Houndstooth along the top, the Bear's hat pattern.
    const tooth = 'M0 0h16v16H0zM16 0L32 16H24L16 8ZM0 16L16 32V24L8 16ZM24 16h8v8zM16 24v8h8z';
    S.svg(`<defs><pattern id="fx-hound" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#fff"/><path d="${tooth}" fill="#15151a"/></pattern></defs><rect x="-480" y="0" width="1920" height="32" fill="url(#fx-hound)"/><path d="M-480 34H1440" stroke="#9e1b32" stroke-width="6"/>`, 0, 0, W, H, '', true, 'top:var(--sky,0px);');
    chant(S, ['ROLL', 'TIDE', 'ROLL!'], { y: 56, size: 80, colors: ['#fff', '#ff5a72', '#fff'], step: 13 });
    S.confetti(['#9e1b32', '#fff', '#828a8f'], 20);
  }
  function UGA(S) {
    // Ringing the Chapel Bell, with Uga in a red sweater between the hedges.
    S.wash('#ba0c2f', 1.2);
    const swing = S.kf('0%,100%{rotate:-26deg}50%{rotate:26deg}');
    S.svg(`<path d="M382 600V368M578 600V368" stroke="#7a4a28" stroke-width="16"/><path d="M368 372H592" stroke="#8a5a32" stroke-width="20" stroke-linecap="round"/>`
      + `<g style="transform-origin:480px 372px;animation:${swing} 1.2s ease-in-out infinite"><path d="M480 372V396" stroke="#3a2a1a" stroke-width="14"/><path d="M448 396Q480 380 512 396Q520 470 548 500H412Q440 470 448 396Z" fill="#c9962f" stroke="#ffe9a8" stroke-width="5" stroke-linejoin="round"/><path d="M420 490H540M452 418Q480 406 508 418" stroke="#8a6414" stroke-width="5" fill="none"/><circle cx="480" cy="514" r="17" fill="#6a4a12"/></g>`, 0, 0, W, H, '', true);
    const ring = S.kf('0%{transform:scale(.4);opacity:.9}100%{transform:scale(2.4);opacity:0}');
    for (let i = 0; i < 4; i++) S.add(`<div style="position:absolute;left:400px;top:370px;width:160px;height:160px;border-radius:50%;border:6px solid #ffe9a8;box-sizing:border-box;animation:${ring} 1.2s ease-out ${(i * 0.3).toFixed(1)}s infinite"></div>`);
    // A white English bulldog: wide head, folded ears, heavy jowls, red sweater and spiked collar.
    const uga = svg('<path d="M46 206Q36 150 76 132H164Q204 150 194 206Z" fill="#ba0c2f" stroke="#fff" stroke-width="4"/><path d="M60 176V214H92V186M180 176V214H148V186" fill="#f4f1ea" stroke="#9a948a" stroke-width="3"/>'
      + '<path d="M58 44Q22 30 20 72Q34 84 60 74ZM182 44Q218 30 220 72Q206 84 180 74Z" fill="#e8dfd2" stroke="#9a948a" stroke-width="3"/>'
      + '<path d="M50 70Q52 28 120 28T190 70Q214 118 190 140Q170 156 150 140Q136 156 120 148Q104 156 90 140Q70 156 50 140Q26 118 50 70Z" fill="#faf8f3" stroke="#9a948a" stroke-width="4"/>'
      + '<path d="M72 74q14-10 28 0M140 74q14-10 28 0" stroke="#b9b2a6" stroke-width="4" fill="none"/><circle cx="88" cy="86" r="8" fill="#2a1c14"/><circle cx="152" cy="86" r="8" fill="#2a1c14"/>'
      + '<path d="M100 100Q120 90 140 100Q136 116 120 118Q104 116 100 100Z" fill="#2a1c14"/><path d="M120 118V126M76 132Q100 112 120 126Q140 112 164 132" stroke="#7a7268" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M108 136h24v10q-12 10-24 0z" fill="#e87a8a"/>'
      + '<path d="M66 148Q120 176 174 148" stroke="#15151a" stroke-width="13" fill="none"/>' + [76, 98, 120, 142, 164].map((x, i) => `<path d="M${x - 5} ${[156, 162, 165, 162, 156][i]}l5 -14 5 14z" fill="#e9eef5"/>`).join(''), 240, 220);
    rear(S, uga, 150, 180, 165, { at: 10, top: 404 });
    rear(S, uga, 630, 180, 165, { at: 20, top: 404 });
    const grow = S.kf('0%,4%{translate:0 80px}16%,88%{translate:0 0}98%,100%{translate:0 80px}');
    let hedge = '';
    for (let x = -10; x < 990; x += 26) hedge += `<circle cx="${x}" cy="${Math.round(572 + S.R(-6, 6))}" r="${Math.round(S.R(18, 24))}"/>`;
    S.svg(`<g fill="#1f5c2c">${hedge}<rect x="-10" y="574" width="980" height="30"/></g><g fill="#3f8f48">${Array.from({ length: 60 }, () => `<circle cx="${Math.round(S.R(0, 960))}" cy="${Math.round(S.R(562, 596))}" r="3.5"/>`).join('')}</g>`, 0, 0, W, H, `${grow} ${LOOP}s ease-out infinite`, true);
    chant(S, ['GO', 'DAWGS!', 'SIC', '’EM!'], { y: 40, size: 70, colors: ['#fff', '#ff4256'], step: 11 });
    S.confetti(['#ba0c2f', '#111', '#fff'], 24);
  }
  function TEX(S) {
    // The Tower goes orange: searchlights, Bevo strolls the field, and Smokey the cannon fires.
    S.wash('#bf5700', 1.6);
    const sweep = S.kf('from{rotate:-14deg}to{rotate:14deg}');
    [134, 250].forEach((x, i) => S.add(`<div style="position:absolute;left:${x - 60}px;bottom:0;width:120px;height:700px;transform-origin:50% 100%;background:linear-gradient(to top,rgba(255,138,42,.75),transparent);clip-path:polygon(45% 100%,55% 100%,100% 0,0 0);animation:${sweep} 2.4s ease-in-out -${i * 1.2}s infinite alternate"></div>`));
    // Bevo, a longhorn: burnt orange and white, with horns wider than his body is tall.
    const bevo = svg('<path d="M46 118L38 196M88 130L86 196M196 130L200 196M232 118L244 196" stroke="#a04a14" stroke-width="17" stroke-linecap="round"/><path d="M30 100Q30 70 90 72L200 70Q258 70 256 112Q254 148 200 146H88Q34 146 30 100Z" fill="#bf5700" stroke="#ffd0a0" stroke-width="3"/><path d="M96 74Q140 92 128 144H168Q184 100 156 72Z" fill="#fff4e4"/><path d="M252 88Q284 100 274 170" stroke="#a04a14" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M262 168l16 22 6-24z" fill="#5a2a0a"/>'
      + '<path d="M52 62C20 66-6 52-14 10C8 34 30 36 56 38M92 62C124 66 150 52 158 10C136 34 114 36 88 38" fill="none" stroke="#f4e8cc" stroke-width="13" stroke-linecap="round"/><path d="M46 44Q72 26 98 44L90 108Q72 128 54 108Z" fill="#a8500a" stroke="#ffd0a0" stroke-width="3"/><path d="M62 50h20l-5 50h-10z" fill="#fff4e4"/><ellipse cx="72" cy="108" rx="20" ry="14" fill="#e8c4a0"/><circle cx="64" cy="108" r="3.5" fill="#3a1c0a"/><circle cx="80" cy="108" r="3.5" fill="#3a1c0a"/><circle cx="60" cy="70" r="4.5" fill="#15100c"/><circle cx="84" cy="70" r="4.5" fill="#15100c"/>', 290, 205);
    const step = S.kf('from{translate:0 0;rotate:-1.5deg}to{translate:0 -10px;rotate:1.5deg}');
    act(S, `<div style="width:100%;height:100%;animation:${step} .45s ease-in-out infinite alternate">${bevo}</div>`, 270, 190, [[0, 1220, 394], [6, 1220, 394], [40, 340, 394], [72, 340, 394], [96, -520, 394], [100, -520, 394]]);
    S.svg(`<image href="${S.src('cannon')}" x="40" y="476" width="180" height="123"/>`, 0, 0, W, H, '', true);
    volley(S, 170, 450, [24, 52, 76]);
    S.fireworks([[200, 120, '#ff8a2a', 0], [800, 110, '#fff', 0.5], [640, 60, '#ff8a2a', 1.2], [360, 60, '#fff', 1.8]]);
    chant(S, ['HOOK', '’EM', 'HORNS!'], { y: 40, size: 66, colors: ['#ff8a2a', '#fff', '#ff8a2a'], step: 12 });
    S.confetti(['#bf5700', '#fff', '#333f48'], 24);
  }
  function LSU(S) {
    // Saturday night in Death Valley: Mike the Tiger paces the field under the lights and roars.
    S.spots('#461d7c', 2.2);
    S.spots('#fdd023', 3.1);
    const mike = svg('<path d="M268 90Q318 80 306 34Q302 12 282 22" fill="none" stroke="#f28a1e" stroke-width="18" stroke-linecap="round"/><path d="M92 120L76 172M128 124L132 172M216 124L208 172M250 118L270 172" stroke="#f28a1e" stroke-width="22" stroke-linecap="round"/><path d="M68 96Q80 60 160 66Q258 60 274 100Q278 140 226 142H112Q66 140 68 96Z" fill="#f28a1e" stroke="#ffd9a0" stroke-width="3"/><path d="M100 132Q170 152 240 132" stroke="#fff4e4" stroke-width="16" fill="none" stroke-linecap="round"/>'
      + '<path d="M130 66l10 30M160 66l4 38M190 66l-2 36M220 70l-8 30M246 80l-14 24M288 66l24 -6M292 36l20 6" stroke="#15100c" stroke-width="9" stroke-linecap="round"/>'
      + '<circle cx="30" cy="34" r="17" fill="#f28a1e" stroke="#15100c" stroke-width="6"/><circle cx="104" cy="34" r="17" fill="#f28a1e" stroke="#15100c" stroke-width="6"/><circle cx="66" cy="80" r="52" fill="#f28a1e" stroke="#ffd9a0" stroke-width="3"/><path d="M66 30v24M44 36l8 20M88 36l-8 20M16 72l22 6M18 96l22 -2M116 72l-22 6M114 96l-22 -2" stroke="#15100c" stroke-width="7" stroke-linecap="round"/>'
      + '<ellipse cx="46" cy="72" rx="9" ry="7" fill="#ffe23a"/><ellipse cx="86" cy="72" rx="9" ry="7" fill="#ffe23a"/><circle cx="46" cy="72" r="3.5" fill="#15100c"/><circle cx="86" cy="72" r="3.5" fill="#15100c"/><ellipse cx="66" cy="104" rx="30" ry="24" fill="#fff4e4"/><path d="M56 90h20l-10 11z" fill="#c85a6a"/><path d="M46 106Q66 100 86 106Q82 130 66 130T46 106Z" fill="#5a1420"/><path d="M52 108l5 11 5 -10M70 109l5 10 5 -11" fill="#fff"/>', 320, 185);
    const pace = S.kf('from{translate:0 0}to{translate:0 -8px}');
    act(S, `<div style="width:100%;height:100%;animation:${pace} .4s ease-in-out infinite alternate">${mike}</div>`, 320, 185, [[0, 1240, 400], [6, 1240, 400], [34, 330, 400], [40, 330, 400], [43, 316, 388, -5, 1.18], [68, 316, 388, -5, 1.18], [72, 330, 400], [96, -560, 400], [100, -560, 400]]);
    const roar = S.kf('0%,42%{scale:.3;opacity:0}46%{opacity:1}68%{scale:2.4;opacity:0}100%{scale:.3;opacity:0}');
    for (let i = 0; i < 3; i++) S.svg(`<g fill="none" stroke="#fdd023" stroke-width="7" stroke-linecap="round" style="transform-origin:382px 488px;animation:${roar} ${LOOP}s ease-out ${(i * 0.3).toFixed(1)}s infinite"><path d="M312 440Q282 488 312 536M452 440Q482 488 452 536"/></g>`, 0, 0, W, H, '', true);
    chant(S, ['GEAUX', 'TIGERS!'], { y: 40, size: 80, colors: ['#fdd023', '#c79bff'], step: 11 });
    trim(S, '#461d7c', '#fdd023');
    S.confetti(['#461d7c', '#fdd023', '#fff'], 24);
  }
  function TENN(S) {
    // Rocky Top: the Smokies at dusk, the checkerboard end zone, Smokey howling and the Vol Navy on the river.
    far(S, '<path d="M-20 600V452Q90 380 190 440Q290 350 400 430Q500 372 600 436Q720 340 840 430Q910 400 980 430V600Z" fill="#3a4a7a" opacity=".8"/><path d="M-20 600V500Q120 430 260 500Q380 440 520 500Q660 446 780 500Q880 462 980 496V600Z" fill="#25345c"/>');
    const roll = S.kf('0%,4%{translate:0 140px}16%,88%{translate:0 0}98%,100%{translate:0 140px}');
    let checks = '';
    for (let row = 0; row < 2; row++) for (let i = 0; i < 24; i++) if ((i + row) % 2 === 0) checks += `<rect x="${i * 40}" y="${556 + row * 22}" width="40" height="22" fill="#ff8200"/>`;
    S.svg(`<rect y="556" width="960" height="44" fill="#fff"/>${checks}`, 0, 0, W, H, `${roll} ${LOOP}s ease-out infinite`);
    // Smokey, a bluetick coonhound: white speckled blue-grey, black saddle, long ears, nose to the sky.
    const smokey = svg('<path d="M60 206Q52 150 84 128Q108 116 132 130Q160 150 152 206Z" fill="#aab4c4" stroke="#fff" stroke-width="3"/><path d="M120 134Q160 152 152 200Q128 190 116 160Z" fill="#1c2030"/><path d="M68 206h30M112 206h34" stroke="#c98a4a" stroke-width="14" stroke-linecap="round"/><path d="M82 132Q66 96 88 66L128 16Q140 6 150 18Q158 30 146 40L124 74Q136 106 116 134Z" fill="#c3ccd9" stroke="#fff" stroke-width="3"/><circle cx="145" cy="20" r="11" fill="#15151a"/><path d="M126 44L150 44" stroke="#5a1420" stroke-width="7" stroke-linecap="round"/><path d="M86 66C54 78 50 132 72 150C90 144 98 108 104 84Z" fill="#1c2030" stroke="#c98a4a" stroke-width="5"/><path d="M104 62q8-8 16-4" stroke="#1c2030" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#5a6a86"><circle cx="86" cy="176" r="4"/><circle cx="104" cy="190" r="4"/><circle cx="96" cy="152" r="3.5"/><circle cx="116" cy="88" r="3.5"/><circle cx="120" cy="178" r="3"/></g>', 200, 220);
    rear(S, smokey, 372, 200, 220, { at: 8, top: 370 });
    const howl = S.kf('0%,26%{opacity:0;scale:.4}34%,80%{opacity:1;scale:1}88%,100%{opacity:0;scale:1}');
    S.add(`<div style="position:absolute;left:540px;top:392px;font-size:34px;font-weight:900;font-style:italic;color:#ffd0a0;animation:${howl} ${LOOP}s ease-out infinite">AROOOO!</div>`, true);
    const boat = svg('<path d="M12 74H188L162 108H40Z" fill="#fff" stroke="#ff8200" stroke-width="5"/><path d="M62 74V50H130L146 74Z" fill="#e9eef5"/><path d="M80 58h14v12H80zM106 58h14v12h-14z" fill="#25345c"/><path d="M152 74V12" stroke="#c9ced8" stroke-width="5"/><path d="M152 14L194 26L152 40Z" fill="#ff8200"/>', 200, 110);
    const bob = S.kf('from{rotate:-4deg;translate:0 0}to{rotate:4deg;translate:0 -8px}');
    [[-240, 210, 8, true], [1000, 690, 20, false]].forEach(([from, to, at, right]) => act(S, `<div style="width:100%;height:100%;animation:${bob} .8s ease-in-out infinite alternate;scale:${right ? 1 : -1} 1">${boat}</div>`, 190, 105, [[0, from, 492], [at, from, 492], [at + 30, to, 492], [76, to, 492], [97, from, 492], [100, from, 492]]));
    K.sea(S, '#2a6aa8', 0.92, 40);
    S.rise('musical-note', 8, 24, 44);
    chant(S, ['ROCKY', 'TOP!'], { y: 40, size: 84, colors: ['#ff8200', '#fff'], step: 10 });
    S.confetti(['#ff8200', '#fff', '#58595b'], 22);
  }
  function CLEM(S) {
    // Running Down the Hill: a rub of Howard's Rock, the cannon booms and the orange pours down the slope.
    far(S, '<path d="M-20 600V470L110 420L200 456L330 396L470 458L600 412L700 452L840 402L980 450V600Z" fill="#3a4470" opacity=".85"/>');
    const hill = S.kf('0%,2%{translate:0 240px}14%,90%{translate:0 0}99%,100%{translate:0 240px}');
    S.svg('<path d="M300 600Q420 560 520 500Q640 424 780 404Q880 398 990 420V600Z" fill="#2e7a34"/><path d="M360 586Q520 530 640 452Q740 408 880 408" fill="none" stroke="#6fbf5a" stroke-width="5" stroke-dasharray="18 16"/>', 0, 0, W, H, `${hill} ${LOOP}s ease-out infinite`, true);
    const runner = (n) => svg(`<path d="M44 82L22 112M58 82L82 104" stroke="#f56600" stroke-width="13" stroke-linecap="round"/><path d="M42 50L18 66M62 48L86 30" stroke="#e8b48a" stroke-width="10" stroke-linecap="round"/><path d="M34 44Q52 34 70 44L64 86H40Z" fill="#f56600" stroke="#fff" stroke-width="2"/><circle cx="56" cy="24" r="16" fill="#f56600" stroke="#fff" stroke-width="2"/>${text(52, 72, 22, '#fff', String(n))}`, 104, 120);
    [2, 11, 5, 23, 44, 7, 98].forEach((n, i) => {
      const at = 16 + i * 6, w = 78;
      act(S, runner(n), w, 90, [[0, 1220, 300], [at, 1220, 300], [at + 8, 840, 328, -12], [at + 14, 700, 356, 4], [at + 20, 580, 410, -14], [at + 26, 420, 486, 6], [at + 38, -320, 500], [100, -320, 500]]);
    });
    // Howard's Rock on its pedestal, with a hand rubbing it for luck.
    const shine = S.kf('from{opacity:.25}to{opacity:.85}');
    S.svg(`<g transform="translate(345,0)"><ellipse cx="200" cy="480" rx="76" ry="52" fill="#ffd23f" style="filter:blur(20px);animation:${shine} .5s ease-in-out infinite alternate"/><path d="M152 600V516H248V600Z" fill="#d8d2c2" stroke="#8a8478" stroke-width="4"/><path d="M158 514L150 482L178 452L214 458L248 478L242 514Z" fill="#c9a67a" stroke="#f4e0bc" stroke-width="5" stroke-linejoin="round"/><path d="M178 452L196 486L150 482M196 486L242 514M196 486L214 458" fill="none" stroke="#8a6a46" stroke-width="3"/>${text(200, 556, 15, '#6a3a10', 'HOWARD’S')}${text(200, 578, 15, '#6a3a10', 'ROCK')}</g>`, 0, 0, W, H, '', true);
    const rub = S.kf('0%,100%{translate:-16px 0;rotate:-12deg}50%{translate:16px 4px;rotate:12deg}');
    S.svg('<path d="M30 0V34Q14 40 16 56L24 70L30 52L34 78L42 54L48 80L56 54L62 74L66 40Q66 30 56 28V0Z" fill="#e8b48a" stroke="#6b4423" stroke-width="3" stroke-linejoin="round"/>', 505, 390, 80, 90, `${rub} .6s ease-in-out infinite`, true);
    S.svg(`<image href="${S.src('cannon')}" x="756" y="318" width="150" height="102"/>`, 0, 0, W, H, `${hill} ${LOOP}s ease-out infinite`, true);
    volley(S, 862, 290, [20, 48, 72]);
    chant(S, ['C', 'L', 'E', 'M', 'S', 'O', 'N'], { y: 40, size: 80, colors: ['#f56600', '#fff'], step: 6, gap: 10 });
    S.confetti(['#f56600', '#522d80', '#fff'], 24);
  }
  function ORE(S) {
    // The Duck rides out on a motorcycle, then does push-ups while the crowd counts along.
    S.wash('#154733', 1.4);
    const moto = svg(`<g transform="translate(70,0) scale(.72)">${DUCK}</g><path d="M62 160L112 112H178L216 132L246 160Z" fill="#154733" stroke="#fee123" stroke-width="5" stroke-linejoin="round"/><path d="M236 160L206 92L184 86" fill="none" stroke="#c9ced8" stroke-width="10" stroke-linecap="round"/><path d="M70 170H160" stroke="#c9ced8" stroke-width="12" stroke-linecap="round"/><g fill="#15151a" stroke="#c9ced8" stroke-width="9"><circle cx="62" cy="170" r="36"/><circle cx="240" cy="170" r="36"/></g><path d="M62 142v56M34 170h56M240 142v56M212 170h56" stroke="#8d98ad" stroke-width="3"/>`, 290, 210);
    act(S, moto, 290, 210, [[0, -560, 390], [4, -560, 390], [22, 220, 390, -2], [28, 420, 372, -14], [40, 1260, 390], [100, 1260, 390]]);
    for (let i = 0; i < 5; i++) burst(S, 120 + i * 180, 590, ['#c9ced8', '#fee123'], 10 + i * 5, 9, 110);
    // Push-ups: the duck pumps up and down, one number for each.
    const push = S.kf('0%,100%{translate:0 0;scale:1 1}50%{translate:0 34px;scale:1.16 .74}');
    act(S, `<div style="width:100%;height:100%;transform-origin:50% 100%;animation:${push} .5s ease-in-out infinite">${svg(DUCK, 200, 200)}</div>`, 200, 200,
      [[0, 380, 660], [38, 380, 660], [46, 380, 380], [88, 380, 380], [96, 380, 660], [100, 380, 660]]);
    chant(S, ['1', '2', '3', '4', '5', '6', '7!'], { y: 40, size: 70, colors: ['#fee123', '#4dff8a'], at: 46, step: 5, gap: 26 });
    S.confetti(['#154733', '#fee123', '#fff'], 24);
  }
  function DUKE(S) {
    // The Cameron Crazies: blue-painted faces bouncing in front of a victory bonfire of benches, and K-ville's tents.
    S.spots('#2a5cff', 1.8);
    K.flames(S, ['#003087', '#4fa3ff'], 10, 100);
    const bench = '<g stroke="#c9963f" stroke-width="10" stroke-linecap="round"><path d="M420 590L530 520M540 590L430 520M400 566H560"/><path d="M440 530v-22M520 530v-22M430 510H530" stroke="#e8b86a"/></g>';
    S.svg(bench, 0, 0, W, H, '', true);
    const tent = (x, c) => `<path d="M${x} 600L${x + 70} 520L${x + 140} 600Z" fill="${c}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M${x + 70} 520L${x + 52} 600H${x + 88}Z" fill="#05102e"/>`;
    const pitch = S.kf('0%,4%{translate:0 100px}14%,90%{translate:0 0}99%,100%{translate:0 100px}');
    S.svg(tent(8, '#1d4fc0') + tent(812, '#1d4fc0') + tent(112, '#00307f') + tent(708, '#00307f'), 0, 0, W, H, `${pitch} ${LOOP}s ease-out infinite`, true);
    crowd(S, 9, ['#1d4fc0', '#fff', '#00307f'], '<path d="M30 40Q50 30 70 40Q68 62 50 60Q32 62 30 40Z" fill="#1d5fe0"/><circle cx="43" cy="38" r="3" fill="#fff"/><circle cx="57" cy="38" r="3" fill="#fff"/><path d="M42 50q8 8 16 0" stroke="#fff" stroke-width="3" fill="none"/>', { y: 522, w: 64, dur: 0.34 });
    chant(S, ['LET’S', 'GO', 'DUKE!'], { y: 40, size: 74, colors: ['#fff', '#6f9fff', '#fff'], step: 12 });
    S.confetti(['#003087', '#fff', '#6f9fff'], 28);
  }
  function KU(S) {
    // "Rock Chalk, Jayhawk, KU!", slow and then rolling, while the crowd waves the wheat.
    S.wash('#0051ba', 1.6);
    const wave = S.kf('from{rotate:-13deg}to{rotate:13deg}');
    const grow = S.kf('0%,4%{translate:0 180px}18%,90%{translate:0 0}99%,100%{translate:0 180px}');
    const stalk = (x, h, d) => {
      let grains = '';
      for (let j = 0; j < 5; j++) grains += `<ellipse cx="${x - 7}" cy="${600 - h + j * 13}" rx="5" ry="10" transform="rotate(-30 ${x - 7} ${600 - h + j * 13})"/><ellipse cx="${x + 7}" cy="${600 - h + j * 13}" rx="5" ry="10" transform="rotate(30 ${x + 7} ${600 - h + j * 13})"/>`;
      return `<g style="transform-origin:${x}px 600px;animation:${wave} 1s ease-in-out ${d}s infinite alternate" fill="#f2c53d"><path d="M${x} 600V${600 - h}M${x} ${600 - h - 6}v-18" stroke="#d99a1e" stroke-width="4"/><ellipse cx="${x}" cy="${600 - h - 6}" rx="5" ry="11"/>${grains}</g>`;
    };
    let wheat = '';
    for (let x = 6; x < 960; x += 24) wheat += stalk(x, Math.round(x > 290 && x < 670 ? S.R(14, 24) : S.R(40, 86)), -(x / 520).toFixed(2));
    S.svg(wheat, 0, 0, W, H, `${grow} ${LOOP}s ease-out infinite`, true);
    S.rise('basketball', 5, 30, 48);
    chant(S, ['ROCK', 'CHALK'], { y: 6, size: 56, colors: ['#fff', '#fff'], at: 6, step: 12 });
    chant(S, ['JAY', 'HAWK'], { y: 74, size: 56, colors: ['#6fa8ff', '#6fa8ff'], at: 34, step: 12 });
    chant(S, ['K', 'U!'], { y: 402, size: 84, colors: ['#ff4256', '#ffc82d'], at: 62, step: 8 });
    S.confetti(['#0051ba', '#e8000d', '#ffc82d', '#fff'], 22);
  }

  // Filed under college football; js/fx-teams.js hands the same school's scene to its other college sports.
  const T = (id, key, glowColor, eyebrow, icon, draw) => ['ncaaf', id, key, glowColor, eyebrow, icon, draw];
  K.add({
    towns, shapes, motifs,
    big: ['buckleaf', 'knot', 'tigerhead'],
    teams: [
      T('194', 'cOSU', '#bb0000', 'Script Ohio', 'chestnut', OSU), T('130', 'cMICH', '#1f5fb8', 'Go Blue!', 'trumpet', MICH), T('87', 'cND', '#c99700', 'Play like a champion', 'shamrock', ND),
      T('333', 'cBAMA', '#9e1b32', 'Roll Tide', 'elephant', BAMA), T('61', 'cUGA', '#ba0c2f', 'Ring the Chapel Bell', 'bell', UGA), T('251', 'cTEX', '#bf5700', 'Light the Tower', 'drum', TEX),
      T('99', 'cLSU', '#461d7c', 'Saturday night in Death Valley', 'tiger-face', LSU), T('2633', 'cTENN', '#ff8200', 'Rocky Top', 'sailboat', TENN), T('228', 'cCLEM', '#f56600', 'Down the Hill', 'cannon', CLEM),
      T('2483', 'cORE', '#157a3a', 'Push-ups!', 'duck', ORE), T('150', 'cDUKE', '#1d4fc0', 'The Crazies erupt', 'smiling-face-with-horns', DUKE), T('2305', 'cKU', '#0051ba', 'Rock Chalk', 'basketball', KU),
    ],
  });
})(window.HP);
