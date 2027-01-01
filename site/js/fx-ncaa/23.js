/* San José State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, palmRow, up, helm, plant, spearOf, svg, rear, chant, far, fill } = K;
  K.college('23', {
    glow: '#0055a2', eyebrow: 'Spartan up', icon: 'helmet', neon: ['#ffd24d', 'atom'],
    // Tower Hall, ivy to the battlements, and the valley's glass behind it.
    town: ['#061530', '#ffe0a8', () => {
      const o = { c: '#c9a67e', d: '#9c7c58', t: '#e6d2ae', r: '#a8482f' };
      return hall(20, 200, 510, { ...o, rt: 'hip', rh: 26, win: 'a', fl: 1, n: 7 }) + tower(88, 64, 340, { ...o, bel: 2, win: 'a', top: 'crown', slits: 2 }) + `<g fill="#2f6a3c">${[[96, 560, 20], [110, 520, 18], [98, 480, 15], [120, 450, 12], [140, 560, 16], [104, 430, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` + palmRow([[240, 160], [20, 150]], '#153a2a') + [[700, 70, 430], [780, 60, 380], [850, 90, 450]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a5a8a') + P(`M${x} ${y}L${x + w} ${y}L${x} ${y + 120}Z`, '#8fd0ff', 'opacity=".35"') + row(4, 0, 1, (_, r) => R(x, y + 24 + r * 34, w, 3, '#8fc0e8'))).join('');
    }, false],
    scene(S) {
      // Circuit traces light up from the valley floor and a gold-crested helmet takes the charge.
      S.wash('#0055a2', 1.3);
      const zip = S.kf('from{stroke-dashoffset:400}to{stroke-dashoffset:0}');
      far(S, ['M0 560H180L240 500V420', 'M0 590H300L360 530V440L400 400', 'M960 560H780L720 500V420', 'M960 590H660L600 530V440L560 400', 'M480 600V380', 'M90 600V540L140 490V380', 'M870 600V540L820 490V380'].map((d, i) => `<path d="${d}" fill="none" stroke="#1f5a9a" stroke-width="7"/><path d="${d}" fill="none" stroke="${i % 2 ? '#ffd24d' : '#8fe0ff'}" stroke-width="5" stroke-dasharray="40 160" stroke-linecap="round" style="animation:${zip} 1.4s linear -${i * 0.3}s infinite"/>`).join(''));
      [300, 660].forEach((x, i) => plant(S, spearOf('#8a6636', '#ffd24d', '#0055a2'), 62, x, { at: 8 + i * 5, h: 220, from: i ? 1 : -1, lean: 4 }));
      rear(S, svg(helm({ c: '#f0d890', d: '#b88a2a', crest: '#0055a2', cd: '#002f62' }), 240, 240), 368, 224, 224, { at: 12, top: 370 });
      chant(S, ['GO', 'SPARTANS!'], { y: 42, size: 78, colors: ['#ffd24d', '#fff'], step: 12 });
      S.confetti(['#0055a2', '#ffd24d', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
