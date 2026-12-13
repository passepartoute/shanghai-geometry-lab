/* ============================================================================
   Shanghai Junior High Geometry Interactive Lab — Topic 18
   新课标必考：《尺规作图互动工坊》
   - Stage 1: 五大基本尺规作图步进模拟器 (含“半径 ≤ ½AB 两弧不相交”反例！)
   - Stage 2: 三角形外接圆(外心) vs 内切圆(内心) 尺规对照 & 60° 合体磁吸
   - Stage 3: 实战条件作图交互闯关 (选正确尺规动作实时画痕迹)
   - Stage 4: 5 道上海新课标尺规作图识图诊所 + 3 组 ∵/∴ 交互证明脚手架
   ============================================================================ */
(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const fmt = (v, n = 1) => {
    const r = Math.abs(v) < 1e-6 ? 0 : v;
    return Number(r.toFixed(n)).toString();
  };

  function isLightTheme() {
    const t = document.documentElement.getAttribute('data-theme');
    if (t === 'light') return true;
    if (t === 'dark') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
  }

  function palette() {
    const light = isLightTheme();
    return {
      bg: light ? '#f8fafc' : '#0f172a',
      grid: light ? 'rgba(15,23,42,0.08)' : 'rgba(226,232,240,0.08)',
      axis: light ? 'rgba(15,23,42,0.4)' : 'rgba(226,232,240,0.4)',
      text: light ? '#0f172a' : '#f1f5f9',
      muted: light ? '#475569' : '#94a3b8',
      blue: light ? '#2563eb' : '#60a5fa',
      blueFill: light ? 'rgba(37,99,235,0.16)' : 'rgba(96,165,250,0.22)',
      emerald: light ? '#059669' : '#34d399',
      emeraldFill: light ? 'rgba(5,150,105,0.16)' : 'rgba(52,211,153,0.22)',
      amber: light ? '#d97706' : '#fbbf24',
      amberFill: light ? 'rgba(217,119,6,0.18)' : 'rgba(251,191,36,0.24)',
      rose: light ? '#e11d48' : '#fb7185',
      roseFill: light ? 'rgba(225,29,72,0.16)' : 'rgba(251,113,133,0.22)',
      violet: light ? '#7c3aed' : '#a78bfa',
    };
  }

  function setupCanvas(canvas, logicalHeight = 350) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.style.width = '100%';
    canvas.style.height = `${logicalHeight}px`;
    const rect = canvas.getBoundingClientRect();
    const parent = canvas.parentElement;
    const w = Math.max(260, Math.floor(rect.width || (parent ? parent.clientWidth - 20 : 540) || 540));
    const h = logicalHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function getCanvasPos(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    const pt = e.touches && e.touches.length ? e.touches[0] : e;
    return { x: pt.clientX - rect.left, y: pt.clientY - rect.top };
  }

  function drawLine(ctx, x1, y1, x2, y2, color, width = 2.2, dash = null) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawArc(ctx, cx, cy, r, a0, a1, color, width = 2, dash = [5, 4]) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.stroke();
    ctx.restore();
  }

  function drawDot(ctx, x, y, fill, ring = '#ffffff', r = 5.5) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ring;
    ctx.stroke();
    ctx.restore();
  }

  function drawLabel(ctx, text, x, y, color, align = 'center', baseline = 'middle', font = '700 12px system-ui, sans-serif') {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* ==========================================================================
     STAGE 1: 五大基本尺规作图步进模拟器 (含“半径 ≤ ½AB 两弧不相交”反例)
     ========================================================================== */
  const c1 = {
    tool: 'perp_bis', // 'perp_bis' | 'ang_bis' | 'copy_ang' | 'drop_perp' | 'find_center'
    step: 3,          // 0..3
    radRatio: 0.68,   // ratio of AB (0.35..0.85) for perp_bis counterexample!
  };

  const C1_STEPS = {
    perp_bis: [
      '初始状态：已知线段 AB（尺规禁止用刻度尺量中点！）',
      '第 1 步：以 A 为圆心，取大于 ½AB 的半径 R 画弧。',
      '第 2 步：保持圆规开口不变，以 B 为圆心、同样半径 R 画弧，两弧交于 M、N。',
      '第 3 步：用无刻度直尺连接 M、N，直线 MN 即为 AB 的垂直平分线（SSS 证全等）！',
    ],
    ang_bis: [
      '初始状态：已知 ∠AOB（禁止用量角器量度数！）',
      '第 1 步：以 O 为圆心、任意半径画弧，交 OA、OB 于点 M、N（保证 OM = ON）。',
      '第 2 步：分别以 M、N 为圆心、大于 ½MN 的相同半径画弧，两弧在角内交于 P。',
      '第 3 步：作射线 OP，由 △OMP ≅ △ONP (SSS) 得 OP 严格平分 ∠AOB！',
    ],
    copy_ang: [
      '初始状态：已知 ∠O，要在右侧射线 O′A′ 上作 ∠A′O′B′ = ∠O。',
      '第 1 步：分别以 O、O′ 为圆心、相同半径 r 画弧，交出 M、N 与 M′。',
      '第 2 步：用圆规量取弦长 d = MN，再以 M′ 为圆心、d 为半径画弧交前弧于 N′。',
      '第 3 步：连射线 O′N′，由 △OMN ≅ △O′M′N′ (SSS) 得两角严格相等！',
    ],
    drop_perp: [
      '初始状态：直线 l 外一点 P，用尺规过 P 作 l 的垂线。',
      '第 1 步：以 P 为圆心、适当大半径画弧，交直线 l 于 A、B 两点（PA = PB）。',
      '第 2 步：分别以 A、B 为圆心、大于 ½AB 同半径在另一侧画弧交于 Q（QA = QB）。',
      '第 3 步：连直线 PQ，由对称轴性质得 PQ ⊥ l！',
    ],
    find_center: [
      '初始状态：一块破损的残缺圆弧，用尺规还原它的圆心 O！',
      '第 1 步：在圆弧上任取三点 A、B、C，连接两条弦 AB 与 BC。',
      '第 2 步：分别用尺规作出弦 AB 和弦 BC 的垂直平分线。',
      '第 3 步：两条中垂线的交点 O 到 A、B、C 等距，就是唯一的圆心！',
    ],
  };

  function drawCmpStage1() {
    const canvas = byId('canvas-cmp1');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const st = c1.step;
    let warnBad = false;

    if (c1.tool === 'perp_bis') {
      const A = { x: w * 0.25, y: h * 0.52 };
      const B = { x: w * 0.75, y: h * 0.52 };
      const ab = B.x - A.x;
      const R = ab * c1.radRatio;
      const valid = c1.radRatio > 0.505;
      warnBad = !valid && st >= 2;

      drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 3);
      drawDot(ctx, A.x, A.y, pal.blue, '#ffffff', 6);
      drawDot(ctx, B.x, B.y, pal.emerald, '#ffffff', 6);
      drawLabel(ctx, 'A', A.x - 16, A.y, pal.blue);
      drawLabel(ctx, 'B', B.x + 16, B.y, pal.emerald);

      if (st >= 1) drawArc(ctx, A.x, A.y, R, -1.25, 1.25, pal.blue, 2.2);
      if (st >= 2) drawArc(ctx, B.x, B.y, R, Math.PI - 1.25, Math.PI + 1.25, pal.emerald, 2.2);

      if (valid && st >= 2) {
        const dy = Math.sqrt(Math.max(0, R * R - (ab * 0.5) ** 2));
        const M = { x: (A.x + B.x) * 0.5, y: A.y - dy };
        const N = { x: (A.x + B.x) * 0.5, y: A.y + dy };
        drawDot(ctx, M.x, M.y, pal.amber, '#ffffff', 6);
        drawDot(ctx, N.x, N.y, pal.amber, '#ffffff', 6);
        drawLabel(ctx, 'M', M.x + 16, M.y, pal.amber);
        drawLabel(ctx, 'N', N.x + 16, N.y, pal.amber);
        if (st >= 3) {
          drawLine(ctx, M.x, M.y - 24, N.x, N.y + 24, pal.rose, 2.8);
          drawLine(ctx, M.x, A.y - 10, M.x + 10, A.y - 10, pal.rose, 1.6);
          drawLine(ctx, M.x + 10, A.y - 10, M.x + 10, A.y, pal.rose, 1.6);
          drawLabel(ctx, '垂直平分线 MN', M.x + 64, M.y - 14, pal.rose);
        }
      } else if (!valid && st >= 2) {
        drawLabel(ctx, `⚠️ 半径 R = ${fmt(c1.radRatio, 2)}AB ≤ ½AB，两弧永不相交！`, w * 0.5, 42, pal.rose, 'center', 'middle', '800 13px system-ui, sans-serif');
      }
    } else if (c1.tool === 'ang_bis') {
      const O = { x: w * 0.18, y: h * 0.72 };
      const r1 = 105;
      const a1 = -0.92, a2 = -0.08;
      drawLine(ctx, O.x, O.y, O.x + 250 * Math.cos(a1), O.y + 250 * Math.sin(a1), pal.text, 2.8);
      drawLine(ctx, O.x, O.y, O.x + 250 * Math.cos(a2), O.y + 250 * Math.sin(a2), pal.text, 2.8);
      drawDot(ctx, O.x, O.y, pal.text, '#ffffff', 6);
      drawLabel(ctx, 'O', O.x - 14, O.y + 10, pal.text);

      const M = { x: O.x + r1 * Math.cos(a1), y: O.y + r1 * Math.sin(a1) };
      const N = { x: O.x + r1 * Math.cos(a2), y: O.y + r1 * Math.sin(a2) };
      if (st >= 1) {
        drawArc(ctx, O.x, O.y, r1, a1 - 0.12, a2 + 0.12, pal.blue, 2.2);
        drawDot(ctx, M.x, M.y, pal.blue, '#ffffff', 5.5);
        drawDot(ctx, N.x, N.y, pal.blue, '#ffffff', 5.5);
        drawLabel(ctx, 'M', M.x - 14, M.y - 10, pal.blue);
        drawLabel(ctx, 'N', N.x + 4, N.y + 16, pal.blue);
      }
      const midA = (a1 + a2) * 0.5;
      const r2 = 88;
      const dMid = r1 * Math.cos((a2 - a1) * 0.5) + Math.sqrt(r2 * r2 - (r1 * Math.sin((a2 - a1) * 0.5)) ** 2);
      const P = { x: O.x + dMid * Math.cos(midA), y: O.y + dMid * Math.sin(midA) };
      if (st >= 2) {
        const am = Math.atan2(P.y - M.y, P.x - M.x);
        const an = Math.atan2(P.y - N.y, P.x - N.x);
        drawArc(ctx, M.x, M.y, r2, am - 0.5, am + 0.5, pal.emerald, 2.2);
        drawArc(ctx, N.x, N.y, r2, an - 0.5, an + 0.5, pal.amber, 2.2);
        drawDot(ctx, P.x, P.y, pal.rose, '#ffffff', 6.5);
        drawLabel(ctx, 'P', P.x + 14, P.y - 8, pal.rose);
      }
      if (st >= 3) {
        drawLine(ctx, O.x, O.y, O.x + 250 * Math.cos(midA), O.y + 250 * Math.sin(midA), pal.rose, 2.8);
        drawLabel(ctx, '角平分线 OP', O.x + 225 * Math.cos(midA), O.y + 225 * Math.sin(midA) - 16, pal.rose);
      }
    } else if (c1.tool === 'copy_ang') {
      const O1 = { x: w * 0.12, y: h * 0.72 };
      const O2 = { x: w * 0.56, y: h * 0.72 };
      const r = 82, ang = -0.82;
      drawLine(ctx, O1.x, O1.y, O1.x + 150, O1.y, pal.text, 2.6);
      drawLine(ctx, O1.x, O1.y, O1.x + 145 * Math.cos(ang), O1.y + 145 * Math.sin(ang), pal.text, 2.6);
      drawLine(ctx, O2.x, O2.y, O2.x + 165, O2.y, pal.text, 2.6);
      drawLabel(ctx, '已知 ∠O', O1.x + 30, O1.y + 20, pal.muted);
      drawLabel(ctx, '目标 O′', O2.x + 26, O2.y + 20, pal.muted);

      const M1 = { x: O1.x + r, y: O1.y };
      const N1 = { x: O1.x + r * Math.cos(ang), y: O1.y + r * Math.sin(ang) };
      const M2 = { x: O2.x + r, y: O2.y };
      const N2 = { x: O2.x + r * Math.cos(ang), y: O2.y + r * Math.sin(ang) };
      const chord = Math.hypot(N1.x - M1.x, N1.y - M1.y);

      if (st >= 1) {
        drawArc(ctx, O1.x, O1.y, r, ang - 0.15, 0.15, pal.blue, 2.2);
        drawArc(ctx, O2.x, O2.y, r, ang - 0.15, 0.15, pal.blue, 2.2);
        [M1, N1, M2].forEach((p) => drawDot(ctx, p.x, p.y, pal.blue, '#ffffff', 5));
      }
      if (st >= 2) {
        drawLine(ctx, M1.x, M1.y, N1.x, N1.y, pal.amber, 2, [4, 4]);
        const am = Math.atan2(N2.y - M2.y, N2.x - M2.x);
        drawArc(ctx, M2.x, M2.y, chord, am - 0.45, am + 0.45, pal.amber, 2.4);
        drawDot(ctx, N2.x, N2.y, pal.rose, '#ffffff', 6);
        drawLabel(ctx, '量弦长 d=MN', (M1.x + N1.x) * 0.5 + 32, (M1.y + N1.y) * 0.5, pal.amber);
      }
      if (st >= 3) {
        drawLine(ctx, O2.x, O2.y, O2.x + 150 * Math.cos(ang), O2.y + 150 * Math.sin(ang), pal.rose, 2.8);
        drawLabel(ctx, '∠O′ = ∠O (SSS)', O2.x + 95, O2.y - 105, pal.rose);
      }
    } else if (c1.tool === 'drop_perp') {
      const ly = h * 0.54;
      const P = { x: w * 0.50, y: ly - 92 };
      const R1 = 122;
      const dx = Math.sqrt(R1 * R1 - 92 * 92);
      const A = { x: P.x - dx, y: ly }, B = { x: P.x + dx, y: ly };
      const R2 = 104;
      const dyQ = Math.sqrt(R2 * R2 - dx * dx);
      const Q = { x: P.x, y: ly + dyQ };

      drawLine(ctx, 36, ly, w - 36, ly, pal.text, 2.6);
      drawDot(ctx, P.x, P.y, pal.rose, '#ffffff', 6.5);
      drawLabel(ctx, '直线外一点 P', P.x, P.y - 16, pal.rose);
      if (st >= 1) {
        drawArc(ctx, P.x, P.y, R1, 0.72, Math.PI - 0.72, pal.blue, 2.2);
        drawDot(ctx, A.x, A.y, pal.blue, '#ffffff', 5.5);
        drawDot(ctx, B.x, B.y, pal.blue, '#ffffff', 5.5);
        drawLabel(ctx, 'A', A.x - 14, ly - 14, pal.blue);
        drawLabel(ctx, 'B', B.x + 14, ly - 14, pal.blue);
      }
      if (st >= 2) {
        const aa = Math.atan2(Q.y - A.y, Q.x - A.x);
        const ab = Math.atan2(Q.y - B.y, Q.x - B.x);
        drawArc(ctx, A.x, A.y, R2, aa - 0.45, aa + 0.45, pal.emerald, 2.2);
        drawArc(ctx, B.x, B.y, R2, ab - 0.45, ab + 0.45, pal.amber, 2.2);
        drawDot(ctx, Q.x, Q.y, pal.amber, '#ffffff', 6);
        drawLabel(ctx, 'Q', Q.x + 16, Q.y, pal.amber);
      }
      if (st >= 3) {
        drawLine(ctx, P.x, P.y, Q.x, Q.y + 18, pal.rose, 2.8);
        drawLine(ctx, P.x, ly - 10, P.x + 10, ly - 10, pal.rose, 1.6);
        drawLine(ctx, P.x + 10, ly - 10, P.x + 10, ly, pal.rose, 1.6);
        drawLabel(ctx, 'PQ ⊥ l', P.x + 38, ly - 38, pal.rose);
      }
    } else {
      // Find center of broken arc
      const O = { x: w * 0.50, y: h * 0.68 };
      const R = 135;
      drawArc(ctx, O.x, O.y, R, -2.55, -0.55, pal.blue, 3.5, null);
      const A = { x: O.x + R * Math.cos(-2.45), y: O.y + R * Math.sin(-2.45) };
      const B = { x: O.x + R * Math.cos(-1.58), y: O.y + R * Math.sin(-1.58) };
      const C = { x: O.x + R * Math.cos(-0.68), y: O.y + R * Math.sin(-0.68) };
      if (st >= 1) {
        drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 2.2);
        drawLine(ctx, B.x, B.y, C.x, C.y, pal.text, 2.2);
        [A, B, C].forEach((p, idx) => {
          drawDot(ctx, p.x, p.y, pal.blue, '#ffffff', 5.5);
          drawLabel(ctx, ['A', 'B', 'C'][idx], p.x, p.y - 16, pal.blue);
        });
      }
      if (st >= 2) {
        const mAB = { x: (A.x + B.x) * 0.5, y: (A.y + B.y) * 0.5 };
        const mBC = { x: (B.x + C.x) * 0.5, y: (B.y + C.y) * 0.5 };
        drawLine(ctx, mAB.x - (O.x - mAB.x) * 0.35, mAB.y - (O.y - mAB.y) * 0.35, O.x + (O.x - mAB.x) * 0.25, O.y + (O.y - mAB.y) * 0.25, pal.emerald, 2.2, [6, 4]);
        drawLine(ctx, mBC.x - (O.x - mBC.x) * 0.35, mBC.y - (O.y - mBC.y) * 0.35, O.x + (O.x - mBC.x) * 0.25, O.y + (O.y - mBC.y) * 0.25, pal.amber, 2.2, [6, 4]);
      }
      if (st >= 3) {
        drawArc(ctx, O.x, O.y, R, 0, Math.PI * 2, pal.rose, 1.6, [5, 5]);
        drawDot(ctx, O.x, O.y, pal.rose, '#ffffff', 7.5);
        drawLabel(ctx, '唯一圆心 O（双中垂线交点）', O.x, O.y + 20, pal.rose);
      }
    }

    const box = byId('cmp1-insight');
    if (box) {
      box.innerHTML = `<strong>🧭 当前步骤（${st} / 3）：</strong><br/>${C1_STEPS[c1.tool][st]}`;
    }
    const snap = byId('cmp1-snap');
    if (snap) {
      snap.textContent = warnBad
        ? '❌ 反例警报：圆规半径 ≤ ½AB 时两弧永不相交！必须满足 R > ½AB！'
        : `✅ 尺规核心铁律：保留作图圆弧痕迹，每一步全等证明都靠 SSS！`;
      snap.className = `snap-badge ${warnBad ? 'is-snapped' : 'is-idle'}`;
    }
  }

  function initCmpStage1() {
    if (!byId('canvas-cmp1')) return;
    const radWrap = byId('cmp1-rad-wrap');
    const radS = byId('cmp1-rad'), radV = byId('cmp1-rad-val');

    function sync() {
      if (radWrap) radWrap.classList.toggle('hidden', c1.tool !== 'perp_bis');
      if (radV) radV.textContent = `R = ${fmt(c1.radRatio, 2)} AB`;
      document.querySelectorAll('.cmp1-tool-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-cmp1-tool') === c1.tool);
      });
      document.querySelectorAll('[data-cmp1-step]').forEach((b) => {
        b.classList.toggle('is-active', parseInt(b.getAttribute('data-cmp1-step'), 10) === c1.step);
      });
      drawCmpStage1();
    }

    document.querySelectorAll('.cmp1-tool-btn').forEach((b) => {
      b.addEventListener('click', () => { c1.tool = b.getAttribute('data-cmp1-tool') || 'perp_bis'; c1.step = 3; sync(); });
    });
    document.querySelectorAll('[data-cmp1-step]').forEach((b) => {
      b.addEventListener('click', () => { c1.step = parseInt(b.getAttribute('data-cmp1-step'), 10); sync(); });
    });
    radS?.addEventListener('input', () => { c1.radRatio = parseFloat(radS.value); sync(); });
    sync();
  }

  /* ==========================================================================
     STAGE 2: 三角形外接圆（外心）vs 内切圆（内心）尺规对照
     ========================================================================== */
  const c2 = {
    mode: 'both', // 'circum' | 'in' | 'both'
    ax: 0.44,     // normalized 0.12..0.88
    ay: 0.24,     // normalized 0.14..0.55
    dragging: false,
  };

  function drawCmpStage2() {
    const canvas = byId('canvas-cmp2');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const B = { x: w * 0.28, y: h * 0.72 };
    const C = { x: w * 0.72, y: h * 0.72 };
    const bc = C.x - B.x;
    // Equilateral apex for magnetic snap!
    const eqA = { x: (B.x + C.x) * 0.5, y: B.y - bc * Math.sqrt(3) * 0.5 };
    let A = { x: w * c2.ax, y: h * c2.ay };
    const isEqui = Math.hypot(A.x - eqA.x, A.y - eqA.y) < 14;
    if (isEqui) A = { ...eqA };

    // Compute Circumcenter O
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2v = C.x * C.x + C.y * C.y;
    const O = {
      x: (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2v * (A.y - B.y)) / d,
      y: (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2v * (B.x - A.x)) / d,
    };
    const R = Math.hypot(A.x - O.x, A.y - O.y);

    // Compute Incenter I & inradius r
    const la = Math.hypot(C.x - B.x, C.y - B.y);
    const lb = Math.hypot(C.x - A.x, C.y - A.y);
    const lc = Math.hypot(B.x - A.x, B.y - A.y);
    const perim = la + lb + lc;
    const I = {
      x: (la * A.x + lb * B.x + lc * C.x) / perim,
      y: (la * A.y + lb * B.y + lc * C.y) / perim,
    };
    const area = Math.abs(d) * 0.25;
    const rIn = (2 * area) / perim;

    // Triangle
    ctx.save();
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath();
    ctx.fillStyle = pal.grid; ctx.fill();
    ctx.restore();

    if (c2.mode === 'circum' || c2.mode === 'both') {
      drawArc(ctx, O.x, O.y, R, 0, Math.PI * 2, pal.blue, 2.2, [6, 4]);
      const mBC = { x: (B.x + C.x) * 0.5, y: B.y };
      const mAB = { x: (A.x + B.x) * 0.5, y: (A.y + B.y) * 0.5 };
      drawLine(ctx, mBC.x, mBC.y, O.x, O.y, pal.blue, 1.5, [4, 4]);
      drawLine(ctx, mAB.x, mAB.y, O.x, O.y, pal.blue, 1.5, [4, 4]);
      drawDot(ctx, O.x, O.y, pal.blue, '#ffffff', 6.5);
      drawLabel(ctx, '外心 O', O.x + 26, O.y - 10, pal.blue);
    }
    if (c2.mode === 'in' || c2.mode === 'both') {
      drawArc(ctx, I.x, I.y, rIn, 0, Math.PI * 2, pal.emerald, 2.2, null);
      drawLine(ctx, B.x, B.y, I.x, I.y, pal.emerald, 1.5, [4, 4]);
      drawLine(ctx, C.x, C.y, I.x, I.y, pal.emerald, 1.5, [4, 4]);
      drawLine(ctx, I.x, I.y, I.x, B.y, pal.amber, 1.8, [3, 3]);
      drawDot(ctx, I.x, I.y, pal.emerald, '#ffffff', 6.5);
      drawLabel(ctx, '内心 I', I.x - 28, I.y + 4, pal.emerald);
    }

    drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 2.6);
    drawLine(ctx, B.x, B.y, C.x, C.y, pal.text, 2.6);
    drawLine(ctx, C.x, C.y, A.x, A.y, pal.text, 2.6);
    drawDot(ctx, B.x, B.y, pal.text, '#ffffff', 5.5);
    drawDot(ctx, C.x, C.y, pal.text, '#ffffff', 5.5);
    drawDot(ctx, A.x, A.y, pal.rose, '#ffffff', 8);
    drawLabel(ctx, 'A (拖动我)', A.x, A.y - 17, pal.rose);
    drawLabel(ctx, 'B', B.x - 14, B.y + 10, pal.text);
    drawLabel(ctx, 'C', C.x + 14, C.y + 10, pal.text);

    // Check triangle type by cos of largest angle
    const sides = [la, lb, lc].sort((x, y) => x - y);
    const diffSq = sides[0] * sides[0] + sides[1] * sides[1] - sides[2] * sides[2];
    const triType = Math.abs(diffSq) < 1200 ? '直角△（外心在斜边中点！）' : diffSq > 0 ? '锐角△（外心在内部）' : '钝角△（外心跑到外部！）';

    const inv = byId('cmp2-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card"><div class="inv-label">外心 O（中垂线交点）</div><div class="inv-val">${triType}</div></div>
        <div class="inv-card"><div class="inv-label">内心 I（角平分线交点）</div><div class="inv-val">永远在三角形内部</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">两心距离 OI</div><div class="inv-val">${isEqui ? '0（等边△双心合一!）' : fmt(Math.hypot(O.x - I.x, O.y - I.y), 1) + ' px'}</div></div>
      `;
    }
    const snap = byId('cmp2-snap');
    if (snap) {
      snap.textContent = isEqui
        ? '🧲 已磁吸等边三角形！外心 O 与内心 I 完美重合，且外接圆半径 R = 2r！'
        : '🧲 拖动红点 A 拉成钝角或接近等边三角形，观察外心 O 飞出三角形而内心 I 稳居内部！';
      snap.className = `snap-badge ${isEqui ? 'is-snapped' : 'is-idle'}`;
    }
  }

  function initCmpStage2() {
    const canvas = byId('canvas-cmp2');
    if (!canvas) return;
    document.querySelectorAll('.cmp2-mode-btn').forEach((b) => {
      b.addEventListener('click', () => {
        c2.mode = b.getAttribute('data-cmp2-mode') || 'both';
        document.querySelectorAll('.cmp2-mode-btn').forEach((x) => x.classList.toggle('is-active', x === b));
        drawCmpStage2();
      });
    });
    byId('btn-cmp2-equi')?.addEventListener('click', () => {
      const w = canvas.clientWidth || 540;
      const bc = w * 0.44;
      c2.ax = 0.5;
      c2.ay = clamp((350 * 0.72 - bc * Math.sqrt(3) * 0.5) / 350, 0.12, 0.6);
      drawCmpStage2();
    });
    byId('btn-cmp2-obtuse')?.addEventListener('click', () => { c2.ax = 0.22; c2.ay = 0.44; drawCmpStage2(); });

    function onDown(e) {
      const pos = getCanvasPos(canvas, e);
      const ax = canvas.clientWidth * c2.ax, ay = 350 * c2.ay;
      if (Math.hypot(pos.x - ax, pos.y - ay) <= 28) {
        c2.dragging = true;
        if (e.cancelable) e.preventDefault();
      }
    }
    function onMove(e) {
      if (!c2.dragging) return;
      if (e.cancelable) e.preventDefault();
      const pos = getCanvasPos(canvas, e);
      c2.ax = clamp(pos.x / canvas.clientWidth, 0.12, 0.88);
      c2.ay = clamp(pos.y / 350, 0.14, 0.58);
      drawCmpStage2();
    }
    function onUp() { c2.dragging = false; }
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    drawCmpStage2();
  }

  /* ==========================================================================
     STAGE 3: 实战条件作图交互闯关
     ========================================================================== */
  const CHALLENGES = [
    {
      title: '挑战 1 · 公路旁建水站，使它到两村庄 A、B 距离相等',
      ask: '要在直线公路 l 上找一点 P，使 PA = PB，应使用哪一项尺规基本作图？',
      correct: 'perp_bis',
      explain: '到线段两端点距离相等的点的轨迹是线段 AB 的垂直平分线！作 AB 中垂线交公路 l 于点 P 即得！',
    },
    {
      title: '挑战 2 · 在边 BC 上找一点 P，使点 P 到 AB、AC 两边距离相等',
      ask: '已知 △ABC，要在边 BC 上作一点 P 使它到 AB、AC 的垂线段等长，应作什么？',
      correct: 'ang_bis',
      explain: '到角两边距离相等的点的轨迹是角平分线！用尺规作 ∠BAC 的角平分线交 BC 于点 P 即得！',
    },
    {
      title: '挑战 3 · 在边 BC 上找一点 P，使 ∠APC = 2∠B',
      ask: '提示：外角 ∠APC = ∠B + ∠BAP，要让 ∠BAP = ∠B，就等价于让 PA = PB！应作什么？',
      correct: 'perp_bis',
      explain: '太妙了！∠APC = 2∠B ⇔ ∠BAP = ∠B ⇔ PA = PB ⇔ 作 AB 的垂直平分线交 BC 于 P！上海模考压轴原题！',
    },
  ];
  let c3Idx = 0;
  let c3Solved = false;

  function renderCmpStage3() {
    const mount = byId('cmp3-challenge-box');
    if (!mount) return;
    const ch = CHALLENGES[c3Idx];
    mount.innerHTML = `
      <div class="chip-row mb-3">
        ${CHALLENGES.map((_, i) => `<button type="button" class="action-chip ${i === c3Idx ? 'is-active' : ''}" data-c3-idx="${i}">挑战 ${i + 1}</button>`).join('')}
      </div>
      <div class="callout-box mb-3">
        <strong>${ch.title}</strong>
        <p style="margin:6px 0 0;line-height:1.6;">${ch.ask}</p>
      </div>
      <div class="chip-row mb-3">
        <button type="button" class="action-chip" data-c3-pick="perp_bis">📏 作线段 AB 的垂直平分线</button>
        <button type="button" class="action-chip" data-c3-pick="ang_bis">📐 作 ∠A 的角平分线</button>
        <button type="button" class="action-chip" data-c3-pick="drop_perp">⊥ 过 A 作 BC 的垂线</button>
      </div>
      <div id="cmp3-fb" class="callout-box ${c3Solved ? '' : 'hidden'}">${c3Solved ? `<strong>✅ 作图成功！</strong> ${ch.explain}` : ''}</div>
    `;
    mount.querySelectorAll('[data-c3-idx]').forEach((b) => {
      b.addEventListener('click', () => { c3Idx = parseInt(b.getAttribute('data-c3-idx'), 10); c3Solved = false; renderCmpStage3(); });
    });
    mount.querySelectorAll('[data-c3-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        const pick = b.getAttribute('data-c3-pick');
        const fb = byId('cmp3-fb');
        if (!fb) return;
        fb.classList.remove('hidden');
        if (pick === ch.correct) {
          c3Solved = true;
          b.classList.add('is-active');
          fb.innerHTML = `<strong>✅ 作图成功！</strong> ${ch.explain}`;
        } else {
          fb.innerHTML = '<strong>❌ 痕迹不对哦！</strong> 想想题目要求的是“到两点等距（中垂线）”还是“到两边等距（角平分线）”？';
        }
      });
    });
  }

  /* ==========================================================================
     STAGE 4: 5 道尺规作图识图诊所
     ========================================================================== */
  const CMP_CLINIC = [
    {
      title: '题 1 · 尺规作线段垂直平分线的半径要求',
      badge: '反例避坑',
      svg: `<svg viewBox="0 0 280 112" style="width:100%;max-width:300px;height:auto;">
        <line x1="56" y1="62" x2="224" y2="62" stroke="#64748b" stroke-width="3"/>
        <path d="M 124 22 A 86 86 0 0 1 124 102" fill="none" stroke="#3b82f6" stroke-width="2" stroke-dasharray="5 4"/>
        <path d="M 156 22 A 86 86 0 0 0 156 102" fill="none" stroke="#10b981" stroke-width="2" stroke-dasharray="5 4"/>
        <circle cx="56" cy="62" r="4.5" fill="#3b82f6"/><text x="42" y="66" fill="#3b82f6" font-size="12" font-weight="700">A</text>
        <circle cx="224" cy="62" r="4.5" fill="#10b981"/><text x="238" y="66" fill="#10b981" font-size="12" font-weight="700">B</text>
        <text x="140" y="84" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">AB = 8 cm · 半径 R = ?</text>
      </svg>`,
      stem: '用尺规作线段 AB（长 8 cm）的垂直平分线时，分别以 A、B 为圆心画弧，所取半径 R 必须满足？',
      hint: '回想第一关反例：半径太小两弧碰不到！',
      options: ['R > 2 cm', 'R ≥ 4 cm', 'R > 4 cm', 'R = 8 cm'],
      answer: 2,
      explain: '必须严格大于 ½AB = 4 cm！若 R = 4 cm，两弧仅相切于中点 1 个点，无法确定垂直平分线！',
    },
    {
      title: '题 2 · 尺规作角平分线的全等依据',
      badge: '原理溯源',
      svg: `<svg viewBox="0 0 280 124" style="width:100%;max-width:300px;height:auto;">
        <line x1="46" y1="96" x2="232" y2="96" stroke="#64748b" stroke-width="2.4"/>
        <line x1="46" y1="96" x2="188" y2="18" stroke="#64748b" stroke-width="2.4"/>
        <path d="M 118 96 A 72 72 0 0 0 109 61" fill="none" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4 3"/>
        <line x1="46" y1="96" x2="220" y2="46" stroke="#e11d48" stroke-width="2.6"/>
        <line x1="109" y1="61" x2="178" y2="58" stroke="#10b981" stroke-width="1.8" stroke-dasharray="4 3"/>
        <line x1="118" y1="96" x2="178" y2="58" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="46" cy="96" r="4" fill="#64748b"/><text x="34" y="102" fill="#64748b" font-size="12" font-weight="700">O</text>
        <circle cx="109" cy="61" r="4" fill="#3b82f6"/><text x="98" y="50" fill="#3b82f6" font-size="12" font-weight="700">M</text>
        <circle cx="118" cy="96" r="4" fill="#3b82f6"/><text x="118" y="114" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">N</text>
        <circle cx="178" cy="58" r="4.5" fill="#e11d48"/><text x="188" y="50" fill="#e11d48" font-size="12" font-weight="700">P</text>
      </svg>`,
      stem: '尺规作 ∠AOB 的平分线 OP 时，得到 OM = ON、PM = PN，再加公共边 OP = OP，由此证明 OP 平分 ∠AOB 依据的全等判定定理是？',
      hint: '三组对应边分别相等！',
      options: ['SAS', 'ASA', 'SSS', 'HL'],
      answer: 2,
      explain: 'OM = ON、PM = PN、OP = OP，严格构成 SSS 全等！这也是几乎所有基本尺规作图的底层证明核心！',
    },
    {
      title: '题 3 · 外心与内心作图区分',
      badge: '双心辨析',
      svg: `<svg viewBox="0 0 280 124" style="width:100%;max-width:300px;height:auto;">
        <line x1="30" y1="102" x2="254" y2="102" stroke="#3b82f6" stroke-width="2.6"/>
        <line x1="56" y1="112" x2="152" y2="14" stroke="#3b82f6" stroke-width="2.6"/>
        <line x1="232" y1="112" x2="132" y2="14" stroke="#3b82f6" stroke-width="2.6"/>
        <circle cx="142" cy="74" r="4.5" fill="#e11d48"/>
        <text x="142" y="64" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">物流中心(到三边等距)</text>
      </svg>`,
      stem: '某城市要建一个大型物流中心，要求它到三条两两相交的高速公路（围成三角形）距离完全相等，应建在该三角形的？',
      hint: '到“三边”距离相等 ⇒ 三条角平分线的交点！',
      options: ['外心（三边垂直平分线交点）', '内心（三条角平分线交点）', '重心（三条中线交点）', '垂心（三条高交点）'],
      answer: 1,
      explain: '到三边距离相等 ⇒ 内心（角平分线交点）；到三个顶点距离相等 ⇒ 外心（垂直平分线交点）！',
    },
    {
      title: '题 4 · 残缺圆弧尺规找圆心',
      badge: '圆的确定',
      svg: `<svg viewBox="0 0 280 116" style="width:100%;max-width:300px;height:auto;">
        <path d="M 58 76 A 92 92 0 0 1 222 76" fill="none" stroke="#3b82f6" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="140" cy="100" r="4" fill="#e11d48" stroke="#e11d48" stroke-dasharray="2 2"/>
        <text x="140" y="66" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">残缺古镜圆弧</text>
        <text x="140" y="92" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">如何尺规找圆心 O ?</text>
      </svg>`,
      stem: '考古学家挖到一块残缺的圆形古镜碎片，想用尺规找到原镜的圆心，最少需要在弧上任取几个点并作几条中垂线？',
      hint: '不在同一直线上的三点确定一个圆！',
      options: ['2 个点，1 条中垂线', '3 个点，2 条中垂线', '4 个点，3 条中垂线', '任意 1 个点'],
      answer: 1,
      explain: '在弧上任取 3 点得两条弦，作这两条弦的 2 条垂直平分线，交点即为唯一圆心！',
    },
    {
      title: '题 5 · 上海模考高频：痕迹识图算周长',
      badge: '痕迹逆推',
      svg: `<svg viewBox="0 0 280 132" style="width:100%;max-width:300px;height:auto;">
        <polygon points="88,22 46,108 232,108" fill="rgba(59,130,246,0.10)" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="139" y1="16" x2="139" y2="122" stroke="#e11d48" stroke-width="2.2" stroke-dasharray="5 4"/>
        <line x1="46" y1="108" x2="139" y2="53" stroke="#10b981" stroke-width="2.4"/>
        <path d="M 128 32 A 20 20 0 0 1 150 32" fill="none" stroke="#f59e0b" stroke-width="1.8"/>
        <path d="M 128 118 A 20 20 0 0 0 150 118" fill="none" stroke="#f59e0b" stroke-width="1.8"/>
        <circle cx="139" cy="53" r="4.5" fill="#e11d48"/>
        <text x="88" y="15" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">A</text>
        <text x="36" y="114" fill="#3b82f6" font-size="12" font-weight="700">B</text>
        <text x="240" y="114" fill="#3b82f6" font-size="12" font-weight="700">C</text>
        <text x="150" y="48" fill="#e11d48" font-size="12" font-weight="700">D</text>
        <text x="52" y="64" fill="#3b82f6" font-size="12" font-weight="700">5</text>
        <text x="192" y="70" fill="#10b981" font-size="12" font-weight="700">AC=7</text>
      </svg>`,
      stem: '在 △ABC 中，AB = 5，AC = 7，以 B、C 为圆心大于 ½BC 半径画弧交于 M、N，连直线 MN 交 AC 于 D。则 △ABD 的周长是？',
      hint: '直线 MN 是 BC 的垂直平分线 ⇒ DB = DC ⇒ △ABD 周长 = AB + AD + DB = AB + AC！',
      options: ['10', '12', '14', '无法确定'],
      answer: 1,
      explain: '一眼认出作图痕迹为 BC 垂直平分线 ⇒ DB = DC，故 △ABD 周长 = AB + AD + DC = AB + AC = 5 + 7 = 12！',
    },
  ];

  const cmpSolved = new Set();
  let cmpIdx = 0;

  function renderCmpClinic() {
    const pills = byId('cmp-clinic-pills');
    const mount = byId('cmp-clinic-mount');
    const score = byId('cmp-clinic-score');
    if (!pills || !mount) return;
    if (score) score.textContent = `已通关 ${cmpSolved.size} / ${CMP_CLINIC.length}`;

    pills.innerHTML = CMP_CLINIC.map((q, i) => {
      const cls = ['action-chip'];
      if (i === cmpIdx) cls.push('is-active');
      return `<button type="button" class="${cls.join(' ')}" data-cmp-q="${i}">${cmpSolved.has(i) ? '✓ ' : ''}第 ${i + 1} 题</button>`;
    }).join('');
    pills.querySelectorAll('[data-cmp-q]').forEach((b) => {
      b.addEventListener('click', () => { cmpIdx = parseInt(b.getAttribute('data-cmp-q'), 10); renderCmpClinic(); });
    });

    const q = CMP_CLINIC[cmpIdx];
    mount.innerHTML = `
      <div class="callout-box" style="margin-bottom:12px;">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <strong>${q.title}</strong>
          <span class="action-chip" style="pointer-events:none;">${q.badge}</span>
        </div>
        <p style="margin:6px 0 10px;line-height:1.65;">${q.stem}</p>
        ${q.svg ? `<div style="display:flex;justify-content:center;margin:10px 0;padding:8px;border-radius:10px;background:var(--content);border:1px solid var(--card-border);">${q.svg}</div>` : ''}
        <button type="button" id="cmp-clinic-hint-btn" class="action-chip">💡 点亮破题思路</button>
        <div id="cmp-clinic-hint-box" class="hidden" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px dashed var(--accent);">${q.hint}</div>
      </div>
      <div class="chip-row" style="margin-bottom:10px;">
        ${q.options.map((o, i) => `<button type="button" class="action-chip" data-cmp-opt="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
      </div>
      <div id="cmp-clinic-fb" class="callout-box hidden"></div>
    `;
    byId('cmp-clinic-hint-btn')?.addEventListener('click', () => byId('cmp-clinic-hint-box')?.classList.toggle('hidden'));
    mount.querySelectorAll('[data-cmp-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = parseInt(b.getAttribute('data-cmp-opt'), 10);
        const fb = byId('cmp-clinic-fb');
        if (!fb) return;
        fb.classList.remove('hidden');
        if (idx === q.answer) {
          cmpSolved.add(cmpIdx);
          if (score) score.textContent = `已通关 ${cmpSolved.size} / ${CMP_CLINIC.length}`;
          fb.innerHTML = `<strong>✅ 回答正确！</strong> ${q.explain}`;
          b.classList.add('is-active');
        } else {
          fb.innerHTML = `<strong>❌ 再想想！</strong> ${q.hint}`;
        }
      });
    });
  }

  function initCmpProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;
    window.mountGeometryProofScaffold('cmp1-proof-scaffold', {
      level1: '证明尺规作角平分线的正确性（已知 OM = ON，PM = PN）。',
      level2: '连接 PM、PN，观察 △OMP 和 △ONP 共享斜边 OP！',
      level3: '三边对应相等 ⇒ SSS 全等 ⇒ 对应角相等！',
      steps: [
        { prefix: '在 △OMP 和 △ONP 中，OM = ON，PM = PN，OP = OP，∴ △OMP ≅ △ONP（', choices: ['SSS', 'SAS', 'HL'], correct: 0, suffix: '）；', feedback: '尺规等半径弧直接送等边！' },
        { prefix: '∴ ∠MOP =', choices: ['∠NOP', '90°', '∠MPO'], correct: 0, suffix: '，即 OP 平分 ∠AOB！', feedback: '全等三角形对应角相等！' },
      ],
    });
    window.mountGeometryProofScaffold('cmp2-proof-scaffold', {
      level1: '区分三角形外心 O 与内心 I 的定位规律与性质。',
      level2: '外心到“三顶点”等距（中垂线交点），内心到“三边”等距（角平分线交点）。',
      level3: '拖动上方红点 A 到钝角与等边三角形位置对照验证！',
      steps: [
        { prefix: '当 △ABC 是直角三角形时，其外接圆圆心 O 必然落在', choices: ['三角形内部', '斜边中点', '三角形外部'], correct: 1, suffix: '；', feedback: '斜边中线等于斜边一半！' },
        { prefix: '无论锐角、直角还是钝角三角形，内心 I 永远位于', choices: ['三角形内部', '斜边上', '可能在外'], correct: 0, suffix: '。', feedback: '三条内角平分线必交于内部！' },
      ],
    });
  }

  function redrawCmpAll() {
    const pane = byId('topic-pane-compass');
    if (!pane || pane.classList.contains('hidden')) return;
    drawCmpStage1();
    drawCmpStage2();
  }

  function initCmpNavigation() {
    const tabs = document.querySelectorAll('.cmp-stage-tab');
    const sections = document.querySelectorAll('.cmp-stage-section');
    function show(id) {
      tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('data-cmp-stage') === id));
      sections.forEach((s) => s.classList.toggle('hidden', s.id !== id));
      requestAnimationFrame(redrawCmpAll);
    }
    tabs.forEach((t) => t.addEventListener('click', () => show(t.getAttribute('data-cmp-stage'))));
    document.querySelectorAll('[data-goto-cmp-stage]').forEach((b) => {
      b.addEventListener('click', () => show(b.getAttribute('data-goto-cmp-stage')));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCmpNavigation();
    initCmpStage1();
    initCmpStage2();
    renderCmpStage3();
    renderCmpClinic();
    initCmpProofScaffolds();
    window.addEventListener('resize', redrawCmpAll);
    window.addEventListener('themechange', redrawCmpAll);
  });
})();
