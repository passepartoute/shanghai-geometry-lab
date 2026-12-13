/* ============================================================================
   Shanghai Junior High Geometry Interactive Lab — Topic 14 (P7)
   Nine-Grade Sem 1 Ch.30: 投影与视图 (Projections & Three-View Drawings)
   - Stage 1: 平行投影(太阳光) vs 中心投影(路灯) 动态追踪 & 逆推点光源
   - Stage 2: 基本几何体 3D 旋转 <-> 三视图九字口诀(长对正/高平齐/宽相等) & 虚实线打假
   - Stage 3: 3x3 积木堆叠双向实验室 & 俯视图标数法求“最多/最少”小正方体极值
   - Stage 4: 5 道上海九上/中考高频母题诊所 + 3 组 ∵/∴ 交互证明脚手架
   ============================================================================ */
(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const deg2rad = (d) => (d * Math.PI) / 180;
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
      axis: light ? 'rgba(15,23,42,0.34)' : 'rgba(226,232,240,0.34)',
      text: light ? '#0f172a' : '#f1f5f9',
      muted: light ? '#475569' : '#94a3b8',
      blue: light ? '#2563eb' : '#60a5fa',
      blueFill: light ? 'rgba(37,99,235,0.16)' : 'rgba(96,165,250,0.22)',
      emerald: light ? '#059669' : '#34d399',
      emeraldFill: light ? 'rgba(5,150,105,0.16)' : 'rgba(52,211,153,0.22)',
      amber: light ? '#d97706' : '#fbbf24',
      amberFill: light ? 'rgba(217,119,6,0.18)' : 'rgba(251,191,36,0.24)',
      rose: light ? '#e11d48' : '#fb7185',
      roseFill: light ? 'rgba(225,29,72,0.15)' : 'rgba(251,113,133,0.22)',
      violet: light ? '#7c3aed' : '#a78bfa',
      violetFill: light ? 'rgba(124,58,237,0.15)' : 'rgba(167,139,250,0.22)',
      ground: light ? '#cbd5e1' : '#334155',
      shadow: light ? 'rgba(15,23,42,0.34)' : 'rgba(248,250,252,0.36)',
      cubeTop: light ? '#93c5fd' : '#60a5fa',
      cubeLeft: light ? '#3b82f6' : '#2563eb',
      cubeRight: light ? '#1d4ed8' : '#1e40af',
      cubeStroke: light ? '#1e3a8a' : '#dbeafe',
      cubeHiTop: light ? '#fcd34d' : '#fbbf24',
      cubeHiLeft: light ? '#f59e0b' : '#d97706',
      cubeHiRight: light ? '#b45309' : '#92400e',
    };
  }

  function setupCanvas(canvas, aspect = 0.62) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.style.width = '100%';
    const rect = canvas.getBoundingClientRect();
    const parent = canvas.parentElement;
    const w = Math.max(260, Math.floor(rect.width || (parent ? parent.clientWidth - 20 : 600) || 600));
    const h = Math.max(240, Math.round(w * aspect));
    canvas.style.height = `${h}px`;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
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

  function drawLine(ctx, x1, y1, x2, y2, color, width = 2, dash = null) {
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

  function drawHandle(ctx, x, y, fill, ring, r = 8) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = ring;
    ctx.stroke();
    ctx.restore();
  }

  function drawLabel(ctx, text, x, y, color, align = 'center', baseline = 'middle', font = '700 13px system-ui, sans-serif') {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* ==========================================================================
     STAGE 1: 平行投影 (太阳光) vs 中心投影 (路灯)
     ========================================================================== */
  const p1 = {
    mode: 'parallel', // 'parallel' | 'central'
    sunAngle: 52,     // degrees (15..85), snapped at 45°
    pole1X: -4.2,     // world meters (-7..7)
    pole1H: 3.0,      // meters (1..5)
    pole2X: 1.8,      // world meters
    pole2H: 1.8,      // meters
    lampX: 0.0,       // world meters (-6..6)
    lampH: 5.4,       // meters (3.5..7.2)
    showRays: true,
    showBacktrace: true,
    dragTarget: null, // 'lamp' | 'pole1' | 'pole2'
  };

  function p1WorldToScreen(wx, wy, w, h) {
    const padX = 46;
    const groundY = h - 48;
    const usableW = w - padX * 2;
    const scale = Math.min(usableW / 18, (groundY - 38) / 8.2);
    return {
      x: w * 0.5 + wx * scale,
      y: groundY - wy * scale,
      scale,
      groundY,
    };
  }

  function p1ScreenToWorld(sx, sy, w, h) {
    const { scale, groundY } = p1WorldToScreen(0, 0, w, h);
    return {
      wx: (sx - w * 0.5) / scale,
      wy: (groundY - sy) / scale,
    };
  }

  function drawProjStage1() {
    const canvas = byId('canvas-proj1');
    const frame = setupCanvas(canvas, 0.58);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    const { scale, groundY } = p1WorldToScreen(0, 0, w, h);

    // Sky / backdrop
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle vertical meter grid
    for (let gx = -8; gx <= 8; gx += 1) {
      const pt = p1WorldToScreen(gx, 0, w, h);
      drawLine(ctx, pt.x, 22, pt.x, groundY, pal.grid, 1);
    }
    for (let gy = 1; gy <= 7; gy += 1) {
      const pt = p1WorldToScreen(0, gy, w, h);
      drawLine(ctx, 20, pt.y, w - 20, pt.y, pal.grid, 1);
    }

    // Ground line
    ctx.fillStyle = pal.panel;
    ctx.fillRect(0, groundY, w, h - groundY);
    drawLine(ctx, 18, groundY, w - 18, groundY, pal.axis, 2.5);

    // Tick marks along ground
    for (let gx = -8; gx <= 8; gx += 2) {
      const pt = p1WorldToScreen(gx, 0, w, h);
      drawLine(ctx, pt.x, groundY, pt.x, groundY + 6, pal.axis, 1.5);
      drawLabel(ctx, `${gx}m`, pt.x, groundY + 19, pal.muted, 'center', 'middle', '600 12px system-ui, sans-serif');
    }

    const poles = [
      { id: 'pole1', label: '标杆 AB', top: 'A', foot: 'B', shLabel: 'B′', x: p1.pole1X, h: p1.pole1H, color: pal.blue },
      { id: 'pole2', label: '标杆 CD', top: 'C', foot: 'D', shLabel: 'D′', x: p1.pole2X, h: p1.pole2H, color: pal.emerald },
    ];

    let snapMsg = '';
    let snapped = false;

    if (p1.mode === 'parallel') {
      // Parallel sun rays from upper-left to lower-right at angle p1.sunAngle
      const rad = deg2rad(p1.sunAngle);
      const cotA = 1 / Math.tan(rad);
      const is45 = Math.abs(p1.sunAngle - 45) < 0.01;
      if (is45) {
        snapped = true;
        snapMsg = '🧲 已磁吸到太阳仰角 45°！此时每根标杆的 影长 = 物高（tan 45° = 1）！';
      } else {
        snapMsg = '🧲 拖动太阳高度角滑块靠近 45° 自动磁吸，或直接拖拽标杆 A、C 顶部改变位置与高度！';
      }

      // Draw Sun icon in top-left
      const sunX = 58;
      const sunY = 48;
      ctx.save();
      ctx.beginPath();
      ctx.arc(sunX, sunY, 15, 0, Math.PI * 2);
      ctx.fillStyle = pal.amber;
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        drawLine(ctx, sunX + Math.cos(a) * 19, sunY + Math.sin(a) * 19, sunX + Math.cos(a) * 25, sunY + Math.sin(a) * 25, pal.amber, 2.2);
      }
      ctx.restore();
      drawLabel(ctx, `太阳平行光 α=${fmt(p1.sunAngle, 0)}°`, sunX + 34, sunY, pal.amber, 'left', 'middle', '700 13px system-ui, sans-serif');

      // Ambient parallel guide rays
      if (p1.showRays) {
        for (let k = -6; k <= 6; k += 3) {
          const bPt = p1WorldToScreen(k, 0, w, h);
          const tPt = p1WorldToScreen(k - 7.5 * cotA, 7.5, w, h);
          drawLine(ctx, tPt.x, tPt.y, bPt.x, bPt.y, 'rgba(251,191,36,0.18)', 1.5, [6, 6]);
        }
      }

      const stats = [];
      poles.forEach((pole) => {
        const shLen = pole.h * cotA;
        const shEndX = pole.x + shLen;
        const foot = p1WorldToScreen(pole.x, 0, w, h);
        const top = p1WorldToScreen(pole.x, pole.h, w, h);
        const shEnd = p1WorldToScreen(shEndX, 0, w, h);

        // Shadow on ground
        drawLine(ctx, foot.x, groundY, shEnd.x, groundY, pal.shadow, 7);
        drawLine(ctx, foot.x, groundY, shEnd.x, groundY, pole.color, 3);

        // Ray passing through pole top
        if (p1.showRays) {
          const rayStart = p1WorldToScreen(pole.x - 1.5 * cotA, pole.h + 1.5, w, h);
          drawLine(ctx, rayStart.x, rayStart.y, shEnd.x, groundY, pal.amber, 2, [5, 4]);
        }

        // Right-angle mark at foot
        const sq = 9;
        drawLine(ctx, foot.x, groundY - sq, foot.x + sq, groundY - sq, pal.muted, 1.4);
        drawLine(ctx, foot.x + sq, groundY - sq, foot.x + sq, groundY, pal.muted, 1.4);

        // Pole body
        drawLine(ctx, foot.x, groundY, top.x, top.y, pole.color, 4.5);
        drawHandle(ctx, top.x, top.y, pole.color, '#ffffff', 7.5);
        drawHandle(ctx, shEnd.x, groundY, pal.amber, '#ffffff', 4.5);

        drawLabel(ctx, `${pole.top}(高${fmt(pole.h, 1)}m)`, top.x, top.y - 17, pole.color, 'center', 'middle', '700 13px system-ui, sans-serif');
        drawLabel(ctx, pole.foot, foot.x - 12, groundY + 18, pole.color, 'center', 'middle', '700 12px system-ui, sans-serif');
        drawLabel(ctx, `${pole.shLabel} (影${fmt(shLen, 2)}m)`, (foot.x + shEnd.x) * 0.5, groundY - 14, pal.text, 'center', 'middle', '700 12px system-ui, sans-serif');

        stats.push({ pole, shLen, ratio: pole.h / shLen });
      });

      const inv = byId('proj1-invariants');
      if (inv) {
        const s1 = stats[0];
        const s2 = stats[1];
        inv.innerHTML = `
          <div class="inv-card is-highlight"><div class="inv-label">AB 物高 / 影长</div><div class="inv-val">${fmt(s1.pole.h, 1)} / ${fmt(s1.shLen, 2)} = ${fmt(s1.ratio, 2)}</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">CD 物高 / 影长</div><div class="inv-val">${fmt(s2.pole.h, 1)} / ${fmt(s2.shLen, 2)} = ${fmt(s2.ratio, 2)}</div></div>
          <div class="inv-card"><div class="inv-label">不变量 tan α</div><div class="inv-val">${fmt(Math.tan(rad), 2)}（同向等比）</div></div>
        `;
      }
      const box = byId('proj1-insight-box');
      if (box) {
        box.innerHTML = `
          <strong>☀️ 平行投影（太阳光）核心不变量：</strong><br/>
          同一时刻太阳光线互相平行，构成两个相似直角三角形，因此<strong>所有竖直物体的影子方向完全相同</strong>，且恒有
          <code>AB / BB′ = CD / DD′ = tan α = ${fmt(Math.tan(rad), 2)}</code>！<br/>
          👉 试着把标杆 A 或 C 左右拖、上下拉，右侧两个比值始终纹丝不动！
        `;
      }
    } else {
      // Central projection (street lamp at (lampX, lampH))
      const lampTop = p1WorldToScreen(p1.lampX, p1.lampH, w, h);
      const lampFoot = p1WorldToScreen(p1.lampX, 0, w, h);

      // Lamp post
      drawLine(ctx, lampFoot.x, groundY, lampTop.x, lampTop.y, pal.amber, 4);
      // Warm glow halo
      const grad = ctx.createRadialGradient(lampTop.x, lampTop.y, 4, lampTop.x, lampTop.y, 38);
      grad.addColorStop(0, 'rgba(251,191,36,0.55)');
      grad.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lampTop.x, lampTop.y, 38, 0, Math.PI * 2);
      ctx.fill();
      drawHandle(ctx, lampTop.x, lampTop.y, pal.amber, '#ffffff', 9);
      drawLabel(ctx, `点光源 S(高${fmt(p1.lampH, 1)}m)`, lampTop.x, lampTop.y - 20, pal.amber, 'center', 'middle', '700 13px system-ui, sans-serif');
      drawLabel(ctx, 'O', lampFoot.x, groundY + 18, pal.amber, 'center', 'middle', '700 12px system-ui, sans-serif');

      const shInfo = [];
      let underLamp = false;
      poles.forEach((pole) => {
        // Clamp pole height strictly below lamp height for clean ground shadow
        const hEff = Math.min(pole.h, p1.lampH - 0.6);
        const dx = pole.x - p1.lampX;
        const isZero = Math.abs(dx) < 0.14;
        if (isZero) underLamp = true;
        // Ray from (lampX, lampH) through (pole.x, hEff) hits ground y=0 at:
        // t = lampH / (lampH - hEff), shEndX = lampX + dx * t
        const t = p1.lampH / (p1.lampH - hEff);
        const shEndX = p1.lampX + dx * t;
        const shLen = Math.abs(shEndX - pole.x);
        const dirText = isZero ? '缩为一点' : dx > 0 ? '向右 →' : '← 向左';

        const foot = p1WorldToScreen(pole.x, 0, w, h);
        const top = p1WorldToScreen(pole.x, hEff, w, h);
        const shEnd = p1WorldToScreen(shEndX, 0, w, h);

        // Shadow segment
        if (!isZero) {
          drawLine(ctx, foot.x, groundY, shEnd.x, groundY, pal.shadow, 7);
          drawLine(ctx, foot.x, groundY, shEnd.x, groundY, pole.color, 3);
        }

        // Light ray from lamp S through pole top to shadow tip
        if (p1.showRays) {
          drawLine(ctx, lampTop.x, lampTop.y, shEnd.x, groundY, pal.amber, 2, [6, 4]);
        }
        // Highlight backtrace line from shadow tip -> pole top -> lamp S
        if (p1.showBacktrace) {
          drawLine(ctx, shEnd.x, groundY, lampTop.x, lampTop.y, pal.rose, 1.8, [3, 4]);
        }

        // Pole
        drawLine(ctx, foot.x, groundY, top.x, top.y, pole.color, 4.5);
        drawHandle(ctx, top.x, top.y, pole.color, '#ffffff', 7.5);
        drawHandle(ctx, shEnd.x, groundY, pal.rose, '#ffffff', 4.5);

        drawLabel(ctx, `${pole.top}(高${fmt(hEff, 1)}m)`, top.x, top.y - 17, pole.color, 'center', 'middle', '700 13px system-ui, sans-serif');
        const midX = (foot.x + shEnd.x) * 0.5;
        drawLabel(ctx, isZero ? '影长 0m' : `${pole.shLabel} 影${fmt(shLen, 2)}m`, midX, groundY - 14, pal.text, 'center', 'middle', '700 12px system-ui, sans-serif');

        shInfo.push({ pole, hEff, dx: Math.abs(dx), shLen, dirText, sign: dx === 0 ? 0 : Math.sign(dx) });
      });

      const opposite = shInfo[0].sign * shInfo[1].sign < 0;
      if (underLamp) {
        snapped = true;
        snapMsg = '🧲 已磁吸到路灯正下方！光线竖直向下，影长缩为 0 m，再往前走影子就会瞬间反转！';
      } else if (opposite) {
        snapped = true;
        snapMsg = '⚡ 两根标杆分立路灯两侧，影子方向相反！这是“必为中心投影”的一眼铁证！';
      } else {
        snapMsg = '🧲 拖动路灯 S 或拖动标杆 A/C 穿过路灯正下方，观察影子反转与逆向交点！';
      }

      const inv = byId('proj1-invariants');
      if (inv) {
        const s1 = shInfo[0];
        const s2 = shInfo[1];
        const r1 = s1.shLen > 0.01 ? fmt(s1.hEff / s1.shLen, 2) : '∞';
        const r2 = s2.shLen > 0.01 ? fmt(s2.hEff / s2.shLen, 2) : '∞';
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">标杆 AB 影子</div><div class="inv-val">${fmt(s1.shLen, 2)}m (${s1.dirText})</div></div>
          <div class="inv-card"><div class="inv-label">标杆 CD 影子</div><div class="inv-val">${fmt(s2.shLen, 2)}m (${s2.dirText})</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">高/影比不再相等</div><div class="inv-val">${r1} vs ${r2}</div></div>
        `;
      }
      const box = byId('proj1-insight-box');
      if (box) {
        box.innerHTML = `
          <strong>💡 中心投影（路灯点光源）两大核心规律：</strong><br/>
          1. <strong>逆向定位光源</strong>：把两根杆的“影端 → 杆顶”连线向空中延长，<strong>交点就是唯一的点光源 S</strong>！<br/>
          2. <strong>远长近短 + 相似公式</strong>：走近路灯影变短（正下方影长为 0），远离路灯影变长，精确满足 <code>h / H = 影长 / (水平距 + 影长)</code>。
        `;
      }
    }

    const snapEl = byId('proj1-snap-badge');
    if (snapEl) {
      snapEl.textContent = snapMsg;
      snapEl.className = `snap-badge ${snapped ? 'is-snapped' : 'is-idle'}`;
    }
  }

  function initProjStage1() {
    const canvas = byId('canvas-proj1');
    if (!canvas) return;

    const sunWrap = byId('proj1-sun-wrap');
    const lampWrap = byId('proj1-lamp-wrap');
    const sunSlider = byId('proj1-sun-angle');
    const sunVal = byId('proj1-sun-val');
    const lampHSlider = byId('proj1-lamp-h');
    const lampHVal = byId('proj1-lamp-h-val');

    function syncControls() {
      if (sunWrap) sunWrap.classList.toggle('hidden', p1.mode !== 'parallel');
      if (lampWrap) lampWrap.classList.toggle('hidden', p1.mode !== 'central');
      if (sunSlider) sunSlider.value = String(p1.sunAngle);
      if (sunVal) sunVal.textContent = `${fmt(p1.sunAngle, 0)}°`;
      if (lampHSlider) lampHSlider.value = String(p1.lampH);
      if (lampHVal) lampHVal.textContent = `${fmt(p1.lampH, 1)} m`;
      document.querySelectorAll('.proj1-mode-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-proj1-mode') === p1.mode);
      });
    }

    document.querySelectorAll('.proj1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        p1.mode = btn.getAttribute('data-proj1-mode') || 'parallel';
        syncControls();
        drawProjStage1();
      });
    });

    sunSlider?.addEventListener('input', () => {
      let v = parseFloat(sunSlider.value);
      if (Math.abs(v - 45) <= 2) v = 45;
      p1.sunAngle = v;
      if (sunVal) sunVal.textContent = `${fmt(v, 0)}°`;
      drawProjStage1();
    });

    lampHSlider?.addEventListener('input', () => {
      p1.lampH = parseFloat(lampHSlider.value);
      if (lampHVal) lampHVal.textContent = `${fmt(p1.lampH, 1)} m`;
      drawProjStage1();
    });

    const btnRays = byId('btn-proj1-rays');
    btnRays?.addEventListener('click', () => {
      p1.showRays = !p1.showRays;
      btnRays.classList.toggle('is-active', p1.showRays);
      drawProjStage1();
    });

    byId('btn-proj1-preset-45')?.addEventListener('click', () => {
      p1.mode = 'parallel';
      p1.sunAngle = 45;
      p1.pole1X = -4.5;
      p1.pole1H = 3.2;
      p1.pole2X = 1.6;
      p1.pole2H = 2.0;
      syncControls();
      drawProjStage1();
    });

    byId('btn-proj1-preset-opp')?.addEventListener('click', () => {
      p1.mode = 'central';
      p1.lampX = 0.0;
      p1.lampH = 5.4;
      p1.pole1X = -3.0;
      p1.pole1H = 2.4;
      p1.pole2X = 2.6;
      p1.pole2H = 1.8;
      p1.showBacktrace = true;
      syncControls();
      drawProjStage1();
    });

    byId('btn-proj1-preset-zero')?.addEventListener('click', () => {
      p1.mode = 'central';
      p1.lampX = -0.5;
      p1.lampH = 5.4;
      p1.pole1X = -0.5;
      p1.pole1H = 2.2;
      p1.pole2X = 3.2;
      p1.pole2H = 1.8;
      syncControls();
      drawProjStage1();
    });

    // Pointer dragging on canvas
    function onDown(e) {
      const pos = getCanvasPos(canvas, e);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const t1 = p1WorldToScreen(p1.pole1X, p1.mode === 'central' ? Math.min(p1.pole1H, p1.lampH - 0.6) : p1.pole1H, w, h);
      const t2 = p1WorldToScreen(p1.pole2X, p1.mode === 'central' ? Math.min(p1.pole2H, p1.lampH - 0.6) : p1.pole2H, w, h);
      const candidates = [
        { id: 'pole1', d: Math.hypot(pos.x - t1.x, pos.y - t1.y) },
        { id: 'pole2', d: Math.hypot(pos.x - t2.x, pos.y - t2.y) },
      ];
      if (p1.mode === 'central') {
        const ls = p1WorldToScreen(p1.lampX, p1.lampH, w, h);
        candidates.push({ id: 'lamp', d: Math.hypot(pos.x - ls.x, pos.y - ls.y) });
      }
      candidates.sort((a, b) => a.d - b.d);
      if (candidates[0].d <= 28) {
        p1.dragTarget = candidates[0].id;
        if (e.cancelable) e.preventDefault();
      }
    }

    function onMove(e) {
      if (!p1.dragTarget) return;
      if (e.cancelable) e.preventDefault();
      const pos = getCanvasPos(canvas, e);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const { wx, wy } = p1ScreenToWorld(pos.x, pos.y, w, h);
      if (p1.dragTarget === 'lamp') {
        p1.lampX = clamp(wx, -6.0, 6.0);
        p1.lampH = clamp(wy, 3.6, 7.2);
        if (lampHSlider) lampHSlider.value = String(p1.lampH);
        if (lampHVal) lampHVal.textContent = `${fmt(p1.lampH, 1)} m`;
      } else if (p1.dragTarget === 'pole1') {
        let nx = clamp(wx, -7.2, 6.5);
        if (p1.mode === 'central' && Math.abs(nx - p1.lampX) < 0.25) nx = p1.lampX;
        p1.pole1X = nx;
        p1.pole1H = clamp(wy, 1.0, p1.mode === 'central' ? p1.lampH - 0.6 : 5.2);
      } else if (p1.dragTarget === 'pole2') {
        let nx = clamp(wx, -7.2, 6.5);
        if (p1.mode === 'central' && Math.abs(nx - p1.lampX) < 0.25) nx = p1.lampX;
        p1.pole2X = nx;
        p1.pole2H = clamp(wy, 1.0, p1.mode === 'central' ? p1.lampH - 0.6 : 5.2);
      }
      drawProjStage1();
    }

    function onUp() {
      p1.dragTarget = null;
    }

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    syncControls();
    drawProjStage1();
  }

  /* ==========================================================================
     STAGE 2: 基本几何体 3D 旋转 <-> 标准三视图九字口诀 & 虚实线打假
     ========================================================================== */
  const p2 = {
    shape: 'prism_front', // 'cylinder_v' | 'cylinder_h' | 'cone' | 'prism_front' | 'prism_back' | 'combo'
    yaw: 32,              // degrees (-180..180)
    pitch: 24,            // degrees (0..85)
    showAlign: true,      // 长对正 / 高平齐 / 宽相等 alignment guides
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  const SHAPE_META = {
    prism_front: {
      name: '正三棱柱（棱朝前）',
      L: 6, W: 5.2, H: 6,
      frontNote: '矩形 + 中间【实线】（棱在正面看得见）',
      leftNote: '矩形（宽度 = 三角形高）',
      topNote: '等边三角形（尖朝下）',
      trap: '实线 vs 虚线对比！把棱转到背面（点“棱朝后”）看主视图中线瞬间变虚线！',
    },
    prism_back: {
      name: '正三棱柱（棱朝后）',
      L: 6, W: 5.2, H: 6,
      frontNote: '矩形 + 中间【虚线】（棱被挡住画虚线！）',
      leftNote: '矩形（宽度 = 三角形高）',
      topNote: '等边三角形（尖朝上）',
      trap: '⚡ 易错高发！看得见的棱画实线，被物体挡住的棱必须画【虚线】！',
    },
    cone: {
      name: '直圆锥（竖放）',
      L: 6, W: 6, H: 7,
      frontNote: '等腰三角形（底=2r，高=h）',
      leftNote: '全等等腰三角形',
      topNote: '圆 + 【实心圆心点】（顶点投影绝对不能漏！）',
      trap: '⚡ 上海中考必坑点：圆锥俯视图中间必须点出【圆心点】，漏点直接判错（与球体区别）！',
    },
    cylinder_v: {
      name: '圆柱（竖放）',
      L: 6, W: 6, H: 7,
      frontNote: '矩形（长=底面直径 2r，高=h）',
      leftNote: '全等矩形',
      topNote: '圆（无圆心点！）',
      trap: '圆柱竖放时主视图和左视图都是矩形，俯视图是空心圆（中间没有顶点，不画点）。',
    },
    cylinder_h: {
      name: '圆柱（横卧）',
      L: 7, W: 5, H: 5,
      frontNote: '矩形（长=母线长，高=直径）',
      leftNote: '圆形（看端面！）',
      topNote: '矩形（长=母线长，宽=直径）',
      trap: '同一个圆柱躺平后，圆形跑到【左视图】去了，主视图与俯视图变成了全等矩形！',
    },
    combo: {
      name: '组合体（长方体底座 + 圆柱）',
      L: 7, W: 5, H: 7,
      frontNote: '下矩形 + 上矩形（无隐藏线）',
      leftNote: '下矩形 + 上矩形（高平齐！）',
      topNote: '矩形内套圆（注意居中对称）',
      trap: '组合体读数全靠九字口诀：从主/俯读长，从主/左读高，从俯/左读宽！',
    },
  };

  function proj3D(x, y, z, yawDeg, pitchDeg, cx, cy, s) {
    // x: right, y: up, z: toward viewer
    const yr = deg2rad(yawDeg);
    const pr = deg2rad(pitchDeg);
    const x1 = x * Math.cos(yr) + z * Math.sin(yr);
    const z1 = -x * Math.sin(yr) + z * Math.cos(yr);
    const y2 = y * Math.cos(pr) - z1 * Math.sin(pr);
    const z2 = y * Math.sin(pr) + z1 * Math.cos(pr);
    return { sx: cx + x1 * s, sy: cy - y2 * s, depth: z2 };
  }

  function draw3DShape(ctx, cx, cy, scale, pal) {
    const yaw = p2.yaw;
    const pitch = p2.pitch;
    const P = (x, y, z) => proj3D(x, y, z, yaw, pitch, cx, cy, scale);

    function drawPoly(pts, fill, stroke, lineW = 2, dash = null) {
      ctx.save();
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.sx, pt.sy) : ctx.lineTo(pt.sx, pt.sy)));
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineW;
        if (dash) ctx.setLineDash(dash);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawBox(x0, x1, y0, y1, z0, z1, fills, stroke) {
      const v = [
        P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0),
        P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1),
      ];
      const faces = [
        { idx: [0, 1, 2, 3], fill: fills[2] }, // back
        { idx: [4, 5, 6, 7], fill: fills[1] }, // front
        { idx: [0, 4, 7, 3], fill: fills[2] }, // left
        { idx: [1, 5, 6, 2], fill: fills[1] }, // right
        { idx: [3, 2, 6, 7], fill: fills[0] }, // top
        { idx: [0, 1, 5, 4], fill: fills[2] }, // bottom
      ];
      faces.forEach((f) => {
        f.pts = f.idx.map((i) => v[i]);
        f.depth = f.pts.reduce((a, b) => a + b.depth, 0) / 4;
      });
      faces.sort((a, b) => a.depth - b.depth);
      faces.forEach((f) => drawPoly(f.pts, f.fill, stroke, 1.8));
    }

    function drawCylinder(rad, y0, y1, horizontal, fillSide, fillCap, stroke) {
      const N = 36;
      const ringA = [];
      const ringB = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        if (!horizontal) {
          ringA.push(P(rad * Math.cos(a), y0, rad * Math.sin(a)));
          ringB.push(P(rad * Math.cos(a), y1, rad * Math.sin(a)));
        } else {
          ringA.push(P(y0, rad * Math.sin(a), rad * Math.cos(a)));
          ringB.push(P(y1, rad * Math.sin(a), rad * Math.cos(a)));
        }
      }
      const dA = ringA.reduce((s, q) => s + q.depth, 0) / N;
      const dB = ringB.reduce((s, q) => s + q.depth, 0) / N;
      const backRing = dA < dB ? ringA : ringB;
      const frontRing = dA < dB ? ringB : ringA;

      // Side strips sorted by depth
      const quads = [];
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        const pts = [ringA[i], ringA[j], ringB[j], ringB[i]];
        quads.push({ pts, depth: (pts[0].depth + pts[1].depth + pts[2].depth + pts[3].depth) / 4 });
      }
      quads.sort((a, b) => a.depth - b.depth);
      drawPoly(backRing, fillCap, stroke, 1.4, [4, 4]);
      quads.forEach((q) => drawPoly(q.pts, fillSide, null));
      // Outer silhouette lines of cylinder
      let minI = 0, maxI = 0;
      for (let i = 1; i < N; i++) {
        if (!horizontal) {
          if (ringA[i].sx < ringA[minI].sx) minI = i;
          if (ringA[i].sx > ringA[maxI].sx) maxI = i;
        } else {
          if (ringA[i].sy < ringA[minI].sy) minI = i;
          if (ringA[i].sy > ringA[maxI].sy) maxI = i;
        }
      }
      drawLine(ctx, ringA[minI].sx, ringA[minI].sy, ringB[minI].sx, ringB[minI].sy, stroke, 2);
      drawLine(ctx, ringA[maxI].sx, ringA[maxI].sy, ringB[maxI].sx, ringB[maxI].sy, stroke, 2);
      drawPoly(frontRing, fillCap, stroke, 2);
    }

    if (p2.shape === 'prism_front' || p2.shape === 'prism_back') {
      const sign = p2.shape === 'prism_front' ? 1 : -1; // +z is toward viewer (front)
      const r = 1.65;
      const zApex = sign * 1.35;
      const zBase = -sign * 0.95;
      const bot = [P(-r, -1.5, zBase), P(r, -1.5, zBase), P(0, -1.5, zApex)];
      const top = [P(-r, 1.5, zBase), P(r, 1.5, zBase), P(0, 1.5, zApex)];

      const faces = [
        { pts: [bot[0], bot[1], top[1], top[0]], fill: pal.blueFill },
        { pts: [bot[1], bot[2], top[2], top[1]], fill: pal.emeraldFill },
        { pts: [bot[2], bot[0], top[0], top[2]], fill: pal.amberFill },
        { pts: bot, fill: pal.blueFill },
        { pts: top, fill: pal.violetFill },
      ];
      faces.forEach((f) => {
        f.depth = f.pts.reduce((a, b) => a + b.depth, 0) / f.pts.length;
      });
      faces.sort((a, b) => a.depth - b.depth);
      faces.forEach((f) => drawPoly(f.pts, f.fill, pal.blue, 2));
      // Highlight the special apex vertical edge!
      const apexHidden = top[2].depth < (top[0].depth + top[1].depth) * 0.5 - 0.1;
      drawLine(ctx, bot[2].sx, bot[2].sy, top[2].sx, top[2].sy, pal.rose, 3, apexHidden ? [6, 5] : null);
    } else if (p2.shape === 'cone') {
      const N = 36;
      const rad = 1.55;
      const apex = P(0, 1.75, 0);
      const base = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        base.push(P(rad * Math.cos(a), -1.55, rad * Math.sin(a)));
      }
      const tris = [];
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        const pts = [base[i], base[j], apex];
        tris.push({ pts, depth: (base[i].depth + base[j].depth + apex.depth) / 3 });
      }
      tris.sort((a, b) => a.depth - b.depth);
      drawPoly(base, pal.amberFill, pal.blue, 1.8);
      tris.forEach((t) => drawPoly(t.pts, pal.blueFill, null));
      let minI = 0, maxI = 0;
      for (let i = 1; i < N; i++) {
        if (base[i].sx < base[minI].sx) minI = i;
        if (base[i].sx > base[maxI].sx) maxI = i;
      }
      drawLine(ctx, base[minI].sx, base[minI].sy, apex.sx, apex.sy, pal.blue, 2.2);
      drawLine(ctx, base[maxI].sx, base[maxI].sy, apex.sx, apex.sy, pal.blue, 2.2);
      drawHandle(ctx, apex.sx, apex.sy, pal.rose, '#ffffff', 4.5);
    } else if (p2.shape === 'cylinder_v') {
      drawCylinder(1.45, -1.6, 1.6, false, pal.blueFill, pal.emeraldFill, pal.blue);
    } else if (p2.shape === 'cylinder_h') {
      drawCylinder(1.25, -1.75, 1.75, true, pal.blueFill, pal.emeraldFill, pal.blue);
    } else if (p2.shape === 'combo') {
      drawBox(-1.75, 1.75, -1.65, -0.35, -1.25, 1.25, [pal.cubeTop, pal.cubeLeft, pal.cubeRight], pal.cubeStroke);
      drawCylinder(0.92, -0.35, 1.65, false, pal.amberFill, pal.emeraldFill, pal.amber);
    }

    // View direction hint arrow ("主视方向")
    const dirA = P(0, -1.8, 2.55);
    const dirB = P(0, -1.8, 1.75);
    drawLine(ctx, dirA.sx, dirA.sy, dirB.sx, dirB.sy, pal.rose, 2.5);
    drawLabel(ctx, '主视方向 →', dirA.sx, dirA.sy + 14, pal.rose, 'center', 'middle', '700 12px system-ui, sans-serif');
  }

  function drawStandardThreeViews(ctx, ox, oy, rw, rh, pal) {
    // Layout inside right half [ox..ox+rw, oy..oy+rh]:
    // Top-left: 主视图 (Front)   Top-right: 左视图 (Left)
    // Bot-left: 俯视图 (Top)     Bot-right: 45° 宽相等辅助折线区
    const m = SHAPE_META[p2.shape];
    const pad = 26;
    const gap = 28;
    const totalUnitsX = m.L + m.W;
    const totalUnitsY = m.H + m.W;
    const u = Math.min((rw - pad * 2 - gap) / totalUnitsX, (rh - pad * 2 - gap - 22) / totalUnitsY);

    const fW = m.L * u;
    const fH = m.H * u;
    const lW = m.W * u;
    const lH = m.H * u;
    const tW = m.L * u;
    const tH = m.W * u;

    const fx = ox + (rw - (fW + gap + lW)) * 0.5;
    const fy = oy + 26;
    const lx = fx + fW + gap;
    const ly = fy;
    const tx = fx;
    const ty = fy + fH + gap;

    // 9-character alignment guide lines ("主俯长对正、主左高平齐、俯左宽相等")
    if (p2.showAlign) {
      // 主俯长对正 (blue vertical)
      drawLine(ctx, fx, fy + fH, tx, ty, pal.blue, 1.5, [4, 4]);
      drawLine(ctx, fx + fW, fy + fH, tx + tW, ty, pal.blue, 1.5, [4, 4]);
      drawLabel(ctx, '长对正', fx + fW * 0.5, fy + fH + gap * 0.5, pal.blue, 'center', 'middle', '700 12px system-ui, sans-serif');

      // 主左高平齐 (emerald horizontal)
      drawLine(ctx, fx + fW, fy, lx, ly, pal.emerald, 1.5, [4, 4]);
      drawLine(ctx, fx + fW, fy + fH, lx, ly + lH, pal.emerald, 1.5, [4, 4]);
      drawLabel(ctx, '高平齐', fx + fW + gap * 0.5, fy + fH * 0.5, pal.emerald, 'center', 'middle', '700 12px system-ui, sans-serif');

      // 俯左宽相等 (amber 45° fold line!)
      const cornerX = fx + fW + gap * 0.5;
      const cornerY = fy + fH + gap * 0.5;
      const diagLen = Math.min(lW, tH) + gap * 0.65;
      drawLine(ctx, cornerX, cornerY, cornerX + diagLen, cornerY + diagLen, pal.amber, 1.5, [6, 4]);
      // Top edge of Top view -> 45° line -> Left edge of Left view
      const d1 = ty - cornerY;
      drawLine(ctx, tx + tW, ty, cornerX + d1, ty, pal.amber, 1.4, [3, 3]);
      drawLine(ctx, cornerX + d1, ty, cornerX + d1, ly + lH, pal.amber, 1.4, [3, 3]);
      // Bottom edge of Top view -> 45° line -> Right edge of Left view
      const d2 = ty + tH - cornerY;
      drawLine(ctx, tx + tW, ty + tH, cornerX + d2, ty + tH, pal.amber, 1.4, [3, 3]);
      drawLine(ctx, cornerX + d2, ty + tH, cornerX + d2, ly + lH, pal.amber, 1.4, [3, 3]);
      drawLabel(ctx, '宽相等(45°)', cornerX + diagLen * 0.55, cornerY + diagLen * 0.55 + 16, pal.amber, 'center', 'middle', '700 12px system-ui, sans-serif');
    }

    // View titles
    drawLabel(ctx, '主视图 (从前看)', fx + fW * 0.5, fy - 13, pal.text, 'center', 'middle', '700 12px system-ui, sans-serif');
    drawLabel(ctx, '左视图 (从左看)', lx + lW * 0.5, ly - 13, pal.text, 'center', 'middle', '700 12px system-ui, sans-serif');
    drawLabel(ctx, '俯视图 (从上看)', tx + tW * 0.5, ty + tH + 16, pal.text, 'center', 'middle', '700 12px system-ui, sans-serif');

    function rectView(x, y, w, h, fill, stroke = pal.blue) {
      ctx.save();
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
    }

    if (p2.shape === 'prism_front' || p2.shape === 'prism_back') {
      rectView(fx, fy, fW, fH, pal.blueFill);
      // Center vertical edge: SOLID if front, DASHED if back!
      const isBack = p2.shape === 'prism_back';
      drawLine(ctx, fx + fW * 0.5, fy, fx + fW * 0.5, fy + fH, pal.rose, 2.8, isBack ? [6, 5] : null);
      rectView(lx, ly, lW, lH, pal.emeraldFill, pal.emerald);

      // Top view: equilateral triangle
      ctx.save();
      ctx.beginPath();
      if (!isBack) {
        // Apex points DOWN (toward viewer/front)
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + tW, ty);
        ctx.lineTo(tx + tW * 0.5, ty + tH);
      } else {
        // Apex points UP (toward back)
        ctx.moveTo(tx, ty + tH);
        ctx.lineTo(tx + tW, ty + tH);
        ctx.lineTo(tx + tW * 0.5, ty);
      }
      ctx.closePath();
      ctx.fillStyle = pal.violetFill;
      ctx.fill();
      ctx.strokeStyle = pal.violet;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    } else if (p2.shape === 'cone') {
      // Front & Left: Isosceles triangles
      [
        { x: fx, y: fy, w: fW, h: fH, fill: pal.blueFill, stroke: pal.blue },
        { x: lx, y: ly, w: lW, h: lH, fill: pal.emeraldFill, stroke: pal.emerald },
      ].forEach((b) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(b.x + b.w * 0.5, b.y);
        ctx.lineTo(b.x, b.y + b.h);
        ctx.lineTo(b.x + b.w, b.y + b.h);
        ctx.closePath();
        ctx.fillStyle = b.fill;
        ctx.fill();
        ctx.strokeStyle = b.stroke;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      });
      // Top view: Circle WITH center dot!
      const cx = tx + tW * 0.5;
      const cy = ty + tH * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, tW * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.amberFill;
      ctx.fill();
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = pal.rose;
      ctx.fill();
      ctx.restore();
      drawLabel(ctx, '必画圆心!', cx, cy + 16, pal.rose, 'center', 'middle', '700 12px system-ui, sans-serif');
    } else if (p2.shape === 'cylinder_v') {
      rectView(fx, fy, fW, fH, pal.blueFill, pal.blue);
      rectView(lx, ly, lW, lH, pal.emeraldFill, pal.emerald);
      const cx = tx + tW * 0.5;
      const cy = ty + tH * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, tW * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.amberFill;
      ctx.fill();
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    } else if (p2.shape === 'cylinder_h') {
      rectView(fx, fy, fW, fH, pal.blueFill, pal.blue);
      // Left view is Circle!
      const cx = lx + lW * 0.5;
      const cy = ly + lH * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, lW * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.emeraldFill;
      ctx.fill();
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
      rectView(tx, ty, tW, tH, pal.amberFill, pal.amber);
    } else if (p2.shape === 'combo') {
      // Lower box (H=3) + upper cylinder (H=4, D=3.6)
      const baseH = (3 / 7) * fH;
      const cylH = fH - baseH;
      const cylD = (3.6 / 7) * fW;
      // Front
      rectView(fx, fy + cylH, fW, baseH, pal.blueFill, pal.blue);
      rectView(fx + (fW - cylD) * 0.5, fy, cylD, cylH, pal.amberFill, pal.amber);
      // Left
      rectView(lx, ly + cylH, lW, baseH, pal.emeraldFill, pal.emerald);
      rectView(lx + (lW - cylD) * 0.5, ly, cylD, cylH, pal.amberFill, pal.amber);
      // Top: rect + centered circle
      rectView(tx, ty, tW, tH, pal.blueFill, pal.blue);
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx + tW * 0.5, ty + tH * 0.5, cylD * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.amberFill;
      ctx.fill();
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawProjStage2() {
    const canvas = byId('canvas-proj2');
    const frame = setupCanvas(canvas, 0.58);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    // Split left 44% (3D interactive) | right 56% (Standard 3-views)
    const splitX = Math.round(w * 0.44);
    drawLine(ctx, splitX, 14, splitX, h - 14, pal.grid, 2);

    drawLabel(ctx, '3D 立体可拖拽旋转', splitX * 0.5, 22, pal.muted, 'center', 'middle', '700 12px system-ui, sans-serif');
    draw3DShape(ctx, splitX * 0.5, h * 0.52, Math.min(splitX, h) * 0.16, pal);

    drawStandardThreeViews(ctx, splitX + 8, 12, w - splitX - 16, h - 22, pal);

    const m = SHAPE_META[p2.shape];
    const inv = byId('proj2-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card"><div class="inv-label">主视图（反映长×高）</div><div class="inv-val">${m.frontNote}</div></div>
        <div class="inv-card"><div class="inv-label">左视图（反映宽×高）</div><div class="inv-val">${m.leftNote}</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">俯视图（反映长×宽）</div><div class="inv-val">${m.topNote}</div></div>
      `;
    }
    const box = byId('proj2-insight-box');
    if (box) {
      box.innerHTML = `<strong>🎯 当前几何体：${m.name}</strong><br/>${m.trap}`;
    }
    const snapEl = byId('proj2-snap-badge');
    if (snapEl) {
      let msg = `🔄 当前 3D 视角：水平 ${fmt(p2.yaw, 0)}° · 俯仰 ${fmt(p2.pitch, 0)}°（在左侧画布按住拖拽可自由旋转）`;
      let isSnap = false;
      if (Math.abs(p2.yaw) <= 2 && Math.abs(p2.pitch) <= 2) {
        msg = '🧲 已磁吸【正主视视角】！对比右侧主视图，完全一致！';
        isSnap = true;
      } else if (Math.abs(p2.yaw - 90) <= 2 && Math.abs(p2.pitch) <= 2) {
        msg = '🧲 已磁吸【正左视视角】！对比右侧左视图，完全一致！';
        isSnap = true;
      } else if (Math.abs(p2.pitch - 88) <= 2) {
        msg = '🧲 已磁吸【正俯视视角】！对比右侧俯视图，完全一致！';
        isSnap = true;
      }
      snapEl.textContent = msg;
      snapEl.className = `snap-badge ${isSnap ? 'is-snapped' : 'is-idle'}`;
    }
  }

  function initProjStage2() {
    const canvas = byId('canvas-proj2');
    if (!canvas) return;

    const yawSlider = byId('proj2-yaw');
    const yawVal = byId('proj2-yaw-val');
    const pitchSlider = byId('proj2-pitch');
    const pitchVal = byId('proj2-pitch-val');

    function syncSliders() {
      if (yawSlider) yawSlider.value = String(Math.round(p2.yaw));
      if (yawVal) yawVal.textContent = `${Math.round(p2.yaw)}°`;
      if (pitchSlider) pitchSlider.value = String(Math.round(p2.pitch));
      if (pitchVal) pitchVal.textContent = `${Math.round(p2.pitch)}°`;
    }

    document.querySelectorAll('.proj2-shape-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        p2.shape = btn.getAttribute('data-proj2-shape') || 'prism_front';
        document.querySelectorAll('.proj2-shape-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawProjStage2();
      });
    });

    yawSlider?.addEventListener('input', () => {
      p2.yaw = parseFloat(yawSlider.value);
      syncSliders();
      drawProjStage2();
    });
    pitchSlider?.addEventListener('input', () => {
      p2.pitch = parseFloat(pitchSlider.value);
      syncSliders();
      drawProjStage2();
    });

    const btnAlign = byId('btn-proj2-align');
    btnAlign?.addEventListener('click', () => {
      p2.showAlign = !p2.showAlign;
      btnAlign.classList.toggle('is-active', p2.showAlign);
      drawProjStage2();
    });

    document.querySelectorAll('[data-proj2-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = btn.getAttribute('data-proj2-view');
        if (v === 'iso') { p2.yaw = 32; p2.pitch = 24; }
        else if (v === 'front') { p2.yaw = 0; p2.pitch = 0; }
        else if (v === 'left') { p2.yaw = 90; p2.pitch = 0; }
        else if (v === 'top') { p2.yaw = 0; p2.pitch = 88; }
        syncSliders();
        drawProjStage2();
      });
    });

    function onDown(e) {
      const pos = getCanvasPos(canvas, e);
      if (pos.x <= canvas.clientWidth * 0.46) {
        p2.dragging = true;
        p2.lastX = pos.x;
        p2.lastY = pos.y;
        if (e.cancelable) e.preventDefault();
      }
    }
    function onMove(e) {
      if (!p2.dragging) return;
      if (e.cancelable) e.preventDefault();
      const pos = getCanvasPos(canvas, e);
      const dx = pos.x - p2.lastX;
      const dy = pos.y - p2.lastY;
      p2.lastX = pos.x;
      p2.lastY = pos.y;
      p2.yaw = clamp(p2.yaw + dx * 0.7, -180, 180);
      p2.pitch = clamp(p2.pitch + dy * 0.6, 0, 88);
      syncSliders();
      drawProjStage2();
    }
    function onUp() {
      p2.dragging = false;
    }

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: false });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    syncSliders();
    drawProjStage2();
  }

  /* ==========================================================================
     STAGE 3: 3x3 积木堆叠双向实验室 & 俯视图标数法求“最多/最少”小正方体
     ========================================================================== */
  // grid[r][c]: r = 0 (back row) .. 2 (front row), c = 0 (left col) .. 2 (right col)
  const PUZZLES = {
    free: {
      name: '自由搭建模式',
      desc: '点击下方 3×3 俯视图任意格子增加小正方体高度（0→1→2→3→4 循环），观察 3D 积木与三视图实时联动！',
      locked: false,
      grid: [
        [2, 1, 0],
        [3, 1, 1],
        [1, 0, 2],
      ],
    },
    shanghai_classic: {
      name: '上海期中经典（给定主视图+俯视图）',
      desc: '已知主视图各列最高为 [3, 1, 2]，俯视图有方块的位置已锁定（共 6 格）。试试点击【最多】与【最少】，再手动调整非关键格体验“立体变了但三视图纹丝不动”！',
      locked: true,
      targetFront: [3, 1, 2],
      mask: [
        [1, 1, 1],
        [1, 0, 1],
        [1, 0, 0],
      ],
      grid: [
        [3, 1, 2],
        [3, 0, 2],
        [3, 0, 0],
      ],
    },
    dual_view: {
      name: '中考进阶（给定主视图+左视图）',
      desc: '已知主视图列高 [2, 3, 1]、左视图行高（从后到前）[3, 2, 1]（不锁定俯视图！）。对比【贪心最多】与【对角线保底最少】的惊人差距！',
      locked: true,
      targetFront: [2, 3, 1],
      targetLeft: [3, 2, 1],
      mask: null,
      grid: [
        [2, 3, 1],
        [2, 2, 1],
        [1, 1, 1],
      ],
    },
  };

  const p3 = {
    puzzleKey: 'shanghai_classic',
    grid: PUZZLES.shanghai_classic.grid.map((row) => row.slice()),
  };

  function computeViews(g) {
    const front = [0, 0, 0];
    const left = [0, 0, 0];
    let total = 0;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        front[c] = Math.max(front[c], g[r][c]);
        left[r] = Math.max(left[r], g[r][c]);
        total += g[r][c];
      }
    }
    return { front, left, total };
  }

  function computeMinMaxBounds(puz) {
    if (!puz.locked) return null;
    if (puz.mask && puz.targetFront) {
      // Given front column maxima + exact occupied cells (mask)
      let maxSum = 0;
      let minSum = 0;
      for (let c = 0; c < 3; c++) {
        let cellsInCol = 0;
        for (let r = 0; r < 3; r++) if (puz.mask[r][c]) cellsInCol++;
        if (cellsInCol > 0) {
          maxSum += cellsInCol * puz.targetFront[c];
          minSum += puz.targetFront[c] + (cellsInCol - 1) * 1;
        }
      }
      return { minSum, maxSum };
    }
    if (puz.targetFront && puz.targetLeft) {
      // Max: fill every cell with min(front[c], left[r])
      let maxSum = 0;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          maxSum += Math.min(puz.targetFront[c], puz.targetLeft[r]);
        }
      }
      // Exact minimum via pairing equal heights (or placing max(F, L) efficiently)
      // For 3x3 small arrays, compute exact min by matching counts of each height value h > 0:
      // sum_h h * max(count(F==h), count(L==h))!
      let minSum = 0;
      for (let h = 1; h <= 4; h++) {
        const cf = puz.targetFront.filter((x) => x === h).length;
        const cl = puz.targetLeft.filter((x) => x === h).length;
        minSum += h * Math.max(cf, cl);
      }
      return { minSum, maxSum };
    }
    return null;
  }

  function applyExtremeSolution(kind) {
    const puz = PUZZLES[p3.puzzleKey];
    if (!puz.locked) return;
    const ng = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    if (puz.mask && puz.targetFront) {
      for (let c = 0; c < 3; c++) {
        let placedPeak = false;
        for (let r = 0; r < 3; r++) {
          if (!puz.mask[r][c]) continue;
          if (kind === 'max') {
            ng[r][c] = puz.targetFront[c];
          } else {
            ng[r][c] = placedPeak ? 1 : puz.targetFront[c];
            placedPeak = true;
          }
        }
      }
    } else if (puz.targetFront && puz.targetLeft) {
      if (kind === 'max') {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            ng[r][c] = Math.min(puz.targetFront[c], puz.targetLeft[r]);
          }
        }
      } else {
        // Greedy matching for exact minimum (pair equal values first, then satisfy remaining)
        const usedR = [false, false, false];
        const usedC = [false, false, false];
        for (let h = 4; h >= 1; h--) {
          const rs = [0, 1, 2].filter((r) => !usedR[r] && puz.targetLeft[r] === h);
          const cs = [0, 1, 2].filter((c) => !usedC[c] && puz.targetFront[c] === h);
          const k = Math.min(rs.length, cs.length);
          for (let i = 0; i < k; i++) {
            ng[rs[i]][cs[i]] = h;
            usedR[rs[i]] = true;
            usedC[cs[i]] = true;
          }
          // Any leftover row needing h: place in any column whose targetFront >= h
          for (let i = k; i < rs.length; i++) {
            const cPick = [0, 1, 2].find((c) => puz.targetFront[c] >= h);
            if (cPick !== undefined) ng[rs[i]][cPick] = h;
            usedR[rs[i]] = true;
          }
          // Any leftover col needing h: place in any row whose targetLeft >= h
          for (let i = k; i < cs.length; i++) {
            const rPick = [0, 1, 2].find((r) => puz.targetLeft[r] >= h);
            if (rPick !== undefined) ng[rPick][cs[i]] = h;
            usedC[cs[i]] = true;
          }
        }
      }
    }
    p3.grid = ng;
    renderProj3GridButtons();
    drawProjStage3();
  }

  function drawIsoCube(ctx, cx, cy, size, pal, highlight = false) {
    const dx = size * 0.866;
    const dy = size * 0.48;
    const h = size * 0.92;
    const topFill = highlight ? pal.cubeHiTop : pal.cubeTop;
    const leftFill = highlight ? pal.cubeHiLeft : pal.cubeLeft;
    const rightFill = highlight ? pal.cubeHiRight : pal.cubeRight;

    // Top face
    ctx.beginPath();
    ctx.moveTo(cx, cy - h - dy);
    ctx.lineTo(cx + dx, cy - h);
    ctx.lineTo(cx, cy - h + dy);
    ctx.lineTo(cx - dx, cy - h);
    ctx.closePath();
    ctx.fillStyle = topFill;
    ctx.fill();
    ctx.strokeStyle = pal.cubeStroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Left face
    ctx.beginPath();
    ctx.moveTo(cx - dx, cy - h);
    ctx.lineTo(cx, cy - h + dy);
    ctx.lineTo(cx, cy + dy);
    ctx.lineTo(cx - dx, cy);
    ctx.closePath();
    ctx.fillStyle = leftFill;
    ctx.fill();
    ctx.stroke();

    // Right face
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - h);
    ctx.lineTo(cx, cy - h + dy);
    ctx.lineTo(cx, cy + dy);
    ctx.lineTo(cx + dx, cy);
    ctx.closePath();
    ctx.fillStyle = rightFill;
    ctx.fill();
    ctx.stroke();
  }

  function drawProjStage3() {
    const canvas = byId('canvas-proj3');
    const frame = setupCanvas(canvas, 0.56);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const splitX = Math.round(w * 0.50);
    drawLine(ctx, splitX, 14, splitX, h - 14, pal.grid, 2);

    // Left panel: 3D Isometric Voxel Stack
    const cubeSize = Math.min(splitX / 7.2, h / 8.8);
    const dx = cubeSize * 0.866;
    const dy = cubeSize * 0.48;
    const vz = cubeSize * 0.92;
    const baseCx = splitX * 0.5;
    const baseCy = h * 0.70;

    drawLabel(ctx, '3D 积木立体图（实时同步）', splitX * 0.5, 22, pal.muted, 'center', 'middle', '700 12px system-ui, sans-serif');

    // Draw 3x3 floor tiles first (back to front: r=0..2, c=0..2)
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        // Isometric coordinates: c goes right-down (+dx, +dy), r goes left-down (-dx, +dy)
        // Wait: to keep Left-to-Right matching Front View naturally:
        // Let's map c (left->right) to (+dx, +dy*0.55) and r (back->front) to (-dx*0.75, +dy*1.05)?
        // Standard clean isometric:
        // c (col 0..2, left to right): (+dx, +dy)
        // r (row 0..2, back to front): (-dx, +dy)
        // Then viewer looking from bottom-left sees c=0..2 left-to-right!
        const cx = baseCx + (c - r) * dx;
        const cy = baseCy + (c + r - 2) * dy;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy - dy);
        ctx.lineTo(cx + dx, cy);
        ctx.lineTo(cx, cy + dy);
        ctx.lineTo(cx - dx, cy);
        ctx.closePath();
        ctx.fillStyle = pal.grid;
        ctx.fill();
        ctx.strokeStyle = pal.axis;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Painter's algorithm: draw back-to-front by (r + c), then layer z = 0..height-1
    for (let sum = 0; sum <= 4; sum++) {
      for (let r = 0; r < 3; r++) {
        const c = sum - r;
        if (c < 0 || c > 2) continue;
        const height = p3.grid[r][c];
        const cx = baseCx + (c - r) * dx;
        const cy = baseCy + (c + r - 2) * dy;
        for (let z = 0; z < height; z++) {
          drawIsoCube(ctx, cx, cy - z * vz, cubeSize, pal, z === height - 1 && height >= 3);
        }
      }
    }

    // Front view arrow indicator on left panel
    const arrStartX = baseCx - 2.3 * dx;
    const arrStartY = baseCy + 2.3 * dy;
    drawLine(ctx, arrStartX, arrStartY, arrStartX + dx * 0.7, arrStartY - dy * 0.7, pal.rose, 2.5);
    drawLabel(ctx, '主视方向 ↗', arrStartX + 4, arrStartY + 14, pal.rose, 'center', 'middle', '700 12px system-ui, sans-serif');

    // Right panel: Front View, Left View, Top View (with numbers!)
    const { front, left, total } = computeViews(p3.grid);
    const puz = PUZZLES[p3.puzzleKey];
    const rw = w - splitX - 24;
    const cell = Math.min(28, Math.floor((rw - 40) / 7), Math.floor((h - 90) / 7.5));
    const rx = splitX + 26;
    const ry = 42;

    // Helper to draw a bar-grid view (width 3 cols, height 4 rows)
    function drawBarView(x0, y0, heights, target, title, fill, stroke) {
      drawLabel(ctx, title, x0 + cell * 1.5, y0 - 13, pal.text, 'center', 'middle', '700 12px system-ui, sans-serif');
      const maxH = 4;
      // Ghost grid
      for (let c = 0; c < 3; c++) {
        for (let k = 0; k < maxH; k++) {
          const bx = x0 + c * cell;
          const by = y0 + (maxH - 1 - k) * cell;
          ctx.strokeStyle = pal.grid;
          ctx.lineWidth = 1;
          ctx.strokeRect(bx, by, cell, cell);
          if (k < heights[c]) {
            ctx.fillStyle = fill;
            ctx.fillRect(bx + 1, by + 1, cell - 2, cell - 2);
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 2;
            ctx.strokeRect(bx + 1, by + 1, cell - 2, cell - 2);
          }
        }
        // Target outline if locked
        if (target && target[c] > 0) {
          const th = target[c] * cell;
          ctx.save();
          ctx.strokeStyle = heights[c] === target[c] ? pal.emerald : pal.rose;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(x0 + c * cell, y0 + (maxH - target[c]) * cell, cell, th);
          ctx.restore();
        }
      }
    }

    drawBarView(rx, ry, front, puz.targetFront || null, '主视图 (各列最高)', pal.blueFill, pal.blue);
    drawBarView(rx + cell * 3 + 26, ry, left, puz.targetLeft || null, '左视图 (各行最高)', pal.emeraldFill, pal.emerald);

    // Top view with numbers (below Front view)
    const ty = ry + cell * 4 + 34;
    drawLabel(ctx, '俯视图（标数法）', rx + cell * 1.5, ty - 13, pal.text, 'center', 'middle', '700 12px system-ui, sans-serif');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const bx = rx + c * cell;
        const by = ty + r * cell;
        const v = p3.grid[r][c];
        ctx.fillStyle = v > 0 ? pal.amberFill : pal.panel;
        ctx.fillRect(bx, by, cell, cell);
        ctx.strokeStyle = v > 0 ? pal.amber : pal.axis;
        ctx.lineWidth = v > 0 ? 2 : 1;
        ctx.strokeRect(bx, by, cell, cell);
        if (v > 0) {
          drawLabel(ctx, String(v), bx + cell * 0.5, by + cell * 0.5 + 1, pal.text, 'center', 'middle', '800 13px system-ui, sans-serif');
        }
      }
    }

    // Check validity if puzzle is locked
    const bounds = computeMinMaxBounds(puz);
    let valid = true;
    let statusText = `共 ${total} 块小正方体`;
    if (puz.locked) {
      if (puz.targetFront && front.some((v, i) => v !== puz.targetFront[i])) valid = false;
      if (puz.targetLeft && left.some((v, i) => v !== puz.targetLeft[i])) valid = false;
      if (puz.mask) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            if ((p3.grid[r][c] > 0) !== (puz.mask[r][c] > 0)) valid = false;
          }
        }
      }
      statusText = valid ? `✅ 符合给定视图（当前 ${total} 块）` : `❌ 与题目给定视图不符！`;
    }

    const inv = byId('proj3-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card is-highlight"><div class="inv-label">当前小正方体总数</div><div class="inv-val">${total} 块</div></div>
        <div class="inv-card"><div class="inv-label">主视图列高</div><div class="inv-val">[ ${front.join(' , ')} ]</div></div>
        <div class="inv-card"><div class="inv-label">${bounds ? '合法极值区间 [最少, 最多]' : '左视图行高'}</div><div class="inv-val">${bounds ? `[ ${bounds.minSum} 块 , ${bounds.maxSum} 块 ]` : `[ ${left.join(' , ')} ]`}</div></div>
      `;
    }
    const snapEl = byId('proj3-snap-badge');
    if (snapEl) {
      let msg = statusText;
      let hi = false;
      if (bounds && valid) {
        if (total === bounds.maxSum) {
          msg = `🏆 已构造出【最多方案】${bounds.maxSum} 块！每格拉满到所在列/行允许的上限！`;
          hi = true;
        } else if (total === bounds.minSum) {
          msg = `🏆 已构造出【最少方案】${bounds.minSum} 块！只保留关键最高柱，其余保底！`;
          hi = true;
        } else {
          msg = `✨ 同三视图多解反例验证成功！当前 ${total} 块（介于 ${bounds.minSum}～${bounds.maxSum} 之间），三视图完全没变！`;
          hi = true;
        }
      }
      snapEl.textContent = msg;
      snapEl.className = `snap-badge ${hi ? 'is-snapped' : 'is-idle'}`;
    }
    const box = byId('proj3-insight-box');
    if (box) {
      box.innerHTML = `<strong>🧱 ${puz.name}</strong><br/>${puz.desc}`;
    }
  }

  function renderProj3GridButtons() {
    const wrap = byId('proj3-grid-pad');
    if (!wrap) return;
    const puz = PUZZLES[p3.puzzleKey];
    let html = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:210px;">';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const v = p3.grid[r][c];
        const lockedEmpty = puz.locked && puz.mask && !puz.mask[r][c];
        html += `<button type="button" class="action-chip ${v > 0 ? 'is-active' : ''}" data-grid-r="${r}" data-grid-c="${c}" ${lockedEmpty ? 'disabled style="opacity:0.35;cursor:not-allowed;justify-content:center;"' : 'style="justify-content:center;font-weight:800;"'}>${lockedEmpty ? '×' : v}</button>`;
      }
    }
    html += '</div>';
    wrap.innerHTML = html;

    wrap.querySelectorAll('button[data-grid-r]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = parseInt(btn.getAttribute('data-grid-r'), 10);
        const c = parseInt(btn.getAttribute('data-grid-c'), 10);
        const maxH = puz.locked && puz.targetFront ? puz.targetFront[c] : 4;
        const minH = puz.locked && puz.mask && puz.mask[r][c] ? 1 : 0;
        let next = p3.grid[r][c] + 1;
        if (next > maxH) next = minH;
        p3.grid[r][c] = next;
        renderProj3GridButtons();
        drawProjStage3();
      });
    });
  }

  function initProjStage3() {
    if (!byId('canvas-proj3')) return;

    document.querySelectorAll('.proj3-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-proj3-puzzle') || 'shanghai_classic';
        p3.puzzleKey = key;
        p3.grid = PUZZLES[key].grid.map((row) => row.slice());
        document.querySelectorAll('.proj3-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        const extBtns = byId('proj3-extreme-btns');
        if (extBtns) extBtns.classList.toggle('hidden', !PUZZLES[key].locked);
        renderProj3GridButtons();
        drawProjStage3();
      });
    });

    byId('btn-proj3-max')?.addEventListener('click', () => applyExtremeSolution('max'));
    byId('btn-proj3-min')?.addEventListener('click', () => applyExtremeSolution('min'));
    byId('btn-proj3-clear')?.addEventListener('click', () => {
      if (PUZZLES[p3.puzzleKey].locked) {
        p3.grid = PUZZLES[p3.puzzleKey].grid.map((row) => row.slice());
      } else {
        p3.grid = [
          [0, 0, 0],
          [0, 0, 0],
          [0, 0, 0],
        ];
      }
      renderProj3GridButtons();
      drawProjStage3();
    });

    renderProj3GridButtons();
    drawProjStage3();
  }

  /* ==========================================================================
     STAGE 4: 5 道上海九上/中考高频母题诊所
     ========================================================================== */
  const PROJ_CLINIC = [
    {
      title: '题 1 · 太阳光平行投影（含墙面折影防坑）',
      badge: '平行投影 · 相似转化',
      stem: '同一时刻，高 1.6 m 的测杆在平地上的影长为 2 m。此时测得一座旗杆落在平地上的影长为 10 m，另有 2 m 高的影子投射在了竖直教学楼墙面上，求旗杆总高。',
      hint: '把墙上 2 m 影子想成“一根高 2 m 的竖直标杆”，剩下的 10 m 平地影子对应的高度按 1.6:2 计算，最后相加！',
      svg: `<svg viewBox="0 0 320 145" style="width:100%;max-width:340px;height:auto;">
        <line x1="20" y1="120" x2="295" y2="120" stroke="#64748b" stroke-width="2"/>
        <line x1="70" y1="120" x2="70" y2="22" stroke="#3b82f6" stroke-width="4"/>
        <line x1="240" y1="120" x2="240" y2="55" stroke="#94a3b8" stroke-width="4"/>
        <line x1="240" y1="120" x2="240" y2="92" stroke="#f59e0b" stroke-width="5"/>
        <line x1="70" y1="120" x2="240" y2="120" stroke="#f59e0b" stroke-width="4"/>
        <line x1="70" y1="22" x2="240" y2="92" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 4"/>
        <line x1="70" y1="92" x2="240" y2="92" stroke="#10b981" stroke-width="2" stroke-dasharray="4 4"/>
        <text x="54" y="70" fill="#3b82f6" font-size="12" font-weight="700">旗杆</text>
        <text x="155" y="136" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">地影 10m</text>
        <text x="270" y="109" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">墙影 2m</text>
      </svg>`,
      options: ['8 m', '10 m', '12 m', '9.6 m'],
      answer: 1,
      explain: '过墙上影顶作水平辅助线：平地 10 m 影长对应上方旗杆高 = 10 × (1.6 / 2) = 8 m；加上下方墙面直立投影 2 m，旗杆总高 = 8 + 2 = 10 m！（高频易错：直接用 10+2=12 乘比例会算错！）',
    },
    {
      title: '题 2 · 路灯中心投影求影长',
      badge: '中心投影 · 相似三角形',
      stem: '路灯高 H = 6 m，身高 h = 1.5 m 的同学站在距路灯底部 9 m 处，则他在地面上的影长是多少？',
      hint: '设影长为 x m，由“人高 / 灯高 = 影长 / (人灯距 + 影长)”列比例方程！',
      svg: `<svg viewBox="0 0 320 140" style="width:100%;max-width:340px;height:auto;">
        <line x1="20" y1="118" x2="300" y2="118" stroke="#64748b" stroke-width="2"/>
        <line x1="55" y1="118" x2="55" y2="22" stroke="#f59e0b" stroke-width="4"/>
        <circle cx="55" cy="22" r="6" fill="#fbbf24"/>
        <line x1="195" y1="118" x2="195" y2="94" stroke="#3b82f6" stroke-width="4"/>
        <line x1="55" y1="22" x2="242" y2="118" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 4"/>
        <line x1="195" y1="118" x2="242" y2="118" stroke="#e11d48" stroke-width="4"/>
        <text x="36" y="70" fill="#f59e0b" font-size="12" font-weight="700">6m</text>
        <text x="125" y="133" fill="#64748b" font-size="12" font-weight="700" text-anchor="middle">9m</text>
        <text x="220" y="133" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">影长 x</text>
      </svg>`,
      options: ['2.25 m', '3 m', '4 m', '4.5 m'],
      answer: 1,
      explain: '由相似三角形得 1.5 / 6 = x / (9 + x)，即 1/4 = x / (9 + x)，解得 4x = 9 + x ⇒ x = 3 m！（易错点：把分母漏写成 9 而错选 2.25 m！）',
    },
    {
      title: '题 3 · 圆锥 vs 球体俯视图 & 虚实线避坑',
      badge: '三视图规范',
      stem: '下列关于常见几何体三视图的说法中，完全正确的是哪一项？',
      hint: '检查圆锥俯视图的圆心点、圆柱俯视图是否有圆心点，以及被挡住的棱用实线还是虚线。',
      svg: `<svg viewBox="0 0 320 120" style="width:100%;max-width:340px;height:auto;">
        <circle cx="80" cy="60" r="34" fill="rgba(59,130,246,0.14)" stroke="#3b82f6" stroke-width="2.2"/>
        <circle cx="80" cy="60" r="3.5" fill="#e11d48"/>
        <text x="80" y="110" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">圆锥俯视图</text>
        <rect x="190" y="24" width="76" height="68" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-width="2.2"/>
        <line x1="228" y1="24" x2="228" y2="92" stroke="#e11d48" stroke-width="2.5" stroke-dasharray="6 5"/>
        <text x="228" y="110" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">被挡棱画虚线</text>
      </svg>`,
      options: [
        '圆锥的俯视图是一个圆，不需要画圆心',
        '球体的三视图都是圆，且俯视图必须点出圆心',
        '正三棱柱有一条侧棱被背面挡住时，主视图中该棱必须画成虚线',
        '横卧放置的圆柱，主视图、左视图和俯视图都是矩形',
      ],
      answer: 2,
      explain: '看得见的棱画实线，被挡住的棱画虚线，故 C 完全正确！圆锥俯视图必须点出圆心（顶点投影）；球体三视图均为无圆心的圆；横卧圆柱的左视图是圆而非矩形。',
    },
    {
      title: '题 4 · 由主视图和俯视图反推小正方体极值',
      badge: '标数法极值压轴',
      stem: '用若干个完全相同的小正方体搭成几何体，已知主视图从左到右三列高度为 [3, 1, 2]，俯视图共占 6 个格子（三列分别占 3 格、1 格、2 格）。搭成这个几何体最少与最多分别需要几块？',
      hint: '俯视图标数法：每列先在 1 个格子里填上该列主视最高数；求【最多】时该列其余格全填最高数，求【最少】时该列其余格全填 1！',
      svg: `<svg viewBox="0 0 320 128" style="width:100%;max-width:340px;height:auto;">
        <text x="72" y="20" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">主视图 [3,1,2]</text>
        <rect x="36" y="30" width="22" height="66" fill="rgba(59,130,246,0.2)" stroke="#3b82f6" stroke-width="2"/>
        <rect x="58" y="74" width="22" height="22" fill="rgba(59,130,246,0.2)" stroke="#3b82f6" stroke-width="2"/>
        <rect x="80" y="52" width="22" height="44" fill="rgba(59,130,246,0.2)" stroke="#3b82f6" stroke-width="2"/>
        <text x="224" y="20" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">俯视图（6格）</text>
        <rect x="190" y="30" width="22" height="22" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" stroke-width="2"/>
        <rect x="190" y="52" width="22" height="22" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" stroke-width="2"/>
        <rect x="190" y="74" width="22" height="22" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" stroke-width="2"/>
        <rect x="212" y="30" width="22" height="22" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" stroke-width="2"/>
        <rect x="234" y="30" width="22" height="22" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" stroke-width="2"/>
        <rect x="234" y="52" width="22" height="22" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" stroke-width="2"/>
      </svg>`,
      options: ['最少 8 块，最多 12 块', '最少 9 块，最多 14 块', '最少 6 块，最多 14 块', '最少 9 块，最多 12 块'],
      answer: 1,
      explain: '直接套用第三关的俯视图标数法：最多 = 3×3 + 1×1 + 2×2 = 9 + 1 + 4 = 14 块；最少 = (3+1+1) + 1 + (2+1) = 5 + 1 + 3 = 9 块！（欢迎回到第三关亲手点按钮验证！）',
    },
    {
      title: '题 5 · 三视图九字口诀读数算几何体体积',
      badge: '长对正 · 高平齐 · 宽相等',
      stem: '某直立圆柱的主视图是一个长 6 cm、高 8 cm 的矩形，则它的体积是多少？（结果保留 π）',
      hint: '主视图的“长”等于底面圆的直径 2r（不是半径 r！），主视图的“高”等于圆柱的高 h。',
      svg: `<svg viewBox="0 0 320 120" style="width:100%;max-width:340px;height:auto;">
        <rect x="115" y="20" width="76" height="82" fill="rgba(59,130,246,0.16)" stroke="#3b82f6" stroke-width="2.2"/>
        <text x="153" y="114" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">宽 6cm (=直径 2r)</text>
        <text x="218" y="64" fill="#10b981" font-size="12" font-weight="700">高 8cm</text>
      </svg>`,
      options: ['288π cm³', '144π cm³', '72π cm³', '48π cm³'],
      answer: 2,
      explain: '主视图宽 6 cm 即底面直径 2r = 6 ⇒ 半径 r = 3 cm；主视图高即圆柱高 h = 8 cm。因此体积 V = πr²h = π × 3² × 8 = 72π cm³！（高频失分：把直径 6 直接当半径算成 288π！）',
    },
  ];

  const projClinicSolved = new Set();
  let projClinicIdx = 0;

  function renderProjClinic() {
    const pills = byId('proj-clinic-pills');
    const mount = byId('proj-clinic-mount');
    const score = byId('proj-clinic-score');
    if (!pills || !mount) return;
    if (score) score.textContent = `已通关 ${projClinicSolved.size} / ${PROJ_CLINIC.length}`;

    pills.innerHTML = PROJ_CLINIC.map((q, i) => {
      const cls = ['action-chip'];
      if (i === projClinicIdx) cls.push('is-active');
      const mark = projClinicSolved.has(i) ? '✓ ' : '';
      return `<button type="button" class="${cls.join(' ')}" data-proj-q="${i}">${mark}第 ${i + 1} 题</button>`;
    }).join('');

    pills.querySelectorAll('[data-proj-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        projClinicIdx = parseInt(btn.getAttribute('data-proj-q'), 10);
        renderProjClinic();
      });
    });

    const q = PROJ_CLINIC[projClinicIdx];
    mount.innerHTML = `
      <div class="callout-box" style="margin-bottom:12px;">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <strong>${q.title}</strong>
          <span class="action-chip" style="pointer-events:none;">${q.badge}</span>
        </div>
        <p style="margin:6px 0 10px;line-height:1.65;">${q.stem}</p>
        <div style="display:flex;justify-content:center;margin:10px 0;">${q.svg}</div>
        <button type="button" id="proj-clinic-hint-btn" class="action-chip">💡 点亮破题提示</button>
        <div id="proj-clinic-hint-box" class="hidden" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px dashed var(--accent);">${q.hint}</div>
      </div>
      <div class="chip-row" id="proj-clinic-opts" style="margin-bottom:10px;">
        ${q.options.map((opt, idx) => `<button type="button" class="action-chip" data-proj-opt="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`).join('')}
      </div>
      <div id="proj-clinic-fb" class="callout-box hidden"></div>
    `;

    byId('proj-clinic-hint-btn')?.addEventListener('click', () => {
      byId('proj-clinic-hint-box')?.classList.toggle('hidden');
    });

    mount.querySelectorAll('[data-proj-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-proj-opt'), 10);
        const fb = byId('proj-clinic-fb');
        if (!fb) return;
        fb.classList.remove('hidden');
        if (idx === q.answer) {
          projClinicSolved.add(projClinicIdx);
          if (score) score.textContent = `已通关 ${projClinicSolved.size} / ${PROJ_CLINIC.length}`;
          fb.innerHTML = `<strong>✅ 回答正确！</strong> ${q.explain}`;
          btn.classList.add('is-active');
        } else {
          fb.innerHTML = `<strong>❌ 再想想！</strong> 提示：${q.hint}`;
        }
      });
    });
  }

  /* ==========================================================================
     3 组交互式证明/推导脚手架
     ========================================================================== */
  function initProjProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;

    window.mountGeometryProofScaffold('proj1-proof-scaffold', {
      level1: '路灯杆 SO 与人 AB 都垂直于地面，光线 S-A-B′ 成一直线，求证人影 BB′ 与人灯距离 OB 的比例关系。',
      level2: '由 SO ⊥ 地面、AB ⊥ 地面得 AB ∥ SO，在 △SOB′ 中构成经典的“正 A 字相似”模型！',
      level3: '切到上方「💡 中心投影」模式，对照观察 △B′AB ∽ △B′SO，注意分母 OB′ = OB + BB′！',
      steps: [
        { prefix: '∵ AB ⊥ 地面，SO ⊥ 地面，∴ AB ∥ SO，在 △SOB′ 中构成', choices: ['正 A 字相似（△B′AB ∽ △B′SO）', '全等三角形', '等腰三角形'], correct: 0, suffix: '；', feedback: '平行得相似！' },
        { prefix: '∴ 对应边成比例：AB / SO = BB′ /', choices: ['OB', '(OB + BB′)', '(OB − BB′)'], correct: 1, suffix: '；', feedback: '切忌把斜边分母漏写成 OB！' },
        { prefix: '由此可见，当人远离路灯（OB 增大）时，影长 BB′ 将', choices: ['保持不变', '线性变长', '越来越短'], correct: 1, suffix: '。', feedback: '远长近短，路灯正下方影长为 0！' },
      ],
    });

    window.mountGeometryProofScaffold('proj2-proof-scaffold', {
      level1: '立体图形具有长（左右）、宽（前后）、高（上下）三个正交维度，梳理主、俯、左三视图的对应规律。',
      level2: '主视图看【长、高】，俯视图看【长、宽】，左视图看【宽、高】——两两共享一个公共维度！',
      level3: '点开上方「📐 显示九字口诀对齐辅助线」，对照蓝色竖线、绿色横线与橙色 45° 折线！',
      steps: [
        { prefix: '主视图与俯视图左右严格对齐，共同反映物体的“长”，称为', choices: ['主俯长对正', '主左高平齐', '俯左宽相等'], correct: 0, suffix: '；', feedback: '蓝色竖直对齐线！' },
        { prefix: '主视图与左视图上下严格对齐，共同反映物体的“高”，称为', choices: ['主俯长对正', '主左高平齐', '俯左宽相等'], correct: 1, suffix: '；', feedback: '绿色水平对齐线！' },
        { prefix: '若一条几何体的棱被物体本身挡住看不见，在视图中必须画成', choices: ['粗实线', '虚线', '省略不画'], correct: 1, suffix: '。', feedback: '看得见画实线，被挡住画虚线！' },
      ],
    });

    window.mountGeometryProofScaffold('proj3-proof-scaffold', {
      level1: '已知积木的主视图与俯视图，如何快速求搭成该立体图形所需小正方体的【最多】与【最少】块数？',
      level2: '俯视图定底座（有格处高度 ≥ 1），主视图定每列最高高度（该列每格均 ≤ 主视图列高，且至少一格取等）。',
      level3: '点击上方「📌 一键构造最多 / 最少」，观察同一俯视图下的两种极端标数填法！',
      steps: [
        { prefix: '求小正方体【最多】块数时，每一列所有有积木的格子都应填入', choices: ['1', '该列主视图的最大高度', '全图最高值'], correct: 1, suffix: '；', feedback: '贪心拉满不超出主视图上限！' },
        { prefix: '求【最少】块数时，每列只保留 1 个格子达到最高高度，其余有积木的格子全部填入', choices: ['0', '1', '2'], correct: 1, suffix: '；', feedback: '俯视图有格至少 1 块，不能填 0！' },
        { prefix: '同一组三视图能对应不同总块数，根本原因是', choices: ['画图误差', '高柱会遮挡同列/同行较矮的柱子', '俯视图没画圆心'], correct: 1, suffix: '。', feedback: '正投影只记录每列/每行的最大值！' },
      ],
    });
  }

  /* ==========================================================================
     STAGE NAVIGATION & LIFECYCLE
     ========================================================================== */
  function redrawProjAll() {
    const pane = byId('topic-pane-proj');
    if (!pane || pane.classList.contains('hidden')) return;
    drawProjStage1();
    drawProjStage2();
    drawProjStage3();
  }

  function initProjNavigation() {
    const tabs = document.querySelectorAll('.proj-stage-tab');
    const sections = document.querySelectorAll('.proj-stage-section');

    function showStage(id) {
      tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('data-proj-stage') === id));
      sections.forEach((s) => s.classList.toggle('hidden', s.id !== id));
      requestAnimationFrame(redrawProjAll);
    }

    tabs.forEach((t) => {
      t.addEventListener('click', () => showStage(t.getAttribute('data-proj-stage')));
    });

    document.querySelectorAll('[data-goto-proj-stage]').forEach((btn) => {
      btn.addEventListener('click', () => showStage(btn.getAttribute('data-goto-proj-stage')));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initProjNavigation();
    initProjStage1();
    initProjStage2();
    initProjStage3();
    renderProjClinic();
    initProjProofScaffolds();
    window.addEventListener('resize', redrawProjAll);
    window.addEventListener('themechange', redrawProjAll);
  });
})();
