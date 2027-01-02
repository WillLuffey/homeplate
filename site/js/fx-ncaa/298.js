/* Alaska's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, pines, loom, bear, aurora, W, H, line, chant } = K;
  K.college('298', {
    glow: '#0a3a8a', eyebrow: 'Farthest north', icon: 'polar-bear', neon: ['#ffe08a', 'snowflake'],
    // UAF's hilltop in Fairbanks: the Museum of the North's white curves, and the big radar dish on the ridge.
    town: ['#051230', '#ffe0a8', () => P('M40 600V500Q60 400 130 380Q110 450 130 500L190 400Q260 400 280 470L300 600Z', '#eef2fa') + P('M190 400Q260 400 280 470L300 600H230Q240 480 190 400Z', '#c0cade') + P('M60 540H270V560H60Z', '#5a7aa8') + P('M120 560H200V600H120Z', '#ffe0a8') + P('M640 600Q780 520 980 540V600Z', '#eef2fa') + R(836, 440, 10, 100, '#8a98b0') + `<g transform="rotate(24 840 430)">${P('M770 410Q840 490 910 410Z', '#dfe6f2')}<ellipse cx="840" cy="410" rx="70" ry="12" fill="#b0bcd4"/>${line('M790 412L840 356L890 412', '#8a98b0', 3)}</g>` + pines([[690, 130], [930, 160]], '#16304a'), false],
    scene(S) {
      // Forty below, no sun till ten, and the biggest thing in the building is wide awake.
      S.wash('#1a5ac8', 1.2);
      aurora(S, ['#8affc0', '#ffe08a', '#7ab0ff']);
      loom(S, (a) => bear(a, { f: '#f4f6f8', fd: '#c0cadc', m: '#fff', hi: '#ffffff', iris: '#2a5ab0' }), { scale: 0.46 });
      S.svg(P('M-20 620V582Q160 560 300 584T620 580T980 570V620Z', '#f4f8ff'), 0, 0, W, H, '', true);
      S.fall('snowflake', 18, 14, 32);
      chant(S, ['GO', 'NANOOKS!'], { y: 40, size: 86, colors: ['#ffe08a', '#a8d0ff'], step: 12 });
      S.confetti(['#236192', '#ffcd00', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
