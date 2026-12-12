/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题五：八年级下册 第23章《四边形》—— 矩菱正变形判定 · 中点四边形不变量 · 折纸与 45° 半角模型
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

  function drawPolygonFill(ctx, pts, color, alpha = 0.14) {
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

  function drawPoint(ctx, x, y, label, color, opts = {}) {
    const r = opts.radius || 5;
    ctx.save();
    if (opts.draggable) {
      ctx.beginPath();
      ctx.arc(x, y, r + 7, 0, Math.PI * 2);
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.globalAlpha = 0.65;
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
      const oy = opts.oy !== undefined ? opts.oy : -14;
      ctx.font = '600 12.5px system-ui, -apple-system, sans-serif';
      ctx.textAlign = opts.align || 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = opts.labelColor || color;
      ctx.fillText(label, x + ox, y + oy);
    }
    ctx.restore();
  }

  function drawRightAngleMark(ctx, vertex, dir1Pt, dir2Pt, size, color) {
    const d1x = dir1Pt.x - vertex.x, d1y = dir1Pt.y - vertex.y;
    const l1 = Math.hypot(d1x, d1y) || 1;
    const u1x = (d1x / l1) * size, u1y = (d1y / l1) * size;
    const d2x = dir2Pt.x - vertex.x, d2y = dir2Pt.y - vertex.y;
    const l2 = Math.hypot(d2x, d2y) || 1;
    const u2x = (d2x / l2) * size, u2y = (d2y / l2) * size;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(vertex.x + u1x, vertex.y + u1y);
    ctx.lineTo(vertex.x + u1x + u2x, vertex.y + u1y + u2y);
    ctx.lineTo(vertex.x + u2x, vertex.y + u2y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  function drawAngleArc(ctx, vertex, p1, p2, radius, color, label) {
    let a1 = Math.atan2(p1.y - vertex.y, p1.x - vertex.x);
    let a2 = Math.atan2(p2.y - vertex.y, p2.x - vertex.x);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    const anticlockwise = diff < 0;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(vertex.x, vertex.y);
    ctx.arc(vertex.x, vertex.y, radius, a1, a2, anticlockwise);
    ctx.closePath();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = color;
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(vertex.x, vertex.y, radius, a1, a2, anticlockwise);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    if (label) {
      const midA = a1 + diff / 2;
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, vertex.x + Math.cos(midA) * (radius + 15), vertex.y + Math.sin(midA) * (radius + 15));
    }
    ctx.restore();
  }

  function outwardOffset(pt, center, dist = 18) {
    const dx = pt.x - center.x;
    const dy = pt.y - center.y;
    const len = Math.hypot(dx, dy) || 1;
    return { ox: (dx / len) * dist, oy: (dy / len) * dist };
  }

  function animateVal(getter, setter, target, duration, onUpdate) {
    const start = getter();
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setter(start + (target - start) * eased);
      onUpdate();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function setInvariants(elId, items) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = items
      .map(
        (it) =>
          `<div class="inv-chip ${it.highlight ? 'is-highlight' : ''}"><span class="inv-chip-label">${it.label}</span><span class="inv-chip-val">${it.val}</span></div>`
      )
      .join('');
  }

  function setSnapBadge(elId, snapped, text) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.classList.toggle('is-idle', !snapped);
    el.textContent = text;
  }

  function polygonArea(pts) {
    let s = 0;
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      s += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
    }
    return Math.abs(s) / 2;
  }

  // =========================================================================
  // Progress Tracking for Topic 05 Quadrilaterals (9 milestones)
  // =========================================================================
  const quadMilestones = new Set(['quad_s1']);
  const QUAD_TOTAL = 9;

  function markQuadMilestone(id) {
    if (!quadMilestones.has(id)) {
      quadMilestones.add(id);
      updateQuadProgress();
    }
  }

  function updateQuadProgress() {
    const active = document.documentElement.getAttribute('data-active-topic') || 'quad';
    if (active !== 'quad') return;
    const count = Math.min(quadMilestones.size, QUAD_TOTAL);
    const pct = Math.round((count / QUAD_TOTAL) * 100);
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${QUAD_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // QUAD STAGE 1: 平行四边形变形判定链（矩/菱/正）+ 等腰梯形反例打假
  // =========================================================================
  const quad1State = {
    mode: 'morph', // 'morph' | 'counter'
    // Base AB = 6.0 fixed; side AD = sideB (3.4..8.0), angle A = angDeg (46..134)
    sideB: 4.6,
    angDeg: 68,
    showDiags: true,
    draggingD: false,
    lastOriginA: { x: 90, y: 250, scale: 26 },
    // Counterexample: parallel lines AD // BC, left leg AB = 4.5 at 62°; compass swings C from parallel C1 to isosceles trapezoid C2
    counterSwing: 100 // 0 = parallelogram C1, 100 = isosceles trapezoid C2!
  };

  function drawQuadStage1() {
    const canvas = document.getElementById('canvas-quad1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (quad1State.mode === 'morph') drawQuad1Morph(ctx, width, height, colors);
    else drawQuad1Counter(ctx, width, height, colors);
  }

  function drawQuad1Morph(ctx, width, height, colors) {
    const a = 6.0;
    const b = quad1State.sideB;
    const deg = quad1State.angDeg;
    const rad = deg * DEG;

    const scale = Math.min((width - 80) / 11.2, (height - 68) / 8.5, 28);
    const bxOff = b * Math.cos(rad);
    const byOff = b * Math.sin(rad);
    const minX = Math.min(0, bxOff);
    const maxX = Math.max(a, a + bxOff);
    const cxWorld = (minX + maxX) / 2;

    const axScr = width * 0.5 - cxWorld * scale;
    const ayScr = height * 0.78;
    quad1State.lastOriginA = { x: axScr, y: ayScr, scale };

    const toScr = (wx, wy) => ({ x: axScr + wx * scale, y: ayScr - wy * scale });

    const A = toScr(0, 0);
    const B = toScr(a, 0);
    const D = toScr(bxOff, byOff);
    const C = toScr(a + bxOff, byOff);
    const O = { x: (A.x + C.x) / 2, y: (A.y + C.y) / 2 };

    const isRect = Math.abs(deg - 90) <= 0.6;
    const isRhombus = Math.abs(b - a) <= 0.06;
    const isSquare = isRect && isRhombus;

    const acLen = Math.hypot(a + bxOff, byOff);
    const bdLen = Math.hypot(a - bxOff, byOff);
    // Acute/right angle between diagonals AC and BD
    const v1x = C.x - A.x, v1y = C.y - A.y;
    const v2x = B.x - D.x, v2y = B.y - D.y;
    const dot = Math.abs(v1x * v2x + v1y * v2y);
    const diagAng = Math.acos(Math.min(1, dot / ((Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)) || 1))) * RAD;

    const mainCol = isSquare ? colors.emerald : isRect ? colors.blue : isRhombus ? colors.amber : colors.primary;
    drawPolygonFill(ctx, [A, B, C, D], mainCol, 0.14);

    if (quad1State.showDiags) {
      drawSegment(ctx, A, C, isRect ? colors.emerald : colors.teal, 2.2, [5, 3]);
      drawSegment(ctx, B, D, isRect ? colors.emerald : colors.coral, 2.2, [5, 3]);
      if (isRhombus) {
        drawRightAngleMark(ctx, O, C, B, 10, colors.amber);
      } else {
        drawAngleArc(ctx, O, C, B, 20, colors.muted, `${Math.round(diagAng)}°`);
      }
      drawPoint(ctx, O.x, O.y, 'O', colors.fg, { radius: 4, oy: -14 });
    }

    drawSegment(ctx, A, B, colors.fg, 2.8);
    drawSegment(ctx, B, C, mainCol, 2.8);
    drawSegment(ctx, C, D, colors.fg, 2.8);
    drawSegment(ctx, D, A, mainCol, 2.8);

    if (isRect) {
      drawRightAngleMark(ctx, A, B, D, 11, colors.emerald);
    } else {
      drawAngleArc(ctx, A, B, D, 24, mainCol, `${Math.round(deg)}°`);
    }

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, outwardOffset(A, O, 18));
    drawPoint(ctx, B.x, B.y, `B(AB=6)`, colors.fg, { ox: 26, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', mainCol, outwardOffset(C, O, 18));
    drawPoint(ctx, D.x, D.y, `D(👆自由拖)`, mainCol, { draggable: true, radius: 6.5, ...outwardOffset(D, O, 20) });

    const identity = isSquare ? '正方形（双特权！）' : isRect ? '矩形（角=90°）' : isRhombus ? '菱形（邻边等）' : '一般平行四边形';
    const areaVal = a * byOff;

    setInvariants('quad1-invariants', [
      { label: '当前图形身份', val: identity, highlight: isRect || isRhombus },
      { label: '对角线 AC vs BD', val: `${acLen.toFixed(2)} vs ${bdLen.toFixed(2)}`, highlight: isRect },
      { label: '对角线夹角 ∠AOB', val: `${diagAng.toFixed(1)}°`, highlight: isRhombus },
      { label: '面积 S', val: isRhombus ? `${areaVal.toFixed(1)} (=½d₁d₂)` : `${areaVal.toFixed(1)}` }
    ]);

    if (isSquare) {
      setSnapBadge('quad1-snap-badge', true, '🧲 双磁吸达成【正方形】：∠A = 90° 且 AD = AB = 6.0 ⇒ 对角线既相等又垂直平分！');
    } else if (isRect) {
      setSnapBadge('quad1-snap-badge', true, '🧲 已磁吸【矩形】：∠A = 90° ⇒ 两条对角线瞬间相等 AC = BD！');
    } else if (isRhombus) {
      setSnapBadge('quad1-snap-badge', true, '🧲 已磁吸【菱形】：邻边 AD = AB = 6.0 ⇒ 对角线瞬间垂直 AC ⊥ BD，且 S = ½·AC·BD！');
    } else {
      setSnapBadge('quad1-snap-badge', false, '🧲 拖动顶点 D：靠近 90° 磁吸矩形，靠近 AD = 6.0 磁吸菱形，同时满足变正方形！');
    }

    const box = document.getElementById('quad1-insight-box');
    if (box) {
      box.innerHTML = isSquare
        ? `<strong style="color:${colors.emerald}">👑 正方形 = 矩形 + 菱形（集齐全部特权）！</strong><br>
           对角线同时拥有：<strong>① 互相平分</strong>（平行四边形）、<strong>② 相等</strong>（矩形）、<strong>③ 垂直且平分对角</strong>（菱形）！`
        : isRect
        ? `<strong style="color:${colors.blue}">📐 平行四边形 + 一个直角 (90°) ⇒ 矩形！</strong><br>
           对角线立刻获得<strong>“相等”</strong>特权（<code>AC = BD = ${acLen.toFixed(2)}</code>），且 <code>OA = OB = OC = OD</code>（直接连回八上“直角三角形斜边中线等于斜边一半”！）`
        : isRhombus
        ? `<strong style="color:${colors.amber}">💎 平行四边形 + 一组邻边相等 (AD = AB) ⇒ 菱形！</strong><br>
           对角线立刻获得<strong>“互相垂直 + 平分对角”</strong>特权（<code>∠AOB = 90°</code>），面积可直接用 <strong><code>S = ½ · AC · BD = ${(0.5 * acLen * bdLen).toFixed(1)}</code></strong> 秒杀！`
        : `<strong style="color:${colors.primary}">🔷 一般平行四边形（家族地基）</strong>：<br>
           无论怎么拖动点 <code>D</code>，<strong>对边平行且相等、对角相等、对角线互相平分（OA=OC, OB=OD）</strong>永远不变！把点 <code>D</code> 往 90° 或等长方向拖，看对角线如何解锁新特权！`;
    }
  }

  function drawQuad1Counter(ctx, width, height, colors) {
    // Parallel lines y = 0 and y = H, AB = 4.5 at 62° (dx = 4.5 cos 62° ≈ 2.11, H = 4.5 sin 62° ≈ 3.97)
    // Top segment AD has length 4.8 from D_top = (dx, H) to D = (dx + 4.8, H)
    // Circle centered at D with radius 4.5 intersects y = 0 at:
    //   C1 = (dx + 4.8 - dx, 0) = (4.8, 0) -> Wait: AB goes from A(0,0) to B(dx, H)!
    // Let's keep A(0, H) top-left, D(4.4, H) top-right, B(-dx, 0) bottom-left!
    // Wait: if A(0, H) and B(-dx, 0), then vector AB = (-dx, -H), length r = 4.5.
    // From D(4.4, H), circle of radius r = 4.5 hits bottom line y = 0 at:
    //   C1 = (4.4 - dx, 0) -> vector DC1 = (-dx, -H) = AB (PARALLELOGRAM!)
    //   C2 = (4.4 + dx, 0) -> vector DC2 = (+dx, -H) (ISOSCELES TRAPEZOID! AD // BC2, AB = DC2 = 4.5!)
    const r = 4.5;
    const tilt = 62 * DEG;
    const dx = r * Math.cos(tilt); // 2.11
    const H = r * Math.sin(tilt);  // 3.97
    const topL = 4.2;

    const scale = Math.min((width - 76) / 10.6, (height - 76) / 5.4, 34);
    const xCenter = width * 0.45;
    const yBot = height * 0.74;
    const toScr = (wx, wy) => ({ x: xCenter + (wx - 2.1) * scale, y: yBot - wy * scale });

    const A = toScr(0, H);
    const D = toScr(topL, H);
    const B = toScr(-dx, 0);
    const C1 = toScr(topL - dx, 0);
    const C2 = toScr(topL + dx, 0);

    // Swing angle along circle centered at D from C1 to C2
    const angC1 = Math.atan2(C1.y - D.y, C1.x - D.x);
    const angC2 = Math.atan2(C2.y - D.y, C2.x - D.x);
    const t = quad1State.counterSwing / 100;
    const curAng = angC1 + (angC2 - angC1) * t;
    const rPx = r * scale;
    const Ccur = { x: D.x + rPx * Math.cos(curAng), y: D.y + rPx * Math.sin(curAng) };

    const isTrap = t >= 0.96;
    const isPara = t <= 0.04;

    // Parallel tracks
    drawSegment(ctx, { x: 18, y: A.y }, { x: width - 18, y: A.y }, colors.border, 1.5, [5, 4]);
    drawSegment(ctx, { x: 18, y: B.y }, { x: width - 18, y: B.y }, colors.border, 1.5, [5, 4]);

    // Compass arc centered at D with radius r = AB
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.arc(D.x, D.y, rPx, angC2 - 0.15, angC1 + 0.15, false);
    ctx.strokeStyle = colors.amber;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // Ghost parallelogram C1
    drawSegment(ctx, D, C1, colors.emerald, 1.8, [4, 3]);
    drawPoint(ctx, C1.x, C1.y, 'C₁(平行四边形)', colors.emerald, { radius: 4, oy: 18 });

    // Current polygon A-B-Ccur-D
    const fillCol = isTrap ? colors.coral : isPara ? colors.emerald : colors.amber;
    drawPolygonFill(ctx, [A, B, Ccur, D], fillCol, 0.16);
    drawSegment(ctx, A, D, colors.blue, 3.0);
    drawSegment(ctx, B, Ccur, colors.blue, 3.0);
    drawSegment(ctx, A, B, colors.coral, 3.0);
    drawSegment(ctx, D, Ccur, fillCol, 3.0);

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { ox: -14, oy: -12 });
    drawPoint(ctx, D.x, D.y, 'D(圆规中心)', colors.amber, { ox: 26, oy: -14 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { ox: -14, oy: 14 });
    drawPoint(ctx, Ccur.x, Ccur.y, isTrap ? 'C₂(等腰梯形！)' : isPara ? 'C₁' : '摆动中...', fillCol, { radius: 6, oy: 18 });

    setInvariants('quad1-invariants', [
      { label: '条件①：AD ∥ BC', val: '✅ 严格成立！' },
      { label: '条件②：AB = DC', val: '✅ 均为 4.50！' },
      { label: '当前图形', val: isTrap ? '🚫 等腰梯形（反例！）' : isPara ? '✅ 平行四边形' : '圆规摆动中...', highlight: isTrap }
    ]);

    setSnapBadge(
      'quad1-snap-badge',
      isTrap || isPara,
      isTrap
        ? '🚫 反例成立！AD ∥ BC₂ 且 AB = DC₂ = 4.5，但它是等腰梯形，绝不是平行四边形！'
        : isPara
        ? '✅ 当前在交点 C₁ 处恰好是平行四边形；把圆规往右摆到 C₂ 看反例如何推翻假命题！'
        : '🧭 圆规半径恒为 4.5，继续摆动到右侧交点 C₂ 构造等腰梯形反例！'
    );

    const box = document.getElementById('quad1-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.coral}">🚫 高频是非题打假：“一组对边平行，另一组对边相等”是平行四边形吗？</strong><br>
      绝对不行！以 <code>D</code> 为圆心、<code>AB = 4.5</code> 为半径画圆弧交下底平行线于<strong>两个交点 <code>C₁</code> 和 <code>C₂</code></strong>——右交点 <code>C₂</code> 摆出的就是<strong>等腰梯形</strong>！<br>
      📌 <strong>铁律</strong>：必须记牢<strong>“同一组对边平行且相等”</strong>才能判定平行四边形！`;
    }
  }

  function initQuadStage1() {
    document.querySelectorAll('.quad1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        quad1State.mode = btn.getAttribute('data-q1');
        document.querySelectorAll('.quad1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('quad1-pane-morph')?.classList.toggle('hidden', quad1State.mode !== 'morph');
        document.getElementById('quad1-pane-counter')?.classList.toggle('hidden', quad1State.mode !== 'counter');
        markQuadMilestone('quad1_exp');
        drawQuadStage1();
      });
    });

    const angEl = document.getElementById('quad1-ang');
    const angVal = document.getElementById('quad1-ang-val');
    const sideEl = document.getElementById('quad1-side');
    const sideVal = document.getElementById('quad1-side-val');
    const syncMorphUI = () => {
      if (angEl) angEl.value = Math.round(quad1State.angDeg);
      if (angVal) angVal.textContent = Math.abs(quad1State.angDeg - 90) <= 0.6 ? '90° (磁吸直角!)' : `${Math.round(quad1State.angDeg)}°`;
      if (sideEl) sideEl.value = quad1State.sideB.toFixed(1);
      if (sideVal) sideVal.textContent = Math.abs(quad1State.sideB - 6.0) <= 0.06 ? '6.0 (磁吸等边!)' : quad1State.sideB.toFixed(1);
    };

    angEl?.addEventListener('input', () => {
      let v = parseFloat(angEl.value);
      if (Math.abs(v - 90) <= 2.5) v = 90;
      quad1State.angDeg = v;
      syncMorphUI();
      markQuadMilestone('quad1_exp');
      drawQuadStage1();
    });

    sideEl?.addEventListener('input', () => {
      let v = parseFloat(sideEl.value);
      if (Math.abs(v - 6.0) <= 0.2) v = 6.0;
      quad1State.sideB = v;
      syncMorphUI();
      markQuadMilestone('quad1_exp');
      drawQuadStage1();
    });

    const morphTo = (targetAng, targetB) => {
      const a0 = quad1State.angDeg, b0 = quad1State.sideB;
      animateVal(() => 0, (t) => {
        quad1State.angDeg = a0 + (targetAng - a0) * t;
        quad1State.sideB = b0 + (targetB - b0) * t;
        syncMorphUI();
      }, 1, 460, drawQuadStage1);
      markQuadMilestone('quad1_exp');
    };

    document.getElementById('btn-q1-para')?.addEventListener('click', () => morphTo(68, 4.6));
    document.getElementById('btn-q1-rect')?.addEventListener('click', () => morphTo(90, 4.4));
    document.getElementById('btn-q1-rhom')?.addEventListener('click', () => morphTo(64, 6.0));
    document.getElementById('btn-q1-sq')?.addEventListener('click', () => morphTo(90, 6.0));
    document.getElementById('btn-q1-reset')?.addEventListener('click', () => morphTo(68, 4.6));

    const btnDiag = document.getElementById('btn-q1-diags');
    btnDiag?.addEventListener('click', () => {
      quad1State.showDiags = !quad1State.showDiags;
      btnDiag.classList.toggle('is-active', quad1State.showDiags);
      drawQuadStage1();
    });

    const cSwingEl = document.getElementById('quad1-counter-swing');
    const cSwingVal = document.getElementById('quad1-counter-val');
    const syncCounter = () => {
      if (cSwingEl) cSwingEl.value = Math.round(quad1State.counterSwing);
      if (cSwingVal) {
        cSwingVal.textContent =
          quad1State.counterSwing >= 96 ? '等腰梯形 (反例!)' : quad1State.counterSwing <= 4 ? '平行四边形' : `${Math.round(quad1State.counterSwing)}%`;
      }
    };
    cSwingEl?.addEventListener('input', () => {
      quad1State.counterSwing = parseFloat(cSwingEl.value);
      syncCounter();
      drawQuadStage1();
    });
    document.getElementById('btn-q1-c-para')?.addEventListener('click', () => {
      animateVal(() => quad1State.counterSwing, (v) => (quad1State.counterSwing = v), 0, 520, () => {
        syncCounter();
        drawQuadStage1();
      });
    });
    document.getElementById('btn-q1-c-trap')?.addEventListener('click', () => {
      animateVal(() => quad1State.counterSwing, (v) => (quad1State.counterSwing = v), 100, 520, () => {
        syncCounter();
        drawQuadStage1();
      });
    });

    const canvas = document.getElementById('canvas-quad1');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        if (quad1State.mode !== 'morph') return;
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x: ax, y: ay, scale } = quad1State.lastOriginA;
        const dx = ax + quad1State.sideB * Math.cos(quad1State.angDeg * DEG) * scale;
        const dy = ay - quad1State.sideB * Math.sin(quad1State.angDeg * DEG) * scale;
        if (Math.hypot(x - dx, y - dy) <= 36) {
          quad1State.draggingD = true;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!quad1State.draggingD) return;
        const r = canvas.getBoundingClientRect();
        const { x: ax, y: ay, scale } = quad1State.lastOriginA;
        const wx = (e.clientX - r.left - ax) / (scale || 1);
        const wy = (ay - (e.clientY - r.top)) / (scale || 1);
        let len = Math.max(3.4, Math.min(7.6, Math.hypot(wx, Math.max(1.2, wy))));
        let deg = Math.atan2(Math.max(1.2, wy), wx) * RAD;
        deg = Math.max(46, Math.min(134, deg));
        if (Math.abs(deg - 90) <= 2.8) deg = 90;
        if (Math.abs(len - 6.0) <= 0.22) len = 6.0;
        quad1State.sideB = len;
        quad1State.angDeg = deg;
        syncMorphUI();
        markQuadMilestone('quad1_exp');
        drawQuadStage1();
      });

      const stop = () => (quad1State.draggingD = false);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // QUAD STAGE 2: 中点四边形（瓦里尼翁平行四边形）万能不变量实验室
  // =========================================================================
  const quad2State = {
    // 4 normalized vertices in [0..10, 0..7]
    pts: [
      { x: 2.0, y: 5.8 }, // A
      { x: 1.2, y: 1.6 }, // B
      { x: 8.6, y: 1.2 }, // C
      { x: 7.4, y: 6.2 }  // D
    ],
    showDiags: true,
    draggingIdx: -1,
    lastMap: { x0: 30, y0: 290, scale: 34 }
  };

  function drawQuadStage2() {
    const canvas = document.getElementById('canvas-quad2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const scale = Math.min((width - 54) / 10, (height - 44) / 7.4, 38);
    const x0 = (width - 10 * scale) / 2;
    const y0 = height - (height - 7.2 * scale) / 2;
    quad2State.lastMap = { x0, y0, scale };
    const toScr = (p) => ({ x: x0 + p.x * scale, y: y0 - p.y * scale });

    const [A, B, C, D] = quad2State.pts;
    const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
    const E = mid(A, B), F = mid(B, C), G = mid(C, D), H = mid(D, A);

    const [As, Bs, Cs, Ds] = [A, B, C, D].map(toScr);
    const [Es, Fs, Gs, Hs] = [E, F, G, H].map(toScr);
    const centerS = { x: (As.x + Bs.x + Cs.x + Ds.x) / 4, y: (As.y + Bs.y + Cs.y + Ds.y) / 4 };

    const ac = Math.hypot(C.x - A.x, C.y - A.y);
    const bd = Math.hypot(D.x - B.x, D.y - B.y);
    const dot = Math.abs((C.x - A.x) * (D.x - B.x) + (C.y - A.y) * (D.y - B.y));
    const diagAng = Math.acos(Math.min(1, dot / ((ac * bd) || 1))) * RAD;

    const eqDiags = Math.abs(ac - bd) <= 0.14;
    const perpDiags = Math.abs(diagAng - 90) <= 1.5;
    const midShape =
      eqDiags && perpDiags
        ? '正方形（AC=BD 且 AC⊥BD！）'
        : eqDiags
        ? '菱形（原对角线 AC = BD！）'
        : perpDiags
        ? '矩形（原对角线 AC ⊥ BD！）'
        : '平行四边形（恒成立！）';

    const midCol = eqDiags && perpDiags ? colors.emerald : eqDiags ? colors.amber : perpDiags ? colors.blue : colors.teal;

    // Outer quadrilateral ABCD
    drawPolygonFill(ctx, [As, Bs, Cs, Ds], colors.muted, 0.08);
    drawSegment(ctx, As, Bs, colors.fg, 2.3);
    drawSegment(ctx, Bs, Cs, colors.fg, 2.3);
    drawSegment(ctx, Cs, Ds, colors.fg, 2.3);
    drawSegment(ctx, Ds, As, colors.fg, 2.3);

    // Outer diagonals AC & BD
    if (quad2State.showDiags) {
      drawSegment(ctx, As, Cs, colors.coral, 2.0, [5, 4]);
      drawSegment(ctx, Bs, Ds, colors.blue, 2.0, [5, 4]);
    }

    // Inner midpoint quadrilateral EFGH
    drawPolygonFill(ctx, [Es, Fs, Gs, Hs], midCol, 0.22);
    drawSegment(ctx, Es, Fs, colors.coral, 2.8);
    drawSegment(ctx, Gs, Hs, colors.coral, 2.8);
    drawSegment(ctx, Fs, Gs, colors.blue, 2.8);
    drawSegment(ctx, Hs, Es, colors.blue, 2.8);

    if (perpDiags) {
      drawRightAngleMark(ctx, Es, Fs, Hs, 10, colors.blue);
    }

    const labels = ['A(拖)', 'B(拖)', 'C(拖)', 'D(拖)'];
    [As, Bs, Cs, Ds].forEach((pt, idx) => {
      drawPoint(ctx, pt.x, pt.y, labels[idx], colors.fg, { draggable: true, radius: 6, ...outwardOffset(pt, centerS, 19) });
    });

    drawPoint(ctx, Es.x, Es.y, 'E', midCol, { radius: 4, ox: -13, oy: 0 });
    drawPoint(ctx, Fs.x, Fs.y, 'F', midCol, { radius: 4, oy: 14 });
    drawPoint(ctx, Gs.x, Gs.y, 'G', midCol, { radius: 4, ox: 13, oy: 0 });
    drawPoint(ctx, Hs.x, Hs.y, 'H', midCol, { radius: 4, oy: -13 });

    const areaOuter = polygonArea([A, B, C, D]);
    const areaInner = polygonArea([E, F, G, H]);
    const ratio = areaOuter > 0.01 ? areaInner / areaOuter : 0.5;

    setInvariants('quad2-invariants', [
      { label: '中点四边形身份', val: midShape, highlight: eqDiags || perpDiags },
      { label: '面积比 S_内 / S_外', val: `${ratio.toFixed(2)} (恒为 ½!)`, highlight: true },
      { label: '中位线 EF = ½AC', val: `${(ac / 2).toFixed(2)} (AC=${ac.toFixed(1)})` },
      { label: '中位线 EH = ½BD', val: `${(bd / 2).toFixed(2)} (∠=${diagAng.toFixed(0)}°)` }
    ]);

    setSnapBadge(
      'quad2-snap-badge',
      eqDiags || perpDiags,
      eqDiags && perpDiags
        ? '👑 原对角线既相等又垂直 ⇒ 中点四边形升级为【正方形】！'
        : eqDiags
        ? '💎 原对角线相等 (AC = BD) ⇒ 中点四边形四边相等，升级为【菱形】！'
        : perpDiags
        ? '📐 原对角线垂直 (AC ⊥ BD) ⇒ 中点四边形邻边垂直，升级为【矩形】！'
        : '👆 随便拖动 A/B/C/D 四个顶点：面积比恒为 0.50，中点四边形永远是平行四边形！'
    );

    const box = document.getElementById('quad2-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${midCol}">🔗 中点四边形的“基因密码”只看原四边形的【两条对角线 AC、BD】！</strong><br>
      由三角形中位线定理：<code>EF ∥ HG ∥ AC</code> 且 <code>EF = HG = ½AC</code>，<code>FG ∥ EH ∥ BD</code> 且 <code>FG = EH = ½BD</code>。<br>
      📌 <strong>口诀（上海填空必杀）</strong>：原对角线<strong>相等 ⇒ 菱形</strong>（如矩形、等腰梯形的中点四边形都是菱形！）；原对角线<strong>垂直 ⇒ 矩形</strong>（如菱形的中点四边形是矩形！）；<strong>既等又垂 ⇒ 正方形</strong>！`;
    }
  }

  function initQuadStage2() {
    const presets = {
      any: [{ x: 2.0, y: 5.8 }, { x: 1.2, y: 1.6 }, { x: 8.6, y: 1.2 }, { x: 7.4, y: 6.2 }],
      eq: [{ x: 2.6, y: 5.8 }, { x: 1.4, y: 1.4 }, { x: 8.6, y: 1.4 }, { x: 7.4, y: 5.8 }], // 等腰梯形 AC = BD => 菱形!
      perp: [{ x: 5.0, y: 6.6 }, { x: 1.6, y: 3.4 }, { x: 5.0, y: 1.0 }, { x: 8.4, y: 3.4 }], // 筝形/菱形 AC ⊥ BD => 矩形!
      both: [{ x: 5.0, y: 6.4 }, { x: 2.2, y: 3.6 }, { x: 5.0, y: 0.8 }, { x: 7.8, y: 3.6 }]  // 正方形 AC=BD & AC⊥BD => 正方形!
    };

    document.querySelectorAll('.quad2-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-q2p');
        document.querySelectorAll('.quad2-preset-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        const target = presets[key] || presets.any;
        const start = quad2State.pts.map((p) => ({ ...p }));
        animateVal(() => 0, (t) => {
          quad2State.pts = start.map((p, i) => ({
            x: p.x + (target[i].x - p.x) * t,
            y: p.y + (target[i].y - p.y) * t
          }));
        }, 1, 460, drawQuadStage2);
        markQuadMilestone('quad2_exp');
      });
    });

    const btnDiag = document.getElementById('btn-q2-diags');
    btnDiag?.addEventListener('click', () => {
      quad2State.showDiags = !quad2State.showDiags;
      btnDiag.classList.toggle('is-active', quad2State.showDiags);
      drawQuadStage2();
    });

    document.getElementById('btn-q2-reset')?.addEventListener('click', () => {
      quad2State.pts = presets.any.map((p) => ({ ...p }));
      drawQuadStage2();
    });

    const canvas = document.getElementById('canvas-quad2');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x0, y0, scale } = quad2State.lastMap;
        let best = -1, bestD = 34;
        quad2State.pts.forEach((p, idx) => {
          const d = Math.hypot(x - (x0 + p.x * scale), y - (y0 - p.y * scale));
          if (d < bestD) { bestD = d; best = idx; }
        });
        if (best >= 0) {
          quad2State.draggingIdx = best;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (quad2State.draggingIdx < 0) return;
        const r = canvas.getBoundingClientRect();
        const { x0, y0, scale } = quad2State.lastMap;
        const wx = Math.max(0.5, Math.min(9.5, (e.clientX - r.left - x0) / (scale || 1)));
        const wy = Math.max(0.5, Math.min(6.8, (y0 - (e.clientY - r.top)) / (scale || 1)));
        quad2State.pts[quad2State.draggingIdx] = { x: wx, y: wy };
        markQuadMilestone('quad2_exp');
        drawQuadStage2();
      });

      const stop = () => (quad2State.draggingIdx = -1);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // QUAD STAGE 3: 矩形对角折纸 0%–100% + 勾股方程 & 正方形 45° 半角旋转拼接
  // =========================================================================
  const quad3State = {
    mode: 'fold', // 'fold' | 'halfangle'
    // Fold mode: Rectangle AB = 4.0, BC = rectLen (6.0..10.0, snap at 8.0 => BE=3, AE=CE=5 exact 3-4-5!)
    rectLen: 8.0,
    foldPct: 100, // 0..100%
    // Half-angle mode: Square side a = 6.0, E on BC at beLen (0.9..5.1), ∠EAF = 45° -> F on CD
    beLen: 2.0,
    rotPct: 100, // 0..100% rotate △ADF 90° onto △ABG!
    draggingE: false,
    lastSqBox: { x0: 110, y0: 40, sidePx: 180 }
  };

  function drawQuadStage3() {
    const canvas = document.getElementById('canvas-quad3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (quad3State.mode === 'fold') drawQuad3Fold(ctx, width, height, colors);
    else drawQuad3HalfAngle(ctx, width, height, colors);
  }

  function drawQuad3Fold(ctx, width, height, colors) {
    const H = 4.0;
    const W = quad3State.rectLen;
    // Fold C onto A: BE = x => H^2 + x^2 = (W - x)^2 => x = (W^2 - H^2) / (2W)
    const xBE = (W * W - H * H) / (2 * W);
    const aeLen = W - xBE; // = CE = AF!
    // Crease EF: E(xBE, 0) on BC (bottom), F(W - xBE, H) on AD (top)
    // Wait: let A = (0, H) top-left, B = (0, 0) bottom-left, C = (W, 0) bottom-right, D = (W, H) top-right!
    // Check: distance(A(0,H), E(xBE, 0)) = sqrt(xBE^2 + H^2) = aeLen; distance(C(W,0), E(xBE,0)) = W - xBE = aeLen!
    // And F(W - xBE, H) on AD: distance(A(0,H), F) = W - xBE = aeLen; distance(C(W,0), F) = sqrt(xBE^2 + H^2) = aeLen!
    // Thus AECF is ALWAYS a rhombus of side aeLen, and EF is the perpendicular bisector of AC!
    const scale = Math.min((width - 72) / (W + 1.8), (height - 76) / (H + 2.4), 34);
    const x0 = (width - W * scale) / 2;
    const yBot = height * 0.72;
    const toScr = (wx, wy) => ({ x: x0 + wx * scale, y: yBot - wy * scale });

    const A = toScr(0, H);
    const B = toScr(0, 0);
    const C = toScr(W, 0);
    const D = toScr(W, H);
    const E = toScr(xBE, 0);
    const F = toScr(W - xBE, H);

    // Reflect any world point across line EF (which passes through midpoint M(W/2, H/2) with unit normal along AC = (W, -H))
    const acLen = Math.hypot(W, H);
    const nx = W / acLen, ny = -H / acLen; // unit vector along A -> C
    const reflectPt = (p) => {
      const dx = p.x - W / 2, dy = p.y - H / 2;
      const proj = dx * nx + dy * ny;
      return { x: p.x - 2 * proj * nx, y: p.y - 2 * proj * ny };
    };

    const DprimeW = reflectPt({ x: W, y: H });
    const f = quad3State.foldPct / 100;
    const lerpW = (p1, p2) => ({ x: p1.x + (p2.x - p1.x) * f, y: p1.y + (p2.y - p1.y) * f });

    const C_anim = toScr(lerpW({ x: W, y: 0 }, { x: 0, y: H }).x, lerpW({ x: W, y: 0 }, { x: 0, y: H }).y);
    const D_anim = toScr(lerpW({ x: W, y: H }, DprimeW).x, lerpW({ x: W, y: H }, DprimeW).y);

    const isDone = quad3State.foldPct >= 98;
    const isClassic345 = Math.abs(W - 8.0) <= 0.05;

    // Original ghost right flap E-C-D-F
    drawPolygonFill(ctx, [E, C, D, F], colors.muted, 0.07);
    drawSegment(ctx, E, C, colors.muted, 1.8, [4, 4]);
    drawSegment(ctx, C, D, colors.muted, 1.8, [4, 4]);
    drawSegment(ctx, D, F, colors.muted, 1.8, [4, 4]);

    // Fixed left portion A-B-E-F + Golden Rt△ABE
    drawPolygonFill(ctx, [A, B, E], colors.emerald, 0.22);
    drawSegment(ctx, A, B, colors.emerald, 3.0);
    drawSegment(ctx, B, E, colors.amber, 3.0);
    drawSegment(ctx, A, F, colors.blue, 2.8);

    // Animated folded paper flap E - C_anim - D_anim - F
    drawPolygonFill(ctx, [E, C_anim, D_anim, F], colors.blue, 0.20);
    drawSegment(ctx, E, C_anim, isDone ? colors.emerald : colors.blue, 2.8);
    drawSegment(ctx, C_anim, D_anim, colors.blue, 2.2);
    drawSegment(ctx, D_anim, F, colors.blue, 2.2);

    // Crease EF
    drawSegment(ctx, E, F, colors.coral, 3.0, [6, 3]);
    drawRightAngleMark(ctx, B, A, E, 10, colors.emerald);

    drawPoint(ctx, A.x, A.y, isDone ? 'A (与C重合!)' : 'A', colors.emerald, { ox: -14, oy: -14 });
    drawPoint(ctx, B.x, B.y, 'B(90°)', colors.fg, { ox: -16, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C(原角)', colors.muted, { ox: 18, oy: 14, radius: 4 });
    drawPoint(ctx, D.x, D.y, 'D', colors.muted, { ox: 14, oy: -12, radius: 4 });
    drawPoint(ctx, E.x, E.y, `E(BE=${xBE.toFixed(2)})`, colors.amber, { oy: 18 });
    drawPoint(ctx, F.x, F.y, 'F(折痕)', colors.coral, { oy: -15 });
    if (f > 0.05 && f < 0.98) {
      drawPoint(ctx, C_anim.x, C_anim.y, 'C折纸中', colors.blue, { radius: 4.5, oy: -14 });
    }

    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.emerald;
    ctx.fillText('AB=4', A.x - 24, (A.y + B.y) / 2);
    ctx.fillStyle = colors.amber;
    ctx.fillText(`x=${xBE.toFixed(2)}`, (B.x + E.x) / 2, B.y - 9);
    ctx.fillStyle = colors.blue;
    ctx.fillText(`AE=CE=${aeLen.toFixed(2)}`, (A.x + E.x) / 2 + 16, (A.y + E.y) / 2 - 6);
    ctx.restore();

    setInvariants('quad3-invariants', [
      { label: '宽 AB（固定）', val: '4.00' },
      { label: '设 BE = x', val: xBE.toFixed(2), highlight: isClassic345 },
      { label: '折痕等腰 AE=CE', val: `${aeLen.toFixed(2)} (=BC-x)`, highlight: isDone },
      { label: '隐藏菱形 AECF', val: `四边 = ${aeLen.toFixed(2)}`, highlight: isDone }
    ]);

    setSnapBadge(
      'quad3-snap-badge',
      isDone || isClassic345,
      isDone && isClassic345
        ? '🧲 经典 3-4-5 满折态：AB=4, BE=3, AE=CE=5，且四边形 AECF 恰为边长 5 的菱形！'
        : isDone
        ? `✨ 100% 折合到位：Rt△ABE 列勾股 4² + x² = (${W.toFixed(1)} - x)² ⇒ x = ${xBE.toFixed(2)}！`
        : '🪞 拖动“纸片翻折进度”滑块至 100%，亲手把点 C 折到与点 A 完全重合！'
    );

    const box = document.getElementById('quad3-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.emerald}">📄 矩形折纸必杀三板斧（设 x 列勾股方程 + 隐藏菱形）：</strong><br>
      1. <strong>折出等腰</strong>：折痕对称得 <code>AE = CE = ${W.toFixed(1)} - x</code>；<br>
      2. <strong>钻进直角△列方程</strong>：在 <code>Rt△ABE</code> 中 <strong><code>4² + x² = (${W.toFixed(1)} - x)²</code></strong>，<code>x²</code> 自动消元秒解 <code>x = ${xBE.toFixed(2)}</code>；<br>
      3. <strong>顺带出菱形</strong>：因为 <code>AF ∥ EC</code> 且 <code>AF = EC = AE = ${aeLen.toFixed(2)}</code> ⇒ 四边形 <code>AECF</code> 必为<strong>菱形</strong>！`;
    }
  }

  function drawQuad3HalfAngle(ctx, width, height, colors) {
    const a = 6.0;
    const be = quad3State.beLen;
    // Square A(0,0) top-left, B(0,a) bottom-left, C(a,a) bottom-right, D(a,0) top-right (screen y downward!)
    // Angle BAE = atan(be / a); since ∠EAF = 45°, ∠DAF = 45° - ∠BAE => df = a * tan(45° - atan(be/a)) = a * (a - be) / (a + be)!
    const df = (a * (a - be)) / (a + be);
    const ef = be + df; // exact invariant!
    const perimCEF = (a - be) + (a - df) + ef; // ALWAYS 2a = 12.00!

    const sidePx = Math.min(width * 0.44, height * 0.68, 195);
    const x0 = Math.max(width * 0.36, 128);
    const y0 = (height - sidePx) / 2 - 4;
    quad3State.lastSqBox = { x0, y0, sidePx };
    const toScr = (wx, wy) => ({ x: x0 + (wx / a) * sidePx, y: y0 + (wy / a) * sidePx });

    const A = toScr(0, 0);
    const B = toScr(0, a);
    const C = toScr(a, a);
    const D = toScr(a, 0);
    const E = toScr(be, a);
    const F = toScr(a, df);

    // Rotate △ADF around A by +90° (clockwise in screen coords: (x,y)->(-y,x) puts D(a,0)->(0,a)=B and F(a,df)->(-df,a)=G!)
    const rotRad = (quad3State.rotPct / 100) * (Math.PI / 2);
    const cR = Math.cos(rotRad), sR = Math.sin(rotRad);
    const rotW = (p) => ({ x: p.x * cR - p.y * sR, y: p.x * sR + p.y * cR });

    const Drot = toScr(rotW({ x: a, y: 0 }).x, rotW({ x: a, y: 0 }).y);
    const Frot = toScr(rotW({ x: a, y: df }).x, rotW({ x: a, y: df }).y);

    const isDone = quad3State.rotPct >= 98;

    // Square ABCD
    drawPolygonFill(ctx, [A, B, C, D], colors.muted, 0.07);
    drawSegment(ctx, A, B, colors.fg, 2.5);
    drawSegment(ctx, B, C, colors.fg, 2.5);
    drawSegment(ctx, C, D, colors.fg, 2.5);
    drawSegment(ctx, D, A, colors.fg, 2.5);

    // Highlight △CEF
    drawPolygonFill(ctx, [C, E, F], colors.amber, 0.14);

    // Original △ADF
    drawPolygonFill(ctx, [A, D, F], colors.coral, 0.18);
    drawSegment(ctx, A, E, colors.blue, 2.6);
    drawSegment(ctx, A, F, colors.coral, 2.6);
    drawSegment(ctx, E, F, isDone ? colors.emerald : colors.amber, 3.0);

    drawAngleArc(ctx, A, E, F, 28, colors.emerald, '45°');

    // Rotating ghost △AD'F' -> lands on △ABG!
    if (quad3State.rotPct > 1) {
      drawPolygonFill(ctx, [A, Drot, Frot], colors.emerald, isDone ? 0.28 : 0.20);
      drawSegment(ctx, A, Drot, colors.emerald, 2.4, isDone ? [] : [5, 3]);
      drawSegment(ctx, Drot, Frot, colors.emerald, 2.8, isDone ? [] : [5, 3]);
      drawSegment(ctx, A, Frot, colors.emerald, 2.4, isDone ? [] : [5, 3]);
      drawPoint(ctx, Frot.x, Frot.y, isDone ? `G(BG=DF=${df.toFixed(2)})` : '旋转中...', colors.emerald, {
        radius: 5.5,
        oy: 18
      });
    }

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { ox: -14, oy: -12 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { ox: -14, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { ox: 14, oy: 14 });
    drawPoint(ctx, D.x, D.y, 'D', colors.fg, { ox: 14, oy: -12 });
    drawPoint(ctx, E.x, E.y, 'E(👆拖)', colors.blue, { draggable: true, radius: 6.5, oy: 18 });
    drawPoint(ctx, F.x, F.y, 'F', colors.coral, { ox: 16, oy: 0 });

    setInvariants('quad3-invariants', [
      { label: 'BE + DF', val: `${be.toFixed(2)} + ${df.toFixed(2)} = ${ef.toFixed(2)}` },
      { label: '斜边 EF 长度', val: `${ef.toFixed(2)} (= BE+DF!)`, highlight: true },
      { label: '△CEF 周长不变量', val: `${perimCEF.toFixed(2)} (= 2a 恒定!)`, highlight: true },
      { label: '夹角 ∠EAF', val: '45.0° (严格锁定)' }
    ]);

    setSnapBadge(
      'quad3-snap-badge',
      isDone,
      isDone
        ? '🧲 已磁吸 90° 拼合：△ADF 旋至 △ABG ⇒ ∠EAG = 45° = ∠EAF ⇒ △AEG ≌ △AEF (SAS) ⇒ EF = BE + DF！'
        : '🔄 拖动“旋转拼合”滑块至 100%，亲手把 △ADF 绕 A 顺时针旋 90° 拼到 △ABG！'
    );

    const box = document.getElementById('quad3-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.emerald}">✂️ 正方形 45° 半角模型（上海中考 23/25 题必杀旋转辅助线）：</strong><br>
      拖动底边上的点 <code>E</code>（保持 <code>∠EAF = 45°</code> 不变），把 <code>△ADF</code> 绕点 <code>A</code> 旋 <code>90°</code> 拼到 <code>△ABG</code>，两小角拼出 <strong><code>∠EAG = 45°</code></strong>，立刻 <code>SAS</code> 证出 <strong><code>EF = BE + DF</code></strong>，顺带秒杀 <strong><code>C_△CEF = 2a = 12</code></strong>（永远不随 E 移动改变）！`;
    }
  }

  function initQuadStage3() {
    document.querySelectorAll('.quad3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        quad3State.mode = btn.getAttribute('data-q3');
        document.querySelectorAll('.quad3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('quad3-pane-fold')?.classList.toggle('hidden', quad3State.mode !== 'fold');
        document.getElementById('quad3-pane-half')?.classList.toggle('hidden', quad3State.mode !== 'halfangle');
        markQuadMilestone('quad3_exp');
        drawQuadStage3();
      });
    });

    const fEl = document.getElementById('quad3-fold');
    const fVal = document.getElementById('quad3-fold-val');
    const syncFold = () => {
      if (fEl) fEl.value = Math.round(quad3State.foldPct);
      if (fVal) fVal.textContent = `${Math.round(quad3State.foldPct)}%`;
    };
    fEl?.addEventListener('input', () => {
      let v = parseFloat(fEl.value);
      if (v >= 97) v = 100;
      quad3State.foldPct = v;
      syncFold();
      markQuadMilestone('quad3_exp');
      drawQuadStage3();
    });
    document.getElementById('btn-q3-fold-play')?.addEventListener('click', () => {
      const target = quad3State.foldPct >= 98 ? 0 : 100;
      animateVal(() => quad3State.foldPct, (v) => (quad3State.foldPct = v), target, 720, () => {
        syncFold();
        drawQuadStage3();
      });
      markQuadMilestone('quad3_exp');
    });

    const lenEl = document.getElementById('quad3-len');
    const lenVal = document.getElementById('quad3-len-val');
    const syncLen = () => {
      if (lenEl) lenEl.value = quad3State.rectLen.toFixed(1);
      if (lenVal) lenVal.textContent = Math.abs(quad3State.rectLen - 8.0) <= 0.05 ? '8.0 (3-4-5 磁吸!)' : quad3State.rectLen.toFixed(1);
    };
    lenEl?.addEventListener('input', () => {
      let v = parseFloat(lenEl.value);
      if (Math.abs(v - 8.0) <= 0.22) v = 8.0;
      quad3State.rectLen = v;
      syncLen();
      drawQuadStage3();
    });

    document.getElementById('btn-q3-fold-reset')?.addEventListener('click', () => {
      quad3State.rectLen = 8.0;
      quad3State.foldPct = 100;
      syncLen();
      syncFold();
      drawQuadStage3();
    });

    const rotEl = document.getElementById('quad3-rot');
    const rotVal = document.getElementById('quad3-rot-val');
    const syncRot = () => {
      if (rotEl) rotEl.value = Math.round(quad3State.rotPct);
      if (rotVal) rotVal.textContent = `${Math.round(quad3State.rotPct)}%`;
    };
    rotEl?.addEventListener('input', () => {
      let v = parseFloat(rotEl.value);
      if (v >= 97) v = 100;
      quad3State.rotPct = v;
      syncRot();
      markQuadMilestone('quad3_exp');
      drawQuadStage3();
    });

    document.getElementById('btn-q3-rot-play')?.addEventListener('click', () => {
      const target = quad3State.rotPct >= 98 ? 0 : 100;
      animateVal(() => quad3State.rotPct, (v) => (quad3State.rotPct = v), target, 720, () => {
        syncRot();
        drawQuadStage3();
      });
      markQuadMilestone('quad3_exp');
    });

    const beEl = document.getElementById('quad3-be');
    const beVal = document.getElementById('quad3-be-val');
    const syncBe = () => {
      if (beEl) beEl.value = quad3State.beLen.toFixed(1);
      if (beVal) beVal.textContent = `BE = ${quad3State.beLen.toFixed(1)}`;
    };
    beEl?.addEventListener('input', () => {
      quad3State.beLen = parseFloat(beEl.value);
      syncBe();
      markQuadMilestone('quad3_exp');
      drawQuadStage3();
    });

    document.getElementById('btn-q3-half-reset')?.addEventListener('click', () => {
      quad3State.beLen = 2.0;
      quad3State.rotPct = 100;
      syncBe();
      syncRot();
      drawQuadStage3();
    });

    const canvas = document.getElementById('canvas-quad3');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        if (quad3State.mode !== 'halfangle') return;
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x0, y0, sidePx } = quad3State.lastSqBox;
        const ex = x0 + (quad3State.beLen / 6.0) * sidePx;
        const ey = y0 + sidePx;
        if (Math.hypot(x - ex, y - ey) <= 34) {
          quad3State.draggingE = true;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!quad3State.draggingE) return;
        const r = canvas.getBoundingClientRect();
        const { x0, sidePx } = quad3State.lastSqBox;
        let v = ((e.clientX - r.left - x0) / (sidePx || 1)) * 6.0;
        v = Math.max(0.8, Math.min(5.2, v));
        quad3State.beLen = v;
        syncBe();
        markQuadMilestone('quad3_exp');
        drawQuadStage3();
      });

      const stop = () => (quad3State.draggingE = false);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // QUAD STAGE 4: 四边形破题诊所（5 道上海中考高频母题 · 3 级脚手架）
  // =========================================================================
  const quadClinicProblems = [
    {
      tag: '第 1 关 · 平行四边形判定反例坑',
      title: '火眼金睛：哪组条件【不能】判定四边形 ABCD 是平行四边形？',
      stem: '在四边形 ABCD 中，下列条件组合中，【无法】保证它是平行四边形（存在反例）的是哪一项？',
      l1: '关键条件：逐一检查 4 个选项是否满足五大判定定理（注意“一组平行+另一组相等”！）。',
      l2: '联想模型：第一关反例探索器——用圆规在平行线上摆出等腰梯形！',
      hintText: '反例图形：等腰梯形完美满足 AD ∥ BC 且 AB = CD，但 AB 与 CD 不平行！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 155" class="w-full max-w-[360px] mx-auto select-none">
          <line x1="108" y1="36" x2="232" y2="36" stroke="${c.blue}" stroke-width="2.6"/>
          <line x1="68" y1="122" x2="272" y2="122" stroke="${c.blue}" stroke-width="2.6"/>
          <line x1="108" y1="36" x2="68" y2="122" stroke="${c.coral}" stroke-width="2.6"/>
          <line x1="232" y1="36" x2="272" y2="122" stroke="${c.coral}" stroke-width="2.6"/>
          ${h ? `<line x1="232" y1="36" x2="192" y2="122" stroke="${c.emerald}" stroke-width="2.2" stroke-dasharray="5 3"/>
                 <text x="118" y="88" font-size="12" font-weight="700" fill="${c.coral}">反例：等腰梯形！</text>` : ''}
          <text x="96" y="28" font-size="12" font-weight="600" fill="${c.fg}">A</text>
          <text x="236" y="28" font-size="12" font-weight="600" fill="${c.fg}">D</text>
          <text x="52" y="132" font-size="12" font-weight="600" fill="${c.fg}">B</text>
          <text x="276" y="132" font-size="12" font-weight="600" fill="${c.fg}">C</text>
        </svg>`,
      options: [
        'AB ∥ CD 且 AB = CD',
        'AB = CD 且 AD = BC',
        'AD ∥ BC 且 AB = CD（可能摆出等腰梯形反例！）',
        '对角线 AC 与 BD 互相平分'
      ],
      correct: 2,
      explain: '必须是“同一组对边平行且相等”！AD ∥ BC 搭配另一组边 AB = CD 可以轻松画出等腰梯形反例！'
    },
    {
      tag: '第 2 关 · 中点四边形高频填空',
      title: '顺次连接【等腰梯形】四边中点，得到什么特殊四边形？',
      stem: '已知等腰梯形 ABCD 的对角线 AC 与 BD 相等（但不一定垂直）。顺次连接四边中点 E、F、G、H，所得中点四边形 EFGH 一定是？',
      l1: '关键条件：原四边形（等腰梯形）的两条对角线 AC = BD，且不垂直。',
      l2: '联想模型：中点四边形基因密码——边长等于原对角线的一半（EF = HG = ½AC，FG = EH = ½BD）！',
      hintText: '∵ AC = BD ⇒ EF = FG = GH = HE（四边全相等）⇒ 必为菱形！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 155" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="108,30 62,126 278,126 232,30" fill="none" stroke="${c.fg}" stroke-width="2.2"/>
          <polygon points="85,78 170,126 255,78 170,30" fill="${c.amber}" fill-opacity="0.2" stroke="${c.amber}" stroke-width="2.6"/>
          ${h ? `<line x1="108" y1="30" x2="278" y2="126" stroke="${c.coral}" stroke-width="1.9" stroke-dasharray="5 3"/>
                 <line x1="62" y1="126" x2="232" y2="30" stroke="${c.blue}" stroke-width="1.9" stroke-dasharray="5 3"/>
                 <text x="132" y="84" font-size="12" font-weight="700" fill="${c.amber}">AC=BD ⇒ 菱形</text>` : ''}
          <text x="72" y="80" font-size="12" font-weight="600" fill="${c.amber}">E</text>
          <text x="166" y="142" font-size="12" font-weight="600" fill="${c.amber}">F</text>
          <text x="262" y="80" font-size="12" font-weight="600" fill="${c.amber}">G</text>
          <text x="166" y="22" font-size="12" font-weight="600" fill="${c.amber}">H</text>
        </svg>`,
      options: ['矩形', '菱形（原对角线 AC = BD ⇒ 中位线四边全等）', '正方形', '等腰梯形'],
      correct: 1,
      explain: '牢记口诀：原对角线相等 ⇒ 菱形；原对角线垂直 ⇒ 矩形！矩形与等腰梯形的对角线都相等，所以它们的中点四边形都是菱形！'
    },
    {
      tag: '第 3 关 · 菱形对角线面积与垂高',
      title: '已知菱形两对角线 6 和 8：秒算边长、面积与高！',
      stem: '菱形 ABCD 的两条对角线长分别为 AC = 6，BD = 8。请问该菱形的面积 S 和一边上的高 h 分别是多少？',
      l1: '关键条件：菱形对角线互相垂直平分 ⇒ 半对角线分别为 3 和 4。',
      l2: '联想模型：3-4-5 勾股出边长 5，再用面积等积法 S = ½·AC·BD = 边长 × 高！',
      hintText: 'S = ½ × 6 × 8 = 24；边长 = √(3²+4²) = 5；由 5 × h = 24 得 h = 4.8！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 155" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="170,22 72,78 170,134 268,78" fill="${c.blue}" fill-opacity="0.14" stroke="${c.fg}" stroke-width="2.4"/>
          <line x1="170" y1="22" x2="170" y2="134" stroke="${c.coral}" stroke-width="2" stroke-dasharray="4 3"/>
          <line x1="72" y1="78" x2="268" y2="78" stroke="${c.blue}" stroke-width="2" stroke-dasharray="4 3"/>
          ${h ? `<text x="176" y="54" font-size="12" font-weight="700" fill="${c.coral}">半=3</text>
                 <text x="206" y="72" font-size="12" font-weight="700" fill="${c.blue}">半=4</text>
                 <text x="218" y="42" font-size="12" font-weight="700" fill="${c.emerald}">边=5</text>` : ''}
          <text x="166" y="15" font-size="12" font-weight="600" fill="${c.fg}">A</text>
          <text x="56" y="82" font-size="12" font-weight="600" fill="${c.fg}">B</text>
          <text x="166" y="149" font-size="12" font-weight="600" fill="${c.fg}">C</text>
          <text x="275" y="82" font-size="12" font-weight="600" fill="${c.fg}">D</text>
        </svg>`,
      options: ['S = 48，h = 9.6', 'S = 24，h = 4.8（面积 ½×6×8=24，边长 5，等积法 h=24/5=4.8）', 'S = 24，h = 4', 'S = 20，h = 4'],
      correct: 1,
      explain: '菱形必考等积法！S = ½×6×8 = 24；半对角线 3、4 构成 3-4-5 直角△得边长 = 5；由 S = 底×高 ⇒ 5h = 24 ⇒ h = 4.8！'
    },
    {
      tag: '第 4 关 · 矩形对角折纸勾股方程',
      title: '把矩形的角 C 折到角 A：求 BE 与隐藏菱形边长！',
      stem: '矩形 ABCD 中，AB = 4，BC = 8。沿折痕 EF 将纸片折叠，使点 C 与点 A 重合（E 在 BC 上）。求 BE 的长！',
      l1: '关键条件：AB = 4，BC = 8，折叠使 C 与 A 重合 ⇒ AE = CE！',
      l2: '联想模型：设 BE = x，则 AE = CE = 8 - x，钻进 Rt△ABE 列勾股方程！',
      hintText: '在 Rt△ABE 中：4² + x² = (8 - x)² ⇒ 16 = 64 - 16x ⇒ x = 3（经典 3-4-5）！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 155" class="w-full max-w-[360px] mx-auto select-none">
          <rect x="64" y="34" width="212" height="92" fill="none" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="143" y1="126" x2="197" y2="34" stroke="${c.coral}" stroke-width="2.6" stroke-dasharray="5 3"/>
          ${h ? `<polygon points="64,34 64,126 143,126" fill="${c.emerald}" fill-opacity="0.22"/>
                 <line x1="64" y1="34" x2="143" y2="126" stroke="${c.emerald}" stroke-width="2.6"/>
                 <text x="108" y="84" font-size="12" font-weight="700" fill="${c.emerald}">AE=8-x</text>
                 <text x="94" y="142" font-size="12" font-weight="700" fill="${c.amber}">BE=x</text>` : ''}
          <text x="48" y="36" font-size="12" font-weight="600" fill="${c.fg}">A</text>
          <text x="48" y="130" font-size="12" font-weight="600" fill="${c.fg}">B</text>
          <text x="282" y="130" font-size="12" font-weight="600" fill="${c.fg}">C</text>
          <text x="282" y="36" font-size="12" font-weight="600" fill="${c.fg}">D</text>
          <text x="140" y="142" font-size="12" font-weight="600" fill="${c.coral}">E</text>
        </svg>`,
      options: ['BE = 2', 'BE = 3（由 4² + x² = (8 - x)² 解得 x = 3，AE = CE = 5）', 'BE = 4', 'BE = 3.5'],
      correct: 1,
      explain: '完美 3-4-5 勾股方程！由折叠得 AE = CE = 8 - x，在 Rt△ABE 中 16 + x² = 64 - 16x + x² ⇒ 16x = 48 ⇒ x = 3（AE = 5，且 AECF 为菱形）！'
    },
    {
      tag: '第 5 关 · 正方形 45° 半角模型',
      title: '边长为 6 的正方形含 45° 半角：3 秒口算 △CEF 周长！',
      stem: '正方形 ABCD 的边长为 6，点 E、F 分别在边 BC、CD 上，且 ∠EAF = 45°。求 △CEF 的周长！',
      l1: '关键条件：正方形边长 a = 6，∠EAF = 45°（恰为 90° 内角的一半）。',
      l2: '联想模型：45° 半角旋转拼接——把 △ADF 绕 A 旋 90° 拼到 △ABG，SAS 证出 EF = BE + DF！',
      hintText: '△CEF 周长 = CE + CF + EF = CE + CF + BE + DF = (CE + BE) + (CF + DF) = 6 + 6 = 12！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 160" class="w-full max-w-[360px] mx-auto select-none">
          <rect x="122" y="24" width="116" height="116" fill="none" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="122" y1="24" x2="162" y2="140" stroke="${c.blue}" stroke-width="2.4"/>
          <line x1="122" y1="24" x2="238" y2="82" stroke="${c.coral}" stroke-width="2.4"/>
          <line x1="162" y1="140" x2="238" y2="82" stroke="${c.amber}" stroke-width="2.6"/>
          ${h ? `<polygon points="122,24 122,140 64,140" fill="${c.emerald}" fill-opacity="0.22" stroke="${c.emerald}" stroke-width="2.2" stroke-dasharray="5 3"/>
                 <text x="48" y="152" font-size="12" font-weight="700" fill="${c.emerald}">G(BG=DF)</text>` : ''}
          <text x="108" y="24" font-size="12" font-weight="600" fill="${c.fg}">A</text>
          <text x="108" y="148" font-size="12" font-weight="600" fill="${c.fg}">B</text>
          <text x="244" y="148" font-size="12" font-weight="600" fill="${c.fg}">C</text>
          <text x="244" y="24" font-size="12" font-weight="600" fill="${c.fg}">D</text>
          <text x="158" y="154" font-size="12" font-weight="600" fill="${c.blue}">E</text>
          <text x="244" y="86" font-size="12" font-weight="600" fill="${c.coral}">F</text>
        </svg>`,
      options: ['6√2', '12（半角旋转得 EF = BE + DF ⇒ 周长恒等于 2a = 12）', '10', '18'],
      correct: 1,
      explain: '半角模型黄金不变量：无论 E 在 BC 上怎么滑动，只要 ∠EAF = 45°，就有 EF = BE + DF，故 △CEF 周长恒等于 2 倍正方形边长 = 12！'
    }
  ];

  const quadClinicState = { idx: 0, hintLevel: {}, answers: {} };

  function renderQuadClinic() {
    const mount = document.getElementById('quad-clinic-mount');
    const pillsEl = document.getElementById('quad-clinic-pills');
    const scoreEl = document.getElementById('quad-clinic-score');
    if (!mount) return;

    const colors = getThemeColors();
    const idx = quadClinicState.idx;
    const prob = quadClinicProblems[idx];
    const hLvl = quadClinicState.hintLevel[idx] || 0;
    const showAux = hLvl >= 3;
    const chosen = quadClinicState.answers[idx];
    const solved = chosen !== undefined;

    let okCount = 0;
    quadClinicProblems.forEach((p, i) => {
      if (quadClinicState.answers[i] === p.correct) okCount++;
    });
    if (scoreEl) scoreEl.textContent = `已通关 ${okCount} / ${quadClinicProblems.length}`;

    if (pillsEl) {
      pillsEl.innerHTML = quadClinicProblems
        .map((p, i) => {
          const a = quadClinicState.answers[i];
          const mark = a === undefined ? '' : a === p.correct ? ' ✓' : ' ✗';
          return `<button type="button" class="clinic-pill-btn ${i === idx ? 'is-active' : ''}" data-qqidx="${i}">第 ${i + 1} 关${mark}</button>`;
        })
        .join('');
      pillsEl.querySelectorAll('[data-qqidx]').forEach((b) =>
        b.addEventListener('click', () => {
          quadClinicState.idx = parseInt(b.getAttribute('data-qqidx'), 10);
          renderQuadClinic();
        })
      );
    }

    const optsHtml = prob.options
      .map((opt, oi) => {
        const letter = ['A', 'B', 'C', 'D'][oi];
        let st = '';
        if (solved) {
          if (oi === prob.correct) st = 'data-ans-state="correct"';
          else if (oi === chosen) st = 'data-ans-state="wrong"';
        }
        return `<button type="button" class="clinic-option-btn" data-qopt="${oi}" ${st}><span class="clinic-opt-badge">${letter}</span><span>${opt}</span></button>`;
      })
      .join('');

    mount.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold opacity-75">${prob.tag}</span>
          <div class="scaffold-bar" style="margin:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-qhlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-qhlvl="2">② 联想模型</button>
            <button type="button" id="btn-quad-clinic-hint" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-qhlvl="3">③ 画辅助线</button>
          </div>
        </div>
        <h3 class="text-base font-bold leading-snug">${prob.title}</h3>
        <p class="text-sm leading-relaxed opacity-90">${prob.stem}</p>
        <div class="clinic-diagram-box">
          ${prob.svg(showAux, colors)}
          ${hLvl >= 1 ? `<div class="text-xs mt-2 pt-2 border-t border-[var(--card-border)] opacity-90"><strong>① 条件：</strong>${prob.l1}</div>` : ''}
          ${hLvl >= 2 ? `<div class="text-xs mt-1 opacity-90"><strong>② 模型：</strong>${prob.l2}</div>` : ''}
          ${hLvl >= 3 ? `<div class="text-xs mt-1 font-semibold" style="color:var(--primary)"><strong>③ 辅助线：</strong>${prob.hintText}</div>` : ''}
        </div>
        <div class="grid grid-cols-1 gap-2">${optsHtml}</div>
        ${
          solved
            ? `<div class="clinic-feedback-box" data-ok="${chosen === prob.correct}">
                 <div class="font-bold text-sm mb-1">${chosen === prob.correct ? '🎉 回答正确！八下四边形核心模型稳稳拿捏！' : `💡 避坑复盘：正确答案是 ${['A', 'B', 'C', 'D'][prob.correct]}`}</div>
                 <p class="text-xs leading-relaxed opacity-95">${prob.explain}</p>
               </div>`
            : ''
        }
        <div class="flex items-center justify-between pt-2">
          <button type="button" id="btn-quad-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一关</button>
          <button type="button" id="btn-quad-clinic-next" class="action-chip" ${idx === quadClinicProblems.length - 1 ? 'disabled' : ''}>下一关 →</button>
        </div>
      </div>`;

    mount.querySelectorAll('[data-qhlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-qhlvl'), 10);
        quadClinicState.hintLevel[idx] = quadClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderQuadClinic();
      });
    });

    mount.querySelectorAll('[data-qopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-qopt'), 10);
        quadClinicState.answers[idx] = oi;
        if (oi === prob.correct) markQuadMilestone(`quad_q_${idx}`);
        renderQuadClinic();
      });
    });

    document.getElementById('btn-quad-clinic-prev')?.addEventListener('click', () => {
      if (quadClinicState.idx > 0) {
        quadClinicState.idx--;
        renderQuadClinic();
      }
    });

    document.getElementById('btn-quad-clinic-next')?.addEventListener('click', () => {
      if (quadClinicState.idx < quadClinicProblems.length - 1) {
        quadClinicState.idx++;
        renderQuadClinic();
      }
    });
  }

  // =========================================================================
  // Mount 3 Interactive Van Hiele Proof Scaffolds for Topic 05
  // =========================================================================
  function initQuadProofScaffolds() {
    if (!window.mountGeometryProofScaffold) return;

    window.mountGeometryProofScaffold('quad1-proof-scaffold', {
      level1: '已知 ▱ABCD 中，对角线 AC = BD，求证 ▱ABCD 是矩形。',
      level2: '利用平行四边形对边相等（AB = DC）+ 公共底边 BC + 对角线相等（AC = DB），用 SSS 证出相邻两内角相等！',
      level3: '观察 △ABC 和 △DCB，它们共享底边 BC，且同旁内角 ∠ABC + ∠DCB = 180°！',
      steps: [
        { prefix: '在 △ABC 和 △DCB 中，AB = DC，BC = CB，AC = DB，∴ △ABC ≌ △DCB，依据是', choices: ['SAS', 'SSS', 'HL'], correct: 1, suffix: '；', feedback: '三边对应相等 ⇒ SSS！' },
        { prefix: '∴ ∠ABC = ∠DCB；又 ∵ AB ∥ DC，∴ ∠ABC + ∠DCB =', choices: ['90°', '180°', '360°'], correct: 1, suffix: '；', feedback: '两直线平行，同旁内角互补！' },
        { prefix: '∴ ∠ABC = 90°，由“有一个角是直角的平行四边形是', choices: ['菱形', '矩形', '等腰梯形'], correct: 1, suffix: '”得证！', feedback: '打通“对角线相等 ⇒ 矩形”判定定理！' }
      ]
    });

    window.mountGeometryProofScaffold('quad2-proof-scaffold', {
      level1: '已知 E、F、G、H 分别是任意四边形 ABCD 四边中点，求证四边形 EFGH 是平行四边形。',
      level2: '口诀：“见多个中点，连对角线构三角形中位线”！',
      level3: '辅助线：连接对角线 AC，把四边形拆成 △ABC 和 △ADC 两个三角形！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          quad2State.showDiags = true;
          drawQuadStage2();
        }
      },
      steps: [
        { prefix: '在 △ABC 中，E、F 分别为 AB、BC 中点，由三角形中位线定理得 EF ∥ AC 且 EF =', choices: ['AC', '½AC', '2AC'], correct: 1, suffix: '；', feedback: '中位线平行且等于第三边一半！' },
        { prefix: '同理在 △ADC 中，HG ∥ AC 且 HG = ½AC，∴ EF 与 HG 的位置与数量关系是', choices: ['平行且相等', '垂直', '相交'], correct: 0, suffix: '；', feedback: '平行传递性 + 等量代换！' },
        { prefix: '∴ 四边形 EFGH 是平行四边形（依据：一组对边平行且相等）。若再加条件 AC = BD，则升级为', choices: ['矩形', '菱形', '梯形'], correct: 1, suffix: '！', feedback: '四边均等于 ½AC ⇒ 菱形！' }
      ]
    });

    window.mountGeometryProofScaffold('quad3-proof-scaffold', {
      level1: '正方形 ABCD 中，∠EAF = 45°（E 在 BC 上，F 在 CD 上），求证 EF = BE + DF。',
      level2: '口诀：“正方形遇 45° 半角，立刻把一侧直角三角形绕顶点 A 旋 90° 拼合”！',
      level3: '辅助线：将 △ADF 绕点 A 顺时针旋转 90° 至 △ABG（点 G 落在 CB 延长线上）。',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          quad3State.mode = 'halfangle';
          quad3State.rotPct = 100;
          document.querySelectorAll('.quad3-mode-btn').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-q3') === 'halfangle'));
          document.getElementById('quad3-pane-fold')?.classList.add('hidden');
          document.getElementById('quad3-pane-half')?.classList.remove('hidden');
          drawQuadStage3();
        }
      },
      steps: [
        { prefix: '由旋转知 AG = AF，BG = DF，且 ∠BAG = ∠DAF，∴ ∠EAG = ∠EAB + ∠DAF = 90° - 45° =', choices: ['30°', '45°', '60°'], correct: 1, suffix: '；', feedback: '凑出与 ∠EAF 相等的 45° 夹角！' },
        { prefix: '在 △AEG 和 △AEF 中，AG = AF，∠EAG = ∠EAF = 45°，AE = AE，∴ 全等依据为', choices: ['SAS', 'ASA', 'SSS'], correct: 0, suffix: '；', feedback: '两边夹角严格相等 ⇒ SAS！' },
        { prefix: '∴ EF = EG = BE + BG = BE +', choices: ['EC', 'DF', 'AB'], correct: 1, suffix: ' ⇒ △CEF 周长恒为 2a！', feedback: '半角模型彻底通透！' }
      ]
    });
  }

  // =========================================================================
  // Quad Stage Tabs & Lifecycle
  // =========================================================================
  function initQuadNavigation() {
    function switchQuadStage(id) {
      document.querySelectorAll('.quad-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-quad-stage') === id);
      });
      document.querySelectorAll('.quad-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'quad-stage-1') {
        markQuadMilestone('quad_s1');
        requestAnimationFrame(drawQuadStage1);
      } else if (id === 'quad-stage-2') {
        markQuadMilestone('quad_s2');
        requestAnimationFrame(drawQuadStage2);
      } else if (id === 'quad-stage-3') {
        markQuadMilestone('quad_s3');
        requestAnimationFrame(drawQuadStage3);
      } else if (id === 'quad-stage-4') {
        markQuadMilestone('quad_s4');
      }
    }

    document.querySelectorAll('.quad-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchQuadStage(t.getAttribute('data-quad-stage')));
    });

    document.querySelectorAll('[data-goto-quad-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchQuadStage(btn.getAttribute('data-goto-quad-stage'));
        document.getElementById('quad-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawQuadAll() {
    updateQuadProgress();
    drawQuadStage1();
    drawQuadStage2();
    drawQuadStage3();
    renderQuadClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initQuadNavigation();
    initQuadStage1();
    initQuadStage2();
    initQuadStage3();
    renderQuadClinic();
    initQuadProofScaffolds();

    const defaultTopic = document.documentElement.getAttribute('data-active-topic') || 'quad';
    if (window.switchGeometryTopic) {
      window.switchGeometryTopic(defaultTopic);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawQuadAll));
      ['canvas-quad1', 'canvas-quad2', 'canvas-quad3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawQuadAll);
    }

    window.addEventListener('themechange', redrawQuadAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawQuadAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
