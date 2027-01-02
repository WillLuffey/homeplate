/* Duke's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, trees, glow, W, H, LOOP, line, chant, text } = K;
  K.college('150', {
    glow: '#1d4fc0', eyebrow: 'Burn the benches', icon: 'smiling-face-with-horns',
    neon: ['#5f8fff', 'M300 580V160M300 20L345 120H320V160H280V120H255ZM120 130V250Q130 340 300 340Q470 340 480 250V130M120 40L165 140H75ZM480 40L525 140H435ZM240 470H360M270 580H330'],
    // Duke Chapel's single Gothic tower with its four pinnacles and the nave's pointed window, and Cameron Indoor Stadium.
    town: ['#050d2a', '#9fc4ff', (S) => {
      const stone = '#9b968a', light = '#c6c1b2';
      const chapel = R(108, 340, 76, 260, stone) + R(104, 420, 10, 180, light) + R(178, 420, 10, 180, light)
        + row(4, 104, 25, (x, i) => R(x, i === 0 || i === 3 ? 318 : 330, 9, i === 0 || i === 3 ? 30 : 18, light) + P(`M${x - 1} ${i === 0 || i === 3 ? 318 : 330}L${x + 4.5} ${i === 0 || i === 3 ? 282 : 312}L${x + 10} ${i === 0 || i === 3 ? 318 : 330}Z`, light))
        + lancet(122, 354, 20, 84, '#16204a') + lancet(150, 354, 20, 84, '#16204a') + line('M122 392H142M150 392H170', light, 2) + lancet(128, 464, 11, 62, '#ffd9a0') + lancet(153, 464, 11, 62, '#ffd9a0') + lancet(131, 548, 30, 52, '#1a1410')
        + P('M186 600V500L240 464L294 500V600Z', stone) + lancet(222, 508, 36, 76, '#9fc4ff') + line('M240 512V584M222 548H258', '#2a3a6a', 2) + line('M240 464V446M233 452H247', light, 3)
        + R(46, 520, 62, 80, '#86816f') + row(2, 56, 26, (x) => lancet(x, 536, 14, 40, '#ffd9a0'));
      const cameron = P('M700 600V508L740 482H892L932 508V600Z', '#8f8a7c') + R(724, 470, 184, 16, light) + text(816, 483, 13, '#00206a', 'CAMERON INDOOR') + P('M740 470L816 438L892 470Z', '#5a6478')
        + row(5, 736, 34, (x) => lancet(x, 508, 20, 44, '#9fc4ff')) + row(3, 770, 36, (x) => lancet(x, 584, 20, 16, '#1a1410'));
      return chapel + cameron + trees(S, [[316, 20], [668, 26], [944, 22]], '#0c2418');
    }, false],
    scene(S) {
      // After a big win the benches burn: a bonfire on the quad, between the glowing tents of Krzyzewskiville.
      S.spots('#2a5cff', 1.8);
      const pitch = S.kf('0%,3%{translate:0 150px}14%,91%{translate:0 0}100%{translate:0 150px}');
      const flick = S.kf('0%,100%{opacity:.7}40%{opacity:1}70%{opacity:.8}');
      const tent = (x, y, w, c, c2, i) => `<g transform="translate(${x} ${y}) scale(${w / 200})"><path d="M4 112Q16 14 100 6Q184 14 196 112Z" fill="${c}"/><path d="M130 10Q186 26 196 112H156Q160 50 130 10Z" fill="${c2}"/><path d="M4 112Q16 14 100 6Q184 14 196 112Z" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/><path d="M84 34Q46 62 42 112H126Q122 62 84 34Z" fill="#ffcf73" style="animation:${flick} ${(0.9 + i * 0.13).toFixed(2)}s ease-in-out infinite"/><path d="M84 34Q46 62 42 112H56Q62 70 84 34Z" fill="${c2}"/><path d="M84 34V112" stroke="#a8671f" stroke-width="3"/><path d="M4 112L-14 118M196 112L214 118" stroke="#dfe9ff" stroke-width="3"/></g>`;
      S.svg(tent(238, 548, 92, '#2b57b8', '#16327a', 0) + tent(634, 548, 92, '#2b57b8', '#16327a', 1) + tent(6, 528, 128, '#2f66d8', '#163c94', 2) + tent(130, 538, 112, '#e6ecf8', '#9fb0d2', 3) + tent(720, 538, 112, '#e6ecf8', '#9fb0d2', 4) + tent(826, 528, 128, '#2f66d8', '#163c94', 5), 0, 0, W, H, `${pitch} ${LOOP}s ease-out infinite`, true);
      // The fire: a warm bloom, three coats of flame and the benches stacked in it.
      const lick = S.kf('0%{scale:1 .82;transform:skewX(-4deg)}50%{scale:.94 1.08;transform:skewX(3deg)}100%{scale:1.04 .9;transform:skewX(-2deg)}');
      const catchFire = S.kf('0%,10%{scale:.2 0}26%{scale:1.06 1.12}32%,88%{scale:1 1}98%,100%{scale:.2 0}');
      const coat = (d, c, t) => `<path d="${d}" fill="${c}" style="transform-origin:480px 596px;animation:${lick} ${t}s ease-in-out infinite alternate"/>`;
      const fire = coat('M350 598C318 540 346 496 372 466C376 492 388 502 396 500C388 452 412 420 440 388C440 424 456 436 466 436C460 400 478 372 506 346C502 388 524 400 530 430C546 424 550 408 548 392C580 424 590 458 582 494C596 490 602 478 602 464C632 504 640 556 610 598Z', '#e8420f', 0.42)
        + coat('M378 598C356 554 376 526 396 506C402 526 412 530 420 526C414 484 438 462 456 440C460 466 472 474 482 472C480 444 494 424 508 408C510 440 528 452 528 478C540 474 546 464 546 452C568 482 570 506 562 528C574 526 578 518 580 510C600 544 600 574 584 598Z', '#ff8a1f', 0.34)
        + coat('M410 598C396 564 410 546 426 530C430 546 438 550 446 546C444 516 460 500 474 486C478 506 486 514 496 510C498 494 502 486 508 476C518 502 530 512 528 536C536 534 540 528 542 522C558 552 558 578 548 598Z', '#ffd23f', 0.28)
        + coat('M446 598C438 576 448 562 460 552C464 562 470 564 476 560C478 546 484 538 490 530C496 552 510 560 508 578C514 576 516 572 518 568C524 582 524 590 520 598Z', '#fff6c8', 0.24);
      // One bench: a long seat, a back rail and its legs.
      const bench = (x, y, a, s, c, c2) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-84 0H84V13H-84Z" fill="${c}"/><path d="M-84 9H84V13H-84Z" fill="${c2}"/><path d="M-84 -32H84V-20H-84Z" fill="${c}"/><path d="M-84 -23H84V-20H-84Z" fill="${c2}"/><path d="M-70 -36H-60V40H-70ZM60 -36H70V40H60ZM-5 -34H5V13H-5Z" fill="${c2}"/></g>`;
      S.svg(`<g style="transform-origin:480px 600px;animation:${catchFire} ${LOOP}s ease-out infinite">${glow(480, 530, 250, 130, '#ff7a1f', 0.5)}${fire}</g>`, 0, 0, W, H, '', true);
      S.svg(bench(440, 548, -52, 0.85, '#7a4620', '#45260f') + bench(526, 552, 48, 0.85, '#94582a', '#55300f') + bench(478, 568, -4, 1.05, '#b87438', '#6a3c1a'), 0, 0, W, H, `${pitch} ${LOOP}s ease-out infinite`, true);
      const ember = S.kf('0%{translate:0 0;opacity:0}12%{opacity:1}100%{translate:var(--dx) -420px;opacity:0}');
      for (let i = 0; i < 26; i++) { const w = Math.round(S.R(4, 9)), d = S.R(1.6, 3); S.add(`<i style="position:absolute;left:${Math.round(S.R(390, 570))}px;top:${Math.round(S.R(450, 540))}px;width:${w}px;height:${w}px;border-radius:50%;background:${i % 3 ? '#ffb02e' : '#ff6a1f'};--dx:${Math.round(S.R(-260, 260))}px;animation:${ember} ${d.toFixed(2)}s ease-out -${S.R(0, d).toFixed(2)}s infinite"></i>`, true); }
      chant(S, ['LET’S', 'GO', 'DUKE!'], { y: 40, size: 74, colors: ['#fff', '#6f9fff', '#fff'], step: 12 });
      S.confetti(['#1d4fc0', '#fff', '#6f9fff'], 18);
    },
  });
})(window.HP.fxKit);
