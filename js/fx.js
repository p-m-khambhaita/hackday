/* Still Here — visual effects.
   Everything moving checks FX.motionOK(); memory effects check FX.simLevel(). */
window.FX = (() => {
  const html = document.documentElement;
  const hasAnime = () => typeof window.anime === 'function';
  const motionOK = () => html.dataset.motion !== 'reduced' && hasAnime();
  const simLevel = () => html.dataset.sim || 'full';
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- Particles + guiding wind ---------- */
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1, parts = [], preset = null, raf = null, windEl = null;

  const PRESETS = {
    note:   { n: 46, kind: 'mote',    rgb: [230, 225, 211], size: [0.8, 2.2], vx: [-0.06, 0.06], vy: [-0.22, -0.05], a: [0.12, 0.5] },
    tale:   { n: 70, kind: 'mote',    rgb: [241, 201, 135], size: [0.8, 2.4], vx: [0.1, 0.5],    vy: [-0.12, 0.08], a: [0.1, 0.55] },
    dusk:   { n: 38, kind: 'leaf',    rgb: [227, 162, 71],  size: [3, 6.5],   vx: [0.35, 1.0],   vy: [0.12, 0.55],  a: [0.35, 0.85] },
    night:  { n: 32, kind: 'firefly', rgb: [241, 201, 135], size: [1.4, 2.8], vx: [-0.25, 0.25], vy: [-0.25, 0.25], a: [0.3, 0.9] },
    ash:    { n: 80, kind: 'ash',     rgb: [205, 204, 210], size: [0.8, 2.8], vx: [-0.15, 0.25], vy: [0.25, 0.9],   a: [0.2, 0.7] },
    letter: { n: 30, kind: 'mote',    rgb: [241, 201, 135], size: [0.8, 2],   vx: [-0.08, 0.08], vy: [-0.18, -0.04], a: [0.1, 0.45] },
    dawn:   { n: 0 }
  };

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function spawn(p, anywhere) {
    const P = preset;
    p.x = anywhere ? rand(0, W) : (P.vx[0] > 0.2 ? rand(-40, 0) : rand(0, W));
    p.y = anywhere ? rand(0, H) : (P.vy[0] > 0.1 ? rand(-40, 0) : P.vy[1] < 0 ? H + rand(0, 40) : rand(0, H));
    p.vx = rand(P.vx[0], P.vx[1]); p.vy = rand(P.vy[0], P.vy[1]);
    p.s = rand(P.size[0], P.size[1]); p.a = rand(P.a[0], P.a[1]);
    p.r = rand(0, Math.PI * 2); p.vr = rand(-0.03, 0.03); p.ph = rand(0, Math.PI * 2);
    p.w = Math.random() < 0.35; // this particle follows the guiding wind
    return p;
  }

  function mood(name) {
    preset = PRESETS[name] || PRESETS.note;
    parts = [];
    if (!motionOK()) { stop(); return; }
    const n = window.innerWidth < 640 ? Math.round(preset.n * 0.6) : preset.n;
    for (let i = 0; i < n; i++) parts.push(spawn({}, true));
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = null; ctx.clearRect(0, 0, W, H);
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    ctx.clearRect(0, 0, W, H);
    if (!preset || !preset.n) return;
    let tx = null, ty = null;
    if (windEl && windEl.isConnected && windEl.offsetParent !== null) {
      const b = windEl.getBoundingClientRect();
      tx = b.left + b.width / 2; ty = b.top + b.height / 2;
    }
    const [r, g, b] = preset.rgb;
    for (const p of parts) {
      if (tx !== null && p.w) {
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
        p.vx += (dx / d) * 0.05; p.vy += (dy / d) * 0.05;
        p.vx *= 0.985; p.vy *= 0.985;
        if (d < 26) spawn(p, false);
      } else if (preset.kind === 'firefly') {
        p.vx += rand(-0.02, 0.02); p.vy += rand(-0.02, 0.02);
        p.vx = Math.max(-0.4, Math.min(0.4, p.vx)); p.vy = Math.max(-0.4, Math.min(0.4, p.vy));
      }
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      if (p.x < -60 || p.x > W + 60 || p.y < -60 || p.y > H + 60) spawn(p, false);

      const windy = tx !== null && p.w;
      if (windy) {
        // a streak along the direction of travel: the guiding wind
        ctx.strokeStyle = `rgba(241,201,135,${p.a * 0.7})`;
        ctx.lineWidth = Math.max(0.8, p.s * 0.45);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 9, p.y - p.vy * 9); ctx.stroke();
        continue;
      }
      if (preset.kind === 'leaf') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.a})`;
        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (preset.kind === 'firefly') {
        const pulse = 0.5 + 0.5 * Math.sin(t / 700 + p.ph);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.a * pulse})`;
        ctx.shadowColor = `rgba(${r},${g},${b},.9)`; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = `rgba(${r},${g},${b},${p.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function wind(el) { windEl = el || null; }

  window.addEventListener('resize', resize);
  resize();

  /* ---------- DOM effects ---------- */
  const done = () => Promise.resolve();

  function anim(params) {
    if (!motionOK()) return done();
    return anime(params).finished;
  }

  function fadeIn(el, delay = 0, y = 12) {
    if (!el) return done();
    el.hidden = false;
    if (!motionOK()) { el.style.opacity = 1; return done(); }
    return anime({ targets: el, opacity: [0, 1], translateY: [y, 0], duration: 800, delay, easing: 'easeOutCubic' }).finished;
  }

  function swap(el, text) {
    if (!motionOK()) { el.textContent = text; return done(); }
    return anime({ targets: el, opacity: [1, 0], filter: ['blur(0px)', 'blur(6px)'], duration: 380, easing: 'easeInQuad' }).finished
      .then(() => { el.textContent = text; return anime({ targets: el, opacity: [0, 1], filter: ['blur(6px)', 'blur(0px)'], duration: 520, easing: 'easeOutQuad' }).finished; });
  }

  function fall(el, delay = 0) {
    if (!el) return done();
    const finish = () => { el.style.visibility = 'hidden'; };
    if (!motionOK()) {
      el.style.transition = 'opacity .6s'; el.style.opacity = 0;
      return new Promise(r => setTimeout(() => { finish(); r(); }, 600 + delay));
    }
    return anime({
      targets: el, delay,
      translateY: [0, window.innerHeight * rand(0.7, 1.1)], rotate: rand(-24, 24), opacity: [1, 0],
      duration: rand(1300, 1900), easing: 'easeInQuad'
    }).finished.then(finish);
  }

  function restore(els) {
    els.forEach(el => { el.style.cssText = ''; if (hasAnime()) anime.remove(el); });
  }

  function shake(el) {
    return anim({ targets: el, translateX: [0, -8, 7, -5, 3, 0], duration: 480, easing: 'easeInOutSine' });
  }

  /* cracks overlay */
  const cracks = Array.from(document.querySelectorAll('#cracks path'));
  let crackN = 0;
  function crack() {
    if (crackN >= cracks.length) return;
    const p = cracks[crackN++];
    p.style.opacity = 1;
    if (!motionOK()) { p.style.strokeDashoffset = 0; return; }
    anime({ targets: p, strokeDashoffset: [3000, 0], duration: 1400, easing: 'easeOutExpo' });
  }
  function healOne() {
    if (crackN <= 0) return;
    const p = cracks[--crackN];
    if (!motionOK()) { p.style.opacity = 0; return; }
    anime({ targets: p, opacity: [1, 0], duration: 1400, easing: 'easeInOutQuad' }).finished.then(() => { p.style.strokeDashoffset = 3000; });
  }
  function healAll() { cracks.forEach(p => { if (hasAnime()) anime.remove(p); p.style.strokeDashoffset = 3000; p.style.opacity = 0; }); crackN = 0; }

  /* brush-ink title reveal */
  function splitTitle(el, text) {
    el.textContent = '';
    el.setAttribute('aria-label', text);
    text.split(' ').forEach((word, wi, arr) => {
      const w = document.createElement('span'); w.className = 'word'; w.setAttribute('aria-hidden', 'true');
      for (const c of word) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); }
      el.appendChild(w);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return el.querySelectorAll('.ch');
  }

  function inkTitle(el, text, delay = 0) {
    const chars = splitTitle(el, text);
    if (!motionOK()) { chars.forEach(c => (c.style.opacity = 1)); return done(); }
    chars.forEach(c => (c.style.opacity = 0));
    return anime({
      targets: chars, delay: anime.stagger(55, { start: delay }),
      opacity: [0, 1], translateY: [18, 0], filter: ['blur(14px)', 'blur(0px)'],
      duration: 1100, easing: 'easeOutCubic'
    }).finished;
  }

  function brush(path, delay = 0) {
    if (!motionOK()) { path.style.strokeDashoffset = 0; return done(); }
    return anime({ targets: path, strokeDashoffset: [420, 0], duration: 1200, delay, easing: 'easeInOutCubic' }).finished;
  }

  return { motionOK, simLevel, mood, stop, wind, anim, fadeIn, swap, fall, restore, shake, crack, healOne, healAll, inkTitle, brush, rand };
})();
