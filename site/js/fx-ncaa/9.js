/* Arizona State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, palmRow, embers, plant, tridentOf, pyro, orb, chant } = K;
  K.college('9', {
    glow: '#8c1d40', eyebrow: 'Forks up', icon: 'sun', neon: ['#ffc627', 'fork'],
    // Old Main's red-brick verandas, Hayden Butte with its gold A, and Palm Walk.
    town: ['#1f0a10', '#ffe0a8', () => P('M600 600L690 500L760 430L800 420L850 452L900 520L970 560V600Z', '#6a3a30') + P('M800 420L850 452L900 520L970 560V600H830Z', '#4e2822') + P('M776 500L794 448H808L826 500H812L808 488H794L790 500ZM797 476H805L801 462Z', '#ffc627') + hall(30, 230, 490, { c: '#a04a32', t: '#f0e2c6', r: '#5a4a48', rt: 'hip', rh: 40, fl: 3, n: 9, gap: [110, 180] }) + R(112, 470, 66, 130, '#a04a32') + P('M104 472L145 440L186 472Z', '#5a4a48') + R(24, 548, 242, 5, '#f0e2c6') + row(12, 30, 20.500, (x) => R(x, 552, 4, 48, '#f0e2c6')) + palmRow([[300, 170], [640, 150], [10, 150]], '#1f3a24'), false],
    scene(S) {
      // The sun goes down behind the Valley and a pitchfork comes down out of it, burning.
      orb(S, 480, 440, 180, '#ff8a2a', { rays: true }); S.wash('#8c1d40', 1.4);
      plant(S, tridentOf('#ffc627', '#b8860b'), 122, 480, { at: 10, h: 240, lit: '#ffc627', lean: 5 });
      pyro(S, [270, 350, 610, 690], ['#e8420f', '#ffc627', '#fff6c8'], 200);
      embers(S, 480, 560, ['#ffc627', '#ff8a2a'], 20, 240);
      chant(S, ['FORKS', 'UP!'], { y: 38, size: 92, colors: ['#ffc627', '#fff'], step: 12 });
      S.confetti(['#8c1d40', '#ffc627'], 16);
    },
  });
})(window.HP.fxKit);
