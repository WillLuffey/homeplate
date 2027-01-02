/* Wofford's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, glow, hall, tower, portico, gallop, hound, chant, far } = K;
  K.college('2747', {
    glow: '#6a5a2a', eyebrow: 'Terriers off the leash', icon: 'guide-dog', neon: ['#ffe08a', 'paw'],
    // Main Building's twin towers in Spartanburg, the college's two white steeples since 1854.
    town: ['#100c06', '#ffe0a8', () => {
      const o = { c: '#f0e6cc', d: '#c4b48c', t: '#fff', r: '#5a4a44' };
      return hall(20, 290, 490, { ...o, rt: 'hip', rh: 30, win: 'a', fl: 3, n: 11, gap: [104, 226] }) + R(120, 470, 90, 130, o.c) + portico(124, 82, 490, { cols: 4, h: 30 }) + [100, 196].map((x) => tower(x, 36, 400, { ...o, win: 'a', bel: 2, top: 'pyr', th: 50 })).join('') + hall(760, 200, 520, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'gable', rh: 44, win: 'a', fl: 1, n: 7 });
    }, false],
    scene(S) {
      // Small dogs. Enormous opinion of themselves. Correct so far.
      S.wash('#b8963a', 1.1);
      gallop(S, (k, i) => hound(k, { f: ['#f8f4ea', '#2a2420', '#f8f4ea', '#c89a5a'][i % 4], fd: ['#cfc6b2', '#120e0c', '#cfc6b2', '#8f6a34'][i % 4], hi: '#fff', ear: ['#2a2420', '#8a5a2a', '#c89a5a', '#4a3018'][i % 4], collar: '#ffd23f' }) + (i % 4 === 0 ? P('M150 74Q200 60 240 76Q244 118 200 124Q150 118 150 74Z', '#2a2420') : i % 4 === 2 ? P('M120 78Q170 62 200 80Q200 118 160 122Q118 112 120 78Z', '#c89a5a') : ''), { w: 300, y: 410, count: 4, gap: 240, t: 0.27, dust: '#e8d8a8' });
      far(S, glow(480, 560, 420, 130, '#ffd87a', 0.5));
      chant(S, ['GO', 'TERRIERS!'], { y: 40, size: 86, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#886e4c', '#15151a', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
