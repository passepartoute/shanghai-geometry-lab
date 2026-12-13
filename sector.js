/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题十三：六年级下册 第6章《圆与扇形》& 第8章《圆柱与圆锥》
 * 涵盖：弧长与扇形面积(S=½lr曲边三角形直觉) · 阴影面积割补法与容斥法(橄榄叶) · 圆锥0%–100%卷折动画(2πr=nπl/180)与3-4-5勾股轴截面 · 5道高频母题诊所
 */
(function () {
  'use strict';

  const DEG = Math.PI / 180;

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
  // Progress Tracking (Topic 13: 圆扇形与圆柱圆锥)
  // =========================================================================
  const secMilestones = new Set(['sec_s1']);
  const SEC_TOTAL = 9;

  function markSecMilestone(key) {
    secMilestones.add(key);
    updateSecProgress();
  }

  function updateSecProgress() {
    if (document.documentElement.getAttribute('data-active-topic') !== 'sec') return;
    const count = secMilestones.size;
    const pct = Math.min(100, Math.round((count / SEC_TOTAL) * 100));
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${SEC_TOTAL} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // SEC STAGE 1: 弧长与扇形面积 (S = nπr²/360 = ½lr 曲边三角形直觉)
  // =========================================================================
  const sec1State = {
    angleN: 120, // 30..330 deg
    radius: 4, // 2..6
    showSlices: false
  };

  function drawSecStage1() {
    const canvas = document.getElementById('canvas-sec1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 320);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    let n = sec1State.angleN;
    let snapped = false;
    for (const sp of [60, 90, 120, 180, 216, 270]) {
      if (Math.abs(n - sp) <= 4) {
        n = sp;
        snapped = true;
      }
    }
    const r = sec1State.radius;
    const frac = n / 360;
    const arcLenPi = (n * r) / 180; // coefficient of pi
    const areaPi = (n * r * r) / 360; // coefficient of pi

    const cx = width * 0.5;
    const cy = height * 0.52;
    const Rpx = Math.min(width * 0.34, height * 0.38) * (0.55 + (r - 2) * 0.11);

    // Full circle dashed reference
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, Rpx, 0, Math.PI * 2);
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.stroke();

    // Sector fill
    const startA = -Math.PI / 2;
    const endA = startA + n * DEG;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, Rpx, startA, endA);
    ctx.closePath();
    ctx.fillStyle = colors.blue;
    ctx.globalAlpha = 0.22;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.blue;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Highlight arc length l in coral
    ctx.beginPath();
    ctx.arc(cx, cy, Rpx, startA, endA);
    ctx.strokeStyle = colors.coral;
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Optional "curved triangle" slices to explain S = ½ l r
    if (sec1State.showSlices) {
      const slices = 10;
      ctx.strokeStyle = colors.amber;
      ctx.lineWidth = 1.2;
      for (let i = 1; i < slices; i++) {
        const a = startA + (n * DEG * i) / slices;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Rpx * Math.cos(a), cy + Rpx * Math.sin(a));
        ctx.stroke();
      }
    }

    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillStyle = colors.fg;
    ctx.textAlign = 'center';
    ctx.fillText(`n = ${n}°（占整圆 ${(frac * 100).toFixed(1)}%）`, cx, 24);
    ctx.fillStyle = colors.coral;
    ctx.fillText(`弧长 l = ${arcLenPi.toFixed(2)}π ≈ ${(arcLenPi * Math.PI).toFixed(2)}`, cx, height - 16);
    ctx.restore();

    renderInvariants('sec1-invariants', [
      { label: '占比 n / 360', val: `${n}/360 (${(frac * 100).toFixed(1)}%)`, highlight: snapped },
      { label: '弧长 l = nπr/180', val: `${arcLenPi.toFixed(2)}π`, highlight: true },
      { label: '面积 S = nπr²/360', val: `${areaPi.toFixed(2)}π`, highlight: true },
      { label: '曲边△验证 ½lr', val: `${(0.5 * arcLenPi * r).toFixed(2)}π ✅`, highlight: true }
    ]);

    setSnapBadge(
      'sec1-snap-badge',
      snapped,
      snapped
        ? `🧲 磁吸特殊角 n = ${n}°！把扇形当“曲边三角形”（底 = 弧长 l，高 = 半径 r），立刻秒记 S = ½lr = ${areaPi.toFixed(2)}π！`
        : `⭕ 调节圆心角 n 与半径 r：扇形面积公式 S = ½lr 与三角形面积 ½×底×高 长得一模一样！`
    );

    const ins = document.getElementById('sec1-insight-box');
    if (ins) {
      ins.innerHTML =
        `<strong>🍕 扇形两大公式秒记（六下 6.1–6.2）：</strong><br>` +
        `① <strong>比例直觉</strong>：占整圆几分之几（<code>n/360</code>），弧长和面积就乘几分之几；<br>` +
        `② <strong>曲边三角形直觉</strong>：点开“切片视角”把扇形切成无数细尖三角形，底之和是 <code>l</code>、高是 <code>r</code> ⇒ <strong><code>S = ½lr</code></strong>！`;
    }
  }

  function initSecStage1() {
    const nSl = document.getElementById('sec1-n');
    const nVal = document.getElementById('sec1-n-val');
    const rSl = document.getElementById('sec1-r');
    const rVal = document.getElementById('sec1-r-val');

    nSl?.addEventListener('input', () => {
      sec1State.angleN = parseInt(nSl.value, 10);
      if (nVal) nVal.textContent = `${sec1State.angleN}°`;
      drawSecStage1();
    });
    rSl?.addEventListener('input', () => {
      sec1State.radius = parseFloat(rSl.value);
      if (rVal) rVal.textContent = `r = ${sec1State.radius.toFixed(1)}`;
      drawSecStage1();
    });
    document.querySelectorAll('[data-sec1-n]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sec1State.angleN = parseInt(btn.getAttribute('data-sec1-n'), 10);
        if (nSl) nSl.value = String(sec1State.angleN);
        if (nVal) nVal.textContent = `${sec1State.angleN}°`;
        drawSecStage1();
      });
    });
    document.getElementById('btn-sec1-slices')?.addEventListener('click', (e) => {
      sec1State.showSlices = !sec1State.showSlices;
      e.target.classList.toggle('is-active', sec1State.showSlices);
      e.target.textContent = sec1State.showSlices ? '👁️ 隐藏曲边△切片' : '🍕 点亮“曲边三角形”切片视角';
      markSecMilestone('sec1_slices');
      drawSecStage1();
    });
  }

  // =========================================================================
  // SEC STAGE 2: 阴影面积两大神技（0%–100% 割补法平移拼图 & 容斥法“橄榄叶”）
  // =========================================================================
  const sec2State = {
    mode: 'cut', // 'cut' | 'leaf'
    pct: 100
  };

  function drawSecStage2() {
    const canvas = document.getElementById('canvas-sec2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 320);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const t = sec2State.pct / 100;
    const side = Math.min(width * 0.44, height * 0.66);
    const x0 = (width - side) / 2;
    const y0 = (height - side) / 2 + 8;

    if (sec2State.mode === 'cut') {
      // Square a=4 with semicircle on top & diagonal: cut top bow segment and rotate 180° into bottom empty bow -> exact triangle ½ a² = 8!
      ctx.save();
      ctx.strokeStyle = colors.fg;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(x0, y0, side, side);

      // Left-bottom shaded right triangle part (minus bow) -> draw full triangle when t=1!
      const cx = x0 + side / 2;
      const cy = y0 + side / 2;

      // Static part: triangle ABC minus upper-left bow -> simpler super clean cut-paste:
      // Quarter circle at bottom-left (x0, y0+side) radius=side, diagonal from (x0, y0) to (x0+side, y0+side):
      // Even cleaner & most famous Grade 6 Shanghai problem:
      // Square side=4, quarter circle centered at bottom-left, shaded = (bow above diagonal) + (bottom-right half)?
      // Classic semi-circle + diagonal cut-paste: square side=4, diameter on left edge, bow moves to right side -> total shaded = exact half square = 8!
      const rHalf = side / 2;
      // Draw stationary shaded trapezoid/triangle core
      ctx.fillStyle = colors.blue;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + side, y0);
      ctx.lineTo(x0, y0 + side);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Moving bow piece: slides from top-left arch (subtracted at t=0, added at t=1)
      // At t=0: bow sits outside on right edge; at t=1: bow translates left by side into matching hollow on left edge!
      const shiftX = lerp(side, 0, t);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x0 + shiftX, cy, rHalf, -Math.PI / 2, Math.PI / 2);
      ctx.closePath();
      ctx.fillStyle = colors.emerald;
      ctx.globalAlpha = 0.36;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors.emerald;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Hollow outline on left edge showing exact matching socket
      ctx.beginPath();
      ctx.arc(x0, cy, rHalf, -Math.PI / 2, Math.PI / 2);
      ctx.strokeStyle = colors.amber;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.restore();

      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillStyle = colors.fg;
      ctx.textAlign = 'center';
      ctx.fillText(t > 0.94 ? '✅ 割补无缝填满！阴影面积 = 整块直角△ = ½×4×4 = 8！' : '✂️ 拖动滑块把右侧半圆割下，平移填进左侧半圆缺口！', width * 0.5, 24);
      ctx.restore();

      renderInvariants('sec2-invariants', [
        { label: '正方形边长 a', val: '4', highlight: false },
        { label: '割补平移进度', val: `${sec2State.pct}%`, highlight: t > 0.94 },
        { label: '圆周率 π 抵消!', val: '+½πr² − ½πr² = 0', highlight: true },
        { label: '阴影精准面积', val: '8 (完全不含 π!)', highlight: true }
      ]);

      setSnapBadge('sec2-snap-badge', t > 0.94, '✂️ 割补法精髓：遇到同半径的凸出弓形和凹进缺口，直接切下平移/旋转填补，弯边瞬间变直边，连 π 都不用算！');
      const ins = document.getElementById('sec2-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>🧩 割补法口诀（六下阴影面积必杀）：</strong>先别急着硬算带 <code>π</code> 的怪图形！找找有没有<strong>半径相同的一凸一凹</strong>，平移或旋转把凸出来的补进凹进去的，瞬间变成规整三角形或矩形！`;
      }
    } else {
      // Inclusion-Exclusion: Classic "Olive Leaf" inside square a = 4!
      // Two quarter circles centered at (x0, y0+side) and (x0+side, y0) slide together as t goes 0->1
      const spread = (1 - t) * 42;
      ctx.save();
      ctx.strokeStyle = colors.fg;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(x0, y0, side, side);

      // Quarter circle 1 (bottom-left center)
      ctx.beginPath();
      ctx.moveTo(x0 - spread, y0 + side);
      ctx.arc(x0 - spread, y0 + side, side, -Math.PI / 2, 0);
      ctx.closePath();
      ctx.fillStyle = colors.blue;
      ctx.globalAlpha = 0.24;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors.blue;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Quarter circle 2 (top-right center)
      ctx.beginPath();
      ctx.moveTo(x0 + side + spread, y0);
      ctx.arc(x0 + side + spread, y0, side, Math.PI / 2, Math.PI);
      ctx.closePath();
      ctx.fillStyle = colors.coral;
      ctx.globalAlpha = 0.24;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors.coral;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      if (t > 0.94) {
        ctx.font = '700 13px system-ui, sans-serif';
        ctx.fillStyle = colors.amber;
        ctx.textAlign = 'center';
        ctx.fillText('🌿 重叠 2 次 = 橄榄叶!', width * 0.5, y0 + side / 2 + 4);
      }

      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillStyle = colors.fg;
      ctx.textAlign = 'center';
      ctx.fillText('🌿 容斥法：2 个四分之一圆叠加 − 正方形 = 橄榄叶', width * 0.5, 24);
      ctx.restore();

      const leafArea = 8 * Math.PI - 16; // (π/2 - 1) * 16 = 8π - 16 ≈ 9.13
      renderInvariants('sec2-invariants', [
        { label: '正方形面积', val: 'a² = 16', highlight: false },
        { label: '2 个 ¼ 圆之和', val: '½πa² = 8π ≈ 25.13', highlight: false },
        { label: '容斥公式', val: '2×¼圆 − 正方形', highlight: true },
        { label: '橄榄叶面积', val: `8π − 16 ≈ ${leafArea.toFixed(2)}`, highlight: true }
      ]);

      setSnapBadge('sec2-snap-badge', t > 0.94, '🌿 容斥法黄金套路：蓝扇形 + 红扇形 = 覆盖整个正方形一次 + 中间橄榄叶多盖一次 ⇒ 橄榄叶 = 2×¼圆 − 正方形 = 8π − 16！');
      const ins = document.getElementById('sec2-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>🌿 容斥法万能口诀（“标号法”）：</strong>给每个区域标上被涂色的次数——<strong>阴影（被涂 2 次）= 两块规则图形面积相加 − 整个大图形面积</strong>！记住这个 <code>(π/2 − 1)a² ≈ 0.57a²</code> 常数，六下月考直接口算验算！`;
      }
    }
  }

  function initSecStage2() {
    document.querySelectorAll('.sec2-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sec2State.mode = btn.getAttribute('data-sec2');
        document.querySelectorAll('.sec2-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        markSecMilestone(`sec2_${sec2State.mode}`);
        drawSecStage2();
      });
    });

    const pSl = document.getElementById('sec2-pct');
    const pVal = document.getElementById('sec2-pct-val');
    pSl?.addEventListener('input', () => {
      sec2State.pct = parseInt(pSl.value, 10);
      if (pVal) pVal.textContent = `${sec2State.pct}%`;
      drawSecStage2();
    });

    document.getElementById('btn-sec2-play')?.addEventListener('click', () => {
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        sec2State.pct = p;
        if (pSl) pSl.value = String(p);
        if (pVal) pVal.textContent = `${p}%`;
        drawSecStage2();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // =========================================================================
  // SEC STAGE 3: 圆锥 0%–100% 卷折动画（弧长 = 底面圆周长）& 圆柱展开对比
  // =========================================================================
  const sec3State = {
    mode: 'cone', // 'cone' | 'cyl'
    rollPct: 100, // 0 = 2D fan net, 100 = 3D cone
    slantL: 5, // mother line l
    sectorN: 216 // 216° with l=5 -> r = 5 * 216/360 = 3, h = 4 (3-4-5 cone!)
  };

  function drawSecStage3() {
    const canvas = document.getElementById('canvas-sec3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const t = sec3State.rollPct / 100;

    if (sec3State.mode === 'cone') {
      const l = sec3State.slantL;
      let n = sec3State.sectorN;
      const is345 = Math.abs(n - 216) <= 5 && Math.abs(l - 5) < 0.05;
      if (is345) n = 216;
      const r = (l * n) / 360;
      const h = Math.sqrt(Math.max(0.01, l * l - r * r));
      const sLatPi = r * l; // πrl

      const cx = width * 0.5;
      const apexY = lerp(52, 46, t);
      const lPx = Math.min(width * 0.32, height * 0.56);

      // Left half / full 2D sector smoothly morphs into 3D cone silhouette!
      const halfSpanRad = lerp((n / 2) * DEG, Math.asin(Math.min(0.95, r / l)), t);
      const baseLeft = { x: cx - lPx * Math.sin(halfSpanRad), y: apexY + lPx * Math.cos(halfSpanRad) };
      const baseRight = { x: cx + lPx * Math.sin(halfSpanRad), y: apexY + lPx * Math.cos(halfSpanRad) };
      const baseCenter = { x: cx, y: baseLeft.y };
      const rxPx = baseRight.x - cx;
      const ryPx = Math.max(4, rxPx * 0.28 * t);

      ctx.save();
      if (t < 0.15) {
        // Pure 2D sector net
        const a1 = Math.PI / 2 - (n / 2) * DEG;
        const a2 = Math.PI / 2 + (n / 2) * DEG;
        ctx.beginPath();
        ctx.moveTo(cx, apexY);
        ctx.arc(cx, apexY, lPx, a1, a2);
        ctx.closePath();
        ctx.fillStyle = colors.blue;
        ctx.globalAlpha = 0.2;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = colors.blue;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Highlight bottom arc in coral
        ctx.beginPath();
        ctx.arc(cx, apexY, lPx, a1, a2);
        ctx.strokeStyle = colors.coral;
        ctx.lineWidth = 4.2;
        ctx.stroke();
      } else {
        // Smooth 3D cone body
        ctx.beginPath();
        ctx.moveTo(cx, apexY);
        ctx.lineTo(baseLeft.x, baseLeft.y);
        ctx.ellipse(baseCenter.x, baseCenter.y, rxPx, ryPx, 0, Math.PI, 0, true);
        ctx.closePath();
        ctx.fillStyle = colors.blue;
        ctx.globalAlpha = 0.2;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = colors.blue;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Back dashed base ellipse + front solid coral circumference = arc!
        ctx.beginPath();
        ctx.ellipse(baseCenter.x, baseCenter.y, rxPx, ryPx, 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = colors.coral;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 4]);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(baseCenter.x, baseCenter.y, rxPx, ryPx, 0, 0, Math.PI);
        ctx.strokeStyle = colors.coral;
        ctx.lineWidth = 3.8;
        ctx.stroke();

        // Axis right triangle r-h-l when rolled > 70%
        if (t > 0.7) {
          drawSegment(ctx, { x: cx, y: apexY }, baseCenter, colors.emerald, 2.6, [5, 3]);
          drawSegment(ctx, baseCenter, baseRight, colors.amber, 2.8);
          ctx.font = '700 12px system-ui, sans-serif';
          ctx.fillStyle = colors.emerald;
          ctx.textAlign = 'right';
          ctx.fillText(`高 h=${h.toFixed(2)}`, cx - 6, (apexY + baseCenter.y) / 2);
          ctx.fillStyle = colors.amber;
          ctx.textAlign = 'center';
          ctx.fillText(`r=${r.toFixed(2)}`, (cx + baseRight.x) / 2, baseCenter.y - 8);
        }
      }

      ctx.font = '700 12px system-ui, sans-serif';
      ctx.fillStyle = colors.blue;
      ctx.textAlign = 'left';
      ctx.fillText(`母线 l=${l}`, baseRight.x + 8, (apexY + baseRight.y) / 2);
      ctx.fillStyle = colors.coral;
      ctx.textAlign = 'center';
      ctx.fillText(`红弧长 = 底面圆周长 = 2πr = ${(2 * r).toFixed(2)}π`, cx, height - 16);
      ctx.restore();

      renderInvariants('sec3-invariants', [
        { label: '核心桥梁 r/l = n/360', val: `r = ${r.toFixed(2)}, l = ${l}`, highlight: is345 },
        { label: '圆锥高 h = √(l²−r²)', val: h.toFixed(2), highlight: is345 },
        { label: '红弧 = 底周长', val: `${(2 * r).toFixed(2)}π 严格咬合!`, highlight: true },
        { label: '侧面积 S_侧 = πrl', val: `${sLatPi.toFixed(2)}π`, highlight: true }
      ]);

      setSnapBadge(
        'sec3-snap-badge',
        is345 || t > 0.94,
        is345
          ? '🧲 磁吸上海中考最爱 3-4-5 黄金圆锥（母线 l=5，展开角 216° ⇒ 底半径 r=3，高 h=4，侧面积 15π）！'
          : '🍦 拖动卷折滑块 0%↔100%：亲眼看红扇形弧长无缝卷成底面红圆周（2πr = nπl/180 ⇒ r/l = n/360）！'
      );

      const ins = document.getElementById('sec3-insight-box');
      if (ins) {
        ins.innerHTML =
          `<strong>🍦 圆锥题唯一总枢纽（六下 8.2 → 八上勾股）：</strong><br>` +
          `① <strong>核心等式</strong>：底面圆周长 = 侧面扇形弧长 ⇒ <code>2πr = nπl / 180</code> ⇒ 速算 <strong><code>r / l = n / 360</code></strong>；<br>` +
          `② <strong>两大速算</strong>：侧面积 <strong><code>S_侧 = πrl</code></strong>，轴截面勾股 <strong><code>r² + h² = l²</code></strong>！`;
      }
    } else {
      // Cylinder lateral net <-> 3D cylinder
      const r = 2, h = 5;
      const cx = width * 0.5;
      const cy = height * 0.52;
      const hPx = 148;
      const w2D = 220;
      const w3D = 96;
      const curW = lerp(w2D, w3D, t);
      const ry = 18 * t;

      ctx.save();
      ctx.fillStyle = colors.blue;
      ctx.globalAlpha = 0.18;
      ctx.fillRect(cx - curW / 2, cy - hPx / 2, curW, hPx);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors.blue;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(cx - curW / 2, cy - hPx / 2, curW, hPx);

      if (t > 0.2) {
        ctx.beginPath();
        ctx.ellipse(cx, cy - hPx / 2, curW / 2, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = colors.coral;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, cy + hPx / 2, curW / 2, ry, 0, 0, Math.PI);
        ctx.stroke();
      } else {
        drawSegment(ctx, { x: cx - curW / 2, y: cy - hPx / 2 }, { x: cx + curW / 2, y: cy - hPx / 2 }, colors.coral, 3.8);
      }

      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillStyle = colors.coral;
      ctx.textAlign = 'center';
      ctx.fillText('矩形长 = 底面圆周长 2πr = 4π', cx, cy - hPx / 2 - 22);
      ctx.fillStyle = colors.emerald;
      ctx.fillText('高 h = 5', cx + curW / 2 + 34, cy);
      ctx.restore();

      renderInvariants('sec3-invariants', [
        { label: '圆柱底半径 r / 高 h', val: 'r = 2, h = 5', highlight: false },
        { label: '侧面展开形状', val: '标准矩形 (宽=2πr, 高=h)', highlight: true },
        { label: '侧面积 S_侧 = 2πrh', val: '20π', highlight: true },
        { label: '表面积 (+2底圆)', val: '20π + 8π = 28π', highlight: false }
      ]);

      setSnapBadge('sec3-snap-badge', true, '🥫 圆柱侧面摊平就是一个长 2πr、宽 h 的矩形（直接衔接八上专题 06“圆柱蚂蚁爬行最短路径”！）');
      const ins = document.getElementById('sec3-insight-box');
      if (ins) {
        ins.innerHTML = `<strong>🥫 圆柱公式速记（六下 8.1）：</strong>侧面积 <code>S_侧 = 2πrh</code>，体积 <code>V = πr²h</code>；注意题目问“无盖水桶”只加 1 个底圆，问“通风管”不加底圆！`;
      }
    }
  }

  function initSecStage3() {
    document.querySelectorAll('.sec3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sec3State.mode = btn.getAttribute('data-sec3');
        document.querySelectorAll('.sec3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('sec3-pane-cone')?.classList.toggle('hidden', sec3State.mode !== 'cone');
        markSecMilestone(`sec3_${sec3State.mode}`);
        drawSecStage3();
      });
    });

    const rollSl = document.getElementById('sec3-roll');
    const rollVal = document.getElementById('sec3-roll-val');
    rollSl?.addEventListener('input', () => {
      sec3State.rollPct = parseInt(rollSl.value, 10);
      if (rollVal) rollVal.textContent = sec3State.rollPct === 100 ? '100% (3D 立体)' : sec3State.rollPct === 0 ? '0% (2D 展开)' : `${sec3State.rollPct}%`;
      drawSecStage3();
    });

    document.getElementById('btn-sec3-play')?.addEventListener('click', () => {
      let p = 0;
      const step = () => {
        p = Math.min(100, p + 4);
        sec3State.rollPct = p;
        if (rollSl) rollSl.value = String(p);
        if (rollVal) rollVal.textContent = `${p}%`;
        drawSecStage3();
        if (p < 100) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

    const nSl = document.getElementById('sec3-n');
    const nVal = document.getElementById('sec3-n-val');
    nSl?.addEventListener('input', () => {
      let v = parseInt(nSl.value, 10);
      if (Math.abs(v - 216) <= 5) v = 216;
      sec3State.sectorN = v;
      if (nVal) nVal.textContent = v === 216 ? '216° (3-4-5 磁吸!)' : `${v}°`;
      drawSecStage3();
    });

    document.getElementById('btn-sec3-345')?.addEventListener('click', () => {
      sec3State.slantL = 5;
      sec3State.sectorN = 216;
      if (nSl) nSl.value = '216';
      if (nVal) nVal.textContent = '216° (3-4-5 磁吸!)';
      drawSecStage3();
    });
  }

  // =========================================================================
  // SEC STAGE 4: 圆扇形与旋转体破题诊所（5道六下高频母题）
  // =========================================================================
  const secClinicProblems = [
    {
      title: '母题 1 · 曲边三角形公式 S = ½lr 速算',
      tag: '扇形面积 · 速算',
      svg: `<svg viewBox="0 0 280 128" style="width:100%;max-width:300px;height:auto;">
        <path d="M 140 108 L 62 62 A 90 90 0 0 1 218 62 Z" fill="rgba(59,130,246,0.18)" stroke="#3b82f6" stroke-width="2.5"/>
        <circle cx="140" cy="108" r="4" fill="#3b82f6"/>
        <text x="86" y="96" fill="#3b82f6" font-size="12" font-weight="700">r = 6</text>
        <text x="140" y="24" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">弧长 l = 4π</text>
        <text x="140" y="72" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">S = ?</text>
      </svg>`,
      prompt: '已知一个扇形的半径为 6 cm，弧长为 4π cm，则这个扇形的面积为（  ）',
      hint1: '📌 条件高亮：已知半径 r = 6 与弧长 l = 4π，不需要绕远路先求圆心角 n！',
      hint2: '🧠 联想曲边三角形公式：S = ½ l r！',
      hint3: '✏️ 破题算式：S = ½ × 4π × 6 = 12π cm²！',
      options: ['6π cm²', '12π cm²', '24π cm²', '8π cm²'],
      correct: 1,
      explain: '✅ 1 秒出答案！直接用 S = ½lr = ½ × 4π × 6 = 12π！'
    },
    {
      title: '母题 2 · 容斥法求经典“橄榄叶”阴影',
      tag: '容斥法 · 阴影面积',
      svg: `<svg viewBox="0 0 260 132" style="width:100%;max-width:280px;height:auto;">
        <rect x="85" y="18" width="90" height="90" fill="none" stroke="#64748b" stroke-width="2.2"/>
        <path d="M 85 18 A 90 90 0 0 1 175 108 A 90 90 0 0 1 85 18 Z" fill="rgba(225,29,72,0.28)" stroke="#e11d48" stroke-width="2.4"/>
        <text x="130" y="124" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">正方形边长 = 2</text>
        <text x="220" y="66" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">橄榄叶 = ?</text>
      </svg>`,
      prompt: '在边长为 2 的正方形内，以两个相对顶点为圆心、边长为半径各画一段四分之一圆弧，中间重叠的“橄榄叶”面积是（  ）',
      hint1: '📌 条件高亮：两个 ¼ 圆正好拼成一个半径 r = 2 的半圆！',
      hint2: '🧠 联想容斥口诀：橄榄叶 = 2 × ¼圆 − 正方形！',
      hint3: '✏️ 破题算式：S = ½ × π × 2² − 2² = 2π − 4！',
      options: ['4 − π', '2π − 4', 'π − 2', '4π − 8'],
      correct: 1,
      explain: '✅ 容斥法满分！2 × ¼π(2²) − 2² = 2π − 4！'
    },
    {
      title: '母题 3 · 圆锥展开角与底面半径换算（核心桥梁！）',
      tag: '圆锥展开 · r/l = n/360',
      svg: `<svg viewBox="0 0 320 128" style="width:100%;max-width:340px;height:auto;">
        <path d="M 88 104 L 34 62 A 68 68 0 0 1 142 62 Z" fill="rgba(59,130,246,0.18)" stroke="#3b82f6" stroke-width="2.2"/>
        <text x="88" y="88" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">120°</text>
        <text x="48" y="96" fill="#3b82f6" font-size="12" font-weight="700">l=6</text>
        <text x="172" y="68" fill="#64748b" font-size="14" font-weight="700" text-anchor="middle">⇒</text>
        <polygon points="244,20 206,96 282,96" fill="rgba(16,185,129,0.16)" stroke="#10b981" stroke-width="2.2"/>
        <ellipse cx="244" cy="96" rx="38" ry="12" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2.2"/>
        <line x1="244" y1="96" x2="282" y2="96" stroke="#e11d48" stroke-width="2.2"/>
        <text x="262" y="120" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">r = ?</text>
      </svg>`,
      prompt: '用一张半径（母线）为 6 cm、圆心角为 120° 的扇形纸片卷成一个圆锥，则该圆锥的底面半径 r 为（  ）',
      hint1: '📌 条件高亮：扇形半径就是圆锥母线 l = 6，扇形弧长 = 底面圆周长！',
      hint2: '🧠 联想速算比例：r / l = n / 360！',
      hint3: '✏️ 破题算式：r = 6 × (120 / 360) = 2 cm！',
      options: ['1 cm', '2 cm', '3 cm', '4 cm'],
      correct: 1,
      explain: '✅ 秒杀！牢记 r / l = n / 360 ⇒ r = 6 × ⅓ = 2 cm！'
    },
    {
      title: '母题 4 · 圆锥 3-4-5 勾股求侧面积',
      tag: '圆锥侧面积 · πrl',
      svg: `<svg viewBox="0 0 280 132" style="width:100%;max-width:300px;height:auto;">
        <polygon points="140,18 90,104 190,104" fill="rgba(59,130,246,0.14)" stroke="#3b82f6" stroke-width="2.2"/>
        <ellipse cx="140" cy="104" rx="50" ry="13" fill="rgba(59,130,246,0.16)" stroke="#3b82f6" stroke-width="2.2"/>
        <line x1="140" y1="18" x2="140" y2="104" stroke="#10b981" stroke-width="2.2" stroke-dasharray="5 4"/>
        <line x1="140" y1="104" x2="190" y2="104" stroke="#f59e0b" stroke-width="2.6"/>
        <text x="126" y="68" fill="#10b981" font-size="12" font-weight="700">h=4</text>
        <text x="165" y="124" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">r=3</text>
        <text x="182" y="58" fill="#e11d48" font-size="12" font-weight="700">母线 l=?</text>
      </svg>`,
      prompt: '已知圆锥底面半径 r = 3，高 h = 4，则它的侧面积 S_侧 等于（  ）',
      hint1: '📌 条件高亮：侧面积公式 S_侧 = πrl 需要的是母线 l，不是高 h！',
      hint2: '🧠 联想轴截面勾股：r = 3, h = 4 ⇒ 母线 l = √(3² + 4²) = 5！',
      hint3: '✏️ 破题算式：S_侧 = π × 3 × 5 = 15π！',
      options: ['12π', '15π', '20π', '24π'],
      correct: 1,
      explain: '✅ 避坑成功！很多同学误把高 4 当母线算出 12π；先由 3-4-5 求母线 l = 5，再得 πrl = 15π！'
    },
    {
      title: '母题 5 · 圆柱通风管表面积防坑',
      tag: '圆柱展开 · 实际应用',
      svg: `<svg viewBox="0 0 310 116" style="width:100%;max-width:330px;height:auto;">
        <rect x="65" y="28" width="180" height="58" fill="rgba(59,130,246,0.14)" stroke="none"/>
        <line x1="65" y1="28" x2="245" y2="28" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="65" y1="86" x2="245" y2="86" stroke="#3b82f6" stroke-width="2.4"/>
        <ellipse cx="65" cy="57" rx="14" ry="29" fill="rgba(225,29,72,0.14)" stroke="#e11d48" stroke-width="2.2" stroke-dasharray="4 3"/>
        <ellipse cx="245" cy="57" rx="14" ry="29" fill="rgba(225,29,72,0.14)" stroke="#e11d48" stroke-width="2.2" stroke-dasharray="4 3"/>
        <text x="155" y="106" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">管长 h = 10 dm · 半径 r = 1 dm</text>
        <text x="155" y="60" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">两端开口（无底面！）</text>
      </svg>`,
      prompt: '制作一节底面半径为 1 分米、长为 10 分米的圆柱形铁皮通风管（两端开口），至少需要铁皮面积（  ）',
      hint1: '📌 条件高亮：“通风管（两端开口）”意味着没有上下两个底面圆，只算侧面积！',
      hint2: '🧠 联想公式：圆柱侧面积 S_侧 = 2πrh！',
      hint3: '✏️ 破题算式：S = 2π × 1 × 10 = 20π 平方分米！',
      options: ['10π 平方分米', '20π 平方分米', '22π 平方分米', '21π 平方分米'],
      correct: 1,
      explain: '✅ 审题精准！通风管/烟囱两端开口只算侧面积 2πrh = 20π！'
    }
  ];

  const secClinicState = {
    idx: 0,
    hintLevel: secClinicProblems.map(() => 0),
    answers: secClinicProblems.map(() => null)
  };

  function renderSecClinic() {
    const pillsEl = document.getElementById('sec-clinic-pills');
    const mount = document.getElementById('sec-clinic-mount');
    const scoreEl = document.getElementById('sec-clinic-score');
    if (!pillsEl || !mount) return;

    const solvedCount = secClinicState.answers.filter((a, i) => a === secClinicProblems[i].correct).length;
    if (scoreEl) scoreEl.textContent = `已通关 ${solvedCount} / ${secClinicProblems.length}`;

    pillsEl.innerHTML = secClinicProblems
      .map((p, i) => {
        const done = secClinicState.answers[i] === p.correct;
        const active = i === secClinicState.idx;
        return `<button type="button" class="clinic-pill-btn ${active ? 'is-active' : ''}" data-sec-q="${i}">${done ? '✅ ' : ''}母题 ${i + 1}</button>`;
      })
      .join('');

    pillsEl.querySelectorAll('[data-sec-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        secClinicState.idx = parseInt(btn.getAttribute('data-sec-q'), 10);
        renderSecClinic();
      });
    });

    const idx = secClinicState.idx;
    const prob = secClinicProblems[idx];
    const hLvl = secClinicState.hintLevel[idx];
    const picked = secClinicState.answers[idx];
    const isCorrect = picked === prob.correct;

    mount.innerHTML = `
      <div class="clinic-card">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span class="tag-pill">${prob.tag}</span>
            <h3 class="text-sm font-bold mt-1">${prob.title}</h3>
          </div>
          <div class="scaffold-bar" style="margin-bottom:0;">
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 1 ? 'is-active' : ''}" data-sehlvl="1">① 条件高亮</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 2 ? 'is-active' : ''}" data-sehlvl="2">② 联想公式</button>
            <button type="button" class="scaffold-lvl-btn ${hLvl >= 3 ? 'is-active' : ''}" data-sehlvl="3">③ 破题算式</button>
          </div>
        </div>
        <div class="space-y-3">
          <div class="text-sm font-semibold leading-relaxed">${prob.prompt}</div>
          ${prob.svg ? `<div style="display:flex;justify-content:center;padding:8px;border-radius:10px;background:var(--content);border:1px solid var(--card-border);">${prob.svg}</div>` : ''}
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
                return `<button type="button" class="${cls}" data-seopt="${oi}"><strong>${String.fromCharCode(65 + oi)}.</strong> ${opt}</button>`;
              })
              .join('')}
          </div>
          ${picked !== null ? `<div class="callout-box ${isCorrect ? 'is-success' : 'is-danger'}">${isCorrect ? prob.explain : '❌ 再检查一下母线 l vs 高 h、或 S=½lr 与 r/l=n/360！'}</div>` : ''}
          <div class="flex justify-between items-center pt-1">
            <button type="button" id="btn-sec-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
            <button type="button" id="btn-sec-clinic-next" class="primary-next-btn" ${idx === secClinicProblems.length - 1 ? 'disabled' : ''}>下一题 →</button>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-sehlvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-sehlvl'), 10);
        secClinicState.hintLevel[idx] = secClinicState.hintLevel[idx] === target ? target - 1 : target;
        renderSecClinic();
      });
    });
    mount.querySelectorAll('[data-seopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oi = parseInt(btn.getAttribute('data-seopt'), 10);
        secClinicState.answers[idx] = oi;
        if (oi === prob.correct) markSecMilestone(`sec_q_${idx}`);
        renderSecClinic();
      });
    });
    document.getElementById('btn-sec-clinic-prev')?.addEventListener('click', () => {
      if (secClinicState.idx > 0) {
        secClinicState.idx--;
        renderSecClinic();
      }
    });
    document.getElementById('btn-sec-clinic-next')?.addEventListener('click', () => {
      if (secClinicState.idx < secClinicProblems.length - 1) {
        secClinicState.idx++;
        renderSecClinic();
      }
    });
  }

  function initSecProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('sec1-proof-scaffold', {
      level1: '从扇形面积 S = nπr²/360 与弧长 l = nπr/180 推导出 S = ½lr。',
      level2: '把 nπr² / 360 拆成 ½ × (nπr / 180) × r！',
      level3: '括号里的 nπr / 180 正好就是弧长 l！',
      steps: [
        { prefix: '将 S = nπr² / 360 拆写为 S = ½ × (nπr / 180) ×', choices: ['r', 'r²', '2r'], correct: 0, suffix: '；', feedback: '360 = 2 × 180！' },
        { prefix: '∵ 弧长 l = nπr / 180，代入即得 S =', choices: ['lr', '½lr', '2lr'], correct: 1, suffix: '。', feedback: '秒记曲边三角形面积！' }
      ]
    });

    window.mountGeometryProofScaffold('sec2-proof-scaffold', {
      level1: '已知边长为 a 的正方形内两个 ¼ 圆叠出“橄榄叶”，推导其面积公式。',
      level2: '容斥法：把两个 ¼ 圆面积加起来，再减去整个正方形面积！',
      level3: '2 × ¼πa² − a² = (π/2 − 1)a²！',
      steps: [
        { prefix: '两个半径为 a 的四分之一圆面积之和为 2 × ¼πa² =', choices: ['πa²', '½πa²', '¼πa²'], correct: 1, suffix: '；', feedback: '正好拼成一个半圆！' },
        { prefix: '减去正方形面积 a²（抵消单层覆盖），得橄榄叶面积 =', choices: ['(½π − 1)a²', '(π − 1)a²', '(1 − ¼π)a²'], correct: 0, suffix: '。', feedback: '容斥法轻松秒杀！' }
      ]
    });

    window.mountGeometryProofScaffold('sec3-proof-scaffold', {
      level1: '由圆锥“底面圆周长 = 侧面扇形弧长”，推导 r / l = n / 360 与 S_侧 = πrl。',
      level2: '列出核心桥梁方程 2πr = nπl / 180，两边同约去 π 再除以 2l！',
      level3: '再用 S_侧 = ½ × 弧长 × 母线 = ½ × (2πr) × l = πrl！',
      steps: [
        { prefix: '由底面圆周长 = 扇形弧长列方程：2πr =', choices: ['nπl / 180', 'nπl / 360', 'πrl'], correct: 0, suffix: ' ⇒ r / l = n / 360；', feedback: '圆锥展开核心桥梁！' },
        { prefix: '由扇形面积 S_侧 = ½ · l_弧 · l = ½ · (2πr) · l =', choices: ['2πrl', 'πrl', 'πr²'], correct: 1, suffix: '。', feedback: '两大圆锥公式一次打通！' }
      ]
    });
  }

  function initSecNavigation() {
    function switchSecStage(id) {
      document.querySelectorAll('.sec-stage-tab').forEach((t) => {
        t.classList.toggle('is-active', t.getAttribute('data-sec-stage') === id);
      });
      document.querySelectorAll('.sec-stage-section').forEach((s) => {
        s.classList.toggle('hidden', s.id !== id);
      });
      if (id === 'sec-stage-1') {
        markSecMilestone('sec_s1');
        requestAnimationFrame(drawSecStage1);
      } else if (id === 'sec-stage-2') {
        markSecMilestone('sec_s2');
        requestAnimationFrame(drawSecStage2);
      } else if (id === 'sec-stage-3') {
        markSecMilestone('sec_s3');
        requestAnimationFrame(drawSecStage3);
      } else if (id === 'sec-stage-4') {
        markSecMilestone('sec_s4');
        requestAnimationFrame(renderSecClinic);
      }
    }

    document.querySelectorAll('.sec-stage-tab').forEach((t) => {
      t.addEventListener('click', () => switchSecStage(t.getAttribute('data-sec-stage')));
    });
    document.querySelectorAll('[data-goto-sec-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchSecStage(btn.getAttribute('data-goto-sec-stage'));
        document.getElementById('sec-stage-nav')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function redrawSecAll() {
    updateSecProgress();
    drawSecStage1();
    drawSecStage2();
    drawSecStage3();
    renderSecClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSecNavigation();
    initSecStage1();
    initSecStage2();
    initSecStage3();
    renderSecClinic();
    initSecProofScaffolds();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawSecAll));
      ['canvas-sec1', 'canvas-sec2', 'canvas-sec3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawSecAll);
    }
    window.addEventListener('themechange', redrawSecAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawSecAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
