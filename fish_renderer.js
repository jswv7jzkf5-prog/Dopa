/* フィッシュハンター Web — 5ステージ背景・オフスクリーンキャッシュ・全30種リアル描画 */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});
  const TWO_PI = Math.PI * 2;

  // 旧Safari / WebView 向け roundRect フォールバック
  if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      let tl, tr, br, bl;
      if (Array.isArray(radii)) {
        tl = radii[0] || 0; tr = radii[1] != null ? radii[1] : tl;
        br = radii[2] != null ? radii[2] : tl; bl = radii[3] != null ? radii[3] : tr;
      } else {
        const r = Math.min(radii || 0, Math.abs(w) / 2, Math.abs(h) / 2);
        tl = tr = br = bl = r;
      }
      this.moveTo(x + tl, y);
      this.lineTo(x + w - tr, y);
      this.quadraticCurveTo(x + w, y, x + w, y + tr);
      this.lineTo(x + w, y + h - br);
      this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
      this.lineTo(x + bl, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - bl);
      this.lineTo(x, y + tl);
      this.quadraticCurveTo(x, y, x + tl, y);
      this.closePath();
      return this;
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function hexToRgba(hex, a) {
    if (!hex || hex[0] !== "#") return "rgba(255,255,255," + a + ")";
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }

  // 共通の4層リアル眼球
  function drawRealisticEye(ctx, x, y, r, irisColor, pupilRatio, glowColor) {
    ctx.save();
    if (glowColor) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = r * 1.4;
    }
    // 1. 強膜リング
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TWO_PI);
    ctx.fillStyle = "#e8f2f6";
    ctx.fill();
    ctx.lineWidth = Math.max(0.8, r * 0.16);
    ctx.strokeStyle = "rgba(10, 22, 34, 0.72)";
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 2. 虹彩グラデ
    const ig = ctx.createRadialGradient(x - r * 0.18, y - r * 0.2, r * 0.1, x, y, r * 0.85);
    ig.addColorStop(0, irisColor || "#ffd95e");
    ig.addColorStop(0.72, irisColor || "#cc8818");
    ig.addColorStop(1, "#1e2028");
    ctx.beginPath();
    ctx.arc(x, y, r * 0.82, 0, TWO_PI);
    ctx.fillStyle = ig;
    ctx.fill();

    // 3. 瞳孔
    ctx.beginPath();
    ctx.arc(x + r * 0.06, y, r * (pupilRatio || 0.46), 0, TWO_PI);
    ctx.fillStyle = "#080b10";
    ctx.fill();

    // 4. シャープなハイライト2点
    ctx.beginPath();
    ctx.arc(x - r * 0.26, y - r * 0.28, r * 0.24, 0, TWO_PI);
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x + r * 0.24, y + r * 0.22, r * 0.11, 0, TWO_PI);
    ctx.fillStyle = "rgba(255,255,255,0.68)";
    ctx.fill();
    ctx.restore();
  }

  // 共通の三日月エラ蓋
  function drawGillLine(ctx, x, y, h, color) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.5);
    ctx.quadraticCurveTo(x - h * 0.34, y, x, y + h * 0.5);
    ctx.strokeStyle = color || "rgba(15, 25, 38, 0.45)";
    ctx.lineWidth = Math.max(1.2, h * 0.09);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }

  // 放射状の鰭条（すじ）入り透過ヒレ
  function drawFinRays(ctx, ox, oy, pts, fillTop, fillTip, rayColor, rayCount) {
    if (pts.length < 3) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.closePath();

    // 先端方向への簡易グラデ
    let maxD = 1;
    let fx = pts[0][0], fy = pts[0][1];
    for (let i = 0; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - ox, pts[i][1] - oy);
      if (d > maxD) {
        maxD = d;
        fx = pts[i][0];
        fy = pts[i][1];
      }
    }
    const fg = ctx.createLinearGradient(ox, oy, fx, fy);
    fg.addColorStop(0, fillTop);
    fg.addColorStop(1, fillTip);
    ctx.fillStyle = fg;
    ctx.fill();

    // 放射状のすじ
    ctx.clip();
    ctx.strokeStyle = rayColor || "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1;
    const rays = rayCount || 6;
    const first = pts[0];
    const last = pts[pts.length - 1];
    for (let i = 1; i < rays; i++) {
      const t = i / rays;
      const tx = first[0] + (last[0] - first[0]) * t;
      const ty = first[1] + (last[1] - first[1]) * t;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + (tx - ox) * 1.45, oy + (ty - oy) * 1.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 千鳥ウロコパターン生成
  function createScalePattern(baseStroke, fillAlpha) {
    const c = makeCanvas(24, 24);
    const g = c.getContext("2d");
    g.strokeStyle = baseStroke || "rgba(255,255,255,0.16)";
    g.fillStyle = "rgba(255,255,255," + (fillAlpha || 0.05) + ")";
    g.lineWidth = 1;
    for (let row = 0; row < 3; row++) {
      for (let col = -1; col < 3; col++) {
        const cx = col * 12 + (row % 2) * 6;
        const cy = row * 8;
        g.beginPath();
        g.arc(cx, cy, 6, -Math.PI * 0.15, Math.PI * 0.85);
        g.fill();
        g.stroke();
      }
    }
    return c;
  }

  function createSharkNoiseCanvas() {
    const c = makeCanvas(48, 48);
    const g = c.getContext("2d");
    for (let i = 0; i < 240; i++) {
      const x = Math.random() * 48;
      const y = Math.random() * 48;
      g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)";
      g.fillRect(x, y, 1.4, 1.4);
    }
    return c;
  }

  function createGlowSprite(inner, mid, size) {
    const c = makeCanvas(size, size);
    const g = c.getContext("2d");
    const r = size / 2;
    const gr = g.createRadialGradient(r, r, 1, r, r, r);
    gr.addColorStop(0, inner);
    gr.addColorStop(0.45, mid);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function createCoinFrames() {
    const frames = [];
    const n = 8;
    const size = 34;
    for (let i = 0; i < n; i++) {
      const c = makeCanvas(size, size);
      const g = c.getContext("2d");
      const phase = (i / n) * Math.PI;
      const sx = Math.max(0.22, Math.abs(Math.cos(phase)));
      g.translate(size / 2, size / 2);
      g.scale(sx, 1);

      const gr = g.createRadialGradient(-4, -5, 2, 0, 0, 14);
      gr.addColorStop(0, "#fff8be");
      gr.addColorStop(0.45, "#ffc833");
      gr.addColorStop(0.85, "#c97b04");
      gr.addColorStop(1, "#7d4900");
      g.beginPath();
      g.arc(0, 0, 13, 0, TWO_PI);
      g.fillStyle = gr;
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = "#ffec9e";
      g.stroke();

      g.beginPath();
      g.arc(0, 0, 8.5, 0, TWO_PI);
      g.strokeStyle = "rgba(130, 75, 0, 0.55)";
      g.lineWidth = 1.4;
      g.stroke();

      g.fillStyle = "rgba(255,255,255,0.65)";
      g.beginPath();
      g.ellipse(-4, -4, 3, 2, -0.5, 0, TWO_PI);
      g.fill();
      frames.push(c);
    }
    return frames;
  }

  function createBubbleSprite() {
    const c = makeCanvas(28, 28);
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(10, 9, 1, 14, 14, 12);
    gr.addColorStop(0, "rgba(255,255,255,0.65)");
    gr.addColorStop(0.65, "rgba(160,235,255,0.12)");
    gr.addColorStop(0.92, "rgba(200,245,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(14, 14, 12, 0, TWO_PI);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.88)";
    g.beginPath();
    g.arc(10, 9, 2.3, 0, TWO_PI);
    g.fill();
    return c;
  }

  function createNetSprite() {
    const size = 140;
    const c = makeCanvas(size, size);
    const g = c.getContext("2d");
    const r = size / 2;
    g.translate(r, r);

    // 淡い網の光幕
    const bg = g.createRadialGradient(0, 0, 8, 0, 0, r - 6);
    bg.addColorStop(0, "rgba(155, 245, 255, 0.25)");
    bg.addColorStop(0.7, "rgba(95, 215, 255, 0.14)");
    bg.addColorStop(1, "rgba(95, 215, 255, 0.0)");
    g.fillStyle = bg;
    g.beginPath();
    g.arc(0, 0, r - 6, 0, TWO_PI);
    g.fill();

    // 同心円メッシュ
    g.strokeStyle = "rgba(215, 250, 255, 0.78)";
    g.lineWidth = 1.6;
    [18, 34, 50, 62].forEach((rad, i) => {
      g.beginPath();
      g.arc(0, 0, rad, 0, TWO_PI);
      g.globalAlpha = 0.85 - i * 0.1;
      g.stroke();
    });
    g.globalAlpha = 0.72;
    // 放射＆網目クロス
    const spokes = 16;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * TWO_PI;
      g.beginPath();
      g.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
      g.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
      g.stroke();
      // 外周の結び目
      g.fillStyle = "#eaffff";
      g.beginPath();
      g.arc(Math.cos(a) * 62, Math.sin(a) * 62, 2.2, 0, TWO_PI);
      g.fill();
    }
    return c;
  }

  // =========================================================================
  // 個別ボディペイント関数（右向き +X が頭部, 中心(0,0)）
  // ベースキャッシュ用：体形＋カウンタシェーディング＋ウロコ＋リムライト＋ヒレ＋目
  // =========================================================================
  function addScaleOverlay(ctx, scaleCanvas, alpha) {
    if (!scaleCanvas) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const pat = ctx.createPattern(scaleCanvas, "repeat");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(-200, -140, 400, 280);
    }
    ctx.restore();
  }

  function drawRimAndSpecular(ctx, rx, ry, ox, oy) {
    ctx.save();
    const spec = ctx.createLinearGradient(ox, oy - ry, ox, oy - ry * 0.1);
    spec.addColorStop(0, "rgba(215, 252, 255, 0.55)");
    spec.addColorStop(0.5, "rgba(255, 255, 255, 0.22)");
    spec.addColorStop(1, "rgba(255,255,255,0)");
    ctx.beginPath();
    ctx.ellipse(ox, oy - ry * 0.38, rx * 0.66, ry * 0.28, -0.05, 0, TWO_PI);
    ctx.fillStyle = spec;
    ctx.fill();
    ctx.restore();
  }

  function paintStandardFish(ctx, spec, caches) {
    const id = spec.id;
    const w = spec.drawW;
    const h = spec.drawH;
    const rx = w * 0.36;
    const ry = h * 0.36;

    // 共通の魚雷〜楕円ボディヘルパー
    function fillBody(pathFn, topCol, midCol, botCol, scaleAlpha, useSharkNoise) {
      ctx.save();
      pathFn();
      const grad = ctx.createLinearGradient(0, -ry, 0, ry);
      grad.addColorStop(0, topCol);
      grad.addColorStop(0.52, midCol);
      grad.addColorStop(1, botCol);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.clip();
      if (useSharkNoise) addScaleOverlay(ctx, caches.sharkNoise, scaleAlpha || 0.7);
      else if (scaleAlpha > 0) addScaleOverlay(ctx, caches.scales, scaleAlpha);
      drawRimAndSpecular(ctx, rx, ry, 2, -2);
      ctx.restore();

      ctx.save();
      pathFn();
      ctx.strokeStyle = "rgba(8, 22, 36, 0.38)";
      ctx.lineWidth = Math.max(1, h * 0.025);
      ctx.stroke();
      ctx.restore();
    }

    switch (id) {
      case "clownfish": {
        drawFinRays(ctx, -rx * 0.8, 0, [[-rx * 0.7, -ry * 0.45], [-w * 0.47, -ry * 0.78], [-w * 0.49, 0], [-w * 0.47, ry * 0.78], [-rx * 0.7, ry * 0.45]], "#ff7a1a", "rgba(255,100,20,0.6)", "rgba(30,15,5,0.4)", 7);
        ctx.save(); ctx.beginPath(); ctx.moveTo(-rx * 0.72, -ry * 0.5); ctx.quadraticCurveTo(-w * 0.5, -ry * 0.85, -w * 0.48, 0); ctx.quadraticCurveTo(-w * 0.5, ry * 0.85, -rx * 0.72, ry * 0.5); ctx.strokeStyle = "#18100a"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        drawFinRays(ctx, -2, -ry * 0.7, [[-rx * 0.5, -ry * 0.7], [-2, -h * 0.48], [rx * 0.45, -ry * 0.72]], "#ff7714", "rgba(255,140,40,0.7)", "#221208", 6);
        drawFinRays(ctx, 0, ry * 0.72, [[-rx * 0.35, ry * 0.7], [-2, h * 0.45], [rx * 0.25, ry * 0.7]], "#ff7714", "rgba(255,140,40,0.7)", "#221208", 4);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.05, ry * 0.92, 0, 0, TWO_PI); };
        fillBody(p, "#d84600", "#ff7718", "#ffab4f", 0.14, false);
        ctx.save(); p(); ctx.clip();
        [rx * 0.48, -rx * 0.04, -rx * 0.62].forEach((bx, idx) => {
          const bw = idx === 1 ? rx * 0.32 : rx * 0.24;
          ctx.beginPath();
          ctx.moveTo(bx - bw / 2, -h);
          ctx.quadraticCurveTo(bx + bw * 0.45, 0, bx - bw / 2, h);
          ctx.lineTo(bx + bw / 2, h);
          ctx.quadraticCurveTo(bx + bw * 1.25, 0, bx + bw / 2, -h);
          ctx.closePath();
          ctx.fillStyle = "#f9fcff";
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = "#19100a";
          ctx.stroke();
        });
        ctx.restore();
        drawGillLine(ctx, rx * 0.34, 0, ry * 0.75, "rgba(25,12,0,0.45)");
        drawRealisticEye(ctx, rx * 0.72, -ry * 0.18, 4.2, "#ffb347", 0.55);
        break;
      }

      case "yellow_tang": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.82, -ry * 0.25], [-w * 0.47, -ry * 0.68], [-w * 0.42, 0], [-w * 0.47, ry * 0.68], [-rx * 0.82, ry * 0.25]], "#ffd922", "rgba(255,235,85,0.42)", "rgba(180,120,0,0.4)", 6);
        drawFinRays(ctx, -2, -ry * 0.85, [[-rx * 0.68, -ry * 0.55], [0, -h * 0.49], [rx * 0.55, -ry * 0.48]], "#ffca00", "rgba(255,240,120,0.65)", "rgba(170,115,0,0.35)", 8);
        drawFinRays(ctx, -2, ry * 0.85, [[-rx * 0.68, ry * 0.55], [0, h * 0.48], [rx * 0.45, ry * 0.5]], "#ffc200", "rgba(255,235,100,0.6)", "rgba(170,115,0,0.35)", 7);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 1.18, 2);
          ctx.quadraticCurveTo(rx * 0.6, -ry * 1.05, -rx * 0.12, -ry * 1.02);
          ctx.quadraticCurveTo(-rx * 0.75, -ry * 0.8, -rx * 0.96, 0);
          ctx.quadraticCurveTo(-rx * 0.75, ry * 0.8, -rx * 0.12, ry * 1.02);
          ctx.quadraticCurveTo(rx * 0.6, ry * 1.0, rx * 1.18, 2);
          ctx.closePath();
        };
        fillBody(p, "#d8a800", "#ffea2e", "#fff48d", 0.16, false);
        // 尾柄の白いトゲ
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.ellipse(-rx * 0.78, 0, 5.5, 2.2, 0, 0, TWO_PI); ctx.fill();
        drawGillLine(ctx, rx * 0.35, 0, ry * 0.9, "rgba(165,112,0,0.45)");
        drawRealisticEye(ctx, rx * 0.62, -ry * 0.25, 4.3, "#ffdd55", 0.5);
        break;
      }

      case "butterflyfish": {
        drawFinRays(ctx, -rx * 0.82, 0, [[-rx * 0.75, -ry * 0.3], [-w * 0.47, -ry * 0.62], [-w * 0.44, 0], [-w * 0.47, ry * 0.62], [-rx * 0.75, ry * 0.3]], "#f2dc5d", "rgba(255,245,195,0.45)", "rgba(120,100,20,0.35)", 6);
        drawFinRays(ctx, 0, -ry * 0.85, [[-rx * 0.65, -ry * 0.6], [-4, -h * 0.49], [rx * 0.5, -ry * 0.55]], "#ffd23f", "rgba(255,248,180,0.5)", "rgba(90,80,30,0.35)", 8);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 1.15, 4);
          ctx.quadraticCurveTo(rx * 0.55, -ry * 1.08, -rx * 0.1, -ry * 1.05);
          ctx.quadraticCurveTo(-rx * 0.8, -ry * 0.75, -rx * 0.92, 0);
          ctx.quadraticCurveTo(-rx * 0.8, ry * 0.75, -rx * 0.1, ry * 1.05);
          ctx.quadraticCurveTo(rx * 0.55, ry * 0.95, rx * 1.15, 4);
          ctx.closePath();
        };
        fillBody(p, "#d8cf96", "#f7f5dc", "#fffce8", 0.25, false);
        ctx.save(); p(); ctx.clip();
        ctx.strokeStyle = "rgba(85, 78, 45, 0.38)";
        ctx.lineWidth = 2.2;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 9 - 14, -ry * 1.2);
          ctx.lineTo(i * 9 + 16, ry * 1.2);
          ctx.stroke();
        }
        // 目を隠す暗色縦帯
        ctx.fillStyle = "rgba(25, 22, 18, 0.82)";
        ctx.beginPath();
        ctx.moveTo(rx * 0.34, -h); ctx.lineTo(rx * 0.62, -h);
        ctx.lineTo(rx * 0.74, h); ctx.lineTo(rx * 0.44, h);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        // 尾柄付近の偽目玉斑点
        ctx.beginPath(); ctx.arc(-rx * 0.42, -ry * 0.38, 6.2, 0, TWO_PI); ctx.fillStyle = "#fff9dc"; ctx.fill();
        ctx.beginPath(); ctx.arc(-rx * 0.42, -ry * 0.38, 4.2, 0, TWO_PI); ctx.fillStyle = "#16161b"; ctx.fill();
        drawRealisticEye(ctx, rx * 0.56, -ry * 0.26, 4.1, "#484238", 0.58);
        break;
      }

      case "porcupinefish": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.85, -ry * 0.3], [-w * 0.48, -ry * 0.6], [-w * 0.46, ry * 0.6], [-rx * 0.85, ry * 0.3]], "#b89060", "rgba(230,210,175,0.45)", "rgba(80,55,25,0.35)", 5);
        const p = () => { ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.02, ry * 0.95, 0, 0, TWO_PI); };
        fillBody(p, "#6e4c2a", "#bd9562", "#f4ebd4", 0.14, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "rgba(56, 36, 18, 0.72)";
        [[-10, -8, 3.6], [6, -10, 4], [14, -1, 3.2], [-4, 2, 3.8], [-16, 4, 3], [2, -16, 2.8], [-12, -14, 3]].forEach((s) => {
          ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, TWO_PI); ctx.fill();
        });
        ctx.restore();
        // 小トゲ突起
        ctx.fillStyle = "#f4e6c4";
        for (let i = 0; i < 10; i++) {
          const ang = -Math.PI * 0.88 + (i / 9) * Math.PI * 0.78;
          const sx = Math.cos(ang) * rx * 0.96;
          const sy = Math.sin(ang) * ry * 0.9;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(Math.cos(ang) * (rx * 1.15), Math.sin(ang) * (ry * 1.18));
          ctx.lineTo(Math.cos(ang + 0.1) * rx * 0.95, Math.sin(ang + 0.1) * ry * 0.9);
          ctx.closePath(); ctx.fill();
        }
        drawRealisticEye(ctx, rx * 0.65, -ry * 0.2, 5.2, "#ffd578", 0.52);
        break;
      }

      case "lionfish": {
        // 扇状の透過毒棘ひれ
        for (let i = 0; i < 8; i++) {
          const ang = -Math.PI * 0.86 + i * 0.2;
          const x1 = -rx * 0.25 + Math.cos(ang) * rx * 0.55;
          const y1 = -ry * 0.45 + Math.sin(ang) * ry * 0.2;
          const x2 = x1 + Math.cos(ang) * 28;
          const y2 = y1 + Math.sin(ang) * 24 - 4;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
          ctx.strokeStyle = i % 2 === 0 ? "rgba(255,235,215,0.85)" : "rgba(180,45,35,0.85)";
          ctx.lineWidth = 3.2; ctx.lineCap = "round"; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
          ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1; ctx.stroke();
        }
        // 大きな透過胸びれ
        drawFinRays(ctx, 2, 2, [[-2, 0], [-28, 28], [-12, 30], [10, 22], [14, 6]], "rgba(200,50,40,0.7)", "rgba(255,220,200,0.22)", "rgba(130,20,15,0.65)", 7);
        drawFinRays(ctx, -rx * 0.78, 0, [[-rx * 0.75, -ry * 0.3], [-w * 0.48, -ry * 0.65], [-w * 0.48, ry * 0.65], [-rx * 0.75, ry * 0.3]], "rgba(255,245,230,0.5)", "rgba(255,245,230,0.18)", "rgba(140,35,25,0.5)", 6);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 0.96, ry * 0.78, 0, 0, TWO_PI); };
        fillBody(p, "#8c2218", "#e8c4b0", "#fff4ec", 0.12, false);
        ctx.save(); p(); ctx.clip();
        for (let sx = -rx; sx <= rx; sx += 11) {
          ctx.fillStyle = "rgba(128, 22, 16, 0.88)";
          ctx.fillRect(sx, -ry * 1.2, 5.5, ry * 2.4);
        }
        ctx.restore();
        drawGillLine(ctx, rx * 0.35, 0, ry * 0.8, "rgba(70,10,8,0.55)");
        drawRealisticEye(ctx, rx * 0.64, -ry * 0.22, 4.8, "#ff9248", 0.5);
        break;
      }

      case "sardine": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.82, -2], [-w * 0.48, -ry * 1.15], [-w * 0.36, 0], [-w * 0.48, ry * 1.15], [-rx * 0.82, 2]], "rgba(155,205,235,0.65)", "rgba(220,245,255,0.22)", "rgba(70,115,150,0.5)", 5);
        drawFinRays(ctx, 0, -ry * 0.75, [[-8, -ry * 0.68], [-2, -h * 0.48], [6, -ry * 0.68]], "rgba(140,190,225,0.7)", "rgba(235,250,255,0.2)", "rgba(70,115,150,0.4)", 4);
        const p = () => { ctx.beginPath(); ctx.ellipse(1, 0, rx * 1.12, ry * 0.72, 0, 0, TWO_PI); };
        fillBody(p, "#1d4f82", "#8fd0f2", "#eef9ff", 0.28, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "rgba(14, 30, 58, 0.78)";
        for (let i = -2; i <= 3; i++) {
          ctx.beginPath(); ctx.arc(i * 6.5, -ry * 0.34, 1.4, 0, TWO_PI); ctx.fill();
        }
        ctx.restore();
        drawGillLine(ctx, rx * 0.52, 0, ry * 0.85, "rgba(40,80,120,0.5)");
        drawRealisticEye(ctx, rx * 0.84, -ry * 0.14, 3.2, "#c6ecff", 0.52);
        break;
      }

      case "blue_tang": {
        // 鮮黄の三角尾びれ
        drawFinRays(ctx, -rx * 0.8, 0, [[-rx * 0.78, -ry * 0.22], [-w * 0.48, -ry * 0.7], [-w * 0.46, ry * 0.7], [-rx * 0.78, ry * 0.22]], "#ffe11a", "#fff380", "rgba(190,140,0,0.45)", 6);
        drawFinRays(ctx, 0, -ry * 0.85, [[-rx * 0.7, -ry * 0.55], [0, -h * 0.48], [rx * 0.5, -ry * 0.52]], "#0d4ed9", "rgba(40,120,255,0.55)", "#091844", 7);
        drawFinRays(ctx, 0, ry * 0.85, [[-rx * 0.7, ry * 0.55], [0, h * 0.47], [rx * 0.45, ry * 0.5]], "#0d4ed9", "rgba(40,120,255,0.55)", "#091844", 6);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.05, ry * 0.92, 0, 0, TWO_PI); };
        fillBody(p, "#0039a6", "#1678f2", "#47a8ff", 0.18, false);
        // パレット状の黒い曲線バンド
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#0e1526";
        ctx.beginPath();
        ctx.moveTo(rx * 0.7, -ry * 0.2);
        ctx.bezierCurveTo(rx * 0.2, -ry * 1.05, -rx * 0.55, -ry * 0.85, -rx * 0.85, -ry * 0.15);
        ctx.lineTo(-rx * 0.85, ry * 0.2);
        ctx.bezierCurveTo(-rx * 0.4, ry * 0.1, -rx * 0.15, ry * 0.55, rx * 0.2, ry * 0.4);
        ctx.bezierCurveTo(rx * 0.4, ry * 0.2, rx * 0.45, -ry * 0.1, rx * 0.7, -ry * 0.2);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-rx * 0.15, -ry * 0.1, rx * 0.32, ry * 0.24, -0.1, 0, TWO_PI); ctx.fillStyle = "#1678f2"; ctx.fill();
        ctx.restore();
        drawRealisticEye(ctx, rx * 0.7, -ry * 0.2, 4.1, "#ffeb66", 0.54);
        break;
      }

      case "boxfish": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.85, -ry * 0.22], [-w * 0.48, -ry * 0.5], [-w * 0.46, ry * 0.5], [-rx * 0.85, ry * 0.22]], "#e6aa19", "rgba(255,220,100,0.45)", "rgba(130,90,0,0.4)", 5);
        const p = () => {
          ctx.beginPath();
          ctx.roundRect(-rx * 0.92, -ry * 0.86, rx * 1.88, ry * 1.66, [10, 16, 12, 8]);
        };
        fillBody(p, "#d18f08", "#ffd42e", "#ffefb0", 0.12, false);
        // 頭＆尾の角2対
        ctx.fillStyle = "#f2df9e";
        ctx.beginPath(); ctx.moveTo(rx * 0.78, -ry * 0.65); ctx.lineTo(rx * 1.25, -ry * 0.85); ctx.lineTo(rx * 0.88, -ry * 0.35); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-rx * 0.82, ry * 0.55); ctx.lineTo(-rx * 1.2, ry * 0.85); ctx.lineTo(-rx * 0.85, ry * 0.25); ctx.closePath(); ctx.fill();
        // 水玉斑点
        ctx.save(); p(); ctx.clip();
        [[-12, -8], [0, -10], [10, -4], [-4, 4], [-14, 6], [8, 8], [16, -9]].forEach((pt) => {
          ctx.beginPath(); ctx.arc(pt[0], pt[1], 3.1, 0, TWO_PI);
          ctx.fillStyle = "rgba(195, 238, 255, 0.85)"; ctx.fill();
          ctx.strokeStyle = "rgba(70, 50, 10, 0.55)"; ctx.lineWidth = 1; ctx.stroke();
        });
        ctx.restore();
        drawRealisticEye(ctx, rx * 0.62, -ry * 0.26, 4.6, "#88e8ff", 0.52);
        break;
      }

      case "longnose": {
        drawFinRays(ctx, -rx * 0.75, 0, [[-rx * 0.72, -ry * 0.25], [-w * 0.48, -ry * 0.58], [-w * 0.45, ry * 0.58], [-rx * 0.72, ry * 0.25]], "rgba(255,255,255,0.65)", "rgba(255,255,255,0.2)", "rgba(120,120,120,0.4)", 5);
        drawFinRays(ctx, -6, -ry * 0.8, [[-rx * 0.62, -ry * 0.5], [-4, -h * 0.49], [rx * 0.35, -ry * 0.5]], "#ffe126", "rgba(255,240,120,0.6)", "rgba(150,120,0,0.4)", 8);
        // ピンセット吻
        ctx.fillStyle = "#ffe666";
        ctx.beginPath(); ctx.moveTo(rx * 0.5, -4); ctx.lineTo(w * 0.48, -1.5); ctx.lineTo(w * 0.48, 2.5); ctx.lineTo(rx * 0.5, 5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#222"; ctx.lineWidth = 1; ctx.stroke();
        const p = () => { ctx.beginPath(); ctx.ellipse(-4, 0, rx * 0.86, ry * 0.96, 0, 0, TWO_PI); };
        fillBody(p, "#d8b400", "#ffea2e", "#fff480", 0.14, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#16161c";
        ctx.fillRect(rx * 0.14, -h, rx * 0.8, ry * 1.05);
        ctx.fillStyle = "#f9fcff";
        ctx.fillRect(rx * 0.14, 0, rx * 0.8, ry * 1.1);
        ctx.restore();
        ctx.beginPath(); ctx.arc(-rx * 0.48, ry * 0.48, 4.2, 0, TWO_PI); ctx.fillStyle = "#15151a"; ctx.fill();
        drawRealisticEye(ctx, rx * 0.42, -ry * 0.25, 4.1, "#ffe57f", 0.55);
        break;
      }

      case "squirrelfish": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.82, -ry * 0.25], [-w * 0.48, -ry * 0.72], [-w * 0.36, 0], [-w * 0.48, ry * 0.72], [-rx * 0.82, ry * 0.25]], "#d12028", "rgba(255,100,90,0.45)", "rgba(255,220,200,0.4)", 6);
        drawFinRays(ctx, -2, -ry * 0.8, [[-rx * 0.55, -ry * 0.65], [-2, -h * 0.49], [rx * 0.45, -ry * 0.62]], "#b5151d", "rgba(255,120,100,0.55)", "#fff0e0", 7);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.06, ry * 0.88, 0, 0, TWO_PI); };
        fillBody(p, "#8c0d16", "#e02c32", "#ffaca8", 0.42, false);
        drawGillLine(ctx, rx * 0.34, 0, ry * 0.85, "rgba(75, 5, 10, 0.55)");
        // 特徴的な大きな黒瞳
        drawRealisticEye(ctx, rx * 0.66, -ry * 0.16, 6.2, "#ffcf70", 0.68);
        break;
      }

      case "red_snapper": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.82, -ry * 0.3], [-w * 0.48, -ry * 0.78], [-w * 0.36, 0], [-w * 0.48, ry * 0.78], [-rx * 0.82, ry * 0.3]], "#f06572", "rgba(95,180,255,0.45)", "rgba(255,235,235,0.45)", 8);
        drawFinRays(ctx, -2, -ry * 0.76, [[-rx * 0.6, -ry * 0.68], [-2, -h * 0.49], [rx * 0.48, -ry * 0.62]], "#e05062", "rgba(255,190,195,0.45)", "rgba(255,240,240,0.4)", 9);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 1.15, 2);
          ctx.quadraticCurveTo(rx * 0.65, -ry * 1.02, -rx * 0.08, -ry * 0.98);
          ctx.quadraticCurveTo(-rx * 0.72, -ry * 0.75, -rx * 0.95, 0);
          ctx.quadraticCurveTo(-rx * 0.72, ry * 0.75, -rx * 0.08, ry * 0.98);
          ctx.quadraticCurveTo(rx * 0.65, ry * 0.92, rx * 1.15, 2);
          ctx.closePath();
        };
        fillBody(p, "#c4384f", "#f28e98", "#fff0f2", 0.34, false);
        // コバルトブルーの小さな星点
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#5bc0ff";
        for (let i = 0; i < 14; i++) {
          const bx = -rx * 0.6 + (i * 11) % (rx * 1.3);
          const by = -ry * 0.68 + ((i * 7) % 5) * 4;
          ctx.beginPath(); ctx.arc(bx, by, 1.5, 0, TWO_PI); ctx.fill();
        }
        ctx.restore();
        drawGillLine(ctx, rx * 0.38, 0, ry * 0.95, "rgba(120,25,38,0.45)");
        drawRealisticEye(ctx, rx * 0.72, -ry * 0.22, 5.2, "#ffd99a", 0.52);
        break;
      }

      case "napoleon": {
        drawFinRays(ctx, -rx * 0.88, 0, [[-rx * 0.82, -ry * 0.36], [-w * 0.48, -ry * 0.72], [-w * 0.46, ry * 0.72], [-rx * 0.82, ry * 0.36]], "#0f7c78", "rgba(90,235,215,0.42)", "rgba(200,255,245,0.38)", 8);
        drawFinRays(ctx, -4, -ry * 0.78, [[-rx * 0.65, -ry * 0.62], [-8, -h * 0.49], [rx * 0.4, -ry * 0.7]], "#0f7a82", "rgba(100,230,220,0.4)", "#0a3b42", 8);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 1.12, 8);
          ctx.quadraticCurveTo(rx * 1.24, -ry * 0.65, rx * 0.68, -ry * 1.02); // 額のコブ
          ctx.quadraticCurveTo(-rx * 0.1, -ry * 1.04, -rx * 0.92, -ry * 0.38);
          ctx.lineTo(-rx * 0.92, ry * 0.38);
          ctx.quadraticCurveTo(-rx * 0.15, ry * 0.95, rx * 0.75, ry * 0.76);
          ctx.quadraticCurveTo(rx * 1.08, ry * 0.55, rx * 1.12, 8);
          ctx.closePath();
        };
        fillBody(p, "#0c5e75", "#1fb2a8", "#8ef2db", 0.3, false);
        ctx.save(); p(); ctx.clip();
        ctx.strokeStyle = "rgba(8, 60, 72, 0.36)";
        ctx.lineWidth = 2;
        for (let i = -3; i <= 4; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 12, -ry);
          ctx.bezierCurveTo(i * 12 + 8, -ry * 0.3, i * 12 - 8, ry * 0.3, i * 12 + 4, ry);
          ctx.stroke();
        }
        ctx.restore();
        // 厚い唇
        ctx.strokeStyle = "#5ad4c8"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(rx * 0.94, ry * 0.25); ctx.lineTo(rx * 1.16, ry * 0.14); ctx.stroke();
        drawGillLine(ctx, rx * 0.36, 0, ry * 0.95, "rgba(6,45,56,0.5)");
        drawRealisticEye(ctx, rx * 0.62, -ry * 0.26, 4.8, "#56f2df", 0.5);
        break;
      }

      case "marlin": {
        // 長い上顎の吻
        ctx.fillStyle = "#173c68";
        ctx.beginPath(); ctx.moveTo(rx * 0.92, -3); ctx.lineTo(w * 0.49, 0); ctx.lineTo(rx * 0.92, 4); ctx.closePath(); ctx.fill();
        // 帆のような大背びれ
        drawFinRays(ctx, 2, -ry * 0.65, [[-rx * 0.72, -ry * 0.45], [-rx * 0.35, -h * 0.49], [rx * 0.22, -h * 0.46], [rx * 0.52, -ry * 0.52]], "#1a68c4", "rgba(95,195,255,0.45)", "rgba(220,245,255,0.5)", 10);
        // 鋭角な三日月尾びれ
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.82, -2], [-w * 0.48, -h * 0.44], [-w * 0.36, 0], [-w * 0.48, h * 0.44], [-rx * 0.82, 2]], "#0d325c", "rgba(40,120,210,0.68)", "rgba(185,235,255,0.4)", 6);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 1.05, 0);
          ctx.quadraticCurveTo(rx * 0.45, -ry * 0.78, -rx * 0.92, -ry * 0.24);
          ctx.lineTo(-rx * 0.92, ry * 0.24);
          ctx.quadraticCurveTo(rx * 0.45, ry * 0.78, rx * 1.05, 0);
          ctx.closePath();
        };
        fillBody(p, "#0c3a78", "#3d8ee0", "#ebf8ff", 0.2, false);
        drawGillLine(ctx, rx * 0.5, 0, ry * 0.8, "rgba(12,35,68,0.5)");
        drawRealisticEye(ctx, rx * 0.74, -ry * 0.14, 4.4, "#92e0ff", 0.52);
        break;
      }

      case "bluefin": {
        drawFinRays(ctx, -rx * 0.88, 0, [[-rx * 0.86, -4], [-w * 0.48, -h * 0.46], [-w * 0.36, 0], [-w * 0.48, h * 0.46], [-rx * 0.86, 4]], "#162d52", "rgba(80,120,175,0.55)", "#dbefff", 6);
        drawFinRays(ctx, 4, -ry * 0.8, [[-rx * 0.08, -ry * 0.82], [-2, -h * 0.48], [rx * 0.26, -ry * 0.76]], "#13294d", "rgba(65,120,190,0.45)", "#d0eaff", 5);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.08, ry * 0.88, 0, 0, TWO_PI); };
        fillBody(p, "#091d42", "#2764a6", "#e8f4ff", 0.22, false);
        // 鮮やかな黄色の小離鰭（背・腹後方）
        ctx.fillStyle = "#ffe02e";
        for (let i = 0; i < 6; i++) {
          const fx = -rx * 0.32 - i * 8;
          ctx.beginPath(); ctx.moveTo(fx, -ry * 0.58 + i * 2.5); ctx.lineTo(fx - 3, -ry * 0.86 + i * 2.8); ctx.lineTo(fx - 5, -ry * 0.52 + i * 2.5); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(fx, ry * 0.58 - i * 2.5); ctx.lineTo(fx - 3, ry * 0.86 - i * 2.8); ctx.lineTo(fx - 5, ry * 0.52 - i * 2.5); ctx.closePath(); ctx.fill();
        }
        drawGillLine(ctx, rx * 0.44, 0, ry * 0.9, "rgba(10,25,52,0.5)");
        drawRealisticEye(ctx, rx * 0.76, -ry * 0.16, 4.8, "#d4ecff", 0.52);
        break;
      }

      case "hammerhead": {
        drawFinRays(ctx, -rx * 0.88, 0, [[-rx * 0.85, -3], [-w * 0.49, -h * 0.44], [-w * 0.36, 2], [-w * 0.46, h * 0.3], [-rx * 0.85, 4]], "#41566a", "#7892aa", "rgba(255,255,255,0.22)", 5);
        drawFinRays(ctx, 2, -ry * 0.5, [[-rx * 0.15, -ry * 0.45], [-rx * 0.04, -h * 0.49], [rx * 0.25, -ry * 0.52]], "#3b4f62", "#698199", "rgba(255,255,255,0.2)", 4);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 0.98, 0);
          ctx.quadraticCurveTo(rx * 0.3, -ry * 0.68, -rx * 0.92, -ry * 0.2);
          ctx.lineTo(-rx * 0.92, ry * 0.2);
          ctx.quadraticCurveTo(rx * 0.3, ry * 0.68, rx * 0.98, 0);
          ctx.closePath();
        };
        fillBody(p, "#3a4f63", "#647f96", "#e4edf2", 0.85, true);
        // 特徴的なT字型ヘッド
        ctx.fillStyle = "#486076";
        ctx.beginPath(); ctx.roundRect(rx * 0.72, -ry * 0.92, 18, ry * 1.84, 7); ctx.fill();
        ctx.strokeStyle = "rgba(18,28,38,0.5)"; ctx.lineWidth = 1.6; ctx.stroke();
        drawRealisticEye(ctx, rx * 0.84, -ry * 0.82, 3.8, "#d6eefc", 0.55);
        drawRealisticEye(ctx, rx * 0.84, ry * 0.82, 3.8, "#d6eefc", 0.55);
        for (let i = 0; i < 4; i++) drawGillLine(ctx, rx * 0.42 - i * 6.5, 0, ry * 0.65, "rgba(18,28,38,0.58)");
        break;
      }

      case "great_white": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.86, -4], [-w * 0.49, -h * 0.46], [-w * 0.34, 0], [-w * 0.48, h * 0.4], [-rx * 0.86, 4]], "#374656", "#64778c", "rgba(255,255,255,0.18)", 6);
        drawFinRays(ctx, 4, -ry * 0.62, [[-rx * 0.16, -ry * 0.58], [-rx * 0.06, -h * 0.49], [rx * 0.34, -ry * 0.56]], "#344454", "#66788d", "rgba(255,255,255,0.15)", 5);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 1.15, -2);
          ctx.quadraticCurveTo(rx * 0.52, -ry * 0.9, -rx * 0.94, -ry * 0.25);
          ctx.lineTo(-rx * 0.94, ry * 0.25);
          ctx.quadraticCurveTo(rx * 0.4, ry * 0.88, rx * 0.98, ry * 0.38);
          ctx.quadraticCurveTo(rx * 0.72, ry * 0.16, rx * 1.15, -2);
          ctx.closePath();
        };
        fillBody(p, "#2d3b4a", "#516375", "#f6f9fb", 0.95, true);
        // シャープな白腹境界
        ctx.save(); p(); ctx.clip();
        ctx.beginPath();
        ctx.moveTo(rx * 1.2, ry * 0.08);
        ctx.lineTo(rx * 0.4, ry * 0.18);
        ctx.lineTo(-rx * 0.95, ry * 0.05);
        ctx.lineTo(-rx * 0.95, ry * 1.2);
        ctx.lineTo(rx * 1.2, ry * 1.2);
        ctx.closePath();
        ctx.fillStyle = "#f4f8fc";
        ctx.fill();
        ctx.restore();
        // 開いた顎の歯列
        ctx.fillStyle = "#3a0e14";
        ctx.beginPath(); ctx.moveTo(rx * 0.86, ry * 0.05); ctx.lineTo(rx * 0.56, ry * 0.28); ctx.lineTo(rx * 0.88, ry * 0.34); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(rx * 0.62 + i * 6, ry * 0.16);
          ctx.lineTo(rx * 0.65 + i * 6, ry * 0.27);
          ctx.lineTo(rx * 0.68 + i * 6, ry * 0.15);
          ctx.closePath(); ctx.fill();
        }
        for (let i = 0; i < 5; i++) drawGillLine(ctx, rx * 0.44 - i * 8, 2, ry * 0.64, "rgba(18,26,34,0.68)");
        drawRealisticEye(ctx, rx * 0.74, -ry * 0.2, 5.2, "#24303e", 0.65);
        break;
      }

      case "orca": {
        // 高い背びれ
        drawFinRays(ctx, 2, -ry * 0.65, [[-rx * 0.22, -ry * 0.58], [-rx * 0.12, -h * 0.49], [rx * 0.28, -ry * 0.58]], "#0b0e14", "#1b2434", "rgba(255,255,255,0.12)", 4);
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.84, -3], [-w * 0.49, -h * 0.42], [-w * 0.36, 0], [-w * 0.49, h * 0.42], [-rx * 0.84, 3]], "#0c1018", "#232e42", "rgba(255,255,255,0.14)", 5);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 1.12, 6);
          ctx.quadraticCurveTo(rx * 1.0, -ry * 0.82, rx * 0.15, -ry * 0.88);
          ctx.quadraticCurveTo(-rx * 0.48, -ry * 0.72, -rx * 0.94, -ry * 0.18);
          ctx.lineTo(-rx * 0.94, ry * 0.22);
          ctx.quadraticCurveTo(-rx * 0.25, ry * 0.82, rx * 0.86, ry * 0.64);
          ctx.quadraticCurveTo(rx * 1.12, ry * 0.48, rx * 1.12, 6);
          ctx.closePath();
        };
        fillBody(p, "#06090f", "#141b26", "#f4f8ff", 0.35, true);
        // 純白の顎〜腹・サドルパッチ・アイパッチ
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#f4f9ff";
        ctx.beginPath();
        ctx.moveTo(rx * 1.15, ry * 0.16);
        ctx.quadraticCurveTo(rx * 0.35, ry * 0.22, -rx * 0.55, ry * 0.66);
        ctx.lineTo(-rx * 0.95, ry * 1.1);
        ctx.lineTo(rx * 1.2, ry * 1.1);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        // サドルパッチ
        ctx.fillStyle = "rgba(220,235,250,0.68)";
        ctx.beginPath(); ctx.ellipse(-rx * 0.22, -ry * 0.54, rx * 0.18, ry * 0.16, 0.2, 0, TWO_PI); ctx.fill();
        // アイパッチ
        ctx.fillStyle = "#f6faff";
        ctx.beginPath(); ctx.ellipse(rx * 0.52, -ry * 0.26, rx * 0.22, ry * 0.14, -0.18, 0, TWO_PI); ctx.fill();
        drawRealisticEye(ctx, rx * 0.78, -ry * 0.08, 4.6, "#1f2e40", 0.62);
        break;
      }

      case "golden_whale": {
        drawFinRays(ctx, -rx * 0.92, 0, [[-rx * 0.88, -4], [-w * 0.49, -h * 0.42], [-w * 0.38, 0], [-w * 0.49, h * 0.42], [-rx * 0.88, 4]], "#c7860a", "#ffe785", "rgba(255,248,200,0.5)", 6);
        const p = () => {
          ctx.beginPath();
          ctx.moveTo(rx * 1.12, 6);
          ctx.quadraticCurveTo(rx * 0.98, -ry * 0.92, rx * 0.15, -ry * 0.92);
          ctx.quadraticCurveTo(-rx * 0.55, -ry * 0.72, -rx * 0.96, -ry * 0.18);
          ctx.lineTo(-rx * 0.96, ry * 0.2);
          ctx.quadraticCurveTo(-rx * 0.4, ry * 0.84, rx * 0.72, ry * 0.74);
          ctx.quadraticCurveTo(rx * 1.14, ry * 0.62, rx * 1.12, 6);
          ctx.closePath();
        };
        fillBody(p, "#9a5d00", "#ebb228", "#fff0aa", 0.2, false);
        // 腹部の縦溝（畝）
        ctx.save(); p(); ctx.clip();
        ctx.strokeStyle = "rgba(130, 74, 0, 0.45)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const yy = ry * 0.2 + i * 7.5;
          ctx.beginPath();
          ctx.moveTo(rx * 0.98, yy - 4);
          ctx.quadraticCurveTo(rx * 0.3, yy + 6, -rx * 0.3, yy - 2);
          ctx.stroke();
        }
        // 金粉ハイライト
        ctx.fillStyle = "rgba(255, 252, 200, 0.78)";
        for (let i = 0; i < 20; i++) {
          ctx.beginPath(); ctx.arc(-rx * 0.7 + (i * 19) % (rx * 1.6), -ry * 0.6 + ((i * 13) % 60), 1.6, 0, TWO_PI); ctx.fill();
        }
        ctx.restore();
        drawFinRays(ctx, rx * 0.18, ry * 0.52, [[rx * 0.12, ry * 0.42], [-rx * 0.28, h * 0.48], [-rx * 0.08, ry * 0.64]], "#b87804", "#ffe896", "rgba(255,248,200,0.4)", 4);
        drawRealisticEye(ctx, rx * 0.76, ry * 0.02, 5.2, "#ffd95e", 0.52, "#ffdf66");
        break;
      }

      default: {
        const p = () => { ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TWO_PI); };
        fillBody(p, "#257cb0", "#55b8e8", "#daf4ff", 0.2, false);
        drawRealisticEye(ctx, rx * 0.6, -ry * 0.2, 4, "#fff", 0.5);
      }
    }
  }

  // 全30種をレンダリングできる統合Renderer
  FH.Renderer = {
    bgCache: {},
    bodyCache: {},
    thumbCache: {},
    caches: null,

    init() {
      this.caches = {
        scales: createScalePattern("rgba(255,255,255,0.18)", 0.06),
        sharkNoise: createSharkNoiseCanvas(),
        coinFrames: createCoinFrames(),
        bubble: createBubbleSprite(),
        net: createNetSprite(),
        glowGold: createGlowSprite("rgba(255,242,160,0.85)", "rgba(255,190,40,0.32)", 128),
        glowCyan: createGlowSprite("rgba(155,248,255,0.82)", "rgba(65,195,255,0.28)", 128),
        glowRed: createGlowSprite("rgba(255,130,90,0.85)", "rgba(255,48,32,0.3)", 128),
        glowViolet: createGlowSprite("rgba(220,165,255,0.82)", "rgba(130,70,255,0.28)", 128)
      };

      // 軽量化しつつ body_wave 魚種の高精細ボディベースを初回キャッシュ
      FH.FISH_SPECS.forEach((spec) => {
        if (spec.swimMode === "body_wave") {
          this.getBodySprite(spec);
        }
      });
    },

    getBodySprite(spec) {
      if (this.bodyCache[spec.id]) return this.bodyCache[spec.id];
      const maxW = 308;
      const scale = spec.drawW > maxW ? maxW / spec.drawW : 1;
      const cw = Math.ceil(spec.drawW * scale) + 18;
      const ch = Math.ceil(spec.drawH * scale) + 18;
      const c = makeCanvas(cw, ch);
      const g = c.getContext("2d");
      g.translate(cw / 2, ch / 2);
      g.scale(scale, scale);
      paintStandardFish(g, spec, this.caches);
      this.bodyCache[spec.id] = { canvas: c, drawW: spec.drawW, drawH: spec.drawH };
      return this.bodyCache[spec.id];
    },

    // 図鑑モーダル用の鮮明なミニ画像生成（1回だけキャッシュ）
    getThumbnailDataURL(specId) {
      if (this.thumbCache[specId]) return this.thumbCache[specId];
      const spec = FH.FISH_MAP[specId];
      if (!spec) return "";
      const c = makeCanvas(160, 96);
      const g = c.getContext("2d");
      g.save();
      g.translate(80, 48);
      const fit = Math.min(132 / spec.drawW, 74 / spec.drawH);
      g.scale(fit, fit);
      this.drawFish(g, {
        spec,
        x: 0,
        y: 0,
        vx: 1,
        vy: 0,
        phase: 0.7,
        hitFlash: 0,
        frozen: false,
        inThumb: true
      }, "standard", 0.5);
      g.restore();
      const url = c.toDataURL("image/png");
      this.thumbCache[specId] = url;
      return url;
    },

    // ステージ静止背景のオフスクリーンキャッシュ（遅延生成＋切替前プリロード）
    getStageBg(stage) {
      if (this.bgCache[stage.id]) return this.bgCache[stage.id];
      const bw = 640, bh = 360;
      const c = makeCanvas(bw, bh);
      const g = c.getContext("2d");
      const pal = stage.palette;

      const grad = g.createLinearGradient(0, 0, 0, bh);
      grad.addColorStop(0, pal.top);
      grad.addColorStop(0.55, pal.mid);
      grad.addColorStop(1, pal.bottom);
      g.fillStyle = grad;
      g.fillRect(0, 0, bw, bh);

      // ステージ別の奥行きシルエット造形
      if (stage.ambientType === "reef") {
        // 遠景サンゴ礁
        g.fillStyle = "rgba(4, 38, 62, 0.52)";
        g.beginPath(); g.moveTo(0, bh); g.lineTo(0, 305); g.quadraticCurveTo(160, 260, 320, 310); g.quadraticCurveTo(490, 270, bw, 300); g.lineTo(bw, bh); g.closePath(); g.fill();
        const corals = [[65, 310, "#ff6f91"], [150, 320, "#ff9f43"], [260, 316, "#ff7eb3"], [420, 322, "#54d6be"], [540, 305, "#ff785a"]];
        corals.forEach(([cx, cy, col]) => {
          g.fillStyle = hexToRgba(col, 0.34);
          for (let b = -2; b <= 2; b++) {
            g.beginPath();
            g.moveTo(cx, cy + 28);
            g.quadraticCurveTo(cx + b * 14, cy - 12, cx + b * 20, cy - 32 - Math.abs(b) * 4);
            g.lineTo(cx + b * 20 + 6, cy - 30 - Math.abs(b) * 4);
            g.quadraticCurveTo(cx + b * 14 + 6, cy - 6, cx + 6, cy + 28);
            g.closePath(); g.fill();
          }
        });
      } else if (stage.ambientType === "kelp") {
        g.fillStyle = "rgba(3, 28, 30, 0.62)";
        g.beginPath(); g.moveTo(0, bh); g.lineTo(0, 312); g.quadraticCurveTo(210, 275, 420, 315); g.quadraticCurveTo(560, 280, bw, 305); g.lineTo(bw, bh); g.closePath(); g.fill();
        // 奥のケルプ silhouettes
        g.fillStyle = "rgba(18, 92, 72, 0.35)";
        for (let i = 0; i < 12; i++) {
          const kx = 24 + i * 54;
          g.beginPath();
          g.moveTo(kx, bh);
          g.bezierCurveTo(kx - 14, 240, kx + 18, 150, kx - 4, 70 + (i % 3) * 30);
          g.bezierCurveTo(kx + 24, 150, kx - 6, 240, kx + 9, bh);
          g.closePath(); g.fill();
        }
      } else if (stage.ambientType === "wreck") {
        // 沈没船シルエット
        g.fillStyle = "rgba(6, 20, 34, 0.72)";
        g.save();
        g.translate(390, 282);
        g.rotate(-0.14);
        g.fillRect(-130, -28, 255, 68);
        g.beginPath(); g.moveTo(125, -28); g.lineTo(175, -10); g.lineTo(125, 40); g.closePath(); g.fill();
        // マスト
        g.fillRect(-35, -180, 12, 160);
        g.fillRect(-75, -135, 92, 7);
        g.fillRect(45, -140, 10, 118);
        g.restore();
        g.fillStyle = "rgba(4, 16, 28, 0.85)";
        g.beginPath(); g.moveTo(0, bh); g.lineTo(0, 310); g.quadraticCurveTo(220, 286, 420, 316); g.quadraticCurveTo(560, 290, bw, 314); g.lineTo(bw, bh); g.closePath(); g.fill();
      } else if (stage.ambientType === "volcano") {
        // 熱水の赤橙照り返し
        const vglow = g.createRadialGradient(320, bh, 20, 320, bh, 280);
        vglow.addColorStop(0, "rgba(255, 98, 28, 0.42)");
        vglow.addColorStop(0.55, "rgba(180, 42, 18, 0.16)");
        vglow.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = vglow;
        g.fillRect(0, 0, bw, bh);
        // 玄武岩の噴気孔タワー
        g.fillStyle = "rgba(16, 8, 12, 0.84)";
        [[70, 240, 46], [190, 275, 36], [460, 232, 54], [570, 268, 40]].forEach(([vx, vy, vw]) => {
          g.beginPath();
          g.moveTo(vx - vw, bh);
          g.lineTo(vx - vw * 0.35, vy);
          g.lineTo(vx + vw * 0.35, vy + 4);
          g.lineTo(vx + vw, bh);
          g.closePath(); g.fill();
        });
      } else if (stage.ambientType === "abyss") {
        // 深海古代遺跡柱
        g.fillStyle = "rgba(12, 18, 52, 0.6)";
        [[110, 170, 30], [210, 215, 24], [470, 185, 28], [550, 230, 22]].forEach(([px, py, pw]) => {
          g.fillRect(px - pw / 2, py, pw, bh - py);
          g.fillRect(px - pw * 0.7, py - 8, pw * 1.4, 10);
        });
        const ag = g.createRadialGradient(320, 180, 15, 320, 180, 290);
        ag.addColorStop(0, "rgba(60, 225, 255, 0.12)");
        ag.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = ag;
        g.fillRect(0, 0, bw, bh);
      }

      // 下部砂地グラデ
      const ground = g.createLinearGradient(0, bh - 48, 0, bh);
      ground.addColorStop(0, "rgba(0,0,0,0)");
      ground.addColorStop(1, pal.ground);
      g.fillStyle = ground;
      g.fillRect(0, bh - 48, bw, 48);

      this.bgCache[stage.id] = c;
      return c;
    },

    drawStageBackground(ctx, W, H, stage, prevStage, transitionProg, time, quality, bgFishList, bubbles) {
      const bgCur = this.getStageBg(stage);
      if (prevStage && transitionProg < 1) {
        const bgOld = this.getStageBg(prevStage);
        ctx.drawImage(bgOld, 0, 0, W, H);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, transitionProg));
        ctx.drawImage(bgCur, 0, 0, W, H);
        ctx.restore();
      } else {
        ctx.drawImage(bgCur, 0, 0, W, H);
      }

      const isLight = quality === "light";

      // 揺れる光の筋（コースティクス / サンシャフト）
      const shaftCount = isLight ? 2 : 5;
      ctx.save();
      for (let i = 0; i < shaftCount; i++) {
        const sx = 140 + i * (W / shaftCount) + Math.sin(time * 0.4 + i * 1.4) * 38;
        const sw = 85 + (i % 2) * 50;
        const grad = ctx.createLinearGradient(sx, 0, sx + 140, H * 0.85);
        grad.addColorStop(0, stage.palette.shaft);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sx - sw / 2, 0);
        ctx.lineTo(sx + sw / 2, 0);
        ctx.lineTo(sx + sw * 1.5 + 110, H * 0.9);
        ctx.lineTo(sx - sw * 0.2 + 95, H * 0.9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 揺らめく前景海藻アクセント
      if (!isLight) {
        ctx.save();
        const isKelp = stage.ambientType === "kelp";
        const count = isKelp ? 9 : 4;
        for (let i = 0; i < count; i++) {
          const baseX = isKelp ? 50 + i * 146 : 60 + i * 380;
          const sway = Math.sin(time * 1.2 + i * 1.1) * 18;
          ctx.strokeStyle = isKelp ? "rgba(38, 165, 118, 0.26)" : hexToRgba(stage.palette.accent, 0.16);
          ctx.lineWidth = isKelp ? 10 : 7;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(baseX, H + 6);
          ctx.quadraticCurveTo(baseX + sway, H - 90, baseX - sway * 0.6, H - (isKelp ? 220 : 120));
          ctx.stroke();
        }
        ctx.restore();
      }

      // 遠景シルエット小魚群（大気遠近感）
      if (bgFishList && !isLight) {
        ctx.save();
        ctx.fillStyle = stage.ambientType === "abyss" ? "rgba(100, 175, 255, 0.11)" : "rgba(4, 24, 44, 0.20)";
        for (let i = 0; i < bgFishList.length; i++) {
          const bf = bgFishList[i];
          ctx.save();
          ctx.translate(bf.x, bf.y);
          if (bf.vx < 0) ctx.scale(-1, 1);
          ctx.beginPath();
          ctx.ellipse(0, 0, bf.sz, bf.sz * 0.44, 0, 0, TWO_PI);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-bf.sz * 0.85, 0);
          ctx.lineTo(-bf.sz * 1.45, -bf.sz * 0.45);
          ctx.lineTo(-bf.sz * 1.45, bf.sz * 0.45);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // 気泡＆環境粒子
      const bubSprite = this.caches.bubble;
      const bubLimit = isLight ? Math.min(18, bubbles.length) : bubbles.length;
      for (let i = 0; i < bubLimit; i++) {
        const b = bubbles[i];
        ctx.save();
        ctx.globalAlpha = b.alpha;
        if (stage.ambientType === "volcano" && i % 3 === 0) {
          ctx.fillStyle = "#ff8538";
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.55, 0, TWO_PI); ctx.fill();
        } else if (stage.ambientType === "abyss" && i % 2 === 0) {
          ctx.fillStyle = i % 4 === 0 ? "#66f5ff" : "#b888ff";
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.55, 0, TWO_PI); ctx.fill();
        } else {
          ctx.drawImage(bubSprite, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        }
        ctx.restore();
      }
    },

    // 魚1匹の描画（キャッシュ済み縦スリット多節スイミング＋専用動的パーツ）
    drawFish(ctx, fish, quality, time) {
      const spec = fish.spec;
      const mode = spec.swimMode;
      const isLight = quality === "light";

      ctx.save();
      ctx.translate(fish.x, fish.y);

      // 擬似深度ドロップシャドウ（図鑑サムネ時はオフ）
      if (!fish.inThumb) {
        ctx.save();
        ctx.translate(8, 16);
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = "#010812";
        ctx.beginPath();
        ctx.ellipse(0, 0, spec.radius * 0.85, spec.radius * 0.4, 0, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      // ボス・特殊のオーラ発光
      if (spec.category === "boss" && !fish.inThumb) {
        const glow = spec.id === "golden_whale" ? this.caches.glowGold
          : spec.id === "kraken" || spec.id === "giant_squid" ? this.caches.glowViolet
          : this.caches.glowCyan;
        const gs = spec.drawW * 1.15;
        ctx.save();
        ctx.globalAlpha = 0.28 + Math.sin(time * 3 + fish.phase) * 0.08;
        ctx.drawImage(glow, -gs / 2, -gs / 2, gs, gs);
        ctx.restore();
      } else if (spec.category === "special" && !fish.inThumb) {
        const glow = spec.id === "bomb_crab" ? this.caches.glowRed
          : spec.id === "thunder_jelly" ? this.caches.glowCyan : this.caches.glowViolet;
        const gs = spec.drawW * 1.35;
        ctx.save();
        ctx.globalAlpha = 0.36 + Math.sin(time * 5 + fish.phase) * 0.12;
        ctx.drawImage(glow, -gs / 2, -gs / 2, gs, gs);
        ctx.restore();
      }

      // 向き変換（常に背が上になる安全フリップ）
      const facingLeft = fish.vx < 0;
      const pitch = Math.max(-0.55, Math.min(0.55, Math.atan2(fish.vy, Math.max(1, Math.abs(fish.vx)))));
      if (!fish.inThumb) {
        if (mode === "body_wave" || mode === "turtle" || mode === "manta" || mode === "squid" || mode === "serpent") {
          ctx.rotate(facingLeft ? -pitch : pitch);
          if (facingLeft) ctx.scale(-1, 1);
        } else if (mode === "seahorse") {
          if (facingLeft) ctx.scale(-1, 1);
          ctx.rotate(Math.sin(fish.phase * 0.7) * 0.08);
        }
      }

      // 氷結状態の色合い
      if (fish.frozen) {
        ctx.filter = "hue-rotate(15deg) saturate(0.75) brightness(1.18)";
      } else if (fish.hitFlash > 0) {
        ctx.filter = "brightness(1.7)";
      }

      if (mode === "body_wave") {
        this._drawSlitBodyWave(ctx, spec, fish.phase, isLight);
      } else if (mode === "seahorse") {
        this._drawSeahorse(ctx, spec, fish.phase);
      } else if (mode === "turtle") {
        this._drawTurtle(ctx, spec, fish.phase);
      } else if (mode === "manta") {
        this._drawManta(ctx, spec, fish.phase);
      } else if (mode === "octopus") {
        this._drawOctopus(ctx, spec, fish.phase);
      } else if (mode === "squid") {
        this._drawSquid(ctx, spec, fish.phase, spec.id === "giant_squid");
      } else if (mode === "serpent") {
        this._drawSerpent(ctx, spec, fish.phase, spec.id === "oarfish");
      } else if (mode === "kraken") {
        this._drawKraken(ctx, spec, fish.phase, time);
      } else if (mode === "crab") {
        this._drawBombCrab(ctx, spec, fish.phase, time);
      } else if (mode === "jelly") {
        this._drawThunderJelly(ctx, spec, fish.phase, time);
      } else if (mode === "starfish") {
        this._drawFreezeStar(ctx, spec, fish.phase, time);
      }

      ctx.filter = "none";

      // filter非対応環境でも視認できる被弾フラッシュ発光
      if (fish.hitFlash > 0 && !fish.inThumb) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.min(0.65, fish.hitFlash * 3.8);
        ctx.fillStyle = "#fff6cf";
        ctx.beginPath();
        ctx.ellipse(0, 0, spec.radius * 0.92, spec.radius * 0.62, 0, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      // 氷結クリスタル枠
      if (fish.frozen && !fish.inThumb) {
        ctx.strokeStyle = "rgba(180, 248, 255, 0.85)";
        ctx.fillStyle = "rgba(140, 235, 255, 0.16)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-spec.radius * 0.9, -spec.radius * 0.72, spec.radius * 1.8, spec.radius * 1.44, 10);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    },

    // オフスクリーンキャッシュ済みボディを縦スリット単位で波打ち転写
    _drawSlitBodyWave(ctx, spec, phase, isLight) {
      const entry = this.getBodySprite(spec);
      const src = entry.canvas;
      const dw = entry.drawW;
      const dh = entry.drawH;
      const sw = src.width;
      const sh = src.height;
      const slits = isLight ? 6 : (spec.category === "boss" ? 16 : 11);
      const amp = spec.category === "boss" ? 7.5 : 4.2;
      const freq = 3.6;

      const srcSlice = sw / slits;
      const dstSlice = dw / slits;

      for (let i = 0; i < slits; i++) {
        // i=0 が尾（左端）, i=slits-1 が頭（右端）
        const u = 1 - (i + 0.5) / slits; // 0=頭, 1=尾
        const yOff = Math.sin(phase * 1.4 - u * freq) * amp * (0.12 + u * u * 0.88);
        ctx.drawImage(
          src,
          i * srcSlice, 0, srcSlice + 0.6, sh,
          -dw / 2 + i * dstSlice, -dh / 2 + yOff, dstSlice + 0.6, dh
        );
      }
    },

    _drawSeahorse(ctx, spec, phase) {
      // 小刻みに震える背びれ
      const finFlutter = Math.sin(phase * 6) * 4;
      ctx.fillStyle = "rgba(255, 224, 130, 0.62)";
      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.lineTo(-16 + finFlutter * 0.5, -12 + finFlutter * 0.2);
      ctx.lineTo(-14, 4);
      ctx.closePath(); ctx.fill();

      const g = ctx.createLinearGradient(0, -36, 0, 38);
      g.addColorStop(0, "#ffbe3b");
      g.addColorStop(0.5, "#e87e1c");
      g.addColorStop(1, "#a64c0a");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#5c2500";
      ctx.lineWidth = 1.6;

      ctx.beginPath();
      ctx.moveTo(4, -30);
      ctx.quadraticCurveTo(18, -28, 18, -16);
      ctx.lineTo(26, -15); ctx.lineTo(26, -11); ctx.lineTo(14, -10);
      ctx.quadraticCurveTo(22, 4, 8, 18);
      ctx.quadraticCurveTo(2, 26, 10, 32);
      ctx.quadraticCurveTo(15, 36, 8, 38);
      ctx.quadraticCurveTo(-2, 38, -2, 28);
      ctx.quadraticCurveTo(-12, 14, -8, -4);
      ctx.quadraticCurveTo(-14, -22, 4, -30);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // 節模様
      ctx.strokeStyle = "rgba(255,240,180,0.45)";
      ctx.lineWidth = 1.2;
      for (let y = -4; y <= 14; y += 5) {
        ctx.beginPath(); ctx.moveTo(-7, y); ctx.lineTo(11, y - 1); ctx.stroke();
      }
      drawRealisticEye(ctx, 8, -20, 3.6, "#ffea78", 0.55);
    },

    _drawTurtle(ctx, spec, phase) {
      const flap = Math.sin(phase * 1.1) * 0.42;
      // 前ひれ足（羽ばたき）
      ctx.save();
      ctx.translate(10, -20);
      ctx.rotate(-0.35 + flap);
      ctx.fillStyle = "#527a54";
      ctx.beginPath(); ctx.ellipse(-10, -14, 24, 9, -0.5, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#263d28"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(10, 20);
      ctx.rotate(0.35 - flap);
      ctx.fillStyle = "#5e8c5d";
      ctx.beginPath(); ctx.ellipse(-10, 14, 24, 9, 0.5, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#263d28"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();

      // 首と頭
      ctx.fillStyle = "#628f5f";
      ctx.beginPath(); ctx.ellipse(42, 0, 16, 10, 0, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#243a24"; ctx.lineWidth = 1.4; ctx.stroke();
      // 甲羅
      const sg = ctx.createRadialGradient(-4, -8, 6, 0, 0, 38);
      sg.addColorStop(0, "#7ea352");
      sg.addColorStop(0.55, "#426b38");
      sg.addColorStop(1, "#1e3a1f");
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(-4, 0, 36, 26, 0, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#c9d99a"; ctx.lineWidth = 2.2; ctx.stroke();
      // 六角甲板ライン
      ctx.strokeStyle = "rgba(218, 232, 168, 0.5)";
      ctx.lineWidth = 1.4;
      [[-12, 0, 10], [6, 0, 10], [-3, -12, 8], [-3, 12, 8]].forEach(([hx, hy, hr]) => {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TWO_PI;
          const px = hx + Math.cos(a) * hr;
          const py = hy + Math.sin(a) * hr;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
      });
      drawRealisticEye(ctx, 48, -4, 3.2, "#a8db72", 0.55);
    },

    _drawManta(ctx, spec, phase) {
      const wave = Math.sin(phase * 1.4) * 14;
      // 鞭状の尾
      ctx.strokeStyle = "#23344a";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.quadraticCurveTo(-48, wave * 0.5, -72, -wave * 0.6);
      ctx.stroke();
      // 菱形の波打つ翼
      const g = ctx.createLinearGradient(0, -48, 0, 48);
      g.addColorStop(0, "#1c2c42");
      g.addColorStop(0.5, "#3a5678");
      g.addColorStop(1, "#162436");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(38, 0);
      ctx.quadraticCurveTo(18, -28 + wave * 0.3, -12, -48 + wave * 0.45);
      ctx.quadraticCurveTo(-24, -18, -28, 0);
      ctx.quadraticCurveTo(-24, 18, -12, 48 - wave * 0.45);
      ctx.quadraticCurveTo(18, 28 - wave * 0.3, 38, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(170,220,255,0.4)"; ctx.lineWidth = 1.6; ctx.stroke();
      // 淡い点模様
      ctx.fillStyle = "rgba(210, 238, 255, 0.36)";
      [[-4, -12], [6, -6], [-8, 10], [4, 16], [-12, -2]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx, dy, 3.2, 0, TWO_PI); ctx.fill();
      });
      // 頭鰭
      ctx.fillStyle = "#24374f";
      ctx.beginPath(); ctx.ellipse(42, -9, 10, 3.5, 0.3, 0, TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.ellipse(42, 9, 10, 3.5, -0.3, 0, TWO_PI); ctx.fill();
      drawRealisticEye(ctx, 32, -8, 2.9, "#a5e0ff", 0.55);
      drawRealisticEye(ctx, 32, 8, 2.9, "#a5e0ff", 0.55);
    },

    _drawOctopus(ctx, spec, phase) {
      // 独立位相の8本腕
      for (let i = 0; i < 6; i++) {
        const side = i - 2.5;
        const sway = Math.sin(phase * 1.8 + i * 0.85) * 10;
        ctx.strokeStyle = i % 2 === 0 ? "#c44528" : "#db5d38";
        ctx.lineWidth = 8.5 - Math.abs(side) * 0.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-6, side * 5);
        ctx.bezierCurveTo(-24, side * 11 + sway * 0.5, -36, side * 13 - sway, -54, side * 9 + sway);
        ctx.stroke();
        // 吸盤ドット
        ctx.fillStyle = "rgba(255, 224, 200, 0.72)";
        for (let d = 1; d <= 3; d++) {
          ctx.beginPath(); ctx.arc(-6 - d * 12, side * (6 + d * 1.4) + sway * 0.25 * (d - 1), 1.8, 0, TWO_PI); ctx.fill();
        }
      }
      // 丸い頭
      const hg = ctx.createRadialGradient(18, -8, 4, 14, 0, 28);
      hg.addColorStop(0, "#ff9e78");
      hg.addColorStop(0.55, "#d8502e");
      hg.addColorStop(1, "#8c2410");
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.ellipse(16, 0, 28, 22, 0.1, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "rgba(70,15,5,0.45)"; ctx.lineWidth = 1.5; ctx.stroke();
      drawRealisticEye(ctx, 4, -8, 4.4, "#ffe28a", 0.52);
      drawRealisticEye(ctx, 4, 8, 4.4, "#ffe28a", 0.52);
    },

    _drawSquid(ctx, spec, phase, isGiant) {
      const s = isGiant ? 2.0 : 1.0;
      const sway = Math.sin(phase * 2.0) * 6 * s;
      // 触腕
      const tentCount = isGiant ? 8 : 6;
      for (let i = 0; i < tentCount; i++) {
        const y0 = ((i / (tentCount - 1)) - 0.5) * 18 * s;
        const wv = Math.sin(phase * 2.4 + i * 0.9) * 8 * s;
        const len = (i === 0 || i === tentCount - 1) ? 48 * s : 32 * s;
        ctx.strokeStyle = isGiant ? "rgba(185, 36, 62, 0.9)" : "rgba(170, 228, 245, 0.72)";
        ctx.lineWidth = (isGiant ? 4.2 : 2.6);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-12 * s, y0);
        ctx.quadraticCurveTo(-12 * s - len * 0.5, y0 + wv, -12 * s - len, y0 - wv * 0.7);
        ctx.stroke();
      }
      // 矢じりエンペラ（ひれ）
      ctx.fillStyle = isGiant ? "rgba(215, 65, 92, 0.72)" : "rgba(130, 225, 255, 0.45)";
      ctx.beginPath();
      ctx.moveTo(56 * s, 0);
      ctx.lineTo(26 * s, -22 * s + sway * 0.25);
      ctx.lineTo(8 * s, 0);
      ctx.lineTo(26 * s, 22 * s - sway * 0.25);
      ctx.closePath(); ctx.fill();
      // 外套膜
      const g = ctx.createLinearGradient(0, -16 * s, 0, 16 * s);
      if (isGiant) {
        g.addColorStop(0, "#8d1830");
        g.addColorStop(0.5, "#e8647c");
        g.addColorStop(1, "#ffced8");
      } else {
        g.addColorStop(0, "rgba(120, 210, 245, 0.75)");
        g.addColorStop(0.5, "rgba(220, 248, 255, 0.85)");
        g.addColorStop(1, "rgba(180, 232, 255, 0.65)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(56 * s, 0);
      ctx.quadraticCurveTo(22 * s, -15 * s, -14 * s, -10 * s);
      ctx.lineTo(-14 * s, 10 * s);
      ctx.quadraticCurveTo(22 * s, 15 * s, 56 * s, 0);
      ctx.closePath(); ctx.fill();
      drawRealisticEye(ctx, -6 * s, -7 * s, 4.2 * s, isGiant ? "#52ffeb" : "#3a6280", 0.56, isGiant ? "#52ffeb" : null);
      drawRealisticEye(ctx, -6 * s, 7 * s, 4.2 * s, isGiant ? "#52ffeb" : "#3a6280", 0.56, isGiant ? "#52ffeb" : null);
    },

    _drawSerpent(ctx, spec, phase, isOarfish) {
      const segs = isOarfish ? 20 : 14;
      const len = spec.drawW * 0.86;
      const amp = isOarfish ? 15 : 12;
      const thick = isOarfish ? 22 : 16;

      // 背びれ膜（先に背面へ）
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const x = len / 2 - u * len;
        const y = Math.sin(phase * 2.2 - u * 5.2) * amp * (0.25 + u * 0.75) - thick * (1 - u * 0.55) * 0.9;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let i = segs; i >= 0; i--) {
        const u = i / segs;
        const x = len / 2 - u * len;
        const y = Math.sin(phase * 2.2 - u * 5.2) * amp * (0.25 + u * 0.75);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = isOarfish ? "rgba(225, 32, 54, 0.82)" : "rgba(110, 128, 52, 0.72)";
      ctx.fill();

      // リボン・ウツボ本体
      const ptsTop = [];
      const ptsBot = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const x = len / 2 - u * len;
        const yc = Math.sin(phase * 2.2 - u * 5.2) * amp * (0.25 + u * 0.75);
        const half = Math.max(2, thick * (1 - u * 0.68) * 0.55);
        ptsTop.push([x, yc - half]);
        ptsBot.push([x, yc + half]);
      }
      ctx.beginPath();
      ctx.moveTo(ptsTop[0][0], ptsTop[0][1]);
      for (let i = 1; i < ptsTop.length; i++) ctx.lineTo(ptsTop[i][0], ptsTop[i][1]);
      for (let i = ptsBot.length - 1; i >= 0; i--) ctx.lineTo(ptsBot[i][0], ptsBot[i][1]);
      ctx.closePath();

      const bg = ctx.createLinearGradient(0, -24, 0, 24);
      if (isOarfish) {
        bg.addColorStop(0, "#d8ecff");
        bg.addColorStop(0.5, "#ffffff");
        bg.addColorStop(1, "#82b6e6");
      } else {
        bg.addColorStop(0, "#6e7a28");
        bg.addColorStop(0.5, "#a6b542");
        bg.addColorStop(1, "#4e5620");
      }
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = isOarfish ? "rgba(95, 165, 225, 0.7)" : "rgba(35, 38, 12, 0.65)";
      ctx.lineWidth = 1.6; ctx.stroke();

      // 頭部飾り棘 or 顎の歯
      const hx = ptsTop[0][0];
      const hy = (ptsTop[0][1] + ptsBot[0][1]) / 2;
      if (isOarfish) {
        ctx.strokeStyle = "#ff2e4c"; ctx.lineWidth = 4; ctx.lineCap = "round";
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.moveTo(hx - 2, hy - 8);
          ctx.quadraticCurveTo(hx - 26, hy - 34 - k * 8, hx - 62 - k * 14, hy - 22 - k * 6);
          ctx.stroke();
        }
        drawRealisticEye(ctx, hx - 10, hy - 2, 5.2, "#ffe08a", 0.55);
      } else {
        ctx.fillStyle = "#5c1b1b";
        ctx.beginPath(); ctx.moveTo(hx + 2, hy + 2); ctx.lineTo(hx - 14, hy + 4); ctx.lineTo(hx + 4, hy + 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f4f8ff";
        for (let t = 0; t < 3; t++) {
          ctx.beginPath(); ctx.moveTo(hx - 2 - t * 4, hy + 3); ctx.lineTo(hx - 4 - t * 4, hy + 8); ctx.lineTo(hx - 6 - t * 4, hy + 3); ctx.closePath(); ctx.fill();
        }
        drawRealisticEye(ctx, hx - 10, hy - 4, 4.2, "#ffea68", 0.5);
      }
    },

    _drawKraken(ctx, spec, phase, time) {
      // 8本の妖しくうねる触手
      for (let i = 0; i < 8; i++) {
        const ang = (i - 3.5) * 0.24;
        const w1 = Math.sin(phase * 1.9 + i * 0.78) * 18;
        const w2 = Math.cos(phase * 1.5 + i * 1.05) * 24;
        ctx.strokeStyle = i % 2 === 0 ? "#6a1b54" : "#9c1f44";
        ctx.lineWidth = 14 - Math.abs(i - 3.5) * 1.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(Math.sin(ang) * 32, 16);
        ctx.bezierCurveTo(Math.sin(ang) * 58 + w1, 52, Math.sin(ang) * 86 - w2, 74, Math.sin(ang) * 112 + w1 * 0.7, 88);
        ctx.stroke();
        // 吸盤
        ctx.fillStyle = "rgba(255, 212, 232, 0.65)";
        for (let s = 1; s <= 4; s++) {
          ctx.beginPath();
          ctx.arc(Math.sin(ang) * (32 + s * 18) + w1 * (s * 0.16), 16 + s * 17, 2.5, 0, TWO_PI);
          ctx.fill();
        }
      }
      // 円錐外套膜
      const mg = ctx.createLinearGradient(-40, -90, 40, 26);
      mg.addColorStop(0, "#3b0a3e");
      mg.addColorStop(0.5, "#8e1c52");
      mg.addColorStop(1, "#c42442");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(0, -92);
      ctx.quadraticCurveTo(58, -42, 46, 22);
      ctx.lineTo(-46, 22);
      ctx.quadraticCurveTo(-58, -42, 0, -92);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = "#ffd966";
      ctx.stroke();

      // 金の冠風エッジ
      ctx.fillStyle = "#ffd95e";
      ctx.beginPath();
      ctx.moveTo(-30, -28); ctx.lineTo(-18, -50); ctx.lineTo(-6, -34); ctx.lineTo(0, -58);
      ctx.lineTo(6, -34); ctx.lineTo(18, -50); ctx.lineTo(30, -28);
      ctx.lineTo(24, -18); ctx.lineTo(-24, -18); ctx.closePath();
      ctx.fill();

      // 発光する鋭い両目
      drawRealisticEye(ctx, -20, 4, 8.5, "#ffdf52", 0.44, "#ff9900");
      drawRealisticEye(ctx, 20, 4, 8.5, "#ffdf52", 0.44, "#ff9900");
    },

    _drawBombCrab(ctx, spec, phase, time) {
      const snap = Math.sin(phase * 3) * 0.14;
      // 脚
      ctx.strokeStyle = "#7a1414"; ctx.lineWidth = 6.5; ctx.lineCap = "round";
      [-1, 1].forEach((side) => {
        for (let i = 0; i < 3; i++) {
          const swing = Math.sin(phase * 3.5 + i * 1.1) * 5;
          ctx.beginPath();
          ctx.moveTo(side * 28, -4 + i * 11);
          ctx.quadraticCurveTo(side * 50, -8 + i * 12 + swing, side * 56, 12 + i * 12);
          ctx.stroke();
        }
        // 大ハサミ
        ctx.save();
        ctx.translate(side * 34, -18);
        ctx.rotate(side * (-0.35 + snap));
        ctx.fillStyle = "#a81d1d";
        ctx.beginPath(); ctx.ellipse(side * 12, -8, 16, 11, side * 0.3, 0, TWO_PI); ctx.fill();
        ctx.strokeStyle = "#ff9980"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      });

      // 甲羅
      const cg = ctx.createRadialGradient(-6, -12, 6, 0, 0, 42);
      cg.addColorStop(0, "#d43124");
      cg.addColorStop(0.65, "#7d1010");
      cg.addColorStop(1, "#3d0606");
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(0, 2, 38, 28, 0, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#ff9466"; ctx.lineWidth = 2; ctx.stroke();

      // 脈動する爆弾コア
      const pulse = 1 + Math.sin(time * 8) * 0.16;
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ff3b22";
      ctx.shadowColor = "#ff4e22";
      ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(0, 2, 13, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = "#fff29e";
      ctx.beginPath(); ctx.arc(0, 2, 6, 0, TWO_PI); ctx.fill();
      ctx.restore();

      // 導火線火花
      const sa = time * 6;
      ctx.fillStyle = "#ffe666";
      ctx.beginPath(); ctx.arc(Math.cos(sa) * 18, -18 + Math.sin(sa) * 4, 3.5, 0, TWO_PI); ctx.fill();

      drawRealisticEye(ctx, -12, -26, 4.2, "#ffef99", 0.52);
      drawRealisticEye(ctx, 12, -26, 4.2, "#ffef99", 0.52);
    },

    _drawThunderJelly(ctx, spec, phase, time) {
      // うねる長い触手
      for (let i = 0; i < 6; i++) {
        const x0 = (i - 2.5) * 11;
        const w = Math.sin(phase * 2.5 + i * 0.9) * 11;
        ctx.strokeStyle = i % 2 === 0 ? "rgba(110, 240, 255, 0.72)" : "rgba(215, 252, 255, 0.65)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x0, 2);
        ctx.bezierCurveTo(x0 + w, 26, x0 - w, 44, x0 + w * 0.5, 58);
        ctx.stroke();
      }
      // ガラス質ドーム傘
      const bellP = 1 + Math.sin(phase * 2.2) * 0.06;
      ctx.save();
      ctx.scale(bellP, 1 / bellP);
      const jg = ctx.createRadialGradient(0, -18, 4, 0, -4, 38);
      jg.addColorStop(0, "rgba(225, 255, 255, 0.95)");
      jg.addColorStop(0.5, "rgba(65, 200, 255, 0.65)");
      jg.addColorStop(1, "rgba(35, 95, 210, 0.35)");
      ctx.fillStyle = jg;
      ctx.beginPath();
      ctx.arc(0, -2, 34, Math.PI, 0, false);
      ctx.quadraticCurveTo(18, 8, 0, 2);
      ctx.quadraticCurveTo(-18, 8, -34, -2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#b8f9ff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();

      // ランダム細い稲妻アーク
      ctx.strokeStyle = "#fff89a";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#57e8ff"; ctx.shadowBlur = 10;
      const seed = Math.floor(time * 16);
      for (let k = 0; k < 2; k++) {
        const ang = ((seed * 3.7 + k * 2.5) % TWO_PI);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 28, Math.sin(ang) * 18 - 8);
        ctx.lineTo(Math.cos(ang + 0.35) * 40, Math.sin(ang + 0.35) * 26 - 6);
        ctx.lineTo(Math.cos(ang + 0.65) * 32, Math.sin(ang + 0.65) * 20 - 2);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    },

    _drawFreezeStar(ctx, spec, phase, time) {
      ctx.save();
      ctx.rotate(phase * 0.45);
      const sg = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
      sg.addColorStop(0, "#ffffff");
      sg.addColorStop(0.45, "#9cf3ff");
      sg.addColorStop(1, "#2a8fd4");
      ctx.fillStyle = sg;
      ctx.strokeStyle = "#eafdff";
      ctx.lineWidth = 2;

      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TWO_PI - Math.PI / 2;
        const r = i % 2 === 0 ? 40 : 18;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // ファセット稜線
      ctx.strokeStyle = "rgba(255,255,255,0.68)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TWO_PI - Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); ctx.stroke();
      }
      ctx.restore();

      // 周回する六角結晶粒子
      for (let k = 0; k < 3; k++) {
        const ang = time * 1.4 + k * (TWO_PI / 3);
        ctx.fillStyle = "rgba(215, 252, 255, 0.85)";
        ctx.beginPath(); ctx.arc(Math.cos(ang) * 44, Math.sin(ang) * 44, 3, 0, TWO_PI); ctx.fill();
      }
    },

    // 砲台（プレイヤー：BETで進化 / CPU：控えめカラー）
    drawTurret(ctx, turret, bet, isPlayer) {
      ctx.save();
      ctx.translate(turret.x, turret.y);

      // ベース台座
      ctx.beginPath();
      ctx.arc(0, 0, isPlayer ? 46 : 32, 0, TWO_PI);
      const baseG = ctx.createRadialGradient(-8, -10, 4, 0, 0, isPlayer ? 46 : 32);
      if (isPlayer) {
        baseG.addColorStop(0, "#5078a0");
        baseG.addColorStop(0.65, "#193556");
        baseG.addColorStop(1, "#091729");
      } else {
        baseG.addColorStop(0, "#3d556b");
        baseG.addColorStop(1, "#122130");
      }
      ctx.fillStyle = baseG;
      ctx.fill();
      ctx.lineWidth = isPlayer ? 3 : 2;
      ctx.strokeStyle = isPlayer ? "#ffd866" : "rgba(130, 185, 215, 0.5)";
      ctx.stroke();

      // 砲身回転
      ctx.rotate(turret.angle + Math.PI / 2);
      const rec = turret.recoil || 0;
      const tier = isPlayer ? (bet >= 50 ? 4 : bet >= 20 ? 3 : bet >= 5 ? 2 : 1) : 1;

      const drawBarrel = (ox, bw, bh, glow) => {
        const bg = ctx.createLinearGradient(ox - bw / 2, 0, ox + bw / 2, 0);
        bg.addColorStop(0, isPlayer ? "#9bb8d4" : "#627b91");
        bg.addColorStop(0.45, isPlayer ? "#eef6ff" : "#a8c2d6");
        bg.addColorStop(1, isPlayer ? "#2d4c6e" : "#2e465c");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(ox - bw / 2, -bh + rec, bw, bh, 5);
        ctx.fill();
        ctx.strokeStyle = isPlayer ? "#14263b" : "#12202d";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // マズルリング
        ctx.fillStyle = glow ? "#6ef5ff" : (isPlayer ? "#ffca45" : "#6c98b5");
        ctx.fillRect(ox - bw / 2 - 1, -bh + rec + 2, bw + 2, 7);
      };

      if (tier === 1) {
        drawBarrel(0, isPlayer ? 18 : 13, isPlayer ? 52 : 38, false);
      } else if (tier === 2) {
        drawBarrel(-10, 13, 54, false);
        drawBarrel(10, 13, 54, false);
      } else if (tier === 3) {
        drawBarrel(-14, 11, 52, false);
        drawBarrel(0, 15, 62, true);
        drawBarrel(14, 11, 52, false);
      } else {
        // tier 4 ヘビー発光砲台
        drawBarrel(-18, 11, 54, true);
        drawBarrel(0, 20, 68, true);
        drawBarrel(18, 11, 54, true);
        ctx.fillStyle = "rgba(95, 245, 255, 0.85)";
        ctx.shadowColor = "#42e8ff"; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(0, -18 + rec, 8, 0, TWO_PI); ctx.fill();
        ctx.shadowBlur = 0;
      }

      // マズルフラッシュ
      if (turret.flash > 0) {
        ctx.save();
        ctx.globalAlpha = turret.flash;
        ctx.fillStyle = "#fff5b8";
        ctx.beginPath();
        ctx.arc(0, -(tier >= 3 ? 66 : 54) + rec, isPlayer ? 16 : 9, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      }

      // コアキャップ
      ctx.beginPath();
      ctx.arc(0, 0, isPlayer ? 18 : 12, 0, TWO_PI);
      ctx.fillStyle = isPlayer ? "#ffcb42" : "#5e8aa8";
      ctx.fill();
      ctx.strokeStyle = "#fff6cf";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();

      if (!isPlayer) {
        ctx.save();
        ctx.font = "700 10px sans-serif";
        ctx.fillStyle = "rgba(210, 236, 255, 0.72)";
        ctx.textAlign = "center";
        ctx.fillText(turret.label, turret.x, turret.y + (turret.y < 100 ? 44 : -38));
        ctx.restore();
      }
    },

    drawBullet(ctx, b) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const ang = Math.atan2(b.vy, b.vx);
      ctx.rotate(ang);

      if (b.owner === "player") {
        const tier = b.bet >= 50 ? 4 : b.bet >= 20 ? 3 : b.bet >= 5 ? 2 : 1;
        const r = 6 + tier * 1.4;
        ctx.fillStyle = tier >= 4 ? "rgba(110, 245, 255, 0.35)" : "rgba(255, 218, 95, 0.35)";
        ctx.beginPath(); ctx.ellipse(-10, 0, 16, r * 0.8, 0, 0, TWO_PI); ctx.fill();

        const bg = ctx.createRadialGradient(2, 0, 1, 0, 0, r);
        bg.addColorStop(0, "#ffffff");
        bg.addColorStop(0.45, tier >= 4 ? "#68f3ff" : "#ffe05c");
        bg.addColorStop(1, tier >= 4 ? "#2c74ff" : "#e87800");
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.35, r * 0.9, 0, 0, TWO_PI); ctx.fill();
      } else {
        ctx.globalAlpha = 0.62;
        ctx.fillStyle = "#8ec8e8";
        ctx.beginPath(); ctx.ellipse(0, 0, 8, 5, 0, 0, TWO_PI); ctx.fill();
      }
      ctx.restore();
    },

    drawNet(ctx, net) {
      const sprite = this.caches.net;
      const scale = (net.radius * 2) / sprite.width;
      const prog = net.age / net.life;
      const s = scale * (0.45 + 0.65 * Math.min(1, prog * 2.2));
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - Math.pow(prog, 1.5)) * (net.owner === "player" ? 0.95 : 0.45);
      ctx.translate(net.x, net.y);
      ctx.scale(s, s);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      ctx.restore();
    },

    drawCoin(ctx, coin) {
      const frames = this.caches.coinFrames;
      const fIdx = Math.floor(coin.spin) % frames.length;
      const img = frames[fIdx];
      const sz = coin.size || 24;
      ctx.drawImage(img, coin.x - sz / 2, coin.y - sz / 2, sz, sz);
    }
  };
})(window);
