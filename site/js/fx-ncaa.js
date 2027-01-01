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
    // Burton Memorial Tower's limestone shaft and clock, and the Big House's board and lights.
    cMICH: ['#071228', '#ffcb05', () => {
      const burton = R(108, 372, 66, 228, '#b9b2a2') + R(118, 346, 46, 28, '#cfc8b6') + R(128, 332, 26, 16, '#b9b2a2')
        + row(3, 116, 20, (x) => R(x, 384, 10, 34, '#23304d')) + clock(141, 448, 18) + row(3, 118, 18, (x) => R(x, 478, 8, 100, '#6f6a60'));
      // The stadium's big board and lights; the bowl itself is the scene's.
      const board = line('M736 600V470M884 600V470', '#8d98ad', 9) + R(700, 392, 220, 92, '#0e1a36', 'stroke="#ffcb05" stroke-width="4"') + text(812, 430, 28, '#ffcb05', 'MICHIGAN') + text(812, 464, 20, '#fff', 'THE BIG HOUSE') + lights(672, 420) + lights(946, 420);
      return burton + board;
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
    // Memorial Tower (tan stucco, a clock on each face, paired belfry arches, an octagonal lantern and dome) and the State Capitol, stepped
    // limestone over a wide low base. Both are from photographs. The Tiger behind them is the scene's own.
    cLSU: ['#150b26', '#fdd023', (S) => {
      const t = '#d9b678', d = '#a8824a', o = '#2a1c3a';
      const memorial = R(58, 470, 62, 130, t) + R(108, 470, 12, 130, d) + R(66, 478, 42, 122, '#b9855a') + R(52, 462, 74, 9, '#f0d9a4') + clock(87, 500, 15) + R(84, 540, 7, 24, o)
        + R(63, 418, 52, 45, t) + R(105, 418, 10, 45, d) + arch(72, 428, 14, 35, o) + arch(90, 428, 14, 35, o) + R(56, 410, 66, 9, '#f0d9a4') + [60, 118].map((x) => dot(x, 405, 5, d)).join('')
        + P('M70 410V384L77 378H101L108 384V410Z', t) + arch(77, 388, 9, 22, o) + arch(93, 388, 9, 22, o) + R(66, 374, 46, 6, '#f0d9a4') + P('M70 374Q72 352 89 349Q106 352 108 374Z', d) + line('M89 349V338', '#f0d9a4', 3);
      const c = '#cdc6b4', e = '#9c94a0';
      const capitol = R(776, 556, 176, 44, e) + R(808, 544, 112, 56, c) + row(5, 782, 9, (x) => R(x, 566, 4, 28, '#3a3450')) + row(5, 922, 6, (x) => R(x, 566, 3, 28, '#3a3450'))
        + R(838, 400, 52, 200, c) + R(880, 400, 10, 200, e) + row(5, 844, 9, (x) => row(13, 0, 1, (_, j) => R(x, 410 + j * 10, 4, 6, '#3a3450'))) + R(844, 384, 40, 18, c) + P('M850 384V354L864 338L878 354V384Z', c) + R(858, 356, 12, 24, '#5a5470') + P('M858 342L864 322L870 342Z', e) + line('M864 322V308', '#fdd023', 3) + P('M852 600V566H876V600Z', '#3a3450');
      return memorial + capitol + trees(S, [[18, 30], [150, 22], [758, 24], [956, 26]], '#12291a');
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
    // Tillman Hall's red brick clock tower, and the Hill: the grass bank between the stands at the stadium's open end.
    cCLEM: ['#1e0d04', '#ffd9a0', (S) => {
      const brick = '#a2452a', stone = '#ead9bc';
      const tillman = '<g transform="translate(-24,-20)">' + R(36, 500, 220, 120, brick) + P('M30 500L72 474L114 500ZM180 500L222 474L262 500Z', '#6a3a2a') + row(8, 46, 26, (x) => arch(x, 516, 13, 32, '#ffd9a0') + R(x, 564, 13, 22, '#3a160c'))
        + R(112, 372, 62, 130, brick) + R(106, 364, 74, 12, stone) + clock(143, 398, 17) + row(3, 120, 17, (x) => arch(x, 428, 11, 44, '#2a1008'))
        + R(118, 326, 50, 40, brick) + arch(126, 332, 14, 34, '#2a1008') + arch(146, 332, 14, 34, '#2a1008') + R(112, 318, 62, 10, stone) + P('M116 318L143 262L170 318Z', '#7a4a36') + line('M143 262V244', stone, 3) + '</g>';
      // The stands either side of the Hill, packed in orange.
      let fans = '';
      const shades = ['#f56600', '#ff8a33', '#d95300', '#fff', '#f56600', '#522d80'];
      for (let r = 0; r < 11; r++) for (let i = 0; i < 25; i++) {
        const x = 662 + i * 13 + (r % 2) * 6, y = 462 + r * 15;
        if (x > 672 && x < 972) fans += dot(x, y + (x - 668) * -0.06, 4.6, shades[Math.floor(S.R(0, 6))]);
      }
      const stand = P('M640 600L664 458L970 430V600Z', '#6b3315') + line('M664 454L970 428', stone, 6) + fans + lights(744, 380) + lights(900, 366);
      const edge = (y) => 300 - (y - 486) * 0.56, band = (y, h, f) => P(`M${n(edge(y))} ${y}Q480 ${y - 22} ${n(960 - edge(y))} ${y}L${n(960 - edge(y + h))} ${y + h}Q480 ${y + h - 22} ${n(edge(y + h))} ${y + h}Z`, f);
      const hill = P('M222 620L300 486Q480 464 660 486L738 620Z', '#2f8a3a') + band(486, 9, '#6cc763') + [508, 542, 578].map((y, k) => band(y, 15 + k * 3, '#3fa047')).join('');
      return tillman + stand + hill;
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
      const cameron = P('M700 600V508L740 482H892L932 508V600Z', '#8f8a7c') + R(724, 470, 184, 16, light) + text(816, 483, 13, '#00206a', 'CAMERON INDOOR') + P('M740 470L816 438L892 470Z', '#5a6478')
        + row(5, 736, 34, (x) => lancet(x, 508, 20, 44, '#9fc4ff')) + row(3, 770, 36, (x) => lancet(x, 584, 20, 16, '#1a1410'));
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
    // Pulley Tower (tapering brick under a cream, louvred belfry and lantern) and MacCracken Hall, the long Georgian hall with
    // dormers, a white portico and a white cupola. Both from photographs.
    cMIAO: ['#22060a', '#ffe0a8', (S) => {
      const b = '#a8482f', bd = '#7e3322', w = '#f3ead6', wd = '#cdbf9f', sl = '#3b4152';
      const pulley = P('M84 600L97 398H151L164 600Z', b) + P('M138 398H151L164 600H146Z', bd) + row(9, 0, 1, (_, i) => line(`M${95 - i * 1.3} ${420 + i * 21}H${153 + i * 1.3}`, '#8c3a27', 1.5))
        + [107, 130].map((x) => arch(x, 406, 13, 34, w) + arch(x + 2.5, 410, 8, 27, '#4a2a20')).join('') + R(90, 388, 68, 11, w) + R(95, 378, 58, 11, wd) + R(99, 352, 50, 27, w) + R(95, 347, 58, 6, wd)
        + R(105, 306, 38, 42, w) + arch(110, 314, 11, 33, '#3a1c14') + arch(127, 314, 11, 33, '#3a1c14') + line('M115.5 332V346M132.500 332V346', '#e8b838', 6) + R(101, 300, 46, 7, wd) + P('M107 300Q110 284 124 282Q138 284 141 300Z', '#5f9a8c') + line('M124 282V262', wd, 3);
      const hall = R(604, 522, 352, 78, b) + P('M596 522L620 486H940L964 522Z', sl) + row(7, 634, 46, (x) => (x > 740 && x < 820 ? '' : R(x, 494, 16, 18, w) + P(`M${x - 3} 494L${x + 8} 484L${x + 19} 494Z`, w) + R(x + 4, 498, 8, 12, '#ffe0a8')))
        + row(13, 616, 26.4, (x) => (x > 740 && x < 816 ? '' : R(x, 532, 11, 20, w) + R(x + 2, 534, 7, 16, '#ffe0a8') + R(x, 566, 11, 22, w) + R(x + 2, 568, 7, 18, '#4a2a20')))
        + R(736, 500, 88, 100, b) + P('M728 502L780 474L832 502Z', w) + P('M744 498L780 479L816 498Z', bd) + R(732, 502, 96, 7, w) + columns(6, 742, 512, 15, 84, 6, w) + row(5, 752, 15, (x) => R(x, 524, 6, 20, '#ffe0a8'))
        + R(764, 448, 32, 30, w) + R(760, 444, 40, 5, wd) + R(768, 420, 24, 25, w) + arch(773, 425, 6, 19, '#3a1c14') + arch(782, 425, 6, 19, '#3a1c14') + R(765, 416, 30, 5, wd) + P('M770 416Q772 400 780 396Q788 400 790 416Z', w) + line('M780 396V374', '#e8b838', 3);
      // Redbuds, which bloom over the red brick each spring.
      const bud = (x, r) => `<g fill="#c2477f">${dot(x, 600 - r, r)}${dot(x - r * 0.7, 600 - r * 0.6, r * 0.7)}${dot(x + r * 0.7, 600 - r * 0.6, r * 0.7)}</g><g fill="#ef8fb8">${row(7, 0, 1, (_, i) => dot(x - r + ((i * 37) % (2 * r)), 600 - r * 0.5 - ((i * 23) % r), 3))}</g>`.replace(/fill="undefined"/g, '');
      return hall + pulley + bud(46, 30) + bud(190, 26) + bud(604, 24);
    }, false],
    // Old Main and Macky Auditorium under the Flatirons, which the scene draws.
    cCOLO: ['#15110c', '#ffd98a', (S) => {
      const b = '#9a4630', bd = '#6e2f22', st = '#e6d3ab', rf = '#4a3a3c';
      // Old Main: a plain three-storey brick block with arched stone-capped windows, a white cornice and an octagonal belfry.
      const win = (x, y, h) => arch(x - 1.5, y - 3, 14, h, st) + R(x - 2, y + 9, 15, h - 10, b) + arch(x, y, 11, h, '#ffd98a');
      const old = P('M30 480L44 462H230L244 480Z', rf) + R(32, 480, 210, 120, b) + R(26, 472, 222, 10, '#f3ead6') + [54, 84, 188, 218].map((x) => R(x, 452, 7, 14, bd)).join('')
        + [44, 62, 86, 176, 196, 218].map((x) => win(x, 496, 24) + win(x, 532, 30)).join('') + R(32, 584, 210, 16, '#8f7a63')
        + R(110, 430, 52, 170, '#aa4f36') + R(150, 430, 12, 170, bd) + win(128, 492, 26) + win(128, 532, 22) + R(124, 566, 20, 34, '#2a3a4a')
        + P('M106 440L114 424H158L166 440Z', '#f3ead6') + P('M114 424V372H158V424Z', b) + P('M146 372H158V424H146Z', bd) + arch(120, 384, 9, 30, st) + arch(133, 384, 9, 30, st) + arch(122, 387, 5, 25, '#2a120c') + arch(135, 387, 5, 25, '#2a120c')
        + R(108, 364, 56, 9, '#f3ead6') + P('M112 364L122 346H150L160 364Z', rf) + R(120, 342, 32, 5, '#f3ead6');
      const s1 = '#c99a78', s2 = '#a57a5e', tile = '#a8452e';
      const macky = R(744, 506, 190, 94, s1) + P('M736 506L764 480H914L942 506Z', tile) + row(5, 776, 27, (x) => lancet(x, 522, 15, 44, '#ffd98a')) + R(728, 430, 48, 170, s1) + R(766, 430, 10, 170, s2) + row(4, 728, 13, (x) => R(x, 420, 8, 12, s1)) + lancet(740, 444, 20, 40, '#3a1a12') + lancet(740, 510, 20, 44, '#ffd98a')
        + R(900, 396, 48, 204, s1) + R(938, 396, 10, 204, s2) + row(4, 900, 13, (x) => R(x, 386, 8, 12, s1)) + lancet(912, 410, 20, 44, '#3a1a12') + lancet(912, 500, 20, 50, '#ffd98a');
      return old + macky + trees(S, [[18, 24], [262, 22], [708, 22]], '#14291a');
    }, false],
  };

  /* ---------------- neon drawings ---------------- */
  const shapes = {
    buckleaf: 'M300 380C260 280 250 120 300 30C350 120 340 280 300 380ZM300 380C220 340 110 240 90 110C190 140 280 260 300 380ZM300 380C380 340 490 240 510 110C410 140 320 260 300 380ZM300 380C230 400 110 390 30 320C120 280 240 320 300 380ZM300 380C370 400 490 390 570 320C480 280 360 320 300 380ZM300 380Q310 480 280 570',
    winghelmet: 'M90 340C80 160 230 70 350 80C480 90 550 200 540 300L430 310L410 400L300 390Q240 470 130 440ZM100 300C200 300 240 230 330 225C280 180 190 200 110 250M330 225C400 150 470 150 525 210M250 85C330 120 420 130 475 125M430 310L560 330V420H470L410 400M470 420L520 320M315 300a30 30 0 1 0 1 0',
    knot: 'M300 60C420 160 440 310 300 420C160 310 180 160 300 60ZM300 420C440 310 500 340 540 450C430 540 330 520 300 420ZM300 420C160 310 100 340 60 450C170 540 270 520 300 420ZM300 210a110 110 0 1 0 1 0',
    houndhat: 'M40 400Q150 470 300 470T560 400Q520 370 450 380L420 190Q400 100 340 130Q300 160 260 130Q200 100 180 190L150 380Q80 370 40 400ZM160 310Q300 350 440 310M165 355Q300 395 435 355M230 325l40 40M300 330l40 40M370 325l30 30',
    hookem: 'M200 580V430C150 390 130 330 150 270L150 70Q180 40 210 70L220 260Q250 235 280 265Q310 230 345 265Q370 240 390 255L420 70Q450 40 480 70L450 330Q440 390 400 430V580M150 300Q200 350 290 330Q330 320 330 280M200 520H400',
    banjo: 'M200 270a140 140 0 1 0 1 0M200 310a100 100 0 1 0 1 0M272 322L470 124M308 358L506 160M470 124L480 70L545 50L560 65L540 130L506 160M482 100L450 80M512 68L492 36M542 112L574 124M165 445L505 110M178 425a12 12 0 1 0 1 0',
    crawfish: 'M300 150Q345 165 345 230Q345 300 325 320H275Q255 300 255 230Q255 165 300 150ZM275 320H325L330 355H270ZM272 355H328L332 390H268ZM274 390H326L328 425H272ZM300 425L270 440L225 520Q275 530 300 470Q325 530 375 520L330 440L300 425ZM300 470V545M262 200L200 190L165 130M338 200L400 190L435 130M165 130Q90 120 95 20Q120 50 135 75Q140 40 175 25Q205 85 165 130ZM435 130Q510 120 505 20Q480 50 465 75Q460 40 425 25Q395 85 435 130ZM256 245L185 250L150 290M255 275L190 295L160 345M262 300L205 335L190 385M344 245L415 250L450 290M345 275L410 295L440 345M338 300L395 335L410 385M288 155Q270 90 235 60M312 155Q330 90 365 60M282 185a5 5 0 1 0 1 0M317 185a5 5 0 1 0 1 0',
    armillary: 'M300 90a190 190 0 1 0 1 0M300 90C190 130 190 430 300 470M300 90C410 130 410 430 300 470M118 245C180 330 420 330 482 245M118 245C180 190 420 190 482 245M168 420L440 130M440 130L470 60M440 130L395 72M440 130L508 128M440 130L380 128M440 130L446 190M440 130L505 180M260 470H340L370 560H230Z',
    fieldgun: 'M330 290a120 120 0 1 0 1 0M330 385a25 25 0 1 0 1 0M330 290V385M330 435V530M210 410H305M355 410H450M245 325L312 392M348 428L415 495M415 325L348 392M312 428L245 495M455 345L150 130L105 195L380 388M455 345Q490 375 455 405M440 430L585 545H540L425 470M120 120L95 160M90 90L40 40M70 130L10 120M120 75L115 10M75 175L20 205',
    columbine: 'M300 230C234 165 242 98 300 30C357 98 365 165 300 230ZM366 278C407 195 474 182 556 216C509 292 448 320 366 278ZM341 356C432 370 465 429 458 518C371 497 326 447 341 356ZM258 356C273 447 228 497 141 518C134 429 167 370 258 356ZM233 278C151 320 90 292 43 216C125 182 192 195 233 278ZM308 255C303 190 327 142 374 160Q385 181 409 186C441 224 403 262 339 278M344 294C405 269 458 277 455 327Q438 345 442 369C415 411 367 386 332 330M319 340C361 391 370 443 321 456Q300 446 278 456C229 443 238 391 280 340M267 330C232 386 184 411 157 369Q161 345 144 327C141 277 194 269 255 294M260 278C196 262 158 224 190 186Q214 181 225 160C272 142 296 190 291 255M300 268a32 32 0 1 0 1 0',
    pines: 'M190 40L290 210H240L330 360H270L370 500H210V580H170V500H10L110 360H50L140 210H90ZM440 130L520 270H480L555 390H510L590 500H460V580H420V500',
    trident: 'M300 580V160M300 20L345 120H320V160H280V120H255ZM120 130V250Q130 340 300 340Q470 340 480 250V130M120 40L165 140H75ZM480 40L525 140H435ZM240 470H360M270 580H330',
    peachbasket: 'M110 150Q300 100 490 150Q300 200 110 150ZM110 150L180 520Q300 560 420 520L490 150M140 300Q300 345 460 300M165 430Q300 470 435 430M210 180L240 538M300 190V545M390 180L360 538M300 100V20',
  };
  const motifs = {
    cOSU: ['buckleaf', '#ff4a5e'], cMICH: ['winghelmet', '#ffcb05'], cND: ['knot', '#ffd23f'], cBAMA: ['houndhat', '#ff4a6a'], cUGA: ['paw', '#ff3040'],
    cTEX: ['hookem', '#ff8a2a'], cTENN: ['banjo', '#ff9a2a'], cLSU: ['crawfish', '#c79bff'], cCLEM: ['fieldgun', '#ff8a2a'], cMIAO: ['armillary', '#ff5468'], cCOLO: ['columbine', '#e8cf8a'], cORE: ['pines', '#4dff8a'],
    cDUKE: ['trident', '#5f8fff'], cKU: ['peachbasket', '#ffc94a'],
  };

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

  /** Our own duck, facing right: white, a yellow bill and feet, a green cap and sweater. */
  const DUCK = '<path d="M74 178l-18 16h40zM130 178l-14 16h42z" fill="#ff9a1f"/><path d="M30 120Q22 96 44 100Q60 106 66 118Q100 100 140 112Q172 130 158 162Q140 186 96 182Q40 178 30 120Z" fill="#fff" stroke="#9aa9bd" stroke-width="3"/><path d="M76 118Q120 100 150 122Q164 142 156 164Q130 184 92 180Q74 150 76 118Z" fill="#154733" stroke="#fee123" stroke-width="5"/><path d="M104 112Q96 78 112 60Q130 42 152 56Q170 72 160 96Q152 112 140 116Z" fill="#fff" stroke="#9aa9bd" stroke-width="3"/><path d="M156 74Q196 72 194 84Q188 94 158 92Q166 96 184 98Q170 110 152 98Z" fill="#ffb21f" stroke="#c9720a" stroke-width="2.5"/><circle cx="142" cy="74" r="7" fill="#15151a"/><circle cx="144" cy="72" r="2.5" fill="#fff"/><path d="M108 62Q112 32 142 36Q162 42 162 58Q136 50 108 62Z" fill="#154733" stroke="#fee123" stroke-width="4"/><path d="M156 52Q184 50 188 62Q170 62 158 62Z" fill="#fee123"/>';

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
  function hawkWing() { // right wing, shoulder at 0,0, reaching right/up
    const C = '#f3e2c4', D = '#6b3a1e', T = '#2c1710';
    let o = '';
    const wrist = [118, -66];
    // primaries
    const P = [[-58, 150], [-47, 168], [-36, 178], [-25, 180], [-14, 172], [-2, 158], [11, 142], [25, 128]];
    for (let i = P.length - 1; i >= 0; i--) o += feather(wrist[0] + i * -2, wrist[1] + i * 5, P[i][0], P[i][1], 12, C, D, 4, T);
    // secondaries along arm
    for (let i = 0; i < 9; i++) { const u = i / 8; o += feather(104 - u * 92, -36 + u * 36, 38 + u * 44, 112 - u * 22, 11, C, D, 3, T); }
    // coverts
    for (let i = 0; i < 9; i++) { const u = i / 8; o += feather(118 - u * 100, -58 + u * 46, 10 + u * 66, 62 - u * 6, 10, '#e0b98a', D, 1, ''); }
    for (let i = 0; i < 8; i++) { const u = i / 7; o += feather(122 - u * 108, -66 + u * 50, 0 + u * 74, 36, 9, '#b9733f', D, 0, ''); }
    o += `<path d="M-4 -22Q50 -58 92 -84Q118 -96 136 -84Q140 -66 124 -58Q84 -38 50 -14Q24 2 0 10Z" fill="#7a3f1f" stroke="#3d1f10" stroke-width="2"/><path d="M10 -18Q64 -52 112 -80" stroke="#a9622f" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    return o;
  }
  function hawk(wrap = (w) => w) {
    let tail = '';
    for (const a of [-34, 34, -25, 25, -16, 16, -8, 8, 0]) tail += `<g transform="translate(0 62) rotate(${90 + a})"><path d="M0 -6L84 -13Q94 0 84 13L0 6Z" fill="#c8331f" stroke="#7a1a10" stroke-width="1.6"/><path d="M76 -12.4L80 -12.6Q88 0 80 12.6L76 12.4Q84 0 76 -12.4Z" fill="#2c1710"/><path d="M8 0H82" stroke="#e8674a" stroke-width="2"/></g>`;
    const w = hawkWing();
    const wings = `<g transform="translate(24 -18)">${wrap(w, 0)}</g><g transform="translate(-24 -18) scale(-1 1)">${wrap(w, 1)}</g>`;
    const streaks = [[-22, 22], [-13, 28], [-4, 24], [5, 29], [14, 25], [23, 21], [-17, 36], [-7, 40], [3, 38], [12, 39], [20, 34]].map(([x, y]) => `<path d="M${x} ${y}q3 6 0 12q-4 -5 0 -12Z" fill="#6b3a1e"/>`).join('');
    const body = `<path d="M-34 -26Q-42 20 -24 56Q-10 78 0 80Q10 78 24 56Q42 20 34 -26Q18 -44 0 -44Q-18 -44 -34 -26Z" fill="#f6e8cf" stroke="#6b3a1e" stroke-width="2"/><path d="M-34 -26Q-38 -6 -36 8Q-20 -4 -14 -26Z M34 -26Q38 -6 36 8Q20 -4 14 -26Z" fill="#a9622f"/>${streaks}`;
    const leg = `<path d="M8 50Q26 46 30 60Q30 78 22 88L12 86Q4 70 8 50Z" fill="#ead2a8" stroke="#6b3a1e" stroke-width="2"/><path d="M17 86V100" stroke="#f5b921" stroke-width="9" stroke-linecap="round"/><path d="M17 100L2 110M17 100L15 116M17 100L32 110" stroke="#f5b921" stroke-width="7" stroke-linecap="round"/><path d="M4 106Q-8 110 -6 124Q0 116 6 113ZM11 114Q10 126 16 132Q20 124 19 114ZM30 106Q42 110 40 124Q34 116 28 113Z" fill="#1a1210"/>`;
    const head = `<path d="M-27 -50Q-30 -84 0 -88Q30 -84 27 -50Q20 -30 0 -28Q-20 -30 -27 -50Z" fill="#7a3f1f" stroke="#3d1f10" stroke-width="2"/><path d="M-18 -38Q0 -24 18 -38Q12 -28 0 -27Q-12 -28 -18 -38Z" fill="#d79a5c"/><path d="M-14 -84Q0 -74 14 -84M-20 -76Q-8 -70 -4 -66M20 -76Q8 -70 4 -66" stroke="#a9622f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-25 -63L-6 -54Q-8 -47 -15 -47Q-23 -50 -25 -63ZM25 -63L6 -54Q8 -47 15 -47Q23 -50 25 -63Z" fill="#ffcf2e"/><circle cx="-13.500" cy="-53" r="3.6" fill="#140c08"/><circle cx="13.500" cy="-53" r="3.6" fill="#140c08"/><path d="M-29 -69L-5 -57L-6 -51L-27 -61ZM29 -69L5 -57L6 -51L27 -61Z" fill="#3d1f10"/>
    <path d="M-9 -54Q0 -60 9 -54Q11 -44 4 -36Q1 -28 0 -22Q-1 -28 -4 -36Q-11 -44 -9 -54Z" fill="#3a4250"/><path d="M-9 -54Q0 -60 9 -54Q9 -48 0 -47Q-9 -48 -9 -54Z" fill="#f5b921"/><path d="M0 -45V-26" stroke="#6d7788" stroke-width="2"/>`;
    return tail + wings + body + leg + `<g transform="scale(-1 1)">${leg}</g>` + head;
  }
  /** A tiger's face looking straight out, as wide as the stage, with the card across its brow. */
  function tiger({ jaw = '', lid = '', look = '' } = {}) {
    const K='#120a14';
    const fur=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
    const half=()=>{
      let s='';
      // ear
      s+=fur('M232 78Q268 -34 356 -20Q438 6 420 120Q400 170 352 190Z','#c9640f')+fur('M268 84Q292 14 348 18Q398 40 384 112Q368 146 340 160Z','#1a0f1c')+fur('M286 92Q304 52 338 50Q362 66 356 106Q340 130 322 140Z','#f4dcc0');
      // head side
      s+=fur('M0 -40Q150 -50 262 50Q392 150 424 290Q470 330 478 420Q450 420 440 436Q456 470 438 520Q416 512 404 524Q398 570 350 610H0Z','url(#tgF)');
      // white cheeks ruff + brow patch + under-eye
      s+=fur('M176 372Q262 356 330 306Q384 322 430 352Q448 384 462 414Q436 412 424 430Q436 468 424 506Q402 498 388 512Q380 560 336 596Q250 560 200 480Z','#fff3e2');
      s+=fur('M196 176Q268 122 352 176Q384 204 388 236Q330 190 268 200Q220 206 196 176Z','#fff3e2');
      // stripes: forehead
      const st=['M0 -30Q18 20 8 80Q4 110 0 130Z','M40 -34Q84 6 76 66Q60 30 26 0Z','M108 -24Q160 24 162 92Q136 44 84 4Z','M34 60Q80 86 92 146Q62 112 24 96Z','M178 14Q236 62 246 130Q214 84 156 50Z','M122 92Q170 112 196 160Q150 146 112 128Z',
        // cheeks
        'M424 250Q372 236 346 262Q392 262 430 300Z','M466 352Q414 322 360 340Q414 352 460 392Z','M444 444Q398 402 336 412Q392 426 434 478Z','M412 520Q374 466 306 464Q362 490 388 552Z','M350 600Q322 536 262 516Q300 556 312 610Z'];
      s+=st.map(d=>fur(d,K)).join('');
      // eye: black rim, glowing iris
      s+=`<path d="M136 306Q150 240 222 218Q300 214 352 250Q318 300 254 312Q196 318 170 330Q150 350 128 352Q126 326 136 306Z" fill="${K}"/>`;
      s+=`<g clip-path="url(#tgE)"><rect x="140" y="210" width="220" height="120" fill="#fbe9a0"/><g style="${look}"><circle cx="246" cy="264" r="52" fill="url(#tgI)"/><circle cx="246" cy="264" r="20" fill="#0c0710"/><circle cx="262" cy="248" r="9" fill="#fff"/></g><path d="M150 220H350V246Q250 214 166 290Z" fill="#000" opacity=".35"/>${lid ? `<path d="M130 200H370V330H130Z" fill="#d9730f" style="transform-origin:246px 222px;${lid}"/>` : ''}</g>`;
      // bridge shading and nose
      s+=fur('M0 150Q70 190 96 300Q112 380 84 412Q50 396 0 396Z','#f08a24','opacity=".9"')+fur('M96 240Q120 320 96 404Q142 380 138 318Z','#a84a0c','opacity=".55"');
      return s;
    };
    const muzzle=()=>fur('M0 404Q60 396 104 410Q186 420 196 486Q190 540 128 542Q60 544 20 506L0 500Z','#fffaf0')
      +fur('M14 500Q60 540 128 538Q176 534 194 500Q190 548 128 552Q56 552 14 514Z','#d8b99a','opacity=".8"')
      +[[84,446],[120,442],[154,452],[78,474],[114,472],[150,482],[106,502],[140,508]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.500" fill="#2a1a1c"/>`).join('')
      +fur('M0 388Q48 380 74 396Q80 424 46 440Q20 452 14 462L0 466Z','#e0707a')+fur('M0 392Q40 386 62 398Q40 404 0 404Z','#f5a3a6')+fur('M28 424Q50 408 64 420Q54 436 34 438Z','#4a1420')
      +`<path d="M0 462V500" stroke="${K}" stroke-width="7"/>`;
    const wh=[[150,450,340,400],[158,466,372,446],[156,486,366,500],[146,500,330,548]].map(([a,b,c,d])=>`<path d="M${a} ${b}Q${(a+c)/2} ${(b+d)/2-22} ${c} ${d}" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round" opacity=".9"/>`).join('');
    const mouth=()=>`<g style="${jaw}">`+fur('M0 500Q60 560 168 530Q180 620 120 690H0Z','#3a0a14')+fur('M0 596Q56 580 74 640Q70 690 0 690Z','#d9505f')+fur('M0 664Q80 664 130 600Q160 560 168 532Q206 600 160 690Q100 730 0 730Z','#fff3e2')+fur('M88 664Q82 606 106 590Q124 620 118 652Z','#fffdf4')+fur('M8 668q8 -22 20 -2zM34 666q10 -24 22 -4zM60 662q8 -20 20 -6z','#fffdf4')+'</g>';
    const fang=()=>fur('M62 520Q72 536 102 540Q100 594 84 612Q66 586 62 520Z','#fffdf4')+fur('M88 538L102 540Q100 594 84 612Q94 580 88 538Z','#d9cdb0')+fur('M6 508q10 26 20 8zM30 516q10 26 22 6z','#fffdf4');
    const two=(f)=>`<g transform="translate(-.7 0)">${f}</g><g transform="scale(-1 1) translate(-.7 0)">${f}</g>`;
    return `<defs><linearGradient id="tgF" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="420"><stop offset="0" stop-color="#8a3a08"/><stop offset=".5" stop-color="#f07f18"/><stop offset="1" stop-color="#ffa63a"/></linearGradient><radialGradient id="tgI"><stop offset="0" stop-color="#fff6b0"/><stop offset=".55" stop-color="#fdd023"/><stop offset="1" stop-color="#c47a00"/></radialGradient><clipPath id="tgE"><path d="M164 300Q176 244 236 232Q296 228 334 252Q306 288 250 298Q196 304 164 300Z"/></clipPath></defs><g transform="translate(480 0)">${two(half())}${two(mouth())}${two(fang())}${two(muzzle())}${two(wh)}</g>`;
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
  /** Howard's Rock in its glass case on the black granite pedestal, on a 320 by 340 box. */
  function rock(){
   return `<defs><linearGradient id="hrG" x1="0" x2="1"><stop offset="0" stop-color="#14161d"/><stop offset=".6" stop-color="#2b303d"/><stop offset="1" stop-color="#1b1f29"/></linearGradient><linearGradient id="hrR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9a582"/><stop offset=".55" stop-color="#a86f50"/><stop offset="1" stop-color="#6e4130"/></linearGradient></defs>`
   // pedestal
   +`<path d="M30 340L52 158H224L246 340Z" fill="url(#hrG)" stroke="#5a6478" stroke-width="2"/><path d="M224 158L262 148L292 340H246Z" fill="#0d0f15" stroke="#3c4454" stroke-width="2"/><path d="M52 158L88 148H262L224 158Z" fill="#6d7a92"/>`
   +`<path d="M64 168L46 330" stroke="#8fa0bd" stroke-width="3" opacity=".35"/>`
   +`<g font-family="Georgia,'Times New Roman',serif" text-anchor="middle" fill="#e6dccb"><text x="138" y="196" font-size="23" letter-spacing="1">HOWARD’S</text><text x="138" y="222" font-size="23" letter-spacing="1">ROCK</text></g>`
   // base inside the case
   +`<path d="M68 128H212V150H68Z" fill="#232834"/><path d="M68 128L98 116H242L212 128Z" fill="#3a4252"/><path d="M212 128L242 116V138L212 150Z" fill="#12151c"/>`
   // rock: one rough brown lump, lit from the upper left, in flat planes
   +`<path d="M88 122L82 104L90 84L92 64L112 48L134 46L152 36L178 42L196 40L212 58L216 80L228 98L220 122Z" fill="#a06a4c"/>`
   +`<path d="M92 64L112 48L134 46L152 36L178 42L196 40L212 58L186 62L164 56L142 66L118 64L104 76Z" fill="#e3b591"/>`
   +`<path d="M104 76L118 64L142 66L134 84L112 92Z" fill="#cf9a76"/><path d="M82 104L90 84L92 64L104 76L112 92L100 122H88Z" fill="#bb8360"/>`
   +`<path d="M142 66L164 56L186 62L178 82L154 90L134 84Z" fill="#b87f5d"/><path d="M186 62L212 58L216 80L200 92L178 82Z" fill="#8a563f"/>`
   +`<path d="M112 92L134 84L154 90L148 122H100Z" fill="#966044"/><path d="M154 90L178 82L200 92L190 122H148Z" fill="#85523c"/><path d="M200 92L216 80L228 98L220 122H190Z" fill="#5c3529"/>`
   +`<path d="M104 76L112 92L134 84M134 84L154 90L148 122M178 82L200 92L190 122M118 104L128 108L126 118M164 102L172 100M206 102L214 108" fill="none" stroke="#54301f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" opacity=".7"/><path d="M112 50L134 48L152 39L174 44" fill="none" stroke="#ffe9d2" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>`
   // glass
   +`<path d="M62 18H218V152H62ZM218 18L250 6V140L218 152M62 18L94 6H250L218 18" fill="#cfe6ff" fill-opacity=".07" stroke="#dcecff" stroke-width="2.500" stroke-opacity=".75" stroke-linejoin="round"/><path d="M74 28L112 28L74 92ZM78 112L140 28H152L78 132Z" fill="#fff" opacity=".13"/><path d="M62 18L94 6H250L218 18Z" fill="#eaf4ff" opacity=".35"/>`;
  }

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
    // The Big House on its feet: a bowl of shimmering maize and blue, the M Club banner over midfield and pom-poms going.
    S.spots('#ffcb05', 2.2);
    const up = S.kf('0%,2%{translate:0 200px}14%,92%{translate:0 0}100%{translate:0 200px}');
    const blink = [0.5, 0.7, 0.9].map((d) => `${S.kf('0%,100%{opacity:.35}50%{opacity:1}')} ${d}s ease-in-out infinite`);
    const rows = ['', '', ''];
    for (let r = 0; r < 8; r++) for (let i = 0; i < 74; i++) {
      const u = i / 73, x = -20 + u * 1000, y = 504 + r * 13 + Math.sin(u * Math.PI) * 26;
      rows[Math.floor(S.R(0, 3))] += dot(n(x + (r % 2) * 6), n(y), 5, ['#ffcb05', '#ffcb05', '#ffe27a', '#2f66b0', '#fff'][Math.floor(S.R(0, 5))]);
    }
    S.svg(`<path d="M-500 486H-20Q480 546 980 486H1460V620H-500Z" fill="#0a1c38"/><path d="M-20 488Q480 548 980 488" fill="none" stroke="#ffcb05" stroke-width="5"/>${rows.map((d, i) => `<g style="animation:${blink[i]}">${d}</g>`).join('')}`, 0, 0, W, H, `${up} ${LOOP}s ease-out infinite`, true);
    // The banner: cloth between two poles, rippling, jolted each time it is slapped.
    const ripple = S.kf('from{d:path("M8 16Q110 2 210 14T412 12V104Q310 116 210 104T8 108Z")}to{d:path("M8 12Q110 26 210 12T412 16V108Q310 96 210 108T8 104Z")}');
    const jolt = S.kf('0%,30%,38%,50%,58%,70%,78%,100%{translate:0 0;rotate:0deg}33%{translate:0 -12px;rotate:-1.6deg}53%{translate:0 -12px;rotate:1.6deg}73%{translate:0 -14px;rotate:-1.6deg}');
    const poles = '<path d="M8 0V240M412 0V240" stroke="#c9ced8" stroke-width="9" stroke-linecap="round"/>';
    const banner = svg(`${poles}<g style="transform-origin:210px 60px;animation:${jolt} ${LOOP}s ease-out infinite"><path d="M8 16Q110 2 210 14T412 12V104Q310 116 210 104T8 108Z" fill="#ffcb05" stroke="#00274c" stroke-width="6" style="animation:${ripple} .5s ease-in-out infinite alternate"/>${text(210, 54, 36, '#00274c', 'GO BLUE')}${text(210, 88, 24, '#00274c', 'M CLUB SUPPORTS YOU')}</g>`, 420, 240);
    act(S, banner, 420, 240, [[0, 270, 660], [8, 270, 660], [18, 270, 392], [22, 270, 402], [88, 270, 402], [98, 270, 660], [100, 270, 660]]);
    [33, 53, 73].forEach((at, i) => burst(S, 400 + i * 80, 410, ['#ffcb05', '#fff', '#5f9bff'], at, 10, 150));
    // Pom-poms shaken from below the edge of the screen.
    const pom = (c, c2) => svg(row(80, 0, 1, (_, i) => { const a = i * 2.4, r = 58 - i * 0.5; return `<path d="M${n(60 + r * 0.25 * Math.cos(a))} ${n(60 + r * 0.25 * Math.sin(a))}Q${n(60 + r * 0.8 * Math.cos(a + (i % 2 ? 0.3 : -0.3)))} ${n(60 + r * 0.8 * Math.sin(a + (i % 2 ? 0.3 : -0.3)))} ${n(60 + r * Math.cos(a))} ${n(60 + r * Math.sin(a) + 5)}" stroke="${i % 3 ? c : c2}" stroke-width="4.500" stroke-linecap="round" fill="none"/>`; }), 120, 120);
    const shake = S.kf('0%,100%{rotate:-26deg;translate:-8px 0}50%{rotate:26deg;translate:8px -16px}');
    [[-16, 520, 120], [104, 540, 96], [200, 552, 84], [676, 552, 84], [764, 540, 96], [856, 520, 120]].forEach(([x, y, w], i) => S.add(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w}px;animation:${up} ${LOOP}s ease-out infinite"><div style="width:100%;height:100%;animation:${shake} ${(0.34 + (i % 3) * 0.05).toFixed(2)}s ease-in-out -${(i * 0.11).toFixed(2)}s infinite">${pom(i % 2 ? '#2f66b0' : '#ffcb05', i % 2 ? '#8fb8f0' : '#d99a00')}</div></div>`, true));
    chant(S, ['HAIL!', 'TO THE', 'VICTORS'], { y: 40, size: 58, colors: ['#ffcb05', '#fff', '#ffcb05'], step: 12 });
    S.confetti(['#ffcb05', '#5f9bff', '#fff'], 22);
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
    // Saturday night in Death Valley: a tiger bigger than the campus opens its eyes under the card, looks around and roars.
    S.wash('#461d7c', 1.8);
    const open = S.kf('0%,9%{scale:1 1}14%,40%{scale:1 0}42%{scale:1 1}44%,92%{scale:1 0}97%,100%{scale:1 1}');
    const look = S.kf('0%,20%{translate:0 0}25%,34%{translate:-16px 2px}42%,50%{translate:14px 2px}56%,100%{translate:0 0}');
    const jaw = S.kf('0%,54%{scale:1 .36}62%{scale:1 1.05}66%,80%{scale:1 1}90%,100%{scale:1 .36}');
    const loom = S.kf('0%{opacity:0;scale:.9}14%{opacity:1;scale:1}54%{scale:1;rotate:0deg}62%{scale:1.05}66%{scale:1.045;rotate:-.6deg}70%{rotate:.6deg}74%{rotate:-.6deg}78%{scale:1.045;rotate:.4deg}88%{scale:1;rotate:0deg;opacity:1}100%{opacity:0;scale:.9}');
    far(S, `<g style="transform-origin:480px 420px;animation:${loom} ${LOOP}s ease-in-out infinite"><g transform="translate(206 256) scale(.57)">${tiger({ jaw: `transform-origin:0 506px;animation:${jaw} ${LOOP}s ease-in-out infinite`, lid: `animation:${open} ${LOOP}s ease-in-out infinite`, look: `animation:${look} ${LOOP}s ease-in-out infinite` })}</g></g>`);
    chant(S, ['GEAUX', 'TIGERS!'], { y: 40, size: 80, colors: ['#fdd023', '#fff'], step: 9 });
    S.confetti(['#461d7c', '#fdd023', '#fff'], 20);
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
    // Howard's Rock at the top of the Hill, glowing in its case, and the $2 bills fans stamp orange and spend on the road.
    far(S, '<path d="M-20 600V470L110 420L200 456L330 396L470 458L600 412L700 452L840 402L980 450V600Z" fill="#3a2a52" opacity=".85"/>');
    const rise = S.kf('0%,3%{translate:0 260px}15%{translate:0 -10px}19%,90%{translate:0 0}100%{translate:0 260px}');
    const shine = S.kf('0%,100%{opacity:.45;scale:.94}50%{opacity:1;scale:1.06}');
    const spin = S.kf('to{rotate:360deg}');
    const rays = row(16, 0, 1, (_, i) => `<path d="M0 0L-16 -230H16Z" transform="rotate(${i * 22.5})" fill="#ffb24d" opacity="${i % 2 ? 0.1 : 0.22}"/>`);
    S.svg(`<g transform="translate(484 470)"><g style="animation:${spin} 14s linear infinite">${rays}</g><ellipse rx="130" ry="92" fill="#ff8a2a" opacity=".6" style="filter:blur(24px);animation:${shine} 1.2s ease-in-out infinite"/></g>`, 0, 0, W, H, `${rise} ${LOOP}s ease-out infinite`);
    S.svg(`<g transform="translate(366 380) scale(.76)">${rock()}</g>`, 0, 0, W, H, `${rise} ${LOOP}s ease-out infinite`, true);
    // A $2 bill, stamped with an orange paw.
    const bill = svg('<rect x="1" y="1" width="118" height="52" rx="3" fill="#dfe8d2" stroke="#4f7a55" stroke-width="2"/><rect x="7" y="7" width="106" height="40" rx="2" fill="none" stroke="#7fa37f" stroke-width="2"/><ellipse cx="46" cy="27" rx="15" ry="17" fill="#a9c2a4" stroke="#4f7a55" stroke-width="2"/><path d="M39 40Q39 31 46 31T53 40Z" fill="#4f7a55"/><circle cx="46" cy="24" r="6.500" fill="#4f7a55"/><g font-family="Georgia,serif" font-weight="700" fill="#35603c"><text x="11" y="22" font-size="15">2</text><text x="101" y="44" font-size="15">2</text></g><g fill="#f56600"><path d="M84 25C76 25 71 34 74 39C77 43 81 39 84 39S91 43 94 39C97 34 92 25 84 25Z"/><ellipse cx="71" cy="24" rx="3.400" ry="4.800" transform="rotate(-24 71 24)"/><ellipse cx="79" cy="17" rx="3.600" ry="5.400"/><ellipse cx="89" cy="17" rx="3.600" ry="5.400"/><ellipse cx="97" cy="24" rx="3.400" ry="4.800" transform="rotate(24 97 24)"/></g>', 120, 54);
    const drop = S.kf('from{translate:0 -700px}to{translate:0 760px}');
    const sway = S.kf('from{rotate:-24deg;transform:rotateX(20deg) translateX(-34px)}to{rotate:22deg;transform:rotateX(64deg) translateX(34px)}');
    for (let i = 0; i < 15; i++) {
      const w = Math.round(S.R(62, 96)), d = S.R(3.4, 5), x = (i % 2 ? 620 : -20) + S.R(0, 330);
      S.add(`<div style="position:absolute;left:${Math.round(x)}px;top:0;width:${w}px;height:${Math.round(w * 0.45)}px;animation:${drop} ${d.toFixed(2)}s linear -${S.R(0, d).toFixed(2)}s infinite"><div style="animation:${sway} ${S.R(0.8, 1.3).toFixed(2)}s ease-in-out -${S.R(0, 1).toFixed(2)}s infinite alternate">${bill}</div></div>`);
    }
    chant(S, ['C', 'L', 'E', 'M', 'S', 'O', 'N'], { y: 40, size: 80, colors: ['#f56600', '#fff'], step: 5, gap: 10 });
    S.confetti(['#f56600', '#522d80', '#fff'], 16);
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
    // After a big win the benches burn: a bonfire on the quad, between the glowing tents of Krzyzewskiville.
    S.spots('#2a5cff', 1.8);
    const pitch = S.kf('0%,3%{translate:0 150px}14%,91%{translate:0 0}100%{translate:0 150px}');
    const flick = S.kf('0%,100%{opacity:.7}40%{opacity:1}70%{opacity:.8}');
    const tent = (x, y, w, c, c2, i) => `<g transform="translate(${x} ${y}) scale(${w / 200})"><path d="M4 112Q16 14 100 6Q184 14 196 112Z" fill="${c}"/><path d="M130 10Q186 26 196 112H156Q160 50 130 10Z" fill="${c2}"/><path d="M4 112Q16 14 100 6Q184 14 196 112Z" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/><path d="M84 34Q46 62 42 112H126Q122 62 84 34Z" fill="#ffcf73" style="animation:${flick} ${(0.9 + i * 0.13).toFixed(2)}s ease-in-out infinite"/><path d="M84 34Q46 62 42 112H56Q62 70 84 34Z" fill="${c2}"/><path d="M84 34V112" stroke="#a8671f" stroke-width="3"/><path d="M4 112L-14 118M196 112L214 118" stroke="#dfe9ff" stroke-width="3"/></g>`;
    S.svg(tent(238, 548, 92, '#2b57b8', '#16327a', 0) + tent(634, 548, 92, '#2b57b8', '#16327a', 1) + tent(6, 528, 128, '#2f66d8', '#163c94', 2) + tent(130, 538, 112, '#e6ecf8', '#9fb0d2', 3) + tent(720, 538, 112, '#e6ecf8', '#9fb0d2', 4) + tent(826, 528, 128, '#2f66d8', '#163c94', 5), 0, 0, W, H, `${pitch} ${LOOP}s ease-out infinite`, true);
    // The fire: a warm bloom, three coats of flame and the benches stacked in it.
    const lick = S.kf('0%{scale:1 .82;transform:skewX(-4deg)}50%{scale:.94 1.08;transform:skewX(3deg)}100%{scale:1.04 .9;transform:skewX(-2deg)}');
    const catchFire = S.kf('0%,10%{scale:.2 0}26%{scale:1.06 1.12}32%,88%{scale:1 1}98%,100%{scale:.2 0}');
    const coat = (d, c, t) => `<path d="${d}" fill="${c}" style="transform-origin:480px 596px;animation:${lick} ${t}s ease-in-out infinite alternate"/>`;
    const fire = coat('M350 598C318 540 346 496 372 466C376 492 388 502 396 500C388 452 412 420 440 388C440 424 456 436 466 436C460 400 478 372 506 346C502 388 524 400 530 430C546 424 550 408 548 392C580 424 590 458 582 494C596 490 602 478 602 464C632 504 640 556 610 598Z', '#e8420f', 0.42)
      + coat('M378 598C356 554 376 526 396 506C402 526 412 530 420 526C414 484 438 462 456 440C460 466 472 474 482 472C480 444 494 424 508 408C510 440 528 452 528 478C540 474 546 464 546 452C568 482 570 506 562 528C574 526 578 518 580 510C600 544 600 574 584 598Z', '#ff8a1f', 0.34)
      + coat('M410 598C396 564 410 546 426 530C430 546 438 550 446 546C444 516 460 500 474 486C478 506 486 514 496 510C498 494 502 486 508 476C518 502 530 512 528 536C536 534 540 528 542 522C558 552 558 578 548 598Z', '#ffd23f', 0.28)
      + coat('M446 598C438 576 448 562 460 552C464 562 470 564 476 560C478 546 484 538 490 530C496 552 510 560 508 578C514 576 516 572 518 568C524 582 524 590 520 598Z', '#fff6c8', 0.24);
    // One bench: a long seat, a back rail and its legs.
    const bench = (x, y, a, s, c, c2) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-84 0H84V13H-84Z" fill="${c}"/><path d="M-84 9H84V13H-84Z" fill="${c2}"/><path d="M-84 -32H84V-20H-84Z" fill="${c}"/><path d="M-84 -23H84V-20H-84Z" fill="${c2}"/><path d="M-70 -36H-60V40H-70ZM60 -36H70V40H60ZM-5 -34H5V13H-5Z" fill="${c2}"/></g>`;
    S.svg(`<g style="transform-origin:480px 600px;animation:${catchFire} ${LOOP}s ease-out infinite">${glow(480, 530, 250, 130, '#ff7a1f', 0.5)}${fire}</g>`, 0, 0, W, H, '', true);
    S.svg(bench(440, 548, -52, 0.85, '#7a4620', '#45260f') + bench(526, 552, 48, 0.85, '#94582a', '#55300f') + bench(478, 568, -4, 1.05, '#b87438', '#6a3c1a'), 0, 0, W, H, `${pitch} ${LOOP}s ease-out infinite`, true);
    const ember = S.kf('0%{translate:0 0;opacity:0}12%{opacity:1}100%{translate:var(--dx) -420px;opacity:0}');
    for (let i = 0; i < 26; i++) { const w = Math.round(S.R(4, 9)), d = S.R(1.6, 3); S.add(`<i style="position:absolute;left:${Math.round(S.R(390, 570))}px;top:${Math.round(S.R(450, 540))}px;width:${w}px;height:${w}px;border-radius:50%;background:${i % 3 ? '#ffb02e' : '#ff6a1f'};--dx:${Math.round(S.R(-260, 260))}px;animation:${ember} ${d.toFixed(2)}s ease-out -${S.R(0, d).toFixed(2)}s infinite"></i>`, true); }
    chant(S, ['LET’S', 'GO', 'DUKE!'], { y: 40, size: 74, colors: ['#fff', '#6f9fff', '#fff'], step: 12 });
    S.confetti(['#1d4fc0', '#fff', '#6f9fff'], 18);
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

  function MIAO(S) {
    // Love and Honor: a red-tailed hawk drops out of the night over the red brick, talons first, hangs there and climbs away.
    S.wash('#c41230', 1.6);
    const beat = S.kf('0%,100%{rotate:-9deg;scale:1 1}50%{rotate:15deg;scale:.97 .86}');
    const bird = svg(`<g transform="translate(330 200)">${hawk((w) => `<g style="animation:${beat} .7s ease-in-out infinite">${w}</g>`)}</g>`, 660, 360);
    act(S, bird, 560, 306, [[0, 900, -460, -24, 0.4], [6, 900, -460, -24, 0.4], [20, 330, 330, -8, 0.96], [25, 200, 318, 0, 1.08], [30, 200, 304], [45, 190, 292, -2], [60, 210, 300, 2], [74, 200, 292], [80, 200, 318, 0, 1.06], [95, -760, -420, 20, 1.2], [100, -760, -420, 20, 1.2]], { ease: 'ease-in-out', front: false });
    // Its moulted tail feathers drift down.
    const plume = svg('<path d="M20 4Q40 40 32 92Q26 112 20 118Q12 110 8 92Q0 40 20 4Z" fill="#c8331f"/><path d="M8.500 84Q20 92 32.500 84L31 95Q20 102 10 95Z" fill="#2c1710"/><path d="M20 10V136" stroke="#f3dcc0" stroke-width="2.500" stroke-linecap="round"/>', 40, 140);
    const fall = S.kf('from{translate:0 -700px}to{translate:0 760px}');
    const rockIt = S.kf('from{rotate:-70deg;transform:translateX(-46px)}to{rotate:60deg;transform:translateX(46px)}');
    for (let i = 0; i < 12; i++) { const w = Math.round(S.R(16, 26)), d = S.R(3.6, 5.4); S.add(`<div style="position:absolute;left:${Math.round(S.R(0, 930))}px;top:0;width:${w}px;height:${n(w * 3.5)}px;animation:${fall} ${d.toFixed(2)}s linear -${S.R(0, d).toFixed(2)}s infinite"><div style="height:100%;animation:${rockIt} ${S.R(1, 1.5).toFixed(2)}s ease-in-out -${S.R(0, 1).toFixed(2)}s infinite alternate">${plume}</div></div>`, false); }
    chant(S, ['LOVE', 'AND', 'HONOR'], { y: 40, size: 74, colors: ['#ff5468', '#fff', '#ff5468'], step: 11 });
    S.confetti(['#c41230', '#fff', '#ff8a96'], 16);
  }
  function COLO(S) {
    // Ralphie's Run: a live buffalo thunders past below the Flatirons at sundown, twice, with the dust flying.
    far(S, '<defs><linearGradient id="coSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a83a" stop-opacity="0"/><stop offset="1" stop-color="#f0a83a" stop-opacity=".75"/></linearGradient><linearGradient id="coRock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d98a5c"/><stop offset="1" stop-color="#7d4334"/></linearGradient></defs><rect x="-500" y="200" width="1960" height="400" fill="url(#coSky)"/>'
      // Green Mountain, then the slabs tilted back against it, each with a sunlit face and a sheer shaded side, in the pines.
      + '<path d="M-500 600V500L-120 470L30 440L130 396L230 340L340 286L440 262L540 282L640 330L740 384L850 420L1000 450L1460 500V600Z" fill="#33403f"/>'
      + '<path d="M372 344L391 355L402 379L418 387L437 435L459 474L490 560L292 560L307 495L326 456L334 417L353 392L359 361Z" fill="url(#coRock)"/><path d="M372 344L391 355L402 379L418 387L437 435L459 474L490 560L437 560L418 482L397 430L387 387Z" fill="#6a3a2e"/><path d="M368 374L349 474M380 409L372 517M342 435L326 525M395 465L399 538M364 495L357 549" stroke="#a5613f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M359 366L353 392L334 420L326 456" stroke="#ffc58f" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M500 356L518 366L528 389L542 397L560 442L581 478L609 560L426 560L440 499L458 462L465 425L482 401L488 372Z" fill="url(#coRock)"/><path d="M500 356L518 366L528 389L542 397L560 442L581 478L609 560L560 560L542 487L523 438L514 397Z" fill="#6a3a2e"/><path d="M496 385L479 478M507 417L500 519M472 442L458 527M521 470L525 540M493 499L486 550" stroke="#a5613f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M488 376L482 401L465 427L458 462" stroke="#ffc58f" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M262 372L279 381L289 402L302 410L319 451L339 485L366 560L191 560L205 504L222 470L228 436L245 413L250 387Z" fill="url(#coRock)"/><path d="M262 372L279 381L289 402L302 410L319 451L339 485L366 560L319 560L302 492L284 447L275 410Z" fill="#6a3a2e"/><path d="M259 398L242 485M269 428L262 522M235 451L222 530M282 477L286 541M255 504L249 551" stroke="#a5613f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M250 391L245 413L228 438L222 470" stroke="#ffc58f" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M612 392L627 400L636 419L648 426L663 463L681 493L705 560L549 560L561 510L576 479L582 449L597 429L602 405Z" fill="url(#coRock)"/><path d="M612 392L627 400L636 419L648 426L663 463L681 493L705 560L663 560L648 500L632 459L624 426Z" fill="#6a3a2e"/><path d="M609 416L594 493M618 442L612 526M588 463L576 533M630 486L633 543M606 510L600 552" stroke="#a5613f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M602 409L597 429L582 451L576 479" stroke="#ffc58f" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M150 420L165 427L174 442L186 448L201 479L219 504L243 560L87 560L99 518L114 493L120 468L135 451L140 431Z" fill="url(#coRock)"/><path d="M150 420L165 427L174 442L186 448L201 479L219 504L243 560L201 560L186 510L170 476L162 448Z" fill="#6a3a2e"/><path d="M147 440L132 504M156 462L150 532M126 479L114 538M168 498L171 546M144 518L138 553" stroke="#a5613f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M140 434L135 451L120 469L114 493" stroke="#ffc58f" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M706 428L718 435L725 449L735 454L747 483L761 507L780 560L656 560L665 520L677 497L682 473L694 457L698 439Z" fill="url(#coRock)"/><path d="M706 428L718 435L725 449L735 454L747 483L761 507L780 560L747 560L735 512L722 481L716 454Z" fill="#6a3a2e"/><path d="M704 446L692 507M711 468L706 534M687 483L677 539M720 502L723 547M701 520L696 553" stroke="#a5613f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M698 441L694 457L682 474L677 497" stroke="#ffc58f" stroke-width="3" fill="none" stroke-linejoin="round"/>'
      + `<g fill="#1c2b26">${row(64, 0, 1, (_, i) => { const x = -60 + i * 17, h = 46 + ((i * 29) % 44) + (x > 250 && x < 700 ? 8 : 0); return `<path d="M${x} ${560 - h}L${x + 15} 560H${x - 15}Z"/>`; })}<path d="M-500 556H1460V600H-500Z"/></g>`);
    const fore = S.kf('0%,100%{transform:rotate(-58deg)}50%{transform:rotate(34deg)}'), hind = S.kf('0%,100%{transform:rotate(48deg)}50%{transform:rotate(-34deg)}');
    const heave = S.kf('0%,100%{translate:0 0;rotate:-3.5deg}50%{translate:0 -20px;rotate:3.5deg}');
    const t = '.46s ease-in-out', legs = [`${fore} ${t} -.06s infinite`, `${hind} ${t} -.06s infinite`, `${hind} ${t} infinite`, `${fore} ${t} infinite`];
    const ralphie = `<div style="width:100%;height:100%;animation:${heave} ${t} infinite">${svg(bison(legs), 420, 270)}</div>`;
    const puff = S.kf('0%{scale:.2;opacity:0;translate:0 0}20%{opacity:.85}100%{scale:1.5;opacity:0;translate:-120px -60px}');
    const dust = (len) => row(12, 0, 1, (_, i) => `<div style="position:absolute;left:${-20 + (i * 53) % len}px;top:${168 + (i * 31) % 50}px;width:${70 + (i * 17) % 50}px;height:${70 + (i * 17) % 50}px;border-radius:50%;background:radial-gradient(circle,#d8b06a,transparent 70%);animation:${puff} ${(0.7 + (i % 4) * 0.12).toFixed(2)}s ease-out -${(i * 0.09).toFixed(2)}s infinite"></div>`);
    act(S, `<div style="position:absolute;inset:0">${dust(260)}</div>${ralphie}`, 400, 257, [[0, -1000, 352], [4, -1000, 352], [50, 1500, 352], [100, 1500, 352]]);
    act(S, `<div style="width:100%;height:100%;scale:-1 1"><div style="position:absolute;inset:0">${dust(260)}</div>${ralphie}</div>`, 400, 257, [[0, 1500, 352], [52, 1500, 352], [97, -1000, 352], [100, -1000, 352]]);
    S.svg('<path d="M-500 590Q480 574 1460 590V620H-500Z" fill="#a8813f"/>', 0, 0, W, H, '', true);
    chant(S, ['SKO', 'BUFFS!'], { y: 40, size: 84, colors: ['#e8cf8a', '#fff'], step: 11 });
    S.confetti(['#cfb87c', '#fff', '#a2a4a3'], 18);
  }

  // Filed under college football; js/fx-teams.js hands the same school's scene to its other college sports.
  const T = (id, key, glowColor, eyebrow, icon, draw) => ['ncaaf', id, key, glowColor, eyebrow, icon, draw];
  K.add({
    towns, shapes, motifs,
    big: ['buckleaf', 'knot'],
    teams: [
      T('194', 'cOSU', '#bb0000', 'Script Ohio', 'chestnut', OSU), T('130', 'cMICH', '#1f5fb8', 'Go Blue!', 'trumpet', MICH), T('87', 'cND', '#c99700', 'Play like a champion', 'shamrock', ND),
      T('333', 'cBAMA', '#9e1b32', 'Roll Tide', 'elephant', BAMA), T('61', 'cUGA', '#ba0c2f', 'Ring the Chapel Bell', 'bell', UGA), T('251', 'cTEX', '#bf5700', 'Light the Tower', 'drum', TEX),
      T('99', 'cLSU', '#461d7c', 'Saturday night in Death Valley', 'tiger-face', LSU), T('2633', 'cTENN', '#ff8200', 'Rocky Top', 'sailboat', TENN), T('228', 'cCLEM', '#f56600', 'Howard’s Rock', 'cannon', CLEM),
      T('193', 'cMIAO', '#c41230', 'Love and Honor', 'hawk', MIAO), T('38', 'cCOLO', '#cfb87c', 'Ralphie’s Run', 'bison', COLO),
      T('2483', 'cORE', '#157a3a', 'Push-ups!', 'duck', ORE), T('150', 'cDUKE', '#1d4fc0', 'Burn the benches', 'smiling-face-with-horns', DUKE), T('2305', 'cKU', '#0051ba', 'Rock Chalk', 'basketball', KU),
    ],
  });
})(window.HP);
