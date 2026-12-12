/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题六：八年级上册 第22章《直角三角形与勾股定理》—— 弦图平移重排 · 双解反例 · 斜边中线 · 30°倍长 · 立体蚂蚁爬行展开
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

  // =========================================================================
  // Progress Tracking for Topic 06 Right Triangle & Pythagoras (9 milestones)
  // =========================================================================
  const rtMilestones = new Set(['rt_s1']);
  const RT_TOTAL = 9;

  function markRtMilestone(id) {
    if (!rtMilestones.has(id)) {
      rtMilestones.add(id);
      updateRtProgress();
    }
  }

  function updateRtProgress() {
    const active = document.documentElement.getAttribute('data-active-topic') || 'rt';
    if (active !== 'rt') return;
    const count = Math.min(rtMilestones.size, RT_TOTAL);
    const pct = Math.round((count / RT_TOTAL) * 100);
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${RT_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // RT STAGE 1: 勾股定理拼图重排 (0%-100%) & 勾股逆定理 / 无图双解陷阱
  // =========================================================================
  const rt1State = {
    mode: 'puzzle', // 'puzzle' | 'converse' | 'dual'
    a: 3.0,
    b: 4.0,
    shiftPct: 0, // 0 = c^2 center square; 100 = a^2 + b^2 squares!
    // Converse: fixed sides 3 & 4, angle C in [35..145] (snap at 90° => c=5)
    convAng: 90,
    // Dual solution: given sides 3 and 4, which one is hypotenuse?
    dualCase: 'leg' // 'leg' (4 is leg -> hyp=5) | 'hyp' (4 is hyp -> leg=sqrt(7))
  };

  function drawRtStage1() {
    const canvas = document.getElementById('canvas-rt1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (rt1State.mode === 'puzzle') drawRt1Puzzle(ctx, width, height, colors);
    else if (rt1State.mode === 'converse') drawRt1Converse(ctx, width, height, colors);
    else drawRt1Dual(ctx, width, height, colors);
  }

  function drawRt1Puzzle(ctx, width, height, colors) {
    const a = rt1State.a, b = rt1State.b, c = Math.hypot(a, b);
    const L = a + b;
    const boxPx = Math.min(width - 76, height - 56, 250);
    const scale = boxPx / L;
    const x0 = (width - boxPx) / 2;
    const y0 = (height - boxPx) / 2 + 4;
    const toScr = (wx, wy) => ({ x: x0 + wx * scale, y: y0 + wy * scale });

    const t = rt1State.shiftPct / 100;

    // Outer (a+b) x (a+b) square frame
    ctx.save();
    ctx.fillStyle = colors.card;
    ctx.fillRect(x0, y0, boxPx, boxPx);
    ctx.strokeStyle = colors.fg;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x0, y0, boxPx, boxPx);
    ctx.restore();

    // Highlight empty area labels at t≈0 (c²) or t≈1 (a² & b²)
    if (t < 0.12) {
      const cSq = [toScr(a, 0), toScr(L, a), toScr(b, L), toScr(0, b)];
      drawPolygonFill(ctx, cSq, colors.emerald, 0.22 * (1 - t / 0.12));
      ctx.save();
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.fillStyle = colors.emerald;
      ctx.textAlign = 'center';
      ctx.fillText(`c² = ${(c * c).toFixed(1)}`, x0 + boxPx / 2, y0 + boxPx / 2 + 4);
      ctx.restore();
    } else if (t > 0.88) {
      const alpha = (t - 0.88) / 0.12;
      const aSq = [toScr(0, 0), toScr(a, 0), toScr(a, a), toScr(0, a)];
      const bSq = [toScr(a, a), toScr(L, a), toScr(L, L), toScr(a, L)];
      drawPolygonFill(ctx, aSq, colors.blue, 0.22 * alpha);
      drawPolygonFill(ctx, bSq, colors.coral, 0.22 * alpha);
      ctx.save();
      ctx.font = '800 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = colors.blue;
      ctx.fillText(`a²=${(a * a).toFixed(1)}`, x0 + (a * scale) / 2, y0 + (a * scale) / 2 + 4);
      ctx.fillStyle = colors.coral;
      ctx.fillText(`b²=${(b * b).toFixed(1)}`, x0 + (a + b / 2) * scale, y0 + (a + b / 2) * scale + 4);
      ctx.restore();
    }

    // 4 congruent right triangles with pure rigid translation:
    // T1: (0,0),(a,0),(0,b) -> shift (0, +a)
    // T2: (L,0),(a,0),(L,a) -> shift (0, 0)
    // T3: (L,L),(b,L),(L,a) -> shift (-b, 0)
    // T4: (0,L),(b,L),(0,b) -> shift (+a, -b)
    const tris = [
      { pts: [[0, 0], [a, 0], [0, b]], shift: [0, a], col: colors.amber },
      { pts: [[L, 0], [a, 0], [L, a]], shift: [0, 0], col: colors.teal },
      { pts: [[L, L], [b, L], [L, a]], shift: [-b, 0], col: colors.amber },
      { pts: [[0, L], [b, L], [0, b]], shift: [a, -b], col: colors.teal }
    ];

    tris.forEach((tr) => {
      const moved = tr.pts.map(([px, py]) => toScr(px + tr.shift[0] * t, py + tr.shift[1] * t));
      drawPolygonFill(ctx, moved, tr.col, 0.34);
      drawPolygonStroke(ctx, moved, tr.col, 2.0);
    });

    // Dimension labels along outer edges
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.blue;
    ctx.fillText(`a=${a.toFixed(1)}`, x0 + (a * scale) / 2, y0 - 10);
    ctx.fillStyle = colors.coral;
    ctx.fillText(`b=${b.toFixed(1)}`, x0 + (a + b / 2) * scale, y0 - 10);
    ctx.restore();

    const is345 = Math.abs(a - 3.0) <= 0.05 && Math.abs(b - 4.0) <= 0.05;
    setInvariants('rt1-invariants', [
      { label: '直角边 a² + b²', val: `${(a * a).toFixed(1)} + ${(b * b).toFixed(1)} = ${(a * a + b * b).toFixed(1)}`, highlight: t > 0.88 },
      { label: '斜边平方 c²', val: `${(c * c).toFixed(1)} (c=${c.toFixed(2)})`, highlight: t < 0.12 },
      { label: '4个直角△总面积', val: `${(2 * a * b).toFixed(1)} (平移不变!)`, highlight: true },
      { label: '大正方形面积', val: `${(L * L).toFixed(1)} (恒定!)` }
    ]);

    if (t >= 0.98) {
      setSnapBadge('rt1-snap-badge', true, `✨ 平移完成！4个直角△面积没变 ⇒ 剩余空白 a²(${(a * a).toFixed(1)}) + b²(${(b * b).toFixed(1)}) ≡ c²(${(c * c).toFixed(1)})！`);
    } else if (t <= 0.02 && is345) {
      setSnapBadge('rt1-snap-badge', true, '🧲 经典 3-4-5 勾股数态：拖动“弦图平移”滑块到 100%，亲眼看 c² 拆成 a² + b²！');
    } else {
      setSnapBadge('rt1-snap-badge', false, `🔄 正在平移 4 个全等直角△（进度 ${Math.round(rt1State.shiftPct)}%），空白总面积永远守恒！`);
    }

    const box = document.getElementById('rt1-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.emerald}">🧩 不用死背公式！面积守恒一眼秒懂勾股定理：</strong><br>
      大正方形面积恒为 <code>(a+b)²</code>，里面 4 个彩色全等直角三角形只是<strong>刚体平移</strong>（面积永远是 <code>2ab</code>）！<br>
      • <code>0%</code> 时空白是 1 个 <strong><code>c²</code></strong>；<code>100%</code> 时空白重组为 <strong><code>a² + b²</code></strong> ⇒ <strong><code>a² + b² = c²</code></strong> 必然成立！`;
    }
  }

  function drawRt1Converse(ctx, width, height, colors) {
    const a = 3.0, b = 4.0;
    const deg = rt1State.convAng;
    const rad = deg * DEG;
    const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad));

    const scale = Math.min((width - 90) / 7.8, (height - 80) / 4.8, 42);
    const C = { x: width * 0.44, y: height * 0.78 };
    const A = { x: C.x + b * scale, y: C.y };
    const B = { x: C.x + a * Math.cos(rad) * scale, y: C.y - a * Math.sin(rad) * scale };

    const isRight = Math.abs(deg - 90) <= 0.5;
    const isAcute = deg < 89.5;
    const col = isRight ? colors.emerald : isAcute ? colors.blue : colors.coral;

    drawPolygonFill(ctx, [A, B, C], col, 0.16);
    drawSegment(ctx, C, A, colors.fg, 2.8);
    drawSegment(ctx, C, B, colors.fg, 2.8);
    drawSegment(ctx, A, B, col, 3.2);

    if (isRight) {
      drawRightAngleMark(ctx, C, A, B, 12, colors.emerald);
    } else {
      drawAngleArc(ctx, C, A, B, 26, col, `${Math.round(deg)}°`);
    }

    drawPoint(ctx, C.x, C.y, 'C', col, { ox: -15, oy: 12 });
    drawPoint(ctx, A.x, A.y, 'A (b=4)', colors.fg, { ox: 26, oy: 12 });
    drawPoint(ctx, B.x, B.y, 'B (a=3)', colors.fg, { oy: -15 });

    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillStyle = col;
    ctx.fillText(`对边 c = ${c.toFixed(2)}`, (A.x + B.x) / 2 + 16, (A.y + B.y) / 2 - 10);
    ctx.restore();

    const kind = isRight ? '✅ 直角三角形 (a²+b² = c²)' : isAcute ? '锐角 (a²+b² > c²)' : '钝角 (a²+b² < c²)';
    setInvariants('rt1-invariants', [
      { label: 'a² + b² (固定)', val: '3² + 4² = 25.0' },
      { label: '第三边平方 c²', val: `${(c * c).toFixed(2)} (c=${c.toFixed(2)})`, highlight: isRight },
      { label: '夹角 ∠C', val: `${Math.round(deg)}°`, highlight: isRight },
      { label: '逆定理判定', val: kind, highlight: isRight }
    ]);

    setSnapBadge(
      'rt1-snap-badge',
      isRight,
      isRight
        ? '🧲 已磁吸 90° 直角态：a² + b² = 25 = c² ⇒ 勾股逆定理锁定直角三角形！'
        : isAcute
        ? `📐 夹角 ${Math.round(deg)}° < 90° ⇒ c²(${(c * c).toFixed(1)}) < 25，是锐角！`
        : `📐 夹角 ${Math.round(deg)}° > 90° ⇒ c²(${(c * c).toFixed(1)}) > 25，是钝角！`
    );

    const box = document.getElementById('rt1-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${col}">⚖️ 勾股逆定理（由边定角）：</strong><br>
      只有当最大边平方恰好等于另两边平方和（<code>3² + 4² = 5²</code>）时，夹角才精准锁定为 <strong><code>90°</code></strong>！如果 <code>c² &lt; a²+b²</code> 是锐角，<code>c² &gt; a²+b²</code> 是钝角！`;
    }
  }

  function drawRt1Dual(ctx, width, height, colors) {
    const isLegCase = rt1State.dualCase === 'leg';
    const scale = Math.min((width - 100) / 5.5, (height - 82) / 4.4, 48);
    const C = { x: width * 0.34, y: height * 0.78 };

    let leg1, leg2, hyp, label1, label2, labelH;
    if (isLegCase) {
      leg1 = 4.0; leg2 = 3.0; hyp = 5.0;
      label1 = '已知边 4 (直角边)'; label2 = '已知边 3 (直角边)'; labelH = '斜边 c = √(3²+4²) = 5';
    } else {
      leg1 = Math.sqrt(7); leg2 = 3.0; hyp = 4.0;
      label1 = '未知边 √(4²-3²) = √7 ≈ 2.65'; label2 = '已知边 3 (直角边)'; labelH = '已知边 4 (当斜边！)';
    }

    const A = { x: C.x + leg1 * scale, y: C.y };
    const B = { x: C.x, y: C.y - leg2 * scale };
    const col = isLegCase ? colors.blue : colors.coral;

    drawPolygonFill(ctx, [A, B, C], col, 0.16);
    drawSegment(ctx, C, A, isLegCase ? colors.blue : colors.emerald, 3.0);
    drawSegment(ctx, C, B, colors.fg, 2.8);
    drawSegment(ctx, A, B, isLegCase ? colors.emerald : colors.coral, 3.2);
    drawRightAngleMark(ctx, C, A, B, 11, col);

    drawPoint(ctx, C.x, C.y, 'C(90°)', colors.fg, { ox: -18, oy: 12 });
    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { ox: 14, oy: 10 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: -14 });

    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = isLegCase ? colors.blue : colors.emerald;
    ctx.fillText(label1, (C.x + A.x) / 2 - 42, C.y + 20);
    ctx.fillStyle = colors.fg;
    ctx.fillText(label2, C.x - 105, (C.y + B.y) / 2);
    ctx.fillStyle = isLegCase ? colors.emerald : colors.coral;
    ctx.fillText(labelH, (A.x + B.x) / 2 + 12, (A.y + B.y) / 2 - 8);
    ctx.restore();

    setInvariants('rt1-invariants', [
      { label: '已知两边', val: '3 和 4（未指明斜边！）' },
      { label: '当前身份假设', val: isLegCase ? '4 当直角边' : '4 当斜边！', highlight: true },
      { label: '第三边长度', val: isLegCase ? '5（解①）' : '√7 ≈ 2.65（解②！）', highlight: true }
    ]);
    setSnapBadge(
      'rt1-snap-badge',
      true,
      isLegCase
        ? '⚠️ 陷阱预警：别只答 5！点右侧按钮把“4”变成斜边看漏掉的第二解 √7！'
        : '🚫 成功避坑！当 4 是斜边时，第三边是 √(4²-3²) = √7！无图必写【5 或 √7】双解！'
    );

    const box = document.getElementById('rt1-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.coral}">⚠️ 上海填空高频杀手：“直角三角形两边长为 3 和 4，求第三边”</strong><br>
      题目<strong>没说 3 和 4 都是直角边</strong>！必须分两类讨论：<br>
      • <strong>情况①</strong>：4 是直角边 ⇒ 第三边（斜边）= <code>√(3²+4²) = 5</code>；<br>
      • <strong>情况②</strong>：4 是斜边 ⇒ 第三边（直角边）= <code>√(4²-3²) = √7</code>！漏写 <code>√7</code> 直接扣全分！`;
    }
  }

  function initRtStage1() {
    document.querySelectorAll('.rt1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        rt1State.mode = btn.getAttribute('data-rt1');
        document.querySelectorAll('.rt1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('rt1-pane-puzzle')?.classList.toggle('hidden', rt1State.mode !== 'puzzle');
        document.getElementById('rt1-pane-converse')?.classList.toggle('hidden', rt1State.mode !== 'converse');
        document.getElementById('rt1-pane-dual')?.classList.toggle('hidden', rt1State.mode !== 'dual');
        markRtMilestone('rt1_exp');
        drawRtStage1();
      });
    });

    const shEl = document.getElementById('rt1-shift');
    const shVal = document.getElementById('rt1-shift-val');
    const syncShift = () => {
      if (shEl) shEl.value = Math.round(rt1State.shiftPct);
      if (shVal) shVal.textContent = rt1State.shiftPct >= 98 ? '100% (a² + b²!)' : rt1State.shiftPct <= 2 ? '0% (c²)' : `${Math.round(rt1State.shiftPct)}%`;
    };
    shEl?.addEventListener('input', () => {
      let v = parseFloat(shEl.value);
      if (v >= 97) v = 100;
      else if (v <= 3) v = 0;
      rt1State.shiftPct = v;
      syncShift();
      markRtMilestone('rt1_exp');
      drawRtStage1();
    });
    document.getElementById('btn-rt1-play')?.addEventListener('click', () => {
      const target = rt1State.shiftPct >= 96 ? 0 : 100;
      animateVal(() => rt1State.shiftPct, (v) => (rt1State.shiftPct = v), target, 760, () => {
        syncShift();
        drawRtStage1();
      });
      markRtMilestone('rt1_exp');
    });

    const aEl = document.getElementById('rt1-a'), aVal = document.getElementById('rt1-a-val');
    const bEl = document.getElementById('rt1-b'), bVal = document.getElementById('rt1-b-val');
    const syncAB = () => {
      if (aEl) aEl.value = rt1State.a.toFixed(1);
      if (aVal) aVal.textContent = `a = ${rt1State.a.toFixed(1)}`;
      if (bEl) bEl.value = rt1State.b.toFixed(1);
      if (bVal) bVal.textContent = `b = ${rt1State.b.toFixed(1)}`;
    };
    aEl?.addEventListener('input', () => {
      let v = parseFloat(aEl.value);
      if (Math.abs(v - 3.0) <= 0.14) v = 3.0;
      rt1State.a = v;
      syncAB();
      drawRtStage1();
    });
    bEl?.addEventListener('input', () => {
      let v = parseFloat(bEl.value);
      if (Math.abs(v - 4.0) <= 0.14) v = 4.0;
      rt1State.b = v;
      syncAB();
      drawRtStage1();
    });
    document.getElementById('btn-rt1-reset')?.addEventListener('click', () => {
      rt1State.a = 3.0; rt1State.b = 4.0; rt1State.shiftPct = 0;
      syncAB(); syncShift(); drawRtStage1();
    });

    const convEl = document.getElementById('rt1-conv-ang');
    const convVal = document.getElementById('rt1-conv-val');
    convEl?.addEventListener('input', () => {
      let v = parseFloat(convEl.value);
      if (Math.abs(v - 90) <= 2.5) v = 90;
      rt1State.convAng = v;
      convEl.value = v;
      if (convVal) convVal.textContent = v === 90 ? '90° (磁吸直角!)' : `${Math.round(v)}°`;
      markRtMilestone('rt1_exp');
      drawRtStage1();
    });
    document.getElementById('btn-rt1-conv-90')?.addEventListener('click', () => {
      animateVal(() => rt1State.convAng, (v) => (rt1State.convAng = v), 90, 420, () => {
        if (convEl) convEl.value = 90;
        if (convVal) convVal.textContent = '90° (磁吸直角!)';
        drawRtStage1();
      });
    });

    document.getElementById('btn-rt1-dual-leg')?.addEventListener('click', () => {
      rt1State.dualCase = 'leg';
      drawRtStage1();
    });
    document.getElementById('btn-rt1-dual-hyp')?.addEventListener('click', () => {
      rt1State.dualCase = 'hyp';
      markRtMilestone('rt1_exp');
      drawRtStage1();
    });
  }

  // =========================================================================
  // RT STAGE 2: 斜边中线等于斜边一半 & 30° 角所对直角边 = ½斜边（0%-100% 翻折拼等边）
  // =========================================================================
  const rt2State = {
    mode: 'median', // 'median' | 'deg30'
    cDeg: 122, // C on upper semicircle (24..156) over fixed hypotenuse AB = 10
    dRatio: 0.5, // D on AB (0.12..0.88), snaps to 0.50 (midpoint M!)
    dragging: null, // 'C' | 'D'
    lastSemi: { x: 200, y: 240, R: 125 },
    // 30° mode: ∠A in [18..66] (snaps to 30°), flipPct in [0..100]
    angA: 30,
    flipPct: 100
  };

  function drawRtStage2() {
    const canvas = document.getElementById('canvas-rt2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (rt2State.mode === 'median') drawRt2Median(ctx, width, height, colors);
    else drawRt2Deg30(ctx, width, height, colors);
  }

  function drawRt2Median(ctx, width, height, colors) {
    const R = Math.min(width * 0.37, height * 0.56, 136);
    const M = { x: width * 0.5, y: height * 0.74 };
    rt2State.lastSemi = { x: M.x, y: M.y, R };

    const A = { x: M.x - R, y: M.y };
    const B = { x: M.x + R, y: M.y };
    const rad = rt2State.cDeg * DEG;
    const C = { x: M.x + R * Math.cos(rad), y: M.y - R * Math.sin(rad) };
    const D = { x: A.x + (B.x - A.x) * rt2State.dRatio, y: M.y };

    const isMid = Math.abs(rt2State.dRatio - 0.5) <= 0.015;
    const abLen = 10.0;
    const cdLen = (Math.hypot(C.x - D.x, C.y - D.y) / (2 * R)) * abLen;
    const adLen = rt2State.dRatio * abLen;
    const bdLen = (1 - rt2State.dRatio) * abLen;

    // Ghost semicircle showing why CM = AM = BM = R!
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([5, 4]);
    ctx.arc(M.x, M.y, R, Math.PI, 0, false);
    ctx.strokeStyle = isMid ? colors.blue : colors.border;
    ctx.lineWidth = isMid ? 2.0 : 1.4;
    ctx.stroke();
    ctx.restore();

    drawPolygonFill(ctx, [A, C, D], isMid ? colors.emerald : colors.blue, 0.14);
    drawPolygonFill(ctx, [B, C, D], isMid ? colors.amber : colors.muted, 0.12);

    drawSegment(ctx, A, B, colors.fg, 2.8);
    drawSegment(ctx, A, C, colors.fg, 2.6);
    drawSegment(ctx, B, C, colors.fg, 2.6);
    drawSegment(ctx, C, D, isMid ? colors.emerald : colors.coral, 3.0);
    drawRightAngleMark(ctx, C, A, B, 11, colors.emerald);

    if (isMid) {
      // Equal angle markers for isosceles △ACM
      const angAVal = Math.round(rt2State.cDeg / 2);
      drawAngleArc(ctx, A, B, C, 24, colors.emerald, `${angAVal}°`);
      drawAngleArc(ctx, C, A, D, 24, colors.emerald, `${angAVal}°`);
    }

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { ox: -16, oy: 8 });
    drawPoint(ctx, B.x, B.y, 'B(AB=10)', colors.fg, { ox: 28, oy: 12 });
    drawPoint(ctx, C.x, C.y, 'C(90° 👆拖)', colors.blue, { draggable: true, radius: 6.5, ...outwardOffset(C, M, 20) });
    drawPoint(ctx, D.x, D.y, isMid ? 'M(中点!)' : 'D(👆拖向中点)', isMid ? colors.emerald : colors.coral, {
      draggable: true,
      radius: 6.5,
      oy: 18
    });

    setInvariants('rt2-invariants', [
      { label: '斜边 AB（固定）', val: '10.00' },
      { label: '当前连线 CD', val: cdLen.toFixed(2), highlight: isMid },
      { label: '比值 CD / AB', val: `${(cdLen / abLen).toFixed(2)}`, highlight: isMid },
      { label: 'AD vs BD', val: `${adLen.toFixed(1)} vs ${bdLen.toFixed(1)}` }
    ]);

    setSnapBadge(
      'rt2-snap-badge',
      isMid,
      isMid
        ? '🧲 已磁吸斜边中点 M！无论怎么拖动直角顶点 C，CM = AM = BM = ½AB = 5.00 恒定不变！'
        : '🧲 拖动斜边上的点 D 靠近中点 M（AD = BD = 5）将自动磁吸并点亮双等腰导角！'
    );

    const box = document.getElementById('rt2-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.emerald}">⚡ 八上 22.1 必杀神技：“遇直角 + 斜边中点 ⇒ 连中线出两对等腰！”</strong><br>
      因为 <code>CM = AM = BM = R</code>（直角三角形外接圆半径），所以 <code>△ACM</code> 和 <code>△BCM</code> 都是<strong>等腰三角形</strong>——不仅秒得长度 <code>½AB</code>，更是倒角利器（如 <code>∠BMC = 2∠A</code>）！`;
    }
  }

  function drawRt2Deg30(ctx, width, height, colors) {
    const degA = rt2State.angA;
    const radA = degA * DEG;
    const hyp = 10.0;
    const bc = hyp * Math.sin(radA);
    const ac = hyp * Math.cos(radA);

    const scale = Math.min((width - 96) / (ac + 1.5), (height - 62) / (2 * bc + 1.4), 24);
    const A = { x: Math.max(46, (width - ac * scale) / 2), y: height * 0.51 };
    const C = { x: A.x + ac * scale, y: A.y };
    const B = { x: C.x, y: C.y - bc * scale };

    // Mirror B across horizontal axis AC with flipPct 0..100%
    const f = rt2State.flipPct / 100;
    const D = { x: C.x, y: C.y + bc * scale * (2 * f - 1) };

    const is30 = Math.abs(degA - 30) <= 0.5;
    const isFull = rt2State.flipPct >= 98;
    const col = is30 ? colors.emerald : colors.blue;

    // Original Rt△ABC
    drawPolygonFill(ctx, [A, B, C], col, 0.18);
    drawSegment(ctx, A, C, colors.muted, 2.0, [5, 3]);
    drawSegment(ctx, A, B, col, 3.0);
    drawSegment(ctx, B, C, colors.coral, 3.0);
    drawRightAngleMark(ctx, C, A, B, 10, col);

    // Mirrored △ACD
    if (f > 0.02) {
      drawPolygonFill(ctx, [A, C, D], colors.amber, 0.18);
      drawSegment(ctx, A, D, colors.amber, 2.8, isFull ? [] : [5, 3]);
      drawSegment(ctx, C, D, colors.coral, 2.8, isFull ? [] : [5, 3]);
      drawPoint(ctx, D.x, D.y, isFull ? 'D(对称点)' : '翻折中...', colors.amber, { oy: 16 });
    }

    drawAngleArc(ctx, A, B, C, 28, col, `${Math.round(degA)}°`);
    drawPoint(ctx, A.x, A.y, 'A', col, { ox: -16, oy: 0 });
    drawPoint(ctx, B.x, B.y, 'B', colors.coral, { oy: -15 });
    drawPoint(ctx, C.x, C.y, 'C(90°)', colors.fg, { ox: 26, oy: 0 });

    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = col;
    ctx.fillText('斜边 AB = 10', (A.x + B.x) / 2 - 42, (A.y + B.y) / 2 - 10);
    ctx.fillStyle = colors.coral;
    ctx.fillText(`BC = ${bc.toFixed(2)}`, C.x + 34, (C.y + B.y) / 2);
    ctx.restore();

    setInvariants('rt2-invariants', [
      { label: '锐角 ∠A', val: `${Math.round(degA)}°`, highlight: is30 },
      { label: '拼合顶角 ∠BAD', val: `${Math.round(2 * degA)}°`, highlight: is30 && isFull },
      { label: '对边 BC vs 斜边 AB', val: `${bc.toFixed(2)} / 10.00`, highlight: is30 },
      { label: '比值 BC / AB', val: `${(bc / 10).toFixed(2)} ${is30 ? '(= ½!)' : ''}`, highlight: is30 }
    ]);

    setSnapBadge(
      'rt2-snap-badge',
      is30 && isFull,
      is30 && isFull
        ? '🧲 磁吸 30° + 100% 倍长翻折：∠BAD = 60° 且 AB = AD ⇒ △ABD 是等边三角形 ⇒ BC = ½BD = ½AB = 5.00！'
        : is30
        ? '🧲 已磁吸 ∠A = 30°：把下方“倍长翻折”滑块推到 100% 看它拼出等边三角形！'
        : '📐 拖动 ∠A 滑块靠近 30° 自动磁吸（看仅在 30° 时翻折拼出 60° 等边三角形！）'
    );

    const box = document.getElementById('rt2-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${col}">🔺 为什么 30° 角对边恰好是斜边一半？把直角△沿 AC 翻折倍长就秒懂！</strong><br>
      沿 <code>AC</code> 轴对称翻折后，<code>AB = AD</code>、<code>BC = CD</code>、<code>∠BAD = 2∠A = ${Math.round(2 * degA)}°</code>。<br>
      当且仅当 <code>∠A = 30°</code> 时，<code>∠BAD = 60°</code> ⇒ <code>△ABD</code> 变身<strong>等边三角形</strong> ⇒ <code>BD = AB</code> ⇒ <strong><code>BC = ½AB</code></strong>！`;
    }
  }

  function initRtStage2() {
    document.querySelectorAll('.rt2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        rt2State.mode = btn.getAttribute('data-rt2');
        document.querySelectorAll('.rt2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('rt2-pane-median')?.classList.toggle('hidden', rt2State.mode !== 'median');
        document.getElementById('rt2-pane-deg30')?.classList.toggle('hidden', rt2State.mode !== 'deg30');
        markRtMilestone('rt2_exp');
        drawRtStage2();
      });
    });

    document.getElementById('btn-rt2-snap-mid')?.addEventListener('click', () => {
      animateVal(() => rt2State.dRatio, (v) => (rt2State.dRatio = v), 0.5, 420, drawRtStage2);
      markRtMilestone('rt2_exp');
    });
    document.getElementById('btn-rt2-med-reset')?.addEventListener('click', () => {
      rt2State.cDeg = 122; rt2State.dRatio = 0.5;
      drawRtStage2();
    });

    const angEl = document.getElementById('rt2-anga'), angVal = document.getElementById('rt2-anga-val');
    angEl?.addEventListener('input', () => {
      let v = parseFloat(angEl.value);
      if (Math.abs(v - 30) <= 2.2) v = 30;
      rt2State.angA = v;
      angEl.value = v;
      if (angVal) angVal.textContent = v === 30 ? '30° (磁吸!)' : `${Math.round(v)}°`;
      markRtMilestone('rt2_exp');
      drawRtStage2();
    });

    const flEl = document.getElementById('rt2-flip'), flVal = document.getElementById('rt2-flip-val');
    const syncFlip = () => {
      if (flEl) flEl.value = Math.round(rt2State.flipPct);
      if (flVal) flVal.textContent = `${Math.round(rt2State.flipPct)}%`;
    };
    flEl?.addEventListener('input', () => {
      rt2State.flipPct = parseFloat(flEl.value);
      syncFlip();
      drawRtStage2();
    });
    document.getElementById('btn-rt2-flip-play')?.addEventListener('click', () => {
      const target = rt2State.flipPct >= 96 ? 0 : 100;
      animateVal(() => rt2State.flipPct, (v) => (rt2State.flipPct = v), target, 680, () => {
        syncFlip();
        drawRtStage2();
      });
      markRtMilestone('rt2_exp');
    });
    document.getElementById('btn-rt2-30-reset')?.addEventListener('click', () => {
      rt2State.angA = 30; rt2State.flipPct = 100;
      if (angEl) angEl.value = 30;
      if (angVal) angVal.textContent = '30° (磁吸!)';
      syncFlip();
      drawRtStage2();
    });

    const canvas = document.getElementById('canvas-rt2');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        if (rt2State.mode !== 'median') return;
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x: mx, y: my, R } = rt2State.lastSemi;
        const cx = mx + R * Math.cos(rt2State.cDeg * DEG);
        const cy = my - R * Math.sin(rt2State.cDeg * DEG);
        const dx = mx - R + 2 * R * rt2State.dRatio;
        const dC = Math.hypot(x - cx, y - cy);
        const dD = Math.hypot(x - dx, y - my);
        if (Math.min(dC, dD) <= 34) {
          rt2State.dragging = dC <= dD ? 'C' : 'D';
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!rt2State.dragging) return;
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x: mx, y: my, R } = rt2State.lastSemi;
        if (rt2State.dragging === 'C') {
          let deg = Math.atan2(my - y, x - mx) * RAD;
          rt2State.cDeg = Math.max(24, Math.min(156, deg));
        } else if (rt2State.dragging === 'D') {
          let ratio = (x - (mx - R)) / (2 * R || 1);
          ratio = Math.max(0.12, Math.min(0.88, ratio));
          if (Math.abs(ratio - 0.5) <= 0.035) ratio = 0.5;
          rt2State.dRatio = ratio;
        }
        markRtMilestone('rt2_exp');
        drawRtStage2();
      });

      const stop = () => (rt2State.dragging = null);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // RT STAGE 3: 立体表面蚂蚁爬行最短路径（3D → 2D 摊平展开动画 0%-100%）
  // =========================================================================
  const rt3State = {
    mode: 'box', // 'box' | 'cyl'
    // Box: a = 4, b = 3, c = 2. Three unfold nets:
    //   'top'   (front + top):  legs 4 and (3+2)=5 -> sqrt(41) ≈ 6.40  (SHORTEST!)
    //   'side'  (front + right): legs (4+3)=7 and 2 -> sqrt(53) ≈ 7.28
    //   'left'  (left + top):   legs (4+2)=6 and 3 -> sqrt(45) ≈ 6.71
    boxNet: 'top',
    unfoldPct: 100, // 0 = 3D isometric box/cylinder, 100 = flat 2D rectangle!
    // Cylinder: circumference C = 8, height h = 3; halfTurn (4 & 3 -> 5) vs fullTurn (8 & 3 -> sqrt(73))
    cylHalf: true
  };

  function drawRtStage3() {
    const canvas = document.getElementById('canvas-rt3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (rt3State.mode === 'box') drawRt3Box(ctx, width, height, colors);
    else drawRt3Cyl(ctx, width, height, colors);
  }

  function drawRt3Box(ctx, width, height, colors) {
    const a = 4, b = 3, c = 2; // length, width, height
    const t = rt3State.unfoldPct / 100; // 0 = 3D perspective, 1 = 2D flat net

    // Define the two unfolded faces (Face 1 fixed in front, Face 2 smoothly unfolds from depth into plane!)
    let w1, h1, w2, h2, dir, titleStr, sqVal, isBest;
    if (rt3State.boxNet === 'top') {
      // Front face (a x c = 4 x 2), Top face (a x b = 4 x 3) hinged along top edge!
      w1 = a; h1 = c; w2 = a; h2 = b; dir = 'up';
      titleStr = '方案② 前面+上面展开（长4单放，3+2=5）';
      sqVal = a * a + (b + c) * (b + c); // 16 + 25 = 41
      isBest = true;
    } else if (rt3State.boxNet === 'side') {
      // Front face (a x c = 4 x 2), Right face (b x c = 3 x 2) hinged along right edge!
      w1 = a; h1 = c; w2 = b; h2 = c; dir = 'right';
      titleStr = '方案① 前面+右面展开（4+3=7，高2）';
      sqVal = (a + b) * (a + b) + c * c; // 49 + 4 = 53
      isBest = false;
    } else {
      // Left-bottom face (c x b = 2 x 3) + Top face (a x b = 4 x 3) => (4+2)=6 and 3
      w1 = c; h1 = b; w2 = a; h2 = b; dir = 'right';
      titleStr = '方案③ 左面+上面展开（4+2=6，宽3）';
      sqVal = (a + c) * (a + c) + b * b; // 36 + 9 = 45
      isBest = false;
    }

    const totalW = dir === 'right' ? w1 + w2 : w1;
    const totalH = dir === 'up' ? h1 + h2 : h1;
    const scale = Math.min((width - 96) / Math.max(totalW, 6.5), (height - 86) / Math.max(totalH, 5.2), 38);
    const x0 = (width - totalW * scale) / 2;
    const yBot = height * 0.78;

    // Face 1 rectangle (always flat on screen)
    const A = { x: x0, y: yBot };
    const F1_BR = { x: x0 + w1 * scale, y: yBot };
    const F1_TR = { x: x0 + w1 * scale, y: yBot - h1 * scale };
    const F1_TL = { x: x0, y: yBot - h1 * scale };

    // Face 2 smoothly interpolates from 3D slanted depth vector to flat 2D hinge vector!
    let P2_a, P2_b, B, hingeA, hingeB;
    if (dir === 'up') {
      hingeA = F1_TL; hingeB = F1_TR;
      // 3D depth offset at t=0: (+0.52*h2, -0.36*h2); flat at t=1: (0, -h2)
      const dx = (1 - t) * 0.55 * h2 * scale;
      const dy = -(0.38 * (1 - t) + 1.0 * t) * h2 * scale;
      P2_a = { x: F1_TL.x + dx, y: F1_TL.y + dy };
      P2_b = { x: F1_TR.x + dx, y: F1_TR.y + dy };
      B = P2_b;
    } else {
      hingeA = F1_BR; hingeB = F1_TR;
      // 3D depth offset at t=0: (+0.48*w2, -0.38*w2); flat at t=1: (+w2, 0)
      const dx = (0.48 * (1 - t) + 1.0 * t) * w2 * scale;
      const dy = -(1 - t) * 0.38 * w2 * scale;
      P2_a = { x: F1_BR.x + dx, y: F1_BR.y + dy };
      P2_b = { x: F1_TR.x + dx, y: F1_TR.y + dy };
      B = P2_b;
    }

    // Draw Face 1 and Face 2
    drawPolygonFill(ctx, [A, F1_BR, F1_TR, F1_TL], colors.blue, 0.14);
    drawPolygonStroke(ctx, [A, F1_BR, F1_TR, F1_TL], colors.fg, 2.2);

    drawPolygonFill(ctx, [hingeA, hingeB, P2_b, P2_a], colors.amber, 0.18);
    drawPolygonStroke(ctx, [hingeA, hingeB, P2_b, P2_a], colors.amber, 2.2);

    // Crease hinge line
    drawSegment(ctx, hingeA, hingeB, colors.coral, 2.8, [6, 3]);

    // Exact crossing point on the hinge line (when unfolded flat, straight line A-B!)
    let crossRatio;
    if (dir === 'up') {
      crossRatio = h1 / (h1 + h2);
    } else {
      crossRatio = w1 / (w1 + w2);
    }
    const Cross = {
      x: hingeA.x + (hingeB.x - hingeA.x) * crossRatio,
      y: hingeA.y + (hingeB.y - hingeA.y) * crossRatio
    };

    const pathCol = isBest ? colors.emerald : colors.coral;
    drawSegment(ctx, A, Cross, pathCol, 3.2);
    drawSegment(ctx, Cross, B, pathCol, 3.2);

    if (t >= 0.96) {
      drawRightAngleMark(ctx, dir === 'up' ? F1_BR : P2_a, A, B, 10, pathCol);
    }

    drawPoint(ctx, A.x, A.y, 'A(蚂蚁起点)', colors.blue, { ox: -10, oy: 18 });
    drawPoint(ctx, B.x, B.y, 'B(蜂蜜终点)', pathCol, { ox: 12, oy: -15 });
    drawPoint(ctx, Cross.x, Cross.y, '折棱交点', colors.coral, { radius: 4, oy: -12 });

    const dist = Math.sqrt(sqVal);
    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillStyle = pathCol;
    ctx.fillText(`路径长 = √${sqVal} ≈ ${dist.toFixed(2)}`, (A.x + B.x) / 2 - 40, (A.y + B.y) / 2 - 14);
    ctx.restore();

    setInvariants('rt3-invariants', [
      { label: '当前展开路径', val: `√${sqVal} ≈ ${dist.toFixed(2)}`, highlight: isBest },
      { label: '方案① 前+右', val: '√(7²+2²) = √53 ≈ 7.28' },
      { label: '方案② 前+上', val: '√(4²+5²) = √41 ≈ 6.40 🏆', highlight: true },
      { label: '方案③ 左+上', val: '√(6²+3²) = √45 ≈ 6.71' }
    ]);

    setSnapBadge(
      'rt3-snap-badge',
      isBest && t >= 0.96,
      isBest && t >= 0.96
        ? '🏆 最优展开达成！“最长边 4 单放，两短边 3+2 相加” ⇒ 最短路径 √(4²+5²) = √41 ≈ 6.40！'
        : isBest
        ? '📦 已选中最优展开方案（前+上），把“3D摊平进度”推到 100% 看折线瞬间拉直！'
        : `⚠️ 当前方案 √${sqVal} ≈ ${dist.toFixed(2)} 不是最短！点击“方案② 前+上”对比 √41！`
    );

    const box = document.getElementById('rt3-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.emerald}">🐜 长方体表面蚂蚁爬行秒杀口诀（化曲/折为直 + 勾股）：</strong><br>
      设三棱长 <code>a ≥ b ≥ c</code>（本题 <code>4 ≥ 3 ≥ 2</code>），三种展开路径平方分别为 <code>a²+(b+c)²</code>、<code>b²+(a+c)²</code>、<code>c²+(a+b)²</code>。<br>
      因为 <code>(b+c)²</code> 产生的交叉项 <code>2bc</code> 最小 ⇒ <strong>永远把最长边单放、两短边相加</strong>：<code>√(4²+(3+2)²) = √41</code>！`;
    }
  }

  function drawRt3Cyl(ctx, width, height, colors) {
    const Ccirc = 8.0, H = 3.0;
    const flatW = rt3State.cylHalf ? Ccirc / 2 : Ccirc; // 4 (half turn) or 8 (full turn)
    const t = rt3State.unfoldPct / 100;

    // Interpolate display width from compact cylinder diameter (2.6) to unfolded width (flatW)
    const curW = 2.6 + (flatW - 2.6) * t;
    const scale = Math.min((width - 80) / Math.max(flatW, 6.2), (height - 86) / 4.2, 42);
    const x0 = (width - curW * scale) / 2;
    const yBot = height * 0.76;
    const rectW = curW * scale;
    const rectH = H * scale;

    // Draw cylinder top/bottom ellipses fading out as t -> 1
    if (t < 0.95) {
      const ellH = 15 * (1 - t);
      ctx.save();
      ctx.strokeStyle = colors.muted;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(x0 + rectW / 2, yBot - rectH, rectW / 2, ellH, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x0 + rectW / 2, yBot, rectW / 2, ellH, 0, 0, Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    const A = { x: x0, y: yBot };
    const BR = { x: x0 + rectW, y: yBot };
    const B = { x: x0 + rectW, y: yBot - rectH };
    const TL = { x: x0, y: yBot - rectH };

    drawPolygonFill(ctx, [A, BR, B, TL], colors.blue, 0.14);
    drawPolygonStroke(ctx, [A, BR, B, TL], colors.fg, 2.3);

    // Curved helix at t=0 straightening into diagonal AB at t=1!
    ctx.save();
    ctx.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = A.x + (B.x - A.x) * u;
      const bow = Math.sin(u * Math.PI) * 20 * (1 - t);
      const sy = A.y + (B.y - A.y) * u + bow;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = colors.emerald;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();

    if (t >= 0.96) {
      drawRightAngleMark(ctx, BR, A, B, 11, colors.emerald);
    }

    const dist = Math.hypot(flatW, H);
    drawPoint(ctx, A.x, A.y, 'A(底部起点)', colors.blue, { ox: 6, oy: 18 });
    drawPoint(ctx, B.x, B.y, rt3State.cylHalf ? 'B(对面顶部)' : 'B\'(绕一整圈正上方)', colors.emerald, { ox: -16, oy: -16 });

    ctx.save();
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.fillStyle = colors.fg;
    ctx.textAlign = 'center';
    ctx.fillText(rt3State.cylHalf ? '展开宽 = 半周长 ½C = 4' : '展开宽 = 整周长 C = 8', x0 + rectW / 2, yBot + 22);
    ctx.fillStyle = colors.emerald;
    ctx.fillText(`AB = ${dist.toFixed(2)}`, (A.x + B.x) / 2 - 24, (A.y + B.y) / 2 - 10);
    ctx.fillStyle = colors.amber;
    ctx.fillText('高 h = 3', BR.x + 28, yBot - rectH / 2);
    ctx.restore();

    setInvariants('rt3-invariants', [
      { label: '展开矩形底宽', val: rt3State.cylHalf ? '½C = 4.00（半圈！）' : 'C = 8.00（整圈！）', highlight: true },
      { label: '圆柱高 h', val: '3.00' },
      { label: '最短爬行距离', val: rt3State.cylHalf ? '5.00 (经典 3-4-5!)' : `√73 ≈ ${dist.toFixed(2)}`, highlight: true }
    ]);

    setSnapBadge(
      'rt3-snap-badge',
      t >= 0.96,
      t >= 0.96
        ? rt3State.cylHalf
          ? '🧲 已摊平为 4×3 矩形！绕半圈展开宽是【半周长 4】，3-4-5 秒出最短距 5.00！'
          : '🧲 已摊平为 8×3 矩形！绕整圈回到正上方展开宽才是【整周长 8】，最短距 √73 ≈ 8.54！'
        : '🥫 拖动“3D摊平进度”至 100%，看圆柱螺旋线如何拉直成矩形对角线！'
    );

    const box = document.getElementById('rt3-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.coral}">⚠️ 圆柱蚂蚁爬行最大易错坑：看清“绕半圈”还是“绕一整圈”！</strong><br>
      • 爬到<strong>对面顶部 B</strong>（只绕半圈）⇒ 展开矩形宽只取<strong>半周长 <code>½C = 4</code></strong>，配合高 <code>3</code> 得 <code>AB = 5</code>！<br>
      • 绕侧面<strong>一整圈回到 A 正上方</strong> ⇒ 展开矩形宽才取<strong>整周长 <code>C = 8</code></strong>！`;
    }
  }

  function initRtStage3() {
    document.querySelectorAll('.rt3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        rt3State.mode = btn.getAttribute('data-rt3');
        document.querySelectorAll('.rt3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('rt3-pane-box')?.classList.toggle('hidden', rt3State.mode !== 'box');
        document.getElementById('rt3-pane-cyl')?.classList.toggle('hidden', rt3State.mode !== 'cyl');
        markRtMilestone('rt3_exp');
        drawRtStage3();
      });
    });

    document.querySelectorAll('.rt3-net-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        rt3State.boxNet = btn.getAttribute('data-net');
        document.querySelectorAll('.rt3-net-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markRtMilestone('rt3_exp');
        drawRtStage3();
      });
    });

    const unfEl = document.getElementById('rt3-unfold');
    const unfVal = document.getElementById('rt3-unfold-val');
    const syncUnf = () => {
      if (unfEl) unfEl.value = Math.round(rt3State.unfoldPct);
      if (unfVal) unfVal.textContent = rt3State.unfoldPct >= 96 ? '100% (2D 摊平!)' : rt3State.unfoldPct <= 4 ? '0% (3D 立体)' : `${Math.round(rt3State.unfoldPct)}%`;
    };
    unfEl?.addEventListener('input', () => {
      rt3State.unfoldPct = parseFloat(unfEl.value);
      syncUnf();
      markRtMilestone('rt3_exp');
      drawRtStage3();
    });
    document.getElementById('btn-rt3-unfold-play')?.addEventListener('click', () => {
      const target = rt3State.unfoldPct >= 96 ? 0 : 100;
      animateVal(() => rt3State.unfoldPct, (v) => (rt3State.unfoldPct = v), target, 760, () => {
        syncUnf();
        drawRtStage3();
      });
      markRtMilestone('rt3_exp');
    });

    document.getElementById('btn-rt3-cyl-half')?.addEventListener('click', () => {
      rt3State.cylHalf = true;
      drawRtStage3();
    });
    document.getElementById('btn-rt3-cyl-full')?.addEventListener('click', () => {
      rt3State.cylHalf = false;
      markRtMilestone('rt3_exp');
      drawRtStage3();
    });

    document.getElementById('btn-rt3-reset')?.addEventListener('click', () => {
      rt3State.boxNet = 'top';
      rt3State.cylHalf = true;
      rt3State.unfoldPct = 100;
      document.querySelectorAll('.rt3-net-btn').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-net') === 'top'));
      syncUnf();
      drawRtStage3();
    });
  }

  // =========================================================================
  // RT STAGE 4: 直角三角形与勾股破题诊所（5 道高频母题 · 3 级脚手架）
  // =========================================================================
  const rtClinicProblems = [
    {
      tag: '第 1 关 · 无图勾股双解避坑',
      title: '直角三角形已知两边 3 和 4：千万别只填 5！',
      stem: '（无图题）已知一个直角三角形的两条边长分别为 3 和 4，则第三条边的长度为？',
      l1: '关键条件：只说了“两条边长分别为 3 和 4”，并未指明 4 是直角边还是斜边！',
      l2: '联想模型：无图直角三角形必须按【4 当直角边 / 4 当斜边】两类讨论！',
      hintText: '① 若 4 为直角边 ⇒ 第三边为斜边 √(3²+4²) = 5；② 若 4 为斜边 ⇒ 第三边为直角边 √(4²-3²) = √7！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 150" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="36,126 140,126 36,48" fill="${c.blue}" fill-opacity="0.16" stroke="${c.blue}" stroke-width="2.4"/>
          <text x="80" y="142" font-size="12" fill="${c.blue}">4(直角边)</text>
          <text x="16" y="92" font-size="12" fill="${c.fg}">3</text>
          <text x="94" y="80" font-size="12" font-weight="700" fill="${c.blue}">c=5</text>
          ${h ? `<polygon points="205,126 274,126 205,48" fill="${c.coral}" fill-opacity="0.18" stroke="${c.coral}" stroke-width="2.4" stroke-dasharray="5 3"/>
                 <text x="218" y="142" font-size="12" font-weight="700" fill="${c.coral}">√7</text>
                 <text x="188" y="92" font-size="12" fill="${c.fg}">3</text>
                 <text x="246" y="80" font-size="12" font-weight="700" fill="${c.coral}">4(斜边!)</text>` : ''}
        </svg>`,
      options: ['仅 5', '仅 √7', '5 或 √7（分 4 为直角边与 4 为斜边两类讨论）', '5 或 7'],
      correct: 2,
      explain: '满分防坑！① 当 3、4 都是直角边时，斜边 = 5；② 当 4 是斜边时，另一直角边 = √(4²-3²) = √7！'
    },
    {
      tag: '第 2 关 · 斜边中线 + 等腰导角',
      title: '斜边中线秒变双等腰：1 秒口算 ∠BDC！',
      stem: '在 Rt△ABC 中，∠ACB = 90°，D 是斜边 AB 的中点。若 ∠A = 28°，求 ∠BDC 的度数！',
      l1: '关键条件：∠ACB = 90°，D 为斜边 AB 中点，∠A = 28°。',
      l2: '联想模型：斜边上的中线等于斜边的一半 ⇒ CD = AD = BD，出等腰 △ACD + 外角定理！',
      hintText: '∵ CD = AD ⇒ ∠ACD = ∠A = 28°；∠BDC 是 △ACD 的外角 ⇒ ∠BDC = 28° + 28° = 56°！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 155" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="54,126 286,126 118,38" fill="${c.emerald}" fill-opacity="0.12" stroke="${c.fg}" stroke-width="2.4"/>
          <line x1="118" y1="38" x2="170" y2="126" stroke="${c.emerald}" stroke-width="2.8"/>
          ${h ? `<text x="72" y="118" font-size="12" font-weight="700" fill="${c.emerald}">28°</text>
                 <text x="108" y="66" font-size="12" font-weight="700" fill="${c.emerald}">28°</text>
                 <text x="176" y="116" font-size="12" font-weight="700" fill="${c.coral}">外角=56°</text>` : ''}
          <text x="38" y="130" font-size="12" font-weight="600" fill="${c.fg}">A</text>
          <text x="292" y="130" font-size="12" font-weight="600" fill="${c.fg}">B</text>
          <text x="114" y="28" font-size="12" font-weight="600" fill="${c.fg}">C(90°)</text>
          <text x="166" y="144" font-size="12" font-weight="600" fill="${c.emerald}">D(中点)</text>
        </svg>`,
      options: ['28°', '56°（CD = AD 得 ∠ACD = 28°，外角 ∠BDC = 2×28° = 56°）', '62°', '112°'],
      correct: 1,
      explain: '斜边中线 CD = AD = ½AB ⇒ 等腰 △ACD 得 ∠ACD = ∠A = 28°，由三角形外角定理得 ∠BDC = 28° + 28° = 56°！'
    },
    {
      tag: '第 3 关 · 30° 直角三角形连环求高',
      title: '斜边为 10、含 30° 角的直角△：两步连用“对边等于一半”！',
      stem: '在 Rt△ABC 中，∠C = 90°，∠A = 30°，斜边 AB = 10，CD ⊥ AB 于点 D。求 BD 的长！',
      l1: '关键条件：∠C = 90°，∠A = 30°，AB = 10，CD ⊥ AB（在 Rt△BCD 中 ∠BCD 也是 30°！）。',
      l2: '联想模型：连续两次使用“30° 角所对直角边 = ½斜边”！',
      hintText: '第 1 次：在大 △ABC 中 BC = ½AB = 5；第 2 次：在 Rt△BCD 中 ∠BCD = 30° ⇒ BD = ½BC = 2.5！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 155" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="48,126 288,126 228,36" fill="${c.blue}" fill-opacity="0.12" stroke="${c.fg}" stroke-width="2.4"/>
          <line x1="228" y1="36" x2="228" y2="126" stroke="${c.coral}" stroke-width="2.4" stroke-dasharray="5 3"/>
          ${h ? `<text x="262" y="76" font-size="12" font-weight="700" fill="${c.blue}">BC=5</text>
                 <text x="234" y="64" font-size="12" font-weight="700" fill="${c.coral}">30°</text>
                 <text x="242" y="142" font-size="12" font-weight="700" fill="${c.emerald}">BD=2.5</text>` : ''}
          <text x="32" y="130" font-size="12" font-weight="600" fill="${c.fg}">A(30°)</text>
          <text x="294" y="130" font-size="12" font-weight="600" fill="${c.fg}">B</text>
          <text x="224" y="26" font-size="12" font-weight="600" fill="${c.fg}">C(90°)</text>
          <text x="220" y="142" font-size="12" font-weight="600" fill="${c.coral}">D</text>
        </svg>`,
      options: ['5', '2.5（先得 BC = ½AB = 5，再在 Rt△BCD 中 BD = ½BC = 2.5）', '5√3 / 2', '2'],
      correct: 1,
      explain: '连环“30° 砍半”！大直角△中 BC = ½×10 = 5；由同角余角得 ∠BCD = ∠A = 30°，小直角△中 BD = ½BC = 2.5！（结论：30° 直角△斜边高把斜边分成 1:3！）'
    },
    {
      tag: '第 4 关 · 长方体蚂蚁爬行最短路径',
      title: '长 4 宽 3 高 2 的盒子：哪种展开方式路程最短？',
      stem: '一只蚂蚁在长 4、宽 3、高 2 的长方体表面，从前左下角 A 爬到后右上角 B，最短爬行路径长是？',
      l1: '关键条件：长方体三条棱长分别为 4、3、2。',
      l2: '联想模型：立体表面最短路径口诀——“最长边单放，两短边相加”用勾股！',
      hintText: '最长边 4 单放，两短边 3 + 2 = 5 相加 ⇒ 最短距离 = √(4² + 5²) = √41！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 155" class="w-full max-w-[360px] mx-auto select-none">
          <rect x="88" y="88" width="128" height="48" fill="${c.blue}" fill-opacity="0.14" stroke="${c.fg}" stroke-width="2.2"/>
          <rect x="88" y="22" width="128" height="66" fill="${c.amber}" fill-opacity="0.16" stroke="${c.amber}" stroke-width="2.2"/>
          ${h ? `<line x1="88" y1="136" x2="216" y2="22" stroke="${c.emerald}" stroke-width="3"/>
                 <text x="148" y="150" font-size="12" font-weight="700" fill="${c.blue}">单放最长边 4</text>
                 <text x="224" y="84" font-size="12" font-weight="700" fill="${c.amber}">3+2=5</text>` : ''}
          <circle cx="88" cy="136" r="4.5" fill="${c.blue}"/><text x="72" y="140" font-size="12" font-weight="600" fill="${c.blue}">A</text>
          <circle cx="216" cy="22" r="4.5" fill="${c.emerald}"/><text x="224" y="26" font-size="12" font-weight="600" fill="${c.emerald}">B</text>
        </svg>`,
      options: ['√53', '√45', '√41（最长边 4 单放、两短边 3+2=5 相加 ⇒ √(4²+5²)）', '9'],
      correct: 2,
      explain: '记死口诀“最长边单放，两短边相加”！比较 √(4²+5²)=√41 < √(3²+6²)=√45 < √(2²+7²)=√53，最短必为 √41！'
    },
    {
      tag: '第 5 关 · 圆柱蚂蚁爬行“半周长”陷阱',
      title: '圆柱底面周长 8、高 3：爬到对面顶部别用整周长！',
      stem: '已知圆柱底面周长为 8 cm，高为 3 cm。蚂蚁从底面圆周上的点 A 沿侧面爬到对面顶部点 B，最短路径是多少？',
      l1: '关键条件：底面周长 C = 8，高 h = 3，目标点 B 在【对面】顶部（只绕半圈！）。',
      l2: '联想模型：展开圆柱侧面得矩形，爬到对面顶部只需取【半周长 ½C = 4】！',
      hintText: '展开直角△两直角边为半周长 4 与高 3 ⇒ 经典 3-4-5 直接出答案 5 cm！',
      svg: (h, c) => `
        <svg viewBox="0 0 340 155" class="w-full max-w-[360px] mx-auto select-none">
          <rect x="82" y="34" width="166" height="94" fill="${c.blue}" fill-opacity="0.14" stroke="${c.fg}" stroke-width="2.2"/>
          ${h ? `<line x1="82" y1="128" x2="248" y2="34" stroke="${c.emerald}" stroke-width="3"/>
                 <text x="128" y="146" font-size="12" font-weight="700" fill="${c.blue}">半周长 ½C = 4</text>
                 <text x="256" y="84" font-size="12" font-weight="700" fill="${c.amber}">高 h=3</text>` : ''}
          <circle cx="82" cy="128" r="4.5" fill="${c.blue}"/><text x="66" y="132" font-size="12" font-weight="600" fill="${c.blue}">A</text>
          <circle cx="248" cy="34" r="4.5" fill="${c.emerald}"/><text x="256" y="36" font-size="12" font-weight="600" fill="${c.emerald}">B</text>
        </svg>`,
      options: ['√73 cm', '5 cm（展开宽取半周长 4，高 3 ⇒ 3-4-5 得 5 cm）', '7 cm', '11 cm'],
      correct: 1,
      explain: '防坑成功！爬到“对面顶部”只绕侧面半圈，展开宽 = 8 ÷ 2 = 4 cm，高 = 3 cm，由勾股定理 √(4²+3²) = 5 cm！'
    }
  ];

  const rtClinicState = { idx: 0, hintLevel: {}, answers: {} };

  function renderRtClinic() {
    const mount = document.getElementById('rt-clinic-mount');
    const pillsEl = document.getElementById('rt-clinic-pills');
    const scoreEl = document.getElementById('rt-clinic-score');
    if (!mount) return;

    const colors = getThemeColors();
    const idx = rtClinicState.idx;
    const prob = rtClinicProblems[idx];
    const hLvl = rtClinicState.hintLevel[idx] || 0;
    const showAux = hLvl >= 3;
    const chosen = rtClinicState.answers[idx];
    const solved = chosen !== undefined;

    let okCount = 0;
    rtClinicProblems.forEach((p, i) => {
      if (rtClinicState.answers[i] === p.correct) okCount++;
    });
    if (scoreEl) scoreEl.textContent = `已通关 ${okCount} / ${rtClinicProblems.length}`;

    if (pillsEl) {
      pillsEl.innerHTML = rtClinicProblems
        .map((p, i) => {
          const a = rtClinicState.answers[i];
          const mark = a === undefined ? '' : a === p.correct ? ' ✓' : ' ✗';
          return `<button type="button" class="clinic-pill-btn ${i === idx ? 'is-active' : ''}" data-rtqidx="${i}">第 ${i + 1} 关${mark}</button>`;
        })
        .join('');
      pillsEl.querySelectorAll('[data-rtqidx]').forEach((b) =>
        b.addEventListener('click', () => {
          rtClinicState.idx = parseInt(b.getAttribute('data-rtqidx'), 10);
          renderRtClinic();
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
        return `<button type="button" class="clinic-option-btn" data-rtopt="${oi}" ${st}><span class="clinic-opt-badge">${letter}</span><span>${opt}</span></button>`;
      })
      .join('');

    mount.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold opacity-75">${prob.tag}</span>
          <div class="scaffold-bar" style="margin:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-rthlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-rthlvl="2">② 联想模型</button>
            <button type="button" id="btn-rt-clinic-hint" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-rthlvl="3">③ 画辅助线</button>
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
                 <div class="font-bold text-sm mb-1">${chosen === prob.correct ? '🎉 回答正确！直角三角形与勾股计算底座无比扎实！' : `💡 避坑复盘：正确答案是 ${['A', 'B', 'C', 'D'][prob.correct]}`}</div>
                 <p class="text-xs leading-relaxed opacity-95">${prob.explain}</p>
               </div>`
            : ''
        }
        <div class="flex items-center justify-between pt-2">
          <button type="button" id="btn-rt-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一关</button>
          <button type="button" id="btn-rt-clinic-next" class="action-chip" ${idx === rtClinicProblems.length - 1 ? 'disabled' : ''}>下一关 →</button>
        </div>
      </div>`;

    mount.querySelectorAll('[data-rthlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-rthlvl'), 10);
        rtClinicState.hintLevel[idx] = rtClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderRtClinic();
      });
    });

    mount.querySelectorAll('[data-rtopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-rtopt'), 10);
        rtClinicState.answers[idx] = oi;
        if (oi === prob.correct) markRtMilestone(`rt_q_${idx}`);
        renderRtClinic();
      });
    });

    document.getElementById('btn-rt-clinic-prev')?.addEventListener('click', () => {
      if (rtClinicState.idx > 0) {
        rtClinicState.idx--;
        renderRtClinic();
      }
    });

    document.getElementById('btn-rt-clinic-next')?.addEventListener('click', () => {
      if (rtClinicState.idx < rtClinicProblems.length - 1) {
        rtClinicState.idx++;
        renderRtClinic();
      }
    });
  }

  // =========================================================================
  // Mount 3 Interactive Van Hiele Proof Scaffolds for Topic 06
  // =========================================================================
  function initRtProofScaffolds() {
    if (!window.mountGeometryProofScaffold) return;

    window.mountGeometryProofScaffold('rt1-proof-scaffold', {
      level1: '已知大正方形边长为 a + b，内含 4 个直角边为 a、b，斜边为 c 的全等直角三角形。',
      level2: '利用“等面积法”：用两种方式计算大正方形面积，列出等式消掉 2ab！',
      level3: '左边按边长平方算：(a + b)²；右边按“4个三角形 + 中间小正方形 c²”拆分算！',
      steps: [
        { prefix: '大正方形总面积一方面等于 (a + b)² = a² + b² +', choices: ['ab', '2ab', '4ab'], correct: 1, suffix: '；', feedback: '完全平方公式展开！' },
        { prefix: '另一方面等于 4 个直角△面积（4 × ½ab = 2ab）加上中间小正方形面积', choices: ['c', 'c²', '2c²'], correct: 1, suffix: '；', feedback: '四边相等且内角 90° ⇒ 面积 c²！' },
        { prefix: '两式相等并同时减去 2ab，立刻证毕：a² + b² =', choices: ['c²', '2c', '(a-b)²'], correct: 0, suffix: '！', feedback: '代数展开与上方 0%→100% 平移重排完美呼应！' }
      ]
    });

    window.mountGeometryProofScaffold('rt2-proof-scaffold', {
      level1: '在 Rt△ABC 中，∠C = 90°，∠A = 30°，求证 BC = ½AB。',
      level2: '口诀：“证线段倍半，常用倍长法或翻折法”！延长 BC 至 D 使 CD = BC，造等边三角形！',
      level3: '辅助线：延长 BC 至 D 使 CD = BC，连接 AD（即上方动画将 △ABC 沿 AC 轴对称翻折）。',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          rt2State.mode = 'deg30';
          rt2State.angA = 30;
          rt2State.flipPct = 100;
          document.querySelectorAll('.rt2-mode-btn').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-rt2') === 'deg30'));
          document.getElementById('rt2-pane-median')?.classList.add('hidden');
          document.getElementById('rt2-pane-deg30')?.classList.remove('hidden');
          drawRtStage2();
        }
      },
      steps: [
        { prefix: '∵ AC ⊥ BD 且 BC = CD，∴ AC 是 BD 的垂直平分线 ⇒ AB =', choices: ['AD', 'BC', 'AC'], correct: 0, suffix: '；', feedback: '中垂线性质或 SAS 全等！' },
        { prefix: '又 ∵ ∠B = 90° - 30° = 60°，有一个角是 60° 的等腰三角形 △ABD 是', choices: ['直角三角形', '等边三角形', '钝角三角形'], correct: 1, suffix: '；', feedback: '等边三角形判定！' },
        { prefix: '∴ BD = AB，又 BC = ½BD，∴ BC =', choices: ['½AB', '√3 AB', 'AB'], correct: 0, suffix: '！', feedback: '30° 黄金性质证毕！' }
      ]
    });

    window.mountGeometryProofScaffold('rt3-proof-scaffold', {
      level1: '长方体三棱长 a = 4, b = 3, c = 2，蚂蚁沿表面从 A 爬到对角顶点 B，证明为何“最长边单放”最短。',
      level2: '将相邻两个面展开成平面矩形，由“两点之间线段最短”知路径长 = 展开矩形对角线！',
      level3: '比较三种展开的对角线平方：a²+(b+c)²、b²+(a+c)²、c²+(a+b)²，它们都有公共项 a²+b²+c²！',
      steps: [
        { prefix: '展开平方后，三式都等于 (a² + b² + c²) 分别加上 2bc、2ac 和', choices: ['2ab', 'ab', 'a+b'], correct: 0, suffix: '；', feedback: '公共项相同，只需比交叉项！' },
        { prefix: '因为 a > b > c，三个乘积中最小的一定是两短边之积', choices: ['2ab', '2ac', '2bc'], correct: 2, suffix: '；', feedback: '把最长边 a 单放，两短边 b+c 相加交叉项最小！' },
        { prefix: '因此本题最短路径 = √(4² + (3+2)²) =', choices: ['√53', '√45', '√41'], correct: 2, suffix: '！', feedback: '以后遇到任意长方体蚂蚁题 3 秒秒杀！' }
      ]
    });
  }

  // =========================================================================
  // RT Stage Tabs & Lifecycle
  // =========================================================================
  function initRtNavigation() {
    function switchRtStage(id) {
      document.querySelectorAll('.rt-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-rt-stage') === id);
      });
      document.querySelectorAll('.rt-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'rt-stage-1') {
        markRtMilestone('rt_s1');
        requestAnimationFrame(drawRtStage1);
      } else if (id === 'rt-stage-2') {
        markRtMilestone('rt_s2');
        requestAnimationFrame(drawRtStage2);
      } else if (id === 'rt-stage-3') {
        markRtMilestone('rt_s3');
        requestAnimationFrame(drawRtStage3);
      } else if (id === 'rt-stage-4') {
        markRtMilestone('rt_s4');
      }
    }

    document.querySelectorAll('.rt-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchRtStage(t.getAttribute('data-rt-stage')));
    });

    document.querySelectorAll('[data-goto-rt-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchRtStage(btn.getAttribute('data-goto-rt-stage'));
        document.getElementById('rt-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawRtAll() {
    updateRtProgress();
    drawRtStage1();
    drawRtStage2();
    drawRtStage3();
    renderRtClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initRtNavigation();
    initRtStage1();
    initRtStage2();
    initRtStage3();
    renderRtClinic();
    initRtProofScaffolds();

    const defaultTopic = document.documentElement.getAttribute('data-active-topic') || 'rt';
    if (window.switchGeometryTopic) {
      window.switchGeometryTopic(defaultTopic);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawRtAll));
      ['canvas-rt1', 'canvas-rt2', 'canvas-rt3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawRtAll);
    }

    window.addEventListener('themechange', redrawRtAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawRtAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
