/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题十二：六年级上册 第4章《线段与角》
 * 涵盖：双中点模型不变量(内部/外部) · 无图位置双解坑 · 双角平分线不变量 · 同角余角相等(双直角三角尺) · 钟表夹角与度分秒 · 5道高频母题诊所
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

  function drawSegment(ctx, p1, p2, color, width = 2.4, dash = []) {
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
      const oy = opts.oy !== undefined ? opts.oy : -16;
      ctx.font = '700 13px system-ui, -apple-system, sans-serif';
      ctx.textAlign = opts.align || 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = opts.labelColor || color;
      ctx.fillText(label, x + ox, y + oy);
    }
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
    ctx.lineWidth = opts.lineWidth || 2.1;
    ctx.stroke();

    if (label) {
      const distR = radius + (opts.labelOffset || 18);
      ctx.font = '700 12px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, V.x + Math.cos(mid) * distR, V.y + Math.sin(mid) * distR);
    }
    ctx.restore();
  }

  function drawBrace(ctx, x1, x2, y, label, color, dir = -1) {
    const mid = (x1 + x2) / 2;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x1, y + dir * 8);
    ctx.lineTo(x2, y + dir * 8);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(label, mid, y + dir * 22);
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
  // Progress Tracking (Topic 12: 线段与角)
  // =========================================================================
  const segMilestones = new Set(['seg_s1']);
  const SEG_TOTAL = 9;

  function markSegMilestone(key) {
    segMilestones.add(key);
    updateSegProgress();
  }

  function updateSegProgress() {
    if (document.documentElement.getAttribute('data-active-topic') !== 'seg') return;
    const count = segMilestones.size;
    const pct = Math.min(100, Math.round((count / SEG_TOTAL) * 100));
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${SEG_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // SEG STAGE 1: 双中点模型不变量 (C在内部/延长线上) & 无图双解坑
  // =========================================================================
  const seg1State = {
    mode: 'mid', // 'mid' | 'dual'
    cPos: 6.4, // position of C on line where A=0, B=10 (can be 1..15!)
    dualSide: 'left', // 'left' (AC=6) | 'right' (AC=14)
    draggingC: false,
    lastGeom: { x0: 40, unit: 24, y: 150 }
  };

  function drawSegStage1() {
    const canvas = document.getElementById('canvas-seg1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 290);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const y = height * 0.54;
    const pad = 34;
    const unit = (width - pad * 2) / 16; // world x from 0..16
    const x0 = pad;
    const wx = (u) => x0 + u * unit;
    seg1State.lastGeom = { x0, unit, y };

    // Base infinite line
    drawSegment(ctx, { x: 14, y }, { x: width - 14, y }, colors.border, 2.0, [5, 4]);

    if (seg1State.mode === 'mid') {
      const aU = 0;
      const bU = 10;
      const cU = seg1State.cPos;
      const mU = (aU + cU) / 2; // midpoint of AC
      const nU = (bU + cU) / 2; // midpoint of BC
      const isOut = cU > bU;

      const A = { x: wx(aU), y };
      const B = { x: wx(bU), y };
      const C = { x: wx(cU), y };
      const M = { x: wx(mU), y };
      const N = { x: wx(nU), y };

      drawSegment(ctx, A, B, colors.fg, 3.2);
      if (isOut) drawSegment(ctx, B, C, colors.coral, 2.8);
      drawSegment(ctx, M, N, colors.emerald, 5.2);

      drawBrace(ctx, A.x, B.x, y + 18, '固定 AB = 10.0', colors.fg, 1);
      drawBrace(ctx, M.x, N.x, y - 16, `恒等 MN = ½AB = 5.00!`, colors.emerald, -1);

      drawPoint(ctx, A.x, y, 'A', colors.fg, { radius: 5, ox: 0, oy: 18 });
      drawPoint(ctx, B.x, y, 'B', colors.blue, { radius: 5, ox: 0, oy: 18 });
      drawPoint(ctx, M.x, y, 'M(AC中点)', colors.teal, { radius: 5, ox: 0, oy: -48 });
      drawPoint(ctx, N.x, y, 'N(BC中点)', colors.amber, { radius: 5, ox: 0, oy: -48 });
      drawPoint(ctx, C.x, y, 'C (左右拖我!)', colors.coral, { radius: 6.5, draggable: true, ox: 0, oy: 34 });

      const acLen = Math.abs(cU - aU);
      const bcLen = Math.abs(cU - bU);
      renderInvariants('seg1-invariants', [
        { label: '动点 C 位置', val: isOut ? '在 AB 延长线上!' : '在线段 AB 上', highlight: isOut },
        { label: 'AC / BC 长度', val: `${acLen.toFixed(1)} / ${bcLen.toFixed(1)}`, highlight: false },
        { label: 'MC 与 NC', val: `${(acLen / 2).toFixed(2)} / ${(bcLen / 2).toFixed(2)}`, highlight: false },
        { label: '双中点 MN (恒不变!)', val: '5.00 (= ½AB ✅)', highlight: true }
      ]);

      setSnapBadge(
        'seg1-snap-badge',
        true,
        isOut
          ? `🔥 神奇不变量（C 在延长线上）：MN = MC − NC = ½AC − ½BC = ½(AC − BC) = ½AB = 5.00 纹丝不动！`
          : `✅ 神奇不变量（C 在线段上）：MN = MC + NC = ½AC + ½BC = ½(AC + BC) = ½AB = 5.00！试把 C 拖过点 B 跑到外面看看！`
      );

      const ins = document.getElementById('seg1-insight-box');
      if (ins) {
        ins.innerHTML =
          `<strong>⚡ 六上第一神级不变量（双中点模型）：</strong>只要 <code>M</code> 是 <code>AC</code> 中点、<code>N</code> 是 <code>BC</code> 中点，不管动点 <code>C</code> 跑在线段 <code>AB</code> 里面还是延长线上，<strong><code>MN</code> 永远恒等于 <code>½AB</code></strong>（内加外减，<code>C</code> 的位置自动抵消！）。`;
      }
    } else {
      const aU = 0;
      const bU = 10;
      const cU = seg1State.dualSide === 'left' ? 6 : 14;
      const A = { x: wx(aU), y };
      const B = { x: wx(bU), y };
      const C = { x: wx(cU), y };

      drawSegment(ctx, A, B, colors.blue, 3.2);
      drawSegment(ctx, B, C, colors.coral, 3.8);
      drawBrace(ctx, A.x, B.x, y + 18, 'AB = 10', colors.blue, 1);
      drawBrace(ctx, A.x, C.x, y - 18, `AC = ${cU}`, colors.emerald, -1);

      drawPoint(ctx, A.x, y, 'A', colors.blue, { radius: 5, ox: 0, oy: 18 });
      drawPoint(ctx, B.x, y, 'B', colors.blue, { radius: 5, ox: 0, oy: 18 });
      drawPoint(ctx, C.x, y, `C (BC=4)`, colors.coral, { radius: 6, ox: 0, oy: -18 });

      renderInvariants('seg1-invariants', [
        { label: '已知条件', val: '直线上 AB=10, BC=4', highlight: false },
        { label: '情况① C 在 B 左侧', val: 'AC = 10 − 4 = 6', highlight: seg1State.dualSide === 'left' },
        { label: '情况② C 在 B 右侧', val: 'AC = 10 + 4 = 14', highlight: seg1State.dualSide === 'right' },
        { label: '结论', val: '无图必双解 (6 或 14)!', highlight: true }
      ]);

      setSnapBadge('seg1-snap-badge', true, '⚠️ 六上期中头号防漏解：题目说“在直线 AB 上取点 C”而没画图时，点 C 可以在线段上（减法 6），也可以在延长线上（加法 14）！');
      const ins = document.getElementById('seg1-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>🚨 无图双解警报：</strong>看到<strong>“直线”</strong>（而不是“线段”）且<strong>无图</strong>，立刻画出点 C 在 B 左侧（<code>10 − 4 = 6</code>）和右侧（<code>10 + 4 = 14</code>）两种情况！`;
      }
    }
  }

  function initSegStage1() {
    document.querySelectorAll('.seg1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        seg1State.mode = btn.getAttribute('data-seg1');
        document.querySelectorAll('.seg1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('seg1-pane-mid')?.classList.toggle('hidden', seg1State.mode !== 'mid');
        document.getElementById('seg1-pane-dual')?.classList.toggle('hidden', seg1State.mode !== 'dual');
        markSegMilestone(`seg1_${seg1State.mode}`);
        drawSegStage1();
      });
    });

    document.getElementById('btn-seg1-in')?.addEventListener('click', () => {
      seg1State.cPos = 6.4;
      drawSegStage1();
    });
    document.getElementById('btn-seg1-out')?.addEventListener('click', () => {
      seg1State.cPos = 14.4;
      drawSegStage1();
    });
    document.getElementById('btn-seg1-dleft')?.addEventListener('click', (e) => {
      seg1State.dualSide = 'left';
      e.target.classList.add('is-active');
      document.getElementById('btn-seg1-dright')?.classList.remove('is-active');
      drawSegStage1();
    });
    document.getElementById('btn-seg1-dright')?.addEventListener('click', (e) => {
      seg1State.dualSide = 'right';
      e.target.classList.add('is-active');
      document.getElementById('btn-seg1-dleft')?.classList.remove('is-active');
      drawSegStage1();
    });

    const canvas = document.getElementById('canvas-seg1');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        if (seg1State.mode !== 'mid') return;
        const pos = getPointerPos(canvas, e);
        const cx = seg1State.lastGeom.x0 + seg1State.cPos * seg1State.lastGeom.unit;
        if (Math.hypot(pos.x - cx, pos.y - seg1State.lastGeom.y) < 36) {
          seg1State.draggingC = true;
          e.preventDefault();
        }
      };
      const onMove = (e) => {
        if (!seg1State.draggingC) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const u = (pos.x - seg1State.lastGeom.x0) / seg1State.lastGeom.unit;
        seg1State.cPos = Math.max(1.2, Math.min(15.6, Math.round(u * 5) / 5));
        drawSegStage1();
      };
      const onUp = () => {
        seg1State.draggingC = false;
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
  // SEG STAGE 2: 双角平分线不变量 & 同角的余角相等（旋转双直角三角尺）
  // =========================================================================
  const seg2State = {
    mode: 'bis', // 'bis' | 'comp'
    totalAng: 120,
    rayC: 44, // angle of OC from OA (10..150)
    compOverlap: 35 // overlap angle ∠2 of two 90° set squares (10..80)
  };

  function drawSegStage2() {
    const canvas = document.getElementById('canvas-seg2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 320);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const O = { x: width * 0.5, y: height - 52 };
    const R = Math.min(width * 0.42, height - 88);
    const rayPt = (deg) => ({ x: O.x + R * Math.cos(deg * DEG), y: O.y - R * Math.sin(deg * DEG) });

    if (seg2State.mode === 'bis') {
      const aob = seg2State.totalAng;
      const cAng = seg2State.rayC;
      const mAng = cAng / 2; // bisector of AOC
      const nAng = (aob + cAng) / 2; // bisector of BOC
      const mon = Math.abs(nAng - mAng);

      const A = rayPt(0);
      const B = rayPt(aob);
      const C = rayPt(cAng);
      const M = rayPt(mAng);
      const N = rayPt(nAng);

      drawSegment(ctx, O, A, colors.fg, 2.6);
      drawSegment(ctx, O, B, colors.fg, 2.6);
      drawSegment(ctx, O, C, colors.coral, 2.6, [5, 3]);
      drawSegment(ctx, O, M, colors.emerald, 3.0);
      drawSegment(ctx, O, N, colors.emerald, 3.0);

      drawInteriorAngleArc(ctx, O, M, N, 54, colors.emerald, `∠MON=${mon.toFixed(1)}°`, { labelOffset: 24, fillAlpha: 0.24 });

      drawPoint(ctx, A.x, A.y, 'A', colors.fg, { radius: 4, ox: 12, oy: 0 });
      drawPoint(ctx, B.x, B.y, 'B', colors.fg, { radius: 4, ox: -12, oy: -10 });
      drawPoint(ctx, C.x, C.y, 'C (动射线)', colors.coral, { radius: 5, ox: 0, oy: -16 });
      drawPoint(ctx, M.x, M.y, 'M', colors.emerald, { radius: 4.5, ox: 12, oy: -10 });
      drawPoint(ctx, N.x, N.y, 'N', colors.emerald, { radius: 4.5, ox: -12, oy: -12 });
      drawPoint(ctx, O.x, O.y, 'O', colors.fg, { radius: 4.5, ox: 0, oy: 16 });

      renderInvariants('seg2-invariants', [
        { label: '固定 ∠AOB', val: `${aob}°`, highlight: false },
        { label: '动射线 ∠AOC', val: `${cAng}°`, highlight: false },
        { label: '双角分夹角 ∠MON', val: `${mon.toFixed(1)}° (= ½∠AOB!)`, highlight: true },
        { label: '对应姊妹模型', val: '双中点 MN = ½AB!', highlight: true }
      ]);

      setSnapBadge('seg2-snap-badge', true, `✅ 无论射线 OC 怎么转（甚至转到 ∠AOB 外部！），双角平分线夹角 ∠MON 永远锁定在 ½∠AOB = ${(aob / 2).toFixed(1)}°！`);
      const ins = document.getElementById('seg2-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>👯‍♂️ 线段与角的“双胞胎不变量”：</strong>双中点 <code>MN = ½AB</code> 与双角平分线 <code>∠MON = ½∠AOB</code> 推导逻辑 100% 相同——把“加号”提公因式 <code>½</code> 即可瞬间消去动点/动射线！`;
      }
    } else {
      // Two 90° set squares sharing O: square 1 from 0° to 90°, square 2 from (90-overlap)° to (180-overlap)°
      const ov = seg2State.compOverlap;
      const ang1 = 90 - ov;
      const A = rayPt(0);
      const C = rayPt(90);
      const B = rayPt(90 - ov);
      const D = rayPt(180 - ov);

      drawSegment(ctx, O, A, colors.blue, 2.8);
      drawSegment(ctx, O, C, colors.blue, 2.8);
      drawSegment(ctx, O, B, colors.emerald, 2.8);
      drawSegment(ctx, O, D, colors.emerald, 2.8);

      drawInteriorAngleArc(ctx, O, A, B, 42, colors.coral, `∠1=${ang1}°`, { labelOffset: 24 });
      drawInteriorAngleArc(ctx, O, B, C, 30, colors.amber, `∠2=${ov}°`, { labelOffset: 22 });
      drawInteriorAngleArc(ctx, O, C, D, 42, colors.coral, `∠3=${ang1}°`, { labelOffset: 24 });

      drawPoint(ctx, A.x, A.y, 'A', colors.blue, { radius: 4, ox: 12, oy: 0 });
      drawPoint(ctx, B.x, B.y, 'B', colors.emerald, { radius: 4, ox: 12, oy: -10 });
      drawPoint(ctx, C.x, C.y, 'C', colors.blue, { radius: 4, ox: 0, oy: -14 });
      drawPoint(ctx, D.x, D.y, 'D', colors.emerald, { radius: 4, ox: -14, oy: -8 });
      drawPoint(ctx, O.x, O.y, 'O', colors.fg, { radius: 4.5, ox: 0, oy: 16 });

      const aod = 180 - ov;
      renderInvariants('seg2-invariants', [
        { label: '∠1 (= 90°−∠2)', val: `${ang1}°`, highlight: true },
        { label: '∠3 (= 90°−∠2)', val: `${ang1}° (恒等于 ∠1!)`, highlight: true },
        { label: '大角 ∠AOD', val: `${aod}°`, highlight: false },
        { label: '∠AOD + ∠BOC', val: `${aod}° + ${ov}° = 180°!`, highlight: true }
      ]);

      setSnapBadge('seg2-snap-badge', true, `⚡ 全初中倒角之王【同角的余角相等】：∠1 与 ∠3 都是 ∠2 的余角，所以永远相等（${ang1}°），且 ∠AOD + ∠BOC 恒等于 180°！`);
      const ins = document.getElementById('seg2-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>🔥 从六上一直用到九下压轴：</strong>两块直角三角尺叠放，立刻诞生两个神级不变量：① <strong><code>∠1 = ∠3</code></strong>（同角的余角相等）；② <strong><code>∠AOD + ∠BOC = 90° + 90° = 180°</code></strong>！`;
      }
    }
  }

  function initSegStage2() {
    document.querySelectorAll('.seg2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        seg2State.mode = btn.getAttribute('data-seg2');
        document.querySelectorAll('.seg2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('seg2-pane-bis')?.classList.toggle('hidden', seg2State.mode !== 'bis');
        document.getElementById('seg2-pane-comp')?.classList.toggle('hidden', seg2State.mode !== 'comp');
        markSegMilestone(`seg2_${seg2State.mode}`);
        drawSegStage2();
      });
    });

    const rcSl = document.getElementById('seg2-rayc');
    const rcVal = document.getElementById('seg2-rayc-val');
    rcSl?.addEventListener('input', () => {
      seg2State.rayC = parseInt(rcSl.value, 10);
      if (rcVal) rcVal.textContent = `${seg2State.rayC}°`;
      drawSegStage2();
    });

    const ovSl = document.getElementById('seg2-ov');
    const ovVal = document.getElementById('seg2-ov-val');
    ovSl?.addEventListener('input', () => {
      seg2State.compOverlap = parseInt(ovSl.value, 10);
      if (ovVal) ovVal.textContent = `∠2 = ${seg2State.compOverlap}°`;
      drawSegStage2();
    });
  }

  // =========================================================================
  // SEG STAGE 3: 钟表夹角动态实验室 (|30H − 5.5M|) & 度分秒 60 进制
  // =========================================================================
  const seg3State = { hour: 8, minute: 30 };

  function drawSegStage3() {
    const canvas = document.getElementById('canvas-seg3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 300);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const R = Math.min(width, height) * 0.41;

    // Clock face
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = colors.card;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = colors.fg;
    ctx.stroke();

    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 - 90) * DEG;
      const p1 = { x: cx + (R - 10) * Math.cos(a), y: cy + (R - 10) * Math.sin(a) };
      const p2 = { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
      drawSegment(ctx, p1, p2, colors.fg, 2);
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillStyle = colors.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i), cx + (R - 23) * Math.cos(a), cy + (R - 23) * Math.sin(a));
    }
    ctx.restore();

    const hDeg = ((seg3State.hour % 12) * 30 + seg3State.minute * 0.5) % 360;
    const mDeg = seg3State.minute * 6;
    let diff = Math.abs(hDeg - mDeg);
    if (diff > 180) diff = 360 - diff;

    const hRad = (hDeg - 90) * DEG;
    const mRad = (mDeg - 90) * DEG;
    const Hpt = { x: cx + R * 0.54 * Math.cos(hRad), y: cy + R * 0.54 * Math.sin(hRad) };
    const Mpt = { x: cx + R * 0.78 * Math.cos(mRad), y: cy + R * 0.78 * Math.sin(mRad) };

    drawInteriorAngleArc(ctx, { x: cx, y: cy }, Hpt, Mpt, 36, colors.amber, `${diff.toFixed(1)}°`, { labelOffset: 24, fillAlpha: 0.24 });
    drawSegment(ctx, { x: cx, y: cy }, Hpt, colors.coral, 4.4);
    drawSegment(ctx, { x: cx, y: cy }, Mpt, colors.blue, 3.0);
    drawPoint(ctx, cx, cy, '', colors.fg, { radius: 5 });

    const degInt = Math.floor(diff);
    const minPart = Math.round((diff - degInt) * 60);

    renderInvariants('seg3-invariants', [
      { label: '当前时刻', val: `${seg3State.hour}:${String(seg3State.minute).padStart(2, '0')}`, highlight: false },
      { label: '时针转角 (0.5°/分!)', val: `${hDeg.toFixed(1)}°`, highlight: false },
      { label: '分针转角 (6°/分)', val: `${mDeg.toFixed(0)}°`, highlight: false },
      { label: '两针夹角 (度分秒)', val: `${diff.toFixed(1)}° (= ${degInt}°${minPart}')`, highlight: true }
    ]);

    setSnapBadge(
      'seg3-snap-badge',
      true,
      `⏰ 万能秒杀公式：夹角 = |30H − 5.5M|（超 180° 就用 360° 减）= |30×${seg3State.hour} − 5.5×${seg3State.minute}| → ${diff.toFixed(1)}°！`
    );

    const ins = document.getElementById('seg3-insight-box');
    if (ins) {
      ins.innerHTML =
        `<strong>⌚ 为什么 8:30 不是 60° 而是 75°？</strong>因为分针走了 30 分钟时，<strong>时针也在以每分钟 0.5° 偷偷往前走了 15°</strong>（停在 8 和 9 正中间！）记住 60 进制：<code>1° = 60'</code>，<code>0.5° = 30'</code>！`;
    }
  }

  function initSegStage3() {
    const hSl = document.getElementById('seg3-hour');
    const hVal = document.getElementById('seg3-hour-val');
    const mSl = document.getElementById('seg3-min');
    const mVal = document.getElementById('seg3-min-val');

    const syncClock = () => {
      if (hSl) hSl.value = String(seg3State.hour);
      if (hVal) hVal.textContent = `${seg3State.hour} 点`;
      if (mSl) mSl.value = String(seg3State.minute);
      if (mVal) mVal.textContent = `${seg3State.minute} 分`;
      drawSegStage3();
    };

    hSl?.addEventListener('input', () => {
      seg3State.hour = parseInt(hSl.value, 10);
      syncClock();
    });
    mSl?.addEventListener('input', () => {
      seg3State.minute = parseInt(mSl.value, 10);
      syncClock();
    });
    document.querySelectorAll('[data-clock-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [hh, mm] = btn.getAttribute('data-clock-preset').split(':').map(Number);
        seg3State.hour = hh;
        seg3State.minute = mm;
        markSegMilestone('seg3_clock');
        syncClock();
      });
    });
  }

  // =========================================================================
  // SEG STAGE 4: 线段与角破题诊所（5道六上高频母题）
  // =========================================================================
  const segClinicProblems = [
    {
      title: '母题 1 · 无图直线双解陷阱',
      tag: '分类讨论 · 直线 vs 线段',
      noDiagram: true,
      prompt: '已知点 A、B、C 在同一条直线上，若 AB = 10 cm，BC = 4 cm，则线段 AC 的长度是（  ）',
      hint1: '📌 条件高亮：题目说的是“直线”且未给图，点 C 可能在 B 的左侧或右侧！',
      hint2: '🧠 联想两张图：C 在线段 AB 上 ⇒ 相减；C 在 AB 延长线上 ⇒ 相加！',
      hint3: '✏️ 破题算式：10 − 4 = 6 cm 或 10 + 4 = 14 cm！',
      options: ['6 cm', '14 cm', '6 cm 或 14 cm', '8 cm'],
      correct: 2,
      explain: '✅ 避坑满分！无图直线题必须分类讨论，6 cm 或 14 cm 缺一不可！'
    },
    {
      title: '母题 2 · 双中点模型秒杀',
      tag: '中点不变量',
      svg: `<svg viewBox="0 0 340 96" style="width:100%;max-width:360px;height:auto;">
        <line x1="22" y1="50" x2="318" y2="50" stroke="#64748b" stroke-width="2.5"/>
        <line x1="40" y1="50" x2="196" y2="50" stroke="#3b82f6" stroke-width="4"/>
        <line x1="168" y1="50" x2="246" y2="50" stroke="#e11d48" stroke-width="4"/>
        <circle cx="40" cy="50" r="4.5" fill="#3b82f6"/><text x="40" y="72" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">A</text>
        <circle cx="168" cy="50" r="4.5" fill="#e11d48"/><text x="168" y="34" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">M(AC中点)</text>
        <circle cx="196" cy="50" r="4.5" fill="#3b82f6"/><text x="196" y="72" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">B</text>
        <circle cx="246" cy="50" r="4.5" fill="#e11d48"/><text x="246" y="34" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">N(BC中点)</text>
        <circle cx="296" cy="50" r="4.5" fill="#10b981"/><text x="296" y="72" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">C</text>
        <text x="118" y="88" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">AB = 12</text>
        <text x="207" y="18" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">MN = ?</text>
      </svg>`,
      prompt: '点 C 在线段 AB 的延长线上，已知 AB = 12，M、N 分别是 AC、BC 的中点，则 MN 的长为（  ）',
      hint1: '📌 条件高亮：不管点 C 在 AB 内部还是延长线上，MN 与 C 的具体位置无关！',
      hint2: '🧠 联想公式：MN = MC − NC = ½AC − ½BC = ½(AC − BC)！',
      hint3: '✏️ 破题算式：MN = ½AB = 6！',
      options: ['4', '6', '8', '随 C 移动而变化'],
      correct: 1,
      explain: '✅ 秒杀！双中点模型永远等于 ½AB = 6！'
    },
    {
      title: '母题 3 · 度分秒 60 进制防错',
      tag: '角度换算 · 60进制',
      svg: `<svg viewBox="0 0 320 112" style="width:100%;max-width:340px;height:auto;">
        <line x1="70" y1="92" x2="210" y2="92" stroke="#64748b" stroke-width="2.5"/>
        <line x1="70" y1="92" x2="70" y2="16" stroke="#64748b" stroke-width="2.5"/>
        <rect x="70" y="80" width="12" height="12" fill="none" stroke="#64748b" stroke-width="1.6"/>
        <line x1="70" y1="92" x2="178" y2="26" stroke="#3b82f6" stroke-width="2.8"/>
        <path d="M 118 92 A 48 48 0 0 0 111 67" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
        <path d="M 102 72 A 38 38 0 0 0 70 54" fill="none" stroke="#e11d48" stroke-width="2.5"/>
        <text x="166" y="80" fill="#f59e0b" font-size="12" font-weight="700">36°24'</text>
        <text x="95" y="42" fill="#e11d48" font-size="12" font-weight="700">余角 = ?</text>
        <text x="250" y="58" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">1° = 60'</text>
      </svg>`,
      prompt: '将 25.5° 化成度、分的形式，以及计算 90° − 36°24\' 的结果分别是（  ）',
      hint1: '📌 条件高亮：1° = 60\'（不是 100\'！），借 1° 过来变成 60\' 再减！',
      hint2: '🧠 联想换算：0.5° = 0.5 × 60\' = 30\'；89°60\' − 36°24\' = 53°36\'！',
      hint3: '✏️ 破题结论：25°30\' 与 53°36\'！',
      options: ["25°50' 与 53°76'", "25°30' 与 53°36'", "25°30' 与 54°36'", "25°5' 与 53°24'"],
      correct: 1,
      explain: '✅ 完美！记住角度是 60 进制：0.5° = 30\'，90° 借位写成 89°60\' 再减 36°24\' 得 53°36\'！'
    },
    {
      title: '母题 4 · 钟表 8:30 夹角（经典防错）',
      tag: '钟表问题',
      svg: `<svg viewBox="0 0 240 140" style="width:100%;max-width:260px;height:auto;">
        <circle cx="120" cy="70" r="56" fill="rgba(59,130,246,0.08)" stroke="#64748b" stroke-width="2.4"/>
        <text x="120" y="28" fill="#64748b" font-size="12" font-weight="700" text-anchor="middle">12</text>
        <text x="164" y="74" fill="#64748b" font-size="12" font-weight="700" text-anchor="middle">3</text>
        <text x="120" y="121" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">6</text>
        <text x="76" y="74" fill="#64748b" font-size="12" font-weight="700" text-anchor="middle">9</text>
        <text x="84" y="96" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">8</text>
        <line x1="120" y1="70" x2="120" y2="112" stroke="#3b82f6" stroke-width="3" stroke-linecap="round"/>
        <line x1="120" y1="70" x2="88" y2="79" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>
        <circle cx="120" cy="70" r="4" fill="#e11d48"/>
        <path d="M 120 96 A 26 26 0 0 1 95 77" fill="none" stroke="#10b981" stroke-width="2.5"/>
        <text x="198" y="74" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">8:30</text>
      </svg>`,
      prompt: '时钟在 8 点 30 分时，时针与分针所成的较小夹角是（  ）',
      hint1: '📌 条件高亮：8:30 时，分针指 6，时针不是指 8，而是指在 8 和 9 正中间！',
      hint2: '🧠 联想万能公式：|30H − 5.5M| = |30 × 8 − 5.5 × 30|！',
      hint3: '✏️ 破题算式：|240 − 165| = 75°！',
      options: ['60°', '70°', '75°', '80°'],
      correct: 2,
      explain: '✅ 避开 60° 陷阱！两大格 60° 加上时针多走的半格 15° = 75°！'
    },
    {
      title: '母题 5 · 双直角三角尺余补不变量',
      tag: '同角余角相等',
      svg: `<svg viewBox="0 0 320 132" style="width:100%;max-width:340px;height:auto;">
        <line x1="145" y1="108" x2="45" y2="80" stroke="#3b82f6" stroke-width="2.8"/>
        <line x1="145" y1="108" x2="173" y2="18" stroke="#3b82f6" stroke-width="2.8"/>
        <line x1="145" y1="108" x2="112" y2="22" stroke="#10b981" stroke-width="2.8"/>
        <line x1="145" y1="108" x2="236" y2="75" stroke="#10b981" stroke-width="2.8"/>
        <circle cx="145" cy="108" r="4" fill="#e11d48"/>
        <text x="145" y="124" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">O</text>
        <text x="36" y="76" fill="#3b82f6" font-size="12" font-weight="700">A</text>
        <text x="104" y="18" fill="#10b981" font-size="12" font-weight="700">B</text>
        <text x="180" y="18" fill="#3b82f6" font-size="12" font-weight="700">C</text>
        <text x="246" y="76" fill="#10b981" font-size="12" font-weight="700">D</text>
        <text x="142" y="54" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">28°</text>
        <text x="268" y="34" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">∠AOC=∠BOD=90°</text>
      </svg>`,
      prompt: '将两块直角三角尺的直角顶点 O 重合叠放（∠AOC = ∠BOD = 90°），若 ∠BOC = 28°，则 ∠AOD 的度数是（  ）',
      hint1: '📌 条件高亮：∠AOD = ∠AOC + ∠BOD − ∠BOC！',
      hint2: '🧠 联想不变量：∠AOD + ∠BOC 恒等于 90° + 90° = 180°！',
      hint3: '✏️ 破题算式：∠AOD = 180° − 28° = 152°！',
      options: ['118°', '152°', '142°', '62°'],
      correct: 1,
      explain: '✅ 秒杀！记住 ∠AOD + ∠BOC = 180° ⇒ 180° − 28° = 152°！'
    }
  ];

  const segClinicState = {
    idx: 0,
    hintLevel: segClinicProblems.map(() => 0),
    answers: segClinicProblems.map(() => null)
  };

  function renderSegClinic() {
    const pillsEl = document.getElementById('seg-clinic-pills');
    const mount = document.getElementById('seg-clinic-mount');
    const scoreEl = document.getElementById('seg-clinic-score');
    if (!pillsEl || !mount) return;

    const solvedCount = segClinicState.answers.filter((a, i) => a === segClinicProblems[i].correct).length;
    if (scoreEl) scoreEl.textContent = `已通关 ${solvedCount} / ${segClinicProblems.length}`;

    pillsEl.innerHTML = segClinicProblems
      .map((p, i) => {
        const done = segClinicState.answers[i] === p.correct;
        const active = i === segClinicState.idx;
        return `<button type="button" class="clinic-pill-btn ${active ? 'is-active' : ''}" data-seg-q="${i}">${done ? '✅ ' : ''}母题 ${i + 1}</button>`;
      })
      .join('');

    pillsEl.querySelectorAll('[data-seg-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        segClinicState.idx = parseInt(btn.getAttribute('data-seg-q'), 10);
        renderSegClinic();
      });
    });

    const idx = segClinicState.idx;
    const prob = segClinicProblems[idx];
    const hLvl = segClinicState.hintLevel[idx];
    const picked = segClinicState.answers[idx];
    const isCorrect = picked === prob.correct;

    mount.innerHTML = `
      <div class="clinic-card">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="tag-pill">${prob.tag}</span>
            <h3 class="text-sm font-bold mt-1">${prob.title}</h3>
          </div>
          <div class="scaffold-bar" style="margin-bottom:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-shlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-shlvl="2">② 联想公式</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-shlvl="3">③ 破题算式</button>
          </div>
        </div>
        <div class="space-y-3">
          <div class="text-sm font-semibold leading-relaxed">${prob.prompt}</div>
          ${prob.svg ? `<div style="display:flex;justify-content:center;padding:8px;border-radius:10px;background:var(--content);border:1px solid var(--card-border);">${prob.svg}</div>` : prob.noDiagram ? `<div class="text-xs opacity-80" style="padding:6px 10px;border-radius:8px;border:1px dashed var(--border);">🚫 本题为经典无图分类讨论题（不提供配图，请自行画草图防漏解！）</div>` : ''}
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
                return `<button type="button" class="${cls}" data-sopt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${opt}</button>`;
              })
              .join('')}
          </div>
          ${picked !== null ? `<div class="callout-box ${isCorrect ? 'is-success' : 'is-danger'}">${isCorrect ? prob.explain : '❌ 再检查一下无图双解、60进制或双中点不变量！'}</div>` : ''}
          <div class="flex justify-between items-center pt-1">
            <button type="button" id="btn-seg-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
            <button type="button" id="btn-seg-clinic-next" class="primary-next-btn" ${idx === segClinicProblems.length - 1 ? 'disabled' : ''}>下一题 →</button>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-shlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-shlvl'), 10);
        segClinicState.hintLevel[idx] = segClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderSegClinic();
      });
    });
    mount.querySelectorAll('[data-sopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-sopt'), 10);
        segClinicState.answers[idx] = oi;
        if (oi === prob.correct) markSegMilestone(`seg_q_${idx}`);
        renderSegClinic();
      });
    });
    document.getElementById('btn-seg-clinic-prev')?.addEventListener('click', () => {
      if (segClinicState.idx > 0) {
        segClinicState.idx--;
        renderSegClinic();
      }
    });
    document.getElementById('btn-seg-clinic-next')?.addEventListener('click', () => {
      if (segClinicState.idx < segClinicProblems.length - 1) {
        segClinicState.idx++;
        renderSegClinic();
      }
    });
  }

  function initSegProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('seg1-proof-scaffold', {
      level1: '点 C 在线段 AB 延长线上，M、N 分别为 AC、BC 中点，求证 MN = ½AB。',
      level2: '利用中点定义写出 MC = ½AC、NC = ½BC，再用线段差 MN = MC − NC 提取公因式 ½！',
      level3: '拖动上方红点 C 到点 B 右侧，对照观察 MC − NC！',
      steps: [
        { prefix: '∵ M、N 分别为 AC、BC 中点，∴ MC = ½AC，NC =', choices: ['½BC', '2BC', '½AB'], correct: 0, suffix: '；', feedback: '中点平分线段！' },
        { prefix: '∴ MN = MC − NC = ½(AC − BC) =', choices: ['½AC', '½AB', 'AB'], correct: 1, suffix: '。', feedback: '完美消去动点 C！' }
      ]
    });

    window.mountGeometryProofScaffold('seg2-proof-scaffold', {
      level1: '已知 ∠AOC = ∠BOD = 90°，求证 ∠AOB = ∠COD（同角的余角相等）。',
      level2: '用公共重叠角 ∠BOC 分别把 ∠AOB 和 ∠COD 表示为 90° − ∠BOC！',
      level3: '切到「双直角三角尺」模式，对照 ∠1、∠2、∠3 的关系！',
      steps: [
        { prefix: '∵ ∠AOB + ∠BOC = 90°，∠COD + ∠BOC = 90°，∴ ∠AOB 与 ∠COD 都是 ∠BOC 的', choices: ['补角', '余角', '对顶角'], correct: 1, suffix: '；', feedback: '和为 90° 互为余角！' },
        { prefix: '依据“同角的余角相等”，直接得出 ∠AOB =', choices: ['∠COD', '∠BOC', '90°'], correct: 0, suffix: '。', feedback: '初中最高频倒角定理！' }
      ]
    });

    window.mountGeometryProofScaffold('seg3-proof-scaffold', {
      level1: '推导时钟在 H 点 M 分时的夹角公式 |30H − 5.5M|。',
      level2: '表盘一圈 360° 共 12 大格（每大格 30°）、60 小格（每分钟分针走 6°，时针走 0.5°）！',
      level3: '时针总角 = 30H + 0.5M，分针总角 = 6M，两式相减即得！',
      steps: [
        { prefix: '分针每分钟走 6°，时针每小时走 30°、每分钟走', choices: ['0.5°', '1°', '5°'], correct: 0, suffix: '；', feedback: '30° ÷ 60 = 0.5°/分！' },
        { prefix: '两针角度差 = |(30H + 0.5M) − 6M| =', choices: ['|30H − 6M|', '|30H − 5.5M|', '|30H + 5.5M|'], correct: 1, suffix: '。', feedback: '钟表题万能公式！' }
      ]
    });
  }

  function initSegNavigation() {
    function switchSegStage(id) {
      document.querySelectorAll('.seg-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-seg-stage') === id);
      });
      document.querySelectorAll('.seg-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'seg-stage-1') {
        markSegMilestone('seg_s1');
        requestAnimationFrame(drawSegStage1);
      } else if (id === 'seg-stage-2') {
        markSegMilestone('seg_s2');
        requestAnimationFrame(drawSegStage2);
      } else if (id === 'seg-stage-3') {
        markSegMilestone('seg_s3');
        requestAnimationFrame(drawSegStage3);
      } else if (id === 'seg-stage-4') {
        markSegMilestone('seg_s4');
        requestAnimationFrame(renderSegClinic);
      }
    }

    document.querySelectorAll('.seg-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchSegStage(t.getAttribute('data-seg-stage')));
    });
    document.querySelectorAll('[data-goto-seg-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchSegStage(btn.getAttribute('data-goto-seg-stage'));
        document.getElementById('seg-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawSegAll() {
    updateSegProgress();
    drawSegStage1();
    drawSegStage2();
    drawSegStage3();
    renderSegClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSegNavigation();
    initSegStage1();
    initSegStage2();
    initSegStage3();
    renderSegClinic();
    initSegProofScaffolds();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawSegAll));
      ['canvas-seg1', 'canvas-seg2', 'canvas-seg3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawSegAll);
    }
    window.addEventListener('themechange', redrawSegAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawSegAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
