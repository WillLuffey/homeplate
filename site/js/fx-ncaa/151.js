/* East Carolina's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, lights, volley, hall, stand, water, up, galleon, orb, line, dot, act, svg, chant } = K;
  K.college('151', {
    glow: '#592a8a', eyebrow: 'No quarter', icon: 'pirate-ship', neon: ['#ffd24d', 'anchor'],
    // The cupola on the campus mall and the skull-and-crossbones over Dowdy-Ficklen.
    town: ['#140a26', '#ffe0a8', (S) => hall(20, 200, 520, { rt: 'hip', rh: 30, fl: 2, r: '#4a3436' }) + R(70, 560, 90, 40, '#c9ced8') + row(4, 78, 22, (x) => R(x, 470, 8, 90, '#f6f0e2')) + R(68, 462, 94, 9, '#f6f0e2') + P('M68 462Q72 404 115 398Q158 404 162 462Z', '#d8b04a') + line('M115 398V370', '#d8b04a', 4) + stand(S, 720, 965, 560, 430, ['#592a8a', '#ffc72c', '#592a8a'], '#3a2a4a') + lights(780, 370), false],
    scene(S) {
      // A galleon under purple canvas comes up the Tar with every gun on that side firing.
      S.wash('#592a8a', 1.4); orb(S, 300, 420, 120, '#ffe9b0');
      const roll = S.kf('0%,100%{rotate:-3deg}50%{rotate:3deg;translate:0 -8px}');
      const skull = `${dot(150, 84, 15, '#fff')}${R(142, 92, 16, 11, '#fff')}${dot(145, 84, 4, '#2a1040')}${dot(155, 84, 4, '#2a1040')}${line('M132 108L168 120M168 108L132 120', '#fff', 5)}`;
      act(S, `<div style="width:100%;height:100%;transform-origin:50% 90%;animation:${roll} 2s ease-in-out infinite">${svg(galleon({ sail: '#592a8a', stripe: '#ffc72c', flag: '#ffc72c', mark: skull }), 300, 260)}</div>`, 380, 330, [[0, -800, 284], [4, -800, 284], [34, 250, 284], [66, 320, 284], [96, 1400, 284], [100, 1400, 284]]);
      volley(S, 560, 470, [34, 46, 58]); volley(S, 480, 480, [40, 52, 64]);
      water(S, '#2a1a5a', 62);
      chant(S, ['ARGH!', 'PIRATES!'], { y: 40, size: 80, colors: ['#ffd24d', '#fff'], step: 13 });
      S.confetti(['#592a8a', '#ffc72c'], 16);
    },
  });
})(window.HP.fxKit);
