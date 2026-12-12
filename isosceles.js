/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题八：七年级下册 第18章《等腰三角形与垂直平分线》
 * 涵盖：三线合一动态磁吸与轴对称翻折 · 边/角分类讨论反例器 · 60°等边判定 · 角平分线+平行线模型 · 中垂线尺规/周长转化/外心轨迹 · 5道高频母题诊所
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

  function drawTickMark(ctx, p1, p2, count, color) {
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * 5;
      const cx = mx + ux * off;
      const cy = my + uy * off;
      ctx.beginPath();
      ctx.moveTo(cx - nx * 5, cy - ny * 5);
      ctx.lineTo(cx + nx * 5, cy + ny * 5);
      ctx.stroke();
    }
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

  // =========================================================================
  // Progress Tracking (Topic 08: 等腰三角形与垂直平分线)
  // =========================================================================
  const isoMilestones = new Set(['iso_s1']);
  const ISO_TOTAL = 9;

  function markIsoMilestone(key) {
    isoMilestones.add(key);
    updateIsoProgress();
  }

  function updateIsoProgress() {
    if (document.documentElement.getAttribute('data-active-topic') !== 'iso') return;
    const count = isoMilestones.size;
    const pct = Math.min(100, Math.round((count / ISO_TOTAL) * 100));
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${ISO_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // ISO STAGE 1: 三线合一动态重合与翻折 · 边长双解/假解 · 角度分类讨论
  // =========================================================================
  const iso1State = {
    mode: 'three', // 'three' | 'side' | 'angle'
    axOffset: 0, // horizontal offset from symmetry axis in logical units (-4.5 .. 4.5), 0 = isosceles!
    ayHeight: 4.8, // height above BC (base BC = 6.0 units)
    foldPct: 0, // 0..100 symmetry fold of left half onto right half when isosceles
    sideCase: '4_9', // '4_9' (one solution) | '5_8' (two solutions)
    givenAngle: 50, // 30..130 deg
    draggingA: false,
    lastGeom: { A: { x: 200, y: 70 }, M: { x: 200, y: 270 }, unit: 34 }
  };

  function drawIsoStage1() {
    const canvas = document.getElementById('canvas-iso1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (iso1State.mode === 'three') {
      drawIso1ThreeInOne(ctx, width, height, colors);
    } else if (iso1State.mode === 'side') {
      drawIso1SideTrap(ctx, width, height, colors);
    } else {
      drawIso1AngleTrap(ctx, width, height, colors);
    }
  }

  function drawIso1ThreeInOne(ctx, width, height, colors) {
    const unit = Math.min(width / 10.5, (height - 96) / 6.2);
    const baseY = height - 56;
    const mx = width * 0.5;
    const halfBC = 3.0; // BC = 6.0 units

    let dxU = iso1State.axOffset;
    const isIso = Math.abs(dxU) <= 0.22;
    if (isIso) dxU = 0;

    let hU = iso1State.ayHeight;
    const eqHeight = Math.sqrt(3) * halfBC; // ~5.196 for BC=6
    const isEquil = isIso && Math.abs(hU - eqHeight) <= 0.22;
    if (isEquil) hU = eqHeight;

    const B = { x: mx - halfBC * unit, y: baseY };
    const C = { x: mx + halfBC * unit, y: baseY };
    const M = { x: mx, y: baseY };
    const A = { x: mx + dxU * unit, y: baseY - hU * unit };

    iso1State.lastGeom = { A, M, unit, baseY };

    // Symmetry reference dashed line through M
    drawSegment(ctx, { x: mx, y: 18 }, { x: mx, y: baseY + 24 }, colors.border, 1.4, [5, 4]);

    // Three special lines from A to BC
    const abLenU = Math.hypot(dxU + halfBC, hU);
    const acLenU = Math.hypot(dxU - halfBC, hU);
    // 1. Altitude foot H
    const H = { x: A.x, y: baseY };
    // 2. Angle bisector foot D_bis (by Angle Bisector Theorem: BD/DC = AB/AC)
    const ratioBis = abLenU / (abLenU + acLenU);
    const Dbis = { x: lerp(B.x, C.x, ratioBis), y: baseY };

    // Base triangle fill
    drawPolygonFill(ctx, [A, B, C], isIso ? colors.emerald : colors.blue, 0.13);

    // Optional symmetry fold animation (only meaningful & crisp when isosceles or near-isosceles)
    const foldT = iso1State.foldPct / 100;
    if (foldT > 0.01 && isIso) {
      // Fold left half ABM across vertical axis AM onto ACM
      const cosF = Math.cos(foldT * Math.PI);
      const Bfold = { x: M.x - (M.x - B.x) * cosF, y: baseY };
      drawPolygonFill(ctx, [A, M, Bfold], colors.amber, 0.28);
      drawPolygonStroke(ctx, [A, M, Bfold], colors.amber, 2.4, [5, 3]);
      if (foldT > 0.94) {
        drawPoint(ctx, C.x, C.y, "B'重合C!", colors.amber, { radius: 6, ox: 26, oy: 18 });
      }
    }

    drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.5);

    if (isIso) {
      // All three lines coincide into ONE golden symmetry axis!
      drawSegment(ctx, A, M, colors.amber, 3.6);
      drawRightAngleMark(ctx, M, C, A, 12, colors.amber);
      drawTickMark(ctx, A, B, 1, colors.emerald);
      drawTickMark(ctx, A, C, 1, colors.emerald);
      if (isEquil) drawTickMark(ctx, B, C, 1, colors.emerald);
      drawTickMark(ctx, B, M, 2, colors.amber);
      drawTickMark(ctx, M, C, 2, colors.amber);
      drawPoint(ctx, M.x, M.y, 'M=H=D (三线合一!)', colors.amber, { radius: 5, ox: 0, oy: 20 });
    } else {
      // Three lines visibly separate!
      drawSegment(ctx, A, H, colors.coral, 2.5, [6, 3]); // Altitude
      drawSegment(ctx, A, Dbis, colors.blue, 2.5); // Angle bisector
      drawSegment(ctx, A, M, colors.emerald, 2.5); // Median
      drawRightAngleMark(ctx, H, C, A, 9, colors.coral);

      drawPoint(ctx, H.x, H.y, 'H(高)', colors.coral, { radius: 4, ox: dxU < 0 ? -16 : 16, oy: 20 });
      drawPoint(ctx, Dbis.x, Dbis.y, 'D(角分)', colors.blue, { radius: 4, ox: 0, oy: 34 });
      drawPoint(ctx, M.x, M.y, 'M(中点)', colors.emerald, { radius: 4, ox: dxU < 0 ? 18 : -18, oy: 20 });
    }

    // Angles at B and C
    const angB = Math.atan2(hU, halfBC + dxU) * RAD;
    const angC = Math.atan2(hU, halfBC - dxU) * RAD;
    const angA = 180 - angB - angC;

    drawInteriorAngleArc(ctx, B, C, A, 28, isIso ? colors.emerald : colors.blue, `${angB.toFixed(1)}°`, { labelOffset: 22 });
    drawInteriorAngleArc(ctx, C, A, B, 28, isIso ? colors.emerald : colors.coral, `${angC.toFixed(1)}°`, { labelOffset: 22 });
    drawInteriorAngleArc(ctx, A, B, C, 24, colors.amber, `${angA.toFixed(1)}°`, { labelOffset: 20 });

    drawMidLabel(ctx, A, B, `AB=${abLenU.toFixed(2)}`, isIso ? colors.emerald : colors.blue, 20, -1);
    drawMidLabel(ctx, A, C, `AC=${acLenU.toFixed(2)}`, isIso ? colors.emerald : colors.coral, 20, 1);

    const ctr = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
    const oB = outwardOffset(B, ctr, 18);
    const oC = outwardOffset(C, ctr, 18);
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { radius: 5, ox: oB.ox, oy: oB.oy });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: oC.ox, oy: oC.oy });
    drawPoint(ctx, A.x, A.y, 'A (拖我左右移动)', colors.coral, {
      radius: 6.5,
      draggable: true,
      ox: 0,
      oy: -18
    });

    renderInvariants('iso1-invariants', [
      { label: '两腰 AB vs AC', val: `${abLenU.toFixed(2)} vs ${acLenU.toFixed(2)}`, highlight: isIso },
      { label: '两底角 ∠B vs ∠C', val: `${angB.toFixed(1)}° vs ${angC.toFixed(1)}°`, highlight: isIso },
      { label: '三线状态', val: isEquil ? '等边三线合一!' : isIso ? '三线完全重合!' : '高/角分/中线分离', highlight: isIso },
      { label: '翻折验证进度', val: isIso ? `${iso1State.foldPct}%` : '先磁吸等腰', highlight: isIso && iso1State.foldPct === 100 }
    ]);

    setSnapBadge(
      'iso1-snap-badge',
      isIso,
      isEquil
        ? '🧲 磁吸等边三角形（AB = AC = BC = 6.0，三角均为 60°）！每一条边上都满足三线合一！'
        : isIso
        ? '🧲 磁吸等腰状态（AB = AC）！红高、蓝角平分线、绿中线瞬间合三为一！快拉右侧“轴对称翻折”滑块看左右重合！'
        : '👀 拖动红点 A 偏离中垂线时，高 AH、角平分线 AD、中线 AM 明显分开——拖回中间即可亲眼见证“三线合一”！'
    );

    const insight = document.getElementById('iso1-insight-box');
    if (insight) {
      insight.innerHTML = isIso
        ? `<strong>⚡ 等腰三角形“三线合一”真谛：</strong>沿对称轴 <code>AM</code> 轴对称翻折，<code>Rt△ABM</code> 与 <code>Rt△ACM</code> 完美重合 ⇒ 一举得出 <strong>① 等边对等角（∠B = ∠C）</strong>、<strong>② 顶角平分线 = 底边中线 = 底边高</strong>（知一推二，注意仅对<strong>底边</strong>成立！）。`
        : `<strong>🔍 对比观察（为什么必须强调“等腰”？）：</strong>现在 <code>AB = ${abLenU.toFixed(2)} ≠ AC = ${acLenU.toFixed(2)}</code>，三条线明显分成 <code>H（高）</code>、<code>D（角分）</code>、<code>M（中点）</code> 三个不同落点！把 <strong>点 A 拖回中间虚线</strong> 立刻磁吸见证三线合体！`;
    }
  }

  function drawIso1SideTrap(ctx, width, height, colors) {
    const is49 = iso1State.sideCase === '4_9';
    const small = is49 ? 4 : 5;
    const big = is49 ? 9 : 8;
    const leftOk = small + small > big; // 4+4=8 < 9 (FAIL!), 5+5=10 > 8 (OK!)

    const halfW = width / 2;
    const baseY = height - 66;
    const unit = Math.min((halfW - 44) / Math.max(big, 9.5), (height - 125) / 8.5);

    // Divider
    drawSegment(ctx, { x: halfW, y: 20 }, { x: halfW, y: height - 20 }, colors.border, 1.4, [5, 4]);

    // LEFT: Candidate 1 -> small is leg (small, small, big)
    const cxL = halfW * 0.5;
    const BL = { x: cxL - (big / 2) * unit, y: baseY };
    const CL = { x: cxL + (big / 2) * unit, y: baseY };
    drawSegment(ctx, BL, CL, colors.fg, 2.8);
    drawMidLabel(ctx, BL, CL, `底边 = ${big}`, colors.fg, 19, 1);

    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = leftOk ? colors.emerald : colors.error;
    ctx.fillText(`情况①：腰 = ${small}，底 = ${big}`, cxL, 30);
    ctx.restore();

    if (!leftOk) {
      // Show two non-intersecting arcs + gap!
      const rPx = small * unit;
      ctx.save();
      ctx.beginPath();
      ctx.arc(BL.x, BL.y, rPx, -Math.PI * 0.55, 0.12);
      ctx.strokeStyle = colors.error;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(CL.x, CL.y, rPx, Math.PI - 0.12, Math.PI * 1.55);
      ctx.stroke();
      ctx.restore();

      const P1 = { x: BL.x + rPx * Math.cos(-0.42), y: BL.y + rPx * Math.sin(-0.42) };
      const P2 = { x: CL.x - rPx * Math.cos(-0.42), y: CL.y + rPx * Math.sin(-0.42) };
      drawSegment(ctx, BL, P1, colors.error, 3.0);
      drawSegment(ctx, CL, P2, colors.error, 3.0);
      drawMidLabel(ctx, BL, P1, `${small}`, colors.error, 14, -1);
      drawMidLabel(ctx, CL, P2, `${small}`, colors.error, 14, 1);

      ctx.save();
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillStyle = colors.error;
      ctx.textAlign = 'center';
      ctx.fillText(`❌ ${small} + ${small} = ${small * 2} < ${big}`, cxL, baseY - rPx - 20);
      ctx.fillText('两腰根本够不着，构不成△！', cxL, baseY - rPx - 2);
      ctx.restore();
    } else {
      const hL = Math.sqrt(small * small - (big / 2) * (big / 2));
      const AL = { x: cxL, y: baseY - hL * unit };
      drawPolygonFill(ctx, [AL, BL, CL], colors.emerald, 0.16);
      drawPolygonStroke(ctx, [AL, BL, CL], colors.emerald, 2.6);
      drawMidLabel(ctx, AL, BL, `${small}`, colors.emerald, 14, -1);
      drawMidLabel(ctx, AL, CL, `${small}`, colors.emerald, 14, 1);
      drawPoint(ctx, AL.x, AL.y, `✅ 周长=${small * 2 + big}`, colors.emerald, { radius: 5, ox: 0, oy: -16 });
    }

    // RIGHT: Candidate 2 -> big is leg (big, big, small)
    const cxR = halfW + halfW * 0.5;
    const BR = { x: cxR - (small / 2) * unit, y: baseY };
    const CR = { x: cxR + (small / 2) * unit, y: baseY };
    const hR = Math.sqrt(big * big - (small / 2) * (small / 2));
    const AR = { x: cxR, y: baseY - hR * unit };

    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.emerald;
    ctx.fillText(`情况②：腰 = ${big}，底 = ${small}`, cxR, 30);
    ctx.restore();

    drawPolygonFill(ctx, [AR, BR, CR], colors.emerald, 0.16);
    drawPolygonStroke(ctx, [AR, BR, CR], colors.emerald, 2.6);
    drawMidLabel(ctx, AR, BR, `${big}`, colors.emerald, 15, -1);
    drawMidLabel(ctx, AR, CR, `${big}`, colors.emerald, 15, 1);
    drawMidLabel(ctx, BR, CR, `底 = ${small}`, colors.fg, 19, 1);
    drawPoint(ctx, AR.x, AR.y, `✅ 周长=${big * 2 + small}`, colors.emerald, { radius: 5, ox: 0, oy: -16 });

    renderInvariants('iso1-invariants', [
      { label: '给定两边', val: `${small} 和 ${big}`, highlight: false },
      { label: `腰=${small}, 底=${big}`, val: leftOk ? `✅ 成立 (周长 ${small * 2 + big})` : `❌ 舍去 (${small}+${small}<${big})`, highlight: !leftOk },
      { label: `腰=${big}, 底=${small}`, val: `✅ 成立 (周长 ${big * 2 + small})`, highlight: true },
      { label: '最终答案个数', val: leftOk ? '双解！' : '唯一解！', highlight: true }
    ]);

    setSnapBadge(
      'iso1-snap-badge',
      true,
      leftOk
        ? `✅ 5、5、8 满足 5+5 > 8，8、8、5 也成立 ⇒ 必须写全两个周长（18 或 21），少写一个扣一半！`
        : `⚠️ 高频反例：4、4、9 中 4+4=8 < 9，两条短腰像圆规画的红弧一样根本碰不到一起 ⇒ 必须舍去，唯一解 22！`
    );

    const insight = document.getElementById('iso1-insight-box');
    if (insight) {
      insight.innerHTML = is49
        ? `<strong>🚨 无图边长分类讨论铁律（一定要检验三边关系！）：</strong>看到“等腰三角形两边为 4 和 9”，千万别条件反射直接写“17 或 22”！<strong>只要小边 × 2 ≤ 大边</strong>，小边当腰必违背“两边之和大于第三边”，必须狠心舍去！`
        : `<strong>✅ 真正双解的情形：</strong>当给定两边为 <code>5</code> 和 <code>8</code> 时，<code>5 + 5 = 10 > 8</code> 且 <code>8 + 8 = 16 > 5</code>，两种分配都合法，答案是 <strong><code>18 或 21</code></strong>！`;
    }
  }

  function drawIso1AngleTrap(ctx, width, height, colors) {
    let ang = iso1State.givenAngle;
    for (const sp of [60, 90, 100]) {
      if (Math.abs(ang - sp) <= 2) ang = sp;
    }

    const baseOk = ang < 90;
    const topBaseAng = (180 - ang) / 2;
    const baseTopAng = 180 - 2 * ang;

    const halfW = width / 2;
    const baseY = height - 62;
    const legPx = Math.min(halfW * 0.42, 118);

    drawSegment(ctx, { x: halfW, y: 18 }, { x: halfW, y: height - 18 }, colors.border, 1.4, [5, 4]);

    // LEFT: ang as Apex Angle (always valid!)
    const cxL = halfW * 0.5;
    const halfBaseL = legPx * Math.sin((ang / 2) * DEG);
    const hL = legPx * Math.cos((ang / 2) * DEG);
    const AL = { x: cxL, y: Math.max(66, baseY - hL) };
    const BL = { x: cxL - halfBaseL, y: AL.y + hL };
    const CL = { x: cxL + halfBaseL, y: AL.y + hL };

    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.emerald;
    ctx.fillText(`情况①：${ang}° 当顶角（永远成立 ✅）`, cxL, 30);
    ctx.restore();

    drawPolygonFill(ctx, [AL, BL, CL], colors.emerald, 0.16);
    drawPolygonStroke(ctx, [AL, BL, CL], colors.emerald, 2.5);
    drawInteriorAngleArc(ctx, AL, BL, CL, 22, colors.amber, `${ang}°`, { labelOffset: 18 });
    drawInteriorAngleArc(ctx, BL, CL, AL, 22, colors.emerald, `${topBaseAng.toFixed(1)}°`, { labelOffset: 22 });
    drawInteriorAngleArc(ctx, CL, AL, BL, 22, colors.emerald, `${topBaseAng.toFixed(1)}°`, { labelOffset: 22 });

    // RIGHT: ang as Base Angle (ONLY valid if ang < 90!)
    const cxR = halfW + halfW * 0.5;
    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = baseOk ? colors.blue : colors.error;
    ctx.fillText(`情况②：${ang}° 当底角（${baseOk ? '成立 ✅' : '炸裂 ❌'}）`, cxR, 30);
    ctx.restore();

    if (baseOk) {
      const halfBaseR = legPx * Math.cos(ang * DEG);
      const hR = legPx * Math.sin(ang * DEG);
      const AR = { x: cxR, y: Math.max(66, baseY - hR) };
      const BR = { x: cxR - halfBaseR, y: AR.y + hR };
      const CR = { x: cxR + halfBaseR, y: AR.y + hR };

      drawPolygonFill(ctx, [AR, BR, CR], colors.blue, 0.16);
      drawPolygonStroke(ctx, [AR, BR, CR], colors.blue, 2.5);
      drawInteriorAngleArc(ctx, AR, BR, CR, 22, colors.blue, `${baseTopAng}°`, { labelOffset: 18 });
      drawInteriorAngleArc(ctx, BR, CR, AR, 22, colors.amber, `${ang}°`, { labelOffset: 20 });
      drawInteriorAngleArc(ctx, CR, AR, BR, 22, colors.amber, `${ang}°`, { labelOffset: 20 });
    } else {
      // Draw two rays diverging outward / parallel so triangle cannot close!
      const BR = { x: cxR - 55, y: baseY };
      const CR = { x: cxR + 55, y: baseY };
      const rad = ang * DEG;
      const P1 = { x: BR.x + 115 * Math.cos(rad), y: BR.y - 115 * Math.sin(rad) };
      const P2 = { x: CR.x - 115 * Math.cos(rad), y: CR.y - 115 * Math.sin(rad) };
      drawSegment(ctx, BR, CR, colors.fg, 2.6);
      drawSegment(ctx, BR, P1, colors.error, 2.8, [6, 4]);
      drawSegment(ctx, CR, P2, colors.error, 2.8, [6, 4]);
      drawInteriorAngleArc(ctx, BR, CR, P1, 24, colors.error, `${ang}°`, { labelOffset: 18 });
      drawInteriorAngleArc(ctx, CR, P2, BR, 24, colors.error, `${ang}°`, { labelOffset: 18 });

      ctx.save();
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillStyle = colors.error;
      ctx.textAlign = 'center';
      ctx.fillText(`❌ ${ang}° + ${ang}° = ${ang * 2}° ≥ 180°`, cxR, 92);
      ctx.fillText('两条腰向外张开永不相交！', cxR, 112);
      ctx.restore();
    }

    const is60 = ang === 60;
    renderInvariants('iso1-invariants', [
      { label: '给定内角', val: `${ang}°`, highlight: is60 || !baseOk },
      { label: '当顶角 ⇒ 三角', val: `${ang}°, ${topBaseAng.toFixed(1)}°, ${topBaseAng.toFixed(1)}°`, highlight: true },
      { label: '当底角 ⇒ 顶角', val: baseOk ? `${baseTopAng}°` : '❌ 无解 (两底角≥180°)', highlight: !baseOk },
      { label: '结论', val: is60 ? '唯一等边 (60°)' : baseOk ? '锐角双解！' : '只能当顶角 (唯一解)', highlight: true }
    ]);

    setSnapBadge(
      'iso1-snap-badge',
      !baseOk || is60,
      !baseOk
        ? `⚠️ 警报：${ang}° ≥ 90°！等腰三角形的底角永远只能是锐角，所以直角或钝角只能当顶角（唯一解）！`
        : is60
        ? '🧲 磁吸 60°！无论 60° 当顶角还是底角，算出来都是 60°-60°-60°（等边三角形唯一解）！'
        : `✅ ${ang}° 是锐角（且 ≠ 60°），既能当顶角又能当底角 ⇒ 顶角有两个答案：${ang}° 或 ${baseTopAng}°！`
    );

    const insight = document.getElementById('iso1-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>📐 等腰角度分类讨论三句话口诀：</strong><br>` +
        `① <strong>≥ 90°（直角/钝角）</strong> ⇒ 只能当顶角，<strong>唯一解</strong>；<br>` +
        `② <strong>= 60°</strong> ⇒ 顶底皆 60°，唯一<strong>等边三角形</strong>；<br>` +
        `③ <strong>其他锐角（如 50°）</strong> ⇒ 既可当顶角也可当底角，<strong>必有双解</strong>（本题顶角为 <code>${ang}°</code> 或 <code>${baseTopAng}°</code>）！`;
    }
  }

  function initIsoStage1() {
    document.querySelectorAll('.iso1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        iso1State.mode = btn.getAttribute('data-iso1');
        document.querySelectorAll('.iso1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('iso1-pane-three')?.classList.toggle('hidden', iso1State.mode !== 'three');
        document.getElementById('iso1-pane-side')?.classList.toggle('hidden', iso1State.mode !== 'side');
        document.getElementById('iso1-pane-angle')?.classList.toggle('hidden', iso1State.mode !== 'angle');
        markIsoMilestone(`iso1_${iso1State.mode}`);
        drawIsoStage1();
      });
    });

    const foldSl = document.getElementById('iso1-fold');
    const foldVal = document.getElementById('iso1-fold-val');
    foldSl?.addEventListener('input', () => {
      iso1State.axOffset = 0; // snap to isosceles for clean symmetry fold
      iso1State.foldPct = parseInt(foldSl.value, 10);
      if (foldVal) foldVal.textContent = `${iso1State.foldPct}%`;
      drawIsoStage1();
    });

    document.getElementById('btn-iso1-fold-play')?.addEventListener('click', () => {
      iso1State.axOffset = 0;
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        iso1State.foldPct = p;
        if (foldSl) foldSl.value = String(p);
        if (foldVal) foldVal.textContent = `${p}%`;
        drawIsoStage1();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    document.getElementById('btn-iso1-snap-iso')?.addEventListener('click', () => {
      iso1State.axOffset = 0;
      iso1State.ayHeight = 4.6;
      iso1State.foldPct = 0;
      if (foldSl) foldSl.value = '0';
      if (foldVal) foldVal.textContent = '0%';
      drawIsoStage1();
    });

    document.getElementById('btn-iso1-skew')?.addEventListener('click', () => {
      iso1State.axOffset = -1.9;
      iso1State.ayHeight = 4.4;
      iso1State.foldPct = 0;
      if (foldSl) foldSl.value = '0';
      if (foldVal) foldVal.textContent = '0%';
      drawIsoStage1();
    });

    document.getElementById('btn-iso1-side-49')?.addEventListener('click', (e) => {
      iso1State.sideCase = '4_9';
      e.target.classList.add('is-active');
      document.getElementById('btn-iso1-side-58')?.classList.remove('is-active');
      drawIsoStage1();
    });

    document.getElementById('btn-iso1-side-58')?.addEventListener('click', (e) => {
      iso1State.sideCase = '5_8';
      e.target.classList.add('is-active');
      document.getElementById('btn-iso1-side-49')?.classList.remove('is-active');
      drawIsoStage1();
    });

    const angSl = document.getElementById('iso1-ang');
    const angVal = document.getElementById('iso1-ang-val');
    angSl?.addEventListener('input', () => {
      iso1State.givenAngle = parseInt(angSl.value, 10);
      if (angVal) angVal.textContent = `${iso1State.givenAngle}°`;
      drawIsoStage1();
    });

    document.querySelectorAll('[data-iso1-ang-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        iso1State.givenAngle = parseInt(btn.getAttribute('data-iso1-ang-preset'), 10);
        if (angSl) angSl.value = String(iso1State.givenAngle);
        if (angVal) angVal.textContent = `${iso1State.givenAngle}°`;
        drawIsoStage1();
      });
    });

    // Drag vertex A in mode 'three'
    const canvas = document.getElementById('canvas-iso1');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        if (iso1State.mode !== 'three') return;
        const pos = getPointerPos(canvas, e);
        if (dist(pos, iso1State.lastGeom.A) < 34) {
          iso1State.draggingA = true;
          iso1State.foldPct = 0;
          if (foldSl) foldSl.value = '0';
          if (foldVal) foldVal.textContent = '0%';
          e.preventDefault();
        }
      };
      const onMove = (e) => {
        if (!iso1State.draggingA) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const { M, unit, baseY } = iso1State.lastGeom;
        const dx = (pos.x - M.x) / unit;
        const dy = (baseY - pos.y) / unit;
        iso1State.axOffset = Math.max(-3.8, Math.min(3.8, dx));
        iso1State.ayHeight = Math.max(2.2, Math.min(5.6, dy));
        drawIsoStage1();
      };
      const onUp = () => {
        iso1State.draggingA = false;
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
  // ISO STAGE 2: 等边三角形 60° 判定 & “角平分线 + 平行线 = 等腰”模型
  // =========================================================================
  const iso2State = {
    mode: 'equil', // 'equil' | 'bispara'
    apexAng: 60, // 28..116 deg
    bpAx: 0.42, // normalized x of A (0.25..0.75)
    bpHeight: 0.72, // height ratio
    showAngleTrace: true,
    draggingBpA: false,
    lastBpA: { x: 200, y: 60 }
  };

  function drawIsoStage2() {
    const canvas = document.getElementById('canvas-iso2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (iso2State.mode === 'equil') {
      drawIso2Equil(ctx, width, height, colors);
    } else {
      drawIso2BisPara(ctx, width, height, colors);
    }
  }

  function drawIso2Equil(ctx, width, height, colors) {
    let angA = iso2State.apexAng;
    const is60 = Math.abs(angA - 60) <= 2.4;
    if (is60) angA = 60;
    const angBC = (180 - angA) / 2;

    const legUnits = 6.0;
    const baseUnits = 2 * legUnits * Math.sin((angA / 2) * DEG);
    const legPx = Math.min(width * 0.36, height * 0.66);

    const halfB = legPx * Math.sin((angA / 2) * DEG);
    const hPx = legPx * Math.cos((angA / 2) * DEG);

    const cx = width * 0.5;
    const A = { x: cx, y: Math.max(44, (height - hPx) * 0.45) };
    const B = { x: cx - halfB, y: A.y + hPx };
    const C = { x: cx + halfB, y: A.y + hPx };

    drawPolygonFill(ctx, [A, B, C], is60 ? colors.emerald : colors.blue, 0.16);
    drawPolygonStroke(ctx, [A, B, C], is60 ? colors.emerald : colors.blue, 2.8);

    // Symmetry axes: 1 if isosceles, ALL 3 if equilateral!
    const Mbc = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };
    drawSegment(ctx, A, Mbc, colors.amber, 1.8, [5, 4]);
    if (is60) {
      const Mab = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
      const Mac = { x: (A.x + C.x) / 2, y: (A.y + C.y) / 2 };
      drawSegment(ctx, C, Mab, colors.amber, 1.8, [5, 4]);
      drawSegment(ctx, B, Mac, colors.amber, 1.8, [5, 4]);
      drawTickMark(ctx, B, C, 1, colors.emerald);
    }
    drawTickMark(ctx, A, B, 1, is60 ? colors.emerald : colors.blue);
    drawTickMark(ctx, A, C, 1, is60 ? colors.emerald : colors.blue);

    drawInteriorAngleArc(ctx, A, B, C, 28, colors.amber, `${angA}°`, { labelOffset: 20 });
    drawInteriorAngleArc(ctx, B, C, A, 28, is60 ? colors.emerald : colors.teal, `${angBC.toFixed(is60 ? 0 : 1)}°`, { labelOffset: 22 });
    drawInteriorAngleArc(ctx, C, A, B, 28, is60 ? colors.emerald : colors.teal, `${angBC.toFixed(is60 ? 0 : 1)}°`, { labelOffset: 22 });

    drawMidLabel(ctx, A, B, `AB = 6.0`, is60 ? colors.emerald : colors.blue, 20, -1);
    drawMidLabel(ctx, A, C, `AC = 6.0`, is60 ? colors.emerald : colors.blue, 20, 1);
    drawMidLabel(ctx, B, C, `BC = ${baseUnits.toFixed(2)}`, is60 ? colors.emerald : colors.coral, 20, 1);

    drawPoint(ctx, A.x, A.y, 'A', colors.amber, { radius: 5.5, ox: 0, oy: -16 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { radius: 5, ox: -16, oy: 12 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: 16, oy: 12 });

    renderInvariants('iso2-invariants', [
      { label: '顶角 ∠A', val: `${angA}°`, highlight: is60 },
      { label: '底角 ∠B = ∠C', val: `${angBC.toFixed(1)}°`, highlight: is60 },
      { label: '底边 BC (腰=6.0)', val: baseUnits.toFixed(2), highlight: is60 },
      { label: '对称轴条数', val: is60 ? '3 条 (等边△!)' : '1 条 (普通等腰)', highlight: is60 }
    ]);

    setSnapBadge(
      'iso2-snap-badge',
      is60,
      is60
        ? '🧲 磁吸 60°！AB = AC = BC = 6.0，3 条对称轴瞬间全部点亮——“有一个角为 60° 的等腰三角形必是等边三角形”！'
        : `🔍 当前等腰 AB = AC = 6.0，底边 BC = ${baseUnits.toFixed(2)} ≠ 6.0；把滑块推到 60° 看看什么时候三边全等！`
    );

    const insight = document.getElementById('iso2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🔺 等边三角形秒证判定（七下 18.3）：</strong>只要已知 <strong><code>AB = AC</code>（等腰）</strong>，再加上<strong>任意一个内角是 <code>60°</code></strong>（无论它是顶角还是底角！），立刻推出三个角全为 <code>60°</code> ⇒ 三边全等、升级为等边三角形，对称轴从 1 条暴增到 3 条！`;
    }
  }

  function drawIso2BisPara(ctx, width, height, colors) {
    // Triangle ABC with AB, AC, BC; BO bisects B, CO bisects C -> incenter O; DE || BC through O
    const B = { x: 46, y: height - 50 };
    const C = { x: width - 46, y: height - 50 };
    const A = {
      x: lerp(B.x + 50, C.x - 50, iso2State.bpAx),
      y: height - 50 - (height - 108) * iso2State.bpHeight
    };
    iso2State.lastBpA = A;

    const a = dist(B, C);
    const b = dist(A, C);
    const c = dist(A, B);
    const perim = a + b + c;
    // Incenter O = (aA + bB + cC) / (a+b+c)
    const O = {
      x: (a * A.x + b * B.x + c * C.x) / perim,
      y: (a * A.y + b * B.y + c * C.y) / perim
    };

    // Line through O parallel to horizontal BC (y = O.y) intersects AB at D and AC at E
    const tD = (O.y - A.y) / (B.y - A.y);
    const D = { x: lerp(A.x, B.x, tD), y: O.y };
    const E = { x: lerp(A.x, C.x, tD), y: O.y };

    // Logical scale: set BC = 10.0 units
    const pxPerU = a / 10.0;
    const abU = c / pxPerU;
    const acU = b / pxPerU;
    const adU = dist(A, D) / pxPerU;
    const aeU = dist(A, E) / pxPerU;
    const doU = dist(D, O) / pxPerU;
    const eoU = dist(E, O) / pxPerU;
    const perimADE = adU + aeU + doU + eoU;

    // Fills
    drawPolygonFill(ctx, [A, D, E], colors.blue, 0.1);
    if (iso2State.showAngleTrace) {
      drawPolygonFill(ctx, [D, B, O], colors.coral, 0.16);
      drawPolygonFill(ctx, [E, C, O], colors.emerald, 0.16);
    }
    drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.4);

    // Parallel line DE and angle bisectors BO, CO
    drawSegment(ctx, D, E, colors.amber, 3.0);
    drawSegment(ctx, B, O, colors.coral, 2.2, [5, 3]);
    drawSegment(ctx, C, O, colors.emerald, 2.2, [5, 3]);

    if (iso2State.showAngleTrace) {
      // Highlight equal legs DB = DO and EC = EO
      drawSegment(ctx, D, B, colors.coral, 3.4);
      drawSegment(ctx, D, O, colors.coral, 3.4);
      drawTickMark(ctx, D, B, 1, colors.coral);
      drawTickMark(ctx, D, O, 1, colors.coral);

      drawSegment(ctx, E, C, colors.emerald, 3.4);
      drawSegment(ctx, E, O, colors.emerald, 3.4);
      drawTickMark(ctx, E, C, 2, colors.emerald);
      drawTickMark(ctx, E, O, 2, colors.emerald);

      // Equal angles ∠1 = ∠2 = ∠3
      drawInteriorAngleArc(ctx, B, O, D, 24, colors.coral, '∠1', { labelOffset: 14 });
      drawInteriorAngleArc(ctx, B, C, O, 30, colors.coral, '∠2', { labelOffset: 15 });
      drawInteriorAngleArc(ctx, O, B, D, 22, colors.coral, '∠3', { labelOffset: 15 });
    }

    drawPoint(ctx, A.x, A.y, 'A (拖我变形)', colors.blue, { radius: 6.5, draggable: true, ox: 0, oy: -16 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { radius: 5, ox: -14, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: 14, oy: 14 });
    drawPoint(ctx, D.x, D.y, 'D', colors.coral, { radius: 4.5, ox: -15, oy: -4 });
    drawPoint(ctx, E.x, E.y, 'E', colors.emerald, { radius: 4.5, ox: 15, oy: -4 });
    drawPoint(ctx, O.x, O.y, 'O', colors.amber, { radius: 5, ox: 0, oy: -15 });

    renderInvariants('iso2-invariants', [
      { label: 'DB = DO (左等腰)', val: `${doU.toFixed(2)} = ${doU.toFixed(2)}`, highlight: true },
      { label: 'EC = EO (右等腰)', val: `${eoU.toFixed(2)} = ${eoU.toFixed(2)}`, highlight: true },
      { label: 'AB + AC', val: (abU + acU).toFixed(2), highlight: false },
      { label: '△ADE 周长 (恒=AB+AC!)', val: perimADE.toFixed(2), highlight: true }
    ]);

    setSnapBadge(
      'iso2-snap-badge',
      true,
      `⚡ 黄金倒角不变量：无论你怎么拖动蓝点 A，折线 DO+OE 永远精准等于 DB+EC ⇒ △ADE 周长恒 = AB + AC = ${perimADE.toFixed(2)}！`
    );

    const insight = document.getElementById('iso2-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🔥 初中第一倒角模型（角平分线 + 平行线 ⇒ 必出等腰）：</strong><br>` +
        `∵ <code>BO</code> 平分 <code>∠ABC</code> 得 <code>∠1 = ∠2</code>，又 <code>DE ∥ BC</code> 得内错角 <code>∠2 = ∠3</code> ⇒ <code>∠1 = ∠3</code> ⇒ <strong><code>DB = DO</code></strong>；同理 <strong><code>EC = EO</code></strong>！把 <code>DE</code> 拆成两截折到腰上，<strong><code>△ADE 周长 = AB + AC</code></strong> 一眼秒杀！`;
    }
  }

  function initIsoStage2() {
    document.querySelectorAll('.iso2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        iso2State.mode = btn.getAttribute('data-iso2');
        document.querySelectorAll('.iso2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('iso2-pane-equil')?.classList.toggle('hidden', iso2State.mode !== 'equil');
        document.getElementById('iso2-pane-bispara')?.classList.toggle('hidden', iso2State.mode !== 'bispara');
        markIsoMilestone(`iso2_${iso2State.mode}`);
        drawIsoStage2();
      });
    });

    const apexSl = document.getElementById('iso2-apex');
    const apexVal = document.getElementById('iso2-apex-val');
    apexSl?.addEventListener('input', () => {
      let v = parseInt(apexSl.value, 10);
      const is60 = Math.abs(v - 60) <= 2.4;
      if (is60) v = 60;
      iso2State.apexAng = v;
      if (apexVal) apexVal.textContent = is60 ? '60° (磁吸等边!)' : `${v}°`;
      drawIsoStage2();
    });

    document.getElementById('btn-iso2-snap-60')?.addEventListener('click', () => {
      iso2State.apexAng = 60;
      if (apexSl) apexSl.value = '60';
      if (apexVal) apexVal.textContent = '60° (磁吸等边!)';
      drawIsoStage2();
    });

    document.getElementById('btn-iso2-trace-toggle')?.addEventListener('click', (e) => {
      iso2State.showAngleTrace = !iso2State.showAngleTrace;
      e.target.classList.toggle('is-active', iso2State.showAngleTrace);
      e.target.textContent = iso2State.showAngleTrace ? '👁️ 隐藏双等腰高亮' : '✨ 点亮双等腰与内错角';
      drawIsoStage2();
    });

    document.getElementById('btn-iso2-bp-reset')?.addEventListener('click', () => {
      iso2State.bpAx = 0.42;
      iso2State.bpHeight = 0.72;
      drawIsoStage2();
    });

    const canvas = document.getElementById('canvas-iso2');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        if (iso2State.mode !== 'bispara') return;
        const pos = getPointerPos(canvas, e);
        if (dist(pos, iso2State.lastBpA) < 34) {
          iso2State.draggingBpA = true;
          e.preventDefault();
        }
      };
      const onMove = (e) => {
        if (!iso2State.draggingBpA) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const rect = canvas.getBoundingClientRect();
        const w = rect.width || 360;
        const h = 340;
        iso2State.bpAx = Math.max(0.15, Math.min(0.85, (pos.x - 96) / Math.max(80, w - 192)));
        iso2State.bpHeight = Math.max(0.38, Math.min(0.92, (h - 50 - pos.y) / (h - 108)));
        drawIsoStage2();
      };
      const onUp = () => {
        iso2State.draggingBpA = false;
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
  // ISO STAGE 3: 线段垂直平分线（尺规圆规动画 · 周长转化 · 三角形外心）
  // =========================================================================
  const iso3State = {
    mode: 'perp', // 'perp' | 'perim' | 'circum'
    pY: 88, // draggable P y-coord along perpendicular bisector
    compassPct: 100, // 0..100 compass construction arcs
    compassShortTrap: false, // radius <= 1/2 AB counterexample
    perimFoldPct: 100, // 0..100 fold DC onto DB
    circumAx: 0.42,
    circumAy: 0.24,
    draggingP: false,
    draggingCircA: false,
    lastP: { x: 200, y: 88 },
    lastCircA: { x: 180, y: 80 }
  };

  function drawIsoStage3() {
    const canvas = document.getElementById('canvas-iso3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 340);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (iso3State.mode === 'perp') {
      drawIso3Perp(ctx, width, height, colors);
    } else if (iso3State.mode === 'perim') {
      drawIso3Perim(ctx, width, height, colors);
    } else {
      drawIso3Circum(ctx, width, height, colors);
    }
  }

  function drawIso3Perp(ctx, width, height, colors) {
    const my = height * 0.64;
    const mx = width * 0.5;
    const halfAB = Math.min(width * 0.28, 118);
    const A = { x: mx - halfAB, y: my };
    const B = { x: mx + halfAB, y: my };
    const M = { x: mx, y: my };

    let py = iso3State.pY;
    const isAtMid = Math.abs(py - my) <= 10;
    if (isAtMid) py = my;
    const P = { x: mx, y: py };
    iso3State.lastP = P;

    // Compass construction arcs
    const t = iso3State.compassPct / 100;
    const rCompass = iso3State.compassShortTrap ? halfAB * 0.84 : halfAB * 1.28;
    if (t > 0.02) {
      const span = t * Math.PI * 0.92;
      ctx.save();
      ctx.strokeStyle = iso3State.compassShortTrap ? colors.error : colors.teal;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(A.x, A.y, rCompass, -span / 2, span / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(B.x, B.y, rCompass, Math.PI - span / 2, Math.PI + span / 2);
      ctx.stroke();
      ctx.restore();
    }

    // Perpendicular bisector line (only if valid radius)
    if (!iso3State.compassShortTrap) {
      drawSegment(ctx, { x: mx, y: 20 }, { x: mx, y: height - 20 }, colors.amber, 2.4, [6, 4]);
      drawRightAngleMark(ctx, M, B, { x: mx, y: my - 40 }, 11, colors.amber);

      // Equal distances PA = PB
      drawPolygonFill(ctx, [P, A, B], colors.blue, 0.12);
      drawSegment(ctx, P, A, colors.blue, 3.0);
      drawSegment(ctx, P, B, colors.blue, 3.0);
      if (!isAtMid) {
        drawTickMark(ctx, P, A, 1, colors.blue);
        drawTickMark(ctx, P, B, 1, colors.blue);
      }

      const pxPerU = (halfAB * 2) / 8.0; // AB = 8.0 units
      const paU = dist(P, A) / pxPerU;
      drawMidLabel(ctx, P, A, `PA = ${paU.toFixed(2)}`, colors.blue, 20, -1);
      drawMidLabel(ctx, P, B, `PB = ${paU.toFixed(2)}`, colors.blue, 20, 1);

      drawPoint(ctx, P.x, P.y, 'P (沿中垂线上下拖动)', colors.coral, {
        radius: 6.5,
        draggable: true,
        ox: 74,
        oy: -10
      });

      renderInvariants('iso3-invariants', [
        { label: '线段 AB', val: '8.00 (AM=BM=4.00)', highlight: false },
        { label: 'PA 距离', val: paU.toFixed(2), highlight: true },
        { label: 'PB 距离', val: paU.toFixed(2), highlight: true },
        { label: 'PA − PB (恒为 0!)', val: '0.00 ✅', highlight: true }
      ]);

      setSnapBadge(
        'iso3-snap-badge',
        true,
        isAtMid
          ? '🧲 磁吸中点 M！PA = PB = 4.00 达到最小值（此时 P 与中点重合）！'
          : `✅ 垂直平分线核心不变量：无论把点 P 拖多高或多低，始终精确保持 PA = PB = ${paU.toFixed(2)}！`
      );
    } else {
      ctx.save();
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillStyle = colors.error;
      ctx.textAlign = 'center';
      ctx.fillText('❌ 半径 R ≤ ½AB：两段圆弧完全相离，找不到交点！', mx, 48);
      ctx.restore();

      renderInvariants('iso3-invariants', [
        { label: '圆规半径 R', val: '0.42 AB (< ½AB ❌)', highlight: true },
        { label: '两弧交点数', val: '0 个 (无法作图)', highlight: true },
        { label: '尺规铁律', val: 'R 必须严格 > ½AB', highlight: false },
        { label: '本质依据', val: '三角形两边之和 > 第三边', highlight: false }
      ]);

      setSnapBadge(
        'iso3-snap-badge',
        false,
        '⚠️ 尺规作图反例：如果圆规半径 ≤ ½AB，两圆相离根本交不出上下两点！这就是课本强调“半径大于 ½AB”的真正原因！'
      );
    }

    drawSegment(ctx, A, B, colors.fg, 3.0);
    drawTickMark(ctx, A, M, 2, colors.amber);
    drawTickMark(ctx, M, B, 2, colors.amber);
    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 5, ox: -14, oy: 14 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { radius: 5, ox: 14, oy: 14 });
    drawPoint(ctx, M.x, M.y, 'M', colors.amber, { radius: 4, ox: 14, oy: 16 });

    const insight = document.getElementById('iso3-insight-box');
    if (insight) {
      insight.innerHTML = iso3State.compassShortTrap
        ? `<strong>🚨 尺规作图必考问答题：</strong>“为什么以 A、B 为圆心画弧时，半径必须大于 <code>½AB</code>？”答案就在眼前：如果半径 ≤ <code>½AB</code>，两弧不相交（或仅切于中点一点），根本无法确定垂直平分线！`
        : `<strong>🧭 垂直平分线互逆双定理（七下 18.4）：</strong><br>① <strong>性质</strong>：点 P 在 AB 中垂线上 ⇒ <code>PA = PB</code>（见中垂线，连两端，造等腰！）；<br>② <strong>逆定理</strong>：若 <code>PA = PB</code> ⇒ 点 P 必在 AB 的中垂线上！`;
    }
  }

  function drawIso3Perim(ctx, width, height, colors) {
    // Triangle ABC with AB=6, AC=10, BC=8 (or clean obtuse/acute where perp bisector of BC hits AC at D!)
    // Use A(left-top), B(left-bot), C(right-bot): let B=(60,280), C=(w-56,280), A=(105,66)
    const B = { x: 56, y: height - 52 };
    const C = { x: width - 54, y: height - 52 };
    const A = { x: Math.max(82, width * 0.25), y: 54 };

    // Midpoint M of BC -> perpendicular bisector is vertical line x = (B.x + C.x) / 2!
    const mx = (B.x + C.x) / 2;
    const M = { x: mx, y: B.y };
    // Intersection D of x = mx with segment AC
    const tD = (mx - A.x) / (C.x - A.x);
    const D = { x: mx, y: lerp(A.y, C.y, tD) };

    const foldT = iso3State.perimFoldPct / 100;
    // Reflect C across vertical line x = mx -> lands on B!
    const Cfold = { x: M.x + (C.x - M.x) * Math.cos(foldT * Math.PI), y: C.y };

    // Logical lengths normalized so AB = 6.0, AC = 10.0
    const pxPerU = dist(A, B) / 6.0;
    const acU = dist(A, C) / pxPerU;
    const adU = dist(A, D) / pxPerU;
    const dcU = dist(D, C) / pxPerU;

    drawPolygonFill(ctx, [A, B, D], colors.blue, 0.14);
    drawPolygonFill(ctx, [D, B, C], colors.emerald, 0.1);
    drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.4);

    // Perpendicular bisector DE
    drawSegment(ctx, { x: mx, y: D.y - 34 }, { x: mx, y: M.y + 22 }, colors.amber, 2.2, [6, 4]);
    drawRightAngleMark(ctx, M, C, D, 10, colors.amber);

    // Highlight AB, AD, and folding segment DC -> DB
    drawSegment(ctx, A, B, colors.blue, 3.2);
    drawSegment(ctx, A, D, colors.teal, 3.2);
    drawSegment(ctx, D, C, colors.coral, 2.8, [5, 3]);
    drawSegment(ctx, D, B, colors.emerald, 3.2);

    // Animated folding segment D -> Cfold
    if (foldT > 0.02 && foldT < 0.99) {
      drawSegment(ctx, D, Cfold, colors.coral, 3.6);
      drawPoint(ctx, Cfold.x, Cfold.y, "C'", colors.coral, { radius: 5, ox: 0, oy: 16 });
    }

    drawTickMark(ctx, D, B, 1, colors.emerald);
    drawTickMark(ctx, D, C, 1, colors.coral);

    drawMidLabel(ctx, A, B, 'AB = 6.0', colors.blue, 24, 1);
    drawMidLabel(ctx, A, D, `AD=${adU.toFixed(1)}`, colors.teal, 16, -1);
    drawMidLabel(ctx, D, C, `DC=${dcU.toFixed(1)}`, colors.coral, 16, -1);
    drawMidLabel(ctx, D, B, `DB=${dcU.toFixed(1)}`, colors.emerald, 18, -1);

    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 5, ox: -12, oy: -12 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { radius: 5, ox: -14, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: 14, oy: 14 });
    drawPoint(ctx, D.x, D.y, 'D', colors.amber, { radius: 5.5, ox: 14, oy: -12 });

    renderInvariants('iso3-invariants', [
      { label: 'DB = DC (中垂线)', val: `${dcU.toFixed(2)} = ${dcU.toFixed(2)}`, highlight: true },
      { label: 'AB + AC', val: (6.0 + acU).toFixed(2), highlight: false },
      { label: '△ABD 周长 (AB+AD+DB)', val: (6.0 + adU + dcU).toFixed(2), highlight: true },
      { label: '转化公式', val: '周长 = AB + AC!', highlight: true }
    ]);

    setSnapBadge(
      'iso3-snap-badge',
      foldT > 0.94,
      foldT > 0.94
        ? '✅ 折叠重合！绿线 DB 与红线 DC 彻底等长 ⇒ △ABD 周长 = AB + (AD + DC) = AB + AC，连 BC 都不用知道！'
        : '🪞 拖动“等长翻折”滑块到 100%，亲眼把 DC 折到 DB 上，瞬间看懂七下最经典的“中垂线周长转化”！'
    );

    const insight = document.getElementById('iso3-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>⚡ 七下期中送分神技（中垂线周长转化）：</strong>看到“<code>DE</code> 垂直平分 <code>BC</code> 交 <code>AC</code> 于 <code>D</code>”，立刻得出 <strong><code>DB = DC</code></strong>，把折线 <code>AD + DB</code> 替换成整条直线 <strong><code>AD + DC = AC</code></strong>，于是 <strong><code>△ABD 周长 = AB + AC</code></strong>！`;
    }
  }

  function drawIso3Circum(ctx, width, height, colors) {
    const B = { x: width * 0.28, y: height - 68 };
    const C = { x: width * 0.72, y: height - 68 };
    let Ax = lerp(width * 0.16, width * 0.84, iso3State.circumAx);
    let Ay = lerp(42, height - 115, iso3State.circumAy);

    // Magnetic snap when ∠BAC ≈ 90° (A lies on semicircle with diameter BC!)
    const midBC = { x: (B.x + C.x) / 2, y: B.y };
    const radBC = dist(B, C) / 2;
    const distToMid = Math.hypot(Ax - midBC.x, Ay - midBC.y);
    const isRightSnap = Math.abs(distToMid - radBC) <= 10;
    if (isRightSnap) {
      const ang = Math.atan2(Ay - midBC.y, Ax - midBC.x);
      Ax = midBC.x + radBC * Math.cos(ang);
      Ay = midBC.y + radBC * Math.sin(ang);
    }

    const A = { x: Ax, y: Ay };
    iso3State.lastCircA = A;

    // Circumcenter O via determinant formula
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const ux =
      ((A.x * A.x + A.y * A.y) * (B.y - C.y) +
        (B.x * B.x + B.y * B.y) * (C.y - A.y) +
        (C.x * C.x + C.y * C.y) * (A.y - B.y)) /
      (d || 1);
    const uy =
      ((A.x * A.x + A.y * A.y) * (C.x - B.x) +
        (B.x * B.x + B.y * B.y) * (A.x - C.x) +
        (C.x * C.x + C.y * C.y) * (B.x - A.x)) /
      (d || 1);
    const O = { x: ux, y: uy };
    const R = dist(O, A);

    // Angle at A
    const angA =
      Math.acos(
        Math.max(-1, Math.min(1, ((B.x - A.x) * (C.x - A.x) + (B.y - A.y) * (C.y - A.y)) / (dist(A, B) * dist(A, C))))
      ) * RAD;
    const triType = isRightSnap ? '直角三角形 (∠A=90°)' : angA > 90.5 ? '钝角三角形 (∠A>90°)' : '锐角三角形';
    const oPos = isRightSnap ? '恰好在斜边 BC 中点！' : angA > 90.5 ? '跑到三角形外部！' : '落在三角形内部！';

    // Circumcircle
    ctx.save();
    ctx.beginPath();
    ctx.arc(O.x, O.y, Math.min(R, 900), 0, Math.PI * 2);
    ctx.strokeStyle = colors.teal;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.restore();

    // Three perpendicular bisectors from edge midpoints to O
    const Mab = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    const Mac = { x: (A.x + C.x) / 2, y: (A.y + C.y) / 2 };
    const Mbc = midBC;

    drawSegment(ctx, Mab, O, colors.amber, 2.0, [5, 3]);
    drawSegment(ctx, Mac, O, colors.amber, 2.0, [5, 3]);
    drawSegment(ctx, Mbc, O, colors.amber, 2.0, [5, 3]);

    // Radii OA = OB = OC
    drawSegment(ctx, O, A, colors.teal, 1.8);
    drawSegment(ctx, O, B, colors.teal, 1.8);
    drawSegment(ctx, O, C, colors.teal, 1.8);

    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.12);
    drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.5);
    if (isRightSnap) drawRightAngleMark(ctx, A, B, C, 12, colors.emerald);

    drawInteriorAngleArc(ctx, A, B, C, 24, isRightSnap ? colors.emerald : colors.blue, `${isRightSnap ? 90 : angA.toFixed(0)}°`, {
      labelOffset: 18
    });

    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { radius: 5, ox: -14, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { radius: 5, ox: 14, oy: 14 });
    drawPoint(ctx, O.x, O.y, 'O (外心)', colors.amber, { radius: 6, ox: 30, oy: 14 });
    drawPoint(ctx, A.x, A.y, 'A (自由拖动)', colors.coral, { radius: 6.5, draggable: true, ox: 0, oy: -16 });

    renderInvariants('iso3-invariants', [
      { label: '当前类型', val: triType, highlight: isRightSnap },
      { label: '三边中垂线交点', val: '恒共点 O (外心)', highlight: true },
      { label: 'OA = OB = OC', val: '三半径恒相等!', highlight: true },
      { label: '外心 O 位置', val: oPos, highlight: true }
    ]);

    setSnapBadge(
      'iso3-snap-badge',
      isRightSnap,
      isRightSnap
        ? '🧲 磁吸直角 ∠A = 90°！外心 O 恰好落在斜边中点 ⇒ OA = OB = OC = ½BC（直接打通八上“斜边中线等于斜边一半”！）'
        : `⭕ 向下拖动点 A 靠近半圆即可磁吸 90°，继续往下拖成钝角，看外心 O 跑出三角形外部！`
    );

    const insight = document.getElementById('iso3-insight-box');
    if (insight) {
      insight.innerHTML =
        `<strong>🔗 知识图谱超级联动（七下 → 八上 → 九下）：</strong>三边垂直平分线的交点 <code>O</code> 到三个顶点等距（<code>OA = OB = OC</code>），这就是九下《圆》的<strong>外接圆圆心（外心）</strong>；当拖成直角三角形时，外心恰好停在斜边中点，直接一举证明八上<strong>“斜边中线 = ½斜边”</strong>！`;
    }
  }

  function initIsoStage3() {
    document.querySelectorAll('.iso3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        iso3State.mode = btn.getAttribute('data-iso3');
        document.querySelectorAll('.iso3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('iso3-pane-perp')?.classList.toggle('hidden', iso3State.mode !== 'perp');
        document.getElementById('iso3-pane-perim')?.classList.toggle('hidden', iso3State.mode !== 'perim');
        document.getElementById('iso3-pane-circum')?.classList.toggle('hidden', iso3State.mode !== 'circum');
        markIsoMilestone(`iso3_${iso3State.mode}`);
        drawIsoStage3();
      });
    });

    const compSl = document.getElementById('iso3-compass');
    const compVal = document.getElementById('iso3-compass-val');
    compSl?.addEventListener('input', () => {
      iso3State.compassPct = parseInt(compSl.value, 10);
      if (compVal) compVal.textContent = `${iso3State.compassPct}%`;
      drawIsoStage3();
    });

    document.getElementById('btn-iso3-short-trap')?.addEventListener('click', (e) => {
      iso3State.compassShortTrap = !iso3State.compassShortTrap;
      e.target.classList.toggle('is-active', iso3State.compassShortTrap);
      e.target.textContent = iso3State.compassShortTrap ? '✅ 恢复正常半径 (R > ½AB)' : '⚠️ 反例测试：把半径调小到 ≤ ½AB';
      drawIsoStage3();
    });

    const pfSl = document.getElementById('iso3-pfold');
    const pfVal = document.getElementById('iso3-pfold-val');
    pfSl?.addEventListener('input', () => {
      iso3State.perimFoldPct = parseInt(pfSl.value, 10);
      if (pfVal) pfVal.textContent = `${iso3State.perimFoldPct}%`;
      drawIsoStage3();
    });

    document.getElementById('btn-iso3-pfold-play')?.addEventListener('click', () => {
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        iso3State.perimFoldPct = p;
        if (pfSl) pfSl.value = String(p);
        if (pfVal) pfVal.textContent = `${p}%`;
        drawIsoStage3();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    document.getElementById('btn-iso3-circ-acute')?.addEventListener('click', () => {
      iso3State.circumAx = 0.45;
      iso3State.circumAy = 0.12;
      drawIsoStage3();
    });
    document.getElementById('btn-iso3-circ-right')?.addEventListener('click', () => {
      iso3State.circumAx = 0.5;
      iso3State.circumAy = 0.62;
      drawIsoStage3();
    });
    document.getElementById('btn-iso3-circ-obtuse')?.addEventListener('click', () => {
      iso3State.circumAx = 0.5;
      iso3State.circumAy = 0.88;
      drawIsoStage3();
    });

    // Drag handlers for P (perp mode) and A (circum mode)
    const canvas = document.getElementById('canvas-iso3');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        const pos = getPointerPos(canvas, e);
        if (iso3State.mode === 'perp' && !iso3State.compassShortTrap && dist(pos, iso3State.lastP) < 34) {
          iso3State.draggingP = true;
          e.preventDefault();
        } else if (iso3State.mode === 'circum' && dist(pos, iso3State.lastCircA) < 34) {
          iso3State.draggingCircA = true;
          e.preventDefault();
        }
      };
      const onMove = (e) => {
        if (!iso3State.draggingP && !iso3State.draggingCircA) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const rect = canvas.getBoundingClientRect();
        const w = rect.width || 360;
        const h = 340;
        if (iso3State.draggingP) {
          iso3State.pY = Math.max(36, Math.min(h - 32, pos.y));
        } else if (iso3State.draggingCircA) {
          iso3State.circumAx = Math.max(0.05, Math.min(0.95, (pos.x - w * 0.16) / (w * 0.68)));
          iso3State.circumAy = Math.max(0.02, Math.min(0.96, (pos.y - 42) / (h - 157)));
        }
        drawIsoStage3();
      };
      const onUp = () => {
        iso3State.draggingP = false;
        iso3State.draggingCircA = false;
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
  // ISO STAGE 4: 等腰与垂直平分线破题诊所（5道七下高频母题 + 3级脚手架）
  // =========================================================================
  const isoClinicProblems = [
    {
      title: '母题 1 · 边长无图分类讨论（防踩三边关系坑！）',
      tag: '分类讨论 · 三边关系',
      prompt: '已知等腰三角形的两条边长分别为 4 和 9，则这个等腰三角形的周长为（  ）',
      hint1: '📌 条件高亮：题目没说 4 和 9 谁是腰、谁是底，必须分“4 当腰”和“9 当腰”两种情况检验！',
      hint2: '🧠 联想三边关系反例：若三边为 4、4、9，满足“两边之和大于第三边”吗？',
      hint3: '✏️ 破题算式：4 + 4 = 8 < 9（舍去！）；只能取 9、9、4 ⇒ 周长 = 9 + 9 + 4 = 22！',
      options: ['17', '22', '17 或 22', '26'],
      correct: 1,
      explain: '✅ 漂亮避坑！选 C 的同学忘了检验三角形三边关系：4 + 4 < 9 根本拼不出三角形，必须舍去，唯一解是 22！',
      draw: (ctx, w, h, colors, lvl) => {
        const B = { x: w * 0.34, y: h - 34 };
        const C = { x: w * 0.66, y: h - 34 };
        const A = { x: w * 0.5, y: 36 };
        drawPolygonFill(ctx, [A, B, C], colors.emerald, 0.15);
        drawPolygonStroke(ctx, [A, B, C], colors.emerald, 2.5);
        drawMidLabel(ctx, A, B, lvl >= 3 ? '9' : '?', colors.emerald, 14, -1);
        drawMidLabel(ctx, A, C, lvl >= 3 ? '9' : '?', colors.emerald, 14, 1);
        drawMidLabel(ctx, B, C, lvl >= 3 ? '4' : '4 或 9', colors.fg, 16, 1);
        if (lvl >= 2) {
          ctx.save();
          ctx.font = '700 12px system-ui, sans-serif';
          ctx.fillStyle = colors.error;
          ctx.textAlign = 'center';
          ctx.fillText('❌ 4+4 < 9 舍去！', w * 0.5, 20);
          ctx.restore();
        }
      }
    },
    {
      title: '母题 2 · 已知一个内角求顶角（锐角必双解！）',
      tag: '角度双解 · 顶角 vs 底角',
      prompt: '已知等腰三角形的一个内角是 50°，则它的顶角度数是（  ）',
      hint1: '📌 条件高亮：50° 是锐角（< 90°），所以它既可能当顶角，也可能当底角！',
      hint2: '🧠 联想两种情况：① 50° 当顶角 ⇒ 顶角就是 50°；② 50° 当底角 ⇒ 另一个底角也是 50°！',
      hint3: '✏️ 破题算式：情况②顶角 = 180° − 50° − 50° = 80° ⇒ 顶角为 50° 或 80°！',
      options: ['50°', '80°', '50° 或 80°', '50° 或 65°'],
      correct: 2,
      explain: '✅ 稳拿全分！注意题目问的是“顶角”（不是求底角 65°）：50° 是锐角，做顶角得 50°，做底角得顶角 80°，双解缺一不可！',
      draw: (ctx, w, h, colors, lvl) => {
        const A1 = { x: w * 0.27, y: 40 };
        const B1 = { x: w * 0.12, y: h - 38 };
        const C1 = { x: w * 0.42, y: h - 38 };
        drawPolygonFill(ctx, [A1, B1, C1], colors.emerald, 0.14);
        drawPolygonStroke(ctx, [A1, B1, C1], colors.emerald, 2.2);
        drawInteriorAngleArc(ctx, A1, B1, C1, 20, colors.amber, '50°', { labelOffset: 16 });

        const A2 = { x: w * 0.73, y: 58 };
        const B2 = { x: w * 0.54, y: h - 38 };
        const C2 = { x: w * 0.92, y: h - 38 };
        drawPolygonFill(ctx, [A2, B2, C2], colors.blue, 0.14);
        drawPolygonStroke(ctx, [A2, B2, C2], colors.blue, 2.2);
        drawInteriorAngleArc(ctx, B2, C2, A2, 20, colors.amber, '50°', { labelOffset: 16 });
        if (lvl >= 3) drawInteriorAngleArc(ctx, A2, B2, C2, 18, colors.blue, '80°!', { labelOffset: 16 });
      }
    },
    {
      title: '母题 3 · 角平分线 + 平行线 ⇒ 周长秒杀',
      tag: '黄金模型 · 双等腰转化',
      prompt: '在 △ABC 中，AB = 7，AC = 9，∠ABC 与 ∠ACB 的平分线交于 O，过 O 作 DE ∥ BC 交 AB、AC 于 D、E，则 △ADE 周长为（  ）',
      hint1: '📌 条件高亮：同时出现“角平分线 BO/CO”与“平行线 DE ∥ BC”！',
      hint2: '🧠 联想口诀：“角平分线遇平行，必出等腰三角形！” ⇒ DB = DO 且 EC = EO！',
      hint3: '✏️ 破题算式：△ADE 周长 = AD + DO + OE + AE = (AD + DB) + (EC + AE) = AB + AC = 7 + 9 = 16！',
      options: ['14', '16', '18', '条件不足，缺 BC 长度'],
      correct: 1,
      explain: '✅ 秒杀！DE 恰好拆成 DO + OE = DB + EC，所以 △ADE 的周长恒等于 AB + AC = 16，根本不需要知道底边 BC！',
      draw: (ctx, w, h, colors, lvl) => {
        const B = { x: 38, y: h - 32 };
        const C = { x: w - 38, y: h - 32 };
        const A = { x: w * 0.44, y: 32 };
        const O = { x: w * 0.48, y: h - 78 };
        const t = (O.y - A.y) / (B.y - A.y);
        const D = { x: lerp(A.x, B.x, t), y: O.y };
        const E = { x: lerp(A.x, C.x, t), y: O.y };
        drawPolygonFill(ctx, [A, D, E], colors.blue, 0.14);
        drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.2);
        drawSegment(ctx, D, E, colors.amber, 2.6);
        drawSegment(ctx, B, O, colors.coral, 2, [4, 3]);
        drawSegment(ctx, C, O, colors.emerald, 2, [4, 3]);
        if (lvl >= 2) {
          drawSegment(ctx, D, B, colors.coral, 3.0);
          drawSegment(ctx, D, O, colors.coral, 3.0);
          drawSegment(ctx, E, C, colors.emerald, 3.0);
          drawSegment(ctx, E, O, colors.emerald, 3.0);
        }
        drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 4, ox: 0, oy: -12 });
        drawPoint(ctx, D.x, D.y, 'D', colors.coral, { radius: 4, ox: -12, oy: -4 });
        drawPoint(ctx, E.x, E.y, 'E', colors.emerald, { radius: 4, ox: 12, oy: -4 });
        drawPoint(ctx, O.x, O.y, 'O', colors.amber, { radius: 4, ox: 0, oy: -12 });
      }
    },
    {
      title: '母题 4 · 垂直平分线周长转化',
      tag: '中垂线性质 · 等量代换',
      prompt: '在 △ABC 中，AB = 6，AC = 10，边 BC 的垂直平分线交 AC 于点 D，连接 BD，则 △ABD 的周长为（  ）',
      hint1: '📌 条件高亮：点 D 在边 BC 的垂直平分线上！',
      hint2: '🧠 联想中垂线性质定理：垂直平分线上的点到线段两端距离相等 ⇒ DB = DC！',
      hint3: '✏️ 破题算式：△ABD 周长 = AB + AD + DB = AB + (AD + DC) = AB + AC = 6 + 10 = 16！',
      options: ['12', '16', '20', '18'],
      correct: 1,
      explain: '✅ 稳准狠！只要看到某边垂直平分线交另一边于点 D，立刻写出 DB = DC，把 AD + DB 合并为 AC，一秒得出 6 + 10 = 16！',
      draw: (ctx, w, h, colors, lvl) => {
        const B = { x: 42, y: h - 32 };
        const C = { x: w - 42, y: h - 32 };
        const A = { x: w * 0.28, y: 34 };
        const mx = (B.x + C.x) / 2;
        const D = { x: mx, y: lerp(A.y, C.y, (mx - A.x) / (C.x - A.x)) };
        drawPolygonFill(ctx, [A, B, D], colors.blue, 0.14);
        drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.2);
        drawSegment(ctx, { x: mx, y: D.y - 20 }, { x: mx, y: B.y + 12 }, colors.amber, 2, [5, 3]);
        drawSegment(ctx, D, B, colors.emerald, 2.6);
        if (lvl >= 2) {
          drawSegment(ctx, D, C, colors.emerald, 3.0);
          drawTickMark(ctx, D, B, 1, colors.emerald);
          drawTickMark(ctx, D, C, 1, colors.emerald);
        }
        drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 4, ox: -10, oy: -10 });
        drawPoint(ctx, D.x, D.y, 'D', colors.amber, { radius: 4.5, ox: 12, oy: -10 });
      }
    },
    {
      title: '母题 5 · 等腰三角形高线内/外双解（七下压轴！）',
      tag: '高线位置 · 锐/钝双解',
      prompt: '已知等腰三角形一腰上的高与另一腰的夹角为 30°，则该等腰三角形顶角的度数是（  ）',
      hint1: '📌 条件高亮：题目没有画图，也没有说这是锐角还是钝角等腰三角形！腰上的高可能落在内部，也可能落在延长线上（外部）！',
      hint2: '🧠 联想两张图：① 锐角等腰：高 BD 落内部，Rt△ABD 中 ∠ABD = 30° ⇒ ∠A = 60°；② 钝角等腰：高落延长线上！',
      hint3: '✏️ 破题算式：情况②中 ∠BAD（外角）= 60° ⇒ 顶角 ∠BAC = 180° − 60° = 120° ⇒ 答案是 60° 或 120°！',
      options: ['60°', '120°', '60° 或 120°', '30° 或 150°'],
      correct: 2,
      explain: '✅ 压轴满分！这是上海七下期中/期末最经典的“无图高线双解”题：见“等腰 + 一腰上的高”，永远要同时画锐角（高在内 ⇒ 60°）和钝角（高在外 ⇒ 120°）两张图！',
      draw: (ctx, w, h, colors, lvl) => {
        // Left: Acute 60 deg
        const A1 = { x: w * 0.25, y: 38 };
        const B1 = { x: w * 0.1, y: h - 38 };
        const C1 = { x: w * 0.4, y: h - 38 };
        const D1 = { x: (A1.x + C1.x) / 2, y: (A1.y + C1.y) / 2 };
        drawPolygonFill(ctx, [A1, B1, C1], colors.emerald, 0.14);
        drawPolygonStroke(ctx, [A1, B1, C1], colors.fg, 2.1);
        drawSegment(ctx, B1, D1, colors.coral, 2.2, [4, 3]);
        drawInteriorAngleArc(ctx, A1, B1, C1, 18, colors.emerald, lvl >= 2 ? '60°' : '∠A', { labelOffset: 16 });

        // Right: Obtuse 120 deg with external altitude
        const A2 = { x: w * 0.72, y: 102 };
        const B2 = { x: w * 0.56, y: h - 36 };
        const C2 = { x: w * 0.9, y: h - 36 };
        const D2 = { x: w * 0.62, y: 52 };
        drawPolygonFill(ctx, [A2, B2, C2], colors.blue, 0.14);
        drawPolygonStroke(ctx, [A2, B2, C2], colors.fg, 2.1);
        if (lvl >= 2) {
          drawSegment(ctx, A2, D2, colors.amber, 1.8, [4, 3]);
          drawSegment(ctx, B2, D2, colors.coral, 2.2, [4, 3]);
          drawInteriorAngleArc(ctx, A2, B2, C2, 16, colors.blue, lvl >= 3 ? '120°!' : '钝角', { labelOffset: 18 });
        }
      }
    }
  ];

  const isoClinicState = {
    idx: 0,
    hintLevel: isoClinicProblems.map(() => 0),
    answers: isoClinicProblems.map(() => null)
  };

  function renderIsoClinic() {
    const pillsEl = document.getElementById('iso-clinic-pills');
    const mount = document.getElementById('iso-clinic-mount');
    const scoreEl = document.getElementById('iso-clinic-score');
    if (!pillsEl || !mount) return;

    const solvedCount = isoClinicState.answers.filter((a, i) => a === isoClinicProblems[i].correct).length;
    if (scoreEl) scoreEl.textContent = `已通关 ${solvedCount} / ${isoClinicProblems.length}`;

    pillsEl.innerHTML = isoClinicProblems
      .map((p, i) => {
        const done = isoClinicState.answers[i] === p.correct;
        const active = i === isoClinicState.idx;
        return `<button type="button" class="clinic-pill-btn ${active ? 'is-active' : ''}" data-iso-q="${i}">${done ? '✅ ' : ''}母题 ${i + 1}</button>`;
      })
      .join('');

    pillsEl.querySelectorAll('[data-iso-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        isoClinicState.idx = parseInt(btn.getAttribute('data-iso-q'), 10);
        renderIsoClinic();
      });
    });

    const idx = isoClinicState.idx;
    const prob = isoClinicProblems[idx];
    const hLvl = isoClinicState.hintLevel[idx];
    const picked = isoClinicState.answers[idx];
    const isCorrect = picked === prob.correct;

    mount.innerHTML = `
      <div class="clinic-card">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="tag-pill">${prob.tag}</span>
            <h3 class="text-sm font-bold mt-1">${prob.title}</h3>
          </div>
          <div class="scaffold-bar" style="margin-bottom:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-ihlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-ihlvl="2">② 联想模型</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-ihlvl="3">③ 画破题辅助线</button>
          </div>
        </div>

        <div class="lab-layout">
          <div class="canvas-frame">
            <canvas id="canvas-iso-clinic" aria-label="等腰与垂直平分线破题诊所示意图"></canvas>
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
                  return `<button type="button" class="${cls}" data-iopt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${opt}</button>`;
                })
                .join('')}
            </div>

            ${
              picked !== null
                ? `<div class="callout-box ${isCorrect ? 'is-success' : 'is-danger'}">${isCorrect ? prob.explain : '❌ 再检查一下是否存在分类讨论多解、三边关系限制或等量转化！可以点上方 3 级脚手架拆解。'}</div>`
                : ''
            }

            <div class="flex justify-between items-center pt-1">
              <button type="button" id="btn-iso-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
              <button type="button" id="btn-iso-clinic-next" class="primary-next-btn" ${idx === isoClinicProblems.length - 1 ? 'disabled' : ''}>下一题 →</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const c = document.getElementById('canvas-iso-clinic');
    if (c) {
      const { ctx, width, height } = setupHiDPICanvas(c, 220);
      const colors = getThemeColors();
      ctx.clearRect(0, 0, width, height);
      prob.draw(ctx, width, height, colors, hLvl);
    }

    mount.querySelectorAll('[data-ihlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-ihlvl'), 10);
        isoClinicState.hintLevel[idx] = isoClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderIsoClinic();
      });
    });

    mount.querySelectorAll('[data-iopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-iopt'), 10);
        isoClinicState.answers[idx] = oi;
        if (oi === prob.correct) markIsoMilestone(`iso_q_${idx}`);
        renderIsoClinic();
      });
    });

    document.getElementById('btn-iso-clinic-prev')?.addEventListener('click', () => {
      if (isoClinicState.idx > 0) {
        isoClinicState.idx--;
        renderIsoClinic();
      }
    });

    document.getElementById('btn-iso-clinic-next')?.addEventListener('click', () => {
      if (isoClinicState.idx < isoClinicProblems.length - 1) {
        isoClinicState.idx++;
        renderIsoClinic();
      }
    });
  }

  // =========================================================================
  // Van Hiele 3-Level Proof Scaffolds (∵/∴ Fill-in-Blank)
  // =========================================================================
  function initIsoProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('iso1-proof-scaffold', {
      level1: '已知 △ABC 中 AB = AC，求证 ∠B = ∠C（等边对等角）且底边中线 AM 垂直平分底边。',
      level2: '利用七下《全等三角形》：取底边 BC 的中点 M，连接 AM，把等腰三角形劈成左右两半证全等！',
      level3: '辅助线：取 BC 中点 M，连接 AM（在上方画布拖回中线并拉满 100% 翻折滑块）。',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          iso1State.mode = 'three';
          iso1State.axOffset = 0;
          iso1State.foldPct = 100;
          drawIsoStage1();
        }
      },
      steps: [
        { prefix: '取 BC 中点 M，连接 AM；在 △ABM 与 △ACM 中，AB = AC，BM = CM，AM =', choices: ['AM (公共边)', 'BC', 'AB'], correct: 0, suffix: '；', feedback: '三边对应相等！' },
        { prefix: '∴ △ABM ≌ △ACM，判定依据是', choices: ['SSA', 'SSS', 'ASA'], correct: 1, suffix: '；', feedback: 'SSS 证全等无懈可击！' },
        { prefix: '∴ ∠B = ∠C，∠BAM = ∠CAM，且 ∠AMB = ∠AMC =', choices: ['60°', '90°', '180°'], correct: 1, suffix: ' ⇒ 三线合一证毕！', feedback: '邻补角相等必为直角！' }
      ]
    });

    window.mountGeometryProofScaffold('iso2-proof-scaffold', {
      level1: '已知 BO 平分 ∠ABC，CO 平分 ∠ACB，过 O 作 DE ∥ BC 交 AB、AC 于 D、E，求证 △ADE 周长 = AB + AC。',
      level2: '核心模型：“角平分线 + 平行线 ⇒ 必出等腰三角形”！先证 DB = DO，再同理得 EC = EO。',
      level3: '在画布切到「角平分线+平行线」并点亮双等腰高亮，看 ∠1 = ∠2 = ∠3 导角链！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          iso2State.mode = 'bispara';
          iso2State.showAngleTrace = true;
          drawIsoStage2();
        }
      },
      steps: [
        { prefix: '∵ BO 平分 ∠ABC，∴ ∠1 = ∠2；又 ∵ DE ∥ BC，∴ ∠2 = ∠3，依据是', choices: ['同位角相等', '内错角相等', '对顶角相等'], correct: 1, suffix: '；', feedback: 'Z 字型内错角！' },
        { prefix: '∴ ∠1 = ∠3，由“等角对等边”得 DB =', choices: ['DO', 'AD', 'BO'], correct: 0, suffix: '；同理 EC = EO；', feedback: '等角对等边秒出双等腰！' },
        { prefix: '∴ △ADE 周长 = AD + DO + OE + AE = (AD + DB) + (EC + AE) =', choices: ['AB + BC', 'AB + AC', '2BC'], correct: 1, suffix: '。', feedback: '完美转化为两腰之和！' }
      ]
    });

    window.mountGeometryProofScaffold('iso3-proof-scaffold', {
      level1: '已知 DE 是边 BC 的垂直平分线，交 AC 于点 D，求证 △ABD 的周长 = AB + AC。',
      level2: '利用垂直平分线性质定理（到线段两端距离相等），把斜线段 DB 等量代换为 DC！',
      level3: '在画布切到「周长转化」模式，拖动翻折滑块观察 DC 与 DB 重合！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          iso3State.mode = 'perim';
          iso3State.perimFoldPct = 100;
          drawIsoStage3();
        }
      },
      steps: [
        { prefix: '∵ DE 垂直平分 BC，点 D 在 DE 上，∴ 由垂直平分线性质得 DB =', choices: ['DC', 'AD', 'AB'], correct: 0, suffix: '；', feedback: '中垂线上一点到两端点等距！' },
        { prefix: '∴ △ABD 周长 = AB + AD + DB = AB + AD +', choices: ['BC', 'DC', 'DE'], correct: 1, suffix: '；', feedback: '核心等量代换！' },
        { prefix: '∵ 点 D 在线段 AC 上，AD + DC = AC，∴ 周长 =', choices: ['AB + AC', 'AB + BC', 'AC + BC'], correct: 0, suffix: '。', feedback: '三步严谨证毕！' }
      ]
    });
  }

  // =========================================================================
  // Stage Tabs & Lifecycle
  // =========================================================================
  function initIsoNavigation() {
    function switchIsoStage(id) {
      document.querySelectorAll('.iso-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-iso-stage') === id);
      });
      document.querySelectorAll('.iso-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'iso-stage-1') {
        markIsoMilestone('iso_s1');
        requestAnimationFrame(drawIsoStage1);
      } else if (id === 'iso-stage-2') {
        markIsoMilestone('iso_s2');
        requestAnimationFrame(drawIsoStage2);
      } else if (id === 'iso-stage-3') {
        markIsoMilestone('iso_s3');
        requestAnimationFrame(drawIsoStage3);
      } else if (id === 'iso-stage-4') {
        markIsoMilestone('iso_s4');
        requestAnimationFrame(renderIsoClinic);
      }
    }

    document.querySelectorAll('.iso-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchIsoStage(t.getAttribute('data-iso-stage')));
    });

    document.querySelectorAll('[data-goto-iso-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchIsoStage(btn.getAttribute('data-goto-iso-stage'));
        document.getElementById('iso-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawIsoAll() {
    updateIsoProgress();
    drawIsoStage1();
    drawIsoStage2();
    drawIsoStage3();
    renderIsoClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initIsoNavigation();
    initIsoStage1();
    initIsoStage2();
    initIsoStage3();
    renderIsoClinic();
    initIsoProofScaffolds();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawIsoAll));
      ['canvas-iso1', 'canvas-iso2', 'canvas-iso3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawIsoAll);
    }

    window.addEventListener('themechange', redrawIsoAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawIsoAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
