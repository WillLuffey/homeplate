/* UCF's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, palmRow, stars, helm, launch, line, svg, rear, chant } = K;
  K.college('2116', {
    glow: '#ba9b37', eyebrow: 'Charge on', icon: 'shooting-star', neon: ['#ffe9a0', 'planet'],
    // The Student Union by the Reflecting Pond's fountain, and the gantries out at the Cape.
    town: ['#0e0e16', '#ffe0a8', () => hall(20, 240, 510, { c: '#b0623e', t: '#f3ead6', r: '#8d98ad', rt: 'flat', fl: 2, n: 9 }) + P('M100 510Q140 430 180 510Z', '#8fc0d8') + palmRow([[20, 140], [290, 130], [660, 120]], '#12301f') + line('M900 600V300M940 600V300M900 340H940M900 400H940M900 460H940M900 520H940M900 340L940 400M940 340L900 400M900 400L940 460M940 400L900 460M900 460L940 520M940 460L900 520', '#8a5a4a', 5) + line('M700 600V330', '#c9ced8', 6) + P('M692 330L700 290L708 330Z', '#c9ced8'), false],
    scene(S) {
      // Space U: a gold knight rides the light of three launches.
      S.wash('#ba9b37', 1.3);
      launch(S, [140, 760, 620], { c: '#f6f0dc', t: '#ba9b37', k: '#15151a', w: 90, at: 8, every: 18 });
      rear(S, svg(helm({ kind: 'knight', crest: '#15151a', c: '#e8d08a', d: '#a8862e' }), 240, 240), 372, 216, 216, { at: 8, top: 376 });
      stars(S, 30);
      chant(S, ['CHARGE', 'ON!'], { y: 38, size: 88, colors: ['#ffe9a0', '#fff'], step: 12 });
      S.confetti(['#ba9b37', '#111', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
