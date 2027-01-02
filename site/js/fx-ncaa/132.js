/* Bemidji State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, W, H, LOOP, line, dot, chant } = K;
  K.college('132', {
    glow: '#0a5a3a', eyebrow: 'Gnaw on this', icon: 'wood', neon: ['#ffe0a8', 'axe'],
    // Bemidji's lakefront water tower and the birches along Lake Bemidji, frozen hard enough to drive on.
    town: ['#04160f', '#ffe0a8', () => hall(20, 240, 510, { c: '#a8523a', t: '#e6e0d0', rt: 'flat', fl: 2, n: 8 }) + P('M150 510V440H210V510Z', '#8fc0e0') + line('M170 440V510M190 440V510M150 475H210', '#fff', 3) + R(842, 420, 8, 180, '#a8b0bc') + line('M816 600L834 420M876 600L858 420M824 520H868', '#a8b0bc', 5) + P('M800 400Q800 350 846 344Q892 350 892 400Q880 424 846 426Q812 424 800 400Z', '#dfe6ee') + P('M800 388H892V400H800Z', '#0a6a44') + row(5, 700, 20, (x, i) => R(x, 400 + (i % 3) * 20, 7, 200, '#eef0ec') + row(4, 430, 40, (y) => line(`M${x} ${y + i * 6}h5`, '#3a3a3a', 3))), false],
    scene(S) {
      // The chips are flying, the tree is leaning, and the dam is going to be enormous.
      S.wash('#0a8a54', 1.2);
      const chomp = S.kf('0%,100%{translate:0 0;rotate:0deg}50%{translate:16px 4px;rotate:3deg}'), pop = S.kf('0%,4%{translate:0 330px}14%{translate:0 -12px}18%,90%{translate:0 0}98%,100%{translate:0 330px}'), topple = S.kf('0%,62%{rotate:0deg}64%{rotate:-2deg}80%,92%{rotate:58deg}99%,100%{rotate:58deg;opacity:0}'), chip = S.kf('0%{translate:0 0;rotate:0deg;opacity:1}100%{translate:-190px -60px;rotate:-400deg;opacity:0}'), slap = S.kf('0%,100%{rotate:-10deg}50%{rotate:14deg}');
      S.svg(`<g style="transform-origin:640px 530px;animation:${topple} ${LOOP}s ease-in infinite">${P('M612 210H668V500L640 528L612 500Z', '#a8764a')}${P('M650 210H668V500L650 518Z', '#7a5230')}${P('M612 500L640 528L668 500L654 486H626Z', '#f0d8a8')}</g>${P('M600 604L612 556L640 530L668 556L680 604Z', '#a8764a')}${P('M612 556L640 530L668 556L640 564Z', '#f0d8a8')}<g style="animation:${pop} ${LOOP}s ease-out infinite"><g style="transform-origin:300px 590px;animation:${slap} .8s ease-in-out infinite">${P('M320 560Q250 520 210 550Q190 590 224 606Q280 612 330 596Z', '#3a2a22')}${line('M224 560L300 600M250 548L316 584M214 584L270 604M236 600L280 548M270 606L306 560', '#5a4438', 3)}</g><g style="transform-origin:420px 600px;animation:${chomp} .32s ease-in-out infinite">${P('M312 604Q290 500 360 440Q400 400 470 396Q540 390 580 440Q606 470 602 500Q590 530 548 530Q540 580 550 604Z', '#8a5a34')}${P('M312 604Q290 500 360 440Q400 404 450 398Q350 460 372 604Z', '#63401f')}${P('M470 540Q520 560 516 604H430Q430 560 470 540Z', '#c09468')}<circle cx="452" cy="412" r="20" fill="#63401f"/><circle cx="454" cy="414" r="11" fill="#c08a78"/>${dot(530, 446, 13, '#fff')}${dot(534, 447, 8, '#12100c')}${P('M508 424L556 434L552 424L514 412Z', '#4a2e16')}${P('M578 438Q612 440 612 462Q604 480 582 474Z', '#1c1410')}${P('M556 486Q580 508 604 496L602 506Q580 532 548 516Z', '#c09468')}${P('M582 500H606V532Q594 540 582 532Z', '#fff6e0')}${line('M594 502V534', '#c9b890', 2.5)}${line('M548 480L500 470M548 490L500 494M550 500L508 514', '#4a2e16', 3)}${P('M520 540Q570 530 600 552Q606 570 584 572Q550 560 516 572Z', '#63401f')}</g></g>${row(7, 0, 1, (_, i) => `<g style="animation:${chip} ${n(0.7 + (i % 3) * 0.16)}s ease-out -${n(i * 0.19)}s infinite">${P(`M616 ${520 + i * 3}l18 -8l6 10l-18 8Z`, '#f0d8a8')}</g>`)}`, 0, 0, W, H, '', false);
      S.svg(P('M-20 620V590Q160 574 300 592T620 590T980 580V620Z', '#eef6fa'), 0, 0, W, H, '', true);
      S.fall('snowflake', 14, 22, 36);
      chant(S, ['GO', 'BEAVERS!'], { y: 40, size: 88, colors: ['#ffe0a8', '#fff'], step: 12 });
      S.confetti(['#005836', '#c9ced8', '#fff', '#f0d8a8'], 12);
    },
  });
})(window.HP.fxKit);
