/* HomePlate: the MLB teams' celebrations (the Reds' scene is in js/fx-teams.js). Each has its home town, a neon drawing
   and a scene built on something its ballpark or fans really do. Art is drawn here or in img/fx/: no team logos. */
(function (HP) {
  'use strict';
  const K = HP.fxKit;
  const { W, H, LOOP, act, pic, svg, cross, rear, chant, flock, burst, flag, fountain, text, towns, box, shape, line, fill, sea } = K;

  const shapes = {
    mSaguaro: 'M270 580V80Q270 30 300 30T330 80V580ZM270 360H180Q130 360 130 300V190Q130 160 155 160T180 190V300H270M330 300H420V130Q420 100 445 100T470 130V300Q470 360 420 360H330',
    mPeach: 'M300 170C200 90 50 160 60 320C70 470 210 560 300 570C390 560 530 470 540 320C550 160 400 90 300 170ZM300 170Q260 300 300 570M300 170Q310 80 370 40Q440 30 470 70Q400 130 300 170Z',
    mCrab: 'M300 260C200 260 110 300 90 370C130 450 220 470 300 470S470 450 510 370C490 300 400 260 300 260ZM140 320Q60 300 40 210Q70 170 120 200L90 210L130 250Q170 260 190 290M460 320Q540 300 560 210Q530 170 480 200L510 210L470 250Q430 260 410 290M130 420L50 470M170 450L110 530M470 420L550 470M430 450L490 530M260 265V220M340 265V220',
    mSock: 'M260 40H450V330Q450 390 400 420L220 530Q130 580 90 500Q60 430 140 390L260 330ZM260 110H450M260 165H450M150 385Q230 420 235 520M450 300Q380 310 375 405',
    mStar: 'M300 30L364 222L566 224L404 345L464 538L300 422L136 538L196 345L34 224L236 222Z',
    mSunburst: 'M300 150a150 150 0 1 0 1 0M300 20V100M300 500V580M20 300H100M500 300H580M100 100L160 160M440 440L500 500M500 100L440 160M160 440L100 500',
    mWave: 'M40 250Q105 150 170 250T300 250T430 250T560 250M40 350Q105 250 170 350T300 350T430 350T560 350',
    mBarley: 'M300 590V150M300 150Q260 100 300 30Q340 100 300 150ZM300 230Q230 210 220 130Q295 150 300 230ZM300 230Q370 210 380 130Q305 150 300 230ZM300 320Q230 300 220 220Q295 240 300 320ZM300 320Q370 300 380 220Q305 240 300 320ZM300 410Q230 390 220 310Q295 330 300 410ZM300 410Q370 390 380 310Q305 330 300 410ZM300 520Q200 500 160 420M300 520Q400 500 440 420',
    mNorth: 'M300 20L345 255L580 300L345 345L300 580L255 345L20 300L255 255ZM140 140L260 260M460 140L340 260M140 460L260 340M460 460L340 340',
    mGlove: 'M170 560Q70 450 80 300V220Q80 180 110 180T140 220V300V110Q140 70 175 70T210 110V270V80Q210 40 245 40T280 80V270V100Q280 60 315 60T350 100V290Q380 200 450 190Q520 190 500 250Q450 280 440 380Q430 490 370 560Z',
    mCompass: 'M300 20L360 240L580 300L360 360L300 580L240 360L20 300L240 240ZM300 130a170 170 0 1 0 1 0M300 260a40 40 0 1 0 1 0',
    mBats: 'M80 90Q110 60 140 90L470 470L500 450L540 490L490 540L450 500L470 470M520 90Q490 60 460 90L130 470L100 450L60 490L110 540L150 500L130 470M300 500a40 40 0 1 0 1 0',
    mOrbit: 'M300 170a130 130 0 1 0 1 0M60 420C10 370 140 240 340 160S590 120 560 200S420 370 240 430S90 450 60 420Z',
    mBlossom: 'M300 270C200 200 210 40 270 40L300 90L330 40C390 40 400 200 300 270ZM330 295C380 180 540 160 560 220L520 245L560 290C540 350 390 380 330 295ZM320 330C440 330 520 470 470 505L440 470L405 530C340 530 280 410 320 330ZM280 330C320 410 260 530 195 530L160 470L130 505C80 470 160 330 280 330ZM270 295C210 380 60 350 40 290L80 245L40 220C60 160 220 180 270 295ZM300 280a22 22 0 1 0 1 0',
  };
  const motifs = {
    mARI: ['mSaguaro', '#ff5a6a'], mATH: ['stars3', '#ffd23f'], mATL: ['mPeach', '#ff9a6a'], mBAL: ['mCrab', '#ff7a2e'], mBOS: ['mSock', '#ff4a5e'], mCHC: ['paw', '#5f9cff'],
    mCHW: ['note', '#e9eef5'], REDS: ['mWave', '#ff4a5e'], mCLE: ['wings', '#ff4a5e'], mCOL: ['peaks', '#c79bff'], mDET: ['claws3', '#ff7a2e'], mHOU: ['mOrbit', '#ff8a2e'],
    mKC: ['crown', '#ffd23f'], mLAA: ['palm', '#ff5a6a'], mLAD: ['mSunburst', '#5fc4ff'], mMIA: ['mWave', '#2fe0e0'], mMIL: ['mBarley', '#ffd23f'], mMIN: ['mNorth', '#ff4a5e'],
    mNYM: ['empire', '#ff9a3d'], mNYY: ['crown', '#cfe0ff'], mPHI: ['mBats', '#ff4a5e'], mPIT: ['anchor', '#ffd23f'], mSD: ['palm', '#ffc52e'], mSF: ['mGlove', '#ff8a2e'],
    mSEA: ['mCompass', '#4de0c8'], mSTL: ['mBats', '#ffd23f'], mTB: ['mSunburst', '#ffe28a'], mTEX: ['mStar', '#ff5a6a'], mTOR: ['leaf', '#ff5a5a'], mWSH: ['mBlossom', '#ff9ac0'],
  };

  const big = (S, t, color, y, size = 64) => chant(S, t, { y, size, colors: [color, '#fff'] });
  /** The sky's colours, top to bottom, for a sunset or a dusk. */
  const dusk = (S, stops) => S.sky.push(`<div style="position:absolute;inset:0;background:linear-gradient(to bottom,${stops})"></div>`);
  /** A drawing that stays on the stage, in front of the card or behind it. */
  const set = (S, body, front = true) => S.svg(body, 0, 0, W, H, '', front);
  /** Something flung from below the screen on the left (or right) in a high arc, down and out again. */
  const lob = (S, html, w, h, at, { from = -w - 260, to = W + 260, top = 20, spin = 720, dur = 46 } = {}) => act(S, html, w, h,
    [[0, from, 640], [at, from, 640], [at + dur * 0.25, from + (to - from) * 0.25, top + 150, spin * 0.25], [at + dur * 0.5, (from + to) / 2, top, spin * 0.5],
      [at + dur * 0.75, from + (to - from) * 0.75, top + 150, spin * 0.75], [at + dur, to, 640, spin], [100, to, 640, spin]]);
  const baseball = (S) => pic(S, 'baseball', false);
  const spark = (c) => `<i style="display:block;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,#fff 20%,${c} 45%,transparent 70%)"></i>`;

  /* ---------------- the scenes ---------------- */
  function ARI(S) {
    // Chase Field's pool beyond the right-centre fence, and a home run splashing into it.
    dusk(S, 'transparent 22%,#4a1a4a 48%,#b83a4a 74%,#ff9a4a 94%');
    set(S, '<path d="M250 600V520Q250 505 270 505H690Q710 505 710 520V600Z" fill="#c9ced8"/><path d="M266 600V524H694V600Z" fill="#18b8d8"/><path d="M286 545q18-9 36 0t36 0M420 570q18-9 36 0t36 0M560 548q18-9 36 0t36 0M330 588q18-9 36 0" fill="none" stroke="#d8fbff" stroke-width="5" stroke-linecap="round"/><path d="M250 505H710" stroke="#fff" stroke-width="7"/><path d="M300 505V470Q300 458 312 458T324 470M344 505V470Q344 458 332 458" fill="none" stroke="#e9eef5" stroke-width="6"/>');
    act(S, baseball(S), 64, 64, [[0, -340, 420], [10, -340, 420], [24, 80, 80, 300], [34, 320, 120, 480], [42, 448, 520, 640], [43, 448, 700, 640], [100, 448, 700, 640]]);
    burst(S, 480, 530, ['#bff6ff', '#fff', '#18b8d8'], 42, 30, 250);
    rear(S, pic(S, 'snake', false), 40, 190, 190, { at: 14 });
    big(S, ['RATTLE', 'ON!'], '#ff6a7a', 40, 70);
    S.confetti(['#a71930', '#e3d4ad', '#30ced8'], 20);
  }
  function ATH(S) {
    // The white elephant, the A's emblem since 1902, leading the parade in green and gold.
    S.spots('#efb21e', 2.2);
    cross(S, 'elephant', { y: 380, w: 220, count: 1, dur: 72, bob: 14, tilt: 4 });
    cross(S, 'elephant', { y: 450, w: 130, count: 3, gap: 8, start: 20, dur: 56, bob: 10, tilt: 3 });
    S.pulse('drum', 20, 20, 120, 10, 0.5); S.pulse('drum', 820, 20, 120, 10, 0.5, 0.25);
    big(S, ["LET'S", 'GO', 'A’S!'], '#efb21e', 40, 62);
    S.confetti(['#efb21e', '#0a6a4a', '#fff'], 30);
  }
  function ATL(S) {
    // Fireworks over Atlanta, and peaches ripe off the tree.
    S.fireworks([[120, 130, '#ff5a6a', 0], [840, 130, '#fff', 0.5], [300, 80, '#ffd23f', 1.1], [660, 80, '#ff5a6a', 1.6], [480, 60, '#fff', 2.1]]);
    [[60, 8], [390, 16], [720, 12]].forEach(([x, at]) => rear(S, pic(S, 'peach', false), x, 180, 180, { at, top: 405 }));
    lob(S, baseball(S), 76, 76, 6, { top: 30 });
    big(S, ['FOR', 'THE', 'A!'], '#ff5a6a', 40, 74);
    S.confetti(['#ce1141', '#13274f', '#fff'], 28);
  }
  function BAL(S) {
    // The Homer Hose: the dugout sprays everyone down, and orange birds flock in.
    S.wash('#df4601', 1.4);
    flock(S, '#111', '#ff6a18', 14, { y: 20, spread: 190 });
    const jet = S.kf('from{stroke-dashoffset:0}to{stroke-dashoffset:-60}');
    const sweep = S.kf('from{rotate:-14deg}to{rotate:12deg}');
    [[-20, 1], [760, -1]].forEach(([x, f], i) => S.add(`<div style="position:absolute;left:${x}px;top:330px;width:220px;height:280px;scale:${f} 1"><div style="width:100%;height:100%;transform-origin:20% 90%;animation:${sweep} ${(0.9 + i * 0.1).toFixed(1)}s ease-in-out infinite alternate">${svg(`<path d="M0 280Q10 190 70 180" fill="none" stroke="#2f7a3a" stroke-width="22" stroke-linecap="round"/><path d="M58 168L112 150L122 176L72 196Z" fill="#c9ced8" stroke="#fff" stroke-width="4"/><g fill="none" stroke="#bfefff" stroke-linecap="round" stroke-dasharray="26 14" style="animation:${jet} .25s linear infinite"><path d="M118 158Q200 40 300 70" stroke-width="12"/><path d="M122 165Q230 90 320 160" stroke-width="10"/><path d="M122 172Q200 120 270 250" stroke-width="8"/></g>`, 220, 280)}</div></div>`, true));
    big(S, ['BIRDLAND!'], '#ff7a2e', 476, 80);
    S.confetti(['#df4601', '#111', '#fff'], 18);
  }
  function BOS(S) {
    // Over the Green Monster: the wall, its hand-turned scoreboard, the yellow Pesky-side foul pole, and the ball going over.
    let board = '';
    for (let c = 0; c < 9; c++) for (let r = 0; r < 2; r++) board += `<rect x="${178 + c * 68}" y="${522 + r * 34}" width="54" height="26" fill="#0c3a22" stroke="#e9eef5" stroke-width="2"/>${text(205 + c * 68, 542 + r * 34, 18, '#fff', r ? (c * 3) % 5 : (c * 2 + 1) % 4)}`;
    set(S, `<path d="M120 600V486H840V600Z" fill="#1d6a3e"/><path d="M120 486H840" stroke="#8fd0a0" stroke-width="7"/>${board}<path d="M862 600V250" stroke="#ffd23f" stroke-width="10"/>`);
    lob(S, baseball(S), 70, 70, 8, { from: -90, to: 1100, top: 30 });
    lob(S, baseball(S), 54, 54, 40, { from: -90, to: 1100, top: 80, dur: 44 });
    chant(S, ['SO', 'GOOD!', 'SO', 'GOOD!'], { y: 40, size: 58, colors: ['#ff5a6a', '#fff'] });
    S.confetti(['#bd3039', '#0d2b56', '#fff'], 24);
  }
  function CHC(S) {
    // Wrigley: the ivy on the outfield wall, the red marquee and "Hey hey!"
    let ivy = '';
    for (let i = 0; i < 230; i++) { const x = Math.round(S.R(0, 960)), y = Math.round(S.R(500, 598)), r = Math.round(S.R(9, 17)); ivy += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${Math.round(r * 0.75)}" fill="${['#2f8f46', '#3faa54', '#236b34'][i % 3]}" transform="rotate(${Math.round(S.R(-50, 50))} ${x} ${y})"/>`; }
    set(S, `<path d="M0 600V505H960V600Z" fill="#7a3a22"/>${ivy}`);
    set(S, `<path d="M300 505V440Q300 420 330 418L360 400H600L630 418Q660 420 660 440V505Z" fill="#c8102e" stroke="#fff" stroke-width="6"/>${text(480, 446, 34, '#fff', 'WRIGLEY FIELD')}<rect x="345" y="460" width="270" height="34" fill="#111"/>${text(480, 485, 22, '#ffd23f', 'CUBS WIN THE DAY')}`);
    const bulbs = S.kf('0%,100%{opacity:1}50%{opacity:.25}');
    for (let i = 0; i < 17; i++) S.add(`<i style="position:absolute;left:${310 + i * 21}px;top:450px;width:7px;height:7px;border-radius:50%;background:#ffe28a;animation:${bulbs} .5s steps(1) ${(i % 2) * 0.25}s infinite"></i>`, true);
    lob(S, baseball(S), 70, 70, 6);
    big(S, ['HEY', 'HEY!'], '#5f9cff', 40, 88);
    S.confetti(['#0e3386', '#cc3433', '#fff'], 24);
  }
  function CHW(S) {
    // The exploding scoreboard: pinwheels spin up and the fireworks go off.
    S.fireworks([[110, 110, '#fff', 0], [850, 110, '#ffd23f', 0.4], [330, 60, '#4dffb0', 0.9], [630, 60, '#ff5a6a', 1.4], [480, 120, '#fff', 1.9]]);
    const spin = S.kf('to{rotate:360deg}');
    set(S, '<path d="M140 600V470H820V600Z" fill="#14161c" stroke="#c9ced8" stroke-width="5"/>');
    const colors = ['#ff5a5a', '#ffd23f', '#4dffb0', '#5fc4ff', '#ff5a8a', '#ffd23f', '#5fc4ff'];
    colors.forEach((c, i) => {
      const x = 175 + i * 98;
      set(S, `<path d="M${x} 470V420" stroke="#c9ced8" stroke-width="7"/>`);
      const vanes = [0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<path d="M50 50L50 2Q72 8 74 26Z" fill="${d % 90 ? '#fff' : c}" transform="rotate(${d} 50 50)"/>`).join('');
      S.add(`<div style="position:absolute;left:${x - 45}px;top:375px;width:90px;height:90px;animation:${spin} ${(0.7 + (i % 3) * 0.15).toFixed(2)}s linear infinite">${svg(`${vanes}<circle cx="50" cy="50" r="8" fill="#c9ced8"/>`, 100, 100)}</div>`, true);
    });
    chant(S, ['HE', 'GONE!'], { y: 500, size: 66, colors: ['#fff', '#c4ced4'] });
    S.confetti(['#fff', '#c4ced4', '#111'], 24);
  }
  function CLE(S) {
    // The drum in the bleachers, beating a rally.
    S.wash('#e31937', 1.1);
    const boom = S.kf('0%,30%{scale:.5;opacity:0}36%{opacity:.9}100%{scale:2.6;opacity:0}');
    [0, 0.35].forEach((d) => S.svg(`<circle cx="480" cy="500" r="95" fill="none" stroke="#ff5a6a" stroke-width="8" style="transform-origin:480px 500px;animation:${boom} .7s ease-out ${d}s infinite"/>`));
    set(S, '<circle cx="480" cy="505" r="92" fill="#f4eed8" stroke="#c8102e" stroke-width="16"/><circle cx="480" cy="505" r="100" fill="none" stroke="#fff" stroke-width="3"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<circle cx="480" cy="413" r="7" fill="#c9ced8" transform="rotate(${d} 480 505)"/>`).join('') + text(480, 516, 34, '#00285e', 'RALLY'));
    const hit = S.kf('0%,100%{rotate:-30deg}45%,55%{rotate:14deg}');
    [[260, 1], [600, -1]].forEach(([x, f], i) => S.add(`<div style="position:absolute;left:${x}px;top:390px;width:100px;height:140px;scale:${f} 1"><div style="width:100%;height:100%;transform-origin:5% 95%;animation:${hit} .7s ease-in ${i * 0.35}s infinite">${svg('<path d="M10 132L76 56" stroke="#c9963f" stroke-width="12" stroke-linecap="round"/><circle cx="82" cy="50" r="19" fill="#fff" stroke="#c8102e" stroke-width="5"/>', 100, 140)}</div></div>`, true));
    big(S, ["LET'S", 'GO', 'GUARDS!'], '#ff5a6a', 40, 58);
    S.fireworks([[110, 200, '#fff', 0.3], [850, 200, '#ff5a6a', 1.2]]);
    S.confetti(['#e31937', '#00285e', '#fff'], 24);
  }
  function COL(S) {
    // Coors Field's fountains among the pines, and Dinger the purple dinosaur.
    const pine = (x, h) => `<path d="M${x} ${600 - h}L${x + h * 0.3} ${600 - h * 0.42}H${x + h * 0.14}L${x + h * 0.38} 600H${x - h * 0.38}L${x - h * 0.14} ${600 - h * 0.42}H${x - h * 0.3}Z" fill="#14603a"/>`;
    set(S, [[40, 150], [105, 100], [860, 110], [925, 160], [250, 90], [710, 90]].map(([x, h]) => pine(x, h)).join(''));
    [180, 780].forEach((x) => fountain(S, x, '#bfe8ff', 170));
    rear(S, `<div style="width:100%;height:100%;filter:hue-rotate(160deg) saturate(1.1)">${pic(S, 't-rex', false)}</div>`, 360, 240, 240, { at: 12 });
    big(S, ['ROCKIES', 'WIN', 'THE', 'DAY'], '#c79bff', 40, 50);
    S.confetti(['#33006f', '#c4ced4', '#fff'], 26);
  }
  function DET(S) {
    // Comerica Park's tigers, eyes glowing, and the fountain in center field shooting up.
    S.spots('#fa4616', 2);
    [480, 410, 550].forEach((x, i) => fountain(S, x, '#bfe8ff', i ? 130 : 200));
    const glow = S.kf('0%,100%{opacity:.35}50%{opacity:1}');
    [[30, false, 6], [710, true, 10]].forEach(([x, flip, at]) => {
      const eyes = `<i style="position:absolute;left:66px;top:96px;width:36px;height:30px;border-radius:50%;background:radial-gradient(circle,#fff 10%,#ffb020 35%,transparent 70%);animation:${glow} .8s ease-in-out infinite"></i><i style="position:absolute;left:118px;top:96px;width:36px;height:30px;border-radius:50%;background:radial-gradient(circle,#fff 10%,#ffb020 35%,transparent 70%);animation:${glow} .8s ease-in-out infinite"></i>`;
      rear(S, `<div style="position:relative;width:100%;height:100%;${flip ? 'scale:-1 1;' : ''}">${pic(S, 'tiger-face', false)}${eyes}</div>`, x, 220, 220, { at });
    });
    big(S, ['ROAR,', 'DETROIT!'], '#ff7a2e', 40, 70);
    S.confetti(['#fa4616', '#0c2340', '#fff'], 24);
  }
  function HOU(S) {
    // The train on the wall above the Crawford Boxes, hauling a load of oranges the length of left field.
    set(S, '<path d="M0 574H960" stroke="#c9ced8" stroke-width="6"/>' + Array.from({ length: 33 }, (_, i) => `<path d="M${i * 30} 574v14" stroke="#8a5a2b" stroke-width="9"/>`).join(''), false);
    const wheel = (x, r) => `<circle cx="${x}" cy="${150 - r}" r="${r}" fill="#20242c" stroke="#e9eef5" stroke-width="5"/><circle cx="${x}" cy="${150 - r}" r="5" fill="#e9eef5"/>`;
    // It faces right, the way it is going: cab at the back, boiler, chimney, lamp and cowcatcher at the front.
    let oranges = '';
    for (let i = 0; i < 11; i++) oranges += `<circle cx="${32 + (i % 6) * 30 + (i > 5 ? 15 : 0)}" cy="${i > 5 ? 62 : 86}" r="17" fill="#ff8a1f" stroke="#ffd9a0" stroke-width="3"/>`;
    const engine = svg(`${oranges}<path d="M10 90H220L206 126H24Z" fill="#7a4520" stroke="#e8c474" stroke-width="4"/>${wheel(60, 18)}${wheel(170, 18)}<path d="M220 110H250" stroke="#c9ced8" stroke-width="8"/><path d="M250 30H340V124H250Z" fill="#c8501a" stroke="#fff" stroke-width="4"/><rect x="266" y="46" width="56" height="34" fill="#ffe28a"/><path d="M240 30H350" stroke="#0c2340" stroke-width="12"/><path d="M340 62H446Q462 62 462 92T446 122H340Z" fill="#0c2340" stroke="#e9eef5" stroke-width="4"/><path d="M400 62V24L388 8H436L424 24V62Z" fill="#20242c" stroke="#e9eef5" stroke-width="4"/><circle cx="458" cy="68" r="11" fill="#fff3c4"/><path d="M462 108L496 140H440V122Z" fill="#8d98ad" stroke="#e9eef5" stroke-width="3"/>${wheel(284, 24)}${wheel(352, 20)}${wheel(410, 20)}`, 500, 150);
    act(S, engine, 500, 150, [[0, -760, 428], [6, -760, 428], [88, 1240, 428], [100, 1240, 428]]);
    const puff = S.kf('0%{scale:.3;opacity:.8}100%{scale:1.6;opacity:0;translate:-70px -80px}');
    for (let i = 0; i < 4; i++) act(S, `<div style="width:100%;height:100%;border-radius:50%;background:#e9eef5;animation:${puff} 1s ease-out ${(i * 0.25).toFixed(2)}s infinite"></div>`, 46, 46, [[0, -383, 390], [6, -383, 390], [88, 1617, 390], [100, 1617, 390]], { front: false });
    big(S, ['ALL', 'ABOARD!'], '#ff8a2e', 40, 78);
    S.confetti(['#eb6e1f', '#002d62', '#fff'], 24);
  }
  function KC(S) {
    // Kauffman Stadium's wall of fountains, shooting higher and higher.
    S.wash('#2a6fd8', 1.3);
    [[60, 150], [160, 190], [270, 140], [380, 200], [480, 150], [580, 200], [690, 140], [800, 190], [900, 150]].forEach(([x, h], i) => fountain(S, x, i % 2 ? '#bfe8ff' : '#7ab2dd', h));
    set(S, '<path d="M0 580H960V600H0Z" fill="#7ab2dd"/>');
    lob(S, baseball(S), 70, 70, 8);
    big(S, ['LET’S', 'GO', 'ROYALS!'], '#ffd23f', 40, 58);
    S.confetti(['#004687', '#bd9b60', '#fff'], 24);
  }
  function LAA(S) {
    // The halo lights up over the Big A and the Rally Monkey jumps for joy.
    S.spots('#ba0021', 1.8);
    const glow = S.kf('from{opacity:.45}to{opacity:1}');
    set(S, `<g style="animation:${glow} .5s ease-in-out infinite alternate"><ellipse cx="480" cy="110" rx="190" ry="38" fill="none" stroke="#ffd23f" stroke-width="26" opacity=".35"/><ellipse cx="480" cy="110" rx="190" ry="38" fill="none" stroke="#ffe98a" stroke-width="12"/></g>`);
    const jump = S.kf('0%,100%{translate:0 0;rotate:-8deg}50%{translate:0 -42px;rotate:8deg}');
    rear(S, `<div style="width:100%;height:100%;animation:${jump} .6s ease-in-out infinite">${pic(S, 'monkey', false)}</div>`, 370, 220, 220, { at: 14 });
    chant(S, ['RALLY', 'TIME!'], { y: 40, size: 76, colors: ['#fff', '#ff5a6a'], at: 20 });
    S.confetti(['#ba0021', '#c4ced4', '#fff'], 28);
  }
  function LAD(S) {
    // A Dodger Stadium evening: the pastel sunset, palms and beach balls bouncing around the stands.
    dusk(S, 'transparent 14%,#27408a 40%,#c46a9a 68%,#ffb45a 92%');
    const ball = svg('<circle cx="50" cy="50" r="46" fill="#fff"/><path d="M50 50L50 4A46 46 0 0 1 90 27Z" fill="#e0303a"/><path d="M50 50L90 73A46 46 0 0 1 50 96Z" fill="#005a9c"/><path d="M50 50L10 73A46 46 0 0 1 10 27Z" fill="#ffd23f"/><circle cx="50" cy="50" r="9" fill="#fff" stroke="#c9ced8" stroke-width="2"/>', 100, 100);
    for (let i = 0; i < 7; i++) {
      const w = Math.round(S.R(60, 110)), from = i % 2 ? 1220 : -330, to = i % 2 ? -330 : 1220, at = i * 5 + 2, frames = [[0, from, 470]];
      frames.push([at, from, 470]);
      for (let j = 1; j <= 8; j++) frames.push([at + j * 7.5, from + ((to - from) * j) / 8, j % 2 ? S.R(10, 130) : S.R(420, 490), j * (i % 2 ? -80 : 80)]);
      frames.push([100, to, 470]);
      act(S, ball, w, w, frames, { front: false }); // behind the card, so they never cover it
    }
    big(S, ['THINK', 'BLUE!'], '#8fd0ff', 476, 80);
    S.confetti(['#005a9c', '#fff', '#ef3e42'], 18);
  }
  function MIA(S) {
    // A blue marlin leaps clear of the water, bill first, under South Beach neon colours.
    dusk(S, 'transparent 20%,#20206a 46%,#b83a8a 72%,#ff9a6a 92%');
    const marlin = svg('<path d="M20 120C80 60 170 50 250 66L300 62L440 58L318 92C290 130 210 150 130 134L60 168L74 122L20 74Z" fill="#1478c8" stroke="#bff6ff" stroke-width="5" stroke-linejoin="round"/><path d="M110 66Q150 4 210 8Q190 34 236 64Z" fill="#0c4a8a" stroke="#bff6ff" stroke-width="4" stroke-linejoin="round"/><path d="M128 130C200 138 270 120 318 92C260 100 180 104 110 110Z" fill="#e9f6ff"/><path d="M210 134L180 176L240 130Z" fill="#0c4a8a" stroke="#bff6ff" stroke-width="3"/><circle cx="286" cy="80" r="9" fill="#fff"/><circle cx="288" cy="80" r="4" fill="#111"/>', 450, 190);
    act(S, marlin, 330, 139, [[0, 40, 660, -45], [10, 40, 660, -45], [24, 180, 420, -30], [36, 320, 376, 0], [48, 470, 420, 30], [62, 620, 660, 50], [100, 620, 660, 50]]);
    burst(S, 200, 540, ['#bff6ff', '#fff', '#00a3e0'], 14, 22, 200);
    burst(S, 740, 540, ['#bff6ff', '#fff', '#00a3e0'], 58, 22, 200);
    sea(S, '#0a8ab8', 0.96, 80);
    big(S, ['MARLIN', 'PARTY!'], '#2fe0e0', 40, 70);
    S.confetti(['#00a3e0', '#ef3340', '#fff'], 18);
  }
  function MIL(S) {
    // The Racing Sausages: five of them pounding round the warning track.
    S.wash('#ffc52e', 1.3);
    // Every sausage runs to the right; only its hat and colour change.
    const hats = [
      '<path d="M26 26H74L68 12H36Z" fill="#2a5ad8"/>', // the brat's cap
      '<path d="M20 26Q52 -8 82 26Z" fill="#2f8f46"/><path d="M76 18l14 -14" stroke="#e8c474" stroke-width="5"/>', // the Polish
      '<path d="M32 26V6H68V26M20 28H82" stroke="#fff" stroke-width="7" fill="#fff"/>', // the Italian chef's hat
      '<path d="M26 26H76V16H26ZM64 20H92" fill="#c8102e" stroke="#c8102e" stroke-width="5"/>', // the hot dog's cap
      '<path d="M16 28H88" stroke="#d8a020" stroke-width="7"/><path d="M34 28Q52 0 70 28Z" fill="#d8a020"/>', // the chorizo's sombrero
    ];
    const run = S.kf('from{rotate:-32deg}to{rotate:32deg}');
    ['#b8702a', '#d0453a', '#c95a3a', '#e8794a', '#a8301e'].forEach((c, i) => {
      const leg = (x, d) => `<path d="M${x} 116L${x} 156H${x + 14}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" style="transform-origin:${x}px 116px;animation:${run} .2s ease-in-out ${d}s infinite alternate"/>`;
      const s = svg(`${leg(40, -0.2)}${leg(62, 0)}<rect x="28" y="24" width="46" height="100" rx="23" fill="${c}" stroke="#fff" stroke-width="4" transform="rotate(8 51 74)"/><circle cx="54" cy="52" r="5" fill="#fff"/><circle cx="70" cy="54" r="5" fill="#fff"/><circle cx="56" cy="52" r="2.5" fill="#111"/><circle cx="72" cy="54" r="2.5" fill="#111"/><path d="M52 68Q62 78 72 70" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>${hats[i]}`, 100, 164);
      const at = 4 + [6, 0, 12, 3, 9][i], lead = [40, -10, 70, 10, 30][i];
      act(S, s, 100, 164, [[0, -340, 424], [at, -340, 424], [at + 30, 40 + i * 170 + lead, 424], [at + 52, 170 + i * 170 - lead, 424], [at + 72, 1240, 424], [100, 1240, 424]]);
    });
    big(S, ['GET', 'UP,', 'GET', 'OUTTA', 'HERE!'], '#ffd23f', 40, 46);
    S.confetti(['#ffc52e', '#12284b', '#fff'], 26);
  }
  function MIN(S) {
    // Homer Hankies, whirled from the stands since 1987.
    S.wash('#d31145', 1.3);
    const hanky = (sway) => svg(`<g style="transform-origin:70px 120px;animation:${sway}"><path d="M70 120L8 66Q30 20 76 8Q120 24 136 70Q100 80 70 120Z" fill="#fff" stroke="#d31145" stroke-width="5" stroke-linejoin="round"/><circle cx="72" cy="58" r="20" fill="#fff" stroke="#d31145" stroke-width="5"/><path d="M62 42Q72 58 62 74M82 42Q72 58 82 74" fill="none" stroke="#d31145" stroke-width="3"/></g><path d="M70 130V290" stroke="#002b5c" stroke-width="28" stroke-linecap="round"/><circle cx="70" cy="124" r="17" fill="#e8b48a" stroke="#8a5a3a" stroke-width="2.5"/>`, 140, 290);
    [[10, 380, 0], [150, 420, 0.2], [290, 448, 0.1], [530, 448, 0.3], [670, 420, 0.15], [810, 380, 0.25]].forEach(([x, y, d], i) => {
      const wave = S.kf('from{rotate:-30deg}to{rotate:30deg}');
      rear(S, hanky(`${wave} .34s ease-in-out -${d}s infinite alternate`), x, 140, 290, { at: 4 + (i % 3) * 3, top: y });
    });
    lob(S, baseball(S), 70, 70, 10);
    big(S, ['WIN,', 'TWINS!'], '#ff5a6a', 40, 84);
    S.confetti(['#d31145', '#002b5c', '#fff'], 24);
  }
  function NYM(S) {
    // The Home Run Apple rises out of its hat behind center field.
    S.fireworks([[130, 130, '#ff8a2e', 0], [830, 130, '#5f9cff', 0.6], [300, 80, '#fff', 1.2], [660, 80, '#ff8a2e', 1.7]]);
    const rise = S.kf('0%,8%{translate:0 260px}34%,86%{translate:0 0}96%,100%{translate:0 260px}');
    S.add(`<div style="position:absolute;left:370px;top:340px;width:220px;height:210px;animation:${rise} ${LOOP}s ease-out infinite">${svg('<path d="M110 48C60 16 10 50 16 112C24 172 70 208 110 196C150 208 196 172 204 112C210 50 160 16 110 48Z" fill="#d8202f" stroke="#fff" stroke-width="5"/><path d="M110 50Q108 24 122 8" fill="none" stroke="#6a3a1a" stroke-width="9" stroke-linecap="round"/><path d="M122 22Q150 0 178 16Q152 42 122 22Z" fill="#3faa54"/><path d="M46 86Q56 62 84 60" fill="none" stroke="#ff9a9a" stroke-width="11" stroke-linecap="round"/>' + text(110, 142, 40, '#fff', 'HOME') + text(110, 176, 32, '#fff', 'RUN'), 220, 210)}</div>`, true);
    // The hat it sits in stays put, hiding the apple until it comes up.
    set(S, '<path d="M350 548H610L596 600H364Z" fill="#12182c" stroke="#ff8a2e" stroke-width="6"/><path d="M330 548H630" stroke="#2a3a6a" stroke-width="16" stroke-linecap="round"/>');
    big(S, ["LET'S", 'GO', 'METS!'], '#ff8a2e', 40, 72);
    S.confetti(['#002d72', '#ff5910', '#fff'], 26);
  }
  function NYY(S) {
    // Yankee Stadium's white frieze across the top, and the Bronx Bombers' baseballs bursting overhead.
    S.spots('#c4ced4', 2.6);
    let frieze = '<path d="M-200 0H1160V26H-200Z" fill="#eef2f8"/><path d="M-200 66H1160" stroke="#eef2f8" stroke-width="10"/>';
    for (let x = -200; x < 1160; x += 80) frieze += `<path d="M${x} 66V26M${x} 66Q${x} 30 ${x + 40} 30T${x + 80} 66M${x + 24} 40L${x + 40} 66L${x + 56} 40" fill="none" stroke="#eef2f8" stroke-width="8"/>`;
    S.add(`<div style="position:absolute;left:0;top:var(--sky,0px);width:960px;height:80px">${svg(frieze, 960, 80)}</div>`, true);
    [[10, 4, -90, 90], [26, 1, 1050, 380], [44, 2, -90, 620], [58, 3, 1050, 780]].forEach(([at, i, from, to]) => {
      act(S, baseball(S), 58, 58, [[0, from, 640], [at, from, 640], [at + 14, (from + to) / 2, 140 - i * 6, 360], [at + 18, to, 120 + i * 8, 500], [at + 19, to, 700, 500, 0], [100, to, 700, 500, 0]]);
      burst(S, to + 29, 148 + i * 8, ['#fff', '#8fb4ff', '#ffd23f'], at + 18, 18, 190);
    });
    chant(S, ['THE', 'BRONX', 'BOMBERS!'], { y: 500, size: 62, colors: ['#fff', '#c4ced4', '#fff'] });
    S.confetti(['#fff', '#c4ced4', '#0c2340'], 22);
  }
  function PHI(S) {
    // The giant Liberty Bell beyond right-center lights up and rings after a Phillies home run.
    S.wash('#e81828', 1);
    const swing = S.kf('from{rotate:-13deg}to{rotate:13deg}');
    const blink = S.kf('0%,100%{opacity:1}50%{opacity:.25}');
    const outline = 'M180 70C110 72 100 150 92 210Q84 262 50 290H310Q276 262 268 210C260 150 250 72 180 70Z';
    let bulbs = '';
    [[180, 70], [140, 84], [112, 128], [100, 180], [88, 240], [60, 282], [100, 290], [150, 290], [210, 290], [260, 290], [300, 282], [272, 240], [260, 180], [248, 128], [220, 84]].forEach(([x, y], i) => { bulbs += `<circle cx="${x}" cy="${y}" r="9" fill="#fff" style="animation:${blink} .4s steps(1) ${(i % 2) * 0.2}s infinite"/>`; });
    set(S, '<path d="M350 600L366 352H594L610 600M344 352H616" fill="none" stroke="#8d98ad" stroke-width="16"/>');
    S.add(`<div style="position:absolute;left:300px;top:332px;width:360px;height:320px;transform-origin:50% 12%;scale:.82;animation:${swing} .55s ease-in-out infinite alternate">${svg(`<rect x="146" y="40" width="68" height="34" fill="#1d3c80" stroke="#fff" stroke-width="3"/><path d="${outline}" fill="#1d3c80" stroke="#e81828" stroke-width="12"/><path d="M186 290L172 232L192 204L178 160" fill="none" stroke="#fff" stroke-width="6"/>${bulbs}<circle cx="180" cy="306" r="18" fill="#c9ced8"/>`, 360, 320)}</div>`, true);
    chant(S, ['RING', 'THE', 'BELL!'], { y: 40, size: 72, colors: ['#fff', '#ff5a6a', '#fff'] });
    S.fireworks([[110, 170, '#ff5a6a', 0], [850, 170, '#5f9cff', 0.9]]);
    S.confetti(['#e81828', '#002d72', '#fff'], 24);
  }
  function PIT(S) {
    // Raise the Jolly Roger, while the Great Pirogi Race goes by below.
    S.wash('#fdb827', 1.3);
    const up = S.kf('0%,6%{translate:0 440px}34%,88%{translate:0 0}98%,100%{translate:0 440px}');
    const skull = '<g fill="#fff"><circle cx="92" cy="44" r="24"/><rect x="78" y="56" width="28" height="22" rx="6"/></g><g fill="#111"><circle cx="83" cy="44" r="7"/><circle cx="101" cy="44" r="7"/></g><path d="M50 80L134 106M134 80L50 106" stroke="#fff" stroke-width="10" stroke-linecap="round"/>';
    [[40, false], [736, true]].forEach(([x, mirror]) => {
      flag(S, x, 290, '#111', '', { mirror, anim: `${up} ${LOOP}s ease-out infinite` });
      S.svg(skull, x, 290, 184, 130, `${up} ${LOOP}s ease-out infinite`, true);
    });
    const hop = S.kf('from{translate:0 0;rotate:-10deg}to{translate:0 -26px;rotate:10deg}');
    ['#2a5ad8', '#e0303a', '#2f8f46', '#8a3ad8'].forEach((c, i) => {
      const pirogi = svg(`<path d="M10 82Q10 10 60 10T110 82Q60 100 10 82Z" fill="#f4d890" stroke="#b8863a" stroke-width="4"/><path d="M20 78l8-4M36 84l7-5M54 87l6-6M74 86l5-6M92 80l5-5" stroke="#b8863a" stroke-width="3"/><path d="M26 34Q60 0 94 34Z" fill="${c}"/><circle cx="46" cy="50" r="5" fill="#111"/><circle cx="76" cy="50" r="5" fill="#111"/><path d="M46 64Q61 76 76 64" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M42 92v18h10M78 92v18h10" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`, 120, 116);
      const at = 8 + [4, 0, 9, 6][i];
      act(S, `<div style="width:100%;height:100%;animation:${hop} .22s ease-in-out -${i * 0.07}s infinite alternate">${pirogi}</div>`, 110, 106, [[0, -340, 480], [at, -340, 480], [at + 70, 1240, 480], [100, 1240, 480]]);
    });
    big(S, ['RAISE', 'IT!'], '#ffd23f', 40, 90);
    S.confetti(['#fdb827', '#111', '#fff'], 24);
  }
  function SD(S) {
    // The swag chain: the big gold chain the Padres drape over whoever goes deep, over the Western Metal Supply corner.
    dusk(S, 'transparent 14%,#3a2a5a 40%,#c8663a 70%,#ffc425 94%');
    let brick = '<path d="M60 600V430H220V600Z" fill="#9a4a2a"/><path d="M56 430H224" stroke="#e8c474" stroke-width="10"/>';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) brick += `<rect x="${76 + c * 36}" y="${452 + r * 46}" width="20" height="28" fill="#ffe9b0"/>`;
    set(S, brick, false);
    const swing = S.kf('from{rotate:-7deg}to{rotate:7deg}');
    let links = '';
    for (let i = 0; i <= 22; i++) { const t = i / 22, x = 40 + 320 * t, y = 20 + 4 * 170 * t * (1 - t); links += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="14" ry="10" fill="none" stroke="#ffd23f" stroke-width="7" transform="rotate(${Math.round(Math.atan(4 * 170 * (1 - 2 * t) / 320) * 57.3 + (i % 2 ? 35 : -35))} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }
    const chain = svg(`${links}<circle cx="200" cy="214" r="46" fill="#ffd23f" stroke="#fff3a6" stroke-width="7"/>${text(200, 226, 34, '#2f241d', 'SD')}`, 400, 270);
    act(S, `<div style="width:100%;height:100%;transform-origin:50% 0;animation:${swing} .8s ease-in-out infinite alternate">${chain}</div>`, 400, 270,
      [[0, 280, -900], [6, 280, -900], [22, 280, 350], [27, 280, 324], [32, 280, 338], [86, 280, 338], [97, 280, 700], [100, 280, 700]]);
    for (let i = 0; i < 10; i++) { const w = Math.round(S.R(20, 40)), x = Math.round(S.R(240, 720)), y = Math.round(S.R(390, 560)); const tw = S.kf('0%,24%{scale:0}40%{scale:1}55%{scale:.2}70%{scale:1}92%,100%{scale:0}'); S.add(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w}px;animation:${tw} ${(LOOP / 2).toFixed(1)}s ease-in-out ${(i * 0.17).toFixed(2)}s infinite">${spark('#ffd23f')}</div>`, true); }
    big(S, ['SLAM', 'DIEGO!'], '#ffc425', 40, 82);
    S.confetti(['#ffc425', '#6a4a2f', '#fff'], 24);
  }
  function SF(S) {
    // A splash hit into McCovey Cove, where the kayakers wait.
    act(S, baseball(S), 62, 62, [[0, -340, 400], [8, -340, 400], [24, 90, 60, 320], [36, 340, 110, 500], [46, 449, 522, 660], [47, 449, 700, 660], [100, 449, 700, 660]]);
    burst(S, 480, 535, ['#bff6ff', '#fff', '#2aa6d8'], 46, 34, 280);
    const bob = S.kf('from{translate:0 0;rotate:-4deg}to{translate:0 -10px;rotate:4deg}');
    [[90, '#ff6a1f', 1], [250, '#ffd23f', 1], [620, '#2fbf6a', -1], [780, '#ff5a8a', -1]].forEach(([x, c, f], i) => S.add(`<div style="position:absolute;left:${x}px;top:478px;width:130px;height:90px;scale:${f} 1"><div style="width:100%;height:100%;animation:${bob} ${(0.9 + i * 0.12).toFixed(2)}s ease-in-out infinite alternate">${svg(`<path d="M52 56Q46 30 62 28T76 56Z" fill="#14161c"/><circle cx="63" cy="20" r="12" fill="#e8b48a"/><path d="M50 14Q63 2 76 14Z" fill="#fd5a1e"/><path d="M26 16L106 66" stroke="#c9ced8" stroke-width="5"/><ellipse cx="22" cy="14" rx="14" ry="7" fill="#c9ced8" transform="rotate(32 22 14)"/><ellipse cx="110" cy="69" rx="14" ry="7" fill="#c9ced8" transform="rotate(32 110 69)"/><path d="M0 54Q65 74 130 54Q112 82 65 82T0 54Z" fill="${c}" stroke="#fff" stroke-width="4"/>`, 130, 90)}</div></div>`, true));
    sea(S, '#14618a', 0.9, 62);
    big(S, ['SPLASH', 'HIT!'], '#ff8a2e', 40, 78);
    S.confetti(['#fd5a1e', '#111', '#efd19f'], 22);
  }
  function SEA(S) {
    // The home run trident rises from Puget Sound, and the Salmon Run swims... runs across.
    S.spots('#005c5c', 2.4);
    const trident = svg('<path d="M100 70V420" stroke="#d7b45a" stroke-width="20" stroke-linecap="round"/><path d="M100 8L124 62H112V130H88V62H76ZM28 40L60 82L46 86Q50 128 88 132V156Q20 152 22 92L8 96ZM172 40L140 82L154 86Q150 128 112 132V156Q180 152 178 92L192 96Z" fill="#e9eef5" stroke="#0c2c56" stroke-width="5" stroke-linejoin="round"/><path d="M84 250h32M84 270h32M84 290h32" stroke="#005c5c" stroke-width="9"/>', 200, 430);
    act(S, trident, 130, 280, [[0, 415, 640], [10, 415, 640], [28, 415, 330], [34, 415, 350, -12], [44, 415, 350, 12], [54, 415, 350, -12], [64, 415, 350, 0], [84, 415, 350], [95, 415, 640], [100, 415, 640]], { origin: '50% 90%' });
    const salmon = svg('<path d="M36 60Q90 4 160 40L196 10L188 62L196 112L160 80Q90 118 36 60Z" fill="#ff8a6a" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M40 58Q90 74 158 66" fill="none" stroke="#c9ced8" stroke-width="10"/><circle cx="66" cy="46" r="7" fill="#fff"/><circle cx="64" cy="46" r="3.5" fill="#111"/><path d="M80 96v30h-12M124 94v32h-12" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>', 200, 132);
    ['', 'saturate(1.5) brightness(.9)', 'hue-rotate(-20deg) brightness(1.15)'].forEach((tint, i) => {
      const at = 14 + i * 10, frames = [[0, -360, 470]];
      frames.push([at, -360, 470]);
      for (let j = 1; j <= 10; j++) frames.push([at + j * 6, -360 + j * 160, j % 2 ? 440 : 470, j % 2 ? -8 : 8]);
      frames.push([100, 1240, 470]);
      // Drawn facing left, so it is turned round to run the way it is going.
      act(S, `<div style="width:100%;height:100%;scale:-1 1;filter:${tint || 'none'}">${salmon}</div>`, 150, 100, frames);
    });
    sea(S, '#0c5a6a', 0.9, 48);
    big(S, ['GOMS!'], '#4de0c8', 40, 110);
    S.confetti(['#005c5c', '#c4ced4', '#fff'], 24);
  }
  function STL(S) {
    // The Rally Squirrel of 2011 tears across, and the redbirds fill the sky around the Arch.
    S.wash('#c41e3a', 1.3);
    set(S, '<path d="M190 600C232 120 372 96 480 96S728 120 770 600" fill="none" stroke="#e8edf2" stroke-width="22"/>', false);
    flock(S, '#c41e3a', '#e8314f', 12, { y: 20, spread: 170 });
    cross(S, 'chipmunk', { y: 420, w: 170, count: 1, dur: 40, start: 8, bob: 40, tilt: 10 });
    cross(S, 'chipmunk', { y: 440, w: 130, count: 1, dur: 36, start: 54, right: false, bob: 34, tilt: 10 });
    big(S, ['CARDS', 'WIN', 'THE', 'DAY'], '#ff5a6a', 500, 58);
    S.confetti(['#c41e3a', '#fff', '#ffd23f'], 26);
  }
  function TB(S) {
    // Cowbells clanging, and a ray gliding by like the ones in the Trop's touch tank.
    S.wash('#8fbce6', 1.4);
    const ring = S.kf('from{rotate:-26deg}to{rotate:26deg}');
    const bell = svg('<path d="M46 6H74V26H46Z" fill="none" stroke="#c9ced8" stroke-width="9"/><path d="M28 26H92L112 112H8Z" fill="#d7a22a" stroke="#fff3a6" stroke-width="5" stroke-linejoin="round"/><path d="M8 112H112" stroke="#8a6a18" stroke-width="10"/><path d="M42 40L30 96" stroke="#ffe28a" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="126" r="11" fill="#8a6a18"/>', 120, 140);
    [[30, 410], [170, 450], [670, 450], [810, 410]].forEach(([x, y], i) => rear(S, `<div style="width:100%;height:100%;transform-origin:50% 0;animation:${ring} .24s ease-in-out -${(i * 0.09).toFixed(2)}s infinite alternate">${bell}</div>`, x, 120, 140, { at: 6 + i * 2, top: y }));
    const flap = S.kf('from{scale:1 .55}to{scale:1 1.1}');
    const ray = svg(`<g style="transform-origin:200px 90px;animation:${flap} .7s ease-in-out infinite alternate"><path d="M286 90Q232 60 190 6Q150 62 100 80Q150 110 190 174Q232 120 286 90Z" fill="#3a6a9a" stroke="#cfe8ff" stroke-width="5" stroke-linejoin="round"/></g><path d="M112 82Q60 92 4 74" fill="none" stroke="#cfe8ff" stroke-width="6" stroke-linecap="round"/><circle cx="256" cy="80" r="6" fill="#fff"/><circle cx="256" cy="102" r="6" fill="#fff"/>`, 300, 180);
    act(S, ray, 280, 168, [[0, -640, 420], [8, -640, 420], [30, 120, 396, -6], [50, 340, 420, 6], [70, 560, 392, -6], [94, 1240, 420], [100, 1240, 420]]);
    big(S, ['MORE', 'COWBELL!'], '#ffe28a', 40, 68);
    S.confetti(['#092c5c', '#8fbce6', '#f5d130'], 24);
  }
  function TEX(S) {
    // Deep in the heart of Texas: four claps and the fireworks.
    S.fireworks([[120, 140, '#ff5a6a', 0], [840, 140, '#5f9cff', 0.5], [320, 90, '#fff', 1], [640, 90, '#ff5a6a', 1.6]]);
    const boot = (tint) => svg(`<path d="M52 6H124L118 112Q116 140 142 150L176 160Q200 170 196 196H52Q40 150 50 110Z" fill="${tint}" stroke="#f0c878" stroke-width="5" stroke-linejoin="round"/><path d="M52 196H196V212H52Z M52 196H84V224H58Z" fill="#3a1a08" stroke="#f0c878" stroke-width="3"/><path d="M60 40Q88 66 116 40M58 68Q86 96 114 68" fill="none" stroke="#f0c878" stroke-width="4"/>`, 210, 230);
    const stomp = S.kf('0%,100%{rotate:0deg;translate:0 0}50%{rotate:-12deg;translate:0 -26px}');
    [[60, 1, '#8a3a1a'], [220, 1, '#8a3a1a'], [560, -1, '#1d3c80'], [720, -1, '#1d3c80']].forEach(([x, f, c], i) => rear(S, `<div style="width:100%;height:100%;scale:${f} 1"><div style="width:100%;height:100%;transform-origin:80% 90%;animation:${stomp} .5s ease-in-out ${(i % 2) * 0.25}s infinite">${boot(c)}</div></div>`, x, 170, 186, { at: 8, top: 402 }));
    chant(S, ['CLAP', 'CLAP', 'CLAP', 'CLAP'], { y: 40, size: 66, colors: ['#fff', '#ff5a6a'], step: 5 });
    S.confetti(['#003278', '#c0111f', '#fff'], 24);
  }
  function TOR(S) {
    // The Rogers Centre roof slides open and the blue jays fly out.
    const open = (side) => S.kf(`0%,10%{translate:0 0}40%,86%{translate:${side * 190}px 0}98%,100%{translate:0 0}`);
    set(S, '<path d="M250 600V540H710V600Z" fill="#c9ced8"/><path d="M262 548H698V600H262Z" fill="#14325a"/>', false);
    [['M262 540C270 440 370 400 480 400V540Z', -1], ['M698 540C690 440 590 400 480 400V540Z', 1]].forEach(([d, side]) => S.svg(`<path d="${d}" fill="#e9eef5" stroke="#8d98ad" stroke-width="5"/>`, 0, 0, W, H, `${open(side)} ${LOOP}s ease-in-out infinite`));
    flock(S, '#1d5fc0', '#5fa8ff', 18, { y: 20, spread: 210, size: [52, 104] });
    S.fireworks([[110, 180, '#fff', 0.4], [850, 180, '#ff5a5a', 1.3]]);
    big(S, ["LET'S", 'GO', 'BLUE', 'JAYS!'], '#8fc4ff', 500, 58);
    S.confetti(['#134a8e', '#fff', '#e8291c'], 26);
  }
  function WSH(S) {
    // Fireworks over the Mall and a bald eagle, after Screech, soaring through them.
    S.fireworks([[120, 120, '#ff5a6a', 0], [840, 120, '#fff', 0.5], [300, 190, '#5f9cff', 1.1], [660, 190, '#ff5a6a', 1.6], [480, 80, '#fff', 2.1]]);
    cross(S, 'eagle', { y: 390, w: 210, count: 1, dur: 72, bob: 40 });
    lob(S, baseball(S), 64, 64, 14);
    chant(S, ['N', 'A', 'T', 'S', 'NATS!'], { y: 500, size: 72, colors: ['#fff', '#ff5a6a'], step: 8, gap: 26 });
    S.confetti(['#ab0003', '#fff', '#11225b'], 28);
  }

  const T = (id, key, glow, eyebrow, icon, draw) => ['mlb', id, key, glow, eyebrow, icon, draw];
  // San Diego's skyline: the Coronado Bridge's sweeping blue span, the obelisk-topped One America Plaza and palms.
  const SAND = ['#1c1230', '#ffd98a', (S) => fill(S, 535, 570) + shape('M300 600V430L322 404L344 430V600Z') + line('M322 404V370', '#c9ced8', 3) + box(356, 452, 46) + box(410, 480, 40)
    + line('M560 560Q720 470 960 520M600 544V600M680 512V600M760 498V600M840 500V600M920 514V600', '#3f8fd8', 8) + K.palms([[60, 190], [128, 140], [500, 110]]), true];
  K.add({
    towns: Object.fromEntries(Object.entries({
      mARI: 'PHX', mATH: 'SAC', mATL: 'ATL', mBAL: 'BAL', mBOS: 'BOS', mCHC: 'CHI', mCHW: 'CHI', REDS: towns.CIN, mCLE: 'CLE', mCOL: 'COL', mDET: 'DET', mHOU: 'HOU', mKC: 'KC', mLAA: 'ANA', mLAD: 'LAK',
      mMIA: 'MIA', mMIL: 'MIL', mMIN: 'MPLS', mNYM: 'NYR', mNYY: 'NYR', mPHI: 'PHI', mPIT: 'PIT', mSD: SAND, mSF: 'SF', mSEA: 'SEAT', mSTL: 'STL', mTB: 'TBL', mTEX: 'DAL', mTOR: 'TOR', mWSH: 'DC',
    }).map(([k, t]) => [k, towns[t] || t])),
    shapes, motifs,
    big: ['mSunburst', 'mStar', 'mOrbit', 'mNorth', 'mCompass', 'mBlossom'],
    teams: [
      T('29', 'mARI', '#a71930', 'Splash down', 'snake', ARI), T('11', 'mATH', '#0a6a4a', 'The elephants are loose', 'elephant', ATH), T('15', 'mATL', '#ce1141', 'For the A', 'peach', ATL),
      T('1', 'mBAL', '#df4601', 'Turn on the Homer Hose', 'baseball', BAL), T('2', 'mBOS', '#bd3039', 'Over the Monster', 'baseball', BOS), T('16', 'mCHC', '#0e3386', 'Hey hey!', 'baseball', CHC),
      T('4', 'mCHW', '#5a6478', 'The scoreboard is exploding', 'baseball', CHW), T('5', 'mCLE', '#e31937', 'Hear the drum', 'drum', CLE), T('27', 'mCOL', '#5a2d91', 'Dinger is dancing', 't-rex', COL),
      T('6', 'mDET', '#fa4616', 'The tigers wake up', 'tiger-face', DET), T('18', 'mHOU', '#eb6e1f', 'The train is rolling', 'baseball', HOU), T('7', 'mKC', '#004687', 'The fountains are up', 'fountain', KC),
      T('3', 'mLAA', '#ba0021', 'Light up the halo', 'monkey', LAA), T('19', 'mLAD', '#005a9c', 'It’s Dodger time', 'baseball', LAD), T('28', 'mMIA', '#00a3e0', 'Marlins on the line', 'baseball', MIA),
      T('8', 'mMIL', '#b8860b', 'The sausages are racing', 'baseball', MIL), T('9', 'mMIN', '#d31145', 'Wave your hankies', 'baseball', MIN), T('21', 'mNYM', '#ff5910', 'Up comes the apple', 'baseball', NYM),
      T('10', 'mNYY', '#1f3a6a', 'Bombs in the Bronx', 'baseball', NYY), T('22', 'mPHI', '#e81828', 'Ring the bell', 'bell', PHI), T('23', 'mPIT', '#b8860b', 'Raise the Jolly Roger', 'baseball', PIT),
      T('25', 'mSD', '#8a6a2f', 'Put on the swag chain', 'baseball', SD), T('26', 'mSF', '#fd5a1e', 'Splash hit', 'baseball', SF), T('12', 'mSEA', '#005c5c', 'Raise the trident', 'baseball', SEA),
      T('24', 'mSTL', '#c41e3a', 'Rally squirrel', 'chipmunk', STL), T('30', 'mTB', '#3f7ab8', 'Ring your cowbells', 'bell', TB), T('13', 'mTEX', '#c0111f', 'Deep in the heart', 'glowing-star', TEX),
      T('14', 'mTOR', '#134a8e', 'Blue Jays take flight', 'baseball', TOR), T('20', 'mWSH', '#ab0003', 'Natitude', 'eagle', WSH),
    ],
  });
})(window.HP);
