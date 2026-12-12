/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题十：八年级下册 第24章《平面直角坐标系与几何综合》
 * 涵盖：象限符号与轴对称/中心对称坐标 · 平移加减口诀 · 两点距离与中点公式 · 一线三垂直90°旋转坐标(-b,a) · 平行四边形第四顶点三解分类讨论 · 5道高频母题诊所
 */
(function () {
  'use strict';

  const DEG = Math.PI / 180;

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
      ctx.font = '700 12px system-ui, -apple-system, sans-serif';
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

  /**
   * Draw full Cartesian axes + integer grid and return world<->screen converters
   */
  function drawCartesianPlane(ctx, width, height, xRange, yRange, colors, opts = {}) {
    const padL = 22;
    const padR = 22;
    const padT = 20;
    const padB = 20;
    const spanX = xRange[1] - xRange[0];
    const spanY = yRange[1] - yRange[0];
    const unit = Math.min((width - padL - padR) / spanX, (height - padT - padB) / spanY);
    const ox = width * 0.5 - ((xRange[0] + xRange[1]) / 2) * unit;
    const oy = height * 0.5 + ((yRange[0] + yRange[1]) / 2) * unit;

    const toPx = (wx, wy) => ({ x: ox + wx * unit, y: oy - wy * unit });
    const toWorld = (px, py) => ({ x: (px - ox) / unit, y: (oy - py) / unit });

    // Grid lines
    ctx.save();
    ctx.strokeStyle = colors.border;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1;
    for (let x = Math.ceil(xRange[0]); x <= Math.floor(xRange[1]); x++) {
      const px = ox + x * unit;
      ctx.beginPath();
      ctx.moveTo(px, oy - yRange[1] * unit);
      ctx.lineTo(px, oy - yRange[0] * unit);
      ctx.stroke();
    }
    for (let y = Math.ceil(yRange[0]); y <= Math.floor(yRange[1]); y++) {
      const py = oy - y * unit;
      ctx.beginPath();
      ctx.moveTo(ox + xRange[0] * unit, py);
      ctx.lineTo(ox + xRange[1] * unit, py);
      ctx.stroke();
    }
    ctx.restore();

    // Axes
    const xMinPx = ox + xRange[0] * unit - 6;
    const xMaxPx = ox + xRange[1] * unit + 8;
    const yMinPx = oy - yRange[0] * unit + 6;
    const yMaxPx = oy - yRange[1] * unit - 8;

    drawSegment(ctx, { x: xMinPx, y: oy }, { x: xMaxPx, y: oy }, colors.fg, 1.9);
    drawSegment(ctx, { x: ox, y: yMinPx }, { x: ox, y: yMaxPx }, colors.fg, 1.9);

    // Axis arrows & labels
    ctx.save();
    ctx.fillStyle = colors.fg;
    ctx.beginPath();
    ctx.moveTo(xMaxPx + 5, oy);
    ctx.lineTo(xMaxPx - 3, oy - 4);
    ctx.lineTo(xMaxPx - 3, oy + 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(ox, yMaxPx - 5);
    ctx.lineTo(ox - 4, yMaxPx + 3);
    ctx.lineTo(ox + 4, yMaxPx + 3);
    ctx.closePath();
    ctx.fill();

    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = colors.muted;
    ctx.textAlign = 'right';
    ctx.fillText('x', xMaxPx + 2, oy + 15);
    ctx.textAlign = 'left';
    ctx.fillText('y', ox + 8, yMaxPx + 6);
    ctx.fillText('O', ox - 14, oy + 14);

    // Subtle integer ticks every 2 units
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let x = Math.ceil(xRange[0]); x <= Math.floor(xRange[1]); x++) {
      if (x !== 0 && x % 2 === 0) ctx.fillText(String(x), ox + x * unit, oy + 15);
    }
    ctx.textAlign = 'right';
    for (let y = Math.ceil(yRange[0]); y <= Math.floor(yRange[1]); y++) {
      if (y !== 0 && y % 2 === 0) ctx.fillText(String(y), ox - 6, oy - y * unit + 4);
    }

    if (opts.showQuadrants) {
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.globalAlpha = 0.45;
      ctx.textAlign = 'center';
      ctx.fillText('第一象限 (+,+)', ox + xRange[1] * 0.55 * unit, oy - yRange[1] * 0.78 * unit);
      ctx.fillText('第二象限 (−,+)', ox + xRange[0] * 0.55 * unit, oy - yRange[1] * 0.78 * unit);
      ctx.fillText('第三象限 (−,−)', ox + xRange[0] * 0.55 * unit, oy - yRange[0] * 0.78 * unit);
      ctx.fillText('第四象限 (+,−)', ox + xRange[1] * 0.55 * unit, oy - yRange[0] * 0.78 * unit);
    }
    ctx.restore();

    return { ox, oy, unit, toPx, toWorld };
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

  function fmtCoord(x, y) {
    const fx = Number.isInteger(x) ? String(x) : x.toFixed(1);
    const fy = Number.isInteger(y) ? String(y) : y.toFixed(1);
    return `(${fx}, ${fy})`;
  }

  // =========================================================================
  // Progress Tracking (Topic 10: 平面直角坐标系)
  // =========================================================================
  const crdMilestones = new Set(['crd_s1']);
  const CRD_TOTAL = 9;

  function markCrdMilestone(key) {
    crdMilestones.add(key);
    updateCrdProgress();
  }

  function updateCrdProgress() {
    if (document.documentElement.getAttribute('data-active-topic') !== 'coord') return;
    const count = crdMilestones.size;
    const pct = Math.min(100, Math.round((count / CRD_TOTAL) * 100));
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${CRD_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // COORD STAGE 1: 象限与对称坐标镜像 (P 自由拖动) & 平移加减法则
  // =========================================================================
  const crd1State = {
    mode: 'sym', // 'sym' | 'shift'
    px: -3,
    py: 4,
    showSymX: true,
    showSymY: true,
    showSymO: true,
    shiftDx: 3,
    shiftDy: -2,
    draggingP: false,
    lastPlane: null
  };

  function drawCrdStage1() {
    const canvas = document.getElementById('canvas-crd1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const plane = drawCartesianPlane(ctx, width, height, [-6, 6], [-5, 5], colors, { showQuadrants: crd1State.mode === 'sym' });
    crd1State.lastPlane = plane;

    if (crd1State.mode === 'sym') {
      drawCrd1Sym(ctx, plane, colors);
    } else {
      drawCrd1Shift(ctx, plane, colors);
    }
  }

  function drawCrd1Sym(ctx, plane, colors) {
    const { px, py } = crd1State;
    const P = plane.toPx(px, py);
    const PxAxis = plane.toPx(px, 0);
    const PyAxis = plane.toPx(0, py);

    // Distance segments to x-axis (|y|) and y-axis (|x|) — highlight anti-trap!
    drawSegment(ctx, P, PxAxis, colors.coral, 2.2, [4, 3]);
    drawSegment(ctx, P, PyAxis, colors.blue, 2.2, [4, 3]);
    if (Math.abs(py) >= 1) drawMidLabel(ctx, P, PxAxis, `到x轴=|y|=${Math.abs(py)}`, colors.coral, 46, px < 0 ? -1 : 1);
    if (Math.abs(px) >= 1) drawMidLabel(ctx, P, PyAxis, `到y轴=|x|=${Math.abs(px)}`, colors.blue, 14, py >= 0 ? -1 : 1);

    if (crd1State.showSymX) {
      const Qx = plane.toPx(px, -py);
      drawSegment(ctx, P, Qx, colors.amber, 1.5, [4, 4]);
      drawPoint(ctx, Qx.x, Qx.y, `x轴对称${fmtCoord(px, -py)}`, colors.amber, { radius: 5, ox: 0, oy: py >= 0 ? 16 : -16 });
    }
    if (crd1State.showSymY) {
      const Qy = plane.toPx(-px, py);
      drawSegment(ctx, P, Qy, colors.teal, 1.5, [4, 4]);
      drawPoint(ctx, Qy.x, Qy.y, `y轴对称${fmtCoord(-px, py)}`, colors.teal, { radius: 5, ox: 0, oy: py >= 0 ? -16 : 16 });
    }
    if (crd1State.showSymO) {
      const Qo = plane.toPx(-px, -py);
      drawSegment(ctx, P, Qo, colors.emerald, 1.6, [5, 4]);
      drawPoint(ctx, Qo.x, Qo.y, `原点对称${fmtCoord(-px, -py)}`, colors.emerald, { radius: 5, ox: 0, oy: py >= 0 ? 16 : -16 });
    }

    drawPoint(ctx, P.x, P.y, `P${fmtCoord(px, py)} (拖我)`, colors.coral, {
      radius: 6.5,
      draggable: true,
      ox: 0,
      oy: py >= 0 ? -18 : 18
    });

    const quad =
      px === 0 && py === 0
        ? '原点 (不属于任何象限!)'
        : px === 0
        ? 'y 轴上 (不属于象限!)'
        : py === 0
        ? 'x 轴上 (不属于象限!)'
        : px > 0 && py > 0
        ? '第一象限 (+,+)'
        : px < 0 && py > 0
        ? '第二象限 (−,+)'
        : px < 0 && py < 0
        ? '第三象限 (−,−)'
        : '第四象限 (+,−)';

    renderInvariants('crd1-invariants', [
      { label: '当前位置 P', val: `${fmtCoord(px, py)} · ${quad}`, highlight: px === 0 || py === 0 },
      { label: '到 x 轴距离 (= |y|!)', val: String(Math.abs(py)), highlight: true },
      { label: '到 y 轴距离 (= |x|!)', val: String(Math.abs(px)), highlight: true },
      { label: '原点对称 P_O', val: fmtCoord(-px, -py), highlight: false }
    ]);

    setSnapBadge(
      'crd1-snap-badge',
      px === 0 || py === 0,
      px === 0 || py === 0
        ? `⚠️ 边界防坑：P${fmtCoord(px, py)} 落在坐标轴上，坐标轴上的点不属于任何象限！`
        : `✅ 对称口诀：关于谁对称，谁的坐标就不变！关于 x 轴 ⇒ ${fmtCoord(px, -py)}；关于 y 轴 ⇒ ${fmtCoord(-px, py)}；关于原点 ⇒ 全变号 ${fmtCoord(-px, -py)}！`
    );

    const insight = document.getElementById('crd1-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🚨 八下坐标系头号易错点（距离反着看！）：</strong><br>` +
        `点 <code>P${fmtCoord(px, py)}</code> 到 <strong>x 轴</strong>的距离看的是竖直高度 <strong><code>|y| = ${Math.abs(py)}</code></strong>（不是 |x|！）；到 <strong>y 轴</strong>的距离看的是水平宽度 <strong><code>|x| = ${Math.abs(px)}</code></strong>！`;
    }
  }

  function drawCrd1Shift(ctx, plane, colors) {
    const tri = [
      { name: 'A', x: -4, y: 1 },
      { name: 'B', x: -1, y: 1 },
      { name: 'C', x: -3, y: 4 }
    ];
    const tri2 = tri.map((p) => ({ name: `${p.name}'`, x: p.x + crd1State.shiftDx, y: p.y + crd1State.shiftDy }));

    const pts1 = tri.map((p) => plane.toPx(p.x, p.y));
    const pts2 = tri2.map((p) => plane.toPx(p.x, p.y));

    drawPolygonFill(ctx, pts1, colors.blue, 0.16);
    drawPolygonStroke(ctx, pts1, colors.blue, 2.5);
    drawPolygonFill(ctx, pts2, colors.emerald, 0.2);
    drawPolygonStroke(ctx, pts2, colors.emerald, 2.6);

    for (let i = 0; i < 3; i++) {
      drawSegment(ctx, pts1[i], pts2[i], colors.amber, 1.6, [5, 3]);
      drawPoint(ctx, pts1[i].x, pts1[i].y, `${tri[i].name}${fmtCoord(tri[i].x, tri[i].y)}`, colors.blue, { radius: 4.5, ox: 0, oy: i === 2 ? -14 : 15 });
      drawPoint(ctx, pts2[i].x, pts2[i].y, `${tri2[i].name}${fmtCoord(tri2[i].x, tri2[i].y)}`, colors.emerald, { radius: 4.5, ox: 0, oy: i === 2 ? -14 : 15 });
    }

    renderInvariants('crd1-invariants', [
      { label: '水平平移 Δx', val: crd1State.shiftDx >= 0 ? `右移 +${crd1State.shiftDx}` : `左移 ${crd1State.shiftDx}`, highlight: true },
      { label: '竖直平移 Δy', val: crd1State.shiftDy >= 0 ? `上移 +${crd1State.shiftDy}` : `下移 ${crd1State.shiftDy}`, highlight: true },
      { label: "A → A' 变换", val: `(-4,1) → ${fmtCoord(tri2[0].x, tri2[0].y)}`, highlight: false },
      { label: '面积守恒', val: 'S = 4.5 (全等不变)', highlight: false }
    ]);

    setSnapBadge(
      'crd1-snap-badge',
      true,
      `➡️ 平移坐标口诀【右加左减，上加下减】：每个顶点统一变为 (x ${crd1State.shiftDx >= 0 ? '+' : '−'} ${Math.abs(crd1State.shiftDx)}, y ${crd1State.shiftDy >= 0 ? '+' : '−'} ${Math.abs(crd1State.shiftDy)})！`
    );

    const insight = document.getElementById('crd1-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>📌 坐标平移铁律：</strong>图形平移与点平移完全一致——<strong>右加左减改横坐标 x，上加下减改纵坐标 y</strong>！拖动滑块对照 <code>A、B、C</code> 与 <code>A'、B'、C'</code> 的同步变化。`;
    }
  }

  function initCrdStage1() {
    document.querySelectorAll('.crd1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        crd1State.mode = btn.getAttribute('data-crd1');
        document.querySelectorAll('.crd1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('crd1-pane-sym')?.classList.toggle('hidden', crd1State.mode !== 'sym');
        document.getElementById('crd1-pane-shift')?.classList.toggle('hidden', crd1State.mode !== 'shift');
        markCrdMilestone(`crd1_${crd1State.mode}`);
        drawCrdStage1();
      });
    });

    document.getElementById('btn-crd1-symx')?.addEventListener('click', (e) => {
      crd1State.showSymX = !crd1State.showSymX;
      e.target.classList.toggle('is-active', crd1State.showSymX);
      drawCrdStage1();
    });
    document.getElementById('btn-crd1-symy')?.addEventListener('click', (e) => {
      crd1State.showSymY = !crd1State.showSymY;
      e.target.classList.toggle('is-active', crd1State.showSymY);
      drawCrdStage1();
    });
    document.getElementById('btn-crd1-symo')?.addEventListener('click', (e) => {
      crd1State.showSymO = !crd1State.showSymO;
      e.target.classList.toggle('is-active', crd1State.showSymO);
      drawCrdStage1();
    });
    document.getElementById('btn-crd1-reset')?.addEventListener('click', () => {
      crd1State.px = -3;
      crd1State.py = 4;
      drawCrdStage1();
    });

    const dxSl = document.getElementById('crd1-dx');
    const dxVal = document.getElementById('crd1-dx-val');
    const dySl = document.getElementById('crd1-dy');
    const dyVal = document.getElementById('crd1-dy-val');
    dxSl?.addEventListener('input', () => {
      crd1State.shiftDx = parseInt(dxSl.value, 10);
      if (dxVal) dxVal.textContent = crd1State.shiftDx >= 0 ? `右移 +${crd1State.shiftDx}` : `左移 ${crd1State.shiftDx}`;
      drawCrdStage1();
    });
    dySl?.addEventListener('input', () => {
      crd1State.shiftDy = parseInt(dySl.value, 10);
      if (dyVal) dyVal.textContent = crd1State.shiftDy >= 0 ? `上移 +${crd1State.shiftDy}` : `下移 ${crd1State.shiftDy}`;
      drawCrdStage1();
    });

    const canvas = document.getElementById('canvas-crd1');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        if (crd1State.mode !== 'sym' || !crd1State.lastPlane) return;
        const pos = getPointerPos(canvas, e);
        const Ppx = crd1State.lastPlane.toPx(crd1State.px, crd1State.py);
        if (dist(pos, Ppx) < 34) {
          crd1State.draggingP = true;
          e.preventDefault();
        }
      };
      const onMove = (e) => {
        if (!crd1State.draggingP || !crd1State.lastPlane) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const w = crd1State.lastPlane.toWorld(pos.x, pos.y);
        crd1State.px = Math.max(-5, Math.min(5, Math.round(w.x)));
        crd1State.py = Math.max(-4, Math.min(4, Math.round(w.y)));
        drawCrdStage1();
      };
      const onUp = () => {
        crd1State.draggingP = false;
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
  // COORD STAGE 2: 两点间距离与中点公式 & 一线三垂直 90° 旋转坐标 (-b, a)
  // =========================================================================
  const crd2State = {
    mode: 'dist', // 'dist' | 'rot90'
    ax: -1,
    ay: -1,
    bx: 3,
    by: 2,
    draggingWhich: null, // 'A' | 'B' | 'K'
    kAx: 3,
    kAy: 1,
    rotPct: 100,
    lastPlane: null
  };

  function drawCrdStage2() {
    const canvas = document.getElementById('canvas-crd2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const plane = drawCartesianPlane(ctx, width, height, [-5, 5], [-4, 5], colors);
    crd2State.lastPlane = plane;

    if (crd2State.mode === 'dist') {
      drawCrd2Dist(ctx, plane, colors);
    } else {
      drawCrd2Rot90(ctx, plane, colors);
    }
  }

  function drawCrd2Dist(ctx, plane, colors) {
    const A = plane.toPx(crd2State.ax, crd2State.ay);
    const B = plane.toPx(crd2State.bx, crd2State.by);
    const C = plane.toPx(crd2State.bx, crd2State.ay);
    const mx = (crd2State.ax + crd2State.bx) / 2;
    const my = (crd2State.ay + crd2State.by) / 2;
    const M = plane.toPx(mx, my);

    const dx = Math.abs(crd2State.bx - crd2State.ax);
    const dy = Math.abs(crd2State.by - crd2State.ay);
    const d2 = dx * dx + dy * dy;
    const d = Math.sqrt(d2);
    const isIntPyth = Number.isInteger(d) && dx > 0 && dy > 0;

    if (dx > 0 && dy > 0) {
      drawPolygonFill(ctx, [A, C, B], isIntPyth ? colors.emerald : colors.blue, 0.14);
      drawSegment(ctx, A, C, colors.teal, 2.5, [5, 3]);
      drawSegment(ctx, C, B, colors.amber, 2.5, [5, 3]);
      drawRightAngleMark(ctx, C, A, B, 10, colors.fg);
      drawMidLabel(ctx, A, C, `Δx=${dx}`, colors.teal, 16, crd2State.by >= crd2State.ay ? 1 : -1);
      drawMidLabel(ctx, C, B, `Δy=${dy}`, colors.amber, 24, crd2State.bx >= crd2State.ax ? 1 : -1);
    }

    drawSegment(ctx, A, B, colors.coral, 3.2);
    drawMidLabel(ctx, A, B, isIntPyth ? `d = ${d} (整数勾股!)` : `d = √${d2} ≈ ${d.toFixed(2)}`, colors.coral, 18, -1);

    drawPoint(ctx, M.x, M.y, `中点M${fmtCoord(mx, my)}`, colors.emerald, { radius: 5, ox: 0, oy: -16 });
    drawPoint(ctx, A.x, A.y, `A${fmtCoord(crd2State.ax, crd2State.ay)}`, colors.blue, { radius: 6.5, draggable: true, ox: -8, oy: 18 });
    drawPoint(ctx, B.x, B.y, `B${fmtCoord(crd2State.bx, crd2State.by)}`, colors.coral, { radius: 6.5, draggable: true, ox: 8, oy: -16 });

    renderInvariants('crd2-invariants', [
      { label: '水平差 |x₁−x₂|', val: String(dx), highlight: false },
      { label: '竖直差 |y₁−y₂|', val: String(dy), highlight: false },
      { label: '两点距离 d', val: isIntPyth ? `${d} (勾股数!)` : `√${d2} ≈ ${d.toFixed(2)}`, highlight: true },
      { label: '中点坐标 M', val: fmtCoord(mx, my), highlight: true }
    ]);

    setSnapBadge(
      'crd2-snap-badge',
      isIntPyth,
      isIntPyth
        ? `🧲 发现整数勾股距离（${dx}-${dy}-${d}）！两点间距离公式本质就是坐标系里的勾股定理！`
        : `👆 自由拖动蓝点 A 或红点 B（整点自动磁吸），看勾股直角三角形与中点 M 实时联动！`
    );

    const insight = document.getElementById('crd2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>📏 坐标系两大必备公式（八下 24 章）：</strong><br>` +
        `① <strong>两点距离公式</strong>：<code>AB = √[(x₁−x₂)² + (y₁−y₂)²] = √(${dx}² + ${dy}²) = ${isIntPyth ? d : '√' + d2}</code>；<br>` +
        `② <strong>中点坐标公式</strong>：横纵坐标分别求平均 ⇒ <strong><code>M = ((x₁+x₂)/2, (y₁+y₂)/2) = ${fmtCoord(mx, my)}</code></strong>！`;
    }
  }

  function drawCrd2Rot90(ctx, plane, colors) {
    const a = crd2State.kAx;
    const b = crd2State.kAy;
    const t = crd2State.rotPct / 100;
    const ang = t * 90 * DEG;

    const O = plane.toPx(0, 0);
    const A = plane.toPx(a, b);
    const H1 = plane.toPx(a, 0);

    // Rotate (a, b) CCW by ang in math coords: (a cos - b sin, a sin + b cos)
    const bx = a * Math.cos(ang) - b * Math.sin(ang);
    const by = a * Math.sin(ang) + b * Math.cos(ang);
    const B = plane.toPx(bx, by);
    const H2 = plane.toPx(bx, 0);

    // Original K-leg triangle O H1 A
    drawPolygonFill(ctx, [O, H1, A], colors.blue, 0.16);
    drawSegment(ctx, O, A, colors.blue, 3.0);
    drawSegment(ctx, A, H1, colors.blue, 2.0, [4, 3]);
    drawRightAngleMark(ctx, H1, O, A, 9, colors.blue);

    // Rotated triangle
    drawPolygonFill(ctx, [O, H2, B], colors.emerald, 0.18);
    drawSegment(ctx, O, B, colors.emerald, 3.0);
    if (t > 0.92) {
      drawSegment(ctx, B, H2, colors.emerald, 2.0, [4, 3]);
      drawRightAngleMark(ctx, H2, O, B, 9, colors.emerald);
      drawRightAngleMark(ctx, O, A, B, 11, colors.amber);
    }

    // Circular arc from A to B
    const rPx = dist(O, A);
    const a1 = Math.atan2(A.y - O.y, A.x - O.x);
    const a2 = a1 - ang;
    ctx.save();
    ctx.beginPath();
    ctx.arc(O.x, O.y, rPx, a1, a2, true);
    ctx.strokeStyle = colors.amber;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.restore();

    drawPoint(ctx, A.x, A.y, `A${fmtCoord(a, b)} (拖我)`, colors.coral, { radius: 6.5, draggable: true, ox: 14, oy: -14 });
    drawPoint(ctx, B.x, B.y, t > 0.95 ? `B${fmtCoord(-b, a)}!` : `B`, colors.emerald, { radius: 5.5, ox: -16, oy: -14 });

    renderInvariants('crd2-invariants', [
      { label: '原点 O → A', val: fmtCoord(a, b), highlight: false },
      { label: '逆时针转 90° 得 B', val: fmtCoord(-b, a), highlight: t > 0.95 },
      { label: '顺时针转 90° 口诀', val: fmtCoord(b, -a), highlight: false },
      { label: '证明依据', val: '一线三垂直 (AAS全等!)', highlight: true }
    ]);

    setSnapBadge(
      'crd2-snap-badge',
      t > 0.95,
      t > 0.95
        ? `⚡ 坐标秒杀神技：A(${a}, ${b}) 绕原点逆时针转 90°，横纵互换、前加负号 ⇒ B(${-b}, ${a})！直接秒杀所有等腰直角/正方形压轴！`
        : '🔄 把旋转进度拉到 100%，看两个全等直角三角形（一线三垂直）如何一键证出 (−b, a)！'
    );

    const insight = document.getElementById('crd2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🔥 上海中考 24/25 题最爽秒杀口诀（90° 旋转坐标）：</strong><br>` +
        `由一线三垂直全等 <code>Rt△OH₁A ≌ Rt△H₂OB</code>：横竖直角边互换 ⇒ 向量 <code>(a, b)</code> <strong>逆时针转 90° 变 <code>(−b, a)</code></strong>，<strong>顺时针转 90° 变 <code>(b, −a)</code></strong>！`;
    }
  }

  function initCrdStage2() {
    document.querySelectorAll('.crd2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        crd2State.mode = btn.getAttribute('data-crd2');
        document.querySelectorAll('.crd2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('crd2-pane-dist')?.classList.toggle('hidden', crd2State.mode !== 'dist');
        document.getElementById('crd2-pane-rot90')?.classList.toggle('hidden', crd2State.mode !== 'rot90');
        markCrdMilestone(`crd2_${crd2State.mode}`);
        drawCrdStage2();
      });
    });

    document.getElementById('btn-crd2-345')?.addEventListener('click', () => {
      crd2State.ax = -1;
      crd2State.ay = -1;
      crd2State.bx = 3;
      crd2State.by = 2;
      drawCrdStage2();
    });

    const rSl = document.getElementById('crd2-rot');
    const rVal = document.getElementById('crd2-rot-val');
    rSl?.addEventListener('input', () => {
      crd2State.rotPct = parseInt(rSl.value, 10);
      if (rVal) rVal.textContent = `${Math.round((crd2State.rotPct / 100) * 90)}°`;
      drawCrdStage2();
    });

    document.getElementById('btn-crd2-rplay')?.addEventListener('click', () => {
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        crd2State.rotPct = p;
        if (rSl) rSl.value = String(p);
        if (rVal) rVal.textContent = `${Math.round((p / 100) * 90)}°`;
        drawCrdStage2();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    const canvas = document.getElementById('canvas-crd2');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        if (!crd2State.lastPlane) return;
        const pos = getPointerPos(canvas, e);
        if (crd2State.mode === 'dist') {
          const Apx = crd2State.lastPlane.toPx(crd2State.ax, crd2State.ay);
          const Bpx = crd2State.lastPlane.toPx(crd2State.bx, crd2State.by);
          if (dist(pos, Apx) < 30) crd2State.draggingWhich = 'A';
          else if (dist(pos, Bpx) < 30) crd2State.draggingWhich = 'B';
        } else {
          const Kpx = crd2State.lastPlane.toPx(crd2State.kAx, crd2State.kAy);
          if (dist(pos, Kpx) < 34) crd2State.draggingWhich = 'K';
        }
        if (crd2State.draggingWhich) e.preventDefault();
      };
      const onMove = (e) => {
        if (!crd2State.draggingWhich || !crd2State.lastPlane) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const w = crd2State.lastPlane.toWorld(pos.x, pos.y);
        const ix = Math.max(-4, Math.min(4, Math.round(w.x)));
        const iy = Math.max(-3, Math.min(4, Math.round(w.y)));
        if (crd2State.draggingWhich === 'A') {
          crd2State.ax = ix;
          crd2State.ay = iy;
        } else if (crd2State.draggingWhich === 'B') {
          crd2State.bx = ix;
          crd2State.by = iy;
        } else if (crd2State.draggingWhich === 'K') {
          crd2State.kAx = Math.max(1, Math.min(4, ix));
          crd2State.kAy = Math.max(1, Math.min(4, iy));
        }
        drawCrdStage2();
      };
      const onUp = () => {
        crd2State.draggingWhich = null;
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
  // COORD STAGE 3: 平行四边形第四顶点“三解分类讨论”（中考 24/25 压轴！）
  // =========================================================================
  const crd3State = {
    A: { x: -1, y: 0 },
    B: { x: 2, y: 0 },
    C: { x: 0, y: 2 },
    viewMode: 'all', // 'all' | 'd1' | 'd2' | 'd3'
    dragging: null,
    lastPlane: null
  };

  function drawCrdStage3() {
    const canvas = document.getElementById('canvas-crd3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const plane = drawCartesianPlane(ctx, width, height, [-6, 6], [-4, 5], colors);
    crd3State.lastPlane = plane;

    const { A, B, C, viewMode } = crd3State;
    // Three solutions by diagonal midpoint equality:
    const D1 = { x: B.x + C.x - A.x, y: B.y + C.y - A.y }; // BC is diagonal (ABDC)
    const D2 = { x: A.x + C.x - B.x, y: A.y + C.y - B.y }; // AC is diagonal (ABCD2 -> AD2CB)
    const D3 = { x: A.x + B.x - C.x, y: A.y + B.y - C.y }; // AB is diagonal (ACBD3)

    const pA = plane.toPx(A.x, A.y);
    const pB = plane.toPx(B.x, B.y);
    const pC = plane.toPx(C.x, C.y);
    const pD1 = plane.toPx(D1.x, D1.y);
    const pD2 = plane.toPx(D2.x, D2.y);
    const pD3 = plane.toPx(D3.x, D3.y);

    // Draw selected parallelogram(s)
    if (viewMode === 'all' || viewMode === 'd1') {
      drawPolygonFill(ctx, [pA, pB, pD1, pC], colors.emerald, viewMode === 'all' ? 0.14 : 0.22);
      drawPolygonStroke(ctx, [pA, pB, pD1, pC], colors.emerald, 2.2, viewMode === 'all' ? [5, 3] : []);
      if (viewMode === 'd1') {
        drawSegment(ctx, pB, pC, colors.amber, 2.2, [5, 3]);
        drawSegment(ctx, pA, pD1, colors.amber, 2.2, [5, 3]);
      }
      drawPoint(ctx, pD1.x, pD1.y, `D₁${fmtCoord(D1.x, D1.y)}`, colors.emerald, { radius: 5.5, ox: 0, oy: -16 });
    }
    if (viewMode === 'all' || viewMode === 'd2') {
      drawPolygonFill(ctx, [pA, pD2, pC, pB], colors.blue, viewMode === 'all' ? 0.14 : 0.22);
      drawPolygonStroke(ctx, [pA, pD2, pC, pB], colors.blue, 2.2, viewMode === 'all' ? [5, 3] : []);
      if (viewMode === 'd2') {
        drawSegment(ctx, pA, pC, colors.amber, 2.2, [5, 3]);
        drawSegment(ctx, pB, pD2, colors.amber, 2.2, [5, 3]);
      }
      drawPoint(ctx, pD2.x, pD2.y, `D₂${fmtCoord(D2.x, D2.y)}`, colors.blue, { radius: 5.5, ox: 0, oy: -16 });
    }
    if (viewMode === 'all' || viewMode === 'd3') {
      drawPolygonFill(ctx, [pA, pD3, pB, pC], colors.coral, viewMode === 'all' ? 0.14 : 0.22);
      drawPolygonStroke(ctx, [pA, pD3, pB, pC], colors.coral, 2.2, viewMode === 'all' ? [5, 3] : []);
      if (viewMode === 'd3') {
        drawSegment(ctx, pA, pB, colors.amber, 2.2, [5, 3]);
        drawSegment(ctx, pC, pD3, colors.amber, 2.2, [5, 3]);
      }
      drawPoint(ctx, pD3.x, pD3.y, `D₃${fmtCoord(D3.x, D3.y)}`, colors.coral, { radius: 5.5, ox: 0, oy: 18 });
    }

    // Core triangle ABC
    drawPolygonStroke(ctx, [pA, pB, pC], colors.fg, 2.8);
    drawPoint(ctx, pA.x, pA.y, `A${fmtCoord(A.x, A.y)}`, colors.amber, { radius: 6, draggable: true, ox: -18, oy: 16 });
    drawPoint(ctx, pB.x, pB.y, `B${fmtCoord(B.x, B.y)}`, colors.amber, { radius: 6, draggable: true, ox: 18, oy: 16 });
    drawPoint(ctx, pC.x, pC.y, `C${fmtCoord(C.x, C.y)}`, colors.amber, { radius: 6, draggable: true, ox: 0, oy: -16 });

    renderInvariants('crd3-invariants', [
      { label: '① BC 为对角线 (B+C−A)', val: `D₁${fmtCoord(D1.x, D1.y)}`, highlight: viewMode === 'd1' || viewMode === 'all' },
      { label: '② AC 为对角线 (A+C−B)', val: `D₂${fmtCoord(D2.x, D2.y)}`, highlight: viewMode === 'd2' || viewMode === 'all' },
      { label: '③ AB 为对角线 (A+B−C)', val: `D₃${fmtCoord(D3.x, D3.y)}`, highlight: viewMode === 'd3' || viewMode === 'all' },
      { label: '核心不变量', val: '对角顶点相加相等!', highlight: true }
    ]);

    setSnapBadge(
      'crd3-snap-badge',
      true,
      viewMode === 'all'
        ? '🌟 震撼发现：三解同屏时，D₁、D₂、D₃ 拼成一个大相似三角形，原 A、B、C 恰好是它的三边中点！'
        : `✅ 对角线互相平分 ⇒ 两条对角线中点重合 ⇒ 相对两个顶点坐标之和严格相等！`
    );

    const insight = document.getElementById('crd3-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🏆 上海中考 24/25 题“存在性三解”秒杀公式：</strong><br>` +
        `• 若题目说<strong>“平行四边形 ABCD”</strong>（字母顺序固定）⇒ 对角线必是 AC 与 BD，<strong>唯一解</strong> <code>D = A + C − B</code>；<br>` +
        `• 若题目说<strong>“以 A、B、C、D 为顶点的平行四边形”</strong>（无顺序）⇒ 轮流让三边当对角线，直接口算 <strong><code>B+C−A</code>、<code>A+C−B</code>、<code>A+B−C</code></strong> 三个坐标，10 秒拿满分！`;
    }
  }

  function initCrdStage3() {
    document.querySelectorAll('.crd3-view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        crd3State.viewMode = btn.getAttribute('data-cview');
        document.querySelectorAll('.crd3-view-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markCrdMilestone(`crd3_${crd3State.viewMode}`);
        drawCrdStage3();
      });
    });

    document.getElementById('btn-crd3-reset')?.addEventListener('click', () => {
      crd3State.A = { x: -1, y: 0 };
      crd3State.B = { x: 2, y: 0 };
      crd3State.C = { x: 0, y: 2 };
      crd3State.viewMode = 'all';
      document.querySelectorAll('.crd3-view-btn').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-cview') === 'all'));
      drawCrdStage3();
    });

    const canvas = document.getElementById('canvas-crd3');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        if (!crd3State.lastPlane) return;
        const pos = getPointerPos(canvas, e);
        for (const k of ['A', 'B', 'C']) {
          const px = crd3State.lastPlane.toPx(crd3State[k].x, crd3State[k].y);
          if (dist(pos, px) < 28) {
            crd3State.dragging = k;
            e.preventDefault();
            return;
          }
        }
      };
      const onMove = (e) => {
        if (!crd3State.dragging || !crd3State.lastPlane) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const w = crd3State.lastPlane.toWorld(pos.x, pos.y);
        crd3State[crd3State.dragging] = {
          x: Math.max(-3, Math.min(3, Math.round(w.x))),
          y: Math.max(-2, Math.min(3, Math.round(w.y)))
        };
        drawCrdStage3();
      };
      const onUp = () => {
        crd3State.dragging = null;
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
  // COORD STAGE 4: 平面直角坐标系破题诊所（5道八下/中考高频母题）
  // =========================================================================
  const crdClinicProblems = [
    {
      title: '母题 1 · 点到坐标轴距离反例避坑',
      tag: '概念防坑 · 绝对值',
      prompt: '在平面直角坐标系中，点 P(−3, 4) 到 x 轴的距离和到 y 轴的距离分别是（  ）',
      hint1: '📌 条件高亮：距离永远是非负数（带绝对值），且“到 x 轴的距离”是竖直高度！',
      hint2: '🧠 联想口诀：到 x 轴看 |y|，到 y 轴看 |x|（反着看！）。',
      hint3: '✏️ 破题算式：到 x 轴距离 = |4| = 4；到 y 轴距离 = |−3| = 3！',
      options: ['−3 和 4', '3 和 4', '4 和 3', '4 和 −3'],
      correct: 2,
      explain: '✅ 避坑成功！八下第一次月考最容易顺手选 B（3 和 4）。画个草图：P(−3,4) 往上走了 4 格，所以到水平 x 轴距离是 4，到竖直 y 轴距离是 3！',
      draw: (ctx, w, h, colors, lvl) => {
        const pl = drawCartesianPlane(ctx, w, h, [-5, 3], [-1, 5], colors);
        const P = pl.toPx(-3, 4);
        const Xf = pl.toPx(-3, 0);
        const Yf = pl.toPx(0, 4);
        drawSegment(ctx, P, Xf, colors.coral, 2.6, [4, 3]);
        drawSegment(ctx, P, Yf, colors.blue, 2.6, [4, 3]);
        if (lvl >= 2) {
          drawMidLabel(ctx, P, Xf, '4', colors.coral, 14, -1);
          drawMidLabel(ctx, P, Yf, '3', colors.blue, 12, -1);
        }
        drawPoint(ctx, P.x, P.y, 'P(-3,4)', colors.coral, { radius: 5, ox: 0, oy: -14 });
      }
    },
    {
      title: '母题 2 · 关于原点对称求参数之和',
      tag: '对称坐标 · 方程',
      prompt: '已知点 A(m, 3) 与点 B(2, n) 关于原点 O 中心对称，则 m + n 的值为（  ）',
      hint1: '📌 条件高亮：“关于原点对称” ⇒ 横坐标互为相反数，纵坐标也互为相反数！',
      hint2: '🧠 联想口诀：关于原点全变号 ⇒ m = −2，n = −3！',
      hint3: '✏️ 破题算式：m + n = (−2) + (−3) = −5！',
      options: ['5', '−5', '1', '−1'],
      correct: 1,
      explain: '✅ 稳准狠！原点对称横纵全变号：m = −2, n = −3 ⇒ m + n = −5！',
      draw: (ctx, w, h, colors, lvl) => {
        const pl = drawCartesianPlane(ctx, w, h, [-4, 4], [-4, 4], colors);
        const A = pl.toPx(-2, 3);
        const B = pl.toPx(2, -3);
        drawSegment(ctx, A, B, colors.emerald, 2.2, [4, 3]);
        drawPoint(ctx, A.x, A.y, lvl >= 2 ? 'A(-2,3)' : 'A(m,3)', colors.blue, { radius: 5, ox: 0, oy: -14 });
        drawPoint(ctx, B.x, B.y, lvl >= 2 ? 'B(2,-3)' : 'B(2,n)', colors.emerald, { radius: 5, ox: 0, oy: 15 });
      }
    },
    {
      title: '母题 3 · 两点间距离公式与勾股数',
      tag: '距离公式 · 3-4-5',
      prompt: '已知点 A(−1, 2) 与点 B(2, 6)，则线段 AB 的长度为（  ）',
      hint1: '📌 条件高亮：水平差 Δx = |2 − (−1)| = 3，竖直差 Δy = |6 − 2| = 4！',
      hint2: '🧠 联想勾股数：直角边为 3 和 4，斜边是多少？',
      hint3: '✏️ 破题算式：AB = √[(2 − (−1))² + (6 − 2)²] = √(3² + 4²) = 5！',
      options: ['√17', '5', '7', '√37'],
      correct: 1,
      explain: '✅ 秒杀！特别警惕计算 2 − (−1) 时别粗心算成 1：负负得正得 3，配合 6 − 2 = 4，直接 3-4-5 出 5！',
      draw: (ctx, w, h, colors, lvl) => {
        const pl = drawCartesianPlane(ctx, w, h, [-3, 4], [0, 7], colors);
        const A = pl.toPx(-1, 2);
        const B = pl.toPx(2, 6);
        const C = pl.toPx(2, 2);
        if (lvl >= 1) {
          drawSegment(ctx, A, C, colors.teal, 2.2, [4, 3]);
          drawSegment(ctx, C, B, colors.amber, 2.2, [4, 3]);
        }
        drawSegment(ctx, A, B, colors.coral, 2.8);
        drawPoint(ctx, A.x, A.y, 'A(-1,2)', colors.blue, { radius: 4.5, ox: -8, oy: 14 });
        drawPoint(ctx, B.x, B.y, 'B(2,6)', colors.coral, { radius: 4.5, ox: 0, oy: -14 });
      }
    },
    {
      title: '母题 4 · 一线三垂直秒杀 90° 旋转顶点坐标',
      tag: 'K字型 · 90°旋转',
      prompt: '在坐标系中，O(0, 0)、A(3, 1)，将线段 OA 绕原点 O 逆时针旋转 90° 得到 OB，则点 B 的坐标为（  ）',
      hint1: '📌 条件高亮：点 A(3, 1) 绕原点逆时针旋转 90° 会落入第二象限（x < 0, y > 0）！',
      hint2: '🧠 联想一线三垂直口诀：(a, b) 逆时针转 90° ⇒ (−b, a)！',
      hint3: '✏️ 破题算式：a = 3, b = 1 ⇒ B(−1, 3)！',
      options: ['(1, −3)', '(−1, 3)', '(−3, 1)', '(−3, −1)'],
      correct: 1,
      explain: '✅ 1 秒出答案！用口诀 (−b, a) 立得 (−1, 3)，再看象限（第二象限负正）双重核验零失误！',
      draw: (ctx, w, h, colors, lvl) => {
        const pl = drawCartesianPlane(ctx, w, h, [-3, 4], [-1, 4], colors);
        const O = pl.toPx(0, 0);
        const A = pl.toPx(3, 1);
        const B = pl.toPx(-1, 3);
        drawSegment(ctx, O, A, colors.blue, 2.6);
        drawSegment(ctx, O, B, colors.emerald, 2.6);
        if (lvl >= 2) drawRightAngleMark(ctx, O, A, B, 9, colors.amber);
        drawPoint(ctx, A.x, A.y, 'A(3,1)', colors.blue, { radius: 4.5, ox: 0, oy: -14 });
        drawPoint(ctx, B.x, B.y, lvl >= 3 ? 'B(-1,3)!' : 'B?', colors.emerald, { radius: 5, ox: 0, oy: -14 });
      }
    },
    {
      title: '母题 5 · 平行四边形第四顶点三解分类讨论（压轴！）',
      tag: '中点公式 · 三解压轴',
      prompt: '平面内有三点 A(0, 0)、B(3, 0)、C(1, 2)，若以 A、B、C、D 为顶点的四边形是平行四边形，则点 D 共有几个可能位置，且坐标是（  ）',
      hint1: '📌 条件高亮：“以 A、B、C、D 为顶点”没有固定字母顺序 ⇒ 必有三解！',
      hint2: '🧠 联想对角线中点公式：轮流用 B+C−A、A+C−B、A+B−C 口算三解！',
      hint3: '✏️ 破题算式：D₁=(3+1−0, 0+2−0)=(4,2)；D₂=(0+1−3, 0+2−0)=(−2,2)；D₃=(0+3−1, 0+0−2)=(2,−2)！',
      options: [
        '唯一解 (4, 2)',
        '两解 (4, 2) 或 (−2, 2)',
        '三解 (4, 2)、(−2, 2) 或 (2, −2)',
        '三解 (4, 2)、(2, 2) 或 (−2, −2)'
      ],
      correct: 2,
      explain: '✅ 压轴满分通关！只要牢记对角顶点相加相等（B+C−A / A+C−B / A+B−C），任何平行四边形存在性大题 10 秒全对！',
      draw: (ctx, w, h, colors, lvl) => {
        const pl = drawCartesianPlane(ctx, w, h, [-3, 5], [-3, 3], colors);
        const pA = pl.toPx(0, 0), pB = pl.toPx(3, 0), pC = pl.toPx(1, 2);
        drawPolygonStroke(ctx, [pA, pB, pC], colors.fg, 2.4);
        if (lvl >= 2) {
          const d1 = pl.toPx(4, 2), d2 = pl.toPx(-2, 2), d3 = pl.toPx(2, -2);
          drawPoint(ctx, d1.x, d1.y, 'D₁(4,2)', colors.emerald, { radius: 4.5, ox: 0, oy: -12 });
          drawPoint(ctx, d2.x, d2.y, 'D₂(-2,2)', colors.blue, { radius: 4.5, ox: 0, oy: -12 });
          drawPoint(ctx, d3.x, d3.y, 'D₃(2,-2)', colors.coral, { radius: 4.5, ox: 0, oy: 14 });
        }
        drawPoint(ctx, pA.x, pA.y, 'A', colors.amber, { radius: 4, ox: -10, oy: 12 });
        drawPoint(ctx, pB.x, pB.y, 'B', colors.amber, { radius: 4, ox: 10, oy: 12 });
        drawPoint(ctx, pC.x, pC.y, 'C', colors.amber, { radius: 4, ox: 0, oy: -12 });
      }
    }
  ];

  const crdClinicState = {
    idx: 0,
    hintLevel: crdClinicProblems.map(() => 0),
    answers: crdClinicProblems.map(() => null)
  };

  function renderCrdClinic() {
    const pillsEl = document.getElementById('crd-clinic-pills');
    const mount = document.getElementById('crd-clinic-mount');
    const scoreEl = document.getElementById('crd-clinic-score');
    if (!pillsEl || !mount) return;

    const solvedCount = crdClinicState.answers.filter((a, i) => a === crdClinicProblems[i].correct).length;
    if (scoreEl) scoreEl.textContent = `已通关 ${solvedCount} / ${crdClinicProblems.length}`;

    pillsEl.innerHTML = crdClinicProblems
      .map((p, i) => {
        const done = crdClinicState.answers[i] === p.correct;
        const active = i === crdClinicState.idx;
        return `<button type="button" class="clinic-pill-btn ${active ? 'is-active' : ''}" data-crd-q="${i}">${done ? '✅ ' : ''}母题 ${i + 1}</button>`;
      })
      .join('');

    pillsEl.querySelectorAll('[data-crd-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        crdClinicState.idx = parseInt(btn.getAttribute('data-crd-q'), 10);
        renderCrdClinic();
      });
    });

    const idx = crdClinicState.idx;
    const prob = crdClinicProblems[idx];
    const hLvl = crdClinicState.hintLevel[idx];
    const picked = crdClinicState.answers[idx];
    const isCorrect = picked === prob.correct;

    mount.innerHTML = `
      <div class="clinic-card">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="tag-pill">${prob.tag}</span>
            <h3 class="text-sm font-bold mt-1">${prob.title}</h3>
          </div>
          <div class="scaffold-bar" style="margin-bottom:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-crhlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-crhlvl="2">② 联想公式</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-crhlvl="3">③ 破题算式</button>
          </div>
        </div>

        <div class="lab-layout">
          <div class="canvas-frame">
            <canvas id="canvas-crd-clinic" aria-label="平面直角坐标系破题诊所示意图"></canvas>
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
                  return `<button type="button" class="${cls}" data-cropt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${opt}</button>`;
                })
                .join('')}
            </div>

            ${
              picked !== null
                ? `<div class="callout-box ${isCorrect ? 'is-success' : 'is-danger'}">${isCorrect ? prob.explain : '❌ 再核对正负号、距离公式或三解公式！可以点击上方 3 级脚手架逐步拆解。'}</div>`
                : ''
            }

            <div class="flex justify-between items-center pt-1">
              <button type="button" id="btn-crd-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
              <button type="button" id="btn-crd-clinic-next" class="primary-next-btn" ${idx === crdClinicProblems.length - 1 ? 'disabled' : ''}>下一题 →</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const c = document.getElementById('canvas-crd-clinic');
    if (c) {
      const { ctx, width, height } = setupHiDPICanvas(c, 220);
      const colors = getThemeColors();
      ctx.clearRect(0, 0, width, height);
      prob.draw(ctx, width, height, colors, hLvl);
    }

    mount.querySelectorAll('[data-crhlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-crhlvl'), 10);
        crdClinicState.hintLevel[idx] = crdClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderCrdClinic();
      });
    });

    mount.querySelectorAll('[data-cropt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-cropt'), 10);
        crdClinicState.answers[idx] = oi;
        if (oi === prob.correct) markCrdMilestone(`crd_q_${idx}`);
        renderCrdClinic();
      });
    });

    document.getElementById('btn-crd-clinic-prev')?.addEventListener('click', () => {
      if (crdClinicState.idx > 0) {
        crdClinicState.idx--;
        renderCrdClinic();
      }
    });

    document.getElementById('btn-crd-clinic-next')?.addEventListener('click', () => {
      if (crdClinicState.idx < crdClinicProblems.length - 1) {
        crdClinicState.idx++;
        renderCrdClinic();
      }
    });
  }

  // =========================================================================
  // Van Hiele Proof Scaffolds
  // =========================================================================
  function initCrdProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('crd1-proof-scaffold', {
      level1: '已知点 P(a−1, 2b) 与点 Q(3, −4) 关于 x 轴对称，求 a 与 b 的值。',
      level2: '口诀：关于 x 轴对称 ⇒ 横坐标相等，纵坐标互为相反数！',
      level3: '在画布上拖点观察 P(x, y) 与其 x 轴镜像点 (x, −y) 的坐标关系！',
      steps: [
        { prefix: '∵ P 与 Q 关于 x 轴对称，∴ 横坐标相等，得 a − 1 =', choices: ['3', '−3', '−4'], correct: 0, suffix: ' ⇒ a = 4；', feedback: '关于谁对称，谁的坐标不变！' },
        { prefix: '且纵坐标互为相反数，得 2b =', choices: ['−4', '4', '0'], correct: 1, suffix: ' ⇒ b = 2。', feedback: '纵坐标变号得 −(−4) = 4！' }
      ]
    });

    window.mountGeometryProofScaffold('crd2-proof-scaffold', {
      level1: '已知第一象限点 A(a, b)，将 OA 绕原点 O 逆时针旋转 90° 得 OB，求证 B(−b, a)。',
      level2: '构造一线三垂直：分别过 A、B 向 x 轴作垂线 AH₁、BH₂，用 AAS 证两直角三角形全等！',
      level3: '切到「一线三垂直 90° 旋转」把进度拉到 100%，看蓝绿两直角△对应边互换！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          crd2State.mode = 'rot90';
          crd2State.rotPct = 100;
          drawCrdStage2();
        }
      },
      steps: [
        { prefix: '过 A、B 作 x 轴垂线，由 ∠AOB = 90° 与同角余角相等得 ∠AOH₁ =', choices: ['∠OBH₂', '∠BOH₂', '45°'], correct: 0, suffix: '；', feedback: '一线三垂直核心倒角！' },
        { prefix: '又 OA = OB，故 Rt△OH₁A ≌ Rt△H₂OB (AAS) ⇒ OH₂ = AH₁ =', choices: ['a', 'b', 'a+b'], correct: 1, suffix: '，BH₂ = OH₁ = a；', feedback: '横竖边长完美互换！' },
        { prefix: '因点 B 在第二象限（横负纵正），∴ B 的坐标为', choices: ['(b, −a)', '(−a, b)', '(−b, a)'], correct: 2, suffix: '。', feedback: '坐标秒杀公式严谨证毕！' }
      ]
    });

    window.mountGeometryProofScaffold('crd3-proof-scaffold', {
      level1: '已知平行四边形 ABCD 的三个顶点 A(x₁,y₁)、B(x₂,y₂)、C(x₃,y₃)，推导第四顶点 D(x₄,y₄) 的坐标公式。',
      level2: '利用八下 23 章性质“平行四边形对角线互相平分” ⇒ AC 中点与 BD 中点重合！',
      level3: '写出两条对角线中点坐标相等的方程，两边同乘 2 立刻移项得 D = A + C − B！',
      steps: [
        { prefix: '∵ 平行四边形对角线互相平分，∴ AC 中点坐标与 BD 中点坐标', choices: ['互为相反数', '完全重合', '互相垂直'], correct: 1, suffix: '；', feedback: '对角线交点是公共中点！' },
        { prefix: '∴ (x₁ + x₃) / 2 = (x₂ + x₄) / 2 ⇒ 移项立得 x₄ =', choices: ['x₁ + x₃ − x₂', 'x₁ + x₂ − x₃', 'x₂ + x₃ − x₁'], correct: 0, suffix: '（纵坐标同理）。', feedback: '对角相加减对顶点！' }
      ]
    });
  }

  // =========================================================================
  // Stage Tabs & Lifecycle
  // =========================================================================
  function initCrdNavigation() {
    function switchCrdStage(id) {
      document.querySelectorAll('.crd-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-crd-stage') === id);
      });
      document.querySelectorAll('.crd-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'crd-stage-1') {
        markCrdMilestone('crd_s1');
        requestAnimationFrame(drawCrdStage1);
      } else if (id === 'crd-stage-2') {
        markCrdMilestone('crd_s2');
        requestAnimationFrame(drawCrdStage2);
      } else if (id === 'crd-stage-3') {
        markCrdMilestone('crd_s3');
        requestAnimationFrame(drawCrdStage3);
      } else if (id === 'crd-stage-4') {
        markCrdMilestone('crd_s4');
        requestAnimationFrame(renderCrdClinic);
      }
    }

    document.querySelectorAll('.crd-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchCrdStage(t.getAttribute('data-crd-stage')));
    });

    document.querySelectorAll('[data-goto-crd-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchCrdStage(btn.getAttribute('data-goto-crd-stage'));
        document.getElementById('crd-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawCrdAll() {
    updateCrdProgress();
    drawCrdStage1();
    drawCrdStage2();
    drawCrdStage3();
    renderCrdClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCrdNavigation();
    initCrdStage1();
    initCrdStage2();
    initCrdStage3();
    renderCrdClinic();
    initCrdProofScaffolds();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawCrdAll));
      ['canvas-crd1', 'canvas-crd2', 'canvas-crd3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawCrdAll);
    }

    window.addEventListener('themechange', redrawCrdAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawCrdAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
