/* UT Martin's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, portico, swoop, flyover, chant } = K;
  K.college('2630', {
    glow: '#0a2a5a', eyebrow: 'Cleared for takeoff', icon: 'parachute', neon: ['#ffb87a', 'jet'],
    // Martin's Hall-Moody brick quad and its clock tower, and the grass strip where Navy pilots learned to fly.
    town: ['#051028', '#ffe0a8', () => hall(20, 280, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 32, fl: 2, n: 10, gap: [120, 200] }) + portico(122, 76, 486, { cols: 4, h: 30 }) + tower(144, 32, 400, { c: '#a8523a', d: '#7c3826', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 28 }) + P('M780 600V540Q850 480 930 540V600Z', '#6a7488') + P('M802 600V552Q856 510 908 552V600Z', '#ffe0a8') + R(740, 480, 5, 120, '#c9ced8') + P('M744 484L790 496L744 510Z', '#ff8200'), false],
    scene(S) {
      // The Navy trained pilots here in the war. The formation still comes over. The leader brought its own feathers.
      S.wash('#1a4a9a', 1.3);
      flyover(S, { c: '#3a5a9a', d: '#1c3060', trail: ['#ff8a2a', '#fff'], count: 5, y: 330, w: 130, at: 6, dur: 34, front: false });
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', c1: '#ffa04a', c2: '#e0661a', fe: '#ff8200', ed: '#7a3404', tip: '#0b2341', arm: '#0b2341', armHi: '#7fa8e0', tail: '#0b2341', tailHi: '#3a5a9a', band: '#ff8200' }, { w: 600, y: 280 });
      chant(S, ['GO', 'SKYHAWKS!'], { y: 40, size: 84, colors: ['#ffb87a', '#fff'], step: 12 });
      S.confetti(['#0b2341', '#ff8200', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
