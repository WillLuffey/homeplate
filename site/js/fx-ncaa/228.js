/* Clemson's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, clock, lights, n, W, H, LOOP, line, dot, svg, chant, far } = K;
  function rock() {
   return `<defs><linearGradient id="hrG" x1="0" x2="1"><stop offset="0" stop-color="#14161d"/><stop offset=".6" stop-color="#2b303d"/><stop offset="1" stop-color="#1b1f29"/></linearGradient><linearGradient id="hrR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9a582"/><stop offset=".55" stop-color="#a86f50"/><stop offset="1" stop-color="#6e4130"/></linearGradient></defs>`
   // pedestal
   +`<path d="M30 340L52 158H224L246 340Z" fill="url(#hrG)" stroke="#5a6478" stroke-width="2"/><path d="M224 158L262 148L292 340H246Z" fill="#0d0f15" stroke="#3c4454" stroke-width="2"/><path d="M52 158L88 148H262L224 158Z" fill="#6d7a92"/>`
   +`<path d="M64 168L46 330" stroke="#8fa0bd" stroke-width="3" opacity=".35"/>`
   +`<g font-family="Georgia,'Times New Roman',serif" text-anchor="middle" fill="#e6dccb"><text x="138" y="196" font-size="23" letter-spacing="1">HOWARD’S</text><text x="138" y="222" font-size="23" letter-spacing="1">ROCK</text></g>`
   // base inside the case
   +`<path d="M68 128H212V150H68Z" fill="#232834"/><path d="M68 128L98 116H242L212 128Z" fill="#3a4252"/><path d="M212 128L242 116V138L212 150Z" fill="#12151c"/>`
   // rock: one rough brown lump, lit from the upper left, in flat planes
   +`<path d="M88 122L82 104L90 84L92 64L112 48L134 46L152 36L178 42L196 40L212 58L216 80L228 98L220 122Z" fill="#a06a4c"/>`
   +`<path d="M92 64L112 48L134 46L152 36L178 42L196 40L212 58L186 62L164 56L142 66L118 64L104 76Z" fill="#e3b591"/>`
   +`<path d="M104 76L118 64L142 66L134 84L112 92Z" fill="#cf9a76"/><path d="M82 104L90 84L92 64L104 76L112 92L100 122H88Z" fill="#bb8360"/>`
   +`<path d="M142 66L164 56L186 62L178 82L154 90L134 84Z" fill="#b87f5d"/><path d="M186 62L212 58L216 80L200 92L178 82Z" fill="#8a563f"/>`
   +`<path d="M112 92L134 84L154 90L148 122H100Z" fill="#966044"/><path d="M154 90L178 82L200 92L190 122H148Z" fill="#85523c"/><path d="M200 92L216 80L228 98L220 122H190Z" fill="#5c3529"/>`
   +`<path d="M104 76L112 92L134 84M134 84L154 90L148 122M178 82L200 92L190 122M118 104L128 108L126 118M164 102L172 100M206 102L214 108" fill="none" stroke="#54301f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" opacity=".7"/><path d="M112 50L134 48L152 39L174 44" fill="none" stroke="#ffe9d2" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>`
   // glass
   +`<path d="M62 18H218V152H62ZM218 18L250 6V140L218 152M62 18L94 6H250L218 18" fill="#cfe6ff" fill-opacity=".07" stroke="#dcecff" stroke-width="2.500" stroke-opacity=".75" stroke-linejoin="round"/><path d="M74 28L112 28L74 92ZM78 112L140 28H152L78 132Z" fill="#fff" opacity=".13"/><path d="M62 18L94 6H250L218 18Z" fill="#eaf4ff" opacity=".35"/>`;
  }
  K.college('228', {
    glow: '#f56600', eyebrow: 'Howard’s Rock', icon: 'cannon',
    neon: ['#ff8a2a', 'M330 290a120 120 0 1 0 1 0M330 385a25 25 0 1 0 1 0M330 290V385M330 435V530M210 410H305M355 410H450M245 325L312 392M348 428L415 495M415 325L348 392M312 428L245 495M455 345L150 130L105 195L380 388M455 345Q490 375 455 405M440 430L585 545H540L425 470M120 120L95 160M90 90L40 40M70 130L10 120M120 75L115 10M75 175L20 205'],
    // Tillman Hall's red brick clock tower, and the Hill: the grass bank between the stands at the stadium's open end.
    town: ['#1e0d04', '#ffd9a0', (S) => {
      const brick = '#a2452a', stone = '#ead9bc';
      const tillman = '<g transform="translate(-24,-20)">' + R(36, 500, 220, 120, brick) + P('M30 500L72 474L114 500ZM180 500L222 474L262 500Z', '#6a3a2a') + row(8, 46, 26, (x) => arch(x, 516, 13, 32, '#ffd9a0') + R(x, 564, 13, 22, '#3a160c'))
        + R(112, 372, 62, 130, brick) + R(106, 364, 74, 12, stone) + clock(143, 398, 17) + row(3, 120, 17, (x) => arch(x, 428, 11, 44, '#2a1008'))
        + R(118, 326, 50, 40, brick) + arch(126, 332, 14, 34, '#2a1008') + arch(146, 332, 14, 34, '#2a1008') + R(112, 318, 62, 10, stone) + P('M116 318L143 262L170 318Z', '#7a4a36') + line('M143 262V244', stone, 3) + '</g>';
      // The stands either side of the Hill, packed in orange.
      let fans = '';
      const shades = ['#f56600', '#ff8a33', '#d95300', '#fff', '#f56600', '#522d80'];
      for (let r = 0; r < 11; r++) for (let i = 0; i < 25; i++) {
        const x = 662 + i * 13 + (r % 2) * 6, y = 462 + r * 15;
        if (x > 672 && x < 972) fans += dot(x, y + (x - 668) * -0.06, 4.6, shades[Math.floor(S.R(0, 6))]);
      }
      const stand = P('M640 600L664 458L970 430V600Z', '#6b3315') + line('M664 454L970 428', stone, 6) + fans + lights(744, 380) + lights(900, 366);
      const edge = (y) => 300 - (y - 486) * 0.56, band = (y, h, f) => P(`M${n(edge(y))} ${y}Q480 ${y - 22} ${n(960 - edge(y))} ${y}L${n(960 - edge(y + h))} ${y + h}Q480 ${y + h - 22} ${n(edge(y + h))} ${y + h}Z`, f);
      const hill = P('M222 620L300 486Q480 464 660 486L738 620Z', '#2f8a3a') + band(486, 9, '#6cc763') + [508, 542, 578].map((y, k) => band(y, 15 + k * 3, '#3fa047')).join('');
      return tillman + stand + hill;
    }, false],
    scene(S) {
      // Howard's Rock at the top of the Hill, glowing in its case, and the $2 bills fans stamp orange and spend on the road.
      far(S, '<path d="M-20 600V470L110 420L200 456L330 396L470 458L600 412L700 452L840 402L980 450V600Z" fill="#3a2a52" opacity=".85"/>');
      const rise = S.kf('0%,3%{translate:0 260px}15%{translate:0 -10px}19%,90%{translate:0 0}100%{translate:0 260px}');
      const shine = S.kf('0%,100%{opacity:.45;scale:.94}50%{opacity:1;scale:1.06}');
      const spin = S.kf('to{rotate:360deg}');
      const rays = row(16, 0, 1, (_, i) => `<path d="M0 0L-16 -230H16Z" transform="rotate(${i * 22.5})" fill="#ffb24d" opacity="${i % 2 ? 0.1 : 0.22}"/>`);
      S.svg(`<g transform="translate(484 470)"><g style="animation:${spin} 14s linear infinite">${rays}</g><ellipse rx="130" ry="92" fill="#ff8a2a" opacity=".6" style="filter:blur(24px);animation:${shine} 1.2s ease-in-out infinite"/></g>`, 0, 0, W, H, `${rise} ${LOOP}s ease-out infinite`);
      S.svg(`<g transform="translate(366 380) scale(.76)">${rock()}</g>`, 0, 0, W, H, `${rise} ${LOOP}s ease-out infinite`, true);
      // A $2 bill, stamped with an orange paw.
      const bill = svg('<rect x="1" y="1" width="118" height="52" rx="3" fill="#dfe8d2" stroke="#4f7a55" stroke-width="2"/><rect x="7" y="7" width="106" height="40" rx="2" fill="none" stroke="#7fa37f" stroke-width="2"/><ellipse cx="46" cy="27" rx="15" ry="17" fill="#a9c2a4" stroke="#4f7a55" stroke-width="2"/><path d="M39 40Q39 31 46 31T53 40Z" fill="#4f7a55"/><circle cx="46" cy="24" r="6.500" fill="#4f7a55"/><g font-family="Georgia,serif" font-weight="700" fill="#35603c"><text x="11" y="22" font-size="15">2</text><text x="101" y="44" font-size="15">2</text></g><g fill="#f56600"><path d="M84 25C76 25 71 34 74 39C77 43 81 39 84 39S91 43 94 39C97 34 92 25 84 25Z"/><ellipse cx="71" cy="24" rx="3.400" ry="4.800" transform="rotate(-24 71 24)"/><ellipse cx="79" cy="17" rx="3.600" ry="5.400"/><ellipse cx="89" cy="17" rx="3.600" ry="5.400"/><ellipse cx="97" cy="24" rx="3.400" ry="4.800" transform="rotate(24 97 24)"/></g>', 120, 54);
      const drop = S.kf('from{translate:0 -700px}to{translate:0 760px}');
      const sway = S.kf('from{rotate:-24deg;transform:rotateX(20deg) translateX(-34px)}to{rotate:22deg;transform:rotateX(64deg) translateX(34px)}');
      for (let i = 0; i < 15; i++) {
        const w = Math.round(S.R(62, 96)), d = S.R(3.4, 5), x = (i % 2 ? 620 : -20) + S.R(0, 330);
        S.add(`<div style="position:absolute;left:${Math.round(x)}px;top:0;width:${w}px;height:${Math.round(w * 0.45)}px;animation:${drop} ${d.toFixed(2)}s linear -${S.R(0, d).toFixed(2)}s infinite"><div style="animation:${sway} ${S.R(0.8, 1.3).toFixed(2)}s ease-in-out -${S.R(0, 1).toFixed(2)}s infinite alternate">${bill}</div></div>`);
      }
      chant(S, ['C', 'L', 'E', 'M', 'S', 'O', 'N'], { y: 40, size: 80, colors: ['#f56600', '#fff'], step: 5, gap: 10 });
      S.confetti(['#f56600', '#522d80', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
