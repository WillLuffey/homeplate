/* HomePlate: the NBA teams' celebrations, shown for a followed team's win or late lead (baskets aren't celebrated).
   Each has its home town, a neon drawing and a scene built on something its fans actually do or say. Art is drawn here
   or in img/fx/: no team logos. */
(function (HP) {
  'use strict';
  const K = HP.fxKit;
  const { W, H, LOOP, act, pic, svg, cross, rear, chant, burst, text, towns, far, range } = K;

  const shapes = {
    clover: 'M300 290C210 190 150 40 240 40Q300 40 300 100Q300 40 360 40C450 40 390 190 300 290ZM310 300C400 210 550 150 550 240Q550 300 490 300Q550 300 550 360C550 450 400 390 310 300ZM290 300C200 210 50 150 50 240Q50 300 110 300Q50 300 50 360C50 450 200 390 290 300ZM300 310Q300 450 370 560',
    bridge: 'M20 440H580M110 440V120M490 440V120M20 360Q60 340 110 120Q300 520 490 120Q540 340 580 360M80 530Q300 470 520 530M200 440V330M300 440V390M400 440V330',
    honeycomb: 'M200 60l100 57v115l-100 57l-100-57v-115ZM400 60l100 57v115l-100 57l-100-57v-115ZM300 289l100 57v115l-100 57l-100-57v-115Z',
    piston: 'M170 60H430V250H170ZM170 115H430M170 170H430M265 250V410M335 250V410M300 400a75 75 0 1 0 1 0M300 455a20 20 0 1 0 1 0',
    orbit: 'M300 170a130 130 0 1 0 1 0M60 420C10 370 140 240 340 160S590 120 560 200S420 370 240 430S90 450 60 420Z',
    milk: 'M245 40H355V95H340V170C340 225 420 250 420 340V530Q420 565 385 565H215Q180 565 180 530V340C180 250 260 225 260 170V95H245ZM180 365Q240 335 300 365T420 365',
    antlers: 'M300 520Q240 440 240 350Q100 330 80 40M240 350Q150 260 190 130M180 300Q70 270 40 170M300 520Q360 440 360 350Q500 330 520 40M360 350Q450 260 410 130M420 300Q530 270 560 170',
    sunburst: 'M300 150a150 150 0 1 0 1 0M300 20V100M300 500V580M20 300H100M500 300H580M100 100L160 160M440 440L500 500M500 100L440 160M160 440L100 500',
    spur: 'M300 40L340 220L480 120L390 270L560 300L390 330L480 480L340 380L300 560L260 380L120 480L210 330L40 300L210 270L120 120L260 220ZM300 250a50 50 0 1 0 1 0',
    pinwheel: 'M300 300Q320 100 500 60Q460 220 300 300Q500 320 540 500Q380 460 300 300Q280 500 100 540Q140 380 300 300Q100 280 60 100Q220 140 300 300Z',
    rose: 'M300 190C280 180 280 150 305 148C340 148 352 190 322 210C285 232 238 205 245 165C255 115 330 95 375 125C420 160 405 235 350 262C280 295 190 255 185 175M185 175C150 240 185 330 300 340C415 330 450 240 415 170M185 175Q170 95 235 80Q265 40 320 65Q390 45 405 100Q445 120 415 170M300 340Q320 450 290 580M305 450Q380 370 500 390Q450 490 305 450M300 510Q220 430 110 455Q170 545 300 510',
    cards: 'M210 80H390V440H210ZM190 130L60 175L170 500L280 462M410 130L540 175L430 500L320 462M300 170C262 225 232 245 232 282C232 325 284 330 296 298L272 368H328L304 298C316 330 368 325 368 282C368 245 338 225 300 170Z',
    wizardhat: 'M350 20Q330 200 450 450H150Q230 250 350 20ZM60 450H540Q520 530 300 530T60 450ZM290 210l18 45 48 4-36 31 11 47-41-25-41 25 11-47-36-31 48-4Z',
  };
  const motifs = {
    bATL: ['wings', '#ff4256'], bBOS: ['clover', '#3fe07a'], bBKN: ['bridge', '#e9eef5'], bCHA: ['honeycomb', '#2fe0e0'], bCHI: ['horns', '#ff3a4f'], bCLE: ['sword', '#ffc52e'], bDAL: ['wings', '#ff5a5a'],
    bDEN: ['pickaxe', '#ffd23f'], bDET: ['piston', '#ff4a5e'], bGS: ['bridge', '#ffd23f'], bHOU: ['orbit', '#ff4a5e'], bIND: ['milk', '#e9f4ff'], bLAC: ['anchor', '#5fc4ff'], bLAL: ['star', '#ffd23f'],
    bMEM: ['claws3', '#8fc4ff'], bMIA: ['flame', '#ff5a3d'], bMIL: ['antlers', '#eee1c6'], bMIN: ['wolf', '#8fe07a'], bNO: ['fleur', '#f0d080'], bNY: ['empire', '#ff9a3d'], bOKC: ['bolt', '#5fc4ff'],
    bORL: ['cards', '#8fc4ff'], bPHI: ['bell', '#ff4a5e'], bPHX: ['sunburst', '#ff8a2e'], bPOR: ['rose', '#ff4a4a'], bSAC: ['crown', '#c79bff'], bSA: ['spur', '#e9eef5'], bTOR: ['claws3', '#ff3a5e'],
    bUTAH: ['note', '#c79bff'], bWSH: ['wizardhat', '#8fb4ff'],
  };
  shapes.sunburstLite = 'M300 0V60M300 540V600M0 300H60M540 300H600M90 90L140 140M460 460L510 510M510 90L460 140M140 460L90 510';
  shapes.star = 'M300 30L364 222L566 224L404 345L464 538L300 422L136 538L196 345L34 224L236 222Z';

  const big = (S, t, color, y, size = 64) => chant(S, t, { y, size, colors: [color, '#fff'] });
  const sunset = (S, stops) => S.sky.push(`<div style="position:absolute;inset:0;background:linear-gradient(to bottom,${stops})"></div>`);
  /** A hoop in the middle of the floor, with shot after shot dropping through its net. */
  const hoop = (S, at, colors, shot) => {
    const swish = S.kf(at.map((a) => `${a + 9}%{scale:1 1}${a + 12}%{scale:.9 1.18}${a + 16}%{scale:1 1}`).join('') + '0%,100%{scale:1 1}');
    S.svg('<path d="M480 600V458" stroke="#8d98ad" stroke-width="14"/><rect x="400" y="368" width="160" height="104" rx="6" fill="#0b1220" fill-opacity=".6" stroke="#e9eef5" stroke-width="6"/><rect x="452" y="420" width="56" height="42" fill="none" stroke="#e9eef5" stroke-width="4"/>', 0, 0, W, H, '', true);
    S.svg(`<g style="transform-origin:480px 470px;animation:${swish} ${LOOP}s linear infinite"><path d="M436 472L452 538H508L524 472M436 472L492 538M462 472L508 530M500 472L456 536M524 472L468 538M448 514H512" fill="none" stroke="#fff" stroke-width="3"/></g><ellipse cx="480" cy="470" rx="48" ry="11" fill="none" stroke="#ff6a1f" stroke-width="9"/>`, 0, 0, W, H, '', true);
    at.forEach((a, i) => {
      burst(S, 480, 525, colors, a + 11, 10, 150);
      if (shot) { shot(a, i); return; }
      const from = i % 2 ? 1180 : -300, ball = pic(S, 'basketball', false);
      act(S, ball, 66, 66, [[0, from, 500], [a, from, 500], [a + 3, (from + 447 * 2) / 3, 370, 200], [a + 6, 447 + (i % 2 ? 90 : -90), 372, 340], [a + 9, 447, 443, 480], [a + 13, 447, 528, 560], [a + 18, 447 + (i % 2 ? -30 : 30), 660, 700], [100, 447, 660, 700]]);
    });
  };
  /** A hardwood floor along the bottom. */
  const parquet = (S) => {
    let tiles = '';
    for (let x = 0; x < 960; x += 40) for (let y = 0; y < 2; y++) tiles += `<rect x="${x}" y="${540 + y * 30}" width="40" height="30" fill="${(x / 40 + y) % 2 ? '#b8813f' : '#d39a52'}"/><path d="${(x / 40 + y) % 2 ? `M${x + 10} ${540 + y * 30}v30M${x + 20} ${540 + y * 30}v30M${x + 30} ${540 + y * 30}v30` : `M${x} ${550 + y * 30}h40M${x} ${560 + y * 30}h40`}" stroke="#7a4f22" stroke-width="1.5"/>`;
    S.svg(`${tiles}<path d="M0 540H960" stroke="#fff" stroke-width="5"/>`, 0, 0, W, H, '', true);
  };

  /* ---------------- the scenes ---------------- */
  function ATL(S) {
    // True to Atlanta: hawks over the skyline and the drumline in the stands.
    S.spots('#c8102e', 2);
    cross(S, 'hawk', { y: 60, w: 210, count: 1, dur: 68, bob: 44 });
    cross(S, 'hawk', { y: 200, w: 120, count: 3, gap: 9, start: 18, right: false, bob: 26 });
    S.pulse('drum', 10, 420, 150, 10, 0.5); S.pulse('drum', 800, 420, 150, 10, 0.5, 0.25);
    big(S, ['TRUE', 'TO', 'ATLANTA'], '#fdb927', 505, 52);
    S.confetti(['#c8102e', '#fdb927', '#fff'], 24);
  }
  /** A hand in a suit sleeve holding a lit cigar, tip up and to the right. */
  const cigarHand = [
    '<path d="M6 230L62 128L142 158L116 230Z" fill="#2c3340" stroke="#c9ced8" stroke-width="4" stroke-linejoin="round"/>',
    '<path d="M62 128L142 158L150 138L72 108Z" fill="#f4f6fa" stroke="#8d98ad" stroke-width="3"/><circle cx="128" cy="166" r="6" fill="#e8b84a"/>',
    // the cigar: wrapper, a band with a shamrock, and ash at the lit end
    '<path d="M74 122L346 46" stroke="#4a2a12" stroke-width="44" stroke-linecap="round"/><path d="M74 122L346 46" stroke="#8a5428" stroke-width="36" stroke-linecap="round"/>',
    '<path d="M96 106L330 41M160 106l22 -26M232 86l22 -26" stroke="#a96c36" stroke-width="5" stroke-linecap="round"/>',
    '<path d="M186 90L224 79" stroke="#e8b84a" stroke-width="42"/><path d="M188 90L222 80" stroke="#008348" stroke-width="28"/><g fill="#fff"><circle cx="205" cy="79" r="6"/><circle cx="198" cy="88" r="6"/><circle cx="212" cy="86" r="6"/></g>',
    '<path d="M346 46L372 39" stroke="#c9ced8" stroke-width="36" stroke-linecap="round"/><path d="M344 30l6 33" stroke="#ff6a1f" stroke-width="6" stroke-linecap="round"/>',
    // fingers curled over it
    '<path d="M76 108Q84 76 118 80L160 92Q176 100 166 114L140 112L164 124Q172 140 154 144L126 138L146 150Q148 166 128 164L84 148Q68 134 76 108Z" fill="#e8b48a" stroke="#8a5a3a" stroke-width="3" stroke-linejoin="round"/>',
  ].join('');
  function BOS(S) {
    // Red Auerbach's victory cigar: once he lit up, the game was won. Its smoke rises in shamrocks.
    parquet(S);
    rear(S, svg(cigarHand, 420, 230), 388, 420, 230, { at: 4, top: 380 });
    const glow = S.kf('from{scale:.8;opacity:.7}to{scale:1.3;opacity:1}');
    const lit = S.kf('0%,15%{opacity:0}18%,78%{opacity:1}81%,100%{opacity:0}');
    S.add(`<div style="position:absolute;left:734px;top:392px;width:56px;height:56px;animation:${lit} ${LOOP}s linear infinite"><i style="display:block;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,#fff3c4 8%,#ffb020 30%,#ff5a1f 50%,transparent 72%);animation:${glow} .35s ease-in-out infinite alternate"></i></div>`, true);
    const leaf = 'M50 46C28 40 14 26 22 14C30 2 46 8 50 20C54 8 70 2 78 14C86 26 72 40 50 46Z';
    const smoke = svg(`<g fill="#dff5e6" fill-opacity=".6" stroke="#3fe07a" stroke-width="3"><path d="${leaf}"/><path d="${leaf}" transform="rotate(120 50 48)"/><path d="${leaf}" transform="rotate(240 50 48)"/></g><path d="M52 52Q54 76 68 90" fill="none" stroke="#dff5e6" stroke-width="7" stroke-linecap="round"/>`, 100, 100);
    // Up the right of the card, then away across the top of it.
    [[20, 40], [31, 250], [42, 460], [53, 670]].forEach(([at, end]) => act(S, smoke, 110, 110,
      [[0, 705, 370, 0, 0], [at, 705, 370, 0, 0], [at + 1, 710, 360, 0, 0.2], [at + 11, 815, 240, 14, 0.65], [at + 21, 800, 70, -10, 0.9], [at + 45, end, 4, 8, 1], [99, end - 16, -6, -6, 1], [100, 705, 370, 0, 0]]));
    ["IT'S", 'OVER!'].forEach((word, i) => {
      const at = 24 + i * 8;
      const pop = S.kf(`0%,${at}%{scale:0}${at + 5}%{scale:1.35}${at + 9}%,90%{scale:1}97%,100%{scale:0}`);
      S.add(`<b style="position:absolute;left:40px;top:${412 + i * 76}px;width:330px;text-align:center;font-size:${66 + i * 14}px;line-height:1;font-style:italic;color:${i ? '#3fe07a' : '#fff'};text-shadow:0 0 12px #000,0 4px 0 rgba(0,0,0,.6);animation:${pop} ${LOOP}s ease-out infinite">${word}</b>`, true);
    });
    S.confetti(['#008348', '#fff', '#ba9653'], 18);
  }

  function BKN(S) {
    // A subway train rattles across the bridge and Brooklyn answers.
    S.spots('#e9eef5', 2.4);
    const car = (x) => `<rect x="${x}" y="20" width="220" height="92" rx="12" fill="#c9ced8" stroke="#fff" stroke-width="4"/>${[22, 72, 122, 172].map((d) => `<rect x="${x + d}" y="40" width="32" height="30" rx="4" fill="#ffe28a"/>`).join('')}<path d="M${x} 90H${x + 220}" stroke="#111" stroke-width="8"/><circle cx="${x + 40}" cy="118" r="12" fill="#20242c"/><circle cx="${x + 180}" cy="118" r="12" fill="#20242c"/>`;
    S.svg('<path d="M0 494H960" stroke="#8d98ad" stroke-width="7"/>' + Array.from({ length: 25 }, (_, i) => `<path d="M${i * 40} 494l20 36l20 -36" fill="none" stroke="#5a6478" stroke-width="4"/>`).join(''), 0, 0, W, H, '', true);
    act(S, svg(car(0) + car(230) + car(460), 680, 132), 680, 132, [[0, -940, 364], [8, -940, 364], [78, 1220, 364], [100, 1220, 364]]);
    big(S, ['BROOK', 'LYN!'], '#fff', 40, 90);
    S.confetti(['#fff', '#8d98ad', '#111'], 26);
  }
  function CHA(S) {
    // Buzz City: the hive empties onto the court.
    S.wash('#00b8c8', 1.3);
    for (let i = 0; i < 16; i++) {
      const w = Math.round(S.R(46, 96)), y = S.R(30, 440), right = i % 2 === 0, at = S.R(2, 30), from = right ? -w - 240 : 1200, to = right ? 1200 : -w - 240, frames = [[0, from, y], [at, from, y]];
      for (let j = 1; j <= 10; j++) frames.push([at + j * 6, from + ((to - from) * j) / 10, y + (j % 2 ? -1 : 1) * S.R(20, 70), j % 2 ? -14 : 14]);
      frames.push([100, to, y]);
      act(S, pic(S, 'honeybee', right), w, w, frames);
    }
    big(S, ['BUZZ', 'CITY!'], '#2fe0e0', 505, 80);
    S.confetti(['#1d1060', '#00a8c0', '#fff'], 26);
  }
  function CHI(S) {
    // The dark, the spotlights and the roll of the intro, then the bulls run.
    const sweep = S.kf('from{rotate:-34deg}to{rotate:34deg}');
    [60, 250, 480, 710, 900].forEach((x, i) => S.add(`<div style="position:absolute;left:${x - 55}px;top:-40px;width:110px;height:700px;transform-origin:50% 0;background:linear-gradient(to bottom,${i % 2 ? '#fff' : '#ff3a4f'},transparent);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%);opacity:.45;animation:${sweep} ${(1.2 + i * 0.2).toFixed(1)}s ease-in-out ${(-i * 0.4).toFixed(1)}s infinite alternate"></div>`));
    cross(S, 'ox', { y: 400, w: 200, count: 3, gap: 12, dur: 52, bob: 22 });
    for (let i = 0; i < 5; i++) burst(S, 90 + i * 190, 590, ['#d8c2a0', '#ff6a6a'], 18 + i * 9, 9, 110);
    big(S, ['AND', 'NOW...'], '#ff5a6a', 40, 66);
    S.confetti(['#ce1141', '#fff', '#111'], 22);
  }
  function CLE(S) {
    // All for one: the Cavaliers' swords cross over The Land.
    S.wash('#860038', 1.4);
    const sword = svg('<path d="M20 4L32 24V150H8V24Z" fill="#dfe6f2" stroke="#fff" stroke-width="2"/><path d="M20 24V146" stroke="#8d98ad" stroke-width="2"/><path d="M-18 150Q20 168 58 150L54 162Q20 178 -14 162Z" fill="#ffc52e"/><rect x="12" y="166" width="16" height="44" fill="#ffc52e"/><circle cx="20" cy="216" r="11" fill="#ffc52e"/>', 40, 230);
    [[-360, 418, 40], [1280, 502, -40]].forEach(([from, x, turn]) => act(S, sword, 42, 240, [[0, from, 700, turn], [6, from, 700, turn], [24, x, 362, turn], [28, x + (turn > 0 ? -22 : 22), 374, turn - turn / 6], [34, x, 362, turn], [84, x, 362, turn], [96, from, 700, turn], [100, from, 700, turn]], { ease: 'ease-in-out' }));
    burst(S, 480, 420, ['#ffd23f', '#fff'], 24, 22, 260);
    chant(S, ['ALL', 'FOR', 'ONE', 'FOR', 'ALL'], { y: 40, size: 56, colors: ['#ffc52e', '#fff'], step: 8 });
    S.confetti(['#860038', '#bc945c', '#fff'], 26);
  }
  function DAL(S) {
    // Dallas's red neon Pegasus, up on the roof of the Magnolia Building where it has flown since 1934.
    S.wash('#0064b1', 1.6);
    S.svg('<g transform="translate(-270,110)"><path d="M400 600V330H560V600Z" fill="#20344a"/>' + [0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${418 + c * 28}" y="${352 + r * 38}" width="12" height="20" fill="#ffe9b0" opacity=".8"/>`).join('')).join('') + '<path d="M450 330L480 250L510 330M462 298H498M456 314H504" fill="none" stroke="#c9ced8" stroke-width="5"/></g>', 0, 0, W, H, '', true);
    const flap = S.kf('from{rotate:-9deg}to{rotate:11deg}');
    const pegasus = svg(`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${['#ff3040:15', '#ffd0d4:4'].map((c) => { const [col, w] = c.split(':'); return `<g stroke="${col}" stroke-width="${w}"><path d="M92 190Q80 150 120 138Q150 130 200 136L236 92Q250 70 276 76L312 104L298 120L270 108Q262 150 232 168Q230 190 252 208L276 196M232 168Q210 186 170 184Q150 200 160 232L186 244M170 184Q120 180 104 196L72 226L84 250M92 190Q60 180 30 200Q52 150 96 146M244 80L250 56L264 76"/><path d="M164 138Q120 90 40 36Q126 34 170 70Q150 44 138 14Q210 40 224 92Q218 122 198 136" style="transform-origin:190px 136px;animation:${flap} .5s ease-in-out infinite alternate"/></g>`; }).join('')}</g>`, 340, 270);
    act(S, pegasus, 200, 159, [[0, -520, 420], [6, -520, 420], [30, 380, -8], [40, 380, 2], [50, 380, -12], [60, 380, 2], [72, 380, -12], [82, 380, -2], [97, 1280, -240], [100, 1280, -240]], { ease: 'ease-in-out' });
    big(S, ['MFFL'], '#8fc8ff', 470, 96);
    S.confetti(['#0064b1', '#bbc4ca', '#fff'], 24);
  }
  function DEN(S) {
    // Striking gold under the Front Range: Nuggets tumbling out of the mine.
    range(S, '#4a4790');
    const nugget = svg('<path d="M22 66L4 40L26 14L58 6L76 30L70 60L44 74Z" fill="#f4c430" stroke="#fff0a8" stroke-width="4"/><path d="M26 14L42 36L76 30M42 36L44 74" fill="none" stroke="#b8860b" stroke-width="3"/>', 80, 80);
    const spin = S.kf('from{translate:0 -660px;rotate:0deg}to{translate:0 660px;rotate:400deg}');
    for (let i = 0; i < 18; i++) { const w = Math.round(S.R(34, 76)); S.add(`<div style="position:absolute;left:${Math.round(S.R(0, 900))}px;top:${Math.round(S.R(0, 520))}px;width:${w}px;height:${w}px;animation:${spin} ${S.R(1.8, 3).toFixed(2)}s linear -${S.R(0, 3).toFixed(2)}s infinite">${nugget}</div>`); }
    S.svg('<path d="M380 600V486Q480 390 580 486V600H548V500Q480 440 412 500V600Z" fill="#8a5a2b" stroke="#e8c474" stroke-width="5"/><path d="M412 600V500Q480 440 548 500V600Z" fill="#0b0806"/>', 0, 0, W, H, '', true);
    for (let i = 0; i < 4; i++) burst(S, 480, 540, ['#f4c430', '#fff0a8'], 12 + i * 18, 16, 280);
    big(S, ['STRIKE', 'GOLD!'], '#fec524', 36, 66);
  }
  function DET(S) {
    // "DEEE-troit basketball!", with the engine's pistons pumping.
    S.spots('#1d428a', 1.6);
    const pump = S.kf('from{translate:0 0}to{translate:0 -120px}');
    [70, 180, 290, 590, 700, 810].forEach((x, i) => S.svg(`<rect x="34" y="70" width="16" height="200" fill="#8d98ad"/><rect x="4" y="10" width="76" height="68" rx="8" fill="#c9ced8" stroke="#fff" stroke-width="3"/><path d="M4 28H80M4 44H80" stroke="#5a6478" stroke-width="5"/>`, x, 480, 84, 270, `${pump} .42s ease-in-out ${(i % 3) * -0.28}s infinite alternate`, true));
    S.pop('gear', 40, 60, 140); S.pop('gear', 780, 60, 140, 0.4);
    chant(S, ['DEEE-TROIT', 'BASKET-', 'BALL!'], { y: 40, size: 52, colors: ['#fff', '#ff4a5e', '#fff'], step: 16 });
    S.confetti(['#c8102e', '#1d428a', '#fff'], 24);
  }
  function GS(S) {
    // Splash: threes raining through the net, by the Bay.
    hoop(S, [6, 18, 30, 42, 54, 66], ['#ffc72c', '#fff', '#1d9fe0']);
    K.sea(S, '#1d428a', 0.8, 60);
    big(S, ['SPLASH!'], '#ffc72c', 40, 96);
    S.confetti(['#1d428a', '#ffc72c', '#fff'], 22);
  }
  function HOU(S) {
    // Clutch City has liftoff from Space City.
    S.svg('<circle cx="790" cy="130" r="62" fill="#d8dde8"/><g fill="#b4bccd"><circle cx="766" cy="112" r="14"/><circle cx="812" cy="150" r="18"/><circle cx="806" cy="102" r="7"/></g>');
    const rocket = (w) => `<div style="width:100%;height:100%;position:relative"><i style="position:absolute;left:${Math.round(w * 0.34)}px;top:${Math.round(w * 0.86)}px;width:${Math.round(w * 0.32)}px;height:${Math.round(w)}px;border-radius:50%;background:linear-gradient(to bottom,#fff,#ffd23f 25%,#ff6a18 60%,transparent)"></i><img alt="" src="${S.src('rocket')}" style="position:relative;display:block;width:100%;height:100%;rotate:-45deg"></div>`;
    act(S, rocket(240), 240, 240, [[0, 360, 640], [14, 360, 640], [20, 356, 340], [24, 364, 330], [28, 356, 320], [32, 364, 308], [56, 360, -40], [78, 360, -1900], [100, 360, -1900]], { ease: 'ease-in' });
    for (let i = 0; i < 20; i++) { const w = Math.round(S.R(70, 150)), x = 480 - w / 2 + (i % 2 ? 1 : -1) * S.R(0, 260), at = S.R(8, 22); act(S, '<div style="width:100%;height:100%;border-radius:50%;background:#c9ced8;opacity:.55"></div>', w, w, [[0, 480 - w / 2, 620, 0, 0], [at, 480 - w / 2, 590, 0, 0.2], [at + 20, x, 540 - S.R(0, 60)], [78, x, 500, 0, 1.3], [96, x, 660, 0, 1.3], [100, 480 - w / 2, 620, 0, 0]]); }
    chant(S, ['3', '2', '1'], { y: 30, size: 84, colors: ['#ff5a5a', '#fff', '#ff5a5a'], step: 4, at: 2 });
    chant(S, ['LIFTOFF!'], { y: 470, size: 84, colors: ['#ff4a5e'], at: 34 });
    S.confetti(['#ce0e2d', '#fff', '#c4ced4'], 18);
  }
  function IND(S) {
    // Gentlemen, start your engines: the field roars past the checkered flag.
    S.stripes('#111', '#ffd520', 30);
    cross(S, 'racing-car', { y: 415, w: 170, count: 5, gap: 7, start: 6, dur: 34, bob: 3, tilt: 0 });
    cross(S, 'racing-car', { y: 372, w: 120, count: 4, gap: 9, start: 40, dur: 32, bob: 2, tilt: 0, front: false });
    const wave = S.kf('from{rotate:-24deg}to{rotate:24deg}');
    let squares = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) squares += `<rect x="${10 + c * 26}" y="${6 + r * 26}" width="26" height="26" fill="${(r + c) % 2 ? '#111' : '#fff'}"/>`;
    const checkered = svg(`<path d="M8 2V200" stroke="#c9ced8" stroke-width="8"/>${squares}`, 180, 200);
    [[20, 1], [760, -1]].forEach(([x, f]) => S.add(`<div style="position:absolute;left:${x}px;top:370px;width:180px;height:200px;scale:${f} 1"><div style="width:100%;height:100%;transform-origin:5% 100%;animation:${wave} .35s ease-in-out infinite alternate">${checkered}</div></div>`, true));
    big(S, ['GOLD', "DON'T", 'QUIT'], '#ffd520', 40, 70);
    S.confetti(['#002d62', '#fdbb30', '#fff'], 22);
  }
  function LAC(S) {
    // A clipper ship running before the wind off the Southern California coast.
    sunset(S, 'transparent 20%,#20305e 48%,#c8405a 72%,#ffa04a 92%');
    const ship = svg(`<path d="M96 30V250M206 12V250M316 40V250" stroke="#8a5a2b" stroke-width="7"/>${[[96, 44], [206, 26], [316, 56]].map(([x, y]) => `<path d="M${x - 46} ${y}Q${x + 26} ${y + 24} ${x - 46} ${y + 56}H${x + 40}Q${x + 80} ${y + 26} ${x + 40} ${y}Z M${x - 50} ${y + 66}Q${x + 30} ${y + 94} ${x - 50} ${y + 126}H${x + 44}Q${x + 92} ${y + 96} ${x + 44} ${y + 66}Z" fill="#f4ead8" stroke="#c8102e" stroke-width="3"/>`).join('')}<path d="M206 12l46 10l-46 12Z" fill="#c8102e"/><path d="M20 232H380L440 206Q420 270 360 282H70Q30 268 20 232Z" fill="#12173f" stroke="#e9eef5" stroke-width="5"/><path d="M40 252H390" stroke="#c8102e" stroke-width="8"/>`, 450, 290);
    act(S, ship, 350, 226, [[0, -620, 372], [6, -620, 372], [34, 300, 366, -3], [46, 310, 378, 3], [58, 300, 366, -3], [70, 310, 378, 3], [80, 305, 372], [98, 1280, 372], [100, 1280, 372]], { ease: 'ease-in-out', origin: '50% 90%' });
    K.sea(S, '#14618a', 0.95, 90);
    big(S, ['FULL', 'SAIL!'], '#5fc4ff', 40, 74);
    S.confetti(['#c8102e', '#fff', '#1d428a'], 16);
  }
  function LAL(S) {
    // Showtime: premiere-night searchlights and stars on the Walk of Fame.
    const sweep = S.kf('from{rotate:-30deg}to{rotate:30deg}');
    [100, 300, 660, 860].forEach((x, i) => S.add(`<div style="position:absolute;left:${x - 70}px;bottom:-20px;width:140px;height:700px;transform-origin:50% 100%;background:linear-gradient(to top,${i % 2 ? '#fdb927' : '#a06ad8'},transparent);clip-path:polygon(45% 100%,55% 100%,100% 0,0 0);opacity:.55;animation:${sweep} ${(1.4 + i * 0.25).toFixed(2)}s ease-in-out ${(-i * 0.5).toFixed(1)}s infinite alternate"></div>`));
    const k = S.kf('0%,8%{scale:0}14%{scale:1.3}18%,90%{scale:1}97%,100%{scale:0}');
    [70, 230, 640, 800].forEach((x, i) => S.add(`<svg width="100" height="100" viewBox="0 0 600 600" style="position:absolute;left:${x}px;top:476px;animation:${k} ${LOOP}s ease-out ${(i * 0.3).toFixed(1)}s infinite"><rect x="10" y="10" width="580" height="580" rx="40" fill="#2a1a3a"/><path d="${shapes.star}" fill="#e8707a" stroke="#fdb927" stroke-width="26"/></svg>`, true));
    big(S, ['SHOW', 'TIME!'], '#fdb927', 40, 88);
    S.confetti(['#552583', '#fdb927', '#fff'], 34);
  }
  function MEM(S) {
    // Grit and grind: Beale Street's neon and the blues, and a grizzly on the prowl.
    const flicker = S.kf('0%,8%,12%,100%{opacity:1}10%{opacity:.2}');
    S.svg(`<g style="animation:${flicker} 1.7s linear infinite"><rect x="230" y="24" width="500" height="86" rx="18" fill="#0c1530" stroke="#ff5a8a" stroke-width="7"/>${text(480, 84, 50, '#8fe0ff', 'GRIT &amp; GRIND')}</g>`, 0, 0, W, H, '', true, 'top:var(--cut,0px);');
    rear(S, pic(S, 'bear', false), 370, 220, 220, { at: 10 });
    S.pulse('guitar', 110, 380, 160, 12, 0.6); S.pulse('saxophone', 690, 380, 160, 12, 0.6, 0.3);
    S.rise('musical-note', 10, 26, 46);
    S.confetti(['#5d76a9', '#fdb927', '#fff'], 18);
  }
  function MIA(S) {
    // "He's heating up": one ball on fire at a time, through the hoop under a South Beach sunset.
    sunset(S, 'transparent 25%,#3a1d5c 52%,#c22f6e 74%,#ff8a3d 92%');
    const flick = S.kf('from{scale:1 .82}to{scale:1.08 1.14}');
    const fireball = svg(`<g style="transform-origin:150px 40px;animation:${flick} .16s ease-in-out infinite alternate"><path d="M152 8C108 0 92 22 40 14C66 28 58 34 4 40C58 46 66 52 40 66C92 58 108 80 152 72Z" fill="#e8411c"/><path d="M152 18C122 14 108 32 62 28C86 38 80 42 44 44C86 48 92 54 72 58C112 54 124 68 152 62Z" fill="#f9a01b"/><path d="M152 28C132 28 122 36 92 38C118 42 124 46 108 50C130 50 140 56 152 52Z" fill="#fff3a6"/></g>`
      + '<circle cx="152" cy="40" r="32" fill="#e8741c" stroke="#3a1a08" stroke-width="3"/><path d="M120 40H184M152 8V72M130 17Q150 40 130 63M174 17Q154 40 174 63" fill="none" stroke="#3a1a08" stroke-width="3"/>', 188, 80);
    hoop(S, [8, 44], ['#f9a01b', '#fff3a6', '#98002e'], (at, i) => {
      // [when, where the ball's middle is, which way it is heading]; the second shot mirrors the first.
      const path = [[at, -200, 590, -38], [at + 6, 140, 440, -24], [at + 10, 330, 396, -4], [at + 14, 452, 410, 40], [at + 18, 480, 468, 84], [at + 22, 480, 540, 90], [at + 28, 480, 840, 90]];
      const m = i % 2 ? -1 : 1, x = (v) => (i % 2 ? 960 - v : v) - (i % 2 ? 36 : 152);
      const frames = path.map(([p, cx, cy, r]) => [p, x(cx), cy - 40, r * m]);
      act(S, m < 0 ? `<div style="width:100%;height:100%;scale:-1 1">${fireball}</div>` : fireball, 188, 80,
        [[0, ...frames[0].slice(1)], ...frames, [100, ...frames[frames.length - 1].slice(1)]], { origin: m < 0 ? '36px 40px' : '152px 40px' });
    });
    chant(S, ['WHITE', 'HOT!'], { y: 40, size: 88, colors: ['#fff', '#ffd9a0'] });
    S.confetti(['#fff', '#f9a01b', '#98002e'], 24);
  }
  function MIL(S) {
    // Fear the Deer: the bucks charge across the lakefront.
    S.spots('#2a8a4a', 2);
    cross(S, 'deer', { y: 340, w: 230, count: 1, dur: 58, bob: 70, tilt: 10 });
    cross(S, 'deer', { y: 440, w: 140, count: 3, gap: 8, start: 24, dur: 52, bob: 40, right: false });
    big(S, ['FEAR', 'THE', 'DEER'], '#eee1c6', 40, 66);
    S.confetti(['#00471b', '#eee1c6', '#fff'], 24);
  }
  function MIN(S) {
    // The pack howls at the moon under the northern lights.
    const k = S.kf('0%,100%{translate:-60px 0;opacity:.55}50%{translate:60px 14px;opacity:.95}');
    S.add(`<div style="position:absolute;left:-80px;top:-40px;width:1120px;height:230px;background:linear-gradient(100deg,transparent 8%,#78be43 28%,#236192 50%,#2affa0 68%,transparent 90%);filter:blur(34px);animation:${k} 2.6s ease-in-out infinite"></div>`);
    S.img('full-moon', 800, 40, 110);
    [[180, 170, 8], [395, 210, 14], [620, 170, 11]].forEach(([x, w, at]) => rear(S, pic(S, 'wolf', false), x, w, w, { at }));
    chant(S, ['AWOOO!', 'AWOOO!'], { y: 40, size: 66, colors: ['#d9fff0', '#78be43'], at: 26, step: 18 });
    S.confetti(['#78be43', '#236192', '#fff'], 18);
  }
  function NO(S) {
    // Mardi Gras in the Big Easy: pelicans overhead and the King Cake Baby peeking in.
    S.wash('#b4975a', 1.3);
    cross(S, 'pelican', { y: 50, w: 190, count: 2, gap: 16, dur: 62, bob: 36 });
    cross(S, 'pelican', { y: 220, w: 120, count: 2, gap: 12, start: 24, right: false, bob: 26 });
    const fall = S.kf('from{translate:0 -660px;rotate:-20deg}to{translate:0 660px;rotate:40deg}');
    for (let i = 0; i < 14; i++) S.add(`<svg width="44" height="80" viewBox="0 0 44 80" style="position:absolute;left:${Math.round(S.R(0, 920))}px;top:${Math.round(S.R(0, 520))}px;animation:${fall} ${S.R(2, 3.4).toFixed(2)}s linear -${S.R(0, 3).toFixed(2)}s infinite"><path d="M22 4C50 24 46 76 22 76S-6 24 22 4Z" fill="none" stroke="${['#7a3fd0', '#2fbf6a', '#f0c040'][i % 3]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 10"/></svg>`);
    const cake = svg('<ellipse cx="150" cy="96" rx="140" ry="52" fill="#d9a05a"/><ellipse cx="150" cy="84" rx="132" ry="42" fill="#f4e0b0"/><path d="M22 80Q50 44 100 46L104 74Q62 74 22 80Z" fill="#7a3fd0"/><path d="M100 46Q150 36 202 46L196 74Q150 66 104 74Z" fill="#2fbf6a"/><path d="M202 46Q252 46 278 80Q238 74 196 74Z" fill="#f0c040"/><ellipse cx="150" cy="84" rx="50" ry="14" fill="#8a5a2b"/>', 300, 150);
    rear(S, pic(S, 'baby', false), 405, 150, 150, { at: 24, top: 345 });
    rear(S, cake, 330, 300, 150, { at: 12 });
    big(S, ['DO', 'IT', 'BIG!'], '#f0d080', 40, 70);
  }
  function NY(S) {
    // "Go New York, go New York, go!" shaking the Garden.
    S.spots('#f58426', 1.8);
    chant(S, ['GO', 'NEW', 'YORK,'], { y: 10, size: 56, colors: ['#f58426', '#fff', '#fff'], at: 4, step: 5 });
    chant(S, ['GO', 'NEW', 'YORK,'], { y: 76, size: 56, colors: ['#5a9aff', '#fff', '#fff'], at: 24, step: 5 });
    chant(S, ['GO!'], { y: 440, size: 130, colors: ['#f58426'], at: 46 });
    const spin = S.kf('from{translate:0 -660px;rotate:0deg}to{translate:0 660px;rotate:360deg}');
    for (let i = 0; i < 10; i++) { const w = Math.round(S.R(34, 64)); S.add(`<img alt="" src="${S.src('basketball')}" style="position:absolute;left:${Math.round(S.R(0, 920))}px;top:${Math.round(S.R(0, 520))}px;width:${w}px;height:${w}px;animation:${spin} ${S.R(2, 3.4).toFixed(2)}s linear -${S.R(0, 3).toFixed(2)}s infinite">`); }
    S.confetti(['#006bb6', '#f58426', '#fff'], 34);
  }
  function OKC(S) {
    // Thunder Up: a prairie storm rolls in and Rumble the Bison charges through it.
    const flash = S.kf('0%,18%,26%,44%,52%,100%{opacity:0}20%,46%{opacity:.5}');
    S.sky.push(`<div style="position:absolute;inset:0;background:#bcd8ff;animation:${flash} 2.6s linear infinite"></div>`);
    const roll = S.kf('from{translate:-50px 0}to{translate:50px 0}');
    S.svg('<g fill="#3a4766">' + [[60, 40, 80], [170, 20, 100], [300, 50, 70], [430, 10, 110], [570, 46, 80], [700, 16, 104], [840, 44, 84], [930, 24, 70]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>', 0, 0, W, H, `${roll} 3s ease-in-out infinite alternate`);
    const strike = S.kf('0%,8%{clip-path:inset(0 0 100% 0);opacity:1}14%,40%{clip-path:inset(0 0 0 0);opacity:1}52%,100%{clip-path:inset(0 0 0 0);opacity:0}');
    [110, 420, 790].forEach((x, i) => S.svg('<path d="M40 0L0 200 30 196 -10 400 90 160 55 166 95 0Z" fill="#fff" stroke="#ef3b24" stroke-width="5"/>', x, 90, 100, 400, `${strike} 2.2s linear ${(i * 0.6).toFixed(1)}s infinite`));
    cross(S, 'bison', { y: 420, w: 190, count: 1, dur: 60, start: 12, bob: 26, right: false });
    big(S, ['THUNDER', 'UP!'], '#5fc4ff', 500, 72);
    S.confetti(['#007ac1', '#ef3b24', '#fdbb30'], 20);
  }
  function ORL(S) {
    // Abracadabra: a wand taps the hat and the magic comes pouring out.
    S.wash('#0150b5', 1.3);
    // The hat stands on its crown: the rabbit comes up between its back rim and its front.
    S.svg('<ellipse cx="480" cy="478" rx="112" ry="26" fill="#2a2440" stroke="#c4ced4" stroke-width="5"/><ellipse cx="480" cy="478" rx="78" ry="16" fill="#05040c"/>');
    rear(S, pic(S, 'rabbit-face', false), 410, 140, 140, { at: 30, top: 358, front: false });
    S.svg('<path d="M402 478Q480 508 558 478L546 590Q480 612 414 590Z" fill="#1c1830" stroke="#c4ced4" stroke-width="5" stroke-linejoin="round"/>'
      + '<path d="M406 512Q480 540 554 512L551 540Q480 568 409 540Z" fill="#0150b5"/><path d="M368 478C368 514 592 514 592 478C592 494 558 496 558 478Q480 510 402 478C402 496 368 494 368 478Z" fill="#2a2440" stroke="#c4ced4" stroke-width="5" stroke-linejoin="round"/>', 0, 0, W, H, '', true);
    act(S, pic(S, 'magic-wand', false), 170, 170, [[0, -420, 380], [6, -420, 380], [16, 225, 350, 20], [21, 262, 382, 55], [25, 232, 354, 30], [30, 262, 382, 55], [40, 150, 390, 10], [86, 150, 390, 10], [97, -420, 380], [100, -420, 380]], { ease: 'ease-in-out' });
    const star = (c) => svg(`<path d="${shapes.star}" fill="${c}"/>`, 600, 600);
    for (let i = 0; i < 26; i++) { const w = Math.round(S.R(16, 46)), at = 34 + (i % 6) * 5, x = S.R(20, 900), y = S.R(20, 400); act(S, star(['#8fd0ff', '#fff', '#ffe28a'][i % 3]), w, w, [[0, 460, 440, 0, 0], [at, 460, 440, 0, 0], [at + 14, x, y, 180, 1], [at + 30, x, y + 30, 360, 1], [at + 40, x, y + 60, 420, 0], [100, 460, 440, 0, 0]]); }
    big(S, ['ABRACA', 'DABRA!'], '#8fc4ff', 40, 58);
    S.confetti(['#0150b5', '#c4ced4', '#fff'], 18);
  }
  function PHI(S) {
    // Before every game a replica Liberty Bell is rung; here it swings and peals.
    const ring = S.kf('0%{transform:scale(.3);opacity:.9}100%{transform:scale(2.6);opacity:0}');
    for (let i = 0; i < 4; i++) S.add(`<div style="position:absolute;left:330px;top:250px;width:300px;height:300px;border-radius:50%;border:8px solid #e01234;box-sizing:border-box;animation:${ring} 1.6s ease-out ${(i * 0.4).toFixed(1)}s infinite"></div>`);
    const swing = S.kf('from{rotate:-24deg}to{rotate:24deg}');
    S.svg('<path transform="translate(120,150) scale(.75)" d="M340 600L372 318H588L620 600M350 318H610" fill="none" stroke="#8a5a2b" stroke-width="18" stroke-linejoin="round"/>', 0, 0, W, H, '', true);
    S.svg(`<g transform="translate(120,150) scale(.75)"><g style="transform-origin:480px 322px;animation:${swing} .6s ease-in-out infinite alternate"><rect x="446" y="318" width="68" height="26" fill="#5a3a1a"/><path d="M480 340C420 340 414 396 410 446Q406 486 384 504H576Q554 486 550 446C546 396 540 340 480 340Z" fill="#b8893a" stroke="#f0d080" stroke-width="5"/><path d="M386 504H574" stroke="#8a5a2b" stroke-width="14"/><path d="M500 504L490 470L502 452L494 424" fill="none" stroke="#3a2408" stroke-width="5"/><circle cx="470" cy="520" r="18" fill="#8a5a2b"/></g></g>`, 0, 0, W, H, '', true);
    chant(S, ['TRUST', 'THE', 'PROCESS'], { y: 40, size: 56, colors: ['#fff', '#ff4a5e'], step: 9 });
    S.confetti(['#1d428a', '#e01234', '#fff'], 26);
  }
  function PHX(S) {
    // Rally the Valley: a huge desert sun comes up and the Gorilla leaps out.
    sunset(S, 'transparent 12%,#3a1466 36%,#b8346a 60%,#ff7a2e 82%,#ffc04a');
    const up = S.kf('0%,4%{translate:0 330px}40%,86%{translate:0 0}98%,100%{translate:0 330px}');
    const spin = S.kf('to{rotate:360deg}');
    let rays = '';
    for (let a = 0; a < 360; a += 20) rays += `<path d="M-14 -175L0 -300L14 -175Z" transform="rotate(${a})"/>`;
    far(S, `<g transform="translate(480,390)"><g fill="#ffb347" opacity=".75" style="animation:${spin} 14s linear infinite">${rays}</g><circle r="165" fill="#ffd23f"/><circle r="125" fill="#ff9a2e"/></g>`, `${up} ${LOOP}s ease-out infinite`);
    S.svg('<path d="M0 600V556Q240 500 480 552T960 540V600Z" fill="#3a1408"/>' + [[70, 130], [190, 80], [780, 90], [900, 150]].map(([x, h]) => `<path d="M${x} 590V${590 - h}M${x} ${590 - h * 0.45}h-22v-${h * 0.3}M${x} ${590 - h * 0.6}h22v-${h * 0.26}" fill="none" stroke="#3a1408" stroke-width="15" stroke-linecap="round"/>`).join(''), 0, 0, W, H, '', true);
    rear(S, pic(S, 'gorilla', false), 370, 230, 230, { at: 22 });
    big(S, ['RALLY', 'THE', 'VALLEY'], '#ffd23f', 40, 58);
    S.confetti(['#e56020', '#f9ad1b', '#fff'], 22);
  }
  function POR(S) {
    // RIP CITY!, with pinwheels of red light spinning like the arena's flames.
    const spin = S.kf('to{rotate:360deg}');
    [[0, 0, 130], [830, 0, 130], [10, 390, 100], [850, 390, 100]].forEach(([x, y, w], i) => S.add(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w}px;animation:${spin} ${(1 + i * 0.15).toFixed(2)}s linear infinite">${svg(`<path d="${shapes.pinwheel}" fill="${i % 2 ? '#fff' : '#e03a3e'}"/><circle cx="300" cy="300" r="40" fill="#111"/>`, 600, 600)}</div>`, true));
    K.flames(S, ['#8a1418', '#e03a3e'], 12, 150);
    chant(S, ['RIP', 'CITY!'], { y: 440, size: 120, colors: ['#fff', '#ff4a4a'], step: 10 });
    S.confetti(['#e03a3e', '#fff', '#111'], 26);
  }
  function SAC(S) {
    // Light the Beam! The purple laser fires into the sky from Golden 1 Center.
    const on = S.kf('0%,14%{clip-path:inset(100% 0 0 0)}26%,92%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 0);opacity:0}');
    const throb = S.kf('from{scale:.82 1}to{scale:1.15 1}');
    S.add(`<div style="position:absolute;left:420px;top:-500px;width:120px;height:1100px;animation:${on} ${LOOP}s ease-out infinite"><div style="width:100%;height:100%;background:linear-gradient(to right,transparent,rgba(150,80,255,.55) 24%,#b98aff 42%,#fff 50%,#b98aff 58%,rgba(150,80,255,.55) 76%,transparent);animation:${throb} .3s ease-in-out infinite alternate"></div></div>`, true);
    S.svg('<path d="M370 600L396 540H564L590 600Z" fill="#2a1650" stroke="#c79bff" stroke-width="4"/>', 0, 0, W, H, '', true);
    const ring = S.kf('0%{transform:scale(.2);opacity:.9}100%{transform:scale(3);opacity:0}');
    for (let i = 0; i < 3; i++) S.svg(`<ellipse cx="480" cy="540" rx="150" ry="34" fill="none" stroke="#c79bff" stroke-width="7" style="transform-origin:480px 540px;animation:${ring} 1.5s ease-out ${(i * 0.5).toFixed(1)}s infinite"/>`);
    chant(S, ['LIGHT', 'THE', 'BEAM!'], { y: 40, size: 72, colors: ['#c79bff', '#fff', '#c79bff'], at: 20 });
    S.confetti(['#5a2d81', '#c4ced4', '#fff'], 30);
  }
  function SA(S) {
    // Go Spurs Go, under fiesta papel picado.
    const sway = S.kf('from{rotate:-9deg}to{rotate:9deg}');
    const colors = ['#ff3a8a', '#19c3b2', '#ff8a2e', '#ffd23f', '#a06ad8'];
    for (let i = 0; i < 12; i++) S.add(`<div style="position:absolute;left:${i * 82 - 8}px;top:${20 + Math.round(Math.sin((i / 11) * Math.PI) * 40)}px;width:72px;height:88px;transform-origin:50% 0;animation:${sway} ${(0.8 + (i % 3) * 0.2).toFixed(1)}s ease-in-out infinite alternate">${svg(`<path d="M0 0H72V72L60 88L48 72L36 88L24 72L12 88L0 72Z" fill="${colors[i % 5]}"/><g fill="#0d1018"><circle cx="36" cy="34" r="11"/><circle cx="16" cy="18" r="5"/><circle cx="56" cy="18" r="5"/><circle cx="16" cy="54" r="5"/><circle cx="56" cy="54" r="5"/></g>`, 72, 88)}</div>`);
    rear(S, pic(S, 'wolf', false), 60, 180, 180, { at: 14 });
    chant(S, ['GO', 'SPURS', 'GO!'], { y: 495, size: 78, colors: ['#fff', '#c4ced4', '#fff'], step: 10 });
    S.fireworks([[120, 250, '#ff3a8a', 0.2], [840, 250, '#19c3b2', 0.9]]);
    S.confetti(['#c4ced4', '#ff3a8a', '#19c3b2'], 24);
  }
  function TOR(S) {
    // We The North: claws rip the screen and a raptor stomps through the snow.
    const claw = S.kf('0%,10%{clip-path:inset(0 0 100% 0)}20%,90%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 0);opacity:0}');
    [[60, ''], [620, 'transform:scaleX(-1);']].forEach(([x, m], i) => S.svg([20, 100, 180].map((d) => `<path d="M${d + 80} 10Q${d + 60} 250 ${d - 40} 470Q${d + 110} 260 ${d + 114} 20Z" fill="#d91244" stroke="#fff" stroke-width="4"/>`).join(''), x, 30, 280, 480, `${claw} ${LOOP}s ease-in ${i * 0.3}s infinite`, false, m));
    cross(S, 't-rex', { y: 370, w: 230, count: 1, dur: 66, start: 16, bob: 20, tilt: 5 });
    big(S, ['WE', 'THE', 'NORTH'], '#fff', 40, 76);
    S.fall('snowflake', 26, 12, 30, [2.2, 3.8], 360, true);
    S.confetti(['#ce1141', '#fff', '#a1a1a4'], 18);
  }
  function UTAH(S) {
    // Take note: the Jazz bring the music down from the Wasatch.
    range(S, '#4a4790');
    S.rise('musical-note', 24, 26, 64);
    S.pulse('saxophone', 110, 380, 180, 12, 0.6); S.pulse('trumpet', 390, 410, 180, 10, 0.6, 0.2); S.pulse('saxophone', 680, 380, 180, 12, 0.6, 0.4);
    big(S, ['TAKE', 'NOTE!'], '#c79bff', 40, 78);
    S.confetti(['#753bbd', '#79a3dc', '#fff'], 24);
  }
  function WSH(S) {
    // So Wizards: spells and stars under D.C.'s cherry blossoms.
    S.wash('#002b5c', 1.5);
    S.fall('cherry-blossom', 26, 20, 44, [2.6, 4], 300, true);
    const hat = svg(`<path d="M120 10Q100 110 180 210H40Q90 130 120 10Z" fill="#1c3f8f" stroke="#c4ced4" stroke-width="5"/><ellipse cx="110" cy="212" rx="106" ry="20" fill="#1c3f8f" stroke="#c4ced4" stroke-width="5"/><path d="M110 96l9 22 24 2-18 16 6 23-21-13-21 13 6-23-18-16 24-2Z" fill="#ffd23f"/>`, 220, 240);
    rear(S, hat, 370, 220, 240, { at: 8 });
    const spell = S.kf('0%,30%{scale:0;opacity:1}55%{scale:1}75%,100%{scale:1.4;opacity:0}');
    [[160, 140, '#8fd0ff', 0], [800, 130, '#ff5a6a', 0.5], [480, 90, '#ffe28a', 1.1], [290, 300, '#fff', 1.6], [690, 300, '#8fd0ff', 2.1]].forEach(([x, y, c, d]) => S.add(`<svg width="150" height="150" viewBox="0 0 600 600" style="position:absolute;left:${x - 75}px;top:${y - 75}px;animation:${spell} 2.6s ease-out ${d}s infinite"><path d="${shapes.star}" fill="none" stroke="${c}" stroke-width="26" stroke-linejoin="round"/><path d="${shapes.sunburstLite}" stroke="${c}" stroke-width="18" stroke-linecap="round"/></svg>`));
    big(S, ['SO', 'WIZARDS!'], '#8fb4ff', 40, 70);
    S.confetti(['#e31837', '#fff', '#c4ced4'], 16);
  }

  const T = (id, key, glow, eyebrow, icon, draw) => ['nba', id, key, glow, eyebrow, icon, draw];
  K.add({
    towns: Object.fromEntries(Object.entries({
      bATL: 'ATL', bBOS: 'BOS', bBKN: 'BKN', bCHA: 'CLT', bCHI: 'CHI', bCLE: 'CLE', bDAL: 'DAL', bDEN: 'COL', bDET: 'DET', bGS: 'SF', bHOU: 'HOU', bIND: 'IND', bLAC: 'LAK', bLAL: 'LAK', bMEM: 'MEM',
      bMIA: 'MIA', bMIL: 'MIL', bMIN: 'MPLS', bNO: 'NOLA', bNY: 'NYR', bOKC: 'OKC', bORL: 'ORL', bPHI: 'PHI', bPHX: 'PHX', bPOR: 'PDX', bSAC: 'SAC', bSA: 'SAS', bTOR: 'TOR', bUTAH: 'UTA', bWSH: 'DC',
    }).map(([k, t]) => [k, towns[t] || t])),
    shapes, motifs,
    big: ['bridge', 'piston', 'orbit', 'sunburst', 'star', 'honeycomb', 'wizardhat'],
    teams: [
      T('1', 'bATL', '#c8102e', 'True to Atlanta', 'hawk', ATL), T('2', 'bBOS', '#008348', 'Red lights the victory cigar', 'shamrock', BOS), T('17', 'bBKN', '#6a707a', 'Brooklyn stands up', 'metro', BKN),
      T('30', 'bCHA', '#00808c', 'Buzz City', 'honeybee', CHA), T('4', 'bCHI', '#ce1141', 'Running of the Bulls', 'ox', CHI), T('5', 'bCLE', '#860038', 'All for one', 'crossed-swords', CLE),
      T('6', 'bDAL', '#0064b1', 'Pegasus flies', 'horse', DAL), T('7', 'bDEN', '#b8860b', 'Strike gold', 'gem-stone', DEN), T('8', 'bDET', '#1d428a', 'Deee-troit basketball', 'gear', DET),
      T('9', 'bGS', '#1d428a', 'Splash', 'basketball', GS), T('10', 'bHOU', '#ce0e2d', 'We have liftoff', 'rocket', HOU), T('11', 'bIND', '#b8860b', 'Start your engines', 'racing-car', IND),
      T('12', 'bLAC', '#1d428a', 'Full sail ahead', 'sailboat', LAC), T('13', 'bLAL', '#552583', 'Showtime', 'glowing-star', LAL), T('29', 'bMEM', '#5d76a9', 'Grit and grind', 'bear', MEM),
      T('14', 'bMIA', '#98002e', 'Heat culture', 'fire', MIA), T('15', 'bMIL', '#00571f', 'Fear the Deer', 'deer', MIL), T('16', 'bMIN', '#236192', 'The pack is howling', 'wolf', MIN),
      T('3', 'bNO', '#8a7442', 'Do it big', 'pelican', NO), T('18', 'bNY', '#006bb6', 'Bing bong', 'basketball', NY), T('25', 'bOKC', '#007ac1', 'Thunder up', 'bison', OKC),
      T('19', 'bORL', '#0150b5', 'Pure magic', 'top-hat', ORL), T('20', 'bPHI', '#1d428a', 'Ring the bell', 'bell', PHI), T('21', 'bPHX', '#e56020', 'Rally the Valley', 'gorilla', PHX),
      T('22', 'bPOR', '#c02428', 'Rip City', 'evergreen-tree', POR), T('23', 'bSAC', '#5a2d81', 'Light the beam', 'crown', SAC), T('24', 'bSA', '#6a707a', 'Go Spurs go', 'wolf', SA),
      T('28', 'bTOR', '#ce1141', 'We the North', 't-rex', TOR), T('26', 'bUTAH', '#753bbd', 'Take note', 'musical-note', UTAH), T('27', 'bWSH', '#1c3f8f', 'So Wizards', 'magic-wand', WSH),
    ],
  });
})(window.HP);
