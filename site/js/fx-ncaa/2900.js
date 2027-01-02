/* St. Thomas's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, cat, hall, tower, dome, loom, chant, far } = K;
  K.college('2900', {
    glow: '#510c76', eyebrow: 'Through the Arches', icon: 'black-cat', neon: ['#dcb0ff', 'gate'],
    // The Arches at the heart of St. Paul's campus, in gold Mankato stone.
    town: ['#10041c', '#ffe0a8', () => {
      const o = { c: '#d0b48a', d: '#9c8258', t: '#e6d2ac', r: '#5a4a5a' };
      return hall(10, 250, 510, { ...o, rt: 'gable', rh: 44, win: 'l', fl: 2, n: 9 }) + tower(40, 50, 400, { ...o, bel: 2, win: 'l', top: 'battle' }) + hall(720, 240, 510, { ...o, rt: 'gable', rh: 44, win: 'l', fl: 2, n: 9 }) + dome(890, 440, 34, { c: '#8a7a9a', t: '#e6d2ac', drum: 24 });
    }, false],
    scene(S) {
      // You walk in under the Arches as a freshman and out as a graduate. Tonight a very large tomcat holds the door.
      S.wash('#7a2aa8', 1.4);
      far(S, `${P('M270 600V396Q270 366 300 366H660Q690 366 690 396V600Z', '#d0b48a')}${P('M350 600V500Q350 396 480 390Q610 396 610 500V600Z', '#1a0828')}${P('M610 600V500Q610 396 480 390Q620 380 636 500V600Z', '#9c8258')}${row(11, 0, 1, (_, i) => `<path d="M480 372V392" stroke="#9c8258" stroke-width="4" transform="rotate(${-75 + i * 15} 480 500)"/>`)}`);
      loom(S, (a) => cat(a, { st: '', f: ['#4a4a58', '#7a7a8c', '#a8a8b8'], ear: '#4a4a58', br: '#8a8a9c', sh: '#4a4a58', ch: '#f3f3f8', lidc: '#7a7a8c', iris: ['#fff', '#c08aff', '#5a1f9a'] }), { scale: 0.36, y: 388 });
      S.fireworks([[120, 120, '#c08aff', 0], [840, 120, '#fff', 0.7]]);
      S.fall('snowflake', 18, 12, 28);
      chant(S, ['ROLL', 'TOMS!'], { y: 38, size: 94, colors: ['#dcb0ff', '#fff'], step: 12 });
      S.confetti(['#510c76', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
