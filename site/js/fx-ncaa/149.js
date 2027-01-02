/* Montana's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, pines, loom, bear, guns, chant, far, text } = K;
  K.college('149', {
    glow: '#70002e', eyebrow: 'Montana', icon: 'bear', neon: ['#ffb0c0', 'picks'],
    // Main Hall's clock tower on the Oval, and the M two-thirds of the way up Mount Sentinel.
    town: ['#16060c', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6d8b8', r: '#4a5060' };
      return hall(30, 220, 500, { ...o, rt: 'hip', rh: 40, win: 'a', fl: 3, n: 8 }) + tower(110, 60, 380, { ...o, clk: 1, bel: 2, win: 'a', top: 'pyr', th: 64, slits: 1 }) + pines([[290, 150], [330, 190], [660, 170], [900, 200], [930, 160]], '#1a3a2c');
    }, false],
    scene(S) {
      // Six hundred pounds of grizzly, and the cannon goes off right beside its ear. It likes it.
      far(S, P('M560 600L700 420L800 350L900 390L980 340V600Z', '#6a6a4a') + text(820, 450, 56, '#fff', 'M') + P('M-20 600V500L100 450L220 490L340 440L480 480L600 460V600Z', '#3a5068'));
      S.wash('#8a1a3a', 1.3);
      loom(S, (a) => bear(a, { f: '#8a5a34', fd: '#5c381e', m: '#d8ae7c', hi: '#c08a54', iris: '#ffb02e' }), { scale: 0.48 });
      guns(S, { c: '#3b4152', d: '#22262f', w: '#70002e', xs: [-10, 730], whens: [18, 40, 62] });
      S.fall('snowflake', 18, 12, 28);
      chant(S, ['GO', 'GRIZ!'], { y: 38, size: 94, colors: ['#ffb0c0', '#fff'], step: 12 });
      S.confetti(['#70002e', '#8d98ad', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
