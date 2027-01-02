/* Villanova's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, glow, LIT, hall, tower, stars, rake, W, H, LOOP, dot, chant, burst, far } = K;
  K.college('222', {
    glow: '#00205b', eyebrow: 'Nova', icon: 'dizzy', neon: ['#8fd8ff', 'M300 60L330 240L470 130L360 270L540 300L360 330L470 470L330 360L300 540L270 360L130 470L240 330L60 300L240 270L130 130L270 240Z'],
    // St. Thomas of Villanova's twin spires.
    town: ['#050d24', '#ffe0a8', () => {
      const o = { c: '#a89a84', d: '#786c5a', t: '#d0c4ac', r: '#4a5a7a' };
      return hall(40, 180, 500, { ...o, rt: 'gable', rh: 74, win: 'l', fl: 1, n: 5 }) + tower(36, 48, 380, { ...o, bel: 2, win: 'l', top: 'spire', th: 170, slits: 1 }) + tower(176, 48, 380, { ...o, bel: 2, win: 'l', top: 'spire', th: 170, slits: 1 }) + `<circle cx="130" cy="500" r="18" fill="${LIT}" stroke="#d0c4ac" stroke-width="5"/>` + hall(740, 220, 510, { ...o, rt: 'hip', rh: 36, fl: 3, n: 8 });
    }, false],
    scene(S) {
      // A star falls in on itself over the Main Line, goes quiet, and then is the brightest thing in the sky.
      S.wash('#00205b', 1.5); stars(S, 50);
      const fall = S.kf('0%,4%{scale:0;opacity:0}14%{scale:.5;opacity:1}30%{scale:.12;opacity:1}34%{scale:1.3}40%,84%{scale:1}98%,100%{scale:0;opacity:0}'), spin = S.kf('to{rotate:360deg}');
      far(S, `<g style="transform-origin:480px 460px;animation:${fall} ${LOOP}s ease-in-out infinite">${glow(480, 460, 260, 200, '#5ab8ff', 0.7)}<g style="transform-origin:480px 460px;animation:${spin} 18s linear infinite">${row(16, 0, 22.5, (a, i) => P(`M472 460L480 ${i % 2 ? 150 : 250}L488 460Z`, i % 2 ? '#8fd8ff' : '#fff', `opacity=".8" transform="rotate(${a} 480 460)"`))}</g>${dot(480, 460, 84, '#bfe8ff')}${dot(480, 460, 62, '#fff')}</g>`);
      const ring = S.kf('0%,31%{scale:.1;opacity:0}33%{opacity:1}66%,100%{scale:5;opacity:0}');
      [0, 0.2, 0.45].forEach((d) => S.svg('<circle cx="480" cy="460" r="110" fill="none" stroke="#8fd8ff" stroke-width="5"/>', 0, 0, W, H, `${ring} ${LOOP}s ease-out ${d}s infinite`, true, 'transform-origin:480px 460px;'));
      burst(S, 480, 460, ['#fff', '#8fd8ff', '#ffe9a0'], 33, 40, 480);
      rake(S, '#13b5ea', '#fff');
      chant(S, ['LET’S', 'GO', 'NOVA!'], { y: 40, size: 80, colors: ['#fff', '#8fd8ff', '#fff'], step: 10 });
      S.confetti(['#00205b', '#13b5ea', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
