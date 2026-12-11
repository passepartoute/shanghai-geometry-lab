/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题二：九年级上册 第28章《相似三角形》—— 从比例直觉到中考四大相似模型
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
      ctx.font = '600 13px system-ui, -apple-system, sans-serif';
      ctx.textAlign = opts.align || 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = opts.labelColor || color;
      ctx.fillText(label, x + ox, y + oy);
    }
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

  function drawPolygonFill(ctx, pts, color, alpha = 0.15) {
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

  function drawRightAngleMark(ctx, vertex, dir1Pt, dir2Pt, size, color) {
    const d1x = dir1Pt.x - vertex.x;
    const d1y = dir1Pt.y - vertex.y;
    const l1 = Math.hypot(d1x, d1y) || 1;
    const u1x = (d1x / l1) * size;
    const u1y = (d1y / l1) * size;

    const d2x = dir2Pt.x - vertex.x;
    const d2y = dir2Pt.y - vertex.y;
    const l2 = Math.hypot(d2x, d2y) || 1;
    const u2x = (d2x / l2) * size;
    const u2y = (d2y / l2) * size;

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
      const lx = vertex.x + Math.cos(midA) * (radius + 14);
      const ly = vertex.y + Math.sin(midA) * (radius + 14);
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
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

  // =========================================================================
  // Progress Tracking for Topic 02 (9 milestones)
  // =========================================================================
  const simMilestones = new Set(['sim_s1']);
  const SIM_TOTAL = 9;

  function markSimMilestone(id) {
    if (!simMilestones.has(id)) {
      simMilestones.add(id);
      updateSimProgress();
    }
  }

  function updateSimProgress() {
    const activeTopic = document.documentElement.getAttribute('data-active-topic') || 'similarity';
    if (activeTopic !== 'similarity') return;
    const count = Math.min(simMilestones.size, SIM_TOTAL);
    const pct = Math.round((count / SIM_TOTAL) * 100);
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${SIM_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // Global Topic Switcher (Topic 01 全等 <-> Topic 02 相似)
  // =========================================================================
  function switchTopic(topic) {
    if (window.switchGeometryTopic) {
      window.switchGeometryTopic(topic);
      return;
    }
    document.documentElement.setAttribute('data-active-topic', topic);
    document.querySelectorAll('[data-topic-switch]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-topic-switch') === topic;
      if (btn.classList.contains('topic-pill-btn') || btn.classList.contains('stage-tab')) {
        btn.classList.toggle('is-active', isMatch);
      }
    });

    const paneCong = document.getElementById('topic-pane-congruence');
    const paneSim = document.getElementById('topic-pane-similarity');
    const paneCir = document.getElementById('topic-pane-circle');
    paneCir?.classList.add('hidden');
    const eyebrowEl = document.getElementById('page-eyebrow');
    const titleEl = document.getElementById('page-main-title');
    const subEl = document.getElementById('page-main-subtitle');
    const locEl = document.getElementById('roadmap-current-loc');

    document.querySelectorAll('[data-roadmap-grade]').forEach((col) => {
      const g = col.getAttribute('data-roadmap-grade');
      col.classList.toggle('is-current', (topic === 'congruence' && g === '7') || (topic === 'similarity' && g === '9'));
    });

    if (topic === 'similarity') {
      paneCong?.classList.add('hidden');
      paneSim?.classList.remove('hidden');
      if (eyebrowEl) eyebrowEl.textContent = '对标 2024—2026 最新沪教版（五四学制）初中数学 · 九上中考核心专题 02';
      if (titleEl) titleEl.textContent = '相似三角形：从“比例直觉”到“中考四大相似破题模型”';
      if (subEl) {
        subEl.innerHTML =
          '相似三角形是<strong>上海中考几何与二次函数压轴题（23/24/25题）的绝对核心</strong>。本实验室把易错的“上比全 vs 上比下”、面积比 <code>k²</code> 铺砖、正反 A 字翻转、母子乘积式、无平行作平行与一线三等角动点极值全部拆成可拖拽实验。';
      }
      if (locEl) locEl.textContent = '当前坐标：九上第 28 章《相似三角形》（中考核心板块）';
      updateSimProgress();
      requestAnimationFrame(redrawSimilarityAll);
    } else if (topic === 'congruence') {
      paneSim?.classList.add('hidden');
      paneCong?.classList.remove('hidden');
      if (eyebrowEl) eyebrowEl.textContent = '对标 2024—2026 最新沪教版（五四学制）初中数学 · 七下分水岭核心专题 01';
      if (titleEl) titleEl.textContent = '全等三角形：从“判定真相”到“四大破题辅助线”';
      if (subEl) {
        subEl.innerHTML =
          '新沪教版将《命题与证明》《等腰三角形》大幅前置至<strong>七年级下学期</strong>。本实验室用可拖拽的动态几何画布，把抽象的全等判定和“神来之笔”的辅助线拆成看得见、摸得着的旋转与翻折运动。';
      }
      if (locEl) locEl.textContent = '当前坐标：七下第 17 章《三角形》（全等分水岭）';
      window.dispatchEvent(new Event('themechange'));
    }
  }

  // =========================================================================
  // SIM STAGE 1: 比例直觉实验室（A/8字变形 · 面积比 k² 铺砖 · 黄金分割）
  // =========================================================================
  const sim1State = {
    mode: 'a8', // 'a8' | 'area' | 'golden'
    t: 0.42, // -0.72 .. +0.88 (draggable on canvas!)
    draggingDE: false,
    lastAy: 118,
    lastBy: 282,
    tileN: 3, // 2, 3, 4
    showTiles: true,
    showLines: false,
    goldenX: 6.18, // AP out of AB=10
    draggingGolden: false,
    goldenBar: { x0: 50, x1: 300, y: 105 }
  };

  function drawSimStage1() {
    const canvas = document.getElementById('canvas-sim1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (sim1State.mode === 'a8') drawSim1A8(ctx, width, height, colors);
    else if (sim1State.mode === 'area') drawSim1Area(ctx, width, height, colors);
    else drawSim1Golden(ctx, width, height, colors);
  }

  function drawSim1A8(ctx, width, height, colors) {
    const cx = width * 0.48;
    const A = { x: cx - 10, y: 122 };
    const B = { x: cx - Math.min(130, width * 0.34), y: height - 42 };
    const C = { x: cx + Math.min(148, width * 0.37), y: height - 42 };
    sim1State.lastAy = A.y;
    sim1State.lastBy = B.y;

    let t = sim1State.t;
    if (Math.abs(t) < 0.14) t = t >= 0 ? 0.14 : -0.14;

    const lerp = (P, Q, s) => ({ x: P.x + (Q.x - P.x) * s, y: P.y + (Q.y - P.y) * s });
    const D = lerp(A, B, t);
    const E = lerp(A, C, t);

    // Extended guidelines through AB and AC into upper region for 8-model
    const topB = lerp(A, B, -0.78);
    const topC = lerp(A, C, -0.78);
    drawSegment(ctx, topB, B, colors.border, 1.4, [4, 4]);
    drawSegment(ctx, topC, C, colors.border, 1.4, [4, 4]);

    // Extended parallel line l through DE
    drawSegment(ctx, { x: 18, y: D.y }, { x: width - 18, y: E.y }, colors.amber, 1.4, [4, 4]);

    // Base △ABC
    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.1);
    drawSegment(ctx, A, B, colors.fg, 2.4);
    drawSegment(ctx, A, C, colors.fg, 2.4);
    drawSegment(ctx, B, C, colors.blue, 3);

    // Cut △ADE
    const is8 = t < 0;
    const cutColor = is8 ? colors.coral : colors.amber;
    drawPolygonFill(ctx, [A, D, E], cutColor, 0.2);
    drawSegment(ctx, A, D, cutColor, 2.8);
    drawSegment(ctx, A, E, cutColor, 2.8);
    drawSegment(ctx, D, E, cutColor, 3.2);

    // Parallel arrows on DE and BC
    const drawMidArrow = (p1, p2, col) => {
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const dir = p2.x >= p1.x ? 1 : -1;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx - 4 * dir, my - 4);
      ctx.lineTo(mx + 2 * dir, my);
      ctx.lineTo(mx - 4 * dir, my + 4);
      ctx.stroke();
      ctx.restore();
    };
    drawMidArrow(B, C, colors.blue);
    drawMidArrow(D, E, cutColor);

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: is8 ? 18 : -15, ox: is8 ? 16 : 0 });
    drawPoint(ctx, B.x, B.y, 'B', colors.blue, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C', colors.blue, { oy: 18 });
    drawPoint(ctx, D.x, D.y, 'D', cutColor, { ox: -16, oy: 0 });
    drawPoint(ctx, E.x, E.y, 'E (👆上下拖我)', cutColor, { draggable: true, ox: 46, oy: 0 });

    const absT = Math.abs(t);
    const ad = (absT * 10).toFixed(1);
    const db = ((is8 ? 1 + absT : 1 - absT) * 10).toFixed(1);
    const insightEl = document.getElementById('sim1-insight-box');
    if (insightEl) {
      if (!is8) {
        const wrongRatio = (absT / Math.max(0.05, 1 - absT)).toFixed(2);
        insightEl.innerHTML = `<strong style="color:${colors.amber}">【正 A 字型 · DE ∥ BC】</strong>把平行线上下拖动试试！当前 <code>AD = ${ad}</code>，下半截 <code>DB = ${db}</code>，全长 <code>AB = 10.0</code>。<br>
        ⚠️ <strong>上海高频丢分警报</strong>：只比左右腰截段时，<code>AD : DB = AE : EC</code>（上比下）成立；但<strong>只要横底边 DE 进场</strong>，必须是<strong>“上 : 全”</strong>：<code>DE : BC = AD : AB = ${absT.toFixed(2)}</code>（若错写成上比下 <code>AD : DB = ${wrongRatio}</code> 就全盘算错啦）！继续<strong>往上拖过顶点 A</strong> 看看会变成什么！`;
      } else {
        insightEl.innerHTML = `<strong style="color:${colors.coral}">【8 字沙漏型 · 越过顶点 A 无缝变形！】</strong>原来<strong>“8 字型”就是平行线滑到顶点 A 另一侧的“A 字型”</strong>！因为 <code>DE ∥ BC</code>，内错角 <code>∠ADE = ∠B</code>、<code>∠AED = ∠C</code>，所以 <code>△ADE ∽ △ABC (AA)</code>！此时上下两个沙漏直接对应成比例：<code>DE : BC = AD : AB = AE : AC = ${absT.toFixed(2)}</code>！`;
      }
    }
  }

  function drawSim1Area(ctx, width, height, colors) {
    const N = sim1State.tileN;
    const cx = width * 0.5;
    const A = { x: cx, y: 34 };
    const B = { x: cx - Math.min(142, width * 0.38), y: height - 42 };
    const C = { x: cx + Math.min(142, width * 0.38), y: height - 42 };

    // Grid point P(r, j) for r=0..N, j=0..r
    const P = (r, j) => ({
      x: A.x + (r / N) * (B.x - A.x) + (j / N) * (C.x - B.x),
      y: A.y + (r / N) * (B.y - A.y) + (j / N) * (C.y - B.y)
    });

    // Top unit triangle (row 0) vs Trapezoid (rows 1..N-1)
    const D = P(1, 0);
    const E = P(1, 1);

    drawPolygonFill(ctx, [A, D, E], colors.blue, 0.24);
    drawPolygonFill(ctx, [D, B, C, E], colors.amber, 0.16);

    if (sim1State.showTiles) {
      let tileNum = 1;
      ctx.save();
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < N; r++) {
        for (let j = 0; j <= r; j++) {
          // Upward unit triangle
          const p1 = P(r, j);
          const p2 = P(r + 1, j);
          const p3 = P(r + 1, j + 1);
          drawSegment(ctx, p1, p2, colors.border, 1.3);
          drawSegment(ctx, p2, p3, colors.border, 1.3);
          drawSegment(ctx, p3, p1, colors.border, 1.3);
          const cent = { x: (p1.x + p2.x + p3.x) / 3, y: (p1.y + p2.y + p3.y) / 3 + 2 };
          ctx.fillStyle = r === 0 ? colors.blue : colors.amber;
          ctx.fillText(`${tileNum++}`, cent.x, cent.y);

          // Downward unit triangle if j < r
          if (j < r) {
            const q1 = P(r, j);
            const q2 = P(r + 1, j + 1);
            const q3 = P(r, j + 1);
            const cent2 = { x: (q1.x + q2.x + q3.x) / 3, y: (q1.y + q2.y + q3.y) / 3 - 2 };
            ctx.fillStyle = colors.amber;
            ctx.fillText(`${tileNum++}`, cent2.x, cent2.y);
          }
        }
      }
      ctx.restore();
    }

    // Outer borders and parallel cut DE
    drawSegment(ctx, A, B, colors.fg, 2.5);
    drawSegment(ctx, A, C, colors.fg, 2.5);
    drawSegment(ctx, B, C, colors.fg, 2.8);
    drawSegment(ctx, D, E, colors.blue, 3);

    if (sim1State.showLines) {
      // Draw altitude AH and median AM to show 1D linear ratios = 1 : N
      const H = { x: A.x, y: B.y };
      const Hsmall = { x: A.x, y: D.y };
      drawSegment(ctx, A, H, colors.emerald, 2.2, [5, 3]);
      drawRightAngleMark(ctx, H, A, C, 9, colors.emerald);
      drawRightAngleMark(ctx, Hsmall, A, E, 7, colors.emerald);
      drawPoint(ctx, Hsmall.x, Hsmall.y, `高 1份`, colors.emerald, { ox: 26, oy: -8, radius: 4 });
      drawPoint(ctx, H.x, H.y, `总高 ${N}份`, colors.emerald, { oy: 17, radius: 4 });
    }

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: -14 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { oy: 18 });
    drawPoint(ctx, D.x, D.y, `D (1:${N - 1})`, colors.blue, { ox: -34, oy: 0 });
    drawPoint(ctx, E.x, E.y, 'E', colors.blue, { ox: 16, oy: 0 });

    const totalTiles = N * N;
    const trapTiles = totalTiles - 1;
    const insightEl = document.getElementById('sim1-insight-box');
    if (insightEl) {
      insightEl.innerHTML = `<strong style="color:${colors.emerald}">🧩 数瓷砖秒懂“面积比 = 相似比的平方 k²”！</strong>当前 <code>AD : AB = 1 : ${N}</code>（注意：<code>AD : DB = 1 : ${N - 1}</code>）：<br>
      • <strong>一维长度（对应高、中线、角平分线、周长）</strong>：只放大 1 次，比值都是 <strong><code>1 : ${N}</code></strong>；<br>
      • <strong>二维面积（底 × 高同时放大 ${N} 倍）</strong>：小 <code>△ADE</code> 占 <strong style="color:${colors.blue}">1 块砖</strong>，大 <code>△ABC</code> 共铺满 <strong><code>${N}² = ${totalTiles} 块砖</code></strong>（面积比 <code>1 : ${totalTiles}</code>），而<strong>下方梯形 DBCE 占 <span style="color:${colors.amber}">${totalTiles} - 1 = ${trapTiles} 块砖</span>（上下分块比 <code>1 : ${trapTiles}</code>）</strong>！`;
    }
  }

  function drawSim1Golden(ctx, width, height, colors) {
    const pad = Math.max(42, width * 0.11);
    const x0 = pad;
    const x1 = width - pad;
    const ySeg = 74;
    sim1State.goldenBar = { x0, x1, y: ySeg };

    const L = x1 - x0;
    const ap = sim1State.goldenX; // out of 10
    const pb = 10 - ap;
    const px = x0 + (ap / 10) * L;

    // Segment AB
    drawSegment(ctx, { x: x0, y: ySeg }, { x: px, y: ySeg }, colors.blue, 4.5);
    drawSegment(ctx, { x: px, y: ySeg }, { x: x1, y: ySeg }, colors.amber, 4.5);

    drawPoint(ctx, x0, ySeg, 'A(0)', colors.fg, { oy: -18 });
    drawPoint(ctx, x1, ySeg, 'B(10)', colors.fg, { oy: -18 });
    drawPoint(ctx, px, ySeg, `P(${ap.toFixed(2)}) 👆拖我`, colors.coral, {
      draggable: true,
      radius: 6.5,
      oy: -20
    });

    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.blue;
    ctx.fillText(`AP = ${ap.toFixed(2)}`, (x0 + px) / 2, ySeg + 20);
    ctx.fillStyle = colors.amber;
    ctx.fillText(`PB = ${pb.toFixed(2)}`, (px + x1) / 2, ySeg + 20);
    ctx.restore();

    // Determine longer segment vs shorter segment (handles BOTH right 6.18 and left 3.82 golden points!)
    const isRightGolden = ap >= 5;
    const longer = isRightGolden ? ap : pb;
    const shorter = isRightGolden ? pb : ap;
    const longerSq = longer * longer; // target = 10 * shorter
    const prod = 10 * shorter;
    const isMatched = Math.abs(longerSq - prod) < 1.3;

    // Visual comparison bars for Longer² vs AB × Shorter
    const barMaxW = Math.min(240, width * 0.44);
    const barY1 = 152;
    const barY2 = 216;
    const labelX = pad;

    const drawCompareBar = (y, title, val, col) => {
      const w = Math.max(8, (val / 100) * barMaxW);
      ctx.save();
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = colors.fg;
      ctx.fillText(title, labelX, y - 8);

      ctx.fillStyle = colors.border;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(labelX, y, barMaxW, 22);

      ctx.globalAlpha = 0.85;
      ctx.fillStyle = isMatched ? colors.emerald : col;
      ctx.fillRect(labelX, y, w, 22);

      ctx.globalAlpha = 1;
      ctx.fillStyle = isMatched ? colors.emerald : colors.fg;
      ctx.fillText(val.toFixed(2), labelX + w + 8, y + 15);
      ctx.restore();
    };

    const longName = isRightGolden ? 'AP' : 'PB';
    const shortName = isRightGolden ? 'PB' : 'AP';
    drawCompareBar(barY1, `较长段² (${longName}² = ${longer.toFixed(2)}²)`, longerSq, colors.blue);
    drawCompareBar(barY2, `全长 × 较短段 (AB·${shortName} = 10 × ${shorter.toFixed(2)})`, prod, colors.amber);

    if (isMatched) {
      ctx.save();
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillStyle = colors.emerald;
      ctx.fillText('✨ 完美相等！较长段 : 全长 = (√5 - 1)/2 ≈ 0.618（黄金分割点！）', labelX, 286);
      ctx.restore();
    } else {
      ctx.save();
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = colors.muted;
      ctx.fillText('👆 左右拖动点 P，让上下两条能量槽长度完全相等！', labelX, 286);
      ctx.restore();
    }

    const insightEl = document.getElementById('sim1-insight-box');
    if (insightEl) {
      insightEl.innerHTML = `<strong style="color:${isMatched ? colors.emerald : colors.primary}">🌟 黄金分割核心定义（九上 28.1）</strong>：把一条线段分成两部分，使<strong>“较长段² = 全长 × 较短段”</strong>（即 <code>较长段 / 全长 = 较短段 / 较长段 = (√5 - 1)/2 ≈ 0.618</code>）。<br>
      ⚠️ <strong>上海选择填空必考坑</strong>：一条线段 AB 有<strong>两个</strong>黄金分割点！分别在靠右的 <code>6.18</code> 处（AP 较长）和靠左对称的 <code>3.82</code> 处（PB 较长）——点上方两个快捷按钮亲自验证！`;
    }
  }

  function initSimStage1() {
    document.querySelectorAll('.sim1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sim1State.mode = btn.getAttribute('data-sim1mode');
        document.querySelectorAll('.sim1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.querySelectorAll('.sim1-pane').forEach((p) => {
          p.classList.toggle('hidden', p.id !== `sim1-pane-${sim1State.mode}`);
        });
        markSimMilestone('sim1_exp');
        drawSimStage1();
      });
    });

    const tSlider = document.getElementById('sim1-t');
    const tVal = document.getElementById('sim1-t-val');
    const syncTSlider = () => {
      if (tSlider) tSlider.value = sim1State.t;
      if (tVal) {
        tVal.textContent =
          sim1State.t >= 0
            ? `正A (k=${sim1State.t.toFixed(2)})`
            : `8字 (k=${Math.abs(sim1State.t).toFixed(2)})`;
      }
    };

    tSlider?.addEventListener('input', () => {
      let v = parseFloat(tSlider.value);
      if (Math.abs(v) < 0.14) v = v >= 0 ? 0.14 : -0.14;
      sim1State.t = v;
      syncTSlider();
      markSimMilestone('sim1_exp');
      drawSimStage1();
    });

    document.getElementById('btn-sim1-a')?.addEventListener('click', () => {
      animateVal(() => sim1State.t, (v) => (sim1State.t = v), 0.4, 480, () => {
        syncTSlider();
        drawSimStage1();
      });
    });

    document.getElementById('btn-sim1-8')?.addEventListener('click', () => {
      animateVal(() => sim1State.t, (v) => (sim1State.t = v), -0.55, 580, () => {
        syncTSlider();
        drawSimStage1();
      });
      markSimMilestone('sim1_exp');
    });

    // Area tiles controls
    document.querySelectorAll('.sim1-tile-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sim1State.tileN = parseInt(btn.getAttribute('data-n'), 10);
        document.querySelectorAll('.sim1-tile-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markSimMilestone('sim1_exp');
        drawSimStage1();
      });
    });

    const btnTiles = document.getElementById('btn-sim1-tiles');
    btnTiles?.addEventListener('click', () => {
      sim1State.showTiles = !sim1State.showTiles;
      btnTiles.classList.toggle('is-active', sim1State.showTiles);
      drawSimStage1();
    });

    const btnLines = document.getElementById('btn-sim1-lines');
    btnLines?.addEventListener('click', () => {
      sim1State.showLines = !sim1State.showLines;
      btnLines.classList.toggle('is-active', sim1State.showLines);
      drawSimStage1();
    });

    // Golden ratio controls
    const gSlider = document.getElementById('sim1-golden-x');
    const gVal = document.getElementById('sim1-golden-val');
    const syncGolden = () => {
      if (gSlider) gSlider.value = sim1State.goldenX;
      if (gVal) gVal.textContent = `AP = ${sim1State.goldenX.toFixed(2)}`;
    };

    gSlider?.addEventListener('input', () => {
      sim1State.goldenX = parseFloat(gSlider.value);
      syncGolden();
      markSimMilestone('sim1_exp');
      drawSimStage1();
    });

    document.getElementById('btn-sim1-snap-golden')?.addEventListener('click', () => {
      animateVal(() => sim1State.goldenX, (v) => (sim1State.goldenX = v), 5 * (Math.sqrt(5) - 1), 450, () => {
        syncGolden();
        drawSimStage1();
      });
      markSimMilestone('sim1_exp');
    });

    document.getElementById('btn-sim1-snap-left')?.addEventListener('click', () => {
      animateVal(() => sim1State.goldenX, (v) => (sim1State.goldenX = v), 10 - 5 * (Math.sqrt(5) - 1), 450, () => {
        syncGolden();
        drawSimStage1();
      });
      markSimMilestone('sim1_exp');
    });

    // Direct canvas dragging for Stage 1 (DE line in A/8 mode & P in Golden mode)
    const canvas = document.getElementById('canvas-sim1');
    if (canvas) {
      const getPos = (e) => {
        const r = canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };

      canvas.addEventListener('pointerdown', (e) => {
        const pos = getPos(e);
        if (sim1State.mode === 'a8') {
          const lineY = sim1State.lastAy + sim1State.t * (sim1State.lastBy - sim1State.lastAy);
          if (Math.abs(pos.y - lineY) <= 26) {
            sim1State.draggingDE = true;
            canvas.setPointerCapture(e.pointerId);
            e.preventDefault();
          }
        } else if (sim1State.mode === 'golden') {
          const { x0, x1, y } = sim1State.goldenBar;
          const px = x0 + (sim1State.goldenX / 10) * (x1 - x0);
          if (Math.hypot(pos.x - px, pos.y - y) <= 30) {
            sim1State.draggingGolden = true;
            canvas.setPointerCapture(e.pointerId);
            e.preventDefault();
          }
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        const pos = getPos(e);
        if (sim1State.draggingDE) {
          let t = (pos.y - sim1State.lastAy) / (sim1State.lastBy - sim1State.lastAy || 1);
          t = Math.max(-0.72, Math.min(0.88, t));
          if (Math.abs(t) < 0.14) t = t >= 0 ? 0.14 : -0.14;
          sim1State.t = t;
          syncTSlider();
          markSimMilestone('sim1_exp');
          drawSimStage1();
        } else if (sim1State.draggingGolden) {
          const { x0, x1 } = sim1State.goldenBar;
          let gx = ((pos.x - x0) / (x1 - x0 || 1)) * 10;
          gx = Math.max(1.5, Math.min(8.5, gx));
          sim1State.goldenX = gx;
          syncGolden();
          markSimMilestone('sim1_exp');
          drawSimStage1();
        }
      });

      const stop = () => {
        sim1State.draggingDE = false;
        sim1State.draggingGolden = false;
      };
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // SIM STAGE 2: 三大共角与辅助线破题实验室（正反A · 母子乘积式 · 过分点作平行）
  // =========================================================================
  const sim2State = {
    model: 'antipara', // 'antipara' | 'mother' | 'auxpara'
    flipPct: 100, // 0 = 正A (DE∥BC), 100 = 反A (∠ADE = ∠C)
    motherSub: 'general', // 'general' | 'right'
    motherAB: 6.0, // BC = 9.0 -> BD = AB² / 9
    motherExplode: 0,
    projBD: 3.6, // BC = 10 -> BD = 3.6, CD = 6.4, AD = 4.8
    projPair: 'left', // 'left' | 'right' | 'altitude'
    auxWay: 'fromD', // 'none' | 'fromD' | 'fromE'
    auxMN: [1, 1], // BD : DC
    auxPQ: [1, 2] // AE : EC
  };

  function updateSimStage2Notes() {
    const noteEl = document.getElementById('sim2-note-box');
    const proofEl = document.getElementById('sim2-proof-box');
    if (!noteEl || !proofEl) return;

    if (sim2State.model === 'antipara') {
      const isAnti = sim2State.flipPct >= 50;
      noteEl.innerHTML = isAnti
        ? `<div class="font-semibold mb-1">🧠 破题心法：【反 A 字型】不平行也能相似，比例千万别写反！</div>
           <p class="text-xs leading-relaxed opacity-90">
             看画布：把小三角形翻折后，<code>D′E′</code> <strong>不再平行于 BC</strong>，而是斜着满足 <code>∠AD′E′ = ∠C</code>（加上公共角 <code>∠A = ∠A</code>）。<br>
             📌 <strong>零失误写比例绝招</strong>：先把对应角顶点严格对齐写成 <strong><code>△AD′E′ ∽ △ACB</code></strong>，再按字母位置读比例：<code>AD′ / AC = AE′ / AB</code>（左比右 = 右比左），交叉相乘即得高频乘积式 <strong><code>AD′ · AB = AE′ · AC</code></strong>！
           </p>`
        : `<div class="font-semibold mb-1">🧠 对比基准：【正 A 字型】平行同侧对应（DE ∥ BC）</div>
           <p class="text-xs leading-relaxed opacity-90">
             翻转前 <code>DE ∥ BC</code>，同位角 <code>∠ADE = ∠B</code>，顶点顺序对齐是 <strong><code>△ADE ∽ △ABC</code></strong>，因此左腰比左腰 = 右腰比右腰（<code>AD / AB = AE / AC</code>）。点击上方按钮播放翻转动画，看蓝点如何跳到右腰上变成反 A 字！
           </p>`;
      proofEl.innerHTML = `
        <div class="font-semibold mb-1">✍️ 沪教版标准证明书写（反 A 字型证乘积式）：</div>
        <div class="text-xs font-mono leading-relaxed space-y-0.5">
          <div>证明：在 △AD′E′ 和 △ACB 中，∵ ∠A = ∠A（公共角），∠AD′E′ = ∠C（已知），</div>
          <div>∴ <strong>△AD′E′ ∽ △ACB</strong>（两角对应相等，两三角形相似）。</div>
          <div>∴ AD′ / AC = AE′ / AB（相似三角形对应边成比例），即 <strong>AD′ · AB = AE′ · AC</strong>。</div>
          <div>💡 警醒：若题目只写“过 AB 上一点 D 作直线截 AC 于 E 使截得△与原△相似”，必须<strong>分类讨论【正 A】与【反 A】两解</strong>！</div>
        </div>`;
    } else if (sim2State.model === 'mother') {
      if (sim2State.motherSub === 'general') {
        const ab = sim2State.motherAB;
        const bd = (ab * ab) / 9;
        noteEl.innerHTML = `
          <div class="font-semibold mb-1">🧠 破题心法：看到 <code>AB² = BD · BC</code>，立刻反向拆成“母子相似”！</div>
          <p class="text-xs leading-relaxed opacity-90">
            中考证明题让你证 <code>AB² = BD · BC</code> 时，千万别慌！在草稿纸上把平方拆开放在对角线上：<strong><code>AB / BC = BD / AB</code></strong>。<br>
            横看分子 <code>△ABD</code>，横看分母 <code>△CBA</code>——它们不仅共用底角 <code>∠B</code>，还共用同一条边 <code>AB</code>（大三角形套小三角形，俗称<strong>共角共边“母子型”</strong>）！拖动“剥离对比滑块”就能一眼看清 <code>AB</code> 既当了儿子△的长边，又当了母亲△的短边！当前 <code>AB = ${ab.toFixed(1)}</code>，<code>BD × BC = ${bd.toFixed(2)} × 9 = ${(ab * ab).toFixed(2)} = AB²</code>！
          </p>`;
        proofEl.innerHTML = `
          <div class="font-semibold mb-1">✍️ 沪教版标准证明书写（母子型转化乘积式）：</div>
          <div class="text-xs font-mono leading-relaxed space-y-0.5">
            <div>证明：在 △DBA 和 △ABC 中，∵ ∠B = ∠B（公共角），∠BAD = ∠C（已知），</div>
            <div>∴ <strong>△DBA ∽ △ABC（AA）</strong> ⇒ BD / AB = AB / BC（对应边成比例），</div>
            <div>∴ <strong>AB² = BD · BC</strong>。（注：反向若已知 AB² = BD·BC，结合公共角 ∠B 可用 <strong>SAS 相似</strong> 逆推 ∠BAD = ∠C！）</div>
          </div>`;
      } else {
        noteEl.innerHTML = `
          <div class="font-semibold mb-1">🧠 特例巅峰：直角三角形斜边作高 = 三对相似（射影定理）！</div>
          <p class="text-xs leading-relaxed opacity-90">
            在 <code>Rt△ABC（∠BAC = 90°）</code> 中作斜边高 <code>AD ⊥ BC</code>，同角的余角相等瞬间产生 <strong>3 个一模一样形状的直角三角形</strong>（左小 ∽ 右小 ∽ 整体大）！三大乘积式口诀：<strong>“谁的平方，就等于它脚下投影点出发的两段之积”</strong>！
          </p>`;
        proofEl.innerHTML = `
          <div class="font-semibold mb-1">✍️ 直角三角形三大射影乘积式速记（由 AA 相似推导，大题建议写 2 行相似过程）：</div>
          <div class="text-xs font-mono leading-relaxed space-y-0.5">
            <div>① 左母子 Rt△DBA ∽ Rt△ABC ⇒ <strong>AB² = BD · BC</strong>（左直角边² = 左影 × 全斜边）</div>
            <div>② 右母子 Rt△DAC ∽ Rt△ABC ⇒ <strong>AC² = CD · CB</strong>（右直角边² = 右影 × 全斜边）</div>
            <div>③ 左右双子 Rt△DBA ∽ Rt△DAC ⇒ <strong>AD² = BD · CD</strong>（斜边高² = 左影 × 右影）</div>
          </div>`;
      }
    } else {
      const [m, n] = sim2State.auxMN;
      const [p, q] = sim2State.auxPQ;
      const num = p * (m + n);
      const den = q * m;
      const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
      const g = gcd(num, den);
      noteEl.innerHTML = `
        <div class="font-semibold mb-1">🧠 破题心法：满图分点却没平行线？“过分点作平行线”搭桥！</div>
        <p class="text-xs leading-relaxed opacity-90">
          已知 <code>BD : DC = ${m} : ${n}</code>，<code>AE : EC = ${p} : ${q}</code>，求 <code>AF : FD</code>。原图里既没有 A 字也没有 8 字，根本没法列比例！<br>
          <strong>破局口诀：谁是已知比例分点，就过谁作其中一条交线的平行线！</strong>切换上方两种作法，看一根平行辅助线如何瞬间变出“双 A 字”或“A 字 + 8 字”接力，算出当前 <strong><code>AF : FD = ${num / g} : ${den / g}</code></strong>！
        </p>`;
      proofEl.innerHTML =
        sim2State.auxWay === 'fromE'
          ? `<div class="font-semibold mb-1">✍️ 标准书写（作法二：过 E 作 EK ∥ BC 交 AD 于 K · A字+8字接力）：</div>
             <div class="text-xs font-mono leading-relaxed space-y-0.5">
               <div>解：过点 E 作 EK ∥ BC 交 AD 于点 K。</div>
               <div>∵ EK ∥ DC（正A字），∴ AK / KD = AE / EC = ${p} / ${q}，且 EK / DC = AE / AC = ${p} / ${p + q}。</div>
               <div>又 ∵ BD : DC = ${m} : ${n}，∴ EK / BD = (${p}/${p + q}) × (${n}/${m}) = ${p * n} / ${m * (p + q)}。</div>
               <div>∵ EK ∥ BD（8字沙漏 △KFE ∽ △DFB），∴ KF / FD = EK / BD ⇒ 合比算得 <strong>AF : FD = ${num / g} : ${den / g}</strong>。</div>
             </div>`
          : `<div class="font-semibold mb-1">✍️ 标准书写（作法一 · 最简推荐：过 D 作 DG ∥ BE 交 AC 于 G · 双A字接力）：</div>
             <div class="text-xs font-mono leading-relaxed space-y-0.5">
               <div>解：过点 D 作 DG ∥ BE 交 AC 于点 G。</div>
               <div>在 △CBE 中，∵ DG ∥ BE（正A字），∴ EG / GC = BD / DC = ${m} / ${n} ⇒ EG = (${m}/${m + n}) EC。</div>
               <div>又 ∵ AE : EC = ${p} : ${q}，∴ 在 △ADG 中由 FE ∥ DG（正A字）得：</div>
               <div>AF / FD = AE / EG = ${p} / [${q} × ${m}/(${m + n})] = <strong>${num / g} : ${den / g}</strong>！两步正 A 字秒出答案！</div>
             </div>`;
    }
  }

  function drawSimStage2() {
    const canvas = document.getElementById('canvas-sim2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (sim2State.model === 'antipara') drawSim2AntiPara(ctx, width, height, colors);
    else if (sim2State.model === 'mother') drawSim2Mother(ctx, width, height, colors);
    else drawSim2AuxPara(ctx, width, height, colors);
  }

  function drawSim2AntiPara(ctx, width, height, colors) {
    // Asymmetric △ABC: AB = 9, AC = 7.0, base BC = 8.4
    const scale = Math.min((width - 90) / 10, 25);
    const A = { x: width * 0.46, y: 42 };
    const B = { x: A.x - 4.8 * scale, y: A.y + 7.6 * scale };
    const C = { x: A.x + 4.3 * scale, y: A.y + 5.5 * scale };

    const abPx = Math.hypot(B.x - A.x, B.y - A.y);
    const acPx = Math.hypot(C.x - A.x, C.y - A.y);
    const uB = { x: (B.x - A.x) / abPx, y: (B.y - A.y) / abPx };
    const uC = { x: (C.x - A.x) / acPx, y: (C.y - A.y) / acPx };

    // Base △ABC
    drawPolygonFill(ctx, [A, B, C], colors.muted, 0.09);
    drawSegment(ctx, A, B, colors.fg, 2.5);
    drawSegment(ctx, A, C, colors.fg, 2.5);
    drawSegment(ctx, B, C, colors.fg, 2.8);

    drawAngleArc(ctx, B, C, A, 22, colors.blue, '∠B');
    drawAngleArc(ctx, C, A, B, 22, colors.coral, '∠C');

    // Parallel start segment D0 E0 at ratio r = 0.46
    const d1 = abPx * 0.46;
    const e1 = acPx * 0.46;
    const D0 = { x: A.x + uB.x * d1, y: A.y + uB.y * d1 };
    const E0 = { x: A.x + uC.x * e1, y: A.y + uC.y * e1 };

    // Ghost parallel line DE
    drawSegment(ctx, D0, E0, colors.border, 1.5, [4, 4]);

    // Reflected endpoints across angle bisector of ∠A:
    // Blue corner D0 (distance d1) lands on AC at E_end (distance d1 <= acPx)
    // Coral corner E0 (distance e1) lands on AB at D_end (distance e1 <= abPx)
    const Eend = { x: A.x + uC.x * d1, y: A.y + uC.y * d1 };
    const Dend = { x: A.x + uB.x * e1, y: A.y + uB.y * e1 };

    const t = sim2State.flipPct / 100;
    const ang = t * Math.PI;
    const interpFlip = (P0, P1) => {
      const mx = (P0.x + P1.x) / 2;
      const my = (P0.y + P1.y) / 2;
      return {
        x: mx + ((P0.x - P1.x) / 2) * Math.cos(ang),
        y: my + ((P0.y - P1.y) / 2) * Math.cos(ang) - Math.sin(ang) * 14
      };
    };

    const Pblue = interpFlip(D0, Eend);
    const Pcoral = interpFlip(E0, Dend);

    drawPolygonFill(ctx, [A, Pblue, Pcoral], t > 0.5 ? colors.coral : colors.blue, 0.18);
    drawSegment(ctx, A, Pblue, colors.blue, 2.8);
    drawSegment(ctx, A, Pcoral, colors.coral, 2.8);
    drawSegment(ctx, Pblue, Pcoral, colors.amber, 3);

    if (t >= 0.96) {
      drawAngleArc(ctx, Dend, Eend, A, 19, colors.coral, '=∠C');
      drawAngleArc(ctx, Eend, A, Dend, 19, colors.blue, '=∠B');
    } else if (t <= 0.04) {
      drawAngleArc(ctx, D0, E0, A, 19, colors.blue, '=∠B');
    }

    drawPoint(ctx, A.x, A.y, 'A (公共角)', colors.fg, { oy: -15 });
    drawPoint(ctx, B.x, B.y, 'B (AB=9)', colors.fg, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C (AC=7.2)', colors.fg, { oy: 18 });
    drawPoint(ctx, Pcoral.x, Pcoral.y, t >= 0.96 ? 'D′(3.31)' : 'E', colors.coral, {
      ox: t >= 0.5 ? -32 : 24,
      oy: -4
    });
    drawPoint(ctx, Pblue.x, Pblue.y, t >= 0.96 ? 'E′(4.14)' : 'D', colors.blue, {
      ox: t >= 0.5 ? 34 : -24,
      oy: -4
    });
  }

  function drawSim2Mother(ctx, width, height, colors) {
    if (sim2State.motherSub === 'right') {
      // Right triangle projection theorem: BC = 10, BD = projBD, CD = 10 - BD, AD = sqrt(BD*CD)
      const bd = sim2State.projBD;
      const cd = 10 - bd;
      const ad = Math.sqrt(bd * cd);
      const scale = Math.min((width - 90) / 11, 25);

      const B = { x: (width - 10 * scale) / 2, y: height - 56 };
      const C = { x: B.x + 10 * scale, y: B.y };
      const D = { x: B.x + bd * scale, y: B.y };
      const A = { x: D.x, y: B.y - ad * scale };

      if (sim2State.projPair === 'left') {
        drawPolygonFill(ctx, [A, B, C], colors.blue, 0.11);
        drawPolygonFill(ctx, [D, B, A], colors.coral, 0.24);
      } else if (sim2State.projPair === 'right') {
        drawPolygonFill(ctx, [A, B, C], colors.blue, 0.11);
        drawPolygonFill(ctx, [D, A, C], colors.emerald, 0.24);
      } else {
        drawPolygonFill(ctx, [D, B, A], colors.coral, 0.22);
        drawPolygonFill(ctx, [D, A, C], colors.emerald, 0.22);
      }

      drawSegment(ctx, B, C, colors.fg, 2.8);
      drawSegment(ctx, A, B, sim2State.projPair === 'left' ? colors.coral : colors.fg, 3);
      drawSegment(ctx, A, C, sim2State.projPair === 'right' ? colors.emerald : colors.fg, 3);
      drawSegment(ctx, A, D, sim2State.projPair === 'altitude' ? colors.amber : colors.blue, 2.8, [5, 3]);

      drawRightAngleMark(ctx, A, B, C, 11, colors.fg);
      drawRightAngleMark(ctx, D, A, C, 9, colors.blue);

      const ab = Math.sqrt(bd * 10);
      const ac = Math.sqrt(cd * 10);
      drawPoint(ctx, A.x, A.y, 'A (90°)', colors.fg, { oy: -15 });
      drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });
      drawPoint(ctx, C.x, C.y, 'C (BC=10)', colors.fg, { oy: 18 });
      drawPoint(ctx, D.x, D.y, `D (BD=${bd.toFixed(1)}, CD=${cd.toFixed(1)})`, colors.blue, { oy: 18 });

      ctx.save();
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = colors.coral;
      ctx.fillText(`AB=${ab.toFixed(2)}`, (A.x + B.x) / 2 - 36, (A.y + B.y) / 2 - 6);
      ctx.fillStyle = colors.emerald;
      ctx.fillText(`AC=${ac.toFixed(2)}`, (A.x + C.x) / 2 + 12, (A.y + C.y) / 2 - 6);
      ctx.fillStyle = colors.amber;
      ctx.fillText(`AD=${ad.toFixed(2)}`, A.x + 8, (A.y + D.y) / 2);
      ctx.restore();
      return;
    }

    // General Mother-Child model: BC = 9, AB = motherAB, BD = AB² / 9
    const bc = 9;
    const ab = sim2State.motherAB;
    const bd = (ab * ab) / bc;
    const exp = (sim2State.motherExplode / 100) * 52;
    const scale = Math.min((width - 90) / 10.5, 24);

    const B = { x: Math.max(48, (width - bc * scale) / 2), y: height - 92 };
    const C = { x: B.x + bc * scale, y: B.y };
    const D = { x: B.x + bd * scale, y: B.y };
    const angB = 54 * DEG;
    const A = { x: B.x + ab * scale * Math.cos(angB), y: B.y - ab * scale * Math.sin(angB) };

    // Mother △ABC
    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.12);
    drawSegment(ctx, B, C, colors.blue, 2.8);
    drawSegment(ctx, A, C, colors.fg, 2.4);
    drawSegment(ctx, A, B, colors.coral, 3);
    drawSegment(ctx, A, D, colors.amber, 2.4);

    drawAngleArc(ctx, C, A, B, 24, colors.teal, '∠C');
    drawAngleArc(ctx, A, B, D, 22, colors.teal, '=∠C');
    drawAngleArc(ctx, B, C, A, 18, colors.amber, '公共∠B');

    // Child △DBA (optionally exploded downward-left so student sees AB twice!)
    const shift = { x: -exp * 0.3, y: exp };
    const add = (p) => ({ x: p.x + shift.x, y: p.y + shift.y });
    const A2 = add(A);
    const B2 = add(B);
    const D2 = add(D);

    drawPolygonFill(ctx, [D2, B2, A2], colors.coral, 0.22);
    drawSegment(ctx, B2, D2, colors.amber, 3);
    drawSegment(ctx, A2, B2, colors.coral, 3.2);
    drawSegment(ctx, A2, D2, colors.amber, 2.4, exp > 2 ? [5, 3] : []);

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: -14 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18, ox: -10 });
    drawPoint(ctx, C.x, C.y, 'C (BC=9)', colors.blue, { oy: 18 });
    drawPoint(ctx, D.x, D.y, `D (BD=${bd.toFixed(2)})`, colors.amber, { oy: 18 });

    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = colors.coral;
    ctx.fillText(`公共边 AB = ${ab.toFixed(1)}`, (A.x + B.x) / 2 - 48, (A.y + B.y) / 2 - 6);
    ctx.restore();
  }

  function drawSim2AuxPara(ctx, width, height, colors) {
    const [m, n] = sim2State.auxMN;
    const [p, q] = sim2State.auxPQ;

    const A = { x: width * 0.44, y: 38 };
    const B = { x: Math.max(44, width * 0.14), y: height - 48 };
    const C = { x: Math.min(width - 44, width * 0.86), y: height - 48 };

    const lerp = (P, Q, s) => ({ x: P.x + (Q.x - P.x) * s, y: P.y + (Q.y - P.y) * s });
    const D = lerp(B, C, m / (m + n));
    const E = lerp(A, C, p / (p + q));

    // Exact intersection F of AD and BE
    const x1 = A.x, y1 = A.y, x2 = D.x, y2 = D.y;
    const x3 = B.x, y3 = B.y, x4 = E.x, y4 = E.y;
    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    const F = {
      x: ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / denom,
      y: ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / denom
    };

    drawPolygonFill(ctx, [A, B, C], colors.muted, 0.08);
    drawSegment(ctx, A, B, colors.fg, 2.4);
    drawSegment(ctx, B, C, colors.fg, 2.4);
    drawSegment(ctx, A, C, colors.fg, 2.4);
    drawSegment(ctx, A, D, colors.blue, 2.6);
    drawSegment(ctx, B, E, colors.amber, 2.6);

    if (sim2State.auxWay === 'fromD') {
      // Draw DG ∥ BE intersecting AC at G: CG / CE = CD / CB = n / (m + n)
      const G = lerp(C, E, n / (m + n));
      drawPolygonFill(ctx, [A, F, E], colors.emerald, 0.18);
      drawPolygonFill(ctx, [A, D, G], colors.blue, 0.11);
      drawSegment(ctx, D, G, colors.coral, 2.8, [6, 3]);
      drawPoint(ctx, G.x, G.y, 'G (DG∥BE)', colors.coral, { ox: 38, oy: -4 });
    } else if (sim2State.auxWay === 'fromE') {
      // Draw EK ∥ BC intersecting AD at K: AK / AD = p / (p + q)
      const K = lerp(A, D, p / (p + q));
      drawPolygonFill(ctx, [K, F, E], colors.coral, 0.22);
      drawPolygonFill(ctx, [D, F, B], colors.amber, 0.18);
      drawSegment(ctx, E, K, colors.coral, 2.8, [6, 3]);
      drawPoint(ctx, K.x, K.y, 'K (EK∥BC)', colors.coral, { ox: -38, oy: -4 });
    }

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: -14 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { oy: 18 });
    drawPoint(ctx, D.x, D.y, `D (${m}:${n})`, colors.blue, { oy: 18 });
    drawPoint(ctx, E.x, E.y, `E (${p}:${q})`, colors.amber, { ox: 32, oy: -6 });
    drawPoint(ctx, F.x, F.y, 'F', colors.emerald, { ox: -14, oy: -10 });
  }

  function initSimStage2() {
    updateSimStage2Notes();

    document.querySelectorAll('.sim2-model-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sim2State.model = btn.getAttribute('data-sim2');
        document.querySelectorAll('.sim2-model-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.querySelectorAll('.sim2-pane').forEach((p) => {
          p.classList.toggle('hidden', p.id !== `sim2-pane-${sim2State.model}`);
        });
        markSimMilestone('sim2_exp');
        updateSimStage2Notes();
        drawSimStage2();
      });
    });

    const flipEl = document.getElementById('sim2-flip');
    const flipVal = document.getElementById('sim2-flip-val');
    const syncFlip = () => {
      if (flipEl) flipEl.value = sim2State.flipPct;
      if (flipVal) flipVal.textContent = sim2State.flipPct >= 95 ? '反A字 (100%)' : sim2State.flipPct <= 5 ? '正A字 (0%)' : `${Math.round(sim2State.flipPct)}%`;
    };

    flipEl?.addEventListener('input', () => {
      sim2State.flipPct = parseFloat(flipEl.value);
      syncFlip();
      updateSimStage2Notes();
      drawSimStage2();
    });

    document.getElementById('btn-sim2-flip')?.addEventListener('click', () => {
      const target = sim2State.flipPct >= 50 ? 0 : 100;
      animateVal(() => sim2State.flipPct, (v) => (sim2State.flipPct = v), target, 780, () => {
        syncFlip();
        updateSimStage2Notes();
        drawSimStage2();
      });
      markSimMilestone('sim2_exp');
    });

    // Mother-child controls
    document.querySelectorAll('.sim2-mother-sub').forEach((btn) => {
      btn.addEventListener('click', () => {
        sim2State.motherSub = btn.getAttribute('data-msub');
        document.querySelectorAll('.sim2-mother-sub').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('sim2-mother-gen-box')?.classList.toggle('hidden', sim2State.motherSub !== 'general');
        document.getElementById('sim2-mother-rt-box')?.classList.toggle('hidden', sim2State.motherSub !== 'right');
        updateSimStage2Notes();
        drawSimStage2();
      });
    });

    const mAbEl = document.getElementById('sim2-mother-ab');
    const mAbVal = document.getElementById('sim2-mother-ab-val');
    mAbEl?.addEventListener('input', () => {
      sim2State.motherAB = parseFloat(mAbEl.value);
      if (mAbVal) mAbVal.textContent = sim2State.motherAB.toFixed(1);
      updateSimStage2Notes();
      drawSimStage2();
    });

    const mExpEl = document.getElementById('sim2-mother-explode');
    const mExpVal = document.getElementById('sim2-mother-explode-val');
    mExpEl?.addEventListener('input', () => {
      sim2State.motherExplode = parseFloat(mExpEl.value);
      if (mExpVal) mExpVal.textContent = `${Math.round(sim2State.motherExplode)}%`;
      drawSimStage2();
    });

    const pBdEl = document.getElementById('sim2-proj-bd');
    const pBdVal = document.getElementById('sim2-proj-bd-val');
    pBdEl?.addEventListener('input', () => {
      sim2State.projBD = parseFloat(pBdEl.value);
      if (pBdVal) pBdVal.textContent = sim2State.projBD.toFixed(1);
      drawSimStage2();
    });

    document.querySelectorAll('.sim2-proj-pair').forEach((btn) => {
      btn.addEventListener('click', () => {
        sim2State.projPair = btn.getAttribute('data-pair');
        document.querySelectorAll('.sim2-proj-pair').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawSimStage2();
      });
    });

    // Aux parallel controls
    document.querySelectorAll('.sim2-aux-way').forEach((btn) => {
      btn.addEventListener('click', () => {
        sim2State.auxWay = btn.getAttribute('data-way');
        document.querySelectorAll('.sim2-aux-way').forEach((b) => b.classList.toggle('is-active', b === btn));
        markSimMilestone('sim2_exp');
        updateSimStage2Notes();
        drawSimStage2();
      });
    });

    document.querySelectorAll('.sim2-aux-mn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parts = btn.getAttribute('data-mn').split(':').map(Number);
        sim2State.auxMN = parts;
        document.querySelectorAll('.sim2-aux-mn').forEach((b) => b.classList.toggle('is-active', b === btn));
        updateSimStage2Notes();
        drawSimStage2();
      });
    });

    document.querySelectorAll('.sim2-aux-pq').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parts = btn.getAttribute('data-pq').split(':').map(Number);
        sim2State.auxPQ = parts;
        document.querySelectorAll('.sim2-aux-pq').forEach((b) => b.classList.toggle('is-active', b === btn));
        updateSimStage2Notes();
        drawSimStage2();
      });
    });
  }

  // =========================================================================
  // SIM STAGE 3: 中考压轴双王牌（一线三等角×二次函数极值 & 手拉手旋转相似）
  // =========================================================================
  const sim3State = {
    mode: 'kfunc', // 'kfunc' | 'rotsim'
    px: 3.2, // MP = x in [1.2, 8.8], MN = 10, AM = 4 -> BN = x(10-x)/4
    draggingP: false,
    barMN: { x0: 40, x1: 280, y: 268 },
    // Rotational similarity (SAS similar: Rt△OAB & Rt△OCD with ∠O=60°, OA:OB = OC:OD = 1:2!)
    rotType: '60', // '60' (BD = 2*AC) | '45' (BD = √2*AC)
    rotCx: 64,
    rotCy: -32,
    rotExplode: 0,
    draggingRotC: false,
    rotOriginO: { x: 190, y: 185 }
  };

  function drawSimStage3() {
    const canvas = document.getElementById('canvas-sim3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (sim3State.mode === 'kfunc') drawSim3KFunc(ctx, width, height, colors);
    else drawSim3RotSim(ctx, width, height, colors);
  }

  function drawSim3KFunc(ctx, width, height, colors) {
    // Left portion: K-model geometry (MN = 10, AM = 4, MP = x, BN = x(10-x)/4)
    // Top-right inset: live parabola y = -0.25(x-5)^2 + 6.25
    const x = sim3State.px;
    const y = (x * (10 - x)) / 4; // max 6.25 at x = 5

    const geoW = width >= 500 ? width * 0.62 : width - 32;
    const scale = Math.min((geoW - 44) / 10.5, 25);
    const M = { x: 32, y: height - 48 };
    const N = { x: M.x + 10 * scale, y: M.y };
    const P = { x: M.x + x * scale, y: M.y };
    const A = { x: M.x, y: M.y - 4 * scale };
    const B = { x: N.x, y: N.y - y * scale };
    sim3State.barMN = { x0: M.x, x1: N.x, y: M.y };

    // Guideline for maximum height 6.25 at B
    const maxYScreen = N.y - 6.25 * scale;
    drawSegment(ctx, { x: M.x, y: maxYScreen }, { x: N.x + 12, y: maxYScreen }, colors.emerald, 1.3, [4, 4]);

    // Left and right vertical walls
    drawSegment(ctx, M, { x: M.x, y: 36 }, colors.border, 1.5);
    drawSegment(ctx, N, { x: N.x, y: 36 }, colors.border, 1.5);
    drawSegment(ctx, M, N, colors.fg, 2.8);

    drawPolygonFill(ctx, [A, M, P], colors.blue, 0.17);
    drawPolygonFill(ctx, [P, N, B], colors.coral, 0.19);

    drawSegment(ctx, A, M, colors.blue, 3);
    drawSegment(ctx, B, N, colors.coral, 3.2);
    drawSegment(ctx, A, P, colors.fg, 2.6);
    drawSegment(ctx, P, B, colors.fg, 2.6);

    drawRightAngleMark(ctx, M, A, P, 9, colors.blue);
    drawRightAngleMark(ctx, N, B, P, 9, colors.coral);
    drawRightAngleMark(ctx, P, A, B, 10, colors.emerald);

    drawPoint(ctx, M.x, M.y, 'M', colors.fg, { oy: 18 });
    drawPoint(ctx, N.x, N.y, 'N(10)', colors.fg, { oy: 18 });
    drawPoint(ctx, A.x, A.y, 'A(高4)', colors.blue, { ox: 12, oy: -14 });
    drawPoint(ctx, B.x, B.y, `B(y=${y.toFixed(2)})`, colors.coral, { ox: -14, oy: -14 });
    drawPoint(ctx, P.x, P.y, `P(x=${x.toFixed(1)}) 👆拖我`, colors.amber, {
      draggable: true,
      radius: 6.5,
      oy: 20
    });

    // Mini quadratic function graph inset on desktop / wide screens
    if (width >= 470) {
      const gx0 = geoW + 18;
      const gw = width - gx0 - 20;
      const gy0 = height - 54;
      const gh = 175;

      ctx.save();
      ctx.fillStyle = colors.card;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(gx0 - 8, gy0 - gh - 20, gw + 18, gh + 44);
      ctx.globalAlpha = 1;

      // Axes
      drawSegment(ctx, { x: gx0, y: gy0 }, { x: gx0 + gw, y: gy0 }, colors.muted, 1.5);
      drawSegment(ctx, { x: gx0, y: gy0 }, { x: gx0, y: gy0 - gh }, colors.muted, 1.5);

      // Parabola curve y = x(10-x)/4 for x in [0, 10]
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const xv = (i / 50) * 10;
        const yv = (xv * (10 - xv)) / 4;
        const sx = gx0 + (xv / 10) * gw;
        const sy = gy0 - (yv / 7) * gh;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = colors.coral;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Current moving point on parabola
      const curSx = gx0 + (x / 10) * gw;
      const curSy = gy0 - (y / 7) * gh;
      drawSegment(ctx, { x: curSx, y: gy0 }, { x: curSx, y: curSy }, colors.amber, 1.4, [3, 3]);
      drawPoint(ctx, curSx, curSy, `(${x.toFixed(1)}, ${y.toFixed(2)})`, colors.emerald, { radius: 4.5, oy: -13 });

      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = colors.muted;
      ctx.fillText('二次函数联动图像 y = -¼x² + 2.5x', gx0, gy0 - gh - 4);
      ctx.fillText('x=5 顶点极值 6.25', gx0 + gw * 0.25, gy0 + 18);
      ctx.restore();
    }

    const box = document.getElementById('sim3-insight-box');
    if (box) {
      const isPeak = Math.abs(x - 5) < 0.15;
      box.innerHTML = `<strong style="color:${isPeak ? colors.emerald : colors.primary}">🏆 上海中考 24/25 题“几何 + 函数”黄金联动！</strong><br>
      由一线三垂直 <code>Rt△AMP ∽ Rt△PNB (AA)</code> ⇒ <code>AM / PN = MP / NB</code>，代入 <code>4 / (10 - x) = x / y</code>，秒得二次函数：
      <strong><code>y = -¼x² + 2.5x = -¼(x - 5)² + 6.25</code></strong>！<br>
      当前 <code>MP = x = ${x.toFixed(1)}</code>，<code>BN = y = ${y.toFixed(2)}</code> ${isPeak ? '—— <strong style="color:' + colors.emerald + '">已到达抛物线最高点（P 为中点时 BN 最大值 6.25）！</strong>' : '（拖动底边黄点 P 到正中间 x=5 试试！）'}`;
    }
  }

  function drawSim3RotSim(ctx, width, height, colors) {
    const O = { x: width * 0.44, y: height * 0.58 };
    sim3State.rotOriginO = O;

    const is60 = sim3State.rotType === '60';
    const alpha = (is60 ? 60 : 45) * DEG;
    const ratioK = is60 ? 2.0 : Math.SQRT2; // OB / OA = OD / OC

    // Left fixed Rt△OAB: ∠OAB = 90°, ∠AOB = 60° (so OB = 2*OA) or 45° (OB = √2*OA)
    const oaLen = Math.min(width, height) * 0.21;
    const angA = -152 * DEG;
    const A = { x: O.x + oaLen * Math.cos(angA), y: O.y + oaLen * Math.sin(angA) };
    const obLen = oaLen * ratioK;
    const B = { x: O.x + obLen * Math.cos(angA + alpha), y: O.y + obLen * Math.sin(angA + alpha) };

    // Right draggable Rt△OCD: C is O + (rotCx, rotCy), D is OC rotated by +alpha AND scaled by ratioK!
    const C = { x: O.x + sim3State.rotCx, y: O.y + sim3State.rotCy };
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);
    const D = {
      x: O.x + ratioK * (sim3State.rotCx * cosA - sim3State.rotCy * sinA),
      y: O.y + ratioK * (sim3State.rotCx * sinA + sim3State.rotCy * cosA)
    };

    // Original pair Rt△OAB and Rt△OCD
    drawPolygonFill(ctx, [O, A, B], colors.muted, 0.1);
    drawPolygonFill(ctx, [O, C, D], colors.muted, 0.1);
    drawSegment(ctx, A, B, colors.muted, 1.8);
    drawSegment(ctx, C, D, colors.muted, 1.8);
    if (sim3State.rotExplode < 5) {
      drawRightAngleMark(ctx, A, O, B, 8, colors.muted);
      drawRightAngleMark(ctx, C, O, D, 8, colors.muted);
    }

    // Exploded view for SAS similar pair △OAC (blue) and △OBD (coral, 2x larger!)
    const exp = (sim3State.rotExplode / 100) * 44;
    const s1 = { x: -exp, y: exp * 0.3 };
    const s2 = { x: exp, y: -exp * 0.3 };
    const add = (p, s) => ({ x: p.x + s.x, y: p.y + s.y });

    const O1 = add(O, s1), A1 = add(A, s1), C1 = add(C, s1);
    const O2 = add(O, s2), B2 = add(B, s2), D2 = add(D, s2);

    drawPolygonFill(ctx, [O1, A1, C1], colors.blue, 0.18);
    drawSegment(ctx, O1, A1, colors.blue, 2.3);
    drawSegment(ctx, O1, C1, colors.blue, 2.3);
    drawSegment(ctx, A1, C1, colors.blue, 3.2);

    drawPolygonFill(ctx, [O2, B2, D2], colors.coral, 0.16);
    drawSegment(ctx, O2, B2, colors.coral, 2.3);
    drawSegment(ctx, O2, D2, colors.coral, 2.3);
    drawSegment(ctx, B2, D2, colors.coral, 3.2);

    drawPoint(ctx, O.x, O.y, 'O (共顶点)', colors.fg, { oy: 18 });
    drawPoint(ctx, A1.x, A1.y, 'A (短腰1份)', colors.blue, { oy: 16 });
    drawPoint(ctx, B2.x, B2.y, is60 ? 'B (斜边2份)' : 'B (√2份)', colors.coral, { oy: -14 });
    drawPoint(ctx, D2.x, D2.y, is60 ? 'D (斜边2份)' : 'D (√2份)', colors.coral, { oy: -14 });
    drawPoint(ctx, C1.x, C1.y, 'C (👆拖我任意转)', colors.amber, {
      draggable: sim3State.rotExplode < 5,
      radius: 6.5,
      oy: 18
    });

    const acVal = Math.hypot(C.x - A.x, C.y - A.y) / 20;
    const bdVal = Math.hypot(D.x - B.x, D.y - B.y) / 20;
    const box = document.getElementById('sim3-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.coral}">🔥 七下手拉手全等 → 九上“手拉手旋转相似”重磅升级！</strong><br>
      两个含 <code>${is60 ? '60°' : '45°'}</code> 的直角三角形共顶点 O：不再有等腰，但有<strong>成比例的邻边</strong> <code>OA : OB = OC : OD = 1 : ${is60 ? '2' : '√2'}</code>，且夹角 <code>∠AOC = ${is60 ? '60°' : '45°'} + ∠BOC = ∠BOD</code>，由 <strong>SAS 相似</strong> 必有 <code>△OAC ∽ △OBD</code>！<br>
      看实时测量：左手线 <strong style="color:${colors.blue}">AC = ${acVal.toFixed(2)}</strong> ｜ 右手线 <strong style="color:${colors.coral}">BD = ${bdVal.toFixed(2)}</strong> ⇒ 比值死死锁定 <strong><code>BD / AC = ${(bdVal / acVal).toFixed(2)}</code></strong>，且夹角恒为 <strong><code>${is60 ? '60°' : '45°'}</code></strong>！`;
    }
  }

  function initSimStage3() {
    document.querySelectorAll('.sim3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sim3State.mode = btn.getAttribute('data-sim3');
        document.querySelectorAll('.sim3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('sim3-pane-kfunc')?.classList.toggle('hidden', sim3State.mode !== 'kfunc');
        document.getElementById('sim3-pane-rotsim')?.classList.toggle('hidden', sim3State.mode !== 'rotsim');
        markSimMilestone('sim3_exp');
        drawSimStage3();
      });
    });

    const pxEl = document.getElementById('sim3-px');
    const pxVal = document.getElementById('sim3-px-val');
    const syncPx = () => {
      if (pxEl) pxEl.value = sim3State.px;
      if (pxVal) pxVal.textContent = `x = ${sim3State.px.toFixed(1)}`;
    };

    const updateSim3Snap = () => {
      const sb = document.getElementById('sim3-snap-badge');
      if (!sb) return;
      const isPeak = Math.abs(sim3State.px - 5.0) < 0.05;
      sb.classList.toggle('is-idle', !isPeak);
      sb.textContent = isPeak
        ? '🧲 已磁吸抛物线顶点：x = 5.0 时 BN = ¼(10x - x²) 取得唯一最大值 6.25！'
        : `📍 当前 MP = ${sim3State.px.toFixed(1)}，BN = ${(0.25 * (10 * sim3State.px - sim3State.px * sim3State.px)).toFixed(2)}（拖近 x = 5.0 自动磁吸极值）`;
    };

    pxEl?.addEventListener('input', () => {
      let v = parseFloat(pxEl.value);
      if (Math.abs(v - 5.0) <= 0.18) v = 5.0;
      sim3State.px = v;
      syncPx();
      updateSim3Snap();
      markSimMilestone('sim3_exp');
      drawSimStage3();
    });

    document.getElementById('btn-sim3-max')?.addEventListener('click', () => {
      animateVal(() => sim3State.px, (v) => (sim3State.px = v), 5.0, 500, () => {
        syncPx();
        updateSim3Snap();
        drawSimStage3();
      });
      markSimMilestone('sim3_exp');
    });

    document.getElementById('btn-sim3-reset')?.addEventListener('click', () => {
      sim3State.px = 3.2;
      syncPx();
      updateSim3Snap();
      drawSimStage3();
    });

    document.querySelectorAll('.sim3-rot-type').forEach((btn) => {
      btn.addEventListener('click', () => {
        sim3State.rotType = btn.getAttribute('data-rtype');
        document.querySelectorAll('.sim3-rot-type').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawSimStage3();
      });
    });

    const expEl = document.getElementById('sim3-explode');
    const expVal = document.getElementById('sim3-explode-val');
    expEl?.addEventListener('input', () => {
      sim3State.rotExplode = parseFloat(expEl.value);
      if (expVal) expVal.textContent = `${Math.round(sim3State.rotExplode)}%`;
      drawSimStage3();
    });

    document.getElementById('btn-sim3-spin')?.addEventListener('click', () => {
      const r0 = Math.hypot(sim3State.rotCx, sim3State.rotCy);
      const a0 = Math.atan2(sim3State.rotCy, sim3State.rotCx);
      animateVal(
        () => a0,
        (ang) => {
          sim3State.rotCx = r0 * Math.cos(ang);
          sim3State.rotCy = r0 * Math.sin(ang);
        },
        a0 + Math.PI * 1.3,
        1050,
        drawSimStage3
      );
      markSimMilestone('sim3_exp');
    });

    const canvas = document.getElementById('canvas-sim3');
    if (canvas) {
      const getPos = (e) => {
        const r = canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };

      canvas.addEventListener('pointerdown', (e) => {
        const pos = getPos(e);
        if (sim3State.mode === 'kfunc') {
          const { x0, x1, y } = sim3State.barMN;
          const px = x0 + (sim3State.px / 10) * (x1 - x0);
          if (Math.hypot(pos.x - px, pos.y - y) <= 32) {
            sim3State.draggingP = true;
            canvas.setPointerCapture(e.pointerId);
            e.preventDefault();
          }
        } else if (sim3State.mode === 'rotsim' && sim3State.rotExplode < 5) {
          const cx = sim3State.rotOriginO.x + sim3State.rotCx;
          const cy = sim3State.rotOriginO.y + sim3State.rotCy;
          if (Math.hypot(pos.x - cx, pos.y - cy) <= 32) {
            sim3State.draggingRotC = true;
            canvas.setPointerCapture(e.pointerId);
            e.preventDefault();
          }
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        const pos = getPos(e);
        if (sim3State.draggingP) {
          const { x0, x1 } = sim3State.barMN;
          let xv = ((pos.x - x0) / (x1 - x0 || 1)) * 10;
          xv = Math.max(1.2, Math.min(8.8, xv));
          if (Math.abs(xv - 5.0) <= 0.18) xv = 5.0; // magnetic snap to parabola vertex!
          sim3State.px = xv;
          syncPx();
          updateSim3Snap();
          markSimMilestone('sim3_exp');
          drawSimStage3();
        } else if (sim3State.draggingRotC) {
          let dx = pos.x - sim3State.rotOriginO.x;
          let dy = pos.y - sim3State.rotOriginO.y;
          const d = Math.hypot(dx, dy);
          if (d < 32) {
            dx = (dx / (d || 1)) * 32;
            dy = (dy / (d || 1)) * 32;
          } else if (d > 82) {
            dx = (dx / d) * 82;
            dy = (dy / d) * 82;
          }
          sim3State.rotCx = dx;
          sim3State.rotCy = dy;
          markSimMilestone('sim3_exp');
          drawSimStage3();
        }
      });

      const stop = () => {
        sim3State.draggingP = false;
        sim3State.draggingRotC = false;
      };
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // SIM STAGE 4: 相似三角形互动破题诊所（5 道上海中考高频母题）
  // =========================================================================
  const simClinicProblems = [
    {
      tag: '第 1 关 · 面积比 k² 与梯形分块双层坑',
      title: '给“上比下”求下方梯形面积：90% 粗心丢分题！',
      stem: '如图，在 △ABC 中，DE ∥ BC，已知 AD : DB = 1 : 2（注意给的是 AD : DB！）。若上方小 △ADE 的面积为 2，求下方梯形 DBCE 的面积！',
      hintText: '第一步先换算“上比全” AD : AB = 1 : 3；第二步铺满 3² = 9 块小三角形瓷砖，数数下方梯形有几块砖！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 168" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="170,20 74,146 266,146" fill="${c.amber}" fill-opacity="0.13" stroke="${c.fg}" stroke-width="2.2"/>
          <polygon points="170,20 138,62 202,62" fill="${c.blue}" fill-opacity="0.28"/>
          <line x1="138" y1="62" x2="202" y2="62" stroke="${c.blue}" stroke-width="2.6"/>
          ${
            showHint
              ? `<line x1="106" y1="104" x2="234" y2="104" stroke="${c.amber}" stroke-width="1.6" stroke-dasharray="4 3"/>
                 <line x1="138" y1="62" x2="170" y2="104" stroke="${c.amber}" stroke-width="1.4" stroke-dasharray="3 3"/>
                 <line x1="202" y1="62" x2="170" y2="104" stroke="${c.amber}" stroke-width="1.4" stroke-dasharray="3 3"/>
                 <text x="170" y="132" text-anchor="middle" font-size="12" font-weight="700" fill="${c.amber}">下方共 9 - 1 = 8 块砖 × 2 = 16</text>`
              : ''
          }
          <text x="170" y="14" text-anchor="middle" font-size="13" font-weight="600" fill="${c.fg}">A</text>
          <text x="58" y="152" font-size="13" font-weight="600" fill="${c.fg}">B</text>
          <text x="274" y="152" font-size="13" font-weight="600" fill="${c.fg}">C</text>
          <text x="115" y="64" font-size="12" font-weight="600" fill="${c.blue}">D(1份)</text>
          <text x="210" y="64" font-size="12" font-weight="600" fill="${c.blue}">E</text>
          <text x="72" y="108" font-size="12" font-weight="600" fill="${c.amber}">DB(2份)</text>
          <text x="170" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="${c.blue}">S=2</text>
        </svg>`,
      options: [
        '8（误把 1:2 直接平方算成 1:4）',
        '18（求出了整个大 △ABC 的面积，忘了减掉上面的 2）',
        '16（上比全 1:3 ⇒ 总面积 9×2=18 ⇒ 梯形 18 - 2 = 16）',
        '6（忘了面积比等于相似比的平方）'
      ],
      correct: 2,
      explain: '漂亮避开所有陷阱！① 由 AD : DB = 1 : 2 先化“上比全” AD : AB = 1 : 3；② 面积比 = 相似比的平方 1² : 3² = 1 : 9，故 S_△ABC = 9 × 2 = 18；③ 扣掉顶部小三角形面积 2，下方梯形面积 = 18 - 2 = 16（占 8 份）！'
    },
    {
      tag: '第 2 关 · 分类讨论王牌（正A vs 反A）',
      title: '没说平行只说“相似”：千万小心漏掉反 A 字第二解！',
      stem: '在 △ABC 中，AB = 8，AC = 6，点 D 在 AB 边上且 AD = 3。若在 AC 边上取一点 E，使 △ADE 与 △ABC 相似（注意：题目没用“∽”固定对应顺序，也没说平行！），则 AE 的长为？',
      hintText: '点亮提示：同时画出蓝线“正 A（DE ∥ BC）”和红虚线“反 A（∠ADE = ∠C，即 AD·AB = AE·AC）”两种截法！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="155,20 56,146 264,146" fill="${c.muted}" fill-opacity="0.09" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="118" y1="67" x2="196" y2="67" stroke="${c.blue}" stroke-width="2.5"/>
          ${
            showHint
              ? `<line x1="118" y1="67" x2="228" y2="104" stroke="${c.coral}" stroke-width="2.6" stroke-dasharray="5 3"/>
                 <circle cx="228" cy="104" r="4.5" fill="${c.coral}"/>
                 <text x="236" y="106" font-size="12" font-weight="700" fill="${c.coral}">E₂(反A: AE=4)</text>`
              : ''
          }
          <circle cx="118" cy="67" r="4.5" fill="${c.blue}"/>
          <circle cx="196" cy="67" r="4" fill="${c.blue}"/>
          <text x="150" y="14" font-size="13" font-weight="600" fill="${c.fg}">A</text>
          <text x="40" y="152" font-size="13" font-weight="600" fill="${c.fg}">B(AB=8)</text>
          <text x="268" y="152" font-size="13" font-weight="600" fill="${c.fg}">C(AC=6)</text>
          <text x="72" y="68" font-size="12" font-weight="600" fill="${c.blue}">D(AD=3)</text>
          <text x="202" y="63" font-size="12" font-weight="600" fill="${c.blue}">E₁(正A)</text>
        </svg>`,
      options: [
        '仅 9/4（即 2.25）',
        '仅 4',
        '9/4 或 4（正 A 得 2.25，反 A 得 3×8÷6 = 4，均小于 AC=6 合法！）',
        '4 或 16/3'
      ],
      correct: 2,
      explain: '上海一模二模填空压轴常客！文字写“△ADE 与 △ABC 相似”而未用符号锁死对应顶点时，必分两类：① 正 A（DE ∥ BC）：AD/AB = AE/AC ⇒ 3/8 = AE/6 ⇒ AE = 9/4；② 反 A（∠ADE = ∠C）：AD/AC = AE/AB ⇒ 3/6 = AE/8 ⇒ AE = 4。最后记得检验 4 < AC(6)，点 E 确实在线段 AC 上，双解均成立！'
    },
    {
      tag: '第 3 关 · 母子型乘积式秒算',
      title: '共角共边母子型：认准“全底边 BC”别代错成 CD！',
      stem: '如图，在 △ABC 中，点 D 在 BC 边上，已知 ∠BAD = ∠C，且 BD = 2，CD = 6。求边 AB 的长度！',
      hintText: '母子型结论是 AB² = BD · BC（不是 BD · CD 哦！先算全长 BC = 2 + 6 = 8）！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="122,26 54,138 286,138" fill="${c.blue}" fill-opacity="0.1" stroke="${c.fg}" stroke-width="2.2"/>
          <polygon points="122,26 54,138 112,138" fill="${c.coral}" fill-opacity="0.2"/>
          <line x1="122" y1="26" x2="54" y2="138" stroke="${c.coral}" stroke-width="3"/>
          <line x1="122" y1="26" x2="112" y2="138" stroke="${c.amber}" stroke-width="2.4"/>
          ${showHint ? `<text x="170" y="160" text-anchor="middle" font-size="12" font-weight="700" fill="${c.emerald}">全长 BC = 2 + 6 = 8 ⇒ AB² = 2 × 8 = 16</text>` : ''}
          <text x="118" y="18" font-size="13" font-weight="600" fill="${c.fg}">A(∠BAD=∠C)</text>
          <text x="38" y="144" font-size="13" font-weight="600" fill="${c.fg}">B</text>
          <text x="108" y="152" font-size="12" font-weight="600" fill="${c.amber}">D</text>
          <text x="292" y="144" font-size="13" font-weight="600" fill="${c.fg}">C</text>
          <text x="74" y="132" font-size="12" font-weight="600" fill="${c.coral}">2</text>
          <text x="195" y="132" font-size="12" font-weight="600" fill="${c.blue}">6</text>
          <text x="64" y="80" font-size="12" font-weight="700" fill="${c.coral}">AB=?</text>
        </svg>`,
      options: [
        '2√3（误算成 AB² = BD · CD = 2 × 6 = 12）',
        '4（由 △DBA ∽ △ABC 得 AB² = BD · BC = 2 × 8 = 16）',
        '4√3',
        '3'
      ],
      correct: 1,
      explain: '精准命中！∵ ∠B = ∠B，∠BAD = ∠C，∴ △DBA ∽ △ABC（AA），故 BD / AB = AB / BC ⇒ AB² = BD · BC。千万注意 BC = BD + CD = 2 + 6 = 8，所以 AB² = 2 × 8 = 16 ⇒ AB = 4！（只有直角三角形斜边高 AD² 才等于 BD · CD）。'
    },
    {
      tag: '第 4 关 · 过分点作平行线',
      title: '无平行线求交点分比：一根辅助线变出双 A 字！',
      stem: '如图，在 △ABC 中，D 是 BC 边的中点（BD = DC），点 E 在 AC 边上且 AE : EC = 1 : 2。连接 AD 与 BE 交于点 F，求 AF : FD 的比值！',
      hintText: '点击“点亮破题辅助线”：过中点 D 作 DG ∥ BE 交 AC 于 G！先看 G 把 EC 怎么平分，再看 △ADG 里的正 A 字！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 168" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="150,20 52,144 284,144" fill="${c.muted}" fill-opacity="0.08" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="150" y1="20" x2="168" y2="144" stroke="${c.blue}" stroke-width="2.5"/>
          <line x1="52" y1="144" x2="195" y2="61" stroke="${c.amber}" stroke-width="2.5"/>
          ${
            showHint
              ? `<line x1="168" y1="144" x2="240" y2="102" stroke="${c.coral}" stroke-width="2.6" stroke-dasharray="5 3"/>
                 <circle cx="240" cy="102" r="4.5" fill="${c.coral}"/>
                 <text x="247" y="103" font-size="12" font-weight="700" fill="${c.coral}">G(EG=GC=1份)</text>`
              : ''
          }
          <circle cx="168" cy="144" r="4" fill="${c.blue}"/>
          <circle cx="195" cy="61" r="4" fill="${c.amber}"/>
          <circle cx="159" cy="82" r="4.5" fill="${c.emerald}"/>
          <text x="145" y="14" font-size="13" font-weight="600" fill="${c.fg}">A</text>
          <text x="36" y="150" font-size="13" font-weight="600" fill="${c.fg}">B</text>
          <text x="290" y="150" font-size="13" font-weight="600" fill="${c.fg}">C</text>
          <text x="160" y="160" font-size="12" font-weight="600" fill="${c.blue}">D(中点)</text>
          <text x="200" y="57" font-size="12" font-weight="600" fill="${c.amber}">E(1:2)</text>
          <text x="143" y="84" font-size="13" font-weight="700" fill="${c.emerald}">F</text>
        </svg>`,
      options: [
        '1 : 2',
        '1 : 1（过 D 作 DG ∥ BE：AE = 1份，EG = 1份，故 AF = FD！）',
        '2 : 1',
        '2 : 3'
      ],
      correct: 1,
      explain: '丝滑秒杀！设 AE = 1 份，则 EC = 2 份。过中点 D 作 DG ∥ BE 交 AC 于 G：在 △CBE 中，DG 是中位线，把 EC = 2 份平分成 EG = 1 份、GC = 1 份！再看 △ADG，FE ∥ DG 且 AE = EG = 1 份，故 F 也是 AD 的中点，AF : FD = 1 : 1！'
    },
    {
      tag: '第 5 关 · 60° 一线三等角相似',
      title: '等边三角形配 60° 折尺：中考一线三等角标准母题！',
      stem: '如图，等边 △ABC 的边长为 8，点 P 在底边 BC 上且 BP = 2（故 PC = 6），点 M 在 AB 上且 BM = 3。现以 P 为顶点作 ∠MPN = 60°，交 AC 边于点 N。求线段 CN 的长！',
      hintText: '平角上 ∠BPM + 60° + ∠CPN = 180°，左△中 ∠BPM + ∠BMP = 120° ⇒ △BMP ∽ △PCN！注意对应边：BM 对 PC，BP 对 CN！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 168" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="170,18 76,144 264,144" fill="${c.muted}" fill-opacity="0.08" stroke="${c.fg}" stroke-width="2.2"/>
          ${
            showHint
              ? `<polygon points="111,97 76,144 123,144" fill="${c.blue}" fill-opacity="0.22"/>
                 <polygon points="123,144 264,144 217,81" fill="${c.coral}" fill-opacity="0.22"/>`
              : ''
          }
          <line x1="111" y1="97" x2="123" y2="144" stroke="${c.blue}" stroke-width="2.6"/>
          <line x1="123" y1="144" x2="217" y2="81" stroke="${c.coral}" stroke-width="2.6"/>
          <circle cx="111" cy="97" r="4" fill="${c.blue}"/>
          <circle cx="123" cy="144" r="4.5" fill="${c.emerald}"/>
          <circle cx="217" cy="81" r="4" fill="${c.coral}"/>
          <text x="165" y="13" font-size="13" font-weight="600" fill="${c.fg}">A</text>
          <text x="56" y="150" font-size="13" font-weight="600" fill="${c.fg}">B(60°)</text>
          <text x="270" y="150" font-size="13" font-weight="600" fill="${c.fg}">C(60°)</text>
          <text x="68" y="96" font-size="12" font-weight="600" fill="${c.blue}">M(BM=3)</text>
          <text x="112" y="160" font-size="12" font-weight="700" fill="${c.emerald}">P(60°)</text>
          <text x="224" y="82" font-size="12" font-weight="600" fill="${c.coral}">N(CN=?)</text>
          <text x="95" y="138" font-size="12" font-weight="600" fill="${c.blue}">2</text>
          <text x="192" y="138" font-size="12" font-weight="600" fill="${c.coral}">6</text>
        </svg>`,
      options: [
        'CN = 9（比例写反成了 BM/BP = CN/PC）',
        'CN = 4（由 △BMP ∽ △PCN 得 BM/PC = BP/CN ⇒ 3/6 = 2/CN ⇒ CN = 4）',
        'CN = 3',
        'CN = 4.5'
      ],
      correct: 1,
      explain: '完美通关！∵ ∠B = ∠MPN = ∠C = 60°（典型 60° 一线三等角），由外角性质 ∠MPC = ∠B + ∠BMP = 60° + ∠CPN ⇒ ∠BMP = ∠CPN，故 △BMP ∽ △PCN（AA）！按字母顺序写比例：BM / PC = BP / CN ⇒ 3 / 6 = 2 / CN，解得 CN = 4！'
    }
  ];

  const simClinicState = { idx: 0, hints: {}, answers: {} };

  function renderSimClinic() {
    const mount = document.getElementById('sim-clinic-mount');
    const pillsEl = document.getElementById('sim-clinic-pills');
    const scoreEl = document.getElementById('sim-clinic-score');
    if (!mount) return;

    const colors = getThemeColors();
    const idx = simClinicState.idx;
    const prob = simClinicProblems[idx];
    const showHint = !!simClinicState.hints[idx];
    const chosen = simClinicState.answers[idx];
    const solved = chosen !== undefined;

    let okCount = 0;
    simClinicProblems.forEach((p, i) => {
      if (simClinicState.answers[i] === p.correct) okCount++;
    });
    if (scoreEl) scoreEl.textContent = `已通关 ${okCount} / ${simClinicProblems.length}`;

    if (pillsEl) {
      pillsEl.innerHTML = simClinicProblems
        .map((p, i) => {
          const a = simClinicState.answers[i];
          const mark = a === undefined ? '' : a === p.correct ? ' ✓' : ' ✗';
          return `<button type="button" class="clinic-pill-btn ${i === idx ? 'is-active' : ''}" data-sqidx="${i}">第 ${i + 1} 关${mark}</button>`;
        })
        .join('');

      pillsEl.querySelectorAll('[data-sqidx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          simClinicState.idx = parseInt(btn.getAttribute('data-sqidx'), 10);
          renderSimClinic();
        });
      });
    }

    const optsHtml = prob.options
      .map((opt, oi) => {
        const letter = ['A', 'B', 'C', 'D'][oi];
        let st = '';
        if (solved) {
          if (oi === prob.correct) st = 'data-ans-state="correct"';
          else if (oi === chosen) st = 'data-ans-state="wrong"';
        }
        return `
          <button type="button" class="clinic-option-btn" data-sopt="${oi}" ${st}>
            <span class="clinic-opt-badge">${letter}</span>
            <span>${opt}</span>
          </button>`;
      })
      .join('');

    mount.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold opacity-75">${prob.tag}</span>
          <button type="button" id="btn-sim-clinic-hint" class="action-chip ${showHint ? 'is-active' : ''}">
            ${showHint ? '✨ 已点亮破题辅助线' : '💡 点亮破题辅助线提示'}
          </button>
        </div>

        <h3 class="text-base font-bold leading-snug">${prob.title}</h3>
        <p class="text-sm leading-relaxed opacity-90">${prob.stem}</p>

        <div class="clinic-diagram-box">
          ${prob.svg(showHint, colors)}
          ${showHint ? `<div class="text-xs mt-2 pt-2 border-t border-[var(--card-border)] opacity-85">💡 提示：${prob.hintText}</div>` : ''}
        </div>

        <div class="grid grid-cols-1 gap-2">
          ${optsHtml}
        </div>

        ${
          solved
            ? `<div class="clinic-feedback-box" data-ok="${chosen === prob.correct}">
                 <div class="font-bold text-sm mb-1">
                   ${chosen === prob.correct ? '🎉 回答正确！相似模型火眼金睛！' : `💡 避坑复盘：正确答案是 ${['A', 'B', 'C', 'D'][prob.correct]}`}
                 </div>
                 <p class="text-xs leading-relaxed opacity-95">${prob.explain}</p>
               </div>`
            : ''
        }

        <div class="flex items-center justify-between pt-2">
          <button type="button" id="btn-sim-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一关</button>
          <button type="button" id="btn-sim-clinic-next" class="action-chip" ${idx === simClinicProblems.length - 1 ? 'disabled' : ''}>下一关 →</button>
        </div>
      </div>
    `;

    document.getElementById('btn-sim-clinic-hint')?.addEventListener('click', () => {
      simClinicState.hints[idx] = !simClinicState.hints[idx];
      renderSimClinic();
    });

    mount.querySelectorAll('[data-sopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-sopt'), 10);
        simClinicState.answers[idx] = oi;
        if (oi === prob.correct) markSimMilestone(`sim_q_${idx}`);
        renderSimClinic();
      });
    });

    document.getElementById('btn-sim-clinic-prev')?.addEventListener('click', () => {
      if (simClinicState.idx > 0) {
        simClinicState.idx--;
        renderSimClinic();
      }
    });

    document.getElementById('btn-sim-clinic-next')?.addEventListener('click', () => {
      if (simClinicState.idx < simClinicProblems.length - 1) {
        simClinicState.idx++;
        renderSimClinic();
      }
    });
  }

  // =========================================================================
  // SIM Stage Tabs & Live Lifecycle
  // =========================================================================
  function initSimNavigation() {
    function switchSimStage(id) {
      document.querySelectorAll('.sim-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-sim-stage') === id);
      });
      document.querySelectorAll('.sim-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'sim-stage-1') {
        markSimMilestone('sim_s1');
        requestAnimationFrame(drawSimStage1);
      } else if (id === 'sim-stage-2') {
        markSimMilestone('sim_s2');
        requestAnimationFrame(drawSimStage2);
      } else if (id === 'sim-stage-3') {
        markSimMilestone('sim_s3');
        requestAnimationFrame(drawSimStage3);
      } else if (id === 'sim-stage-4') {
        markSimMilestone('sim_s4');
      }
    }

    document.querySelectorAll('.sim-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchSimStage(t.getAttribute('data-sim-stage')));
    });

    document.querySelectorAll('[data-goto-sim-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchSimStage(btn.getAttribute('data-goto-sim-stage'));
        document.getElementById('sim-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    document.querySelectorAll('[data-topic-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTopic(btn.getAttribute('data-topic-switch'));
      });
    });
  }

  function redrawSimilarityAll() {
    updateSimProgress();
    drawSimStage1();
    drawSimStage2();
    drawSimStage3();
    renderSimClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSimNavigation();
    initSimStage1();
    initSimStage2();
    initSimStage3();
    renderSimClinic();
    const initialTopic = document.documentElement.getAttribute('data-active-topic') || 'similarity';
    if (!window.switchGeometryTopic) {
      switchTopic(initialTopic);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawSimilarityAll));
      ['canvas-sim1', 'canvas-sim2', 'canvas-sim3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawSimilarityAll);
    }

    window.addEventListener('themechange', redrawSimilarityAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawSimilarityAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
