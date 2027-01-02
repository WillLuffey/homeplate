/* New Mexico State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, ground, up, drift, gallop, hound, stride, line, chant, far } = K;
  K.college('166', {
    glow: '#8c0b42', eyebrow: 'Good dog', icon: 'dog-face', neon: ['#ffc08a', 'saguaro'],
    // Goddard Hall's little tower, red tile, and the Organ Mountains' stone needles behind it.
    town: ['#1a0712', '#ffe0a8', () => hall(20, 250, 510, { c: '#e0c49a', d: '#b08f62', t: '#f3e2c0', r: '#b0482c', rt: 'hip', rh: 28, win: 'a', fl: 2, n: 9 }) + tower(116, 54, 400, { c: '#e0c49a', d: '#b08f62', t: '#f3e2c0', r: '#b0482c', bel: 2, win: 'a', top: 'pyr', th: 34, slits: 1 }) + hall(740, 220, 520, { c: '#e0c49a', d: '#b08f62', t: '#f3e2c0', r: '#b0482c', rt: 'hip', rh: 24, fl: 2, n: 7, win: 'a' }), false],
    scene(S) {
      // The Wonder Dog's one job: full sprint to midfield, grab the tee, full sprint home. Loudest cheer of the night.
      far(S, P('M-20 600V500L80 470L150 490L230 430L270 450L300 370L322 410L350 340L372 392L400 320L424 380L452 330L478 400L510 350L534 410L570 370L600 440L680 420L760 470L860 450L980 500V600Z', '#a84a6a') + P('M350 340L372 392L400 320L424 380L452 330L478 400L510 350L534 410L570 370L600 440L720 600H200L300 370L322 410Z', '#d0708a', 'opacity=".7"'));
      S.wash('#ff8a5a', 1.4);
      up(S, ground(570, '#2f6b3a', '#fff'), false);
      gallop(S, (k) => hound(k, 'collie', { f: '#2b2b35', fd: '#121218', hi: '#4a4a58', ear: '#1a1a22', mask: '#fff', blaze: '#fff', chest: '#fff', sock: '#fff', tip: '#fff', collar: '#d8307a', carry: P('M50 24H62V38H74V46H38V38H50Z', '#ff7a1f') }), { w: 400, y: 372, t: 0.3, gait: stride, dust: '#8fd08a' });
      ['#d82a2a', '#3aa04a'].forEach((c) => drift(S, P('M14 10Q30 6 32 24Q32 50 8 66Q16 40 8 24Q6 12 14 10Z', c) + line('M18 10Q16 2 22 0', '#2f6b3a', 4), 36, 68, 7, { lo: 20, hi: 32 }));
      chant(S, ['GO', 'AGGIES!'], { y: 38, size: 88, colors: ['#ffc08a', '#fff'], step: 12 });
      S.confetti(['#8c0b42', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
