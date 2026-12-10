/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题三：九年级下册 第31章《圆》—— 垂径定理 · 圆周角360°拖动 · 切线长与双心避坑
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

  function drawCircleStroke(ctx, cx, cy, r, color, width = 2.4, dash = []) {
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.arc(cx, cy, Math.max(1, r), 0, Math.PI * 2);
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

  function wrapDeg(d) {
    let x = d % 360;
    if (x <= -180) x += 360;
    if (x > 180) x -= 360;
    return x;
  }

  // =========================================================================
  // Progress Tracking for Topic 03 Circle (9 milestones)
  // =========================================================================
  const cirMilestones = new Set(['cir_s1']);
  const CIR_TOTAL = 9;

  function markCirMilestone(id) {
    if (!cirMilestones.has(id)) {
      cirMilestones.add(id);
      updateCirProgress();
    }
  }

  function updateCirProgress() {
    const active = document.documentElement.getAttribute('data-active-topic') || 'circle';
    if (active !== 'circle') return;
    const count = Math.min(cirMilestones.size, CIR_TOTAL);
    const pct = Math.round((count / CIR_TOTAL) * 100);
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${CIR_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // Global 3-Topic Switcher (专题03 圆 / 专题02 相似 / 专题01 全等)
  // =========================================================================
  window.switchGeometryTopic = function (topic) {
    document.documentElement.setAttribute('data-active-topic', topic);
    document.querySelectorAll('[data-topic-switch]').forEach((btn) => {
      if (btn.classList.contains('topic-pill-btn')) {
        btn.classList.toggle('is-active', btn.getAttribute('data-topic-switch') === topic);
      }
    });

    const paneCir = document.getElementById('topic-pane-circle');
    const paneSim = document.getElementById('topic-pane-similarity');
    const paneCong = document.getElementById('topic-pane-congruence');
    const eyebrowEl = document.getElementById('page-eyebrow');
    const titleEl = document.getElementById('page-main-title');
    const subEl = document.getElementById('page-main-subtitle');
    const locEl = document.getElementById('roadmap-current-loc');

    document.querySelectorAll('[data-roadmap-grade]').forEach((col) => {
      const g = col.getAttribute('data-roadmap-grade');
      col.classList.toggle(
        'is-current',
        (topic === 'congruence' && g === '7') || ((topic === 'similarity' || topic === 'circle') && g === '9')
      );
    });

    paneCir?.classList.toggle('hidden', topic !== 'circle');
    paneSim?.classList.toggle('hidden', topic !== 'similarity');
    paneCong?.classList.toggle('hidden', topic !== 'congruence');

    if (topic === 'circle') {
      if (eyebrowEl) eyebrowEl.textContent = '对标 2024—2026 最新沪教版（五四学制）初中数学 · 九下中考综合压轴专题 03';
      if (titleEl) titleEl.textContent = '圆：从“垂径·圆周角动态直觉”到“切线破题与多解避坑”';
      if (subEl) {
        subEl.innerHTML =
          '圆是初中平面几何<strong>集大成的终极板块</strong>（串联全等 <code>HL</code>、勾股方程与相似射影）。本实验室支持 360° 拖动圆周点看优劣弧互补切换、上下移动弦演示双平行弦同侧/异侧双解、自由拖动圆外点看切线长激光钳与内外心对比。';
      }
      if (locEl) locEl.textContent = '当前坐标：九下第 31 章《圆》（中考几何综合压轴）';
      updateCirProgress();
      requestAnimationFrame(redrawCircleAll);
    } else if (topic === 'similarity') {
      if (eyebrowEl) eyebrowEl.textContent = '对标 2024—2026 最新沪教版（五四学制）初中数学 · 九上中考核心专题 02';
      if (titleEl) titleEl.textContent = '相似三角形：从“比例直觉”到“中考四大相似破题模型”';
      if (subEl) {
        subEl.innerHTML =
          '相似三角形是<strong>上海中考几何与二次函数压轴题（23/24/25题）的绝对核心</strong>。本实验室把易错的“上比全 vs 上比下”、面积比 <code>k²</code> 铺砖、正反 A 字翻转、母子乘积式、无平行作平行与一线三等角动点极值全部拆成可拖拽实验。';
      }
      if (locEl) locEl.textContent = '当前坐标：九上第 28 章《相似三角形》（中考核心板块）';
      window.dispatchEvent(new Event('themechange'));
    } else {
      if (eyebrowEl) eyebrowEl.textContent = '对标 2024—2026 最新沪教版（五四学制）初中数学 · 七下分水岭核心专题 01';
      if (titleEl) titleEl.textContent = '全等三角形：从“判定真相”到“四大破题辅助线”';
      if (subEl) {
        subEl.innerHTML =
          '新沪教版将《命题与证明》《等腰三角形》大幅前置至<strong>七年级下学期</strong>。本实验室用可拖拽的动态几何画布，把抽象的全等判定和“神来之笔”的辅助线拆成看得见、摸得着的旋转与翻折运动。';
      }
      if (locEl) locEl.textContent = '当前坐标：七下第 17 章《三角形》（全等分水岭）';
      window.dispatchEvent(new Event('themechange'));
    }
  };

  // =========================================================================
  // CIRCLE STAGE 1: 垂径定理（知二推三 & 拱桥方程）· 双平行弦双解 · 四量等价
  // =========================================================================
  const cir1State = {
    mode: 'chord', // 'chord' | 'parallel' | 'equiv'
    chordY: -3.0, // signed y in [-4.5, 4.5], R = 5.0 (negative = above center O, positive = below)
    bridgeMode: false,
    draggingChord: false,
    lastCenter: { x: 200, y: 165, unit: 24 },
    // Parallel chords: R=5, AB=8 (y = -3), CD=6 (y = -4 same side OR +4 opposite side)
    paraY2: -4.0,
    // Equiv: central angle alpha (30..85) comparing alpha vs 2*alpha
    equivAlpha: 52
  };

  function drawCirStage1() {
    const canvas = document.getElementById('canvas-cir1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const Rpx = Math.min(width, height) * 0.37;
    const unit = Rpx / 5; // R = 5.0 units
    const O = { x: width * 0.5, y: height * 0.51 };
    cir1State.lastCenter = { x: O.x, y: O.y, unit };

    drawCircleStroke(ctx, O.x, O.y, Rpx, colors.fg, 2.3);

    if (cir1State.mode === 'chord') {
      drawCir1Chord(ctx, O, Rpx, unit, colors);
    } else if (cir1State.mode === 'parallel') {
      drawCir1Parallel(ctx, O, Rpx, unit, colors);
    } else {
      drawCir1Equiv(ctx, O, Rpx, unit, colors);
    }
  }

  function drawCir1Chord(ctx, O, Rpx, unit, colors) {
    const yU = cir1State.chordY; // in [-4.5, 4.5]
    const d = Math.abs(yU);
    const halfL = Math.sqrt(Math.max(0, 25 - d * d));
    const hSag = 5 - d; // 拱高

    // Vertical diameter CD
    const Ctop = { x: O.x, y: O.y - Rpx };
    const Dbot = { x: O.x, y: O.y + Rpx };
    drawSegment(ctx, Ctop, Dbot, colors.border, 1.6, [5, 4]);

    const M = { x: O.x, y: O.y + yU * unit };
    const A = { x: O.x - halfL * unit, y: M.y };
    const B = { x: O.x + halfL * unit, y: M.y };

    // Highlight Golden Rt△OAM
    drawPolygonFill(ctx, [O, A, M], colors.emerald, 0.2);
    drawSegment(ctx, O, A, colors.emerald, 2.8);
    drawSegment(ctx, O, M, colors.amber, 2.8);
    drawSegment(ctx, A, B, colors.blue, 3.2);

    // Sagitta (拱高) highlight from M to nearer pole
    const pole = yU <= 0 ? Ctop : Dbot;
    drawSegment(ctx, M, pole, colors.coral, 3);

    if (d > 0.35) {
      drawRightAngleMark(ctx, M, O, B, 9, colors.amber);
    }

    drawPoint(ctx, O.x, O.y, 'O', colors.fg, { ox: 14, oy: 4 });
    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { ox: -15, oy: 0 });
    drawPoint(ctx, B.x, B.y, 'B (👆上下拖弦)', colors.blue, { draggable: true, ox: 46, oy: 0 });
    drawPoint(ctx, M.x, M.y, 'M', colors.amber, { ox: 13, oy: yU <= 0 ? 14 : -13, radius: 4 });
    drawPoint(ctx, pole.x, pole.y, yU <= 0 ? 'C(拱顶)' : 'D(弧顶)', colors.coral, {
      oy: yU <= 0 ? -14 : 16,
      radius: 4.5
    });

    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.emerald;
    ctx.fillText(cir1State.bridgeMode ? 'R (设半径)' : 'R = 5.0', (O.x + A.x) / 2 - 28, (O.y + A.y) / 2 + (yU <= 0 ? 12 : -10));
    ctx.fillStyle = colors.amber;
    ctx.fillText(
      cir1State.bridgeMode ? `d = R - ${hSag.toFixed(1)}` : `d = ${d.toFixed(2)}`,
      O.x + 8,
      (O.y + M.y) / 2
    );
    ctx.fillStyle = colors.blue;
    ctx.fillText(`半弦 = ${halfL.toFixed(2)}`, (A.x + M.x) / 2 - 20, M.y + (yU <= 0 ? -10 : 16));
    ctx.fillStyle = colors.coral;
    ctx.fillText(`拱高 h=${hSag.toFixed(2)}`, O.x + 8, (M.y + pole.y) / 2);
    ctx.restore();

    const box = document.getElementById('cir1-insight-box');
    if (box) {
      if (cir1State.bridgeMode) {
        box.innerHTML = `<strong style="color:${colors.coral}">🌉 赵州桥 / 隧道水位必考方程模型（给弦长与拱高，求半径 R）</strong>：<br>
        题目已知跨度 <code>AB = ${(2 * halfL).toFixed(2)}</code>（半弦 <code>AM = ${halfL.toFixed(2)}</code>）和拱高 <code>CM = h = ${hSag.toFixed(2)}</code>，偏不给半径！<br>
        <strong>破题铁律</strong>：设半径 <code>OA = OC = R</code>，则弦心距 <strong><code>OM = R - ${hSag.toFixed(2)}</code></strong>，钻进黄金直角△列勾股方程：
        <code>(R - ${hSag.toFixed(2)})² + ${halfL.toFixed(2)}² = R²</code>，展开后 <code>R²</code> 直接消掉，秒解一次方程得 <code>R = 5</code>！`;
      } else {
        box.innerHTML = `<strong style="color:${colors.emerald}">📐 垂径定理“黄金直角三角形”</strong>：遇弦必作弦心距 <code>OM ⊥ AB</code>！半弦 <code>AM = ${halfL.toFixed(2)}</code>、弦心距 <code>d = ${d.toFixed(2)}</code>、半径 <code>R = 5</code> 永远满足 <strong><code>d² + (AB/2)² = R²</code></strong>（${(d * d).toFixed(2)} + ${(halfL * halfL).toFixed(2)} = 25）！<br>
        ⚠️ <strong>“知二推三”大坑</strong>：推论“平分弦（<strong>不是直径</strong>）的直径垂直于弦”——被平分的弦绝不能是直径，因为任意两条直径都互相平分，但它们不一定垂直！`;
      }
    }
  }

  function drawCir1Parallel(ctx, O, Rpx, unit, colors) {
    // R = 5, AB = 8 at y1 = -3 (d1 = 3), CD = 6 at y2 = paraY2 (-4 same side -> +4 opp side)
    const y1 = -3.0;
    const half1 = 4.0;
    const y2 = cir1State.paraY2;
    const d2 = Math.abs(y2);
    const half2 = Math.sqrt(Math.max(0, 25 - d2 * d2));

    const M = { x: O.x, y: O.y + y1 * unit };
    const A = { x: O.x - half1 * unit, y: M.y };
    const B = { x: O.x + half1 * unit, y: M.y };

    const N = { x: O.x, y: O.y + y2 * unit };
    const C = { x: O.x - half2 * unit, y: N.y };
    const D = { x: O.x + half2 * unit, y: N.y };

    // Shaded band between parallel chords AB and CD
    drawPolygonFill(ctx, [A, B, D, C], y2 < 0 ? colors.amber : colors.coral, 0.16);

    // Center perpendicular line MN
    drawSegment(ctx, { x: O.x, y: O.y - Rpx }, { x: O.x, y: O.y + Rpx }, colors.border, 1.5, [4, 4]);
    drawSegment(ctx, M, N, colors.emerald, 3.4);

    // Radii OA and OC
    drawSegment(ctx, O, A, colors.blue, 2, [4, 3]);
    drawSegment(ctx, O, C, colors.coral, 2, [4, 3]);

    // Chords AB and CD
    drawSegment(ctx, A, B, colors.blue, 3);
    drawSegment(ctx, C, D, colors.coral, 3);

    drawPoint(ctx, O.x, O.y, 'O(R=5)', colors.fg, { ox: 26, oy: 4 });
    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { ox: -14, oy: 0 });
    drawPoint(ctx, B.x, B.y, 'B (弦AB=8, 距圆心3)', colors.blue, { ox: 60, oy: 4 });
    drawPoint(ctx, C.x, C.y, 'C', colors.coral, { ox: -14, oy: 0 });
    drawPoint(ctx, D.x, D.y, 'D (弦CD=6, 距圆心4)', colors.coral, { ox: 60, oy: y2 < 0 ? -6 : 6 });

    const dist = Math.abs(y2 - y1);
    ctx.save();
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillStyle = colors.emerald;
    ctx.fillText(`两弦距离 MN = ${dist.toFixed(1)}`, O.x - 115, (M.y + N.y) / 2);
    ctx.restore();

    const box = document.getElementById('cir1-insight-box');
    if (box) {
      const isSame = y2 < 0;
      box.innerHTML = isSame
        ? `<strong style="color:${colors.amber}">⚠️ 情况①：双平行弦在圆心【同侧】⇒ 距离相减！</strong><br>
           半径 <code>R = 5</code>，弦 <code>AB = 8 ⇒ d₁ = √(5²-4²) = 3</code>；弦 <code>CD = 6 ⇒ d₂ = √(5²-3²) = 4</code>。<br>
           当两弦都在圆心上方时，间距 <strong><code>MN = d₂ - d₁ = 4 - 3 = 1</code></strong>！点上方按钮把红弦滑到圆心下方看第二种答案！`
        : `<strong style="color:${colors.coral}">⚠️ 情况②：双平行弦在圆心【异侧】⇒ 距离相加！</strong><br>
           当两弦分别在圆心 O 上下两侧时，间距瞬间变成 <strong><code>MN = d₂ + d₁ = 4 + 3 = 7</code></strong>！<br>
           📌 <strong>中考铁律</strong>：无图圆题只要出现“两条平行弦求距离 / 求圆内接梯形高”，<strong>100% 要分圆心同侧（d₂-d₁）与异侧（d₂+d₁）写双解</strong>！`;
    }
  }

  function drawCir1Equiv(ctx, O, Rpx, unit, colors) {
    const alpha = cir1State.equivAlpha * DEG;
    const baseAng = -90 * DEG;
    const A = { x: O.x + Rpx * Math.cos(baseAng - alpha), y: O.y + Rpx * Math.sin(baseAng - alpha) };
    const E = { x: O.x + Rpx * Math.cos(baseAng), y: O.y + Rpx * Math.sin(baseAng) };
    const C = { x: O.x + Rpx * Math.cos(baseAng + alpha), y: O.y + Rpx * Math.sin(baseAng + alpha) };

    drawPolygonFill(ctx, [O, A, E], colors.blue, 0.14);
    drawPolygonFill(ctx, [O, E, C], colors.blue, 0.14);
    drawPolygonFill(ctx, [A, E, C], colors.amber, 0.18);

    drawSegment(ctx, O, A, colors.fg, 2);
    drawSegment(ctx, O, E, colors.fg, 2, [4, 3]);
    drawSegment(ctx, O, C, colors.fg, 2);

    // Two equal sub-chords AE and EC vs doubled-angle chord AC
    drawSegment(ctx, A, E, colors.blue, 3);
    drawSegment(ctx, E, C, colors.blue, 3);
    drawSegment(ctx, A, C, colors.coral, 3.2);

    drawAngleArc(ctx, O, A, E, 26, colors.blue, `${cir1State.equivAlpha}°`);
    drawAngleArc(ctx, O, E, C, 30, colors.blue, `${cir1State.equivAlpha}°`);

    drawPoint(ctx, O.x, O.y, 'O', colors.fg, { oy: 18 });
    drawPoint(ctx, A.x, A.y, 'A', colors.blue, { ox: -14, oy: -6 });
    drawPoint(ctx, E.x, E.y, 'E (弧中点)', colors.amber, { oy: -15 });
    drawPoint(ctx, C.x, C.y, 'C', colors.blue, { ox: 14, oy: -6 });

    const singleChord = 2 * 5 * Math.sin(alpha / 2);
    const doubleChord = 2 * 5 * Math.sin(alpha);
    const box = document.getElementById('cir1-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.primary}">🔄 圆心角·弧·弦·弦心距“四量等价” &amp; 倍角假命题打假！</strong><br>
      同圆或等圆中：相等的圆心角（两个 <code>${cir1State.equivAlpha}°</code>）必对相等的弧（<code>弧AE = 弧EC</code>）和相等的弦（<code>AE = EC = ${singleChord.toFixed(2)}</code>）。<br>
      ⚠️ <strong>经典是非题陷阱</strong>：“圆心角翻倍（<code>${2 * cir1State.equivAlpha}°</code>），所对弦长也翻倍吗？”看画布里的 <code>△AEC</code>：两边之和大于第三边 <strong><code>AC(${doubleChord.toFixed(2)}) &lt; AE + EC(${(2 * singleChord).toFixed(2)}) = 2AE</code></strong>！<strong>弧长会翻倍，但弦长永远小于 2 倍！</strong>`;
    }
  }

  function initCirStage1() {
    document.querySelectorAll('.cir1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        cir1State.mode = btn.getAttribute('data-cir1');
        document.querySelectorAll('.cir1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.querySelectorAll('.cir1-pane').forEach((p) => p.classList.toggle('hidden', p.id !== `cir1-pane-${cir1State.mode}`));
        markCirMilestone('cir1_exp');
        drawCirStage1();
      });
    });

    const dSlider = document.getElementById('cir1-d');
    const dVal = document.getElementById('cir1-d-val');
    const syncD = () => {
      if (dSlider) dSlider.value = cir1State.chordY;
      if (dVal) dVal.textContent = `d = ${Math.abs(cir1State.chordY).toFixed(1)}`;
    };

    dSlider?.addEventListener('input', () => {
      cir1State.chordY = parseFloat(dSlider.value);
      syncD();
      markCirMilestone('cir1_exp');
      drawCirStage1();
    });

    const btnBridge = document.getElementById('btn-cir1-bridge');
    btnBridge?.addEventListener('click', () => {
      cir1State.bridgeMode = !cir1State.bridgeMode;
      cir1State.chordY = -3.0;
      syncD();
      btnBridge.classList.toggle('is-active', cir1State.bridgeMode);
      markCirMilestone('cir1_exp');
      drawCirStage1();
    });

    document.getElementById('btn-cir1-same')?.addEventListener('click', () => {
      animateVal(() => cir1State.paraY2, (v) => (cir1State.paraY2 = v), -4.0, 480, drawCirStage1);
    });
    document.getElementById('btn-cir1-opp')?.addEventListener('click', () => {
      animateVal(() => cir1State.paraY2, (v) => (cir1State.paraY2 = v), 4.0, 560, drawCirStage1);
      markCirMilestone('cir1_exp');
    });

    const eqEl = document.getElementById('cir1-equiv-ang');
    const eqVal = document.getElementById('cir1-equiv-val');
    eqEl?.addEventListener('input', () => {
      cir1State.equivAlpha = parseFloat(eqEl.value);
      if (eqVal) eqVal.textContent = `${Math.round(cir1State.equivAlpha)}° vs ${2 * Math.round(cir1State.equivAlpha)}°`;
      drawCirStage1();
    });

    const canvas = document.getElementById('canvas-cir1');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        if (cir1State.mode !== 'chord') return;
        const r = canvas.getBoundingClientRect();
        const y = e.clientY - r.top;
        const chordScreenY = cir1State.lastCenter.y + cir1State.chordY * cir1State.lastCenter.unit;
        if (Math.abs(y - chordScreenY) <= 28) {
          cir1State.draggingChord = true;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!cir1State.draggingChord) return;
        const r = canvas.getBoundingClientRect();
        const y = e.clientY - r.top;
        let yU = (y - cir1State.lastCenter.y) / (cir1State.lastCenter.unit || 1);
        yU = Math.max(-4.5, Math.min(4.5, yU));
        cir1State.chordY = yU;
        syncD();
        markCirMilestone('cir1_exp');
        drawCirStage1();
      });

      const stop = () => (cir1State.draggingChord = false);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // CIRCLE STAGE 2: 圆周角 360° 动态拖拽实验室（优劣弧切换·直径直角·内接四边形）
  // =========================================================================
  const cir2State = {
    mode: 'inscribed', // 'inscribed' | 'diameter' | 'cyclic'
    centralDeg: 110, // 2*theta -> theta = 55°
    pDeg: -62, // screen angle in deg (-90 is top, +90 is bottom)
    showProofAux: true,
    cyclicADeg: -118, // draggable vertex A of cyclic quad
    draggingP: false,
    lastCircle: { x: 200, y: 165, r: 115 }
  };

  function drawCirStage2() {
    const canvas = document.getElementById('canvas-cir2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const Rpx = Math.min(width, height) * 0.37;
    const O = { x: width * 0.5, y: height * 0.51 };
    cir2State.lastCircle = { x: O.x, y: O.y, r: Rpx };

    if (cir2State.mode === 'inscribed') {
      drawCir2Inscribed(ctx, O, Rpx, colors);
    } else if (cir2State.mode === 'diameter') {
      drawCir2Diameter(ctx, O, Rpx, colors);
    } else {
      drawCir2Cyclic(ctx, O, Rpx, colors);
    }
  }

  function drawCir2Inscribed(ctx, O, Rpx, colors) {
    const theta = cir2State.centralDeg / 2;
    const angB = 90 - theta;
    const angA = 90 + theta;

    // Highlight minor arc AB (bottom) in coral and major arc (upper) in blue
    ctx.save();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = colors.blue;
    ctx.beginPath();
    ctx.arc(O.x, O.y, Rpx, angA * DEG, angB * DEG, false);
    ctx.stroke();

    ctx.strokeStyle = colors.coral;
    ctx.beginPath();
    ctx.arc(O.x, O.y, Rpx, angB * DEG, angA * DEG, false);
    ctx.stroke();
    ctx.restore();

    const ptAt = (deg) => ({ x: O.x + Rpx * Math.cos(deg * DEG), y: O.y + Rpx * Math.sin(deg * DEG) });
    const A = ptAt(angA);
    const B = ptAt(angB);

    // Avoid P sitting right on top of A or B
    let pDeg = wrapDeg(cir2State.pDeg);
    const distFromBot = Math.abs(wrapDeg(pDeg - 90));
    if (Math.abs(distFromBot - theta) < 5) {
      pDeg = distFromBot < theta ? 90 + Math.sign(wrapDeg(pDeg - 90) || 1) * Math.max(0, theta - 6) : pDeg - 6;
    }
    const P = ptAt(pDeg);
    const isMinor = Math.abs(wrapDeg(pDeg - 90)) < theta;

    // Central angle ∠AOB and chord AB
    drawPolygonFill(ctx, [O, A, B], colors.amber, 0.12);
    drawSegment(ctx, O, A, colors.amber, 2.2);
    drawSegment(ctx, O, B, colors.amber, 2.2);
    drawSegment(ctx, A, B, colors.muted, 1.8, [4, 4]);
    drawAngleArc(ctx, O, B, A, 22, colors.amber, `${Math.round(cir2State.centralDeg)}°`);

    // Inscribed angle ∠APB
    const pCol = isMinor ? colors.coral : colors.emerald;
    drawPolygonFill(ctx, [P, A, B], pCol, 0.16);
    drawSegment(ctx, P, A, pCol, 2.8);
    drawSegment(ctx, P, B, pCol, 2.8);

    const pAngleVal = isMinor ? 180 - theta : theta;
    drawAngleArc(ctx, P, A, B, 26, pCol, `${pAngleVal.toFixed(1).replace(/\.0$/, '')}°`);

    // Proof case auxiliary diameter PQ when P is on major arc
    let proofCaseText = '';
    if (!isMinor && cir2State.showProofAux) {
      const qDeg = wrapDeg(pDeg + 180);
      const Q = ptAt(qDeg);
      drawSegment(ctx, P, Q, colors.primary, 1.8, [5, 4]);
      drawPoint(ctx, Q.x, Q.y, 'Q(辅助直径)', colors.primary, { radius: 3.5, oy: 16 });

      const qDistBot = Math.abs(wrapDeg(qDeg - 90));
      if (Math.abs(qDistBot - theta) < 4.5) {
        proofCaseText = '当前触发【课本证明情况①：圆心恰好在圆周角一边上】⇒ 等腰△外角等于两底角之和，一步证毕！';
      } else if (qDistBot < theta) {
        proofCaseText = '当前触发【课本证明情况②：圆心在圆周角内部】⇒ 作直径 PQ 把角劈成两半，转化为两个情况①相加！';
      } else {
        proofCaseText = '当前触发【课本证明情况③：圆心在圆周角外部】⇒ 作直径 PQ 构造大角减小角，转化为两个情况①相减！';
      }
    }

    drawPoint(ctx, O.x, O.y, 'O', colors.fg, { oy: -14 });
    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { ox: -16, oy: 12 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { ox: 16, oy: 12 });
    drawPoint(ctx, P.x, P.y, 'P (👆绕圆拖我360°)', pCol, {
      draggable: true,
      radius: 6.5,
      oy: P.y < O.y ? -16 : 18
    });

    const box = document.getElementById('cir2-insight-box');
    if (box) {
      if (!isMinor) {
        box.innerHTML = `<strong style="color:${colors.emerald}">✅ 点 P 在优弧上：圆周角恒等于圆心角的一半！</strong><br>
        随便在上方蓝弧拖动点 P：不管 <code>△APB</code> 怎么歪斜，<code>∠APB = ½∠AOB = ${pAngleVal.toFixed(1).replace(/\.0$/, '')}°</code> 纹丝不动（同弧所对圆周角全部相等）！<br>
        ${proofCaseText ? `<span class="text-xs opacity-85">🔍 ${proofCaseText}</span><br>` : ''}
        👉 <strong>继续把点 P 往下拖过 A 或 B 滑进底部红弧试试！</strong>`;
      } else {
        box.innerHTML = `<strong style="color:${colors.coral}">⚡ 警报！点 P 滑进底部劣弧：角度突变为互补角 <code>180° - ${theta}° = ${180 - theta}°</code>！</strong><br>
        此时点 P 对的是上方优弧（圆心角 <code>360° - ${cir2State.centralDeg}° = ${360 - cir2State.centralDeg}°</code> 的一半）！<br>
        ⚠️ <strong>上海填空必考无图双解坑</strong>：若题目没画图，只说“半径为 R 的圆中，长为 R 的弦所对的圆周角是多少度？”，圆心角是 60°，圆周角必答 <strong><code>30° 或 150°</code></strong> 两解！`;
      }
    }
  }

  function drawCir2Diameter(ctx, O, Rpx, colors) {
    drawCircleStroke(ctx, O.x, O.y, Rpx, colors.fg, 2.3);
    const A = { x: O.x - Rpx, y: O.y };
    const B = { x: O.x + Rpx, y: O.y };

    let pDeg = wrapDeg(cir2State.pDeg);
    if (Math.abs(pDeg) < 12) pDeg = -25;
    if (Math.abs(Math.abs(pDeg) - 180) < 12) pDeg = -155;
    const P = { x: O.x + Rpx * Math.cos(pDeg * DEG), y: O.y + Rpx * Math.sin(pDeg * DEG) };

    drawPolygonFill(ctx, [A, B, P], colors.emerald, 0.16);
    drawSegment(ctx, A, B, colors.amber, 3.2);
    drawSegment(ctx, P, A, colors.emerald, 2.8);
    drawSegment(ctx, P, B, colors.emerald, 2.8);
    drawSegment(ctx, O, P, colors.blue, 2.2, [5, 3]);

    drawRightAngleMark(ctx, P, A, B, 11, colors.emerald);

    drawPoint(ctx, O.x, O.y, 'O (OA=OB=OP)', colors.blue, { oy: 18 });
    drawPoint(ctx, A.x, A.y, 'A', colors.amber, { ox: -15, oy: 0 });
    drawPoint(ctx, B.x, B.y, 'B (直径)', colors.amber, { ox: 26, oy: 0 });
    drawPoint(ctx, P.x, P.y, 'P (恒为 90°！👆拖我)', colors.emerald, {
      draggable: true,
      radius: 6.5,
      oy: P.y < O.y ? -16 : 18
    });

    const box = document.getElementById('cir2-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.emerald}">📐 泰勒斯半圆定理（遇直径，构直角！）</strong>：<br>
      直径 <code>AB</code> 所对的圆心角是平角 <code>180°</code>，所以圆周上任意一点 P 对直径张开的圆周角<strong>永远是 90° 直角</strong>！<br>
      🔗 <strong>跨章节顿悟</strong>：看虚线半径 <code>OP = OA = OB = ½AB</code>——这不就是<strong>八年级上册第22章“直角三角形斜边上的中线等于斜边的一半”</strong>最直观的几何真身吗！反过来，只要看见直角三角形，它的斜边就自带一个隐形外接圆！`;
    }
  }

  function drawCir2Cyclic(ctx, O, Rpx, colors) {
    drawCircleStroke(ctx, O.x, O.y, Rpx, colors.fg, 2.3);
    const ptAt = (deg) => ({ x: O.x + Rpx * Math.cos(deg * DEG), y: O.y + Rpx * Math.sin(deg * DEG) });

    let aDeg = Math.max(-165, Math.min(-55, cir2State.cyclicADeg));
    const A = ptAt(aDeg);
    const B = ptAt(145);
    const C = ptAt(38);
    const D = ptAt(-32);

    // Exterior extension ray BC past C to E
    const bcLen = Math.hypot(C.x - B.x, C.y - B.y) || 1;
    const E = { x: C.x + ((C.x - B.x) / bcLen) * 58, y: C.y + ((C.y - B.y) / bcLen) * 58 };

    drawPolygonFill(ctx, [A, B, C, D], colors.blue, 0.13);
    drawSegment(ctx, A, B, colors.fg, 2.5);
    drawSegment(ctx, B, C, colors.fg, 2.5);
    drawSegment(ctx, C, D, colors.fg, 2.5);
    drawSegment(ctx, D, A, colors.fg, 2.5);
    drawSegment(ctx, C, E, colors.coral, 2.4, [5, 3]);

    // Exact interior angle at A (between AB and AD)
    const angleBetween = (V, P1, P2) => {
      const v1x = P1.x - V.x, v1y = P1.y - V.y;
      const v2x = P2.x - V.x, v2y = P2.y - V.y;
      const dot = v1x * v2x + v1y * v2y;
      const m = (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)) || 1;
      return Math.acos(Math.max(-1, Math.min(1, dot / m))) * RAD;
    };

    const angA = Math.round(angleBetween(A, B, D));
    const angC = 180 - angA;

    drawAngleArc(ctx, A, B, D, 22, colors.blue, `${angA}°`);
    drawAngleArc(ctx, C, D, B, 22, colors.amber, `${angC}°`);
    drawAngleArc(ctx, C, E, D, 24, colors.coral, `外角${angA}°`);

    drawPoint(ctx, A.x, A.y, 'A (👆拖我滑动)', colors.blue, { draggable: true, radius: 6.5, oy: -15 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { ox: -15, oy: 10 });
    drawPoint(ctx, C.x, C.y, 'C', colors.amber, { oy: 18 });
    drawPoint(ctx, D.x, D.y, 'D', colors.fg, { ox: 15, oy: -6 });
    drawPoint(ctx, E.x, E.y, 'E', colors.coral, { radius: 3.5, ox: 12, oy: 6 });

    const box = document.getElementById('cir2-insight-box');
    if (box) {
      box.innerHTML = `<strong style="color:${colors.blue}">🔄 圆内接四边形两大神技（拖动点 A 验证）：</strong><br>
      1. <strong>对角永远互补</strong>：<code>∠A(${angA}°)</code> 所对弧 + <code>∠C(${angC}°)</code> 所对弧恰好拼成整圆 <code>360°</code>，所以 <strong><code>∠A + ∠C = ½ × 360° = 180°</code></strong>！<br>
      2. <strong>外角等于内对角</strong>：因为 <code>∠BCD + ∠DCE = 180°</code>，立刻推出 <strong style="color:${colors.coral}">外角 ∠DCE = ∠A = ${angA}°</strong>（中考压轴题在圆里构造“反 A 字相似”的第一跳板）！`;
    }
  }

  function initCirStage2() {
    document.querySelectorAll('.cir2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        cir2State.mode = btn.getAttribute('data-cir2');
        document.querySelectorAll('.cir2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('cir2-pane-inscribed')?.classList.toggle('hidden', cir2State.mode !== 'inscribed');
        markCirMilestone('cir2_exp');
        drawCirStage2();
      });
    });

    const cSlider = document.getElementById('cir2-central');
    const cVal = document.getElementById('cir2-central-val');
    cSlider?.addEventListener('input', () => {
      cir2State.centralDeg = parseFloat(cSlider.value);
      if (cVal) cVal.textContent = `${Math.round(cir2State.centralDeg)}° (圆周角 ${cir2State.centralDeg / 2}°)`;
      drawCirStage2();
    });

    document.getElementById('btn-cir2-major')?.addEventListener('click', () => {
      animateVal(() => cir2State.pDeg, (v) => (cir2State.pDeg = v), -62, 500, drawCirStage2);
    });
    document.getElementById('btn-cir2-minor')?.addEventListener('click', () => {
      animateVal(() => cir2State.pDeg, (v) => (cir2State.pDeg = v), 90, 520, drawCirStage2);
      markCirMilestone('cir2_exp');
    });

    const btnAux = document.getElementById('btn-cir2-aux');
    btnAux?.addEventListener('click', () => {
      cir2State.showProofAux = !cir2State.showProofAux;
      btnAux.classList.toggle('is-active', cir2State.showProofAux);
      drawCirStage2();
    });

    const canvas = document.getElementById('canvas-cir2');
    if (canvas) {
      const getAng = (e) => {
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left - cir2State.lastCircle.x;
        const y = e.clientY - r.top - cir2State.lastCircle.y;
        return Math.atan2(y, x) * RAD;
      };

      canvas.addEventListener('pointerdown', (e) => {
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x: cx, y: cy, r: R } = cir2State.lastCircle;
        const targetDeg = cir2State.mode === 'cyclic' ? cir2State.cyclicADeg : cir2State.pDeg;
        const px = cx + R * Math.cos(targetDeg * DEG);
        const py = cy + R * Math.sin(targetDeg * DEG);
        if (Math.hypot(x - px, y - py) <= 36) {
          cir2State.draggingP = true;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!cir2State.draggingP) return;
        const deg = getAng(e);
        if (cir2State.mode === 'cyclic') {
          cir2State.cyclicADeg = Math.max(-165, Math.min(-55, deg));
        } else {
          cir2State.pDeg = deg;
        }
        markCirMilestone('cir2_exp');
        drawCirStage2();
      });

      const stop = () => (cir2State.draggingP = false);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // CIRCLE STAGE 3: 切线长激光钳 · 外心 vs 内心对比 · 正多边形与圆
  // =========================================================================
  const cir3State = {
    mode: 'tangent', // 'tangent' | 'centers' | 'polygon'
    // Tangent external point P in units relative to O (R = 4.0)
    px: 8.2,
    py: 0.0,
    showTanAux: true,
    draggingTanP: false,
    lastTanO: { x: 140, y: 165, unit: 22 },
    // Centers comparison
    centerSub: 'circum', // 'circum' | 'inscribed'
    circumApex: 90, // ∠BAC from 52° (acute) -> 90° (right: O on hypotenuse midpoint!) -> 124° (obtuse: O outside!)
    inscribedPreset: '6-8-10', // '3-4-5' | '6-8-10' | '5-12-13'
    // Regular polygon n
    polyN: 6
  };

  function drawCirStage3() {
    const canvas = document.getElementById('canvas-cir3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (cir3State.mode === 'tangent') drawCir3Tangent(ctx, width, height, colors);
    else if (cir3State.mode === 'centers') drawCir3Centers(ctx, width, height, colors);
    else drawCir3Polygon(ctx, width, height, colors);
  }

  function drawCir3Tangent(ctx, width, height, colors) {
    const R = 4.0;
    const unit = Math.min((width - 70) / 14.5, (height - 60) / 9.2, 26);
    const O = { x: Math.max(unit * 4.5 + 16, width * 0.31), y: height * 0.52 };
    cir3State.lastTanO = { x: O.x, y: O.y, unit };

    const Rpx = R * unit;
    drawCircleStroke(ctx, O.x, O.y, Rpx, colors.fg, 2.3);

    const P = { x: O.x + cir3State.px * unit, y: O.y + cir3State.py * unit };
    const d = Math.hypot(cir3State.px, cir3State.py);
    const box = document.getElementById('cir3-insight-box');

    if (d < R - 0.12) {
      drawSegment(ctx, O, P, colors.error, 2, [4, 3]);
      drawPoint(ctx, O.x, O.y, 'O(R=4)', colors.fg, { oy: 18 });
      drawPoint(ctx, P.x, P.y, `P(圆内 d=${d.toFixed(1)}<4) 👆拖出圆外`, colors.error, { draggable: true, radius: 6.5, oy: -16 });
      if (box) {
        box.innerHTML = `<strong style="color:${colors.error}">📍 点 P 在圆内（<code>OP = ${d.toFixed(2)} &lt; R = 4</code>）</strong>：过圆内一点作不出任何切线（0 条切线，任一过 P 的直线都与圆相交于两点）！把黄点 P 往右拖出圆外试试！`;
      }
      return;
    }

    const psi = Math.atan2(P.y - O.y, P.x - O.x);
    const beta = Math.acos(Math.min(1, R / d));
    const A = { x: O.x + Rpx * Math.cos(psi - beta), y: O.y + Rpx * Math.sin(psi - beta) };
    const B = { x: O.x + Rpx * Math.cos(psi + beta), y: O.y + Rpx * Math.sin(psi + beta) };

    if (cir3State.showTanAux && d > R + 0.15) {
      drawPolygonFill(ctx, [O, A, P], colors.blue, 0.13);
      drawPolygonFill(ctx, [O, B, P], colors.amber, 0.13);
      drawSegment(ctx, O, A, colors.blue, 2.4);
      drawSegment(ctx, O, B, colors.blue, 2.4);
      drawSegment(ctx, O, P, colors.emerald, 2.4);
      drawSegment(ctx, A, B, colors.coral, 2.4, [5, 3]);

      drawRightAngleMark(ctx, A, O, P, 9, colors.blue);
      drawRightAngleMark(ctx, B, O, P, 9, colors.blue);

      // Foot H where OP ⊥ AB: OH = R² / d
      const ohPx = ((R * R) / d) * unit;
      const H = { x: O.x + ohPx * Math.cos(psi), y: O.y + ohPx * Math.sin(psi) };
      drawRightAngleMark(ctx, H, A, P, 8, colors.coral);
      drawPoint(ctx, H.x, H.y, 'H', colors.coral, { radius: 3.8, oy: -13 });
    }

    drawSegment(ctx, P, A, colors.amber, 3);
    drawSegment(ctx, P, B, colors.amber, 3);

    const paLen = Math.sqrt(Math.max(0, d * d - R * R));
    drawPoint(ctx, O.x, O.y, 'O(R=4)', colors.fg, { ox: -18, oy: 16 });
    drawPoint(ctx, A.x, A.y, 'A(切点)', colors.blue, { oy: -15 });
    drawPoint(ctx, B.x, B.y, 'B(切点)', colors.blue, { oy: 17 });
    drawPoint(ctx, P.x, P.y, `P (PA=PB=${paLen.toFixed(2)}) 👆自由拖我`, colors.amber, {
      draggable: true,
      radius: 6.5,
      oy: -16
    });

    if (box) {
      const oh = (R * R) / d;
      box.innerHTML = `<strong style="color:${colors.emerald}">⚡ 一张切线长母图串联初中三年几何！</strong>（当前 <code>OP = ${d.toFixed(2)}</code>，<code>PA = PB = ${paLen.toFixed(2)}</code>）：<br>
      1. <strong>见切点连半径得垂直</strong>：<code>OA ⊥ PA</code>、<code>OB ⊥ PB</code>（证切线口诀：有交点<strong>连半径证垂直</strong>，无交点<strong>作垂直证半径</strong>）；<br>
      2. <strong>八上 HL 全等 + 七下三线合一</strong>：<code>Rt△OAP ≌ Rt△OBP (HL)</code> ⇒ <code>PA = PB</code>，<code>PO</code> 平分 <code>∠APB</code> 且<strong>垂直平分切点弦 AB</strong>；<br>
      3. <strong>九上射影相似联动</strong>：在 <code>Rt△OAP</code> 中斜边高 <code>AH ⊥ OP</code> ⇒ <strong><code>OA² = OH · OP</code></strong>（<code>16 = ${oh.toFixed(2)} × ${d.toFixed(2)}</code>）！`;
    }
  }

  function drawCir3Centers(ctx, width, height, colors) {
    const box = document.getElementById('cir3-insight-box');

    if (cir3State.centerSub === 'circum') {
      // Base BC fixed horizontally, ∠BAC = circumApex (52..124)
      // By inscribed angle theorem: chord BC = 2R sinA -> circumradius R = (BC/2)/sinA, center O at y_O = y_BC - (BC/2)/tanA!
      const halfBC = Math.min(width * 0.25, 86);
      const angA = cir3State.circumApex * DEG;
      const baseY = height * 0.62;
      const mx = width * 0.5;
      const B = { x: mx - halfBC, y: baseY };
      const C = { x: mx + halfBC, y: baseY };

      const Rpx = halfBC / Math.sin(angA);
      const Oy = baseY - halfBC / Math.tan(angA);
      const O = { x: mx, y: Oy };

      // Place vertex A slightly asymmetric on upper major arc so it's not trivially isosceles!
      const offsetAng = -106 * DEG;
      const A = { x: O.x + Rpx * Math.cos(offsetAng), y: O.y + Rpx * Math.sin(offsetAng) };

      drawCircleStroke(ctx, O.x, O.y, Rpx, colors.blue, 2.2);
      drawPolygonFill(ctx, [A, B, C], colors.blue, 0.13);

      // Perpendicular bisector of BC and AB
      drawSegment(ctx, { x: mx, y: baseY + 18 }, { x: mx, y: Math.min(Oy - 18, A.y + 10) }, colors.amber, 1.5, [4, 4]);
      const midAB = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
      drawSegment(ctx, midAB, O, colors.amber, 1.5, [4, 4]);

      // Equal radii OA = OB = OC = R
      drawSegment(ctx, O, A, colors.emerald, 2, [4, 3]);
      drawSegment(ctx, O, B, colors.emerald, 2, [4, 3]);
      drawSegment(ctx, O, C, colors.emerald, 2, [4, 3]);

      drawSegment(ctx, A, B, colors.fg, 2.6);
      drawSegment(ctx, B, C, colors.fg, 2.6);
      drawSegment(ctx, C, A, colors.fg, 2.6);

      if (Math.abs(cir3State.circumApex - 90) <= 1.5) {
        drawRightAngleMark(ctx, A, B, C, 11, colors.emerald);
      } else {
        drawAngleArc(ctx, A, B, C, 22, colors.coral, `${Math.round(cir3State.circumApex)}°`);
      }

      const locTag =
        Math.abs(cir3State.circumApex - 90) <= 1.5
          ? 'O (外心恰在斜边中点！)'
          : cir3State.circumApex < 90
          ? 'O (锐角△外心在内部)'
          : 'O (钝角△外心跑到外部！)';

      drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: -14 });
      drawPoint(ctx, B.x, B.y, 'B', colors.fg, { ox: -14, oy: 12 });
      drawPoint(ctx, C.x, C.y, 'C', colors.fg, { ox: 14, oy: 12 });
      drawPoint(ctx, O.x, O.y, locTag, colors.coral, { radius: 6, oy: cir3State.circumApex >= 89 ? 20 : -14 });

      if (box) {
        box.innerHTML = `<strong style="color:${colors.blue}">🔵 外接圆与【外心 O】：三边垂直平分线交点（到三顶点距离相等 OA=OB=OC=R）</strong>！<br>
        拖动顶角 <code>∠BAC</code> 滑块看外心搬家：锐角△在<strong>内部</strong> → <strong>直角△恰好落在斜边中点（<code>R = ½斜边</code>）</strong> → 钝角△跑到<strong>三角形外部</strong>！（千万别默认外心一定在三角形里面！）`;
      }
    } else {
      // Right triangle incircle: r = (a + b - c) / 2
      const map = { '3-4-5': [3, 4, 5], '6-8-10': [6, 8, 10], '5-12-13': [5, 12, 13] };
      const [a, b, c] = map[cir3State.inscribedPreset] || [6, 8, 10];
      const r = (a + b - c) / 2;

      const scale = Math.min((width - 110) / b, (height - 82) / a, 28);
      const C = { x: (width - b * scale) / 2, y: height - 46 };
      const B = { x: C.x, y: C.y - a * scale };
      const A = { x: C.x + b * scale, y: C.y };
      const I = { x: C.x + r * scale, y: C.y - r * scale };

      // Corner r x r square
      const D_bc = { x: C.x, y: C.y - r * scale };
      const E_ac = { x: C.x + r * scale, y: C.y };
      // Foot F on hypotenuse AB at distance b-r from A
      const uAB = { x: (B.x - A.x) / (c * scale), y: (B.y - A.y) / (c * scale) };
      const F_ab = { x: A.x + uAB.x * (b - r) * scale, y: A.y + uAB.y * (b - r) * scale };

      drawPolygonFill(ctx, [C, E_ac, I, D_bc], colors.emerald, 0.22);
      drawCircleStroke(ctx, I.x, I.y, r * scale, colors.amber, 2.5);

      // Color-coded equal tangent pairs!
      drawSegment(ctx, C, D_bc, colors.emerald, 3.2);
      drawSegment(ctx, C, E_ac, colors.emerald, 3.2);
      drawSegment(ctx, B, D_bc, colors.blue, 3.2);
      drawSegment(ctx, B, F_ab, colors.blue, 3.2);
      drawSegment(ctx, A, E_ac, colors.coral, 3.2);
      drawSegment(ctx, A, F_ab, colors.coral, 3.2);

      // Radii to tangency points
      drawSegment(ctx, I, D_bc, colors.emerald, 1.8, [4, 3]);
      drawSegment(ctx, I, E_ac, colors.emerald, 1.8, [4, 3]);
      drawSegment(ctx, I, F_ab, colors.amber, 1.8, [4, 3]);
      drawRightAngleMark(ctx, C, B, A, 9, colors.emerald);

      drawPoint(ctx, C.x, C.y, 'C(90°)', colors.fg, { ox: -18, oy: 14 });
      drawPoint(ctx, B.x, B.y, `B(a=${a})`, colors.blue, { oy: -14 });
      drawPoint(ctx, A.x, A.y, `A(b=${b})`, colors.coral, { oy: 16 });
      drawPoint(ctx, I.x, I.y, `内心 I (r=${r})`, colors.amber, { ox: 34, oy: -10 });
      drawPoint(ctx, F_ab.x, F_ab.y, 'F', colors.fg, { radius: 4, ox: 12, oy: -10 });

      if (box) {
        box.innerHTML = `<strong style="color:${colors.amber}">🟠 内切圆与【内心 I】：三条角平分线交点（到三边距离相等 = r）</strong>！<br>
        看颜色拼图秒懂直角△内切圆公式：左下角是边长为 <strong style="color:${colors.emerald}">r = ${r}</strong> 的小正方形；蓝切线长 <code>BD = BF = ${a} - r = ${a - r}</code>，红切线长 <code>AE = AF = ${b} - r = ${b - r}</code>，两段拼成斜边 <code>(${a}-r) + (${b}-r) = ${c}</code> ⇒ <strong><code>r = (a + b - c) / 2 = (${a}+${b}-${c})/2 = ${r}</code></strong>！（任意△通用面积法：<code>S = ½(a+b+c)r</code>）。`;
      }
    }
  }

  function drawCir3Polygon(ctx, width, height, colors) {
    const n = cir3State.polyN;
    const Rpx = Math.min(width, height) * 0.36;
    const O = { x: width * 0.5, y: height * 0.52 };

    drawCircleStroke(ctx, O.x, O.y, Rpx, colors.border, 1.8, [4, 4]);

    const pts = [];
    // Orient so bottom edge is horizontal! Bottom two vertices at 90° ± 180°/n
    const halfStep = 180 / n;
    for (let i = 0; i < n; i++) {
      const deg = 90 - halfStep + i * (360 / n);
      pts.push({ x: O.x + Rpx * Math.cos(deg * DEG), y: O.y + Rpx * Math.sin(deg * DEG) });
    }

    drawPolygonFill(ctx, pts, colors.blue, 0.11);
    for (let i = 0; i < n; i++) {
      drawSegment(ctx, pts[i], pts[(i + 1) % n], colors.fg, 2.5);
    }

    // Bottom horizontal edge is pts[0] (right-bottom) to pts[1] (left-bottom)
    const P_right = pts[0];
    const P_left = pts[1];
    const M = { x: (P_left.x + P_right.x) / 2, y: (P_left.y + P_right.y) / 2 };

    // Highlight Golden Right Triangle △OMP_right
    drawPolygonFill(ctx, [O, M, P_right], colors.emerald, 0.25);
    drawSegment(ctx, O, P_left, colors.muted, 1.6, [4, 3]);
    drawSegment(ctx, O, P_right, colors.emerald, 2.8);
    drawSegment(ctx, O, M, colors.amber, 2.8);
    drawSegment(ctx, M, P_right, colors.coral, 3);
    drawRightAngleMark(ctx, M, O, P_right, 9, colors.amber);
    drawAngleArc(ctx, O, M, P_right, 24, colors.emerald, `${Math.round(halfStep)}°`);

    drawPoint(ctx, O.x, O.y, 'O(中心)', colors.fg, { oy: -14 });
    drawPoint(ctx, M.x, M.y, 'M(边心距 r)', colors.amber, { oy: 17 });
    drawPoint(ctx, P_right.x, P_right.y, 'A(半径 R=6)', colors.emerald, { ox: 34, oy: 12 });

    const R = 6;
    const apothem = R * Math.cos(halfStep * DEG);
    const side = 2 * R * Math.sin(halfStep * DEG);
    const box = document.getElementById('cir3-insight-box');
    if (box) {
      const specialTip =
        n === 6
          ? '正六边形中心角 60° ⇒ <strong>边长恰好等于外接圆半径 a₆ = R = 6</strong>，边心距 r₆ = 3√3 ≈ 5.20！'
          : n === 4
          ? '正方形半中心角 45° ⇒ 等腰直角△：边心距 r₄ = 3√2 ≈ 4.24，边长 a₄ = 6√2 ≈ 8.49！'
          : '正三角形半中心角 60° ⇒ 30°-60°-90°直角△：<strong>边心距 r₃ = ½R = 3</strong>，边长 a₃ = 6√3 ≈ 10.39！';
      box.innerHTML = `<strong style="color:${colors.emerald}">⬡ 正 ${n} 边形与圆（九下 31.4 黄金直角△通法）</strong>：<br>
      中心角 <code>360°/${n} = ${360 / n}°</code>，作边心距 <code>OM ⊥ 边</code> 把半中心角劈成 <strong><code>${halfStep}°</code></strong>！<br>
      一切计算只需解绿色 <code>Rt△OMA</code>（半径 <code>R=6</code>、边心距 <code>r=${apothem.toFixed(2)}</code>、半边长 <code>a/2=${(side / 2).toFixed(2)}</code>）：${specialTip}`;
    }
  }

  function initCirStage3() {
    document.querySelectorAll('.cir3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        cir3State.mode = btn.getAttribute('data-cir3');
        document.querySelectorAll('.cir3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.querySelectorAll('.cir3-pane').forEach((p) => p.classList.toggle('hidden', p.id !== `cir3-pane-${cir3State.mode}`));
        markCirMilestone('cir3_exp');
        drawCirStage3();
      });
    });

    const btnTanAux = document.getElementById('btn-cir3-tan-aux');
    btnTanAux?.addEventListener('click', () => {
      cir3State.showTanAux = !cir3State.showTanAux;
      btnTanAux.classList.toggle('is-active', cir3State.showTanAux);
      drawCirStage3();
    });

    document.getElementById('btn-cir3-tan-reset')?.addEventListener('click', () => {
      cir3State.px = 8.0;
      cir3State.py = 0.0;
      drawCirStage3();
    });

    document.querySelectorAll('.cir3-center-sub').forEach((btn) => {
      btn.addEventListener('click', () => {
        cir3State.centerSub = btn.getAttribute('data-csub');
        document.querySelectorAll('.cir3-center-sub').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('cir3-circum-box')?.classList.toggle('hidden', cir3State.centerSub !== 'circum');
        document.getElementById('cir3-inscribed-box')?.classList.toggle('hidden', cir3State.centerSub !== 'inscribed');
        drawCirStage3();
      });
    });

    const apexEl = document.getElementById('cir3-apex');
    const apexVal = document.getElementById('cir3-apex-val');
    apexEl?.addEventListener('input', () => {
      cir3State.circumApex = parseFloat(apexEl.value);
      if (apexVal) apexVal.textContent = `${Math.round(cir3State.circumApex)}°`;
      markCirMilestone('cir3_exp');
      drawCirStage3();
    });

    document.getElementById('btn-cir3-rt90')?.addEventListener('click', () => {
      animateVal(() => cir3State.circumApex, (v) => (cir3State.circumApex = v), 90, 420, () => {
        if (apexEl) apexEl.value = 90;
        if (apexVal) apexVal.textContent = '90°';
        drawCirStage3();
      });
    });

    document.querySelectorAll('.cir3-ins-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        cir3State.inscribedPreset = btn.getAttribute('data-tri');
        document.querySelectorAll('.cir3-ins-preset').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawCirStage3();
      });
    });

    document.querySelectorAll('.cir3-poly-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        cir3State.polyN = parseInt(btn.getAttribute('data-n'), 10);
        document.querySelectorAll('.cir3-poly-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawCirStage3();
      });
    });

    const canvas = document.getElementById('canvas-cir3');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        if (cir3State.mode !== 'tangent') return;
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const { x: ox, y: oy, unit } = cir3State.lastTanO;
        const px = ox + cir3State.px * unit;
        const py = oy + cir3State.py * unit;
        if (Math.hypot(x - px, y - py) <= 34) {
          cir3State.draggingTanP = true;
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!cir3State.draggingTanP) return;
        const r = canvas.getBoundingClientRect();
        const { x: ox, y: oy, unit } = cir3State.lastTanO;
        let ux = (e.clientX - r.left - ox) / (unit || 1);
        let uy = (e.clientY - r.top - oy) / (unit || 1);
        ux = Math.max(-2.5, Math.min(9.6, ux));
        uy = Math.max(-3.6, Math.min(3.6, uy));
        cir3State.px = ux;
        cir3State.py = uy;
        markCirMilestone('cir3_exp');
        drawCirStage3();
      });

      const stop = () => (cir3State.draggingTanP = false);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // CIRCLE STAGE 4: 圆的互动破题诊所（5 道上海中考高频母题）
  // =========================================================================
  const cirClinicProblems = [
    {
      tag: '第 1 关 · 无图圆题双解之王',
      title: '双平行弦求间距：漏掉一个解直接扣全分！',
      stem: '（无图题）已知 ⊙O 的半径为 13 cm，圆内有两条互相平行的弦 AB = 24 cm，CD = 10 cm。求这两条平行弦 AB 与 CD 之间的距离！',
      hintText: '点亮提示：5-12-13 勾股数算出两条弦心距分别为 5 cm 和 12 cm，再看两弦在圆心同侧和异侧！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 172" class="w-full max-w-[360px] mx-auto select-none">
          <circle cx="170" cy="86" r="68" fill="none" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="108" y1="60" x2="232" y2="60" stroke="${c.blue}" stroke-width="2.8"/>
          <line x1="144" y1="24" x2="196" y2="24" stroke="${c.amber}" stroke-width="2.6"/>
          ${
            showHint
              ? `<line x1="144" y1="148" x2="196" y2="148" stroke="${c.coral}" stroke-width="2.6" stroke-dasharray="5 3"/>
                 <line x1="170" y1="24" x2="170" y2="148" stroke="${c.emerald}" stroke-width="2" stroke-dasharray="4 3"/>
                 <text x="206" y="152" font-size="12" font-weight="700" fill="${c.coral}">异侧 CD₂(距离 12+5=17)</text>`
              : ''
          }
          <circle cx="170" cy="86" r="4" fill="${c.fg}"/>
          <text x="178" y="90" font-size="12" font-weight="600" fill="${c.fg}">O(R=13)</text>
          <text x="238" y="64" font-size="12" font-weight="600" fill="${c.blue}">AB=24(距5)</text>
          <text x="204" y="26" font-size="12" font-weight="600" fill="${c.amber}">同侧 CD₁=10(距12)</text>
        </svg>`,
      options: [
        '仅 7 cm',
        '仅 17 cm',
        '7 cm 或 17 cm（弦心距分别为 5 和 12，同侧 12-5=7，异侧 12+5=17）',
        '12 cm 或 14 cm'
      ],
      correct: 2,
      explain: '满分防坑！作弦心距：AB=24 ⇒ 半弦 12 ⇒ d₁ = √(13²-12²) = 5；CD=10 ⇒ 半弦 5 ⇒ d₂ = √(13²-5²) = 12。① 两弦在圆心同侧：12 - 5 = 7 cm；② 两弦在圆心异侧：12 + 5 = 17 cm！'
    },
    {
      tag: '第 2 关 · 垂径定理拱桥方程',
      title: '给跨度与拱高求半径：设 R 列勾股一次秒解！',
      stem: '如图，一座圆弧形拱桥的跨度（弦长）AB = 8 m，拱高（弧顶 C 到水面 AB 的垂直距离）CM = 2 m。求这座拱桥所在圆弧的半径 R！',
      hintText: '点亮提示：补出圆心 O，连接 OA = R，注意弦心距 OM 用 R 表示就是 R - 2！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <path d="M 66 95 A 118 118 0 0 1 274 95" fill="none" stroke="${c.fg}" stroke-width="2.8"/>
          <line x1="66" y1="95" x2="274" y2="95" stroke="${c.blue}" stroke-width="2.6"/>
          <line x1="170" y1="42" x2="170" y2="95" stroke="${c.coral}" stroke-width="2.6"/>
          ${
            showHint
              ? `<polygon points="170,152 66,95 170,95" fill="${c.emerald}" fill-opacity="0.2"/>
                 <line x1="170" y1="95" x2="170" y2="152" stroke="${c.amber}" stroke-width="2.4" stroke-dasharray="5 3"/>
                 <line x1="170" y1="152" x2="66" y2="95" stroke="${c.emerald}" stroke-width="2.5" stroke-dasharray="5 3"/>
                 <circle cx="170" cy="152" r="4" fill="${c.fg}"/>
                 <text x="178" y="155" font-size="12" font-weight="700" fill="${c.fg}">O</text>
                 <text x="98" y="138" font-size="12" font-weight="700" fill="${c.emerald}">OA=R</text>
                 <text x="176" y="128" font-size="12" font-weight="700" fill="${c.amber}">OM=R-2</text>`
              : ''
          }
          <text x="48" y="99" font-size="13" font-weight="600" fill="${c.blue}">A</text>
          <text x="280" y="99" font-size="13" font-weight="600" fill="${c.blue}">B</text>
          <text x="165" y="34" font-size="13" font-weight="600" fill="${c.coral}">C(拱顶)</text>
          <text x="176" y="88" font-size="12" font-weight="600" fill="${c.coral}">h=2</text>
          <text x="108" y="88" font-size="12" font-weight="600" fill="${c.blue}">AM=4</text>
        </svg>`,
      options: [
        'R = 4 m',
        'R = 5 m（由 (R - 2)² + 4² = R² 解得 R = 5）',
        'R = 6 m',
        'R = 2√5 m'
      ],
      correct: 1,
      explain: '标准垂径方程模板！设半径 OA = OC = R，则弦心距 OM = R - 2，半弦 AM = 8 ÷ 2 = 4。在 Rt△OAM 中：(R - 2)² + 4² = R² ⇒ R² - 4R + 20 = R² ⇒ 4R = 20 ⇒ R = 5 m！'
    },
    {
      tag: '第 3 关 · 直径圆周角辅助线',
      title: '见直径连哪根线？同弧圆周角接力导角！',
      stem: '如图，AB 是 ⊙O 的直径，点 C、D 在 ⊙O 上（位于 AB 两侧），连接 BC、BD、CD。若已知 ∠BDC = 35°，求 ∠ABC 的度数！',
      hintText: '口诀：“遇直径，构 90° 圆周角”！点亮提示：连接辅助弦 AC，同时看弧 BC 所对的两个圆周角！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 168" class="w-full max-w-[360px] mx-auto select-none">
          <circle cx="170" cy="84" r="66" fill="none" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="104" y1="84" x2="236" y2="84" stroke="${c.amber}" stroke-width="2.8"/>
          <line x1="236" y1="84" x2="195" y2="23" stroke="${c.fg}" stroke-width="2.5"/>
          <line x1="236" y1="84" x2="145" y2="145" stroke="${c.fg}" stroke-width="2.3"/>
          <line x1="195" y1="23" x2="145" y2="145" stroke="${c.coral}" stroke-width="2.3"/>
          ${
            showHint
              ? `<polygon points="104,84 236,84 195,23" fill="${c.emerald}" fill-opacity="0.17"/>
                 <line x1="104" y1="84" x2="195" y2="23" stroke="${c.emerald}" stroke-width="2.6" stroke-dasharray="5 3"/>
                 <text x="122" y="76" font-size="12" font-weight="700" fill="${c.coral}">∠BAC=35°</text>
                 <text x="203" y="34" font-size="12" font-weight="700" fill="${c.emerald}">90°</text>`
              : ''
          }
          <circle cx="170" cy="84" r="3.8" fill="${c.amber}"/>
          <text x="86" y="88" font-size="13" font-weight="600" fill="${c.fg}">A</text>
          <text x="242" y="88" font-size="13" font-weight="600" fill="${c.fg}">B</text>
          <text x="192" y="15" font-size="13" font-weight="600" fill="${c.fg}">C</text>
          <text x="128" y="158" font-size="12" font-weight="700" fill="${c.coral}">D(35°)</text>
          <text x="166" y="100" font-size="12" fill="${c.amber}">O</text>
        </svg>`,
      options: [
        '35°',
        '55°（连 AC：∠ACB = 90° 且 ∠BAC = ∠BDC = 35°，故 ∠ABC = 55°）',
        '70°',
        '45°'
      ],
      correct: 1,
      explain: '行云流水！连接 AC：① ∵ AB 是直径 ⇒ ∠ACB = 90°（半圆所对圆周角是直角）；② 同弧 BC 所对圆周角相等 ⇒ ∠BAC = ∠BDC = 35°；③ 在 Rt△ABC 中，∠ABC = 90° - 35° = 55°！'
    },
    {
      tag: '第 4 关 · 见切点连半径',
      title: '切线 + 割线过圆心：别忘了 OB 也是半径 R！',
      stem: '如图，PA 切 ⊙O 于点 A，线段 PO 交 ⊙O 于点 B。已知切线长 PA = 4，圆外截段 PB = 2，求 ⊙O 的半径 R！',
      hintText: '点亮提示：连接切点半径 OA 得 ∠OAP = 90°！斜边 OP 是 R + 2（不是 2，也不是 R 哦）！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <circle cx="122" cy="92" r="54" fill="none" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="122" y1="92" x2="266" y2="92" stroke="${c.fg}" stroke-width="2.4"/>
          <line x1="154" y1="49" x2="266" y2="92" stroke="${c.amber}" stroke-width="2.8"/>
          ${
            showHint
              ? `<polygon points="122,92 154,49 266,92" fill="${c.blue}" fill-opacity="0.18"/>
                 <line x1="122" y1="92" x2="154" y2="49" stroke="${c.blue}" stroke-width="2.6" stroke-dasharray="5 3"/>
                 <text x="116" y="68" font-size="12" font-weight="700" fill="${c.blue}">OA=R(⊥)</text>
                 <text x="142" y="108" font-size="12" font-weight="700" fill="${c.emerald}">OB=R</text>`
              : ''
          }
          <circle cx="122" cy="92" r="4" fill="${c.fg}"/>
          <circle cx="154" cy="49" r="4.5" fill="${c.blue}"/>
          <circle cx="176" cy="92" r="4.5" fill="${c.emerald}"/>
          <circle cx="266" cy="92" r="4.5" fill="${c.amber}"/>
          <text x="105" y="96" font-size="13" font-weight="600" fill="${c.fg}">O</text>
          <text x="148" y="38" font-size="13" font-weight="600" fill="${c.blue}">A(切点)</text>
          <text x="172" y="112" font-size="13" font-weight="600" fill="${c.emerald}">B</text>
          <text x="273" y="96" font-size="13" font-weight="600" fill="${c.amber}">P</text>
          <text x="210" y="62" font-size="12" font-weight="700" fill="${c.amber}">PA=4</text>
          <text x="212" y="108" font-size="12" font-weight="600" fill="${c.fg}">PB=2</text>
        </svg>`,
      options: [
        'R = 2',
        'R = 3（连 OA 得 R² + 4² = (R + 2)² ⇒ R = 3）',
        'R = 4',
        'R = 2.5'
      ],
      correct: 1,
      explain: '经典秒杀！连接 OA，∵ PA 切 ⊙O 于 A ⇒ ∠OAP = 90°。在 Rt△OAP 中，OA = R，PA = 4，斜边 OP = OB + PB = R + 2，列勾股定理 R² + 4² = (R + 2)² ⇒ 16 = 4R + 4 ⇒ R = 3（正好构成 3-4-5 直角三角形）！'
    },
    {
      tag: '第 5 关 · 外接圆 R vs 内切圆 r 双心同考',
      title: '直角三角形双圆半径：3 秒双公式同框口算！',
      stem: '已知在 Rt△ABC 中，∠C = 90°，两条直角边长分别为 a = 6，b = 8。请问这个直角三角形的【外接圆半径 R】和【内切圆半径 r】分别是多少？',
      hintText: '先算斜边 c = 10！外接圆直径就是斜边（2R = c）；内切圆用切线长割补公式 r = (a + b - c) / 2！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="92,136 92,36 232,136" fill="${c.muted}" fill-opacity="0.1" stroke="${c.fg}" stroke-width="2.4"/>
          <circle cx="118" cy="110" r="26" fill="${c.amber}" fill-opacity="0.18" stroke="${c.amber}" stroke-width="2.2"/>
          ${
            showHint
              ? `<circle cx="162" cy="86" r="86" fill="none" stroke="${c.blue}" stroke-width="1.8" stroke-dasharray="5 4"/>
                 <circle cx="162" cy="86" r="4.5" fill="${c.blue}"/>
                 <text x="172" y="83" font-size="12" font-weight="700" fill="${c.blue}">外心O(斜边中点 R=5)</text>`
              : ''
          }
          <circle cx="118" cy="110" r="4" fill="${c.amber}"/>
          <text x="125" y="114" font-size="12" font-weight="700" fill="${c.amber}">r=2</text>
          <text x="72" y="142" font-size="13" font-weight="600" fill="${c.fg}">C(90°)</text>
          <text x="74" y="32" font-size="13" font-weight="600" fill="${c.fg}">B</text>
          <text x="238" y="142" font-size="13" font-weight="600" fill="${c.fg}">A</text>
          <text x="64" y="90" font-size="12" font-weight="600" fill="${c.fg}">a=6</text>
          <text x="155" y="153" font-size="12" font-weight="600" fill="${c.fg}">b=8</text>
        </svg>`,
      options: [
        'R = 10，r = 2',
        'R = 5，r = 2（斜边 c=10，外接圆 R=c/2=5，内切圆 r=(6+8-10)/2=2）',
        'R = 5，r = 3',
        'R = 4，r = 2'
      ],
      correct: 1,
      explain: '双心概念彻底通透！由勾股定理得斜边 c = √(6²+8²) = 10。① 90° 圆周角所对弦是外接圆直径 ⇒ 2R = c = 10 ⇒ R = 5（外心在斜边中点）；② 内切圆半径 r = (a + b - c) / 2 = (6 + 8 - 10) / 2 = 2！'
    }
  ];

  const cirClinicState = { idx: 0, hints: {}, answers: {} };

  function renderCirClinic() {
    const mount = document.getElementById('cir-clinic-mount');
    const pillsEl = document.getElementById('cir-clinic-pills');
    const scoreEl = document.getElementById('cir-clinic-score');
    if (!mount) return;

    const colors = getThemeColors();
    const idx = cirClinicState.idx;
    const prob = cirClinicProblems[idx];
    const showHint = !!cirClinicState.hints[idx];
    const chosen = cirClinicState.answers[idx];
    const solved = chosen !== undefined;

    let okCount = 0;
    cirClinicProblems.forEach((p, i) => {
      if (cirClinicState.answers[i] === p.correct) okCount++;
    });
    if (scoreEl) scoreEl.textContent = `已通关 ${okCount} / ${cirClinicProblems.length}`;

    if (pillsEl) {
      pillsEl.innerHTML = cirClinicProblems
        .map((p, i) => {
          const a = cirClinicState.answers[i];
          const mark = a === undefined ? '' : a === p.correct ? ' ✓' : ' ✗';
          return `<button type="button" class="clinic-pill-btn ${i === idx ? 'is-active' : ''}" data-cqidx="${i}">第 ${i + 1} 关${mark}</button>`;
        })
        .join('');
      pillsEl.querySelectorAll('[data-cqidx]').forEach((b) =>
        b.addEventListener('click', () => {
          cirClinicState.idx = parseInt(b.getAttribute('data-cqidx'), 10);
          renderCirClinic();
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
        return `<button type="button" class="clinic-option-btn" data-copt="${oi}" ${st}><span class="clinic-opt-badge">${letter}</span><span>${opt}</span></button>`;
      })
      .join('');

    mount.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold opacity-75">${prob.tag}</span>
          <button type="button" id="btn-cir-clinic-hint" class="action-chip ${showHint ? 'is-active' : ''}">
            ${showHint ? '✨ 已点亮破题辅助线' : '💡 点亮破题辅助线提示'}
          </button>
        </div>
        <h3 class="text-base font-bold leading-snug">${prob.title}</h3>
        <p class="text-sm leading-relaxed opacity-90">${prob.stem}</p>
        <div class="clinic-diagram-box">
          ${prob.svg(showHint, colors)}
          ${showHint ? `<div class="text-xs mt-2 pt-2 border-t border-[var(--card-border)] opacity-85">💡 提示：${prob.hintText}</div>` : ''}
        </div>
        <div class="grid grid-cols-1 gap-2">${optsHtml}</div>
        ${
          solved
            ? `<div class="clinic-feedback-box" data-ok="${chosen === prob.correct}">
                 <div class="font-bold text-sm mb-1">${chosen === prob.correct ? '🎉 回答正确！圆的核心辅助线已成肌肉记忆！' : `💡 避坑复盘：正确答案是 ${['A', 'B', 'C', 'D'][prob.correct]}`}</div>
                 <p class="text-xs leading-relaxed opacity-95">${prob.explain}</p>
               </div>`
            : ''
        }
        <div class="flex items-center justify-between pt-2">
          <button type="button" id="btn-cir-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一关</button>
          <button type="button" id="btn-cir-clinic-next" class="action-chip" ${idx === cirClinicProblems.length - 1 ? 'disabled' : ''}>下一关 →</button>
        </div>
      </div>`;

    document.getElementById('btn-cir-clinic-hint')?.addEventListener('click', () => {
      cirClinicState.hints[idx] = !cirClinicState.hints[idx];
      renderCirClinic();
    });

    mount.querySelectorAll('[data-copt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-copt'), 10);
        cirClinicState.answers[idx] = oi;
        if (oi === prob.correct) markCirMilestone(`cir_q_${idx}`);
        renderCirClinic();
      });
    });

    document.getElementById('btn-cir-clinic-prev')?.addEventListener('click', () => {
      if (cirClinicState.idx > 0) {
        cirClinicState.idx--;
        renderCirClinic();
      }
    });

    document.getElementById('btn-cir-clinic-next')?.addEventListener('click', () => {
      if (cirClinicState.idx < cirClinicProblems.length - 1) {
        cirClinicState.idx++;
        renderCirClinic();
      }
    });
  }

  // =========================================================================
  // Circle Stage Tabs & Lifecycle
  // =========================================================================
  function initCirNavigation() {
    function switchCirStage(id) {
      document.querySelectorAll('.cir-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-cir-stage') === id);
      });
      document.querySelectorAll('.cir-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'cir-stage-1') {
        markCirMilestone('cir_s1');
        requestAnimationFrame(drawCirStage1);
      } else if (id === 'cir-stage-2') {
        markCirMilestone('cir_s2');
        requestAnimationFrame(drawCirStage2);
      } else if (id === 'cir-stage-3') {
        markCirMilestone('cir_s3');
        requestAnimationFrame(drawCirStage3);
      } else if (id === 'cir-stage-4') {
        markCirMilestone('cir_s4');
      }
    }

    document.querySelectorAll('.cir-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchCirStage(t.getAttribute('data-cir-stage')));
    });

    document.querySelectorAll('[data-goto-cir-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchCirStage(btn.getAttribute('data-goto-cir-stage'));
        document.getElementById('cir-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawCircleAll() {
    updateCirProgress();
    drawCirStage1();
    drawCirStage2();
    drawCirStage3();
    renderCirClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCirNavigation();
    initCirStage1();
    initCirStage2();
    initCirStage3();
    renderCirClinic();

    const defaultTopic = document.documentElement.getAttribute('data-active-topic') || 'circle';
    window.switchGeometryTopic(defaultTopic);

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawCircleAll));
      ['canvas-cir1', 'canvas-cir2', 'canvas-cir3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawCircleAll);
    }

    window.addEventListener('themechange', redrawCircleAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawCircleAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
