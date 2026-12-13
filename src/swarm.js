// Essaim de petits curseurs qui suit la souris (bureau + souris précise uniquement)
// Canvas léger, pointer-events: none, mis en pause quand l'onglet est caché.
const COLORS = ['#022E8D', '#022E8D', '#132F70', '#022E8D', '#132F70', '#D8CABC', '#022E8D'];
const COUNT = COLORS.length;

function arrow(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 15.5);
  ctx.lineTo(4.15, 11.7);
  ctx.lineTo(7.15, 18.5);
  ctx.lineTo(9.1, 17.5);
  ctx.lineTo(6.05, 10.75);
  ctx.lineTo(11.15, 10.55);
  ctx.closePath();
}

export function initSwarm() {
  const mqFine = window.matchMedia('(pointer: fine)');
  const mqCoarse = window.matchMedia('(pointer: coarse)');
  const mqWide = window.matchMedia('(min-width: 1024px)');
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const allowed = () => !mqReduce.matches && mqWide.matches && mqFine.matches && !mqCoarse.matches;

  let live = null;

  function start() {
    if (live) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'cursor-swarm';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return; }
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();

    const mouse = { x: -200, y: -200, seen: false, last: 0 };
    const agents = COLORS.map((color, i) => ({
      color,
      x: -200, y: -200, vx: 0, vy: 0, angle: 0, va: 0,
      ring: 26 + (i % 3) * 20 + i * 4,
      phase: i * 2.399,
      lag: 1 + i * 0.16,
      alpha: 0,
    }));
    let raf = 0;
    let running = false;
    let prev = 0;

    function frame(now) {
      raf = 0;
      if (!running) return;
      const dt = Math.min(0.032, (now - prev) / 1000 || 0.016);
      prev = now;
      const t = now / 1000;
      const idle = now - mouse.last;
      let moving = idle < 2400;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let energy = 0;
      for (const a of agents) {
        const swirl = moving ? 1 : 0.45;
        const tx = mouse.x + Math.cos(t * 0.9 / a.lag + a.phase) * a.ring * swirl + 10;
        const ty = mouse.y + Math.sin(t * 1.1 / a.lag + a.phase) * a.ring * 0.8 * swirl + 14;
        const k = 46 / a.lag;
        const c = 2 * Math.sqrt(k) * 0.82;
        a.vx += ((tx - a.x) * k - a.vx * c) * dt;
        a.vy += ((ty - a.y) * k - a.vy * c) * dt;
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        const speed = Math.hypot(a.vx, a.vy);
        energy += speed;
        const want = speed > 22 ? Math.atan2(a.vy, a.vx) + Math.PI / 2 : 0;
        const d = Math.atan2(Math.sin(want - a.angle), Math.cos(want - a.angle));
        a.va += (d * 90 - a.va * 12) * dt;
        a.angle += a.va * dt;
        const target = !mouse.seen ? 0 : idle > 5200 ? 0 : idle > 2400 ? 0.4 : 0.82;
        a.alpha += (target - a.alpha) * Math.min(1, dt * 3.2);
        if (a.alpha < 0.02) continue;
        ctx.save();
        ctx.globalAlpha = a.alpha;
        ctx.translate(a.x, a.y);
        ctx.rotate(a.angle);
        ctx.scale(0.8, 0.8);
        arrow(ctx);
        ctx.fillStyle = a.color;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = a.color === '#D8CABC' ? '#022E8D' : '#FAF0E4';
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (agents.some((a) => a.alpha > 0.02) || energy > 1) raf = requestAnimationFrame(frame);
      else running = false;
    }
    function wake() {
      if (running || document.hidden) return;
      running = true;
      prev = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function onMove(e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!mouse.seen) {
        for (const a of agents) { a.x = e.clientX; a.y = e.clientY; }
      }
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true;
      mouse.last = performance.now();
      wake();
    }
    function onLeave() { mouse.last = performance.now() - 2500; wake(); }
    function onVis() {
      if (document.hidden) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
      else if (mouse.seen) wake();
    }
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    live = {
      stop() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVis);
        canvas.remove();
      },
    };
  }

  function sync() {
    if (allowed()) start();
    else if (live) { live.stop(); live = null; }
  }
  for (const mq of [mqFine, mqCoarse, mqWide, mqReduce]) mq.addEventListener('change', sync);
  sync();
}
