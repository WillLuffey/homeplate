/* Boston University's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, water, loom, line, chant, n, dot, halves } = K;
  /** A round, kind eye, drawn about its own middle; `hood` is the colour of the lid that blinks over it. */
  const eye = (x, y, r, a, iris, hood) => `<g transform="translate(${x} ${y})">${dot(0, 0, r + 7, '#0c0710')}${dot(0, 0, r, '#fffaf0')}<g style="${a.look}">${dot(0, 2, n(r * 0.86), iris)}${dot(0, 2, n(r * 0.5), '#0c0710')}${dot(n(r * 0.32), n(-r * 0.3), n(r * 0.24), '#fff')}${dot(n(-r * 0.3), n(r * 0.42), n(r * 0.12), '#fff')}</g><circle r="${r + 7}" fill="${hood}" style="transform-origin:0px ${-r - 7}px;${a.lid}"/></g>`;
  /** A Boston terrier head on: a round black head, white blaze and muzzle, and a great pair of upright ears. */
  const boston = (a) => {
    const k = '#2b2b36', d = '#14141b', w = '#f8f6f2', s = '#cfc8c4', ink = 'stroke="#08080c" stroke-width="6" stroke-linejoin="round"';
    const body = P('M0 380Q170 380 270 500Q330 580 340 900H0', k, ink) + P('M0 440Q110 440 130 580Q130 760 90 900H0Z', w) + line('M262 560Q292 640 290 720', d, 8);
    const ear = P('M96 130Q104 0 226 -66Q296 40 238 206Z', k, ink) + P('M142 116Q152 26 220 -18Q256 62 214 166Z', '#c98f88');
    const skull = P('M0 44Q120 34 196 112Q262 190 246 300Q226 400 130 430H0', k, ink) + P('M246 300Q226 400 130 430L90 420Q196 380 222 220Q246 250 246 300Z', d) + P('M0 47Q24 48 22 96Q18 176 42 236L84 290H0Z', w) + line('M74 128Q116 112 160 138', '#4a4a5a', 8);
    const jaw = P('M0 380H128Q126 500 64 528Q30 538 0 538', '#3a0a14', ink) + P('M0 440Q52 426 66 462Q62 512 0 520Z', '#f08a98') + line('M0 448V510', '#c85a6c', 5) + P('M0 512Q60 510 108 452L124 400Q142 500 78 546Q40 564 0 564', w, ink);
    const muzzle = P('M0 262Q84 246 136 304Q176 366 148 424Q108 458 56 444Q20 430 0 420', w, ink) + P('M148 424Q108 458 56 444Q20 430 0 420V408Q70 430 110 414Q150 390 150 340Q170 390 148 424Z', s) + P('M0 266Q56 258 72 286Q70 322 26 336L0 340Z', '#15151a') + P('M8 274Q44 268 54 282Q32 290 8 286Z', '#8a8d98') + P('M28 314Q48 300 60 310Q50 328 34 326Z', '#000') + line('M0 340V418', '#15151a', 7) + [[78, 366], [104, 378], [84, 396]].map(([x, y]) => dot(x, y, 4, '#8d8684')).join('');
    return `<g transform="translate(480 0)">${halves(body + ear + skull)}${line('M0 60V250M0 470V900', w, 6)}${eye(-136, 216, 42, a, '#5a3218', k)}${eye(136, 216, 42, a, '#5a3218', k)}<clipPath id="fx-chops"><path d="M-320 410H320V760H-320Z"/></clipPath><g clip-path="url(#fx-chops)"><g style="${a.jaw}">${halves(jaw)}</g></g>${halves(muzzle)}</g>`;
  };
  K.college('104', {
    glow: '#a00a14', eyebrow: 'Rhett’s town', icon: 'dog-face', neon: ['#ffb0b0', 'oars'],
    // Marsh Chapel's Gothic front on Commonwealth Avenue, and the red triangle sign over Kenmore Square.
    town: ['#140608', '#ffe0a8', () => {
      const o = { c: '#c9bfa8', d: '#968c76', t: '#e6dcc4', r: '#5c6676' };
      return hall(20, 90, 490, { ...o, rt: 'flat', win: 'l', fl: 2, n: 3 }) + hall(110, 90, 470, { ...o, rt: 'gable', rh: 54, win: 'l', fl: 1, n: 3 }) + P('M130 560V500Q155 462 180 500V560Z', '#8a3a5a') + tower(134, 42, 400, { ...o, bel: 2, win: 'l', top: 'pins', th: 30 }) + hall(200, 90, 490, { ...o, rt: 'flat', win: 'l', fl: 2, n: 3 }) + hall(720, 240, 510, { c: '#a8523a', t: '#e6dcc4', rt: 'flat', fl: 3, n: 8 }) + R(790, 380, 110, 120, '#f6f2ea') + P('M845 396L886 470H804Z', '#e0202c') + line('M800 510V500M890 510V500', '#8d98ad', 6);
    }, false],
    scene(S) {
      // Black coat, white blaze, ears like radar dishes. Boston's own terrier, one size larger than Boston.
      S.wash('#cc0000', 1.2);
      loom(S, boston, { scale: 0.4, y: 382 });
      S.fall('snowflake', 12, 12, 24);
      water(S, '#2a3a6a', 40);
      chant(S, ['GO', 'B-U!'], { y: 38, size: 96, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#cc0000', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
