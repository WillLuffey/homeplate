/* Southern Illinois's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, hall, tower, gallop, orb, hound, stride, chant, far } = K;
  K.college('79', {
    glow: '#720000', eyebrow: 'Dawg Pound', icon: 'dog-face', neon: ['#ffb0b0', 'M300 80L520 470H80ZM300 80L380 470M190 275H415M135 372H468'],
    // Pulliam Hall's clock tower, and the domed lecture hall at the edge of Thompson Woods.
    town: ['#14060a', '#ffe0a8', (S) => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f3ead6', r: '#4a5060' };
      return hall(20, 250, 500, { ...o, rt: 'hip', rh: 26, win: 'a', fl: 2, n: 9 }) + tower(112, 60, 360, { ...o, clk: 1, bel: 3, win: 'a', slits: 1, top: 'pyr', th: 60 }) + P('M720 600V540Q740 470 830 468Q920 470 940 540V600Z', '#dfe3ea') + trees(S, [[680, 60], [950, 50]], '#1c3a2a');
    }, false],
    scene(S) {
      // The royal dog of Egypt, oldest breed there is. Seven thousand years of practice at being first.
      orb(S, 480, 460, 150, '#ffb05a', { rays: true }); S.wash('#720000', 1.2);
      far(S, P('M200 600L330 440L460 600Z', '#a8643a') + P('M330 440L460 600H370Z', '#7a4424') + P('M560 600L660 470L760 600Z', '#a8643a') + P('M660 470L760 600H690Z', '#7a4424'));
      gallop(S, (k, i) => hound(k, 'saluki', { f: ['#d08a48', '#f3ead6', '#9a6a40'][i], fd: ['#935a28', '#c0b498', '#5f3f24'][i], ear: ['#f0d8b0', '#d8a870', '#3a2616'][i], tip: ['#f6e6c8', '#d8a870', '#3a2616'][i], hi: '#fff0d0', collar: '#c8102e' }), { w: 330, y: 394, count: 3, gap: 270, t: 0.3, gait: stride, dust: '#e8c890' });
      chant(S, ['GO', 'DAWGS!'], { y: 38, size: 92, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#720000', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
