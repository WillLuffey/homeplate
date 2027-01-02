/* Assumption's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, n, hall, tower, portico, gallop, hound, stride, line, chant, far, text } = K;
  K.college('127962', {
    glow: '#0a2a6a', eyebrow: 'Hounds out of the gate', icon: 'racing-car', neon: ['#a8c8ff', 'M60 400Q160 260 300 300T540 200M60 460Q160 320 300 360T540 260M60 520Q160 380 300 420T540 320'],
    // La Maison Francaise's brick and limestone, and the chapel's modern spire on Salisbury Street in Worcester.
    town: ['#051028', '#ffe0a8', () => hall(20, 260, 490, { c: '#a8523a', t: '#f0e8d8', r: '#4a5060', rt: 'hip', rh: 32, fl: 3, n: 9, gap: [106, 194] }) + portico(108, 84, 480, { cols: 4, h: 30 }) + tower(132, 36, 410, { c: '#f0e8d8', d: '#c9bfa8', t: '#fff', r: '#5f9a8c', bel: 2, top: 'dome', th: 30 }) + P('M760 600V530L860 460L960 530V600Z', '#c9bfa8') + P('M850 600V300L860 260L870 300V600Z', '#e6e0d0') + line('M860 262V220M848 236H872', '#ffe08a', 4) + P('M810 600V530L860 494L910 530V600Z', '#8fb0e0'), false],
    scene(S) {
      // Zero to forty-five in six strides. By the time you read this the greyhounds are on their second lap.
      S.wash('#1a4ab8', 1.2);
      const rush2 = S.kf('0%{translate:900px 0;opacity:0}20%{opacity:.9}100%{translate:-900px 0;opacity:0}');
      far(S, row(12, 380, 18, (y, i) => `<path d="M300 ${y}h${180 + (i % 4) * 60}" stroke="${i % 3 ? '#4a7ae0' : '#fff'}" stroke-width="${3 + (i % 3) * 2}" stroke-linecap="round" style="animation:${rush2} ${n(0.5 + (i % 5) * 0.1)}s linear -${n(i * 0.17)}s infinite"/>`));
      gallop(S, (k, i) => hound(k, 'greyhound', { f: ['#8a98b0', '#d8dee8', '#4a566c', '#b8a890'][i % 4], fd: ['#5c6a84', '#a4aebc', '#2c364a', '#887a62'][i % 4], hi: '#fff', collar: '#3a7ae0', marks: P('M128 60H232V136Q180 150 128 136Z', ['#1a4ab8', '#fff', '#c8a03a', '#15151a'][i % 4]) + text(182, 124, 38, ['#fff', '#1a4ab8', '#15151a', '#fff'][i % 4], String(i + 1)) }), { w: 350, y: 380, count: 4, gap: 290, t: 0.25, gait: stride, dust: '#a8c0f0' });
      chant(S, ['GO', 'HOUNDS!'], { y: 40, size: 92, colors: ['#a8c8ff', '#fff'], step: 12 });
      S.confetti(['#002b5c', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
