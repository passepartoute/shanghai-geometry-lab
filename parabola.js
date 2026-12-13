/* ============================================================================
   Shanghai Junior High Geometry Interactive Lab — Topic 15
   上海中考 24 题压轴：《二次函数与几何综合》
   - Stage 1: 抛物线动点“铅垂高 × 水平宽”求面积最大值 + 实时二次极值曲线
   - Stage 2: 抛物线上找等腰△（两圆一线防共线伪解）& 直角△（两线一圆 90°）
   - Stage 3: 抛物线上的相似存在性（对应边双解翻转）& 平行四边形中点配对
   - Stage 4: 5 道上海中考 24 题高频母题诊所 + 3 组 ∵/∴ 交互证明脚手架
   ============================================================================ */
(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const fmt = (v, n = 2) => {
    const r = Math.abs(v) < 1e-6 ? 0 : v;
    return Number(r.toFixed(n)).toString();
  };

  function isLightTheme() {
    const t = document.documentElement.getAttribute('data-theme');
    if (t === 'light') return true;
    if (t === 'dark') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
  }

  function palette() {
    const light = isLightTheme();
    return {
      bg: light ? '#f8fafc' : '#0f172a',
      panel: light ? '#ffffff' : '#131d33',
      grid: light ? 'rgba(15,23,42,0.08)' : 'rgba(226,232,240,0.08)',
      axis: light ? 'rgba(15,23,42,0.45)' : 'rgba(226,232,240,0.45)',
      text: light ? '#0f172a' : '#f1f5f9',
      muted: light ? '#475569' : '#94a3b8',
      blue: light ? '#2563eb' : '#60a5fa',
      blueFill: light ? 'rgba(37,99,235,0.16)' : 'rgba(96,165,250,0.22)',
      emerald: light ? '#059669' : '#34d399',
      emeraldFill: light ? 'rgba(5,150,105,0.16)' : 'rgba(52,211,153,0.22)',
      amber: light ? '#d97706' : '#fbbf24',
      amberFill: light ? 'rgba(217,119,6,0.18)' : 'rgba(251,191,36,0.24)',
      rose: light ? '#e11d48' : '#fb7185',
      roseFill: light ? 'rgba(225,29,72,0.15)' : 'rgba(251,113,133,0.22)',
      violet: light ? '#7c3aed' : '#a78bfa',
      violetFill: light ? 'rgba(124,58,237,0.16)' : 'rgba(167,139,250,0.22)',
    };
  }

  function setupCanvas(canvas, logicalHeight = 350) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.style.width = '100%';
    canvas.style.height = `${logicalHeight}px`;
    const rect = canvas.getBoundingClientRect();
    const parent = canvas.parentElement;
    const w = Math.max(260, Math.floor(rect.width || (parent ? parent.clientWidth - 20 : 540) || 540));
    const h = logicalHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function getCanvasPos(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    const pt = e.touches && e.touches.length ? e.touches[0] : e;
    return { x: pt.clientX - rect.left, y: pt.clientY - rect.top };
  }

  function drawLine(ctx, x1, y1, x2, y2, color, width = 2, dash = null) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawDot(ctx, x, y, fill, ring = '#ffffff', r = 6.5) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = ring;
    ctx.stroke();
    ctx.restore();
  }

  function drawLabel(ctx, text, x, y, color, align = 'center', baseline = 'middle', font = '700 12px system-ui, sans-serif') {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Standard parabola: y = -0.5 x^2 + 1.5 x + 2 = -0.5(x + 1)(x - 4)
  // A(-1, 0), B(4, 0), C(0, 2), vertex (1.5, 3.125)
  const fPara = (x) => -0.5 * x * x + 1.5 * x + 2;

  /* ==========================================================================
     STAGE 1: 铅垂高 × 水平宽求面积最大值 + 实时极值曲线
     ========================================================================== */
  // Chord BC: B(4, 0), C(0, 2) => line y = -0.5x + 2, horizontal width = 4
  // For P(x, f(x)) with x in (0, 4):
  // Q(x, -0.5x + 2) => vertical height PQ = f(x) - (-0.5x + 2) = -0.5x^2 + 2x = -0.5(x - 2)^2 + 2
  // Max PQ = 2 at x = 2 (midpoint of B and C!) => Max Area = 0.5 * 4 * 2 = 4!
  const q1 = {
    xP: 1.2,
    showTangent: true,
    showCurve: true,
    dragging: false,
  };

  function q1Map(wx, wy, plotW, h) {
    const xMin = -2.2, xMax = 5.2, yMin = -1.2, yMax = 4.2;
    const padL = 32, padR = 14, padT = 24, padB = 30;
    const sx = padL + ((wx - xMin) / (xMax - xMin)) * (plotW - padL - padR);
    const sy = h - padB - ((wy - yMin) / (yMax - yMin)) * (h - padT - padB);
    return { x: sx, y: sy };
  }

  function q1UnmapX(sx, plotW) {
    const xMin = -2.2, xMax = 5.2;
    const padL = 32, padR = 14;
    return xMin + ((sx - padL) / (plotW - padL - padR)) * (xMax - xMin);
  }

  function drawQ24Stage1() {
    const canvas = byId('canvas-q24-1');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const plotW = q1.showCurve ? Math.round(w * 0.65) : w;
    if (q1.showCurve) drawLine(ctx, plotW, 12, plotW, h - 12, pal.grid, 2);

    // Coordinate grid
    for (let gx = -2; gx <= 5; gx++) {
      const a = q1Map(gx, -1.2, plotW, h);
      const b = q1Map(gx, 4.2, plotW, h);
      drawLine(ctx, a.x, a.y, b.x, b.y, pal.grid, 1);
    }
    for (let gy = -1; gy <= 4; gy++) {
      const a = q1Map(-2.2, gy, plotW, h);
      const b = q1Map(5.2, gy, plotW, h);
      drawLine(ctx, a.x, a.y, b.x, b.y, pal.grid, 1);
    }

    // Axes
    const xL = q1Map(-2.2, 0, plotW, h), xR = q1Map(5.2, 0, plotW, h);
    const yB = q1Map(0, -1.2, plotW, h), yT = q1Map(0, 4.2, plotW, h);
    drawLine(ctx, xL.x, xL.y, xR.x, xR.y, pal.axis, 1.8);
    drawLine(ctx, yB.x, yB.y, yT.x, yT.y, pal.axis, 1.8);
    drawLabel(ctx, 'x', xR.x - 6, xR.y + 14, pal.muted);
    drawLabel(ctx, 'y', yT.x + 12, yT.y + 6, pal.muted);

    // Parabola y = -0.5x^2 + 1.5x + 2
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const wx = -1.8 + (i / 120) * 6.6;
      const wy = fPara(wx);
      const pt = q1Map(wx, wy, plotW, h);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    // Key points A(-1,0), B(4,0), C(0,2)
    const pA = q1Map(-1, 0, plotW, h);
    const pB = q1Map(4, 0, plotW, h);
    const pC = q1Map(0, 2, plotW, h);

    // Moving P(xP, f(xP)) and Q(xP, -0.5*xP + 2)
    const xP = q1.xP;
    const yP = fPara(xP);
    const yQ = -0.5 * xP + 2;
    const pq = yP - yQ; // -0.5x^2 + 2x
    const area = 0.5 * 4 * pq;
    const pP = q1Map(xP, yP, plotW, h);
    const pQ = q1Map(xP, yQ, plotW, h);
    const isMax = Math.abs(xP - 2.0) < 0.03;

    // Triangle PBC split into two shaded halves by vertical PQ!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pC.x, pC.y);
    ctx.lineTo(pP.x, pP.y);
    ctx.lineTo(pQ.x, pQ.y);
    ctx.closePath();
    ctx.fillStyle = pal.blueFill;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(pB.x, pB.y);
    ctx.lineTo(pP.x, pP.y);
    ctx.lineTo(pQ.x, pQ.y);
    ctx.closePath();
    ctx.fillStyle = pal.emeraldFill;
    ctx.fill();
    ctx.restore();

    // Triangle outline BC, PC, PB
    drawLine(ctx, pC.x, pC.y, pB.x, pB.y, pal.text, 2.2);
    drawLine(ctx, pC.x, pC.y, pP.x, pP.y, pal.blue, 2.2);
    drawLine(ctx, pB.x, pB.y, pP.x, pP.y, pal.emerald, 2.2);

    // Vertical height PQ
    drawLine(ctx, pP.x, pP.y, pQ.x, pQ.y, pal.rose, 3.2);
    // Horizontal width bracket along x-axis (0 to 4)
    const hY = pB.y + 18;
    drawLine(ctx, pC.x, hY, pB.x, hY, pal.amber, 2.2);
    drawLine(ctx, pC.x, hY - 5, pC.x, hY + 5, pal.amber, 2);
    drawLine(ctx, pB.x, hY - 5, pB.x, hY + 5, pal.amber, 2);
    drawLabel(ctx, '水平宽 d = 4 (恒定)', (pC.x + pB.x) * 0.5, hY + 12, pal.amber);

    // Parallel tangent line at P (slope = -xP + 1.5; parallel to BC when slope = -0.5 => xP = 2!)
    if (q1.showTangent) {
      const kTan = -xP + 1.5;
      const t1 = q1Map(xP - 1.3, yP - 1.3 * kTan, plotW, h);
      const t2 = q1Map(xP + 1.3, yP + 1.3 * kTan, plotW, h);
      drawLine(ctx, t1.x, t1.y, t2.x, t2.y, isMax ? pal.emerald : pal.violet, 2, [6, 4]);
      if (isMax) {
        drawLabel(ctx, '切线 ∥ BC！', t2.x - 16, t2.y - 12, pal.emerald);
      }
    }

    drawDot(ctx, pA.x, pA.y, pal.muted, '#ffffff', 4.5);
    drawDot(ctx, pC.x, pC.y, pal.blue, '#ffffff', 5.5);
    drawDot(ctx, pB.x, pB.y, pal.emerald, '#ffffff', 5.5);
    drawDot(ctx, pQ.x, pQ.y, pal.rose, '#ffffff', 5);
    drawDot(ctx, pP.x, pP.y, isMax ? pal.emerald : pal.rose, '#ffffff', 8);

    drawLabel(ctx, 'A(-1,0)', pA.x - 4, pA.y + 16, pal.muted);
    drawLabel(ctx, 'C(0,2)', pC.x - 24, pC.y - 10, pal.blue);
    drawLabel(ctx, 'B(4,0)', pB.x + 12, pB.y - 14, pal.emerald);
    drawLabel(ctx, `P(${fmt(xP, 2)}, ${fmt(yP, 2)})`, pP.x, pP.y - 17, isMax ? pal.emerald : pal.rose);
    drawLabel(ctx, `PQ=${fmt(pq, 2)}`, pP.x + 34, (pP.y + pQ.y) * 0.5, pal.rose);

    // Right panel: Real-time Area S(x) parabola curve
    if (q1.showCurve) {
      const cx0 = plotW + 34, cx1 = w - 18, cy0 = 46, cy1 = h - 42;
      drawLabel(ctx, '实时面积曲线 S(x)', (cx0 + cx1) * 0.5, 22, pal.text);
      drawLine(ctx, cx0, cy1, cx1, cy1, pal.axis, 1.6);
      drawLine(ctx, cx0, cy1, cx0, cy0, pal.axis, 1.6);
      drawLabel(ctx, 'x=0', cx0, cy1 + 14, pal.muted);
      drawLabel(ctx, 'x=2', (cx0 + cx1) * 0.5, cy1 + 14, pal.emerald);
      drawLabel(ctx, 'x=4', cx1, cy1 + 14, pal.muted);
      drawLabel(ctx, 'S=4', cx0 - 15, cy0 + 8, pal.emerald);

      // Peak guide at x=2, S=4
      const pkX = cx0 + 0.5 * (cx1 - cx0);
      const pkY = cy1 - (4 / 4.5) * (cy1 - cy0);
      drawLine(ctx, pkX, cy1, pkX, pkY, pal.emerald, 1.4, [4, 4]);
      drawLine(ctx, cx0, pkY, pkX, pkY, pal.emerald, 1.4, [4, 4]);

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const tx = (i / 80) * 4;
        const ts = 2 * (-0.5 * tx * tx + 2 * tx); // = -x^2 + 4x
        const px = cx0 + (tx / 4) * (cx1 - cx0);
        const py = cy1 - (ts / 4.5) * (cy1 - cy0);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();

      const curX = cx0 + (xP / 4) * (cx1 - cx0);
      const curY = cy1 - (area / 4.5) * (cy1 - cy0);
      drawDot(ctx, curX, curY, isMax ? pal.emerald : pal.rose, '#ffffff', 6.5);
      drawLabel(ctx, `S=${fmt(area, 2)}`, curX, curY - 15, isMax ? pal.emerald : pal.rose);
    }

    const inv = byId('q24-1-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card"><div class="inv-label">水平宽 d = xB − xC</div><div class="inv-val">4（恒定不变）</div></div>
        <div class="inv-card"><div class="inv-label">铅垂高 PQ = yP − yQ</div><div class="inv-val">${fmt(pq, 2)}</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">△PBC 面积 ½·d·PQ</div><div class="inv-val">${fmt(area, 2)}${isMax ? '（最大!）' : ''}</div></div>
      `;
    }
    const snapEl = byId('q24-1-snap');
    if (snapEl) {
      snapEl.textContent = isMax
        ? '🧲 已磁吸到中点 xP = (xC + xB)/2 = 2！铅垂高 PQ 达到最大值 2，面积最大 Smax = 4，且此时切线 ∥ BC！'
        : '🧲 拖动红点 P 或下方滑块靠近 x = 2.00，体验“铅垂高最大 = 水平中点”自动磁吸！';
      snapEl.className = `snap-badge ${isMax ? 'is-snapped' : 'is-idle'}`;
    }
    const box = byId('q24-1-insight');
    if (box) {
      box.innerHTML = `
        <strong>📐 上海中考 24 题面积杀器：铅垂法</strong><br/>
        把斜三角形 <code>△PBC</code> 沿竖直线 <code>PQ</code> 劈成左右两块：<code>S△PBC = ½·PQ·(xP − xC) + ½·PQ·(xB − xP) = ½·PQ·(xB − xC)</code>！<br/>
        当前解析式：<code>PQ = (−0.5x² + 1.5x + 2) − (−0.5x + 2) = −0.5(x − 2)² + 2</code>，<strong>x = 2（即 B、C 横坐标中点！）时必取极值！</strong>
      `;
    }
  }

  function initQ24Stage1() {
    const canvas = byId('canvas-q24-1');
    if (!canvas) return;
    const slider = byId('q24-1-xp');
    const valEl = byId('q24-1-xp-val');

    function setXP(v) {
      let nx = clamp(v, 0.15, 3.85);
      if (Math.abs(nx - 2.0) < 0.08) nx = 2.0;
      q1.xP = nx;
      if (slider) slider.value = String(nx);
      if (valEl) valEl.textContent = `xP = ${fmt(nx, 2)}`;
      drawQ24Stage1();
    }

    slider?.addEventListener('input', () => setXP(parseFloat(slider.value)));
    byId('btn-q24-1-max')?.addEventListener('click', () => setXP(2.0));
    byId('btn-q24-1-tan')?.addEventListener('click', (e) => {
      q1.showTangent = !q1.showTangent;
      e.currentTarget.classList.toggle('is-active', q1.showTangent);
      drawQ24Stage1();
    });
    byId('btn-q24-1-curve')?.addEventListener('click', (e) => {
      q1.showCurve = !q1.showCurve;
      e.currentTarget.classList.toggle('is-active', q1.showCurve);
      drawQ24Stage1();
    });

    function onDown(e) {
      const pos = getCanvasPos(canvas, e);
      const w = canvas.clientWidth;
      const plotW = q1.showCurve ? Math.round(w * 0.65) : w;
      const pP = q1Map(q1.xP, fPara(q1.xP), plotW, 350);
      if (Math.hypot(pos.x - pP.x, pos.y - pP.y) <= 28) {
        q1.dragging = true;
        if (e.cancelable) e.preventDefault();
      }
    }
    function onMove(e) {
      if (!q1.dragging) return;
      if (e.cancelable) e.preventDefault();
      const pos = getCanvasPos(canvas, e);
      const w = canvas.clientWidth;
      const plotW = q1.showCurve ? Math.round(w * 0.65) : w;
      setXP(q1UnmapX(pos.x, plotW));
    }
    function onUp() { q1.dragging = false; }

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    setXP(1.2);
  }

  /* ==========================================================================
     STAGE 2: 等腰△（两圆一线防共线伪解）& 直角△（两线一圆）存在性实验室
     ========================================================================== */
  // Fixed A(0, 2), B(3, 0), line L: symmetry axis x = 1.5 (where P moves!)
  // Wait: let's place P on the symmetry axis x = 1.5 OR on x-axis?
  // Symmetry axis x = 1.5 is CLASSIC Shanghai 24!
  // Let A(0, 3), B(4, 0) => AB = 5! Let vertical line L be x = 1.5 (symmetry axis of parabola)!
  // Let's check intersections with x = 1.5:
  // 1) Circle(A, 5): (1.5-0)^2 + (y-3)^2 = 25 => (y-3)^2 = 22.75 => y = 3 ± 4.77 (2 points!)
  // 2) Circle(B, 5): (1.5-4)^2 + (y-0)^2 = 25 => y^2 = 18.75 => y = ±4.33 (2 points!)
  // 3) Perp bisector of AB: midpoint (2, 1.5), slope AB = -3/4 => perp slope = 4/3:
  //    y - 1.5 = (4/3)(1.5 - 2) = -2/3 => y = 0.833 (1 point!)
  // Bonus: what if we also have a preset where L passes through AB so one circle intersection is COLLINEAR?
  // Better: if A(-1, 0), B(1, 2) and L is y = 0 (x-axis) or x = 0 (y-axis), let's include a special collinear trap when A(0,0), B(2,2) and P on y=x?
  // Even cleaner: A(0, 2), B(3, 0), L = x-axis (y = 0) -> Circle(B, AB) hits x-axis at TWO points that ARE collinear with B? No, A is off x-axis, so ALL 4 points on x-axis form valid isosceles triangles!
  // What creates a collinear fake solution? When A and B BOTH lie on a line or P hits line AB!
  // Let A(0, 2), B(2, 0), and P moves on line x = 1 (Wait: x=1 intersects line AB at (1, 1)! And (1,1) is the midpoint of AB, which lies on the perp bisector AND is collinear with A,B!! No, perp bisector passes through (1,1) ONLY if L passes through (1,1)!)
  // YES!! Take A(0, 2), B(2, 0), and vertical symmetry axis x = 1:
  // Wait: for A(0,2), B(2,0), AB = 2√2 ≈ 2.83:
  // - Circle(A, 2√2) meets x=1 at y = 2 ± √7 ≈ 4.65, -0.65 (2 valid)
  // - Circle(B, 2√2) meets x=1 at y = ± √7 ≈ 2.65, -2.65 (2 valid)
  // - Perp bisector of AB is y = x, which meets x=1 at (1, 1) — WHICH IS THE MIDPOINT OF AB (COLLINEAR FAKE SOLUTION!!)!
  // OH!! THAT'S MATHEMATICAL GENIUS!! Students ALWAYS forget to discard (1, 1) on x = 1!!
  // And for Right Triangle ("两线一圆") with A(0, 3), B(4, 0) on line x = 1.5:
  // - Line perp to AB at A (slope 4/3): y = 3 + (4/3)*1.5 = 5 (valid! ∠A = 90°)
  // - Line perp to AB at B (slope 4/3): y = 0 + (4/3)*(1.5 - 4) = -3.33 (valid! ∠B = 90°)
  // - Circle with diameter AB: center (2, 1.5), R = 2.5 => (1.5-2)^2 + (y-1.5)^2 = 6.25 => y = 1.5 ± √6 ≈ 3.95, -0.95 (2 valid! ∠P = 90°)
  const q2 = {
    mode: 'iso', // 'iso' | 'rt'
    showGuides: { g1: true, g2: true, g3: true },
    activeIdx: 0,
    trapCollinear: false, // toggle collinear fake-solution demo in iso mode!
  };

  function getQ2Setup() {
    if (q2.mode === 'iso') {
      if (q2.trapCollinear) {
        // A(0,2), B(2,0), L: x = 1 -> perp bisector hits (1,1) which is COLLINEAR!
        const A = { x: 0, y: 2 }, B = { x: 2, y: 0 }, xL = 1;
        const R = Math.hypot(B.x - A.x, B.y - A.y); // sqrt(8)
        const s7 = Math.sqrt(7);
        const pts = [
          { x: 1, y: 2 + s7, kind: 'g1', label: 'P₁ (AP=AB)', fake: false },
          { x: 1, y: 2 - s7, kind: 'g1', label: 'P₂ (AP=AB)', fake: false },
          { x: 1, y: s7, kind: 'g2', label: 'P₃ (BP=BA)', fake: false },
          { x: 1, y: -s7, kind: 'g2', label: 'P₄ (BP=BA)', fake: false },
          { x: 1, y: 1, kind: 'g3', label: 'P₅ (共线伪解!)', fake: true },
        ];
        return { A, B, xL, R, pts };
      } else {
        // A(0, 2.5), B(3.5, 0), L: x = 1.5 -> 5 valid distinct solutions!
        const A = { x: 0, y: 2.5 }, B = { x: 3.5, y: 0 }, xL = 1.5;
        const R = Math.hypot(B.x - A.x, B.y - A.y); // sqrt(18.5) ≈ 4.301
        const dA = Math.sqrt(R * R - (xL - A.x) ** 2);
        const dB = Math.sqrt(R * R - (xL - B.x) ** 2);
        // Perp bisector: mid(1.75, 1.25), slope AB = -2.5/3.5 = -5/7 => perp slope = 7/5 = 1.4
        const yMid = 1.25 + 1.4 * (xL - 1.75); // 0.9
        const pts = [
          { x: xL, y: A.y + dA, kind: 'g1', label: 'P₁ (AP=AB)', fake: false },
          { x: xL, y: A.y - dA, kind: 'g1', label: 'P₂ (AP=AB)', fake: false },
          { x: xL, y: B.y + dB, kind: 'g2', label: 'P₃ (BP=BA)', fake: false },
          { x: xL, y: B.y - dB, kind: 'g2', label: 'P₄ (BP=BA)', fake: false },
          { x: xL, y: yMid, kind: 'g3', label: 'P₅ (PA=PB)', fake: false },
        ];
        return { A, B, xL, R, pts };
      }
    } else {
      // Right triangle: A(0, 2.4), B(3.2, 0), AB = 4, L: x = 1.2
      const A = { x: 0, y: 2.4 }, B = { x: 3.2, y: 0 }, xL = 1.2;
      const R = 2.0; // half of AB=4
      const mid = { x: 1.6, y: 1.2 };
      // slope AB = -2.4/3.2 = -3/4 => perp slope = 4/3
      const yAtA = A.y + (4 / 3) * (xL - A.x); // 2.4 + 1.6 = 4.0
      const yAtB = B.y + (4 / 3) * (xL - B.x); // -8/3 = -2.67
      const dyC = Math.sqrt(R * R - (xL - mid.x) ** 2); // sqrt(4 - 0.16) = sqrt(3.84) ≈ 1.96
      const pts = [
        { x: xL, y: yAtA, kind: 'g1', label: 'P₁ (∠A=90°)', fake: false },
        { x: xL, y: yAtB, kind: 'g2', label: 'P₂ (∠B=90°)', fake: false },
        { x: xL, y: mid.y + dyC, kind: 'g3', label: 'P₃ (∠P=90°)', fake: false },
        { x: xL, y: mid.y - dyC, kind: 'g3', label: 'P₄ (∠P=90°)', fake: false },
      ];
      return { A, B, xL, R, mid, pts };
    }
  }

  function q2Map(wx, wy, w, h) {
    // Square aspect ratio so circles look truly circular!
    const scale = Math.min((w - 60) / 11.5, (h - 36) / 11.2);
    const cx = w * 0.44;
    const cy = h * 0.56;
    return { x: cx + (wx - 1.2) * scale, y: cy - (wy - 0.8) * scale, scale };
  }

  function drawQ24Stage2() {
    const canvas = byId('canvas-q24-2');
    const frame = setupCanvas(canvas, 360);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const { scale } = q2Map(0, 0, w, h);
    const M = (x, y) => q2Map(x, y, w, h);

    // Subtle axes
    const xL0 = M(-4.5, 0), xR0 = M(6.8, 0);
    const yB0 = M(0, -5.2), yT0 = M(0, 6.2);
    drawLine(ctx, xL0.x, xL0.y, xR0.x, xR0.y, pal.grid, 1.5);
    drawLine(ctx, yB0.x, yB0.y, yT0.x, yT0.y, pal.grid, 1.5);

    const setup = getQ2Setup();
    const { A, B, xL, R, pts } = setup;
    if (q2.activeIdx >= pts.length) q2.activeIdx = 0;

    // Symmetry axis L: x = xL
    const lTop = M(xL, 6.2), lBot = M(xL, -5.2);
    drawLine(ctx, lTop.x, lTop.y, lBot.x, lBot.y, pal.amber, 2.4, [7, 5]);
    drawLabel(ctx, `对称轴 x=${fmt(xL, 1)}`, lTop.x + 48, 20, pal.amber);

    const sA = M(A.x, A.y), sB = M(B.x, B.y);

    // Construction guides
    if (q2.mode === 'iso') {
      if (q2.showGuides.g1) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sA.x, sA.y, R * scale, 0, Math.PI * 2);
        ctx.strokeStyle = pal.blue;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.restore();
      }
      if (q2.showGuides.g2) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sB.x, sB.y, R * scale, 0, Math.PI * 2);
        ctx.strokeStyle = pal.emerald;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.restore();
      }
      if (q2.showGuides.g3) {
        // Perp bisector of AB
        const mx = (A.x + B.x) * 0.5, my = (A.y + B.y) * 0.5;
        const dx = B.x - A.x, dy = B.y - A.y;
        const nx = -dy, ny = dx;
        const p1 = M(mx - nx * 2.5, my - ny * 2.5);
        const p2 = M(mx + nx * 2.5, my + ny * 2.5);
        drawLine(ctx, p1.x, p1.y, p2.x, p2.y, pal.violet, 2, [6, 4]);
      }
    } else {
      const kPerp = 4 / 3;
      if (q2.showGuides.g1) {
        const p1 = M(A.x - 3, A.y - 3 * kPerp);
        const p2 = M(A.x + 3.5, A.y + 3.5 * kPerp);
        drawLine(ctx, p1.x, p1.y, p2.x, p2.y, pal.blue, 2, [6, 4]);
      }
      if (q2.showGuides.g2) {
        const p1 = M(B.x - 3.5, B.y - 3.5 * kPerp);
        const p2 = M(B.x + 2.5, B.y + 2.5 * kPerp);
        drawLine(ctx, p1.x, p1.y, p2.x, p2.y, pal.emerald, 2, [6, 4]);
      }
      if (q2.showGuides.g3) {
        const sM = M(setup.mid.x, setup.mid.y);
        ctx.save();
        ctx.beginPath();
        ctx.arc(sM.x, sM.y, R * scale, 0, Math.PI * 2);
        ctx.strokeStyle = pal.violet;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Active triangle highlight
    const act = pts[q2.activeIdx];
    const sP = M(act.x, act.y);
    if (!act.fake) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sB.x, sB.y);
      ctx.lineTo(sP.x, sP.y);
      ctx.closePath();
      ctx.fillStyle = pal.blueFill;
      ctx.fill();
      ctx.restore();
      drawLine(ctx, sA.x, sA.y, sP.x, sP.y, pal.rose, 2.6);
      drawLine(ctx, sB.x, sB.y, sP.x, sP.y, pal.rose, 2.6);
    } else {
      drawLine(ctx, sA.x, sA.y, sB.x, sB.y, pal.rose, 4);
    }

    // Base segment AB
    drawLine(ctx, sA.x, sA.y, sB.x, sB.y, pal.text, 3);
    drawDot(ctx, sA.x, sA.y, pal.blue, '#ffffff', 6);
    drawDot(ctx, sB.x, sB.y, pal.emerald, '#ffffff', 6);
    drawLabel(ctx, `A(${fmt(A.x, 1)},${fmt(A.y, 1)})`, sA.x - 32, sA.y - 12, pal.blue);
    drawLabel(ctx, `B(${fmt(B.x, 1)},${fmt(B.y, 1)})`, sB.x + 32, sB.y + 14, pal.emerald);

    // Draw all candidate intersection points
    pts.forEach((pt, idx) => {
      if (!q2.showGuides[pt.kind]) return;
      const sp = M(pt.x, pt.y);
      const isAct = idx === q2.activeIdx;
      const col = pt.fake ? pal.rose : pt.kind === 'g1' ? pal.blue : pt.kind === 'g2' ? pal.emerald : pal.violet;
      drawDot(ctx, sp.x, sp.y, col, '#ffffff', isAct ? 8.5 : 5.5);
      if (isAct || pt.fake) {
        drawLabel(ctx, pt.label, sp.x + 54, sp.y, col);
      }
    });

    // Update UI buttons & invariants
    const candWrap = byId('q24-2-candidates');
    if (candWrap) {
      candWrap.innerHTML = pts.map((pt, idx) => {
        const cls = ['action-chip'];
        if (idx === q2.activeIdx) cls.push('is-active');
        return `<button type="button" class="${cls.join(' ')}" data-q2-cand="${idx}">${pt.fake ? '⚠️ ' : ''}${pt.label}</button>`;
      }).join('');
      candWrap.querySelectorAll('[data-q2-cand]').forEach((b) => {
        b.addEventListener('click', () => {
          q2.activeIdx = parseInt(b.getAttribute('data-q2-cand'), 10);
          drawQ24Stage2();
        });
      });
    }

    const dAP = Math.hypot(act.x - A.x, act.y - A.y);
    const dBP = Math.hypot(act.x - B.x, act.y - B.y);
    const dAB = Math.hypot(B.x - A.x, B.y - A.y);
    const validCount = pts.filter((p) => !p.fake).length;

    const inv = byId('q24-2-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card"><div class="inv-label">当前点坐标</div><div class="inv-val">(${fmt(act.x, 2)}, ${fmt(act.y, 2)})</div></div>
        <div class="inv-card"><div class="inv-label">三边长 AB / AP / BP</div><div class="inv-val">${fmt(dAB, 2)} / ${fmt(dAP, 2)} / ${fmt(dBP, 2)}</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">有效解个数</div><div class="inv-val">${validCount} 个${q2.trapCollinear ? '（已剔除1个共线伪解）' : ''}</div></div>
      `;
    }
    const snapEl = byId('q24-2-snap');
    if (snapEl) {
      if (act.fake) {
        snapEl.textContent = '⚠️ 警报！P₅(1,1) 是 AB 中点，与 A、B 三点共线，构不成三角形！上海中考必须写出“舍去共线点”！';
        snapEl.className = 'snap-badge is-snapped';
      } else if (q2.mode === 'iso') {
        snapEl.textContent = `✅ 有效等腰解：${act.label}，用“两圆一线”分类讨论保证不重不漏！`;
        snapEl.className = 'snap-badge is-snapped';
      } else {
        snapEl.textContent = `✅ 有效直角解：${act.label}，验证勾股：最大边² = 两短边²之和！`;
        snapEl.className = 'snap-badge is-snapped';
      }
    }
    const box = byId('q24-2-insight');
    if (box) {
      box.innerHTML = q2.mode === 'iso'
        ? `<strong>⭕ 两圆一线法（找等腰三角形不漏解）：</strong><br/>
           ① 🔵 以 A 为圆心 AB 为半径画圆（<code>AP = AB</code>）；<br/>
           ② 🟢 以 B 为圆心 BA 为半径画圆（<code>BP = BA</code>）；<br/>
           ③ 🟣 作 AB 的垂直平分线（<code>PA = PB</code>）；<br/>
           <strong>避坑铁律：最后务必检查并剔除与 A、B 三点共线的交点！</strong>`
        : `<strong>📐 两线一圆法（找直角三角形不漏解）：</strong><br/>
           ① 🔵 过 A 作 AB 的垂线（<code>∠A = 90°</code>）；<br/>
           ② 🟢 过 B 作 AB 的垂线（<code>∠B = 90°</code>）；<br/>
           ③ 🟣 以 AB 为直径画圆（直径所对圆周角 <code>∠P = 90°</code>）！<br/>
           代数计算口诀：垂直用<strong>斜率乘积 k₁·k₂ = −1</strong>或<strong>勾股方程 d² + d² = d²</strong>！`;
    }
  }

  function initQ24Stage2() {
    if (!byId('canvas-q24-2')) return;
    const trapBtn = byId('btn-q24-2-trap');

    document.querySelectorAll('.q24-2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        q2.mode = btn.getAttribute('data-q24-2-mode') || 'iso';
        q2.activeIdx = 0;
        document.querySelectorAll('.q24-2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        if (trapBtn) trapBtn.classList.toggle('hidden', q2.mode !== 'iso');
        drawQ24Stage2();
      });
    });

    trapBtn?.addEventListener('click', () => {
      q2.trapCollinear = !q2.trapCollinear;
      q2.activeIdx = q2.trapCollinear ? 4 : 0;
      trapBtn.classList.toggle('is-active', q2.trapCollinear);
      drawQ24Stage2();
    });

    ['g1', 'g2', 'g3'].forEach((k) => {
      byId(`btn-q24-2-${k}`)?.addEventListener('click', (e) => {
        q2.showGuides[k] = !q2.showGuides[k];
        e.currentTarget.classList.toggle('is-active', q2.showGuides[k]);
        drawQ24Stage2();
      });
    });

    drawQ24Stage2();
  }

  /* ==========================================================================
     STAGE 3: 相似三角形存在性（对应边双解翻转）& 抛物线对称轴构平行四边形
     ========================================================================== */
  // Fixed Rt△AOC: O(0,0), A(2,0), C(0,4) => legs ratio 1 : 2!
  // On x-axis (or line x=4), fix D(4,0) and move P(4, yP) so ∠ODP = 90°, leg OD = 4 (Wait: let's take E(2,0), F(5,0) => EF = 3, P(5, yP)!)
  // Right triangle △EFP has ∠F = 90°, EF = 3. To be similar to △AOC (legs 2 and 4, ratio 1:2):
  // Case 1 (正对应 EF/OA = FP/OC): 3/2 = yP/4 => yP = 6 (or -6)
  // Case 2 (翻转对应 EF/OC = FP/OA): 3/4 = yP/2 => yP = 1.5 (or -1.5)
  const q3 = {
    mode: 'sim', // 'sim' | 'para'
    yP: 3.0,
    dragging: false,
  };

  function q3Map(wx, wy, w, h) {
    const scale = Math.min((w - 56) / 10.5, (h - 40) / 9.2);
    const ox = w * 0.22;
    const oy = h * 0.72;
    return { x: ox + wx * scale, y: oy - wy * scale, scale };
  }

  function drawQ24Stage3() {
    const canvas = byId('canvas-q24-3');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const M = (x, y) => q3Map(x, y, w, h);
    // Axes
    const xL = M(-1.5, 0), xR = M(8.2, 0), yB = M(0, -2.2), yT = M(0, 6.8);
    drawLine(ctx, xL.x, xL.y, xR.x, xR.y, pal.axis, 1.8);
    drawLine(ctx, yB.x, yB.y, yT.x, yT.y, pal.axis, 1.8);

    // Fixed reference Rt△AOC: O(0,0), A(2,0), C(0,4)
    const sO = M(0, 0), sA = M(2, 0), sC = M(0, 4);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sO.x, sO.y);
    ctx.lineTo(sA.x, sA.y);
    ctx.lineTo(sC.x, sC.y);
    ctx.closePath();
    ctx.fillStyle = pal.blueFill;
    ctx.fill();
    ctx.restore();
    drawLine(ctx, sO.x, sO.y, sA.x, sA.y, pal.blue, 2.5);
    drawLine(ctx, sO.x, sO.y, sC.x, sC.y, pal.blue, 2.5);
    drawLine(ctx, sA.x, sA.y, sC.x, sC.y, pal.blue, 2.5);
    drawLabel(ctx, 'O(0,0)', sO.x - 18, sO.y + 16, pal.muted);
    drawLabel(ctx, 'A(2,0)', sA.x, sA.y + 16, pal.blue);
    drawLabel(ctx, 'C(0,4)', sC.x - 24, sC.y, pal.blue);
    drawLabel(ctx, '直角边 2:4 = 1:2', M(1.0, 1.5).x + 14, M(1.0, 1.5).y, pal.blue);

    if (q3.mode === 'sim') {
      // Movable Rt△EFP: E(3,0), F(6,0) => EF = 3, P(6, yP)
      const sE = M(3, 0), sF = M(6, 0), sP = M(6, q3.yP);
      const isSol1 = Math.abs(q3.yP - 6.0) < 0.08;
      const isSol2 = Math.abs(q3.yP - 1.5) < 0.08;
      const snapped = isSol1 || isSol2;

      // Track line x = 6
      drawLine(ctx, M(6, -1.8).x, M(6, -1.8).y, M(6, 6.6).x, M(6, 6.6).y, pal.amber, 1.8, [6, 5]);
      // Ghost marks at y=6 and y=1.5
      drawDot(ctx, M(6, 6).x, M(6, 6).y, pal.emeraldFill, pal.emerald, 6);
      drawDot(ctx, M(6, 1.5).x, M(6, 1.5).y, pal.violetFill, pal.violet, 6);
      drawLabel(ctx, '解① y=6 (正相似)', M(6, 6).x + 64, M(6, 6).y, pal.emerald);
      drawLabel(ctx, '解② y=1.5 (翻转相似)', M(6, 1.5).x + 70, M(6, 1.5).y, pal.violet);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sE.x, sE.y);
      ctx.lineTo(sF.x, sF.y);
      ctx.lineTo(sP.x, sP.y);
      ctx.closePath();
      ctx.fillStyle = snapped ? pal.emeraldFill : pal.roseFill;
      ctx.fill();
      ctx.restore();
      drawLine(ctx, sE.x, sE.y, sF.x, sF.y, snapped ? pal.emerald : pal.rose, 2.5);
      drawLine(ctx, sF.x, sF.y, sP.x, sP.y, snapped ? pal.emerald : pal.rose, 2.8);
      drawLine(ctx, sE.x, sE.y, sP.x, sP.y, snapped ? pal.emerald : pal.rose, 2.5);

      // Right angle box at F
      drawLine(ctx, sF.x - 10, sF.y, sF.x - 10, sF.y - 10, pal.muted, 1.5);
      drawLine(ctx, sF.x - 10, sF.y - 10, sF.x, sF.y - 10, pal.muted, 1.5);

      drawDot(ctx, sE.x, sE.y, pal.text, '#ffffff', 5);
      drawDot(ctx, sF.x, sF.y, pal.text, '#ffffff', 5);
      drawDot(ctx, sP.x, sP.y, snapped ? pal.emerald : pal.rose, '#ffffff', 8);
      drawLabel(ctx, 'E(3,0)', sE.x, sE.y + 16, pal.text);
      drawLabel(ctx, 'F(6,0)', sF.x, sF.y + 16, pal.text);
      drawLabel(ctx, `P(6, ${fmt(q3.yP, 2)})`, sP.x - 42, sP.y - 12, snapped ? pal.emerald : pal.rose);

      const ratio = q3.yP / 3;
      const inv = byId('q24-3-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">母△AOC 两直角边比</div><div class="inv-val">OA : OC = 2 : 4 (1 : 2)</div></div>
          <div class="inv-card"><div class="inv-label">动△EFP 两直角边比</div><div class="inv-val">EF : FP = 3 : ${fmt(q3.yP, 2)}</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">是否相似</div><div class="inv-val">${isSol1 ? '✅ 正相似(k=1.5)' : isSol2 ? '✅ 翻转相似(k=0.75)' : '❌ 比例不匹配'}</div></div>
        `;
      }
      const snapEl = byId('q24-3-snap');
      if (snapEl) {
        snapEl.textContent = isSol1
          ? '🧲 磁吸解①：EF/OA = FP/OC ⇒ 3/2 = FP/4 ⇒ FP = 6（对应顺序 △EFP ∽ △AOC）！'
          : isSol2
          ? '🧲 磁吸解②：EF/OC = FP/OA ⇒ 3/4 = FP/2 ⇒ FP = 1.5（翻转对应 △FEP ∽ △AOC）！'
          : '🧲 上下拖动点 P 靠近 y = 6.0 或 y = 1.5 自动磁吸，体会“无∽符号必分类讨论两解”！';
        snapEl.className = `snap-badge ${snapped ? 'is-snapped' : 'is-idle'}`;
      }
      const box = byId('q24-3-insight');
      if (box) {
        box.innerHTML = `
          <strong>🔥 上海中考 24/25 题最狠文字陷阱：</strong><br/>
          • 写<strong>“△EFP ∽ △AOC”</strong>（带符号）：顶点已锁定，<strong>只有 1 解</strong>（<code>yP = 6</code>）！<br/>
          • 写<strong>“以 E、F、P 为顶点的三角形与 △AOC 相似”</strong>（汉字描述）：两直角边可互换对应，<strong>必出 2 解</strong>（<code>FP = 6</code> 或 <code>FP = 1.5</code>，若可在 x 轴下方还要加负半轴共 4 解！）
        `;
      }
    } else {
      // Parallelogram with A(2,0), C(0,4), Q on parabola, P on symmetry axis!
      // Demo: Given A(2,0), C(0,4), M(5, 2) => diagonal midpoint pairing for P(3, 6) or P(7, -2)
      const sM = M(5, 2), sP = M(3, q3.yP);
      const isHit = Math.abs(q3.yP - 6.0) < 0.12;
      drawLine(ctx, M(3, -1.8).x, M(3, -1.8).y, M(3, 6.6).x, M(3, 6.6).y, pal.amber, 1.8, [6, 5]);
      drawLabel(ctx, '对称轴 x = 3', M(3, 6.4).x + 48, M(3, 6.4).y, pal.amber);

      // Quadrilateral A(2,0) - M(5,2) - P(3,yP) - C(0,4)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sM.x, sM.y);
      ctx.lineTo(sP.x, sP.y);
      ctx.lineTo(sC.x, sC.y);
      ctx.closePath();
      ctx.fillStyle = isHit ? pal.emeraldFill : pal.violetFill;
      ctx.fill();
      ctx.restore();
      drawLine(ctx, sA.x, sA.y, sM.x, sM.y, pal.text, 2.2);
      drawLine(ctx, sM.x, sM.y, sP.x, sP.y, isHit ? pal.emerald : pal.rose, 2.4);
      drawLine(ctx, sP.x, sP.y, sC.x, sC.y, isHit ? pal.emerald : pal.rose, 2.4);
      // Diagonals AP and CM
      drawLine(ctx, sA.x, sA.y, sP.x, sP.y, pal.amber, 1.8, [4, 4]);
      drawLine(ctx, sC.x, sC.y, sM.x, sM.y, pal.amber, 1.8, [4, 4]);

      drawDot(ctx, sM.x, sM.y, pal.amber, '#ffffff', 6);
      drawDot(ctx, sP.x, sP.y, isHit ? pal.emerald : pal.rose, '#ffffff', 8);
      drawLabel(ctx, 'M(5,2)', sM.x + 28, sM.y, pal.amber);
      drawLabel(ctx, `P(3, ${fmt(q3.yP, 2)})`, sP.x + 44, sP.y, isHit ? pal.emerald : pal.rose);

      const inv = byId('q24-3-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">对角线 CM 中点</div><div class="inv-val">(2.5, 3.0)</div></div>
          <div class="inv-card"><div class="inv-label">对角线 AP 中点</div><div class="inv-val">(2.5, ${fmt(q3.yP / 2, 2)})</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">平行四边形判定</div><div class="inv-val">${isHit ? '✅ 对角线平分重合！' : '❌ 中点未重合'}</div></div>
        `;
      }
      const snapEl = byId('q24-3-snap');
      if (snapEl) {
        snapEl.textContent = isHit
          ? '🧲 磁吸 P(3, 6)！由 xA + xP = xC + xM (2+3=0+5) 且 yA + yP = yC + yM (0+6=4+2)，秒出平行四边形！'
          : '🧲 拖动点 P 靠近 y = 6.0，亲眼见证对角线中点严格重合！';
        snapEl.className = `snap-badge ${isHit ? 'is-snapped' : 'is-idle'}`;
      }
      const box = byId('q24-3-insight');
      if (box) {
        box.innerHTML = `<strong>⚡ 抛物线平行四边形秒杀口诀（对角线中点公式）：</strong><br/>只要以 <code>AC</code>、<code>AM</code>、<code>CM</code> 分别轮流作对角线，套用 <code>x对₁ + x对₂ = x另₁ + x另₂</code>，一步列出全部 3 种分类解！`;
      }
    }
  }

  function initQ24Stage3() {
    const canvas = byId('canvas-q24-3');
    if (!canvas) return;
    const slider = byId('q24-3-yp');
    const valEl = byId('q24-3-yp-val');

    function setYP(v) {
      let ny = clamp(v, 0.4, 6.4);
      if (Math.abs(ny - 6.0) < 0.14) ny = 6.0;
      else if (q3.mode === 'sim' && Math.abs(ny - 1.5) < 0.14) ny = 1.5;
      q3.yP = ny;
      if (slider) slider.value = String(ny);
      if (valEl) valEl.textContent = `yP = ${fmt(ny, 2)}`;
      drawQ24Stage3();
    }

    slider?.addEventListener('input', () => setYP(parseFloat(slider.value)));
    document.querySelectorAll('.q24-3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        q3.mode = btn.getAttribute('data-q24-3-mode') || 'sim';
        document.querySelectorAll('.q24-3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawQ24Stage3();
      });
    });

    byId('btn-q24-3-sol1')?.addEventListener('click', () => { q3.mode = 'sim'; setYP(6.0); });
    byId('btn-q24-3-sol2')?.addEventListener('click', () => { q3.mode = 'sim'; setYP(1.5); });

    function onDown(e) {
      const pos = getCanvasPos(canvas, e);
      const px = q3.mode === 'sim' ? 6 : 3;
      const sP = q3Map(px, q3.yP, canvas.clientWidth, 350);
      if (Math.hypot(pos.x - sP.x, pos.y - sP.y) <= 28) {
        q3.dragging = true;
        if (e.cancelable) e.preventDefault();
      }
    }
    function onMove(e) {
      if (!q3.dragging) return;
      if (e.cancelable) e.preventDefault();
      const pos = getCanvasPos(canvas, e);
      const { scale } = q3Map(0, 0, canvas.clientWidth, 350);
      const oy = 350 * 0.72;
      setYP((oy - pos.y) / scale);
    }
    function onUp() { q3.dragging = false; }

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    setYP(3.0);
  }

  /* ==========================================================================
     STAGE 4: 5 道上海中考 24 题高频母题诊所
     ========================================================================== */
  const Q24_CLINIC = [
    {
      title: '题 1 · 铅垂高求抛物线三角形最大面积',
      badge: '铅垂法最值',
      svg: `<svg viewBox="0 0 300 140" style="width:100%;max-width:320px;height:auto;">
        <line x1="25" y1="115" x2="275" y2="115" stroke="#64748b" stroke-width="1.8"/>
        <line x1="85" y1="130" x2="85" y2="14" stroke="#64748b" stroke-width="1.8"/>
        <path d="M 38 115 Q 130 -18 222 115" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
        <polygon points="85,48 222,115 154,32" fill="rgba(59,130,246,0.16)" stroke="#10b981" stroke-width="2"/>
        <line x1="154" y1="32" x2="154" y2="82" stroke="#e11d48" stroke-width="2.8"/>
        <circle cx="85" cy="48" r="4" fill="#3b82f6"/><text x="58" y="48" fill="#3b82f6" font-size="12" font-weight="700">C(0,3)</text>
        <circle cx="222" cy="115" r="4" fill="#10b981"/><text x="234" y="130" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">B(3,0)</text>
        <circle cx="154" cy="32" r="4.5" fill="#e11d48"/><text x="164" y="26" fill="#e11d48" font-size="12" font-weight="700">P</text>
        <circle cx="154" cy="82" r="3.5" fill="#e11d48"/><text x="166" y="76" fill="#e11d48" font-size="12" font-weight="700">Q</text>
      </svg>`,
      stem: '抛物线 y = −x² + 2x + 3 与 x 轴正半轴交于 B(3, 0)，与 y 轴交于 C(0, 3)。动点 P 在第一象限抛物线上，求 △PBC 面积的最大值。',
      hint: '直线 BC 为 y = −x + 3，铅垂高 PQ = (−x²+2x+3) − (−x+3) = −x² + 3x，在 B、C 横坐标中点 x = 1.5 时最大！',
      options: ['27/8', '9/4', '27/4', '9/2'],
      answer: 0,
      explain: '水平宽 d = xB − xC = 3；铅垂高 PQ = −x² + 3x，当 x = 3/2 时 PQmax = 9/4。故 Smax = ½ × 3 × (9/4) = 27/8！（易错：漏乘 ½ 会错选 27/4！）',
    },
    {
      title: '题 2 · 两圆一线法防共线伪解',
      badge: '等腰存在性避坑',
      svg: `<svg viewBox="0 0 280 132" style="width:100%;max-width:300px;height:auto;">
        <line x1="30" y1="104" x2="250" y2="104" stroke="#64748b" stroke-width="1.8"/>
        <line x1="88" y1="122" x2="88" y2="14" stroke="#64748b" stroke-width="1.8"/>
        <line x1="138" y1="122" x2="138" y2="14" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="6 4"/>
        <line x1="88" y1="36" x2="188" y2="104" stroke="#3b82f6" stroke-width="2.8"/>
        <circle cx="88" cy="36" r="4.5" fill="#3b82f6"/><text x="60" y="38" fill="#3b82f6" font-size="12" font-weight="700">A(0,2)</text>
        <circle cx="188" cy="104" r="4.5" fill="#10b981"/><text x="192" y="122" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">B(2,0)</text>
        <text x="164" y="24" fill="#f59e0b" font-size="12" font-weight="700">直线 x=1</text>
      </svg>`,
      stem: '平面直角坐标系中，定点 A(0, 2)、B(2, 0)，点 P 在直线 x = 1 上运动。能使 △PAB 为等腰三角形的点 P 一共有几个？',
      hint: '用两圆一线：圆 A 交 2 点、圆 B 交 2 点、AB 垂直平分线交 1 点——但请检查交点 (1, 1) 是否在直线 AB 上！',
      options: ['5 个', '4 个', '3 个', '2 个'],
      answer: 1,
      explain: '圆 A 得 2 个，圆 B 得 2 个，AB 中垂线 y = x 交 x = 1 于 (1, 1)——但 (1, 1) 正好是 AB 中点，三点共线必须舍去！所以只有 4 个有效解！',
    },
    {
      title: '题 3 · 两线一圆法求直角三角形个数',
      badge: '直角存在性',
      svg: `<svg viewBox="0 0 280 128" style="width:100%;max-width:300px;height:auto;">
        <line x1="25" y1="98" x2="255" y2="98" stroke="#64748b" stroke-width="1.8"/>
        <line x1="65" y1="118" x2="65" y2="16" stroke="#64748b" stroke-width="1.8"/>
        <line x1="25" y1="42" x2="255" y2="42" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="6 4"/>
        <line x1="65" y1="98" x2="195" y2="98" stroke="#3b82f6" stroke-width="3.6"/>
        <circle cx="65" cy="98" r="4.5" fill="#3b82f6"/><text x="46" y="114" fill="#3b82f6" font-size="12" font-weight="700">A(0,0)</text>
        <circle cx="195" cy="98" r="4.5" fill="#10b981"/><text x="195" y="114" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">B(4,0)</text>
        <text x="220" y="34" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">直线 y=2 (P在此运动)</text>
      </svg>`,
      stem: '已知 A(0, 0)、B(4, 0)，点 P 在水平直线 y = 2 上运动。使 △PAB 为直角三角形的点 P 共有几个？',
      hint: '过 A、B 分别作 AB 垂线交 y = 2 得 2 个点；以 AB 为直径的圆半径 R = 2，正好与 y = 2 相切于 (2, 2)！',
      options: ['2 个', '3 个', '4 个', '5 个'],
      answer: 1,
      explain: '过 A 的垂线 x=0 交于 (0,2)，过 B 的垂线 x=4 交于 (4,2)；以 AB 为直径的圆圆心 (2,0)、半径 R = 2，恰好与直线 y = 2 相切，仅有 1 个切点 (2,2)！共 2 + 1 = 3 个！',
    },
    {
      title: '题 4 · 相似存在性文字表述防漏解',
      badge: '相似双解翻转',
      noDiagram: true,
      stem: 'Rt△AOC 两直角边 OA = 2, OC = 4。若 Rt△EFP（∠F = 90°）中 EF = 3，且以 E、F、P 为顶点的三角形与 △AOC 相似，则直角边 FP 的长可能是？',
      hint: '题目用汉字“相似”而非“∽”，说明 EF 既可以对应 OA，也可以对应 OC！',
      options: ['只能是 6', '只能是 1.5', '6 或 1.5', '6 或 2'],
      answer: 2,
      explain: '分两种对应：① EF/OA = FP/OC ⇒ 3/2 = FP/4 ⇒ FP = 6；② EF/OC = FP/OA ⇒ 3/4 = FP/2 ⇒ FP = 1.5。故 FP = 6 或 1.5！',
    },
    {
      title: '题 5 · 抛物线对称轴 + 平行四边形坐标秒杀',
      badge: '中点配对法',
      noDiagram: true,
      stem: '已知抛物线上三点 A(−1, 0)、B(3, 0)、C(0, 3)，若平面内一点 D 使 A、B、C、D 为顶点的四边形是平行四边形，则满足条件的点 D 横坐标不可能是？',
      hint: '三解公式：xD = xB+xC−xA，或 xA+xC−xB，或 xA+xB−xC，逐一算出对比！',
      options: ['4', '−4', '2', '3'],
      answer: 3,
      explain: '分别算出三个解的横坐标：x₁ = 3+0−(−1) = 4；x₂ = −1+0−3 = −4；x₃ = −1+3−0 = 2。因此横坐标不可能是 3！',
    },
  ];

  const q24Solved = new Set();
  let q24Idx = 0;

  function renderQ24Clinic() {
    const pills = byId('q24-clinic-pills');
    const mount = byId('q24-clinic-mount');
    const score = byId('q24-clinic-score');
    if (!pills || !mount) return;
    if (score) score.textContent = `已通关 ${q24Solved.size} / ${Q24_CLINIC.length}`;

    pills.innerHTML = Q24_CLINIC.map((q, i) => {
      const cls = ['action-chip'];
      if (i === q24Idx) cls.push('is-active');
      return `<button type="button" class="${cls.join(' ')}" data-q24-q="${i}">${q24Solved.has(i) ? '✓ ' : ''}第 ${i + 1} 题</button>`;
    }).join('');
    pills.querySelectorAll('[data-q24-q]').forEach((b) => {
      b.addEventListener('click', () => {
        q24Idx = parseInt(b.getAttribute('data-q24-q'), 10);
        renderQ24Clinic();
      });
    });

    const q = Q24_CLINIC[q24Idx];
    mount.innerHTML = `
      <div class="callout-box" style="margin-bottom:12px;">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <strong>${q.title}</strong>
          <span class="action-chip" style="pointer-events:none;">${q.badge}</span>
        </div>
        <p style="margin:6px 0 10px;line-height:1.65;">${q.stem}</p>
        ${q.svg ? `<div style="display:flex;justify-content:center;margin:10px 0;padding:8px;border-radius:10px;background:var(--content);border:1px solid var(--card-border);">${q.svg}</div>` : q.noDiagram ? `<div class="text-xs opacity-80" style="margin:8px 0;padding:6px 10px;border-radius:8px;border:1px dashed var(--border);">🚫 本题为经典无图分类讨论题（未锁定顶点顺序，请自行画草图防漏解！）</div>` : ''}
        <button type="button" id="q24-clinic-hint-btn" class="action-chip">💡 点亮破题思路</button>
        <div id="q24-clinic-hint-box" class="hidden" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px dashed var(--accent);">${q.hint}</div>
      </div>
      <div class="chip-row" style="margin-bottom:10px;">
        ${q.options.map((o, i) => `<button type="button" class="action-chip" data-q24-opt="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
      </div>
      <div id="q24-clinic-fb" class="callout-box hidden"></div>
    `;
    byId('q24-clinic-hint-btn')?.addEventListener('click', () => byId('q24-clinic-hint-box')?.classList.toggle('hidden'));
    mount.querySelectorAll('[data-q24-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = parseInt(b.getAttribute('data-q24-opt'), 10);
        const fb = byId('q24-clinic-fb');
        if (!fb) return;
        fb.classList.remove('hidden');
        if (idx === q.answer) {
          q24Solved.add(q24Idx);
          if (score) score.textContent = `已通关 ${q24Solved.size} / ${Q24_CLINIC.length}`;
          fb.innerHTML = `<strong>✅ 回答正确！</strong> ${q.explain}`;
          b.classList.add('is-active');
        } else {
          fb.innerHTML = `<strong>❌ 再检查一下！</strong> ${q.hint}`;
        }
      });
    });
  }

  function initQ24ProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('q24-1-proof-scaffold', {
      level1: '动点 P 在抛物线 BC 段上方，过 P 作 PQ ∥ y 轴交 BC 于 Q，推导 △PBC 的面积公式。',
      level2: '把 △PBC 沿竖直线 PQ 拆成左侧 △PCQ 和右侧 △PBQ，两块共享底边 PQ！',
      level3: '两块三角形的高之和正好等于 B、C 两点的水平横坐标差 (xB − xC)！',
      steps: [
        { prefix: '将 △PBC 沿 PQ 分割为 △PCQ 与 △PBQ，其高分别为 (xP − xC) 与', choices: ['(xB − xP)', '(yB − yP)', '(xP + xB)'], correct: 0, suffix: '；', feedback: '左右水平距离相加！' },
        { prefix: '提取公因式 ½·PQ 后，面积 S△PBC = ½ × PQ ×', choices: ['(yC − yB)', '(xB − xC)', 'BC'], correct: 1, suffix: '；', feedback: '这就是“½ × 铅垂高 × 水平宽”！' },
        { prefix: '因为水平宽恒定，当点 P 横坐标位于 B、C 横坐标的', choices: ['中点', '三等分点', '任意点'], correct: 0, suffix: '时，PQ 与面积同时达到最大！', feedback: '抛物线与直线作差的二次函数对称轴恒在中点！' },
      ],
    });

    window.mountGeometryProofScaffold('q24-2-proof-scaffold', {
      level1: '已知定点 A、B 及动点轨道直线 L，如何做到“找等腰△”与“找直角△”100% 不漏解、不留伪解？',
      level2: '按“谁做顶角 / 谁做直角顶点”分三类讨论：等腰对应【两圆一线】，直角对应【两线一圆】！',
      level3: '算出全部交点坐标后，最后一步必须检验是否出现三点共线或两点重合！',
      steps: [
        { prefix: '找等腰△PAB 时，PA = PB 对应的几何轨迹是线段 AB 的', choices: ['垂线', '垂直平分线', '以 AB 为直径的圆'], correct: 1, suffix: '；', feedback: '中垂线上任意点到两端距离相等！' },
        { prefix: '找直角△PAB 时，∠APB = 90° 对应的几何轨迹是', choices: ['以 AB 为直径的圆（不含 A、B）', 'AB 的中垂线', '以 A 为圆心的圆'], correct: 0, suffix: '；', feedback: '直径所对圆周角恒为 90°！' },
        { prefix: '用几何法画出全部交点后，最后一步防丢分检查是剔除', choices: ['坐标为小数的点', '三点共线或重合的伪解', '在第二象限的点'], correct: 1, suffix: '。', feedback: '上海 24 题超高频扣分点！' },
      ],
    });

    window.mountGeometryProofScaffold('q24-3-proof-scaffold', {
      level1: '在坐标系中，为什么“△EFP 与 △AOC 相似”往往比“△EFP ∽ △AOC”多出一倍的解？',
      level2: '汉字“相似”没有锁定对应顶点顺序，已知直角相等后，剩下两条直角边可以“正对应”也可以“交叉对应”！',
      level3: '遇到平行四边形第四顶点问题，则直接按谁作对角线轮换 3 次套中点公式！',
      steps: [
        { prefix: '已知 ∠F = ∠O = 90°，若题目写“△EFP 与 △AOC 相似”，则直角边比例有', choices: ['1 种情况', '2 种情况（正对应 & 翻转对应）', '4 种情况'], correct: 1, suffix: '；', feedback: '切记画草图把两条直角边互换一次！' },
        { prefix: '求平行四边形 ABCD 第四顶点坐标，最不易漏解且免画图的代数通法是', choices: ['量角器测量', '对角线中点坐标公式（x₁+x₃ = x₂+x₄）', '勾股定理'], correct: 1, suffix: '。', feedback: '对角线互相平分 ⇒ 两组对顶之和相等！' },
      ],
    });
  }

  function redrawQ24All() {
    const pane = byId('topic-pane-quad24');
    if (!pane || pane.classList.contains('hidden')) return;
    drawQ24Stage1();
    drawQ24Stage2();
    drawQ24Stage3();
  }

  function initQ24Navigation() {
    const tabs = document.querySelectorAll('.q24-stage-tab');
    const sections = document.querySelectorAll('.q24-stage-section');
    function show(id) {
      tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('data-q24-stage') === id));
      sections.forEach((s) => s.classList.toggle('hidden', s.id !== id));
      requestAnimationFrame(redrawQ24All);
    }
    tabs.forEach((t) => t.addEventListener('click', () => show(t.getAttribute('data-q24-stage'))));
    document.querySelectorAll('[data-goto-q24-stage]').forEach((b) => {
      b.addEventListener('click', () => show(b.getAttribute('data-goto-q24-stage')));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initQ24Navigation();
    initQ24Stage1();
    initQ24Stage2();
    initQ24Stage3();
    renderQ24Clinic();
    initQ24ProofScaffolds();
    window.addEventListener('resize', redrawQ24All);
    window.addEventListener('themechange', redrawQ24All);
  });
})();
