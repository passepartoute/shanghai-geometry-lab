/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题七：九年级上册 第29章《锐角三角比与解直角三角形》（新版《三角初步》）
 * 涵盖：相似缩放不变量 · 单位圆恒等式 · 非直角反例 · 仰俯角/坡比/方向角 · 破斜为直作高与网格格点 · 5道高频母题诊所
 */
(function () {
  'use strict';

  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;

  function getThemeColors() {
    const cs = getComputedStyle(document.documentElement);
    const isLight =
      document.documentElement.classList.contains('light') ||
      (!document.documentElement.classList.contains('dark') &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: light)').matches);

    const pick = (varName, fallbackLight, fallbackDark) => {
      const val = cs.getPropertyValue(varName).trim();
      if (val) return val;
      return isLight ? fallbackLight : fallbackDark;
    };

    return {
      isLight,
      fg: pick('--foreground', '#0f172a', '#f1f5f9'),
      muted: pick('--muted-foreground', '#64748b', '#94a3b8'),
      border: pick('--border', '#cbd5e1', '#334155'),
      card: pick('--card', '#ffffff', '#1e293b'),
      bg: pick('--background', '#f8fafc', '#0f172a'),
      primary: pick('--primary', '#2563eb', '#3b82f6'),
      blue: pick('--chart-1', '#2563eb', '#60a5fa'),
      teal: pick('--chart-2', '#0d9488', '#2dd4bf'),
      amber: pick('--chart-3', '#d97706', '#fbbf24'),
      coral: pick('--chart-4', '#e11d48', '#fb7185'),
      emerald: pick('--success', '#16a34a', '#4ade80'),
      warning: pick('--warning', '#d97706', '#fbbf24'),
      error: pick('--error', '#dc2626', '#f87171')
    };
  }

  function setupHiDPICanvas(canvas, logicalHeight) {
    canvas.style.width = '100%';
    canvas.style.height = logicalHeight + 'px';
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(260, Math.floor(rect.width || canvas.parentElement.clientWidth || 320));
    const height = logicalHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawSegment(ctx, p1, p2, color, width = 2.2, dash = []) {
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawPolygonFill(ctx, pts, color, alpha = 0.16) {
    if (!pts || pts.length < 3) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function drawPolygonStroke(ctx, pts, color, width = 2.2, dash = []) {
    if (!pts || pts.length < 3) return;
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
  }

  function drawPoint(ctx, x, y, label, color, opts = {}) {
    const r = opts.radius || 5;
    ctx.save();
    if (opts.draggable) {
      ctx.beginPath();
      ctx.arc(x, y, r + 7, 0, Math.PI * 2);
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.globalAlpha = 0.68;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    if (label) {
      const ox = opts.ox !== undefined ? opts.ox : 0;
      const oy = opts.oy !== undefined ? opts.oy : -15;
      ctx.font = '700 13px system-ui, -apple-system, sans-serif';
      ctx.textAlign = opts.align || 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = opts.labelColor || color;
      ctx.fillText(label, x + ox, y + oy);
    }
    ctx.restore();
  }

  function drawRightAngleMark(ctx, vertex, p1, p2, size, color) {
    const v1 = { x: p1.x - vertex.x, y: p1.y - vertex.y };
    const v2 = { x: p2.x - vertex.x, y: p2.y - vertex.y };
    const l1 = Math.hypot(v1.x, v1.y) || 1;
    const l2 = Math.hypot(v2.x, v2.y) || 1;
    const u1 = { x: (v1.x / l1) * size, y: (v1.y / l1) * size };
    const u2 = { x: (v2.x / l2) * size, y: (v2.y / l2) * size };
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(vertex.x + u1.x, vertex.y + u1.y);
    ctx.lineTo(vertex.x + u1.x + u2.x, vertex.y + u1.y + u2.y);
    ctx.lineTo(vertex.x + u2.x, vertex.y + u2.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  /**
   * 向量法绘制严格处于内角侧的角度弧线，杜绝翻转成优角
   */
  function drawInteriorAngleArc(ctx, V, P1, P2, radius, color, label, opts = {}) {
    const a1 = Math.atan2(P1.y - V.y, P1.x - V.x);
    const a2 = Math.atan2(P2.y - V.y, P2.x - V.x);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    const anticlockwise = diff < 0;
    const mid = a1 + diff / 2;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(V.x, V.y);
    ctx.arc(V.x, V.y, radius, a1, a2, anticlockwise);
    ctx.closePath();
    ctx.globalAlpha = opts.fillAlpha !== undefined ? opts.fillAlpha : 0.16;
    ctx.fillStyle = color;
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(V.x, V.y, radius, a1, a2, anticlockwise);
    ctx.strokeStyle = color;
    ctx.lineWidth = opts.lineWidth || 2.1;
    ctx.stroke();

    if (label) {
      const distR = radius + (opts.labelOffset || 17);
      ctx.font = '700 12px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, V.x + Math.cos(mid) * distR, V.y + Math.sin(mid) * distR);
    }
    ctx.restore();
  }

  /**
   * 沿图形外法线自动计算顶点标签偏移，防止被线段遮挡
   */
  function outwardOffset(pt, center, distPx = 18) {
    const dx = pt.x - center.x;
    const dy = pt.y - center.y;
    const len = Math.hypot(dx, dy) || 1;
    return { ox: (dx / len) * distPx, oy: (dy / len) * distPx };
  }

  function drawMidLabel(ctx, p1, p2, text, color, offsetPx = 14, side = 1) {
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * offsetPx * side;
    const ny = (dx / len) * offsetPx * side;
    ctx.save();
    ctx.font = '700 12px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, mx + nx, my + ny);
    ctx.restore();
  }

  function getPointerPos(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches && e.touches.length ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches && e.touches.length ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function renderInvariants(elId, items) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = items
      .map(
        (it) => `
      <div class="invariant-kpi ${it.highlight ? 'is-highlight' : ''}">
        <span class="kpi-label">${it.label}</span>
        <span class="kpi-val">${it.val}</span>
      </div>`
      )
      .join('');
  }

  function setSnapBadge(elId, active, text) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.className = `snap-badge ${active ? 'is-snapped' : 'is-idle'}`;
    el.textContent = text;
  }

  function getExactSpecialTrig(deg) {
    if (Math.abs(deg - 30) < 0.05) {
      return { deg: 30, sin: '1/2', cos: '√3/2', tan: '√3/3', cot: '√3', ratio: '1 : √3 : 2' };
    }
    if (Math.abs(deg - 45) < 0.05) {
      return { deg: 45, sin: '√2/2', cos: '√2/2', tan: '1', cot: '1', ratio: '1 : 1 : √2' };
    }
    if (Math.abs(deg - 60) < 0.05) {
      return { deg: 60, sin: '√3/2', cos: '1/2', tan: '√3', cot: '√3/3', ratio: '√3 : 1 : 2' };
    }
    return null;
  }

  function snapSpecialAngle(deg, tol = 2.4) {
    for (const sp of [30, 45, 60]) {
      if (Math.abs(deg - sp) <= tol) return { deg: sp, snapped: true };
    }
    return { deg: Math.round(deg * 10) / 10, snapped: false };
  }

  // =========================================================================
  // Progress Tracking (Topic 07: 锐角三角比与解直角三角形)
  // =========================================================================
  const trigMilestones = new Set(['trig_s1']);
  const TRIG_TOTAL = 9;

  function markTrigMilestone(key) {
    trigMilestones.add(key);
    updateTrigProgress();
  }

  function updateTrigProgress() {
    if (document.documentElement.getAttribute('data-active-topic') !== 'trig') return;
    const count = trigMilestones.size;
    const pct = Math.min(100, Math.round((count / TRIG_TOTAL) * 100));
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${TRIG_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // TRIG STAGE 1: 锐角三角比缩放不变量 · 单位斜边恒等式 · 非直角反例
  // =========================================================================
  const trig1State = {
    mode: 'ratio', // 'ratio' | 'identity' | 'trap'
    angleA: 30,
    scaleK: 1.0,
    trapAngleC: 72,
    draggingB: false,
    lastGeom: { A: { x: 60, y: 260 }, r: 160 }
  };

  function drawTrigStage1() {
    const canvas = document.getElementById('canvas-trig1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (trig1State.mode === 'ratio') {
      drawTrig1Ratio(ctx, width, height, colors);
    } else if (trig1State.mode === 'identity') {
      drawTrig1Identity(ctx, width, height, colors);
    } else {
      drawTrig1Trap(ctx, width, height, colors);
    }
  }

  function drawTrig1Ratio(ctx, width, height, colors) {
    const snappedObj = snapSpecialAngle(trig1State.angleA, 0.2);
    const deg = snappedObj.snapped ? snappedObj.deg : trig1State.angleA;
    const rad = deg * DEG;
    const k = trig1State.scaleK;
    const special = getExactSpecialTrig(deg);

    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    const tanA = Math.tan(rad);

    // Left zone: Dynamic similar triangles; Right zone: mini trend graph
    const graphW = width >= 460 ? 128 : 0;
    const triZoneW = width - graphW - 16;

    const baseHypPx = Math.min(triZoneW * 0.56, height * 0.62);
    const A = { x: 46, y: height - 52 };
    const C = { x: A.x + baseHypPx * cosA, y: A.y };
    const B = { x: C.x, y: A.y - baseHypPx * sinA };

    // Scaled similar triangle A B' C'
    const hyp2 = baseHypPx * k;
    const C2 = { x: A.x + hyp2 * cosA, y: A.y };
    const B2 = { x: C2.x, y: A.y - hyp2 * sinA };

    trig1State.lastGeom = { A, B, r: baseHypPx };

    // Reference ray along AB and AC
    const rayLen = baseHypPx * 1.48;
    drawSegment(ctx, A, { x: A.x + rayLen * cosA, y: A.y - rayLen * sinA }, colors.border, 1.3, [4, 4]);
    drawSegment(ctx, A, { x: Math.min(triZoneW + 10, A.x + rayLen + 10), y: A.y }, colors.border, 1.3, [4, 4]);

    // Scaled triangle (draw first if k > 1 so main triangle stays crisp)
    if (Math.abs(k - 1) > 0.03) {
      drawPolygonFill(ctx, [A, C2, B2], colors.teal, 0.11);
      drawSegment(ctx, A, B2, colors.teal, 1.9, [5, 4]);
      drawSegment(ctx, B2, C2, colors.teal, 2.2, [5, 4]);
      drawSegment(ctx, A, C2, colors.teal, 1.9, [5, 4]);
      drawRightAngleMark(ctx, C2, A, B2, 9, colors.teal);
      drawPoint(ctx, B2.x, B2.y, "B'", colors.teal, { radius: 4, ox: 0, oy: -13 });
      drawPoint(ctx, C2.x, C2.y, "C'", colors.teal, { radius: 4, ox: 0, oy: 16 });
    }

    // Main triangle ABC
    drawPolygonFill(ctx, [A, C, B], special ? colors.emerald : colors.blue, 0.16);
    // Color-coded sides: opposite BC (coral), adjacent AC (teal), hypotenuse AB (blue)
    drawSegment(ctx, A, B, colors.blue, 3.0);
    drawSegment(ctx, B, C, colors.coral, 3.2);
    drawSegment(ctx, A, C, colors.emerald, 3.0);
    drawRightAngleMark(ctx, C, A, B, 12, colors.fg);

    drawInteriorAngleArc(ctx, A, C, B, 32, colors.amber, `${deg.toFixed(special ? 0 : 1)}°`, {
      labelOffset: 21
    });

    // Edge numbers (unit hypotenuse = 10 * k for clean reading)
    const cUnit = 10 * k;
    const aUnit = cUnit * sinA;
    const bUnit = cUnit * cosA;

    drawMidLabel(ctx, B, C, `对边 a=${aUnit.toFixed(2)}`, colors.coral, 34, 1);
    drawMidLabel(ctx, A, C, `邻边 b=${bUnit.toFixed(2)}`, colors.emerald, 18, 1);
    drawMidLabel(ctx, A, B, `斜边 c=${cUnit.toFixed(2)}`, colors.blue, 16, -1);

    const center = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
    const offA = outwardOffset(A, center, 17);
    const offB = outwardOffset(B, center, 18);
    const offC = outwardOffset(C, center, 18);

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 5, ox: offA.ox, oy: offA.oy });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: offC.ox, oy: offC.oy });
    drawPoint(ctx, B.x, B.y, 'B (拖我调角)', colors.coral, {
      radius: 6.5,
      draggable: true,
      ox: Math.max(-10, offB.ox + 18),
      oy: offB.oy - 2
    });

    // Mini curves panel on right
    if (graphW > 0) {
      const gx = width - graphW - 8;
      const gy = 30;
      const gw = graphW - 6;
      const gh = height - 80;

      ctx.save();
      ctx.fillStyle = colors.isLight ? 'rgba(15,23,42,0.03)' : 'rgba(255,255,255,0.03)';
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 1;
      ctx.fillRect(gx, gy, gw, gh);
      ctx.strokeRect(gx, gy, gw, gh);

      ctx.font = '700 12px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = colors.fg;
      ctx.textAlign = 'center';
      ctx.fillText('增减性速览 (0°–90°)', gx + gw / 2, gy - 10);

      const mapX = (d) => gx + 8 + ((d - 10) / 70) * (gw - 16);
      const mapY = (v) => gy + gh - 12 - Math.min(2.2, v) / 2.2 * (gh - 24);

      // y=1 dashed line
      const y1 = mapY(1);
      drawSegment(ctx, { x: gx + 4, y: y1 }, { x: gx + gw - 4, y: y1 }, colors.border, 1, [3, 3]);
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = colors.muted;
      ctx.textAlign = 'left';
      ctx.fillText('1', gx + 4, y1 - 6);

      // Draw sin, cos, tan curves
      const curves = [
        { fn: (d) => Math.sin(d * DEG), color: colors.coral, name: 'sin↑' },
        { fn: (d) => Math.cos(d * DEG), color: colors.emerald, name: 'cos↓' },
        { fn: (d) => Math.tan(d * DEG), color: colors.amber, name: 'tan↑↑' }
      ];

      curves.forEach((cv) => {
        ctx.beginPath();
        for (let d = 12; d <= 75; d += 2) {
          const px = mapX(d);
          const py = mapY(cv.fn(d));
          if (d === 12) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = cv.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        const cx = mapX(deg);
        const cy = mapY(cv.fn(deg));
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = cv.color;
        ctx.fill();
      });

      // Vertical marker at current angle
      drawSegment(ctx, { x: mapX(deg), y: gy + 4 }, { x: mapX(deg), y: gy + gh - 4 }, colors.primary, 1.2, [3, 3]);

      // Legend at bottom of mini-graph
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = colors.coral;
      ctx.fillText('sin↑', gx + gw * 0.2, gy + gh + 16);
      ctx.fillStyle = colors.emerald;
      ctx.fillText('cos↓', gx + gw * 0.5, gy + gh + 16);
      ctx.fillStyle = colors.amber;
      ctx.fillText('tan↑', gx + gw * 0.82, gy + gh + 16);
      ctx.restore();
    }

    renderInvariants('trig1-invariants', [
      {
        label: 'sin A = 对边/斜边',
        val: special ? `${special.sin} (${sinA.toFixed(3)})` : sinA.toFixed(3),
        highlight: !!special
      },
      {
        label: 'cos A = 邻边/斜边',
        val: special ? `${special.cos} (${cosA.toFixed(3)})` : cosA.toFixed(3),
        highlight: !!special
      },
      {
        label: 'tan A = 对边/邻边',
        val: special ? `${special.tan} (${tanA.toFixed(3)})` : tanA.toFixed(3),
        highlight: !!special
      },
      {
        label: '缩放比 k (比值不变!)',
        val: `k = ${k.toFixed(2)}`,
        highlight: Math.abs(k - 1) > 0.05
      }
    ]);

    if (special) {
      setSnapBadge(
        'trig1-snap-badge',
        true,
        `🧲 磁吸特殊角 ∠A = ${special.deg}°！三边比 a : b : c = ${special.ratio}，sin=${special.sin}，cos=${special.cos}，tan=${special.tan}`
      );
    } else {
      setSnapBadge(
        'trig1-snap-badge',
        false,
        `👆 拖动红点 B（靠近 30°/45°/60° 自动磁吸），或拖动缩放比 k 观察：三角形放大缩小时，三个比值纹丝不动！`
      );
    }

    const insight = document.getElementById('trig1-insight-box');
    if (insight) {
      insight.innerHTML = special
        ? `<strong>🎯 特殊角 ${special.deg}° 黄金密码：</strong>无论你把三角形放大或缩小 <code>k = ${k.toFixed(2)}</code> 倍（所有边同时乘 k，分子分母约掉 k），<strong>由 AA 相似可知锐角三角比只取决于角度大小，与三角形大小无关！</strong>此刻 <code>sin²${special.deg}° + cos²${special.deg}° = 1</code>，且 <code>sin ${special.deg}° = cos ${90 - special.deg}°</code>。`
        : `<strong>💡 本质直觉（为什么叫“三角比”？）：</strong>沪教版刻意称其为“锐角三角比”而非“函数”，就是强调它来自<strong>相似直角三角形的边长比不变量</strong>！当前 <code>∠A = ${deg.toFixed(1)}°</code>，<code>∠B = ${(90 - deg).toFixed(1)}°</code>，发现没：<code>sin A = ${sinA.toFixed(3)}</code> 恰好等于 <code>cos B</code>！`;
    }
  }

  function drawTrig1Identity(ctx, width, height, colors) {
    const snappedObj = snapSpecialAngle(trig1State.angleA, 0.2);
    const deg = snappedObj.snapped ? snappedObj.deg : trig1State.angleA;
    const rad = deg * DEG;
    const special = getExactSpecialTrig(deg);
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    const sin2 = sinA * sinA;
    const cos2 = cosA * cosA;

    const R = Math.min(width * 0.56, height * 0.72);
    const A = { x: Math.max(66, width * 0.22), y: height - 46 };
    const B = { x: A.x + R * cosA, y: A.y - R * sinA };
    const C = { x: B.x, y: A.y };

    trig1State.lastGeom = { A, B, r: R };

    // Quarter unit circle arc
    ctx.save();
    ctx.beginPath();
    ctx.arc(A.x, A.y, R, -Math.PI / 2, 0);
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.restore();

    // Axes
    drawSegment(ctx, A, { x: A.x + R + 18, y: A.y }, colors.muted, 1.5);
    drawSegment(ctx, A, { x: A.x, y: A.y - R - 16 }, colors.muted, 1.5);

    // Triangle
    drawPolygonFill(ctx, [A, C, B], colors.blue, 0.14);
    drawSegment(ctx, A, B, colors.blue, 3.2);
    drawSegment(ctx, B, C, colors.coral, 3.4);
    drawSegment(ctx, A, C, colors.emerald, 3.4);
    drawRightAngleMark(ctx, C, A, B, 12, colors.fg);

    drawInteriorAngleArc(ctx, A, C, B, 32, colors.amber, `${deg.toFixed(special ? 0 : 1)}°`, { labelOffset: 20 });
    drawInteriorAngleArc(ctx, B, A, C, 24, colors.teal, `${(90 - deg).toFixed(special ? 0 : 1)}°`, { labelOffset: 18 });

    drawMidLabel(ctx, A, B, '斜边 R = 1', colors.blue, 16, -1);
    drawMidLabel(ctx, B, C, `sin A = ${sinA.toFixed(3)}`, colors.coral, 46, 1);
    drawMidLabel(ctx, A, C, `cos A = ${cosA.toFixed(3)}`, colors.emerald, 18, 1);

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 5, ox: -14, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: 0, oy: 16 });
    drawPoint(ctx, B.x, B.y, 'B (沿单位圆拖动)', colors.coral, {
      radius: 6.5,
      draggable: true,
      ox: 28,
      oy: -16
    });

    // Visual bar showing sin^2 + cos^2 = 1 on right
    const bx = Math.min(width - 120, A.x + R + 28);
    if (width - bx > 85) {
      const barW = Math.min(92, width - bx - 12);
      const barH = 160;
      const by = A.y - barH;
      const sinH = barH * sin2;
      const cosH = barH * cos2;

      ctx.save();
      ctx.fillStyle = colors.coral;
      ctx.globalAlpha = 0.28;
      ctx.fillRect(bx, by, barW, sinH);
      ctx.fillStyle = colors.emerald;
      ctx.fillRect(bx, by + sinH, barW, cosH);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors.fg;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx, by, barW, barH);

      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = colors.fg;
      ctx.fillText('总和恒 = 1', bx + barW / 2, by - 10);
      if (sinH > 22) {
        ctx.fillStyle = colors.coral;
        ctx.fillText(`sin²=${sin2.toFixed(2)}`, bx + barW / 2, by + sinH / 2 + 4);
      }
      if (cosH > 22) {
        ctx.fillStyle = colors.emerald;
        ctx.fillText(`cos²=${cos2.toFixed(2)}`, bx + barW / 2, by + sinH + cosH / 2 + 4);
      }
      ctx.restore();
    }

    renderInvariants('trig1-invariants', [
      { label: 'sin²A', val: sin2.toFixed(3), highlight: false },
      { label: 'cos²A', val: cos2.toFixed(3), highlight: false },
      { label: 'sin²A + cos²A (恒等!)', val: '1.000', highlight: true },
      { label: 'sin A = cos(90°−A)', val: `${sinA.toFixed(3)} = ${Math.cos((90 - deg) * DEG).toFixed(3)}`, highlight: true }
    ]);

    setSnapBadge(
      'trig1-snap-badge',
      !!special,
      special
        ? `🧲 磁吸 ${special.deg}°！斜边为 1 时：竖直高 = sin ${special.deg}° = ${special.sin}，水平底 = cos ${special.deg}° = ${special.cos}！`
        : `⭕ 令斜边 AB = 1：高就是 sin A，底就是 cos A，勾股定理瞬间就是 sin²A + cos²A = 1！`
    );

    const insight = document.getElementById('trig1-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🔥 两大恒等式一图秒记：</strong><br>` +
        `① <strong>勾股恒等式</strong>：把斜边缩成 1，两条直角边长度就是 <code>sin A</code> 和 <code>cos A</code>，勾股定理直接写成 <strong><code>sin²A + cos²A = 1</code></strong>！<br>` +
        `② <strong>互余转换</strong>：对于顶角 <code>∠B = ${(90 - deg).toFixed(0)}°</code>，原来的“对边”变成了它的“邻边”，所以 <strong><code>sin A = cos(90° − A)</code></strong>，且 <code>tan A · tan B = 1</code>！`;
    }
  }

  function drawTrig1Trap(ctx, width, height, colors) {
    let angC = trig1State.trapAngleC;
    const isRight = Math.abs(angC - 90) <= 2.2;
    if (isRight) angC = 90;

    // Fix AC = 150px, BC = 120px, vary angle C
    const scale = Math.min(width / 360, 1.05);
    const acLen = 148 * scale;
    const bcLen = 112 * scale;
    const C = { x: width * 0.54, y: height - 58 };
    const A = { x: C.x - acLen, y: C.y };
    // Angle ACB = angC measured from CA (pointing left, angle = PI)
    const dirCB = Math.PI - angC * DEG;
    const B = { x: C.x + bcLen * Math.cos(dirCB), y: C.y - bcLen * Math.sin(dirCB) };

    // Foot H of perpendicular from B onto line AC
    const H = { x: B.x, y: A.y };

    // Extend AC dashed if H is outside AC
    drawSegment(ctx, { x: Math.min(A.x, H.x) - 18, y: A.y }, { x: Math.max(C.x, H.x) + 18, y: A.y }, colors.border, 1.4, [4, 4]);

    // Triangle ABC
    drawPolygonFill(ctx, [A, B, C], isRight ? colors.emerald : colors.coral, 0.14);
    drawSegment(ctx, A, B, colors.blue, 2.8);
    drawSegment(ctx, A, C, colors.fg, 2.5);
    drawSegment(ctx, B, C, isRight ? colors.emerald : colors.coral, 3.0);

    // True altitude BH
    if (!isRight) {
      drawSegment(ctx, B, H, colors.emerald, 2.8, [6, 4]);
      drawRightAngleMark(ctx, H, A, B, 10, colors.emerald);
      drawPoint(ctx, H.x, H.y, 'H (垂足)', colors.emerald, { radius: 4.5, ox: 0, oy: 18 });
      drawMidLabel(ctx, B, H, '真高 BH', colors.emerald, 28, H.x > C.x ? 1 : -1);
    } else {
      drawRightAngleMark(ctx, C, A, B, 12, colors.emerald);
    }

    drawInteriorAngleArc(ctx, C, B, A, 26, isRight ? colors.emerald : colors.coral, `∠C=${angC}°`, { labelOffset: 24 });
    drawInteriorAngleArc(ctx, A, C, B, 28, colors.amber, '∠A', { labelOffset: 16 });

    const abLen = dist(A, B);
    const bhLen = Math.abs(A.y - B.y);
    const wrongRatio = bcLen / abLen;
    const trueSinA = bhLen / abLen;

    const ctr = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
    const oA = outwardOffset(A, ctr, 18);
    const oB = outwardOffset(B, ctr, 18);
    const oC = outwardOffset(C, ctr, 18);
    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 5, ox: oA.ox, oy: oA.oy });
    drawPoint(ctx, B.x, B.y, 'B', colors.blue, { radius: 5.5, ox: oB.ox, oy: oB.oy });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: oC.ox, oy: oC.oy });

    renderInvariants('trig1-invariants', [
      { label: '当前 ∠C', val: isRight ? '90° (直角!)' : `${angC}° (非直角!)`, highlight: isRight },
      { label: '误用 BC / AB', val: wrongRatio.toFixed(3), highlight: false },
      { label: '真实 sin A = BH / AB', val: trueSinA.toFixed(3), highlight: true },
      { label: '误差偏差', val: isRight ? '0.000 ✅' : `${Math.abs(wrongRatio - trueSinA).toFixed(3)} ❌`, highlight: !isRight }
    ]);

    setSnapBadge(
      'trig1-snap-badge',
      isRight,
      isRight
        ? '✅ 磁吸 ∠C = 90°！只有当 △ABC 是直角三角形时，BC 才与高 BH 重合，sin A 才等于 BC / AB！'
        : `⚠️ 警报：∠C = ${angC}° ≠ 90°！BC 根本不是高，直接算 BC/AB = ${wrongRatio.toFixed(3)} 完全错误，必须作高 BH 算 BH/AB = ${trueSinA.toFixed(3)}！`
    );

    const insight = document.getElementById('trig1-insight-box');
    if (insight) {
      insight.innerHTML = isRight
        ? `<strong>✅ 成立条件：</strong>此刻 <code>∠C = 90°</code>，高 <code>BH</code> 与边 <code>BC</code> 重合，可以直接在 <code>Rt△ABC</code> 里读出 <code>sin A = BC / AB = ${trueSinA.toFixed(3)}</code>。`
        : `<strong>🚨 初三期中头号反例（离开直角就失效！）：</strong>锐角三角比的定义<strong>严苛要求必须在直角三角形中</strong>！当 <code>∠C = ${angC}°</code> 时，把斜边 <code>BC</code> 当对边算出的 <code>${wrongRatio.toFixed(3)}</code> 是假答案；正确做法是先<strong>过点 B 作高 BH ⊥ AC</strong>，把 ∠A 放进 <code>Rt△ABH</code> 再算 <code>sin A = BH / AB = ${trueSinA.toFixed(3)}</code>！`;
    }
  }

  function initTrigStage1() {
    document.querySelectorAll('.trig1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        trig1State.mode = btn.getAttribute('data-trig1');
        document.querySelectorAll('.trig1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('trig1-pane-ratio')?.classList.toggle('hidden', trig1State.mode !== 'ratio');
        document.getElementById('trig1-pane-identity')?.classList.toggle('hidden', trig1State.mode !== 'identity');
        document.getElementById('trig1-pane-trap')?.classList.toggle('hidden', trig1State.mode !== 'trap');
        markTrigMilestone(`trig1_${trig1State.mode}`);
        drawTrigStage1();
      });
    });

    const angSlider = document.getElementById('trig1-ang');
    const angVal = document.getElementById('trig1-ang-val');
    const kSlider = document.getElementById('trig1-scale');
    const kVal = document.getElementById('trig1-scale-val');

    function syncAngleUI() {
      const snapped = snapSpecialAngle(trig1State.angleA, 2.2);
      trig1State.angleA = snapped.deg;
      if (angSlider) angSlider.value = String(Math.round(trig1State.angleA));
      if (angVal) angVal.textContent = snapped.snapped ? `${trig1State.angleA}° (磁吸特殊角!)` : `${trig1State.angleA.toFixed(1)}°`;
      const idSlider = document.getElementById('trig1-id-ang');
      const idVal = document.getElementById('trig1-id-ang-val');
      if (idSlider) idSlider.value = String(Math.round(trig1State.angleA));
      if (idVal) idVal.textContent = snapped.snapped ? `${trig1State.angleA}° (磁吸!)` : `${trig1State.angleA.toFixed(1)}°`;
    }

    angSlider?.addEventListener('input', () => {
      trig1State.angleA = parseFloat(angSlider.value);
      syncAngleUI();
      drawTrigStage1();
    });

    document.getElementById('trig1-id-ang')?.addEventListener('input', (e) => {
      trig1State.angleA = parseFloat(e.target.value);
      syncAngleUI();
      drawTrigStage1();
    });

    kSlider?.addEventListener('input', () => {
      trig1State.scaleK = parseFloat(kSlider.value);
      if (kVal) kVal.textContent = `k = ${trig1State.scaleK.toFixed(2)}`;
      drawTrigStage1();
    });

    document.querySelectorAll('[data-trig1-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        trig1State.angleA = parseFloat(btn.getAttribute('data-trig1-preset'));
        syncAngleUI();
        drawTrigStage1();
      });
    });

    document.getElementById('btn-trig1-reset')?.addEventListener('click', () => {
      trig1State.angleA = 30;
      trig1State.scaleK = 1.0;
      if (kSlider) kSlider.value = '1.0';
      if (kVal) kVal.textContent = 'k = 1.00';
      syncAngleUI();
      drawTrigStage1();
    });

    const trapSlider = document.getElementById('trig1-trap-ang');
    const trapVal = document.getElementById('trig1-trap-ang-val');
    trapSlider?.addEventListener('input', () => {
      let v = parseFloat(trapSlider.value);
      const isRight = Math.abs(v - 90) <= 2.2;
      if (isRight) v = 90;
      trig1State.trapAngleC = v;
      if (trapVal) trapVal.textContent = isRight ? '90° (磁吸直角!)' : `${v}° (非直角)`;
      drawTrigStage1();
    });

    document.getElementById('btn-trig1-trap-90')?.addEventListener('click', () => {
      trig1State.trapAngleC = 90;
      if (trapSlider) trapSlider.value = '90';
      if (trapVal) trapVal.textContent = '90° (磁吸直角!)';
      drawTrigStage1();
    });

    // Drag vertex B on canvas in ratio & identity modes
    const canvas = document.getElementById('canvas-trig1');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        if (trig1State.mode === 'trap') return;
        const pos = getPointerPos(canvas, e);
        if (trig1State.lastGeom.B && dist(pos, trig1State.lastGeom.B) < 34) {
          trig1State.draggingB = true;
          e.preventDefault();
        }
      };
      const onMove = (e) => {
        if (!trig1State.draggingB) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const A = trig1State.lastGeom.A;
        const rawDeg = Math.atan2(A.y - pos.y, pos.x - A.x) * RAD;
        const clamped = Math.max(15, Math.min(75, rawDeg));
        trig1State.angleA = clamped;
        syncAngleUI();
        drawTrigStage1();
      };
      const onUp = () => {
        trig1State.draggingB = false;
      };
      canvas.addEventListener('mousedown', onDown);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      canvas.addEventListener('touchstart', onDown, { passive: false });
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('touchend', onUp);
    }
  }

  // =========================================================================
  // TRIG STAGE 2: 解直角三角形三大实战模型（仰俯角 · 坡度/坡比 · 航海方向角）
  // =========================================================================
  const trig2State = {
    mode: 'elev', // 'elev' | 'slope' | 'bearing'
    alpha: 30, // outer elevation angle
    beta: 45, // inner elevation angle
    showDepression: true,
    slopeH: 5,
    slopeM: 2.4, // i = 1 : m  => horizontal l = h * m
    bearA: 60, // North by East alpha (at A)
    bearB: 30, // North by East beta (at B)
    reefR: 12 // danger radius around lighthouse
  };

  function drawTrigStage2() {
    const canvas = document.getElementById('canvas-trig2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (trig2State.mode === 'elev') {
      drawTrig2Elev(ctx, width, height, colors);
    } else if (trig2State.mode === 'slope') {
      drawTrig2Slope(ctx, width, height, colors);
    } else {
      drawTrig2Bearing(ctx, width, height, colors);
    }
  }

  function drawTrig2Elev(ctx, width, height, colors) {
    const alpha = Math.min(trig2State.alpha, trig2State.beta - 8);
    const beta = trig2State.beta;
    const dMeters = 20;
    const cotA = 1 / Math.tan(alpha * DEG);
    const cotB = 1 / Math.tan(beta * DEG);
    const hMeters = dMeters / (cotA - cotB);
    const bhMeters = hMeters * cotB;
    const ahMeters = hMeters * cotA;

    const groundY = height - 48;
    const towerX = width - 66;
    const maxW = towerX - 42;
    const maxH = groundY - 52;
    const scale = Math.min(maxW / Math.max(ahMeters, 15), maxH / Math.max(hMeters, 10));

    const H = { x: towerX, y: groundY };
    const P = { x: towerX, y: groundY - hMeters * scale };
    const B = { x: towerX - bhMeters * scale, y: groundY };
    const A = { x: towerX - ahMeters * scale, y: groundY };

    // Ground
    drawSegment(ctx, { x: 20, y: groundY }, { x: width - 20, y: groundY }, colors.fg, 2.2);

    // Tower graphic
    ctx.save();
    ctx.fillStyle = colors.isLight ? 'rgba(37,99,235,0.12)' : 'rgba(96,165,250,0.16)';
    ctx.fillRect(towerX - 5, P.y, 10, groundY - P.y);
    ctx.restore();
    drawSegment(ctx, P, H, colors.blue, 3.6);
    drawRightAngleMark(ctx, H, B, P, 11, colors.fg);

    // Sight lines
    drawPolygonFill(ctx, [A, B, P], colors.amber, 0.12);
    drawPolygonFill(ctx, [B, H, P], colors.teal, 0.15);
    drawSegment(ctx, A, P, colors.coral, 2.6);
    drawSegment(ctx, B, P, colors.teal, 2.6);

    // Depression horizontal line at top P
    if (trig2State.showDepression) {
      const depLeft = { x: Math.max(24, A.x - 16), y: P.y };
      drawSegment(ctx, depLeft, { x: P.x + 18, y: P.y }, colors.amber, 1.8, [6, 4]);
      drawInteriorAngleArc(ctx, P, depLeft, A, 34, colors.amber, `俯角=${alpha}°`, { labelOffset: 30 });
      ctx.save();
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.fillStyle = colors.amber;
      ctx.textAlign = 'left';
      ctx.fillText('← 水平视线 (内错角: 俯角 = 仰角!)', depLeft.x + 4, P.y - 12);
      ctx.restore();
    }

    drawInteriorAngleArc(ctx, A, H, P, 28, colors.coral, `${alpha}°`, { labelOffset: 20 });
    drawInteriorAngleArc(ctx, B, H, P, 24, colors.teal, `${beta}°`, { labelOffset: 18 });

    drawMidLabel(ctx, A, B, `前进 d = 20 m`, colors.fg, 19, 1);
    drawMidLabel(ctx, P, H, `塔高 h≈${hMeters.toFixed(1)}m`, colors.blue, 36, -1);

    drawPoint(ctx, A.x, A.y, 'A', colors.coral, { radius: 5.5, ox: -8, oy: 17 });
    drawPoint(ctx, B.x, B.y, 'B', colors.teal, { radius: 5.5, ox: 0, oy: 17 });
    drawPoint(ctx, H.x, H.y, 'H', colors.fg, { radius: 4.5, ox: 10, oy: 17 });
    drawPoint(ctx, P.x, P.y, 'P (塔顶)', colors.blue, { radius: 5.5, ox: 26, oy: -12 });

    const isClassic3045 = alpha === 30 && beta === 45;
    const isClassic3060 = alpha === 30 && beta === 60;
    const exactLabel = isClassic3045
      ? '10(√3+1) ≈ 27.32 m'
      : isClassic3060
      ? '10√3 ≈ 17.32 m'
      : `${hMeters.toFixed(2)} m`;

    renderInvariants('trig2-invariants', [
      { label: '仰角 α / β', val: `${alpha}° → ${beta}°`, highlight: isClassic3045 || isClassic3060 },
      { label: 'AH = h / tan α', val: `${ahMeters.toFixed(1)} m`, highlight: false },
      { label: 'BH = h / tan β', val: `${bhMeters.toFixed(1)} m`, highlight: false },
      { label: '塔高 h = d/(cotα−cotβ)', val: exactLabel, highlight: true }
    ]);

    setSnapBadge(
      'trig2-snap-badge',
      isClassic3045 || isClassic3060,
      isClassic3045
        ? '🧲 经典母题态（30°→45°）：√3h − h = 20 ⇒ h = 20/(√3−1) = 10(√3+1) ≈ 27.32 m！'
        : isClassic3060
        ? '🧲 经典母题态（30°→60°）：发现等腰 △ABP（∠APB = 30°），直接 BP = AB = 20 ⇒ h = 20·sin60° = 10√3！'
        : '👀 记住“母子双直角”通法：设公共直角边 PH = h，用 h 分别表示 AH 和 BH，再列 AH − BH = 20！'
    );

    const insight = document.getElementById('trig2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🏗️ 上海中考 20/21 题“双观测点测高”模板：</strong><br>` +
        `1. <strong>防坑铁律</strong>：仰角、俯角都是<strong>视线与水平线的夹角</strong>（不是与塔身的夹角！由平行线内错角相等得：俯角 = 仰角）。<br>` +
        `2. <strong>设公共边方程</strong>：设 <code>PH = h</code>，在 Rt△PBH 中 <code>BH = h / tan ${beta}°</code>，在 Rt△PAH 中 <code>AH = h / tan ${alpha}°</code>，列方程 <code>AH − BH = 20</code> 一步求出 <strong><code>h = ${exactLabel}</code></strong>！`;
    }
  }

  function drawTrig2Slope(ctx, width, height, colors) {
    const h = trig2State.slopeH;
    const m = trig2State.slopeM;
    const l = h * m; // horizontal run
    const s = Math.hypot(h, l); // slant length
    const alphaDeg = Math.atan2(h, l) * RAD;

    const baseY = height - 58;
    const topW = 54;
    const maxRunPx = width - topW - 90;
    const maxHPx = height - 125;
    const scale = Math.min(maxRunPx / Math.max(l, 5), maxHPx / Math.max(h, 3));

    const A = { x: 46, y: baseY };
    const C = { x: A.x + l * scale, y: baseY };
    const B = { x: C.x, y: baseY - h * scale };
    const D = { x: B.x + topW, y: B.y };
    const E = { x: D.x + 28, y: baseY };

    // Dam body fill
    drawPolygonFill(ctx, [A, B, D, E], colors.amber, 0.14);
    drawPolygonFill(ctx, [A, C, B], colors.blue, 0.15);

    drawSegment(ctx, { x: 20, y: baseY }, { x: width - 20, y: baseY }, colors.fg, 2);
    drawSegment(ctx, A, B, colors.coral, 3.4); // slope AB
    drawSegment(ctx, B, C, colors.emerald, 3.0, [6, 4]); // vertical h
    drawSegment(ctx, A, C, colors.blue, 3.0); // horizontal run l
    drawSegment(ctx, B, D, colors.fg, 2.2);
    drawSegment(ctx, D, E, colors.muted, 1.8);
    drawRightAngleMark(ctx, C, A, B, 11, colors.fg);

    drawInteriorAngleArc(ctx, A, C, B, 32, colors.amber, `α=${alphaDeg.toFixed(1)}°`, { labelOffset: 24 });

    drawMidLabel(ctx, A, B, `斜坡 AB=${s.toFixed(2)}m`, colors.coral, 20, -1);
    drawMidLabel(ctx, B, C, `高 h=${h.toFixed(1)}m`, colors.emerald, 36, 1);
    drawMidLabel(ctx, A, C, `水平宽 l=${l.toFixed(1)}m`, colors.blue, 19, 1);

    drawPoint(ctx, A.x, A.y, 'A (坡脚)', colors.coral, { radius: 5, ox: -8, oy: 18 });
    drawPoint(ctx, B.x, B.y, 'B (坡顶)', colors.blue, { radius: 5, ox: -10, oy: -16 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 4.5, ox: 0, oy: 17 });

    const is51213 = Math.abs(m - 2.4) < 0.03;
    const is345 = Math.abs(m - 0.75) < 0.03;
    const is45 = Math.abs(m - 1) < 0.03;
    const is30 = Math.abs(m - 1.732) < 0.03;

    const ratioBadge = is51213
      ? '1 : 2.4 (= 5 : 12)'
      : is345
      ? '1 : 0.75 (= 4 : 3)'
      : is45
      ? '1 : 1 (45°)'
      : is30
      ? '1 : √3 (30°)'
      : `1 : ${m.toFixed(2)}`;

    renderInvariants('trig2-invariants', [
      { label: '坡度 i = h : l = tan α', val: ratioBadge, highlight: true },
      { label: '铅直高度 h', val: `${h.toFixed(1)} m`, highlight: false },
      { label: '水平宽度 l = m·h', val: `${l.toFixed(1)} m`, highlight: false },
      { label: '斜坡长 AB = √(h²+l²)', val: `${s.toFixed(2)} m`, highlight: is51213 || is345 }
    ]);

    setSnapBadge(
      'trig2-snap-badge',
      is51213 || is345 || is45 || is30,
      is51213
        ? '🧲 上海中考神级勾股坡比 i = 1:2.4 = 5:12！高:水平:斜坡 = 5 : 12 : 13，口算秒杀！'
        : is345
        ? '🧲 经典勾股坡比 i = 1:0.75 = 4:3！高:水平:斜坡 = 4 : 3 : 5！'
        : is30
        ? '🧲 特殊角坡比 i = 1:√3 ⇒ 坡角 α = 30°，斜坡长度恰好 = 2h！'
        : '⚠️ 警防低级错：坡比 i 是【铅直高 h : 水平宽 l】，绝对不是【高 : 斜坡长】！'
    );

    const insight = document.getElementById('trig2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🚧 坡度/坡比防踩坑口诀：</strong><br>` +
        `• <strong><code>i = h / l = tan α</code></strong>（永远是<strong>正切 tan</strong>，不是正弦 sin！）。<br>` +
        `• 当题目给出 <code>i = 1 : ${m.toFixed(2)}</code> 且斜坡或高度已知时，<strong>立刻设高 <code>h = k</code>，水平宽 <code>l = ${m.toFixed(2)}k</code></strong>，再用勾股定理算斜坡 <code>AB = √(1 + ${m.toFixed(2)}²)·k</code>！（如 <code>1:2.4</code> 化成 <code>5:12</code>，立刻凑出 <strong>5-12-13</strong>！）`;
    }
  }

  function drawTrig2Bearing(ctx, width, height, colors) {
    // Ship sails due East from A to B (AB = 20 nm).
    // At A, lighthouse P is North by East bearA => angle PAB = 90 - bearA.
    // At B, lighthouse P is North by East bearB => angle PBH = 90 - bearB.
    const bearA = Math.max(trig2State.bearA, trig2State.bearB + 10);
    const bearB = trig2State.bearB;
    const angA = 90 - bearA;
    const angB = 90 - bearB;
    const dNM = 20;

    const cotA = 1 / Math.tan(angA * DEG);
    const cotB = 1 / Math.tan(angB * DEG);
    const phNM = dNM / (cotA - cotB);
    const bhNM = phNM * cotB;
    const ahNM = phNM * cotA;
    const danger = phNM <= trig2State.reefR + 0.05;

    const seaY = height - 66;
    const hx = width - 74;
    const maxW = hx - 48;
    const maxH = seaY - 54;
    const scale = Math.min(maxW / Math.max(ahNM, 20), maxH / Math.max(phNM, trig2State.reefR + 3, 14));

    const H = { x: hx, y: seaY };
    const P = { x: hx, y: seaY - phNM * scale };
    const B = { x: hx - bhNM * scale, y: seaY };
    const A = { x: hx - ahNM * scale, y: seaY };

    // Danger reef circle around P
    ctx.save();
    ctx.beginPath();
    ctx.arc(P.x, P.y, trig2State.reefR * scale, 0, Math.PI * 2);
    ctx.fillStyle = danger ? colors.error : colors.emerald;
    ctx.globalAlpha = 0.12;
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = danger ? colors.error : colors.emerald;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // Eastbound course line
    drawSegment(ctx, { x: 20, y: seaY }, { x: width - 16, y: seaY }, colors.blue, 2.4);
    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = colors.blue;
    ctx.textAlign = 'right';
    ctx.fillText('航线 → 东', width - 18, seaY + 20);
    ctx.restore();

    // North arrows at A and B
    const northLen = 68;
    const NA = { x: A.x, y: A.y - northLen };
    const NB = { x: B.x, y: B.y - northLen };
    drawSegment(ctx, A, NA, colors.muted, 1.6, [4, 3]);
    drawSegment(ctx, B, NB, colors.muted, 1.6, [4, 3]);
    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = colors.muted;
    ctx.textAlign = 'center';
    ctx.fillText('北 N', NA.x, NA.y - 10);
    ctx.fillText('北 N', NB.x, NB.y - 10);
    ctx.restore();

    // Sight lines AP, BP and altitude PH
    drawSegment(ctx, A, P, colors.coral, 2.5);
    drawSegment(ctx, B, P, colors.teal, 2.5);
    drawSegment(ctx, P, H, danger ? colors.error : colors.emerald, 3.0, [5, 4]);
    drawRightAngleMark(ctx, H, B, P, 10, colors.fg);

    // Bearing angles (from North)
    drawInteriorAngleArc(ctx, A, NA, P, 28, colors.amber, `北偏东${bearA}°`, { labelOffset: 30 });
    drawInteriorAngleArc(ctx, B, NB, P, 22, colors.teal, `${bearB}°`, { labelOffset: 18 });

    // Complementary interior angles
    drawInteriorAngleArc(ctx, A, H, P, 22, colors.coral, `${angA}°`, { labelOffset: 16 });

    drawMidLabel(ctx, A, B, `AB = 20 海里`, colors.blue, 19, 1);
    drawMidLabel(ctx, P, H, `PH=${phNM.toFixed(1)}`, danger ? colors.error : colors.emerald, 34, -1);

    drawPoint(ctx, A.x, A.y, 'A', colors.coral, { radius: 5.5, ox: -10, oy: 17 });
    drawPoint(ctx, B.x, B.y, 'B', colors.teal, { radius: 5.5, ox: 0, oy: 17 });
    drawPoint(ctx, H.x, H.y, 'H', colors.fg, { radius: 4.5, ox: 12, oy: 17 });
    drawPoint(ctx, P.x, P.y, 'P (灯塔)', danger ? colors.error : colors.emerald, { radius: 6, ox: 26, oy: -14 });

    renderInvariants('trig2-invariants', [
      { label: '方位角转内角 ∠PAB', val: `90°−${bearA}° = ${angA}°`, highlight: true },
      { label: '方位角转内角 ∠PBH', val: `90°−${bearB}° = ${angB}°`, highlight: false },
      { label: '最近距离 PH', val: `${phNM.toFixed(2)} 海里`, highlight: true },
      { label: '暗礁半径 R = 12', val: danger ? '⚠️ 会触礁 (PH≤12)' : '✅ 安全 (PH>12)', highlight: danger }
    ]);

    setSnapBadge(
      'trig2-snap-badge',
      !danger,
      danger
        ? `🚨 触礁警报！灯塔到航线的垂线段 PH = ${phNM.toFixed(2)} 海里 ≤ 暗礁半径 12 海里，轮船继续向东将驶入暗礁区！`
        : `✅ 安全通过！最近距离 PH = ${phNM.toFixed(2)} 海里 > 12 海里（垂线段最短，故全程不会触礁）！`
    );

    const insight = document.getElementById('trig2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🧭 航海方向角两步必杀技：</strong><br>` +
        `1. <strong>方位角 → 三角形内角（先做 90° 减法！）</strong>：正北与正东垂直，所以“北偏东 ${bearA}°”转成航线内角是 <code>∠PAB = 90° − ${bearA}° = ${angA}°</code>；同理 <code>∠PBH = ${angB}°</code>。<br>` +
        `2. <strong>触礁判断 = 垂线段最短</strong>：过灯塔 P 作 <code>PH ⊥ AB</code>，算出最短距离 <code>PH = ${phNM.toFixed(2)}</code> 与暗礁半径 <code>12</code> 比较即可！`;
    }
  }

  function initTrigStage2() {
    document.querySelectorAll('.trig2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        trig2State.mode = btn.getAttribute('data-trig2');
        document.querySelectorAll('.trig2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('trig2-pane-elev')?.classList.toggle('hidden', trig2State.mode !== 'elev');
        document.getElementById('trig2-pane-slope')?.classList.toggle('hidden', trig2State.mode !== 'slope');
        document.getElementById('trig2-pane-bearing')?.classList.toggle('hidden', trig2State.mode !== 'bearing');
        markTrigMilestone(`trig2_${trig2State.mode}`);
        drawTrigStage2();
      });
    });

    // Elevation controls
    const aSl = document.getElementById('trig2-alpha');
    const aVal = document.getElementById('trig2-alpha-val');
    const bSl = document.getElementById('trig2-beta');
    const bVal = document.getElementById('trig2-beta-val');

    function syncElevUI() {
      if (aSl) aSl.value = String(trig2State.alpha);
      if (aVal) aVal.textContent = `${trig2State.alpha}°`;
      if (bSl) bSl.value = String(trig2State.beta);
      if (bVal) bVal.textContent = `${trig2State.beta}°`;
    }

    aSl?.addEventListener('input', () => {
      const sp = snapSpecialAngle(parseFloat(aSl.value), 2.2);
      trig2State.alpha = Math.min(Math.round(sp.deg), trig2State.beta - 10);
      syncElevUI();
      drawTrigStage2();
    });

    bSl?.addEventListener('input', () => {
      const sp = snapSpecialAngle(parseFloat(bSl.value), 2.2);
      trig2State.beta = Math.max(Math.round(sp.deg), trig2State.alpha + 10);
      syncElevUI();
      drawTrigStage2();
    });

    document.getElementById('btn-trig2-dep-toggle')?.addEventListener('click', (e) => {
      trig2State.showDepression = !trig2State.showDepression;
      e.target.classList.toggle('is-active', trig2State.showDepression);
      e.target.textContent = trig2State.showDepression ? '👁️ 隐藏俯角平行线' : '👁️ 显示俯角平行线（证俯角=仰角）';
      drawTrigStage2();
    });

    document.getElementById('btn-trig2-elev-3045')?.addEventListener('click', () => {
      trig2State.alpha = 30;
      trig2State.beta = 45;
      syncElevUI();
      drawTrigStage2();
    });

    document.getElementById('btn-trig2-elev-3060')?.addEventListener('click', () => {
      trig2State.alpha = 30;
      trig2State.beta = 60;
      syncElevUI();
      drawTrigStage2();
    });

    // Slope controls
    const mSl = document.getElementById('trig2-slope-m');
    const mVal = document.getElementById('trig2-slope-m-val');
    const hSl = document.getElementById('trig2-slope-h');
    const hVal = document.getElementById('trig2-slope-h-val');

    function syncSlopeUI() {
      if (mSl) mSl.value = String(trig2State.slopeM);
      if (mVal) mVal.textContent = `i = 1 : ${trig2State.slopeM.toFixed(2)}`;
      if (hSl) hSl.value = String(trig2State.slopeH);
      if (hVal) hVal.textContent = `h = ${trig2State.slopeH.toFixed(1)} m`;
    }

    mSl?.addEventListener('input', () => {
      let v = parseFloat(mSl.value);
      for (const sp of [0.75, 1.0, 1.732, 2.4]) {
        if (Math.abs(v - sp) <= 0.08) v = sp;
      }
      trig2State.slopeM = v;
      syncSlopeUI();
      drawTrigStage2();
    });

    hSl?.addEventListener('input', () => {
      trig2State.slopeH = parseFloat(hSl.value);
      syncSlopeUI();
      drawTrigStage2();
    });

    document.querySelectorAll('[data-slope-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        trig2State.slopeM = parseFloat(btn.getAttribute('data-slope-preset'));
        trig2State.slopeH = parseFloat(btn.getAttribute('data-slope-h') || '5');
        syncSlopeUI();
        drawTrigStage2();
      });
    });

    // Bearing controls
    const baSl = document.getElementById('trig2-bear-a');
    const baVal = document.getElementById('trig2-bear-a-val');
    const bbSl = document.getElementById('trig2-bear-b');
    const bbVal = document.getElementById('trig2-bear-b-val');

    function syncBearUI() {
      if (baSl) baSl.value = String(trig2State.bearA);
      if (baVal) baVal.textContent = `北偏东 ${trig2State.bearA}°`;
      if (bbSl) bbSl.value = String(trig2State.bearB);
      if (bbVal) bbVal.textContent = `北偏东 ${trig2State.bearB}°`;
    }

    baSl?.addEventListener('input', () => {
      trig2State.bearA = Math.max(parseInt(baSl.value, 10), trig2State.bearB + 12);
      syncBearUI();
      drawTrigStage2();
    });

    bbSl?.addEventListener('input', () => {
      trig2State.bearB = Math.min(parseInt(bbSl.value, 10), trig2State.bearA - 12);
      syncBearUI();
      drawTrigStage2();
    });

    document.getElementById('btn-trig2-bear-safe')?.addEventListener('click', () => {
      trig2State.bearA = 60;
      trig2State.bearB = 30;
      syncBearUI();
      drawTrigStage2();
    });

    document.getElementById('btn-trig2-bear-danger')?.addEventListener('click', () => {
      trig2State.bearA = 70;
      trig2State.bearB = 45;
      syncBearUI();
      drawTrigStage2();
    });
  }

  // =========================================================================
  // TRIG STAGE 3: 破斜为直作高切割 + 网格格点巧求三角比（三板斧）
  // =========================================================================
  const trig3State = {
    mode: 'altitude', // 'altitude' | 'grid'
    altCase: 'acute', // 'acute' (30° & 45°) | 'obtuse' (30° & 135°) | 'badcut' (anti-pattern)
    altProgress: 100,
    gridCase: 'right', // 'right' (勾股验直角) | 'shift' (平移搬角) | 'area' (等面积求高)
    showGridAux: true
  };

  function drawTrigStage3() {
    const canvas = document.getElementById('canvas-trig3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (trig3State.mode === 'altitude') {
      drawTrig3Altitude(ctx, width, height, colors);
    } else {
      drawTrig3Grid(ctx, width, height, colors);
    }
  }

  function drawTrig3Altitude(ctx, width, height, colors) {
    const t = trig3State.altProgress / 100;
    const baseY = height - 60;

    if (trig3State.altCase === 'acute') {
      // Triangle ABC: A=30°, B=45°, BC = 6√2 ⇒ CH = 6, BH = 6, AH = 6√3, AC = 12
      const scale = Math.min((width - 90) / (6 * Math.sqrt(3) + 6), (height - 115) / 6.5);
      const ah = 6 * Math.sqrt(3) * scale;
      const bh = 6 * scale;
      const ch = 6 * scale;
      const startX = (width - (ah + bh)) / 2;

      const A = { x: startX, y: baseY };
      const H = { x: startX + ah, y: baseY };
      const B = { x: H.x + bh, y: baseY };
      const C = { x: H.x, y: baseY - ch };

      drawPolygonFill(ctx, [A, H, C], colors.blue, 0.14 * t + 0.04);
      drawPolygonFill(ctx, [B, H, C], colors.teal, 0.16 * t + 0.04);
      drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.5);

      if (t > 0.02) {
        const Hcur = { x: C.x, y: lerp(C.y, H.y, t) };
        drawSegment(ctx, C, Hcur, colors.coral, 3.0, [6, 4]);
        if (t > 0.92) {
          drawRightAngleMark(ctx, H, A, C, 11, colors.coral);
          drawPoint(ctx, H.x, H.y, 'H', colors.coral, { radius: 4.5, ox: 0, oy: 18 });
          drawMidLabel(ctx, C, H, 'CH = 6', colors.coral, 28, -1);
          drawMidLabel(ctx, A, H, 'AH = 6√3', colors.blue, 19, 1);
          drawMidLabel(ctx, H, B, 'BH = 6', colors.teal, 19, 1);
        }
      }

      drawInteriorAngleArc(ctx, A, B, C, 30, colors.blue, '30°', { labelOffset: 19 });
      drawInteriorAngleArc(ctx, B, C, A, 28, colors.teal, '45°', { labelOffset: 18 });
      drawMidLabel(ctx, B, C, '已知 BC = 6√2', colors.teal, 26, -1);
      drawMidLabel(ctx, A, C, t > 0.92 ? 'AC = 12' : '求 AC, AB', colors.blue, 20, -1);

      drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 5, ox: -14, oy: 14 });
      drawPoint(ctx, B.x, B.y, 'B', colors.fg, { radius: 5, ox: 14, oy: 14 });
      drawPoint(ctx, C.x, C.y, 'C (由此作高!)', colors.coral, { radius: 5.5, ox: 0, oy: -16 });

      renderInvariants('trig3-invariants', [
        { label: '辅助线选点', val: '过 C 作 CH⊥AB', highlight: true },
        { label: '右 Rt△CHB (45°)', val: 'CH = BH = 6', highlight: t > 0.9 },
        { label: '左 Rt△CHA (30°)', val: 'AC = 12, AH = 6√3', highlight: t > 0.9 },
        { label: '底边总长 AB', val: '6√3 + 6', highlight: true }
      ]);

      setSnapBadge(
        'trig3-snap-badge',
        t > 0.92,
        t > 0.92
          ? '✅ 完美切分（背靠背双直角）！30° 和 45° 两个特殊角毫发无损，一步顺藤摸瓜算出全部边长！'
          : '✂️ 拖动“作高切割进度”至 100%，看过顶点 C 落下的高如何把斜三角形拆成 30° 与 45° 两个标准直角△！'
      );

      const insight = document.getElementById('trig3-insight-box');
      if (insight) {
        insight.innerHTML =
          `<strong>⚡ 破斜为直铁律①（背靠背双直角）：</strong>已知 <code>∠A = 30°</code>、<code>∠B = 45°</code>，千万不要切开 30° 或 45°！必须从<strong>第三个未知顶点 C 作高 CH ⊥ AB</strong>，右边 45° 等腰直角瞬间得出 <code>CH = BH = 6</code>，左边 30° 立刻得出 <code>AC = 12, AH = 6√3</code>！`;
      }
    } else if (trig3State.altCase === 'obtuse') {
      // Obtuse triangle ABC: A=30°, ∠ABC=135° (exterior ∠CBH = 45°), BC = 6√2 ⇒ CH=6, BH=6, AH=6√3 ⇒ AB = 6√3 - 6
      const scale = Math.min((width - 90) / (6 * Math.sqrt(3) + 1.5), (height - 115) / 6.5);
      const ah = 6 * Math.sqrt(3) * scale;
      const bh = 6 * scale;
      const ab = ah - bh;
      const ch = 6 * scale;
      const startX = (width - ah) / 2;

      const A = { x: startX, y: baseY };
      const B = { x: startX + ab, y: baseY };
      const H = { x: startX + ah, y: baseY };
      const C = { x: H.x, y: baseY - ch };

      drawPolygonFill(ctx, [A, B, C], colors.blue, 0.14);
      if (t > 0.05) {
        drawPolygonFill(ctx, [B, H, C], colors.teal, 0.14 * t);
        drawSegment(ctx, B, { x: lerp(B.x, H.x, t), y: baseY }, colors.coral, 2.2, [5, 4]);
        drawSegment(ctx, C, { x: C.x, y: lerp(C.y, H.y, t) }, colors.coral, 3.0, [6, 4]);
      }
      drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.5);

      if (t > 0.92) {
        drawRightAngleMark(ctx, H, B, C, 11, colors.coral);
        drawPoint(ctx, H.x, H.y, 'H (外部垂足)', colors.coral, { radius: 4.5, ox: 4, oy: 18 });
        drawInteriorAngleArc(ctx, B, H, C, 22, colors.teal, '补角45°', { labelOffset: 24 });
        drawMidLabel(ctx, C, H, 'CH = 6', colors.coral, 28, 1);
        drawMidLabel(ctx, B, H, 'BH = 6', colors.teal, 19, 1);
      }

      drawInteriorAngleArc(ctx, A, B, C, 30, colors.blue, '30°', { labelOffset: 19 });
      drawInteriorAngleArc(ctx, B, C, A, 22, colors.amber, '135°', { labelOffset: 22 });
      drawMidLabel(ctx, B, C, 'BC = 6√2', colors.teal, 24, -1);

      drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 5, ox: -14, oy: 14 });
      drawPoint(ctx, B.x, B.y, 'B', colors.amber, { radius: 5, ox: -4, oy: 18 });
      drawPoint(ctx, C.x, C.y, 'C', colors.coral, { radius: 5.5, ox: 0, oy: -16 });

      renderInvariants('trig3-invariants', [
        { label: '钝角 135° 补角', val: '180°−135° = 45°!', highlight: true },
        { label: '高落点位置', val: 'AB 延长线上 (外部高)', highlight: true },
        { label: 'Rt△CHB / Rt△CHA', val: 'CH=BH=6, AH=6√3', highlight: t > 0.9 },
        { label: '底边 AB = AH − BH', val: '6√3 − 6', highlight: true }
      ]);

      setSnapBadge(
        'trig3-snap-badge',
        t > 0.92,
        '🔥 见 120° / 135° / 150° 钝角立刻延长邻边作外部高！外补角就是 60° / 45° / 30° 特殊角！'
      );

      const insight = document.getElementById('trig3-insight-box');
      if (insight) {
        insight.innerHTML =
          `<strong>⚡ 破斜为直铁律②（钝角外部高）：</strong>上海考题极爱给 <code>120°、135°、150°</code>！记住：<strong>延长钝角的一边作高</strong>，外部补角立刻变身 <code>60°、45°、30°</code>，再把大直角 <code>AH = 6√3</code> 减去小直角 <code>BH = 6</code> 得 <code>AB = 6√3 − 6</code>！`;
      }
    } else {
      // Anti-pattern: bad cut splitting the 45° angle!
      const scale = Math.min((width - 90) / (6 * Math.sqrt(3) + 6), (height - 115) / 6.5);
      const ah = 6 * Math.sqrt(3) * scale;
      const bh = 6 * scale;
      const ch = 6 * scale;
      const startX = (width - (ah + bh)) / 2;

      const A = { x: startX, y: baseY };
      const B = { x: startX + ah + bh, y: baseY };
      const C = { x: startX + ah, y: baseY - ch };

      // Foot D of perpendicular from B onto AC
      const acx = C.x - A.x;
      const acy = C.y - A.y;
      const proj = ((B.x - A.x) * acx + (B.y - A.y) * acy) / (acx * acx + acy * acy);
      const D = { x: A.x + proj * acx, y: A.y + proj * acy };

      drawPolygonFill(ctx, [A, B, C], colors.error, 0.1);
      drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.5);

      if (t > 0.02) {
        const Dcur = { x: lerp(B.x, D.x, t), y: lerp(B.y, D.y, t) };
        drawSegment(ctx, B, Dcur, colors.error, 3.0, [6, 4]);
        if (t > 0.92) {
          drawRightAngleMark(ctx, D, A, B, 10, colors.error);
          drawPoint(ctx, D.x, D.y, 'D', colors.error, { radius: 4.5, ox: -14, oy: -12 });
          drawInteriorAngleArc(ctx, B, D, A, 28, colors.amber, '60°', { labelOffset: 18 });
          drawInteriorAngleArc(ctx, B, C, D, 24, colors.error, '15° ❌', { labelOffset: 24 });
        }
      }

      drawInteriorAngleArc(ctx, A, B, C, 30, colors.blue, '30°', { labelOffset: 19 });
      drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 5, ox: -14, oy: 14 });
      drawPoint(ctx, B.x, B.y, 'B (45°被切碎!)', colors.error, { radius: 5.5, ox: 12, oy: 16 });
      drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: 0, oy: -16 });

      renderInvariants('trig3-invariants', [
        { label: '错误作法', val: '过 45° 顶点 B 作高', highlight: true },
        { label: '后果', val: '45° 被切出非特殊 15°!', highlight: true },
        { label: '黄金准则', val: '保护已知特殊角不切割', highlight: false },
        { label: '正确选点', val: '过非特殊角顶点 C 作高', highlight: false }
      ]);

      setSnapBadge(
        'trig3-snap-badge',
        false,
        '❌ 反例警告：如果手痒从 45° 顶点 B 向 AC 作高，会强行切出 15°（非特殊角）导致卡死！切记：高只能破坏未知角，绝不破坏特殊角！'
      );

      const insight = document.getElementById('trig3-insight-box');
      if (insight) {
        insight.innerHTML =
          `<strong>⚠️ 反例警示（为什么不能随便作高？）：</strong>三角形有三条高，<strong>如果高线把已知的 30°、45°、60° 切开</strong>（如这里把 45° 切成了 60°−45°=15°），好不容易给的特殊角就废了！记住口诀：<strong>“见双特殊角，高从第三顶下！”</strong>`;
      }
    }
  }

  function drawTrig3Grid(ctx, width, height, colors) {
    const cols = 6;
    const rows = 5;
    const cell = Math.min((width - 90) / cols, (height - 76) / rows);
    const ox = (width - cols * cell) / 2;
    const oy = (height - rows * cell) / 2 + 8;

    const pt = (gx, gy) => ({ x: ox + gx * cell, y: oy + (rows - gy) * cell });

    // Draw grid
    ctx.save();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    for (let i = 0; i <= cols; i++) {
      ctx.beginPath();
      ctx.moveTo(ox + i * cell, oy);
      ctx.lineTo(ox + i * cell, oy + rows * cell);
      ctx.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      ctx.beginPath();
      ctx.moveTo(ox, oy + j * cell);
      ctx.lineTo(ox + cols * cell, oy + j * cell);
      ctx.stroke();
    }
    ctx.restore();

    const showAux = trig3State.showGridAux;

    if (trig3State.gridCase === 'right') {
      // A(1,1), B(4,2), C(3,5) -> AB^2 = 3^2+1^2=10, BC^2 = 1^2+3^2=10, AC^2 = 2^2+4^2=20 => ∠B=90°!
      const A = pt(1, 1);
      const B = pt(4, 2);
      const C = pt(3, 5);
      drawPolygonFill(ctx, [A, B, C], colors.blue, 0.16);
      drawPolygonStroke(ctx, [A, B, C], colors.blue, 2.8);
      drawInteriorAngleArc(ctx, A, B, C, 28, colors.amber, '∠A', { labelOffset: 18 });

      if (showAux) {
        drawRightAngleMark(ctx, B, A, C, 12, colors.emerald);
        drawMidLabel(ctx, A, B, 'AB=√10', colors.emerald, 18, 1);
        drawMidLabel(ctx, B, C, 'BC=√10', colors.emerald, 24, 1);
        drawMidLabel(ctx, A, C, 'AC=√20', colors.coral, 22, -1);
      }

      drawPoint(ctx, A.x, A.y, 'A', colors.amber, { radius: 5.5, ox: -14, oy: 12 });
      drawPoint(ctx, B.x, B.y, 'B', colors.emerald, { radius: 5.5, ox: 16, oy: 6 });
      drawPoint(ctx, C.x, C.y, 'C', colors.blue, { radius: 5.5, ox: 0, oy: -16 });

      renderInvariants('trig3-invariants', [
        { label: '网格板斧 ①', val: '勾股逆定理验直角', highlight: true },
        { label: 'AB² + BC² = AC²', val: '10 + 10 = 20 ✅', highlight: showAux },
        { label: '隐藏直角', val: '∠ABC = 90°!', highlight: showAux },
        { label: '秒杀 tan ∠BAC', val: 'BC / AB = 1 (45°)', highlight: true }
      ]);

      setSnapBadge(
        'trig3-snap-badge',
        showAux,
        '🎯 网格第一板斧【勾股验直角】：点斜着摆看不出直角？数格算三边平方：10 + 10 = 20 ⇒ ∠B 藏着一个 90°！'
      );

      const insight = document.getElementById('trig3-insight-box');
      if (insight) {
        insight.innerHTML =
          `<strong>📌 网格神技①（斜向藏直角）：</strong>格点向量 <code>AB = (3, 1)</code> 与 <code>BC = (-1, 3)</code> 恰好横纵互换变号，由勾股逆定理 <code>AB² + BC² = 10 + 10 = 20 = AC²</code>，直接锁定 <strong><code>∠B = 90°</code></strong>，故 <code>tan ∠BAC = √10 / √10 = 1</code>！`;
      }
    } else if (trig3State.gridCase === 'shift') {
      // Non-grid intersection angle shifted to grid point!
      // Line 1: from (0,1) to (6,4) (slope 1/2); Line 2: horizontal y=2.5 (not on grid!)
      // Shift horizontal line down to y=1 -> angle at (0,1) with (2,2) and (2,1) -> tan = 1/2!
      const P1 = pt(0, 1);
      const P2 = pt(6, 4);
      const Q1 = pt(0, 2.5);
      const Q2 = pt(6, 2.5);
      const M = pt(3, 2.5); // intersection off-grid!

      drawSegment(ctx, P1, P2, colors.blue, 2.8);
      drawSegment(ctx, Q1, Q2, colors.coral, 2.8);
      drawInteriorAngleArc(ctx, M, Q2, P2, 26, colors.amber, 'α', { labelOffset: 17 });
      drawPoint(ctx, M.x, M.y, 'M (不在格点!)', colors.coral, { radius: 5, ox: 26, oy: 18 });

      if (showAux) {
        const G = pt(2, 1);
        const T = pt(2, 2);
        drawPolygonFill(ctx, [P1, G, T], colors.emerald, 0.22);
        drawSegment(ctx, P1, G, colors.emerald, 3.0);
        drawSegment(ctx, G, T, colors.emerald, 3.0);
        drawRightAngleMark(ctx, G, P1, T, 9, colors.emerald);
        drawInteriorAngleArc(ctx, P1, G, T, 26, colors.emerald, "α'=α", { labelOffset: 24 });
        drawMidLabel(ctx, P1, G, '邻边=2格', colors.emerald, 18, 1);
        drawMidLabel(ctx, G, T, '对边=1格', colors.emerald, 30, 1);
        drawPoint(ctx, P1.x, P1.y, 'A(格点)', colors.emerald, { radius: 5.5, ox: -8, oy: 18 });
      }

      renderInvariants('trig3-invariants', [
        { label: '网格板斧 ②', val: '平行线搬角到格点', highlight: true },
        { label: '交点 M 位置', val: '不在网格交点上!', highlight: false },
        { label: '同位角平移', val: "移到格点 A ⇒ α' = α", highlight: showAux },
        { label: '秒杀 tan α', val: '1 / 2 = 0.5', highlight: true }
      ]);

      setSnapBadge(
        'trig3-snap-badge',
        showAux,
        '🎯 网格第二板斧【同位角搬家】：交点 M 悬空不在格点？把水平线沿网格平移到格点 A，立刻数格子读出 tan α = 1/2！'
      );

      const insight = document.getElementById('trig3-insight-box');
      if (insight) {
        insight.innerHTML =
          `<strong>📌 网格神技②（搬角到格点）：</strong>上海期中/中考最爱把角的顶点藏在格子中间！利用网格天然的<strong>平行线（同位角/内错角相等）</strong>，把角整体平移到直线经过的格点 <code>A</code>，数出横 2 格、竖 1 格，直接秒杀 <strong><code>tan α = 1/2</code></strong>！`;
      }
    } else {
      // Area method: A(1,1), B(5,2), C(3,4) -> no right angle!
      // Bounding box 4x3 = 12; corner triangles: (4*1)/2=2, (2*2)/2=2, (2*3)/2=3 -> Area S = 12 - 7 = 5.
      // AB = √17, AC = √13, sin∠BAC = 2S / (AB*AC) or altitude from B to AC: h = 2S / AC = 10/√13, sinA = h/AB = 10/√221
      // Better cleaner numbers: A(1,1), B(5,1), C(3,4)? No, let's make AB non-horizontal: A(1,1), B(5,4) (AB=5!), C(2,4) (AC=√10, BC=3)
      // Wait: if A(1,1), B(5,4), C(2,4): BC is horizontal = 3! Altitude from A to BC is 3! Area S = 3*3/2 = 4.5!
      // Then altitude from C to AB is h = 2S / AB = 9 / 5 = 1.8! And sin∠BAC = h / AC = 9 / (5√10) = 9√10 / 50!
      // Even cleaner: A(1,1), B(5,4) (AB=5!), C(4,5) -> AC = √(9+16) = 5! Wait: A(1,1), B(5,4) -> AB=5; C(1,5) -> AC=4!
      // A(1,1), B(4,5) (AB=5), C(5,2) -> S = 4*4 - 0.5*(3*4 + 1*3 + 4*1) = 16 - 9.5 = 6.5.
      // Let's use A(1,1), B(5,4) (AB=5), C(1,4) -> right angle. What about A(1,1), B(5,4) (AB=5), C(2,5) (AC=√17)?
      // Best super-clean Area method triangle: A(1,1), B(5,4) (AB = 5!), C(2,4) ->
      // Actually B(5,4) and C(2,4) share y=4, so BC=3 (horizontal), height from A to BC is 3, S = 9/2 = 4.5!
      // And AB = √(4²+3²) = 5 (classic 3-4-5!), AC = √(1²+3²) = √10!
      // Let's check altitude CH from C to AB: h = 2S / AB = 9 / 5 = 1.8!
      const A = pt(1, 1);
      const B = pt(5, 4);
      const C = pt(2, 4);

      drawPolygonFill(ctx, [A, B, C], colors.blue, 0.16);
      drawPolygonStroke(ctx, [A, B, C], colors.blue, 2.8);
      drawInteriorAngleArc(ctx, A, B, C, 30, colors.amber, '∠A', { labelOffset: 18 });

      if (showAux) {
        // Foot H of C onto AB
        const vx = B.x - A.x;
        const vy = B.y - A.y;
        const proj = ((C.x - A.x) * vx + (C.y - A.y) * vy) / (vx * vx + vy * vy);
        const H = { x: A.x + proj * vx, y: A.y + proj * vy };

        drawSegment(ctx, C, H, colors.coral, 2.8, [6, 4]);
        drawRightAngleMark(ctx, H, B, C, 9, colors.coral);
        drawPoint(ctx, H.x, H.y, 'H', colors.coral, { radius: 4.5, ox: 10, oy: 14 });
        drawMidLabel(ctx, C, H, '高 h=9/5', colors.coral, 28, 1);
        drawMidLabel(ctx, B, C, '底 BC=3 (高=3)', colors.emerald, 14, -1);
        drawMidLabel(ctx, A, B, 'AB = 5', colors.blue, 18, 1);
        drawMidLabel(ctx, A, C, 'AC=√10', colors.amber, 24, -1);
      }

      drawPoint(ctx, A.x, A.y, 'A', colors.amber, { radius: 5.5, ox: -14, oy: 12 });
      drawPoint(ctx, B.x, B.y, 'B', colors.blue, { radius: 5.5, ox: 14, oy: -10 });
      drawPoint(ctx, C.x, C.y, 'C', colors.coral, { radius: 5.5, ox: -12, oy: -14 });

      renderInvariants('trig3-invariants', [
        { label: '网格板斧 ③', val: '等面积法算高 h', highlight: true },
        { label: '先算面积 S', val: '½ × 3 × 3 = 4.5', highlight: showAux },
        { label: '反求高 CH = 2S/AB', val: '9 / 5 = 1.8', highlight: showAux },
        { label: '秒杀 sin ∠BAC', val: 'CH/AC = 9√10 / 50', highlight: true }
      ]);

      setSnapBadge(
        'trig3-snap-badge',
        showAux,
        '🎯 网格第三板斧【等面积法求高】：既没现成直角又搬不到格点？先算面积 S=4.5，再用 h=2S/AB 算出高 CH，秒得 sin A！'
      );

      const insight = document.getElementById('trig3-insight-box');
      if (insight) {
        insight.innerHTML =
          `<strong>📌 网格神技③（无路可走用等面积法）：</strong><br>` +
          `1. 水平边 <code>BC = 3</code>，对应高 = 3 ⇒ 面积 <strong><code>S = ½ × 3 × 3 = 9/2</code></strong>；<br>` +
          `2. 由勾股得 <code>AB = 5</code>、<code>AC = √10</code>，过 C 作高 <code>CH ⊥ AB</code>，用面积反推 <strong><code>CH = 2S / AB = 9/5</code></strong>，于是 <strong><code>sin ∠BAC = CH / AC = 9/(5√10) = 9√10/50</code></strong>！`;
      }
    }
  }

  function initTrigStage3() {
    document.querySelectorAll('.trig3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        trig3State.mode = btn.getAttribute('data-trig3');
        document.querySelectorAll('.trig3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('trig3-pane-altitude')?.classList.toggle('hidden', trig3State.mode !== 'altitude');
        document.getElementById('trig3-pane-grid')?.classList.toggle('hidden', trig3State.mode !== 'grid');
        markTrigMilestone(`trig3_${trig3State.mode}`);
        drawTrigStage3();
      });
    });

    const altSl = document.getElementById('trig3-alt-prog');
    const altVal = document.getElementById('trig3-alt-prog-val');

    altSl?.addEventListener('input', () => {
      trig3State.altProgress = parseInt(altSl.value, 10);
      if (altVal) altVal.textContent = `${trig3State.altProgress}%`;
      drawTrigStage3();
    });

    document.querySelectorAll('.trig3-alt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        trig3State.altCase = btn.getAttribute('data-alt');
        document.querySelectorAll('.trig3-alt-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        trig3State.altProgress = 100;
        if (altSl) altSl.value = '100';
        if (altVal) altVal.textContent = '100%';
        drawTrigStage3();
      });
    });

    document.getElementById('btn-trig3-alt-play')?.addEventListener('click', () => {
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        trig3State.altProgress = p;
        if (altSl) altSl.value = String(p);
        if (altVal) altVal.textContent = `${p}%`;
        drawTrigStage3();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    document.querySelectorAll('.trig3-grid-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        trig3State.gridCase = btn.getAttribute('data-grid');
        document.querySelectorAll('.trig3-grid-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawTrigStage3();
      });
    });

    document.getElementById('btn-trig3-grid-aux')?.addEventListener('click', (e) => {
      trig3State.showGridAux = !trig3State.showGridAux;
      e.target.classList.toggle('is-active', trig3State.showGridAux);
      e.target.textContent = trig3State.showGridAux ? '👁️ 隐藏网格辅助线' : '✨ 点亮网格破题辅助线';
      drawTrigStage3();
    });
  }

  // =========================================================================
  // TRIG STAGE 4: 锐角三角比与解直角三角形破题诊所（5道高频母题 + 3级脚手架）
  // =========================================================================
  const trigClinicProblems = [
    {
      title: '母题 1 · 对边/邻边与斜边避坑（期中必考）',
      tag: '定义辨析 · 3-4-5',
      prompt: '在 Rt△ABC 中，∠C = 90°，已知 AC = 3，BC = 4，求 sin A 与 tan B 的值分别是多少？',
      hint1: '📌 条件高亮：∠C = 90°，所以 AB 才是斜边（先用勾股算出 AB = 5）；注意 sin A 看的是 ∠A，而 tan B 看的是 ∠B！',
      hint2: '🧠 联想口诀：“正弦对斜，正切对邻”。对 ∠A 而言，对边是 BC=4；对 ∠B 而言，对边是 AC=3、邻边是 BC=4！',
      hint3: '✏️ 破题算式：AB = √(3²+4²) = 5 ⇒ sin A = BC/AB = 4/5；tan B = AC/BC = 3/4！',
      options: [
        'sin A = 3/5，tan B = 4/3',
        'sin A = 4/5，tan B = 3/4',
        'sin A = 4/3，tan B = 3/5',
        'sin A = 3/4，tan B = 4/5'
      ],
      correct: 1,
      explain:
        '✅ 满分避坑！许多同学看顺手把 AC=3 当成 ∠A 的对边而错选 A。画图标出字母：∠A 正对面是 BC=4，斜边 AB=5，所以 sin A = 4/5；∠B 正对面是 AC=3，邻边是 BC=4，所以 tan B = 3/4！',
      draw: (ctx, w, h, colors, lvl) => {
        const C = { x: w * 0.25, y: h - 38 };
        const A = { x: C.x + 110, y: C.y };
        const B = { x: C.x, y: C.y - 140 };
        drawPolygonFill(ctx, [A, B, C], colors.blue, 0.12);
        drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.4);
        drawRightAngleMark(ctx, C, A, B, 11, colors.fg);
        if (lvl >= 1) {
          drawSegment(ctx, B, C, colors.coral, 3.2);
          drawSegment(ctx, A, C, colors.emerald, 3.2);
        }
        if (lvl >= 3) {
          drawSegment(ctx, A, B, colors.blue, 3.2);
          drawMidLabel(ctx, A, B, 'AB = 5', colors.blue, 22, -1);
        }
        drawMidLabel(ctx, B, C, 'BC = 4', colors.coral, 26, -1);
        drawMidLabel(ctx, A, C, 'AC = 3', colors.emerald, 18, 1);
        drawInteriorAngleArc(ctx, A, B, C, 24, colors.amber, '∠A', { labelOffset: 16 });
        drawInteriorAngleArc(ctx, B, C, A, 24, colors.teal, '∠B', { labelOffset: 16 });
        drawPoint(ctx, A.x, A.y, 'A', colors.amber, { radius: 4.5, ox: 14, oy: 12 });
        drawPoint(ctx, B.x, B.y, 'B', colors.teal, { radius: 4.5, ox: -14, oy: -10 });
        drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 4.5, ox: -14, oy: 12 });
      }
    },
    {
      title: '母题 2 · 非负性 + 特殊角反推内角',
      tag: '特殊角值 · 内角和',
      prompt: '在 △ABC 中，∠A、∠B 均为锐角，且满足 |sin A − 1/2| + (tan B − 1)² = 0，则 ∠C 的度数是（  ）',
      hint1: '📌 条件高亮：绝对值 ≥ 0，平方 ≥ 0，两非负数相加等于 0 ⇒ 每一项必须同时为 0！',
      hint2: '🧠 联想特殊角表：哪两个锐角分别满足 sin A = 1/2 和 tan B = 1？',
      hint3: '✏️ 破题算式：sin A = 1/2 ⇒ ∠A = 30°；tan B = 1 ⇒ ∠B = 45°；故 ∠C = 180° − 30° − 45° = 105°！',
      options: ['75°', '90°', '105°', '120°'],
      correct: 2,
      explain:
        '✅ 秒杀！看到“绝对值 + 平方 = 0”立刻令两项皆为 0：sin A = 1/2 得 ∠A = 30°（不是 60°！），tan B = 1 得 ∠B = 45°，再用内角和 180° − 75° = 105°！',
      draw: (ctx, w, h, colors, lvl) => {
        const A = { x: 42, y: h - 42 };
        const B = { x: w - 46, y: h - 42 };
        const C = { x: w * 0.63, y: 54 };
        drawPolygonFill(ctx, [A, B, C], colors.teal, 0.14);
        drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.4);
        drawInteriorAngleArc(ctx, A, B, C, 28, colors.blue, lvl >= 2 ? '30°' : '∠A', { labelOffset: 18 });
        drawInteriorAngleArc(ctx, B, C, A, 24, colors.emerald, lvl >= 2 ? '45°' : '∠B', { labelOffset: 18 });
        drawInteriorAngleArc(ctx, C, A, B, 22, colors.coral, lvl >= 3 ? '105°!' : '∠C=?', { labelOffset: 22 });
        drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 4.5, ox: -12, oy: 14 });
        drawPoint(ctx, B.x, B.y, 'B', colors.emerald, { radius: 4.5, ox: 12, oy: 14 });
        drawPoint(ctx, C.x, C.y, 'C', colors.coral, { radius: 4.5, ox: 0, oy: -16 });
      }
    },
    {
      title: '母题 3 · 坡度 i = 1:2.4 勾股妙算（防误比斜坡！）',
      tag: '坡比定义 · 5-12-13',
      prompt: '某防汛大堤背水坡 AB 的坡度 i = 1 : 2.4，若坡顶 B 距地面高度 BC = 5 米，则斜坡 AB 的长度为（  ）',
      hint1: '📌 条件高亮：坡度 i = 1 : 2.4 = 铅直高度 BC : 水平宽度 AC（绝对不是 BC : AB！）。',
      hint2: '🧠 联想模型：把 1 : 2.4 化为最简整数比是 5 : 12！看到直角边 5 和 12，立刻想起勾股数 5-12-13！',
      hint3: '✏️ 破题算式：AC = 5 × 2.4 = 12 m ⇒ AB = √(5² + 12²) = 13 m！',
      options: ['12 米', '13 米', '12.5 米', '√29 米'],
      correct: 1,
      explain:
        '✅ 稳拿全分！最常见错选是 12 米（把水平宽当成斜坡长了）。记住坡比 i = tan α = 高/水平宽，先得水平宽 12 米，再由 5-12-13 勾股数秒得斜坡长 13 米！',
      draw: (ctx, w, h, colors, lvl) => {
        const A = { x: 34, y: h - 40 };
        const C = { x: w - 50, y: h - 40 };
        const B = { x: C.x, y: C.y - 88 };
        drawPolygonFill(ctx, [A, C, B], colors.amber, 0.14);
        drawSegment(ctx, A, B, colors.coral, 3.0);
        drawSegment(ctx, B, C, colors.emerald, 2.8, [5, 4]);
        drawSegment(ctx, A, C, colors.blue, 2.6);
        drawRightAngleMark(ctx, C, A, B, 10, colors.fg);
        drawMidLabel(ctx, B, C, 'h = 5m', colors.emerald, 26, 1);
        drawMidLabel(ctx, A, C, lvl >= 2 ? '水平宽 = 12m' : '水平宽 AC=?', colors.blue, 18, 1);
        drawMidLabel(ctx, A, B, lvl >= 3 ? 'AB = 13m!' : 'i=1:2.4, 求AB', colors.coral, 18, -1);
        drawPoint(ctx, A.x, A.y, 'A', colors.coral, { radius: 4.5, ox: -10, oy: 14 });
        drawPoint(ctx, B.x, B.y, 'B', colors.emerald, { radius: 4.5, ox: 12, oy: -10 });
        drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 4.5, ox: 12, oy: 14 });
      }
    },
    {
      title: '母题 4 · 双观测点测塔高（上海中考 20/21 题常客）',
      tag: '仰角方程 · 母子双直角',
      prompt: '在地面 A 处测得塔顶 P 仰角为 30°，向塔底 H 走近 20 米至 B 处测得仰角为 45°，则塔高 PH 为（  ）',
      hint1: '📌 条件高亮：点 A、B、H 共线且 AB = 20 m，Rt△PBH（45°）嵌套在 Rt△PAH（30°）内部。',
      hint2: '🧠 联想通法：设公共高 PH = h，则 BH = h（45° 等腰直角），AH = √3 h（30° 直角三角形）。',
      hint3: '✏️ 破题方程：AH − BH = 20 ⇒ (√3 − 1)h = 20 ⇒ 分母有理化 h = 20(√3 + 1) / 2 = 10(√3 + 1) 米！',
      options: ['10√3 米', '20(√3 − 1) 米', '10(√3 + 1) 米', '20√3 米'],
      correct: 2,
      explain:
        '✅ 压轴计算稳准狠！设公共直角边 PH = h 是解所有双观测点题的万能钥匙：(√3 − 1)h = 20，分子分母同乘 (√3 + 1) 化简得 10(√3 + 1) ≈ 27.32 米！',
      draw: (ctx, w, h, colors, lvl) => {
        const H = { x: w - 44, y: h - 38 };
        const P = { x: H.x, y: 42 };
        const ph = H.y - P.y;
        const B = { x: H.x - ph * 0.72, y: H.y };
        const A = { x: Math.max(26, H.x - ph * 1.32), y: H.y };
        drawPolygonFill(ctx, [A, H, P], colors.blue, 0.1);
        drawPolygonFill(ctx, [B, H, P], colors.teal, 0.14);
        drawSegment(ctx, A, H, colors.fg, 2.2);
        drawSegment(ctx, P, H, colors.blue, 3.0);
        drawSegment(ctx, A, P, colors.coral, 2.4);
        drawSegment(ctx, B, P, colors.teal, 2.4);
        drawRightAngleMark(ctx, H, B, P, 10, colors.fg);
        drawInteriorAngleArc(ctx, A, H, P, 24, colors.coral, '30°', { labelOffset: 16 });
        drawInteriorAngleArc(ctx, B, H, P, 20, colors.teal, '45°', { labelOffset: 15 });
        drawMidLabel(ctx, A, B, '20m', colors.fg, 17, 1);
        drawMidLabel(ctx, P, H, lvl >= 2 ? '设 h' : 'PH=?', colors.blue, 24, -1);
        if (lvl >= 3) drawMidLabel(ctx, B, H, 'h', colors.teal, 17, 1);
        drawPoint(ctx, A.x, A.y, 'A', colors.coral, { radius: 4.5, ox: -8, oy: 15 });
        drawPoint(ctx, B.x, B.y, 'B', colors.teal, { radius: 4.5, ox: 0, oy: 15 });
        drawPoint(ctx, P.x, P.y, 'P', colors.blue, { radius: 4.5, ox: 12, oy: -10 });
      }
    },
    {
      title: '母题 5 · 网格格点巧算 tan ∠BAC（填空 18 题风格）',
      tag: '网格板斧 · 勾股验直角',
      prompt: '在 1×1 正方形网格中，格点 A(0,0)、B(3,1)、C(2,4) 构成 △ABC，则 tan ∠BAC 的值是（  ）',
      hint1: '📌 条件高亮：顶点都在格点上，但三边都是斜线！先用勾股定理把 AB²、BC²、AC² 全部算出来！',
      hint2: '🧠 联想网格第一板斧：AB² = 3²+1² = 10，BC² = 1²+3² = 10，AC² = 2²+4² = 20 ⇒ 发现了什么？',
      hint3: '✏️ 破题结论：AB² + BC² = 20 = AC² ⇒ △ABC 是以 ∠B 为直角的等腰直角三角形 ⇒ tan ∠BAC = BC / AB = 1！',
      options: ['1/2', '√2/2', '1', '2'],
      correct: 2,
      explain:
        '✅ 漂亮！网格题看到斜三角形，第一反应永远是算三边平方验证“隐藏直角”。本题 AB=BC=√10 且 ∠B=90°，直接秒杀 ∠BAC = 45°，tan ∠BAC = 1！',
      draw: (ctx, w, h, colors, lvl) => {
        const cell = Math.min((w - 60) / 4, (h - 50) / 4.5);
        const ox = (w - 4 * cell) / 2;
        const oy = h - 28;
        const pt = (gx, gy) => ({ x: ox + gx * cell, y: oy - gy * cell });
        ctx.save();
        ctx.strokeStyle = colors.border;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          ctx.beginPath();
          ctx.moveTo(ox + i * cell, oy);
          ctx.lineTo(ox + i * cell, oy - 4 * cell);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ox, oy - i * cell);
          ctx.lineTo(ox + 4 * cell, oy - i * cell);
          ctx.stroke();
        }
        ctx.restore();
        const A = pt(0, 0);
        const B = pt(3, 1);
        const C = pt(2, 4);
        drawPolygonFill(ctx, [A, B, C], colors.blue, 0.16);
        drawPolygonStroke(ctx, [A, B, C], colors.blue, 2.6);
        if (lvl >= 2) {
          drawRightAngleMark(ctx, B, A, C, 10, colors.emerald);
          drawMidLabel(ctx, A, B, '√10', colors.emerald, 14, 1);
          drawMidLabel(ctx, B, C, '√10', colors.emerald, 18, 1);
        }
        drawInteriorAngleArc(ctx, A, B, C, 22, colors.amber, lvl >= 3 ? '45°' : '∠A', { labelOffset: 16 });
        drawPoint(ctx, A.x, A.y, 'A', colors.amber, { radius: 4.5, ox: -12, oy: 12 });
        drawPoint(ctx, B.x, B.y, 'B', colors.emerald, { radius: 4.5, ox: 14, oy: 4 });
        drawPoint(ctx, C.x, C.y, 'C', colors.blue, { radius: 4.5, ox: 0, oy: -14 });
      }
    }
  ];

  const trigClinicState = {
    idx: 0,
    hintLevel: trigClinicProblems.map(() => 0),
    answers: trigClinicProblems.map(() => null)
  };

  function renderTrigClinic() {
    const pillsEl = document.getElementById('trig-clinic-pills');
    const mount = document.getElementById('trig-clinic-mount');
    const scoreEl = document.getElementById('trig-clinic-score');
    if (!pillsEl || !mount) return;

    const solvedCount = trigClinicState.answers.filter((a, i) => a === trigClinicProblems[i].correct).length;
    if (scoreEl) scoreEl.textContent = `已通关 ${solvedCount} / ${trigClinicProblems.length}`;

    pillsEl.innerHTML = trigClinicProblems
      .map((p, i) => {
        const done = trigClinicState.answers[i] === p.correct;
        const active = i === trigClinicState.idx;
        return `<button type="button" class="clinic-pill-btn ${active ? 'is-active' : ''}" data-trig-q="${i}">${done ? '✅ ' : ''}母题 ${i + 1}</button>`;
      })
      .join('');

    pillsEl.querySelectorAll('[data-trig-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        trigClinicState.idx = parseInt(btn.getAttribute('data-trig-q'), 10);
        renderTrigClinic();
      });
    });

    const idx = trigClinicState.idx;
    const prob = trigClinicProblems[idx];
    const hLvl = trigClinicState.hintLevel[idx];
    const picked = trigClinicState.answers[idx];
    const isCorrect = picked === prob.correct;

    mount.innerHTML = `
      <div class="clinic-card">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="tag-pill">${prob.tag}</span>
            <h3 class="text-sm font-bold mt-1">${prob.title}</h3>
          </div>
          <div class="scaffold-bar" style="margin-bottom:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-thlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-thlvl="2">② 联想模型</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-thlvl="3">③ 画破题辅助线</button>
          </div>
        </div>

        <div class="lab-layout">
          <div class="canvas-frame">
            <canvas id="canvas-trig-clinic" aria-label="锐角三角比破题诊所示意图"></canvas>
          </div>
          <div class="space-y-3">
            <div class="text-sm font-semibold leading-relaxed">${prob.prompt}</div>
            ${hLvl >= 1 ? `<div class="callout-box">${prob.hint1}</div>` : ''}
            ${hLvl >= 2 ? `<div class="callout-box">${prob.hint2}</div>` : ''}
            ${hLvl >= 3 ? `<div class="callout-box is-success">${prob.hint3}</div>` : ''}

            <div class="grid grid-cols-1 gap-2">
              ${prob.options
                .map((opt, oi) => {
                  let cls = 'clinic-opt-btn';
                  if (picked !== null) {
                    if (oi === prob.correct) cls += ' is-correct';
                    else if (oi === picked) cls += ' is-wrong';
                  }
                  return `<button type="button" class="${cls}" data-topt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${opt}</button>`;
                })
                .join('')}
            </div>

            ${
              picked !== null
                ? `<div class="callout-box ${isCorrect ? 'is-success' : 'is-danger'}">${isCorrect ? prob.explain : '❌ 再核对一下对边/邻边、特殊角值或设高方程！可以点上方 3 级脚手架逐步拆解。'}</div>`
                : ''
            }

            <div class="flex justify-between items-center pt-1">
              <button type="button" id="btn-trig-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
              <button type="button" id="btn-trig-clinic-next" class="primary-next-btn" ${idx === trigClinicProblems.length - 1 ? 'disabled' : ''}>下一题 →</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const c = document.getElementById('canvas-trig-clinic');
    if (c) {
      const { ctx, width, height } = setupHiDPICanvas(c, 225);
      const colors = getThemeColors();
      ctx.clearRect(0, 0, width, height);
      prob.draw(ctx, width, height, colors, hLvl);
    }

    mount.querySelectorAll('[data-thlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-thlvl'), 10);
        trigClinicState.hintLevel[idx] = trigClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderTrigClinic();
      });
    });

    mount.querySelectorAll('[data-topt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-topt'), 10);
        trigClinicState.answers[idx] = oi;
        if (oi === prob.correct) markTrigMilestone(`trig_q_${idx}`);
        renderTrigClinic();
      });
    });

    document.getElementById('btn-trig-clinic-prev')?.addEventListener('click', () => {
      if (trigClinicState.idx > 0) {
        trigClinicState.idx--;
        renderTrigClinic();
      }
    });

    document.getElementById('btn-trig-clinic-next')?.addEventListener('click', () => {
      if (trigClinicState.idx < trigClinicProblems.length - 1) {
        trigClinicState.idx++;
        renderTrigClinic();
      }
    });
  }

  // =========================================================================
  // Van Hiele 3-Level Proof Scaffolds (∵/∴ Fill-in-Blank)
  // =========================================================================
  function initTrigProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('trig1-proof-scaffold', {
      level1: '求证：当锐角 ∠A 固定时，不同大小的 Rt△ABC 与 Rt△AB\'C\' 算出的 sin A 完全相等。',
      level2: '利用九上《相似三角形》AA 判定：两个直角三角形拥有公共锐角 ∠A 和一个 90° 直角！',
      level3: '在画布中拖动“缩放比 k”滑块，把 Rt△AB\'C\' 放大/缩小观察对应边之比！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          trig1State.mode = 'ratio';
          trig1State.scaleK = 1.25;
          drawTrigStage1();
        }
      },
      steps: [
        { prefix: '∵ ∠A = ∠A（公共角），∠C = ∠C\' =', choices: ['60°', '90°', '45°'], correct: 1, suffix: '；', feedback: '两组对应角相等！' },
        { prefix: '∴ Rt△ABC ∽ Rt△AB\'C\'，相似判定依据是', choices: ['AA', 'SSA', 'SSS'], correct: 0, suffix: '；', feedback: '两角对应相等即相似！' },
        { prefix: '∴ 对应边成比例 BC / AB =', choices: ["B'C' / AB'", "AC' / AB'", "AB' / B'C'"], correct: 0, suffix: ' ⇒ sin A 只与角度有关！', feedback: '本质完全打通！' }
      ]
    });

    window.mountGeometryProofScaffold('trig2-proof-scaffold', {
      level1: '在 A 处测塔顶 P 仰角 30°，前进 20 m 到 B 处测仰角 45°，求证塔高 PH = 10(√3+1) m。',
      level2: '套路：“设公共高 PH = h”，分别在两个直角三角形中用 h 表示出 BH 和 AH！',
      level3: '把画布切到「30°→45° 经典态」，对照方程 AH − BH = AB = 20！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          trig2State.mode = 'elev';
          trig2State.alpha = 30;
          trig2State.beta = 45;
          drawTrigStage2();
        }
      },
      steps: [
        { prefix: '设塔高 PH = h；在 Rt△PBH 中 ∠PBH = 45°，故 BH =', choices: ['h', '√3 h', '2h'], correct: 0, suffix: '；', feedback: 'tan 45° = 1 ⇒ BH = h！' },
        { prefix: '在 Rt△PAH 中 ∠PAH = 30°，由 tan 30° = h / AH 得 AH =', choices: ['h / √3', '√3 h', '2h'], correct: 1, suffix: '；', feedback: '30° 邻边 = √3 × 对边！' },
        { prefix: '由 AB = AH − BH = 20 得 (√3 − 1)h = 20 ⇒ h =', choices: ['10√3', '20(√3−1)', '10(√3+1)'], correct: 2, suffix: ' m。', feedback: '分母有理化完美收官！' }
      ]
    });

    window.mountGeometryProofScaffold('trig3-proof-scaffold', {
      level1: '斜 △ABC 中，∠A = 30°，∠B = 45°，BC = 6√2，求 AC 与 AB 的长度。',
      level2: '破斜为直铁律：已知 ∠A、∠B 均为特殊角，高必须从第三个顶点 C 落下，绝不切碎特殊角！',
      level3: '辅助线：过点 C 作 CH ⊥ AB 于 H（把画布拉到 100% 看左右两个标准直角△）！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          trig3State.mode = 'altitude';
          trig3State.altCase = 'acute';
          trig3State.altProgress = 100;
          drawTrigStage3();
        }
      },
      steps: [
        { prefix: '过顶点 C 作高 CH ⊥ AB；在 Rt△CHB 中 ∠B = 45°，BC = 6√2 ⇒ CH = BH =', choices: ['6', '6√2', '3√2'], correct: 0, suffix: '；', feedback: '45° 直角边 = 斜边 / √2！' },
        { prefix: '在 Rt△CHA 中 ∠A = 30°，对边 CH = 6 ⇒ 斜边 AC =', choices: ['6√3', '12', '6√2'], correct: 1, suffix: '；', feedback: '30° 对边等于斜边一半！' },
        { prefix: '且邻边 AH = 6√3，故底边总长 AB = AH + BH =', choices: ['18', '6√3 − 6', '6√3 + 6'], correct: 2, suffix: '。', feedback: '背靠背双直角通关！' }
      ]
    });
  }

  // =========================================================================
  // Stage Tabs & Lifecycle
  // =========================================================================
  function initTrigNavigation() {
    function switchTrigStage(id) {
      document.querySelectorAll('.trig-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-trig-stage') === id);
      });
      document.querySelectorAll('.trig-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'trig-stage-1') {
        markTrigMilestone('trig_s1');
        requestAnimationFrame(drawTrigStage1);
      } else if (id === 'trig-stage-2') {
        markTrigMilestone('trig_s2');
        requestAnimationFrame(drawTrigStage2);
      } else if (id === 'trig-stage-3') {
        markTrigMilestone('trig_s3');
        requestAnimationFrame(drawTrigStage3);
      } else if (id === 'trig-stage-4') {
        markTrigMilestone('trig_s4');
        requestAnimationFrame(renderTrigClinic);
      }
    }

    document.querySelectorAll('.trig-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchTrigStage(t.getAttribute('data-trig-stage')));
    });

    document.querySelectorAll('[data-goto-trig-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTrigStage(btn.getAttribute('data-goto-trig-stage'));
        document.getElementById('trig-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawTrigAll() {
    updateTrigProgress();
    drawTrigStage1();
    drawTrigStage2();
    drawTrigStage3();
    renderTrigClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTrigNavigation();
    initTrigStage1();
    initTrigStage2();
    initTrigStage3();
    renderTrigClinic();
    initTrigProofScaffolds();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawTrigAll));
      ['canvas-trig1', 'canvas-trig2', 'canvas-trig3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawTrigAll);
    }

    window.addEventListener('themechange', redrawTrigAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawTrigAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
