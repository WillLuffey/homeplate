/* Colorado State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, portico, peaks, pines, loom, horned, guns, chant, far } = K;
  K.college('36', {
    glow: '#1e6b3a', eyebrow: 'Proud to be', icon: 'ram', neon: ['#ffe98a', 'pine'],
    // The Oval's Administration Building, with the whitewashed A on the hogback by Horsetooth Rock.
    town: ['#06180c', '#ffe0a8', () => P('M560 600L640 520L720 470L770 452L786 440L800 456L812 440L828 458L842 444L856 466L960 520V600Z', '#4a4438') + P('M740 560L768 490H784L812 560H796L789 542H763L756 560ZM768 528H784L776 506Z', '#fff') + hall(20, 260, 500, { c: '#d8ccb2', t: '#ece2ca', r: '#a8482f', rt: 'hip', rh: 26, fl: 2, n: 11, gap: [100, 196] }) + portico(98, 100, 494, { c: '#ece2ca', d: '#b0a386', cols: 6, h: 30 }) + pines([[300, 80], [330, 110], [610, 120], [580, 80]], '#173a24'), false],
    scene(S) {
      // A bighorn lowers his head over the Front Range, and somewhere a cannon agrees.
      far(S, peaks([[180, 360, 1.2], [470, 320, 1.3], [780, 350, 1.2]], '#4a5f7a', '#33455c', 0.36));
      S.wash('#1e6b3a', 1.4);
      loom(S, (a) => horned(a, { f: '#c9a67a', fd: '#8f6e48', hc: '#d8c08a', hd: '#8a6a3a', iris: '#ffb02e' }), { scale: 0.47, y: 330, roar: false });
      guns(S, { c: '#c8c372', d: '#8a8440', w: '#1e4d2b', xs: [-20, 750], whens: [24, 52] });
      chant(S, ['GO', 'RAMS!'], { y: 38, size: 92, colors: ['#ffe98a', '#fff'], step: 12 });
      S.confetti(['#1e4d2b', '#c8c372', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
