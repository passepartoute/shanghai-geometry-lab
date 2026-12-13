/* ============================================================================
   Shanghai Junior High Geometry Interactive Lab — Topic 17
   上海中考 23/25 题压轴：《辅助线模型大合集》
   - Stage 1: 倍长中线 (180°旋转8字全等) & 截长补短 (a+b=c 翻折合体)
   - Stage 2: 手拉手旋转相似 (任意相似比 k · 0°–360° 旋转 · 定比定角)
   - Stage 3: 瓜豆原理 (主从动点双轨迹留痕) & 阿氏圆 (母子相似 PA+k·PB 极值)
   - Stage 4: 5 道上海中考 23/25 题模型辨认高频诊所 + 3 组 ∵/∴ 交互证明脚手架
   ============================================================================ */
(function () {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const deg2rad = (d) => (d * Math.PI) / 180;
  const rad2deg = (r) => (r * 180) / Math.PI;
  const fmt = (v, n = 2) => {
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
      blueFill: light ? 'rgba(37,99,235,0.17)' : 'rgba(96,165,250,0.23)',
      emerald: light ? '#059669' : '#34d399',
      emeraldFill: light ? 'rgba(5,150,105,0.17)' : 'rgba(52,211,153,0.23)',
      amber: light ? '#d97706' : '#fbbf24',
      amberFill: light ? 'rgba(217,119,6,0.19)' : 'rgba(251,191,36,0.24)',
      rose: light ? '#e11d48' : '#fb7185',
      roseFill: light ? 'rgba(225,29,72,0.17)' : 'rgba(251,113,133,0.23)',
      violet: light ? '#7c3aed' : '#a78bfa',
      violetFill: light ? 'rgba(124,58,237,0.17)' : 'rgba(167,139,250,0.23)',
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

  function rotPt(p, o, angRad) {
    const dx = p.x - o.x, dy = p.y - o.y;
    const c = Math.cos(angRad), s = Math.sin(angRad);
    return { x: o.x + dx * c - dy * s, y: o.y + dx * s + dy * c };
  }

  /* ==========================================================================
     STAGE 1: 倍长中线 (180°中心对称) & 截长补短 (a + b = c 翻折)
     ========================================================================== */
  const m1 = {
    mode: 'double_med', // 'double_med' | 'cut_ext'
    pct: 100,           // 0..100 animation slider
    abLen: 8,           // AB length (4..10)
    acLen: 6,           // AC length (3..9)
  };

  function drawM25Stage1() {
    const canvas = byId('canvas-m25-1');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const t = m1.pct / 100;

    if (m1.mode === 'double_med') {
      // Triangle ABC with midpoint D of BC; double AD to E so DE = AD
      // Place D at center (w*0.48, h*0.52), B left-ish, C right-ish, A upper-left
      const D = { x: w * 0.48, y: h * 0.50 };
      const unit = Math.min(w, h) * 0.044;
      const B = { x: D.x - 3.6 * unit, y: D.y + 0.5 * unit };
      const C = { x: D.x + 3.6 * unit, y: D.y - 0.5 * unit };
      // Compute A from m1.abLen & m1.acLen (scaled cleanly)
      const bc = Math.hypot(C.x - B.x, C.y - B.y);
      const ab = clamp(m1.abLen, 4, 10) * unit * 0.92;
      const ac = clamp(m1.acLen, 3, 9) * unit * 0.92;
      // Ensure triangle inequality for clean display
      const cosB = clamp((ab * ab + bc * bc - ac * ac) / (2 * ab * bc), -0.88, 0.88);
      const angBC = Math.atan2(C.y - B.y, C.x - B.x);
      const angBA = angBC - Math.acos(cosB);
      const A = { x: B.x + ab * Math.cos(angBA), y: B.y + ab * Math.sin(angBA) };
      const E = { x: 2 * D.x - A.x, y: 2 * D.y - A.y };

      // Original triangle ABC
      ctx.save();
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath();
      ctx.fillStyle = pal.blueFill; ctx.fill();
      ctx.restore();

      // Rotating copy of △ACD around D by t * 180°!
      const theta = t * Math.PI;
      const rA = rotPt(A, D, theta);
      const rC = rotPt(C, D, theta);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(rA.x, rA.y); ctx.lineTo(rC.x, rC.y); ctx.lineTo(D.x, D.y); ctx.closePath();
      ctx.fillStyle = pal.emeraldFill; ctx.fill();
      ctx.strokeStyle = pal.emerald; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();

      // Extended median AD -> E and BE
      drawLine(ctx, A.x, A.y, B.x, B.y, pal.blue, 2.8);
      drawLine(ctx, A.x, A.y, C.x, C.y, pal.emerald, 2.8);
      drawLine(ctx, B.x, B.y, C.x, C.y, pal.text, 2.2);
      drawLine(ctx, A.x, A.y, D.x, D.y, pal.amber, 2.6);
      if (t > 0.05) {
        drawLine(ctx, D.x, D.y, E.x, E.y, pal.rose, 2.6, [6, 4]);
        drawLine(ctx, B.x, B.y, E.x, E.y, pal.emerald, 2.4, [6, 4]);
      }

      [A, B, C, D].forEach((p) => drawDot(ctx, p.x, p.y, pal.text, '#ffffff', 5.5));
      drawDot(ctx, D.x, D.y, pal.rose, '#ffffff', 6.5);
      if (t > 0.85) {
        drawDot(ctx, E.x, E.y, pal.rose, '#ffffff', 6.5);
        drawLabel(ctx, 'E (DE=AD)', E.x + 36, E.y + 8, pal.rose);
        drawLabel(ctx, `BE = AC = ${fmt(m1.acLen, 1)}`, (B.x + E.x) * 0.5 - 38, (B.y + E.y) * 0.5 + 10, pal.emerald);
      }

      drawLabel(ctx, 'A', A.x, A.y - 16, pal.blue);
      drawLabel(ctx, 'B', B.x - 16, B.y + 4, pal.text);
      drawLabel(ctx, 'C', C.x + 16, C.y, pal.text);
      drawLabel(ctx, 'D (中点)', D.x + 28, D.y - 12, pal.rose);
      drawLabel(ctx, `AB=${fmt(m1.abLen, 1)}`, (A.x + B.x) * 0.5 - 24, (A.y + B.y) * 0.5, pal.blue);
      drawLabel(ctx, `AC=${fmt(m1.acLen, 1)}`, (A.x + C.x) * 0.5 + 24, (A.y + C.y) * 0.5, pal.emerald);

      const lo = Math.abs(m1.abLen - m1.acLen) / 2;
      const hi = (m1.abLen + m1.acLen) / 2;
      const inv = byId('m25-1-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">8 字全等搬边</div><div class="inv-val">BE = AC = ${fmt(m1.acLen, 1)}</div></div>
          <div class="inv-card"><div class="inv-label">在 △ABE 中三边关系</div><div class="inv-val">${fmt(Math.abs(m1.abLen - m1.acLen), 1)} < 2AD < ${fmt(m1.abLen + m1.acLen, 1)}</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">中线 AD 取值范围</div><div class="inv-val">${fmt(lo, 1)} < AD < ${fmt(hi, 1)}</div></div>
        `;
      }
      const box = byId('m25-1-insight');
      if (box) {
        box.innerHTML = `<strong>🔁 倍长中线底层真相：绕中点 D 旋转 180°！</strong><br/>延长中线 <code>AD</code> 至 <code>E</code> 使 <code>DE = AD</code>，必出 <code>△ACD ≅ △EBD (SAS)</code>，把孤立的 <code>AC</code> 和 <code>2AD</code> 全部搬进同一个 <code>△ABE</code> 里！`;
      }
    } else {
      // Cut-and-extend ("截长法"): Angle bisector AD in △ABC with ∠B = 2∠C (or classic ∠A bisector + AB + BD = AC!)
      // Classic: AD bisects ∠BAC, ∠C = 32°, ∠B = 64° => cut AE = AB on AC => △ABD ≅ △AED (SAS) => DE = BD, ∠AED = ∠B = 2∠C => ∠EDC = ∠C => EC = ED = BD => AC = AE + EC = AB + BD!
      const A = { x: w * 0.24, y: 54 };
      const B = { x: w * 0.16, y: h - 54 };
      const C = { x: w * 0.86, y: h - 54 };
      // Point D on BC (angle bisector of ∠A)
      const ab = Math.hypot(B.x - A.x, B.y - A.y);
      const ac = Math.hypot(C.x - A.x, C.y - A.y);
      const ratio = ab / (ab + ac);
      const D = { x: B.x + (C.x - B.x) * ratio, y: B.y };
      // Cut point E on AC with AE = AB!
      const E = { x: A.x + (C.x - A.x) * (ab / ac), y: A.y + (C.y - A.y) * (ab / ac) };

      ctx.save();
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath();
      ctx.fillStyle = pal.grid; ctx.fill();
      ctx.restore();

      // Folding copy of △ABD across bisector AD onto △AED!
      const curB = { x: B.x + (E.x - B.x) * t, y: B.y + (E.y - B.y) * t };
      ctx.save();
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(curB.x, curB.y); ctx.lineTo(D.x, D.y); ctx.closePath();
      ctx.fillStyle = pal.amberFill; ctx.fill();
      ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();

      drawLine(ctx, A.x, A.y, B.x, B.y, pal.blue, 3);
      drawLine(ctx, A.x, A.y, E.x, E.y, pal.blue, 3);
      drawLine(ctx, E.x, E.y, C.x, C.y, pal.emerald, 3);
      drawLine(ctx, B.x, B.y, D.x, D.y, pal.emerald, 3);
      drawLine(ctx, D.x, D.y, C.x, C.y, pal.text, 2.2);
      drawLine(ctx, A.x, A.y, D.x, D.y, pal.rose, 2.6, [6, 4]);
      if (t > 0.25) drawLine(ctx, D.x, D.y, E.x, E.y, pal.amber, 2.4, [5, 4]);

      [A, B, C, D, E].forEach((p) => drawDot(ctx, p.x, p.y, pal.text, '#ffffff', 5.5));
      drawDot(ctx, E.x, E.y, pal.rose, '#ffffff', 6.5);
      drawLabel(ctx, 'A (角平分线)', A.x + 8, A.y - 16, pal.rose);
      drawLabel(ctx, 'B (2α)', B.x - 14, B.y + 16, pal.blue);
      drawLabel(ctx, 'C (α)', C.x + 12, C.y + 16, pal.emerald);
      drawLabel(ctx, 'D', D.x, D.y + 18, pal.rose);
      drawLabel(ctx, 'E (截 AE=AB)', E.x + 28, E.y - 16, pal.rose);
      drawLabel(ctx, 'AE = AB', (A.x + E.x) * 0.5 + 16, (A.y + E.y) * 0.5 - 12, pal.blue);
      drawLabel(ctx, 'EC = ED = BD', (E.x + C.x) * 0.5 + 16, (E.y + C.y) * 0.5 - 14, pal.emerald);

      const inv = byId('m25-1-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">轴对称翻折全等</div><div class="inv-val">△ABD ≅ △AED (SAS)</div></div>
          <div class="inv-card"><div class="inv-label">外角出等腰</div><div class="inv-val">∠AED = 2α ⇒ EC = ED = BD</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">截长结论</div><div class="inv-val">AC = AE + EC = AB + BD</div></div>
        `;
      }
      const box = byId('m25-1-insight');
      if (box) {
        box.innerHTML = `<strong>✂️ 截长补短底层真相：沿角平分线翻折造全等！</strong><br/>要证 <code>a + b = c</code>（即 <code>AB + BD = AC</code>），直接在长边 <code>AC</code> 上截取 <code>AE = AB</code>，把 <code>△ABD</code> 翻折过来重合到 <code>△AED</code>，剩下的 <code>EC</code> 自动变成等腰边 <code>ED = BD</code>！`;
      }
    }
  }

  function initM25Stage1() {
    if (!byId('canvas-m25-1')) return;
    const pctSlider = byId('m25-1-pct');
    const pctVal = byId('m25-1-pct-val');
    const medSliders = byId('m25-1-med-sliders');

    function sync() {
      if (pctVal) pctVal.textContent = `${Math.round(m1.pct)}%`;
      if (medSliders) medSliders.classList.toggle('hidden', m1.mode !== 'double_med');
      byId('m25-1-ab-val').textContent = fmt(m1.abLen, 1);
      byId('m25-1-ac-val').textContent = fmt(m1.acLen, 1);
      document.querySelectorAll('.m25-1-mode-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-m25-1-mode') === m1.mode);
      });
      drawM25Stage1();
    }

    document.querySelectorAll('.m25-1-mode-btn').forEach((b) => {
      b.addEventListener('click', () => { m1.mode = b.getAttribute('data-m25-1-mode') || 'double_med'; sync(); });
    });
    pctSlider?.addEventListener('input', () => { m1.pct = parseFloat(pctSlider.value); sync(); });
    byId('m25-1-ab')?.addEventListener('input', (e) => { m1.abLen = parseFloat(e.target.value); sync(); });
    byId('m25-1-ac')?.addEventListener('input', (e) => { m1.acLen = parseFloat(e.target.value); sync(); });
    sync();
  }

  /* ==========================================================================
     STAGE 2: 手拉手旋转相似（一般相似比 k · 定比定角）
     ========================================================================== */
  const m2 = {
    shape: 'rt45', // 'rt45' (∠O=90°, 1:1) | 'rt30' (∠O=90°, 1:√3) | 'iso60' (∠O=60°, 1:1)
    rotDeg: 38,    // 0..360
    scaleK: 0.65,  // 0.4..1.0
  };

  function drawM25Stage2() {
    const canvas = byId('canvas-m25-2');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const O = { x: w * 0.46, y: h * 0.56 };
    const R = Math.min(w, h) * 0.30;
    let angO = 90, ratioOB = 1.0, shapeName = '双等腰直角△（∠O=90°, OA:OB=1:1）';
    if (m2.shape === 'rt30') {
      angO = 90; ratioOB = 1 / Math.sqrt(3);
      shapeName = '双 30°-60°-90° 直角△（∠O=90°, OA:OB=√3:1）';
    } else if (m2.shape === 'iso60') {
      angO = 60; ratioOB = 1.0;
      shapeName = '双等边△（∠O=60°, OA:OB=1:1）';
    }

    // Large triangle OAB: OA along -155°, OB along -155° + angO
    const baseAng = deg2rad(-150);
    const A = { x: O.x + R * Math.cos(baseAng), y: O.y + R * Math.sin(baseAng) };
    const B = { x: O.x + R * ratioOB * Math.cos(baseAng + deg2rad(angO)), y: O.y + R * ratioOB * Math.sin(baseAng + deg2rad(angO)) };

    // Small similar triangle OCD rotated by m2.rotDeg around O and scaled by m2.scaleK
    const rot = deg2rad(m2.rotDeg);
    const C = { x: O.x + R * m2.scaleK * Math.cos(baseAng + rot), y: O.y + R * m2.scaleK * Math.sin(baseAng + rot) };
    const D = { x: O.x + R * ratioOB * m2.scaleK * Math.cos(baseAng + deg2rad(angO) + rot), y: O.y + R * ratioOB * m2.scaleK * Math.sin(baseAng + deg2rad(angO) + rot) };

    // Shaded triangles OAB & OCD
    ctx.save();
    ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.closePath();
    ctx.fillStyle = pal.blueFill; ctx.fill();
    ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(C.x, C.y); ctx.lineTo(D.x, D.y); ctx.closePath();
    ctx.fillStyle = pal.emeraldFill; ctx.fill();
    ctx.restore();

    // Similar pair △OAC ∽ △OBD shaded lightly!
    drawLine(ctx, O.x, O.y, A.x, A.y, pal.blue, 2.5);
    drawLine(ctx, O.x, O.y, B.x, B.y, pal.blue, 2.5);
    drawLine(ctx, A.x, A.y, B.x, B.y, pal.blue, 2);
    drawLine(ctx, O.x, O.y, C.x, C.y, pal.emerald, 2.5);
    drawLine(ctx, O.x, O.y, D.x, D.y, pal.emerald, 2.5);
    drawLine(ctx, C.x, C.y, D.x, D.y, pal.emerald, 2);

    // Hand-holding lines AC and BD!
    drawLine(ctx, A.x, A.y, C.x, C.y, pal.rose, 3);
    drawLine(ctx, B.x, B.y, D.x, D.y, pal.amber, 3);

    [O, A, B, C, D].forEach((p) => drawDot(ctx, p.x, p.y, pal.text, '#ffffff', 5.5));
    drawDot(ctx, O.x, O.y, pal.violet, '#ffffff', 7);
    drawLabel(ctx, 'O', O.x - 14, O.y + 14, pal.violet);
    drawLabel(ctx, 'A', A.x - 14, A.y - 8, pal.blue);
    drawLabel(ctx, 'B', B.x + 14, B.y - 8, pal.blue);
    drawLabel(ctx, 'C', C.x - 12, C.y + 14, pal.emerald);
    drawLabel(ctx, 'D', D.x + 14, D.y + 14, pal.emerald);

    const lenAC = Math.hypot(C.x - A.x, C.y - A.y);
    const lenBD = Math.hypot(D.x - B.x, D.y - B.y);
    const ratioACBD = lenBD > 1e-4 ? lenAC / lenBD : 0;
    // Angle between lines AC and BD
    const aAC = Math.atan2(C.y - A.y, C.x - A.x);
    const aBD = Math.atan2(D.y - B.y, D.x - B.x);
    let angDiff = Math.abs(rad2deg(aBD - aAC)) % 180;
    if (angDiff > 90 && angO <= 90) angDiff = 180 - angDiff;

    const inv = byId('m25-2-invariants');
    if (inv) {
      inv.innerHTML = `
        <div class="inv-card is-highlight"><div class="inv-label">拉手线比值 AC / BD</div><div class="inv-val">${fmt(ratioACBD, 3)}（恒 = ${fmt(1 / ratioOB, 3)}）</div></div>
        <div class="inv-card is-highlight"><div class="inv-label">AC 与 BD 夹角</div><div class="inv-val">${fmt(angDiff, 1)}°（恒 = ${angO}°）</div></div>
        <div class="inv-card"><div class="inv-label">衍生相似三角形</div><div class="inv-val">△OAC ∽ △OBD (SAS)</div></div>
      `;
    }
    const box = byId('m25-2-insight');
    if (box) {
      box.innerHTML = `<strong>🤝 手拉手旋转相似黄金结论（${shapeName}）：</strong><br/>只要共顶点 <code>O</code> 且 <code>△OAB ∽ △OCD</code>，旋转任意角度都必有 <code>△OAC ∽ △OBD (SAS)</code>！<strong>① AC/BD 恒等于 OA/OB；② AC 与 BD 夹角恒等于顶角 ∠AOB！</strong>`;
    }
  }

  function initM25Stage2() {
    if (!byId('canvas-m25-2')) return;
    const rotS = byId('m25-2-rot'), rotV = byId('m25-2-rot-val');
    const kS = byId('m25-2-k'), kV = byId('m25-2-k-val');

    function sync() {
      if (rotV) rotV.textContent = `${Math.round(m2.rotDeg)}°`;
      if (kV) kV.textContent = `k = ${fmt(m2.scaleK, 2)}`;
      document.querySelectorAll('.m25-2-shape-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-m25-2-shape') === m2.shape);
      });
      drawM25Stage2();
    }

    document.querySelectorAll('.m25-2-shape-btn').forEach((b) => {
      b.addEventListener('click', () => { m2.shape = b.getAttribute('data-m25-2-shape') || 'rt45'; sync(); });
    });
    rotS?.addEventListener('input', () => { m2.rotDeg = parseFloat(rotS.value); sync(); });
    kS?.addEventListener('input', () => { m2.scaleK = parseFloat(kS.value); sync(); });
    sync();
  }

  /* ==========================================================================
     STAGE 3: 瓜豆原理（主从轨迹双留痕）& 阿氏圆（PA + k·PB 母子转化）
     ========================================================================== */
  const m3 = {
    mode: 'guadou', // 'guadou' | 'apollonius'
    angleDeg: 45,   // active angle for P on circle (0..360)
    rotTheta: 90,   // guadou rotation (60 | 90)
    scaleK: 0.7,    // guadou scale
    showLocus: true,
    showMirror: true,
  };

  function drawM25Stage3() {
    const canvas = byId('canvas-m25-3');
    const frame = setupCanvas(canvas, 350);
    if (!frame) return;
    const { ctx, w, h } = frame;
    const pal = palette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    if (m3.mode === 'guadou') {
      // Fixed pivot O, active circle centered at C1 with radius R1, slave Q = O + k * Rot(theta)(P - O)
      const O = { x: w * 0.44, y: h * 0.62 };
      const C1 = { x: O.x - 105, y: O.y - 36 };
      const R1 = 56;
      const th = deg2rad(m3.rotTheta);
      const k = m3.scaleK;

      // Slave circle center C2 & radius R2
      const rawC2 = rotPt(C1, O, th);
      const C2 = { x: O.x + (rawC2.x - O.x) * k, y: O.y + (rawC2.y - O.y) * k };
      const R2 = R1 * k;

      // Active point P on circle C1
      const aP = deg2rad(m3.angleDeg);
      const P = { x: C1.x + R1 * Math.cos(aP), y: C1.y + R1 * Math.sin(aP) };
      const rawQ = rotPt(P, O, th);
      const Q = { x: O.x + (rawQ.x - O.x) * k, y: O.y + (rawQ.y - O.y) * k };

      // Active circle C1
      ctx.save();
      ctx.beginPath(); ctx.arc(C1.x, C1.y, R1, 0, Math.PI * 2);
      ctx.strokeStyle = pal.blue; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();

      // Slave trajectory circle C2 (种豆得豆！)
      if (m3.showLocus) {
        ctx.save();
        ctx.beginPath(); ctx.arc(C2.x, C2.y, R2, 0, Math.PI * 2);
        ctx.fillStyle = pal.emeraldFill; ctx.fill();
        ctx.strokeStyle = pal.emerald; ctx.lineWidth = 2.4; ctx.setLineDash([6, 4]); ctx.stroke();
        ctx.restore();
        drawLine(ctx, O.x, O.y, C1.x, C1.y, pal.blue, 1.5, [4, 4]);
        drawLine(ctx, O.x, O.y, C2.x, C2.y, pal.emerald, 1.5, [4, 4]);
      }

      // OP, OQ, PQ
      drawLine(ctx, O.x, O.y, P.x, P.y, pal.blue, 2.5);
      drawLine(ctx, O.x, O.y, Q.x, Q.y, pal.emerald, 2.5);
      drawLine(ctx, P.x, P.y, Q.x, Q.y, pal.amber, 2, [5, 4]);

      drawDot(ctx, O.x, O.y, pal.violet, '#ffffff', 7);
      drawDot(ctx, C1.x, C1.y, pal.blue, '#ffffff', 4.5);
      drawDot(ctx, C2.x, C2.y, pal.emerald, '#ffffff', 4.5);
      drawDot(ctx, P.x, P.y, pal.blue, '#ffffff', 7.5);
      drawDot(ctx, Q.x, Q.y, pal.rose, '#ffffff', 7.5);

      drawLabel(ctx, '定点 O', O.x, O.y + 18, pal.violet);
      drawLabel(ctx, '主动点 P', P.x, P.y - 16, pal.blue);
      drawLabel(ctx, '从动点 Q', Q.x + 14, Q.y - 16, pal.rose);
      drawLabel(ctx, '主动圆 C₁', C1.x, C1.y + R1 + 16, pal.blue);
      if (m3.showLocus) drawLabel(ctx, `从动圆 C₂ (R₂=${fmt(k, 2)}R₁)`, C2.x + 20, C2.y - R2 - 14, pal.emerald);

      const inv = byId('m25-3-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">旋转角 ∠POQ</div><div class="inv-val">${m3.rotTheta}°（恒定）</div></div>
          <div class="inv-card"><div class="inv-label">缩放比 OQ / OP</div><div class="inv-val">${fmt(k, 2)}（恒定）</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">从动轨迹结论</div><div class="inv-val">圆 → 圆（R₂ = ${fmt(k, 2)}R₁）</div></div>
        `;
      }
      const box = byId('m25-3-insight');
      if (box) {
        box.innerHTML = `<strong>🌱 瓜豆原理核心本质 = 手拉手相似！</strong><br/>只要动点 <code>P</code> 与从动点 <code>Q</code> 相对定点 <code>O</code> 满足<strong>“定夹角 + 定比值”</strong>，则 <code>△OC₁P ∽ △OC₂Q</code>：把主动轨迹的圆心 <code>C₁</code> 绕 <code>O</code> 同样旋转 <code>${m3.rotTheta}°</code> 并缩放 <code>${fmt(k, 2)}</code> 倍，就是从动轨迹圆心 <code>C₂</code>！`;
      }
    } else {
      // Apollonius circle: P on circle (O, r=4), B outside at OB = 8 (so k = r/OB = 0.5), A at (-3, 5)
      // Construct M on OB with OM = r^2 / OB = 16 / 8 = 2! Then △OMP ∽ △OPB => PM = 0.5 * PB!
      // Therefore PA + 0.5*PB = PA + PM >= AM!
      const scale = Math.min((w - 60) / 17, (h - 44) / 11);
      const O = { x: w * 0.40, y: h * 0.58 };
      const Mpt = (wx, wy) => ({ x: O.x + wx * scale, y: O.y - wy * scale });
      const r = 4, dOB = 8, dOM = 2; // k = 0.5
      const A = Mpt(-3.2, 4.4);
      const B = Mpt(dOB, 0);
      const M = Mpt(dOM, 0);

      // Optimal P is intersection of segment AM with circle (O, r)
      // Compute angle of AM intersection for magnetic snap!
      const radP = deg2rad(m3.angleDeg);
      const P = Mpt(r * Math.cos(radP), r * Math.sin(radP));
      // Exact min length AM in world units
      const minLen = Math.hypot(dOM - (-3.2), 0 - 4.4);
      const wxP = r * Math.cos(radP), wyP = r * Math.sin(radP);
      const dPA = Math.hypot(wxP - (-3.2), wyP - 4.4);
      const dPB = Math.hypot(wxP - dOB, wyP - 0);
      const dPM = Math.hypot(wxP - dOM, wyP - 0);
      const val = dPA + 0.5 * dPB;
      const isMin = Math.abs(val - minLen) < 0.08;

      // Circle O
      ctx.save();
      ctx.beginPath(); ctx.arc(O.x, O.y, r * scale, 0, Math.PI * 2);
      ctx.fillStyle = pal.blueFill; ctx.fill();
      ctx.strokeStyle = pal.blue; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();

      drawLine(ctx, O.x, O.y, B.x, B.y, pal.axis, 1.8);
      drawLine(ctx, A.x, A.y, P.x, P.y, pal.blue, 2.8);
      drawLine(ctx, P.x, P.y, B.x, B.y, pal.amber, 2.5, [5, 4]);
      if (m3.showMirror) {
        drawLine(ctx, P.x, P.y, M.x, M.y, pal.emerald, 2.8);
        drawLine(ctx, A.x, A.y, M.x, M.y, pal.rose, 2.4, [6, 4]);
      }

      drawDot(ctx, O.x, O.y, pal.muted, '#ffffff', 5);
      drawDot(ctx, A.x, A.y, pal.blue, '#ffffff', 6.5);
      drawDot(ctx, B.x, B.y, pal.amber, '#ffffff', 6.5);
      if (m3.showMirror) drawDot(ctx, M.x, M.y, pal.emerald, '#ffffff', 6.5);
      drawDot(ctx, P.x, P.y, isMin ? pal.emerald : pal.rose, '#ffffff', 8);

      drawLabel(ctx, 'O (r=4)', O.x - 10, O.y + 18, pal.muted);
      drawLabel(ctx, 'A', A.x - 14, A.y - 8, pal.blue);
      drawLabel(ctx, 'B (OB=8)', B.x, B.y + 18, pal.amber);
      if (m3.showMirror) drawLabel(ctx, 'M (OM=2)', M.x + 8, M.y + 18, pal.emerald);
      drawLabel(ctx, 'P', P.x + 12, P.y - 14, isMin ? pal.emerald : pal.rose);

      const inv = byId('m25-3-invariants');
      if (inv) {
        inv.innerHTML = `
          <div class="inv-card"><div class="inv-label">母子转换 PM / PB</div><div class="inv-val">${fmt(dPM, 2)} / ${fmt(dPB, 2)} = 0.50（恒等!）</div></div>
          <div class="inv-card is-highlight"><div class="inv-label">当前 PA + ½PB</div><div class="inv-val">${fmt(val, 2)}${isMin ? '（最小值!）' : ''}</div></div>
          <div class="inv-card"><div class="inv-label">理论下界 AM</div><div class="inv-val">${fmt(minLen, 2)}（A-P-M共线）</div></div>
        `;
      }
      const box = byId('m25-3-insight');
      if (box) {
        box.innerHTML = `<strong>🎯 阿氏圆（圆上动点加权最值）破题口诀：</strong><br/>在 <code>OB</code> 上取点 <code>M</code> 使 <code>OM / r = r / OB = k = ½</code>（即 <code>OM = 2</code>），由母子相似 <code>△OMP ∽ △OPB</code> 恒得 <code>PM = ½PB</code> ⇒ <code>PA + ½PB = PA + PM ≥ AM</code>，连结 <code>AM</code> 一步秒杀！`;
      }
    }
  }

  function initM25Stage3() {
    if (!byId('canvas-m25-3')) return;
    const angS = byId('m25-3-ang'), angV = byId('m25-3-ang-val');
    const gdWrap = byId('m25-3-guadou-opts');

    function sync() {
      if (angV) angV.textContent = `${Math.round(m3.angleDeg)}°`;
      if (gdWrap) gdWrap.classList.toggle('hidden', m3.mode !== 'guadou');
      document.querySelectorAll('.m25-3-mode-btn').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-m25-3-mode') === m3.mode);
      });
      drawM25Stage3();
    }

    document.querySelectorAll('.m25-3-mode-btn').forEach((b) => {
      b.addEventListener('click', () => { m3.mode = b.getAttribute('data-m25-3-mode') || 'guadou'; sync(); });
    });
    angS?.addEventListener('input', () => { m3.angleDeg = parseFloat(angS.value); sync(); });
    byId('btn-m25-3-th60')?.addEventListener('click', () => { m3.rotTheta = 60; sync(); });
    byId('btn-m25-3-th90')?.addEventListener('click', () => { m3.rotTheta = 90; sync(); });
    byId('btn-m25-3-min')?.addEventListener('click', () => {
      m3.mode = 'apollonius';
      // Angle of intersection of segment AM (A(-3.2,4.4) to M(2,0)) with circle r=4
      // Line: P(t) = (-3.2 + 5.2t, 4.4 - 4.4t); solve x^2+y^2=16 for t in (0,1)
      let bestA = 100;
      let bestErr = 1e9;
      for (let d = 0; d < 360; d += 0.5) {
        const px = 4 * Math.cos(deg2rad(d)), py = 4 * Math.sin(deg2rad(d));
        const val = Math.hypot(px + 3.2, py - 4.4) + 0.5 * Math.hypot(px - 8, py);
        if (val < bestErr) { bestErr = val; bestA = d; }
      }
      m3.angleDeg = bestA;
      if (angS) angS.value = String(Math.round(bestA));
      sync();
    });
    sync();
  }

  /* ==========================================================================
     STAGE 4: 5 道上海中考 23/25 题模型辨认诊所
     ========================================================================== */
  const M25_CLINIC = [
    {
      title: '题 1 · 倍长中线求中线取值范围',
      badge: '倍长中线',
      svg: `<svg viewBox="0 0 280 128" style="width:100%;max-width:300px;height:auto;">
        <polygon points="116,22 50,108 228,108" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="116" y1="22" x2="139" y2="108" stroke="#e11d48" stroke-width="2.8"/>
        <circle cx="139" cy="108" r="4" fill="#e11d48"/>
        <text x="116" y="15" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">A</text>
        <text x="40" y="114" fill="#3b82f6" font-size="12" font-weight="700">B</text>
        <text x="234" y="114" fill="#3b82f6" font-size="12" font-weight="700">C</text>
        <text x="139" y="124" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">D (BC中点)</text>
        <text x="64" y="64" fill="#3b82f6" font-size="12" font-weight="700">AB=8</text>
        <text x="184" y="60" fill="#10b981" font-size="12" font-weight="700">AC=6</text>
        <text x="114" y="76" fill="#e11d48" font-size="12" font-weight="700">AD=?</text>
      </svg>`,
      stem: '在 △ABC 中，AB = 8，AC = 6，AD 是 BC 边上的中线，则中线 AD 的取值范围是？',
      hint: '倍长 AD 至 E 使 DE = AD，在 △ABE 中三边为 AB=8、BE=AC=6、AE=2AD！',
      options: ['2 < AD < 14', '1 < AD < 7', '2 ≤ AD ≤ 14', '3 < AD < 7'],
      answer: 1,
      explain: '由倍长中线构造 8 字全等得 BE = AC = 6，在 △ABE 中 8 − 6 < 2AD < 8 + 6 ⇒ 2 < 2AD < 14 ⇒ 1 < AD < 7！',
    },
    {
      title: '题 2 · 截长补短条件识别',
      badge: '截长补短',
      svg: `<svg viewBox="0 0 280 126" style="width:100%;max-width:300px;height:auto;">
        <polygon points="82,22 46,104 236,104" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="82" y1="22" x2="112" y2="104" stroke="#e11d48" stroke-width="2.4" stroke-dasharray="5 4"/>
        <text x="82" y="15" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">A (AD平分∠A)</text>
        <text x="36" y="108" fill="#3b82f6" font-size="12" font-weight="700">B</text>
        <text x="112" y="120" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">D</text>
        <text x="242" y="108" fill="#3b82f6" font-size="12" font-weight="700">C</text>
        <text x="180" y="54" fill="#10b981" font-size="12" font-weight="700">求证 AB + BD = AC</text>
      </svg>`,
      stem: '证明题要求求证“线段 AB + BD = AC”，且已知 AD 平分 ∠BAC。最优先尝试的辅助线方法是？',
      hint: '看见“a + b = c”+“角平分线”，立刻联想在长边上截取一段等于短边造对称全等！',
      options: ['连接 BC 中点作中位线', '在 AC 上截取 AE = AB，连接 DE', '过 A 作 BC 的垂线', '以 AC 为直径作圆'],
      answer: 1,
      explain: '在长边 AC 上截取 AE = AB（截长法），配合角平分线立刻得 △ABD ≅ △AED (SAS)，把 AB + BD 转化为证明 EC = ED！',
    },
    {
      title: '题 3 · 手拉手旋转相似的定比定角',
      badge: '手拉手相似',
      svg: `<svg viewBox="0 0 280 132" style="width:100%;max-width:300px;height:auto;">
        <polygon points="122,74 44,54 134,20" fill="rgba(59,130,246,0.16)" stroke="#3b82f6" stroke-width="2.2"/>
        <polygon points="122,74 176,108 194,58" fill="rgba(16,185,129,0.16)" stroke="#10b981" stroke-width="2.2"/>
        <line x1="44" y1="54" x2="176" y2="108" stroke="#e11d48" stroke-width="2.5"/>
        <line x1="134" y1="20" x2="194" y2="58" stroke="#f59e0b" stroke-width="2.5"/>
        <circle cx="122" cy="74" r="4" fill="#7c3aed"/>
        <text x="114" y="92" fill="#7c3aed" font-size="12" font-weight="700">O</text>
        <text x="34" y="52" fill="#3b82f6" font-size="12" font-weight="700">A</text>
        <text x="134" y="14" fill="#3b82f6" font-size="12" font-weight="700" text-anchor="middle">B</text>
        <text x="184" y="120" fill="#10b981" font-size="12" font-weight="700">C</text>
        <text x="206" y="58" fill="#10b981" font-size="12" font-weight="700">D</text>
        <text x="234" y="26" fill="#e11d48" font-size="12" font-weight="700" text-anchor="middle">OA:OB=2:1</text>
      </svg>`,
      stem: '共顶点 O 的两个直角三角形 △OAB ∽ △OCD（∠AOB = ∠COD = 90°），且 OA : OB = 2 : 1。旋转小三角形过程中，连线 AC 与 BD 的比值与夹角始终是？',
      hint: '由 △OAC ∽ △OBD (SAS)，对应边之比 = OA : OB，对应边夹角 = 旋转顶角 ∠AOB！',
      options: ['比值 1:1，夹角 45°', '比值 2:1，夹角 90°', '比值随旋转变化，夹角 90°', '比值 2:1，夹角 60°'],
      answer: 1,
      explain: '因为 OA/OB = OC/OD = 2 且 ∠AOC = ∠BOD，故 △OAC ∽ △OBD 恒成立 ⇒ AC/BD = OA/OB = 2:1，且 AC ⊥ BD（夹角恒 90°）！',
    },
    {
      title: '题 4 · 瓜豆原理求从动点轨迹长度',
      badge: '瓜豆原理',
      svg: `<svg viewBox="0 0 280 132" style="width:100%;max-width:300px;height:auto;">
        <circle cx="88" cy="68" r="34" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" stroke-width="2.2"/>
        <circle cx="192" cy="58" r="34" fill="none" stroke="#10b981" stroke-width="2" stroke-dasharray="5 4"/>
        <line x1="142" y1="112" x2="112" y2="44" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="142" y1="112" x2="188" y2="48" stroke="#e11d48" stroke-width="2.4"/>
        <line x1="112" y1="44" x2="188" y2="48" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="142" cy="112" r="4.5" fill="#7c3aed"/><text x="142" y="126" fill="#7c3aed" font-size="12" font-weight="700" text-anchor="middle">定点 O (60°)</text>
        <circle cx="112" cy="44" r="4.5" fill="#3b82f6"/><text x="104" y="34" fill="#3b82f6" font-size="12" font-weight="700">P(r=4)</text>
        <circle cx="188" cy="48" r="4.5" fill="#e11d48"/><text x="206" y="46" fill="#e11d48" font-size="12" font-weight="700">Q=?</text>
      </svg>`,
      stem: '定点 O，主动点 P 在半径为 4 的圆上运动。若 △OPQ 始终是以 O 为顶点的等边三角形（OP = OQ，∠POQ = 60°），则从动点 Q 运动一周的轨迹长度是？',
      hint: '瓜豆原理：OP = OQ 说明缩放比 k = 1，故从动点轨迹也是半径为 4×1 = 4 的圆！',
      options: ['4π', '8π', '16π', '4√3 π'],
      answer: 1,
      explain: '缩放比 k = OQ/OP = 1，由瓜豆原理得 Q 的轨迹是半径 R₂ = 1 × 4 = 4 的圆，周长 = 2π × 4 = 8π！',
    },
    {
      title: '题 5 · 阿氏圆（圆上加权最值）母子点定位',
      badge: '阿氏圆',
      svg: `<svg viewBox="0 0 300 132" style="width:100%;max-width:320px;height:auto;">
        <circle cx="105" cy="72" r="44" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="105" y1="72" x2="255" y2="72" stroke="#64748b" stroke-width="2"/>
        <line x1="52" y1="22" x2="128" y2="34" stroke="#3b82f6" stroke-width="2.4"/>
        <line x1="128" y1="34" x2="255" y2="72" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="5 4"/>
        <circle cx="105" cy="72" r="3.5" fill="#64748b"/><text x="102" y="92" fill="#64748b" font-size="12" font-weight="700" text-anchor="middle">O(r=6)</text>
        <circle cx="136" cy="72" r="4" fill="#10b981"/><text x="136" y="92" fill="#10b981" font-size="12" font-weight="700" text-anchor="middle">M(?)</text>
        <circle cx="255" cy="72" r="4.5" fill="#f59e0b"/><text x="255" y="92" fill="#f59e0b" font-size="12" font-weight="700" text-anchor="middle">B(OB=9)</text>
        <circle cx="52" cy="22" r="4" fill="#3b82f6"/><text x="38" y="24" fill="#3b82f6" font-size="12" font-weight="700">A</text>
        <circle cx="128" cy="34" r="4.5" fill="#e11d48"/><text x="136" y="24" fill="#e11d48" font-size="12" font-weight="700">P</text>
      </svg>`,
      stem: '点 P 在半径 r = 6 的圆 O 上运动，圆外定点 B 满足 OB = 9，要求 PA + (2/3)PB 的最小值。应在 OB 上取点 M 满足 OM 等于多少？',
      hint: '母子相似条件：OM · OB = r²（或 OM / r = r / OB = 2/3）！',
      options: ['3', '4', '4.5', '6'],
      answer: 1,
      explain: '由 OM · OB = r² ⇒ OM = 6² / 9 = 4！此时 OM/r = 4/6 = 2/3 = r/OB，△OMP ∽ △OPB ⇒ PM = (2/3)PB！',
    },
  ];

  const m25Solved = new Set();
  let m25Idx = 0;

  function renderM25Clinic() {
    const pills = byId('m25-clinic-pills');
    const mount = byId('m25-clinic-mount');
    const score = byId('m25-clinic-score');
    if (!pills || !mount) return;
    if (score) score.textContent = `已通关 ${m25Solved.size} / ${M25_CLINIC.length}`;

    pills.innerHTML = M25_CLINIC.map((q, i) => {
      const cls = ['action-chip'];
      if (i === m25Idx) cls.push('is-active');
      return `<button type="button" class="${cls.join(' ')}" data-m25-q="${i}">${m25Solved.has(i) ? '✓ ' : ''}第 ${i + 1} 题</button>`;
    }).join('');
    pills.querySelectorAll('[data-m25-q]').forEach((b) => {
      b.addEventListener('click', () => { m25Idx = parseInt(b.getAttribute('data-m25-q'), 10); renderM25Clinic(); });
    });

    const q = M25_CLINIC[m25Idx];
    mount.innerHTML = `
      <div class="callout-box" style="margin-bottom:12px;">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <strong>${q.title}</strong>
          <span class="action-chip" style="pointer-events:none;">${q.badge}</span>
        </div>
        <p style="margin:6px 0 10px;line-height:1.65;">${q.stem}</p>
        ${q.svg ? `<div style="display:flex;justify-content:center;margin:10px 0;padding:8px;border-radius:10px;background:var(--content);border:1px solid var(--card-border);">${q.svg}</div>` : ''}
        <button type="button" id="m25-clinic-hint-btn" class="action-chip">💡 点亮破题思路</button>
        <div id="m25-clinic-hint-box" class="hidden" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px dashed var(--accent);">${q.hint}</div>
      </div>
      <div class="chip-row" style="margin-bottom:10px;">
        ${q.options.map((o, i) => `<button type="button" class="action-chip" data-m25-opt="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
      </div>
      <div id="m25-clinic-fb" class="callout-box hidden"></div>
    `;
    byId('m25-clinic-hint-btn')?.addEventListener('click', () => byId('m25-clinic-hint-box')?.classList.toggle('hidden'));
    mount.querySelectorAll('[data-m25-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = parseInt(b.getAttribute('data-m25-opt'), 10);
        const fb = byId('m25-clinic-fb');
        if (!fb) return;
        fb.classList.remove('hidden');
        if (idx === q.answer) {
          m25Solved.add(m25Idx);
          if (score) score.textContent = `已通关 ${m25Solved.size} / ${M25_CLINIC.length}`;
          fb.innerHTML = `<strong>✅ 回答正确！</strong> ${q.explain}`;
          b.classList.add('is-active');
        } else {
          fb.innerHTML = `<strong>❌ 再想想！</strong> ${q.hint}`;
        }
      });
    });
  }

  function initM25ProofScaffolds() {
    if (typeof window.mountGeometryProofScaffold !== 'function') return;
    window.mountGeometryProofScaffold('m25-1-proof-scaffold', {
      level1: '在 △ABC 中，AD 是 BC 边上的中线，求证 |AB − AC|/2 < AD < (AB + AC)/2。',
      level2: '延长 AD 至 E 使 DE = AD，连接 BE，把分散的三条线段集中到 △ABE 中！',
      level3: '先证 △ACD ≅ △EBD (SAS) 得 BE = AC，再用三角形三边关系夹逼 2AD！',
      steps: [
        { prefix: '延长 AD 至 E 使 DE = AD，∵ BD = CD，∠BDE = ∠CDA，∴ △EBD ≅ △ACD（', choices: ['SAS', 'ASA', 'SSS'], correct: 0, suffix: '）；', feedback: '两边夹对顶角！' },
        { prefix: '∴ BE = AC。在 △ABE 中，|AB − BE| < AE < AB + BE，其中 AE =', choices: ['AD', '2AD', '½AD'], correct: 1, suffix: '，两边同除以 2 即证！', feedback: '倍长中线标准结论！' },
      ],
    });
    window.mountGeometryProofScaffold('m25-2-proof-scaffold', {
      level1: '共顶点 O 的 △OAB ∽ △OCD，求证 △OAC ∽ △OBD。',
      level2: '相似三角形自带“两边成比例”和“顶角相等”，加上公共夹角立刻得 ∠AOC = ∠BOD！',
      level3: '用 SAS 相似判定定理直接一步锁定 △OAC ∽ △OBD！',
      steps: [
        { prefix: '∵ △OAB ∽ △OCD，∴ OA / OB = OC / OD，且 ∠AOB = ∠COD ⇒ ∠AOC =', choices: ['∠BOD', '∠OCD', '90°'], correct: 0, suffix: '；', feedback: '同加或同减中间重叠角！' },
        { prefix: '由两组边成比例且夹角相等，得 △OAC ∽ △OBD（', choices: ['AA', 'SAS 相似', 'SSS 相似'], correct: 1, suffix: '），从而 AC/BD = OA/OB！', feedback: '手拉手旋转相似万能定理！' },
      ],
    });
    window.mountGeometryProofScaffold('m25-3-proof-scaffold', {
      level1: '在阿氏圆问题中，点 P 在圆 O(半径 r) 上，定点 B 在圆外，如何把 k·PB (k = r/OB < 1) 转化为单条线段 PM？',
      level2: '在射线 OB 上构造圆内点 M，使 △OMP 与 △OPB 共享角 ∠POB 且夹边成比例！',
      level3: '令 OM / OP = OP / OB，即 OM · OB = r²！',
      steps: [
        { prefix: '在 OB 上取点 M 使 OM = r² / OB，则 OM / OP = OP / OB = k，且 ∠MOP = ∠POB，∴ △OMP ∽', choices: ['△OPB', '△OAB', '△PMB'], correct: 0, suffix: '；', feedback: '母子反演相似！' },
        { prefix: '∴ PM / PB = k ⇒ PA + k·PB = PA + PM ≥', choices: ['AB', 'AM', 'OB'], correct: 1, suffix: '（三点共线取等号）！', feedback: '阿氏圆彻底转化成两点之间线段最短！' },
      ],
    });
  }

  function redrawM25All() {
    const pane = byId('topic-pane-models25');
    if (!pane || pane.classList.contains('hidden')) return;
    drawM25Stage1();
    drawM25Stage2();
    drawM25Stage3();
  }

  function initM25Navigation() {
    const tabs = document.querySelectorAll('.m25-stage-tab');
    const sections = document.querySelectorAll('.m25-stage-section');
    function show(id) {
      tabs.forEach((t) => t.classList.toggle('is-active', t.getAttribute('data-m25-stage') === id));
      sections.forEach((s) => s.classList.toggle('hidden', s.id !== id));
      requestAnimationFrame(redrawM25All);
    }
    tabs.forEach((t) => t.addEventListener('click', () => show(t.getAttribute('data-m25-stage'))));
    document.querySelectorAll('[data-goto-m25-stage]').forEach((b) => {
      b.addEventListener('click', () => show(b.getAttribute('data-goto-m25-stage')));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initM25Navigation();
    initM25Stage1();
    initM25Stage2();
    initM25Stage3();
    renderM25Clinic();
    initM25ProofScaffolds();
    window.addEventListener('resize', redrawM25All);
    window.addEventListener('themechange', redrawM25All);
  });
})();
