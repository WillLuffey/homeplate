/* Fordham's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, hall, tower, swing, loom, horned, W, H, line, dot, chant } = K;
  K.college('2230', {
    glow: '#860038', eyebrow: 'Fordham Road', icon: 'ram', neon: ['#ffb0c8', 'bell'],
    // Keating Hall's clock tower at the end of Edwards Parade.
    town: ['#1a060e', '#ffe0a8', (S) => {
      const o = { c: '#a8a294', d: '#77715f', t: '#c9c2b0', r: '#4a5a5a' };
      return hall(10, 280, 500, { ...o, rt: 'battle', win: 'l', fl: 2, n: 11 }) + tower(108, 84, 340, { ...o, clk: 1, bel: 3, bh: 50, win: 'l', top: 'crown', slits: 1 }) + line('M150 322V282', '#c9c2b0', 5) + trees(S, [[680, 60], [740, 70]], '#1f3a2a') + hall(780, 190, 510, { ...o, rt: 'hip', rh: 34, win: 'l', fl: 2, n: 7 });
    }, false],
    scene(S) {
      // A ship's bell off a captured freighter hangs by the gym. The senior captain rings it, and the ram hears.
      S.wash('#860038', 1.4);
      loom(S, (a) => horned(a, { horn: 'ram', f: '#ece4d4', fd: '#b8ac94', iris: '#ffb02e' }), { scale: 0.48 });
      S.svg(`<g style="transform-origin:150px 40px;animation:${swing(S, 26, 0.9)}">${P('M134 40H166Q174 92 206 134H94Q126 92 134 40Z', '#d8a83a')}${P('M156 40H166Q174 92 206 134H182Q160 90 156 40Z', '#a87818')}${dot(150, 142, 14, '#5a3a14')}</g><g style="transform-origin:810px 40px;animation:${swing(S, 26, 0.9)}">${P('M794 40H826Q834 92 866 134H754Q786 92 794 40Z', '#d8a83a')}${P('M816 40H826Q834 92 866 134H842Q820 90 816 40Z', '#a87818')}${dot(810, 142, 14, '#5a3a14')}</g>`, 0, 0, W, H, '', true);
      chant(S, ['GO', 'RAMS!'], { y: 42, size: 80, colors: ['#ffb0c8', '#fff'], step: 12 });
      S.confetti(['#860038', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
