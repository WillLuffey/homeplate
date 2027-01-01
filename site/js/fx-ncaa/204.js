/* Oregon State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, hills, hall, tower, pines, up, line, dot, act, svg, chant, burst, text, fill } = K;
  K.college('204', {
    glow: '#dc4405', eyebrow: 'Chainsaw time', icon: 'beaver', neon: ['#ffa06a', 'axes'],
    // Weatherford Hall's long brick front and central tower, and the firs of the Coast Range.
    town: ['#1a0a04', '#ffe0a8', () => hills([[40, 520], [300, 480], [560, 530], [800, 470], [960, 500]], '#1c3a2c') + hall(10, 280, 500, { rt: 'hip', rh: 30, win: 'a', fl: 3, n: 12, r: '#4a5060', gap: [112, 182] }) + R(108, 430, 78, 170, '#a8482f') + R(100, 422, 94, 10, '#f3ead6') + tower(124, 46, 370, { bel: 2, top: 'dome', th: 34, c: '#f3ead6', d: '#cfc4ac', r: '#5f9a8c' }) + arch(128, 530, 38, 70, '#2a1410') + pines([[690, 170], [740, 210], [800, 180], [860, 230], [920, 190], [640, 130]], '#173826'), false],
    scene(S) {
      // The saw starts on the third pull and goes straight through a Douglas fir.
      S.wash('#dc4405', 1.1);
      const run = S.kf('from{stroke-dashoffset:0}to{stroke-dashoffset:-40}'), buzz = S.kf('0%,100%{translate:0 0;rotate:-.5deg}50%{translate:-3px 2px;rotate:.5deg}');
      up(S, `${P('M250 500H720V590H250Z', '#7a4a2a')}<ellipse cx="250" cy="545" rx="26" ry="45" fill="#e3bd86"/><ellipse cx="250" cy="545" rx="15" ry="27" fill="none" stroke="#a8743f" stroke-width="4"/><ellipse cx="720" cy="545" rx="26" ry="45" fill="#5e3820"/>${line('M300 520H480M330 548H560M290 572H420M600 528H700M590 566H680', '#4e2c17', 4)}`, false);
      const saw = svg(`<g style="animation:${buzz} .08s linear infinite">${P('M176 78H440Q470 78 470 98Q470 118 440 118H176Z', '#c9ced8')}<path d="M176 74H440Q474 74 474 98Q474 122 440 122H176Z" fill="none" stroke="#2a2e38" stroke-width="9" stroke-dasharray="14 6" style="animation:${run} .1s linear infinite"/>${P('M20 62Q24 46 44 46H168Q186 46 186 66V134Q186 150 168 150H44Q24 150 20 134Z', '#dc4405')}${P('M20 110H186V134Q186 150 168 150H44Q24 150 20 134Z', '#15151a')}${line('M50 48Q40 8 90 8H140Q176 10 170 48', '#15151a', 15)}${line('M22 78Q-26 70 -20 112Q-12 146 24 138', '#15151a', 15)}${text(102, 100, 34, '#fff', 'OSU')}${dot(160, 74, 10, '#c9ced8')}</g>`, 480, 160);
      act(S, saw, 440, 147, [[0, 1100, 280, 30], [6, 1100, 280, 30], [16, 420, 340, -14], [22, 410, 372, -22], [44, 404, 424, -24], [50, 404, 424, -24], [54, 420, 350, -14], [60, 400, 372, -22], [80, 396, 430, -24], [84, 420, 350, -10], [96, 1100, 300, 30], [100, 1100, 300, 30]]);
      [22, 30, 38, 60, 68].forEach((a) => burst(S, 500, 530, ['#f0d3a2', '#e3bd86', '#fff'], a, 9, 220));
      S.pulse('beaver', 110, 480, 110, 8, 0.5);
      chant(S, ['GO', 'BEAVS!'], { y: 38, size: 90, colors: ['#fff', '#ffa06a'], step: 12 });
      S.confetti(['#dc4405', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
