/* HomePlate: the NFL teams' celebrations (the Bengals' scene is in js/fx-teams.js). Each has its home town, a neon
   drawing and a scene built on something its fans actually do or say. Art is drawn here or in img/fx/: no team logos. */
(function (HP) {
  'use strict';
  const K = HP.fxKit;
  const { W, H, LOOP, act, pic, svg, cross, rear, chant, flock, burst, flag, fountain, text, towns, far, range } = K;

  const shapes = {
    saguaro: 'M270 580V80Q270 30 300 30T330 80V580ZM270 360H180Q130 360 130 300V190Q130 160 155 160T180 190V300H270M330 300H420V130Q420 100 445 100T470 130V300Q470 360 420 360H330',
    quill: 'M100 560L170 440Q150 250 330 130Q430 60 540 40Q540 150 480 240L420 250L460 280Q410 370 300 410L260 400L270 430Q220 450 170 440M170 440Q300 280 500 80',
    stripes: 'M40 90Q250 130 340 230Q180 200 40 170ZM560 200Q350 240 260 340Q420 310 560 280ZM40 330Q250 370 340 470Q180 440 40 410Z',
    bone: 'M170 250H430Q420 170 480 170T520 250Q580 260 560 310T520 370Q540 440 480 440T430 370H170Q180 440 120 440T80 370Q20 360 40 310T80 250Q60 170 120 170T170 250Z',
    cowboyhat: 'M40 370Q130 440 300 440T560 370Q520 350 440 370L410 180Q390 110 340 140Q300 170 260 140Q210 110 190 180L160 370Q80 350 40 370ZM165 330Q300 370 435 330',
    horseshoe: 'M140 540V270Q140 60 300 60T460 270V540H380V270Q380 150 300 150T220 270V540ZM180 470v1M180 370v1M188 250v1M300 105v1M412 250v1M420 370v1M420 470v1',
    football: 'M50 300Q150 130 300 130T550 300Q450 470 300 470T50 300ZM200 300H400M230 265V335M286 265V335M343 265V335M380 265V335',
    arrowhead: 'M300 20L520 250L430 270L450 420L350 390L370 580L300 540L230 580L250 390L150 420L170 270L80 250Z',
    ramhorns: 'M300 220C230 60 40 90 50 280C55 420 240 430 230 310C225 230 120 240 140 320M300 220C370 60 560 90 550 280C545 420 360 430 370 310C375 230 480 240 460 320',
    drinkhorn: 'M80 100Q60 400 330 470Q470 500 560 560Q470 420 430 380Q300 300 280 100ZM80 100Q180 150 280 100Q180 50 80 100M105 260Q200 320 310 270',
    tricorn: 'M40 340Q120 290 180 330Q200 170 300 160T420 330Q480 290 560 340Q450 440 300 400Q150 440 40 340ZM120 345Q220 300 300 240Q380 300 480 345',
    hardhat: 'M80 400Q80 150 300 140T520 400ZM40 400H560V450H40ZM260 145V300H340V145',
    soundwave: 'M300 60V540M220 150V450M380 150V450M140 220V380M460 220V380M60 270V330M540 270V330',
  };
  const motifs = {
    CIN: ['stripes', '#ff6a1f'], nARI: ['saguaro', '#ff4a5e'], nATL: ['wings', '#ff3040'], nBAL: ['quill', '#a98bff'], nBUF: ['football', '#6fa0ff'], nCAR: ['claws3', '#35c8ff'],
    nCHI: ['paw', '#ff7a2e'], nCLE: ['bone', '#ff7a2e'], nDAL: ['cowboyhat', '#cfe0ff'], nDEN: ['horseshoe', '#ff7a2e'], nDET: ['crown', '#5fc4ff'], nGB: ['football', '#ffd23f'],
    nHOU: ['horns', '#ff4a5e'], nIND: ['horseshoe', '#6fa0ff'], nJAX: ['paw', '#2fe0d0'], nKC: ['arrowhead', '#ff4a5e'], nLV: ['torch', '#e8edf5'], nLAC: ['bolt', '#ffd23f'],
    nLAR: ['ramhorns', '#ffd23f'], nMIA: ['palm', '#2fe0d0'], nMIN: ['drinkhorn', '#c79bff'], nNE: ['tricorn', '#ff4a5e'], nNO: ['fleur', '#f0d080'], nNYG: ['empire', '#6fa0ff'],
    nNYJ: ['jet', '#4dffb0'], nPHI: ['wings', '#2fe0a0'], nPIT: ['hardhat', '#ffd23f'], nSF: ['pickaxe', '#ffd23f'], nSEA: ['soundwave', '#8ff06a'], nTB: ['sabres', '#ff4a5e'],
    nTEN: ['sword', '#8fd0ff'], nWSH: ['laurel', '#ffc52e'],
  };

  const big = (S, t, color, y, size = 64) => chant(S, t, { y, size, colors: [color, '#fff'] });
  const beam = (S, x, color, dur = 2) => {
    const k = S.kf('from{rotate:-18deg}to{rotate:18deg}');
    S.add(`<div style="position:absolute;left:${x - 80}px;bottom:-20px;width:160px;height:680px;transform-origin:50% 100%;background:linear-gradient(to top,${color},transparent);clip-path:polygon(45% 100%,55% 100%,100% 0,0 0);opacity:.55;animation:${k} ${dur}s ease-in-out infinite alternate"></div>`);
  };

  /* ---------------- the scenes ---------------- */
  function ARI(S) {
    // The Red Sea: a desert sunset over Camelback and a flood of cardinals.
    S.wash('#c41e3a', 1.3);
    far(S, '<circle cx="760" cy="420" r="86" fill="#ffb02e"/><circle cx="760" cy="420" r="112" fill="#ff5a3d" opacity=".3"/>');
    flock(S, '#c41e3a', '#e8314f', 16, { y: 20, spread: 190 });
    cross(S, 'cardinal', { y: 430, w: 130, count: 3, gap: 13, bob: 36 });
    big(S, ['RISE', 'UP,', 'RED', 'SEA'], '#ff4a5e', 540, 46);
    S.confetti(['#c41e3a', '#ffb612', '#fff'], 20);
  }
  function ATL(S) {
    // The Dirty Bird rises up over Atlanta, and peaches drop like New Year's Eve's.
    S.spots('#a71930', 2.2);
    act(S, pic(S, 'falcon', false), 220, 220, [[0, 370, 640], [8, 370, 640], [30, 370, -50, -8], [40, 370, -30, 8], [50, 370, -50, -8], [62, 370, -30, 8], [72, 370, -50, -4], [92, -520, -300, -20], [100, -520, -300]], { ease: 'ease-in-out' });
    S.fall('peach', 12, 26, 44, [2, 3.4], 200);
    big(S, ['RISE', 'UP!'], '#ff3040', 520, 74);
    S.confetti(['#a71930', '#fff', '#a5acaf'], 24);
  }
  function BAL(S) {
    // "Nevermore": Poe's ravens burst out of a full moon, shedding feathers.
    S.wash('#4b2fa0', 1.6);
    S.svg('<circle cx="480" cy="210" r="150" fill="#f4eed8" opacity=".9"/><g fill="#d8d0b4"><circle cx="430" cy="170" r="26"/><circle cx="530" cy="260" r="36"/><circle cx="540" cy="140" r="14"/></g>');
    flock(S, '#0b0720', '#2a1668', 18, { y: 30, spread: 220, size: [50, 100] });
    cross(S, 'raven', { y: 400, w: 160, count: 2, gap: 16, bob: 40 });
    cross(S, 'raven', { y: 330, w: 110, count: 1, start: 14, right: false, bob: 30 });
    const drift = S.kf('from{translate:0 -660px;rotate:-40deg}50%{rotate:40deg}to{translate:0 660px;rotate:-40deg}');
    for (let i = 0; i < 14; i++) S.add(`<i style="position:absolute;left:${Math.round(S.R(0, 940))}px;top:${Math.round(S.R(0, 500))}px;width:9px;height:30px;border-radius:50%;background:#4b2fa0;border:1px solid #b9a0ff;animation:${drift} ${S.R(2.6, 4).toFixed(2)}s linear -${S.R(0, 3).toFixed(2)}s infinite"></i>`);
    big(S, ['NEVER', 'MORE'], '#b9a0ff', 516, 62);
  }
  function BUF(S) {
    // Bills Mafia: a fan's leap through a folding table, snow, and the Shout! song.
    const table = (half) => svg(`<path d="${half ? 'M0 10H118L104 30H0Z' : 'M14 10H130V30H0Z'}" fill="#e9eef5" stroke="#8d98ad" stroke-width="3"/><path d="M24 30L16 108M${half ? 80 : 104} 30L${half ? 88 : 112} 108" stroke="#8d98ad" stroke-width="7" stroke-linecap="round"/>`, 130, 110);
    act(S, table(true), 130, 110, [[0, 350, 700], [6, 350, 700], [14, 350, 474], [42, 350, 474], [52, 250, 490, -38], [86, 250, 490, -38], [96, 250, 700, -38], [100, 250, 700]]);
    act(S, table(false), 130, 110, [[0, 480, 700], [6, 480, 700], [14, 480, 474], [42, 480, 474], [52, 580, 490, 38], [86, 580, 490, 38], [96, 580, 700, 38], [100, 580, 700]]);
    act(S, pic(S, 'bison', false), 190, 190, [[0, 385, -1900], [28, 385, -1900, -200], [42, 385, 380, 0], [46, 385, 420, 0, 1.1], [54, 385, 392], [82, 385, 392], [94, 385, 700, 30], [100, 385, 700]], { ease: 'ease-in' });
    burst(S, 480, 500, ['#e9eef5', '#8d98ad', '#d50a0a'], 41, 22, 260);
    big(S, ['SHOUT!', 'SHOUT!', 'SHOUT!'], '#ff5a5a', 40, 52);
    S.fall('snowflake', 24, 14, 32, [2, 3.6], 360, true);
    S.confetti(['#00338d', '#d50a0a', '#fff'], 18);
  }
  function CAR(S) {
    // "Keep Pounding": the drum beats before every game, and claws rip the sky.
    const hit = S.kf('0%,100%{rotate:0deg}45%,55%{rotate:50deg}');
    const boom = S.kf('0%,40%{scale:.5;opacity:0}45%{opacity:.9}100%{scale:2.4;opacity:0}');
    [0, 0.45].forEach((d) => S.svg(`<circle cx="480" cy="478" r="90" fill="none" stroke="#35c8ff" stroke-width="7" style="transform-origin:480px 478px;animation:${boom} .9s ease-out ${d}s infinite"/>`));
    S.svg('<path d="M390 440V540Q480 590 570 540V440Z" fill="#0b1a2c" stroke="#c9ced8" stroke-width="4"/><ellipse cx="480" cy="440" rx="90" ry="28" fill="#f2f5f9" stroke="#0085ca" stroke-width="8"/>' + [400, 440, 480, 520].map((x) => `<path d="M${x} 462L${x + 20} 548L${x + 40} 462" fill="none" stroke="#35c8ff" stroke-width="4"/>`).join('') + text(480, 530, 26, '#fff', 'KEEP POUNDING'), 0, 0, W, H, '', true);
    [[300, 1], [580, -1]].forEach(([x, f], i) => S.add(`<div style="position:absolute;left:${x}px;top:330px;width:80px;height:130px;scale:${f} 1"><div style="width:100%;height:100%;transform-origin:10% 90%;animation:${hit} .9s ease-in ${i * 0.45}s infinite">${svg('<path d="M10 120L62 26" stroke="#c9963f" stroke-width="11" stroke-linecap="round"/><circle cx="64" cy="22" r="17" fill="#fff" stroke="#0085ca" stroke-width="5"/>', 80, 130)}</div></div>`, true));
    const claw = S.kf('0%,14%{clip-path:inset(0 0 100% 0)}24%,90%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 0);opacity:0}');
    [[40, ''], [700, 'transform:scaleX(-1);']].forEach(([x, m]) => S.svg([20, 90, 160].map((d) => `<path d="M${d + 60} 20Q${d + 40} 200 ${d - 30} 380Q${d + 90} 210 ${d + 92} 30Z" fill="#35c8ff" stroke="#fff" stroke-width="4"/>`).join(''), x, 40, 220, 400, `${claw} ${LOOP}s ease-in infinite`, false, m));
    S.confetti(['#0085ca', '#fff', '#bfc0bf'], 18);
  }
  function CHI(S) {
    // Bear Down: the Monsters of the Midway wake up in a lake-effect snow.
    S.spots('#e64100', 2.4);
    rear(S, pic(S, 'bear', false), 355, 250, 250);
    const eyes = S.kf('0%,20%{opacity:0}30%,42%{opacity:1}46%{opacity:0}50%,88%{opacity:1}94%,100%{opacity:0}');
    [[60, 260], [800, 290], [240, 120], [700, 130]].forEach(([x, y]) => S.svg(`<g fill="#ffb020" style="animation:${eyes} ${LOOP}s linear infinite"><path d="M0 8Q20 -6 42 14Q18 22 0 8Z M96 8Q76 -6 54 14Q78 22 96 8Z"/></g>`, x, y, 96, 24));
    big(S, ['BEAR', 'DOWN!'], '#ff7a2e', 40, 70);
    S.fall('snowflake', 20, 14, 30, [2.2, 3.8], 360, true);
    S.confetti(['#e64100', '#fff', '#0b1c3a'], 18);
  }
  function CLE(S) {
    // The Dawg Pound barks and bones rain down on it.
    S.wash('#ff3c00', 1.2);
    const spin = S.kf('from{translate:0 -660px;rotate:0deg}to{translate:0 660px;rotate:540deg}');
    const bone = svg(`<path d="${shapes.bone}" fill="#f4eed8" stroke="#8a6a38" stroke-width="18"/>`, 600, 600);
    for (let i = 0; i < 18; i++) { const w = Math.round(S.R(40, 80)); S.add(`<div style="position:absolute;left:${Math.round(S.R(0, 900))}px;top:${Math.round(S.R(0, 520))}px;width:${w}px;height:${w}px;animation:${spin} ${S.R(2, 3.4).toFixed(2)}s linear -${S.R(0, 3).toFixed(2)}s infinite">${bone}</div>`); }
    [[60, 8], [380, 12], [700, 10]].forEach(([x, at], i) => rear(S, pic(S, 'dog-face', false), x, 200, 200, { at, top: i === 1 ? 372 : 392 }));
    big(S, ['WOOF!', 'WOOF!', 'WOOF!'], '#ff7a2e', 40, 58);
    S.confetti(['#ff3c00', '#fff', '#6b3f12'], 20);
  }
  function DAL(S) {
    // "How 'bout them Cowboys!": fireworks over Reunion Tower and a lasso spinning overhead.
    S.fireworks([[130, 130, '#cfe0ff', 0], [830, 120, '#fff', 0.5], [300, 190, '#4f8cff', 1.1], [680, 180, '#cfe0ff', 1.6]]);
    const spin = S.kf('0%{scale:1 1}25%{scale:.86 1.12}50%{scale:1 1}75%{scale:1.12 .86}100%{scale:1 1}');
    const dash = S.kf('to{stroke-dashoffset:-64}');
    act(S, `<div style="width:100%;height:100%;animation:${spin} .7s linear infinite">${svg(`<ellipse cx="200" cy="80" rx="180" ry="58" fill="none" stroke="#8a5a2b" stroke-width="14"/><ellipse cx="200" cy="80" rx="180" ry="58" fill="none" stroke="#f0c878" stroke-width="8" stroke-dasharray="20 12" style="animation:${dash} .4s linear infinite"/>`, 400, 160)}</div>`, 400, 160,
      [[0, -640, 30], [6, -640, 30], [24, 280, 20], [76, 280, 20], [94, 1200, 30], [100, 1200, 30]], { front: false, ease: 'ease-in-out' });
    chant(S, ['HOW', '’BOUT', 'THEM', 'COWBOYS!'], { y: 522, size: 50, colors: ['#fff', '#8fb4ff'] });
    S.confetti(['#002a5c', '#b0b7bc', '#fff'], 30);
  }
  function DEN(S) {
    // Thunder, the white Arabian, gallops the length of Mile High after every score.
    range(S, '#4a4790');
    act(S, `<div style="width:100%;height:100%;filter:grayscale(1) brightness(1.85) drop-shadow(0 0 10px #ff7a2e)">${pic(S, 'horse', true)}</div>`, 270, 270,
      [[0, -520, 340], [6, -520, 340], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => [6 + i * 8.8, -520 + i * 175, i % 2 ? 300 : 345, i % 2 ? -10 : 6]), [100, 1230, 345]]);
    burst(S, 200, 590, ['#c9ced8', '#fff'], 24, 14, 130); burst(S, 620, 590, ['#c9ced8', '#fff'], 48, 14, 130);
    big(S, ['MILE', 'HIGH', 'THUNDER'], '#ff7a2e', 50, 52);
    S.confetti(['#fc4c02', '#fff', '#0a2343'], 22);
  }
  function DET(S) {
    // Motor City's lions: one rears up and roars, with the sound coming off it.
    S.spots('#0076b6', 2);
    const roar = S.kf('0%{scale:.4;opacity:0}20%{opacity:.9}100%{scale:2.2;opacity:0}');
    for (let i = 0; i < 4; i++) S.svg(`<g fill="none" stroke="#8fd8ff" stroke-width="7" stroke-linecap="round" style="transform-origin:480px 470px;animation:${roar} 1.4s ease-out ${(i * 0.35).toFixed(2)}s infinite"><path d="M340 400Q300 470 340 540M620 400Q660 470 620 540"/></g>`);
    act(S, pic(S, 'lion', false), 250, 250, [[0, 355, 640], [8, 355, 640], [18, 355, 330, 0, 1.1], [26, 355, 342], [32, 355, 330, -6, 1.2], [38, 355, 330, 6, 1.2], [44, 355, 342], [56, 355, 330, -6, 1.2], [62, 355, 330, 6, 1.2], [68, 355, 342], [82, 355, 342], [94, 355, 640], [100, 355, 640]]);
    big(S, ['ONE', 'PRIDE'], '#8fd8ff', 40, 76);
    S.confetti(['#0076b6', '#bbbbbb', '#fff'], 24);
  }
  function GB(S) {
    // Cheeseheads in the snow, and "Go Pack Go" down the frozen tundra.
    S.fall('cheese-wedge', 16, 34, 70, [2, 3.4], 220);
    S.svg('<path d="M0 556Q240 540 480 556T960 550V600H0Z" fill="#eef6ff"/>', 0, 0, W, H, '', true);
    chant(S, ['GO', 'PACK', 'GO!'], { y: 40, size: 80, colors: ['#ffd23f', '#fff', '#ffd23f'], step: 9 });
    [[20, 12], [760, 18]].forEach(([x, at]) => rear(S, pic(S, 'cheese-wedge', false), x, 180, 180, { at, top: 390 }));
    S.fall('snowflake', 26, 12, 30, [2.2, 3.8], 360, true);
    S.confetti(['#ffb612', '#204e32', '#fff'], 16);
  }
  function HOU(S) {
    // Bulls on Parade: a stampede under NRG's lights.
    S.spots('#eb0028', 1.8);
    cross(S, 'ox', { y: 350, w: 260, count: 2, gap: 15, dur: 55, bob: 22, tilt: 6 });
    cross(S, 'ox', { y: 450, w: 160, count: 4, gap: 9, start: 12, dur: 55 });
    for (let i = 0; i < 5; i++) burst(S, 90 + i * 190, 590, ['#d8c2a0', '#b89b76'], 16 + i * 9, 9, 110);
    big(S, ['BULLS', 'ON', 'PARADE'], '#ff4256', 40, 56);
    S.confetti(['#eb0028', '#fff', '#021018'], 20);
  }
  function IND(S) {
    // The anvil a guest strikes before every home game, with sparks flying.
    S.wash('#2a6fd8', 1.2);
    S.svg(`<image href="${S.src('anvil')}" x="350" y="340" width="260" height="260"/>`, 0, 0, W, H, '', true);
    act(S, svg('<path d="M36 190L120 70" stroke="#8a5a2b" stroke-width="16" stroke-linecap="round"/><rect x="82" y="22" width="110" height="62" rx="10" fill="#9aa6bb" stroke="#e9eef5" stroke-width="5" transform="rotate(35 137 53)"/>', 200, 200), 200, 200,
      [[0, -460, 220], [8, -460, 220], [15, 250, 290, -30], [22, 292, 350, 22], [28, 250, 280, -40], [35, 292, 350, 22], [41, 250, 280, -40], [48, 292, 350, 22], [54, 250, 280, -40], [61, 292, 350, 22], [68, 250, 280, -40], [74, 292, 350, 22], [86, 250, 290, -20], [96, -460, 220], [100, -460, 220]], { ease: 'ease-in' });
    [22, 35, 48, 61, 74].forEach((at) => burst(S, 445, 430, ['#ffd23f', '#fff', '#ff9a3d'], at, 14, 240));
    big(S, ['CLANG!', 'CLANG!'], '#8fb4ff', 40, 70);
    S.confetti(['#003b75', '#fff', '#a2aaad'], 18);
  }
  /** A raised pool seen from the deck, with a splash and spreading rings wherever someone lands. `jumps` is [x, when]. */
  function pool(S, jumps) {
    const wall = 'M578 530V560C578 612 952 612 952 560V530C952 586 578 586 578 530Z';
    const tiles = [612, 650, 692, 738, 792, 838, 880, 918].map((x) => `M${x} ${x < 700 || x > 830 ? 562 : 574}v24`).join('');
    const ring = S.kf('0%,100%{translate:0 0;rotate:-3deg}50%{translate:0 -6px;rotate:3deg}');
    S.svg(`<path d="${wall}" fill="#0c6076" stroke="#eef6ff" stroke-width="4"/><path d="${tiles}" stroke="#2aa6b8" stroke-width="5"/>`
      + '<ellipse cx="765" cy="530" rx="187" ry="42" fill="#eef6ff"/><ellipse cx="765" cy="532" rx="170" ry="32" fill="#0c7f98"/><ellipse cx="765" cy="537" rx="162" ry="27" fill="#1fc8d8"/>'
      + '<path d="M640 535q14-7 30 0M724 554q16-7 34 0M820 522q14-6 28 0M872 545q12-6 26 0" fill="none" stroke="#bff6ff" stroke-width="4" stroke-linecap="round"/>', 0, 0, W, H, '', true);
    jumps.forEach(([x, at]) => {
      const spread = S.kf(`0%,${at}%{scale:0;opacity:0}${at + 2}%{scale:.3;opacity:1}${at + 22}%{scale:1;opacity:0}100%{scale:0;opacity:0}`);
      const crown = S.kf(`0%,${at - 1}%{scale:0 0}${at + 5}%{scale:1 1}${at + 16}%,100%{scale:1.2 0}`);
      S.svg(`<ellipse cx="${x}" cy="538" rx="66" ry="17" fill="none" stroke="#fff" stroke-width="4" style="transform-origin:${x}px 538px;animation:${spread} ${LOOP}s ease-out infinite"/>`
        + `<g style="transform-origin:${x}px 540px;animation:${crown} ${LOOP}s ease-out infinite" fill="none" stroke="#dffbff" stroke-linecap="round">`
        + `<path d="M${x} 540V470M${x - 10} 540Q${x - 18} 488 ${x - 40} 486M${x + 10} 540Q${x + 18} 488 ${x + 40} 486M${x - 22} 540Q${x - 40} 512 ${x - 60} 520M${x + 22} 540Q${x + 40} 512 ${x + 60} 520" stroke-width="9"/>`
        + `<path d="M${x} 452v.1M${x - 52} 494v.1M${x + 52} 494v.1M${x - 22} 462v.1M${x + 22} 462v.1" stroke-width="12"/></g>`, 0, 0, W, H, '', true);
    });
    // A swim ring bobbing, and the ladder over the near edge.
    S.svg(`<g style="transform-origin:640px 540px;animation:${ring} 1.2s ease-in-out infinite"><ellipse cx="640" cy="540" rx="30" ry="12" fill="none" stroke="#d7a22a" stroke-width="12"/><path d="M620 531l8 5M660 531l-8 5M640 552v-7" stroke="#fff" stroke-width="9"/></g>`
      + '<path d="M896 590V516Q896 500 882 500Q870 500 870 516M930 586V512Q930 496 916 496Q904 496 904 512M896 548L930 544M896 570L930 566" fill="none" stroke="#c9ced8" stroke-width="6" stroke-linecap="round"/>', 0, 0, W, H, '', true);
    jumps.forEach(([x, at]) => burst(S, x, 532, ['#1fc8d8', '#bff6ff', '#fff'], at, 16, 210));
  }
  function JAX(S) {
    // DUUUVAL, the north end zone's cannonballs into the pool, and a jaguar on the prowl.
    pool(S, [[690, 20], [780, 44], [860, 68]]);
    cross(S, 'leopard', { y: 390, w: 210, count: 1, dur: 72, bob: 14, tilt: 4, right: false, front: false });
    chant(S, ['D', 'U', 'U', 'U', 'V', 'A', 'L!'], { y: 40, size: 90, colors: ['#2fe0d0', '#d7a22a'], step: 5, gap: 6 });
    S.confetti(['#007487', '#d7a22a', '#fff'], 24);
  }
  function KC(S) {
    // Arrows thunk into the target, red fountains for the City of Fountains, and barbecue smoke.
    [90, 870].forEach((x) => fountain(S, x, '#ff4256', 170));
    S.svg('<g transform="translate(480,470)"><circle r="88" fill="#fff"/><circle r="66" fill="#e31837"/><circle r="44" fill="#fff"/><circle r="22" fill="#ffb612"/></g><path d="M440 545L420 600M520 545L540 600" stroke="#8a5a2b" stroke-width="10"/>', 0, 0, W, H, '', true);
    const arrow = svg('<path d="M10 20H170" stroke="#e8d8c0" stroke-width="7"/><path d="M170 8L200 20L170 32Z" fill="#c9ced8"/><path d="M10 20L0 4H30L42 20L30 36H0Z" fill="#e31837"/>', 200, 40);
    [[-12, 16, 440], [2, 30, 462], [14, 44, 484]].forEach(([tilt, at, y]) => act(S, arrow, 200, 40, [[0, -460, y - 90], [at, -460, y - 90], [at + 9, 278, y - 8 + tilt / 3, tilt], [at + 11, 278, y - 8 + tilt / 3, tilt + 5], [at + 14, 278, y - 8 + tilt / 3, tilt], [100, 278, y - 8 + tilt / 3, tilt]]));
    big(S, ['CHIEFS', 'KINGDOM'], '#ffd23f', 40, 62);
    S.confetti(['#e31837', '#ffb612', '#fff'], 22);
  }
  function LV(S) {
    // Lighting the Al Davis Torch: a huge flame roars up out of a black lantern.
    S.wash('#a5acaf', 1.4);
    beam(S, 130, '#c9ced8'); beam(S, 830, '#c9ced8', 2.4);
    S.svg('<path d="M420 600L444 512H516L540 600Z" fill="#101114" stroke="#a5acaf" stroke-width="5"/><path d="M426 512H534L520 482H440Z" fill="#2a2d33" stroke="#e9eef5" stroke-width="4"/>', 0, 0, W, H, '', true);
    const lick = S.kf('from{scale:.92 .9}to{scale:1.08 1.12}');
    const grow = S.kf('0%,10%{scale:0}22%{scale:1.15}28%,88%{scale:1}100%{scale:0}');
    S.add(`<div style="position:absolute;left:420px;top:332px;width:120px;height:156px;transform-origin:50% 100%;animation:${grow} ${LOOP}s ease-out infinite"><div style="width:100%;height:100%;transform-origin:50% 100%;animation:${lick} .22s ease-in-out infinite alternate">${svg('<path d="M90 250C20 250 0 190 30 130C44 160 58 164 62 160C40 100 70 50 100 0C96 60 140 80 150 140C164 126 164 110 160 96C196 150 180 250 90 250Z" fill="#ff7a18"/><path d="M90 248C50 248 40 200 66 160C72 184 86 190 86 190C76 150 96 120 108 90C110 140 148 160 134 210C124 236 112 248 90 248Z" fill="#ffd23f"/>', 180, 250)}</div></div>`, true);
    S.pop('crossed-swords', 150, 420, 150); S.pop('crossed-swords', 660, 420, 150, 0.4);
    S.stripes('#a5acaf', '#111', 30);
    big(S, ['JUST', 'WIN,', 'BABY'], '#e9eef5', 48, 54);
  }
  function LAC(S) {
    // "Bolt Up": powder blue lightning striking on every side.
    const flash = S.kf('0%,18%,26%,44%,52%,100%{opacity:0}20%,46%{opacity:.5}');
    S.sky.push(`<div style="position:absolute;inset:0;background:#4fc4ff;animation:${flash} 2.4s linear infinite"></div>`);
    const strike = S.kf('0%,6%{clip-path:inset(0 0 100% 0);opacity:1}14%,60%{clip-path:inset(0 0 0 0);opacity:1}75%,100%{clip-path:inset(0 0 0 0);opacity:.15}');
    [40, 190, 690, 850].forEach((x, i) => S.svg('<path d="M40 0L0 210 34 204 -6 430 96 160 58 168 98 0Z" fill="#ffc20e" stroke="#fff" stroke-width="5"/>', x, 0, 100, 430, `${strike} ${(1.6 + i * 0.3).toFixed(1)}s linear ${(i * 0.35).toFixed(2)}s infinite`));
    [[96, 12], [246, 22], [746, 32], [906, 42], [150, 56], [800, 66]].forEach(([x, at]) => burst(S, x, 430, ['#ffc20e', '#fff', '#4fc4ff'], at, 14, 170));
    big(S, ['BOLT', 'UP!'], '#ffc20e', 500, 84);
    S.confetti(['#0080c6', '#ffc20e', '#fff'], 26);
  }
  function LAR(S) {
    // "Whose house?" "Rams house!": rams charge in from both ends and butt heads.
    S.spots('#ffd100', 2);
    const run = (flip, a, b) => act(S, pic(S, 'ram', flip), 220, 220, [[0, a, 374], [10, a, 374], [18, (a + b) / 2, 340, flip ? 8 : -8], [26, b, 374], [29, b - (flip ? 34 : -34), 360, flip ? -10 : 10], [36, b, 374], [46, b - (flip ? 70 : -70), 374], [56, b, 374], [59, b - (flip ? 34 : -34), 360, flip ? -10 : 10], [66, b, 374], [80, b, 374], [96, a, 374], [100, a, 374]]);
    run(true, -520, 270); run(false, 1260, 470);
    burst(S, 480, 450, ['#ffd100', '#fff'], 27, 18, 230); burst(S, 480, 450, ['#ffd100', '#fff'], 58, 18, 230);
    chant(S, ['WHOSE', 'HOUSE?'], { y: 12, size: 58, colors: ['#fff'] });
    chant(S, ['RAMS', 'HOUSE!'], { y: 82, size: 76, colors: ['#ffd100'], at: 34 });
    S.confetti(['#003594', '#ffd100', '#fff'], 20);
  }
  function MIA(S) {
    // Fins up: a sunset over Biscayne Bay with dolphins leaping clear of it.
    S.sky.push('<div style="position:absolute;inset:0;background:linear-gradient(to bottom,transparent 14%,#1b2a66 36%,#8a2f7a 56%,#ff6a4a 76%,#ffb347 calc(100% - 90px * var(--s, 1)),transparent 0)"></div>');
    far(S, '<circle cx="480" cy="452" r="110" fill="#ffd23f" opacity=".95"/>');
    const leap = (x0, x1, y, at, w, flip) => act(S, pic(S, 'dolphin', flip), w, w, [[0, x0, 640], [at, x0, 640, flip ? -40 : 40], [at + 14, (x0 * 2 + x1) / 3, y, flip ? -15 : 15], [at + 21, (x0 + x1) / 2, y - 30], [at + 28, (x0 + x1 * 2) / 3, y, flip ? 25 : -25], [at + 42, x1, 640, flip ? 55 : -55], [100, x1, 640]]);
    leap(-40, 340, 330, 6, 190, true); leap(820, 440, 300, 22, 210, false); leap(120, 560, 350, 48, 170, true);
    K.sea(S, '#12a5b0', 0.96, 90);
    big(S, ['FINS', 'UP!'], '#2fe0d0', 40, 80);
    S.confetti(['#008e97', '#fc4c02', '#fff'], 18);
  }
  function MIN(S) {
    // SKOL: a dragon-prowed longship rows in while the crowd claps the chant.
    S.wash('#4f2683', 1.3);
    const oar = S.kf('from{rotate:-24deg}to{rotate:24deg}');
    const oars = [110, 160, 210, 260, 310].map((x, i) => `<path d="M${x} 176L${x - 16} 248" stroke="#c9963f" stroke-width="9" stroke-linecap="round" style="transform-origin:${x}px 176px;animation:${oar} .6s ease-in-out ${(i * -0.05).toFixed(2)}s infinite alternate"/>`).join('');
    const shields = [110, 160, 210, 260, 310].map((x, i) => `<circle cx="${x}" cy="166" r="21" fill="${i % 2 ? '#ffc62f' : '#4f2683'}" stroke="#fff" stroke-width="4"/><circle cx="${x}" cy="166" r="5" fill="#fff"/>`).join('');
    const ship = svg(`<path d="M212 20V150" stroke="#8a5a2b" stroke-width="9"/><path d="M130 30Q212 50 294 30Q280 80 294 124Q212 142 130 124Q146 78 130 30Z" fill="#4f2683" stroke="#ffc62f" stroke-width="5"/><path d="M168 36Q180 84 168 130M212 40V134M256 36Q244 84 256 130" stroke="#ffc62f" stroke-width="12" fill="none"/>
      <path d="M40 164H360Q384 128 372 86Q400 82 408 100Q428 74 388 58Q346 62 350 100Q356 130 334 146H78Q50 136 46 96Q22 108 14 92Q18 150 40 164Q80 216 210 216T360 164Z" fill="#7a4520" stroke="#e8c474" stroke-width="5"/><circle cx="386" cy="74" r="5" fill="#ffd23f"/>${oars}${shields}`, 430, 260);
    act(S, ship, 430, 260, [[0, -700, 320], [6, -700, 320], [34, 265, 320, -3], [46, 265, 330, 3], [58, 265, 320, -3], [70, 265, 330, 3], [80, 265, 320], [98, 1260, 320], [100, 1260, 320]], { ease: 'ease-in-out' });
    K.sea(S, '#2a4f9a', 0.92, 80);
    chant(S, ['SKOL!', 'SKOL!', 'SKOL!'], { y: 36, size: 70, colors: ['#ffc62f', '#fff', '#ffc62f'], step: 14 });
    S.confetti(['#4f2683', '#ffc62f', '#fff'], 20);
  }
  /** A Revolutionary minuteman in a tricorn and long coat, firing a flintlock up and to the right. */
  const minuteman = [
    // coat tail, then legs: tan breeches, white stockings and buckled shoes
    '<path d="M56 118L24 176Q40 182 62 170L74 130Z" fill="#14295a" stroke="#e9eef5" stroke-width="2.5"/>',
    '<path d="M64 140L50 170M88 140L106 170" stroke="#c8a46a" stroke-width="20" stroke-linecap="round"/>',
    '<path d="M50 172L42 204M106 172L112 204" stroke="#f4f1e8" stroke-width="13" stroke-linecap="round"/>',
    '<path d="M32 204H48Q62 208 60 216H32ZM104 204H118Q136 207 134 216H104Z" fill="#12141a" stroke="#e9eef5" stroke-width="2"/>',
    '<path d="M40 208h9v6h-9zM112 208h9v6h-9z" fill="#e8b84a"/>',
    // coat with red facings, brass buttons and white crossbelts
    '<path d="M56 74Q80 62 100 76L106 126L116 164Q98 170 88 154L80 140L52 146Q46 112 56 74Z" fill="#1d3c80" stroke="#e9eef5" stroke-width="3" stroke-linejoin="round"/>',
    '<path d="M82 72L98 77L102 134L90 136Z" fill="#c60c30"/>',
    '<path d="M60 76L98 128M94 76L58 126" stroke="#f4f1e8" stroke-width="6"/><path d="M54 128L104 124" stroke="#12141a" stroke-width="7"/>',
    '<g fill="#e8b84a"><circle cx="93" cy="88" r="3"/><circle cx="95" cy="101" r="3"/><circle cx="97" cy="114" r="3"/><rect x="88" y="120" width="10" height="10" rx="2"/></g>',
    // head: tied hair, face, and a three cornered hat with a cockade
    '<path d="M62 40Q52 52 56 66L40 82Q56 80 66 68Z" fill="#6b4423"/><path d="M54 64l-12 -2M54 66l-8 10" stroke="#12141a" stroke-width="5" stroke-linecap="round"/>',
    '<path d="M62 38Q94 30 97 50L103 58L96 61Q96 76 80 75Q62 73 62 54Z" fill="#e8b48a"/>',
    '<circle cx="88" cy="50" r="2.8" fill="#12141a"/><path d="M83 44q6 -3 11 0M86 68q5 2 9 -1" fill="none" stroke="#6b4423" stroke-width="2.5" stroke-linecap="round"/>',
    '<path d="M34 34Q52 36 62 26Q66 6 82 6Q96 8 98 26Q110 30 126 24Q112 44 92 41Q70 38 58 46Q44 46 34 34Z" fill="#12182c" stroke="#e9eef5" stroke-width="3" stroke-linejoin="round"/>',
    '<path d="M36 35Q52 39 63 29Q80 24 98 29Q112 32 123 27" fill="none" stroke="#e8b84a" stroke-width="2.5"/><circle cx="64" cy="33" r="6" fill="#f4f1e8"/><circle cx="64" cy="33" r="2.5" fill="#c60c30"/>',
    // flintlock: walnut stock, iron barrel, brass bands and lock
    '<path d="M28 108L40 130L74 104L150 58L146 52L66 94Z" fill="#8a5a2b" stroke="#3d2410" stroke-width="2.5" stroke-linejoin="round"/>',
    '<path d="M70 94L184 32" stroke="#c9ced8" stroke-width="6" stroke-linecap="round"/><path d="M114 76l-6 -10M140 62l-6 -10" stroke="#e8b84a" stroke-width="5"/>',
    '<path d="M76 90l-2 -12l9 4" fill="none" stroke="#8d98ad" stroke-width="4" stroke-linejoin="round"/><path d="M78 104q10 8 18 -8" fill="none" stroke="#e8b84a" stroke-width="3"/>',
    // arms, with red cuffs and hands on the trigger and the barrel
    '<path d="M62 86L54 118L76 106" fill="none" stroke="#1d3c80" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>',
    '<path d="M94 86L112 100L122 82" fill="none" stroke="#1d3c80" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>',
    '<path d="M68 111L76 106M118 89L122 82" stroke="#c60c30" stroke-width="16"/><circle cx="83" cy="101" r="7.5" fill="#e8b48a"/><circle cx="125" cy="72" r="7.5" fill="#e8b48a"/>',
  ].join('');
  function NE(S) {
    // The End Zone Militia fire their muskets, under the Gillette Stadium lighthouse.
    S.svg('<path d="M62 600L82 300H138L158 600Z" fill="#e9eef5" stroke="#0a1c3a" stroke-width="4"/><rect x="84" y="262" width="52" height="38" fill="#ffe28a" stroke="#0a1c3a" stroke-width="5"/><path d="M76 262L110 232L144 262Z" fill="#c60c30"/><path d="M76 300H144" stroke="#0a1c3a" stroke-width="8"/>');
    const man = svg(minuteman, 190, 220);
    [240, 430, 620].forEach((x, i) => {
      rear(S, man, x, 190, 220, { at: 6 + i * 2 });
      [30, 58].forEach((at) => {
        act(S, '<div style="width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,#fff 20%,#ffd23f 40%,#ff7a18 55%,transparent 70%)"></div>', 70, 70, [[0, x + 149, 373, 0, 0], [at, x + 149, 373, 0, 0], [at + 1, x + 153, 371], [at + 5, x + 159, 367, 0, 0.4], [at + 6, x + 159, 367, 0, 0], [100, x + 159, 367, 0, 0]]);
        act(S, svg('<g fill="#c9ced8" opacity=".45"><circle cx="34" cy="62" r="24"/><circle cx="62" cy="46" r="30"/><circle cx="68" cy="72" r="20"/></g>', 100, 100), 100, 100, [[0, x + 132, 354, 0, 0], [at + 1, x + 132, 354, 0, 0], [at + 4, x + 140, 346, 0, 0.6], [at + 16, x + 192, 340, 20, 1.1], [at + 18, x + 192, 340, 20, 0], [100, x + 192, 340, 20, 0]]);
      });
    });
    big(S, ['BOOM!', 'BOOM!'], '#ff4256', 60, 70);
    S.confetti(['#002a5c', '#c60c30', '#fff'], 22);
  }
  function NO(S) {
    // Who Dat: a second line parade, parasols twirling, and Mardi Gras beads flying.
    const fall = S.kf('from{translate:0 -660px;rotate:-20deg}to{translate:0 660px;rotate:40deg}');
    for (let i = 0; i < 16; i++) {
      const c = ['#7a3fd0', '#2fbf6a', '#f0c040'][i % 3];
      S.add(`<svg width="44" height="80" viewBox="0 0 44 80" style="position:absolute;left:${Math.round(S.R(0, 920))}px;top:${Math.round(S.R(0, 520))}px;animation:${fall} ${S.R(2, 3.4).toFixed(2)}s linear -${S.R(0, 3).toFixed(2)}s infinite"><path d="M22 4C50 24 46 76 22 76S-6 24 22 4Z" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 10"/></svg>`);
    }
    const twirl = S.kf('from{rotate:-26deg}to{rotate:26deg}');
    const brolly = (c1, c2) => svg(`<path d="M100 90V220" stroke="#e9eef5" stroke-width="7"/><path d="M10 92Q20 14 100 12Q180 14 190 92Q166 74 145 92Q122 74 100 92Q78 74 55 92Q34 74 10 92Z" fill="${c1}" stroke="#fff" stroke-width="4"/><path d="M100 12Q62 30 55 92Q78 74 100 92Q122 74 145 92Q138 30 100 12Z" fill="${c2}"/><circle cx="100" cy="10" r="9" fill="#f0c040"/>`, 200, 220);
    [['#000', '#d3bc8d'], ['#7a3fd0', '#2fbf6a'], ['#d3bc8d', '#000'], ['#2fbf6a', '#f0c040']].forEach(([a, b], i) => {
      const x = -260 - i * 210;
      act(S, `<div style="width:100%;height:100%;transform-origin:50% 90%;animation:${twirl} .5s ease-in-out -${i * 0.2}s infinite alternate">${brolly(a, b)}</div>`, 190, 210, [[0, x, 390], [8, x, 390], [96, x + 1540, 390], [100, x + 1540, 390]]);
    });
    S.pulse('trumpet', 40, 40, 110, 14, 0.5); S.pulse('saxophone', 810, 40, 110, 14, 0.5, 0.25);
    chant(S, ['WHO', 'DAT!', 'WHO', 'DAT!'], { y: 40, size: 56, colors: ['#d3bc8d', '#fff'] });
  }
  function NYG(S) {
    // The Gatorade shower, a tradition the Giants made famous in the 1980s.
    S.spots('#4f8cff', 2.2);
    const cooler = svg('<path d="M20 30H140L128 176H32Z" fill="#ff8a1f" stroke="#fff" stroke-width="5"/><ellipse cx="80" cy="30" rx="62" ry="13" fill="#ffb347" stroke="#fff" stroke-width="5"/><path d="M28 80H132M34 130H126" stroke="#fff" stroke-width="7"/>', 160, 190);
    act(S, cooler, 160, 190, [[0, -420, -20], [8, -420, -20], [26, 250, -20], [36, 290, -10, 108], [68, 290, -10, 112], [78, 250, -20], [96, -420, -20], [100, -420, -20]], { ease: 'ease-in-out', high: true });
    const pour = S.kf('0%,30%{clip-path:inset(0 0 100% 0);opacity:1}42%,66%{clip-path:inset(0 0 0 0);opacity:1}74%,100%{clip-path:inset(100% 0 0 0);opacity:1}');
    S.svg('<path d="M0 0C90 30 120 180 130 500H40C60 250 44 110 0 50Z" fill="#ff9a2e" stroke="#ffd9a0" stroke-width="6"/>', 420, 96, 140, 504, `${pour} ${LOOP}s linear infinite`, true, 'top:calc(96px + var(--cut,0px));');
    for (let i = 0; i < 4; i++) burst(S, 510, 585, ['#ff9a2e', '#ffd9a0'], 40 + i * 8, 12, 250);
    big(S, ['BIG', 'BLUE!'], '#8fb4ff', 500, 72);
    S.confetti(['#003c7f', '#c9243f', '#fff'], 18);
  }
  function NYJ(S) {
    // J-E-T-S, Jets! Jets! Jets!: the chant, with jets tearing overhead.
    const jet = (y, w, at, dur) => {
      const art = `<div style="position:relative;width:100%;height:100%"><i style="position:absolute;right:${Math.round(w * 0.7)}px;top:${Math.round(w * 0.78)}px;width:460px;height:11px;transform-origin:100% 50%;rotate:-16deg;background:linear-gradient(to left,#fff,transparent)"></i><img alt="" src="${S.src('small-airplane')}" style="display:block;width:100%;height:100%;rotate:28deg"></div>`;
      act(S, art, w, w, [[0, -w - 220, y], [at, -w - 220, y], [at + dur, 1500, y - 440], [100, 1500, y - 440]], { front: false });
    };
    jet(470, 160, 6, 36); jet(580, 130, 16, 36); jet(420, 100, 30, 34); jet(540, 150, 52, 34);
    chant(S, ['J', 'E', 'T', 'S'], { y: 300 + 130, size: 110, colors: ['#fff', '#4dffb0'], step: 8, gap: 34 });
    chant(S, ['JETS!', 'JETS!', 'JETS!'], { y: 36, size: 62, colors: ['#4dffb0', '#fff', '#4dffb0'], at: 44, step: 8 });
    S.confetti(['#115740', '#fff', '#4dffb0'], 24);
  }
  function PHI(S) {
    // Fly, Eagles, Fly: eagles soar over City Hall and the crowd spells it out.
    S.wash('#0a8a6a', 1.5);
    cross(S, 'eagle', { y: 170, w: 230, count: 1, dur: 70, bob: 46, tilt: 9, front: false });
    cross(S, 'eagle', { y: 60, w: 130, count: 2, gap: 12, start: 10, right: false, bob: 30 });
    cross(S, 'eagle', { y: 340, w: 100, count: 3, gap: 8, start: 26, dur: 55, bob: 24 });
    chant(S, ['E', 'A', 'G', 'L', 'E', 'S'], { y: 500, size: 78, colors: ['#fff', '#2fe0a0'], step: 7, gap: 16 });
    S.confetti(['#06424d', '#a5acaf', '#fff'], 26);
  }
  function PIT(S) {
    // Terrible Towels whirled from the stands, and a ladle pouring molten steel.
    // Each towel only tips a little either way and is never flipped, so its words always read.
    const towel = (sway) => svg(
      `<g style="transform-origin:80px 176px;animation:${sway}">`
      + '<path d="M26 18Q56 2 84 14T142 12Q132 48 142 84T138 150Q110 138 84 150T24 152Q34 116 24 84T26 18Z" fill="#ffc61a" stroke="#fff3c4" stroke-width="3" stroke-linejoin="round"/>'
      + '<path d="M29 32Q56 18 84 29T139 27M27 136Q56 124 84 136T137 134" fill="none" stroke="#14161b" stroke-width="5"/>'
      + '<path d="M58 22Q48 80 60 144M112 20Q122 80 110 140" fill="none" stroke="#e8a800" stroke-width="5" opacity=".5"/>'
      + `${text(83, 76, 25, '#14161b', 'HERE WE')}${text(83, 112, 38, '#14161b', 'GO!')}`
      + '</g>'
      // the fan's arm and fist gripping the bottom edge
      + '<path d="M80 188V330" stroke="#14161b" stroke-width="34" stroke-linecap="round"/><path d="M64 236H96M64 250H96" stroke="#ffc61a" stroke-width="6"/>'
      + '<rect x="61" y="140" width="40" height="44" rx="15" fill="#e8b48a" stroke="#8a5a3a" stroke-width="2.5"/><path d="M64 153H92M64 164H92M64 174H90" stroke="#8a5a3a" stroke-width="2.5" stroke-linecap="round"/>', 160, 340);
    [[14, 300, 0, 6], [178, 392, 0.22, 10], [622, 392, 0.11, 12], [786, 300, 0.33, 8]].forEach(([x, y, d, at]) => {
      const wave = S.kf('from{rotate:-17deg;scale:1 1}to{rotate:17deg;scale:.9 1.04}');
      rear(S, towel(`${wave} .42s ease-in-out -${d}s infinite alternate`), x, 160, 340, { at, top: y });
    });
    // The ladle hangs from the mill's crane, tips, and fills an ingot mold.
    const tip = S.kf('0%,14%{rotate:0deg}28%,78%{rotate:34deg}92%,100%{rotate:0deg}');
    const pour = S.kf('0%,26%{clip-path:inset(0 0 100% 0)}36%,74%{clip-path:inset(0 0 0 0)}84%,100%{clip-path:inset(100% 0 0 0)}');
    const fill = S.kf('0%,34%{scale:1 0}78%,100%{scale:1 1}');
    const glow = S.kf('from{opacity:.35}to{opacity:.8}');
    S.svg(`<ellipse cx="548" cy="580" rx="110" ry="46" fill="#ff7a18" style="animation:${glow} .5s ease-in-out infinite alternate" opacity=".5"/>`
      + '<path d="M502 548H594L582 600H514Z" fill="#2a2d33" stroke="#c9ced8" stroke-width="5" stroke-linejoin="round"/>'
      + `<ellipse cx="548" cy="550" rx="42" ry="9" fill="#ffb020" style="transform-origin:548px 550px;animation:${fill} ${LOOP}s linear infinite"/>`);
    S.svg('<path d="M476 447C518 452 552 488 558 550H538C536 500 510 474 476 466Z" fill="#ff9a1f" stroke="#ffe28a" stroke-width="4" stroke-linejoin="round"/>', 0, 0, W, H, `${pour} ${LOOP}s linear infinite`);
    S.svg('<path d="M420 -600V392" stroke="#8d98ad" stroke-width="8" stroke-dasharray="16 6"/>'
      + `<g style="transform-origin:420px 452px;animation:${tip} ${LOOP}s ease-in-out infinite">`
      + '<path d="M370 422H470L458 494Q454 512 436 512H404Q386 512 382 494Z" fill="#3a3f4a" stroke="#c9ced8" stroke-width="5" stroke-linejoin="round"/>'
      + '<path d="M377 446H463M382 488H458" stroke="#8d98ad" stroke-width="6"/>'
      + '<ellipse cx="420" cy="422" rx="50" ry="11" fill="#ffb020" stroke="#c9ced8" stroke-width="5"/><ellipse cx="420" cy="422" rx="28" ry="5" fill="#fff3c4"/></g>'
      + '<path d="M364 452Q362 394 420 390Q478 394 476 452" fill="none" stroke="#c9ced8" stroke-width="8" stroke-linecap="round"/><circle cx="364" cy="452" r="9" fill="#c9ced8"/><circle cx="476" cy="452" r="9" fill="#c9ced8"/>');
    for (let i = 0; i < 5; i++) burst(S, 548, 550, ['#ffd23f', '#ff7a18', '#fff'], 36 + i * 8, 12, 150);
    S.confetti(['#ffb612', '#fff', '#111'], 14);
  }

  function SF(S) {
    // Gold rush: pickaxes strike and nuggets fly, with fog rolling under the Golden Gate.
    const fog = S.kf('from{translate:-90px 0}to{translate:90px 0}');
    [[430, 0.3, 5], [500, 0.45, 3.6]].forEach(([y, o, d]) => S.svg(`<path d="M-120 ${y}q120-50 240 0t240 0t240 0t240 0t240 0v70H-120Z" fill="#e9eef5" opacity="${o}" style="filter:blur(14px);animation:${fog} ${d}s ease-in-out infinite alternate"/>`));
    const axe = svg(`<path d="M100 40V190" stroke="#8a5a2b" stroke-width="15" stroke-linecap="round"/><path d="M14 74Q100 -6 186 74Q140 44 100 46T14 74Z" fill="#c9ced8" stroke="#fff" stroke-width="4"/>`, 200, 200);
    const nugget = (w) => svg('<path d="M22 66L4 40L26 14L58 6L76 30L70 60L44 74Z" fill="#f4c430" stroke="#fff0a8" stroke-width="4"/><path d="M26 14L42 36L76 30M42 36L44 74" fill="none" stroke="#b8860b" stroke-width="3"/>', 80, 80);
    S.svg('<path d="M270 600L330 520L420 490L520 500L620 524L690 600Z" fill="#4a2c1a" stroke="#c89a5a" stroke-width="4"/><path d="M400 540l30 -26 36 18M520 556l26 -30 34 20" stroke="#f4c430" stroke-width="9" fill="none"/>', 0, 0, W, H, '', true);
    [[250, 1, 8], [510, -1, 20]].forEach(([x, f, at]) => {
      const frames = [[0, f > 0 ? -460 : 1240, 320, -50 * f], [at - 2, f > 0 ? -460 : 1240, 320, -50 * f]];
      for (let t = 0; t < 3; t++) frames.push([at + 6 + t * 18, x, 320, -50 * f], [at + 14 + t * 18, x, 360, 44 * f]);
      frames.push([at + 62, x, 320, -50 * f], [96, f > 0 ? -460 : 1240, 320], [100, f > 0 ? -460 : 1240, 320]);
      act(S, axe, 200, 200, frames, { origin: '50% 90%' });
    });
    for (let i = 0; i < 14; i++) { const w = Math.round(S.R(26, 52)), at = 22 + (i % 5) * 11, x = S.R(60, 860); act(S, nugget(w), w, w, [[0, 460, 540, 0, 0], [at, 460, 540, 0, 0], [at + 1, 460, 520], [at + 12, (460 + x) / 2, S.R(80, 260), 240], [at + 30, x, 660, 600], [at + 31, 460, 540, 0, 0], [100, 460, 540, 0, 0]]); }
    big(S, ['STRIKE', 'GOLD!'], '#ffd23f', 36, 66);
  }
  function SEA(S) {
    // The 12s: the flag goes up, and the stands shake hard enough to register on a seismograph.
    const trace = S.kf('0%,8%{stroke-dashoffset:1000}78%,100%{stroke-dashoffset:0}');
    let d = 'M0 40';
    [0, -4, 6, -12, 18, -30, 34, -38, 38, -34, 36, -38, 30, -24, 30, -36, 34, -20, 14, -10, 8, -4, 2, 0].forEach((v, i) => { d += ` L${(i + 1) * 40} ${40 + v}`; });
    S.svg(`<rect x="0" y="0" width="960" height="84" fill="#001532" opacity=".75"/><path d="M0 40H960" stroke="#2f6f9a" stroke-width="1"/><path d="${d}" fill="none" stroke="#8ff06a" stroke-width="5" stroke-linejoin="round" pathLength="1000" stroke-dasharray="1000 1000" style="animation:${trace} ${LOOP}s linear infinite"/>`, 0, 22, 960, 84, '', true);
    const up = S.kf('0%,8%{translate:0 480px}38%,86%{translate:0 0}98%,100%{translate:0 480px}');
    [[40, false], [736, true]].forEach(([x, mirror]) => flag(S, x, 392, '#002a5c', '12', { ink: '#8ff06a', mirror, size: 58, anim: `${up} ${LOOP}s ease-out infinite` }));
    cross(S, 'seahawk', { y: 190, w: 190, count: 1, dur: 66, bob: 40 });
    big(S, ['LOUDER,', '12s!'], '#8ff06a', 480, 62);
    S.confetti(['#69be28', '#a5acaf', '#fff'], 24);
  }
  function TB(S) {
    // Fire the cannons: the Raymond James pirate ship sails in and lets fly.
    act(S, pic(S, 'pirate-ship', false), 270, 270, [[0, -640, 340], [6, -640, 340], [32, 210, 340, -4], [44, 210, 350, 4], [56, 210, 340, -4], [68, 210, 350, 4], [82, 210, 340], [98, 1280, 340], [100, 1280, 340]], { ease: 'ease-in-out', origin: '50% 90%' });
    [34, 50, 66].forEach((at, i) => {
      const x = 420, y = 540;
      act(S, '<div style="width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,#fff 12%,#ffd23f 28%,#ff7a18 45%,rgba(201,206,216,.8) 58%,transparent 72%)"></div>', 150, 150, [[0, x + i * 30, y - 40, 0, 0], [at, x + i * 30, y - 40, 0, 0], [at + 3, x + 40 + i * 30, y - 45, 0, 1], [at + 13, x + 120 + i * 30, y - 80, 0, 1.7], [at + 15, x, y, 0, 0], [100, x, y, 0, 0]]);
      act(S, '<div style="width:100%;height:100%;border-radius:50%;background:#20242c;border:3px solid #c9ced8;box-sizing:border-box"></div>', 34, 34, [[0, x, y, 0, 0], [at, x, y, 0, 0], [at + 1, x + 60, y - 5], [at + 14, 780, 180], [at + 28, 1300, 330], [at + 29, x, y, 0, 0], [100, x, y, 0, 0]]);
    });
    K.sea(S, '#14618a', 0.95, 85);
    big(S, ['FIRE', 'THE', 'CANNONS!'], '#ff4a3d', 36, 56);
    S.confetti(['#bd1c36', '#fff', '#3e3a35'], 18);
  }
  function TEN(S) {
    // Titan Up: towers of flame like the ones at the stadium, and T-Rac the raccoon popping up.
    K.flames(S, ['#1f6fd8', '#8fd0ff'], 14, 170);
    const roar = S.kf('from{scale:.86 .8}to{scale:1.1 1.15}');
    const grow = S.kf('0%,8%{scale:1 0}20%,84%{scale:1 1}94%,100%{scale:1 0}');
    [40, 800].forEach((x) => {
      S.svg('<path d="M30 600L40 470H80L90 600Z" fill="#2a2d33" stroke="#8fd0ff" stroke-width="4"/>', x, 0, 120, 600, '', true);
      S.add(`<div style="position:absolute;left:${x}px;top:310px;width:120px;height:162px;transform-origin:50% 100%;animation:${grow} ${LOOP}s ease-out infinite"><div style="width:100%;height:100%;transform-origin:50% 100%;animation:${roar} .2s ease-in-out infinite alternate">${svg('<path d="M60 252C0 240 14 170 34 130C40 160 50 160 52 150C30 90 56 50 62 0C70 60 112 80 104 150C112 140 116 130 114 116C140 190 110 250 60 252Z" fill="#ff7a18"/><path d="M60 250C30 240 34 190 52 160C56 184 66 186 68 180C60 140 68 120 72 100C80 150 104 180 90 224C82 244 72 250 60 250Z" fill="#ffd23f"/>', 120, 252)}</div></div>`, true);
    });
    rear(S, pic(S, 'raccoon', false), 370, 220, 220, { at: 14 });
    big(S, ['TITAN', 'UP!'], '#8fd0ff', 40, 80);
    S.confetti(['#4495d2', '#fff', '#c8102e'], 22);
  }
  function WSH(S) {
    // Hail! The Hogs march, as the old offensive line's fans did in snouts.
    S.fireworks([[140, 120, '#ffb612', 0], [820, 110, '#fff', 0.6], [480, 90, '#ff6a6a', 1.3]]);
    cross(S, 'pig', { y: 450, w: 140, count: 5, gap: 7, start: 4, dur: 62, bob: 20, tilt: 10 });
    S.pulse('trumpet', 20, 20, 110, 10, 0.55); S.pulse('drum', 830, 20, 110, 10, 0.55, 0.27);
    big(S, ['HAIL!', 'HAIL!'], '#ffb612', 40, 80);
    S.confetti(['#5a1414', '#ffb612', '#fff'], 30);
  }

  const T = (id, key, glow, eyebrow, icon, draw) => ['nfl', id, key, glow, eyebrow, icon, draw];
  K.add({
    towns: Object.assign({ CIN: towns.CIN }, Object.fromEntries(Object.entries({
      nARI: 'PHX', nATL: 'ATL', nBAL: 'BAL', nBUF: 'BUF', nCAR: 'CLT', nCHI: 'CHI', nCLE: 'CLE', nDAL: 'DAL', nDEN: 'COL', nDET: 'DET', nGB: 'GB', nHOU: 'HOU', nIND: 'IND', nJAX: 'JAX', nKC: 'KC',
      nLV: 'VGK', nLAC: 'LAK', nLAR: 'LAK', nMIA: 'MIA', nMIN: 'MPLS', nNE: 'BOS', nNO: 'NOLA', nNYG: 'NYR', nNYJ: 'NYR', nPHI: 'PHI', nPIT: 'PIT', nSF: 'SF', nSEA: 'SEAT', nTB: 'TBL', nTEN: 'NSH', nWSH: 'DC',
    }).map(([k, t]) => [k, towns[t] || t]))),
    shapes, motifs,
    big: ['football'],
    teams: [
      T('22', 'nARI', '#a40227', 'Rise up, Red Sea', 'cardinal', ARI), T('1', 'nATL', '#a71930', 'Dirty Bird rising', 'falcon', ATL), T('33', 'nBAL', '#4b2fa0', 'Quoth the Raven', 'raven', BAL),
      T('2', 'nBUF', '#00468b', 'Bills Mafia', 'bison', BUF), T('29', 'nCAR', '#0085ca', 'Keep pounding', 'drum', CAR), T('3', 'nCHI', '#e64100', 'Bear down, Chicago', 'bear', CHI),
      T('5', 'nCLE', '#c24a00', 'The Dawg Pound is loose', 'dog-face', CLE), T('6', 'nDAL', '#1f5fb8', "How 'bout them Cowboys", 'star', DAL), T('7', 'nDEN', '#fc4c02', 'Mile High salute', 'horse', DEN),
      T('8', 'nDET', '#0076b6', 'Hear the roar', 'lion', DET), T('9', 'nGB', '#2a7a4a', 'Go Pack Go', 'cheese-wedge', GB), T('34', 'nHOU', '#b00020', 'Bulls on parade', 'ox', HOU),
      T('11', 'nIND', '#1f5fb8', 'Strike the anvil', 'anvil', IND), T('30', 'nJAX', '#007487', 'DUUUVAL', 'leopard', JAX), T('12', 'nKC', '#e31837', 'Chiefs Kingdom', 'fountain', KC),
      T('13', 'nLV', '#6a707a', 'Light the torch', 'crossed-swords', LV), T('24', 'nLAC', '#0080c6', 'Bolt up', 'high-voltage', LAC), T('14', 'nLAR', '#1f50b8', "Whose house? Rams' house", 'ram', LAR),
      T('15', 'nMIA', '#008e97', 'Fins up', 'dolphin', MIA), T('16', 'nMIN', '#4f2683', 'SKOL!', 'shield', MIN), T('17', 'nNE', '#1f4f9a', 'The militia fires', 'lighthouse', NE),
      T('18', 'nNO', '#8a7442', 'Who dat!', 'trumpet', NO), T('19', 'nNYG', '#1f5fb8', 'Cue the Gatorade', 'american-football', NYG), T('20', 'nNYJ', '#1a7a55', 'J-E-T-S', 'small-airplane', NYJ),
      T('21', 'nPHI', '#0a6a70', 'Fly, Eagles, fly', 'eagle', PHI), T('23', 'nPIT', '#b8860b', 'Here we go, Steelers', 'helmet', PIT), T('25', 'nSF', '#aa0000', 'Gold rush', 'gem-stone', SF),
      T('26', 'nSEA', '#1f5a8a', 'The 12s are shaking', 'seahawk', SEA), T('27', 'nTB', '#bd1c36', 'Fire the cannons', 'pirate-ship', TB), T('10', 'nTEN', '#4495d2', 'Titan up', 'raccoon', TEN),
      T('28', 'nWSH', '#8a2a1a', 'Hail!', 'pig', WSH),
    ],
  });
})(window.HP);
