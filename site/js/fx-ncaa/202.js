/* Tulsa's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, lancet, row, n, hall, tower, up, belfry, strikes, line, chant, far, fill } = K;
  K.college('202', {
    glow: '#1f4fa8', eyebrow: 'Golden Hurricane', icon: 'cyclone', neon: ['#ffdf8a', 'drill'],
    // McFarlin Library's collegiate Gothic front, and downtown's art deco crowns.
    town: ['#071230', '#ffe0a8', () => {
      const o = { c: '#d8c49c', d: '#a8966e', t: '#ece0c0', r: '#5a6a86' };
      return hall(10, 270, 500, { ...o, rt: 'hip', rh: 30, win: 'l', fl: 2, n: 11, gap: [96, 196] }) + R(96, 420, 100, 180, o.c) + [90, 188].map((x) => tower(x, 16, 410, { ...o, top: 'pins', th: 34 })).join('') + lancet(118, 440, 56, 100, '#ffe0a8') + line('M146 446V540M118 480H174', o.t, 4) + arch(128, 552, 36, 48, '#3a2e22') + [[720, 60, 350], [790, 50, 290], [850, 70, 390]].map(([x, w, y], i) => R(x, y, w, 600 - y, ['#8a7a60', '#a08a66', '#6a7a9a'][i]) + R(x + 8, y - 30, w - 16, 32, ['#8a7a60', '#a08a66', '#6a7a9a'][i]) + P(`M${x + 12} ${y - 30}L${x + w / 2} ${y - 84}L${x + w - 12} ${y - 30}Z`, '#5f9a8c') + row(3, x + 9, (w - 10) / 3, (a) => R(n(a), y + 12, 7, 580 - y, '#ffe0a8', 'opacity=".5"'))).join('');
    }, false],
    scene(S) {
      // A gold cyclone, eye and all, winds up over the city and the Kendall Bell rings through it.
      const turn = S.kf('to{rotate:-360deg}');
      far(S, `<g style="transform-origin:480px 420px;animation:${turn} 4s linear infinite">${row(5, 0, 72, (a) => `<path d="M480 420Q560 300 700 330Q900 380 990 190" fill="none" stroke="${(a / 72) % 2 ? '#e8b838' : '#1f4fa8'}" stroke-width="74" stroke-linecap="round" opacity=".6" transform="rotate(${a} 480 420)"/><path d="M480 420Q560 340 660 360Q800 390 900 260" fill="none" stroke="#fff3c8" stroke-width="12" stroke-linecap="round" opacity=".6" transform="rotate(${a + 20} 480 420)"/>`)}</g>`);
      belfry(S, 480, { k: 0.95 });
      strikes(S, [330, 660], '#ffdf8a', { at: 20, every: 34 });
      chant(S, ['GOLDEN', 'HURRICANE'], { y: 42, size: 68, colors: ['#ffdf8a', '#fff'], step: 13 });
      S.confetti(['#003595', '#d0b787', '#c8102e'], 20);
    },
  });
})(window.HP.fxKit);
