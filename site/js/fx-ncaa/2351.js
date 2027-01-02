/* Loyola Marymount's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, cat, hall, tower, palmRow, loom, flyover, orb, chant, text } = K;
  K.college('2351', {
    glow: '#8a0a2e', eyebrow: 'Lion on the Bluff', icon: 'lion', neon: ['#9fd0ff', 'surf'],
    // Sacred Heart Chapel's white tower on the bluff, and the big letters on the hillside.
    town: ['#14060e', '#ffe0a8', () => P('M-20 600V520Q200 470 380 540L440 600Z', '#4a5a34') + `<g transform="translate(0 -92)">${hall(40, 150, 530, { c: '#f3ead6', d: '#cfc4a8', t: '#fff', r: '#a8482f', rt: 'gable', rh: 40, win: 'a', fl: 1, n: 4 })}${tower(56, 46, 360, { c: '#f3ead6', d: '#cfc4a8', t: '#fff', r: '#a8482f', bel: 3, bh: 60, win: 'a', top: 'pyr', th: 34, slits: 2 })}</g>` + P('M-20 600V530Q200 490 440 600Z', '#5a6e3c') + text(230, 582, 50, '#fff', 'LMU') + palmRow([[690, 200], [750, 240], [900, 220]]), false],
    scene(S) {
      // He watches the jets lift off over the ocean and out-roars every one.
      orb(S, 480, 430, 170, '#ff9a5a'); S.wash('#8a0a2e', 1.2);
      loom(S, (a) => cat(a, { st: '', f: ['#9a6a34', '#d8a050', '#f0c880'], ear: '#9a6a34', br: '#e0ac5c', sh: '#9a6a34', ch: '#fff6e2', lidc: '#d8a050', iris: ['#e6f6ff', '#5ab0f0', '#0a4a8a'], mane: '#b0421a', maneD: '#6a1f0c' }), { scale: 0.42 });
      flyover(S, { c: '#e9eef5', d: '#9aa6ba', trail: ['#fff'], count: 2, y: 60, w: 120, at: 10, dur: 44, front: false });
      chant(S, ['GO', 'LIONS!'], { y: 38, size: 90, colors: ['#ffb0a0', '#9fd0ff'], step: 12 });
      S.confetti(['#ab0c2f', '#0076a5', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
