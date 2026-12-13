/* ============================================================================
   Shanghai Junior High Geometry Interactive Lab — Topic 16
   七下 17.1–17.2 & 八下 23.1：《三角形基础与多边形倒角模型》
   - Stage 1: 三边关系“折棒反例器” & 内角和撕拼 180° / 外角定理
   - Stage 2: 上海高频四大倒角模型（8字 / 飞镖 / 双内角平分线 / 内外角平分线）
   - Stage 3: 多边形对角线三角剖分 & 外角和 0%–100% 缩聚 360° & 少算内角破题器
   - Stage 4: 5 道七/八年级高频母题诊所 + 3 组 ∵/∴ 交互证明脚手架
   ============================================================================ */
(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rad2deg = (r) => (r * 180) / Math.PI;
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
      panel: light ? '#ffffff' : '#131d33',
      grid: light ? 'rgba(15,23,42,0.08)' : 'rgba(226,232,240,0.08)',
      axis: light ? 'rgba(15,23,42,0.4)' : 'rgba(226,232,240,0.4)',
      text: light ? '#0f172a' : '#f1f5f9',
      muted: light ? '#475569' : '#94a3b8',
      blue: light ? '#2563eb' : '#60a5fa',
      blueFill: light ? 'rgba(37,99,235,0.18)' : 'rgba(96,165,250,0.24)',
      emerald: light ? '#059669' : '#34d399',
      emeraldFill: light ? 'rgba(5,150,105,0.18)' : 'rgba(52,211,153,0.24)',
      amber: light ? '#d97706' : '#fbbf24',
      amberFill: light ? 'rgba(217,119,6,0.2)' : 'rgba(251,191,36,0.25)',
      rose: light ? '#e11d48' : '#fb7185',
      roseFill: light ? 'rgba(225,29,72,0.18)' : 'rgba(251,113,133,0.24)',
      violet: light ? '#7c3aed' : '#a78bfa',
      violetFill: light ? 'rgba(124,58,237,0.18)' : 'rgba(167,139,250,0.24)',
    };
  }

  function setupCanvas(canvas, logicalHeight = 340) {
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

  function drawDot(ctx, x, y, fill, ring = '#ffffff', r = 6.5) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.2;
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

  // Interior angle arc helper using atan2 shortest sweep (never flips to reflex!)
  function drawAngleSector(ctx, V, P1, P2, radius, fill, stroke) {
    const a1 = Math.atan2(P1.y - V.y, P1.x - V.x);
    const a2 = Math.atan2(P2.y - V.y, P2.x - V.x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(V.x, V.y);
    ctx.arc(V.x, V.y, radius, a1, a1 + diff, diff < 0);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.8; ctx.stroke(); }
    ctx.restore();
    return Math.abs(rad2deg(diff));
  }

  /* ==========================================================================
     STAGE 1: 三边关系“折棒反例器” & 撕角拼 180° / 外角定理
     ========================================================================== */
  const tp1 = {
    mode: 'ineq', // 'ineq' | 'tear'
    a: 5,
    b: 4,
    c: 7,
    tearPct: 0, // 0..100
    apexX: 0.38, // normalized 0.18..0.72 for tear triangle
    apexY: 0.24,
  };

  function drawTpStage1() {
    const canvas = byId('canvas-tp1');
    const frame = setupCanvas(canvas, 340);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    if (tp1.mode === 'ineq') {
      const a = tp1.a, b = tp1.b, c = tp1.c;
      const sum = a + b;
      const diff = Math.abs(a - b);
      const valid = a + b > c && a + c > b && b + c > a;
      const degenerate = Math.abs(a + b - c) < 1e-6 || Math.abs(a + c - b) < 1e-6 || Math.abs(b + c - a) < 1e-6;

      // Base segment c centered near bottom
      const unit = Math.min((w - 110) / Math.max(c, a + b, 10), 26);
      const bx = w * 0.5 - (c * unit) * 0.5;
      const cx = w * 0.5 + (c * unit) * 0.5;
      const baseY = h * 0.78;
      const B = { x: bx, y: baseY };
      const C = { x: cx, y: baseY };

      // Compass arcs from B (radius a) and C (radius b)
      ctx.save();
      ctx.beginPath();
      ctx.arc(B.x, B.y, a * unit, -Math.PI, 0);
      ctx.strokeStyle = pal.blue;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(C.x, C.y, b * unit, -Math.PI, 0);
      ctx.strokeStyle = pal.emerald;
      ctx.stroke();
      ctx.restore();

      drawLine(ctx, B.x, B.y, C.x, C.y, pal.text, 4);
      drawLabel(ctx, `底边 c = ${fmt(c, 1)}`, (B.x + C.x) * 0.5, baseY + 22, pal.text, 'center', 'middle', '700 13px system-ui, sans-serif');

      if (valid) {
        // Compute intersection apex A
        const xOff = (a * a + c * c - b * b) / (2 * c);
        const yOff = Math.sqrt(Math.max(0, a * a - xOff * xOff));
        const A = { x: B.x + xOff * unit, y: baseY - yOff * unit };

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(B.x, B.y);
        ctx.lineTo(C.x, C.y);
        ctx.closePath();
        ctx.fillStyle = pal.emeraldFill;
        ctx.fill();
        ctx.restore();

        drawLine(ctx, B.x, B.y, A.x, A.y, pal.blue, 3.6);
        drawLine(ctx, C.x, C.y, A.x, A.y, pal.emerald, 3.6);
        drawDot(ctx, A.x, A.y, pal.amber, '#ffffff', 7);
        drawLabel(ctx, 'A', A.x, A.y - 16, pal.amber, 'center', 'middle', '800 13px system-ui, sans-serif');
        drawLabel(ctx, `a=${fmt(a, 1)}`, (B.x + A.x) * 0.5 - 22, (B.y + A.y) * 0.5, pal.blue);
        drawLabel(ctx, `b=${fmt(b, 1)}`, (C.x + A.x) * 0.5 + 22, (C.y + A.y) * 0.5, pal.emerald);
      } else {
        // Show two rods leaning inward that CANNOT meet (or flatten onto line if degenerate!)
        const lift = degenerate ? 0 : 0.28;
        const A1 = { x: B.x + Math.cos(lift) * a * unit, y: baseY - Math.sin(lift) * a * unit };
        const A2 = { x: C.x - Math.cos(lift) * b * unit, y: baseY - Math.sin(lift) * b * unit };
        drawLine(ctx, B.x, B.y, A1.x, A1.y, pal.rose, 4);
        drawLine(ctx, C.x, C.y, A2.x, A2.y, pal.rose, 4);
        drawDot(ctx, A1.x, A1.y, pal.rose, '#ffffff', 6);
        drawDot(ctx, A2.x, A2.y, pal.rose, '#ffffff', 6);
        if (a + b < c) {
          drawLine(ctx, A1.x, A1.y, A2.x, A2.y, pal.amber, 2, [4, 4]);
          drawLabel(ctx, `差 ${fmt(c - a - b, 1)} 够不着！`, (A1.x + A2.x) * 0.5, A1.y - 18, pal.rose, 'center', 'middle', '800 13px system-ui, sans-serif');
        } else if (degenerate) {
          drawLabel(ctx, '拍扁成一条直线（面积 = 0，不是三角形！）', w * 0.5, baseY - 34, pal.rose, 'center', 'middle', '800 13px system-ui, sans-serif');
        } else {
          drawLabel(ctx, '两边之差 ≥ 第三边，绕到外侧碰不上了！', w * 0.5, baseY - 46, pal.rose, 'center', 'middle', '800 13px system-ui, sans-serif');
        }
      }

      drawDot(ctx, B.x, B.y, pal.text, '#ffffff', 5.5);
      drawDot(ctx, C.x, C.y, pal.text, '#ffffff', 5.5);
      drawLabel(ctx, 'B', B.x - 14, baseY + 4, pal.text);
      drawLabel(ctx, 'C', C.x + 14, baseY + 4, pal.text);

      const inv = byId('tp1-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">两边之和 a + b</div><div class="inv-val">${fmt(sum, 1)} ${sum > c ? '>' : sum === c ? '=' : '<'} c(${fmt(c, 1)})</div></div>
          <div class="inv-card"><div class="inv-label">第三边合法区间</div><div class="inv-val">${fmt(diff, 1)} < c < ${fmt(sum, 1)}</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">能否构成三角形</div><div class="inv-val">${valid ? '✅ 可以构成！' : degenerate ? '❌ 共线拍扁(不能)' : '❌ 无法围合(不能)'}</div></div>
        `;
      }
      const snap = byId('tp1-snap');
      if (snap) {
        snap.textContent = valid
          ? `✅ 满足三边关系！绝对值化简秒出：|a+b−c| = a+b−c > 0，|a−b−c| = b+c−a > 0！`
          : degenerate
          ? '⚡ 临界反例：两边之和 = 第三边时拍扁成直线，构不成三角形！'
          : '❌ 反例触发！两圆弧完全无交点，牢记“两边之和严格大于第三边”！';
        snap.className = `snap-badge ${!valid ? 'is-snapped' : 'is-idle'}`;
      }
      const box = byId('tp1-insight');
      if (box) {
        box.innerHTML = `<strong>🪵 折棒反例核心结论：</strong><br/>构成三角形的充要条件是 <code>|a − b| &lt; c &lt; a + b</code>（实战只需验证<strong>两短边之和 &gt; 最长边</strong>即可！）。`;
      }
    } else {
      // Tear & paste 180° + Exterior Angle Theorem!
      const t = tp1.tearPct / 100;
      const B = { x: w * 0.16, y: h * 0.76 };
      const C = { x: w * 0.64, y: h * 0.76 };
      const D = { x: w * 0.90, y: h * 0.76 }; // extension of BC
      const A = { x: w * tp1.apexX, y: h * tp1.apexY };

      // Base triangle
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.lineTo(C.x, C.y);
      ctx.closePath();
      ctx.fillStyle = pal.grid;
      ctx.fill();
      ctx.restore();
      drawLine(ctx, B.x, B.y, D.x, D.y, pal.axis, 2, [6, 4]);
      drawLine(ctx, B.x, B.y, C.x, C.y, pal.text, 2.8);
      drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 2.8);
      drawLine(ctx, A.x, A.y, C.x, C.y, pal.text, 2.8);

      const angA = drawAngleSector(ctx, A, B, C, 32, pal.blueFill, pal.blue);
      const angB = drawAngleSector(ctx, B, C, A, 32, pal.emeraldFill, pal.emerald);
      const angC = drawAngleSector(ctx, C, A, B, 32, pal.amberFill, pal.amber);
      const extC = 180 - angC;

      // Animated copies of ∠A and ∠B sliding into exterior angle ∠ACD at C!
      // At C: ray CD is angle 0, ray CE (parallel to BA) is angle -angB (up-right), ray CA is angle -(angB + angA)
      const dirBA = Math.atan2(A.y - B.y, A.x - B.x); // negative (up-right)
      const dirCA = Math.atan2(A.y - C.y, A.x - C.x); // negative (up-left)

      // Slide ∠B from B to C (pure translation! 同位角相等)
      const bV = { x: B.x + (C.x - B.x) * t, y: B.y + (C.y - B.y) * t };
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bV.x, bV.y);
      ctx.arc(bV.x, bV.y, 32, dirBA, 0, false);
      ctx.closePath();
      ctx.fillStyle = pal.emeraldFill;
      ctx.fill();
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Slide & rotate ∠A from A to C (内错角相等: sits between dirCA and dirBA!)
      const aV = { x: A.x + (C.x - A.x) * t, y: A.y + (C.y - A.y) * t };
      const aStart0 = Math.atan2(B.y - A.y, B.x - A.x);
      const aEnd0 = Math.atan2(C.y - A.y, C.x - A.x);
      const aStart1 = dirCA;
      // Interpolate rotation by +π (180° rotation around midpoint of AC!)
      const rot = Math.PI * t;
      let sweepA = aEnd0 - aStart0;
      while (sweepA > Math.PI) sweepA -= Math.PI * 2;
      while (sweepA < -Math.PI) sweepA += Math.PI * 2;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(aV.x, aV.y);
      ctx.arc(aV.x, aV.y, 32, aStart0 + rot, aStart0 + rot + sweepA, sweepA < 0);
      ctx.closePath();
      ctx.fillStyle = pal.blueFill;
      ctx.fill();
      ctx.strokeStyle = pal.blue;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Parallel ray CE when t > 0.5
      if (t > 0.35) {
        const len = 110 * Math.min(1, (t - 0.35) / 0.65);
        drawLine(ctx, C.x, C.y, C.x + Math.cos(dirBA) * len, C.y + Math.sin(dirBA) * len, pal.rose, 2.2, [5, 4]);
        drawLabel(ctx, 'CE ∥ AB', C.x + Math.cos(dirBA) * len + 26, C.y + Math.sin(dirBA) * len, pal.rose);
      }

      drawDot(ctx, A.x, A.y, pal.blue, '#ffffff', 6);
      drawDot(ctx, B.x, B.y, pal.emerald, '#ffffff', 5.5);
      drawDot(ctx, C.x, C.y, pal.amber, '#ffffff', 5.5);
      drawLabel(ctx, `A (${fmt(angA, 1)}°)`, A.x, A.y - 18, pal.blue);
      drawLabel(ctx, `B (${fmt(angB, 1)}°)`, B.x - 10, B.y + 18, pal.emerald);
      drawLabel(ctx, `C (${fmt(angC, 1)}°)`, C.x, C.y + 18, pal.amber);
      drawLabel(ctx, 'D', D.x + 12, D.y, pal.muted);

      const inv = byId('tp1-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">∠A + ∠B</div><div class="inv-val">${fmt(angA + angB, 1)}°</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">外角 ∠ACD</div><div class="inv-val">${fmt(extC, 1)}°（= ∠A + ∠B）</div></div>
          <div class="inv-card"><div class="inv-label">内角和 ∠A+∠B+∠C</div><div class="inv-val">180.0°（平角）</div></div>
        `;
      }
      const snap = byId('tp1-snap');
      if (snap) {
        snap.textContent = t >= 0.99
          ? '🎉 严丝合缝！∠A(内错角) + ∠B(同位角) 正好填满外角 ∠ACD，连同 ∠C 构成平角 180°！'
          : '🧲 拖动下方“撕拼进度 0%–100%”滑块，把 ∠A 和 ∠B 搬到点 C 处一步证出内角和 + 外角定理！';
        snap.className = `snap-badge ${t >= 0.99 ? 'is-snapped' : 'is-idle'}`;
      }
      const box = byId('tp1-insight');
      if (box) {
        box.innerHTML = `<strong>✂️ 一条平行线，同时证明两大定理：</strong><br/>过 C 作 <code>CE ∥ AB</code> ⇒ <code>∠ACE = ∠A</code>（内错角），<code>∠ECD = ∠B</code>（同位角）⇒ <strong>外角 ∠ACD = ∠A + ∠B</strong>，且 <strong>∠A + ∠B + ∠C = 180°</strong>！`;
      }
    }
  }

  function initTpStage1() {
    if (!byId('canvas-tp1')) return;
    const ineqBox = byId('tp1-ineq-controls');
    const tearBox = byId('tp1-tear-controls');

    function sync() {
      if (ineqBox) ineqBox.classList.toggle('hidden', tp1.mode !== 'ineq');
      if (tearBox) tearBox.classList.toggle('hidden', tp1.mode !== 'tear');
      byId('tp1-a-val').textContent = fmt(tp1.a, 1);
      byId('tp1-b-val').textContent = fmt(tp1.b, 1);
      byId('tp1-c-val').textContent = fmt(tp1.c, 1);
      byId('tp1-tear-val').textContent = `${Math.round(tp1.tearPct)}%`;
      byId('tp1-a').value = String(tp1.a);
      byId('tp1-b').value = String(tp1.b);
      byId('tp1-c').value = String(tp1.c);
      byId('tp1-tear').value = String(tp1.tearPct);
      document.querySelectorAll('.tp1-mode-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-tp1-mode') === tp1.mode);
      });
      drawTpStage1();
    }

    document.querySelectorAll('.tp1-mode-btn').forEach((b) => {
      b.addEventListener('click', () => {
        tp1.mode = b.getAttribute('data-tp1-mode') || 'ineq';
        sync();
      });
    });

    ['a', 'b', 'c'].forEach((k) => {
      byId(`tp1-${k}`)?.addEventListener('input', (e) => {
        tp1[k] = parseFloat(e.target.value);
        sync();
      });
    });
    byId('tp1-tear')?.addEventListener('input', (e) => {
      tp1.tearPct = parseFloat(e.target.value);
      sync();
    });

    byId('btn-tp1-preset-bad')?.addEventListener('click', () => { tp1.mode = 'ineq'; tp1.a = 3; tp1.b = 3.5; tp1.c = 8; sync(); });
    byId('btn-tp1-preset-flat')?.addEventListener('click', () => { tp1.mode = 'ineq'; tp1.a = 3; tp1.b = 5; tp1.c = 8; sync(); });
    byId('btn-tp1-preset-ok')?.addEventListener('click', () => { tp1.mode = 'ineq'; tp1.a = 5; tp1.b = 6; tp1.c = 7; sync(); });

    sync();
  }

  /* ==========================================================================
     STAGE 2: 上海期中期末四大高频倒角模型（8字 / 飞镖 / 双内平分 / 内外平分）
     ========================================================================== */
  const tp2 = {
    model: 'dart', // 'fig8' | 'dart' | 'in_bis' | 'mix_bis'
    paramA: 64,    // angle or shape parameter
    paramB: 32,
    showAux: true,
  };

  function drawTpStage2() {
    const canvas = byId('canvas-tp2');
    const frame = setupCanvas(canvas, 340);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    if (tp2.model === 'dart') {
      // Dart (concave quad ABDC): A top, B bottom-left, C bottom-right, D interior
      const A = { x: w * 0.50, y: 38 };
      const B = { x: w * 0.16, y: h - 42 };
      const C = { x: w * 0.84, y: h - 42 };
      const D = { x: w * (0.42 + (tp2.paramA - 40) * 0.0025), y: h * (0.48 + (tp2.paramB - 20) * 0.0045) };

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.lineTo(D.x, D.y);
      ctx.lineTo(C.x, C.y);
      ctx.closePath();
      ctx.fillStyle = pal.blueFill;
      ctx.fill();
      ctx.restore();

      drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 2.6);
      drawLine(ctx, A.x, A.y, C.x, C.y, pal.text, 2.6);
      drawLine(ctx, B.x, B.y, D.x, D.y, pal.text, 2.6);
      drawLine(ctx, C.x, C.y, D.x, D.y, pal.text, 2.6);

      // Auxiliary line: extend BD to meet AC at E!
      if (tp2.showAux) {
        // Ray B->D intersected with segment A->C
        const dx1 = D.x - B.x, dy1 = D.y - B.y;
        const dx2 = C.x - A.x, dy2 = C.y - A.y;
        const den = dx1 * dy2 - dy1 * dx2;
        if (Math.abs(den) > 1e-4) {
          const t = ((A.x - B.x) * dy2 - (A.y - B.y) * dx2) / den;
          const E = { x: B.x + t * dx1, y: B.y + t * dy1 };
          drawLine(ctx, D.x, D.y, E.x, E.y, pal.rose, 2.4, [6, 4]);
          drawDot(ctx, E.x, E.y, pal.rose, '#ffffff', 5);
          drawLabel(ctx, 'E (延长BD交AC)', E.x + 54, E.y - 6, pal.rose);
        }
      }

      const angA = drawAngleSector(ctx, A, B, C, 28, pal.blueFill, pal.blue);
      const angB = drawAngleSector(ctx, B, D, A, 28, pal.emeraldFill, pal.emerald);
      const angC = drawAngleSector(ctx, C, A, D, 28, pal.amberFill, pal.amber);
      const angD = drawAngleSector(ctx, D, B, C, 30, pal.roseFill, pal.rose);

      [A, B, C, D].forEach((p) => drawDot(ctx, p.x, p.y, pal.text, '#ffffff', 5.5));
      drawLabel(ctx, `A (${fmt(angA, 1)}°)`, A.x, A.y - 16, pal.blue);
      drawLabel(ctx, `B (${fmt(angB, 1)}°)`, B.x - 10, B.y + 18, pal.emerald);
      drawLabel(ctx, `C (${fmt(angC, 1)}°)`, C.x + 10, C.y + 18, pal.amber);
      drawLabel(ctx, `∠BDC = ${fmt(angD, 1)}°`, D.x, D.y + 24, pal.rose, 'center', 'middle', '800 13px system-ui, sans-serif');

      const inv = byId('tp2-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">∠A + ∠B + ∠C</div><div class="inv-val">${fmt(angA + angB + angC, 1)}°</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">凹角 ∠BDC</div><div class="inv-val">${fmt(angD, 1)}°（恒相等!）</div></div>
          <div class="inv-card"><div class="inv-label">破题辅助线</div><div class="inv-val">延长 BD 交 AC 于 E</div></div>
        `;
      }
      const box = byId('tp2-insight');
      if (box) {
        box.innerHTML = `<strong>🏹 飞镖模型秒杀公式：∠BDC = ∠A + ∠B + ∠C</strong><br/>连用两次外角定理：在 △ABE 中 <code>∠BEC = ∠A + ∠B</code>；再在 △DEC 中 <code>∠BDC = ∠BEC + ∠C = ∠A + ∠B + ∠C</code>！`;
      }
    } else if (tp2.model === 'fig8') {
      // 8-figure (bowtie): segments AD and BC intersect at O
      const A = { x: w * 0.18, y: 48 };
      const B = { x: w * (0.36 + (tp2.paramA - 40) * 0.003), y: h - 46 };
      const C = { x: w * 0.80, y: 54 };
      const D = { x: w * (0.72 + (tp2.paramB - 20) * 0.002), y: h - 56 };
      // Intersection O of AC? Wait: bowtie is AB and CD with AD and BC crossing!
      const dx1 = D.x - A.x, dy1 = D.y - A.y;
      const dx2 = C.x - B.x, dy2 = C.y - B.y;
      const t = ((B.x - A.x) * dy2 - (B.y - A.y) * dx2) / (dx1 * dy2 - dy1 * dx2);
      const O = { x: A.x + t * dx1, y: A.y + t * dy1 };

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(O.x, O.y); ctx.closePath();
      ctx.fillStyle = pal.blueFill; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(C.x, C.y); ctx.lineTo(D.x, D.y); ctx.lineTo(O.x, O.y); ctx.closePath();
      ctx.fillStyle = pal.emeraldFill; ctx.fill();
      ctx.restore();

      drawLine(ctx, A.x, A.y, B.x, B.y, pal.blue, 2.8);
      drawLine(ctx, C.x, C.y, D.x, D.y, pal.emerald, 2.8);
      drawLine(ctx, A.x, A.y, D.x, D.y, pal.text, 2.4);
      drawLine(ctx, B.x, B.y, C.x, C.y, pal.text, 2.4);

      const angA = drawAngleSector(ctx, A, B, O, 26, pal.blueFill, pal.blue);
      const angB = drawAngleSector(ctx, B, O, A, 26, pal.blueFill, pal.blue);
      const angC = drawAngleSector(ctx, C, O, D, 26, pal.emeraldFill, pal.emerald);
      const angD = drawAngleSector(ctx, D, C, O, 26, pal.emeraldFill, pal.emerald);
      drawAngleSector(ctx, O, A, B, 20, pal.amberFill, pal.amber);
      drawAngleSector(ctx, O, C, D, 20, pal.amberFill, pal.amber);

      [A, B, C, D, O].forEach((p) => drawDot(ctx, p.x, p.y, pal.text, '#ffffff', 5.5));
      drawLabel(ctx, `A (${fmt(angA, 1)}°)`, A.x - 6, A.y - 16, pal.blue);
      drawLabel(ctx, `B (${fmt(angB, 1)}°)`, B.x - 10, B.y + 18, pal.blue);
      drawLabel(ctx, `C (${fmt(angC, 1)}°)`, C.x + 8, C.y - 16, pal.emerald);
      drawLabel(ctx, `D (${fmt(angD, 1)}°)`, D.x + 12, D.y + 18, pal.emerald);
      drawLabel(ctx, 'O (对顶角相等)', O.x, O.y - 26, pal.amber);

      const inv = byId('tp2-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card is-highlight"><div class="inv-label">左翼 ∠A + ∠B</div><div class="inv-val">${fmt(angA + angB, 1)}°</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">右翼 ∠C + ∠D</div><div class="inv-val">${fmt(angC + angD, 1)}°</div></div>
          <div class="inv-card"><div class="inv-label">不变量</div><div class="inv-val">∠A + ∠B ≡ ∠C + ∠D</div></div>
        `;
      }
      const box = byId('tp2-insight');
      if (box) {
        box.innerHTML = `<strong>🎀 8 字倒角模型：∠A + ∠B = ∠C + ∠D</strong><br/>因为对顶角 <code>∠AOB = ∠COD</code>，两边同时用 <code>180°</code> 减去对顶角，直接消元得到 <code>∠A + ∠B = ∠C + ∠D</code>！（不需要 AB ∥ CD 也恒成立！）`;
      }
    } else if (tp2.model === 'in_bis') {
      // Double interior angle bisectors: ∠P = 90° + ½∠A
      const angADeg = clamp(tp2.paramA, 30, 120);
      const halfA = (angADeg * Math.PI) / 360;
      const B = { x: w * 0.16, y: h - 42 };
      const C = { x: w * 0.84, y: h - 42 };
      const baseLen = C.x - B.x;
      // Construct triangle with ∠A = angADeg (use symmetric-ish skew via paramB)
      const angBDeg = clamp(tp2.paramB + 28, 22, 180 - angADeg - 22);
      const angCDeg = 180 - angADeg - angBDeg;
      const radB = (angBDeg * Math.PI) / 180;
      const radC = (angCDeg * Math.PI) / 180;
      const sideC = (baseLen * Math.sin(radC)) / Math.sin((angADeg * Math.PI) / 180);
      const rawA = { x: B.x + sideC * Math.cos(radB), y: B.y - sideC * Math.sin(radB) };
      // Scale to fit canvas neatly
      const scale = Math.min(1, (h - 90) / Math.max(120, B.y - rawA.y));
      const A = { x: B.x + (rawA.x - B.x) * scale, y: B.y - (B.y - rawA.y) * scale };
      const C2 = { x: B.x + (C.x - B.x) * scale, y: B.y };
      const shiftX = (w - (C2.x - B.x)) * 0.5 - B.x;
      B.x += shiftX; A.x += shiftX; C2.x += shiftX;

      // Incenter P (intersection of bisectors of B and C)
      const ab = Math.hypot(A.x - B.x, A.y - B.y);
      const ac = Math.hypot(A.x - C2.x, A.y - C2.y);
      const bc = C2.x - B.x;
      const P = {
        x: (bc * A.x + ac * B.x + ab * C2.x) / (ab + ac + bc),
        y: (bc * A.y + ac * B.y + ab * C2.y) / (ab + ac + bc),
      };

      ctx.save();
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C2.x, C2.y); ctx.closePath();
      ctx.fillStyle = pal.grid; ctx.fill();
      ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C2.x, C2.y); ctx.closePath();
      ctx.fillStyle = pal.roseFill; ctx.fill();
      ctx.restore();

      drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 2.5);
      drawLine(ctx, A.x, A.y, C2.x, C2.y, pal.text, 2.5);
      drawLine(ctx, B.x, B.y, C2.x, C2.y, pal.text, 2.5);
      drawLine(ctx, B.x, B.y, P.x, P.y, pal.rose, 2.6);
      drawLine(ctx, C2.x, C2.y, P.x, P.y, pal.rose, 2.6);

      const realA = drawAngleSector(ctx, A, B, C2, 26, pal.blueFill, pal.blue);
      const realP = drawAngleSector(ctx, P, B, C2, 24, pal.roseFill, pal.rose);

      [A, B, C2].forEach((p) => drawDot(ctx, p.x, p.y, pal.text, '#ffffff', 5.5));
      drawDot(ctx, P.x, P.y, pal.rose, '#ffffff', 7);
      drawLabel(ctx, `A (${fmt(realA, 1)}°)`, A.x, A.y - 16, pal.blue);
      drawLabel(ctx, 'B', B.x - 14, B.y + 8, pal.text);
      drawLabel(ctx, 'C', C2.x + 14, C2.y + 8, pal.text);
      drawLabel(ctx, `∠P = ${fmt(realP, 1)}°`, P.x, P.y - 18, pal.rose, 'center', 'middle', '800 13px system-ui, sans-serif');

      const inv = byId('tp2-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">顶角 ∠A</div><div class="inv-val">${fmt(realA, 1)}°</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">双内角平分线夹角 ∠P</div><div class="inv-val">${fmt(realP, 1)}°</div></div>
          <div class="inv-card"><div class="inv-label">公式 90° + ½∠A</div><div class="inv-val">${fmt(90 + realA / 2, 1)}°（恒相等!）</div></div>
        `;
      }
      const box = byId('tp2-insight');
      if (box) {
        box.innerHTML = `<strong>📐 双内角平分线模型：∠P = 90° + ½∠A</strong><br/>推导只需两行：<code>∠P = 180° − ½(∠B + ∠C) = 180° − ½(180° − ∠A) = 90° + ½∠A</code>！无论 ∠B、∠C 怎么变，∠P 只取决于 ∠A！`;
      }
    } else {
      // One interior (B) + one exterior (C) bisector: ∠P = ½∠A!
      const angADeg = clamp(tp2.paramA, 34, 110);
      const angBDeg = clamp(tp2.paramB + 26, 26, 180 - angADeg - 34);
      const angCDeg = 180 - angADeg - angBDeg;
      const B = { x: w * 0.14, y: h - 46 };
      const C = { x: w * 0.52, y: h - 46 };
      const D = { x: w * 0.92, y: h - 46 };
      const baseLen = C.x - B.x;
      const radB = (angBDeg * Math.PI) / 180;
      const radC = (angCDeg * Math.PI) / 180;
      const sideC = (baseLen * Math.sin(radC)) / Math.sin((angADeg * Math.PI) / 180);
      const rawA = { x: B.x + sideC * Math.cos(radB), y: B.y - sideC * Math.sin(radB) };
      const scale = Math.min(1, (h - 96) / Math.max(110, B.y - rawA.y));
      const A = { x: B.x + (rawA.x - B.x) * scale, y: B.y - (B.y - rawA.y) * scale };
      const C2 = { x: B.x + (C.x - B.x) * scale, y: B.y };

      // Ray from B at angle radB/2; ray from C2 at exterior bisector angle (180 - angC)/2 from +x axis!
      const dirBP = -radB * 0.5;
      const extC = Math.PI - radC;
      const dirCP = -extC * 0.5;
      // Intersection P
      const dx1 = Math.cos(dirBP), dy1 = Math.sin(dirBP);
      const dx2 = Math.cos(dirCP), dy2 = Math.sin(dirCP);
      const t = ((C2.x - B.x) * dy2 - (C2.y - B.y) * dx2) / (dx1 * dy2 - dy1 * dx2);
      const P = { x: B.x + t * dx1, y: B.y + t * dy1 };

      drawLine(ctx, B.x, B.y, D.x, D.y, pal.axis, 2, [5, 4]);
      drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 2.5);
      drawLine(ctx, A.x, A.y, C2.x, C2.y, pal.text, 2.5);
      drawLine(ctx, B.x, B.y, C2.x, C2.y, pal.text, 2.5);
      drawLine(ctx, B.x, B.y, P.x, P.y, pal.emerald, 2.4);
      drawLine(ctx, C2.x, C2.y, P.x, P.y, pal.amber, 2.4);

      const realA = drawAngleSector(ctx, A, B, C2, 26, pal.blueFill, pal.blue);
      const realP = drawAngleSector(ctx, P, B, C2, 26, pal.roseFill, pal.rose);

      [A, B, C2].forEach((p) => drawDot(ctx, p.x, p.y, pal.text, '#ffffff', 5.5));
      drawDot(ctx, P.x, P.y, pal.rose, '#ffffff', 7);
      drawLabel(ctx, `A (${fmt(realA, 1)}°)`, A.x, A.y - 16, pal.blue);
      drawLabel(ctx, 'B', B.x - 14, B.y + 8, pal.text);
      drawLabel(ctx, 'C', C2.x, C2.y + 18, pal.text);
      drawLabel(ctx, `∠P = ${fmt(realP, 1)}°`, P.x + 12, P.y - 16, pal.rose, 'center', 'middle', '800 13px system-ui, sans-serif');

      const inv = byId('tp2-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">顶角 ∠A</div><div class="inv-val">${fmt(realA, 1)}°</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">内外角平分线夹角 ∠P</div><div class="inv-val">${fmt(realP, 1)}°</div></div>
          <div class="inv-card"><div class="inv-label">精确一半 ½∠A</div><div class="inv-val">${fmt(realA / 2, 1)}°（恒相等!）</div></div>
        `;
      }
      const box = byId('tp2-insight');
      if (box) {
        box.innerHTML = `<strong>⚡ 一内一外角平分线模型：∠P = ½∠A</strong><br/>由外角定理：<code>∠P = ∠PCD − ∠PBC = ½∠ACD − ½∠ABC = ½(∠ACD − ∠ABC) = ½∠A</code>！（双外角平分线则是 <code>90° − ½∠A</code>，三大角平分线公式一站打通！）`;
      }
    }
  }

  function initTpStage2() {
    if (!byId('canvas-tp2')) return;
    const sA = byId('tp2-pa');
    const sB = byId('tp2-pb');
    const vA = byId('tp2-pa-val');
    const vB = byId('tp2-pb-val');

    function sync() {
      if (vA) vA.textContent = `${Math.round(tp2.paramA)}°`;
      if (vB) vB.textContent = `${Math.round(tp2.paramB)}°`;
      document.querySelectorAll('.tp2-model-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-tp2-model') === tp2.model);
      });
      drawTpStage2();
    }

    document.querySelectorAll('.tp2-model-btn').forEach((b) => {
      b.addEventListener('click', () => {
        tp2.model = b.getAttribute('data-tp2-model') || 'dart';
        sync();
      });
    });
    sA?.addEventListener('input', () => { tp2.paramA = parseFloat(sA.value); sync(); });
    sB?.addEventListener('input', () => { tp2.paramB = parseFloat(sB.value); sync(); });
    byId('btn-tp2-aux')?.addEventListener('click', (e) => {
      tp2.showAux = !tp2.showAux;
      e.currentTarget.classList.toggle('is-active', tp2.showAux);
      drawTpStage2();
    });

    sync();
  }

  /* ==========================================================================
     STAGE 3: 多边形内角和三角剖分 & 外角和 0%–100% 缩聚 360° & 少算内角破题器
     ========================================================================== */
  const tp3 = {
    n: 6,
    view: 'triangulate', // 'triangulate' | 'ext360'
    shrinkPct: 0, // 0..100 for exterior angle shrink to 360° circle!
    missingSum: 1125, // classic "少算一个内角" solver
  };

  function drawTpStage3() {
    const canvas = byId('canvas-tp3');
    const frame = setupCanvas(canvas, 340);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const n = tp3.n;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const baseR = Math.min(w, h) * 0.34;
    const shrink = tp3.view === 'ext360' ? tp3.shrinkPct / 100 : 0;
    const R = baseR * (1 - 0.96 * shrink);

    const verts = [];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
      verts.push({ x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang) });
    }

    if (tp3.view === 'triangulate') {
      // Draw (n-2) triangles fanned from vertex 0 with alternating subtle fills
      const fills = [pal.blueFill, pal.emeraldFill, pal.amberFill, pal.violetFill, pal.roseFill];
      for (let i = 1; i <= n - 2; i++) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(verts[0].x, verts[0].y);
        ctx.lineTo(verts[i].x, verts[i].y);
        ctx.lineTo(verts[i + 1].x, verts[i + 1].y);
        ctx.closePath();
        ctx.fillStyle = fills[(i - 1) % fills.length];
        ctx.fill();
        ctx.restore();
        const tx = (verts[0].x + verts[i].x + verts[i + 1].x) / 3;
        const ty = (verts[0].y + verts[i].y + verts[i + 1].y) / 3;
        drawLabel(ctx, `△${i}`, tx, ty, pal.text, 'center', 'middle', '700 12px system-ui, sans-serif');
      }

      // Diagonals from vertex 0
      for (let i = 2; i <= n - 2; i++) {
        drawLine(ctx, verts[0].x, verts[0].y, verts[i].x, verts[i].y, pal.rose, 2.2, [6, 4]);
      }

      // Outer polygon edges
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        drawLine(ctx, verts[i].x, verts[i].y, verts[j].x, verts[j].y, pal.blue, 2.8);
      }
      verts.forEach((v, i) => {
        drawDot(ctx, v.x, v.y, i === 0 ? pal.rose : pal.blue, '#ffffff', i === 0 ? 7 : 5);
        const lx = cx + (baseR + 18) * Math.cos(-Math.PI / 2 + (i * Math.PI * 2) / n);
        const ly = cy + (baseR + 18) * Math.sin(-Math.PI / 2 + (i * Math.PI * 2) / n);
        drawLabel(ctx, `A${i + 1}`, lx, ly, i === 0 ? pal.rose : pal.muted);
      });
    } else {
      // Exterior angle 360° shrink animation!
      const extSweep = (Math.PI * 2) / n;
      const arcR = 36 + 22 * shrink;
      const colors = [pal.blue, pal.emerald, pal.amber, pal.rose, pal.violet];
      const fills = [pal.blueFill, pal.emeraldFill, pal.amberFill, pal.roseFill, pal.violetFill];

      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const prev = (i + n - 1) % n;
        // Edge direction prev -> i and i -> j
        const aPrev = Math.atan2(verts[i].y - verts[prev].y, verts[i].x - verts[prev].x);
        const aCurr = Math.atan2(verts[j].y - verts[i].y, verts[j].x - verts[i].x);
        // Draw extension ray of side (prev -> i) past verts[i]
        const rayLen = 46 + 18 * shrink;
        drawLine(ctx, verts[i].x, verts[i].y, verts[i].x + Math.cos(aPrev) * rayLen, verts[i].y + Math.sin(aPrev) * rayLen, pal.muted, 1.5, [4, 4]);
        // Draw polygon edge
        drawLine(ctx, verts[i].x, verts[i].y, verts[j].x, verts[j].y, pal.text, 2.4);
        // Exterior angle sector from aPrev to aCurr (turning clockwise by 2π/n)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(verts[i].x, verts[i].y);
        ctx.arc(verts[i].x, verts[i].y, arcR, aPrev, aPrev + extSweep, false);
        ctx.closePath();
        ctx.fillStyle = fills[i % fills.length];
        ctx.fill();
        ctx.strokeStyle = colors[i % colors.length];
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      if (shrink > 0.92) {
        drawLabel(ctx, `${n} × ${fmt(360 / n, 1)}° = 360° 完美拼圆！`, cx, cy + arcR + 24, pal.emerald, 'center', 'middle', '800 13px system-ui, sans-serif');
      }
    }

    const intSum = (n - 2) * 180;
    const totalDiags = (n * (n - 3)) / 2;
    const inv = byId('tp3-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card is-highlight"><div class="inv-label">内角和 (n−2)×180°</div><div class="inv-val">${intSum}°（${n - 2} 个三角形）</div></div>
        <div class="inv-card"><div class="inv-label">外角和（恒定！）</div><div class="inv-val">360°（与 n 无关）</div></div>
        <div class="inv-card"><div class="inv-label">总对角线条数</div><div class="inv-val">${totalDiags} 条（单点 ${n - 3} 条）</div></div>
      `;
    }

    // Missing angle solver
    const S = tp3.missingSum;
    const k = Math.floor(S / 180) + 1; // total triangles = n - 2
    const nEst = k + 2;
    const missAng = k * 180 - S;
    const missBox = byId('tp3-missing-res');
    if (missBox) {
      missBox.innerHTML = `若“少算一个内角”后得 <strong>${S}°</strong>：用 <code>${S} ÷ 180 = ${Math.floor(S / 180)} 余 ${S % 180}</code> ⇒ 向上取整为 <code>${k} × 180° = ${k * 180}°</code> ⇒ 必为 <strong>${nEst} 边形</strong>，漏算的内角 = <strong>${missAng}°</strong>！`;
    }
  }

  function initTpStage3() {
    if (!byId('canvas-tp3')) return;
    const nSlider = byId('tp3-n');
    const nVal = byId('tp3-n-val');
    const shrinkWrap = byId('tp3-shrink-wrap');
    const shrinkSlider = byId('tp3-shrink');
    const shrinkVal = byId('tp3-shrink-val');

    function sync() {
      if (nVal) nVal.textContent = `n = ${tp3.n} 边形`;
      if (shrinkVal) shrinkVal.textContent = `${Math.round(tp3.shrinkPct)}%`;
      if (shrinkWrap) shrinkWrap.classList.toggle('hidden', tp3.view !== 'ext360');
      document.querySelectorAll('.tp3-view-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-tp3-view') === tp3.view);
      });
      drawTpStage3();
    }

    nSlider?.addEventListener('input', () => { tp3.n = parseInt(nSlider.value, 10); sync(); });
    shrinkSlider?.addEventListener('input', () => { tp3.shrinkPct = parseFloat(shrinkSlider.value); sync(); });
    document.querySelectorAll('.tp3-view-btn').forEach((b) => {
      b.addEventListener('click', () => {
        tp3.view = b.getAttribute('data-tp3-view') || 'triangulate';
        sync();
      });
    });
    document.querySelectorAll('[data-tp3-miss]').forEach((b) => {
      b.addEventListener('click', () => {
        tp3.missingSum = parseInt(b.getAttribute('data-tp3-miss'), 10);
        drawTpStage3();
      });
    });

    sync();
  }

  /* ==========================================================================
     STAGE 4: 5 道七/八年级高频母题诊所
     ========================================================================== */
  const TP_CLINIC = [
    {
      title: '题 1 · 三边关系 + 绝对值化简（七下必考！）',
      badge: '三边关系',
      svg: `<svg viewBox="0 0 280 124" style="width:100%;max-width:300px;height:auto;">
        <polygon points="124,22 52,102 224,102" fill="rgba(59,130,246,0.14)" stroke="#3b82f6" stroke-width="2.5"/>
        <text x="124" y="15" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">A</text>
        <text x="42" y="106" fill="#3b82f6" font-size="12" font-weight="700">B</text>
        <text x="232" y="106" fill="#3b82f6" font-size="12" font-weight="700">C</text>
        <text x="74" y="62" fill="#e11d48" font-size="13" font-weight="700">c</text>
        <text x="184" y="62" fill="#10b981" font-size="13" font-weight="700">b</text>
        <text x="138" y="118" fill="#f59e0b" font-size="13" font-weight="700" text-anchor="middle">a</text>
      </svg>`,
      stem: '已知 a、b、c 是 △ABC 的三条边长，化简 |a + b − c| − |a − b − c| 的结果是？',
      hint: '由两边之和大于第三边得 a + b − c > 0，a − b − c = a − (b + c) < 0！去绝对值时负数要加负号变号！',
      options: ['2a', '2b', '2b − 2c', '2a − 2c'],
      answer: 3,
      explain: '∵ a + b > c ⇒ a + b − c > 0；b + c > a ⇒ a − b − c < 0。∴ 原式 = (a + b − c) − [−(a − b − c)] = (a + b − c) + (a − b − c) = 2a − 2c！（高频易错：括号前负负得正后漏留 −c！）',
    },
    {
      title: '题 2 · 飞镖模型求凹角',
      badge: '飞镖模型',
      svg: `<svg viewBox="0 0 280 132" style="width:100%;max-width:300px;height:auto;">
        <polygon points="140,18 52,112 140,78 228,112" fill="rgba(59,130,246,0.16)" stroke="#3b82f6" stroke-width="2.5"/>
        <text x="140" y="13" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">A (42°)</text>
        <text x="38" y="116" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">B (28°)</text>
        <text x="242" y="116" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">C (35°)</text>
        <text x="140" y="102" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">∠BDC = ?</text>
      </svg>`,
      stem: '在飞镖形凹四边形 ABDC 中，已知 ∠A = 42°，∠B = 28°，∠C = 35°，则凹角 ∠BDC 的度数是？',
      hint: '直接套飞镖模型结论 ∠BDC = ∠A + ∠B + ∠C！',
      options: ['95°', '105°', '115°', '75°'],
      answer: 1,
      explain: '由飞镖模型（延长 BD 交 AC 连用两次外角定理）得 ∠BDC = 42° + 28° + 35° = 105°！',
    },
    {
      title: '题 3 · 双内角平分线倒角公式',
      badge: '双角平分线',
      svg: `<svg viewBox="0 0 280 132" style="width:100%;max-width:300px;height:auto;">
        <polygon points="132,18 50,114 230,114" fill="rgba(59,130,246,0.10)" stroke="#64748b" stroke-width="2.4"/>
        <polygon points="136,78 50,114 230,114" fill="rgba(225,29,72,0.16)" stroke="#e11d48" stroke-width="2.4"/>
        <circle cx="136" cy="78" r="4" fill="#e11d48"/>
        <text x="132" y="13" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">A (?°)</text>
        <text x="38" y="118" fill="#64748b" font-size="12" font-weight="700">B</text>
        <text x="236" y="118" fill="#64748b" font-size="12" font-weight="700">C</text>
        <text x="136" y="66" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">P (124°)</text>
      </svg>`,
      stem: '在 △ABC 中，∠B 与 ∠C 的内角平分线交于点 P。若 ∠BPC = 124°，则顶角 ∠A 等于多少度？',
      hint: '逆用 ∠P = 90° + ½∠A！先用 124° − 90° 再乘 2！',
      options: ['34°', '56°', '68°', '72°'],
      answer: 2,
      explain: '由 ∠BPC = 90° + ½∠A 得 124° = 90° + ½∠A ⇒ ½∠A = 34° ⇒ ∠A = 68°！',
    },
    {
      title: '题 4 · 经典“少算一个内角”求边数',
      badge: '多边形内角和',
      svg: `<svg viewBox="0 0 280 122" style="width:100%;max-width:300px;height:auto;">
        <polygon points="105,22 175,22 216,58 198,104 82,104 64,58" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" stroke-width="2.4"/>
        <circle cx="175" cy="22" r="5" fill="#e11d48"/>
        <text x="218" y="26" fill="#e11d48" font-size="12" font-weight="700">漏算内角 α</text>
        <text x="140" y="66" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">其余内角和 = 1125°</text>
        <text x="140" y="84" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">0° &lt; α &lt; 180°</text>
      </svg>`,
      stem: '小明计算一个凸多边形的内角和时，不小心漏算了一个内角，算得的结果是 1125°。请问这个多边形的边数是？',
      hint: '内角和必是 180° 的整数倍，且漏算的内角严格在 0° 到 180° 之间！算 1125 ÷ 180！',
      options: ['8 边形', '9 边形', '10 边形', '7 边形'],
      answer: 1,
      explain: '1125 = 6 × 180 + 45，向上取整的 180° 倍数是 7 × 180° = 1260°（漏算角 = 135° ∈ (0°, 180°)），故 n − 2 = 7 ⇒ n = 9 边形！',
    },
    {
      title: '题 5 · 外角和恒 360° 妙求正多边形边数',
      badge: '外角和 360°',
      svg: `<svg viewBox="0 0 300 116" style="width:100%;max-width:320px;height:auto;">
        <line x1="40" y1="86" x2="260" y2="86" stroke="#64748b" stroke-width="2.4"/>
        <line x1="150" y1="86" x2="210" y2="28" stroke="#3b82f6" stroke-width="2.8"/>
        <path d="M 110 86 A 40 40 0 0 1 178 58" fill="rgba(59,130,246,0.18)" stroke="#3b82f6" stroke-width="2"/>
        <path d="M 186 86 A 36 36 0 0 0 176 61" fill="rgba(225,29,72,0.18)" stroke="#e11d48" stroke-width="2"/>
        <text x="108" y="54" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">内角 (x+108)°</text>
        <text x="220" y="72" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">外角 x°</text>
      </svg>`,
      stem: '若一个正多边形的每个内角都比它相邻的外角大 108°，则这个正多边形一共有几条边？',
      hint: '设每个外角为 x°，则内角为 (180−x)°，列出 (180−x) − x = 108，求出外角 x 后直接用 360 ÷ x！',
      options: ['8', '10', '12', '15'],
      answer: 1,
      explain: '由 (180 − x) − x = 108 ⇒ 2x = 72 ⇒ 外角 x = 36°。因为任何凸多边形外角和恒为 360°，故边数 n = 360 ÷ 36 = 10！',
    },
  ];
  TP_CLINIC[0].answer = 3;

  const tpSolved = new Set();
  let tpIdx = 0;

  function renderTpClinic() {
    const pills = byId('tp-clinic-pills');
    const mount = byId('tp-clinic-mount');
    const score = byId('tp-clinic-score');
    if (!pills || !mount) return;
    if (score) score.textContent = `已通关 ${tpSolved.size} / ${TP_CLINIC.length}`;

    pills.innerHTML = TP_CLINIC.map((q, i) => {
      const cls = ['action-chip'];
      if (i === tpIdx) cls.push('is-active');
      return `<button type="button" class="${cls.join(' ')}" data-tp-q="${i}">${tpSolved.has(i) ? '✓ ' : ''}第 ${i + 1} 题</button>`;
    }).join('');
    pills.querySelectorAll('[data-tp-q]').forEach((b) => {
      b.addEventListener('click', () => {
        tpIdx = parseInt(b.getAttribute('data-tp-q'), 10);
        renderTpClinic();
      });
    });

    const q = TP_CLINIC[tpIdx];
    mount.innerHTML = `
      <div class="callout-box" style="margin-bottom:12px;">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <strong>${q.title}</strong>
          <span class="action-chip" style="pointer-events:none;">${q.badge}</span>
        </div>
        <p style="margin:6px 0 10px;line-height:1.65;">${q.stem}</p>
        ${q.svg ? `<div style="display:flex;justify-content:center;margin:10px 0;padding:8px;border-radius:10px;background:var(--content);border:1px solid var(--card-border);">${q.svg}</div>` : ''}
        <button type="button" id="tp-clinic-hint-btn" class="action-chip">💡 点亮破题思路</button>
        <div id="tp-clinic-hint-box" class="hidden" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px dashed var(--accent);">${q.hint}</div>
      </div>
      <div class="chip-row" style="margin-bottom:10px;">
        ${q.options.map((o, i) => `<button type="button" class="action-chip" data-tp-opt="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
      </div>
      <div id="tp-clinic-fb" class="callout-box hidden"></div>
    `;
    byId('tp-clinic-hint-btn')?.addEventListener('click', () => byId('tp-clinic-hint-box')?.classList.toggle('hidden'));
    mount.querySelectorAll('[data-tp-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = parseInt(b.getAttribute('data-tp-opt'), 10);
        const fb = byId('tp-clinic-fb');
        if (!fb) return;
        fb.classList.remove('hidden');
        if (idx === q.answer) {
          tpSolved.add(tpIdx);
          if (score) score.textContent = `已通关 ${tpSolved.size} / ${TP_CLINIC.length}`;
          fb.innerHTML = `<strong>✅ 回答正确！</strong> ${q.explain}`;
          b.classList.add('is-active');
        } else {
          fb.innerHTML = `<strong>❌ 再算一次！</strong> ${q.hint}`;
        }
      });
    });
  }

  function initTpProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('tp1-proof-scaffold', {
      level1: '证明三角形内角和定理（∠A + ∠B + ∠C = 180°）及外角定理（∠ACD = ∠A + ∠B）。',
      level2: '延长 BC 至 D，过顶点 C 作平行线 CE ∥ AB，把分散的 ∠A、∠B 搬到点 C 处！',
      level3: '拖动上方「撕角拼 180°」滑块到 100%，对照内错角与同位角！',
      steps: [
        { prefix: '过 C 作 CE ∥ AB，∵ 两直线平行，∴ ∠ACE = ∠A（', choices: ['内错角相等', '同位角相等', '对顶角相等'], correct: 0, suffix: '）；', feedback: 'Z 字型内错角！' },
        { prefix: '同理，∠ECD = ∠B（', choices: ['内错角相等', '同位角相等', '同旁内角互补'], correct: 1, suffix: '）；', feedback: 'F 字型同位角！' },
        { prefix: '∴ 外角 ∠ACD = ∠ACE + ∠ECD = ∠A + ∠B，进而 ∠A + ∠B + ∠ACB =', choices: ['90°', '180°', '360°'], correct: 1, suffix: '。', feedback: '平角定义一步收官！' },
      ],
    });

    window.mountGeometryProofScaffold('tp2-proof-scaffold', {
      level1: '在凹四边形 ABDC（飞镖模型）中，求证 ∠BDC = ∠A + ∠B + ∠C。',
      level2: '飞镖没有现成闭合三角形，需要延长 BD 交 AC 于 E，把它拆成两个三角形！',
      level3: '连续使用两次“三角形的外角等于不相邻两内角之和”！',
      steps: [
        { prefix: '延长 BD 交 AC 于点 E。在 △ABE 中，∠BEC 是外角，∴ ∠BEC =', choices: ['∠A + ∠B', '∠A − ∠B', '180° − ∠A'], correct: 0, suffix: '；', feedback: '第一次外角定理！' },
        { prefix: '在 △CDE 中，∠BDC 是外角，∴ ∠BDC = ∠BEC +', choices: ['∠B', '∠C', '∠A'], correct: 1, suffix: '；', feedback: '第二次外角定理！' },
        { prefix: '两式联立直接得 ∠BDC =', choices: ['∠A + ∠B + ∠C', '360° − ∠A − ∠B', '∠A + ∠B − ∠C'], correct: 0, suffix: '。', feedback: '飞镖模型彻底打通！' },
      ],
    });

    window.mountGeometryProofScaffold('tp3-proof-scaffold', {
      level1: '为什么任意凸 n 边形的外角和永远等于 360°，与边数 n 完全无关？',
      level2: '每个顶点处都有“1 个内角 + 1 个相邻外角 = 180°”，先把 n 个顶点全部加起来！',
      level3: '用总和 180°n 减去内角和 (n − 2) × 180°，变量 n 竟然被完美消掉了！',
      steps: [
        { prefix: 'n 边形共有 n 个顶点，所有内角与相邻外角的总和等于', choices: ['180°n', '360°n', '90°n'], correct: 0, suffix: '；', feedback: '每对邻补角和为 180°！' },
        { prefix: '减去内角和 (n − 2) × 180°，外角和 = 180°n − (n − 2)×180° =', choices: ['180°', '360°', '180°(n−1)'], correct: 1, suffix: '。', feedback: '180°n 被彻底抵消，恒为 360°！' },
      ],
    });
  }

  function redrawTpAll() {
    const pane = byId('topic-pane-tripoly');
    if (!pane || pane.classList.contains('hidden')) return;
    drawTpStage1();
    drawTpStage2();
    drawTpStage3();
  }

  function initTpNavigation() {
    const tabs = document.querySelectorAll('.tp-stage-tab');
    const sections = document.querySelectorAll('.tp-stage-section');
    function show(id) {
      tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('data-tp-stage') === id));
      sections.forEach((s) => s.classList.toggle('hidden', s.id !== id));
      requestAnimationFrame(redrawTpAll);
    }
    tabs.forEach((t) => t.addEventListener('click', () => show(t.getAttribute('data-tp-stage'))));
    document.querySelectorAll('[data-goto-tp-stage]').forEach((b) => {
      b.addEventListener('click', () => show(b.getAttribute('data-goto-tp-stage')));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTpNavigation();
    initTpStage1();
    initTpStage2();
    initTpStage3();
    renderTpClinic();
    initTpProofScaffolds();
    window.addEventListener('resize', redrawTpAll);
    window.addEventListener('themechange', redrawTpAll);
  });
})();
