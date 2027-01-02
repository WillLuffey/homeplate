/* Southern Indiana's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, swoop, line, chant, far } = K;
  K.college('88', {
    glow: '#0a2a6a', eyebrow: 'Hear it scream', icon: 'loudspeaker', neon: ['#ffb8c0', 'M300 60L460 540H140ZM300 60V540M240 240H360M200 360H400M165 465H435'],
    // The Cone: ninety-six feet of white steel standing over the University Center in Evansville.
    town: ['#051028', '#ffe0a8', () => hall(20, 300, 530, { c: '#c9b8a0', d: '#96856c', t: '#f0e8d8', rt: 'flat', win: 'l', fl: 1, n: 11 }) + P('M90 530L164 300H178L252 530Z', '#e8ecf4') + P('M171 300H178L252 530H190Z', '#b0b8ca') + row(6, 340, 34, (y) => line(`M${n(164 - (y - 300) * 0.322)} ${y}H${n(178 + (y - 300) * 0.322)}`, '#8a93a8', 2.5)) + R(156, 288, 30, 12, '#e8ecf4') + hall(760, 200, 510, { c: '#a8523a', t: '#f0e8d8', rt: 'flat', fl: 2, n: 7 }) + R(820, 470, 70, 130, '#8fc0e0') + line('M820 505H890M820 540H890M855 470V600', '#fff', 3), false],
    scene(S) {
      // You hear it before you see it. Most people in the front rows wish it were the other way round.
      S.wash('#1a4ab8', 1.2);
      const wave = S.kf('0%{scale:.1;opacity:0}12%{opacity:1}100%{scale:1.8;opacity:0}');
      far(S, row(6, 0, 1, (_, i) => `<circle cx="480" cy="410" r="300" fill="none" stroke="${['#ff5a6a', '#fff', '#5a9aff'][i % 3]}" stroke-width="10" style="transform-origin:480px 410px;animation:${wave} 1.8s ease-out -${n(i * 0.3)}s infinite"/>`));
      const shake = S.kf('0%,100%{translate:0 0}25%{translate:-3px 2px}75%{translate:3px -2px}');
      S.front.push(`<div style="position:absolute;inset:0;animation:${shake} .12s linear infinite">`);
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', c1: '#d8303f', c2: '#8a0a1a', fe: '#0a2a6a', ed: '#041030', tip: '#020818', arm: '#051a4a', armHi: '#fff', tail: '#fff', tailHi: '#fff', band: '#cf102d' }, { w: 620, y: 274 });
      S.front.push('</div>');
      chant(S, ['GO', 'EAGLES!'], { y: 38, size: 92, colors: ['#ffb8c0', '#fff'], step: 12 });
      S.confetti(['#002856', '#cf102d', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
