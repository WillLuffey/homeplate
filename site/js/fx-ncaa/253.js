/* Southern Utah's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, strikes, line, chant, burst, far } = K;
  K.college('253', {
    glow: '#a01020', eyebrow: 'Thunder in the red rocks', icon: 'cloud-with-lightning', neon: ['#ffb0a0', 'feather'],
    // Old Main in Cedar City, and the timbered Shakespeare stage a block away.
    town: ['#16060a', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6d8b8', r: '#4a5060' };
      return hall(20, 200, 500, { ...o, rt: 'hip', rh: 36, win: 'a', fl: 2, n: 7 }) + tower(100, 40, 430, { c: '#f3ead6', d: '#cfc4a8', bel: 2, top: 'pyr', th: 40 }) + R(740, 440, 210, 160, '#f0e2c0') + line('M740 440H950M740 500H950M740 556H950M770 440V600M810 440V600M850 440V600M890 440V600M930 440V600M740 500L770 440M950 500L930 440', '#4a2c16', 8) + P('M726 442L845 380L964 442Z', '#8a6a3a') + R(826, 556, 40, 44, '#2a1810');
    }, false],
    scene(S) {
      // Cedar Breaks at ten past midnight, lit from above, one crack at a time.
      far(S, P('M-20 600V420L40 400L70 470L110 380L150 460L190 400L240 500L300 440L350 390L390 480L430 400L470 470L520 380L560 480L610 410L650 480L700 400L760 460L820 390L880 470L930 400L980 440V600Z', '#c0482c') + P('M-20 600V500L60 470L110 520L160 460L230 540L330 480L390 540L440 470L500 530L560 470L640 540L720 480L800 530L880 480L980 520V600Z', '#8a2a1c') + row(14, 20, 70, (x) => line(`M${x} 470h34`, '#e88a5a', 4)));
      S.wash('#d01030', 0.9);
      strikes(S, [480, 180, 760, 330, 620, 480], '#ffe9d8', { at: 6, every: 14, front: true });
      burst(S, 480, 560, ['#ff9a5a', '#fff', '#c0482c'], 8, 18, 240); burst(S, 480, 560, ['#ff9a5a', '#fff', '#c0482c'], 66, 18, 240);
      S.fall('droplet', 30, 8, 14, [0.4, 0.7], 0);
      chant(S, ['GO', 'T-BIRDS!'], { y: 40, size: 88, colors: ['#ffb0a0', '#fff'], step: 12 });
      S.confetti(['#a01020', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
