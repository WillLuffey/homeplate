/* Delaware State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, hall, tower, portico, strikes, bassDrum, hornet, act, svg, chant } = K;
  K.college('2169', {
    glow: '#0a6ab0', eyebrow: 'Approaching Storm', icon: 'cloud-with-rain', neon: ['#ff9aa0', 'M150 300Q150 150 300 150Q450 150 450 300Q450 480 300 560Q150 480 150 300ZM160 240H440M152 320H448M180 400H420M230 480H370M210 170L150 60M390 170L450 60M150 60L120 80M450 60L480 80'],
    // Loockerman Hall, a brick house from the 1700s, and Dover's Legislative Hall with its white cupola.
    town: ['#04182a', '#ffe0a8', () => hall(20, 180, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'gable', rh: 44, fl: 2, n: 6 }) + R(30, 430, 20, 40, '#8a4230') + R(168, 430, 20, 40, '#8a4230') + R(98, 556, 22, 44, '#fff') + hall(690, 270, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 26, fl: 2, n: 10, gap: [784, 868] }) + portico(786, 80, 486, { cols: 4, h: 28 }) + tower(808, 36, 410, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, clk: 1, top: 'dome', th: 30 }), false],
    scene(S) {
      // The drumline is the thunder. What comes out of the cloud after it has a stinger the size of a sword.
      S.wash('#0a8ad8', 1.1);
      strikes(S, [90, 880, 200, 760], '#dff4ff', { at: 6, every: 18 });
      const bob = S.kf('0%,100%{translate:0 0;rotate:-3deg}50%{translate:0 -20px;rotate:5deg}');
      act(S, `<div style="width:100%;height:100%;animation:${bob} .8s ease-in-out infinite">${svg(hornet(S, { f: '#ee3a43', k: '#0c1a2a', wing: '#bfe8ff' }), 300, 260)}</div>`, 340, 295, [[0, 1040, 120], [6, 1040, 120], [18, 560, 330], [30, 310, 352], [60, 310, 352], [66, 340, 330], [84, -420, 200], [100, -420, 200]]);
      bassDrum(S, { c: '#0a6ab0', rim: '#c9ced8', head: '#fffaf0', ink: '#c8202c', label: ['STORM'], x: 160 });
      chant(S, ['GO', 'HORNETS!'], { y: 40, size: 86, colors: ['#8fd0ff', '#ff9aa0'], step: 12 });
      S.confetti(['#009cdb', '#ee3a43', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
