/* Grand Canyon's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, gallop, orb, deer, line, chant, far } = K;
  K.college('2253', {
    glow: '#522398', eyebrow: 'Lopes up', icon: 'sunrise-over-mountains', neon: ['#d8b0ff', 'saguaro'],
    // The canyon the school is named for, its layers going purple at dusk.
    town: ['#120720', '#ffe0a8', () => P('M-20 600V430H90L110 460H190L214 510H270L300 560L350 600Z', '#a84a3a') + P('M-20 470H100L120 486H196L214 510H-20ZM-20 540H286L300 560H-20Z', '#d0724a') + P('M980 600V410H880L856 450H790L760 500H706L670 560L620 600Z', '#a84a3a') + P('M980 454H854L836 478H774L760 500H980ZM980 536H686L670 560H980Z', '#d0724a') + [[40, 430], [140, 460], [900, 410]].map(([x, y]) => line(`M${x} ${y}V${y - 40}M${x - 12} ${y - 14}V${y - 28}M${x - 12} ${y - 14}H${x}M${x + 12} ${y - 18}V${y - 32}M${x + 12} ${y - 18}H${x}`, '#2f5a3a', 8)).join(''), false],
    scene(S) {
      // Pronghorn: the fastest legs on the continent, and three sets of them have just cleared the rim.
      orb(S, 480, 440, 150, '#ff9a5a'); S.wash('#522398', 1.5);
      far(S, P('M-20 600V520L120 500L200 524L320 490L470 520L620 486L760 516L880 494L980 510V600Z', '#6a3a8a'));
      gallop(S, (k) => deer(k, { kind: 'lope', f: '#c9864a', fd: '#96582a', belly: '#fff6e6', horn: '#2a1a14' }), { w: 330, y: 378, count: 3, gap: 290, t: 0.38, dust: '#e0a0c8' });
      chant(S, ['LOPES', 'UP!'], { y: 38, size: 94, colors: ['#d8b0ff', '#fff'], step: 12 });
      S.confetti(['#522398', '#111', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
