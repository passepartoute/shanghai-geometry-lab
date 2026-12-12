/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题九：七年级上册 第14章《图形的运动》（平移 · 旋转 · 轴对称 · 中心对称）
 * 涵盖：平移对应点连线不变量 · 旋转共顶点60°/90°/180°磁吸 · 轴对称翻折与平行四边形0对称轴打假 · 中心对称与反找旋转中心 · 5道高频母题诊所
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

  function drawArrow(ctx, p1, p2, color, width = 2.2, dash = []) {
    drawSegment(ctx, p1, p2, color, width, dash);
    const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const len = dist(p1, p2);
    if (len < 12) return;
    const sz = 8;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p2.x, p2.y);
    ctx.lineTo(p2.x - sz * Math.cos(ang - 0.42), p2.y - sz * Math.sin(ang - 0.42));
    ctx.lineTo(p2.x - sz * Math.cos(ang + 0.42), p2.y - sz * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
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
    ctx.lineWidth = opts.lineWidth || 2.0;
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

  function drawGrid(ctx, width, height, cell, ox, oy, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    for (let x = ox % cell; x <= width; x += cell) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = oy % cell; y <= height; y += cell) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function rotatePt(pt, center, degCCW) {
    // Canvas y points downward, so CCW in math = negative angle in screen coords
    const rad = -degCCW * DEG;
    const dx = pt.x - center.x;
    const dy = pt.y - center.y;
    return {
      x: center.x + dx * Math.cos(rad) - dy * Math.sin(rad),
      y: center.y + dx * Math.sin(rad) + dy * Math.cos(rad)
    };
  }

  function reflectPtAcrossLine(pt, p0, angleRad) {
    const ux = Math.cos(angleRad);
    const uy = Math.sin(angleRad);
    const dx = pt.x - p0.x;
    const dy = pt.y - p0.y;
    const proj = dx * ux + dy * uy;
    const foot = { x: p0.x + proj * ux, y: p0.y + proj * uy };
    return { foot, refl: { x: 2 * foot.x - pt.x, y: 2 * foot.y - pt.y } };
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

  // =========================================================================
  // Progress Tracking (Topic 09: 图形的运动)
  // =========================================================================
  const motMilestones = new Set(['mot_s1']);
  const MOT_TOTAL = 9;

  function markMotMilestone(key) {
    motMilestones.add(key);
    updateMotProgress();
  }

  function updateMotProgress() {
    if (document.documentElement.getAttribute('data-active-topic') !== 'motion') return;
    const count = motMilestones.size;
    const pct = Math.min(100, Math.round((count / MOT_TOTAL) * 100));
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${MOT_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // MOTION STAGE 1: 平移（对应点连线平行且相等）& 旋转（60°/90°/180°磁吸）
  // =========================================================================
  const mot1State = {
    mode: 'translate', // 'translate' | 'rotate'
    dx: 4,
    dy: -1.5,
    transPct: 100,
    rotDeg: 90,
    rotOx: 0.46,
    rotOy: 0.58,
    draggingO: false,
    lastO: { x: 200, y: 180 },
    lastA: { x: 140, y: 140 }
  };

  function drawMotStage1() {
    const canvas = document.getElementById('canvas-mot1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const cell = Math.min(width / 12, height / 9);
    drawGrid(ctx, width, height, cell, width * 0.5, height * 0.5, colors.border);

    if (mot1State.mode === 'translate') {
      drawMot1Translate(ctx, width, height, cell, colors);
    } else {
      drawMot1Rotate(ctx, width, height, cell, colors);
    }
  }

  function drawMot1Translate(ctx, width, height, cell, colors) {
    const t = mot1State.transPct / 100;
    const ox = width * 0.25;
    const oy = height * 0.65;

    const A = { x: ox, y: oy - 2.6 * cell };
    const B = { x: ox - 1.2 * cell, y: oy + 0.4 * cell };
    const C = { x: ox + 1.8 * cell, y: oy + 0.4 * cell };

    const shiftX = mot1State.dx * cell * t;
    const shiftY = -mot1State.dy * cell * t;
    const A2 = { x: A.x + shiftX, y: A.y + shiftY };
    const B2 = { x: B.x + shiftX, y: B.y + shiftY };
    const C2 = { x: C.x + shiftX, y: C.y + shiftY };

    // Original triangle
    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.16);
    drawPolygonStroke(ctx, [A, B, C], colors.blue, 2.5);

    // Parallel & equal connecting arrows AA', BB', CC'
    if (t > 0.04) {
      drawArrow(ctx, A, A2, colors.amber, 2.2, [5, 3]);
      drawArrow(ctx, B, B2, colors.amber, 2.2, [5, 3]);
      drawArrow(ctx, C, C2, colors.amber, 2.2, [5, 3]);
    }

    // Translated triangle
    drawPolygonFill(ctx, [A2, B2, C2], colors.emerald, 0.2);
    drawPolygonStroke(ctx, [A2, B2, C2], colors.emerald, 2.6);

    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 4.5, ox: -12, oy: -12 });
    drawPoint(ctx, B.x, B.y, 'B', colors.blue, { radius: 4.5, ox: -14, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', colors.blue, { radius: 4.5, ox: 12, oy: 14 });
    if (t > 0.08) {
      drawPoint(ctx, A2.x, A2.y, "A'", colors.emerald, { radius: 5, ox: 12, oy: -12 });
      drawPoint(ctx, B2.x, B2.y, "B'", colors.emerald, { radius: 5, ox: -12, oy: 16 });
      drawPoint(ctx, C2.x, C2.y, "C'", colors.emerald, { radius: 5, ox: 14, oy: 14 });
    }

    const moveDist = Math.hypot(mot1State.dx, mot1State.dy) * t;
    renderInvariants('mot1-invariants', [
      { label: '平移向量 (Δx, Δy)', val: `(${(mot1State.dx * t).toFixed(1)}, ${(mot1State.dy * t).toFixed(1)})`, highlight: false },
      { label: "AA' = BB' = CC'", val: `${moveDist.toFixed(2)} (平行且相等!)`, highlight: true },
      { label: '形状与面积', val: '100% 全等守恒 ✅', highlight: true },
      { label: '决定要素', val: '方向 + 距离', highlight: false }
    ]);

    setSnapBadge(
      'mot1-snap-badge',
      t > 0.95,
      `✅ 平移核心不变量：三条黄色对应点连线 AA'、BB'、CC' 永远平行（或共线）且长度严格相等（${moveDist.toFixed(2)}）！`
    );

    const insight = document.getElementById('mot1-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>➡️ 平移两大解题杀招（七上 14.1）：</strong><br>` +
        `1. <strong>造平行四边形</strong>：对应点连线 <code>AA' ∥ BB'</code> 且 <code>AA' = BB'</code> ⇒ 四边形 <code>ABB'A'</code> 天生就是平行四边形！<br>` +
        `2. <strong>楼梯拉直求周长</strong>：台阶/锯齿折线通过水平+竖直平移，周长直接等于外接大矩形的周长！`;
    }
  }

  function drawMot1Rotate(ctx, width, height, cell, colors) {
    let deg = mot1State.rotDeg;
    let snapped = false;
    for (const sp of [60, 90, 120, 180]) {
      if (Math.abs(deg - sp) <= 3) {
        deg = sp;
        snapped = true;
      }
    }

    const baseX = width * 0.56;
    const baseY = height * 0.64;
    const A = { x: baseX, y: baseY };
    const B = { x: baseX + 2.6 * cell, y: baseY };
    const C = { x: baseX + 1.0 * cell, y: baseY - 2.1 * cell };

    let O = { x: width * mot1State.rotOx, y: height * mot1State.rotOy };
    const snapVertexA = dist(O, A) <= 18;
    if (snapVertexA) O = { x: A.x, y: A.y };
    mot1State.lastO = O;
    mot1State.lastA = A;

    const A2 = rotatePt(A, O, deg);
    const B2 = rotatePt(B, O, deg);
    const C2 = rotatePt(C, O, deg);

    // Draw concentric circular tracks from O to B and C
    const drawTrack = (P, P2, col) => {
      const r = dist(O, P);
      if (r < 6) return;
      const a1 = Math.atan2(P.y - O.y, P.x - O.x);
      const a2 = a1 - deg * DEG; // CCW on screen
      ctx.save();
      ctx.beginPath();
      ctx.arc(O.x, O.y, r, a1, a2, deg >= 0);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.restore();
      drawSegment(ctx, O, P, col, 1.5, [3, 3]);
      drawSegment(ctx, O, P2, col, 1.8, [3, 3]);
    };

    drawTrack(B, B2, colors.amber);
    drawTrack(C, C2, colors.teal);
    if (!snapVertexA) drawTrack(A, A2, colors.coral);

    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.16);
    drawPolygonStroke(ctx, [A, B, C], colors.blue, 2.5);

    drawPolygonFill(ctx, [A2, B2, C2], colors.emerald, 0.2);
    drawPolygonStroke(ctx, [A2, B2, C2], colors.emerald, 2.6);

    if (deg > 5 && dist(O, B) > 15) {
      drawInteriorAngleArc(ctx, O, B, B2, Math.min(34, dist(O, B) * 0.45), colors.amber, `${deg}°`, { labelOffset: 18 });
    }

    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 4.5, ox: -12, oy: 14 });
    drawPoint(ctx, B.x, B.y, 'B', colors.blue, { radius: 4.5, ox: 14, oy: 12 });
    drawPoint(ctx, C.x, C.y, 'C', colors.blue, { radius: 4.5, ox: 8, oy: -14 });
    if (!snapVertexA) drawPoint(ctx, A2.x, A2.y, "A'", colors.emerald, { radius: 4.5, ox: -12, oy: -12 });
    drawPoint(ctx, B2.x, B2.y, "B'", colors.emerald, { radius: 4.5, ox: -12, oy: -14 });
    drawPoint(ctx, C2.x, C2.y, "C'", colors.emerald, { radius: 4.5, ox: -14, oy: 12 });
    drawPoint(ctx, O.x, O.y, snapVertexA ? 'O=A (共顶点!)' : 'O (拖我改中心)', colors.coral, {
      radius: 6.5,
      draggable: true,
      ox: 0,
      oy: 20
    });

    const obU = (dist(O, B) / cell).toFixed(2);
    renderInvariants('mot1-invariants', [
      { label: '旋转角 θ', val: `${deg}°${snapped ? ' (磁吸!)' : ''}`, highlight: snapped },
      { label: "OB = OB' (定长!)", val: `${obU} = ${obU}`, highlight: true },
      { label: "∠BOB' = ∠COC'", val: `恒等于 ${deg}°!`, highlight: true },
      { label: '三要素', val: '中心 O + 方向 + 角度', highlight: false }
    ]);

    setSnapBadge(
      'mot1-snap-badge',
      snapped || snapVertexA,
      snapVertexA
        ? `🧲 旋转中心磁吸到顶点 A！OB = OB' 且 ∠BOB' = ${deg}° ⇒ 直接诞生等腰 △OBB'（60°时变等边，90°时变等腰直角！手拉手与半角模型的总源头！）`
        : snapped
        ? `🧲 磁吸特殊旋转角 ${deg}°！每对对应点都绕中心 O 走同心圆弧，且与 O 连线夹角严格等于 ${deg}°！`
        : `👆 拖动红点 O（靠近点 A 自动磁吸共顶点），或拖滑块到 60°/90°/180° 观察对应点同心圆轨迹！`
    );

    const insight = document.getElementById('mot1-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🔄 旋转必考黄金隐含条件（七上 14.2）：</strong>只要看见“绕点 O 旋转 θ°”，立刻自动白送两个条件：<br>` +
        `① <strong>等腰三角形</strong>：<code>OB = OB'</code>、<code>OC = OC'</code>（底角 = <code>(180° − θ) / 2</code>）；<br>` +
        `② <strong>全等旋转角</strong>：<code>∠BOB' = ∠COC' = θ°</code>（直接通往七下手拉手全等与八下 45° 半角模型！）。`;
    }
  }

  function initMotStage1() {
    document.querySelectorAll('.mot1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        mot1State.mode = btn.getAttribute('data-mot1');
        document.querySelectorAll('.mot1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('mot1-pane-translate')?.classList.toggle('hidden', mot1State.mode !== 'translate');
        document.getElementById('mot1-pane-rotate')?.classList.toggle('hidden', mot1State.mode !== 'rotate');
        markMotMilestone(`mot1_${mot1State.mode}`);
        drawMotStage1();
      });
    });

    const dxSl = document.getElementById('mot1-dx');
    const dxVal = document.getElementById('mot1-dx-val');
    const dySl = document.getElementById('mot1-dy');
    const dyVal = document.getElementById('mot1-dy-val');
    const tpSl = document.getElementById('mot1-tpct');
    const tpVal = document.getElementById('mot1-tpct-val');

    dxSl?.addEventListener('input', () => {
      mot1State.dx = parseFloat(dxSl.value);
      if (dxVal) dxVal.textContent = `${mot1State.dx > 0 ? '+' : ''}${mot1State.dx.toFixed(1)} 格`;
      drawMotStage1();
    });
    dySl?.addEventListener('input', () => {
      mot1State.dy = parseFloat(dySl.value);
      if (dyVal) dyVal.textContent = `${mot1State.dy > 0 ? '+' : ''}${mot1State.dy.toFixed(1)} 格`;
      drawMotStage1();
    });
    tpSl?.addEventListener('input', () => {
      mot1State.transPct = parseInt(tpSl.value, 10);
      if (tpVal) tpVal.textContent = `${mot1State.transPct}%`;
      drawMotStage1();
    });

    document.getElementById('btn-mot1-tplay')?.addEventListener('click', () => {
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        mot1State.transPct = p;
        if (tpSl) tpSl.value = String(p);
        if (tpVal) tpVal.textContent = `${p}%`;
        drawMotStage1();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    const rotSl = document.getElementById('mot1-rot');
    const rotVal = document.getElementById('mot1-rot-val');
    rotSl?.addEventListener('input', () => {
      let v = parseInt(rotSl.value, 10);
      for (const sp of [60, 90, 120, 180]) {
        if (Math.abs(v - sp) <= 3) v = sp;
      }
      mot1State.rotDeg = v;
      if (rotVal) rotVal.textContent = `${v}°`;
      drawMotStage1();
    });

    document.querySelectorAll('[data-mot1-rot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mot1State.rotDeg = parseInt(btn.getAttribute('data-mot1-rot'), 10);
        if (rotSl) rotSl.value = String(mot1State.rotDeg);
        if (rotVal) rotVal.textContent = `${mot1State.rotDeg}°`;
        drawMotStage1();
      });
    });

    document.getElementById('btn-mot1-snap-a')?.addEventListener('click', () => {
      mot1State.rotOx = 0.56;
      mot1State.rotOy = 0.64;
      drawMotStage1();
    });

    const canvas = document.getElementById('canvas-mot1');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        if (mot1State.mode !== 'rotate') return;
        const pos = getPointerPos(canvas, e);
        if (dist(pos, mot1State.lastO) < 34) {
          mot1State.draggingO = true;
          e.preventDefault();
        }
      };
      const onMove = (e) => {
        if (!mot1State.draggingO) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const rect = canvas.getBoundingClientRect();
        const w = rect.width || 360;
        const h = 340;
        mot1State.rotOx = Math.max(0.12, Math.min(0.88, pos.x / w));
        mot1State.rotOy = Math.max(0.14, Math.min(0.86, pos.y / h));
        drawMotStage1();
      };
      const onUp = () => {
        mot1State.draggingO = false;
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
  // MOTION STAGE 2: 轴对称翻折 (0%–100%) & 平行四边形 0 对称轴打假器
  // =========================================================================
  const mot2State = {
    mode: 'reflect', // 'reflect' | 'shapes'
    foldPct: 100,
    axisDeg: 90, // 90 = vertical, 0 = horizontal, 45 = diagonal
    shapeType: 'para', // 'para' | 'rect' | 'rhom' | 'square' | 'equil'
    shapeFoldPct: 100
  };

  function drawMotStage2() {
    const canvas = document.getElementById('canvas-mot2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (mot2State.mode === 'reflect') {
      drawMot2Reflect(ctx, width, height, colors);
    } else {
      drawMot2Shapes(ctx, width, height, colors);
    }
  }

  function drawMot2Reflect(ctx, width, height, colors) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const p0 = { x: cx, y: cy };
    const axisRad = -mot2State.axisDeg * DEG; // canvas angle
    const L = Math.max(width, height) * 0.65;
    const L1 = { x: cx - L * Math.cos(axisRad), y: cy - L * Math.sin(axisRad) };
    const L2 = { x: cx + L * Math.cos(axisRad), y: cy + L * Math.sin(axisRad) };

    // Original triangle on left/top side
    const A = { x: cx - 96, y: cy - 68 };
    const B = { x: cx - 132, y: cy + 56 };
    const C = { x: cx - 44, y: cy + 36 };

    const t = mot2State.foldPct / 100;
    const cosF = Math.cos(t * Math.PI); // 1 -> -1
    const foldPt = (P) => {
      const { foot } = reflectPtAcrossLine(P, p0, axisRad);
      return {
        foot,
        cur: { x: foot.x + (P.x - foot.x) * cosF, y: foot.y + (P.y - foot.y) * cosF },
        refl: { x: 2 * foot.x - P.x, y: 2 * foot.y - P.y }
      };
    };

    const fA = foldPt(A);
    const fB = foldPt(B);
    const fC = foldPt(C);

    // Axis of symmetry
    drawSegment(ctx, L1, L2, colors.amber, 2.8, [7, 4]);
    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = colors.amber;
    ctx.textAlign = 'center';
    ctx.fillText('对称轴 l', cx + 44, 24);
    ctx.restore();

    // Original triangle
    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.16);
    drawPolygonStroke(ctx, [A, B, C], colors.blue, 2.5);

    // Perpendicular segments AA', BB', CC'
    if (t > 0.85) {
      [
        [A, fA],
        [B, fB],
        [C, fC]
      ].forEach(([P, fP]) => {
        drawSegment(ctx, P, fP.refl, colors.coral, 1.8, [4, 3]);
        drawRightAngleMark(ctx, fP.foot, P, L2, 9, colors.amber);
      });
    }

    // Folding / reflected triangle
    drawPolygonFill(ctx, [fA.cur, fB.cur, fC.cur], colors.emerald, 0.22);
    drawPolygonStroke(ctx, [fA.cur, fB.cur, fC.cur], colors.emerald, 2.6);

    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 4.5, ox: -12, oy: -12 });
    drawPoint(ctx, B.x, B.y, 'B', colors.blue, { radius: 4.5, ox: -12, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', colors.blue, { radius: 4.5, ox: 10, oy: 14 });
    if (t > 0.2) {
      drawPoint(ctx, fA.cur.x, fA.cur.y, "A'", colors.emerald, { radius: 4.5, ox: 12, oy: -12 });
      drawPoint(ctx, fB.cur.x, fB.cur.y, "B'", colors.emerald, { radius: 4.5, ox: 12, oy: 14 });
      drawPoint(ctx, fC.cur.x, fC.cur.y, "C'", colors.emerald, { radius: 4.5, ox: -10, oy: 14 });
    }

    const dA = (dist(A, fA.foot) / 24).toFixed(2);
    renderInvariants('mot2-invariants', [
      { label: '翻折进度', val: `${mot2State.foldPct}%`, highlight: mot2State.foldPct === 100 },
      { label: 'A 到轴 = A\' 到轴', val: `${dA} = ${dA}`, highlight: true },
      { label: "对称轴 l 与 AA'", val: '垂直且平分 ✅', highlight: true },
      { label: '手性变化', val: '大小全等，左右镜像', highlight: false }
    ]);

    setSnapBadge(
      'mot2-snap-badge',
      mot2State.foldPct === 100,
      mot2State.foldPct === 100
        ? "✅ 轴对称终极本质：对称轴 l 永远是每一对对应点连线 AA'、BB'、CC' 的垂直平分线！（直接打通将军饮马与矩形折纸！）"
        : '🪞 拖动“轴对称翻折”滑块至 100%，亲眼看三角形像折纸一样翻过对称轴 l！'
    );

    const insight = document.getElementById('mot2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🪞 翻折问题万能转化（七上 14.3）：</strong>初中所有“折纸题”，本质都是<strong>成轴对称</strong>！折痕就是对称轴 ⇒ 立刻写出：① 折前折后全等（对应边、对应角相等）；② <strong>折痕垂直平分对应点连线</strong>！`;
    }
  }

  function drawMot2Shapes(ctx, width, height, colors) {
    const cx = width * 0.5;
    const cy = height * 0.54;
    const t = mot2State.shapeFoldPct / 100;
    const cosF = Math.cos(t * Math.PI);

    let pts = [];
    let axisP1, axisP2, axisCount, isSym, title, verdict;

    if (mot2State.shapeType === 'para') {
      // General parallelogram: fold along diagonal AC -> DOES NOT MATCH!
      pts = [
        { x: cx - 105, y: cy + 56 },
        { x: cx + 55, y: cy + 56 },
        { x: cx + 105, y: cy - 56 },
        { x: cx - 55, y: cy - 56 }
      ];
      axisP1 = pts[0];
      axisP2 = pts[2]; // diagonal AC
      axisCount = 0;
      isSym = false;
      title = '一般平行四边形（0 条对称轴 ❌！）';
      verdict = '看红虚线！沿对角线折过去，顶点 D 根本落不到 B 上！平行四边形只是中心对称，不是轴对称！';
    } else if (mot2State.shapeType === 'rect') {
      pts = [
        { x: cx - 100, y: cy + 58 },
        { x: cx + 100, y: cy + 58 },
        { x: cx + 100, y: cy - 58 },
        { x: cx - 100, y: cy - 58 }
      ];
      axisP1 = { x: cx, y: cy - 90 };
      axisP2 = { x: cx, y: cy + 90 };
      axisCount = 2;
      isSym = true;
      title = '矩形（2 条对称轴：对边中点连线 ✅）';
      verdict = '矩形沿对边中点连线可完全重合（共 2 条）；注意沿对角线折也不重合！';
    } else if (mot2State.shapeType === 'rhom') {
      pts = [
        { x: cx - 110, y: cy },
        { x: cx, y: cy + 68 },
        { x: cx + 110, y: cy },
        { x: cx, y: cy - 68 }
      ];
      axisP1 = { x: cx, y: cy - 92 };
      axisP2 = { x: cx, y: cy + 92 };
      axisCount = 2;
      isSym = true;
      title = '菱形（2 条对称轴：两条对角线 ✅）';
      verdict = '菱形沿两条对角线对折完美重合（共 2 条对称轴）！';
    } else if (mot2State.shapeType === 'square') {
      pts = [
        { x: cx - 72, y: cy + 72 },
        { x: cx + 72, y: cy + 72 },
        { x: cx + 72, y: cy - 72 },
        { x: cx - 72, y: cy - 72 }
      ];
      axisP1 = { x: cx - 96, y: cy + 96 };
      axisP2 = { x: cx + 96, y: cy - 96 };
      axisCount = 4;
      isSym = true;
      title = '正方形（4 条对称轴：2 中点线 + 2 对角线 ✅）';
      verdict = '正方形兼具矩形与菱形特权，共 4 条对称轴！';
    } else {
      const r = 86;
      pts = [
        { x: cx, y: cy - r },
        { x: cx - r * Math.sin(60 * DEG), y: cy + r * 0.5 },
        { x: cx + r * Math.sin(60 * DEG), y: cy + r * 0.5 }
      ];
      axisP1 = { x: cx, y: cy - r - 20 };
      axisP2 = { x: cx, y: cy + r * 0.5 + 24 };
      axisCount = 3;
      isSym = true;
      title = '等边三角形（3 条对称轴，非中心对称！）';
      verdict = '等边三角形有 3 条对称轴，但转 180° 会倒立，所以不是中心对称图形！';
    }

    const angAxis = Math.atan2(axisP2.y - axisP1.y, axisP2.x - axisP1.x);
    const foldedPts = pts.map((P) => {
      const { foot } = reflectPtAcrossLine(P, axisP1, angAxis);
      return { x: foot.x + (P.x - foot.x) * cosF, y: foot.y + (P.y - foot.y) * cosF };
    });

    drawPolygonFill(ctx, pts, colors.blue, 0.14);
    drawPolygonStroke(ctx, pts, colors.blue, 2.6);

    drawPolygonFill(ctx, foldedPts, isSym ? colors.emerald : colors.error, 0.22);
    drawPolygonStroke(ctx, foldedPts, isSym ? colors.emerald : colors.error, 2.4, [6, 4]);

    drawSegment(ctx, axisP1, axisP2, isSym ? colors.amber : colors.error, 2.4, [6, 4]);

    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillStyle = isSym ? colors.emerald : colors.error;
    ctx.textAlign = 'center';
    ctx.fillText(title, cx, 26);
    ctx.restore();

    renderInvariants('mot2-invariants', [
      { label: '轴对称图形？', val: isSym ? '是 ✅' : '不是 ❌', highlight: !isSym },
      { label: '对称轴条数', val: `${axisCount} 条`, highlight: true },
      { label: '中心对称图形？', val: mot2State.shapeType === 'equil' ? '不是 ❌ (奇边)' : '是 ✅', highlight: mot2State.shapeType === 'equil' },
      { label: '对折结果', val: isSym ? '完全重合' : '错位不重合!', highlight: !isSym }
    ]);

    setSnapBadge('mot2-snap-badge', isSym, isSym ? `✅ ${verdict}` : `🚨 反例揭穿：${verdict}`);

    const insight = document.getElementById('mot2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>⚠️ 中考选择题必考“双对称”避坑口诀：</strong><br>` +
        `• <strong>只中心、不轴对称</strong>：一般<strong>平行四边形</strong>（0 条对称轴，最常错选！）；<br>` +
        `• <strong>只轴对称、不中心</strong>：等腰三角形、<strong>等边三角形</strong>、等腰梯形；<br>` +
        `• <strong>既是轴对称又是中心对称</strong>：线段、矩形、菱形、正方形、圆！`;
    }
  }

  function initMotStage2() {
    document.querySelectorAll('.mot2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        mot2State.mode = btn.getAttribute('data-mot2');
        document.querySelectorAll('.mot2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('mot2-pane-reflect')?.classList.toggle('hidden', mot2State.mode !== 'reflect');
        document.getElementById('mot2-pane-shapes')?.classList.toggle('hidden', mot2State.mode !== 'shapes');
        markMotMilestone(`mot2_${mot2State.mode}`);
        drawMotStage2();
      });
    });

    const fSl = document.getElementById('mot2-fold');
    const fVal = document.getElementById('mot2-fold-val');
    fSl?.addEventListener('input', () => {
      mot2State.foldPct = parseInt(fSl.value, 10);
      if (fVal) fVal.textContent = `${mot2State.foldPct}%`;
      drawMotStage2();
    });

    document.getElementById('btn-mot2-fplay')?.addEventListener('click', () => {
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        mot2State.foldPct = p;
        if (fSl) fSl.value = String(p);
        if (fVal) fVal.textContent = `${p}%`;
        drawMotStage2();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    document.querySelectorAll('[data-mot2-axis]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mot2State.axisDeg = parseInt(btn.getAttribute('data-mot2-axis'), 10);
        document.querySelectorAll('[data-mot2-axis]').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawMotStage2();
      });
    });

    document.querySelectorAll('.mot2-shape-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        mot2State.shapeType = btn.getAttribute('data-shape');
        document.querySelectorAll('.mot2-shape-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        mot2State.shapeFoldPct = 100;
        const sf = document.getElementById('mot2-sfold');
        const sfv = document.getElementById('mot2-sfold-val');
        if (sf) sf.value = '100';
        if (sfv) sfv.textContent = '100%';
        drawMotStage2();
      });
    });

    const sfSl = document.getElementById('mot2-sfold');
    const sfVal = document.getElementById('mot2-sfold-val');
    sfSl?.addEventListener('input', () => {
      mot2State.shapeFoldPct = parseInt(sfSl.value, 10);
      if (sfVal) sfVal.textContent = `${mot2State.shapeFoldPct}%`;
      drawMotStage2();
    });
  }

  // =========================================================================
  // MOTION STAGE 3: 中心对称 (旋转180°) & 反找旋转中心尺规法
  // =========================================================================
  const mot3State = {
    mode: 'central', // 'central' | 'finder'
    centPct: 100, // 0..100 -> 0°..180°
    finderStep: 2 // 0=原/像, 1=连AA'/BB', 2=作双中垂线交出中心O!
  };

  function drawMotStage3() {
    const canvas = document.getElementById('canvas-mot3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (mot3State.mode === 'central') {
      drawMot3Central(ctx, width, height, colors);
    } else {
      drawMot3Finder(ctx, width, height, colors);
    }
  }

  function drawMot3Central(ctx, width, height, colors) {
    const O = { x: width * 0.5, y: height * 0.52 };
    const deg = (mot3State.centPct / 100) * 180;

    const A = { x: O.x - 108, y: O.y - 76 };
    const B = { x: O.x - 140, y: O.y + 34 };
    const C = { x: O.x - 42, y: O.y - 8 };

    const A2 = rotatePt(A, O, deg);
    const B2 = rotatePt(B, O, deg);
    const C2 = rotatePt(C, O, deg);

    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.16);
    drawPolygonStroke(ctx, [A, B, C], colors.blue, 2.5);

    if (mot3State.centPct > 94) {
      drawSegment(ctx, A, A2, colors.amber, 2.0, [5, 3]);
      drawSegment(ctx, B, B2, colors.coral, 2.0, [5, 3]);
      drawSegment(ctx, C, C2, colors.teal, 2.0, [5, 3]);
    }

    drawPolygonFill(ctx, [A2, B2, C2], colors.emerald, 0.2);
    drawPolygonStroke(ctx, [A2, B2, C2], colors.emerald, 2.6);

    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 4.5, ox: -12, oy: -12 });
    drawPoint(ctx, B.x, B.y, 'B', colors.blue, { radius: 4.5, ox: -12, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', colors.blue, { radius: 4.5, ox: -12, oy: 12 });
    drawPoint(ctx, A2.x, A2.y, "A'", colors.emerald, { radius: 4.5, ox: 14, oy: 12 });
    drawPoint(ctx, B2.x, B2.y, "B'", colors.emerald, { radius: 4.5, ox: 14, oy: -12 });
    drawPoint(ctx, C2.x, C2.y, "C'", colors.emerald, { radius: 4.5, ox: 14, oy: -10 });
    drawPoint(ctx, O.x, O.y, 'O (对称中心)', colors.coral, { radius: 6, ox: 0, oy: 20 });

    renderInvariants('mot3-invariants', [
      { label: '当前旋转角', val: `${deg.toFixed(0)}°`, highlight: mot3State.centPct === 100 },
      { label: "三连线 AA'/BB'/CC'", val: mot3State.centPct > 94 ? '全过 O 且被平分!' : '旋转至 180° 观察', highlight: mot3State.centPct > 94 },
      { label: '对应边位置', val: '平行且相等 (AB∥A\'B\')', highlight: true },
      { label: '关联后续', val: '倍长中线 & 平行四边形', highlight: false }
    ]);

    setSnapBadge(
      'mot3-snap-badge',
      mot3State.centPct === 100,
      mot3State.centPct === 100
        ? "✅ 中心对称 = 旋转 180°！对称中心 O 恰好是 AA'、BB'、CC' 三条连线的公共中点（七下倍长中线就是绕中点转 180°！）"
        : '🔄 拖动滑块把 △ABC 绕 O 旋转到 180°，看三条对应点连线瞬间共点于 O！'
    );

    const insight = document.getElementById('mot3-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🌟 中心对称三大黄金结论（七上 14.4）：</strong><br>` +
        `① 中心对称是<strong>旋转 180°</strong> 的特殊旋转；<br>` +
        `② 对应点连线都经过对称中心 <code>O</code>，且<strong>被 O 平分</strong>（找对称中心只需连两对对应点求交点！）；<br>` +
        `③ 对应线段平行（或共线）且相等 ⇒ 平行四边形就是最经典的中心对称图形！`;
    }
  }

  function drawMot3Finder(ctx, width, height, colors) {
    // True rotation center O, rotate triangle ABC by 90° CCW to A'B'C'
    const O = { x: width * 0.5, y: height * 0.64 };
    const A = { x: O.x + 86, y: O.y + 34 };
    const B = { x: O.x + 122, y: O.y - 38 };
    const C = { x: O.x + 42, y: O.y - 14 };

    const A2 = rotatePt(A, O, 90);
    const B2 = rotatePt(B, O, 90);
    const C2 = rotatePt(C, O, 90);

    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.16);
    drawPolygonStroke(ctx, [A, B, C], colors.blue, 2.5);
    drawPolygonFill(ctx, [A2, B2, C2], colors.emerald, 0.18);
    drawPolygonStroke(ctx, [A2, B2, C2], colors.emerald, 2.5);

    const step = mot3State.finderStep;
    if (step >= 1) {
      drawSegment(ctx, A, A2, colors.coral, 2.0, [5, 4]);
      drawSegment(ctx, B, B2, colors.teal, 2.0, [5, 4]);
    }
    if (step >= 2) {
      // Perpendicular bisectors of AA' and BB' intersect strictly at O!
      const drawPerpBis = (P, Q, col) => {
        const M = { x: (P.x + Q.x) / 2, y: (P.y + Q.y) / 2 };
        const dx = Q.x - P.x;
        const dy = Q.y - P.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        drawSegment(ctx, { x: M.x - nx * 160, y: M.y - ny * 160 }, { x: M.x + nx * 160, y: M.y + ny * 160 }, col, 2.2);
        drawRightAngleMark(ctx, M, P, O, 9, col);
      };
      drawPerpBis(A, A2, colors.amber);
      drawPerpBis(B, B2, colors.amber);
      drawPoint(ctx, O.x, O.y, 'O (唯一旋转中心!)', colors.amber, { radius: 6.5, ox: 0, oy: 22 });
    }

    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 4.5, ox: 12, oy: 12 });
    drawPoint(ctx, B.x, B.y, 'B', colors.blue, { radius: 4.5, ox: 14, oy: -10 });
    drawPoint(ctx, C.x, C.y, 'C', colors.blue, { radius: 4.5, ox: -12, oy: -12 });
    drawPoint(ctx, A2.x, A2.y, "A'", colors.emerald, { radius: 4.5, ox: -14, oy: -12 });
    drawPoint(ctx, B2.x, B2.y, "B'", colors.emerald, { radius: 4.5, ox: -16, oy: 10 });
    drawPoint(ctx, C2.x, C2.y, "C'", colors.emerald, { radius: 4.5, ox: 12, oy: 12 });

    renderInvariants('mot3-invariants', [
      { label: '核心原理', val: "OA=OA' ⇒ O 在 AA' 中垂线上", highlight: true },
      { label: '同理第二条', val: "OB=OB' ⇒ O 在 BB' 中垂线上", highlight: true },
      { label: '尺规结论', val: '两垂直平分线交点即 O!', highlight: step >= 2 },
      { label: '当前步骤', val: step === 0 ? '① 仅原图与像' : step === 1 ? "② 连 AA'、BB'" : '③ 双中垂线锁定 O ✅', highlight: true }
    ]);

    setSnapBadge(
      'mot3-snap-badge',
      step >= 2,
      step >= 2
        ? "🎯 精准锁定旋转中心 O！利用“到两端点等距的点在垂直平分线上”（七下 18 章逆定理），作 AA' 与 BB' 的中垂线交点即可一锤定音！"
        : '👆 点击右侧步骤按钮，分步演示如何凭空反找出未知的旋转中心 O！'
    );

    const insight = document.getElementById('mot3-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🎯 中考网格作图高频考点（反找旋转中心）：</strong>因为旋转后 <code>OA = OA'</code> 且 <code>OB = OB'</code>，由垂直平分线逆定理知：<code>O</code> 既在 <code>AA'</code> 的垂直平分线上，又在 <code>BB'</code> 的垂直平分线上 ⇒ <strong>两条垂直平分线的交点就是唯一旋转中心 O</strong>！`;
    }
  }

  function initMotStage3() {
    document.querySelectorAll('.mot3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        mot3State.mode = btn.getAttribute('data-mot3');
        document.querySelectorAll('.mot3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('mot3-pane-central')?.classList.toggle('hidden', mot3State.mode !== 'central');
        document.getElementById('mot3-pane-finder')?.classList.toggle('hidden', mot3State.mode !== 'finder');
        markMotMilestone(`mot3_${mot3State.mode}`);
        drawMotStage3();
      });
    });

    const cSl = document.getElementById('mot3-cent');
    const cVal = document.getElementById('mot3-cent-val');
    cSl?.addEventListener('input', () => {
      mot3State.centPct = parseInt(cSl.value, 10);
      if (cVal) cVal.textContent = `${Math.round((mot3State.centPct / 100) * 180)}°`;
      drawMotStage3();
    });

    document.getElementById('btn-mot3-cplay')?.addEventListener('click', () => {
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        mot3State.centPct = p;
        if (cSl) cSl.value = String(p);
        if (cVal) cVal.textContent = `${Math.round((p / 100) * 180)}°`;
        drawMotStage3();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    document.querySelectorAll('[data-mot3-fstep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mot3State.finderStep = parseInt(btn.getAttribute('data-mot3-fstep'), 10);
        document.querySelectorAll('[data-mot3-fstep]').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawMotStage3();
      });
    });
  }

  // =========================================================================
  // MOTION STAGE 4: 图形的运动破题诊所（5道高频母题）
  // =========================================================================
  const motClinicProblems = [
    {
      title: '母题 1 · 楼梯折线平移拉直求地毯长度',
      tag: '平移转化 · 经典应用',
      prompt: '某楼梯水平总宽 4 米、垂直总高 3 米，表面有 6 级台阶，若要沿台阶表面铺满地毯，至少需要多长地毯？',
      hint1: '📌 条件高亮：地毯由 6 段水平踏面和 6 段竖直踢面组成，不需要知道每级台阶具体多高多宽！',
      hint2: '🧠 联想平移不变量：把所有水平段向下平移拼成总宽 4 米，所有竖直段向右平移拼成总高 3 米！',
      hint3: '✏️ 破题算式：地毯总长 = 水平总宽 + 垂直总高 = 4 + 3 = 7 米！',
      options: ['5 米（勾股斜边）', '7 米', '12 米', '条件不足'],
      correct: 1,
      explain: '✅ 漂亮！最容易误选 5 米（那是拉紧的斜线，不是贴着台阶铺）。利用平移把折线拆为水平之和 4 m + 竖直之和 3 m = 7 m！',
      draw: (ctx, w, h, colors, lvl) => {
        const x0 = 42, y0 = h - 36, tw = w - 92, th = h - 78;
        drawSegment(ctx, { x: x0, y: y0 }, { x: x0 + tw, y: y0 }, colors.fg, 2.2);
        drawSegment(ctx, { x: x0 + tw, y: y0 }, { x: x0 + tw, y: y0 - th }, colors.fg, 2.2);
        const steps = 5;
        let cx = x0, cy = y0;
        for (let i = 0; i < steps; i++) {
          const nx = cx + tw / steps;
          const ny = cy - th / steps;
          drawSegment(ctx, { x: cx, y: cy }, { x: cx, y: ny }, colors.coral, 2.8);
          drawSegment(ctx, { x: cx, y: ny }, { x: nx, y: ny }, colors.blue, 2.8);
          cx = nx;
          cy = ny;
        }
        if (lvl >= 2) {
          drawSegment(ctx, { x: x0, y: y0 + 10 }, { x: x0 + tw, y: y0 + 10 }, colors.blue, 2.5, [4, 3]);
          drawSegment(ctx, { x: x0 + tw + 10, y: y0 }, { x: x0 + tw + 10, y: y0 - th }, colors.coral, 2.5, [4, 3]);
        }
        ctx.save();
        ctx.font = '700 12px system-ui, sans-serif';
        ctx.fillStyle = colors.blue;
        ctx.textAlign = 'center';
        ctx.fillText('水平总宽 = 4m', x0 + tw / 2, y0 + 24);
        ctx.fillStyle = colors.coral;
        ctx.fillText('高3m', x0 + tw + 24, y0 - th / 2);
        ctx.restore();
      }
    },
    {
      title: '母题 2 · 绕顶点旋转 ⇒ 自动白送等腰三角形！',
      tag: '旋转性质 · 倒角',
      prompt: "将 △ABC 绕顶点 A 逆时针旋转 50° 得到 △AB'C'，连接 BB'，则 ∠ABB' 的度数是（  ）",
      hint1: "📌 条件高亮：点 B 绕点 A 旋转 50° 到达 B' ⇒ AB 与 AB' 长度相等，且旋转角 ∠BAB' = 50°！",
      hint2: "🧠 联想等腰模型：△ABB' 是以 A 为顶角（50°）的等腰三角形！",
      hint3: "✏️ 破题算式：∠ABB' = (180° − 50°) / 2 = 65°！",
      options: ['50°', '65°', '70°', '130°'],
      correct: 1,
      explain: "✅ 秒杀！旋转必出等腰：AB = AB' 且顶角 ∠BAB' = 50° ⇒ 底角 ∠ABB' = (180° − 50°) / 2 = 65°！",
      draw: (ctx, w, h, colors, lvl) => {
        const A = { x: w * 0.45, y: h - 38 };
        const B = { x: A.x + 110, y: A.y };
        const B2 = rotatePt(B, A, 50);
        drawPolygonFill(ctx, [A, B, B2], colors.amber, 0.16);
        drawSegment(ctx, A, B, colors.blue, 2.6);
        drawSegment(ctx, A, B2, colors.emerald, 2.6);
        drawSegment(ctx, B, B2, colors.coral, 2.4, lvl >= 2 ? [] : [5, 4]);
        drawInteriorAngleArc(ctx, A, B, B2, 26, colors.amber, '50°', { labelOffset: 16 });
        if (lvl >= 3) drawInteriorAngleArc(ctx, B, B2, A, 22, colors.coral, '65°', { labelOffset: 18 });
        drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 4.5, ox: -12, oy: 12 });
        drawPoint(ctx, B.x, B.y, 'B', colors.blue, { radius: 4.5, ox: 12, oy: 12 });
        drawPoint(ctx, B2.x, B2.y, "B'", colors.emerald, { radius: 4.5, ox: 10, oy: -12 });
      }
    },
    {
      title: '母题 3 · 轴对称 vs 中心对称高频防踩坑',
      tag: '概念辨析 · 上海必考',
      prompt: '下列图形中，既是轴对称图形，又是中心对称图形的是（  ）',
      hint1: '📌 条件高亮：必须同时满足“能对折完全重合（轴对称）”且“绕中心转 180° 完全重合（中心对称）”！',
      hint2: '🧠 联想反例打假：一般平行四边形是轴对称吗？等边三角形转 180° 会重合吗？',
      hint3: '✏️ 排除法：等边△(非中心)、平行四边形(非轴)、等腰梯形(非中心) ⇒ 只有菱形双满足！',
      options: ['等边三角形', '一般平行四边形', '菱形', '等腰梯形'],
      correct: 2,
      explain: '✅ 完美避坑！菱形有 2 条对称轴（对角线），且绕对角线交点旋转 180° 完全重合，是“双对称”优等生！',
      draw: (ctx, w, h, colors, lvl) => {
        const cx = w * 0.5, cy = h * 0.5;
        const pts = [{ x: cx - 72, y: cy }, { x: cx, y: cy - 48 }, { x: cx + 72, y: cy }, { x: cx, y: cy + 48 }];
        drawPolygonFill(ctx, pts, colors.emerald, 0.16);
        drawPolygonStroke(ctx, pts, colors.emerald, 2.5);
        if (lvl >= 2) {
          drawSegment(ctx, pts[0], pts[2], colors.amber, 2, [5, 3]);
          drawSegment(ctx, pts[1], pts[3], colors.amber, 2, [5, 3]);
          drawPoint(ctx, cx, cy, 'O', colors.coral, { radius: 5, ox: 14, oy: -12 });
        }
      }
    },
    {
      title: '母题 4 · 折纸（轴对称）求角度',
      tag: '翻折全等 · 平行线',
      prompt: '把长方形纸条按图折叠，折痕为 EF，已知 ∠EFB = 65°，求折叠后 ∠AED\' 的度数是（  ）',
      hint1: '📌 条件高亮：纸条上下两边平行（AD ∥ BC），且折叠后对应角相等（∠DEF = ∠D\'EF）！',
      hint2: '🧠 联想倒角：由内错角相等得 ∠DEF = ∠EFB = 65°，翻折过去 ∠D\'EF = 65°！',
      hint3: "✏️ 破题算式：平角 180° 减去两个 65° ⇒ ∠AED' = 180° − 65° × 2 = 50°！",
      options: ['65°', '50°', '55°', '115°'],
      correct: 1,
      explain: '✅ 纸条折叠题百发百中口诀：先由平行内错角得 α，再由翻折得 2α，最后用平角 180° − 2α = 50°！',
      draw: (ctx, w, h, colors, lvl) => {
        const y1 = 56, y2 = h - 54;
        drawSegment(ctx, { x: 24, y: y1 }, { x: w - 24, y: y1 }, colors.fg, 2.2);
        drawSegment(ctx, { x: 24, y: y2 }, { x: w - 24, y: y2 }, colors.fg, 2.2);
        const E = { x: w * 0.48, y: y1 };
        const F = { x: w * 0.62, y: y2 };
        drawSegment(ctx, E, F, colors.amber, 2.8, [5, 3]);
        drawInteriorAngleArc(ctx, F, { x: w - 24, y: y2 }, E, 24, colors.coral, '65°', { labelOffset: 18 });
        if (lvl >= 2) {
          drawInteriorAngleArc(ctx, E, { x: 24, y: y1 }, F, 24, colors.blue, '65°', { labelOffset: 18 });
        }
        drawPoint(ctx, E.x, E.y, 'E', colors.amber, { radius: 4.5, ox: 0, oy: -14 });
        drawPoint(ctx, F.x, F.y, 'F', colors.amber, { radius: 4.5, ox: 0, oy: 16 });
      }
    },
    {
      title: '母题 5 · 凭空反找未知旋转中心的方法',
      tag: '逆向构造 · 垂直平分线',
      prompt: "已知 △ABC 经旋转得到 △A'B'C'，但旋转中心 O 被擦掉了！尺规作图确定 O 的正确方法是（  ）",
      hint1: "📌 条件高亮：旋转中心 O 到每一对对应点的距离都相等（OA = OA' 且 OB = OB'）！",
      hint2: "🧠 联想七下 18 章逆定理：到线段两端点距离相等的所有点组成什么线？",
      hint3: "✏️ 破题结论：连接 AA'、BB'，作这两条线段的垂直平分线，交点即为唯一旋转中心 O！",
      options: [
        "连接 AA' 与 BB'，两线段的交点即为 O",
        "作线段 AA' 与 BB' 的垂直平分线，交点即为 O",
        "取 AA' 的中点即为 O",
        "作 ∠A 与 ∠A' 的角平分线交点即为 O"
      ],
      correct: 1,
      explain: "✅ 彻底掌握！注意选项 A（连线直接交点）只适用于 180° 中心对称；一般角度旋转必须作两对对应点连线的垂直平分线求交点！",
      draw: (ctx, w, h, colors, lvl) => {
        const O = { x: w * 0.5, y: h - 38 };
        const A = { x: O.x + 70, y: O.y - 20 };
        const A2 = rotatePt(A, O, 90);
        drawSegment(ctx, A, A2, colors.coral, 2, [4, 3]);
        drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 4.5, ox: 12, oy: 0 });
        drawPoint(ctx, A2.x, A2.y, "A'", colors.emerald, { radius: 4.5, ox: 0, oy: -14 });
        if (lvl >= 2) {
          drawSegment(ctx, O, A, colors.amber, 1.8, [4, 3]);
          drawSegment(ctx, O, A2, colors.amber, 1.8, [4, 3]);
          drawPoint(ctx, O.x, O.y, 'O (中垂线交点)', colors.amber, { radius: 5.5, ox: 0, oy: 18 });
        }
      }
    }
  ];

  const motClinicState = {
    idx: 0,
    hintLevel: motClinicProblems.map(() => 0),
    answers: motClinicProblems.map(() => null)
  };

  function renderMotClinic() {
    const pillsEl = document.getElementById('mot-clinic-pills');
    const mount = document.getElementById('mot-clinic-mount');
    const scoreEl = document.getElementById('mot-clinic-score');
    if (!pillsEl || !mount) return;

    const solvedCount = motClinicState.answers.filter((a, i) => a === motClinicProblems[i].correct).length;
    if (scoreEl) scoreEl.textContent = `已通关 ${solvedCount} / ${motClinicProblems.length}`;

    pillsEl.innerHTML = motClinicProblems
      .map((p, i) => {
        const done = motClinicState.answers[i] === p.correct;
        const active = i === motClinicState.idx;
        return `<button type="button" class="clinic-pill-btn ${active ? 'is-active' : ''}" data-mot-q="${i}">${done ? '✅ ' : ''}母题 ${i + 1}</button>`;
      })
      .join('');

    pillsEl.querySelectorAll('[data-mot-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        motClinicState.idx = parseInt(btn.getAttribute('data-mot-q'), 10);
        renderMotClinic();
      });
    });

    const idx = motClinicState.idx;
    const prob = motClinicProblems[idx];
    const hLvl = motClinicState.hintLevel[idx];
    const picked = motClinicState.answers[idx];
    const isCorrect = picked === prob.correct;

    mount.innerHTML = `
      <div class="clinic-card">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="tag-pill">${prob.tag}</span>
            <h3 class="text-sm font-bold mt-1">${prob.title}</h3>
          </div>
          <div class="scaffold-bar" style="margin-bottom:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-mhlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-mhlvl="2">② 联想模型</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-mhlvl="3">③ 破题结论</button>
          </div>
        </div>

        <div class="lab-layout">
          <div class="canvas-frame">
            <canvas id="canvas-mot-clinic" aria-label="图形的运动破题诊所示意图"></canvas>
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
                  return `<button type="button" class="${cls}" data-mopt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${opt}</button>`;
                })
                .join('')}
            </div>

            ${
              picked !== null
                ? `<div class="callout-box ${isCorrect ? 'is-success' : 'is-danger'}">${isCorrect ? prob.explain : '❌ 再检查一下刚体变换的不变量！可以点击上方 3 级脚手架拆解。'}</div>`
                : ''
            }

            <div class="flex justify-between items-center pt-1">
              <button type="button" id="btn-mot-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
              <button type="button" id="btn-mot-clinic-next" class="primary-next-btn" ${idx === motClinicProblems.length - 1 ? 'disabled' : ''}>下一题 →</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const c = document.getElementById('canvas-mot-clinic');
    if (c) {
      const { ctx, width, height } = setupHiDPICanvas(c, 220);
      const colors = getThemeColors();
      ctx.clearRect(0, 0, width, height);
      prob.draw(ctx, width, height, colors, hLvl);
    }

    mount.querySelectorAll('[data-mhlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-mhlvl'), 10);
        motClinicState.hintLevel[idx] = motClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderMotClinic();
      });
    });

    mount.querySelectorAll('[data-mopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-mopt'), 10);
        motClinicState.answers[idx] = oi;
        if (oi === prob.correct) markMotMilestone(`mot_q_${idx}`);
        renderMotClinic();
      });
    });

    document.getElementById('btn-mot-clinic-prev')?.addEventListener('click', () => {
      if (motClinicState.idx > 0) {
        motClinicState.idx--;
        renderMotClinic();
      }
    });

    document.getElementById('btn-mot-clinic-next')?.addEventListener('click', () => {
      if (motClinicState.idx < motClinicProblems.length - 1) {
        motClinicState.idx++;
        renderMotClinic();
      }
    });
  }

  // =========================================================================
  // Van Hiele Proof Scaffolds
  // =========================================================================
  function initMotProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('mot1-proof-scaffold', {
      level1: "将 △ABC 绕点 A 逆时针旋转 60° 得到 △AB'C'，求证 △ABB' 是等边三角形。",
      level2: '利用旋转的两大核心性质：到旋转中心距离相等 + 旋转角等于 60°！',
      level3: '在画布切到「旋转」模式，点击「🧲 中心磁吸点 A」并把角度调到 60°！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          mot1State.mode = 'rotate';
          mot1State.rotDeg = 60;
          mot1State.rotOx = 0.56;
          mot1State.rotOy = 0.64;
          drawMotStage1();
        }
      },
      steps: [
        { prefix: "∵ △AB'C' 由 △ABC 绕点 A 旋转得到，∴ AB =", choices: ["AB'", "BC'", 'AC'], correct: 0, suffix: '；', feedback: '对应点到旋转中心距离相等！' },
        { prefix: "且旋转角 ∠BAB' =", choices: ['90°', '60°', '180°'], correct: 1, suffix: '；', feedback: '每对对应点连线夹角等于旋转角！' },
        { prefix: "∴ 有一个角为 60° 的等腰 △ABB' 是", choices: ['直角三角形', '等边三角形', '钝角三角形'], correct: 1, suffix: '。', feedback: '与七下 18 章完美衔接！' }
      ]
    });

    window.mountGeometryProofScaffold('mot2-proof-scaffold', {
      level1: "已知点 A 与 A' 关于直线 l 成轴对称，点 P 为直线 l 上任意一点，求证 PA = PA'。",
      level2: '利用轴对称性质：对称轴 l 垂直平分对应点连线 AA\'！',
      level3: '在上方画布把翻折拉到 100%，观察对称轴 l 与 AA\' 的垂直平分关系！',
      steps: [
        { prefix: "∵ A 与 A' 关于直线 l 对称，∴ 直线 l 是线段 AA' 的", choices: ['角平分线', '垂直平分线', '平行线'], correct: 1, suffix: '；', feedback: '轴对称核心性质！' },
        { prefix: "∵ 点 P 在垂直平分线 l 上，∴ PA =", choices: ["PA'", "AA'", 'l'], correct: 0, suffix: '。', feedback: '将军饮马化折为直的基石！' }
      ]
    });

    window.mountGeometryProofScaffold('mot3-proof-scaffold', {
      level1: "已知 △A'B'C' 由 △ABC 绕未知中心 O 旋转得到，说明如何尺规确定点 O。",
      level2: '抓住旋转不变量：O 到 A、A\' 等距，且 O 到 B、B\' 等距！',
      level3: '在画布切到「反找旋转中心」点击步骤 ③ 查看双中垂线交点！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          mot3State.mode = 'finder';
          mot3State.finderStep = 2;
          drawMotStage3();
        }
      },
      steps: [
        { prefix: "∵ OA = OA'，由垂直平分线逆定理知，点 O 必在线段 AA' 的", choices: ['垂线上', '垂直平分线上', '延长线上'], correct: 1, suffix: '；', feedback: '到两端点等距必在中垂线上！' },
        { prefix: "同理点 O 也在 BB' 的垂直平分线上，∴ 两垂直平分线的", choices: ['交点', '中点', '平行线'], correct: 0, suffix: ' 即为旋转中心 O！', feedback: '精准定位！' }
      ]
    });
  }

  // =========================================================================
  // Stage Tabs & Lifecycle
  // =========================================================================
  function initMotNavigation() {
    function switchMotStage(id) {
      document.querySelectorAll('.mot-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-mot-stage') === id);
      });
      document.querySelectorAll('.mot-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'mot-stage-1') {
        markMotMilestone('mot_s1');
        requestAnimationFrame(drawMotStage1);
      } else if (id === 'mot-stage-2') {
        markMotMilestone('mot_s2');
        requestAnimationFrame(drawMotStage2);
      } else if (id === 'mot-stage-3') {
        markMotMilestone('mot_s3');
        requestAnimationFrame(drawMotStage3);
      } else if (id === 'mot-stage-4') {
        markMotMilestone('mot_s4');
        requestAnimationFrame(renderMotClinic);
      }
    }

    document.querySelectorAll('.mot-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchMotStage(t.getAttribute('data-mot-stage')));
    });

    document.querySelectorAll('[data-goto-mot-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchMotStage(btn.getAttribute('data-goto-mot-stage'));
        document.getElementById('mot-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawMotAll() {
    updateMotProgress();
    drawMotStage1();
    drawMotStage2();
    drawMotStage3();
    renderMotClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMotNavigation();
    initMotStage1();
    initMotStage2();
    initMotStage3();
    renderMotClinic();
    initMotProofScaffolds();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawMotAll));
      ['canvas-mot1', 'canvas-mot2', 'canvas-mot3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawMotAll);
    }

    window.addEventListener('themechange', redrawMotAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawMotAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
