/* Sacred Heart's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, up, embers, line, chant, far } = K;
  K.college('2529', {
    glow: '#9a0a1a', eyebrow: 'Heart on fire', icon: 'rose', neon: ['#ffb0b0', 'M300 540Q60 380 60 220Q60 90 180 90Q260 90 300 170Q340 90 420 90Q540 90 540 220Q540 380 300 540ZM300 170V540M110 300H490M180 90L240 480M420 90L360 480'],
    // The Chapel of the Holy Spirit's tent of copper and glass, and its thin cross-topped bell tower.
    town: ['#140608', '#ffe0a8', () => P('M40 600V520L170 400L300 520V600Z', '#5f9a8c') + P('M170 400L300 520V600H170Z', '#3f7a6c') + P('M120 600V510L170 450L220 510V600Z', '#ffe0a8') + line('M170 450V600M120 540H220M144 480V600M196 480V600', '#a8523a', 5) + R(720, 330, 12, 270, '#c9bfa8') + R(752, 330, 12, 270, '#c9bfa8') + R(714, 322, 56, 10, '#c9bfa8') + P('M730 350H754L760 384H724Z', '#c99a2e') + line('M742 322V276M728 290H756', '#c9bfa8', 6) + hall(790, 170, 510, { c: '#a8523a', t: '#e6dcc4', rt: 'flat', fl: 2, n: 6 }), false],
    scene(S) {
      // It beats once and the windows rattle. Twice, and every pane in it lights up.
      S.wash('#d01a28', 0.9);
      const thump = S.kf('0%,100%{scale:1}12%{scale:1.12}24%{scale:1}36%{scale:1.08}52%{scale:1}'), lit = S.kf('0%,100%{opacity:.55}50%{opacity:1}'), turn = S.kf('to{rotate:360deg}');
      far(S, `<g style="transform-origin:480px 480px;animation:${turn} 30s linear infinite" opacity=".28">${row(16, 0, 22.5, (a) => P('M472 480L456 20H504L488 480Z', '#ff8a8a', `transform="rotate(${a} 480 480)"`))}</g>`);
      const H1 = 'M480 600Q300 500 300 400Q300 330 372 330Q440 330 480 392Q520 330 588 330Q660 330 660 400Q660 500 480 600Z';
      up(S, `<clipPath id="c2529-heart"><path d="${H1}"/></clipPath><g style="transform-origin:480px 470px;animation:${thump} 1s ease-out infinite"><g clip-path="url(#c2529-heart)">${[['M280 320H400L420 430L280 450Z', '#e0203a'], ['M400 320H480V410L420 430Z', '#ff5a4a'], ['M480 320H560L540 430L480 410Z', '#ff8a3a'], ['M560 320H680V450L540 430Z', '#c8102e'], ['M280 450L420 430L440 520L340 560Z', '#a00a2a'], ['M420 430L480 410L540 430L520 520L480 540L440 520Z', '#ffd23f'], ['M680 450L540 430L520 520L620 560Z', '#e0305a'], ['M340 560L440 520L480 540V620H340Z', '#ff6a3a'], ['M620 560L520 520L480 540V620H620Z', '#b0102a']].map(([d, c], i) => P(d, c, `style="animation:${lit} ${n(1 + (i % 4) * 0.3)}s ease-in-out -${n(i * 0.23)}s infinite"`)).join('')}${line('M280 450L420 430L480 410L540 430L680 450M400 320L420 430L440 520L340 560M560 320L540 430L520 520L620 560M440 520L480 540L520 520M480 320V410M480 540V600', '#1c0c10', 8)}</g><path d="${H1}" fill="none" stroke="#1c0c10" stroke-width="12"/></g>`, true, 330);
      embers(S, 480, 540, ['#ff8a8a', '#ffd23f', '#fff'], 24, 440);
      chant(S, ['GO', 'PIONEERS!'], { y: 40, size: 84, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#a40012', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
