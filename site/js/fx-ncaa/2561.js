/* Siena's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, portico, peaks, pines, up, loom, W, H, chant, far, n, dot, line, halves } = K;
  /** A round, kind eye, drawn about its own middle; `hood` is the colour of the lid that blinks over it. */
  const eye = (x, y, r, a, iris, hood) => `<g transform="translate(${x} ${y})">${dot(0, 0, r + 7, '#0c0710')}${dot(0, 0, r, '#fffaf0')}<g style="${a.look}">${dot(0, 2, n(r * 0.86), iris)}${dot(0, 2, n(r * 0.5), '#0c0710')}${dot(n(r * 0.32), n(-r * 0.3), n(r * 0.24), '#fff')}${dot(n(-r * 0.3), n(r * 0.42), n(r * 0.12), '#fff')}</g><circle r="${r + 7}" fill="${hood}" style="transform-origin:0px ${-r - 7}px;${a.lid}"/></g>`;
  /** A Saint Bernard head on: hanging ears, a dark mask either side of a white blaze, and a great soft muzzle. */
  const bernard = (a) => {
    const r = '#b0602e', d = '#5f3018', w = '#fffaf0', s = '#dccbb4', ink = 'stroke="#2a1810" stroke-width="6" stroke-linejoin="round"';
    const body = P('M0 300Q190 290 290 390L336 404L330 430Q392 480 400 560L436 580L414 610Q440 700 440 900H0', r, ink) + P('M0 380Q130 380 170 480L150 520L196 560L160 600L200 660L170 720L190 900H0Z', w) + P('M170 480L150 520L196 560L160 600L200 660L170 720L190 900H150L132 720L158 656L124 600L152 562L118 520L140 470Z', s);
    const skull = P('M0 22Q130 12 196 96Q244 190 226 290Q206 390 130 430H0', r, ink) + P('M64 214Q92 130 176 126Q232 180 226 290Q216 352 178 388Q112 340 64 214Z', d) + P('M0 25Q52 26 46 100Q40 180 62 236L96 300H0Z', w) + line('M82 130Q112 104 156 122', '#7d4320', 9) + line('M30 150Q36 180 30 206', s, 6);
    const ear = P('M168 84Q248 62 292 142Q332 250 296 352Q270 404 238 368Q196 300 200 200Q196 130 168 84Z', d, ink) + P('M236 110Q288 160 292 250Q296 320 274 360Q262 250 236 110Z', '#7d4320');
    const jaw = P('M0 400H140Q134 540 70 556H0', '#3a0a14', ink) + P('M0 556Q70 556 118 500L138 440Q156 540 84 584Q44 600 0 600', w, ink) + P('M0 440Q56 426 68 470Q72 560 48 590Q24 608 0 608Z', '#f08a98') + line('M0 456V590', '#c85a6c', 5);
    const muzzle = P('M0 244Q92 232 146 306Q206 396 180 474Q150 512 106 478Q66 444 0 440', w, ink) + P('M180 474Q150 512 106 478Q66 444 0 440V426Q72 430 116 462Q150 486 168 440Q182 400 168 348Q194 420 180 474Z', s) + P('M0 250Q66 240 88 276Q86 318 32 336L0 340Z', '#1a1214') + P('M8 260Q52 250 66 272Q38 284 8 278Z', '#8d7c84') + P('M32 312Q58 296 72 308Q60 328 40 328Z', '#000') + line('M0 340V436', '#1a1214', 7) + [[92, 372], [122, 388], [98, 406], [130, 420]].map(([x, y]) => dot(x, y, 4.5, '#a8927a')).join('');
    const bag = P('M88 250Q128 282 170 248Q160 284 128 284Q100 280 88 250Z', '#c87a6a');
    return `<g transform="translate(480 0)">${halves(body + skull + ear)}${line('M0 60V250M0 470V900', w, 6)}${eye(-128, 222, 30, a, '#7a4420', d)}${eye(128, 222, 30, a, '#7a4420', d)}${halves(bag)}<clipPath id="fx-chops"><path d="M-320 424H320V760H-320Z"/></clipPath><g clip-path="url(#fx-chops)"><g style="${a.jaw}">${halves(jaw)}</g></g>${halves(muzzle)}</g>`;
  };
  K.college('2561', {
    glow: '#0a5a44', eyebrow: 'Saint Bernard to the rescue', icon: 'snow-capped-mountain', neon: ['#ffe08a', 'shield'],
    // Siena Hall's long front and green-roofed lantern on the Loudonville quad, with the chapel's tall cross.
    town: ['#04160f', '#ffe0a8', () => hall(20, 280, 490, { c: '#a8523a', t: '#f6f0e2', r: '#5f9a8c', rt: 'hip', rh: 32, fl: 3, n: 10, gap: [120, 200] }) + portico(122, 76, 478, { cols: 4, h: 28 }) + tower(144, 32, 400, { c: '#f6f0e2', d: '#cfc8b4', t: '#fff', r: '#5f9a8c', bel: 2, clk: 1, top: 'dome', th: 30 }) + hall(740, 220, 510, { c: '#a8523a', t: '#f6f0e2', rt: 'flat', fl: 2, n: 8 }) + pines([[700, 180], [940, 170]], '#12302a'), false],
    scene(S) {
      // Deep snow, no visibility, hope fading. Then, in the distance, a very large dog with a very small barrel.
      S.wash('#0a8a64', 1.3);
      far(S, peaks([[200, 390, 1.3], [480, 330, 1.2], [780, 380, 1.3]], '#4a6a7a', '#33505f', 0.6));
      loom(S, bernard, { scale: 0.34, y: 368 });
      const sway = S.kf('0%,100%{rotate:-7deg}50%{rotate:7deg}');
      up(S, `<g style="transform-origin:480px 560px;animation:${sway} 1.2s ease-in-out infinite">${P('M436 566Q430 588 436 612H524Q530 588 524 566Z', '#8a5a34')}${R(446, 564, 8, 50, '#eea60f')}${R(506, 564, 8, 50, '#eea60f')}${R(474, 556, 12, 12, '#3a2414')}</g>`, true, 300);
      S.svg(P('M-20 620V586Q120 566 260 584T560 582T980 576V620Z', '#f4f8fc'), 0, 0, W, H, '', true);
      S.fall('snowflake', 26, 14, 34);
      chant(S, ['GO', 'SAINTS!'], { y: 38, size: 92, colors: ['#ffe08a', '#8fe0c0'], step: 12 });
      S.confetti(['#006b54', '#eea60f', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
