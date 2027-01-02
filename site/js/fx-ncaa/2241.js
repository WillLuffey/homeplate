/* Gardner-Webb's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, pines, water, loom, bulldog, smoke, chant } = K;
  K.college('2241', {
    glow: '#7a0a1a', eyebrow: 'Boiling over', icon: 'water-pistol', neon: ['#ffb0a0', 'bone'],
    // Gardner-Webb's white chapel spire and the Lake Hollifield carillon in Boiling Springs.
    town: ['#14060a', '#ffe0a8', () => hall(20, 220, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'gable', rh: 54, win: 'a', fl: 1, n: 7 }) + portico(70, 110, 490, { cols: 4, h: 40 }) + tower(104, 42, 400, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#e8ecf2', bel: 2, win: 'a', top: 'spire', th: 120 }) + R(830, 380, 12, 220, '#a8523a') + R(878, 380, 12, 220, '#7c3826') + R(822, 366, 76, 16, '#fff') + P('M822 366L860 330L898 366Z', '#4a5060') + R(830, 440, 60, 8, '#fff') + row(3, 846, 14, (x) => P(`M${x - 5} 428Q${x - 5} 410 ${x} 408Q${x + 5} 410 ${x + 5} 428Z`, '#e8b838')) + pines([[750, 190], [940, 200]], '#12302a'), false],
    scene(S) {
      // The town really is called Boiling Springs. The bulldog really does run through it.
      S.wash('#b0142a', 1.2);
      K.fountain(S, 300, '#dff6ff', 110); K.fountain(S, 480, '#dff6ff', 130); K.fountain(S, 660, '#dff6ff', 110);
      loom(S, (a) => bulldog(a, { f: '#e8c89a', fd: '#b08a5a', p: '#fff', collar: '#c8102e', stud: '#15151a' }), { scale: 0.45, hinge: 480 });
      smoke(S, ['#e8f4ff'], 10);
      water(S, '#4a9ac8', 34);
      chant(S, ["RUNNIN'", 'BULLDOGS!'], { y: 46, size: 70, colors: ['#ffb0a0', '#fff'], step: 12 });
      S.confetti(['#bf2f37', '#15151a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
