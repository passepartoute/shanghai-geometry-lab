/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题四：中考压轴《动点最值》—— 将军饮马 · 隐圆一箭穿心 · 胡不归加权最值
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
    const width = Math.max(240, Math.floor(rect.width || canvas.parentElement.clientWidth || 300));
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

  function drawCircleStroke(ctx, cx, cy, r, color, width = 2.2, dash = []) {
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.arc(cx, cy, Math.max(1, r), 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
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
      ctx.fillText(label, vertex.x + Math.cos(midA) * (radius + 14), vertex.y + Math.sin(midA) * (radius + 14));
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

  // Reusable Real-Time Extremum Curve Chart Renderer (U-curve / Wave + Visited Trail + Minimum Highlight)
  function drawExtremumChart(canvasId, cfg) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 150);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const padL = 42, padR = 14, padT = 22, padB = 26;
    const plotW = Math.max(80, width - padL - padR);
    const plotH = Math.max(50, height - padT - padB);

    const toX = (u) => padL + ((u - cfg.uMin) / (cfg.uMax - cfg.uMin || 1)) * plotW;
    const toY = (v) => padT + plotH - ((v - cfg.yMin) / (cfg.yMax - cfg.yMin || 1)) * plotH;

    // Title
    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = colors.fg;
    ctx.textAlign = 'left';
    ctx.fillText(cfg.title, padL, 13);

    // Axes
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Minimum dashed baseline
    const minY = toY(cfg.minVal);
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = colors.emerald;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(padL, minY);
    ctx.lineTo(padL + plotW, minY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Optional max baseline
    if (cfg.maxVal !== undefined) {
      const maxY = toY(cfg.maxVal);
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = colors.coral;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(padL, maxY);
      ctx.lineTo(padL + plotW, maxY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Full theoretical curve
    ctx.beginPath();
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const u = cfg.uMin + (i / steps) * (cfg.uMax - cfg.uMin);
      const y = cfg.fn(u);
      const px = toX(u), py = toY(y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = colors.blue;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Trail points left by user dragging (轨迹留痕)
    if (cfg.trail && cfg.trail.length) {
      ctx.fillStyle = colors.amber;
      cfg.trail.forEach((pt, idx) => {
        ctx.globalAlpha = 0.22 + 0.55 * (idx / cfg.trail.length);
        ctx.beginPath();
        ctx.arc(toX(pt.u), toY(pt.v), 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    // Optimal minimum marker
    const optX = toX(cfg.optU);
    ctx.beginPath();
    ctx.arc(optX, minY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = colors.emerald;
    ctx.fill();

    // Current live point
    const curX = toX(cfg.curU);
    const curY = toY(cfg.curVal);
    ctx.beginPath();
    ctx.moveTo(curX, padT + plotH);
    ctx.lineTo(curX, curY);
    ctx.strokeStyle = cfg.snapped ? colors.emerald : colors.amber;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(curX, curY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = cfg.snapped ? colors.emerald : colors.coral;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // Axis & min labels (>= 12px)
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.emerald;
    ctx.textAlign = 'right';
    ctx.fillText(cfg.minVal.toFixed(1), padL - 5, minY + 4);

    ctx.fillStyle = colors.muted;
    ctx.textAlign = 'left';
    ctx.fillText(cfg.xAxisLabel, padL + 2, height - 6);
    ctx.textAlign = 'right';
    ctx.fillStyle = cfg.snapped ? colors.emerald : colors.coral;
    ctx.fillText(`当前: ${cfg.curVal.toFixed(2)}`, width - padR, 13);
    ctx.restore();
  }

  // =========================================================================
  // Progress Tracking for Topic 04 Extremum (9 milestones)
  // =========================================================================
  const extMilestones = new Set(['ext_s1']);
  const EXT_TOTAL = 9;

  function markExtMilestone(id) {
    if (!extMilestones.has(id)) {
      extMilestones.add(id);
      updateExtProgress();
    }
  }

  function updateExtProgress() {
    const active = document.documentElement.getAttribute('data-active-topic') || 'extremum';
    if (active !== 'extremum') return;
    const count = Math.min(extMilestones.size, EXT_TOTAL);
    const pct = Math.round((count / EXT_TOTAL) * 100);
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${EXT_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // EXTREMUM STAGE 1: 将军饮马（单河岸 PA+PB & 角内双对称周长最小）
  // =========================================================================
  const ext1State = {
    mode: 'river', // 'river' | 'angle'
    // River mode: A(2, 3), B(8, 5), P(px, 0) on y = 0, x in [0.5, 9.5]
    // Exact optimal x* = (2*5 + 8*3)/(3+5) = 34/8 = 4.25, AB' = hypot(6, 8) = 10.00!
    ax: 2.0, ay: 3.0,
    bx: 8.0, by: 5.0,
    px: 7.2,
    fold: 100, // 0..100% reflection animation
    dragging: null, // 'P' | 'A' | 'B' | 'M' | 'N'
    trailRiver: [],
    lastRiverMap: { x0: 40, y0: 190, scale: 36 },
    // Angle mode: ∠XOY = 60°, interior P at r = 6, ang = 28°
    // P1 across OX (-28°), P2 across OY (92°), ∠P1OP2 = 120° => P1P2 = 6√3 ≈ 10.3923
    mR: 5.4,
    nR: 5.0,
    trailAngle: [],
    lastAngleOrigin: { x: 70, y: 215, scale: 26 }
  };

  function getRiverOpt() {
    const { ax, ay, bx, by } = ext1State;
    const xOpt = (ax * by + bx * ay) / (ay + by);
    const minLen = Math.hypot(bx - ax, by + ay);
    return { xOpt, minLen };
  }

  function getAngleOpt() {
    const r = 6.0;
    const pAng = 28 * DEG;
    const P = { x: r * Math.cos(pAng), y: r * Math.sin(pAng) };
    const P1 = { x: r * Math.cos(-pAng), y: r * Math.sin(-pAng) };
    const P2 = { x: r * Math.cos(120 * DEG - pAng), y: r * Math.sin(120 * DEG - pAng) };
    // Intersection of segment P1-P2 with OX (y=0)
    const tM = -P1.y / (P2.y - P1.y);
    const mOpt = P1.x + tM * (P2.x - P1.x);
    // Intersection of segment P1-P2 with OY (dir (cos60, sin60))
    const ux = Math.cos(60 * DEG), uy = Math.sin(60 * DEG);
    const dx = P2.x - P1.x, dy = P2.y - P1.y;
    // P1 + t*(dx,dy) = s*(ux,uy) => solve for s:
    const det = dx * (-uy) - dy * (-ux);
    const s = (dx * (-P1.y) - dy * (-P1.x)) / (det || 1);
    const minPerim = Math.hypot(P2.x - P1.x, P2.y - P1.y);
    return { P, P1, P2, mOpt, nOpt: s, minPerim };
  }

  function drawExtStage1() {
    const canvas = document.getElementById('canvas-ext1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (ext1State.mode === 'river') {
      drawExt1River(ctx, width, height, colors);
    } else {
      drawExt1Angle(ctx, width, height, colors);
    }
  }

  function drawExt1River(ctx, width, height, colors) {
    const scale = Math.min((width - 64) / 10, (height - 44) / 11.4, 34);
    const x0 = (width - 10 * scale) / 2;
    const y0 = height * 0.52;
    ext1State.lastRiverMap = { x0, y0, scale };
    const toScr = (x, y) => ({ x: x0 + x * scale, y: y0 - y * scale });

    const { ax, ay, bx, by, px, fold } = ext1State;
    const { xOpt, minLen } = getRiverOpt();
    const isSnapped = Math.abs(px - xOpt) <= 0.06;

    // River band
    ctx.save();
    ctx.fillStyle = colors.blue;
    ctx.globalAlpha = 0.08;
    ctx.fillRect(10, y0 - 6, width - 20, 12);
    ctx.restore();
    drawSegment(ctx, { x: 14, y: y0 }, { x: width - 14, y: y0 }, colors.blue, 2.4);

    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.blue;
    ctx.fillText('河岸直线 l（点 P 约束在此滑动）', 18, y0 - 11);
    ctx.restore();

    const A = toScr(ax, ay);
    const B = toScr(bx, by);
    const P = toScr(px, 0);
    const Bfoot = toScr(bx, 0);

    // Animated reflected B_anim
    const f = fold / 100;
    const bAnimY = by * (1 - 2 * f);
    const Bprime = toScr(bx, -by);
    const Banim = toScr(bx, bAnimY);

    if (f > 0.02) {
      drawSegment(ctx, B, Banim, colors.muted, 1.8, [4, 4]);
      drawRightAngleMark(ctx, Bfoot, B, { x: Bfoot.x - 20, y: Bfoot.y }, 9, colors.muted);
      // Equal reflection segment PB_anim
      drawSegment(ctx, P, Banim, colors.amber, 2.5, [5, 3]);
      if (f >= 0.96) {
        // Optimal straight line AB'
        drawSegment(ctx, A, Bprime, isSnapped ? colors.emerald : colors.teal, isSnapped ? 3.2 : 2.0, isSnapped ? [] : [6, 4]);
        const Popt = toScr(xOpt, 0);
        drawPoint(ctx, Popt.x, Popt.y, isSnapped ? '' : 'P*(交点)', colors.emerald, { radius: 4, oy: 16 });
      }
      drawPoint(ctx, Banim.x, Banim.y, f >= 0.96 ? "B'(对称点)" : '翻折中...', colors.amber, { oy: 17, radius: 5.5 });
    }

    // Actual path PA + PB
    drawSegment(ctx, A, P, isSnapped ? colors.emerald : colors.coral, 3.0);
    drawSegment(ctx, P, B, isSnapped ? colors.emerald : colors.blue, 3.0);

    // Trail along river
    ext1State.trailRiver.forEach((pt) => {
      const s = toScr(pt.u, 0);
      ctx.save();
      ctx.fillStyle = colors.amber;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    const pa = Math.hypot(px - ax, ay);
    const pb = Math.hypot(px - bx, by);
    const sum = pa + pb;

    drawPoint(ctx, A.x, A.y, `A(${ax.toFixed(1)},${ay.toFixed(1)})`, colors.coral, { draggable: true, radius: 6, oy: -16 });
    drawPoint(ctx, B.x, B.y, `B(${bx.toFixed(1)},${by.toFixed(1)})`, colors.blue, { draggable: true, radius: 6, oy: -16 });
    drawPoint(ctx, P.x, P.y, `P(👆拖)`, isSnapped ? colors.emerald : colors.amber, { draggable: true, radius: 6.5, oy: 18 });

    // Segment length annotations
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = isSnapped ? colors.emerald : colors.coral;
    ctx.fillText(`PA=${pa.toFixed(2)}`, (A.x + P.x) / 2 - 26, (A.y + P.y) / 2);
    ctx.fillStyle = isSnapped ? colors.emerald : colors.blue;
    ctx.fillText(`PB=${pb.toFixed(2)}`, (B.x + P.x) / 2 + 12, (B.y + P.y) / 2);
    ctx.restore();

    setInvariants('ext1-invariants', [
      { label: '当前 PA + PB', val: sum.toFixed(2), highlight: isSnapped },
      { label: "理论最小 AB'", val: minLen.toFixed(2), highlight: true },
      { label: '对称等长检验', val: `PB = PB' = ${pb.toFixed(2)}` },
      { label: '多余绕路差值', val: `+${Math.max(0, sum - minLen).toFixed(2)}` }
    ]);

    setSnapBadge(
      'ext1-snap-badge',
      isSnapped,
      isSnapped
        ? `🧲 已磁吸三点共线最小值！A、P、B' 共线 ⇒ PA + PB = AB' = ${minLen.toFixed(2)}（两点之间线段最短！）`
        : `🧲 拖动河岸点 P 靠近交点 x* = ${xOpt.toFixed(2)} 自动磁吸最小值（A、B 也可上下拖动！）`
    );

    const box = document.getElementById('ext1-insight-box');
    if (box) {
      box.innerHTML = isSnapped
        ? `<strong style="color:${colors.emerald}">🏆 三点共线触发极值：两点之间线段最短！</strong><br>
           把河岸当镜子翻折 <code>B → B'</code> 后，恒有 <code>PB = PB'</code>，于是 <code>PA + PB = PA + PB' ≥ AB'</code>。当 <code>P</code> 落在线段 <code>AB'</code> 与河岸交点时，折线瞬间拉直，取得唯一最小值 <strong><code>${minLen.toFixed(2)}</code></strong>！`
        : `<strong style="color:${colors.primary}">🐎 将军饮马核心口诀：“同侧变异侧，化折为直！”</strong><br>
           在河岸上左右拖动点 <code>P</code>，观察右侧 <strong>U 型曲线</strong>如何先降后升！试着把“对称翻折”滑块从 0% 拉到 100%，亲眼看 <code>PB</code> 翻折变成 <code>PB'</code>！`;
    }

    const fn = (u) => Math.hypot(u - ax, ay) + Math.hypot(u - bx, by);
    drawExtremumChart('canvas-ext1-chart', {
      title: '📈 实时 U 型曲线：PA + PB 随动点 P 位置变化',
      xAxisLabel: '动点 P 横坐标 x (0 → 10)',
      uMin: 0.4,
      uMax: 9.6,
      yMin: Math.max(0, minLen - 1.2),
      yMax: Math.max(fn(0.5), fn(9.5)) + 0.8,
      fn,
      optU: xOpt,
      minVal: minLen,
      curU: px,
      curVal: sum,
      snapped: isSnapped,
      trail: ext1State.trailRiver
    });
  }

  function drawExt1Angle(ctx, width, height, colors) {
    const scale = Math.min((width - 70) / 13, (height - 40) / 12.2, 24);
    const O = { x: width * 0.28, y: height * 0.66 };
    ext1State.lastAngleOrigin = { x: O.x, y: O.y, scale };
    const toScr = (pt) => ({ x: O.x + pt.x * scale, y: O.y - pt.y * scale });

    const { P, P1, P2, mOpt, nOpt, minPerim } = getAngleOpt();
    const { mR, nR, fold } = ext1State;
    const f = fold / 100;

    // Rays OX (0°) and OY (60°)
    const rayXEnd = toScr({ x: 9.5, y: 0 });
    const rayYEnd = toScr({ x: 9.5 * Math.cos(60 * DEG), y: 9.5 * Math.sin(60 * DEG) });
    drawSegment(ctx, O, rayXEnd, colors.blue, 2.4);
    drawSegment(ctx, O, rayYEnd, colors.teal, 2.4);
    drawAngleArc(ctx, O, rayXEnd, rayYEnd, 24, colors.muted, '60°');

    const Mpt = { x: mR, y: 0 };
    const Npt = { x: nR * Math.cos(60 * DEG), y: nR * Math.sin(60 * DEG) };

    const Ps = toScr(P);
    const Ms = toScr(Mpt);
    const Ns = toScr(Npt);

    const isSnapped = Math.abs(mR - mOpt) <= 0.12 && Math.abs(nR - nOpt) <= 0.12;

    // Animated double reflections P -> P1 and P -> P2
    const P1anim = { x: P.x + (P1.x - P.x) * f, y: P.y + (P1.y - P.y) * f };
    const P2anim = { x: P.x + (P2.x - P.x) * f, y: P.y + (P2.y - P.y) * f };
    const P1s = toScr(P1anim);
    const P2s = toScr(P2anim);

    if (f > 0.02) {
      drawSegment(ctx, Ps, P1s, colors.muted, 1.5, [4, 4]);
      drawSegment(ctx, Ps, P2s, colors.muted, 1.5, [4, 4]);
      drawSegment(ctx, Ms, P1s, colors.amber, 2.2, [5, 3]);
      drawSegment(ctx, Ns, P2s, colors.amber, 2.2, [5, 3]);
      if (f >= 0.96) {
        drawSegment(ctx, P1s, P2s, isSnapped ? colors.emerald : colors.teal, isSnapped ? 3.2 : 1.9, isSnapped ? [] : [6, 4]);
      }
      drawPoint(ctx, P1s.x, P1s.y, "P₁(对称)", colors.amber, { radius: 5, oy: 16 });
      drawPoint(ctx, P2s.x, P2s.y, "P₂(对称)", colors.amber, { radius: 5, oy: -15 });
    }

    // Perimeter triangle △PMN
    drawSegment(ctx, Ps, Ms, isSnapped ? colors.emerald : colors.coral, 2.8);
    drawSegment(ctx, Ms, Ns, isSnapped ? colors.emerald : colors.primary, 2.8);
    drawSegment(ctx, Ns, Ps, isSnapped ? colors.emerald : colors.blue, 2.8);

    drawPoint(ctx, O.x, O.y, 'O', colors.fg, { ox: -14, oy: 12 });
    drawPoint(ctx, Ps.x, Ps.y, 'P(定点 OP=6)', colors.coral, { ox: 46, oy: -10 });
    drawPoint(ctx, Ms.x, Ms.y, 'M(👆拖)', colors.blue, { draggable: true, radius: 6.5, oy: 17 });
    drawPoint(ctx, Ns.x, Ns.y, 'N(👆拖)', colors.teal, { draggable: true, radius: 6.5, ox: -22, oy: -10 });

    const perim =
      Math.hypot(P.x - Mpt.x, P.y - Mpt.y) +
      Math.hypot(Mpt.x - Npt.x, Mpt.y - Npt.y) +
      Math.hypot(Npt.x - P.x, Npt.y - P.y);

    setInvariants('ext1-invariants', [
      { label: '当前 △PMN 周长', val: perim.toFixed(2), highlight: isSnapped },
      { label: '最小周长 P₁P₂', val: `${minPerim.toFixed(2)} (6√3)`, highlight: true },
      { label: '翻折展开角 ∠P₁OP₂', val: '120° (= 2×60°)' }
    ]);
    setSnapBadge(
      'ext1-snap-badge',
      isSnapped,
      isSnapped
        ? `🧲 已磁吸四点共线（P₁-M-N-P₂）！最小周长 = P₁P₂ = 6√3 ≈ ${minPerim.toFixed(2)}！`
        : '🧲 拖动 M、N 或点击“一键吸附最小周长”，看三段折线如何拉直成 P₁P₂！'
    );

    const box = document.getElementById('ext1-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.teal}">📐 变式：一点两线（角内双对称求 △PMN 最小周长）</strong><br>
      分别作 <code>P</code> 关于两边的对称点 <code>P₁、P₂</code>，则周长 <code>PM + MN + NP = P₁M + MN + NP₂ ≥ P₁P₂</code>！<br>
      由轴对称知 <code>OP₁ = OP₂ = OP = 6</code>，且顶角翻倍 <code>∠P₁OP₂ = 2∠XOY = 120°</code>，秒得 <code>P₁P₂ = 6√3 ≈ 10.39</code>！`;
    }

    const fnM = (u) => {
      const m = { x: u, y: 0 };
      return Math.hypot(P.x - m.x, P.y - m.y) + Math.hypot(m.x - Npt.x, m.y - Npt.y) + Math.hypot(Npt.x - P.x, Npt.y - P.y);
    };
    drawExtremumChart('canvas-ext1-chart', {
      title: '📈 周长随动点 M 移动变化（固定当前 N）',
      xAxisLabel: 'OM 长度 (1.0 → 8.5)',
      uMin: 1.0,
      uMax: 8.5,
      yMin: minPerim - 0.8,
      yMax: Math.max(fnM(1.0), fnM(8.5)) + 0.8,
      fn: fnM,
      optU: mOpt,
      minVal: minPerim,
      curU: mR,
      curVal: perim,
      snapped: isSnapped,
      trail: ext1State.trailAngle
    });
  }

  function initExtStage1() {
    document.querySelectorAll('.ext1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ext1State.mode = btn.getAttribute('data-ext1');
        document.querySelectorAll('.ext1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('ext1-river-slider-box')?.classList.toggle('hidden', ext1State.mode !== 'river');
        markExtMilestone('ext1_exp');
        drawExtStage1();
      });
    });

    const pSlider = document.getElementById('ext1-px');
    const pVal = document.getElementById('ext1-px-val');
    const syncP = () => {
      if (pSlider) pSlider.value = ext1State.px;
      if (pVal) pVal.textContent = `x = ${ext1State.px.toFixed(2)}`;
    };

    const recordRiverTrail = (u) => {
      const { ax, ay, bx, by } = ext1State;
      const v = Math.hypot(u - ax, ay) + Math.hypot(u - bx, by);
      ext1State.trailRiver.push({ u, v });
      if (ext1State.trailRiver.length > 42) ext1State.trailRiver.shift();
    };

    pSlider?.addEventListener('input', () => {
      let v = parseFloat(pSlider.value);
      const { xOpt } = getRiverOpt();
      if (Math.abs(v - xOpt) <= 0.22) v = xOpt;
      ext1State.px = v;
      recordRiverTrail(v);
      syncP();
      markExtMilestone('ext1_exp');
      drawExtStage1();
    });

    const fSlider = document.getElementById('ext1-fold');
    const fVal = document.getElementById('ext1-fold-val');
    const syncFold = () => {
      if (fSlider) fSlider.value = Math.round(ext1State.fold);
      if (fVal) fVal.textContent = `${Math.round(ext1State.fold)}%`;
    };
    fSlider?.addEventListener('input', () => {
      ext1State.fold = parseFloat(fSlider.value);
      syncFold();
      markExtMilestone('ext1_exp');
      drawExtStage1();
    });

    document.getElementById('btn-ext1-fold-play')?.addEventListener('click', () => {
      const target = ext1State.fold >= 96 ? 0 : 100;
      animateVal(() => ext1State.fold, (v) => (ext1State.fold = v), target, 680, () => {
        syncFold();
        drawExtStage1();
      });
      markExtMilestone('ext1_exp');
    });

    document.getElementById('btn-ext1-snap-min')?.addEventListener('click', () => {
      ext1State.fold = 100;
      syncFold();
      if (ext1State.mode === 'river') {
        const { xOpt } = getRiverOpt();
        animateVal(() => ext1State.px, (v) => (ext1State.px = v), xOpt, 500, () => {
          recordRiverTrail(ext1State.px);
          syncP();
          drawExtStage1();
        });
      } else {
        const { mOpt, nOpt } = getAngleOpt();
        const m0 = ext1State.mR, n0 = ext1State.nR;
        animateVal(() => 0, (t) => {
          ext1State.mR = m0 + (mOpt - m0) * t;
          ext1State.nR = n0 + (nOpt - n0) * t;
        }, 1, 500, drawExtStage1);
      }
      markExtMilestone('ext1_exp');
    });

    document.getElementById('btn-ext1-reset')?.addEventListener('click', () => {
      ext1State.ax = 2.0; ext1State.ay = 3.0;
      ext1State.bx = 8.0; ext1State.by = 5.0;
      ext1State.px = 7.2;
      ext1State.mR = 5.4; ext1State.nR = 5.0;
      ext1State.fold = 100;
      ext1State.trailRiver = [];
      ext1State.trailAngle = [];
      syncP();
      syncFold();
      drawExtStage1();
    });

    const canvas = document.getElementById('canvas-ext1');
    if (canvas) {
      const getPos = (e) => {
        const r = canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };

      canvas.addEventListener('pointerdown', (e) => {
        const pos = getPos(e);
        if (ext1State.mode === 'river') {
          const { x0, y0, scale } = ext1State.lastRiverMap;
          const distTo = (x, y) => Math.hypot(pos.x - (x0 + x * scale), pos.y - (y0 - y * scale));
          const cands = [
            { k: 'P', d: distTo(ext1State.px, 0) },
            { k: 'A', d: distTo(ext1State.ax, ext1State.ay) },
            { k: 'B', d: distTo(ext1State.bx, ext1State.by) }
          ].sort((u, v) => u.d - v.d);
          if (cands[0].d <= 32) {
            ext1State.dragging = cands[0].k;
            canvas.setPointerCapture(e.pointerId);
            e.preventDefault();
          }
        } else {
          const { x: ox, y: oy, scale } = ext1State.lastAngleOrigin;
          const mx = ox + ext1State.mR * scale, my = oy;
          const nx = ox + ext1State.nR * Math.cos(60 * DEG) * scale;
          const ny = oy - ext1State.nR * Math.sin(60 * DEG) * scale;
          const dM = Math.hypot(pos.x - mx, pos.y - my);
          const dN = Math.hypot(pos.x - nx, pos.y - ny);
          if (Math.min(dM, dN) <= 32) {
            ext1State.dragging = dM <= dN ? 'M' : 'N';
            canvas.setPointerCapture(e.pointerId);
            e.preventDefault();
          }
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!ext1State.dragging) return;
        const pos = getPos(e);
        if (ext1State.mode === 'river') {
          const { x0, y0, scale } = ext1State.lastRiverMap;
          const wx = (pos.x - x0) / (scale || 1);
          const wy = (y0 - pos.y) / (scale || 1);
          if (ext1State.dragging === 'P') {
            let v = Math.max(0.5, Math.min(9.5, wx));
            const { xOpt } = getRiverOpt();
            if (Math.abs(v - xOpt) <= 0.22) v = xOpt;
            ext1State.px = v;
            recordRiverTrail(v);
            syncP();
          } else if (ext1State.dragging === 'A') {
            ext1State.ax = Math.max(0.8, Math.min(4.5, wx));
            ext1State.ay = Math.max(1.2, Math.min(5.2, wy));
            ext1State.trailRiver = [];
          } else if (ext1State.dragging === 'B') {
            ext1State.bx = Math.max(5.5, Math.min(9.2, wx));
            ext1State.by = Math.max(1.2, Math.min(5.2, wy));
            ext1State.trailRiver = [];
          }
        } else {
          const { x: ox, y: oy, scale } = ext1State.lastAngleOrigin;
          const { mOpt, nOpt } = getAngleOpt();
          if (ext1State.dragging === 'M') {
            let r = Math.max(1.2, Math.min(8.5, (pos.x - ox) / (scale || 1)));
            if (Math.abs(r - mOpt) <= 0.25) r = mOpt;
            ext1State.mR = r;
          } else if (ext1State.dragging === 'N') {
            const dx = (pos.x - ox) / (scale || 1);
            const dy = (oy - pos.y) / (scale || 1);
            let proj = dx * Math.cos(60 * DEG) + dy * Math.sin(60 * DEG);
            proj = Math.max(1.2, Math.min(8.5, proj));
            if (Math.abs(proj - nOpt) <= 0.25) proj = nOpt;
            ext1State.nR = proj;
          }
        }
        markExtMilestone('ext1_exp');
        drawExtStage1();
      });

      const stop = () => (ext1State.dragging = null);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // EXTREMUM STAGE 2: 隐圆最值（一箭穿心 d-r / d+r & 90° 定弦定角隐圆）
  // =========================================================================
  const ext2State = {
    mode: 'fixedr', // 'fixedr' | 'rt90'
    // Fixed-r: O(0,0), r = 2.0, A(5.0, 0) => min = 3.0, max = 7.0
    pDeg: -58,
    showLocus: true,
    draggingP: false,
    trailFixed: [],
    lastCircle: { x: 160, y: 165, r: 70, unit: 35 },
    // Rt90: AB = 6 on y=0 (-3..3), M(0,0), R=3, C(4,3) => CM=5, min CP = 5-3 = 2.0 at atan2(3,4)=36.87°
    rtDeg: 118, // angle in math coords (12..168, screen upward = -rtDeg)
    trailRt: []
  };

  function drawExtStage2() {
    const canvas = document.getElementById('canvas-ext2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (ext2State.mode === 'fixedr') drawExt2FixedR(ctx, width, height, colors);
    else drawExt2Rt90(ctx, width, height, colors);
  }

  function drawExt2FixedR(ctx, width, height, colors) {
    const unit = Math.min((width - 70) / 8.8, (height - 60) / 5.4, 42);
    const O = { x: width * 0.34, y: height * 0.52 };
    const r = 2.0, d = 5.0;
    const Rpx = r * unit;
    ext2State.lastCircle = { x: O.x, y: O.y, r: Rpx, unit };

    const A = { x: O.x + d * unit, y: O.y };
    const Pmin = { x: O.x + Rpx, y: O.y };
    const Pmax = { x: O.x - Rpx, y: O.y };

    const rad = ext2State.pDeg * DEG;
    const P = { x: O.x + Rpx * Math.cos(rad), y: O.y + Rpx * Math.sin(rad) };

    const apLen = Math.hypot(d - r * Math.cos(rad), -r * Math.sin(rad));
    const isMin = Math.abs(ext2State.pDeg) <= 1.2;
    const isMax = Math.abs(Math.abs(ext2State.pDeg) - 180) <= 1.2;

    // Hidden circle locus
    drawCircleStroke(ctx, O.x, O.y, Rpx, ext2State.showLocus ? colors.blue : colors.border, ext2State.showLocus ? 2.4 : 1.4, [6, 4]);

    // Visited locus glow dots
    ext2State.trailFixed.forEach((pt) => {
      const a = pt.u * DEG;
      ctx.save();
      ctx.fillStyle = colors.amber;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(O.x + Rpx * Math.cos(a), O.y + Rpx * Math.sin(a), 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Arrow through center line (一箭穿心)
    drawSegment(ctx, Pmax, A, colors.muted, 1.8, [5, 4]);
    drawSegment(ctx, O, P, colors.blue, 2.4);
    drawSegment(ctx, A, P, isMin ? colors.emerald : isMax ? colors.coral : colors.amber, 3.2);

    drawPoint(ctx, O.x, O.y, 'O(定点)', colors.fg, { oy: 18 });
    drawPoint(ctx, A.x, A.y, 'A(OA=5)', colors.coral, { oy: 18 });
    drawPoint(ctx, Pmin.x, Pmin.y, '近点(d-r=3)', colors.emerald, { radius: 4, oy: -16 });
    drawPoint(ctx, Pmax.x, Pmax.y, '远点(d+r=7)', colors.coral, { radius: 4, oy: -16 });
    drawPoint(ctx, P.x, P.y, 'P(👆拖)', isMin ? colors.emerald : isMax ? colors.coral : colors.amber, {
      draggable: true,
      radius: 6.5,
      ...outwardOffset(P, O, 19)
    });

    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.blue;
    ctx.fillText('r=2', (O.x + P.x) / 2 - 8, (O.y + P.y) / 2 - 8);
    ctx.fillStyle = isMin ? colors.emerald : isMax ? colors.coral : colors.amber;
    ctx.fillText(`AP=${apLen.toFixed(2)}`, (A.x + P.x) / 2, (A.y + P.y) / 2 - 12);
    ctx.restore();

    setInvariants('ext2-invariants', [
      { label: '当前距离 AP', val: apLen.toFixed(2), highlight: isMin || isMax },
      { label: '最小值 OA - r', val: '3.00 (共线近点)', highlight: isMin },
      { label: '最大值 OA + r', val: '7.00 (共线远点)', highlight: isMax },
      { label: '定长轨迹半径', val: 'OP = r = 2.00' }
    ]);

    setSnapBadge(
      'ext2-snap-badge',
      isMin || isMax,
      isMin
        ? '🧲 已磁吸“一箭穿心”最小值：O、P、A 共线（近圆点），AP = d - r = 5 - 2 = 3.00！'
        : isMax
        ? '🧲 已磁吸“一箭穿心”最大值：P、O、A 共线（远圆点），AP = d + r = 5 + 2 = 7.00！'
        : '🧲 拖动动点 P 绕隐圆 360° 留痕：接近连心线 OA 两端自动磁吸极值！'
    );

    const box = document.getElementById('ext2-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.blue}">🎯 隐圆第一模型：定点定长（折叠/旋转轨迹圆）⇒ 一箭穿心！</strong><br>
      只要动点 <code>P</code> 到定点 <code>O</code> 的距离恒为定值 <code>r</code>（例如矩形折叠后 <code>AB' = AB</code>），它的轨迹就是圆心 <code>O</code>、半径 <code>r</code> 的<strong>隐形圆</strong>！连结 <code>OA</code> 穿心而过，秒杀 <strong><code>AP_min = OA - r</code></strong> 与 <strong><code>AP_max = OA + r</code></strong>！`;
    }

    const fn = (deg) => Math.hypot(d - r * Math.cos(deg * DEG), -r * Math.sin(deg * DEG));
    drawExtremumChart('canvas-ext2-chart', {
      title: '📈 距离 AP 随圆心角 θ 变化的实时极值波',
      xAxisLabel: '圆心角 θ (-180° → 0° 最小 → +180°)',
      uMin: -180,
      uMax: 180,
      yMin: 2.2,
      yMax: 7.8,
      fn,
      optU: 0,
      minVal: 3.0,
      maxVal: 7.0,
      curU: ext2State.pDeg,
      curVal: apLen,
      snapped: isMin || isMax,
      trail: ext2State.trailFixed
    });
  }

  function drawExt2Rt90(ctx, width, height, colors) {
    const unit = Math.min((width - 70) / 9.2, (height - 60) / 5.4, 38);
    const M = { x: width * 0.42, y: height * 0.72 };
    const R = 3.0;
    const Rpx = R * unit;
    ext2State.lastCircle = { x: M.x, y: M.y, r: Rpx, unit };

    const toScr = (x, y) => ({ x: M.x + x * unit, y: M.y - y * unit });
    const A = toScr(-3, 0);
    const B = toScr(3, 0);
    const C = toScr(4, 3); // CM = hypot(4,3) = 5.0!

    const optDeg = Math.atan2(3, 4) * RAD; // 36.87°
    const deg = ext2State.rtDeg;
    const Pmath = { x: R * Math.cos(deg * DEG), y: R * Math.sin(deg * DEG) };
    const P = toScr(Pmath.x, Pmath.y);
    const cpLen = Math.hypot(4 - Pmath.x, 3 - Pmath.y);
    const isSnapped = Math.abs(deg - optDeg) <= 1.2;

    // Hidden semicircle (upper)
    if (ext2State.showLocus) {
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([6, 4]);
      ctx.arc(M.x, M.y, Rpx, Math.PI, 0, false);
      ctx.strokeStyle = colors.blue;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
      drawSegment(ctx, M, C, colors.emerald, 1.9, [5, 3]);
      drawPoint(ctx, M.x, M.y, 'M(AB中点 · 隐圆心)', colors.blue, { radius: 4.5, oy: 18 });
    }

    // Trail
    ext2State.trailRt.forEach((pt) => {
      const a = pt.u * DEG;
      const s = toScr(R * Math.cos(a), R * Math.sin(a));
      ctx.save();
      ctx.fillStyle = colors.amber;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Right triangle △APB (always ∠APB = 90°!)
    drawSegment(ctx, A, B, colors.fg, 2.8);
    drawSegment(ctx, P, A, colors.teal, 2.5);
    drawSegment(ctx, P, B, colors.teal, 2.5);
    drawRightAngleMark(ctx, P, A, B, 10, colors.teal);

    // Target distance CP
    drawSegment(ctx, C, P, isSnapped ? colors.emerald : colors.coral, 3.2);

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { ox: -15, oy: 10 });
    drawPoint(ctx, B.x, B.y, 'B(AB=6)', colors.fg, { ox: 26, oy: 14 });
    drawPoint(ctx, C.x, C.y, 'C(定点 CM=5)', colors.coral, { ox: 12, oy: -16 });
    drawPoint(ctx, P.x, P.y, 'P(90° 👆拖)', isSnapped ? colors.emerald : colors.amber, {
      draggable: true,
      radius: 6.5,
      ...outwardOffset(P, M, 20)
    });

    setInvariants('ext2-invariants', [
      { label: '当前距离 CP', val: cpLen.toFixed(2), highlight: isSnapped },
      { label: '最小值 CM - R', val: '2.00 (= 5 - 3)', highlight: true },
      { label: '圆周角 ∠APB', val: '90.0° (定弦定角!)' }
    ]);
    setSnapBadge(
      'ext2-snap-badge',
      isSnapped,
      isSnapped
        ? '🧲 已磁吸最短距：C、P、M 三点共线 ⇒ CP_min = CM - R = 5 - 3 = 2.00！'
        : '🧲 拖动直角顶点 P 沿半圆滑动：接近连线 CM 自动磁吸最小值 2.00！'
    );

    const box = document.getElementById('ext2-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.teal}">📐 隐圆第二模型：定弦 AB + 90° 动直角 ⇒ 斜边中点 M 即圆心！</strong><br>
      题目只给 <code>∠APB = 90°</code>、不画圆！立刻取定斜边 <code>AB = 6</code> 的中点 <code>M</code>，点 <code>P</code> 必然落在半径 <code>R = ½AB = 3</code> 的半圆上，连结 <code>CM = 5</code> 一箭穿心秒出 <strong><code>CP_min = CM - R = 2</code></strong>！`;
    }

    const fn = (d) => Math.hypot(4 - R * Math.cos(d * DEG), 3 - R * Math.sin(d * DEG));
    drawExtremumChart('canvas-ext2-chart', {
      title: '📈 距离 CP 随直角顶点 P 滑过半圆的实时曲线',
      xAxisLabel: '半圆极角 θ (12° → 168°)',
      uMin: 12,
      uMax: 168,
      yMin: 1.4,
      yMax: 8.2,
      fn,
      optU: optDeg,
      minVal: 2.0,
      curU: deg,
      curVal: cpLen,
      snapped: isSnapped,
      trail: ext2State.trailRt
    });
  }

  function initExtStage2() {
    document.querySelectorAll('.ext2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ext2State.mode = btn.getAttribute('data-ext2');
        document.querySelectorAll('.ext2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markExtMilestone('ext2_exp');
        drawExtStage2();
      });
    });

    const btnLocus = document.getElementById('btn-ext2-locus');
    btnLocus?.addEventListener('click', () => {
      ext2State.showLocus = !ext2State.showLocus;
      btnLocus.classList.toggle('is-active', ext2State.showLocus);
      drawExtStage2();
    });

    document.getElementById('btn-ext2-min')?.addEventListener('click', () => {
      if (ext2State.mode === 'fixedr') {
        animateVal(() => ext2State.pDeg, (v) => (ext2State.pDeg = v), 0, 480, drawExtStage2);
      } else {
        const optDeg = Math.atan2(3, 4) * RAD;
        animateVal(() => ext2State.rtDeg, (v) => (ext2State.rtDeg = v), optDeg, 480, drawExtStage2);
      }
      markExtMilestone('ext2_exp');
    });

    document.getElementById('btn-ext2-max')?.addEventListener('click', () => {
      if (ext2State.mode === 'fixedr') {
        animateVal(() => ext2State.pDeg, (v) => (ext2State.pDeg = v), 180, 520, drawExtStage2);
      } else {
        animateVal(() => ext2State.rtDeg, (v) => (ext2State.rtDeg = v), 165, 520, drawExtStage2);
      }
      markExtMilestone('ext2_exp');
    });

    document.getElementById('btn-ext2-reset')?.addEventListener('click', () => {
      ext2State.pDeg = -58;
      ext2State.rtDeg = 118;
      ext2State.showLocus = true;
      ext2State.trailFixed = [];
      ext2State.trailRt = [];
      btnLocus?.classList.add('is-active');
      drawExtStage2();
    });

    const canvas = document.getElementById('canvas-ext2');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x: cx, y: cy, r: R } = ext2State.lastCircle;
        const ang = ext2State.mode === 'fixedr' ? ext2State.pDeg * DEG : -ext2State.rtDeg * DEG;
        const px = cx + R * Math.cos(ang);
        const py = cy + R * Math.sin(ang);
        if (Math.hypot(x - px, y - py) <= 36) {
          ext2State.draggingP = true;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!ext2State.draggingP) return;
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left - ext2State.lastCircle.x;
        const y = e.clientY - r.top - ext2State.lastCircle.y;
        if (ext2State.mode === 'fixedr') {
          let deg = Math.atan2(y, x) * RAD;
          if (Math.abs(deg) <= 4.5) deg = 0;
          else if (Math.abs(Math.abs(deg) - 180) <= 4.5) deg = 180;
          ext2State.pDeg = deg;
          const v = Math.hypot(5 - 2 * Math.cos(deg * DEG), -2 * Math.sin(deg * DEG));
          ext2State.trailFixed.push({ u: deg, v });
          if (ext2State.trailFixed.length > 48) ext2State.trailFixed.shift();
        } else {
          let deg = Math.atan2(-y, x) * RAD;
          deg = Math.max(12, Math.min(168, deg));
          const optDeg = Math.atan2(3, 4) * RAD;
          if (Math.abs(deg - optDeg) <= 4.0) deg = optDeg;
          ext2State.rtDeg = deg;
          const v = Math.hypot(4 - 3 * Math.cos(deg * DEG), 3 - 3 * Math.sin(deg * DEG));
          ext2State.trailRt.push({ u: deg, v });
          if (ext2State.trailRt.length > 48) ext2State.trailRt.shift();
        }
        markExtMilestone('ext2_exp');
        drawExtStage2();
      });

      const stop = () => (ext2State.draggingP = false);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // EXTREMUM STAGE 3: 胡不归（加权折线 PA + k·PB 化斜为直，垂线段最短！）
  // =========================================================================
  const ext3State = {
    kKey: 'half', // 'half' (sin30° = 0.5) | 'sqrt2' (sin45° = √2/2)
    px: 2.0, // P(px, 0) on highway y = 0, x in [0.4, 9.2], B(0,0), A(8, 4)
    auxProg: 100, // 0..100% ray construction + perpendicular projection
    draggingP: false,
    trail: [],
    lastMap: { x0: 44, y0: 155, scale: 34 }
  };

  function getHuConfig() {
    const ax = 8.0, ay = 4.0;
    const alphaDeg = ext3State.kKey === 'half' ? 30 : 45;
    const alpha = alphaDeg * DEG;
    const k = Math.sin(alpha);
    const xOpt = ax - ay * Math.tan(alpha); // 5.69 for 30°, 4.00 for 45°
    const minVal = ax * Math.sin(alpha) + ay * Math.cos(alpha);
    return { ax, ay, alphaDeg, alpha, k, xOpt, minVal };
  }

  function drawExtStage3() {
    const canvas = document.getElementById('canvas-ext3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const { ax, ay, alphaDeg, alpha, k, xOpt, minVal } = getHuConfig();
    const scale = Math.min((width - 68) / 10.2, (height - 46) / 10.6, 32);
    const x0 = Math.max(36, (width - 9.6 * scale) / 2);
    const y0 = height * 0.49;
    ext3State.lastMap = { x0, y0, scale };
    const toScr = (x, y) => ({ x: x0 + x * scale, y: y0 - y * scale });

    const B = toScr(0, 0);
    const A = toScr(ax, ay);
    const P = toScr(ext3State.px, 0);
    const isSnapped = Math.abs(ext3State.px - xOpt) <= 0.08;

    // Highway line y = 0
    drawSegment(ctx, toScr(-0.4, 0), toScr(9.5, 0), colors.blue, 2.6);
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.blue;
    ctx.fillText('公路（快 · 系数 k）', toScr(0.3, 0).x, y0 - 10);
    ctx.restore();

    const prog = ext3State.auxProg / 100;
    // Auxiliary ray l' at angle -alpha * prog below highway
    if (prog > 0.02) {
      const curA = alpha * prog;
      const rayEnd = toScr(9.4 * Math.cos(curA), -9.4 * Math.sin(curA));
      drawSegment(ctx, B, rayEnd, colors.teal, 2.2, [6, 4]);
      drawAngleArc(ctx, B, toScr(4, 0), rayEnd, 30, colors.teal, `${Math.round(alphaDeg * prog)}°`);

      // Foot Q of P onto ray l': projection along ray is px * cos(curA)
      const qDist = ext3State.px * Math.cos(curA);
      const Q = toScr(qDist * Math.cos(curA), -qDist * Math.sin(curA));
      drawSegment(ctx, P, Q, colors.amber, 2.6);
      if (ext3State.px > 0.5) {
        drawRightAngleMark(ctx, Q, P, B, 9, colors.amber);
      }
      drawPoint(ctx, Q.x, Q.y, prog >= 0.96 ? `Q(PQ=k·PB)` : 'Q', colors.amber, { radius: 4.5, oy: 16 });

      // Optimal perpendicular AH ⊥ l' when construction finishes
      if (prog >= 0.96) {
        const hAlong = ax * Math.cos(alpha) - ay * Math.sin(alpha);
        const H = toScr(hAlong * Math.cos(alpha), -hAlong * Math.sin(alpha));
        drawSegment(ctx, A, H, isSnapped ? colors.emerald : colors.teal, isSnapped ? 3.2 : 1.8, isSnapped ? [] : [5, 4]);
        drawRightAngleMark(ctx, H, A, rayEnd, 9, colors.emerald);
        drawPoint(ctx, H.x, H.y, 'H(垂足)', colors.emerald, { radius: 4, oy: 16 });
      }
    }

    // Path segments PA and PB
    drawSegment(ctx, A, P, isSnapped ? colors.emerald : colors.coral, 3.0);
    drawSegment(ctx, B, P, colors.blue, 3.2);

    drawPoint(ctx, B.x, B.y, 'B(起点)', colors.blue, { ox: -14, oy: 16 });
    drawPoint(ctx, A.x, A.y, `A(${ax},${ay})`, colors.coral, { oy: -16 });
    drawPoint(ctx, P.x, P.y, 'P(👆拖)', isSnapped ? colors.emerald : colors.amber, { draggable: true, radius: 6.5, oy: -16 });

    const pa = Math.hypot(ext3State.px - ax, ay);
    const pb = ext3State.px;
    const weighted = pa + k * pb;

    setInvariants('ext3-invariants', [
      { label: `当前 PA + k·PB`, val: weighted.toFixed(2), highlight: isSnapped },
      { label: '垂线段最小 AH', val: minVal.toFixed(2), highlight: true },
      { label: '三角转换 k·PB = PQ', val: `${(k * pb).toFixed(2)} (sin${alphaDeg}°)` },
      { label: '多余耗时差', val: `+${Math.max(0, weighted - minVal).toFixed(2)}` }
    ]);

    setSnapBadge(
      'ext3-snap-badge',
      isSnapped,
      isSnapped
        ? `🧲 已磁吸垂线段最短！A-P-H 共线且 AH ⊥ l' ⇒ PA + k·PB = AH = ${minVal.toFixed(2)}！`
        : `🧲 拖动公路上的点 P 靠近 x* = ${xOpt.toFixed(2)} 自动磁吸胡不归极值！`
    );

    const box = document.getElementById('ext3-insight-box');
    if (box) {
      const kLabel = ext3State.kKey === 'half' ? '½ (= sin 30°)' : '√2/2 (= sin 45°)';
      box.innerHTML = `<strong style="color:${colors.teal}">🏜️ 胡不归破题秘籍：用锐角三角比把“加权系数 k”吃掉！</strong><br>
      遇到 <code>PA + ${kLabel}·PB</code>（动点 <code>P</code> 在直线上）：以 <code>B</code> 为顶点向下构造射线 <code>l'</code> 使 <strong><code>sin α = k</code>（α = ${alphaDeg}°）</strong>！过 <code>P</code> 作 <code>PQ ⊥ l'</code>，在直角△中立刻得到 <code>PQ = PB·sin ${alphaDeg}° = k·PB</code>！<br>
      于是加权难题瞬间退化为 <strong><code>PA + PQ ≥ AH</code>（点到直线垂线段最短）</strong>！`;
    }

    const fn = (u) => Math.hypot(u - ax, ay) + k * u;
    drawExtremumChart('canvas-ext3-chart', {
      title: `📈 加权和 PA + sin${alphaDeg}°·PB 实时 U 型曲线`,
      xAxisLabel: '公路点 P 位置 x (0.4 → 9.2)',
      uMin: 0.4,
      uMax: 9.2,
      yMin: minVal - 0.8,
      yMax: Math.max(fn(0.4), fn(9.2)) + 0.6,
      fn,
      optU: xOpt,
      minVal,
      curU: ext3State.px,
      curVal: weighted,
      snapped: isSnapped,
      trail: ext3State.trail
    });
  }

  function initExtStage3() {
    const pSlider = document.getElementById('ext3-px');
    const pVal = document.getElementById('ext3-px-val');
    const syncP = () => {
      if (pSlider) pSlider.value = ext3State.px;
      if (pVal) pVal.textContent = `x = ${ext3State.px.toFixed(2)}`;
    };

    const recordTrail = (u) => {
      const { ax, ay, k } = getHuConfig();
      const v = Math.hypot(u - ax, ay) + k * u;
      ext3State.trail.push({ u, v });
      if (ext3State.trail.length > 42) ext3State.trail.shift();
    };

    document.querySelectorAll('.ext3-k-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ext3State.kKey = btn.getAttribute('data-k');
        ext3State.trail = [];
        document.querySelectorAll('.ext3-k-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markExtMilestone('ext3_exp');
        drawExtStage3();
      });
    });

    pSlider?.addEventListener('input', () => {
      let v = parseFloat(pSlider.value);
      const { xOpt } = getHuConfig();
      if (Math.abs(v - xOpt) <= 0.22) v = xOpt;
      ext3State.px = v;
      recordTrail(v);
      syncP();
      markExtMilestone('ext3_exp');
      drawExtStage3();
    });

    const auxEl = document.getElementById('ext3-aux');
    const auxVal = document.getElementById('ext3-aux-val');
    const syncAux = () => {
      if (auxEl) auxEl.value = Math.round(ext3State.auxProg);
      if (auxVal) auxVal.textContent = `${Math.round(ext3State.auxProg)}%`;
    };
    auxEl?.addEventListener('input', () => {
      ext3State.auxProg = parseFloat(auxEl.value);
      syncAux();
      drawExtStage3();
    });

    document.getElementById('btn-ext3-aux-play')?.addEventListener('click', () => {
      const target = ext3State.auxProg >= 96 ? 0 : 100;
      animateVal(() => ext3State.auxProg, (v) => (ext3State.auxProg = v), target, 680, () => {
        syncAux();
        drawExtStage3();
      });
      markExtMilestone('ext3_exp');
    });

    document.getElementById('btn-ext3-snap-min')?.addEventListener('click', () => {
      ext3State.auxProg = 100;
      syncAux();
      const { xOpt } = getHuConfig();
      animateVal(() => ext3State.px, (v) => (ext3State.px = v), xOpt, 500, () => {
        recordTrail(ext3State.px);
        syncP();
        drawExtStage3();
      });
      markExtMilestone('ext3_exp');
    });

    document.getElementById('btn-ext3-reset')?.addEventListener('click', () => {
      ext3State.px = 2.0;
      ext3State.auxProg = 100;
      ext3State.trail = [];
      syncP();
      syncAux();
      drawExtStage3();
    });

    const canvas = document.getElementById('canvas-ext3');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x0, y0, scale } = ext3State.lastMap;
        const px = x0 + ext3State.px * scale;
        if (Math.hypot(x - px, y - y0) <= 34) {
          ext3State.draggingP = true;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!ext3State.draggingP) return;
        const r = canvas.getBoundingClientRect();
        const { x0, scale } = ext3State.lastMap;
        let v = (e.clientX - r.left - x0) / (scale || 1);
        v = Math.max(0.4, Math.min(9.2, v));
        const { xOpt } = getHuConfig();
        if (Math.abs(v - xOpt) <= 0.22) v = xOpt;
        ext3State.px = v;
        recordTrail(v);
        syncP();
        markExtMilestone('ext3_exp');
        drawExtStage3();
      });

      const stop = () => (ext3State.draggingP = false);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // EXTREMUM STAGE 4: 动点最值互动破题诊所（5 道上海中考高频母题 · 3 级脚手架）
  // =========================================================================
  const extClinicProblems = [
    {
      tag: '第 1 关 · 将军饮马坐标秒杀',
      title: '坐标系两点一线：3 秒口算 PA + PB 最小值！',
      stem: '平面直角坐标系中，已知定点 A(1, 2) 与 B(5, 4)，点 P 是 x 轴上的动点。求 PA + PB 的最小值！',
      l1: '关键条件：A(1, 2)、B(5, 4) 在 x 轴同侧，动点 P 约束在 x 轴上。',
      l2: '联想模型：将军饮马——同侧变异侧，把其中一点沿 x 轴（河岸）对称翻折！',
      hintText: '作 A 关于 x 轴的对称点 A\'(1, -2)，连接 A\'B，水平差 5-1=4，竖直差 4-(-2)=6！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <line x1="20" y1="108" x2="320" y2="108" stroke="${c.blue}" stroke-width="2.4"/>
          <line x1="88" y1="68" x2="156" y2="108" stroke="${c.coral}" stroke-width="2.4"/>
          <line x1="156" y1="108" x2="262" y2="30" stroke="${c.blue}" stroke-width="2.4"/>
          ${h ? `<line x1="88" y1="68" x2="88" y2="148" stroke="${c.muted}" stroke-width="1.8" stroke-dasharray="4 3"/>
                 <line x1="88" y1="148" x2="262" y2="30" stroke="${c.emerald}" stroke-width="2.8" stroke-dasharray="5 3"/>
                 <circle cx="88" cy="148" r="4.5" fill="${c.amber}"/>
                 <text x="96" y="154" font-size="12" font-weight="700" fill="${c.amber}">A'(1,-2)</text>` : ''}
          <circle cx="88" cy="68" r="4.5" fill="${c.coral}"/><text x="58" y="60" font-size="12" font-weight="600" fill="${c.coral}">A(1,2)</text>
          <circle cx="262" cy="30" r="4.5" fill="${c.blue}"/><text x="242" y="22" font-size="12" font-weight="600" fill="${c.blue}">B(5,4)</text>
          <circle cx="156" cy="108" r="4.5" fill="${c.amber}"/><text x="150" y="124" font-size="12" font-weight="600" fill="${c.amber}">P</text>
        </svg>`,
      options: ['6', '2√13（由 √[(5-1)²+(4+2)²] = √52 = 2√13）', '2√5', '8'],
      correct: 1,
      explain: '作 A 关于 x 轴的对称点 A\'(1, -2)，由对称性 PA = PA\'，故 PA + PB ≥ A\'B = √[(5-1)² + (4-(-2))²] = √(16+36) = 2√13！'
    },
    {
      tag: '第 2 关 · 一点两线双对称',
      title: '∠AOB = 30° 角内动三角形周长最小：竟藏着等边三角形！',
      stem: '已知 ∠AOB = 30°，点 P 在 ∠AOB 内部且 OP = 4。点 M、N 分别在射线 OA、OB 上滑动，求 △PMN 周长的最小值！',
      l1: '关键条件：∠AOB = 30°，OP = 4，动点 M、N 分别在角的两条边上。',
      l2: '联想模型：角内双对称（一点两线）——把 P 分别关于 OA、OB 翻折成 P₁、P₂，顶角翻倍！',
      hintText: '对称后 OP₁ = OP₂ = OP = 4，且 ∠P₁OP₂ = 2 × 30° = 60° ⇒ △OP₁P₂ 竟是等边三角形！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <line x1="48" y1="126" x2="305" y2="126" stroke="${c.blue}" stroke-width="2.4"/>
          <line x1="48" y1="126" x2="274" y2="30" stroke="${c.teal}" stroke-width="2.4"/>
          <polygon points="184,96 205,126 178,70" fill="${c.coral}" fill-opacity="0.16" stroke="${c.coral}" stroke-width="2.2"/>
          ${h ? `<line x1="48" y1="126" x2="184" y2="154" stroke="${c.amber}" stroke-width="1.8" stroke-dasharray="4 3"/>
                 <line x1="48" y1="126" x2="124" y2="18" stroke="${c.amber}" stroke-width="1.8" stroke-dasharray="4 3"/>
                 <line x1="184" y1="154" x2="124" y2="18" stroke="${c.emerald}" stroke-width="2.6" stroke-dasharray="5 3"/>
                 <text x="192" y="156" font-size="12" font-weight="700" fill="${c.amber}">P₁</text>
                 <text x="132" y="22" font-size="12" font-weight="700" fill="${c.amber}">P₂(∠P₁OP₂=60°)</text>` : ''}
          <circle cx="48" cy="126" r="4" fill="${c.fg}"/><text x="32" y="130" font-size="12" font-weight="600" fill="${c.fg}">O</text>
          <circle cx="184" cy="96" r="4.5" fill="${c.coral}"/><text x="194" y="98" font-size="12" font-weight="600" fill="${c.coral}">P(OP=4)</text>
        </svg>`,
      options: ['4√3', '4（对称后 OP₁=OP₂=4 且 ∠P₁OP₂=60°，等边△得 P₁P₂=4）', '2√3', '8'],
      correct: 1,
      explain: '双对称把三段周长拉直为线段 P₁P₂！因为 OP₁ = OP₂ = OP = 4 且夹角 ∠P₁OP₂ = 2×30° = 60°，所以 △OP₁P₂ 是等边三角形，最小周长 P₁P₂ = 4！'
    },
    {
      tag: '第 3 关 · 矩形折叠隐圆（上海 18 题高频）',
      title: '矩形动折痕求 CB\' 最小值：看见定点定长立刻画隐圆！',
      stem: '矩形 ABCD 中，AB = 6，BC = 8。点 E 是 BC 边上的动点，将 △ABE 沿 AE 折叠，点 B 落在点 B\' 处。求线段 CB\' 的最小值！',
      l1: '关键条件：AB = 6，BC = 8（对角线 AC = 10），折叠不变量 AB\' = AB = 6！',
      l2: '联想模型：定点 A + 定长 AB\' = 6 ⇒ B\' 在以 A 为圆心、6 为半径的隐圆上，用“一箭穿心” AC - r！',
      hintText: '连接矩形对角线 AC = √(6²+8²) = 10，当 B\' 落在线段 AC 上时，CB\' 取得最小值 AC - AB\'！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <rect x="64" y="26" width="184" height="114" fill="none" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="64" y1="26" x2="148" y2="140" stroke="${c.amber}" stroke-width="2" stroke-dasharray="4 3"/>
          ${h ? `<circle cx="64" cy="26" r="114" fill="none" stroke="${c.blue}" stroke-width="2" stroke-dasharray="5 4"/>
                 <line x1="64" y1="26" x2="248" y2="140" stroke="${c.emerald}" stroke-width="2.8"/>
                 <circle cx="161" cy="86" r="4.5" fill="${c.emerald}"/>
                 <text x="168" y="82" font-size="12" font-weight="700" fill="${c.emerald}">B'(AC-6=4)</text>` : ''}
          <text x="46" y="28" font-size="12" font-weight="600" fill="${c.fg}">A</text>
          <text x="46" y="146" font-size="12" font-weight="600" fill="${c.fg}">B(6)</text>
          <text x="254" y="146" font-size="12" font-weight="600" fill="${c.fg}">C(8)</text>
          <text x="254" y="28" font-size="12" font-weight="600" fill="${c.fg}">D</text>
        </svg>`,
      options: ['2', '4（隐圆圆心 A 半径 6，一箭穿心 AC - 6 = 10 - 6 = 4）', '6', '5'],
      correct: 1,
      explain: '上海中考 18 题招牌题！折叠过程中 A 是定点，AB\' = AB = 6 是定长，故 B\' 轨迹是以 A 为圆心、6 为半径的隐圆；由 6-8-10 得 AC = 10，一箭穿心 CB\'_min = AC - 6 = 4！'
    },
    {
      tag: '第 4 关 · 90° 定弦定角隐圆',
      title: '不画圆怎么找最短距？遇 90° 动角立刻取斜边中点！',
      stem: '已知线段 AB = 6，动点 P 始终满足 ∠APB = 90°。平面内有定点 C，且 C 到 AB 中点 M 的距离 CM = 5，求 CP 的最小值！',
      l1: '关键条件：定弦 AB = 6，动角 ∠APB = 90°，中点 M 满足 CM = 5。',
      l2: '联想模型：90° 圆周角所对弦是直径 ⇒ 点 P 轨迹是以 M 为圆心、R = ½AB = 3 的隐圆！',
      hintText: '以 M 为圆心、R = 3 画隐圆，连接 CM = 5，最小距离为 CM - R = 5 - 3！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <line x1="68" y1="126" x2="212" y2="126" stroke="${c.fg}" stroke-width="2.6"/>
          <line x1="68" y1="126" x2="112" y2="60" stroke="${c.teal}" stroke-width="2.2"/>
          <line x1="212" y1="126" x2="112" y2="60" stroke="${c.teal}" stroke-width="2.2"/>
          <line x1="112" y1="60" x2="255" y2="40" stroke="${c.coral}" stroke-width="2.2" stroke-dasharray="4 3"/>
          ${h ? `<path d="M 68 126 A 72 72 0 0 1 212 126" fill="none" stroke="${c.blue}" stroke-width="2.2" stroke-dasharray="5 3"/>
                 <line x1="140" y1="126" x2="255" y2="40" stroke="${c.emerald}" stroke-width="2.6"/>
                 <text x="202" y="102" font-size="12" font-weight="700" fill="${c.emerald}">CM-R=2</text>` : ''}
          <circle cx="140" cy="126" r="4" fill="${c.blue}"/><text x="135" y="144" font-size="12" font-weight="600" fill="${c.blue}">M</text>
          <circle cx="255" cy="40" r="4.5" fill="${c.coral}"/><text x="262" y="42" font-size="12" font-weight="600" fill="${c.coral}">C</text>
          <text x="52" y="130" font-size="12" font-weight="600" fill="${c.fg}">A</text>
          <text x="218" y="130" font-size="12" font-weight="600" fill="${c.fg}">B</text>
          <text x="98" y="50" font-size="12" font-weight="600" fill="${c.teal}">P(90°)</text>
        </svg>`,
      options: ['1', '2（半圆半径 R = ½AB = 3，一箭穿心 CM - R = 5 - 3 = 2）', '3', '2.5'],
      correct: 1,
      explain: '直角三角形斜边中线 MP = ½AB = 3（定值），故 P 在以 M 为圆心、3 为半径的隐圆上！当 P 落在线段 CM 上时 CP 最小 = 5 - 3 = 2！'
    },
    {
      tag: '第 5 关 · 胡不归（k = ½ 构造 30° 射线）',
      title: 'PA + ½PB 最小值：一招 sin 30° 化为垂线段最短！',
      stem: 'Rt△ABC 中，∠C = 90°，BC = 6，AC = 2√3。动点 P 在线段 BC 上滑动，求 PA + ½PB 的最小值！',
      l1: '关键条件：动点 P 在直线 BC 上，系数 k = ½ 恰好等于 sin 30°！',
      l2: '联想模型：胡不归——过 B 向 BC 下方作 30° 射线 l\'，把 ½PB 转化为 P 到 l\' 的垂线段 PQ！',
      hintText: '过 A 作 AH ⊥ l\'，垂线段长度 AH = BC·sin30° + AC·cos30° = 6×½ + 2√3×(√3/2) = 3 + 3 = 6！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <line x1="48" y1="88" x2="262" y2="88" stroke="${c.blue}" stroke-width="2.6"/>
          <line x1="262" y1="88" x2="262" y2="26" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="262" y1="26" x2="152" y2="88" stroke="${c.coral}" stroke-width="2.4"/>
          ${h ? `<line x1="48" y1="88" x2="296" y2="158" stroke="${c.teal}" stroke-width="2.2" stroke-dasharray="5 3"/>
                 <line x1="262" y1="26" x2="205" y2="132" stroke="${c.emerald}" stroke-width="2.8"/>
                 <text x="108" y="106" font-size="12" font-weight="700" fill="${c.teal}">30°</text>
                 <text x="214" y="148" font-size="12" font-weight="700" fill="${c.emerald}">H(AH=6)</text>` : ''}
          <text x="32" y="92" font-size="12" font-weight="600" fill="${c.blue}">B</text>
          <text x="270" y="92" font-size="12" font-weight="600" fill="${c.fg}">C(90°)</text>
          <text x="268" y="28" font-size="12" font-weight="600" fill="${c.coral}">A</text>
          <circle cx="152" cy="88" r="4.5" fill="${c.amber}"/><text x="148" y="78" font-size="12" font-weight="600" fill="${c.amber}">P</text>
        </svg>`,
      options: ['4√3', '6（作 30° 射线，垂线段 AH = 6×½ + 2√3×(√3/2) = 6）', '3 + √3', '5'],
      correct: 1,
      explain: '过 B 向 BC 下方作 30° 射线 l\'，过 P 作 PQ ⊥ l\' 得 PQ = PB·sin30° = ½PB，于是 PA + ½PB = PA + PQ ≥ AH（过 A 作 l\' 的垂线段）= 6×½ + 2√3×(√3/2) = 3 + 3 = 6！'
    }
  ];

  const extClinicState = { idx: 0, hintLevel: {}, answers: {} };

  function renderExtClinic() {
    const mount = document.getElementById('ext-clinic-mount');
    const pillsEl = document.getElementById('ext-clinic-pills');
    const scoreEl = document.getElementById('ext-clinic-score');
    if (!mount) return;

    const colors = getThemeColors();
    const idx = extClinicState.idx;
    const prob = extClinicProblems[idx];
    const hLvl = extClinicState.hintLevel[idx] || 0;
    const showAux = hLvl >= 3;
    const chosen = extClinicState.answers[idx];
    const solved = chosen !== undefined;

    let okCount = 0;
    extClinicProblems.forEach((p, i) => {
      if (extClinicState.answers[i] === p.correct) okCount++;
    });
    if (scoreEl) scoreEl.textContent = `已通关 ${okCount} / ${extClinicProblems.length}`;

    if (pillsEl) {
      pillsEl.innerHTML = extClinicProblems
        .map((p, i) => {
          const a = extClinicState.answers[i];
          const mark = a === undefined ? '' : a === p.correct ? ' ✓' : ' ✗';
          return `<button type="button" class="clinic-pill-btn ${i === idx ? 'is-active' : ''}" data-eqidx="${i}">第 ${i + 1} 关${mark}</button>`;
        })
        .join('');
      pillsEl.querySelectorAll('[data-eqidx]').forEach((b) =>
        b.addEventListener('click', () => {
          extClinicState.idx = parseInt(b.getAttribute('data-eqidx'), 10);
          renderExtClinic();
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
        return `<button type="button" class="clinic-option-btn" data-eopt="${oi}" ${st}><span class="clinic-opt-badge">${letter}</span><span>${opt}</span></button>`;
      })
      .join('');

    mount.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold opacity-75">${prob.tag}</span>
          <div class="scaffold-bar" style="margin:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-ehlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-ehlvl="2">② 联想模型</button>
            <button type="button" id="btn-ext-clinic-hint" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-ehlvl="3">③ 画辅助线</button>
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
                 <div class="font-bold text-sm mb-1">${chosen === prob.correct ? '🎉 回答正确！动点最值三大通法已入魂！' : `💡 避坑复盘：正确答案是 ${['A', 'B', 'C', 'D'][prob.correct]}`}</div>
                 <p class="text-xs leading-relaxed opacity-95">${prob.explain}</p>
               </div>`
            : ''
        }
        <div class="flex items-center justify-between pt-2">
          <button type="button" id="btn-ext-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一关</button>
          <button type="button" id="btn-ext-clinic-next" class="action-chip" ${idx === extClinicProblems.length - 1 ? 'disabled' : ''}>下一关 →</button>
        </div>
      </div>`;

    mount.querySelectorAll('[data-ehlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-ehlvl'), 10);
        extClinicState.hintLevel[idx] = extClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderExtClinic();
      });
    });

    mount.querySelectorAll('[data-eopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-eopt'), 10);
        extClinicState.answers[idx] = oi;
        if (oi === prob.correct) markExtMilestone(`ext_q_${idx}`);
        renderExtClinic();
      });
    });

    document.getElementById('btn-ext-clinic-prev')?.addEventListener('click', () => {
      if (extClinicState.idx > 0) {
        extClinicState.idx--;
        renderExtClinic();
      }
    });

    document.getElementById('btn-ext-clinic-next')?.addEventListener('click', () => {
      if (extClinicState.idx < extClinicProblems.length - 1) {
        extClinicState.idx++;
        renderExtClinic();
      }
    });
  }

  // =========================================================================
  // Mount 3 Interactive Van Hiele Proof Scaffolds for Topic 04
  // =========================================================================
  function initExtProofScaffolds() {
    if (!window.mountGeometryProofScaffold) return;

    window.mountGeometryProofScaffold('ext1-proof-scaffold', {
      level1: '已知河岸直线 l 同侧两定点 A、B，动点 P 在直线 l 上滑动，求 PA + PB 何时取得最小值。',
      level2: '口诀：“同侧变异侧，化折为直”！利用七上轴对称把其中一点翻折过河，使 PB 转化为 PB\'。',
      level3: '辅助线：作点 B 关于河岸 l 的对称点 B\'，连接 AB\' 交 l 于点 P*。',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          ext1State.fold = 100;
          const fEl = document.getElementById('ext1-fold');
          const fVal = document.getElementById('ext1-fold-val');
          if (fEl) fEl.value = 100;
          if (fVal) fVal.textContent = '100%';
          drawExtStage1();
        }
      },
      steps: [
        { prefix: '∵ 点 B 与 B\' 关于河岸 l 对称，∴ 对河岸上任意一点 P 恒有 PB =', choices: ['PA', "PB'", "AB'"], correct: 1, suffix: '（中垂线性质）；', feedback: '对称把同侧折线搬到异侧！' },
        { prefix: '∴ PA + PB = PA + PB\' ≥ AB\'，依据是', choices: ['垂线段最短', '两点之间线段最短', '角平分线性质'], correct: 1, suffix: '；', feedback: '三角形两边之和大于第三边！' },
        { prefix: '当且仅当 A、P、B\' 三点', choices: ['垂直', '平行', '共线'], correct: 2, suffix: ' 时，等号成立取得唯一最小值！', feedback: '完美证毕将军饮马！' }
      ]
    });

    window.mountGeometryProofScaffold('ext2-proof-scaffold', {
      level1: '已知定点 O、定半径 r 与圆外定点 A（OA = d），动点 P 在 ⊙O 上运动，求 AP 的最小值与最大值。',
      level2: '模型：“定点定长 ⇒ 隐圆轨迹” + “一箭穿心”（三角形三边关系 |OA - OP| ≤ AP ≤ OA + OP）！',
      level3: '辅助线：连接圆心 O 与外定点 A，并延长 AO 交圆于近点 P₁ 与远点 P₂。',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          ext2State.showLocus = true;
          drawExtStage2();
        }
      },
      steps: [
        { prefix: '在 △OAP 中（当 O、P、A 不共线时），由三角形三边关系得 OA - OP < AP <', choices: ['OA + OP', 'OA × OP', '2OA'], correct: 0, suffix: '；', feedback: '三边关系直接锁死上下界！' },
        { prefix: '当 P 落在线段 OA 上（近圆点）时，AP 取得最小值', choices: ['d + r', 'd - r', 'r'], correct: 1, suffix: '；', feedback: '一箭穿心近点最小！' },
        { prefix: '当 P 落在 AO 延长线上（远圆点）时，AP 取得最大值', choices: ['d - r', 'd + r', '2r'], correct: 1, suffix: '。', feedback: '一箭穿心远点最大！' }
      ]
    });

    window.mountGeometryProofScaffold('ext3-proof-scaffold', {
      level1: '已知动点 P 在公路直线 l 上滑动，求加权折线和 PA + k·PB（0 < k < 1）的最小值。',
      level2: '核心痛点是系数 k 让两条线段无法直接首尾相连！利用九上锐角三角比 sin α = k，把 k·PB 变成一条直角边！',
      level3: '辅助线：过 B 向公路下方作射线 l\' 使 sin α = k，过 P 作 PQ ⊥ l\'，再过 A 作 AH ⊥ l\'。',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          ext3State.auxProg = 100;
          const el = document.getElementById('ext3-aux');
          const val = document.getElementById('ext3-aux-val');
          if (el) el.value = 100;
          if (val) val.textContent = '100%';
          drawExtStage3();
        }
      },
      steps: [
        { prefix: '在 Rt△PBQ 中，sin α = PQ / PB = k，∴ k·PB =', choices: ['PQ', 'BQ', 'PA'], correct: 0, suffix: '；', feedback: '成功消去加权系数 k！' },
        { prefix: '∴ 原式转化为 PA + PQ，由“', choices: ['两点之间线段最短', '垂线段最短', '勾股定理'], correct: 1, suffix: '”知最小值为点 A 到射线 l\' 的垂线段 AH！', feedback: '胡不归瞬间降维成小学垂线段！' },
        { prefix: '当 k = ½ 时，应构造的辅助射线角 α =', choices: ['30°', '45°', '60°'], correct: 0, suffix: '（因 sin 30° = ½）。', feedback: '遇到 √2/2 就构 45°，遇到 √3/2 就构 60°！' }
      ]
    });
  }

  // =========================================================================
  // Extremum Stage Navigation & Lifecycle
  // =========================================================================
  function initExtNavigation() {
    function switchExtStage(id) {
      document.querySelectorAll('.ext-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-ext-stage') === id);
      });
      document.querySelectorAll('.ext-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'ext-stage-1') {
        markExtMilestone('ext_s1');
        requestAnimationFrame(drawExtStage1);
      } else if (id === 'ext-stage-2') {
        markExtMilestone('ext_s2');
        requestAnimationFrame(drawExtStage2);
      } else if (id === 'ext-stage-3') {
        markExtMilestone('ext_s3');
        requestAnimationFrame(drawExtStage3);
      } else if (id === 'ext-stage-4') {
        markExtMilestone('ext_s4');
      }
    }

    document.querySelectorAll('.ext-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchExtStage(t.getAttribute('data-ext-stage')));
    });

    document.querySelectorAll('[data-goto-ext-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchExtStage(btn.getAttribute('data-goto-ext-stage'));
        document.getElementById('ext-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawExtremumAll() {
    updateExtProgress();
    drawExtStage1();
    drawExtStage2();
    drawExtStage3();
    renderExtClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initExtNavigation();
    initExtStage1();
    initExtStage2();
    initExtStage3();
    renderExtClinic();
    initExtProofScaffolds();

    const defaultTopic = document.documentElement.getAttribute('data-active-topic') || 'extremum';
    if (window.switchGeometryTopic) {
      window.switchGeometryTopic(defaultTopic);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawExtremumAll));
      ['canvas-ext1', 'canvas-ext1-chart', 'canvas-ext2', 'canvas-ext2-chart', 'canvas-ext3', 'canvas-ext3-chart'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawExtremumAll);
    }

    window.addEventListener('themechange', redrawExtremumAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawExtremumAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
