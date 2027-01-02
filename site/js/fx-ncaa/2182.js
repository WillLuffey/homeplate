/* Drexel's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, embers, LOOP, line, dot, act, svg, chant } = K;
  K.college('2182', {
    glow: '#0a2a6a', eyebrow: 'Mario the Magnificent', icon: 'dragon-face', neon: ['#ffe08a', 'gearwheel'],
    // Drexel's Main Building, arched stone and a grand court inside, with the Cira Centre's glass wedge.
    town: ['#050e26', '#ffe0a8', () => hall(20, 250, 480, { c: '#d8b48a', d: '#a8845c', t: '#f3ead6', r: '#8a4a3a', rt: 'flat', win: 'a', fl: 3, n: 9, gap: [108, 184] }) + R(110, 470, 74, 130, '#c9a070') + arch(124, 510, 46, 90, '#3a2414') + R(20, 470, 250, 8, '#f3ead6') + P('M780 600V330L846 260L890 300V600Z', '#4a7aa8') + P('M846 260L890 300V600H856Z', '#2f5a84') + row(8, 340, 32, (y) => line(`M780 ${y}H890`, '#9fd0f0', 1.5)) + hall(900, 80, 500, { c: '#8d98ad', rt: 'flat', fl: 3, n: 3 }), false],
    scene(S) {
      // He has been sitting on that corner in bronze for decades. He would like the intersection back.
      S.wash('#ffc600', 1.1);
      const lick = S.kf('0%,15%{scale:0}21%,33%{scale:1}39%,47%{scale:0}53%,70%{scale:1.1}78%,100%{scale:0}'), fl = S.kf('from{scale:1 .9}to{scale:1.05 1.12}'), beat = S.kf('0%,100%{scale:1 1}50%{scale:1 .72}');
      const wing = `${P('M0 0Q-70 -120 -230 -130Q-170 -100 -190 -60Q-140 -70 -130 -20Q-90 -40 -70 10Q-40 -14 0 30Z', '#e8a81e')}${line('M0 6Q-70 -100 -228 -129M-20 -14L-190 -60M-10 4L-130 -20', '#8a5a08', 6)}`;
      act(S, svg(`<g transform="translate(190 200)"><g style="transform-origin:0 0;animation:${beat} .7s ease-in-out infinite">${wing}</g></g><path d="M0 330Q60 220 150 250Q230 270 250 200Q262 130 330 120" fill="none" stroke="#0f3a8a" stroke-width="70" stroke-linecap="round"/><path d="M6 342Q70 244 150 272Q246 284 268 204Q280 148 330 140" fill="none" stroke="#ffc600" stroke-width="20" stroke-dasharray="16 6"/>${row(7, 0, 1, (_, i) => { const p = [[40, 242], [84, 216], [132, 210], [180, 206], [212, 180], [224, 140], [256, 104]][i]; return P(`M${p[0] - 14} ${p[1] + 14}L${p[0] - 6} ${p[1] - 22}L${p[0] + 16} ${p[1] + 8}Z`, '#ffc600'); })}${P('M296 94Q320 62 372 76L448 104Q470 116 456 132L380 142Q320 170 296 130Z', '#1f54b8')}${P('M330 150L448 156Q456 166 444 172Q380 190 326 170Z', '#0f3a8a')}${P('M372 142L450 134L440 158L376 154Z', '#7a0f1a')}${P('M400 140l6 16l7 -18ZM426 137l6 15l7 -17Z', '#fff')}${P('M318 80Q290 50 244 52Q280 70 300 100Z', '#ffc600')}${P('M344 72Q330 30 292 16Q310 46 322 80Z', '#ffc600')}${P('M352 92L388 98L372 112Z', '#ffe14d')}${dot(372, 102, 4, '#15151a')}${line('M344 86L392 94', '#0a2452', 6)}${dot(442, 108, 4, '#0a2452')}<g style="transform-origin:454px 148px;animation:${lick} ${LOOP}s ease-out infinite"><g style="transform-origin:454px 148px;animation:${fl} .18s linear infinite alternate">${P('M452 146Q540 70 760 96Q700 130 800 150Q700 164 750 214Q560 220 452 152Z', '#ff6a1f')}${P('M452 147Q540 104 690 122Q650 146 700 160Q620 168 640 190Q540 190 452 152Z', '#ffd23f')}${P('M452 148Q520 130 590 140Q560 154 590 164Q520 168 452 152Z', '#fffbe0')}</g></g>`, 480, 330), 480, 330, [[0, -520, 300], [4, -520, 300], [15, 110, 276], [78, 130, 276], [92, -560, 320], [100, -560, 320]], { ease: 'ease-out' });
      embers(S, 700, 460, ['#ffd23f', '#ff6a1f'], 26, 240);
      chant(S, ['GO', 'DRAGONS!'], { y: 38, size: 88, colors: ['#ffe08a', '#8fb8ff'], step: 12 });
      S.confetti(['#07294d', '#ffc600', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
