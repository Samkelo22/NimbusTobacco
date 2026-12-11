/* =========================================================
   Nimbus Tobacco: smoke effect
   Draws soft puffs of smoke on a full-screen canvas.
   Tap or click anywhere to blow smoke.
   Use from other scripts:
     NimbusSmoke.puff(x, y, count, power, onWhite)
     NimbusSmoke.startAmbient() / NimbusSmoke.stopAmbient()
   ========================================================= */
(() => {
  const cv = document.getElementById('smoke');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0;
  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener('resize', size);

  /* A soft, lumpy puff drawn once and reused for every particle */
  function sprite(r, g, b) {
    const s = document.createElement('canvas');
    s.width = s.height = 128;
    const c = s.getContext('2d');
    for (let i = 0; i < 5; i++) {
      const x = 64 + (Math.random() - .5) * 30;
      const y = 64 + (Math.random() - .5) * 30;
      const rad = 30 + Math.random() * 26;
      const gr = c.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(${r},${g},${b},.13)`);
      gr.addColorStop(.6, `rgba(${r},${g},${b},.05)`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = gr;
      c.fillRect(0, 0, 128, 128);
    }
    return s;
  }
  const WHITE_SMOKE = [sprite(255, 255, 255), sprite(255, 246, 245), sprite(250, 240, 240)]; // for red areas
  const RED_SMOKE   = [sprite(178, 62, 62), sprite(160, 120, 120), sprite(190, 150, 150)];   // for white areas

  const parts = [];
  const MAX = 420;
  let running = false, t = 0;

  function puff(x, y, n = 22, power = 1, onWhite = false) {
    if (reduce) n = Math.min(n, 6);
    const set = onWhite ? RED_SMOKE : WHITE_SMOKE;
    for (let i = 0; i < n && parts.length < MAX; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (Math.random() * 1.6 + .3) * power;
      parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * .6 - Math.random() * .8,
        r: 14 + Math.random() * 22 * power,
        grow: .35 + Math.random() * .6,
        life: 0,
        max: (110 + Math.random() * 120) / (power > 1.5 ? 1.8 : 1),
        rot: Math.random() * 6.28,
        vr: (Math.random() - .5) * .02,
        img: set[(Math.random() * set.length) | 0],
        a: .7 + Math.random() * .3
      });
    }
    if (!running) loop();
  }

  /* Slow smoke rising from the bottom of the screen (welcome screen) */
  let ambient = false;
  function ambientTick() {
    if (!ambient || reduce) return;
    parts.push({
      x: W / 2 + (Math.random() - .5) * Math.min(W * .9, 900),
      y: H + 60,
      vx: (Math.random() - .5) * .4,
      vy: -(.6 + Math.random() * .8),
      r: 30 + Math.random() * 40,
      grow: .45 + Math.random() * .5,
      life: 0,
      max: 280 + Math.random() * 160,
      rot: Math.random() * 6.28,
      vr: (Math.random() - .5) * .01,
      img: WHITE_SMOKE[(Math.random() * 3) | 0],
      a: .4
    });
    if (!running) loop();
    setTimeout(ambientTick, 160);
  }

  function loop() {
    running = true;
    ctx.clearRect(0, 0, W, H);
    t += .01;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life++;
      p.vx += Math.sin(p.y * .012 + t * 2 + i) * .012; // sideways curl as it rises
      p.vy -= .012;                                    // smoke floats up
      p.vx *= .985; p.vy *= .985;                      // air drag
      p.x += p.vx; p.y += p.vy;
      p.r += p.grow; p.rot += p.vr;

      const k = p.life / p.max;
      const alpha = p.a * (k < .12 ? k / .12 : 1 - (k - .12) / .88);
      if (k >= 1 || alpha <= 0) { parts.splice(i, 1); continue; }

      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(p.img, -p.r * 1.6, -p.r * 1.6, p.r * 3.2, p.r * 3.2);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(loop);
    else { running = false; ctx.clearRect(0, 0, W, H); }
  }

  /* Tap / click anywhere: white smoke on red areas, red-grey smoke on white */
  addEventListener('pointerdown', e => {
    if (e.button && e.button !== 0) return;
    const onRed = !!(e.target.closest && e.target.closest('[data-tone="red"], #welcome, nav.open'));
    puff(e.clientX, e.clientY, 22, 1, !onRed);
  }, { passive: true });

  /* Faint trail when the mouse moves over the big headings (desktop only) */
  let lastTrail = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduce) return;
    const now = performance.now();
    if (now - lastTrail < 70) return;
    if (!e.target.closest || !e.target.closest('.hero, .page-head')) return;
    lastTrail = now;
    puff(e.clientX, e.clientY, 2, .5, true);
  }, { passive: true });

  window.NimbusSmoke = {
    puff,
    startAmbient() { if (!ambient) { ambient = true; ambientTick(); } },
    stopAmbient() { ambient = false; }
  };
})();
