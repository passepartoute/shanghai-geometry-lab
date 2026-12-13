/* ============================================================================
   Shanghai Junior High Geometry Interactive Lab — Topic 19
   上海特色拓展：《四点共圆 · 圆与圆位置关系 · 平面向量初步》
   - Stage 1: 圆与圆五种位置关系 (d vs R+r / |R−r| 磁吸 + 实时公切线条数)
   - Stage 2: 四点共圆四大判定 (对角互补 / 同侧等张角 / 共斜边双直角) & 倒角
   - Stage 3: 上海特色《平面向量初步》拖拽合成/减法/数乘实验室
   - Stage 4: 5 道上海本土拓展/自招高频母题诊所 + 3 组 ∵/∴ 证明脚手架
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
      grid: light ? 'rgba(15,23,42,0.08)' : 'rgba(226,232,240,0.08)',
      axis: light ? 'rgba(15,23,42,0.42)' : 'rgba(226,232,240,0.42)',
      text: light ? '#0f172a' : '#f1f5f9',
      muted: light ? '#475569' : '#94a3b8',
      blue: light ? '#2563eb' : '#60a5fa',
      blueFill: light ? 'rgba(37,99,235,0.16)' : 'rgba(96,165,250,0.22)',
      emerald: light ? '#059669' : '#34d399',
      emeraldFill: light ? 'rgba(5,150,105,0.16)' : 'rgba(52,211,153,0.22)',
      amber: light ? '#d97706' : '#fbbf24',
      amberFill: light ? 'rgba(217,119,6,0.19)' : 'rgba(251,191,36,0.24)',
      rose: light ? '#e11d48' : '#fb7185',
      roseFill: light ? 'rgba(225,29,72,0.16)' : 'rgba(251,113,133,0.22)',
      violet: light ? '#7c3aed' : '#a78bfa',
      violetFill: light ? 'rgba(124,58,237,0.16)' : 'rgba(167,139,250,0.22)',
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

  function drawArrow(ctx, x1, y1, x2, y2, color, width = 3) {
    drawLine(ctx, x1, y1, x2, y2, color, width);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const hl = 12;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(ang - 0.35), y2 - hl * Math.sin(ang - 0.35));
    ctx.lineTo(x2 - hl * Math.cos(ang + 0.35), y2 - hl * Math.sin(ang + 0.35));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDot(ctx, x, y, fill, ring = '#ffffff', r = 6) {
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
     STAGE 1: 圆与圆五种位置关系 + 实时公切线条数 (d vs R+r, |R-r|)
     ========================================================================== */
  const e1 = {
    R: 5,
    r: 3,
    d: 9.5, // center distance (0..12)
    showTangents: true,
  };

  function drawExtStage1() {
    const canvas = byId('canvas-ext19-1');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const R = e1.R, r = e1.r, d = e1.d;
    const sumR = R + r, diffR = Math.abs(R - r);
    const unit = Math.min((w - 80) / 21, (h - 90) / 11);
    const cy = h * 0.44;
    const O1 = { x: w * 0.34, y: cy };
    const O2 = { x: O1.x + d * unit, y: cy };

    // Draw Circles
    ctx.save();
    ctx.beginPath(); ctx.arc(O1.x, O1.y, R * unit, 0, Math.PI * 2);
    ctx.fillStyle = pal.blueFill; ctx.fill();
    ctx.strokeStyle = pal.blue; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(O2.x, O2.y, r * unit, 0, Math.PI * 2);
    ctx.fillStyle = pal.emeraldFill; ctx.fill();
    ctx.strokeStyle = pal.emerald; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.restore();

    // Common tangents!
    if (e1.showTangents) {
      // External tangents exist when d > |R - r| (2 lines) or d == |R - r| > 0 (1 line)
      if (d > diffR + 1e-4) {
        const cosA = clamp((R - r) / d, -1, 1);
        const alpha = Math.acos(cosA);
        [alpha, -alpha].forEach((ang) => {
          const p1 = { x: O1.x + R * unit * Math.cos(ang), y: O1.y + R * unit * Math.sin(ang) };
          const p2 = { x: O2.x + r * unit * Math.cos(ang), y: O2.y + r * unit * Math.sin(ang) };
          drawLine(ctx, p1.x, p1.y, p2.x, p2.y, pal.amber, 2, [5, 4]);
        });
      } else if (Math.abs(d - diffR) < 1e-3 && d > 0) {
        // Single tangent at internal tangency point
        const tx = R >= r ? O1.x + R * unit : O1.x - R * unit;
        drawLine(ctx, tx, cy - R * unit - 18, tx, cy + R * unit + 18, pal.rose, 2.4, [5, 4]);
      }
      // Internal tangents exist when d > R + r (2 lines) or d == R + r (1 vertical line)
      if (d > sumR + 1e-4) {
        const cosB = clamp((R + r) / d, -1, 1);
        const beta = Math.acos(cosB);
        [beta, -beta].forEach((ang) => {
          const p1 = { x: O1.x + R * unit * Math.cos(ang), y: O1.y + R * unit * Math.sin(ang) };
          const p2 = { x: O2.x - r * unit * Math.cos(ang), y: O2.y - r * unit * Math.sin(ang) };
          drawLine(ctx, p1.x, p1.y, p2.x, p2.y, pal.rose, 2, [4, 4]);
        });
      } else if (Math.abs(d - sumR) < 1e-3) {
        const tx = O1.x + R * unit;
        drawLine(ctx, tx, cy - R * unit - 14, tx, cy + R * unit + 14, pal.rose, 2.4, [5, 4]);
      }
    }

    drawLine(ctx, O1.x, O1.y, O2.x, O2.y, pal.text, 2);
    drawDot(ctx, O1.x, O1.y, pal.blue, '#ffffff', 5.5);
    drawDot(ctx, O2.x, O2.y, pal.emerald, '#ffffff', 6.5);
    drawLabel(ctx, `O₁(R=${R})`, O1.x, O1.y + 18, pal.blue);
    drawLabel(ctx, `O₂(r=${r})`, O2.x, O2.y - 18, pal.emerald);

    // Determine exact relation & tangent count
    let rel = '', tanCount = 0, snapped = false;
    if (d > sumR + 0.05) { rel = '外离 (d > R + r)'; tanCount = 4; }
    else if (Math.abs(d - sumR) <= 0.05) { rel = '🧲 外切 (d = R + r)'; tanCount = 3; snapped = true; }
    else if (d > diffR + 0.05) { rel = '相交 (|R−r| < d < R+r)'; tanCount = 2; }
    else if (Math.abs(d - diffR) <= 0.05 && diffR > 0) { rel = '🧲 内切 (d = |R−r|)'; tanCount = 1; snapped = true; }
    else if (d < 0.05) { rel = '🧲 同心圆 (d = 0)'; tanCount = 0; snapped = true; }
    else { rel = '内含 (0 < d < |R−r|)'; tanCount = 0; }

    // Number-line axis at bottom showing 0, |R-r|, R+r, and current d!
    const ny = h - 42, nx0 = 44, nx1 = w - 44, maxD = 12;
    const mapD = (val) => nx0 + (val / maxD) * (nx1 - nx0);
    drawLine(ctx, nx0, ny, nx1, ny, pal.axis, 2.5);
    drawDot(ctx, mapD(0), ny, pal.muted, '#ffffff', 4.5);
    drawDot(ctx, mapD(diffR), ny, pal.rose, '#ffffff', 5.5);
    drawDot(ctx, mapD(sumR), ny, pal.amber, '#ffffff', 5.5);
    drawDot(ctx, mapD(d), ny, pal.violet, '#ffffff', 7.5);
    drawLabel(ctx, '0', mapD(0), ny + 18, pal.muted);
    drawLabel(ctx, `|R−r|=${diffR}`, mapD(diffR), ny + 18, pal.rose);
    drawLabel(ctx, `R+r=${sumR}`, mapD(sumR), ny + 18, pal.amber);
    drawLabel(ctx, `d=${fmt(d, 1)}`, mapD(d), ny - 16, pal.violet);

    const inv = byId('ext19-1-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card is-highlight"><div class="inv-label">位置关系</div><div class="inv-val">${rel}</div></div>
        <div class="inv-card"><div class="inv-label">公切线条数</div><div class="inv-val">${tanCount} 条</div></div>
        <div class="inv-card"><div class="inv-label">双临界点</div><div class="inv-val">|R−r|=${diffR} · R+r=${sumR}</div></div>
      `;
    }
    const snapEl = byId('ext19-1-snap');
    if (snapEl) {
      snapEl.textContent = snapped
        ? `🧲 已磁吸临界位置【${rel}】！此时两圆公切线恰好有 ${tanCount} 条！`
        : '🧲 拖动圆心距 d 滑块靠近 |R−r|、R+r 或 0 自动磁吸，对比下方数轴区间与公切线变化！';
      snapEl.className = `snap-badge ${snapped ? 'is-snapped' : 'is-idle'}`;
    }
  }

  function initExtStage1() {
    if (!byId('canvas-ext19-1')) return;
    const dS = byId('ext19-1-d'), dV = byId('ext19-1-d-val');
    function setD(v) {
      let nd = clamp(v, 0, 12);
      const sumR = e1.R + e1.r, diffR = Math.abs(e1.R - e1.r);
      if (Math.abs(nd - sumR) < 0.22) nd = sumR;
      else if (Math.abs(nd - diffR) < 0.22) nd = diffR;
      else if (nd < 0.18) nd = 0;
      e1.d = nd;
      if (dS) dS.value = String(nd);
      if (dV) dV.textContent = `d = ${fmt(nd, 1)}`;
      drawExtStage1();
    }
    dS?.addEventListener('input', () => setD(parseFloat(dS.value)));
    byId('btn-ext19-1-tan')?.addEventListener('click', (e) => {
      e1.showTangents = !e1.showTangents;
      e.currentTarget.classList.toggle('is-active', e1.showTangents);
      drawExtStage1();
    });
    byId('btn-ext19-1-ext')?.addEventListener('click', () => setD(e1.R + e1.r));
    byId('btn-ext19-1-int')?.addEventListener('click', () => setD(Math.abs(e1.R - e1.r)));
    byId('btn-ext19-1-sec')?.addEventListener('click', () => setD((e1.R + e1.r + Math.abs(e1.R - e1.r)) * 0.5));
    setD(9.5);
  }

  /* ==========================================================================
     STAGE 2: 四点共圆四大判定 & 动态倒角实验室
     ========================================================================== */
  const e2 = {
    mode: 'same_side', // 'same_side' | 'opp_180' | 'dual_90'
    offset: 0,         // push vertex D off circle (-45..45) -> 0 snaps ON circle!
  };

  function drawExtStage2() {
    const canvas = byId('canvas-ext19-2');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const O = { x: w * 0.5, y: h * 0.52 };
    const R = Math.min(w, h) * 0.36;
    const onCircle = Math.abs(e2.offset) < 2;
    const off = onCircle ? 0 : e2.offset;

    const ptOn = (deg, extraR = 0) => {
      const r = R + extraR;
      const a = (deg * Math.PI) / 180;
      return { x: O.x + r * Math.cos(a), y: O.y + r * Math.sin(a) };
    };

    // Show hidden circumcircle brightly when onCircle!
    ctx.save();
    ctx.beginPath(); ctx.arc(O.x, O.y, R, 0, Math.PI * 2);
    ctx.strokeStyle = onCircle ? pal.emerald : pal.grid;
    ctx.lineWidth = onCircle ? 2.6 : 1.5;
    if (!onCircle) ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.restore();

    let A, B, C, D, infoHtml = '', invHtml = '';
    if (e2.mode === 'same_side') {
      A = ptOn(152); B = ptOn(28); C = ptOn(-122); D = ptOn(-48, off);
      drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 2.8);
      drawLine(ctx, A.x, A.y, C.x, C.y, pal.blue, 2.4);
      drawLine(ctx, B.x, B.y, C.x, C.y, pal.blue, 2.4);
      drawLine(ctx, A.x, A.y, D.x, D.y, onCircle ? pal.emerald : pal.rose, 2.4);
      drawLine(ctx, B.x, B.y, D.x, D.y, onCircle ? pal.emerald : pal.rose, 2.4);
      drawLine(ctx, C.x, C.y, D.x, D.y, pal.amber, 1.8, [5, 4]);
      const angC = drawAngleSector(ctx, C, A, B, 28, pal.blueFill, pal.blue);
      const angD = drawAngleSector(ctx, D, A, B, 28, onCircle ? pal.emeraldFill : pal.roseFill, onCircle ? pal.emerald : pal.rose);
      invHtml = `
        <div class="inv-card"><div class="inv-label">固定张角 ∠ACB</div><div class="inv-val">${fmt(angC, 1)}°</div></div>
        <div class="inv-card"><div class="inv-label">动点张角 ∠ADB</div><div class="inv-val">${fmt(angD, 1)}°</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">四点共圆判定</div><div class="inv-val">${onCircle ? '✅ ∠ACB=∠ADB 共圆!' : '❌ 不等，不共圆'}</div></div>
      `;
      infoHtml = `<strong>⭕ 判定① 同侧等张角共圆：</strong>线段 <code>AB</code> 同侧两点 <code>C、D</code> 满足 <code>∠ACB = ∠ADB</code> ⇒ <code>A、B、C、D</code> 四点共圆，立刻免费解锁 <code>∠CAD = ∠CBD</code> 等所有同弧圆周角倒角！`;
    } else if (e2.mode === 'opp_180') {
      A = ptOn(-138); B = ptOn(-32); C = ptOn(42); D = ptOn(132, off);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.lineTo(D.x, D.y); ctx.closePath();
      ctx.fillStyle = onCircle ? pal.emeraldFill : pal.roseFill; ctx.fill();
      ctx.restore();
      drawLine(ctx, A.x, A.y, B.x, B.y, pal.text, 2.4);
      drawLine(ctx, B.x, B.y, C.x, C.y, pal.text, 2.4);
      drawLine(ctx, C.x, C.y, D.x, D.y, onCircle ? pal.emerald : pal.rose, 2.6);
      drawLine(ctx, D.x, D.y, A.x, A.y, onCircle ? pal.emerald : pal.rose, 2.6);
      const angB = drawAngleSector(ctx, B, A, C, 28, pal.blueFill, pal.blue);
      const angD = drawAngleSector(ctx, D, C, A, 28, onCircle ? pal.emeraldFill : pal.roseFill, onCircle ? pal.emerald : pal.rose);
      invHtml = `
        <div class="inv-card"><div class="inv-label">∠B + ∠D 对角和</div><div class="inv-val">${fmt(angB + angD, 1)}°</div></div>
        <div class="inv-card"><div class="inv-label">∠B / ∠D</div><div class="inv-val">${fmt(angB, 1)}° / ${fmt(angD, 1)}°</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">四点共圆判定</div><div class="inv-val">${onCircle ? '✅ 对角互补 180° 共圆!' : '❌ 和≠180°，不共圆'}</div></div>
      `;
      infoHtml = `<strong>⭕ 判定② 对角互补共圆：</strong>四边形一组对角和 <code>∠B + ∠D = 180°</code> ⇒ 必有外接圆（推论：<strong>外角等于内对角</strong>也共圆！）`;
    } else {
      // Dual 90° sharing hypotenuse AB (diameter!)
      A = ptOn(180); B = ptOn(0); C = ptOn(-126); D = ptOn(-52, off);
      drawLine(ctx, A.x, A.y, B.x, B.y, pal.amber, 3.2);
      drawLine(ctx, A.x, A.y, C.x, C.y, pal.blue, 2.4);
      drawLine(ctx, B.x, B.y, C.x, C.y, pal.blue, 2.4);
      drawLine(ctx, A.x, A.y, D.x, D.y, onCircle ? pal.emerald : pal.rose, 2.4);
      drawLine(ctx, B.x, B.y, D.x, D.y, onCircle ? pal.emerald : pal.rose, 2.4);
      drawDot(ctx, O.x, O.y, pal.amber, '#ffffff', 5.5);
      drawLabel(ctx, '斜边中点 O(圆心)', O.x, O.y + 18, pal.amber);
      const angC = drawAngleSector(ctx, C, A, B, 24, pal.blueFill, pal.blue);
      const angD = drawAngleSector(ctx, D, A, B, 24, onCircle ? pal.emeraldFill : pal.roseFill, onCircle ? pal.emerald : pal.rose);
      invHtml = `
        <div class="inv-card"><div class="inv-label">∠ACB</div><div class="inv-val">${fmt(angC, 1)}°（恒 90°）</div></div>
        <div class="inv-card"><div class="inv-label">∠ADB</div><div class="inv-val">${fmt(angD, 1)}°</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">双直角共斜边</div><div class="inv-val">${onCircle ? '✅ 双 90° 共圆(直径AB)!' : '❌ ∠D≠90°，不共圆'}</div></div>
      `;
      infoHtml = `<strong>⭕ 判定③ 上海中考最爱：共斜边双直角共圆！</strong>只要看到 <code>∠ACB = ∠ADB = 90°</code>（无论同侧还是异侧），立刻以公共斜边 <code>AB</code> 为直径画圆，斜边中点就是圆心！`;
    }

    [A, B, C].forEach((p, i) => {
      drawDot(ctx, p.x, p.y, pal.blue, '#ffffff', 5.5);
      drawLabel(ctx, ['A', 'B', 'C'][i], p.x + (p.x < O.x ? -16 : 16), p.y + (p.y < O.y ? -12 : 14), pal.text);
    });
    drawDot(ctx, D.x, D.y, onCircle ? pal.emerald : pal.rose, '#ffffff', 7.5);
    drawLabel(ctx, 'D', D.x + 16, D.y - 10, onCircle ? pal.emerald : pal.rose);

    const inv = byId('ext19-2-invariants');
    if (inv) inv.innerHTML = invHtml;
    const box = byId('ext19-2-insight');
    if (box) box.innerHTML = infoHtml;
    const snap = byId('ext19-2-snap');
    if (snap) {
      snap.textContent = onCircle
        ? '🧲 点 D 已精准磁吸到隐形圆周上！四点共圆成立，同弧圆周角瞬间打通！'
        : '🧲 拖动下方“偏离圆周距离”滑块靠近 0，体验点 D 落入圆周瞬间触发四点共圆！';
      snap.className = `snap-badge ${onCircle ? 'is-snapped' : 'is-idle'}`;
    }
  }

  function initExtStage2() {
    if (!byId('canvas-ext19-2')) return;
    const offS = byId('ext19-2-off'), offV = byId('ext19-2-off-val');
    function sync() {
      if (offV) offV.textContent = `${Math.round(e2.offset)} px`;
      document.querySelectorAll('.ext19-2-mode-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-ext19-2-mode') === e2.mode);
      });
      drawExtStage2();
    }
    document.querySelectorAll('.ext19-2-mode-btn').forEach((b) => {
      b.addEventListener('click', () => { e2.mode = b.getAttribute('data-ext19-2-mode') || 'same_side'; sync(); });
    });
    offS?.addEventListener('input', () => {
      let v = parseFloat(offS.value);
      if (Math.abs(v) <= 4) v = 0;
      e2.offset = v;
      offS.value = String(v);
      sync();
    });
    byId('btn-ext19-2-snap')?.addEventListener('click', () => { e2.offset = 0; if (offS) offS.value = '0'; sync(); });
    sync();
  }

  /* ==========================================================================
     STAGE 3: 上海特色《平面向量初步》拖拽合成、减法与数乘
     ========================================================================== */
  const e3 = {
    op: 'add_tri', // 'add_tri' | 'add_para' | 'sub' | 'scale'
    ax: 3, ay: 1,
    bx: 1, by: 3,
    k: -1.5,
    dragTarget: null, // 'a' | 'b'
  };

  function drawExtStage3() {
    const canvas = byId('canvas-ext19-3');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const u = Math.min((w - 60) / 14, (h - 46) / 10);
    const ox = w * 0.44, oy = h * 0.62;
    const M = (gx, gy) => ({ x: ox + gx * u, y: oy - gy * u });

    // Grid
    for (let gx = -6; gx <= 8; gx++) {
      drawLine(ctx, M(gx, -4).x, M(gx, -4).y, M(gx, 6).x, M(gx, 6).y, pal.grid, 1);
    }
    for (let gy = -4; gy <= 6; gy++) {
      drawLine(ctx, M(-6, gy).x, M(-6, gy).y, M(8, gy).x, M(8, gy).y, pal.grid, 1);
    }
    drawLine(ctx, M(-6, 0).x, M(-6, 0).y, M(8, 0).x, M(8, 0).y, pal.axis, 1.5);
    drawLine(ctx, M(0, -4).x, M(0, -4).y, M(0, 6).x, M(0, 6).y, pal.axis, 1.5);

    const O = M(0, 0);
    const A = M(e3.ax, e3.ay);
    const B = M(e3.bx, e3.by);
    const S = M(e3.ax + e3.bx, e3.ay + e3.by);

    let resVec = { x: e3.ax + e3.bx, y: e3.ay + e3.by };
    let formulaTxt = '', insightTxt = '';

    if (e3.op === 'add_tri') {
      // Triangle rule: O->A (a), A->S (b shifted), O->S (a+b)
      drawArrow(ctx, O.x, O.y, A.x, A.y, pal.blue, 3.2);
      drawArrow(ctx, A.x, A.y, S.x, S.y, pal.emerald, 3.2);
      drawArrow(ctx, O.x, O.y, S.x, S.y, pal.rose, 3.6);
      drawDot(ctx, A.x, A.y, pal.blue, '#ffffff', 6.5);
      drawDot(ctx, S.x, S.y, pal.emerald, '#ffffff', 6.5);
      drawLabel(ctx, 'a', (O.x + A.x) * 0.5, (O.y + A.y) * 0.5 + 16, pal.blue);
      drawLabel(ctx, 'b (首尾相接)', (A.x + S.x) * 0.5 + 38, (A.y + S.y) * 0.5, pal.emerald);
      drawLabel(ctx, 'a + b', (O.x + S.x) * 0.5 - 24, (O.y + S.y) * 0.5 - 12, pal.rose);
      formulaTxt = `a + b = (${e3.ax + e3.bx}, ${e3.ay + e3.by})`;
      insightTxt = `<strong>🔺 向量加法三角形法则（首尾相接，连首尾）：</strong><br/>把 <code>b</code> 的起点接到 <code>a</code> 的终点，从 <code>a</code> 起点指向 <code>b</code> 终点的向量就是 <code>a + b</code>！`;
    } else if (e3.op === 'add_para') {
      drawLine(ctx, A.x, A.y, S.x, S.y, pal.emerald, 1.8, [5, 4]);
      drawLine(ctx, B.x, B.y, S.x, S.y, pal.blue, 1.8, [5, 4]);
      drawArrow(ctx, O.x, O.y, A.x, A.y, pal.blue, 3.2);
      drawArrow(ctx, O.x, O.y, B.x, B.y, pal.emerald, 3.2);
      drawArrow(ctx, O.x, O.y, S.x, S.y, pal.rose, 3.6);
      drawDot(ctx, A.x, A.y, pal.blue, '#ffffff', 6.5);
      drawDot(ctx, B.x, B.y, pal.emerald, '#ffffff', 6.5);
      drawLabel(ctx, 'a', (O.x + A.x) * 0.5, (O.y + A.y) * 0.5 + 16, pal.blue);
      drawLabel(ctx, 'b', (O.x + B.x) * 0.5 - 16, (O.y + B.y) * 0.5, pal.emerald);
      drawLabel(ctx, 'a + b (对角线)', S.x + 36, S.y - 10, pal.rose);
      formulaTxt = `a + b = (${e3.ax + e3.bx}, ${e3.ay + e3.by})`;
      insightTxt = `<strong>🔷 平行四边形法则（共起点，作对角线）：</strong><br/>当 <code>a</code>、<code>b</code> 起点重合时，以它们为邻边作平行四边形，<strong>共起点的那条对角线</strong>就是 <code>a + b</code>！`;
    } else if (e3.op === 'sub') {
      resVec = { x: e3.ax - e3.bx, y: e3.ay - e3.by };
      drawArrow(ctx, O.x, O.y, A.x, A.y, pal.blue, 3.2);
      drawArrow(ctx, O.x, O.y, B.x, B.y, pal.emerald, 3.2);
      drawArrow(ctx, B.x, B.y, A.x, A.y, pal.rose, 3.6);
      drawDot(ctx, A.x, A.y, pal.blue, '#ffffff', 6.5);
      drawDot(ctx, B.x, B.y, pal.emerald, '#ffffff', 6.5);
      drawLabel(ctx, 'a (被减向量)', A.x + 32, A.y - 10, pal.blue);
      drawLabel(ctx, 'b (减向量)', B.x - 28, B.y - 12, pal.emerald);
      drawLabel(ctx, 'a − b (指向被减!)', (A.x + B.x) * 0.5 + 42, (A.y + B.y) * 0.5 - 12, pal.rose);
      formulaTxt = `a − b = (${resVec.x}, ${resVec.y})`;
      insightTxt = `<strong>⚡ 向量减法防反向口诀：共起点，连终点，箭头指向【被减向量】！</strong><br/><code>OA − OB = BA</code>（箭头从 B 指向 A，千万别画成 AB！）`;
    } else {
      resVec = { x: e3.ax * e3.k, y: e3.ay * e3.k };
      const KA = M(resVec.x, resVec.y);
      drawArrow(ctx, O.x, O.y, A.x, A.y, pal.blue, 3.2);
      drawArrow(ctx, O.x, O.y, KA.x, KA.y, pal.rose, 3.6);
      drawDot(ctx, A.x, A.y, pal.blue, '#ffffff', 6.5);
      drawLabel(ctx, 'a', A.x + 14, A.y - 12, pal.blue);
      drawLabel(ctx, `${fmt(e3.k, 1)}a`, KA.x + 18, KA.y - 14, pal.rose);
      formulaTxt = `${fmt(e3.k, 1)}a = (${fmt(resVec.x, 1)}, ${fmt(resVec.y, 1)})`;
      insightTxt = `<strong>↕️ 实数与向量相乘（平行判定核心）：</strong><br/>当 <code>k &gt; 0</code> 时 <code>ka</code> 与 <code>a</code> <strong>同向</strong>；当 <code>k &lt; 0</code> 时 <strong>反向</strong>；长度变为 <code>|k|·|a|</code>，且 <code>ka ∥ a</code> 恒成立！`;
    }

    const lenA = Math.hypot(e3.ax, e3.ay);
    const lenB = Math.hypot(e3.bx, e3.by);
    const lenR = Math.hypot(resVec.x, resVec.y);
    const inv = byId('ext19-3-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card"><div class="inv-label">向量 a / 模 |a|</div><div class="inv-val">(${e3.ax},${e3.ay}) · |a|=${fmt(lenA, 2)}</div></div>
        <div class="inv-card"><div class="inv-label">向量 b / 模 |b|</div><div class="inv-val">(${e3.bx},${e3.by}) · |b|=${fmt(lenB, 2)}</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">合成结果与模长</div><div class="inv-val">${formulaTxt} · 模=${fmt(lenR, 2)}</div></div>
      `;
    }
    const box = byId('ext19-3-insight');
    if (box) box.innerHTML = insightTxt;
  }

  function initExtStage3() {
    const canvas = byId('canvas-ext19-3');
    if (!canvas) return;
    const kWrap = byId('ext19-3-k-wrap'), kS = byId('ext19-3-k'), kV = byId('ext19-3-k-val');

    function sync() {
      if (kWrap) kWrap.classList.toggle('hidden', e3.op !== 'scale');
      if (kV) kV.textContent = `k = ${fmt(e3.k, 1)}`;
      document.querySelectorAll('.ext19-3-op-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-ext19-3-op') === e3.op);
      });
      drawExtStage3();
    }

    document.querySelectorAll('.ext19-3-op-btn').forEach((b) => {
      b.addEventListener('click', () => { e3.op = b.getAttribute('data-ext19-3-op') || 'add_tri'; sync(); });
    });
    kS?.addEventListener('input', () => { e3.k = parseFloat(kS.value); sync(); });

    function onDown(e) {
      const pos = getCanvasPos(canvas, e);
      const w = canvas.clientWidth, h = 350;
      const u = Math.min((w - 60) / 14, (h - 46) / 10);
      const ox = w * 0.44, oy = h * 0.62;
      const ax = ox + e3.ax * u, ay = oy - e3.ay * u;
      const bx = e3.op === 'add_tri' ? ox + (e3.ax + e3.bx) * u : ox + e3.bx * u;
      const by = e3.op === 'add_tri' ? oy - (e3.ay + e3.by) * u : oy - e3.by * u;
      if (Math.hypot(pos.x - ax, pos.y - ay) <= 24) { e3.dragTarget = 'a'; if (e.cancelable) e.preventDefault(); }
      else if (e3.op !== 'scale' && Math.hypot(pos.x - bx, pos.y - by) <= 24) { e3.dragTarget = 'b'; if (e.cancelable) e.preventDefault(); }
    }
    function onMove(e) {
      if (!e3.dragTarget) return;
      if (e.cancelable) e.preventDefault();
      const pos = getCanvasPos(canvas, e);
      const w = canvas.clientWidth, h = 350;
      const u = Math.min((w - 60) / 14, (h - 46) / 10);
      const ox = w * 0.44, oy = h * 0.62;
      const gx = Math.round((pos.x - ox) / u);
      const gy = Math.round((oy - pos.y) / u);
      if (e3.dragTarget === 'a') {
        e3.ax = clamp(gx, -4, 5);
        e3.ay = clamp(gy, -3, 4);
      } else {
        if (e3.op === 'add_tri') {
          e3.bx = clamp(gx - e3.ax, -4, 4);
          e3.by = clamp(gy - e3.ay, -3, 4);
        } else {
          e3.bx = clamp(gx, -4, 5);
          e3.by = clamp(gy, -3, 4);
        }
      }
      drawExtStage3();
    }
    function onUp() { e3.dragTarget = null; }

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    sync();
  }

  /* ==========================================================================
     STAGE 4: 5 道上海本土拓展/自招高频母题诊所
     ========================================================================== */
  const EXT_CLINIC = [
    {
      title: '题 1 · 两圆相切无图双解（上海中考超级经典！）',
      badge: '圆与圆位置关系',
      noDiagram: true,
      stem: '已知两圆半径分别为 5 和 3，若这两圆相切，则它们的圆心距 d 等于多少？',
      hint: '没说“外切”还是“内切”，必须把 d = R + r 和 d = |R − r| 都算上！',
      options: ['8', '2', '8 或 2', '大于 2 且小于 8'],
      answer: 2,
      explain: '两圆相切包含【外切】d = 5 + 3 = 8 和【内切】d = 5 − 3 = 2 两种情况！单写 8 会直接扣一半甚至全扣！',
    },
    {
      title: '题 2 · 两圆公切线条数与位置对应',
      badge: '公切线',
      noDiagram: true,
      stem: '如果两圆恰好有 3 条公切线，那么这两圆的位置关系一定是？',
      hint: '4 条外离 → 3 条外切 → 2 条相交 → 1 条内切 → 0 条内含！',
      options: ['外离', '外切', '相交', '内切'],
      answer: 1,
      explain: '外切时有 2 条外公切线 + 1 条内公切线，共 3 条公切线！',
    },
    {
      title: '题 3 · 共斜边双直角秒出四点共圆倒角',
      badge: '四点共圆',
      svg: `<svg viewBox="0 0 280 136" style="width:100%;max-width:300px;height:auto;">
        <polygon points="122,18 52,114 228,114" fill="rgba(59,130,246,0.10)" stroke="#64748b" stroke-width="2.4"/>
        <line x1="52" y1="114" x2="188" y2="78" stroke="#3b82f6" stroke-width="2.2"/>
        <line x1="228" y1="114" x2="88" y2="64" stroke="#10b981" stroke-width="2.2"/>
        <circle cx="122" cy="94" r="4" fill="#e11d48"/>
        <text x="122" y="13" fill="#64748b" font-size="12" font-weight="700" text-anchor="middle">A</text>
        <text x="40" y="118" fill="#3b82f6" font-size="12" font-weight="700">B</text>
        <text x="236" y="118" fill="#10b981" font-size="12" font-weight="700">C</text>
        <text x="198" y="76" fill="#3b82f6" font-size="12" font-weight="700">D(90°)</text>
        <text x="64" y="58" fill="#10b981" font-size="12" font-weight="700">E(90°)</text>
        <text x="122" y="84" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">H</text>
      </svg>`,
      stem: '在 △ABC 中，高 BD 与高 CE 交于垂心 H，则下面哪四个点一定共圆？',
      hint: '找“共斜边双 90°”：∠BEC = ∠BDC = 90° 共享斜边 BC，且 ∠AEH + ∠ADH = 180°！',
      options: ['B、C、D、E 四点共圆（以 BC 为直径）', 'A、B、C、H 四点共圆', 'B、D、H、C 四点共圆', '以上均不共圆'],
      answer: 0,
      explain: '∵ ∠BEC = ∠BDC = 90°，∴ B、C、D、E 四点共圆（斜边 BC 为直径），且 A、E、H、D 四点也共圆（对角互补 90°+90°=180°）！',
    },
    {
      title: '题 4 · 平面向量减法方向防错',
      badge: '平面向量',
      svg: `<svg viewBox="0 0 280 124" style="width:100%;max-width:300px;height:auto;">
        <polygon points="62,98 186,98 224,28 100,28" fill="rgba(59,130,246,0.10)" stroke="#64748b" stroke-width="2"/>
        <line x1="62" y1="98" x2="180" y2="98" stroke="#3b82f6" stroke-width="3"/>
        <polygon points="186,98 174,93 174,103" fill="#3b82f6"/>
        <line x1="62" y1="98" x2="97" y2="34" stroke="#10b981" stroke-width="3"/>
        <polygon points="100,28 90,36 99,41" fill="#10b981"/>
        <line x1="100" y1="28" x2="181" y2="94" stroke="#e11d48" stroke-width="2.8" stroke-dasharray="5 3"/>
        <polygon points="186,98 174,94 180,86" fill="#e11d48"/>
        <text x="50" y="106" fill="#64748b" font-size="12" font-weight="700">A</text>
        <text x="196" y="106" fill="#3b82f6" font-size="12" font-weight="700">B</text>
        <text x="232" y="28" fill="#64748b" font-size="12" font-weight="700">C</text>
        <text x="90" y="22" fill="#10b981" font-size="12" font-weight="700">D</text>
        <text x="124" y="114" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">a</text>
        <text x="66" y="58" fill="#10b981" font-size="12" font-weight="700">b</text>
        <text x="156" y="56" fill="#e11d48" font-size="12" font-weight="700">DB = ?</text>
      </svg>`,
      stem: '在平行四边形 ABCD 中，设 AB 向量 = a，AD 向量 = b，则对角线 DB 向量（从 D 指向 B）等于？',
      hint: 'DB = AB − AD（共起点 A，连终点 D→B，箭头指向被减向量 AB！）',
      options: ['a + b', 'a − b', 'b − a', '−a − b'],
      answer: 1,
      explain: '由向量减法口诀“共起点、连终点、指向被减”：AB − AD = DB = a − b！（注意 BD = b − a，别把箭头方向写反！）',
    },
    {
      title: '题 5 · 向量中点分解公式',
      badge: '上海向量压轴',
      svg: `<svg viewBox="0 0 280 128" style="width:100%;max-width:300px;height:auto;">
        <polygon points="122,22 50,104 228,104" fill="rgba(59,130,246,0.10)" stroke="#64748b" stroke-width="2"/>
        <line x1="122" y1="22" x2="55" y2="99" stroke="#3b82f6" stroke-width="2.8"/>
        <polygon points="50,104 61,99 54,92" fill="#3b82f6"/>
        <line x1="122" y1="22" x2="222" y2="99" stroke="#10b981" stroke-width="2.8"/>
        <polygon points="228,104 222,93 216,100" fill="#10b981"/>
        <line x1="122" y1="22" x2="138" y2="98" stroke="#e11d48" stroke-width="3"/>
        <polygon points="139,104 142,92 132,94" fill="#e11d48"/>
        <text x="122" y="15" fill="#64748b" font-size="12" font-weight="700" text-anchor="middle">A</text>
        <text x="38" y="112" fill="#3b82f6" font-size="12" font-weight="700">B</text>
        <text x="236" y="112" fill="#10b981" font-size="12" font-weight="700">C</text>
        <text x="139" y="122" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">M (BC中点)</text>
        <text x="72" y="58" fill="#3b82f6" font-size="12" font-weight="700">a</text>
        <text x="186" y="58" fill="#10b981" font-size="12" font-weight="700">b</text>
      </svg>`,
      stem: '在 △ABC 中，M 是边 BC 的中点，设 AB 向量 = a，AC 向量 = b，则中线向量 AM 等于？',
      hint: '补全以 AB、AC 为邻边的平行四边形 ABDC，对角线 AD = a + b，而 M 正好是 AD 中点！',
      options: ['a + b', '½(a + b)', '½(a − b)', '2(a + b)'],
      answer: 1,
      explain: '平行四边形法则得 AD = a + b，M 为对角线中点 ⇒ AM = ½AD = ½(a + b)！',
    },
  ];

  const extSolved = new Set();
  let extIdx = 0;

  function renderExtClinic() {
    const pills = byId('ext19-clinic-pills');
    const mount = byId('ext19-clinic-mount');
    const score = byId('ext19-clinic-score');
    if (!pills || !mount) return;
    if (score) score.textContent = `已通关 ${extSolved.size} / ${EXT_CLINIC.length}`;

    pills.innerHTML = EXT_CLINIC.map((q, i) => {
      const cls = ['action-chip'];
      if (i === extIdx) cls.push('is-active');
      return `<button type="button" class="${cls.join(' ')}" data-ext19-q="${i}">${extSolved.has(i) ? '✓ ' : ''}第 ${i + 1} 题</button>`;
    }).join('');
    pills.querySelectorAll('[data-ext19-q]').forEach((b) => {
      b.addEventListener('click', () => { extIdx = parseInt(b.getAttribute('data-ext19-q'), 10); renderExtClinic(); });
    });

    const q = EXT_CLINIC[extIdx];
    mount.innerHTML = `
      <div class="callout-box" style="margin-bottom:12px;">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <strong>${q.title}</strong>
          <span class="action-chip" style="pointer-events:none;">${q.badge}</span>
        </div>
        <p style="margin:6px 0 10px;line-height:1.65;">${q.stem}</p>
        ${q.svg ? `<div style="display:flex;justify-content:center;margin:10px 0;padding:8px;border-radius:10px;background:var(--content);border:1px solid var(--card-border);">${q.svg}</div>` : q.noDiagram ? `<div class="text-xs opacity-80" style="margin:8px 0;padding:6px 10px;border-radius:8px;border:1px dashed var(--border);">🚫 本题为无图思辨/分类讨论题（不提供配图，请自行画草图防漏解！）</div>` : ''}
        <button type="button" id="ext19-clinic-hint-btn" class="action-chip">💡 点亮破题思路</button>
        <div id="ext19-clinic-hint-box" class="hidden" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px dashed var(--accent);">${q.hint}</div>
      </div>
      <div class="chip-row" style="margin-bottom:10px;">
        ${q.options.map((o, i) => `<button type="button" class="action-chip" data-ext19-opt="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
      </div>
      <div id="ext19-clinic-fb" class="callout-box hidden"></div>
    `;
    byId('ext19-clinic-hint-btn')?.addEventListener('click', () => byId('ext19-clinic-hint-box')?.classList.toggle('hidden'));
    mount.querySelectorAll('[data-ext19-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = parseInt(b.getAttribute('data-ext19-opt'), 10);
        const fb = byId('ext19-clinic-fb');
        if (!fb) return;
        fb.classList.remove('hidden');
        if (idx === q.answer) {
          extSolved.add(extIdx);
          if (score) score.textContent = `已通关 ${extSolved.size} / ${EXT_CLINIC.length}`;
          fb.innerHTML = `<strong>✅ 回答正确！</strong> ${q.explain}`;
          b.classList.add('is-active');
        } else {
          fb.innerHTML = `<strong>❌ 再想想！</strong> ${q.hint}`;
        }
      });
    });
  }

  function initExtProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;
    window.mountGeometryProofScaffold('ext19-1-proof-scaffold', {
      level1: '已知两圆半径 R、r 与圆心距 d，用数轴区分五种位置关系。',
      level2: '在数轴上标出两个临界点 |R − r|（内切）与 R + r（外切），天然把数轴切成 3 段 + 2 点！',
      level3: '遇到题干只说“两圆相切”时，务必同时讨论内切与外切！',
      steps: [
        { prefix: '当两圆相交时，圆心距 d、大圆半径 R、小圆半径 r 恰好构成三角形三边，故满足', choices: ['|R−r| < d < R+r', 'd > R+r', 'd < |R−r|'], correct: 0, suffix: '；', feedback: '两圆相交 = 三角形三边关系！' },
        { prefix: '两圆从外离 → 外切 → 相交 → 内切 → 内含，公切线条数依次是', choices: ['4 → 3 → 2 → 1 → 0', '4 → 2 → 1 → 0 → 0', '3 → 2 → 1 → 0 → 0'], correct: 0, suffix: '。', feedback: '逐级减 1，超级好记！' },
      ],
    });
    window.mountGeometryProofScaffold('ext19-2-proof-scaffold', {
      level1: '证明：若 ∠ACB = ∠ADB = 90°，则 A、B、C、D 四点一定共圆。',
      level2: '取公共斜边 AB 的中点 O，连接 OC、OD，利用直角三角形斜边中线定理！',
      level3: 'OA = OB = OC = OD = ½AB ⇒ 四点到点 O 距离完全相等，全落在以 O 为圆心的圆上！',
      steps: [
        { prefix: '取斜边 AB 中点 O，在 Rt△ACB 与 Rt△ADB 中，由斜边中线定理得 OC = OD =', choices: ['½AB', 'AB', '2AB'], correct: 0, suffix: '；', feedback: '斜边中线等于斜边一半！' },
        { prefix: '∴ OA = OB = OC = OD，由圆的定义可知 A、B、C、D 四点共圆，且圆心为', choices: ['点 C', 'AB 中点 O', 'CD 中点'], correct: 1, suffix: '。', feedback: '共斜边双直角秒出直径圆！' },
      ],
    });
    window.mountGeometryProofScaffold('ext19-3-proof-scaffold', {
      level1: '推导三角形中线向量公式：M 为 BC 中点时，AM = ½(AB + AC)。',
      level2: '用向量加法三角形法则分别写出 AM = AB + BM 与 AM = AC + CM！',
      level3: '两式相加，因为 M 是中点，BM 与 CM 互为相反向量（BM + CM = 0）直接抵消！',
      steps: [
        { prefix: '∵ M 为 BC 中点，∴ 向量 BM 与 CM 大小相等、方向相反，即 BM + CM =', choices: ['BC', '0（零向量）', '2BM'], correct: 1, suffix: '；', feedback: '相反向量相加为零向量！' },
        { prefix: '将 AM = AB + BM 与 AM = AC + CM 相加得 2AM = AB + AC ⇒ AM =', choices: ['AB + AC', '½(AB + AC)', '½(AB − AC)'], correct: 1, suffix: '。', feedback: '平面向量中点神器公式！' },
      ],
    });
  }

  function redrawExtAll() {
    const pane = byId('topic-pane-shext');
    if (!pane || pane.classList.contains('hidden')) return;
    drawExtStage1();
    drawExtStage2();
    drawExtStage3();
  }

  function initExtNavigation() {
    const tabs = document.querySelectorAll('.ext19-stage-tab');
    const sections = document.querySelectorAll('.ext19-stage-section');
    function show(id) {
      tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('data-ext19-stage') === id));
      sections.forEach((s) => s.classList.toggle('hidden', s.id !== id));
      requestAnimationFrame(redrawExtAll);
    }
    tabs.forEach((t) => t.addEventListener('click', () => show(t.getAttribute('data-ext19-stage'))));
    document.querySelectorAll('[data-goto-ext19-stage]').forEach((b) => {
      b.addEventListener('click', () => show(b.getAttribute('data-goto-ext19-stage')));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initExtNavigation();
    initExtStage1();
    initExtStage2();
    initExtStage3();
    renderExtClinic();
    initExtProofScaffolds();
    window.addEventListener('resize', redrawExtAll);
    window.addEventListener('themechange', redrawExtAll);
  });
})();
