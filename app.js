/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题一：全等三角形 —— 从判定本质到四大破题辅助线模型
 */
(function () {
  'use strict';

  // =========================================================================
  // 1. Theme & Canvas Color Helper (live-synced with light/dark mode)
  // =========================================================================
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

  // Geometry drawing helpers
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;

  function drawPoint(ctx, x, y, label, color, opts = {}) {
    const r = opts.radius || 5;
    const isDraggable = !!opts.draggable;
    ctx.save();
    if (isDraggable) {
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
    ctx.strokeStyle = opts.strokeColor || '#ffffff';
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

  function drawPolygonFill(ctx, pts, color, alpha = 0.14) {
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

  function drawTickMarks(ctx, p1, p2, count, color) {
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    const spacing = 5;
    const halfTick = 5.5;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spacing;
      const cx = mx + ux * offset;
      const cy = my + uy * offset;
      ctx.beginPath();
      ctx.moveTo(cx - nx * halfTick, cy - ny * halfTick);
      ctx.lineTo(cx + nx * halfTick, cy + ny * halfTick);
      ctx.stroke();
    }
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

  // =========================================================================
  // 2. Global Learning Progress State
  // =========================================================================
  const milestones = new Set(['s1_visited']);
  const TOTAL_MILESTONES = 9; // 4 interactive labs + 5 clinic questions

  function markMilestone(id) {
    if (!milestones.has(id)) {
      milestones.add(id);
      updateProgressUI();
    }
  }

  function updateProgressUI() {
    const active = document.documentElement.getAttribute('data-active-topic');
    if (active && active !== 'congruence') return;
    const count = Math.min(milestones.size, TOTAL_MILESTONES);
    const pct = Math.round((count / TOTAL_MILESTONES) * 100);
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${TOTAL_MILESTONES} 已探索`;
    if (barEl) barEl.style.width = `${pct}%`;
  }

  // =========================================================================
  // 3. Roadmap Drawer & Stage Navigation
  // =========================================================================
  function initNavigation() {
    const btnRoadmap = document.getElementById('btn-toggle-roadmap');
    const roadmapPanel = document.getElementById('roadmap-panel');
    const roadmapLabel = document.getElementById('roadmap-btn-label');

    if (btnRoadmap && roadmapPanel) {
      btnRoadmap.addEventListener('click', () => {
        const isHidden = roadmapPanel.classList.toggle('hidden');
        if (roadmapLabel) {
          roadmapLabel.textContent = isHidden ? '展开沪教版四年几何全景地图' : '收起全景地图';
        }
      });
    }

    document.querySelectorAll('[data-roadmap-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-roadmap-tab');
        document.querySelectorAll('[data-roadmap-tab]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        document.querySelectorAll('[data-roadmap-pane]').forEach((pane) => {
          pane.classList.toggle('hidden', pane.getAttribute('data-roadmap-pane') !== target);
        });
      });
    });

    function switchStage(stageId) {
      document.querySelectorAll('.stage-tab').forEach((tab) => {
        tab.classList.toggle('is-active', tab.getAttribute('data-stage') === stageId);
      });
      document.querySelectorAll('.stage-section').forEach((sec) => {
        sec.classList.toggle('hidden', sec.id !== stageId);
      });
      if (stageId === 'stage-1') {
        markMilestone('s1_visited');
        requestAnimationFrame(drawStage1);
      } else if (stageId === 'stage-2') {
        markMilestone('s2_visited');
        requestAnimationFrame(drawStage2);
      } else if (stageId === 'stage-3') {
        markMilestone('s3_visited');
        requestAnimationFrame(drawStage3);
      } else if (stageId === 'stage-4') {
        markMilestone('s4_visited');
      }
    }

    document.querySelectorAll('.stage-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchStage(tab.getAttribute('data-stage')));
    });

    document.querySelectorAll('[data-goto-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-goto-stage');
        switchStage(target);
        const navEl = document.getElementById('stage-nav-bar');
        if (navEl) navEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  // =========================================================================
  // 4. STAGE 1: 圆规摆动探秘（SSA 陷阱 -> HL 诞生 & 四大判定）
  // =========================================================================
  const s1State = {
    mode: 'ssa', // 'ssa' | 'sas' | 'asa' | 'sss'
    angleA: 38,
    sideC: 10,
    sideA: 7.5,
    ssaView: 'both', // 'both' | 'obtuse' | 'acute'
    swingAnim: null,
    swingAngle: null,
    sasAngle: 58,
    sasB: 8.0,
    asaA: 50,
    asaB: 60,
    isAAS: false,
    sssSub: 'sss', // 'sss' | 'aaa'
    sssB: 7.5,
    sssA: 6.5,
    aaaScale: 1.3
  };

  function animateValue(getter, setter, target, duration, onUpdate, onDone) {
    const start = getter();
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setter(start + (target - start) * eased);
      onUpdate();
      if (p < 1) requestAnimationFrame(step);
      else if (onDone) onDone();
    }
    requestAnimationFrame(step);
  }

  function drawStage1() {
    const canvas = document.getElementById('canvas-s1');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 320);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (s1State.mode === 'ssa') {
      drawS1SSA(ctx, width, height, colors);
    } else if (s1State.mode === 'sas') {
      drawS1SAS(ctx, width, height, colors);
    } else if (s1State.mode === 'asa') {
      drawS1ASA(ctx, width, height, colors);
    } else if (s1State.mode === 'sss') {
      drawS1SSS(ctx, width, height, colors);
    }
  }

  function drawS1SSA(ctx, width, height, colors) {
    const scale = Math.min((width - 95) / 14.5, 22);
    const Ax = Math.max(46, width * 0.14);
    const Ay = height - 56;
    const A = { x: Ax, y: Ay };

    const alpha = s1State.angleA * DEG;
    const cPx = s1State.sideC * scale;
    const aPx = s1State.sideA * scale;

    const B = {
      x: A.x + cPx * Math.cos(alpha),
      y: A.y - cPx * Math.sin(alpha)
    };
    const H = { x: B.x, y: A.y };
    const hVal = s1State.sideC * Math.sin(alpha);

    // Draw baseline ray AX
    const rayEnd = { x: width - 22, y: A.y };
    drawSegment(ctx, { x: Math.max(12, A.x - 36), y: A.y }, A, colors.border, 1.5, [4, 4]);
    drawSegment(ctx, A, rayEnd, colors.muted, 2.2);

    // Arrowhead at rayEnd
    ctx.save();
    ctx.fillStyle = colors.muted;
    ctx.beginPath();
    ctx.moveTo(rayEnd.x, rayEnd.y);
    ctx.lineTo(rayEnd.x - 8, rayEnd.y - 4);
    ctx.lineTo(rayEnd.x - 8, rayEnd.y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText('射线 AX', rayEnd.x - 24, rayEnd.y + 18);
    ctx.restore();

    // Altitude BH (minimum distance h)
    if (s1State.angleA < 89.5) {
      drawSegment(ctx, B, H, colors.border, 1.5, [4, 4]);
      drawRightAngleMark(ctx, H, B, A, 8, colors.muted);
    }

    // Compass arc centered at B with radius aPx
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.arc(B.x, B.y, aPx, -0.15 * Math.PI, 1.15 * Math.PI);
    ctx.strokeStyle = colors.amber;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // Known angle A and side AB
    if (s1State.angleA >= 89.5) {
      drawRightAngleMark(ctx, A, B, rayEnd, 12, colors.emerald);
    } else {
      drawAngleArc(ctx, A, rayEnd, B, 26, colors.primary, `${Math.round(s1State.angleA)}°`);
    }
    drawSegment(ctx, A, B, colors.fg, 2.8);

    // Solve intersections with ray AX (t > 0)
    const diffSq = s1State.sideA * s1State.sideA - hVal * hVal;
    const baseT = s1State.sideC * Math.cos(alpha);
    const insightEl = document.getElementById('s1-insight-box');

    if (diffSq < -0.02) {
      // No intersection
      const closestPt = { x: B.x, y: B.y + aPx };
      drawSegment(ctx, B, closestPt, colors.error, 2, [4, 3]);
      ctx.save();
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = colors.error;
      ctx.fillText(`a = ${s1State.sideA.toFixed(1)} < 垂距 h = ${hVal.toFixed(2)}（够不着底线！）`, B.x + 12, (B.y + A.y) / 2);
      ctx.restore();

      if (insightEl) {
        insightEl.innerHTML = `<strong style="color:${colors.error}">❌ 0 个三角形（无解）</strong>：对边 <code>a = ${s1State.sideA.toFixed(1)}</code> 比点 B 到射线的最短垂线段 <code>h = ${hVal.toFixed(2)}</code> 还要短，圆规怎么摆都碰不到底边射线！试着把半径 <code>a</code> 调大。`;
      }
    } else if (Math.abs(diffSq) <= 0.035) {
      // Tangent right triangle
      const C = { x: A.x + baseT * scale, y: A.y };
      drawPolygonFill(ctx, [A, B, C], colors.emerald, 0.16);
      drawSegment(ctx, B, C, colors.emerald, 2.6);
      drawSegment(ctx, A, C, colors.emerald, 2.6);
      drawRightAngleMark(ctx, C, B, A, 10, colors.emerald);
      drawPoint(ctx, C.x, C.y, 'C (相切唯一)', colors.emerald, { oy: 18 });

      if (insightEl) {
        insightEl.innerHTML = `<strong style="color:${colors.emerald}">✨ 恰好相切（1 个直角三角形）</strong>：当 <code>a = c·sinA ≈ ${hVal.toFixed(2)}</code> 时，圆弧刚好擦过底线，C₁ 与 C₂ 重合成唯一切点（∠ACB = 90°）。继续增大 <code>a</code> 看看会发生什么！`;
      }
    } else {
      const delta = Math.sqrt(Math.max(0, diffSq));
      const t1 = baseT - delta;
      const t2 = baseT + delta;
      const hasTwo = t1 > 0.08 && t2 > 0.08 && s1State.angleA < 89.5;

      if (hasTwo) {
        const C1 = { x: A.x + t1 * scale, y: A.y };
        const C2 = { x: A.x + t2 * scale, y: A.y };

        if (s1State.ssaView === 'both' || s1State.ssaView === 'acute') {
          drawPolygonFill(ctx, [A, B, C2], colors.blue, 0.14);
          drawSegment(ctx, A, C2, colors.blue, 2.5);
          drawSegment(ctx, B, C2, colors.blue, 2.6);
          drawTickMarks(ctx, B, C2, 2, colors.blue);
          drawPoint(ctx, C2.x, C2.y, 'C₂ (锐角解)', colors.blue, { oy: 18 });
        }

        if (s1State.ssaView === 'both' || s1State.ssaView === 'obtuse') {
          drawPolygonFill(ctx, [A, B, C1], colors.coral, 0.18);
          if (s1State.ssaView === 'obtuse') {
            drawSegment(ctx, A, C1, colors.coral, 2.6);
          }
          drawSegment(ctx, B, C1, colors.coral, 2.6);
          drawTickMarks(ctx, B, C1, 2, colors.coral);
          drawPoint(ctx, C1.x, C1.y, 'C₁ (钝角解)', colors.coral, { oy: 18 });
        }

        if (s1State.swingAngle !== null) {
          const P = {
            x: B.x + aPx * Math.cos(s1State.swingAngle),
            y: B.y + aPx * Math.sin(s1State.swingAngle)
          };
          drawSegment(ctx, B, P, colors.amber, 2.4, [3, 3]);
          drawPoint(ctx, P.x, P.y, '', colors.amber, { radius: 4 });
        }

        if (insightEl) {
          insightEl.innerHTML = `<strong style="color:${colors.coral}">⚠️ 抓到现行！经典的“SSA 双解陷阱”</strong>：看画布！<code>AB = 10</code> 没变、<code>∠A = ${Math.round(s1State.angleA)}°</code> 没变、<code>BC = ${s1State.sideA.toFixed(1)}</code> 也没变，但圆弧与射线交出了<strong>两个截然不同的点 C₁ 和 C₂</strong>！钝角 <code>△ABC₁</code> 与锐角 <code>△ABC₂</code> 满足完全相同的三个条件（边·边·角），形状面积却天差地别——所以<strong>SSA 绝对不能判定全等</strong>！`;
        }
      } else if (t2 > 0.05) {
        const C2 = { x: A.x + t2 * scale, y: A.y };
        const isHL = s1State.angleA >= 89.5;
        const mainColor = isHL ? colors.emerald : colors.blue;

        if (t1 < -0.05) {
          // Ghost backward intersection to show why second root disappeared
          const ghostX = A.x + t1 * scale;
          if (ghostX > 10) {
            drawSegment(ctx, B, { x: ghostX, y: A.y }, colors.border, 1.4, [3, 4]);
            drawPoint(ctx, ghostX, A.y, '反向舍去', colors.muted, { radius: 3.5, oy: 18 });
          }
        }

        drawPolygonFill(ctx, [A, B, C2], mainColor, 0.16);
        drawSegment(ctx, A, C2, mainColor, 2.6);
        drawSegment(ctx, B, C2, mainColor, 2.8);
        drawTickMarks(ctx, B, C2, 2, mainColor);
        drawPoint(ctx, C2.x, C2.y, 'C (唯一锁定)', mainColor, { oy: 18 });

        if (insightEl) {
          if (isHL) {
            const legAC = Math.sqrt(Math.max(0, s1State.sideA * s1State.sideA - s1State.sideC * s1State.sideC));
            insightEl.innerHTML = `<strong style="color:${colors.emerald}">🎯 奇迹诞生：SSA 升级为八上【HL 全等定理】！</strong>当 <code>∠A = 90°</code> 时，<code>AB = 10</code> 是直角边，<code>BC = ${s1State.sideA.toFixed(1)}</code> 是斜边。圆弧左侧交点跑到了射线反方向（舍去），正方向<strong>永远只剩唯一交点 C</strong>（且底边 <code>AC = √(BC² - AB²) ≈ ${legAC.toFixed(2)}</code>，直通八上勾股定理）！这就是为什么直角三角形只要<strong>斜边 + 一条直角边（HL）</strong>就能锁死全等！`;
          } else {
            insightEl.innerHTML = `<strong style="color:${colors.blue}">💡 大边对大角（此时恰好 1 解）</strong>：当对边 <code>a ≥ 邻边 c (10)</code> 时，左侧交点退到了顶点 A 的后方，射线上只剩 1 个三角形。但因为做证明题时题目往往没法保证大边对大角，<strong>只要存在 a &lt; c 的双解漏洞，SSA 作为一般判定定理就不成立</strong>！`;
          }
        }
      }
    }

    // Mid-segment label for AB
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.fg;
    ctx.fillText('c = 10', (A.x + B.x) / 2 - 22, (A.y + B.y) / 2 - 8);
    ctx.restore();

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: 18 });
    drawPoint(ctx, B.x, B.y, `B (a=${s1State.sideA.toFixed(1)})`, colors.amber, { oy: -14 });
  }

  function drawS1SAS(ctx, width, height, colors) {
    const scale = Math.min((width - 100) / 14, 21);
    const A = { x: Math.max(58, width * 0.2), y: height - 58 };
    const c = 10 * scale;
    const b = s1State.sasB * scale;
    const ang = s1State.sasAngle * DEG;

    const B = { x: A.x + c, y: A.y };
    const C = { x: A.x + b * Math.cos(ang), y: A.y - b * Math.sin(ang) };

    drawPolygonFill(ctx, [A, B, C], colors.blue, 0.15);
    drawAngleArc(ctx, A, B, C, 28, colors.amber, `夹角 ${Math.round(s1State.sasAngle)}°`);

    // Hinge arms AB and AC
    drawSegment(ctx, A, B, colors.fg, 3);
    drawSegment(ctx, A, C, colors.fg, 3);
    drawTickMarks(ctx, A, B, 1, colors.fg);
    drawTickMarks(ctx, A, C, 2, colors.fg);

    // Locked third side BC
    drawSegment(ctx, B, C, colors.emerald, 2.6, [6, 4]);

    const bcLen = Math.hypot(B.x - C.x, B.y - C.y) / scale;
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.fg;
    ctx.fillText('边 AB = 10（固定）', (A.x + B.x) / 2 - 36, A.y + 20);
    ctx.fillText(`边 AC = ${s1State.sasB.toFixed(1)}`, (A.x + C.x) / 2 - 48, (A.y + C.y) / 2 - 6);
    ctx.fillStyle = colors.emerald;
    ctx.fillText(`第三边 BC 被唯一锁死 = ${bcLen.toFixed(2)}`, (B.x + C.x) / 2 + 8, (B.y + C.y) / 2);
    ctx.restore();

    drawPoint(ctx, A.x, A.y, 'A (铰链顶点)', colors.amber, { oy: 18 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C', colors.emerald, { oy: -14 });

    const insightEl = document.getElementById('s1-insight-box');
    if (insightEl) {
      insightEl.innerHTML = `<strong style="color:${colors.emerald}">✅ SAS（边·角·边）为什么百分之百稳？</strong>想象一把圆规或剪刀的两条腿 <code>AB</code> 和 <code>AC</code>：当两条腿的长度固定，并且<strong>正中间的夹角 ∠A 被螺丝拧死在 ${Math.round(s1State.sasAngle)}°</strong> 时，两个端点 B 和 C 在平面上的位置就彻底动不了了！两点确定唯一线段 BC——没有任何摆动余地！<br><span class="text-xs opacity-80">📌 避坑口诀：角必须是两条已知边的<strong>亲生夹角</strong>，绝不能是其中一边的对角！</span>`;
    }
  }

  function drawS1ASA(ctx, width, height, colors) {
    const scale = Math.min((width - 100) / 13, 22);
    const A = { x: Math.max(54, (width - 10 * scale) / 2), y: height - 54 };
    const B = { x: A.x + 10 * scale, y: A.y };

    const angA = s1State.asaA;
    const angB = s1State.asaB;
    const sum = angA + angB;
    const insightEl = document.getElementById('s1-insight-box');

    drawSegment(ctx, A, B, colors.fg, 3);
    drawTickMarks(ctx, A, B, 1, colors.fg);

    if (sum >= 176) {
      // Rays diverge or parallel!
      const rLen = 190;
      const pA = { x: A.x + rLen * Math.cos(angA * DEG), y: A.y - rLen * Math.sin(angA * DEG) };
      const pB = { x: B.x - rLen * Math.cos(angB * DEG), y: B.y - rLen * Math.sin(angB * DEG) };
      drawSegment(ctx, A, pA, colors.error, 2.2, [5, 4]);
      drawSegment(ctx, B, pB, colors.error, 2.2, [5, 4]);
      drawAngleArc(ctx, A, B, pA, 24, colors.error, `${angA}°`);
      drawAngleArc(ctx, B, pB, A, 24, colors.error, `${angB}°`);
      drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: 18 });
      drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });

      if (insightEl) {
        insightEl.innerHTML = `<strong style="color:${colors.error}">⚠️ 两角之和 ≥ 180°（${angA}° + ${angB}° = ${sum}°）</strong>：两条激光射线平行或向外张开，永远无法在上方交会成三角形（直接印证了七下 17.2 <strong>三角形内角和必为 180°</strong>）！请把其中一个角调小一点。`;
      }
      return;
    }

    const angC = 180 - sum;
    // Law of sines: AC / sinB = AB / sinC
    const acPx = (10 * scale * Math.sin(angB * DEG)) / Math.sin(angC * DEG);
    const C = {
      x: A.x + acPx * Math.cos(angA * DEG),
      y: A.y - acPx * Math.sin(angA * DEG)
    };

    // Draw extended laser rays slightly past C
    const extA = {
      x: A.x + (acPx + 28) * Math.cos(angA * DEG),
      y: A.y - (acPx + 28) * Math.sin(angA * DEG)
    };
    const bcPx = Math.hypot(C.x - B.x, C.y - B.y);
    const extB = {
      x: B.x - (bcPx + 28) * Math.cos(angB * DEG),
      y: B.y - (bcPx + 28) * Math.sin(angB * DEG)
    };

    drawPolygonFill(ctx, [A, B, C], colors.teal, 0.16);
    drawSegment(ctx, A, extA, colors.blue, 1.8, [4, 4]);
    drawSegment(ctx, B, extB, colors.amber, 1.8, [4, 4]);
    drawSegment(ctx, A, C, colors.blue, 2.6);
    drawSegment(ctx, B, C, colors.amber, 2.6);

    drawAngleArc(ctx, A, B, C, 26, colors.blue, `∠A=${angA}°`);
    if (s1State.isAAS) {
      drawAngleArc(ctx, C, A, B, 24, colors.coral, `已知∠C=${angC}°`);
      drawAngleArc(ctx, B, C, A, 24, colors.muted, `推得${angB}°`);
    } else {
      drawAngleArc(ctx, B, C, A, 26, colors.amber, `∠B=${angB}°`);
    }

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: 18 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C (双线唯一交点)', colors.emerald, { oy: -16 });

    if (insightEl) {
      if (s1State.isAAS) {
        insightEl.innerHTML = `<strong style="color:${colors.emerald}">✅ AAS（角·角·边）秒变 ASA</strong>：即使题目给的是 <code>∠A = ${angA}°</code>、对角 <code>∠C = ${angC}°</code> 和底边 <code>AB</code>，利用三角形内角和 <code>180°</code>，第三角 <code>∠B = 180° - ${angA}° - ${angC}° = ${angB}°</code> 瞬间就被锁死了！两束激光射线照样只能在唯一交点 C 相遇！`;
      } else {
        insightEl.innerHTML = `<strong style="color:${colors.emerald}">✅ ASA（角·边·角）激光交会原理</strong>：底边 <code>AB</code> 固定后，从 A 发射一束 <code>${angA}°</code> 的激光，从 B 发射一束 <code>${angB}°</code> 的激光。基本事实告诉我们：<strong>两条不平行的直线有且只有一个交点 C</strong>，所以三角形被唯一锁定！`;
      }
    }
  }

  function drawS1SSS(ctx, width, height, colors) {
    const insightEl = document.getElementById('s1-insight-box');
    const scale = Math.min((width - 100) / 14, 21);

    if (s1State.sssSub === 'aaa') {
      // AAA infinite zoom experiment
      const A = { x: Math.max(54, width * 0.18), y: height - 52 };
      const baseC = 8.2 * scale;
      const B = { x: A.x + baseC, y: A.y };
      const C = { x: A.x + baseC * 0.42, y: A.y - baseC * 0.62 };

      const k = s1State.aaaScale;
      const B2 = { x: A.x + (B.x - A.x) * k, y: A.y };
      const C2 = { x: A.x + (C.x - A.x) * k, y: A.y + (C.y - A.y) * k };

      drawPolygonFill(ctx, [A, B, C], colors.blue, 0.14);
      drawSegment(ctx, A, B, colors.blue, 2.4);
      drawSegment(ctx, B, C, colors.blue, 2.4);
      drawSegment(ctx, C, A, colors.blue, 2.4);

      drawPolygonFill(ctx, [A, B2, C2], colors.amber, 0.14);
      drawSegment(ctx, A, B2, colors.amber, 2.6, [6, 3]);
      drawSegment(ctx, B2, C2, colors.amber, 2.6, [6, 3]);
      drawSegment(ctx, C2, A, colors.amber, 2.6, [6, 3]);

      drawPoint(ctx, A.x, A.y, 'A (公共角)', colors.fg, { oy: 18 });
      drawPoint(ctx, B.x, B.y, 'B', colors.blue, { oy: 18 });
      drawPoint(ctx, C.x, C.y, 'C', colors.blue, { oy: -14 });
      drawPoint(ctx, B2.x, B2.y, 'B′', colors.amber, { oy: 18 });
      drawPoint(ctx, C2.x, C2.y, `C′ (缩放 k=${k.toFixed(2)})`, colors.amber, { oy: -14 });

      if (insightEl) {
        insightEl.innerHTML = `<strong style="color:${colors.amber}">🔍 AAA 为什么不能证全等？（九上《相似三角形》剧透！）</strong>拖动缩放滑块：<code>△ABC</code> 与 <code>△AB′C′</code> 的<strong>三个内角 100% 对应相等</strong>（BC ∥ B′C′，同位角相等），但边长缩放了 <code>k = ${k.toFixed(2)}</code> 倍，<strong>面积变成了 k² = ${(k * k).toFixed(2)} 倍</strong>！记住：三个角只能锁住“形状”（相似），至少要有一条边参与才能锁住“大小”（全等）！`;
      }
      return;
    }

    // SSS two-circle intersection
    const cVal = 10;
    const bVal = s1State.sssB;
    const aVal = s1State.sssA;
    const A = { x: Math.max(54, (width - cVal * scale) / 2), y: height - 58 };
    const B = { x: A.x + cVal * scale, y: A.y };

    drawSegment(ctx, A, B, colors.fg, 3);

    // Compass circles centered at A (radius b) and B (radius a)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = colors.blue;
    ctx.beginPath();
    ctx.arc(A.x, A.y, bVal * scale, -Math.PI * 0.9, 0.08 * Math.PI);
    ctx.stroke();

    ctx.strokeStyle = colors.amber;
    ctx.beginPath();
    ctx.arc(B.x, B.y, aVal * scale, -Math.PI * 1.08, -0.1 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // Check triangle inequality: a + b > c and |a - b| < c
    if (aVal + bVal <= cVal + 0.02 || Math.abs(aVal - bVal) >= cVal - 0.02) {
      drawPoint(ctx, A.x, A.y, `A (半径 b=${bVal.toFixed(1)})`, colors.blue, { oy: 18 });
      drawPoint(ctx, B.x, B.y, `B (半径 a=${aVal.toFixed(1)})`, colors.amber, { oy: 18 });
      if (insightEl) {
        insightEl.innerHTML = `<strong style="color:${colors.error}">❌ 拼不出三角形！（联动七下 17.1 三角形三边关系）</strong>当前 <code>b = ${bVal.toFixed(1)}</code>，<code>a = ${aVal.toFixed(1)}</code>，底边 <code>c = 10</code>。不满足<strong>“两边之和大于第三边、两边之差小于第三边”</strong>，两个圆规画出的圆弧根本碰不到一起！`;
      }
      return;
    }

    // Exact intersection via Law of Cosines
    const cosA = (bVal * bVal + cVal * cVal - aVal * aVal) / (2 * bVal * cVal);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const C = {
      x: A.x + bVal * scale * cosA,
      y: A.y - bVal * scale * sinA
    };

    drawPolygonFill(ctx, [A, B, C], colors.emerald, 0.15);
    drawSegment(ctx, A, C, colors.blue, 2.8);
    drawSegment(ctx, B, C, colors.amber, 2.8);
    drawTickMarks(ctx, A, B, 1, colors.fg);
    drawTickMarks(ctx, A, C, 2, colors.blue);
    drawTickMarks(ctx, B, C, 3, colors.amber);

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: 18 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C (双弧唯一交点)', colors.emerald, { oy: -15 });

    if (insightEl) {
      insightEl.innerHTML = `<strong style="color:${colors.emerald}">✅ SSS（边·边·边）与三角形稳定性</strong>：只要三边满足三边关系（<code>${bVal.toFixed(1)} + ${aVal.toFixed(1)} &gt; 10</code>），以 A、B 为圆心画出的两段圆弧在上方<strong>有且仅有唯一交点 C</strong>！这就是为什么自行车车架、埃菲尔铁塔全都做成三角形桁架——三边长度一旦定死，角度想变都变不了！`;
    }
  }

  function initStage1() {
    document.querySelectorAll('.s1-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        s1State.mode = btn.getAttribute('data-s1mode');
        s1State.swingAngle = null;
        document.querySelectorAll('.s1-mode-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.querySelectorAll('.s1-control-pane').forEach((p) => {
          p.classList.toggle('hidden', p.id !== `s1-controls-${s1State.mode}`);
        });
        markMilestone('s1_explored');
        drawStage1();
      });
    });

    const bindSlider = (id, valId, prop, fmt) => {
      const el = document.getElementById(id);
      const valEl = document.getElementById(valId);
      if (!el) return;
      el.addEventListener('input', () => {
        s1State[prop] = parseFloat(el.value);
        if (valEl) valEl.textContent = fmt(s1State[prop]);
        s1State.swingAngle = null;
        markMilestone('s1_explored');
        drawStage1();
      });
    };

    bindSlider('s1-angle-a', 's1-angle-a-val', 'angleA', (v) => `${Math.round(v)}°`);
    bindSlider('s1-side-a', 's1-side-a-val', 'sideA', (v) => v.toFixed(1));
    bindSlider('s1-sas-angle', 's1-sas-angle-val', 'sasAngle', (v) => `${Math.round(v)}°`);
    bindSlider('s1-sas-b', 's1-sas-b-val', 'sasB', (v) => v.toFixed(1));
    bindSlider('s1-asa-angle1', 's1-asa-angle1-val', 'asaA', (v) => `${Math.round(v)}°`);
    bindSlider('s1-asa-angle2', 's1-asa-angle2-val', 'asaB', (v) => `${Math.round(v)}°`);
    bindSlider('s1-sss-b', 's1-sss-b-val', 'sssB', (v) => v.toFixed(1));
    bindSlider('s1-sss-a', 's1-sss-a-val', 'sssA', (v) => v.toFixed(1));
    bindSlider('s1-aaa-scale', 's1-aaa-scale-val', 'aaaScale', (v) => `${v.toFixed(2)}x`);

    document.querySelectorAll('.s1-ssa-view').forEach((btn) => {
      btn.addEventListener('click', () => {
        s1State.ssaView = btn.getAttribute('data-view');
        document.querySelectorAll('.s1-ssa-view').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawStage1();
      });
    });

    const syncSSASliders = () => {
      const aEl = document.getElementById('s1-angle-a');
      const aVal = document.getElementById('s1-angle-a-val');
      const sEl = document.getElementById('s1-side-a');
      const sVal = document.getElementById('s1-side-a-val');
      if (aEl) aEl.value = s1State.angleA;
      if (aVal) aVal.textContent = `${Math.round(s1State.angleA)}°`;
      if (sEl) sEl.value = s1State.sideA;
      if (sVal) sVal.textContent = s1State.sideA.toFixed(1);
    };

    const btnTrap = document.getElementById('btn-s1-preset-trap');
    if (btnTrap) {
      btnTrap.addEventListener('click', () => {
        s1State.ssaView = 'both';
        document.querySelectorAll('.s1-ssa-view').forEach((b) =>
          b.classList.toggle('is-active', b.getAttribute('data-view') === 'both')
        );
        animateValue(() => s1State.angleA, (v) => (s1State.angleA = v), 38, 420, () => {
          syncSSASliders();
          drawStage1();
        });
        animateValue(() => s1State.sideA, (v) => (s1State.sideA = v), 7.5, 420, () => {
          syncSSASliders();
          drawStage1();
        });
        markMilestone('s1_explored');
      });
    }

    const btnHL = document.getElementById('btn-s1-preset-hl');
    if (btnHL) {
      btnHL.addEventListener('click', () => {
        animateValue(() => s1State.sideA, (v) => (s1State.sideA = v), 11.5, 500, () => {
          syncSSASliders();
          drawStage1();
        });
        animateValue(() => s1State.angleA, (v) => (s1State.angleA = v), 90, 550, () => {
          syncSSASliders();
          drawStage1();
        });
        markMilestone('s1_explored');
      });
    }

    const btnSwing = document.getElementById('btn-s1-swing');
    if (btnSwing) {
      btnSwing.addEventListener('click', () => {
        animateValue(
          () => 0.15 * Math.PI,
          (v) => (s1State.swingAngle = v),
          0.85 * Math.PI,
          900,
          drawStage1,
          () => {
            s1State.swingAngle = null;
            drawStage1();
          }
        );
        markMilestone('s1_explored');
      });
    }

    const btnAASToggle = document.getElementById('btn-s1-aas-toggle');
    if (btnAASToggle) {
      btnAASToggle.addEventListener('click', () => {
        s1State.isAAS = !s1State.isAAS;
        btnAASToggle.textContent = s1State.isAAS
          ? '当前视角：AAS（已知 ∠A、对角 ∠C 与边 AB）'
          : '切换看 AAS 视角（内角和转化）';
        btnAASToggle.classList.toggle('is-active', s1State.isAAS);
        drawStage1();
      });
    }

    document.querySelectorAll('.s1-sss-sub').forEach((btn) => {
      btn.addEventListener('click', () => {
        s1State.sssSub = btn.getAttribute('data-sub');
        document.querySelectorAll('.s1-sss-sub').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.getElementById('s1-sss-sliders')?.classList.toggle('hidden', s1State.sssSub !== 'sss');
        document.getElementById('s1-aaa-sliders')?.classList.toggle('hidden', s1State.sssSub !== 'aaa');
        drawStage1();
      });
    });
  }

  // =========================================================================
  // 5. STAGE 2: 三大高频辅助线变形实验室（倍长中线 · 截长补短 · 手拉手）
  // =========================================================================
  const s2State = {
    model: 'median', // 'median' | 'bisector' | 'hand'
    // Median (AB=5, AC=9, hinge angle BAC)
    medRot: 0, // 0..180
    medOpen: 82, // angle BAC in deg (20..160)
    // Bisector (angle B = 2 angle C, AD bisects BAC)
    bisMethod: 'cut', // 'cut' | 'extend'
    bisFold: 100, // 0..100%
    bisAngleC: 32, // 24..44
    bisStep: 0, // 0=all, 1, 2, 3
    // Hand-in-hand (direct canvas drag on C!)
    handShape: 60, // 60 | 90
    handCx: 92, // offset relative to O in logical px
    handCy: -48,
    handExplode: 0, // 0..100%
    draggingHandC: false,
    lastOriginO: { x: 200, y: 175 }
  };

  function updateStage2Breakdown() {
    const intuitionEl = document.getElementById('s2-intuition-box');
    const proofEl = document.getElementById('s2-proof-box');
    if (!intuitionEl || !proofEl) return;

    if (s2State.model === 'median') {
      intuitionEl.innerHTML = `
        <div class="font-semibold mb-1">🧠 破题心法：为什么一见“中点 D”就想倍长中线？</div>
        <p class="text-xs leading-relaxed opacity-90">
          题目给了 <code>AB = 5</code>、<code>AC = 9</code>，求中线 <code>AD</code> 的范围。很多同学直接拿 <code>9 - 5 &lt; AD &lt; 9 + 5</code>，那就掉坑里了——因为 <code>AB、AC、AD</code> 根本<strong>不在同一个三角形里</strong>！<br>
          怎么办？利用七上学的<strong>中心对称（绕中点 D 旋转 180°）</strong>：把 <code>AD</code> 延长一倍到 <code>E</code>（使 <code>DE = AD</code>），连 <code>CE</code>。左边的 <code>AB = 5</code> 就被原封不动“搬家”到了右边的 <code>CE = 5</code>，而 <code>AE = 2AD</code>！这三条边终于聚在 <code>△ACE</code> 里：<code>9 - 5 &lt; 2AD &lt; 9 + 5</code>，两边同除以 2，秒出 <strong><code>2 &lt; AD &lt; 7</code></strong>！
        </p>`;
      proofEl.innerHTML = `
        <div class="font-semibold mb-1">✍️ 沪教版标准证明书写（七下 16.3 步步有据）：</div>
        <div class="text-xs font-mono leading-relaxed space-y-0.5">
          <div>解：延长 AD 至点 E，使 DE = AD，连接 CE。</div>
          <div>∵ D 是 BC 的中点（已知），∴ BD = CD（中点定义）。</div>
          <div>在 △ABD 和 △ECD 中：</div>
          <div class="pl-3 border-l-2 border-current opacity-90">AD = ED（所作），∠ADB = ∠EDC（对顶角相等），BD = CD，</div>
          <div>∴ △ABD ≌ △ECD（<strong>SAS</strong>），∴ CE = AB = 5（全等三角形对应边相等）。</div>
          <div>在 △ACE 中，AC - CE &lt; AE &lt; AC + CE（三角形三边关系），</div>
          <div>即 9 - 5 &lt; 2AD &lt; 9 + 5，解得 <strong>2 &lt; AD &lt; 7</strong>。</div>
        </div>`;
    } else if (s2State.model === 'bisector') {
      if (s2State.bisMethod === 'cut') {
        intuitionEl.innerHTML = `
          <div class="font-semibold mb-1">🧠 破题心法：【截长法】把角平分线当“折纸对称轴”！</div>
          <p class="text-xs leading-relaxed opacity-90">
            要证 <code>AB + BD = AC</code>（两短拼一长），偏偏 <code>AB</code> 和 <code>BD</code> 拐了个弯不在一条直线上。<br>
            看到 <code>AD</code> 是角平分线，立刻联想七上<strong>轴对称翻折</strong>：在长边 <code>AC</code> 上截取一段 <code>AE = AB</code>，相当于把 <code>△ABD</code> 沿角平分线翻折过去！这样不仅吃掉了 <code>AB</code>，还把 <code>BD</code> 搬到了 <code>ED</code>，同时把 <code>∠B = 2∠C</code> 搬到了外角 <code>∠AED = 2∠C</code>，顺手逼出等腰 <code>△EDC（ED = EC）</code>，全剧终！
          </p>`;
        proofEl.innerHTML = `
          <div class="font-semibold mb-1">✍️ 沪教版标准证明书写（截长法 · SAS）：</div>
          <div class="text-xs font-mono leading-relaxed space-y-0.5">
            <div>证明：在线段 AC 上截取 AE = AB，连接 DE。</div>
            <div>∵ AD 平分 ∠BAC（已知），∴ ∠BAD = ∠EAD。</div>
            <div>在 △ABD 和 △AED 中：AB = AE，∠BAD = ∠EAD，AD = AD，</div>
            <div>∴ △ABD ≌ △AED（<strong>SAS</strong>），∴ BD = ED，∠B = ∠AED。</div>
            <div>∵ ∠B = 2∠C（已知），且 ∠AED = ∠C + ∠EDC（三角形外角性质），</div>
            <div>∴ 2∠C = ∠C + ∠EDC ⇒ ∠EDC = ∠C ⇒ <strong>ED = EC</strong>（等角对等边）。</div>
            <div>∴ AC = AE + EC = AB + ED = <strong>AB + BD</strong>。</div>
          </div>`;
      } else {
        intuitionEl.innerHTML = `
          <div class="font-semibold mb-1">🧠 破题心法：【补短法】把拐弯的两段直接拉直！</div>
          <p class="text-xs leading-relaxed opacity-90">
            既然要证 <code>AB + BD = AC</code>，干脆<strong>把短边 <code>AB</code> 延长出去一段 <code>BF = BD</code></strong>，硬生生拼出一条总长为 <code>AF = AB + BD</code> 的新线段！<br>
            这一延长还白捡一个等腰 <code>△BDF</code>，它的外角恰好是 <code>∠ABC = 2∠F</code>。因为已知 <code>∠ABC = 2∠C</code>，立刻得出 <code>∠F = ∠C</code>，大三角形 <code>△AFD ≌ △ACD（AAS）</code> 水到渠成！
          </p>`;
        proofEl.innerHTML = `
          <div class="font-semibold mb-1">✍️ 沪教版标准证明书写（补短法 · AAS）：</div>
          <div class="text-xs font-mono leading-relaxed space-y-0.5">
            <div>证明：延长 AB 至点 F，使 BF = BD，连接 DF。</div>
            <div>∵ BF = BD（所作），∴ ∠F = ∠BDF（等边对等角）。</div>
            <div>∵ ∠ABC = ∠F + ∠BDF = 2∠F（外角性质），且 ∠ABC = 2∠C，∴ <strong>∠F = ∠C</strong>。</div>
            <div>在 △AFD 和 △ACD 中：∠F = ∠C，∠FAD = ∠CAD，AD = AD，</div>
            <div>∴ △AFD ≌ △ACD（<strong>AAS</strong>），∴ AF = AC。</div>
            <div>∵ AF = AB + BF = AB + BD，∴ <strong>AB + BD = AC</strong>。</div>
          </div>`;
      }
    } else {
      const deg = s2State.handShape;
      intuitionEl.innerHTML = `
        <div class="font-semibold mb-1">🧠 破题心法：共顶点双等腰 = “左手拉左手，右手拉右手”！</div>
        <p class="text-xs leading-relaxed opacity-90">
          两个顶角都为 <code>${deg}°</code> 的等腰三角形 <code>△OAB</code> 和 <code>△OCD</code> 共用顶点 O。把 O 当作肩膀：<code>OA、OC</code> 是两只“左手”，<code>OB、OD</code> 是两只“右手”。<br>
          <strong>直接拖动画面里的点 C 随便转、随便放大缩小</strong>！你会发现：不管怎么转，<code>∠AOC</code> 和 <code>∠BOD</code> 都是“<code>${deg}° ± 公共角</code>”，永远相等！配合两对腰相等，<strong><code>△OAC ≌ △OBD（SAS）</code> 永远成立</strong>，而且两条拉手线 <code>AC</code> 与 <code>BD</code> 的夹角永远死死咬住 <code>${deg}°</code>！
        </p>`;
      proofEl.innerHTML = `
        <div class="font-semibold mb-1">✍️ 沪教版标准证明书写（手拉手旋转全等 · SAS）：</div>
        <div class="text-xs font-mono leading-relaxed space-y-0.5">
          <div>证明：∵ ∠AOB = ∠COD = ${deg}°，</div>
          <div>∴ ∠AOB + ∠BOC = ∠COD + ∠BOC（等式性质），即 <strong>∠AOC = ∠BOD</strong>。</div>
          <div>在 △OAC 和 △OBD 中：</div>
          <div class="pl-3 border-l-2 border-current opacity-90">OA = OB（已知），∠AOC = ∠BOD（已证），OC = OD（已知），</div>
          <div>∴ <strong>△OAC ≌ △OBD（SAS）</strong>，∴ AC = BD，∠OAC = ∠OBD。</div>
          <div>由“8字倒角”可得直线 AC 与 BD 所夹锐角（或直角）恒等于顶角 <strong>${deg}°</strong>。</div>
        </div>`;
    }
  }

  function drawStage2() {
    const canvas = document.getElementById('canvas-s2');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    if (s2State.model === 'median') {
      drawS2Median(ctx, width, height, colors);
    } else if (s2State.model === 'bisector') {
      drawS2Bisector(ctx, width, height, colors);
    } else {
      drawS2Hand(ctx, width, height, colors);
    }
  }

  function drawS2Median(ctx, width, height, colors) {
    // AB = 5, AC = 9, angle BAC = s2State.medOpen
    const angA = s2State.medOpen * DEG;
    // Place A near top-left-center, orient BC roughly horizontal so diagram stays centered!
    const ab = 5;
    const ac = 9;
    // Local coords with A at (0,0), B_loc, C_loc, then rotate so BC is horizontal!
    const bLoc = { x: 0, y: ab };
    const cLoc = { x: ac * Math.sin(angA), y: ac * Math.cos(angA) };
    const bcDx = cLoc.x - bLoc.x;
    const bcDy = cLoc.y - bLoc.y;
    const rotToHoriz = -Math.atan2(bcDy, bcDx);

    const rotPt = (p) => ({
      x: p.x * Math.cos(rotToHoriz) - p.y * Math.sin(rotToHoriz),
      y: p.x * Math.sin(rotToHoriz) + p.y * Math.cos(rotToHoriz)
    });

    const aR = { x: 0, y: 0 };
    let bR = rotPt(bLoc);
    let cR = rotPt(cLoc);
    // Ensure A is above BC (y smaller in canvas coords)
    if (bR.y < aR.y) {
      bR.y = -bR.y;
      cR.y = -cR.y;
    }
    if (bR.x > cR.x) {
      const tmp = bR.x;
      bR.x = -cR.x;
      cR.x = -tmp;
    }
    const dR = { x: (bR.x + cR.x) / 2, y: (bR.y + cR.y) / 2 };
    const eR = { x: 2 * dR.x - aR.x, y: 2 * dR.y - aR.y };

    // Compute bounding box around A, B, C, E so scale always fits cleanly
    const minX = Math.min(aR.x, bR.x, cR.x, eR.x, -6);
    const maxX = Math.max(aR.x, bR.x, cR.x, eR.x, 8);
    const minY = Math.min(aR.y, bR.y, cR.y, eR.y, -4);
    const maxY = Math.max(aR.y, bR.y, cR.y, eR.y, 6);

    const scale = Math.min((width - 90) / (maxX - minX || 1), (height - 76) / (maxY - minY || 1), 22);
    const cx = width / 2 - ((minX + maxX) / 2) * scale;
    const cy = height / 2 - ((minY + maxY) / 2) * scale;
    const toScreen = (p) => ({ x: cx + p.x * scale, y: cy + p.y * scale });

    const A = toScreen(aR);
    const B = toScreen(bR);
    const C = toScreen(cR);
    const D = toScreen(dR);

    // Base triangle ABC
    drawPolygonFill(ctx, [A, B, D], colors.blue, 0.14);
    drawPolygonFill(ctx, [A, D, C], colors.muted, 0.07);
    drawSegment(ctx, B, C, colors.fg, 2.4);
    drawSegment(ctx, A, C, colors.fg, 2.6);
    drawSegment(ctx, A, B, colors.blue, 2.8);
    drawSegment(ctx, A, D, colors.coral, 2.6);

    drawTickMarks(ctx, B, D, 1, colors.fg);
    drawTickMarks(ctx, D, C, 1, colors.fg);

    // Rotated copy of △ABD around D by phi = s2State.medRot
    const phi = s2State.medRot * DEG;
    const rotAroundD = (P) => {
      const dx = P.x - D.x;
      const dy = P.y - D.y;
      return {
        x: D.x + dx * Math.cos(phi) - dy * Math.sin(phi),
        y: D.y + dx * Math.sin(phi) + dy * Math.cos(phi)
      };
    };

    if (s2State.medRot > 0.5) {
      const A2 = rotAroundD(A);
      const B2 = rotAroundD(B);
      const done = s2State.medRot >= 178;

      drawPolygonFill(ctx, [A2, B2, D], colors.amber, 0.2);
      drawSegment(ctx, D, A2, colors.coral, 2.5, done ? [] : [5, 4]);
      drawSegment(ctx, D, B2, colors.amber, 2.2, [4, 3]);
      drawSegment(ctx, A2, B2, colors.blue, 2.8);

      // Rotation arc indicator for A -> A2
      const rAD = Math.hypot(A.x - D.x, A.y - D.y);
      const startAng = Math.atan2(A.y - D.y, A.x - D.x);
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([3, 4]);
      ctx.arc(D.x, D.y, rAD, startAng, startAng + phi);
      ctx.strokeStyle = colors.coral;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      if (done) {
        // Highlight triangle ACE!
        drawPolygonFill(ctx, [A, C, A2], colors.emerald, 0.13);
        drawTickMarks(ctx, A, D, 2, colors.coral);
        drawTickMarks(ctx, D, A2, 2, colors.coral);
        drawPoint(ctx, A2.x, A2.y, 'E (倍长终点)', colors.coral, { oy: 18 });

        ctx.save();
        ctx.font = '600 12px system-ui, sans-serif';
        ctx.fillStyle = colors.blue;
        ctx.fillText('CE = AB = 5', (C.x + A2.x) / 2 + 12, (C.y + A2.y) / 2 + 6);
        ctx.restore();
      } else {
        drawPoint(ctx, A2.x, A2.y, 'A′', colors.amber, { oy: 16 });
      }
    }

    // Segment length labels
    const adLen = Math.hypot(aR.x - dR.x, aR.y - dR.y);
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = colors.blue;
    ctx.fillText('AB = 5', (A.x + B.x) / 2 - 34, (A.y + B.y) / 2 - 6);
    ctx.fillStyle = colors.fg;
    ctx.fillText('AC = 9', (A.x + C.x) / 2 + 14, (A.y + C.y) / 2 - 6);
    ctx.fillStyle = colors.coral;
    ctx.fillText(`AD ≈ ${adLen.toFixed(2)}`, (A.x + D.x) / 2 + 24, (A.y + D.y) / 2);
    ctx.restore();

    drawPoint(ctx, A.x, A.y, 'A', colors.fg, { oy: -15 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { oy: 18 });
    drawPoint(ctx, D.x, D.y, 'D (中点)', colors.coral, { oy: -14 });

    // Update telemetry readout
    const tele = document.getElementById('s2-med-telemetry');
    if (tele) {
      tele.innerHTML = `当前 <code>∠BAC = ${Math.round(s2State.medOpen)}°</code> ｜ <code>2AD = ${(2 * adLen).toFixed(2)} ∈ (4, 14)</code> ⇒ <strong>中线 AD = ${adLen.toFixed(2)} ∈ (2, 7)</strong>`;
    }
  }

  function drawS2Bisector(ctx, width, height, colors) {
    // Exact △ABC with ∠C = gamma, ∠B = 2*gamma, AD bisects ∠BAC
    const gamma = s2State.bisAngleC * DEG;
    const beta = 2 * gamma;
    const alpha = Math.PI - beta - gamma;

    const isExtend = s2State.bisMethod === 'extend';
    const baseL = Math.min(width * (isExtend ? 0.56 : 0.68), 255);
    const Bx = isExtend ? Math.max(95, width * 0.31) : Math.max(52, (width - baseL) / 2);
    const By = height - 62;
    const B = { x: Bx, y: By };
    const C = { x: Bx + baseL, y: By };

    const cLen = (baseL * Math.sin(gamma)) / Math.sin(alpha);
    const bLen = (baseL * Math.sin(beta)) / Math.sin(alpha);
    const A = {
      x: B.x + cLen * Math.cos(beta),
      y: B.y - cLen * Math.sin(beta)
    };

    const bdLen = (baseL * cLen) / (bLen + cLen);
    const D = { x: B.x + bdLen, y: B.y };

    // Base triangle ABC and angle bisector AD
    drawPolygonFill(ctx, [A, B, D], colors.blue, 0.14);
    drawSegment(ctx, B, C, colors.fg, 2.5);
    drawSegment(ctx, A, C, colors.fg, 2.5);
    drawSegment(ctx, A, B, colors.blue, 2.8);
    drawSegment(ctx, A, D, colors.amber, 2.4);

    drawAngleArc(ctx, C, A, B, 26, colors.teal, `∠C=${s2State.bisAngleC}°`);
    drawAngleArc(ctx, B, C, A, 22, colors.blue, `2∠C`);

    const t = s2State.bisFold / 100;

    if (!isExtend) {
      // 截长法: E on AC such that AE = AB = cLen
      const uAC = { x: (C.x - A.x) / bLen, y: (C.y - A.y) / bLen };
      const E = { x: A.x + uAC.x * cLen, y: A.y + uAC.y * cLen };

      // Simulated 3D fold across AD: interpolate B -> E smoothly
      const midBE = { x: (B.x + E.x) / 2, y: (B.y + E.y) / 2 };
      const foldAngle = t * Math.PI;
      // B(t) moves through midBE using -cos(foldAngle)
      const Bt = {
        x: midBE.x + ((B.x - E.x) / 2) * Math.cos(foldAngle),
        y: midBE.y + ((B.y - E.y) / 2) * Math.cos(foldAngle) - Math.sin(foldAngle) * 14
      };

      if (t > 0.02) {
        drawPolygonFill(ctx, [A, Bt, D], colors.coral, 0.18);
        drawSegment(ctx, A, Bt, colors.blue, 2.6, t >= 0.98 ? [] : [5, 3]);
        drawSegment(ctx, D, Bt, colors.coral, 2.6, t >= 0.98 ? [] : [5, 3]);
      }

      if (t >= 0.98) {
        if (s2State.bisStep === 2 || s2State.bisStep === 0) {
          drawAngleArc(ctx, E, D, C, 20, colors.coral, '2∠C');
          drawPolygonFill(ctx, [E, D, C], colors.teal, 0.18);
        }
        drawSegment(ctx, E, C, colors.coral, 3);
        drawTickMarks(ctx, A, B, 1, colors.blue);
        drawTickMarks(ctx, A, E, 1, colors.blue);
        drawTickMarks(ctx, B, D, 2, colors.coral);
        drawTickMarks(ctx, D, E, 2, colors.coral);
        drawTickMarks(ctx, E, C, 2, colors.coral);
        drawPoint(ctx, E.x, E.y, 'E (截 AE=AB)', colors.coral, { ox: 34, oy: -10 });
      }
    } else {
      // 补短法: Extend AB past B to F such that BF = BD = bdLen
      const uAB = { x: (B.x - A.x) / cLen, y: (B.y - A.y) / cLen };
      const Ffull = { x: B.x + uAB.x * bdLen, y: B.y + uAB.y * bdLen };
      const Ft = { x: B.x + (Ffull.x - B.x) * t, y: B.y + (Ffull.y - B.y) * t };

      if (t > 0.02) {
        drawSegment(ctx, B, Ft, colors.coral, 2.8, [5, 3]);
        if (t >= 0.98) {
          drawPolygonFill(ctx, [B, D, Ffull], colors.coral, 0.18);
          drawSegment(ctx, D, Ffull, colors.amber, 2.4, [4, 3]);
          drawTickMarks(ctx, B, D, 2, colors.coral);
          drawTickMarks(ctx, B, Ffull, 2, colors.coral);
          drawAngleArc(ctx, Ffull, D, A, 22, colors.teal, '∠F=∠C');
          drawPoint(ctx, Ffull.x, Ffull.y, 'F (补 BF=BD)', colors.coral, { oy: 16 });
        }
      }
    }

    drawSegment(ctx, B, D, colors.coral, 2.8);
    drawPoint(ctx, A.x, A.y, 'A (AD平分∠BAC)', colors.amber, { oy: -15 });
    drawPoint(ctx, B.x, B.y, 'B', colors.fg, { oy: 18 });
    drawPoint(ctx, C.x, C.y, 'C', colors.fg, { oy: 18 });
    drawPoint(ctx, D.x, D.y, 'D', colors.amber, { oy: 18 });
  }

  function drawS2Hand(ctx, width, height, colors) {
    const O = { x: width * 0.46, y: height * 0.56 };
    s2State.lastOriginO = O;

    const alpha = s2State.handShape * DEG;
    // Left fixed isosceles/equilateral triangle △OAB (OA = OB)
    const r1 = Math.min(width, height) * 0.31;
    const baseA = -148 * DEG;
    const A = { x: O.x + r1 * Math.cos(baseA), y: O.y + r1 * Math.sin(baseA) };
    // Rotate OA counter-clockwise in screen or clockwise: let's use screen angle +alpha (or -alpha) consistently!
    // Using screen angle -alpha (counter-clockwise visually upward):
    // baseA = -148° -> baseA + alpha = -88° (for 60°) or -58° (for 90°), nicely in upper-left!
    const B = {
      x: O.x + r1 * Math.cos(baseA + alpha),
      y: O.y + r1 * Math.sin(baseA + alpha)
    };

    // Right draggable triangle △OCD: C is O + (handCx, handCy), D is OC rotated by +alpha!
    const C = { x: O.x + s2State.handCx, y: O.y + s2State.handCy };
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);
    const D = {
      x: O.x + s2State.handCx * cosA - s2State.handCy * sinA,
      y: O.y + s2State.handCx * sinA + s2State.handCy * cosA
    };

    // Base isosceles triangles △OAB and △OCD
    drawPolygonFill(ctx, [O, A, B], colors.muted, 0.1);
    drawPolygonFill(ctx, [O, C, D], colors.muted, 0.1);
    drawSegment(ctx, A, B, colors.muted, 1.8);
    drawSegment(ctx, C, D, colors.muted, 1.8);

    // Exploded view offset for congruent pair △OAC (blue) & △OBD (coral)
    const exp = (s2State.handExplode / 100) * 46;
    const shift1 = { x: -exp, y: exp * 0.35 };
    const shift2 = { x: exp, y: -exp * 0.35 };
    const add = (p, s) => ({ x: p.x + s.x, y: p.y + s.y });

    // △OAC (Left-hand to Left-hand)
    const O1 = add(O, shift1);
    const A1 = add(A, shift1);
    const C1 = add(C, shift1);
    drawPolygonFill(ctx, [O1, A1, C1], colors.blue, 0.16);
    drawSegment(ctx, O1, A1, colors.blue, 2.4);
    drawSegment(ctx, O1, C1, colors.blue, 2.4);
    drawSegment(ctx, A1, C1, colors.blue, 3);

    // △OBD (Right-hand to Right-hand)
    const O2 = add(O, shift2);
    const B2 = add(B, shift2);
    const D2 = add(D, shift2);
    drawPolygonFill(ctx, [O2, B2, D2], colors.coral, 0.16);
    drawSegment(ctx, O2, B2, colors.coral, 2.4);
    drawSegment(ctx, O2, D2, colors.coral, 2.4);
    drawSegment(ctx, B2, D2, colors.coral, 3);

    // Intersection P of lines AC and BD when not exploded
    if (s2State.handExplode < 5) {
      const x1 = A.x, y1 = A.y, x2 = C.x, y2 = C.y;
      const x3 = B.x, y3 = B.y, x4 = D.x, y4 = D.y;
      const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
      if (Math.abs(denom) > 1e-4) {
        const px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / denom;
        const py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / denom;
        if (px > 16 && px < width - 16 && py > 16 && py < height - 16) {
          const P = { x: px, y: py };
          drawSegment(ctx, A, P, colors.blue, 1.4, [3, 3]);
          drawSegment(ctx, B, P, colors.coral, 1.4, [3, 3]);
          if (s2State.handShape === 90) {
            drawRightAngleMark(ctx, P, A, B, 10, colors.emerald);
          } else {
            drawAngleArc(ctx, P, A, B, 18, colors.emerald, `${s2State.handShape}°`);
          }
          drawPoint(ctx, P.x, P.y, `P(${s2State.handShape}°)`, colors.emerald, { radius: 4, oy: -13 });
        }
      }
    }

    drawPoint(ctx, O.x, O.y, 'O (共顶点)', colors.fg, { oy: 18 });
    drawPoint(ctx, A1.x, A1.y, 'A (左手)', colors.blue, { oy: 16 });
    drawPoint(ctx, B2.x, B2.y, 'B (右手)', colors.coral, { oy: -14 });
    drawPoint(ctx, D2.x, D2.y, 'D (右手)', colors.coral, { oy: -14 });
    drawPoint(ctx, C1.x, C1.y, 'C (👆拖我旋转缩放)', colors.amber, {
      draggable: s2State.handExplode < 5,
      radius: 6.5,
      oy: 18
    });

    // 0%–100% Rotation-Overlap Verification Ghost: rotate △OAC around O by +alpha * progress onto △OBD!
    const verifyPct = s2State.handVerify || 0;
    if (verifyPct > 0 && s2State.handExplode < 5) {
      const rotAng = alpha * (verifyPct / 100);
      const cR = Math.cos(rotAng);
      const sR = Math.sin(rotAng);
      const rotPt = (p) => ({
        x: O.x + (p.x - O.x) * cR - (p.y - O.y) * sR,
        y: O.y + (p.x - O.x) * sR + (p.y - O.y) * cR
      });
      const A_rot = rotPt(A);
      const C_rot = rotPt(C);
      const isDone = verifyPct >= 98;
      drawPolygonFill(ctx, [O, A_rot, C_rot], colors.emerald, isDone ? 0.32 : 0.22);
      drawSegment(ctx, O, A_rot, colors.emerald, 2.8, isDone ? [] : [5, 3]);
      drawSegment(ctx, O, C_rot, colors.emerald, 2.8, isDone ? [] : [5, 3]);
      drawSegment(ctx, A_rot, C_rot, colors.emerald, 3.2, isDone ? [] : [5, 3]);
      if (isDone) {
        ctx.save();
        ctx.font = '700 13px system-ui, sans-serif';
        ctx.fillStyle = colors.emerald;
        ctx.fillText(`✨ 旋转 ${s2State.handShape}° 完全重合！(SAS)`, O.x - 75, O.y - 44);
        ctx.restore();
      }
    }

    const snapBadge = document.getElementById('s2-hand-snap-badge');
    if (snapBadge) {
      if (verifyPct >= 98) {
        snapBadge.classList.remove('is-idle');
        snapBadge.textContent = `✨ 已吸附 100% 重合：△OAC 绕点 O 顺时针旋转 ${s2State.handShape}° 完美叠合到 △OBD（SAS 证毕）！`;
      } else if (verifyPct > 0) {
        snapBadge.classList.add('is-idle');
        snapBadge.textContent = `🔄 正在旋转验证：已旋转 ${(s2State.handShape * verifyPct / 100).toFixed(1)}° / ${s2State.handShape}°...`;
      } else {
        snapBadge.classList.add('is-idle');
        snapBadge.textContent = `🧲 拖动上方“全等验证动画”滑块至 100%，亲手把 △OAC 转到与 △OBD 完全重合！`;
      }
    }

    const acUnits = (Math.hypot(C.x - A.x, C.y - A.y) / 20).toFixed(2);
    const bdUnits = (Math.hypot(D.x - B.x, D.y - B.y) / 20).toFixed(2);
    const tele = document.getElementById('s2-hand-telemetry');
    if (tele) {
      tele.innerHTML = `左手线 <strong style="color:${colors.blue}">AC = ${acUnits}</strong> ｜ 右手线 <strong style="color:${colors.coral}">BD = ${bdUnits}</strong>（始终严格相等！）｜ 拉手线夹角 = <strong style="color:${colors.emerald}">${s2State.handShape}°</strong>`;
    }
  }

  function initStage2() {
    updateStage2Breakdown();

    document.querySelectorAll('.s2-model-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        s2State.model = btn.getAttribute('data-model');
        document.querySelectorAll('.s2-model-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.querySelectorAll('.s2-control-pane').forEach((p) => {
          p.classList.toggle('hidden', p.id !== `s2-controls-${s2State.model}`);
        });
        markMilestone('s2_explored');
        updateStage2Breakdown();
        drawStage2();
      });
    });

    // Median controls
    const medRotEl = document.getElementById('s2-med-rot');
    const medRotVal = document.getElementById('s2-med-rot-val');
    if (medRotEl) {
      medRotEl.addEventListener('input', () => {
        s2State.medRot = parseFloat(medRotEl.value);
        if (medRotVal) medRotVal.textContent = `${Math.round(s2State.medRot)}°`;
        markMilestone('s2_explored');
        drawStage2();
      });
    }

    const medOpenEl = document.getElementById('s2-med-open');
    const medOpenVal = document.getElementById('s2-med-open-val');
    if (medOpenEl) {
      medOpenEl.addEventListener('input', () => {
        s2State.medOpen = parseFloat(medOpenEl.value);
        if (medOpenVal) medOpenVal.textContent = `${Math.round(s2State.medOpen)}°`;
        markMilestone('s2_explored');
        drawStage2();
      });
    }

    const btnMedPlay = document.getElementById('btn-s2-med-play');
    if (btnMedPlay) {
      btnMedPlay.addEventListener('click', () => {
        const target = s2State.medRot >= 175 ? 0 : 180;
        animateValue(() => s2State.medRot, (v) => (s2State.medRot = v), target, 750, () => {
          if (medRotEl) medRotEl.value = s2State.medRot;
          if (medRotVal) medRotVal.textContent = `${Math.round(s2State.medRot)}°`;
          drawStage2();
        });
        markMilestone('s2_explored');
      });
    }

    // Bisector controls
    document.querySelectorAll('.s2-bis-method').forEach((btn) => {
      btn.addEventListener('click', () => {
        s2State.bisMethod = btn.getAttribute('data-method');
        document.querySelectorAll('.s2-bis-method').forEach((b) => b.classList.toggle('is-active', b === btn));
        updateStage2Breakdown();
        drawStage2();
      });
    });

    const bisFoldEl = document.getElementById('s2-bis-fold');
    const bisFoldVal = document.getElementById('s2-bis-fold-val');
    if (bisFoldEl) {
      bisFoldEl.addEventListener('input', () => {
        s2State.bisFold = parseFloat(bisFoldEl.value);
        if (bisFoldVal) bisFoldVal.textContent = `${Math.round(s2State.bisFold)}%`;
        drawStage2();
      });
    }

    const bisAngEl = document.getElementById('s2-bis-anglec');
    const bisAngVal = document.getElementById('s2-bis-anglec-val');
    if (bisAngEl) {
      bisAngEl.addEventListener('input', () => {
        s2State.bisAngleC = parseFloat(bisAngEl.value);
        if (bisAngVal) bisAngVal.textContent = `${Math.round(s2State.bisAngleC)}°`;
        drawStage2();
      });
    }

    const btnBisPlay = document.getElementById('btn-s2-bis-play');
    if (btnBisPlay) {
      btnBisPlay.addEventListener('click', () => {
        s2State.bisFold = 0;
        animateValue(() => s2State.bisFold, (v) => (s2State.bisFold = v), 100, 800, () => {
          if (bisFoldEl) bisFoldEl.value = s2State.bisFold;
          if (bisFoldVal) bisFoldVal.textContent = `${Math.round(s2State.bisFold)}%`;
          drawStage2();
        });
        markMilestone('s2_explored');
      });
    }

    document.querySelectorAll('.s2-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        s2State.bisStep = parseInt(btn.getAttribute('data-step'), 10);
        s2State.bisFold = 100;
        if (bisFoldEl) bisFoldEl.value = 100;
        if (bisFoldVal) bisFoldVal.textContent = '100%';
        document.querySelectorAll('.s2-step-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawStage2();
      });
    });

    // Hand-in-hand controls + direct pointer dragging on canvas
    document.querySelectorAll('.s2-hand-shape').forEach((btn) => {
      btn.addEventListener('click', () => {
        s2State.handShape = parseInt(btn.getAttribute('data-shape'), 10);
        document.querySelectorAll('.s2-hand-shape').forEach((b) => b.classList.toggle('is-active', b === btn));
        updateStage2Breakdown();
        drawStage2();
      });
    });

    const expEl = document.getElementById('s2-hand-explode');
    const expVal = document.getElementById('s2-hand-explode-val');
    if (expEl) {
      expEl.addEventListener('input', () => {
        s2State.handExplode = parseFloat(expEl.value);
        if (expVal) expVal.textContent = `${Math.round(s2State.handExplode)}%`;
        drawStage2();
      });
    }

    const verEl = document.getElementById('s2-hand-verify');
    const verVal = document.getElementById('s2-hand-verify-val');
    const syncVerify = () => {
      if (verEl) verEl.value = Math.round(s2State.handVerify || 0);
      if (verVal) verVal.textContent = `${Math.round(s2State.handVerify || 0)}%`;
    };
    verEl?.addEventListener('input', () => {
      let v = parseFloat(verEl.value);
      if (v >= 97) v = 100; // magnetic snap at 100% overlap!
      s2State.handVerify = v;
      s2State.handExplode = 0;
      if (expEl) expEl.value = 0;
      if (expVal) expVal.textContent = '0%';
      syncVerify();
      markMilestone('s2_explored');
      drawStage2();
    });

    document.getElementById('btn-s2-hand-verify')?.addEventListener('click', () => {
      s2State.handExplode = 0;
      if (expEl) expEl.value = 0;
      if (expVal) expVal.textContent = '0%';
      const target = (s2State.handVerify || 0) >= 98 ? 0 : 100;
      animateValue(() => s2State.handVerify || 0, (v) => (s2State.handVerify = v), target, 720, () => {
        syncVerify();
        drawStage2();
      });
      markMilestone('s2_explored');
    });

    document.getElementById('btn-s2-hand-reset')?.addEventListener('click', () => {
      s2State.handCx = 82;
      s2State.handCy = 26;
      s2State.handExplode = 0;
      s2State.handVerify = 0;
      if (expEl) expEl.value = 0;
      if (expVal) expVal.textContent = '0%';
      syncVerify();
      drawStage2();
    });

    const btnSpin = document.getElementById('btn-s2-hand-spin');
    if (btnSpin) {
      btnSpin.addEventListener('click', () => {
        const r0 = Math.hypot(s2State.handCx, s2State.handCy);
        const a0 = Math.atan2(s2State.handCy, s2State.handCx);
        animateValue(
          () => a0,
          (ang) => {
            s2State.handCx = r0 * Math.cos(ang);
            s2State.handCy = r0 * Math.sin(ang);
          },
          a0 + Math.PI * 1.35,
          1100,
          drawStage2
        );
        markMilestone('s2_explored');
      });
    }

    const canvasS2 = document.getElementById('canvas-s2');
    if (canvasS2) {
      const getLocalPos = (e) => {
        const rect = canvasS2.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      canvasS2.addEventListener('pointerdown', (e) => {
        if (s2State.model !== 'hand' || s2State.handExplode >= 5) return;
        const pos = getLocalPos(e);
        const cx = s2State.lastOriginO.x + s2State.handCx;
        const cy = s2State.lastOriginO.y + s2State.handCy;
        if (Math.hypot(pos.x - cx, pos.y - cy) <= 32) {
          s2State.draggingHandC = true;
          canvasS2.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvasS2.addEventListener('pointermove', (e) => {
        if (s2State.model !== 'hand') {
          canvasS2.style.cursor = 'default';
          return;
        }
        const pos = getLocalPos(e);
        const cx = s2State.lastOriginO.x + s2State.handCx;
        const cy = s2State.lastOriginO.y + s2State.handCy;
        if (!s2State.draggingHandC) {
          canvasS2.style.cursor = Math.hypot(pos.x - cx, pos.y - cy) <= 28 ? 'grab' : 'default';
          return;
        }
        canvasS2.style.cursor = 'grabbing';
        let dx = pos.x - s2State.lastOriginO.x;
        let dy = pos.y - s2State.lastOriginO.y;
        const dist = Math.hypot(dx, dy);
        const minR = 36;
        const maxR = 130;
        if (dist < minR) {
          dx = (dx / (dist || 1)) * minR;
          dy = (dy / (dist || 1)) * minR;
        } else if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        s2State.handCx = dx;
        s2State.handCy = dy;
        markMilestone('s2_explored');
        drawStage2();
      });

      const stopDrag = () => {
        s2State.draggingHandC = false;
        canvasS2.style.cursor = 'default';
      };
      canvasS2.addEventListener('pointerup', stopDrag);
      canvasS2.addEventListener('pointercancel', stopDrag);
    }
  }

  // =========================================================================
  // 6. STAGE 3: 一线三等角（K 字型）动态变形器（全等 -> 坐标 -> 相似）
  // =========================================================================
  const s3State = {
    kAngle: 90, // 90 | 60
    // Math coordinates relative to P(0,0) where +y is UP (1 unit = 22px)
    ax: -3.0,
    ay: 4.0,
    scaleK: 1.0,
    showCoord: false,
    draggingA: false,
    lastP: { x: 240, y: 210 },
    unitPx: 22
  };

  function drawStage3() {
    const canvas = document.getElementById('canvas-s3');
    if (!canvas || canvas.offsetParent === null) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas, 330);
    const colors = getThemeColors();
    ctx.clearRect(0, 0, width, height);

    const unit = Math.min((width - 80) / 13.5, 24);
    s3State.unitPx = unit;
    const P = { x: width * 0.46, y: s3State.kAngle === 90 ? height * 0.64 : height * 0.76 };
    s3State.lastP = P;

    const toScreen = (mx, my) => ({ x: P.x + mx * unit, y: P.y - my * unit });

    // Optional Cartesian grid (for 8B Ch.24 coordinate geometry bridge!)
    if (s3State.showCoord && s3State.kAngle === 90) {
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = colors.border;
      ctx.globalAlpha = 0.35;
      for (let gx = -7; gx <= 8; gx++) {
        const sx = P.x + gx * unit;
        if (sx > 10 && sx < width - 10) {
          ctx.beginPath();
          ctx.moveTo(sx, 14);
          ctx.lineTo(sx, height - 14);
          ctx.stroke();
        }
      }
      for (let gy = -5; gy <= 7; gy++) {
        const sy = P.y - gy * unit;
        if (sy > 10 && sy < height - 10) {
          ctx.beginPath();
          ctx.moveTo(14, sy);
          ctx.lineTo(width - 14, sy);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = colors.muted;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(P.x, 14);
      ctx.lineTo(P.x, height - 14);
      ctx.stroke();
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = colors.muted;
      ctx.fillText('y轴', P.x + 14, 24);
      ctx.fillText('x轴', width - 26, P.y - 8);
      ctx.restore();
    }

    // Baseline l
    drawSegment(ctx, { x: 16, y: P.y }, { x: width - 16, y: P.y }, colors.fg, 2.2);

    const k = s3State.scaleK;
    const stripEl = document.getElementById('s3-angle-strip');
    const relEl = document.getElementById('s3-relation-card');

    if (s3State.kAngle === 90) {
      const ax = s3State.ax;
      const ay = s3State.ay;
      // Rotate vector PA=(ax, ay) clockwise by 90 deg -> (ay, -ax), scaled by k
      const bx = k * ay;
      const by = -k * ax;

      const A = toScreen(ax, ay);
      const B = toScreen(bx, by);
      const M = toScreen(ax, 0);
      const N = toScreen(bx, 0);

      // Triangles △AMP (blue) and △PNB (coral)
      drawPolygonFill(ctx, [A, M, P], colors.blue, 0.16);
      drawPolygonFill(ctx, [P, N, B], colors.coral, 0.16);

      drawSegment(ctx, A, M, colors.blue, 2.5, [5, 3]);
      drawSegment(ctx, B, N, colors.coral, 2.5, [5, 3]);
      drawSegment(ctx, M, P, colors.coral, 2.8);
      drawSegment(ctx, P, N, colors.blue, 2.8);
      drawSegment(ctx, A, P, colors.fg, 2.8);
      drawSegment(ctx, P, B, colors.fg, 2.8);

      // Three right-angle marks ("一线三垂直")
      if (Math.abs(ay) > 0.4) drawRightAngleMark(ctx, M, A, P, 9, colors.blue);
      if (Math.abs(by) > 0.4) drawRightAngleMark(ctx, N, B, P, 9, colors.coral);
      drawRightAngleMark(ctx, P, A, B, 11, colors.emerald);

      const aLabel = s3State.showCoord
        ? `A(${ax.toFixed(1)}, ${ay.toFixed(1)}) 👆拖我`
        : 'A (👆拖动变形)';
      const bLabel = s3State.showCoord
        ? `B(${bx.toFixed(1)}, ${by.toFixed(1)})`
        : k === 1
        ? 'B (全等对应)'
        : `B (k=${k.toFixed(1)})`;

      drawPoint(ctx, M.x, M.y, 'M', colors.blue, { oy: ay >= 0 ? 17 : -15 });
      drawPoint(ctx, N.x, N.y, 'N', colors.coral, { oy: by >= 0 ? 17 : -15 });
      drawPoint(ctx, P.x, P.y, s3State.showCoord ? 'O(0,0)' : 'P(90°)', colors.emerald, { oy: 18 });
      drawPoint(ctx, B.x, B.y, bLabel, colors.coral, { oy: by >= 0 ? -14 : 16 });
      drawPoint(ctx, A.x, A.y, aLabel, colors.amber, {
        draggable: true,
        radius: 6.5,
        oy: ay >= 0 ? -15 : 17
      });

      const sameSide = ay * by >= -0.01;
      const amLen = Math.abs(ay);
      const bnLen = Math.abs(by);
      const mnLen = Math.abs(bx - ax);
      const ang1 = Math.round(Math.atan2(Math.abs(ay), Math.abs(ax) || 0.01) * RAD);
      const ang2 = 90 - ang1;

      if (stripEl) {
        stripEl.innerHTML = `<strong>倒角消消乐</strong>：平角上 <code>∠APM(${ang1}°) + 90° + ∠BPN(${ang2}°) = 180°</code> ⇒ <code>∠APM + ∠BPN = 90°</code>；直角△AMP中 <code>∠APM + ∠A = 90°</code> ⇒ 消去同角立刻得 <strong><code>∠A = ∠BPN = ${ang2}°</code></strong>（六上：同角的余角相等）！`;
      }
      if (relEl) {
        if (Math.abs(k - 1) < 0.03) {
          relEl.innerHTML = sameSide
            ? `<strong style="color:${colors.emerald}">【同侧标准 K 字全等】</strong><code>Rt△AMP ≌ Rt△PNB (AAS)</code> ⇒ <code>AM(${amLen.toFixed(1)}) = PN</code>，<code>MP = NB(${bnLen.toFixed(1)})</code> ⇒ 底边 <strong><code>MN = AM + BN = ${mnLen.toFixed(1)}</code></strong>（两高之和）！`
            : `<strong style="color:${colors.amber}">【异侧变形 K 字全等】</strong>你把顶点拖到了直线两侧！全等依然成立 <code>Rt△AMP ≌ Rt△PNB</code>，但底边变成了<strong>两高之差</strong>：<strong><code>MN = |AM - BN| = |${amLen.toFixed(1)} - ${bnLen.toFixed(1)}| = ${mnLen.toFixed(1)}</code></strong>！`;
        } else {
          relEl.innerHTML = `<strong style="color:${colors.blue}">【九上相似无缝升级 k = ${k.toFixed(2)}】</strong>三个直角没变，<code>Rt△AMP ∽ Rt△PNB (AA)</code>！对应边成比例 <code>PN = k·AM = ${(k * amLen).toFixed(2)}</code>，<code>BN = k·MP = ${bnLen.toFixed(2)}</code>，面积比 <strong><code>S₂ : S₁ = k² = ${(k * k).toFixed(2)}</code></strong>！`;
        }
      }
    } else {
      // Exact 60° general 一线三等角: ∠AMP = ∠APB = ∠PNB = 60°
      let r = Math.hypot(s3State.ax, s3State.ay);
      r = Math.max(2.6, Math.min(5.2, r));
      // Angle theta1 = ∠APM clamped to (20°, 100°) so both M and N stay cleanly on line l
      let theta1 = Math.atan2(Math.max(0.8, s3State.ay), Math.max(0.5, -s3State.ax));
      theta1 = Math.max(22 * DEG, Math.min(98 * DEG, theta1));
      const theta2 = 120 * DEG - theta1;

      const ax = -r * Math.cos(theta1);
      const ay = r * Math.sin(theta1);
      const bx = k * r * Math.cos(theta2);
      const by = k * r * Math.sin(theta2);

      const pmLen = (r * Math.sin(120 * DEG - theta1)) / Math.sin(60 * DEG);
      const pnLen = (k * r * Math.sin(theta1)) / Math.sin(60 * DEG);

      const A = toScreen(ax, ay);
      const B = toScreen(bx, by);
      const M = toScreen(-pmLen, 0);
      const N = toScreen(pnLen, 0);

      drawPolygonFill(ctx, [A, M, P], colors.blue, 0.16);
      drawPolygonFill(ctx, [P, N, B], colors.coral, 0.16);

      drawSegment(ctx, A, M, colors.blue, 2.5);
      drawSegment(ctx, B, N, colors.coral, 2.5);
      drawSegment(ctx, A, P, colors.fg, 2.8);
      drawSegment(ctx, P, B, colors.fg, 2.8);

      drawAngleArc(ctx, M, P, A, 20, colors.blue, '60°');
      drawAngleArc(ctx, P, B, A, 22, colors.emerald, '60°');
      drawAngleArc(ctx, N, B, P, 20, colors.coral, '60°');

      drawPoint(ctx, M.x, M.y, 'M', colors.blue, { oy: 18 });
      drawPoint(ctx, N.x, N.y, 'N', colors.coral, { oy: 18 });
      drawPoint(ctx, P.x, P.y, 'P(60°)', colors.emerald, { oy: 18 });
      drawPoint(ctx, B.x, B.y, k === 1 ? 'B (全等)' : `B (k=${k.toFixed(1)})`, colors.coral, { oy: -14 });
      drawPoint(ctx, A.x, A.y, 'A (👆拖动变形)', colors.amber, { draggable: true, radius: 6.5, oy: -15 });

      const d1 = Math.round(theta1 * RAD);
      const d2 = 120 - d1;
      if (stripEl) {
        stripEl.innerHTML = `<strong>一般一线三等角（三个 60°）倒角</strong>：平角上 <code>∠APM(${d1}°) + 60° + ∠BPN(${d2}°) = 180°</code> ⇒ <code>∠APM + ∠BPN = 120°</code>；左△中 <code>∠APM + ∠A = 180° - 60° = 120°</code> ⇒ 照样秒出 <strong><code>∠A = ∠BPN = ${d2}°</code></strong>！`;
      }
      if (relEl) {
        relEl.innerHTML =
          Math.abs(k - 1) < 0.03
            ? `<strong style="color:${colors.emerald}">【60° 一线三等角全等】</strong>当 <code>PA = PB</code> 时，<code>△AMP ≌ △PNB (AAS)</code>！不仅直角能用 K 字型，<strong>等边三角形、等腰梯形底角只要一条线上摆出三个等角（90°、60°、α），全都能用同一套倒角模板通杀</strong>！`
            : `<strong style="color:${colors.blue}">【九上压轴母题：60° 一线三等角相似】</strong>即使去掉 <code>PA = PB</code>（当前 <code>k = ${k.toFixed(2)}</code>），两对角依然相等，<code>△AMP ∽ △PNB (AA)</code>，常用来在等边三角形翻折题里列比例式 <code>AM · BN = MP · PN</code>！`;
      }
    }
  }

  function initStage3() {
    document.querySelectorAll('.s3-angle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        s3State.kAngle = parseInt(btn.getAttribute('data-kangle'), 10);
        if (s3State.kAngle === 60) {
          s3State.showCoord = false;
          s3State.ax = -2.8;
          s3State.ay = 3.2;
        }
        document.querySelectorAll('.s3-angle-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawStage3();
      });
    });

    const btnSame = document.getElementById('btn-s3-same');
    if (btnSame) {
      btnSame.addEventListener('click', () => {
        s3State.ax = -3.0;
        s3State.ay = 4.0;
        drawStage3();
      });
    }

    const btnOpp = document.getElementById('btn-s3-opp');
    if (btnOpp) {
      btnOpp.addEventListener('click', () => {
        s3State.kAngle = 90;
        document.querySelectorAll('.s3-angle-btn').forEach((b) =>
          b.classList.toggle('is-active', b.getAttribute('data-kangle') === '90')
        );
        s3State.ax = 2.2;
        s3State.ay = 3.8;
        markMilestone('s3_explored');
        drawStage3();
      });
    }

    const btnCoord = document.getElementById('btn-s3-coord');
    if (btnCoord) {
      btnCoord.addEventListener('click', () => {
        s3State.kAngle = 90;
        document.querySelectorAll('.s3-angle-btn').forEach((b) =>
          b.classList.toggle('is-active', b.getAttribute('data-kangle') === '90')
        );
        s3State.showCoord = !s3State.showCoord;
        btnCoord.classList.toggle('is-active', s3State.showCoord);
        btnCoord.textContent = s3State.showCoord ? '关闭平面直角坐标系' : '开启坐标系秒杀模式（八下衔接）';
        markMilestone('s3_explored');
        drawStage3();
      });
    }

    const kEl = document.getElementById('s3-scale-k');
    const kVal = document.getElementById('s3-scale-k-val');
    if (kEl) {
      kEl.addEventListener('input', () => {
        s3State.scaleK = parseFloat(kEl.value);
        if (kVal) kVal.textContent = s3State.scaleK === 1 ? '1.00 (全等)' : `${s3State.scaleK.toFixed(2)} (相似)`;
        markMilestone('s3_explored');
        drawStage3();
      });
    }

    const btnResetK = document.getElementById('btn-s3-reset-k');
    if (btnResetK) {
      btnResetK.addEventListener('click', () => {
        s3State.scaleK = 1.0;
        if (kEl) kEl.value = 1.0;
        if (kVal) kVal.textContent = '1.00 (全等)';
        drawStage3();
      });
    }

    const canvasS3 = document.getElementById('canvas-s3');
    if (canvasS3) {
      const getPos = (e) => {
        const rect = canvasS3.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      canvasS3.addEventListener('pointerdown', (e) => {
        const pos = getPos(e);
        const axScreen = s3State.lastP.x + s3State.ax * s3State.unitPx;
        const ayScreen = s3State.lastP.y - s3State.ay * s3State.unitPx;
        if (Math.hypot(pos.x - axScreen, pos.y - ayScreen) <= 34) {
          s3State.draggingA = true;
          canvasS3.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });

      canvasS3.addEventListener('pointermove', (e) => {
        const pos = getPos(e);
        const axScreen = s3State.lastP.x + s3State.ax * s3State.unitPx;
        const ayScreen = s3State.lastP.y - s3State.ay * s3State.unitPx;
        if (!s3State.draggingA) {
          canvasS3.style.cursor = Math.hypot(pos.x - axScreen, pos.y - ayScreen) <= 28 ? 'grab' : 'default';
          return;
        }
        canvasS3.style.cursor = 'grabbing';
        let mx = (pos.x - s3State.lastP.x) / s3State.unitPx;
        let my = (s3State.lastP.y - pos.y) / s3State.unitPx;
        mx = Math.max(-5.4, Math.min(3.5, mx));
        my = Math.max(-2.6, Math.min(5.0, my));
        if (Math.hypot(mx, my) < 1.8) {
          my = 2.0;
        }
        if (s3State.showCoord) {
          // Snap gently near half-integers for clean coordinate reading
          mx = Math.round(mx * 2) / 2;
          my = Math.round(my * 2) / 2;
        }
        s3State.ax = mx;
        s3State.ay = my;
        markMilestone('s3_explored');
        drawStage3();
      });

      const stop = () => {
        s3State.draggingA = false;
        canvasS3.style.cursor = 'default';
      };
      canvasS3.addEventListener('pointerup', stop);
      canvasS3.addEventListener('pointercancel', stop);
    }
  }

  // =========================================================================
  // 7. STAGE 4: 互动破题诊所（5 道典型关 · 可点亮辅助线 SVG）
  // =========================================================================
  const clinicProblems = [
    {
      id: 'q1',
      tag: '第 1 关 · 判定避坑诊所',
      title: '火眼金睛找伪证：小明的 3 行证明哪里翻车了？',
      stem: '如图，已知线段 AB，点 C₁、C₂ 在射线 AX 上，且满足 BC₁ = BC₂ = 7，公共边 AB = AB，公共角 ∠BAC₁ = ∠BAC₂ = 40°。小明写道：“在 △ABC₁ 和 △ABC₂ 中，∵ AB=AB，BC₁=BC₂，∠A=∠A，∴ △ABC₁ ≌ △ABC₂。”请问小明的推理错在哪里？',
      hintText: '观察相等的角 ∠A 的位置：它是夹在已知两边 AB 和 BC 之间，还是其中一边 BC 的对角？',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 165" class="w-full max-w-[360px] mx-auto select-none">
          <line x1="36" y1="134" x2="316" y2="134" stroke="${c.muted}" stroke-width="2"/>
          <line x1="48" y1="134" x2="178" y2="30" stroke="${c.fg}" stroke-width="2.6"/>
          <line x1="178" y1="30" x2="122" y2="134" stroke="${c.coral}" stroke-width="2.5"/>
          <line x1="178" y1="30" x2="250" y2="134" stroke="${c.blue}" stroke-width="2.5"/>
          ${showHint ? `<path d="M 110 112 A 120 120 0 0 0 260 118" fill="none" stroke="${c.amber}" stroke-width="1.8" stroke-dasharray="5 4"/>` : ''}
          <circle cx="48" cy="134" r="4.5" fill="${c.fg}"/>
          <circle cx="178" cy="30" r="4.5" fill="${c.amber}"/>
          <circle cx="122" cy="134" r="4.5" fill="${c.coral}"/>
          <circle cx="250" cy="134" r="4.5" fill="${c.blue}"/>
          <text x="44" y="152" font-size="13" font-weight="600" fill="${c.fg}">A(40°)</text>
          <text x="172" y="20" font-size="13" font-weight="600" fill="${c.amber}">B</text>
          <text x="108" y="152" font-size="13" font-weight="600" fill="${c.coral}">C₁(钝角)</text>
          <text x="235" y="152" font-size="13" font-weight="600" fill="${c.blue}">C₂(锐角)</text>
          <text x="122" y="76" font-size="12" font-weight="600" fill="${c.coral}">7</text>
          <text x="220" y="78" font-size="12" font-weight="600" fill="${c.blue}">7</text>
        </svg>`,
      options: [
        '公共边 AB 不能作为全等条件使用',
        '把“SSA（边·边·角）”误当成了“SAS”，∠A 不是 AB 与 BC 的夹角',
        '应该改用 AAA 定理来证明这两个三角形全等',
        '只有当 ∠A = 60° 时才能用边边角判定全等'
      ],
      correct: 1,
      explain: '一针见血！已知两边是 AB 和 BC，它们的亲生夹角是 ∠B，而 ∠A 是边 BC 的对角——这正是第一关圆规实验里的“SSA 双解陷阱”！图中钝角 △ABC₁ 和锐角 △ABC₂ 满足一模一样的三个条件，却显然不全等（除非 ∠A = 90° 升级为八上的 HL 定理）。'
    },
    {
      id: 'q2',
      tag: '第 2 关 · 见中点条件反射',
      title: '中线取值范围必考题：千万别直接套加减！',
      stem: '在 △ABC 中，已知 AB = 6，AC = 10，AD 是 BC 边上的中线（即 BD = CD）。请问中线 AD 长度的取值范围是？',
      hintText: '点击“点亮破题辅助线”：延长 AD 至 E 使 DE = AD，连接 CE，看看 △ACE 的三边长分别是多少！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 175" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="130,24 56,112 248,112" fill="${c.blue}" fill-opacity="0.1"/>
          ${showHint ? `<polygon points="130,24 248,112 174,160" fill="${c.emerald}" fill-opacity="0.13"/>` : ''}
          <line x1="56" y1="112" x2="248" y2="112" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="130" y1="24" x2="56" y2="112" stroke="${c.blue}" stroke-width="2.5"/>
          <line x1="130" y1="24" x2="248" y2="112" stroke="${c.fg}" stroke-width="2.5"/>
          <line x1="130" y1="24" x2="152" y2="112" stroke="${c.coral}" stroke-width="2.5"/>
          ${
            showHint
              ? `<line x1="152" y1="112" x2="174" y2="160" stroke="${c.coral}" stroke-width="2.4" stroke-dasharray="5 3"/>
                 <line x1="248" y1="112" x2="174" y2="160" stroke="${c.blue}" stroke-width="2.5" stroke-dasharray="5 3"/>
                 <circle cx="174" cy="160" r="4.5" fill="${c.coral}"/>
                 <text x="182" y="166" font-size="12" font-weight="600" fill="${c.coral}">E (CE=AB=6, AE=2AD)</text>`
              : ''
          }
          <circle cx="130" cy="24" r="4.5" fill="${c.fg}"/>
          <circle cx="56" cy="112" r="4.5" fill="${c.fg}"/>
          <circle cx="248" cy="112" r="4.5" fill="${c.fg}"/>
          <circle cx="152" cy="112" r="4.5" fill="${c.coral}"/>
          <text x="124" y="15" font-size="13" font-weight="600" fill="${c.fg}">A</text>
          <text x="40" y="122" font-size="13" font-weight="600" fill="${c.fg}">B</text>
          <text x="256" y="122" font-size="13" font-weight="600" fill="${c.fg}">C</text>
          <text x="142" y="128" font-size="12" font-weight="600" fill="${c.coral}">D(中点)</text>
          <text x="68" y="64" font-size="12" font-weight="600" fill="${c.blue}">AB=6</text>
          <text x="196" y="62" font-size="12" font-weight="600" fill="${c.fg}">AC=10</text>
        </svg>`,
      options: [
        '4 < AD < 16（直接用 10 - 6 和 10 + 6）',
        '2 < AD < 8（倍长中线构造 △ACE：4 < 2AD < 16）',
        '3 < AD < 5',
        '1 < AD < 8'
      ],
      correct: 1,
      explain: '满分破局！延长 AD 到 E 使 DE = AD，连接 CE，由 △ABD ≌ △ECD（SAS）把 AB = 6 搬到 CE = 6。在 △ACE 中，三边为 AC = 10、CE = 6、AE = 2AD，故 10 - 6 < 2AD < 10 + 6 ⇒ 4 < 2AD < 16，两边除以 2 得 2 < AD < 8！'
    },
    {
      id: 'q3',
      tag: '第 3 关 · 高频口诀模型',
      title: '角平分线遇平行线 = 双等腰“化折为直”！',
      stem: '如图，在 △ABC 中，AB = 7，AC = 5。∠ABC 与 ∠ACB 的平分线交于点 O，过点 O 作 MN ∥ BC，分别交 AB、AC 于点 M、N。求 △AMN 的周长！',
      hintText: '口诀：“角平分线 + 平行线 → 必出等腰三角形”！点亮提示看看 MO 等于哪段、NO 等于哪段？',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 168" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="154,20 52,144 282,144" fill="${c.muted}" fill-opacity="0.08" stroke="${c.fg}" stroke-width="2.2"/>
          <line x1="94" y1="93" x2="235" y2="93" stroke="${c.primary}" stroke-width="2.5"/>
          <line x1="52" y1="144" x2="162" y2="93" stroke="${c.amber}" stroke-width="1.8" stroke-dasharray="4 3"/>
          <line x1="282" y1="144" x2="162" y2="93" stroke="${c.teal}" stroke-width="1.8" stroke-dasharray="4 3"/>
          ${
            showHint
              ? `<line x1="94" y1="93" x2="52" y2="144" stroke="${c.coral}" stroke-width="3.4"/>
                 <line x1="94" y1="93" x2="162" y2="93" stroke="${c.coral}" stroke-width="3.4"/>
                 <line x1="162" y1="93" x2="235" y2="93" stroke="${c.emerald}" stroke-width="3.4"/>
                 <line x1="235" y1="93" x2="282" y2="144" stroke="${c.emerald}" stroke-width="3.4"/>
                 <text x="115" y="85" font-size="12" font-weight="600" fill="${c.coral}">MO=MB</text>
                 <text x="180" y="85" font-size="12" font-weight="600" fill="${c.emerald}">NO=NC</text>`
              : ''
          }
          <circle cx="154" cy="20" r="4" fill="${c.fg}"/>
          <circle cx="94" cy="93" r="4" fill="${c.coral}"/>
          <circle cx="162" cy="93" r="4.5" fill="${c.amber}"/>
          <circle cx="235" cy="93" r="4" fill="${c.emerald}"/>
          <text x="149" y="14" font-size="13" font-weight="600" fill="${c.fg}">A</text>
          <text x="36" y="152" font-size="13" font-weight="600" fill="${c.fg}">B</text>
          <text x="288" y="152" font-size="13" font-weight="600" fill="${c.fg}">C</text>
          <text x="74" y="92" font-size="13" font-weight="600" fill="${c.coral}">M</text>
          <text x="157" y="110" font-size="12" font-weight="600" fill="${c.amber}">O</text>
          <text x="242" y="92" font-size="13" font-weight="600" fill="${c.emerald}">N</text>
          <text x="64" y="64" font-size="12" font-weight="600" fill="${c.fg}">AB=7</text>
          <text x="218" y="62" font-size="12" font-weight="600" fill="${c.fg}">AC=5</text>
        </svg>`,
      options: [
        '10',
        '12（周长恰好转化为 AB + AC = 7 + 5）',
        '14',
        '缺少 BC 的长度，无法求出周长'
      ],
      correct: 1,
      explain: '上海期中期末超高频母题！∵ BO 平分 ∠ABC ⇒ ∠MBO = ∠OBC；又 ∵ MN ∥ BC ⇒ ∠MOB = ∠OBC（内错角），∴ ∠MBO = ∠MOB ⇒ MO = MB（等角对等边）！同理 NO = NC。于是 △AMN 周长 = AM + (MO + NO) + AN = (AM + MB) + (AN + NC) = AB + AC = 7 + 5 = 12，跟底边 BC 多长毫无关系！'
    },
    {
      id: 'q4',
      tag: '第 4 关 · 手拉手模型识别',
      title: '共顶点双等边：不用量角器，秒报拉手线夹角！',
      stem: '如图，△ABC 和 △CDE 都是等边三角形（顶角均为 60°），且共用顶点 C（点 D 落在任意位置）。连接“拉手线” AD 与 BE 交于点 P。请问 △ACD 与 △BCE 全等的依据，以及直线 AD 与 BE 所夹锐角 ∠APB 的度数分别是？',
      hintText: '把 C 当作共顶点肩膀：CA=CB（左等边两腰），CD=CE（右等边两腰），中间夹角 ∠ACD 与 ∠BCE 都等于 60° + ∠BCD！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 170" class="w-full max-w-[360px] mx-auto select-none">
          <polygon points="155,132 68,132 111,57" fill="${c.muted}" fill-opacity="0.1" stroke="${c.fg}" stroke-width="2"/>
          <polygon points="155,132 255,118 193,39" fill="${c.muted}" fill-opacity="0.1" stroke="${c.fg}" stroke-width="2"/>
          ${
            showHint
              ? `<polygon points="155,132 111,57 193,39" fill="${c.blue}" fill-opacity="0.17"/>
                 <polygon points="155,132 68,132 255,118" fill="${c.coral}" fill-opacity="0.17"/>`
              : ''
          }
          <line x1="111" y1="57" x2="193" y2="39" stroke="${c.blue}" stroke-width="2.6"/>
          <line x1="68" y1="132" x2="255" y2="118" stroke="${c.coral}" stroke-width="2.6"/>
          <circle cx="155" cy="132" r="4.5" fill="${c.fg}"/>
          <circle cx="111" cy="57" r="4" fill="${c.blue}"/>
          <circle cx="68" cy="132" r="4" fill="${c.coral}"/>
          <circle cx="193" cy="39" r="4" fill="${c.blue}"/>
          <circle cx="255" cy="118" r="4" fill="${c.coral}"/>
          <text x="150" y="152" font-size="13" font-weight="600" fill="${c.fg}">C(共顶点)</text>
          <text x="93" y="53" font-size="13" font-weight="600" fill="${c.blue}">A</text>
          <text x="50" y="138" font-size="13" font-weight="600" fill="${c.coral}">B</text>
          <text x="197" y="34" font-size="13" font-weight="600" fill="${c.blue}">D</text>
          <text x="262" y="123" font-size="13" font-weight="600" fill="${c.coral}">E</text>
        </svg>`,
      options: [
        'SSS 判定全等，夹角为 45°',
        'SAS 判定全等，拉手线夹角恒等于旋转顶角 60°',
        'ASA 判定全等，夹角为 90°',
        'HL 判定全等，夹角随 △CDE 旋转而变化'
      ],
      correct: 1,
      explain: '正是第二关亲手拖过的“手拉手旋转全等”！CA = CB，CD = CE，且 ∠ACD = 60° + ∠BCD = ∠BCE，由 SAS 秒证 △ACD ≌ △BCE。因此 AD = BE，且两条拉手线的夹角永远等于等腰顶角（旋转角）60°（若是共顶点双正方形，夹角就恒为 90°）！'
    },
    {
      id: 'q5',
      tag: '第 5 关 · 坐标系 K 字型秒杀',
      title: '压轴基本功：3 秒口算等腰直角三角形第三顶点坐标！',
      stem: '在平面直角坐标系中，等腰 Rt△ABC 满足 ∠ABC = 90°，AB = BC。已知点 A(-1, 4)，点 B(2, 0) 在 x 轴上，且点 C 在第一象限。求点 C 的坐标！',
      hintText: '千万别硬列勾股方程！点击“点亮破题辅助线”：过 A、C 分别向 x 轴作垂线 AM、CN，直接数直角边格子！',
      svg: (showHint, c) => `
        <svg viewBox="0 0 340 170" class="w-full max-w-[360px] mx-auto select-none">
          <line x1="20" y1="136" x2="320" y2="136" stroke="${c.fg}" stroke-width="2"/>
          <line x1="95" y1="14" x2="95" y2="156" stroke="${c.muted}" stroke-width="1.5"/>
          <line x1="71" y1="40" x2="143" y2="136" stroke="${c.fg}" stroke-width="2.6"/>
          <line x1="143" y1="136" x2="239" y2="64" stroke="${c.fg}" stroke-width="2.6"/>
          <line x1="71" y1="40" x2="239" y2="64" stroke="${c.muted}" stroke-width="1.4" stroke-dasharray="4 4"/>
          ${
            showHint
              ? `<polygon points="71,40 71,136 143,136" fill="${c.blue}" fill-opacity="0.18"/>
                 <polygon points="143,136 239,136 239,64" fill="${c.coral}" fill-opacity="0.18"/>
                 <line x1="71" y1="40" x2="71" y2="136" stroke="${c.blue}" stroke-width="2.4" stroke-dasharray="4 3"/>
                 <line x1="239" y1="64" x2="239" y2="136" stroke="${c.coral}" stroke-width="2.4" stroke-dasharray="4 3"/>
                 <text x="36" y="92" font-size="12" font-weight="600" fill="${c.blue}">AM=4</text>
                 <text x="90" y="152" font-size="12" font-weight="600" fill="${c.coral}">MB=3</text>
                 <text x="176" y="152" font-size="12" font-weight="600" fill="${c.blue}">BN=4</text>
                 <text x="245" y="106" font-size="12" font-weight="600" fill="${c.coral}">CN=3</text>`
              : ''
          }
          <circle cx="71" cy="40" r="4.5" fill="${c.blue}"/>
          <circle cx="143" cy="136" r="4.5" fill="${c.emerald}"/>
          <circle cx="239" cy="64" r="4.5" fill="${c.coral}"/>
          <text x="48" y="30" font-size="12" font-weight="600" fill="${c.blue}">A(-1, 4)</text>
          <text x="128" y="153" font-size="12" font-weight="600" fill="${c.emerald}">B(2, 0)</text>
          <text x="234" y="54" font-size="12" font-weight="600" fill="${c.coral}">C(?, ?)</text>
          <text x="99" y="25" font-size="12" fill="${c.muted}">y</text>
          <text x="310" y="128" font-size="12" fill="${c.muted}">x</text>
        </svg>`,
      options: [
        'C(5, 4)',
        'C(6, 3)（由 K 字全等：横坐标 2 + 4 = 6，纵坐标 3）',
        'C(4, 3)',
        'C(6, 4)'
      ],
      correct: 1,
      explain: '上海中考 24/25 题必杀技！过 A(-1, 4) 作 AM ⊥ x 轴于 M(-1, 0)，过 C 作 CN ⊥ x 轴于 N。立刻构成“一线三垂直（K字全等）” Rt△AMB ≌ Rt△BNC（AAS）！数长度：高 AM = 4 ⇒ 底 BN = 4；底 MB = 2 - (-1) = 3 ⇒ 高 CN = 3。从 B(2, 0) 向右走 4 格、向上走 3 格，3 秒报出 C(2 + 4, 3) = (6, 3)！'
    }
  ];

  const clinicState = {
    currentIdx: 0,
    hints: {},
    answers: {} // idx -> selectedOptionIndex
  };

  function renderClinic() {
    const container = document.getElementById('clinic-card-mount');
    const pillsEl = document.getElementById('clinic-pills');
    const scoreEl = document.getElementById('clinic-score');
    if (!container) return;

    const colors = getThemeColors();
    const idx = clinicState.currentIdx;
    const prob = clinicProblems[idx];
    const showHint = !!clinicState.hints[idx];
    const chosen = clinicState.answers[idx];
    const isSolved = chosen !== undefined;

    let correctCount = 0;
    clinicProblems.forEach((p, i) => {
      if (clinicState.answers[i] === p.correct) correctCount++;
    });
    if (scoreEl) scoreEl.textContent = `已通关 ${correctCount} / ${clinicProblems.length}`;

    if (pillsEl) {
      pillsEl.innerHTML = clinicProblems
        .map((p, i) => {
          const ans = clinicState.answers[i];
          const statusDot =
            ans === undefined ? '' : ans === p.correct ? ' ✓' : ' ✗';
          const activeCls = i === idx ? 'is-active' : '';
          return `<button type="button" class="clinic-pill-btn ${activeCls}" data-qidx="${i}">第 ${i + 1} 关${statusDot}</button>`;
        })
        .join('');

      pillsEl.querySelectorAll('.clinic-pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          clinicState.currentIdx = parseInt(btn.getAttribute('data-qidx'), 10);
          renderClinic();
        });
      });
    }

    const optionsHtml = prob.options
      .map((opt, optIdx) => {
        const letter = ['A', 'B', 'C', 'D'][optIdx];
        let stateAttr = '';
        if (isSolved) {
          if (optIdx === prob.correct) stateAttr = 'data-ans-state="correct"';
          else if (optIdx === chosen) stateAttr = 'data-ans-state="wrong"';
        }
        return `
          <button type="button" class="clinic-option-btn" data-opt="${optIdx}" ${stateAttr}>
            <span class="clinic-opt-badge">${letter}</span>
            <span>${opt}</span>
          </button>`;
      })
      .join('');

    container.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold opacity-75">${prob.tag}</span>
          <button type="button" id="btn-clinic-hint" class="action-chip ${showHint ? 'is-active' : ''}">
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
          ${optionsHtml}
        </div>

        ${
          isSolved
            ? `<div class="clinic-feedback-box" data-ok="${chosen === prob.correct}">
                 <div class="font-bold text-sm mb-1">
                   ${chosen === prob.correct ? '🎉 回答正确！一眼看穿模型本质！' : `💡 再看一眼：正确答案是 ${['A', 'B', 'C', 'D'][prob.correct]}`}
                 </div>
                 <p class="text-xs leading-relaxed opacity-95">${prob.explain}</p>
               </div>`
            : ''
        }

        <div class="flex items-center justify-between pt-2">
          <button type="button" id="btn-clinic-prev" class="action-chip" ${idx === 0 ? 'disabled' : ''}>← 上一关</button>
          <button type="button" id="btn-clinic-next" class="action-chip" ${idx === clinicProblems.length - 1 ? 'disabled' : ''}>下一关 →</button>
        </div>
      </div>
    `;

    document.getElementById('btn-clinic-hint')?.addEventListener('click', () => {
      clinicState.hints[idx] = !clinicState.hints[idx];
      renderClinic();
    });

    container.querySelectorAll('.clinic-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const optIdx = parseInt(btn.getAttribute('data-opt'), 10);
        clinicState.answers[idx] = optIdx;
        if (optIdx === prob.correct) {
          markMilestone(`clinic_${idx}`);
        }
        renderClinic();
      });
    });

    document.getElementById('btn-clinic-prev')?.addEventListener('click', () => {
      if (clinicState.currentIdx > 0) {
        clinicState.currentIdx--;
        renderClinic();
      }
    });

    document.getElementById('btn-clinic-next')?.addEventListener('click', () => {
      if (clinicState.currentIdx < clinicProblems.length - 1) {
        clinicState.currentIdx++;
        renderClinic();
      }
    });
  }

  // =========================================================================
  // 8. Live Resize & Theme Change Synchronization
  // =========================================================================
  function redrawAll() {
    updateProgressUI();
    drawStage1();
    drawStage2();
    drawStage3();
    renderClinic();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initStage1();
    initStage2();
    initStage3();
    renderClinic();
    updateProgressUI();
    requestAnimationFrame(redrawAll);

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(redrawAll));
      ['canvas-s1', 'canvas-s2', 'canvas-s3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) ro.observe(el.parentElement);
      });
    } else {
      window.addEventListener('resize', redrawAll);
    }

    window.addEventListener('themechange', redrawAll);
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => requestAnimationFrame(redrawAll));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    }
  });
})();
