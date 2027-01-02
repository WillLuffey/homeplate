/* Florida Gulf Coast's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, hall, tower, palmRow, water, swoop, line, chant, burst } = K;
  K.college('526', {
    glow: '#0a4a8a', eyebrow: 'Wings up', icon: 'eagle', neon: ['#8fffd8', 'palm'],
    // Turquoise water and boardwalks, the Cohen Student Union's glass, and the library tower in Fort Myers.
    town: ['#04182c', '#ffe0a8', () => hall(20, 240, 500, { c: '#e6dcc4', d: '#b8a888', t: '#fff', r: '#1f8a7a', rt: 'hip', rh: 30, win: 'l', fl: 2, n: 8 }) + tower(190, 50, 400, { c: '#f0e8d4', d: '#c4b898', t: '#fff', r: '#1f8a7a', win: 'l', top: 'pyr', th: 40 }) + palmRow([[290, 130], [700, 170], [750, 130]]) + P('M780 600V450L960 410V600Z', '#8fc8e0') + row(6, 796, 30, (x, i) => line(`M${x} ${447 - i * 6.6}V600`, '#fff', 4)) + line('M780 520H960', '#fff', 4), false],
    scene(S) {
      // It dives, it hits the lagoon, and the lagoon goes up. Everyone in the first ten rows needs a towel.
      S.wash('#0a8ab0', 1.3);
      K.fountain(S, 330, '#8fffe8', 90); K.fountain(S, 630, '#8fffe8', 90);
      swoop(S, { hd: '#fff', hdEdge: '#c9d6e8', brow: '#fff', c1: '#2a7ac0', c2: '#0a4a8a', fe: '#0a5aa0', ed: '#04284c', tip: '#021830', arm: '#00356a', armHi: '#7fd0ff', tail: '#fff', tailHi: '#d8f0ff', band: '#007a53' }, { w: 640, y: 276 });
      water(S, '#1aa89a', 50);
      burst(S, 480, 560, ['#8fffe8', '#fff'], 28, 26, 300);
      chant(S, ['WINGS', 'UP!'], { y: 38, size: 96, colors: ['#8fffd8', '#fff'], step: 12 });
      S.confetti(['#00498f', '#007a53', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
