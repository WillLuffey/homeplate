/* Northwestern's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, glow, n, hall, tower, up, line, dot, chant, text, fill } = K;
  K.college('77', {
    glow: '#4e2a84', eyebrow: 'Shake the keys', icon: 'key', neon: ['#b794ff', 'claw'],
    // University Hall's Joliet limestone tower, the Weber Arch and the Crown clock that burns purple after a win.
    town: ['#120a26', '#ffe0a8', () => {
      const o = { c: '#cdbf98', d: '#a39470', t: '#e6dab8', r: '#5a5f70' };
      return hall(20, 200, 500, { ...o, rt: 'gable', rh: 54, win: 'l', fl: 2, n: 7 }) + tower(40, 54, 340, { ...o, bel: 2, win: 'l', top: 'spire', th: 90, slits: 2, clk: 1 }) + R(868, 250, 44, 350, '#3a3550') + R(900, 250, 12, 350, '#28243c') + row(8, 0, 1, (_, i) => R(868, 320 + i * 34, 32, 3, '#5a5478')) + dot(890, 282, 17, '#c9a8ff') + line('M890 272V282L898 286', '#28243c', 3) + glow(890, 282, 60, 50, '#8a5cff', 0.7)
        + R(690, 420, 28, 180, '#8a5a44') + R(816, 420, 28, 180, '#8a5a44') + P('M690 430Q767 360 844 430V450Q767 384 690 450Z', '#e6dab8') + text(767, 426, 15, '#4e2a84', 'NORTHWESTERN');
    }, false],
    scene(S) {
      // Every key ring in the place goes up and shakes.
      S.wash('#4e2a84', 0.9); S.spots('#7a4cc9', 2.4);
      const shake = S.kf('0%,100%{rotate:-16deg}50%{rotate:16deg}'), jig = S.kf('0%,100%{rotate:20deg}50%{rotate:-20deg}');
      const key = (a, c, d) => `<g transform="rotate(${a})"><g style="animation:${jig} .3s ease-in-out infinite">${P('M-9 30H9V118H-9Z', c)}${P('M9 84H30V96H20V104H28V116H9Z', c)}<circle cy="18" r="22" fill="none" stroke="${c}" stroke-width="12"/>${line('M3 36V112', d, 4)}</g></g>`;
      up(S, [[120, 480, 0.9], [300, 440, 1.1], [480, 410, 1.4], [660, 440, 1.1], [840, 480, 0.9]].map(([x, y, k], i) => `<g transform="translate(${x} ${y}) scale(${k})"><g style="animation:${shake} ${n(0.34 + i * 0.04)}s ease-in-out infinite"><circle r="26" fill="none" stroke="#c9ced8" stroke-width="6"/>${key(-34, '#e8b838', '#a8801e')}${key(0, '#c9ced8', '#8d98ad')}${key(34, '#b794ff', '#7a4cc9')}</g></g>`).join(''));
      chant(S, ['GO', 'U', 'NORTH', 'WESTERN'], { y: 42, size: 62, colors: ['#fff', '#b794ff'], step: 9 });
      S.confetti(['#4e2a84', '#b794ff', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
