/* Wisconsin's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, columns, hall, portico, dome, risen, loom, bear, chant } = K;
  K.college('275', {
    glow: '#c5050c', eyebrow: 'Jump around!', icon: 'badger', neon: ['#ff6a6a', 'M300 300a60 60 0 1 0 1 0M300 300L140 90M300 300L220 50M300 300V40M300 300L380 50M300 300L460 90M140 90Q300 -20 460 90M120 360H480V400H120ZM170 400L120 560M430 400L480 560M200 400L240 560M400 400L360 560'],
    // Bascom Hall on its hill and the State Capitol's white granite dome at the other end of State Street.
    town: ['#20050a', '#ffe0a8', () => hall(20, 240, 490, { c: '#d8ccb2', t: '#ece2ca', r: '#7a4a3a', rt: 'hip', rh: 22, fl: 2, n: 10, gap: [90, 190] }) + portico(90, 100, 480, { c: '#ece2ca', d: '#b0a386', cols: 6, h: 26 }) + hall(700, 250, 520, { c: '#e9eef2', t: '#fff', r: '#aeb6c6', rt: 'flat', fl: 2, n: 11 }) + R(780, 470, 90, 60, '#e9eef2') + columns(8, 784, 476, 11, 44, 6, '#fff') + dome(825, 480, 42, { c: '#e9eef2', t: '#fff', drum: 24, pin: '#e8b838' }), false],
    scene(S) {
      // Between the third and the fourth, the whole upper deck leaves the ground at once.
      S.wash('#c5050c', 0.55);
      loom(S, (a) => bear(a, { f: '#8d949e', fd: '#1c1f26', hi: '#f6f8fb', m: '#f6f8fb', k: '#15151a', iris: '#c9821e' }), { scale: 0.44, x: 269, y: 262 });
      const hop = S.kf('0%,100%{translate:0 0}50%{translate:0 -46px}');
      S.add(`<div style="position:absolute;inset:0;animation:${risen(S)}"><div style="position:absolute;inset:0;animation:${hop} .46s cubic-bezier(.3,.6,.6,1) infinite"><svg width="960" height="660" viewBox="0 0 960 660">${row(3, 0, 1, (_, r) => row(26, -14 + (r % 2) * 19, 38, (x, i) => { const c = (i + r * 2) % 3 ? '#c5050c' : '#fff', y = 536 + r * 30 - ((i * 13) % 14); return `<path d="M${x} ${y + 60}V${y + 20}Q${x + 2} ${y + 2} ${x + 17} ${y + 2}Q${x + 32} ${y + 2} ${x + 34} ${y + 20}V${y + 60}Z" fill="${c}" stroke="#5a0206" stroke-width="2"/>`; }))}</svg></div></div>`, true);
      chant(S, ['JUMP', 'AROUND!'], { y: 38, size: 84, colors: ['#fff', '#ff6a6a'], step: 10 });
      S.confetti(['#c5050c', '#fff'], 34);
    },
  });
})(window.HP.fxKit);
