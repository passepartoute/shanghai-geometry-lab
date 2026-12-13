/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题十一：七年级下册 第16章《相交线与平行线（含命题与证明）》
 * 涵盖：三线八角F/Z/U动态磁吸与不平行反例 · 猪蹄/铅笔头/鹰嘴拐点作平行线 · 真假命题与互逆命题打假 · 5道高频母题诊所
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
    ctx.globalAlpha = opts.fillAlpha !== undefined ? opts.fillAlpha : 0.18;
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
  // Progress Tracking (Topic 11: 相交线与平行线)
  // =========================================================================
  const parMilestones = new Set(['par_s1']);
  const PAR_TOTAL = 9;

  function markParMilestone(key) {
    parMilestones.add(key);
    updateParProgress();
  }

  function updateParProgress() {
    if (document.documentElement.getAttribute('data-active-topic') !== 'para') return;
    const count = parMilestones.size;
    const pct = Math.min(100, Math.round((count / PAR_TOTAL) * 100));
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${PAR_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // PAR STAGE 1: 三线八角动态磁吸 (F 同位角 / Z 内错角 / U 同旁内角 + 不平行反例)
  // =========================================================================
  const par1State = {
    pairType: 'corr', // 'corr' (F) | 'alt' (Z) | 'co' (U)
    tiltDeg: 0, // tilt of upper line l1 (-18..18), 0 = strictly parallel!
    transDeg: 62 // transversal angle with horizontal (35..140)
  };

  function drawParStage1() {
    const canvas = document.getElementById('canvas-par1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    let tilt = par1State.tiltDeg;
    const isPara = Math.abs(tilt) <= 2;
    if (isPara) tilt = 0;

    const trans = par1State.transDeg;
    const cx = width * 0.5;
    const yTop = height * 0.34;
    const yBot = height * 0.68;

    // Transversal passes through (cx, (yTop+yBot)/2) at angle trans (CCW from +x)
    const midY = (yTop + yBot) / 2;
    const dxT = Math.cos(trans * DEG);
    const dyT = -Math.sin(trans * DEG); // screen up

    // Intersect transversal with bottom horizontal line y = yBot
    const tBot = (yBot - midY) / dyT;
    const Q = { x: cx + tBot * dxT, y: yBot };

    // Upper line l1 passes through (cx, yTop) with tilt angle (screen angle = -tilt * DEG)
    const ux1 = Math.cos(-tilt * DEG);
    const uy1 = Math.sin(-tilt * DEG);

    // Intersection P of l1 and transversal
    const det = ux1 * dyT - uy1 * dxT;
    const s = ((cx - cx) * dyT - (midY - yTop) * dxT) / (det || 1);
    const P = { x: cx + s * ux1, y: yTop + s * uy1 };

    const L = Math.max(width, height) * 0.65;
    // Draw lines l1, l2, l3
    drawSegment(ctx, { x: P.x - ux1 * L, y: P.y - uy1 * L }, { x: P.x + ux1 * L, y: P.y + uy1 * L }, isPara ? colors.blue : colors.coral, 2.8);
    drawSegment(ctx, { x: 18, y: yBot }, { x: width - 18, y: yBot }, colors.blue, 2.8);
    drawSegment(ctx, { x: cx - dxT * L, y: midY - dyT * L }, { x: cx + dxT * L, y: midY + dyT * L }, colors.fg, 2.4);

    // Reference rays around P and Q
    const P_right = { x: P.x + ux1 * 65, y: P.y + uy1 * 65 };
    const P_left = { x: P.x - ux1 * 65, y: P.y - uy1 * 65 };
    const P_up = { x: P.x + dxT * 65, y: P.y + dyT * 65 };
    const P_down = { x: P.x - dxT * 65, y: P.y - dyT * 65 };

    const Q_right = { x: Q.x + 65, y: Q.y };
    const Q_left = { x: Q.x - 65, y: Q.y };
    const Q_up = { x: Q.x + dxT * 65, y: Q.y + dyT * 65 };

    // Exact angle values (in math degrees):
    // Bottom acute/obtuse upper-right angle ∠5 = trans
    const angBotRight = trans;
    // Upper line l1 tilted by +tilt CCW => angle between l1(+right) and transversal(+up) is trans - tilt
    const angTopUR = Math.max(10, Math.min(170, trans - tilt)); // ∠1 (corresponding to ∠5)
    const angTopDL = angTopUR; // ∠3 (vertical to ∠1 -> alternate interior to ∠5)
    const angTopDR = 180 - angTopUR; // ∠4 (co-interior with ∠5)

    // Highlight selected letter pattern (F / Z / U)
    if (par1State.pairType === 'corr') {
      // F pattern: ∠1 (top-right of P) & ∠5 (top-right of Q)
      drawSegment(ctx, P, P_right, colors.amber, 4.2);
      drawSegment(ctx, Q, Q_right, colors.amber, 4.2);
      drawSegment(ctx, P_up, { x: Q.x - dxT * 45, y: Q.y - dyT * 45 }, colors.amber, 3.6);
      drawInteriorAngleArc(ctx, P, P_right, P_up, 28, colors.amber, `∠1=${angTopUR.toFixed(0)}°`, { labelOffset: 24 });
      drawInteriorAngleArc(ctx, Q, Q_right, Q_up, 28, isPara ? colors.emerald : colors.error, `∠5=${angBotRight.toFixed(0)}°`, { labelOffset: 24 });
    } else if (par1State.pairType === 'alt') {
      // Z pattern: ∠3 (bottom-left of P) & ∠5 (top-right of Q)
      drawSegment(ctx, P_left, P, colors.amber, 4.2);
      drawSegment(ctx, P, Q, colors.amber, 4.2);
      drawSegment(ctx, Q, Q_right, colors.amber, 4.2);
      drawInteriorAngleArc(ctx, P, P_left, P_down, 28, colors.amber, `∠3=${angTopDL.toFixed(0)}°`, { labelOffset: 24 });
      drawInteriorAngleArc(ctx, Q, Q_right, Q_up, 28, isPara ? colors.emerald : colors.error, `∠5=${angBotRight.toFixed(0)}°`, { labelOffset: 24 });
    } else {
      // U pattern: ∠4 (bottom-right of P) & ∠5 (top-right of Q)
      drawSegment(ctx, P, P_right, colors.amber, 4.2);
      drawSegment(ctx, P, Q, colors.amber, 4.2);
      drawSegment(ctx, Q, Q_right, colors.amber, 4.2);
      drawInteriorAngleArc(ctx, P, P_down, P_right, 28, colors.amber, `∠4=${angTopDR.toFixed(0)}°`, { labelOffset: 24 });
      drawInteriorAngleArc(ctx, Q, Q_right, Q_up, 28, isPara ? colors.emerald : colors.error, `∠5=${angBotRight.toFixed(0)}°`, { labelOffset: 24 });
    }

    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = isPara ? colors.blue : colors.coral;
    ctx.fillText('直线 l₁', 22, P.y - 16);
    ctx.fillStyle = colors.blue;
    ctx.fillText('直线 l₂', 22, yBot - 12);
    ctx.restore();

    drawPoint(ctx, P.x, P.y, '', colors.fg, { radius: 4 });
    drawPoint(ctx, Q.x, Q.y, '', colors.fg, { radius: 4 });

    const sumCo = angTopDR + angBotRight;
    renderInvariants('par1-invariants', [
      { label: '两线状态', val: isPara ? 'l₁ ∥ l₂ (磁吸平行!)' : `倾斜 ${tilt}° (不平行!)`, highlight: true },
      { label: 'F · 同位角 (∠1 vs ∠5)', val: `${angTopUR.toFixed(0)}° vs ${angBotRight.toFixed(0)}°`, highlight: par1State.pairType === 'corr' },
      { label: 'Z · 内错角 (∠3 vs ∠5)', val: `${angTopDL.toFixed(0)}° vs ${angBotRight.toFixed(0)}°`, highlight: par1State.pairType === 'alt' },
      { label: 'U · 同旁内角和', val: `${sumCo.toFixed(0)}° ${isPara ? '(=180° ✅)' : '(≠180° ❌)'}`, highlight: par1State.pairType === 'co' }
    ]);

    setSnapBadge(
      'par1-snap-badge',
      isPara,
      isPara
        ? '🧲 磁吸平行 l₁ ∥ l₂！此时 F 同位角相等、Z 内错角相等、U 同旁内角互补（和=180°），判定与性质互逆成立！'
        : `⚠️ 反例打假：此刻 l₁ 与 l₂ 不平行（倾斜 ${tilt}°）！同位角/内错角的位置关系依然存在，但度数彻底不相等！千万别漏写“∵ l₁ ∥ l₂”前提！`
    );

    const insight = document.getElementById('par1-insight-box');
    if (insight) {
      insight.innerHTML = isPara
        ? `<strong>⚡ 判定（由角定线）vs 性质（由线定角）：</strong><br>• 已知角相等/互补推平行 ⇒ 叫<strong>平行线的判定</strong>；<br>• 已知 <code>l₁ ∥ l₂</code> 推角相等/互补 ⇒ 叫<strong>平行线的性质</strong>（书写证明绝不能混用！）。`
        : `<strong>🚨 初一期中头号扣分坑：</strong>很多同学以为“同位角永远相等”——看上面画面，一旦 <code>l₁</code> 歪了 <code>${tilt}°</code>，∠1=${angTopUR.toFixed(0)}° 根本不等于 ∠5=${angBotRight.toFixed(0)}°！<strong>只有先有“两直线平行”，才能得出“同位角相等”！</strong>`;
    }
  }

  function initParStage1() {
    document.querySelectorAll('.par1-pair-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        par1State.pairType = btn.getAttribute('data-pair');
        document.querySelectorAll('.par1-pair-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markParMilestone(`par1_${par1State.pairType}`);
        drawParStage1();
      });
    });

    const tiltSl = document.getElementById('par1-tilt');
    const tiltVal = document.getElementById('par1-tilt-val');
    const trSl = document.getElementById('par1-trans');
    const trVal = document.getElementById('par1-trans-val');

    tiltSl?.addEventListener('input', () => {
      let v = parseInt(tiltSl.value, 10);
      if (Math.abs(v) <= 2) v = 0;
      par1State.tiltDeg = v;
      if (tiltVal) tiltVal.textContent = v === 0 ? '0° (磁吸平行!)' : `${v}° (不平行反例!)`;
      drawParStage1();
    });

    trSl?.addEventListener('input', () => {
      par1State.transDeg = parseInt(trSl.value, 10);
      if (trVal) trVal.textContent = `${par1State.transDeg}°`;
      drawParStage1();
    });

    document.getElementById('btn-par1-snap')?.addEventListener('click', () => {
      par1State.tiltDeg = 0;
      if (tiltSl) tiltSl.value = '0';
      if (tiltVal) tiltVal.textContent = '0° (磁吸平行!)';
      drawParStage1();
    });

    document.getElementById('btn-par1-skew')?.addEventListener('click', () => {
      par1State.tiltDeg = 14;
      if (tiltSl) tiltSl.value = '14';
      if (tiltVal) tiltVal.textContent = '14° (不平行反例!)';
      drawParStage1();
    });
  }

  // =========================================================================
  // PAR STAGE 2: 上海初一压轴——拐点模型（猪蹄型 / 铅笔头型 / 鹰嘴型）作平行线
  // =========================================================================
  const par2State = {
    model: 'pig', // 'pig' | 'pencil' | 'beak'
    showAux: true,
    px: 0.44,
    py: 0.5,
    draggingP: false,
    lastP: { x: 200, y: 165 }
  };

  function drawParStage2() {
    const canvas = document.getElementById('canvas-par2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const yTop = par2State.model === 'beak' ? 76 : 64;
    const yBot = par2State.model === 'beak' ? 186 : height - 62;

    // Parallel lines AB (top) and CD (bottom)
    drawSegment(ctx, { x: 26, y: yTop }, { x: width - 26, y: yTop }, colors.blue, 2.8);
    drawSegment(ctx, { x: 26, y: yBot }, { x: width - 26, y: yBot }, colors.blue, 2.8);

    const A = { x: width * 0.72, y: yTop };
    const C = { x: width * 0.68, y: yBot };
    const B = { x: width - 36, y: yTop };
    const D = { x: width - 36, y: yBot };
    const Aleft = { x: 36, y: yTop };
    const Cleft = { x: 36, y: yBot };

    let P;
    if (par2State.model === 'pig') {
      P = { x: width * Math.max(0.18, Math.min(0.56, par2State.px)), y: yTop + (yBot - yTop) * Math.max(0.22, Math.min(0.78, par2State.py)) };
    } else if (par2State.model === 'pencil') {
      P = { x: width * Math.max(0.54, Math.min(0.86, par2State.px + 0.34)), y: yTop + (yBot - yTop) * Math.max(0.22, Math.min(0.78, par2State.py)) };
    } else {
      // Beak: P lies BELOW bottom line CD!
      P = { x: width * Math.max(0.22, Math.min(0.58, par2State.px)), y: yBot + 82 };
    }
    par2State.lastP = P;

    const Aref = par2State.model === 'pencil' ? Aleft : A;
    const Cref = par2State.model === 'pencil' ? Cleft : C;
    const Atarget = par2State.model === 'pencil' ? { x: width * 0.36, y: yTop } : A;
    const Ctarget = par2State.model === 'pencil' ? { x: width * 0.4, y: yBot } : C;

    // Zigzag segments PA and PC
    drawSegment(ctx, Atarget, P, colors.coral, 2.8);
    drawSegment(ctx, Ctarget, P, colors.emerald, 2.8);

    // Auxiliary parallel line PQ through P
    const Qr = { x: width - 24, y: P.y };
    const Ql = { x: 24, y: P.y };
    if (par2State.showAux) {
      drawSegment(ctx, Ql, Qr, colors.amber, 2.4, [6, 4]);
      ctx.save();
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.fillStyle = colors.amber;
      ctx.fillText('过拐点作 PQ ∥ AB ∥ CD', 30, P.y - 10);
      ctx.restore();
    }

    const angBetween = (V, P1, P2) => {
      const a1 = Math.atan2(P1.y - V.y, P1.x - V.x);
      const a2 = Math.atan2(P2.y - V.y, P2.x - V.x);
      let diff = Math.abs(a2 - a1);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      return diff * RAD;
    };

    if (par2State.model === 'pig') {
      const angA = angBetween(Atarget, B, P);
      const angC = angBetween(Ctarget, D, P);
      const angP = angA + angC;
      drawInteriorAngleArc(ctx, Atarget, B, P, 26, colors.coral, `${angA.toFixed(0)}°`, { labelOffset: 18 });
      drawInteriorAngleArc(ctx, Ctarget, D, P, 26, colors.emerald, `${angC.toFixed(0)}°`, { labelOffset: 18 });
      if (par2State.showAux) {
        drawInteriorAngleArc(ctx, P, Qr, Atarget, 26, colors.coral, `${angA.toFixed(0)}°`, { labelOffset: 20 });
        drawInteriorAngleArc(ctx, P, Ctarget, Qr, 26, colors.emerald, `${angC.toFixed(0)}°`, { labelOffset: 20 });
      } else {
        drawInteriorAngleArc(ctx, P, Ctarget, Atarget, 26, colors.amber, `∠P=${angP.toFixed(0)}°`, { labelOffset: 22 });
      }

      renderInvariants('par2-invariants', [
        { label: '模型类型', val: '🐷 猪蹄型 (内凹)', highlight: false },
        { label: '∠A + ∠C', val: `${angA.toFixed(1)}° + ${angC.toFixed(1)}° = ${angP.toFixed(1)}°`, highlight: true },
        { label: '拐点角 ∠APC', val: `${angP.toFixed(1)}° (恒相等!)`, highlight: true },
        { label: '破题口诀', val: '逢拐点，作平行!', highlight: true }
      ]);

      setSnapBadge('par2-snap-badge', true, `🐷 猪蹄型不变量：无论怎么拖动拐点 P，过 P 作平行线把 ∠APC 拆成两个内错角，恒有 ∠APC = ∠A + ∠C = ${angP.toFixed(1)}°！`);
      const ins = document.getElementById('par2-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>🐷 猪蹄型（内凹拐点）通法：</strong>过拐点 <code>P</code> 作 <code>PQ ∥ AB</code>（则 <code>PQ ∥ CD</code>），立刻把 <code>∠APC</code> 一劈为二：上半内错角 <code>= ∠A</code>，下半内错角 <code>= ∠C</code> ⇒ <strong><code>∠APC = ∠A + ∠C</code></strong>！`;
      }
    } else if (par2State.model === 'pencil') {
      const angA = angBetween(Atarget, Aref, P);
      const angC = angBetween(Ctarget, Cref, P);
      const angP = 360 - angA - angC;
      drawInteriorAngleArc(ctx, Atarget, Aref, P, 26, colors.coral, `${angA.toFixed(0)}°`, { labelOffset: 20 });
      drawInteriorAngleArc(ctx, Ctarget, Cref, P, 26, colors.emerald, `${angC.toFixed(0)}°`, { labelOffset: 20 });
      if (par2State.showAux) {
        drawInteriorAngleArc(ctx, P, Atarget, Ql, 26, colors.coral, `${(180 - angA).toFixed(0)}°`, { labelOffset: 22 });
        drawInteriorAngleArc(ctx, P, Ql, Ctarget, 26, colors.emerald, `${(180 - angC).toFixed(0)}°`, { labelOffset: 22 });
      }

      renderInvariants('par2-invariants', [
        { label: '模型类型', val: '✏️ 铅笔头型 (外凸)', highlight: false },
        { label: '∠A / ∠C', val: `${angA.toFixed(0)}° / ${angC.toFixed(0)}°`, highlight: false },
        { label: '∠P (两同旁内角和)', val: `${angP.toFixed(0)}°`, highlight: true },
        { label: '∠A + ∠P + ∠C', val: '360° (恒不变!)', highlight: true }
      ]);

      setSnapBadge('par2-snap-badge', true, `✏️ 铅笔头型不变量：过 P 作平行线造出上下两组 U 字同旁内角 ⇒ ∠A + ∠P + ∠C 恒等于 180° + 180° = 360°！`);
      const ins = document.getElementById('par2-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>✏️ 铅笔头型（外凸拐点）通法：</strong>过拐点 <code>P</code> 向左作 <code>PQ ∥ AB</code>，上面一组同旁内角和 <code>180°</code>，下面一组同旁内角和 <code>180°</code> ⇒ <strong><code>∠A + ∠P + ∠C = 360°</code></strong>！`;
      }
    } else {
      const angA = angBetween(Atarget, B, P);
      const angC = angBetween(Ctarget, D, P);
      const angP = Math.abs(angC - angA);
      drawInteriorAngleArc(ctx, Atarget, B, P, 26, colors.coral, `∠A=${angA.toFixed(0)}°`, { labelOffset: 24 });
      drawInteriorAngleArc(ctx, Ctarget, D, P, 26, colors.emerald, `∠C=${angC.toFixed(0)}°`, { labelOffset: 24 });
      drawInteriorAngleArc(ctx, P, Ctarget, Atarget, 30, colors.amber, `∠P=${angP.toFixed(0)}°`, { labelOffset: 24 });

      renderInvariants('par2-invariants', [
        { label: '模型类型', val: '🦅 鹰嘴型 (外部拐点)', highlight: false },
        { label: '∠C vs ∠A', val: `${angC.toFixed(1)}° vs ${angA.toFixed(1)}°`, highlight: false },
        { label: '外部角 ∠P', val: `${angP.toFixed(1)}° (= |∠C−∠A|!)`, highlight: true },
        { label: '破题口诀', val: '外拐作平行，两角相减!', highlight: true }
      ]);

      setSnapBadge('par2-snap-badge', true, `🦅 鹰嘴型不变量：拐点 P 跑到两平行线外面时，过 P 作平行线把两个内错角作差 ⇒ ∠P = |∠C − ∠A| = ${angP.toFixed(1)}°！`);
      const ins = document.getElementById('par2-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>🦅 鹰嘴型（外部拐点）通法：</strong>依然坚持唯一口诀<strong>“逢拐点作平行线”</strong>！过 <code>P</code> 作 <code>PQ ∥ AB</code>，内错角 <code>∠QPC = ∠C</code>、<code>∠QPA = ∠A</code>，两角一减立得 <strong><code>∠APC = ∠C − ∠A</code></strong>！`;
      }
    }

    drawPoint(ctx, Atarget.x, Atarget.y, 'A', colors.blue, { radius: 4.5, ox: 0, oy: -14 });
    drawPoint(ctx, Ctarget.x, Ctarget.y, 'C', colors.blue, { radius: 4.5, ox: 0, oy: 16 });
    drawPoint(ctx, P.x, P.y, 'P (拖我)', colors.amber, { radius: 6.5, draggable: true, ox: -26, oy: 0 });
  }

  function initParStage2() {
    document.querySelectorAll('.par2-model-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        par2State.model = btn.getAttribute('data-pmodel');
        document.querySelectorAll('.par2-model-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markParMilestone(`par2_${par2State.model}`);
        drawParStage2();
      });
    });

    document.getElementById('btn-par2-aux')?.addEventListener('click', (e) => {
      par2State.showAux = !par2State.showAux;
      e.target.classList.toggle('is-active', par2State.showAux);
      e.target.textContent = par2State.showAux ? '👁️ 隐藏拐点辅助平行线' : '✨ 过拐点 P 作辅助平行线';
      drawParStage2();
    });

    const canvas = document.getElementById('canvas-par2');
    if (canvas) {
      canvas.style.touchAction = 'none';
      const onDown = (e) => {
        const pos = getPointerPos(canvas, e);
        if (dist(pos, par2State.lastP) < 34) {
          par2State.draggingP = true;
          e.preventDefault();
        }
      };
      const onMove = (e) => {
        if (!par2State.draggingP) return;
        e.preventDefault();
        const pos = getPointerPos(canvas, e);
        const rect = canvas.getBoundingClientRect();
        const w = rect.width || 360;
        const h = 330;
        par2State.px = Math.max(0.16, Math.min(0.6, pos.x / w));
        par2State.py = Math.max(0.2, Math.min(0.8, (pos.y - 64) / (h - 126)));
        drawParStage2();
      };
      const onUp = () => {
        par2State.draggingP = false;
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
  // PAR STAGE 3: 命题、互逆命题与反例打假实验室（沪教 16.3）
  // =========================================================================
  const par3Cases = [
    {
      id: 'vert',
      orig: '如果两个角是对顶角，那么这两个角相等。',
      origTrue: true,
      conv: '如果两个角相等，那么这两个角是对顶角。',
      convTrue: false,
      counterText: '反例：如图两个分离的 50° 角（或同位角），度数相等，但根本不是对顶角！',
      draw: (ctx, w, h, colors) => {
        // Two separate 50-deg angles
        const drawAng = (vx, vy, lbl) => {
          const V = { x: vx, y: vy };
          const P1 = { x: vx + 72, y: vy };
          const P2 = { x: vx + 72 * Math.cos(50 * DEG), y: vy - 72 * Math.sin(50 * DEG) };
          drawSegment(ctx, V, P1, colors.blue, 2.6);
          drawSegment(ctx, V, P2, colors.blue, 2.6);
          drawInteriorAngleArc(ctx, V, P1, P2, 26, colors.coral, lbl, { labelOffset: 22 });
        };
        drawAng(w * 0.16, h * 0.72, '50°');
        drawAng(w * 0.58, h * 0.72, '50°');
        ctx.save();
        ctx.font = '700 13px system-ui, sans-serif';
        ctx.fillStyle = colors.error;
        ctx.textAlign = 'center';
        ctx.fillText('❌ 度数都是 50°，但不是对顶角！（逆命题为假）', w * 0.5, 40);
        ctx.restore();
      }
    },
    {
      id: 'area',
      orig: '如果两个三角形全等，那么它们的面积相等。',
      origTrue: true,
      conv: '如果两个三角形面积相等，那么它们全等。',
      convTrue: false,
      counterText: '反例：同底（底=6）等高（高=4）的直角△与钝角△，面积都是 12，但形状完全不同！',
      draw: (ctx, w, h, colors) => {
        const yB = h - 54, yT = 82;
        drawSegment(ctx, { x: 24, y: yT }, { x: w - 24, y: yT }, colors.border, 1.5, [5, 4]);
        drawSegment(ctx, { x: 24, y: yB }, { x: w - 24, y: yB }, colors.border, 1.5, [5, 4]);
        const T1 = [{ x: w * 0.14, y: yB }, { x: w * 0.42, y: yB }, { x: w * 0.28, y: yT }];
        const T2 = [{ x: w * 0.56, y: yB }, { x: w * 0.84, y: yB }, { x: w * 0.92, y: yT }];
        drawPolygonFill(ctx, T1, colors.blue, 0.2);
        drawPolygonStroke(ctx, T1, colors.blue, 2.6);
        drawPolygonFill(ctx, T2, colors.coral, 0.2);
        drawPolygonStroke(ctx, T2, colors.coral, 2.6);
        ctx.save();
        ctx.font = '700 13px system-ui, sans-serif';
        ctx.fillStyle = colors.error;
        ctx.textAlign = 'center';
        ctx.fillText('❌ 底=6、高=4，面积都是 12，但形状根本不全等！', w * 0.5, 40);
        ctx.restore();
      }
    },
    {
      id: 'para_rev',
      orig: '两直线平行，同位角相等。',
      origTrue: true,
      conv: '同位角相等，两直线平行。',
      convTrue: true,
      counterText: '✅ 互逆皆真！原命题是“平行线的性质”，逆命题是“平行线的判定”！',
      draw: (ctx, w, h, colors) => {
        drawSegment(ctx, { x: 36, y: h * 0.36 }, { x: w - 36, y: h * 0.36 }, colors.emerald, 2.8);
        drawSegment(ctx, { x: 36, y: h * 0.7 }, { x: w - 36, y: h * 0.7 }, colors.emerald, 2.8);
        drawSegment(ctx, { x: w * 0.36, y: h - 24 }, { x: w * 0.64, y: 24 }, colors.fg, 2.4);
        ctx.save();
        ctx.font = '700 13px system-ui, sans-serif';
        ctx.fillStyle = colors.emerald;
        ctx.textAlign = 'center';
        ctx.fillText('✅ 原命题（性质）与逆命题（判定）双双为真！', w * 0.5, 40);
        ctx.restore();
      }
    }
  ];

  const par3State = { idx: 0 };

  function drawParStage3() {
    const canvas = document.getElementById('canvas-par3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 250);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const c = par3Cases[par3State.idx];
    c.draw(ctx, width, height, colors);

    renderInvariants('par3-invariants', [
      { label: '原命题真假', val: c.origTrue ? '真命题 ✅' : '假命题 ❌', highlight: true },
      { label: '逆命题真假', val: c.convTrue ? '真命题 ✅' : '假命题 ❌ (有反例!)', highlight: !c.convTrue },
      { label: '证假只需', val: '举出 1 个反例即可!', highlight: false }
    ]);

    setSnapBadge('par3-snap-badge', c.convTrue, c.counterText);
    const ins = document.getElementById('par3-insight-box');
    if (ins) {
      ins.innerHTML =
        `<strong>⚖️ 互逆命题对比：</strong><br>` +
        `• <strong>原命题（${c.origTrue ? '真 ✅' : '假 ❌'}）</strong>：${c.orig}<br>` +
        `• <strong>逆命题（${c.convTrue ? '真 ✅' : '假 ❌'}）</strong>：${c.conv}<br>` +
        `💡 <strong>铁律</strong>：原命题为真，逆命题<strong>不一定</strong>为真！推翻假命题只需举 1 个反例（满足题设但结论不成立）！`;
    }
  }

  function initParStage3() {
    document.querySelectorAll('.par3-case-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        par3State.idx = parseInt(btn.getAttribute('data-pcase'), 10);
        document.querySelectorAll('.par3-case-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markParMilestone(`par3_${par3State.idx}`);
        drawParStage3();
      });
    });
  }

  // =========================================================================
  // PAR STAGE 4: 相交线与平行线破题诊所（5道七下高频母题）
  // =========================================================================
  const parClinicProblems = [
    {
      title: '母题 1 · 猪蹄型拐点求角（七下期中必考）',
      tag: '拐点模型 · 作平行线',
      prompt: '已知 AB ∥ CD，点 P 在两平行线之间（内凹猪蹄型），若 ∠PAB = 35°，∠PCD = 48°，则 ∠APC 的度数是（  ）',
      hint1: '📌 条件高亮：AB ∥ CD，点 P 是两平行线之间的内凹拐点！',
      hint2: '🧠 联想口诀：“逢拐点，作平行线！”过 P 作 PQ ∥ AB，将 ∠APC 拆为两个内错角！',
      hint3: '✏️ 破题算式：∠APC = ∠PAB + ∠PCD = 35° + 48° = 83°！',
      options: ['13°', '83°', '97°', '277°'],
      correct: 1,
      explain: '✅ 秒杀！猪蹄型过拐点作平行线，两个内错角直接相加：35° + 48° = 83°！',
      draw: (ctx, w, h, colors, lvl) => {
        drawSegment(ctx, { x: 24, y: 46 }, { x: w - 24, y: 46 }, colors.blue, 2.4);
        drawSegment(ctx, { x: 24, y: h - 46 }, { x: w - 24, y: h - 46 }, colors.blue, 2.4);
        const A = { x: w * 0.72, y: 46 }, C = { x: w * 0.68, y: h - 46 }, P = { x: w * 0.34, y: h * 0.52 };
        drawSegment(ctx, A, P, colors.coral, 2.6);
        drawSegment(ctx, C, P, colors.emerald, 2.6);
        if (lvl >= 2) drawSegment(ctx, { x: 24, y: P.y }, { x: w - 24, y: P.y }, colors.amber, 2.2, [5, 3]);
        drawPoint(ctx, P.x, P.y, 'P', colors.amber, { radius: 4.5, ox: -14, oy: 0 });
      }
    },
    {
      title: '母题 2 · 铅笔头型外凸拐点（360° 不变量）',
      tag: '铅笔头 · 同旁内角',
      prompt: '已知 AB ∥ CD，点 P 构成外凸铅笔头型，若 ∠A = 125°，∠C = 140°，则 ∠APC = （  ）',
      hint1: '📌 条件高亮：外凸铅笔头模型，三个内角都在同侧！',
      hint2: '🧠 联想口诀：过拐点作平行线分成两组同旁内角 ⇒ ∠A + ∠P + ∠C = 360°！',
      hint3: '✏️ 破题算式：∠APC = 360° − 125° − 140° = 95°！',
      options: ['85°', '95°', '105°', '115°'],
      correct: 1,
      explain: '✅ 稳准狠！铅笔头型三内角和恒为 360°，故 360° − 265° = 95°！',
      draw: (ctx, w, h, colors, lvl) => {
        drawSegment(ctx, { x: 24, y: 46 }, { x: w - 24, y: 46 }, colors.blue, 2.4);
        drawSegment(ctx, { x: 24, y: h - 46 }, { x: w - 24, y: h - 46 }, colors.blue, 2.4);
        const A = { x: w * 0.35, y: 46 }, C = { x: w * 0.38, y: h - 46 }, P = { x: w * 0.72, y: h * 0.5 };
        drawSegment(ctx, A, P, colors.coral, 2.6);
        drawSegment(ctx, C, P, colors.emerald, 2.6);
        if (lvl >= 2) drawSegment(ctx, { x: 24, y: P.y }, { x: w - 24, y: P.y }, colors.amber, 2.2, [5, 3]);
        drawPoint(ctx, P.x, P.y, 'P', colors.amber, { radius: 4.5, ox: 14, oy: 0 });
      }
    },
    {
      title: '母题 3 · 判定 vs 性质书写防混淆',
      tag: '演绎逻辑 · 因果',
      prompt: '推理填空：“∵ ∠1 = ∠2，∴ AB ∥ CD”，这一步括号里应填写的依据是（  ）',
      hint1: '📌 条件高亮：已知的是“角相等（∠1 = ∠2）”，推出的是“直线平行（AB ∥ CD）”！',
      hint2: '🧠 联想口诀：“由角定线是判定，由线定角是性质”！',
      hint3: '✏️ 破题结论：角在前、线在后 ⇒ “内错角（或同位角）相等，两直线平行”！',
      options: [
        '两直线平行，内错角相等',
        '内错角相等，两直线平行',
        '对顶角相等',
        '等量代换'
      ],
      correct: 1,
      explain: '✅ 逻辑严密！“由角推线”必须写“……相等，两直线平行”（判定定理），不能倒过来写性质！',
      draw: (ctx, w, h, colors, lvl) => {
        drawSegment(ctx, { x: 30, y: 58 }, { x: w - 30, y: 58 }, colors.blue, 2.4);
        drawSegment(ctx, { x: 30, y: h - 58 }, { x: w - 30, y: h - 58 }, colors.blue, 2.4);
        drawSegment(ctx, { x: w * 0.35, y: h - 22 }, { x: w * 0.65, y: 22 }, colors.fg, 2.2);
        ctx.save();
        ctx.font = '700 13px system-ui, sans-serif';
        ctx.fillStyle = colors.emerald;
        ctx.textAlign = 'center';
        ctx.fillText(lvl >= 2 ? '角相等 ⇒ 线平行（判定！）' : '∠1 = ∠2 ⇒ AB ∥ CD', w * 0.5, 24);
        ctx.restore();
      }
    },
    {
      title: '母题 4 · 假命题反例识别（16.3 必考）',
      tag: '命题与反例',
      prompt: '下列命题中，属于真命题的是（  ）',
      hint1: '📌 条件高亮：用“举反例”逐一排除假命题！',
      hint2: '🧠 联想反例：① 同位角不一定相等（须平行）；② 相等角不一定是对顶角；③ 互补两角不一定有公共边！',
      hint3: '✏️ 破题结论：只有“在同一平面内，垂直于同一直线的两条直线互相平行”恒为真！',
      options: [
        '同位角相等',
        '相等的角是对顶角',
        '在同一平面内，垂直于同一条直线的两条直线平行',
        '若 a² = b²，则 a = b'
      ],
      correct: 2,
      explain: '✅ 完美避坑！A 缺“两直线平行”前提，B/D 都有反例，只有 C 严格正确（注意前提“在同一平面内”）！',
      draw: (ctx, w, h, colors) => {
        drawSegment(ctx, { x: 30, y: h - 48 }, { x: w - 30, y: h - 48 }, colors.fg, 2.4);
        drawSegment(ctx, { x: w * 0.35, y: 34 }, { x: w * 0.35, y: h - 48 }, colors.emerald, 2.6);
        drawSegment(ctx, { x: w * 0.65, y: 34 }, { x: w * 0.65, y: h - 48 }, colors.emerald, 2.6);
      }
    },
    {
      title: '母题 5 · 垂线段最短与点到直线距离',
      tag: '垂线性质 · 易错',
      prompt: '在 Rt△ABC 中，∠C = 90°，AC = 6，BC = 8，AB = 10，则点 C 到直线 AB 的距离是（  ）',
      hint1: '📌 条件高亮：“点到直线的距离”是垂线段 CD 的长度（不是 AC 也不是 BC）！',
      hint2: '🧠 联想等面积法：Rt△ABC 面积 = ½ × AC × BC = ½ × AB × CD！',
      hint3: '✏️ 破题算式：CD = (6 × 8) / 10 = 4.8！',
      options: ['6', '8', '4.8', '5'],
      correct: 2,
      explain: '✅ 等面积法秒杀斜边高：6 × 8 ÷ 10 = 4.8！',
      draw: (ctx, w, h, colors, lvl) => {
        const A = { x: 36, y: h - 40 }, B = { x: w - 36, y: h - 40 }, C = { x: w * 0.36, y: 48 };
        drawPolygonFill(ctx, [A, B, C], colors.blue, 0.14);
        drawPolygonStroke(ctx, [A, B, C], colors.fg, 2.4);
        if (lvl >= 1) drawSegment(ctx, C, { x: C.x, y: A.y }, colors.coral, 2.6, [4, 3]);
        drawPoint(ctx, C.x, C.y, 'C', colors.coral, { radius: 4.5, ox: 0, oy: -14 });
      }
    }
  ];

  const parClinicState = {
    idx: 0,
    hintLevel: parClinicProblems.map(() => 0),
    answers: parClinicProblems.map(() => null)
  };

  function renderParClinic() {
    const pillsEl = document.getElementById('par-clinic-pills');
    const mount = document.getElementById('par-clinic-mount');
    const scoreEl = document.getElementById('par-clinic-score');
    if (!pillsEl || !mount) return;

    const solvedCount = parClinicState.answers.filter((a, i) => a === parClinicProblems[i].correct).length;
    if (scoreEl) scoreEl.textContent = `已通关 ${solvedCount} / ${parClinicProblems.length}`;

    pillsEl.innerHTML = parClinicProblems
      .map((p, i) => {
        const done = parClinicState.answers[i] === p.correct;
        const active = i === parClinicState.idx;
        return `<button type="button" class="clinic-pill-btn ${active ? 'is-active' : ''}" data-par-q="${i}">${done ? '✅ ' : ''}母题 ${i + 1}</button>`;
      })
      .join('');

    pillsEl.querySelectorAll('[data-par-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        parClinicState.idx = parseInt(btn.getAttribute('data-par-q'), 10);
        renderParClinic();
      });
    });

    const idx = parClinicState.idx;
    const prob = parClinicProblems[idx];
    const hLvl = parClinicState.hintLevel[idx];
    const picked = parClinicState.answers[idx];
    const isCorrect = picked === prob.correct;

    mount.innerHTML = `
      <div class="clinic-card">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="tag-pill">${prob.tag}</span>
            <h3 class="text-sm font-bold mt-1">${prob.title}</h3>
          </div>
          <div class="scaffold-bar" style="margin-bottom:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-phlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-phlvl="2">② 联想模型</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-phlvl="3">③ 破题结论</button>
          </div>
        </div>
        <div class="lab-layout">
          <div class="canvas-frame"><canvas id="canvas-par-clinic" aria-label="相交线与平行线诊所示意图"></canvas></div>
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
                  return `<button type="button" class="${cls}" data-popt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${opt}</button>`;
                })
                .join('')}
            </div>
            ${picked !== null ? `<div class="callout-box ${isCorrect ? 'is-success' : 'is-danger'}">${isCorrect ? prob.explain : '❌ 再检查一下平行线前提与拐点公式！'}</div>` : ''}
            <div class="flex justify-between items-center pt-1">
              <button type="button" id="btn-par-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
              <button type="button" id="btn-par-clinic-next" class="primary-next-btn" ${idx === parClinicProblems.length - 1 ? 'disabled' : ''}>下一题 →</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const c = document.getElementById('canvas-par-clinic');
    if (c) {
      const { ctx, width, height } = setupHiDPICanvas(c, 210);
      const colors = getThemeColors();
      ctx.clearRect(0, 0, width, height);
      prob.draw(ctx, width, height, colors, hLvl);
    }

    mount.querySelectorAll('[data-phlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-phlvl'), 10);
        parClinicState.hintLevel[idx] = parClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderParClinic();
      });
    });
    mount.querySelectorAll('[data-popt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-popt'), 10);
        parClinicState.answers[idx] = oi;
        if (oi === prob.correct) markParMilestone(`par_q_${idx}`);
        renderParClinic();
      });
    });
    document.getElementById('btn-par-clinic-prev')?.addEventListener('click', () => {
      if (parClinicState.idx > 0) {
        parClinicState.idx--;
        renderParClinic();
      }
    });
    document.getElementById('btn-par-clinic-next')?.addEventListener('click', () => {
      if (parClinicState.idx < parClinicProblems.length - 1) {
        parClinicState.idx++;
        renderParClinic();
      }
    });
  }

  function initParProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('par1-proof-scaffold', {
      level1: '已知直线 l₁、l₂ 被截线 l₃ 所截，同旁内角 ∠4 + ∠5 = 180°，求证 l₁ ∥ l₂。',
      level2: '利用邻补角把 ∠4 + ∠5 = 180° 转化为同位角 ∠1 = ∠5！',
      level3: '由平角知 ∠1 + ∠4 = 180°，结合同角补角相等秒得 ∠1 = ∠5！',
      steps: [
        { prefix: '∵ ∠1 与 ∠4 互为邻补角，∴ ∠1 + ∠4 =', choices: ['90°', '180°', '360°'], correct: 1, suffix: '；', feedback: '邻补角之和为 180°！' },
        { prefix: '又 ∵ 已知 ∠4 + ∠5 = 180°，由同角的补角相等得 ∠1 =', choices: ['∠5', '∠4', '90°'], correct: 0, suffix: '；', feedback: '六上补角性质立功！' },
        { prefix: '∴ l₁ ∥ l₂，判定依据是', choices: ['两直线平行，同位角相等', '同位角相等，两直线平行', '对顶角相等'], correct: 1, suffix: '。', feedback: '由角定线用判定！' }
      ]
    });

    window.mountGeometryProofScaffold('par2-proof-scaffold', {
      level1: '已知 AB ∥ CD，点 P 为内凹猪蹄型拐点，求证 ∠APC = ∠A + ∠C。',
      level2: '核心口诀：“逢拐点，作平行线！”过 P 作射线 PQ ∥ AB。',
      level3: '由平行公理推论得 PQ ∥ CD，再用两次内错角相等把 ∠APC 拆成两半！',
      onLevelChange: (lvl) => {
        if (lvl >= 3) {
          par2State.model = 'pig';
          par2State.showAux = true;
          drawParStage2();
        }
      },
      steps: [
        { prefix: '过拐点 P 作 PQ ∥ AB；∵ AB ∥ CD，∴ PQ', choices: ['⊥ CD', '∥ CD', '交 CD'], correct: 1, suffix: '（平行公理推论）；', feedback: '平行于同一直线的两直线平行！' },
        { prefix: '由两直线平行，内错角相等得 ∠APQ = ∠A 且 ∠CPQ =', choices: ['∠C', '180°−∠C', '90°'], correct: 0, suffix: '；', feedback: '上下两个 Z 字内错角！' },
        { prefix: '∴ ∠APC = ∠APQ + ∠CPQ =', choices: ['∠A − ∠C', '∠A + ∠C', '180°'], correct: 1, suffix: '。', feedback: '猪蹄型严谨证毕！' }
      ]
    });

    window.mountGeometryProofScaffold('par3-proof-scaffold', {
      level1: '写出命题“对顶角相等”的逆命题，并判断其真假。',
      level2: '互逆命题只需把“题设（如果…）”和“结论（那么…）”对调！',
      level3: '逆命题为“相等的角是对顶角”——只要画两个不共顶点的 50° 角就是铁证反例！',
      steps: [
        { prefix: '把题设与结论互换，得到逆命题为：“如果两个角相等，那么它们是', choices: ['邻补角', '对顶角', '同位角'], correct: 1, suffix: '”；', feedback: '标准互逆改写！' },
        { prefix: '该逆命题是', choices: ['真命题', '假命题'], correct: 1, suffix: '（反例：两个分离的 50° 角）。', feedback: '举一个反例即可一票否决！' }
      ]
    });
  }

  function initParNavigation() {
    function switchParStage(id) {
      document.querySelectorAll('.par-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-par-stage') === id);
      });
      document.querySelectorAll('.par-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'par-stage-1') {
        markParMilestone('par_s1');
        requestAnimationFrame(drawParStage1);
      } else if (id === 'par-stage-2') {
        markParMilestone('par_s2');
        requestAnimationFrame(drawParStage2);
      } else if (id === 'par-stage-3') {
        markParMilestone('par_s3');
        requestAnimationFrame(drawParStage3);
      } else if (id === 'par-stage-4') {
        markParMilestone('par_s4');
        requestAnimationFrame(renderParClinic);
      }
    }

    document.querySelectorAll('.par-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchParStage(t.getAttribute('data-par-stage')));
    });
    document.querySelectorAll('[data-goto-par-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchParStage(btn.getAttribute('data-goto-par-stage'));
        document.getElementById('par-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawParAll() {
    updateParProgress();
    drawParStage1();
    drawParStage2();
    drawParStage3();
    renderParClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initParNavigation();
    initParStage1();
    initParStage2();
    initParStage3();
    renderParClinic();
    initParProofScaffolds();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawParAll));
      ['canvas-par1', 'canvas-par2', 'canvas-par3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawParAll);
    }
    window.addEventListener('themechange', redrawParAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawParAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
