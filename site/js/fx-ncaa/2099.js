/* Canisius's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, glow, LIT, hall, dome, up, swoop, chant, far } = K;
  K.college('2099', {
    glow: '#0a3a7a', eyebrow: 'Golden Griffins', icon: 'snowflake', neon: ['#ffe08a', 'shield'],
    // Old Main's gilded dome over Main Street in Buffalo, and City Hall's art deco crown downtown.
    town: ['#051430', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6dcc4', r: '#4a5060' };
      return hall(20, 290, 490, { ...o, rt: 'mansard', rh: 36, win: 'a', fl: 3, n: 11, gap: [128, 206] }) + R(126, 450, 82, 150, o.c) + row(3, 136, 22, (x) => arch(x, 480, 16, 40, LIT)) + dome(167, 446, 42, { c: '#e8b71e', t: o.t, drum: 30 }) + P('M790 600V380H810V320H830V270L855 246L880 270V320H900V380H920V600Z', '#c9a878') + row(6, 800, 19, (x) => R(x, 396, 8, 200, '#4a3424')) + P('M830 270L855 246L880 270V284H830Z', '#3a8aa8');
    }, false],
    scene(S) {
      // Half eagle, half lion. It sheds snow off both halves and lands like it owns the lake.
      S.wash('#1a6ac0', 1.3); far(S, glow(480, 470, 300, 150, '#ffd87a', 0.5));
      const tail = S.kf('0%,100%{rotate:-14deg}50%{rotate:16deg}');
      swoop(S, { c1: '#f0c040', c2: '#c98a1a', fe: '#e0a020', ed: '#8a5a0a', tip: '#6a3f08', arm: '#b87a14', armHi: '#fff0b0', hd: '#ffe08a', hdEdge: '#c98a1a', brow: '#fff6d0', tail: '#ffd23f', tailHi: '#fff6c8', band: '#b87a14' }, { w: 620, y: 282 });
      up(S, `<g style="transform-origin:520px 590px;animation:${tail} 1.1s ease-in-out infinite"><path d="M520 590Q620 600 640 530Q650 470 610 470" fill="none" stroke="#c98a1a" stroke-width="15" stroke-linecap="round"/>${P('M612 450Q580 458 588 490Q610 504 630 486Q638 458 612 450Z', '#7a4a10')}</g>`, false, 300);
      S.fall('snowflake', 26, 14, 34);
      chant(S, ['GO', 'GRIFFS!'], { y: 38, size: 90, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#004a81', '#dda50f', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
