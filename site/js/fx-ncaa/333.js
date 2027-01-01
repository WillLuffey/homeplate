/* Alabama's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, clock, columns, lights, W, H, LOOP, line, chant, burst, text } = K;
  K.college('333', {
    glow: '#9e1b32', eyebrow: 'Roll Tide', icon: 'elephant',
    neon: ['#ff4a6a', 'M40 400Q150 470 300 470T560 400Q520 370 450 380L420 190Q400 100 340 130Q300 160 260 130Q200 100 180 190L150 380Q80 370 40 400ZM160 310Q300 350 440 310M165 355Q300 395 435 355M230 325l40 40M300 330l40 40M370 325l30 30'],
    // Denny Chimes (the brick bell tower with its white belfry), the columned President's Mansion and Bryant-Denny Stadium.
    town: ['#1a060c', '#ffd9a0', () => {
      const denny = R(110, 396, 52, 204, '#9b3b2c') + R(104, 590, 64, 10, '#d8d2c2') + arch(124, 552, 24, 48, '#2a0c0c') + clock(136, 430, 13)
        + R(104, 384, 64, 14, '#efe9da') + R(112, 340, 48, 46, '#efe9da') + arch(118, 348, 15, 36, '#2a0c0c') + arch(139, 348, 15, 36, '#2a0c0c')
        + R(106, 332, 60, 10, '#fff8e8') + R(120, 314, 32, 20, '#efe9da') + P('M116 314L136 286L156 314Z', '#6a7488') + line('M136 286V272', '#d8d2c2', 3)
        + row(3, 116, 16, (x) => R(x, 470, 6, 70, '#6a2018'));
      const mansion = R(222, 512, 210, 88, '#e8e0cc') + P('M216 512L327 478L438 512Z', '#f4eee0') + columns(6, 240, 520, 34, 74, 10, '#fffaf0')
        + row(5, 256, 34, (x) => R(x, 530, 14, 22, '#3a2a24') + R(x, 566, 14, 24, '#3a2a24'));
      const stadium = R(700, 452, 246, 148, '#8a3226') + R(694, 442, 258, 12, '#e8e0cc') + row(8, 712, 29, (x) => arch(x, 520, 19, 80, '#220808') + R(x + 2, 466, 15, 34, '#ffd9a0', 'opacity=".6"'))
        + text(823, 512, 17, '#fff', 'BRYANT-DENNY') + lights(716, 390) + lights(930, 390);
      return mansion + denny + stadium;
    }, false],
    scene(S) {
      // "Roll Tide": a crimson tide rolls clean across the field with Big Al's elephants charging ahead of it.
      const surf = S.kf('0%,4%{translate:-1500px 0}46%{translate:-220px 0}70%{translate:120px 0}100%{translate:1180px 0}');
      let crest = 'M0 600V552';
      for (let x = 0; x < 1120; x += 160) crest += `C${x + 30} ${522} ${x + 90} ${482} ${x + 150} ${502}C${x + 112} ${504} ${x + 100} ${532} ${x + 160} 552`;
      S.svg(`<path d="${crest}L1400 552V600Z" fill="#9e1b32"/><path d="${crest}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M0 578q80-22 160 0t160 0t160 0t160 0t160 0t160 0t160 0t160 0" fill="none" stroke="#e85a72" stroke-width="6"/>`, 0, 0, 1400, H, `${surf} ${LOOP}s ease-in-out infinite`, true);
      K.cross(S, 'elephant', { y: 420, w: 160, count: 3, gap: 11, start: 18, dur: 56, bob: 22, tilt: 6 });
      K.sea(S, '#7a0f24', 0.96, 56);
      for (let i = 0; i < 4; i++) burst(S, 160 + i * 220, 570, ['#fff', '#ff8fa0', '#9e1b32'], 22 + i * 12, 14, 180);
      // Houndstooth along the top, the Bear's hat pattern.
      const tooth = 'M0 0h16v16H0zM16 0L32 16H24L16 8ZM0 16L16 32V24L8 16ZM24 16h8v8zM16 24v8h8z';
      S.svg(`<defs><pattern id="fx-hound" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#fff"/><path d="${tooth}" fill="#15151a"/></pattern></defs><rect x="-480" y="0" width="1920" height="32" fill="url(#fx-hound)"/><path d="M-480 34H1440" stroke="#9e1b32" stroke-width="6"/>`, 0, 0, W, H, '', true, 'top:var(--sky,0px);');
      chant(S, ['ROLL', 'TIDE', 'ROLL!'], { y: 56, size: 80, colors: ['#fff', '#ff5a72', '#fff'], step: 13 });
      S.confetti(['#9e1b32', '#fff', '#828a8f'], 20);
    },
  });
})(window.HP.fxKit);
