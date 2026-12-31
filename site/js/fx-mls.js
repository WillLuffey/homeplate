/* HomePlate: the MLS clubs' celebrations (the Crew's scene is in js/fx-teams.js). Each has its home town, a neon
   drawing and a scene built on something its supporters really do or the club stands for. Art is drawn here or in
   img/fx/: no club crests. */
(function (HP) {
  'use strict';
  const K = HP.fxKit;
  const { W, H, LOOP, act, pic, svg, cross, rear, chant, flock, burst, flag, text, towns, far, range, box, shape, line, dot, fill, sea } = K;

  const shapes = {
    sRail: 'M170 580L260 20M430 580L340 20M180 520H420M195 430H405M208 345H392M222 260H378M235 180H365M247 105H353',
    sGuitar: 'M300 30H340V80L325 90V300C390 300 420 350 390 400C470 430 470 560 320 570C170 560 170 430 250 400C220 350 250 300 305 300V90L290 80V30ZM320 440a40 40 0 1 0 1 0',
    sFleur: 'M300 30C380 140 380 240 320 350H280C220 240 220 140 300 30ZM280 350C250 220 80 180 70 300C60 390 160 420 190 360C140 380 130 300 180 300C230 300 250 350 250 390ZM320 350C350 220 520 180 530 300C540 390 440 420 410 360C460 380 470 300 420 300C370 300 350 350 350 390ZM200 390H400V430H200ZM270 430L250 540L300 500L350 540L330 430',
    sStar6: 'M300 30L365 188L534 165L430 300L534 435L365 412L300 570L235 412L66 435L170 300L66 165L235 188Z',
    sStar: 'M300 30L364 222L566 224L404 345L464 538L300 422L136 538L196 345L34 224L236 222Z',
    sSpark: 'M300 20Q325 275 580 300Q325 325 300 580Q275 325 20 300Q275 275 300 20Z',
    sSunburst: 'M300 150a150 150 0 1 0 1 0M300 20V100M300 500V580M20 300H100M500 300H580M100 100L160 160M440 440L500 500M500 100L440 160M160 440L100 500',
    sSound: 'M300 60V540M220 150V450M380 150V450M140 220V380M460 220V380M60 270V330M540 270V330',
    sMoon: 'M380 40C230 60 130 170 130 310C130 450 250 570 390 560C450 555 500 535 540 500C400 520 270 430 270 290C270 180 310 90 380 40Z',
    sTree: 'M300 30L420 210H350L470 390H380L510 500H90L220 390H130L250 210H180ZM270 500V580H330V500',
    sQuake: 'M20 320H150L190 210L250 470L320 70L380 500L420 250L450 320H580',
    sArch: 'M60 570C110 -90 490 -90 540 570M130 570C170 30 430 30 470 570',
    sWave: 'M40 250Q105 150 170 250T300 250T430 250T560 250M40 350Q105 250 170 350T300 350T430 350T560 350',
    sGear: 'M260 50H340L355 115L405 135L462 100L520 158L485 215L505 265L570 280V360L505 375L485 425L520 482L462 540L405 505L355 525L340 590H260L245 525L195 505L138 540L80 482L115 425L95 375L30 360V280L95 265L115 215L80 158L138 100L195 135L245 115ZM300 230a90 90 0 1 0 1 0',
  };
  const motifs = {
    sATL: ['sRail', '#ff5a6a'], sATX: ['sGuitar', '#3fe07a'], sMTL: ['sFleur', '#5f9cff'], sCLT: ['crown', '#4fd0ff'], sCHI: ['sStar6', '#ff4a5e'], sCOL: ['peaks', '#8ab7ff'], CREW: ['sGear', '#fedd00'],
    sDC: ['stars3', '#ff4a5e'], sCIN: ['crown', '#ff8a2e'], sDAL: ['sStar', '#ff5a6a'], sHOU: ['bolt', '#ff9a2e'], sMIA: ['palm', '#ff8ac0'], sLA: ['sSpark', '#ffe28a'], sLAFC: ['laurel', '#e8c474'],
    sMIN: ['sMoon', '#9bcde4'], sNSH: ['note', '#f4f45a'], sNE: ['torch', '#ff5a6a'], sNYC: ['empire', '#9fd2ff'], sORL: ['claws3', '#c79bff'], sPHI: ['bell', '#e8d8a6'], sPOR: ['sTree', '#5fe08a'],
    sRSL: ['paw', '#ffc52e'], sRBNY: ['wings', '#ff4a5e'], sSD: ['sSunburst', '#ffb52e'], sSJ: ['sQuake', '#6fb0ff'], sSEA: ['sSound', '#6fe06a'], sSKC: ['gem', '#a7d8ff'], sSTL: ['sArch', '#ff5a8a'],
    sTOR: ['leaf', '#ff5a6a'], sVAN: ['anchor', '#bfe8ff'],
  };

  const big = (S, t, color, y, size = 64) => chant(S, t, { y, size, colors: [color, '#fff'] });
  const dusk = (S, stops) => S.sky.push(`<div style="position:absolute;inset:0;background:linear-gradient(to bottom,${stops})"></div>`);
  const set = (S, body, front = true) => S.svg(body, 0, 0, W, H, '', front);
  /** A ball struck from off the left, up past the card and out on the right. */
  const volley = (S, at, { from = -120, to = 1100, top = 40, size = 70 } = {}) => act(S, pic(S, 'soccer-ball', false), size, size,
    [[0, from, 640], [at, from, 640], [at + 12, from + (to - from) * 0.25, top + 150, 180], [at + 24, (from + to) / 2, top, 360], [at + 36, from + (to - from) * 0.75, top + 150, 540], [at + 48, to, 640, 720], [100, to, 640, 720]]);
  /** Coloured smoke billowing up from the supporters' end, in both corners. */
  const smoke = (S, colors) => {
    const puff = S.kf('0%{transform:scale(.3);opacity:0}25%{opacity:.85}100%{transform:scale(1.7) translateY(-80px);opacity:0}');
    for (let i = 0; i < 20; i++) {
      const x = i % 2 === 0 ? S.R(-80, 140) : S.R(700, 920), w = Math.round(S.R(110, 190));
      S.add(`<div style="position:absolute;left:${Math.round(x)}px;top:${Math.round(S.R(400, 540))}px;width:${w}px;height:${w}px;border-radius:50%;background:radial-gradient(circle,${colors[i % colors.length]} 0,transparent 68%);animation:${puff} ${S.R(2.2, 3.4).toFixed(2)}s ease-out ${S.R(0, 2).toFixed(2)}s infinite"></div>`);
    }
  };
  /** Two supporters' drums, beating. */
  const drums = (S, y = 430) => { S.pulse('drum', 30, y, 140, 10, 0.5); S.pulse('drum', 790, y, 140, 10, 0.5, 0.25); };
  /** Big flags on poles that rise from the stands and wave; `list` is [x, colour]. */
  const banners = (S, list, top = 390, word = '') => {
    const up = S.kf('0%,6%{translate:0 300px}30%,88%{translate:0 0}98%,100%{translate:0 300px}');
    list.forEach(([x, c], i) => flag(S, x, top + (i % 2) * 24, c, word, { size: word.length > 4 ? 36 : 46, mirror: x > 480, anim: `${up} ${LOOP}s ease-out ${(i * 0.08).toFixed(2)}s infinite both` }));
  };
  const bolts = (S, list, fillColor) => {
    const strike = S.kf('0%,8%{clip-path:inset(0 0 100% 0);opacity:1}14%,40%{clip-path:inset(0 0 0 0);opacity:1}52%,100%{clip-path:inset(0 0 0 0);opacity:0}');
    list.forEach(([x, y], i) => S.svg(`<path d="M40 0L0 120 30 116 6 220 90 90 55 96 95 0Z" fill="${fillColor}" stroke="#fff" stroke-width="5"/>`, x, y, 100, 220, `${strike} 1.6s linear ${(i * 0.3).toFixed(1)}s infinite`, true));
  };

  /* ---------------- the scenes ---------------- */
  function ATL(S) {
    // The Golden Spike, hammered before every home match, in a city that began where the railroad ended.
    S.wash('#a71930', 1.2);
    set(S, '<path d="M0 560H960" stroke="#c9ced8" stroke-width="10"/><path d="M0 590H960" stroke="#c9ced8" stroke-width="10"/>' + Array.from({ length: 21 }, (_, i) => `<path d="M${i * 48} 548v52" stroke="#6a4220" stroke-width="18"/>`).join(''));
    const sink = S.kf('0%,20%{translate:0 0}22%,34%{translate:0 14px}36%,48%{translate:0 28px}50%,92%{translate:0 42px}100%{translate:0 0}');
    S.svg('<path d="M460 430H500L494 446V520L480 548L466 520V446Z" fill="#ffd23f" stroke="#fff3a6" stroke-width="5" stroke-linejoin="round"/>', 0, 0, W, H, `${sink} ${LOOP}s linear infinite`, true);
    set(S, '<path d="M420 548H540V576H420Z" fill="#6a4220" stroke="#c9963f" stroke-width="4"/>');
    const sledge = svg('<path d="M20 180L140 70" stroke="#a96c36" stroke-width="17" stroke-linecap="round"/><rect x="100" y="28" width="104" height="60" rx="10" fill="#9aa6bb" stroke="#e9eef5" stroke-width="5" transform="rotate(48 152 58)"/>', 210, 200);
    const up = [236, 318, -30], down = (dy) => [318, 322 + dy, 14];
    act(S, sledge, 210, 200, [[0, -460, 230], [8, -460, 230], [15, ...up], [21, ...down(0)], [28, ...up], [35, ...down(14)], [42, ...up], [49, ...down(28)], [62, ...up], [82, ...up], [94, -460, 230], [100, -460, 230]], { ease: 'ease-in' });
    [21, 35, 49].forEach((at, i) => burst(S, 480, 430 + i * 14, ['#ffd23f', '#fff', '#ff9a3d'], at, 16, 250));
    big(S, ['A', 'T', 'L!'], '#ff5a6a', 40, 96);
    S.confetti(['#9d2235', '#111', '#aa9767'], 24);
  }
  function ATX(S) {
    // Verde: the bats pour out at dusk, as they do from under the Congress Avenue bridge.
    dusk(S, 'transparent 14%,#2a1a5a 40%,#b84a6a 70%,#ffa04a 94%');
    for (let i = 0; i < 24; i++) {
      const w = Math.round(S.R(40, 80)), at = S.R(2, 30), x0 = S.R(380, 540), x = i % 2 ? S.R(960, 1300) : S.R(-400, -100), y = S.R(10, 200);
      act(S, pic(S, 'bat', false), w, w, [[0, x0, 640], [at, x0, 640], [at + 14, x0 + (x - x0) * 0.25, 420, -12], [at + 28, x0 + (x - x0) * 0.55, y + 80, 12], [at + 44, x, y, -8], [at + 45, x, -1900], [100, x, -1900]]);
    }
    set(S, '<path d="M0 560H960V600H0Z" fill="#3a2a2a"/>' + [60, 260, 460, 660, 860].map((x) => `<path d="M${x - 70} 600Q${x} 540 ${x + 70} 600Z" fill="#14101a"/>`).join('') + '<path d="M0 558H960" stroke="#c9a070" stroke-width="7"/>');
    big(S, ['LISTOS...', 'VERDE!'], '#3fe07a', 40, 70);
    S.confetti(['#00b140', '#fff', '#111'], 22);
  }
  function MTL(S) {
    // Allez Montréal: the blue flags up and a Québec snow.
    S.spots('#003da6', 2.2);
    banners(S, [[30, '#003da6'], [220, '#1f5fd8'], [556, '#1f5fd8'], [746, '#003da6']], 390, 'MTL');
    drums(S, 448);
    big(S, ['ALLEZ', 'MONTRÉAL!'], '#8fb4ff', 40, 64);
    S.fall('snowflake', 26, 12, 30, [2.2, 3.8], 360, true);
    S.confetti(['#003da6', '#fff', '#c1c5c8'], 18);
  }
  function CLT(S) {
    // For the Crown: the Queen City's crown comes down to the roar of the supporters.
    S.wash('#0085ca', 1.2);
    const crown = svg('<path d="M30 190L14 40L90 104L150 8L210 104L286 40L270 190Z" fill="#ffd23f" stroke="#fff3a6" stroke-width="7" stroke-linejoin="round"/><path d="M30 190H270V224H30Z" fill="#c99a1a" stroke="#fff3a6" stroke-width="6"/><circle cx="150" cy="150" r="20" fill="#0085ca" stroke="#fff" stroke-width="5"/><circle cx="84" cy="160" r="12" fill="#e8314f"/><circle cx="216" cy="160" r="12" fill="#e8314f"/>', 300, 230);
    rear(S, crown, 355, 250, 192, { at: 10, top: 396 });
    smoke(S, ['#1a85ca', '#6fd0ff', '#fff']);
    S.fireworks([[120, 130, '#4fd0ff', 0.2], [840, 130, '#fff', 1]]);
    big(S, ['FOR', 'THE', 'CROWN!'], '#4fd0ff', 40, 68);
    S.confetti(['#0085ca', '#fff', '#111'], 24);
  }
  function CHI(S) {
    // Sirens: a Chicago fire engine tears across under the city's red stars.
    S.wash('#c8102e', 0.8);
    cross(S, 'fire-engine', { y: 375, w: 230, count: 1, dur: 66, start: 6, bob: 4, tilt: 1 });
    const flash = S.kf('0%,49%{opacity:.7}50%,100%{opacity:0}');
    [['left:0', '#ff2030', 0], ['right:0', '#2a6aff', 0.25]].forEach(([side, c, d]) => S.sky.push(`<div style="position:absolute;${side};top:0;bottom:0;width:28%;background:linear-gradient(to ${side === 'left:0' ? 'right' : 'left'},${c},transparent);animation:${flash} .5s steps(1) ${d}s infinite"></div>`));
    set(S, '<path d="M0 574H960V600H0Z" fill="#2a2d33"/><path d="M0 587H960" stroke="#ffd23f" stroke-width="4" stroke-dasharray="36 26"/>', false);
    [[60, 40], [190, 40], [710, 40], [840, 40]].forEach(([x, y], i) => S.add(`<div style="position:absolute;left:${x}px;top:calc(${y}px + var(--sky,0px));width:60px;height:60px;animation:${S.kf('0%,100%{scale:1}50%{scale:1.25}')} .8s ease-in-out ${(i * 0.2).toFixed(1)}s infinite">${svg(`<path d="${shapes.sStar6}" fill="#e31937" stroke="#fff" stroke-width="30"/>`, 600, 600)}</div>`, true));
    big(S, ['FIRE!'], '#ff5a6a', 40, 100);
    S.confetti(['#c8102e', '#7ccdef', '#fff'], 24);
  }
  function COL(S) {
    // The Rapids: a kayak shooting the whitewater under the Rockies.
    range(S, '#4a5a90');
    const boat = svg('<path d="M108 62Q100 30 124 28T140 62Z" fill="#8a2432"/><circle cx="124" cy="24" r="15" fill="#e8b48a"/><path d="M108 18Q124 -2 140 18Z" fill="#fff"/><path d="M56 20L196 92" stroke="#e9eef5" stroke-width="7"/><ellipse cx="50" cy="17" rx="20" ry="11" fill="#ffd23f" transform="rotate(27 50 17)"/><ellipse cx="202" cy="95" rx="20" ry="11" fill="#ffd23f" transform="rotate(27 202 95)"/><path d="M6 60Q124 90 244 52Q200 100 124 102T6 60Z" fill="#c4203a" stroke="#fff" stroke-width="5"/>', 250, 110);
    act(S, boat, 290, 128, [[0, -640, 440], [6, -640, 440], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => [6 + i * 8.4, -640 + i * 188, i % 2 ? 404 : 454, i % 2 ? -14 : 14]), [100, 1240, 454]]);
    sea(S, '#1d86c8', 0.95, 88);
    const foam = S.kf('from{translate:0 0;opacity:.5}to{translate:0 -16px;opacity:1}');
    for (let i = 0; i < 12; i++) S.add(`<i style="position:absolute;left:${i * 84 + 6}px;top:${Math.round(S.R(526, 560))}px;width:${Math.round(S.R(40, 70))}px;height:22px;border-radius:50%;background:#eef9ff;animation:${foam} ${S.R(0.3, 0.6).toFixed(2)}s ease-in-out infinite alternate"></i>`, true);
    big(S, ['RUN', 'THE', 'RAPIDS!'], '#8ab7ff', 40, 64);
    S.confetti(['#8a2432', '#8ab7e9', '#fff'], 20);
  }
  function DC(S) {
    // The Barra Brava bounces, drums pounding, and a black eagle soars over the capital.
    S.spots('#d61018', 1.6);
    cross(S, 'eagle', { y: 50, w: 190, count: 1, dur: 72, bob: 36 });
    smoke(S, ['#d61018', '#111', '#ff6a6a']);
    drums(S);
    chant(S, ['VAMOS', 'UNITED!'], { y: 494, size: 74, colors: ['#fff', '#ff4a5e'] });
    S.confetti(['#d61018', '#fff', '#111'], 34);
  }
  function CIN(S) {
    // The Bailey goes wild: orange and blue smoke, big flags and confetti.
    S.wash('#fe5000', 1.1);
    banners(S, [[40, '#fe5000'], [215, '#003087'], [390, '#fe5000'], [570, '#003087'], [745, '#fe5000']], 392, 'CINCY');
    smoke(S, ['#fe5000', '#1a55d0', '#ff8a3a']);
    big(S, ['ALL', 'FOR', 'CINCY!'], '#ff8a2e', 40, 70);
    S.fireworks([[120, 180, '#ff8a2e', 0.2], [840, 180, '#4f8cff', 1]]);
    S.confetti(['#fe5000', '#003087', '#fff'], 36);
  }
  function DAL(S) {
    // Hoops: the red and white of the shirts, fireworks and a Texas bull charging through.
    S.stripes('#c6093b', '#fff', 26);
    S.fireworks([[130, 140, '#ff5a6a', 0], [830, 140, '#5f9cff', 0.6], [480, 90, '#fff', 1.2]]);
    cross(S, 'ox', { y: 380, w: 230, count: 1, dur: 62, start: 8, bob: 26, tilt: 6 });
    for (let i = 0; i < 5; i++) burst(S, 90 + i * 190, 575, ['#d8c2a0', '#b89b76'], 18 + i * 10, 9, 110);
    big(S, ['DTID!'], '#ff5a6a', 40, 100);
    S.confetti(['#c6093b', '#001f5b', '#fff'], 24);
  }
  function HOU(S) {
    // A dynamo: the generator's coils spin up and throw sparks.
    S.wash('#ff6b00', 0.8);
    const spin = S.kf('to{rotate:360deg}');
    set(S, '<path d="M350 600L380 500H580L610 600Z" fill="#2a2d33" stroke="#c9ced8" stroke-width="5"/>');
    const coils = Array.from({ length: 8 }, (_, i) => `<path d="M100 100L86 22H114Z" fill="#ff8a1f" stroke="#ffd9a0" stroke-width="4" transform="rotate(${i * 45} 100 100)"/>`).join('');
    S.add(`<div style="position:absolute;left:380px;top:388px;width:200px;height:200px;animation:${spin} .7s linear infinite">${svg(`<circle cx="100" cy="100" r="92" fill="#14161c" stroke="#c9ced8" stroke-width="10"/>${coils}<circle cx="100" cy="100" r="24" fill="#c9ced8"/>`, 200, 200)}</div>`, true);
    bolts(S, [[245, 390], [615, 390]], '#ffb52e');
    [14, 34, 54, 72].forEach((at, i) => burst(S, i % 2 ? 590 : 370, 480, ['#ffd23f', '#fff', '#ff8a1f'], at, 14, 220));
    big(S, ['HOLD', 'IT', 'DOWN!'], '#ff9a2e', 40, 70);
    S.confetti(['#ff6b00', '#fff', '#8fd0ff'], 22);
  }
  function MIA(S) {
    // Pink herons take off over the bay under a South Beach dusk.
    dusk(S, 'transparent 18%,#2a1a50 44%,#c4487a 72%,#f7b5cd 94%');
    const flap = S.kf('from{d:path("M128 76Q96 6 40 10Q84 40 88 86Z")}to{d:path("M128 76Q96 130 40 144Q84 100 88 80Z")}');
    const heron = svg(`<path d="M150 84Q190 76 188 44Q188 28 206 26Q222 26 222 40L262 48L220 52Q206 50 206 62Q204 100 160 102Q120 112 70 92L20 110L48 84L14 80L70 74Q110 56 150 84Z" fill="#f7a8c8" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M128 76Q96 6 40 10Q84 40 88 86Z" fill="#ff8ab8" stroke="#fff" stroke-width="4" style="animation:${flap} .35s ease-in-out infinite alternate"/><path d="M82 98L10 136M96 100L30 146" stroke="#ff8ab8" stroke-width="5" stroke-linecap="round"/><circle cx="208" cy="38" r="4" fill="#111"/>`, 270, 160);
    [[390, 300, 0], [430, 200, 14], [40, 130, 8], [330, 140, 26]].forEach(([y, w, at], i) => {
      const h = Math.round(w * 0.6), frames = [[0, -w - 220, y], [at, -w - 220, y]];
      for (let j = 1; j <= 6; j++) frames.push([at + j * 11, -w - 220 + j * ((W + w + 440) / 6), y - (j % 2) * 30, j % 2 ? -5 : 5]);
      frames.push([100, W + 220, y]);
      act(S, heron, w, h, frames, { front: i < 3 });
    });
    sea(S, '#1a5a7a', 0.9, 52);
    big(S, ['VAMOS', 'INTER!'], '#ff8ac0', 500, 64);
    S.confetti(['#f7b5cd', '#fff', '#231f20'], 22);
  }
  function LA(S) {
    // A whole galaxy wheels up behind the card while shooting stars cross.
    const spin = S.kf('to{rotate:360deg}');
    let arms = '';
    for (let a = 0; a < 4; a++) for (let i = 1; i < 34; i++) { const t = i / 34, ang = a * Math.PI / 2 + t * 3.6, r = 16 + t * 280; arms += `<circle cx="${(300 + r * Math.cos(ang)).toFixed(0)}" cy="${(300 + r * Math.sin(ang)).toFixed(0)}" r="${(2 + (1 - t) * 9 + S.R(0, 3)).toFixed(1)}" fill="${['#ffe28a', '#8fb4ff', '#fff', '#c79bff'][a]}" opacity="${(1 - t * 0.55).toFixed(2)}"/>`; }
    S.add(`<div style="position:absolute;left:120px;top:110px;width:720px;height:720px;transform:scaleY(.4)"><div style="width:100%;height:100%;animation:${spin} 5s linear infinite">${svg(`<circle cx="300" cy="300" r="56" fill="#fff3c4"/>${arms}`, 600, 600)}</div></div>`);
    const tail = svg(`<path d="M0 30L150 22V38Z" fill="#fff" opacity=".55"/><path d="${shapes.sSpark}" fill="#ffe28a" transform="translate(128,2) scale(.094)"/>`, 190, 60);
    [[30, 4, 90], [110, 20, 60], [20, 38, 130], [90, 54, 40]].forEach(([y, at, drop]) => act(S, tail, 240, 76, [[0, -460, y], [at, -460, y], [at + 26, 1200, y + drop + 200, 12], [100, 1200, y + drop + 200, 12]]));
    volley(S, 12, { top: 30 });
    big(S, ['GOL', 'GOL', 'GOL!'], '#ffe28a', 40, 80);
    S.confetti(['#00245d', '#ffd200', '#fff'], 22);
  }
  function LAFC(S) {
    // Shoulder to shoulder with the 3252, and Olly the falcon taking flight.
    S.spots('#c7a36f', 2);
    cross(S, 'falcon', { y: 30, w: 200, count: 1, dur: 72, bob: 44 });
    drums(S);
    smoke(S, ['#c7a36f', '#111', '#f0d8a0']);
    chant(S, ['SHOULDER', 'TO', 'SHOULDER!'], { y: 500, size: 52, colors: ['#e8c474', '#fff', '#e8c474'] });
    S.confetti(['#c7a36f', '#111', '#fff'], 34);
  }
  function MIN(S) {
    // A loon calls across a northern lake under the moon.
    S.wash('#3a6a9a', 1.8);
    S.img('full-moon', 790, 30, 110);
    const loon = svg('<path d="M40 96Q70 60 140 66Q176 70 190 50Q186 14 218 12Q244 14 244 32L292 44L244 48Q232 50 232 66Q240 100 206 116Q120 140 40 96L6 86Z" fill="#14161c" stroke="#cfe8ff" stroke-width="5" stroke-linejoin="round"/><path d="M196 62q18 10 38 2M194 74q20 10 40 2" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="6 6"/><g fill="#fff"><circle cx="84" cy="88" r="5"/><circle cx="106" cy="82" r="5"/><circle cx="128" cy="86" r="5"/><circle cx="150" cy="84" r="5"/><circle cx="96" cy="104" r="5"/><circle cx="118" cy="100" r="5"/><circle cx="140" cy="104" r="5"/><circle cx="162" cy="100" r="5"/></g><circle cx="224" cy="28" r="6" fill="#ff3a3a"/>', 300, 140);
    act(S, loon, 300, 140, [[0, -640, 446], [6, -640, 446], [32, 200, 446], [40, 214, 440, -5], [50, 222, 448, 3], [60, 240, 442, -5], [70, 260, 446], [94, 1240, 446], [100, 1240, 446]]);
    const ring = S.kf('0%{transform:scale(.2);opacity:.9}100%{transform:scale(2.4);opacity:0}');
    for (let i = 0; i < 3; i++) S.svg(`<ellipse cx="480" cy="566" rx="150" ry="20" fill="none" stroke="#bfe8ff" stroke-width="5" style="transform-origin:480px 566px;animation:${ring} 1.8s ease-out ${(i * 0.6).toFixed(1)}s infinite"/>`);
    sea(S, '#14406a', 0.9, 52);
    big(S, ['COME', 'ON,', 'YOU', 'LOONS!'], '#9bcde4', 40, 54);
    S.confetti(['#9bcde4', '#fff', '#585958'], 20);
  }
  function NSH(S) {
    // Music City in gold: the guitars come out and the riff rolls.
    S.wash('#ece83a', 0.9);
    S.spots('#ece83a', 2.2);
    S.pulse('guitar', 90, 390, 190, 14, 0.46); S.pulse('guitar', 680, 390, 190, 14, 0.46, 0.23);
    S.rise('musical-note', 14, 26, 52);
    rear(S, svg(`<rect x="10" y="10" width="280" height="110" rx="16" fill="#1f1646" stroke="#ece83a" stroke-width="8"/>${text(150, 62, 34, '#fff', 'MUSIC CITY')}${text(150, 102, 34, '#ece83a', 'GOAL')}`, 300, 130), 350, 260, 113, { at: 8, top: 452 });
    big(S, ['EVERYBODY', 'N!'], '#f4f45a', 40, 74);
    S.confetti(['#ece83a', '#1f1646', '#fff'], 28);
  }
  function NE(S) {
    // One if by land, two if by sea: the lanterns in the Old North Church steeple, where the Revolution began.
    S.wash('#022166', 1.4);
    set(S, '<g transform="translate(0,140)"><path d="M410 600V420H550V600Z" fill="#8a3a2a" stroke="#f4eed8" stroke-width="5"/><path d="M400 420H560" stroke="#f4eed8" stroke-width="14"/><path d="M424 414V330H536V414Z" fill="#f4eed8"/><path d="M436 330L480 268L524 330Z" fill="#f4eed8"/><path d="M480 268V240" stroke="#e8c474" stroke-width="6"/><g fill="#141c30"><path d="M440 402V366Q456 342 472 366V402Z"/><path d="M488 402V366Q504 342 520 366V402Z"/></g></g>');
    [[456, 22], [504, 36]].forEach(([x, at]) => {
      const on = S.kf(`0%,${at}%{scale:0}${at + 4}%{scale:1.5}${at + 8}%,88%{scale:1}96%,100%{scale:0}`);
      S.add(`<div style="position:absolute;left:${x - 40}px;top:478px;width:80px;height:80px;animation:${on} ${LOOP}s ease-out infinite"><i style="display:block;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,#fff3c4 14%,#ffb020 30%,transparent 68%)"></i></div>`, true);
    });
    drums(S);
    big(S, ['ONE,', 'TWO,', 'REVS!'], '#ff5a6a', 40, 70);
    S.fireworks([[130, 150, '#ff5a6a', 1.4], [830, 150, '#fff', 2]]);
    S.confetti(['#022166', '#ce0e2d', '#fff'], 26);
  }
  function NYC(S) {
    // New York traffic: yellow cabs roll through and the city's pigeons take off.
    S.wash('#6cace4', 1.2);
    flock(S, '#8d98ad', '#c9d2e4', 14, { y: 20, spread: 180 });
    cross(S, 'taxi', { y: 420, w: 190, count: 3, gap: 12, dur: 48, bob: 4, tilt: 1 });
    set(S, '<path d="M0 578H960V600H0Z" fill="#2a2d33"/><path d="M0 589H960" stroke="#ffd23f" stroke-width="4" stroke-dasharray="36 26"/>', false);
    big(S, ['NYC!', 'NYC!'], '#9fd2ff', 40, 86);
    S.confetti(['#6cace4', '#fff', '#ffc52e'], 24);
  }
  function ORL(S) {
    // Purple smoke from The Wall, and the Lion roaring.
    S.wash('#60269e', 1.1);
    smoke(S, ['#8a4ad0', '#60269e', '#c79bff']);
    const roar = S.kf('0%{scale:.4;opacity:0}20%{opacity:.9}100%{scale:2.2;opacity:0}');
    for (let i = 0; i < 3; i++) S.svg(`<g fill="none" stroke="#f0d283" stroke-width="7" stroke-linecap="round" style="transform-origin:480px 480px;animation:${roar} 1.4s ease-out ${(i * 0.45).toFixed(2)}s infinite"><path d="M340 410Q300 480 340 550M620 410Q660 480 620 550"/></g>`);
    act(S, pic(S, 'lion', false), 240, 240, [[0, 360, 640], [8, 360, 640], [20, 360, 350, 0, 1.1], [28, 360, 362], [34, 360, 350, -6, 1.2], [40, 360, 350, 6, 1.2], [46, 360, 362], [60, 360, 350, -6, 1.2], [66, 360, 350, 6, 1.2], [72, 360, 362], [84, 360, 362], [95, 360, 640], [100, 360, 640]]);
    big(S, ['VAMOS', 'ORLANDO!'], '#c79bff', 40, 64);
    S.confetti(['#60269e', '#f0d283', '#fff'], 28);
  }
  function PHI(S) {
    // DOOP! The Union's goal song, and the snake from their "Join or Die" banner rattling up.
    S.wash('#b19b69', 1.1);
    const sway = S.kf('from{rotate:-7deg}to{rotate:7deg}');
    rear(S, `<div style="width:100%;height:100%;transform-origin:50% 100%;animation:${sway} .46s ease-in-out infinite alternate">${pic(S, 'snake', false)}</div>`, 360, 240, 240, { at: 8 });
    chant(S, ['DOOP!', 'DOOP!', 'DOOP!'], { y: 40, size: 78, colors: ['#e8d8a6', '#fff', '#6fd0ff'], at: 8, step: 11 });
    S.rise('musical-note', 12, 26, 46);
    drums(S);
    S.confetti(['#b19b69', '#2a8ac8', '#fff'], 26);
  }
  function POR(S) {
    // Timber Joey revs the chainsaw and cuts a round off the victory log.
    S.spots('#2c7a44', 2.4);
    const pine = (x, h) => `<path d="M${x} ${600 - h}L${x + h * 0.3} ${600 - h * 0.42}H${x + h * 0.14}L${x + h * 0.38} 600H${x - h * 0.38}L${x - h * 0.14} ${600 - h * 0.42}H${x - h * 0.3}Z" fill="#14502c"/>`;
    set(S, [[40, 170], [108, 120], [864, 130], [928, 180]].map(([x, h]) => pine(x, h)).join(''), false);
    set(S, '<path d="M250 600L290 556L330 600M500 600L540 556L580 600" stroke="#c9963f" stroke-width="12" fill="none"/><rect x="210" y="492" width="400" height="72" rx="10" fill="#7a4a22" stroke="#3d2410" stroke-width="5"/><path d="M230 510h90M360 540h140M400 508h90M250 546h60" stroke="#5a3418" stroke-width="5" stroke-linecap="round"/><ellipse cx="610" cy="528" rx="18" ry="36" fill="#e8c48a" stroke="#3d2410" stroke-width="5"/>');
    // The round that comes off the end.
    const fall = S.kf('0%,50%{translate:0 0;rotate:0deg}62%{translate:40px 30px;rotate:38deg}70%,92%{translate:66px 34px;rotate:90deg}96%,100%{translate:0 0;rotate:0deg}');
    S.svg('<g style="transform-origin:646px 528px"><path d="M624 492H646C672 492 672 564 646 564H624Z" fill="#7a4a22" stroke="#3d2410" stroke-width="5"/><ellipse cx="646" cy="528" rx="18" ry="36" fill="#e8c48a" stroke="#3d2410" stroke-width="5"/><ellipse cx="646" cy="528" rx="8" ry="18" fill="none" stroke="#a9763a" stroke-width="3"/></g>', 0, 0, W, H, `${fall} ${LOOP}s ease-in infinite`, true, 'transform-origin:646px 528px;');
    const buzz = S.kf('from{translate:-2px 0}to{translate:3px 1px}');
    const saw = svg('<path d="M112 70H320Q344 84 320 98H112Z" fill="#c9ced8" stroke="#fff" stroke-width="4"/><path d="M112 70H320Q344 84 320 98H112" fill="none" stroke="#5a6478" stroke-width="5" stroke-dasharray="7 9"/><path d="M18 48H112V112H30Q12 104 18 48Z" fill="#e8641a" stroke="#fff" stroke-width="5"/><path d="M40 48Q42 14 76 14T108 48" fill="none" stroke="#20242c" stroke-width="12"/><circle cx="60" cy="82" r="14" fill="#20242c"/>', 350, 126);
    act(S, `<div style="width:100%;height:100%;animation:${buzz} .06s linear infinite alternate"><div style="width:100%;height:100%;scale:-1 1">${saw}</div></div>`, 270, 97,
      [[0, 1220, 400], [8, 1220, 400], [20, 590, 410, -8], [28, 590, 410, -8], [50, 580, 500, -14], [58, 590, 410, -8], [80, 590, 410, -8], [92, 1220, 400], [100, 1220, 400]]);
    [30, 36, 42, 48].forEach((at) => burst(S, 624, 500, ['#e8c48a', '#c9963f', '#fff0c8'], at, 14, 190));
    big(S, ['TIMBER!'], '#5fe08a', 40, 100);
    S.confetti(['#2c5234', '#c99700', '#fff'], 22);
  }
  function RSL(S) {
    // Believe: claret and cobalt flags under the snowy Wasatch.
    range(S, '#3a4a80');
    banners(S, [[40, '#a32035'], [220, '#013a81'], [556, '#013a81'], [736, '#a32035']], 390, 'RSL');
    S.fireworks([[130, 130, '#ffc52e', 0], [830, 130, '#ff5a6a', 0.7], [480, 90, '#5f9cff', 1.4]]);
    volley(S, 18, { top: 60 });
    big(S, ['BELIEVE!'], '#ffc52e', 40, 90);
    S.fall('snowflake', 18, 12, 28, [2.4, 4], 360, true);
    S.confetti(['#a32035', '#013a81', '#daa900'], 28);
  }
  function RBNY(S) {
    // Two red bulls charge in from either end and meet with a crash.
    S.spots('#ba0c2f', 1.8);
    const run = (flip, a, b) => act(S, `<div style="width:100%;height:100%;filter:hue-rotate(-20deg) saturate(2)">${pic(S, 'ox', flip)}</div>`, 250, 250,
      [[0, a, 354], [10, a, 354], [22, (a + b) / 2, 330, flip ? 8 : -8], [34, b, 354], [37, b - (flip ? 40 : -40), 340, flip ? -10 : 10], [46, b, 354], [56, b - (flip ? 90 : -90), 354], [68, b, 354], [71, b - (flip ? 40 : -40), 340, flip ? -10 : 10], [80, b, 354], [96, a, 354], [100, a, 354]]);
    run(true, -540, 240); run(false, 1250, 470);
    burst(S, 480, 450, ['#ffc72c', '#fff', '#ff5a5a'], 35, 22, 260); burst(S, 480, 450, ['#ffc72c', '#fff', '#ff5a5a'], 69, 22, 260);
    big(S, ['RED', 'BULLS!'], '#ff4a5e', 40, 80);
    S.confetti(['#ba0c2f', '#fff', '#ffc72c'], 22);
  }
  function SD(S) {
    // A gray whale breaches off the San Diego coast at sunset.
    dusk(S, 'transparent 20%,#1c3a6a 46%,#c8607a 72%,#ffb03a 92%');
    far(S, '<circle cx="480" cy="470" r="120" fill="#ffd23f"/>');
    act(S, pic(S, 'spouting-whale', false), 250, 250, [[0, 190, 660, 30], [10, 190, 660, 30], [28, 300, 360, 12], [38, 355, 330, 0], [50, 420, 360, -14], [68, 540, 660, -40], [100, 540, 660, -40]], { ease: 'ease-in-out' });
    burst(S, 320, 540, ['#bff6ff', '#fff', '#2aa6d8'], 14, 22, 220);
    burst(S, 660, 540, ['#bff6ff', '#fff', '#2aa6d8'], 58, 26, 240);
    sea(S, '#12607a', 0.96, 90);
    big(S, ['VAMOS', 'SAN', 'DIEGO!'], '#ffb52e', 40, 60);
    S.confetti(['#697a7c', '#f89e1a', '#fff'], 22);
  }
  function SJ(S) {
    // Quakes! The ground jumps and cracks under the supporters.
    S.wash('#003da6', 1);
    const shake = S.kf('0%,6%{translate:0 0}8%{translate:-16px 10px}11%{translate:14px -8px}14%{translate:-12px 7px}17%{translate:10px -5px}20%{translate:-7px 4px}23%,40%{translate:0 0}43%{translate:-14px 8px}46%{translate:12px -7px}49%{translate:-9px 5px}53%,100%{translate:0 0}');
    const split = S.kf('0%,6%{clip-path:inset(0 100% 0 0)}30%,92%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 0);opacity:0}');
    S.svg('<path d="M-40 500H1000V640H-40Z" fill="#3a2a22"/><path d="M-40 500H1000" stroke="#3faa54" stroke-width="12"/>', 0, 0, W, H, `${shake} ${LOOP}s linear infinite`, true);
    const fissure = 'M-20 556L90 520L150 590L260 530L330 600L420 510L470 566L530 516L600 592L690 530L770 598L860 524L980 560';
    S.svg(`<path d="${fissure}" fill="none" stroke="#ffb020" stroke-width="40" stroke-linejoin="round"/><path d="${fissure}" fill="none" stroke="#0a0503" stroke-width="18" stroke-linejoin="round"/><path d="M420 510L388 600M530 516L566 600M260 530L290 502M690 530L666 504" fill="none" stroke="#0a0503" stroke-width="8"/>`, 0, 0, W, H, `${split} ${LOOP}s ease-out infinite`, true);
    // Rocks thrown up by each jolt.
    for (let i = 0; i < 12; i++) {
      const w = Math.round(S.R(24, 54)), x = Math.round(S.R(20, 900)), at = 8 + (i % 4) * 16;
      act(S, svg('<path d="M14 40L30 12L66 6L92 34L80 78L36 88Z" fill="#8a6a4a" stroke="#e8c48a" stroke-width="6" stroke-linejoin="round"/>', 100, 100), w, w, [[0, x, 660], [at, x, 660], [at + 9, x + S.R(-50, 50), S.R(390, 470), 200], [at + 18, x + S.R(-80, 80), 660, 400], [100, x, 660, 400]]);
    }
    const jolt = S.kf('from{translate:0 0;rotate:-14deg}to{translate:0 -70px;rotate:14deg}');
    [[120, 448], [300, 436], [620, 436], [790, 448]].forEach(([x, y], i) => S.add(`<img alt="" src="${S.src('soccer-ball')}" style="position:absolute;left:${x}px;top:${y}px;width:60px;height:60px;animation:${jolt} .3s ease-out ${(i * 0.07).toFixed(2)}s infinite alternate">`, true));
    [8, 24, 43, 60].forEach((at, i) => burst(S, 140 + i * 230, 550, ['#8a6a4a', '#c9a070', '#5a4030'], at, 14, 200));
    big(S, ['NEVER', 'SAY', 'DIE!'], '#8fb4ff', 40, 70);
    S.confetti(['#003da6', '#fff', '#111'], 22);
  }
  function SEA(S) {
    // Scarves held high and the Sounders call-and-response, with the band's trumpets.
    S.spots('#5cd83a', 2);
    const sway = S.kf('from{rotate:-7deg}to{rotate:7deg}');
    const scarf = (c1, c2, t) => svg(`<path d="M8 20H232V66H8Z" fill="${c1}" stroke="#fff" stroke-width="4"/><path d="M40 20V66M200 20V66" stroke="${c2}" stroke-width="12"/><path d="M8 26H-6M8 40H-6M8 54H-6M232 26H246M232 40H246M232 54H246" stroke="${c1}" stroke-width="5"/>${text(120, 53, 24, c2, t)}<path d="M26 58L44 170M214 58L196 170" stroke="#0a3a2a" stroke-width="22" stroke-linecap="round"/><circle cx="26" cy="58" r="15" fill="#e8b48a"/><circle cx="214" cy="58" r="15" fill="#e8b48a"/>`, 240, 170);
    [[10, 414, '#2dc84d', '#0033a0', 'SOUNDERS'], [250, 458, '#0033a0', '#6fe06a', 'SEATTLE'], [490, 458, '#2dc84d', '#0033a0', 'SOUNDERS'], [720, 414, '#0033a0', '#6fe06a', 'SEATTLE']].forEach(([x, y, a, b, t], i) => rear(S, `<div style="width:100%;height:100%;transform-origin:50% 100%;animation:${sway} .6s ease-in-out infinite alternate">${scarf(a, b, t)}</div>`, x, 230, 163, { at: 6 + i * 3, top: y }));
    S.pulse('trumpet', 40, 40, 100, 14, 0.5); S.pulse('trumpet', 820, 40, 100, 14, 0.5, 0.25);
    chant(S, ['SEATTLE!'], { y: 14, size: 64, colors: ['#6fe06a'] });
    chant(S, ['SOUNDERS!'], { y: 80, size: 48, colors: ['#fff'], at: 30 });
    S.confetti(['#5cd83a', '#0033a0', '#fff'], 26);
  }
  function SKC(S) {
    // The Cauldron boils over behind the goal.
    S.wash('#a7c6ed', 1.2);
    const bubble = S.kf('0%{translate:0 0;scale:.3;opacity:0}20%{opacity:.95}100%{translate:0 -190px;scale:1.2;opacity:0}');
    set(S, '<path d="M370 600L386 566M590 600L574 566" stroke="#8d98ad" stroke-width="18" stroke-linecap="round"/><path d="M340 460Q330 590 480 590T620 460Z" fill="#20242c" stroke="#c9ced8" stroke-width="6"/><ellipse cx="480" cy="460" rx="146" ry="26" fill="#6fc4ff" stroke="#c9ced8" stroke-width="10"/>' + text(480, 540, 40, '#a7c6ed', 'SKC'));
    for (let i = 0; i < 22; i++) { const w = Math.round(S.R(22, 58)); S.add(`<i style="position:absolute;left:${Math.round(S.R(350, 560))}px;top:${Math.round(S.R(420, 440))}px;width:${w}px;height:${w}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 8%,#8fd8ff 40%,#3a8ad0);animation:${bubble} ${S.R(1, 2).toFixed(2)}s ease-out ${S.R(0, 1.6).toFixed(2)}s infinite"></i>`, true); }
    drums(S);
    smoke(S, ['#a7c6ed', '#0a2240', '#fff']);
    big(S, ['I', 'BELIEVE!'], '#a7d8ff', 40, 84);
    S.confetti(['#91b0d5', '#002f65', '#fff'], 24);
  }
  function STL(S) {
    // St. Louis's two rivers meet, and CITY's red flags wave on the banks.
    S.wash('#ec1458', 1.1);
    set(S, '<path d="M210 600V0" fill="none"/><path d="M180 600Q300 520 440 540L480 560L520 540Q660 520 780 600Z" fill="#1d86c8"/><path d="M230 596Q330 540 440 556T480 584T520 556T730 596" fill="none" stroke="#d6f2ff" stroke-width="6"/>');
    banners(S, [[20, '#ec1458'], [200, '#001544'], [576, '#001544'], [756, '#ec1458']], 390, 'CITY');
    volley(S, 14, { top: 40 });
    S.fireworks([[120, 140, '#ff5a8a', 0.2], [840, 140, '#ffd23f', 1]]);
    big(S, ['ALL', 'FOR', 'CITY!'], '#ff5a8a', 40, 76);
    S.confetti(['#ec1458', '#001544', '#fff'], 30);
  }
  function TOR(S) {
    // Red streamers rain out of the south end.
    S.wash('#aa182c', 1.1);
    const fall = S.kf('from{translate:0 -660px}to{translate:0 660px}');
    const curl = S.kf('from{scale:1 1}to{scale:-1 1}');
    for (let i = 0; i < 30; i++) {
      const c = ['#e8192c', '#fff', '#c9ced8', '#e8192c'][i % 4];
      S.add(`<div style="position:absolute;left:${Math.round(S.R(0, 930))}px;top:${Math.round(S.R(0, 500))}px;width:34px;height:150px;animation:${fall} ${S.R(1.8, 3).toFixed(2)}s linear -${S.R(0, 3).toFixed(2)}s infinite"><div style="width:100%;height:100%;animation:${curl} ${S.R(0.4, 0.8).toFixed(2)}s ease-in-out infinite alternate">${svg(`<path d="M17 0C40 25 -6 45 17 70S40 120 17 148" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`, 34, 150)}</div></div>`, i % 3 === 0);
    }
    banners(S, [[40, '#aa182c'], [736, '#aa182c']], 390, 'TFC');
    drums(S, 455);
    big(S, ['COME', 'ON,', 'YOU', 'REDS!'], '#ff5a6a', 40, 62);
    S.confetti(['#aa182c', '#fff', '#a2a9ad'], 24);
  }
  function VAN(S) {
    // A floatplane lifts off Coal Harbour over the whitecaps.
    S.wash('#9fd8ff', 1.6);
    const plane = svg('<path d="M20 50L44 20H70L84 58H220Q262 62 268 84Q250 104 200 104H80Q40 96 20 50Z" fill="#fff" stroke="#12284c" stroke-width="5" stroke-linejoin="round"/><path d="M110 58L150 26H196L176 58Z" fill="#9fd8ff" stroke="#12284c" stroke-width="5"/><path d="M186 68H232" stroke="#12284c" stroke-width="13"/><path d="M120 104L108 132M190 104L200 132" stroke="#8d98ad" stroke-width="7"/><path d="M68 130H244Q262 134 250 148H84Z" fill="#c9ced8" stroke="#12284c" stroke-width="4"/><path d="M80 82H250" stroke="#12284c" stroke-width="6"/><ellipse cx="272" cy="80" rx="6" ry="42" fill="#c9ced8" opacity=".75"/>', 290, 156);
    act(S, plane, 290, 156, [[0, -640, 448], [8, -640, 448], [30, 150, 448], [46, 380, 420, -9], [62, 560, 260, -16], [84, 1000, -40, -20], [100, 1500, -300, -20]]);
    sea(S, '#1a6a9a', 0.95, 62);
    const cap = S.kf('from{translate:0 0;opacity:.4}to{translate:14px -12px;opacity:1}');
    for (let i = 0; i < 9; i++) S.add(`<svg width="90" height="34" viewBox="0 0 90 34" style="position:absolute;left:${i * 110 - 10}px;top:${Math.round(S.R(540, 568))}px;animation:${cap} ${S.R(0.6, 1).toFixed(2)}s ease-in-out infinite alternate"><path d="M4 30Q30 -6 56 8Q76 16 86 30Q62 18 50 30Q34 16 4 30Z" fill="#fff"/></svg>`, true);
    volley(S, 34, { from: -90, to: 560, top: 70, size: 56 });
    big(S, ['WHITECAPS!'], '#bfe8ff', 40, 82);
    S.confetti(['#fff', '#9fd8ff', '#12284c'], 24);
  }

  const T = (id, key, glow, eyebrow, icon, draw) => ['mls', id, key, glow, eyebrow, icon, draw];
  // Austin: the Capitol's dome, the Frost Bank Tower's pointed crown and the Congress Avenue skyline.
  const AUS = ['#1c1026', '#ffd98a', (S) => fill(S, 535, 570) + box(120, 510, 170) + box(174, 470, 62) + shape('M178 470Q205 404 232 470Z') + line('M205 436V398', '#e8c474', 4) + dot(205, 394, 5, '#e8c474')
    + box(300, 420, 56) + shape('M300 420L328 372L356 420Z') + K.boxes([[370, 466, 40], [640, 440, 46], [696, 392, 40], [748, 470, 52], [820, 430, 34]]) + line('M716 392V360', '#c9ced8', 3), true];
  // San Jose: City Hall's glass dome and tower, with the Diablo Range behind.
  const SJC = ['#10182c', '#bfe3ff', (S) => shape('M0 600V520Q120 470 240 520Q380 460 500 515Q660 455 780 510Q870 480 960 515V600Z') + fill(S, 540, 572) + '<path d="M180 600V556Q220 490 260 556V600Z" fill="#2a5a8a" stroke="#bfe3ff" stroke-width="3"/>'
    + K.boxes([[280, 430, 48], [640, 464, 44], [700, 438, 36], [760, 478, 60]]) + K.palms([[70, 170], [870, 150], [930, 210]]), true];
  K.add({
    towns: Object.fromEntries(Object.entries({
      sATL: 'ATL', sATX: AUS, sMTL: 'MTL', sCLT: 'CLT', sCHI: 'CHI', sCOL: 'COL', CREW: 'CBJ', sDC: 'DC', sCIN: towns.CIN, sDAL: 'DAL', sHOU: 'HOU', sMIA: 'MIA', sLA: 'LAK', sLAFC: 'LAK', sMIN: 'MPLS',
      sNSH: 'NSH', sNE: 'BOS', sNYC: 'NYR', sORL: 'ORL', sPHI: 'PHI', sPOR: 'PDX', sRSL: 'UTA', sRBNY: 'NJD', sSD: SAND(), sSJ: SJC, sSEA: 'SEAT', sSKC: 'KC', sSTL: 'STL', sTOR: 'TOR', sVAN: 'VAN',
    }).map(([k, t]) => [k, towns[t] || t])),
    shapes, motifs,
    big: ['sStar6', 'sStar', 'sSunburst', 'sGear', 'sQuake', 'sArch', 'sWave', 'sRail'],
    teams: [
      T('18418', 'sATL', '#9d2235', 'Drive the Golden Spike', 'soccer-ball', ATL), T('20906', 'sATX', '#00802e', 'The bats are out', 'bat', ATX), T('9720', 'sMTL', '#003da6', 'Allez, allez!', 'soccer-ball', MTL),
      T('21300', 'sCLT', '#0085ca', 'For the Crown', 'crown', CLT), T('182', 'sCHI', '#c8102e', 'Sound the sirens', 'fire-engine', CHI), T('184', 'sCOL', '#8a2432', 'Ride the Rapids', 'soccer-ball', COL),
      T('193', 'sDC', '#d61018', 'La Barra is bouncing', 'eagle', DC), T('18267', 'sCIN', '#fe5000', 'The Bailey erupts', 'soccer-ball', CIN), T('185', 'sDAL', '#c6093b', 'Dallas till I die', 'ox', DAL),
      T('6077', 'sHOU', '#ff6b00', 'Fire up the Dynamo', 'high-voltage', HOU), T('20232', 'sMIA', '#c4487a', 'The Herons fly', 'flamingo', MIA), T('187', 'sLA', '#1d3a8a', 'Out of this Galaxy', 'glowing-star', LA),
      T('18966', 'sLAFC', '#c7a36f', 'Shoulder to shoulder', 'falcon', LAFC), T('17362', 'sMIN', '#3a6a9a', 'Hear the loon', 'soccer-ball', MIN), T('18986', 'sNSH', '#b8a800', 'Turn up the riff', 'guitar', NSH),
      T('189', 'sNE', '#022166', 'Two if by sea', 'soccer-ball', NE), T('17606', 'sNYC', '#3a7ab8', 'New York is blue', 'taxi', NYC), T('12011', 'sORL', '#60269e', 'The Lions roar', 'lion', ORL),
      T('10739', 'sPHI', '#8a7442', 'DOOP!', 'snake', PHI), T('9723', 'sPOR', '#2c7a44', 'Saw off a slab', 'evergreen-tree', POR), T('4771', 'sRSL', '#a32035', 'Believe', 'soccer-ball', RSL),
      T('190', 'sRBNY', '#ba0c2f', 'The Bulls collide', 'ox', RBNY), T('22529', 'sSD', '#c86a20', 'Making waves', 'spouting-whale', SD), T('191', 'sSJ', '#003da6', 'Feel the quake', 'soccer-ball', SJ),
      T('9726', 'sSEA', '#2a8a2a', 'Scarves up', 'trumpet', SEA), T('186', 'sSKC', '#3a6ab8', 'The Cauldron boils', 'soccer-ball', SKC), T('21812', 'sSTL', '#ec1458', 'St. Louis stands up', 'soccer-ball', STL),
      T('7318', 'sTOR', '#aa182c', 'Streamers from the south end', 'soccer-ball', TOR), T('9727', 'sVAN', '#2a6a9a', 'Take off', 'small-airplane', VAN),
    ],
  });
  /** San Diego's skyline: the Coronado Bridge, the obelisk-topped One America Plaza and palms. */
  function SAND() {
    return ['#1c1230', '#ffd98a', (S) => fill(S, 535, 570) + shape('M300 600V430L322 404L344 430V600Z') + line('M322 404V370', '#c9ced8', 3) + box(356, 452, 46) + box(410, 480, 40)
      + line('M560 560Q720 470 960 520M600 544V600M680 512V600M760 498V600M840 500V600M920 514V600', '#3f8fd8', 8) + K.palms([[60, 190], [128, 140], [500, 110]]), true];
  }
})(window.HP);
