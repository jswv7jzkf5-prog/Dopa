/* フィッシュハンター Web DX — 5ステージ＋FEVER背景・キャッシュ＋ハイブリッドリアル50種描画・6段階レーザー */
(function (global) {
  "use strict";
  const FH = (global.FH = global.FH || {});
  const TWO_PI = Math.PI * 2;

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
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  function drawRealisticEye(ctx, x, y, r, irisColor, pupilRatio, glowColor) {
    ctx.save();
    if (glowColor) { ctx.shadowColor = glowColor; ctx.shadowBlur = r * 1.5; }
    ctx.beginPath(); ctx.arc(x, y, r, 0, TWO_PI);
    ctx.fillStyle = "#ecf5f8"; ctx.fill();
    ctx.lineWidth = Math.max(0.7, r * 0.14);
    ctx.strokeStyle = "rgba(8, 18, 30, 0.55)"; ctx.stroke();
    ctx.shadowBlur = 0;

    const ig = ctx.createRadialGradient(x - r * 0.18, y - r * 0.2, r * 0.08, x, y, r * 0.85);
    ig.addColorStop(0, irisColor || "#ffd95e");
    ig.addColorStop(0.72, irisColor || "#cc8818");
    ig.addColorStop(1, "#181c26");
    ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, TWO_PI);
    ctx.fillStyle = ig; ctx.fill();

    ctx.beginPath(); ctx.arc(x + r * 0.06, y, r * (pupilRatio || 0.46), 0, TWO_PI);
    ctx.fillStyle = "#06090e"; ctx.fill();

    ctx.beginPath(); ctx.arc(x - r * 0.26, y - r * 0.28, r * 0.25, 0, TWO_PI);
    ctx.fillStyle = "rgba(255,255,255,0.95)"; ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.24, y + r * 0.22, r * 0.12, 0, TWO_PI);
    ctx.fillStyle = "rgba(255,255,255,0.68)"; ctx.fill();
    ctx.restore();
  }

  function drawGillLine(ctx, x, y, h, color) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.5);
    ctx.quadraticCurveTo(x - h * 0.34, y, x, y + h * 0.5);
    ctx.strokeStyle = color || "rgba(12, 24, 36, 0.36)";
    ctx.lineWidth = Math.max(1.1, h * 0.085);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }

  function drawFinRays(ctx, ox, oy, pts, fillTop, fillTip, rayColor, rayCount) {
    if (pts.length < 3) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();

    let maxD = 1, fx = pts[0][0], fy = pts[0][1];
    for (let i = 0; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - ox, pts[i][1] - oy);
      if (d > maxD) { maxD = d; fx = pts[i][0]; fy = pts[i][1]; }
    }
    const fg = ctx.createLinearGradient(ox, oy, fx, fy);
    fg.addColorStop(0, fillTop);
    fg.addColorStop(1, fillTip);
    ctx.fillStyle = fg;
    ctx.fill();

    ctx.clip();
    ctx.strokeStyle = rayColor || "rgba(255,255,255,0.26)";
    ctx.lineWidth = 1;
    const rays = rayCount || 6;
    const first = pts[0], last = pts[pts.length - 1];
    for (let i = 1; i < rays; i++) {
      const t = i / rays;
      const tx = first[0] + (last[0] - first[0]) * t;
      const ty = first[1] + (last[1] - first[1]) * t;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + (tx - ox) * 1.48, oy + (ty - oy) * 1.48);
      ctx.stroke();
    }
    ctx.restore();
  }

  function createScalePattern(baseStroke, fillAlpha) {
    const c = makeCanvas(24, 24);
    const g = c.getContext("2d");
    g.strokeStyle = baseStroke || "rgba(255,255,255,0.16)";
    g.fillStyle = "rgba(255,255,255," + (fillAlpha || 0.05) + ")";
    g.lineWidth = 1;
    for (let row = 0; row < 3; row++) {
      for (let col = -1; col < 3; col++) {
        g.beginPath();
        g.arc(col * 12 + (row % 2) * 6, row * 8, 6, -Math.PI * 0.15, Math.PI * 0.85);
        g.fill(); g.stroke();
      }
    }
    return c;
  }

  function createSharkNoiseCanvas() {
    const c = makeCanvas(48, 48);
    const g = c.getContext("2d");
    for (let i = 0; i < 240; i++) {
      g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.055)" : "rgba(0,0,0,0.075)";
      g.fillRect(Math.random() * 48, Math.random() * 48, 1.4, 1.4);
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
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    return c;
  }

  function createCoinFrames() {
    const frames = [];
    const n = 8, size = 34;
    for (let i = 0; i < n; i++) {
      const c = makeCanvas(size, size);
      const g = c.getContext("2d");
      const sx = Math.max(0.22, Math.abs(Math.cos((i / n) * Math.PI)));
      g.translate(size / 2, size / 2); g.scale(sx, 1);
      const gr = g.createRadialGradient(-4, -5, 2, 0, 0, 14);
      gr.addColorStop(0, "#fff8be"); gr.addColorStop(0.45, "#ffc833");
      gr.addColorStop(0.85, "#c97b04"); gr.addColorStop(1, "#7d4900");
      g.beginPath(); g.arc(0, 0, 13, 0, TWO_PI); g.fillStyle = gr; g.fill();
      g.lineWidth = 2; g.strokeStyle = "#ffec9e"; g.stroke();
      g.beginPath(); g.arc(0, 0, 8.5, 0, TWO_PI); g.strokeStyle = "rgba(130,75,0,0.55)"; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = "rgba(255,255,255,0.68)"; g.beginPath(); g.ellipse(-4, -4, 3, 2, -0.5, 0, TWO_PI); g.fill();
      frames.push(c);
    }
    return frames;
  }

  function createBubbleSprite() {
    const c = makeCanvas(28, 28);
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(10, 9, 1, 14, 14, 12);
    gr.addColorStop(0, "rgba(255,255,255,0.68)");
    gr.addColorStop(0.65, "rgba(160,235,255,0.12)");
    gr.addColorStop(0.92, "rgba(200,245,255,0.48)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(14, 14, 12, 0, TWO_PI); g.fill();
    g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(10, 9, 2.3, 0, TWO_PI); g.fill();
    return c;
  }

  function createNetSprite(rimColor, meshColor, glowColor) {
    const size = 200;
    const c = makeCanvas(size, size);
    const g = c.getContext("2d");
    const r = size / 2;
    g.translate(r, r);

    const bg = g.createRadialGradient(0, 0, 8, 0, 0, r - 6);
    bg.addColorStop(0, glowColor);
    bg.addColorStop(0.75, hexToRgba("#80e6ff", 0.14));
    bg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = bg; g.beginPath(); g.arc(0, 0, r - 6, 0, TWO_PI); g.fill();

    // 同心円メッシュ
    g.strokeStyle = meshColor;
    g.lineWidth = 2;
    [22, 42, 62, 78, 90].forEach((rad, i) => {
      g.beginPath(); g.arc(0, 0, rad, 0, TWO_PI);
      g.globalAlpha = 0.88 - i * 0.08; g.stroke();
    });
    // 放射ロープ＋外周結び目
    g.globalAlpha = 0.78;
    const spokes = 18;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * TWO_PI;
      g.beginPath();
      g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      g.lineTo(Math.cos(a) * 90, Math.sin(a) * 90);
      g.stroke();
      g.fillStyle = rimColor;
      g.beginPath(); g.arc(Math.cos(a) * 90, Math.sin(a) * 90, 3.2, 0, TWO_PI); g.fill();
    }
    // 強調外リング
    g.globalAlpha = 0.95;
    g.strokeStyle = rimColor;
    g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, 90, 0, TWO_PI); g.stroke();
    return c;
  }

  function addScaleOverlay(ctx, scaleCanvas, alpha) {
    if (!scaleCanvas) return;
    ctx.save(); ctx.globalAlpha = alpha;
    const pat = ctx.createPattern(scaleCanvas, "repeat");
    if (pat) { ctx.fillStyle = pat; ctx.fillRect(-220, -160, 440, 320); }
    ctx.restore();
  }

  function drawRimAndSpecular(ctx, rx, ry, ox, oy) {
    ctx.save();
    // 上部の柔らかい光沢帯
    const spec = ctx.createLinearGradient(ox, oy - ry, ox, oy - ry * 0.05);
    spec.addColorStop(0, "rgba(225, 252, 255, 0.56)");
    spec.addColorStop(0.45, "rgba(255, 255, 255, 0.20)");
    spec.addColorStop(1, "rgba(255,255,255,0)");
    ctx.beginPath();
    ctx.ellipse(ox, oy - ry * 0.36, rx * 0.7, ry * 0.28, -0.05, 0, TWO_PI);
    ctx.fillStyle = spec; ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // body_wave 全32種の個別リアルボディペイント
  // =========================================================================
  function paintStandardFish(ctx, spec, caches) {
    const id = spec.id;
    const w = spec.drawW, h = spec.drawH;
    const rx = w * 0.36, ry = h * 0.36;

    // 輪郭の太黒線を廃止し、柔らかい水中エッジのシェーディングにする
    function fillBody(pathFn, topCol, midCol, botCol, scaleAlpha, useSharkNoise, edgeAlpha) {
      ctx.save();
      pathFn();
      const grad = ctx.createLinearGradient(0, -ry, 0, ry);
      grad.addColorStop(0, topCol);
      grad.addColorStop(0.54, midCol);
      grad.addColorStop(1, botCol);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.clip();
      if (useSharkNoise) addScaleOverlay(ctx, caches.sharkNoise, scaleAlpha || 0.72);
      else if (scaleAlpha > 0) addScaleOverlay(ctx, caches.scales, scaleAlpha);
      drawRimAndSpecular(ctx, rx, ry, 2, -2);
      ctx.restore();

      ctx.save();
      pathFn();
      ctx.strokeStyle = "rgba(180, 235, 255, " + (edgeAlpha !== undefined ? edgeAlpha : 0.24) + ")";
      ctx.lineWidth = Math.max(0.9, h * 0.018);
      ctx.stroke();
      ctx.restore();
    }

    switch (id) {
      case "clownfish": {
        drawFinRays(ctx, -rx * 0.8, 0, [[-rx * 0.7, -ry * 0.45], [-w * 0.47, -ry * 0.78], [-w * 0.49, 0], [-w * 0.47, ry * 0.78], [-rx * 0.7, ry * 0.45]], "#ff7a1a", "rgba(255,120,30,0.62)", "rgba(35,15,5,0.32)", 7);
        drawFinRays(ctx, -2, -ry * 0.7, [[-rx * 0.5, -ry * 0.7], [-2, -h * 0.48], [rx * 0.45, -ry * 0.72]], "#ff7714", "rgba(255,150,55,0.7)", "#221208", 6);
        drawFinRays(ctx, 0, ry * 0.72, [[-rx * 0.35, ry * 0.7], [-2, h * 0.45], [rx * 0.25, ry * 0.7]], "#ff7714", "rgba(255,150,55,0.7)", "#221208", 4);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.05, ry * 0.92, 0, 0, TWO_PI); };
        fillBody(p, "#c73f00", "#ff7718", "#ffb361", 0.16, false);
        ctx.save(); p(); ctx.clip();
        [rx * 0.48, -rx * 0.04, -rx * 0.62].forEach((bx, idx) => {
          const bw = idx === 1 ? rx * 0.32 : rx * 0.24;
          ctx.beginPath();
          ctx.moveTo(bx - bw / 2, -h); ctx.quadraticCurveTo(bx + bw * 0.45, 0, bx - bw / 2, h);
          ctx.lineTo(bx + bw / 2, h); ctx.quadraticCurveTo(bx + bw * 1.25, 0, bx + bw / 2, -h);
          ctx.closePath(); ctx.fillStyle = "#f9fcff"; ctx.fill();
          ctx.lineWidth = 1.4; ctx.strokeStyle = "rgba(25,14,6,0.7)"; ctx.stroke();
        });
        ctx.restore();
        drawGillLine(ctx, rx * 0.34, 0, ry * 0.75, "rgba(25,12,0,0.42)");
        drawRealisticEye(ctx, rx * 0.72, -ry * 0.18, 4.3, "#ffb347", 0.55);
        break;
      }
      case "sardine": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.82, -2], [-w * 0.48, -ry * 1.15], [-w * 0.36, 0], [-w * 0.48, ry * 1.15], [-rx * 0.82, 2]], "rgba(155,205,235,0.65)", "rgba(220,245,255,0.22)", "rgba(70,115,150,0.45)", 5);
        drawFinRays(ctx, 0, -ry * 0.75, [[-8, -ry * 0.68], [-2, -h * 0.48], [6, -ry * 0.68]], "rgba(140,190,225,0.7)", "rgba(235,250,255,0.2)", "rgba(70,115,150,0.4)", 4);
        const p = () => { ctx.beginPath(); ctx.ellipse(1, 0, rx * 1.12, ry * 0.72, 0, 0, TWO_PI); };
        fillBody(p, "#1d4f82", "#8fd0f2", "#eef9ff", 0.3, false, 0.35);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "rgba(14, 30, 58, 0.72)";
        for (let i = -2; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 6.5, -ry * 0.34, 1.4, 0, TWO_PI); ctx.fill(); }
        ctx.restore();
        drawGillLine(ctx, rx * 0.52, 0, ry * 0.85, "rgba(40,80,120,0.45)");
        drawRealisticEye(ctx, rx * 0.84, -ry * 0.14, 3.2, "#c6ecff", 0.52);
        break;
      }
      case "damselfish": {
        drawFinRays(ctx, -rx * 0.82, 0, [[-rx * 0.78, -ry * 0.3], [-w * 0.48, -ry * 0.78], [-w * 0.36, 0], [-w * 0.48, ry * 0.78], [-rx * 0.78, ry * 0.3]], "rgba(50,180,255,0.8)", "rgba(140,235,255,0.3)", "rgba(15,60,150,0.4)", 6);
        drawFinRays(ctx, 0, -ry * 0.7, [[-rx * 0.6, -ry * 0.6], [0, -h * 0.48], [rx * 0.45, -ry * 0.58]], "#1275ff", "rgba(95,215,255,0.4)", "rgba(255,255,255,0.3)", 6);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.04, ry * 0.88, 0, 0, TWO_PI); };
        fillBody(p, "#0047d4", "#1aa3ff", "#7de4ff", 0.25, false, 0.4);
        drawGillLine(ctx, rx * 0.36, 0, ry * 0.8, "rgba(8,38,110,0.45)");
        drawRealisticEye(ctx, rx * 0.68, -ry * 0.18, 4.1, "#98ecff", 0.54, "#38c8ff");
        break;
      }
      case "yellow_tang": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.82, -ry * 0.25], [-w * 0.47, -ry * 0.68], [-w * 0.42, 0], [-w * 0.47, ry * 0.68], [-rx * 0.82, ry * 0.25]], "#ffd922", "rgba(255,235,85,0.42)", "rgba(180,120,0,0.35)", 6);
        drawFinRays(ctx, -2, -ry * 0.85, [[-rx * 0.68, -ry * 0.55], [0, -h * 0.49], [rx * 0.55, -ry * 0.48]], "#ffca00", "rgba(255,240,120,0.65)", "rgba(170,115,0,0.32)", 8);
        drawFinRays(ctx, -2, ry * 0.85, [[-rx * 0.68, ry * 0.55], [0, h * 0.48], [rx * 0.45, ry * 0.5]], "#ffc200", "rgba(255,235,100,0.6)", "rgba(170,115,0,0.32)", 7);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.18, 2);
          ctx.quadraticCurveTo(rx * 0.6, -ry * 1.05, -rx * 0.12, -ry * 1.02);
          ctx.quadraticCurveTo(-rx * 0.75, -ry * 0.8, -rx * 0.96, 0);
          ctx.quadraticCurveTo(-rx * 0.75, ry * 0.8, -rx * 0.12, ry * 1.02);
          ctx.quadraticCurveTo(rx * 0.6, ry * 1.0, rx * 1.18, 2); ctx.closePath();
        };
        fillBody(p, "#d8a800", "#ffea2e", "#fff48d", 0.18, false);
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(-rx * 0.78, 0, 5.5, 2.2, 0, 0, TWO_PI); ctx.fill();
        drawGillLine(ctx, rx * 0.35, 0, ry * 0.9, "rgba(165,112,0,0.42)");
        drawRealisticEye(ctx, rx * 0.62, -ry * 0.25, 4.3, "#ffdd55", 0.5);
        break;
      }
      case "blue_tang": {
        drawFinRays(ctx, -rx * 0.8, 0, [[-rx * 0.78, -ry * 0.22], [-w * 0.48, -ry * 0.7], [-w * 0.46, ry * 0.7], [-rx * 0.78, ry * 0.22]], "#ffe11a", "#fff380", "rgba(190,140,0,0.42)", 6);
        drawFinRays(ctx, 0, -ry * 0.85, [[-rx * 0.7, -ry * 0.55], [0, -h * 0.48], [rx * 0.5, -ry * 0.52]], "#0d4ed9", "rgba(40,120,255,0.55)", "#091844", 7);
        drawFinRays(ctx, 0, ry * 0.85, [[-rx * 0.7, ry * 0.55], [0, h * 0.47], [rx * 0.45, ry * 0.5]], "#0d4ed9", "rgba(40,120,255,0.55)", "#091844", 6);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.05, ry * 0.92, 0, 0, TWO_PI); };
        fillBody(p, "#0039a6", "#1678f2", "#47a8ff", 0.2, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#0e1526";
        ctx.beginPath();
        ctx.moveTo(rx * 0.7, -ry * 0.2); ctx.bezierCurveTo(rx * 0.2, -ry * 1.05, -rx * 0.55, -ry * 0.85, -rx * 0.85, -ry * 0.15);
        ctx.lineTo(-rx * 0.85, ry * 0.2); ctx.bezierCurveTo(-rx * 0.4, ry * 0.1, -rx * 0.15, ry * 0.55, rx * 0.2, ry * 0.4);
        ctx.bezierCurveTo(rx * 0.4, ry * 0.2, rx * 0.45, -ry * 0.1, rx * 0.7, -ry * 0.2);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-rx * 0.15, -ry * 0.1, rx * 0.32, ry * 0.24, -0.1, 0, TWO_PI); ctx.fillStyle = "#1678f2"; ctx.fill();
        ctx.restore();
        drawRealisticEye(ctx, rx * 0.7, -ry * 0.2, 4.1, "#ffeb66", 0.54);
        break;
      }
      case "flying_fish": {
        drawFinRays(ctx, -rx * 0.86, 0, [[-rx * 0.82, -2], [-w * 0.48, -h * 0.36], [-w * 0.36, 0], [-w * 0.48, h * 0.46], [-rx * 0.82, 2]], "#2274b8", "rgba(170,235,255,0.28)", "rgba(255,255,255,0.35)", 6);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.12, ry * 0.62, 0, 0, TWO_PI); };
        fillBody(p, "#0c3c7a", "#3fa0e8", "#f0fbff", 0.24, false, 0.34);
        // 滑空用の大きな半透明翼胸びれ
        drawFinRays(ctx, 8, 2, [[8, 0], [-28, 20], [-36, 12], [-22, -6], [2, -2]], "rgba(110, 210, 255, 0.72)", "rgba(225, 250, 255, 0.22)", "rgba(255,255,255,0.52)", 9);
        drawGillLine(ctx, rx * 0.5, 0, ry * 0.8, "rgba(15,50,90,0.4)");
        drawRealisticEye(ctx, rx * 0.82, -ry * 0.14, 3.8, "#b8eeff", 0.52);
        break;
      }
      case "butterflyfish": {
        drawFinRays(ctx, -rx * 0.82, 0, [[-rx * 0.75, -ry * 0.3], [-w * 0.47, -ry * 0.62], [-w * 0.44, 0], [-w * 0.47, ry * 0.62], [-rx * 0.75, ry * 0.3]], "#f2dc5d", "rgba(255,245,195,0.45)", "rgba(120,100,20,0.3)", 6);
        drawFinRays(ctx, 0, -ry * 0.85, [[-rx * 0.65, -ry * 0.6], [-4, -h * 0.49], [rx * 0.5, -ry * 0.55]], "#ffd23f", "rgba(255,248,180,0.5)", "rgba(90,80,30,0.3)", 8);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.15, 4);
          ctx.quadraticCurveTo(rx * 0.55, -ry * 1.08, -rx * 0.1, -ry * 1.05);
          ctx.quadraticCurveTo(-rx * 0.8, -ry * 0.75, -rx * 0.92, 0);
          ctx.quadraticCurveTo(-rx * 0.8, ry * 0.75, -rx * 0.1, ry * 1.05);
          ctx.quadraticCurveTo(rx * 0.55, ry * 0.95, rx * 1.15, 4); ctx.closePath();
        };
        fillBody(p, "#d8cf96", "#f7f5dc", "#fffce8", 0.26, false);
        ctx.save(); p(); ctx.clip();
        ctx.strokeStyle = "rgba(85, 78, 45, 0.34)"; ctx.lineWidth = 2.2;
        for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 9 - 14, -ry * 1.2); ctx.lineTo(i * 9 + 16, ry * 1.2); ctx.stroke(); }
        ctx.fillStyle = "rgba(25, 22, 18, 0.82)";
        ctx.beginPath(); ctx.moveTo(rx * 0.34, -h); ctx.lineTo(rx * 0.62, -h); ctx.lineTo(rx * 0.74, h); ctx.lineTo(rx * 0.44, h); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.arc(-rx * 0.42, -ry * 0.38, 6.2, 0, TWO_PI); ctx.fillStyle = "#fff9dc"; ctx.fill();
        ctx.beginPath(); ctx.arc(-rx * 0.42, -ry * 0.38, 4.2, 0, TWO_PI); ctx.fillStyle = "#16161b"; ctx.fill();
        drawRealisticEye(ctx, rx * 0.56, -ry * 0.26, 4.1, "#484238", 0.58);
        break;
      }
      case "boxfish": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.85, -ry * 0.22], [-w * 0.48, -ry * 0.5], [-w * 0.46, ry * 0.5], [-rx * 0.85, ry * 0.22]], "#e6aa19", "rgba(255,220,100,0.45)", "rgba(130,90,0,0.35)", 5);
        const p = () => { ctx.beginPath(); ctx.roundRect(-rx * 0.92, -ry * 0.86, rx * 1.88, ry * 1.66, [10, 16, 12, 8]); };
        fillBody(p, "#d18f08", "#ffd42e", "#ffefb0", 0.14, false);
        ctx.fillStyle = "#f2df9e";
        ctx.beginPath(); ctx.moveTo(rx * 0.78, -ry * 0.65); ctx.lineTo(rx * 1.25, -ry * 0.85); ctx.lineTo(rx * 0.88, -ry * 0.35); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-rx * 0.82, ry * 0.55); ctx.lineTo(-rx * 1.2, ry * 0.85); ctx.lineTo(-rx * 0.85, ry * 0.25); ctx.closePath(); ctx.fill();
        ctx.save(); p(); ctx.clip();
        [[-12,-8],[0,-10],[10,-4],[-4,4],[-14,6],[8,8],[16,-9]].forEach((pt) => {
          ctx.beginPath(); ctx.arc(pt[0], pt[1], 3.1, 0, TWO_PI);
          ctx.fillStyle = "rgba(195,238,255,0.85)"; ctx.fill();
          ctx.strokeStyle = "rgba(70,50,10,0.45)"; ctx.lineWidth = 1; ctx.stroke();
        });
        ctx.restore();
        drawRealisticEye(ctx, rx * 0.62, -ry * 0.26, 4.6, "#88e8ff", 0.52);
        break;
      }
      case "angelfish": {
        drawFinRays(ctx, 0, -ry * 0.3, [[-rx * 0.45, -ry * 0.5], [-rx * 0.62, -h * 0.49], [rx * 0.08, -ry * 0.9]], "rgba(215,232,248,0.82)", "rgba(120,165,215,0.28)", "rgba(40,60,90,0.4)", 7);
        drawFinRays(ctx, 0, ry * 0.3, [[-rx * 0.45, ry * 0.5], [-rx * 0.62, h * 0.49], [rx * 0.12, ry * 0.88]], "rgba(215,232,248,0.82)", "rgba(120,165,215,0.28)", "rgba(40,60,90,0.4)", 7);
        drawFinRays(ctx, -rx * 0.72, 0, [[-rx * 0.7, -ry * 0.35], [-w * 0.48, -ry * 0.6], [-w * 0.44, ry * 0.6], [-rx * 0.7, ry * 0.35]], "rgba(235,245,255,0.68)", "rgba(200,225,255,0.24)", "rgba(40,60,90,0.35)", 5);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.0, 0);
          ctx.quadraticCurveTo(rx * 0.2, -ry * 1.02, -rx * 0.58, -ry * 0.62);
          ctx.lineTo(-rx * 0.72, 0); ctx.lineTo(-rx * 0.58, ry * 0.62);
          ctx.quadraticCurveTo(rx * 0.2, ry * 1.02, rx * 1.0, 0); ctx.closePath();
        };
        fillBody(p, "#9dbad6", "#e8f3ff", "#ffffff", 0.28, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "rgba(22, 32, 48, 0.78)";
        [-rx * 0.42, 0, rx * 0.45].forEach((bx) => { ctx.fillRect(bx - 3, -h, 6, h * 2); });
        ctx.restore();
        drawRealisticEye(ctx, rx * 0.48, -ry * 0.14, 4.1, "#ff9955", 0.55);
        break;
      }
      case "porcupinefish": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.85, -ry * 0.3], [-w * 0.48, -ry * 0.6], [-w * 0.46, ry * 0.6], [-rx * 0.85, ry * 0.3]], "#b89060", "rgba(230,210,175,0.45)", "rgba(80,55,25,0.3)", 5);
        const p = () => { ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.02, ry * 0.95, 0, 0, TWO_PI); };
        fillBody(p, "#6e4c2a", "#bd9562", "#f4ebd4", 0.14, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "rgba(56, 36, 18, 0.68)";
        [[-10,-8,3.6],[6,-10,4],[14,-1,3.2],[-4,2,3.8],[-16,4,3],[2,-16,2.8],[-12,-14,3]].forEach((s) => {
          ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, TWO_PI); ctx.fill();
        });
        ctx.restore();
        ctx.fillStyle = "#f4e6c4";
        for (let i = 0; i < 10; i++) {
          const ang = -Math.PI * 0.88 + (i / 9) * Math.PI * 0.78;
          ctx.beginPath(); ctx.moveTo(Math.cos(ang) * rx * 0.96, Math.sin(ang) * ry * 0.9);
          ctx.lineTo(Math.cos(ang) * (rx * 1.15), Math.sin(ang) * (ry * 1.18));
          ctx.lineTo(Math.cos(ang + 0.1) * rx * 0.95, Math.sin(ang + 0.1) * ry * 0.9); ctx.closePath(); ctx.fill();
        }
        drawRealisticEye(ctx, rx * 0.65, -ry * 0.2, 5.2, "#ffd578", 0.52);
        break;
      }
      case "longnose": {
        drawFinRays(ctx, -rx * 0.75, 0, [[-rx * 0.72, -ry * 0.25], [-w * 0.48, -ry * 0.58], [-w * 0.45, ry * 0.58], [-rx * 0.72, ry * 0.25]], "rgba(255,255,255,0.65)", "rgba(255,255,255,0.2)", "rgba(120,120,120,0.35)", 5);
        drawFinRays(ctx, -6, -ry * 0.8, [[-rx * 0.62, -ry * 0.5], [-4, -h * 0.49], [rx * 0.35, -ry * 0.5]], "#ffe126", "rgba(255,240,120,0.6)", "rgba(150,120,0,0.35)", 8);
        ctx.fillStyle = "#ffe666";
        ctx.beginPath(); ctx.moveTo(rx * 0.5, -4); ctx.lineTo(w * 0.48, -1.5); ctx.lineTo(w * 0.48, 2.5); ctx.lineTo(rx * 0.5, 5); ctx.closePath(); ctx.fill();
        const p = () => { ctx.beginPath(); ctx.ellipse(-4, 0, rx * 0.86, ry * 0.96, 0, 0, TWO_PI); };
        fillBody(p, "#d8b400", "#ffea2e", "#fff480", 0.14, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#16161c"; ctx.fillRect(rx * 0.14, -h, rx * 0.8, ry * 1.05);
        ctx.fillStyle = "#f9fcff"; ctx.fillRect(rx * 0.14, 0, rx * 0.8, ry * 1.1);
        ctx.restore();
        ctx.beginPath(); ctx.arc(-rx * 0.48, ry * 0.48, 4.2, 0, TWO_PI); ctx.fillStyle = "#15151a"; ctx.fill();
        drawRealisticEye(ctx, rx * 0.42, -ry * 0.25, 4.1, "#ffe57f", 0.55);
        break;
      }
      case "betta": {
        // ヒラヒラと豪華なベール尾＆背腹びれ
        drawFinRays(ctx, -rx * 0.6, 0, [[-rx * 0.45, -ry * 0.8], [-w * 0.48, -h * 0.47], [-w * 0.5, 0], [-w * 0.48, h * 0.48], [-rx * 0.45, ry * 0.8]], "rgba(218, 28, 86, 0.88)", "rgba(130, 62, 245, 0.36)", "rgba(255, 195, 225, 0.5)", 14);
        drawFinRays(ctx, 2, -ry * 0.5, [[-rx * 0.65, -ry * 0.5], [-10, -h * 0.48], [rx * 0.35, -ry * 0.62]], "rgba(180,22,95,0.8)", "rgba(255,95,165,0.32)", "rgba(255,220,240,0.45)", 8);
        drawFinRays(ctx, 2, ry * 0.5, [[-rx * 0.65, ry * 0.5], [-12, h * 0.49], [rx * 0.28, ry * 0.6]], "rgba(120,28,175,0.8)", "rgba(255,95,165,0.32)", "rgba(255,220,240,0.45)", 8);
        const p = () => { ctx.beginPath(); ctx.ellipse(rx * 0.32, 0, rx * 0.72, ry * 0.56, 0, 0, TWO_PI); };
        fillBody(p, "#6e0f3f", "#d61e5c", "#8e34d6", 0.24, false, 0.42);
        drawRealisticEye(ctx, rx * 0.78, -ry * 0.14, 3.8, "#ff99cc", 0.56);
        break;
      }
      case "lionfish": {
        for (let i = 0; i < 8; i++) {
          const ang = -Math.PI * 0.86 + i * 0.2;
          const x1 = -rx * 0.25 + Math.cos(ang) * rx * 0.55;
          const y1 = -ry * 0.45 + Math.sin(ang) * ry * 0.2;
          const x2 = x1 + Math.cos(ang) * 28, y2 = y1 + Math.sin(ang) * 24 - 4;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
          ctx.strokeStyle = i % 2 === 0 ? "rgba(255,235,215,0.85)" : "rgba(180,45,35,0.85)";
          ctx.lineWidth = 3.2; ctx.lineCap = "round"; ctx.stroke();
        }
        drawFinRays(ctx, 2, 2, [[-2, 0], [-28, 28], [-12, 30], [10, 22], [14, 6]], "rgba(200,50,40,0.7)", "rgba(255,220,200,0.22)", "rgba(130,20,15,0.58)", 7);
        drawFinRays(ctx, -rx * 0.78, 0, [[-rx * 0.75, -ry * 0.3], [-w * 0.48, -ry * 0.65], [-w * 0.48, ry * 0.65], [-rx * 0.75, ry * 0.3]], "rgba(255,245,230,0.5)", "rgba(255,245,230,0.18)", "rgba(140,35,25,0.45)", 6);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 0.96, ry * 0.78, 0, 0, TWO_PI); };
        fillBody(p, "#8c2218", "#e8c4b0", "#fff4ec", 0.14, false);
        ctx.save(); p(); ctx.clip();
        for (let sx = -rx; sx <= rx; sx += 11) { ctx.fillStyle = "rgba(128,22,16,0.86)"; ctx.fillRect(sx, -ry * 1.2, 5.5, ry * 2.4); }
        ctx.restore();
        drawGillLine(ctx, rx * 0.35, 0, ry * 0.8, "rgba(70,10,8,0.48)");
        drawRealisticEye(ctx, rx * 0.64, -ry * 0.22, 4.8, "#ff9248", 0.5);
        break;
      }
      case "squirrelfish": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.82, -ry * 0.25], [-w * 0.48, -ry * 0.72], [-w * 0.36, 0], [-w * 0.48, ry * 0.72], [-rx * 0.82, ry * 0.25]], "#d12028", "rgba(255,100,90,0.45)", "rgba(255,220,200,0.38)", 6);
        drawFinRays(ctx, -2, -ry * 0.8, [[-rx * 0.55, -ry * 0.65], [-2, -h * 0.49], [rx * 0.45, -ry * 0.62]], "#b5151d", "rgba(255,120,100,0.55)", "#fff0e0", 7);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.06, ry * 0.88, 0, 0, TWO_PI); };
        fillBody(p, "#8c0d16", "#e02c32", "#ffaca8", 0.44, false);
        drawGillLine(ctx, rx * 0.34, 0, ry * 0.85, "rgba(75,5,10,0.48)");
        drawRealisticEye(ctx, rx * 0.66, -ry * 0.16, 6.2, "#ffcf70", 0.68);
        break;
      }
      case "tiger_puffer": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.82, -ry * 0.25], [-w * 0.48, -ry * 0.56], [-w * 0.46, ry * 0.56], [-rx * 0.82, ry * 0.25]], "#586675", "rgba(200,218,232,0.42)", "rgba(40,50,60,0.4)", 5);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.04, ry * 0.92, 0, 0, TWO_PI); };
        fillBody(p, "#2e3946", "#8c9baa", "#f8fcff", 0.18, true);
        ctx.save(); p(); ctx.clip();
        // 白腹のくっきりした境目 & 背中の虎斑
        ctx.fillStyle = "#f8fcff"; ctx.fillRect(-rx * 1.2, ry * 0.1, rx * 2.5, ry * 1.2);
        ctx.fillStyle = "#1d242e";
        ctx.beginPath(); ctx.ellipse(-rx * 0.12, -ry * 0.36, rx * 0.22, ry * 0.26, -0.2, 0, TWO_PI); ctx.fill();
        ctx.beginPath(); ctx.ellipse(rx * 0.32, -ry * 0.54, rx * 0.18, ry * 0.2, 0.2, 0, TWO_PI); ctx.fill();
        ctx.beginPath(); ctx.arc(rx * 0.16, 0, 4.2, 0, TWO_PI); ctx.fill();
        ctx.restore();
        drawRealisticEye(ctx, rx * 0.68, -ry * 0.22, 4.9, "#d8f0ff", 0.52);
        break;
      }
      case "bannerfish": {
        // 長くたなびく白い旗状背びれ
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(rx * 0.2, -ry * 0.72);
        ctx.quadraticCurveTo(-rx * 0.18, -h * 0.52, -w * 0.48, -h * 0.48);
        ctx.quadraticCurveTo(-rx * 0.25, -h * 0.34, -rx * 0.18, -ry * 0.7);
        ctx.closePath();
        ctx.fillStyle = "#f8fcff"; ctx.fill();
        ctx.restore();
        drawFinRays(ctx, -rx * 0.75, 0, [[-rx * 0.72, -ry * 0.25], [-w * 0.46, -ry * 0.56], [-w * 0.44, ry * 0.56], [-rx * 0.72, ry * 0.25]], "#ffd236", "rgba(255,235,120,0.45)", "rgba(150,115,0,0.3)", 5);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 0.94, ry * 0.94, 0, 0, TWO_PI); };
        fillBody(p, "#d8e6f0", "#f8fbff", "#ffffff", 0.16, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#161b24";
        ctx.fillRect(rx * 0.28, -h, rx * 0.4, h * 2);
        ctx.fillRect(-rx * 0.52, -h, rx * 0.42, h * 2);
        ctx.fillStyle = "#ffcb26";
        ctx.fillRect(-rx * 1.1, -h, rx * 0.62, h * 2);
        ctx.restore();
        drawRealisticEye(ctx, rx * 0.5, -ry * 0.22, 4.1, "#ffe680", 0.55);
        break;
      }
      case "red_snapper": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.82, -ry * 0.3], [-w * 0.48, -ry * 0.78], [-w * 0.36, 0], [-w * 0.48, ry * 0.78], [-rx * 0.82, ry * 0.3]], "#f06572", "rgba(95,180,255,0.45)", "rgba(255,235,235,0.45)", 8);
        drawFinRays(ctx, -2, -ry * 0.76, [[-rx * 0.6, -ry * 0.68], [-2, -h * 0.49], [rx * 0.48, -ry * 0.62]], "#e05062", "rgba(255,190,195,0.45)", "rgba(255,240,240,0.4)", 9);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.15, 2);
          ctx.quadraticCurveTo(rx * 0.65, -ry * 1.02, -rx * 0.08, -ry * 0.98);
          ctx.quadraticCurveTo(-rx * 0.72, -ry * 0.75, -rx * 0.95, 0);
          ctx.quadraticCurveTo(-rx * 0.72, ry * 0.75, -rx * 0.08, ry * 0.98);
          ctx.quadraticCurveTo(rx * 0.65, ry * 0.92, rx * 1.15, 2); ctx.closePath();
        };
        fillBody(p, "#c4384f", "#f28e98", "#fff0f2", 0.34, false);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#5bc0ff";
        for (let i = 0; i < 14; i++) {
          ctx.beginPath(); ctx.arc(-rx * 0.6 + (i * 11) % (rx * 1.3), -ry * 0.68 + ((i * 7) % 5) * 4, 1.5, 0, TWO_PI); ctx.fill();
        }
        ctx.restore();
        drawGillLine(ctx, rx * 0.38, 0, ry * 0.95, "rgba(120,25,38,0.4)");
        drawRealisticEye(ctx, rx * 0.72, -ry * 0.22, 5.2, "#ffd99a", 0.52);
        break;
      }
      case "barracuda": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.88, -2], [-w * 0.48, -h * 0.42], [-w * 0.38, 0], [-w * 0.48, h * 0.42], [-rx * 0.88, 2]], "#465c74", "rgba(165,205,235,0.4)", "rgba(255,255,255,0.3)", 5);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.15, 2);
          ctx.quadraticCurveTo(rx * 0.4, -ry * 0.78, -rx * 0.94, -ry * 0.28);
          ctx.lineTo(-rx * 0.94, ry * 0.28);
          ctx.quadraticCurveTo(rx * 0.4, ry * 0.78, rx * 1.15, 2); ctx.closePath();
        };
        fillBody(p, "#344e66", "#a8c4d8", "#f4fbff", 0.26, false, 0.38);
        ctx.save(); p(); ctx.clip();
        ctx.strokeStyle = "rgba(32, 48, 66, 0.52)"; ctx.lineWidth = 2.6;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath(); ctx.moveTo(i * 12, -ry); ctx.lineTo(i * 12 - 5, 0); ctx.lineTo(i * 12 + 2, ry * 0.35); ctx.stroke();
        }
        ctx.restore();
        drawGillLine(ctx, rx * 0.56, 0, ry * 0.8, "rgba(30,45,65,0.48)");
        drawRealisticEye(ctx, rx * 0.82, -ry * 0.14, 4.1, "#e8f4ff", 0.55);
        break;
      }
      case "napoleon": {
        drawFinRays(ctx, -rx * 0.88, 0, [[-rx * 0.82, -ry * 0.36], [-w * 0.48, -ry * 0.72], [-w * 0.46, ry * 0.72], [-rx * 0.82, ry * 0.36]], "#0f7c78", "rgba(90,235,215,0.42)", "rgba(200,255,245,0.38)", 8);
        drawFinRays(ctx, -4, -ry * 0.78, [[-rx * 0.65, -ry * 0.62], [-8, -h * 0.49], [rx * 0.4, -ry * 0.7]], "#0f7a82", "rgba(100,230,220,0.4)", "#0a3b42", 8);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.12, 8);
          ctx.quadraticCurveTo(rx * 1.24, -ry * 0.65, rx * 0.68, -ry * 1.02);
          ctx.quadraticCurveTo(-rx * 0.1, -ry * 1.04, -rx * 0.92, -ry * 0.38);
          ctx.lineTo(-rx * 0.92, ry * 0.38);
          ctx.quadraticCurveTo(-rx * 0.15, ry * 0.95, rx * 0.75, ry * 0.76);
          ctx.quadraticCurveTo(rx * 1.08, ry * 0.55, rx * 1.12, 8); ctx.closePath();
        };
        fillBody(p, "#0c5e75", "#1fb2a8", "#8ef2db", 0.3, false);
        ctx.save(); p(); ctx.clip();
        ctx.strokeStyle = "rgba(8,60,72,0.34)"; ctx.lineWidth = 2;
        for (let i = -3; i <= 4; i++) {
          ctx.beginPath(); ctx.moveTo(i * 12, -ry);
          ctx.bezierCurveTo(i * 12 + 8, -ry * 0.3, i * 12 - 8, ry * 0.3, i * 12 + 4, ry); ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = "#5ad4c8"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(rx * 0.94, ry * 0.25); ctx.lineTo(rx * 1.16, ry * 0.14); ctx.stroke();
        drawGillLine(ctx, rx * 0.36, 0, ry * 0.95, "rgba(6,45,56,0.45)");
        drawRealisticEye(ctx, rx * 0.62, -ry * 0.26, 4.8, "#56f2df", 0.5);
        break;
      }
      case "marlin": {
        ctx.fillStyle = "#173c68";
        ctx.beginPath(); ctx.moveTo(rx * 0.92, -3); ctx.lineTo(w * 0.49, 0); ctx.lineTo(rx * 0.92, 4); ctx.closePath(); ctx.fill();
        drawFinRays(ctx, 2, -ry * 0.65, [[-rx * 0.72, -ry * 0.45], [-rx * 0.35, -h * 0.49], [rx * 0.22, -h * 0.46], [rx * 0.52, -ry * 0.52]], "#1a68c4", "rgba(95,195,255,0.45)", "rgba(220,245,255,0.5)", 10);
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.82, -2], [-w * 0.48, -h * 0.44], [-w * 0.36, 0], [-w * 0.48, h * 0.44], [-rx * 0.82, 2]], "#0d325c", "rgba(40,120,210,0.68)", "rgba(185,235,255,0.4)", 6);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.05, 0);
          ctx.quadraticCurveTo(rx * 0.45, -ry * 0.78, -rx * 0.92, -ry * 0.24);
          ctx.lineTo(-rx * 0.92, ry * 0.24);
          ctx.quadraticCurveTo(rx * 0.45, ry * 0.78, rx * 1.05, 0); ctx.closePath();
        };
        fillBody(p, "#0c3a78", "#3d8ee0", "#ebf8ff", 0.22, false);
        drawGillLine(ctx, rx * 0.5, 0, ry * 0.8, "rgba(12,35,68,0.45)");
        drawRealisticEye(ctx, rx * 0.74, -ry * 0.14, 4.4, "#92e0ff", 0.52);
        break;
      }
      case "hammerhead": {
        drawFinRays(ctx, -rx * 0.88, 0, [[-rx * 0.85, -3], [-w * 0.49, -h * 0.44], [-w * 0.36, 2], [-w * 0.46, h * 0.3], [-rx * 0.85, 4]], "#41566a", "#7892aa", "rgba(255,255,255,0.22)", 5);
        drawFinRays(ctx, 2, -ry * 0.5, [[-rx * 0.15, -ry * 0.45], [-rx * 0.04, -h * 0.49], [rx * 0.25, -ry * 0.52]], "#3b4f62", "#698199", "rgba(255,255,255,0.2)", 4);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 0.98, 0);
          ctx.quadraticCurveTo(rx * 0.3, -ry * 0.68, -rx * 0.92, -ry * 0.2);
          ctx.lineTo(-rx * 0.92, ry * 0.2);
          ctx.quadraticCurveTo(rx * 0.3, ry * 0.68, rx * 0.98, 0); ctx.closePath();
        };
        fillBody(p, "#3a4f63", "#647f96", "#e4edf2", 0.85, true);
        ctx.fillStyle = "#486076";
        ctx.beginPath(); ctx.roundRect(rx * 0.72, -ry * 0.92, 18, ry * 1.84, 7); ctx.fill();
        drawRealisticEye(ctx, rx * 0.84, -ry * 0.82, 3.8, "#d6eefc", 0.55);
        drawRealisticEye(ctx, rx * 0.84, ry * 0.82, 3.8, "#d6eefc", 0.55);
        for (let i = 0; i < 4; i++) drawGillLine(ctx, rx * 0.42 - i * 6.5, 0, ry * 0.65, "rgba(18,28,38,0.52)");
        break;
      }
      case "sawshark": {
        // 長い鋸状の吻
        ctx.fillStyle = "#7a8694";
        ctx.beginPath(); ctx.moveTo(rx * 0.55, -5); ctx.lineTo(w * 0.49, -2.5); ctx.lineTo(w * 0.49, 2.5); ctx.lineTo(rx * 0.55, 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f2f7fc";
        for (let i = 0; i < 7; i++) {
          const sx = rx * 0.64 + i * 7;
          ctx.beginPath(); ctx.moveTo(sx, -4); ctx.lineTo(sx + 1.5, -10); ctx.lineTo(sx + 3, -4); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(sx, 4); ctx.lineTo(sx + 1.5, 10); ctx.lineTo(sx + 3, 4); ctx.closePath(); ctx.fill();
        }
        drawFinRays(ctx, -rx * 0.88, 0, [[-rx * 0.84, -3], [-w * 0.49, -h * 0.44], [-w * 0.36, 0], [-w * 0.47, h * 0.28], [-rx * 0.84, 3]], "#4c5a68", "#8899aa", "rgba(255,255,255,0.2)", 5);
        drawFinRays(ctx, -8, -ry * 0.45, [[-rx * 0.26, -ry * 0.45], [-rx * 0.14, -h * 0.48], [rx * 0.12, -ry * 0.48]], "#455362", "#7c8ea0", "rgba(255,255,255,0.18)", 4);
        const p = () => { ctx.beginPath(); ctx.ellipse(-10, 0, rx * 0.78, ry * 0.62, 0, 0, TWO_PI); };
        fillBody(p, "#4d5966", "#7e8e9d", "#edf4f8", 0.88, true);
        for (let i = 0; i < 4; i++) drawGillLine(ctx, rx * 0.25 - i * 6, 0, ry * 0.56, "rgba(20,30,42,0.5)");
        drawRealisticEye(ctx, rx * 0.46, -ry * 0.18, 4.1, "#cfe8ff", 0.54);
        break;
      }
      case "bluefin": {
        drawFinRays(ctx, -rx * 0.88, 0, [[-rx * 0.86, -4], [-w * 0.48, -h * 0.46], [-w * 0.36, 0], [-w * 0.48, h * 0.46], [-rx * 0.86, 4]], "#162d52", "rgba(80,120,175,0.55)", "#dbefff", 6);
        drawFinRays(ctx, 4, -ry * 0.8, [[-rx * 0.08, -ry * 0.82], [-2, -h * 0.48], [rx * 0.26, -ry * 0.76]], "#13294d", "rgba(65,120,190,0.45)", "#d0eaff", 5);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.08, ry * 0.88, 0, 0, TWO_PI); };
        fillBody(p, "#091d42", "#2764a6", "#e8f4ff", 0.24, false, 0.36);
        ctx.fillStyle = "#ffe02e";
        for (let i = 0; i < 6; i++) {
          const fx = -rx * 0.32 - i * 8;
          ctx.beginPath(); ctx.moveTo(fx, -ry * 0.58 + i * 2.5); ctx.lineTo(fx - 3, -ry * 0.86 + i * 2.8); ctx.lineTo(fx - 5, -ry * 0.52 + i * 2.5); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(fx, ry * 0.58 - i * 2.5); ctx.lineTo(fx - 3, ry * 0.86 - i * 2.8); ctx.lineTo(fx - 5, ry * 0.52 - i * 2.5); ctx.closePath(); ctx.fill();
        }
        drawGillLine(ctx, rx * 0.44, 0, ry * 0.9, "rgba(10,25,52,0.45)");
        drawRealisticEye(ctx, rx * 0.76, -ry * 0.16, 4.8, "#d4ecff", 0.52);
        break;
      }
      case "great_white": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.86, -4], [-w * 0.49, -h * 0.46], [-w * 0.34, 0], [-w * 0.48, h * 0.4], [-rx * 0.86, 4]], "#374656", "#64778c", "rgba(255,255,255,0.18)", 6);
        drawFinRays(ctx, 4, -ry * 0.62, [[-rx * 0.16, -ry * 0.58], [-rx * 0.06, -h * 0.49], [rx * 0.34, -ry * 0.56]], "#344454", "#66788d", "rgba(255,255,255,0.15)", 5);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.15, -2);
          ctx.quadraticCurveTo(rx * 0.52, -ry * 0.9, -rx * 0.94, -ry * 0.25);
          ctx.lineTo(-rx * 0.94, ry * 0.25);
          ctx.quadraticCurveTo(rx * 0.4, ry * 0.88, rx * 0.98, ry * 0.38);
          ctx.quadraticCurveTo(rx * 0.72, ry * 0.16, rx * 1.15, -2); ctx.closePath();
        };
        fillBody(p, "#2a3846", "#506276", "#f6f9fb", 0.95, true);
        ctx.save(); p(); ctx.clip();
        ctx.beginPath(); ctx.moveTo(rx * 1.2, ry * 0.08); ctx.lineTo(rx * 0.4, ry * 0.18); ctx.lineTo(-rx * 0.95, ry * 0.05);
        ctx.lineTo(-rx * 0.95, ry * 1.2); ctx.lineTo(rx * 1.2, ry * 1.2); ctx.closePath(); ctx.fillStyle = "#f4f8fc"; ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#3a0e14";
        ctx.beginPath(); ctx.moveTo(rx * 0.86, ry * 0.05); ctx.lineTo(rx * 0.56, ry * 0.28); ctx.lineTo(rx * 0.88, ry * 0.34); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(rx * 0.62 + i * 6, ry * 0.16); ctx.lineTo(rx * 0.65 + i * 6, ry * 0.27); ctx.lineTo(rx * 0.68 + i * 6, ry * 0.15); ctx.closePath(); ctx.fill();
        }
        for (let i = 0; i < 5; i++) drawGillLine(ctx, rx * 0.44 - i * 8, 2, ry * 0.64, "rgba(18,26,34,0.6)");
        drawRealisticEye(ctx, rx * 0.74, -ry * 0.2, 5.2, "#24303e", 0.65);
        break;
      }
      case "orca": {
        drawFinRays(ctx, 2, -ry * 0.65, [[-rx * 0.22, -ry * 0.58], [-rx * 0.12, -h * 0.49], [rx * 0.28, -ry * 0.58]], "#0b0e14", "#1b2434", "rgba(255,255,255,0.12)", 4);
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.84, -3], [-w * 0.49, -h * 0.42], [-w * 0.36, 0], [-w * 0.49, h * 0.42], [-rx * 0.84, 3]], "#0c1018", "#232e42", "rgba(255,255,255,0.14)", 5);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.12, 6);
          ctx.quadraticCurveTo(rx * 1.0, -ry * 0.82, rx * 0.15, -ry * 0.88);
          ctx.quadraticCurveTo(-rx * 0.48, -ry * 0.72, -rx * 0.94, -ry * 0.18);
          ctx.lineTo(-rx * 0.94, ry * 0.22);
          ctx.quadraticCurveTo(-rx * 0.25, ry * 0.82, rx * 0.86, ry * 0.64);
          ctx.quadraticCurveTo(rx * 1.12, ry * 0.48, rx * 1.12, 6); ctx.closePath();
        };
        fillBody(p, "#06090f", "#141b26", "#f4f8ff", 0.35, true);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "#f4f9ff";
        ctx.beginPath(); ctx.moveTo(rx * 1.15, ry * 0.16);
        ctx.quadraticCurveTo(rx * 0.35, ry * 0.22, -rx * 0.55, ry * 0.66);
        ctx.lineTo(-rx * 0.95, ry * 1.1); ctx.lineTo(rx * 1.2, ry * 1.1); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.fillStyle = "rgba(220,235,250,0.68)"; ctx.beginPath(); ctx.ellipse(-rx * 0.22, -ry * 0.54, rx * 0.18, ry * 0.16, 0.2, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#f6faff"; ctx.beginPath(); ctx.ellipse(rx * 0.52, -ry * 0.26, rx * 0.22, ry * 0.14, -0.18, 0, TWO_PI); ctx.fill();
        drawRealisticEye(ctx, rx * 0.78, -ry * 0.08, 4.6, "#1f2e40", 0.62);
        break;
      }
      case "golden_whale": {
        drawFinRays(ctx, -rx * 0.92, 0, [[-rx * 0.88, -4], [-w * 0.49, -h * 0.42], [-w * 0.38, 0], [-w * 0.49, h * 0.42], [-rx * 0.88, 4]], "#c7860a", "#ffe785", "rgba(255,248,200,0.5)", 6);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.12, 6);
          ctx.quadraticCurveTo(rx * 0.98, -ry * 0.92, rx * 0.15, -ry * 0.92);
          ctx.quadraticCurveTo(-rx * 0.55, -ry * 0.72, -rx * 0.96, -ry * 0.18);
          ctx.lineTo(-rx * 0.96, ry * 0.2);
          ctx.quadraticCurveTo(-rx * 0.4, ry * 0.84, rx * 0.72, ry * 0.74);
          ctx.quadraticCurveTo(rx * 1.14, ry * 0.62, rx * 1.12, 6); ctx.closePath();
        };
        fillBody(p, "#9a5d00", "#ebb228", "#fff0aa", 0.22, false, 0.45);
        ctx.save(); p(); ctx.clip();
        ctx.strokeStyle = "rgba(130, 74, 0, 0.45)"; ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const yy = ry * 0.2 + i * 7.5;
          ctx.beginPath(); ctx.moveTo(rx * 0.98, yy - 4); ctx.quadraticCurveTo(rx * 0.3, yy + 6, -rx * 0.3, yy - 2); ctx.stroke();
        }
        ctx.fillStyle = "rgba(255, 252, 200, 0.8)";
        for (let i = 0; i < 22; i++) { ctx.beginPath(); ctx.arc(-rx * 0.7 + (i * 19) % (rx * 1.6), -ry * 0.6 + ((i * 13) % 60), 1.6, 0, TWO_PI); ctx.fill(); }
        ctx.restore();
        drawFinRays(ctx, rx * 0.18, ry * 0.52, [[rx * 0.12, ry * 0.42], [-rx * 0.28, h * 0.48], [-rx * 0.08, ry * 0.64]], "#b87804", "#ffe896", "rgba(255,248,200,0.4)", 4);
        drawRealisticEye(ctx, rx * 0.76, ry * 0.02, 5.2, "#ffd95e", 0.52, "#ffdf66");
        break;
      }
      case "whale_shark": {
        drawFinRays(ctx, -rx * 0.9, 0, [[-rx * 0.88, -4], [-w * 0.49, -h * 0.45], [-w * 0.36, 0], [-w * 0.48, h * 0.38], [-rx * 0.88, 4]], "#2a3e54", "#68829e", "rgba(255,255,255,0.22)", 6);
        drawFinRays(ctx, 4, -ry * 0.62, [[-rx * 0.14, -ry * 0.58], [-rx * 0.04, -h * 0.49], [rx * 0.26, -ry * 0.58]], "#25384d", "#5c758f", "rgba(255,255,255,0.18)", 5);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.12, 2);
          ctx.quadraticCurveTo(rx * 0.98, -ry * 0.82, rx * 0.06, -ry * 0.86);
          ctx.quadraticCurveTo(-rx * 0.52, -ry * 0.72, -rx * 0.95, -ry * 0.2);
          ctx.lineTo(-rx * 0.95, ry * 0.22);
          ctx.quadraticCurveTo(-rx * 0.32, ry * 0.78, rx * 0.92, ry * 0.52);
          ctx.lineTo(rx * 1.12, 2); ctx.closePath();
        };
        fillBody(p, "#1d3247", "#3d5e7a", "#e4eef5", 0.65, true);
        // ジンベエザメ特有の格子状ホワイト水玉模様
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "rgba(235, 248, 255, 0.82)";
        for (let col = -6; col <= 4; col++) {
          for (let row = -3; row <= 0; row++) {
            const dx = col * 16 + (row % 2) * 4;
            const dy = row * 12 + 4;
            ctx.beginPath(); ctx.arc(dx, dy, 2.2 + ((col + row) & 1) * 0.8, 0, TWO_PI); ctx.fill();
          }
        }
        ctx.restore();
        for (let i = 0; i < 5; i++) drawGillLine(ctx, rx * 0.46 - i * 8, 4, ry * 0.58, "rgba(12,24,36,0.58)");
        drawRealisticEye(ctx, rx * 0.9, -ry * 0.02, 4.4, "#c6ecff", 0.6);
        break;
      }
      case "coelacanth": {
        // 古代の肉質葉状ひれ
        drawFinRays(ctx, -rx * 0.82, 0, [[-rx * 0.78, -ry * 0.34], [-w * 0.49, -h * 0.46], [-w * 0.42, 0], [-w * 0.49, h * 0.46], [-rx * 0.78, ry * 0.34]], "#8f6920", "#ffe085", "rgba(255,245,200,0.48)", 9);
        drawFinRays(ctx, -rx * 0.1, -ry * 0.65, [[-rx * 0.35, -ry * 0.62], [-rx * 0.1, -h * 0.49], [rx * 0.25, -ry * 0.65]], "#7a5815", "#f0c85c", "#fff0be", 6);
        drawFinRays(ctx, -rx * 0.2, ry * 0.6, [[-rx * 0.4, ry * 0.56], [-rx * 0.22, h * 0.48], [rx * 0.08, ry * 0.6]], "#7a5815", "#f0c85c", "#fff0be", 6);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.02, ry * 0.84, 0, 0, TWO_PI); };
        fillBody(p, "#4f3a12", "#c4962e", "#fae08c", 0.56, false, 0.5);
        ctx.save(); p(); ctx.clip();
        ctx.fillStyle = "rgba(255, 245, 200, 0.62)";
        for (let i = 0; i < 24; i++) {
          ctx.beginPath(); ctx.arc(-rx * 0.7 + (i * 17) % (rx * 1.4), -ry * 0.6 + ((i * 11) % 72), 2.5, 0, TWO_PI); ctx.fill();
        }
        ctx.restore();
        drawGillLine(ctx, rx * 0.42, 0, ry * 0.86, "rgba(42,26,4,0.58)");
        drawRealisticEye(ctx, rx * 0.72, -ry * 0.16, 6.2, "#ffd95e", 0.5, "#ffd04d");
        break;
      }
      case "megalodon": {
        drawFinRays(ctx, -rx * 0.88, 0, [[-rx * 0.85, -6], [-w * 0.49, -h * 0.48], [-w * 0.34, 0], [-w * 0.48, h * 0.44], [-rx * 0.85, 6]], "#1e2734", "#556478", "rgba(255,140,140,0.22)", 7);
        drawFinRays(ctx, 2, -ry * 0.62, [[-rx * 0.22, -ry * 0.58], [-rx * 0.08, -h * 0.5], [rx * 0.32, -ry * 0.58]], "#1c2432", "#4c5a6e", "rgba(255,120,120,0.2)", 6);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.15, -4);
          ctx.quadraticCurveTo(rx * 0.5, -ry * 0.96, -rx * 0.95, -ry * 0.28);
          ctx.lineTo(-rx * 0.95, ry * 0.28);
          ctx.quadraticCurveTo(rx * 0.38, ry * 0.94, rx * 1.0, ry * 0.42);
          ctx.quadraticCurveTo(rx * 0.68, ry * 0.18, rx * 1.15, -4); ctx.closePath();
        };
        fillBody(p, "#171f2b", "#3d4a5c", "#dde6ef", 0.95, true, 0.36);
        ctx.save(); p(); ctx.clip();
        ctx.beginPath(); ctx.moveTo(rx * 1.2, ry * 0.1); ctx.lineTo(rx * 0.35, ry * 0.22); ctx.lineTo(-rx * 0.95, ry * 0.08);
        ctx.lineTo(-rx * 0.95, ry * 1.2); ctx.lineTo(rx * 1.2, ry * 1.2); ctx.closePath(); ctx.fillStyle = "#e6eef5"; ctx.fill();
        // 古傷スカー
        ctx.strokeStyle = "rgba(185, 78, 86, 0.65)"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-20, -28); ctx.lineTo(-2, -6); ctx.moveTo(-10, -32); ctx.lineTo(8, -10); ctx.stroke();
        ctx.restore();
        // 迫力のギザ歯顎
        ctx.fillStyle = "#420810";
        ctx.beginPath(); ctx.moveTo(rx * 0.88, ry * 0.04); ctx.lineTo(rx * 0.48, ry * 0.32); ctx.lineTo(rx * 0.9, ry * 0.42); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 6; i++) {
          ctx.beginPath(); ctx.moveTo(rx * 0.54 + i * 6.5, ry * 0.16); ctx.lineTo(rx * 0.57 + i * 6.5, ry * 0.31); ctx.lineTo(rx * 0.60 + i * 6.5, ry * 0.14); ctx.closePath(); ctx.fill();
        }
        for (let i = 0; i < 5; i++) drawGillLine(ctx, rx * 0.38 - i * 9, 4, ry * 0.72, "rgba(10,14,20,0.72)");
        drawRealisticEye(ctx, rx * 0.72, -ry * 0.2, 6.0, "#ff4d5e", 0.56, "#ff3b5c");
        break;
      }
      case "blue_whale": {
        drawFinRays(ctx, -rx * 0.94, 0, [[-rx * 0.88, -4], [-w * 0.49, -h * 0.44], [-w * 0.38, 0], [-w * 0.49, h * 0.44], [-rx * 0.88, 4]], "#18466e", "#5fa6d6", "rgba(215,245,255,0.42)", 6);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.12, 8);
          ctx.quadraticCurveTo(rx * 0.98, -ry * 0.76, rx * 0.05, -ry * 0.82);
          ctx.quadraticCurveTo(-rx * 0.58, -ry * 0.65, -rx * 0.96, -ry * 0.14);
          ctx.lineTo(-rx * 0.96, ry * 0.18);
          ctx.quadraticCurveTo(-rx * 0.38, ry * 0.78, rx * 0.76, ry * 0.66);
          ctx.quadraticCurveTo(rx * 1.14, ry * 0.54, rx * 1.12, 8); ctx.closePath();
        };
        fillBody(p, "#153d66", "#3b80b5", "#cfe9fa", 0.22, true, 0.38);
        ctx.save(); p(); ctx.clip();
        ctx.strokeStyle = "rgba(16, 44, 72, 0.42)"; ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const yy = ry * 0.14 + i * 6.5;
          ctx.beginPath(); ctx.moveTo(rx * 1.0, yy - 3); ctx.quadraticCurveTo(rx * 0.25, yy + 6, -rx * 0.32, yy - 2); ctx.stroke();
        }
        ctx.fillStyle = "rgba(175, 224, 255, 0.35)";
        for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(-rx * 0.6 + (i * 23) % (rx * 1.5), -ry * 0.4 + ((i * 11) % 38), 6, 3, 0, 0, TWO_PI); ctx.fill(); }
        ctx.restore();
        drawRealisticEye(ctx, rx * 0.74, ry * 0.02, 4.8, "#a6e0ff", 0.55);
        break;
      }
      case "fever_fish": {
        drawFinRays(ctx, -rx * 0.85, 0, [[-rx * 0.8, -ry * 0.38], [-w * 0.49, -h * 0.48], [-w * 0.38, 0], [-w * 0.49, h * 0.48], [-rx * 0.8, ry * 0.38]], "#ff4d94", "#ffe866", "#ffffff", 9);
        drawFinRays(ctx, -2, -ry * 0.78, [[-rx * 0.65, -ry * 0.6], [0, -h * 0.49], [rx * 0.48, -ry * 0.62]], "#ff9926", "#4de09d", "#ffffff", 8);
        const p = () => { ctx.beginPath(); ctx.ellipse(2, 0, rx * 1.05, ry * 0.88, 0, 0, TWO_PI); };
        ctx.save(); p();
        const rg = ctx.createLinearGradient(-rx, -ry, rx, ry);
        rg.addColorStop(0, "#ff4d6d"); rg.addColorStop(0.25, "#ffd93d");
        rg.addColorStop(0.5, "#4de09d"); rg.addColorStop(0.75, "#4cc9f0"); rg.addColorStop(1, "#c77dff");
        ctx.fillStyle = rg; ctx.fill();
        ctx.clip(); addScaleOverlay(ctx, caches.scales, 0.32); drawRimAndSpecular(ctx, rx, ry, 2, -2); ctx.restore();
        drawGillLine(ctx, rx * 0.36, 0, ry * 0.85, "rgba(255,255,255,0.65)");
        drawRealisticEye(ctx, rx * 0.68, -ry * 0.16, 5.4, "#fff29e", 0.5, "#ffea70");
        break;
      }
      case "laser_fish": {
        drawFinRays(ctx, -rx * 0.86, 0, [[-rx * 0.82, -ry * 0.3], [-w * 0.49, -h * 0.46], [-w * 0.38, 0], [-w * 0.49, h * 0.46], [-rx * 0.82, ry * 0.3]], "#4ce8ff", "#ff66e6", "#ffffff", 7);
        const p = () => {
          ctx.beginPath(); ctx.moveTo(rx * 1.12, 0);
          ctx.lineTo(rx * 0.4, -ry * 0.82); ctx.lineTo(-rx * 0.9, -ry * 0.5);
          ctx.lineTo(-rx * 0.9, ry * 0.5); ctx.lineTo(rx * 0.4, ry * 0.82); ctx.closePath();
        };
        fillBody(p, "#243b8a", "#4cc9f0", "#f4d8ff", 0.28, false, 0.72);
        // 発光エネルギーコア
        ctx.fillStyle = "#fff5a6"; ctx.shadowColor = "#ff5ee2"; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.52, ry * 0.3, 0, 0, TWO_PI); ctx.fill();
        ctx.shadowBlur = 0;
        drawRealisticEye(ctx, rx * 0.68, -ry * 0.14, 4.8, "#6ef5ff", 0.5, "#48e5ff");
        break;
      }
      default: {
        const p = () => { ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TWO_PI); };
        fillBody(p, "#257cb0", "#55b8e8", "#daf4ff", 0.2, false);
        drawRealisticEye(ctx, rx * 0.6, -ry * 0.2, 4, "#fff", 0.5);
      }
    }
  }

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
        netCyan: createNetSprite("#a8f8ff", "rgba(215, 250, 255, 0.82)", "rgba(85, 225, 255, 0.25)"),
        netGold: createNetSprite("#ffe885", "rgba(255, 240, 175, 0.85)", "rgba(255, 198, 52, 0.26)"),
        netCoral: createNetSprite("#ff8f9e", "rgba(255, 225, 232, 0.85)", "rgba(255, 95, 120, 0.26)"),
        netGreen: createNetSprite("#75f5ba", "rgba(215, 255, 236, 0.85)", "rgba(65, 225, 150, 0.26)"),
        netRainbow: createNetSprite("#ff9cf5", "rgba(255, 245, 255, 0.9)", "rgba(210, 120, 255, 0.28)"),
        glowGold: createGlowSprite("rgba(255,242,160,0.85)", "rgba(255,190,40,0.32)", 128),
        glowCyan: createGlowSprite("rgba(155,248,255,0.82)", "rgba(65,195,255,0.28)", 128),
        glowRed: createGlowSprite("rgba(255,130,90,0.85)", "rgba(255,48,32,0.3)", 128),
        glowViolet: createGlowSprite("rgba(220,165,255,0.82)", "rgba(130,70,255,0.28)", 128)
      };
      // 初回キャッシュ（body_wave 32種）
      FH.FISH_SPECS.forEach((spec) => {
        if (spec.swimMode === "body_wave") this.getBodySprite(spec);
      });
    },

    getBodySprite(spec) {
      if (this.bodyCache[spec.id]) return this.bodyCache[spec.id];
      const maxW = 320;
      const scale = spec.drawW > maxW ? maxW / spec.drawW : 1;
      const cw = Math.ceil(spec.drawW * scale) + 22;
      const ch = Math.ceil(spec.drawH * scale) + 22;
      const c = makeCanvas(cw, ch);
      const g = c.getContext("2d");
      g.translate(cw / 2, ch / 2); g.scale(scale, scale);
      paintStandardFish(g, spec, this.caches);
      this.bodyCache[spec.id] = { canvas: c, drawW: spec.drawW, drawH: spec.drawH };
      return this.bodyCache[spec.id];
    },

    getThumbnailDataURL(specId) {
      if (this.thumbCache[specId]) return this.thumbCache[specId];
      const spec = FH.FISH_MAP[specId];
      if (!spec) return "";
      const c = makeCanvas(160, 96);
      const g = c.getContext("2d");
      g.save(); g.translate(80, 48);
      const fit = Math.min(132 / spec.drawW, 74 / spec.drawH);
      g.scale(fit, fit);
      this.drawFish(g, { spec, x: 0, y: 0, vx: 1, vy: 0, phase: 0.7, hitFlash: 0, hits: 0, frozen: false, inThumb: true }, "standard", 0.5);
      g.restore();
      const url = c.toDataURL("image/png");
      this.thumbCache[specId] = url;
      return url;
    },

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
      g.fillStyle = grad; g.fillRect(0, 0, bw, bh);

      if (stage.ambientType === "reef") {
        g.fillStyle = "rgba(4, 38, 62, 0.52)";
        g.beginPath(); g.moveTo(0, bh); g.lineTo(0, 305); g.quadraticCurveTo(160, 260, 320, 310); g.quadraticCurveTo(490, 270, bw, 300); g.lineTo(bw, bh); g.closePath(); g.fill();
        [[65,310,"#ff6f91"],[150,320,"#ff9f43"],[260,316,"#ff7eb3"],[420,322,"#54d6be"],[540,305,"#ff785a"]].forEach(([cx,cy,col]) => {
          g.fillStyle = hexToRgba(col, 0.34);
          for (let b = -2; b <= 2; b++) {
            g.beginPath(); g.moveTo(cx, cy + 28);
            g.quadraticCurveTo(cx + b * 14, cy - 12, cx + b * 20, cy - 32 - Math.abs(b) * 4);
            g.lineTo(cx + b * 20 + 6, cy - 30 - Math.abs(b) * 4);
            g.quadraticCurveTo(cx + b * 14 + 6, cy - 6, cx + 6, cy + 28);
            g.closePath(); g.fill();
          }
        });
      } else if (stage.ambientType === "kelp") {
        g.fillStyle = "rgba(3, 28, 30, 0.62)";
        g.beginPath(); g.moveTo(0, bh); g.lineTo(0, 312); g.quadraticCurveTo(210, 275, 420, 315); g.quadraticCurveTo(560, 280, bw, 305); g.lineTo(bw, bh); g.closePath(); g.fill();
        g.fillStyle = "rgba(18, 92, 72, 0.35)";
        for (let i = 0; i < 12; i++) {
          const kx = 24 + i * 54;
          g.beginPath(); g.moveTo(kx, bh);
          g.bezierCurveTo(kx - 14, 240, kx + 18, 150, kx - 4, 70 + (i % 3) * 30);
          g.bezierCurveTo(kx + 24, 150, kx - 6, 240, kx + 9, bh);
          g.closePath(); g.fill();
        }
      } else if (stage.ambientType === "wreck") {
        g.fillStyle = "rgba(6, 20, 34, 0.72)";
        g.save(); g.translate(390, 282); g.rotate(-0.14);
        g.fillRect(-130, -28, 255, 68);
        g.beginPath(); g.moveTo(125, -28); g.lineTo(175, -10); g.lineTo(125, 40); g.closePath(); g.fill();
        g.fillRect(-35, -180, 12, 160); g.fillRect(-75, -135, 92, 7); g.fillRect(45, -140, 10, 118);
        g.restore();
        g.fillStyle = "rgba(4, 16, 28, 0.85)";
        g.beginPath(); g.moveTo(0, bh); g.lineTo(0, 310); g.quadraticCurveTo(220, 286, 420, 316); g.quadraticCurveTo(560, 290, bw, 314); g.lineTo(bw, bh); g.closePath(); g.fill();
      } else if (stage.ambientType === "volcano") {
        const vglow = g.createRadialGradient(320, bh, 20, 320, bh, 280);
        vglow.addColorStop(0, "rgba(255, 98, 28, 0.44)");
        vglow.addColorStop(0.55, "rgba(180, 42, 18, 0.16)");
        vglow.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = vglow; g.fillRect(0, 0, bw, bh);
        g.fillStyle = "rgba(16, 8, 12, 0.84)";
        [[70,240,46],[190,275,36],[460,232,54],[570,268,40]].forEach(([vx,vy,vw]) => {
          g.beginPath(); g.moveTo(vx - vw, bh); g.lineTo(vx - vw * 0.35, vy);
          g.lineTo(vx + vw * 0.35, vy + 4); g.lineTo(vx + vw, bh); g.closePath(); g.fill();
        });
      } else if (stage.ambientType === "abyss") {
        g.fillStyle = "rgba(12, 18, 52, 0.6)";
        [[110,170,30],[210,215,24],[470,185,28],[550,230,22]].forEach(([px,py,pw]) => {
          g.fillRect(px - pw / 2, py, pw, bh - py);
          g.fillRect(px - pw * 0.7, py - 8, pw * 1.4, 10);
        });
        const ag = g.createRadialGradient(320, 180, 15, 320, 180, 290);
        ag.addColorStop(0, "rgba(60, 225, 255, 0.12)");
        ag.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = ag; g.fillRect(0, 0, bw, bh);
      }

      const ground = g.createLinearGradient(0, bh - 48, 0, bh);
      ground.addColorStop(0, "rgba(0,0,0,0)"); ground.addColorStop(1, pal.ground);
      g.fillStyle = ground; g.fillRect(0, bh - 48, bw, 48);

      this.bgCache[stage.id] = c;
      return c;
    },

    drawStageBackground(ctx, W, H, stage, prevStage, transitionProg, time, quality, bgFishList, bubbles, feverActive) {
      const isUltra = quality === "ultra";
      const isLight = quality === "light" || isUltra;

      if (isUltra) {
        // 超軽量モード：単一グラデーション塗りつぶしのみ（背景キャッシュ拡大やクロスフェード省略）
        const ugrad = ctx.createLinearGradient(0, 0, 0, H);
        ugrad.addColorStop(0, stage.palette.top);
        ugrad.addColorStop(1, stage.palette.bottom);
        ctx.fillStyle = ugrad;
        ctx.fillRect(0, 0, W, H);
        if (feverActive) {
          ctx.fillStyle = "rgba(255, 210, 60, 0.14)";
          ctx.fillRect(0, 0, W, H);
        }
        for (let i = 0; i < Math.min(6, bubbles.length); i++) {
          const b = bubbles[i];
          ctx.fillStyle = "rgba(200,245,255,0.22)";
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.7, 0, TWO_PI); ctx.fill();
        }
        return;
      }

      const bgCur = this.getStageBg(stage);
      if (prevStage && transitionProg < 1) {
        ctx.drawImage(this.getStageBg(prevStage), 0, 0, W, H);
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, transitionProg));
        ctx.drawImage(bgCur, 0, 0, W, H); ctx.restore();
      } else {
        ctx.drawImage(bgCur, 0, 0, W, H);
      }

      if (feverActive) {
        const fg = ctx.createRadialGradient(W / 2, H * 0.35, 110, W / 2, H * 0.45, W * 0.65);
        fg.addColorStop(0, "rgba(255, 215, 65, 0.24)");
        fg.addColorStop(0.6, "rgba(255, 110, 40, 0.10)");
        fg.addColorStop(1, "rgba(255, 60, 180, 0.08)");
        ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
      }

      const shaftCount = isLight ? 2 : 6;
      ctx.save();
      for (let i = 0; i < shaftCount; i++) {
        const sx = 120 + i * (W / shaftCount) + Math.sin(time * 0.4 + i * 1.4) * 52;
        const sw = 120 + (i % 2) * 70;
        const grad = ctx.createLinearGradient(sx, 0, sx + 190, H * 0.85);
        grad.addColorStop(0, feverActive ? "rgba(255, 232, 110, 0.20)" : stage.palette.shaft);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sx - sw / 2, 0); ctx.lineTo(sx + sw / 2, 0);
        ctx.lineTo(sx + sw * 1.5 + 140, H * 0.9); ctx.lineTo(sx - sw * 0.2 + 120, H * 0.9);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      if (!isLight) {
        ctx.save();
        const isKelp = stage.ambientType === "kelp";
        const count = isKelp ? 11 : 5;
        for (let i = 0; i < count; i++) {
          const baseX = (W / (count + 0.5)) * (i + 0.7);
          const sway = Math.sin(time * 1.2 + i * 1.1) * 24;
          ctx.strokeStyle = isKelp ? "rgba(38, 165, 118, 0.24)" : hexToRgba(stage.palette.accent, 0.15);
          ctx.lineWidth = isKelp ? 12 : 8; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(baseX, H + 8);
          ctx.quadraticCurveTo(baseX + sway, H - 125, baseX - sway * 0.6, H - (isKelp ? 300 : 165)); ctx.stroke();
        }
        ctx.restore();

        if (bgFishList) {
          ctx.save();
          ctx.fillStyle = stage.ambientType === "abyss" ? "rgba(100, 175, 255, 0.11)" : "rgba(4, 24, 44, 0.20)";
          for (let i = 0; i < bgFishList.length; i++) {
            const bf = bgFishList[i];
            ctx.save(); ctx.translate(bf.x, bf.y);
            if (bf.vx < 0) ctx.scale(-1, 1);
            ctx.beginPath(); ctx.ellipse(0, 0, bf.sz, bf.sz * 0.44, 0, 0, TWO_PI); ctx.fill();
            ctx.beginPath(); ctx.moveTo(-bf.sz * 0.85, 0); ctx.lineTo(-bf.sz * 1.45, -bf.sz * 0.45); ctx.lineTo(-bf.sz * 1.45, bf.sz * 0.45); ctx.closePath(); ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
      }

      const bubSprite = this.caches.bubble;
      const bubLimit = isLight ? Math.min(18, bubbles.length) : bubbles.length;
      for (let i = 0; i < bubLimit; i++) {
        const b = bubbles[i];
        ctx.save(); ctx.globalAlpha = feverActive ? Math.min(0.8, b.alpha * 1.4) : b.alpha;
        if (feverActive && i % 2 === 0) {
          ctx.fillStyle = "#ffe666";
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.55, 0, TWO_PI); ctx.fill();
        } else if (stage.ambientType === "volcano" && i % 3 === 0) {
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

    drawFish(ctx, fish, quality, time) {
      const spec = fish.spec;
      const mode = spec.swimMode;
      const isUltra = quality === "ultra";
      const isLight = quality === "light" || isUltra;

      ctx.save();
      ctx.translate(fish.x, fish.y);

      // 連続ヒット時の擬似煽り波紋オーラ（激アツ感）
      if (!isUltra && spec.category === "boss" && fish.hits >= 2 && !fish.inThumb) {
        const hot = fish.hits >= 5;
        const p = (time * (hot ? 4.2 : 2.5)) % 1;
        ctx.save();
        ctx.strokeStyle = hot
          ? "rgba(255, 72, 92, " + ((1 - p) * 0.8).toFixed(2) + ")"
          : "rgba(255, 212, 72, " + ((1 - p) * 0.65).toFixed(2) + ")";
        ctx.lineWidth = hot ? 5 : 3;
        ctx.beginPath(); ctx.arc(0, 0, spec.radius * (0.9 + p * 0.45), 0, TWO_PI); ctx.stroke();
        ctx.restore();
      }

      if (!isUltra && !fish.inThumb) {
        ctx.save(); ctx.translate(8, 16); ctx.globalAlpha = 0.22; ctx.fillStyle = "#010812";
        ctx.beginPath(); ctx.ellipse(0, 0, spec.radius * 0.85, spec.radius * 0.4, 0, 0, TWO_PI); ctx.fill();
        ctx.restore();
      }

      if (!isUltra && spec.category === "boss" && !fish.inThumb) {
        const glow = (spec.id === "golden_whale" || spec.id === "coelacanth") ? this.caches.glowGold
          : (spec.id === "kraken" || spec.id === "giant_squid" || spec.id === "megalodon") ? this.caches.glowViolet
          : this.caches.glowCyan;
        const gs = spec.drawW * 1.15;
        ctx.save(); ctx.globalAlpha = 0.3 + Math.sin(time * 3 + fish.phase) * 0.08;
        ctx.drawImage(glow, -gs / 2, -gs / 2, gs, gs); ctx.restore();
      } else if (!isUltra && spec.category === "special" && !fish.inThumb) {
        const glow = (spec.id === "bomb_crab") ? this.caches.glowRed
          : (spec.id === "thunder_jelly" || spec.id === "laser_fish") ? this.caches.glowCyan
          : (spec.id === "fever_fish") ? this.caches.glowGold : this.caches.glowViolet;
        const gs = spec.drawW * 1.4;
        ctx.save(); ctx.globalAlpha = 0.38 + Math.sin(time * 5 + fish.phase) * 0.12;
        ctx.drawImage(glow, -gs / 2, -gs / 2, gs, gs); ctx.restore();
      }

      // 縦横無尽の向き追従（常に背びれが上を向く安全反転）
      const facingLeft = fish.vx < 0;
      const pitch = Math.max(-0.78, Math.min(0.78, Math.atan2(fish.vy, Math.max(1, Math.abs(fish.vx)))));
      if (!fish.inThumb) {
        if (mode === "body_wave" || mode === "turtle" || mode === "manta" || mode === "squid" || mode === "serpent" || mode === "lobster" || mode === "angler" || mode === "leviathan") {
          ctx.rotate(facingLeft ? -pitch : pitch);
          if (facingLeft) ctx.scale(-1, 1);
        } else if (mode === "seahorse") {
          if (facingLeft) ctx.scale(-1, 1);
          ctx.rotate(Math.sin(fish.phase * 0.7) * 0.12);
        }
      }

      // フグ系の被弾ぷっくり膨張
      if ((spec.id === "tiger_puffer" || spec.id === "porcupinefish") && fish.hits > 0 && !fish.inThumb) {
        const puff = Math.min(1.32, 1 + fish.hits * 0.12);
        ctx.scale(puff, puff);
      }

      if (!isUltra) {
        if (fish.frozen) ctx.filter = "hue-rotate(15deg) saturate(0.75) brightness(1.18)";
        else if (fish.hitFlash > 0) ctx.filter = "brightness(1.65)";
      }

      if (mode === "body_wave") {
        if (isUltra) {
          // 超軽量：スリット分割なしで1回のdrawImage＋軽い揺れのみ
          const entry = this.getBodySprite(spec);
          ctx.rotate(Math.sin(fish.phase * 1.4) * 0.08);
          ctx.drawImage(entry.canvas, -entry.drawW / 2, -entry.drawH / 2, entry.drawW, entry.drawH);
        } else {
          this._drawSlitBodyWave(ctx, spec, fish.phase, isLight, time, fish.inThumb);
        }
      } else if (mode === "seahorse") { this._drawSeahorse(ctx, spec, fish.phase); }
      else if (mode === "turtle") { this._drawTurtle(ctx, spec, fish.phase); }
      else if (mode === "manta") { this._drawManta(ctx, spec, fish.phase); }
      else if (mode === "octopus") { this._drawOctopus(ctx, spec, fish.phase); }
      else if (mode === "squid") { this._drawSquid(ctx, spec, fish.phase, spec.id === "giant_squid"); }
      else if (mode === "serpent") { this._drawSerpent(ctx, spec, fish.phase, spec.id === "oarfish"); }
      else if (mode === "kraken") { this._drawKraken(ctx, spec, fish.phase, time); }
      else if (mode === "crab") { this._drawBombCrab(ctx, spec, fish.phase, time); }
      else if (mode === "jelly") { this._drawThunderJelly(ctx, spec, fish.phase, time); }
      else if (mode === "starfish") { this._drawFreezeStar(ctx, spec, fish.phase, time); }
      else if (mode === "moon_jelly") { this._drawMoonJelly(ctx, spec, fish.phase); }
      else if (mode === "lobster") { this._drawLobster(ctx, spec, fish.phase); }
      else if (mode === "sunfish") { this._drawSunfish(ctx, spec, fish.phase); }
      else if (mode === "angler") { this._drawAnglerfish(ctx, spec, fish.phase, time); }
      else if (mode === "leviathan") { this._drawLeviathan(ctx, spec, fish.phase, time); }
      else if (mode === "blackhole") { this._drawBlackholeJelly(ctx, spec, fish.phase, time); }

      if (!isUltra) ctx.filter = "none";

      if (fish.hitFlash > 0 && !fish.inThumb) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.min(0.65, fish.hitFlash * 3.8);
        ctx.fillStyle = "#fff6cf";
        ctx.beginPath(); ctx.ellipse(0, 0, spec.radius * 0.9, spec.radius * 0.58, 0, 0, TWO_PI); ctx.fill();
        ctx.restore();
      }

      if (fish.frozen && !fish.inThumb) {
        ctx.strokeStyle = "rgba(180, 248, 255, 0.85)";
        ctx.fillStyle = "rgba(140, 235, 255, 0.16)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-spec.radius * 0.9, -spec.radius * 0.72, spec.radius * 1.8, spec.radius * 1.44, 10);
        ctx.fill(); ctx.stroke();
      }

      ctx.restore();
    },

    // ハイブリッド描画：スリット波打ちボディ ＋ 独立パタパタ胸びれ ＋ 揺らめく水中コースティクス
    _drawSlitBodyWave(ctx, spec, phase, isLight, time, inThumb) {
      const entry = this.getBodySprite(spec);
      const src = entry.canvas;
      const dw = entry.drawW, dh = entry.drawH;
      const sw = src.width, sh = src.height;
      const slits = isLight ? 6 : (spec.category === "boss" ? 16 : 11);
      const amp = spec.category === "boss" ? 8.2 : 4.5;
      const freq = 3.8;
      const srcSlice = sw / slits, dstSlice = dw / slits;

      for (let i = 0; i < slits; i++) {
        const u = 1 - (i + 0.5) / slits;
        const yOff = Math.sin(phase * 1.5 - u * freq) * amp * (0.12 + u * u * 0.88);
        ctx.drawImage(src, i * srcSlice, 0, srcSlice + 0.6, sh, -dw / 2 + i * dstSlice, -dh / 2 + yOff, dstSlice + 0.6, dh);
      }

      // 独立して羽ばたく半透明胸びれ
      if (!isLight && !inThumb && spec.id !== "flying_fish") {
        const finFlap = Math.sin(phase * 2.2) * 0.34;
        ctx.save();
        ctx.translate(dw * 0.08, dh * 0.08);
        ctx.rotate(-0.35 + finFlap);
        const fg = ctx.createLinearGradient(0, 0, -dw * 0.16, dh * 0.12);
        fg.addColorStop(0, "rgba(255,255,255,0.42)");
        fg.addColorStop(1, "rgba(200,240,255,0.05)");
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(-dw * 0.08, 0, dw * 0.1, dh * 0.085, 0.25, 0, TWO_PI); ctx.fill();
        ctx.restore();

        // 背中に揺らめく水中コースティクス光の網目
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.12 + Math.sin(time * 2.8 + phase) * 0.05;
        ctx.strokeStyle = "#b8f6ff";
        ctx.lineWidth = 1.6;
        const gx = Math.sin(time * 1.9 + phase) * dw * 0.08;
        ctx.beginPath();
        ctx.moveTo(-dw * 0.18 + gx, -dh * 0.16);
        ctx.quadraticCurveTo(gx, -dh * 0.26, dw * 0.16 + gx, -dh * 0.14);
        ctx.stroke();
        ctx.restore();
      }
    },

    _drawSeahorse(ctx, spec, phase) {
      const ff = Math.sin(phase * 6) * 4;
      ctx.fillStyle = "rgba(255, 224, 130, 0.62)";
      ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(-16 + ff * 0.5, -12 + ff * 0.2); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fill();
      const g = ctx.createLinearGradient(0, -36, 0, 38);
      g.addColorStop(0, "#ffbe3b"); g.addColorStop(0.5, "#e87e1c"); g.addColorStop(1, "#a64c0a");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(4, -30); ctx.quadraticCurveTo(18, -28, 18, -16);
      ctx.lineTo(26, -15); ctx.lineTo(26, -11); ctx.lineTo(14, -10);
      ctx.quadraticCurveTo(22, 4, 8, 18); ctx.quadraticCurveTo(2, 26, 10, 32);
      ctx.quadraticCurveTo(15, 36, 8, 38); ctx.quadraticCurveTo(-2, 38, -2, 28);
      ctx.quadraticCurveTo(-12, 14, -8, -4); ctx.quadraticCurveTo(-14, -22, 4, -30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,240,180,0.45)"; ctx.lineWidth = 1.2;
      for (let y = -4; y <= 14; y += 5) { ctx.beginPath(); ctx.moveTo(-7, y); ctx.lineTo(11, y - 1); ctx.stroke(); }
      drawRealisticEye(ctx, 8, -20, 3.6, "#ffea78", 0.55);
    },

    _drawTurtle(ctx, spec, phase) {
      const flap = Math.sin(phase * 1.1) * 0.44;
      ctx.save(); ctx.translate(10, -20); ctx.rotate(-0.35 + flap);
      ctx.fillStyle = "#527a54"; ctx.beginPath(); ctx.ellipse(-10, -14, 24, 9, -0.5, 0, TWO_PI); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(10, 20); ctx.rotate(0.35 - flap);
      ctx.fillStyle = "#5e8c5d"; ctx.beginPath(); ctx.ellipse(-10, 14, 24, 9, 0.5, 0, TWO_PI); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#628f5f"; ctx.beginPath(); ctx.ellipse(42, 0, 16, 10, 0, 0, TWO_PI); ctx.fill();
      const sg = ctx.createRadialGradient(-4, -8, 6, 0, 0, 38);
      sg.addColorStop(0, "#7ea352"); sg.addColorStop(0.55, "#426b38"); sg.addColorStop(1, "#1e3a1f");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(-4, 0, 36, 26, 0, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "rgba(218, 232, 168, 0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
      [[-12,0,10],[6,0,10],[-3,-12,8],[-3,12,8]].forEach(([hx,hy,hr]) => {
        ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TWO_PI; if (k === 0) ctx.moveTo(hx + Math.cos(a) * hr, hy + Math.sin(a) * hr); else ctx.lineTo(hx + Math.cos(a) * hr, hy + Math.sin(a) * hr); } ctx.closePath(); ctx.stroke();
      });
      drawRealisticEye(ctx, 48, -4, 3.2, "#a8db72", 0.55);
    },

    _drawManta(ctx, spec, phase) {
      const wave = Math.sin(phase * 1.4) * 14;
      ctx.strokeStyle = "#23344a"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-48, wave * 0.5, -72, -wave * 0.6); ctx.stroke();
      const g = ctx.createLinearGradient(0, -48, 0, 48);
      g.addColorStop(0, "#1c2c42"); g.addColorStop(0.5, "#3a5678"); g.addColorStop(1, "#162436");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(38, 0);
      ctx.quadraticCurveTo(18, -28 + wave * 0.3, -12, -48 + wave * 0.45);
      ctx.quadraticCurveTo(-24, -18, -28, 0);
      ctx.quadraticCurveTo(-24, 18, -12, 48 - wave * 0.45);
      ctx.quadraticCurveTo(18, 28 - wave * 0.3, 38, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(170,220,255,0.38)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = "rgba(210, 238, 255, 0.38)";
      [[-4,-12],[6,-6],[-8,10],[4,16],[-12,-2]].forEach(([dx,dy]) => { ctx.beginPath(); ctx.arc(dx, dy, 3.2, 0, TWO_PI); ctx.fill(); });
      ctx.fillStyle = "#24374f"; ctx.beginPath(); ctx.ellipse(42, -9, 10, 3.5, 0.3, 0, TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.ellipse(42, 9, 10, 3.5, -0.3, 0, TWO_PI); ctx.fill();
      drawRealisticEye(ctx, 32, -8, 2.9, "#a5e0ff", 0.55); drawRealisticEye(ctx, 32, 8, 2.9, "#a5e0ff", 0.55);
    },

    _drawOctopus(ctx, spec, phase) {
      for (let i = 0; i < 6; i++) {
        const side = i - 2.5, sway = Math.sin(phase * 1.8 + i * 0.85) * 10;
        ctx.strokeStyle = i % 2 === 0 ? "#c44528" : "#db5d38";
        ctx.lineWidth = 8.5 - Math.abs(side) * 0.8; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-6, side * 5);
        ctx.bezierCurveTo(-24, side * 11 + sway * 0.5, -36, side * 13 - sway, -54, side * 9 + sway); ctx.stroke();
        ctx.fillStyle = "rgba(255,224,200,0.72)";
        for (let d = 1; d <= 3; d++) { ctx.beginPath(); ctx.arc(-6 - d * 12, side * (6 + d * 1.4) + sway * 0.25 * (d - 1), 1.8, 0, TWO_PI); ctx.fill(); }
      }
      const hg = ctx.createRadialGradient(18, -8, 4, 14, 0, 28);
      hg.addColorStop(0, "#ff9e78"); hg.addColorStop(0.55, "#d8502e"); hg.addColorStop(1, "#8c2410");
      ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(16, 0, 28, 22, 0.1, 0, TWO_PI); ctx.fill();
      drawRealisticEye(ctx, 4, -8, 4.4, "#ffe28a", 0.52); drawRealisticEye(ctx, 4, 8, 4.4, "#ffe28a", 0.52);
    },

    _drawMoonJelly(ctx, spec, phase) {
      for (let i = 0; i < 5; i++) {
        const x0 = (i - 2) * 10, w = Math.sin(phase * 2.0 + i * 0.9) * 8;
        ctx.strokeStyle = "rgba(210, 238, 255, 0.45)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0, 2); ctx.bezierCurveTo(x0 + w, 24, x0 - w, 38, x0 + w * 0.6, 52); ctx.stroke();
      }
      const bell = 1 + Math.sin(phase * 2) * 0.08;
      ctx.save(); ctx.scale(bell, 1 / bell);
      const jg = ctx.createRadialGradient(0, -18, 4, 0, -4, 38);
      jg.addColorStop(0, "rgba(235, 248, 255, 0.72)");
      jg.addColorStop(0.6, "rgba(175, 215, 255, 0.35)");
      jg.addColorStop(1, "rgba(215, 195, 255, 0.25)");
      ctx.fillStyle = jg;
      ctx.beginPath(); ctx.arc(0, -2, 34, Math.PI, 0, false); ctx.quadraticCurveTo(18, 8, 0, 2); ctx.quadraticCurveTo(-18, 8, -34, -2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(225, 242, 255, 0.68)"; ctx.lineWidth = 1.5; ctx.stroke();
      // 4つの馬蹄形クローバー模様
      ctx.strokeStyle = "rgba(255, 198, 242, 0.78)"; ctx.lineWidth = 2.6;
      [[-9,-12],[9,-12],[-7,-22],[7,-22]].forEach(([ox,oy]) => { ctx.beginPath(); ctx.arc(ox, oy, 5, 0.4, TWO_PI - 0.4); ctx.stroke(); });
      ctx.restore();
    },

    _drawLobster(ctx, spec, phase) {
      // 長い2本の触角
      const aw = Math.sin(phase * 2.2) * 8;
      ctx.strokeStyle = "#e85d3c"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(32, -8); ctx.quadraticCurveTo(56, -24 + aw, 68, -14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32, 8); ctx.quadraticCurveTo(56, 24 - aw, 68, 14); ctx.stroke();
      // 扇尾
      const tx = Math.sin(phase * 3.5) * 4;
      ctx.fillStyle = "#b8281c";
      ctx.beginPath(); ctx.ellipse(-52, tx, 14, 18, 0, 0, TWO_PI); ctx.fill();
      // 節のある装甲ボディ
      const segs = [[-36, 12], [-20, 14], [-4, 16], [14, 18]];
      segs.forEach(([sx, sr], i) => {
        const sg = ctx.createLinearGradient(sx, -sr, sx, sr);
        sg.addColorStop(0, "#ff784c"); sg.addColorStop(0.55, "#c42416"); sg.addColorStop(1, "#721008");
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(sx, 0, 16, sr, 0, 0, TWO_PI); ctx.fill();
        ctx.strokeStyle = "rgba(255, 224, 165, 0.45)"; ctx.lineWidth = 1.4; ctx.stroke();
      });
      drawRealisticEye(ctx, 28, -9, 3.6, "#16161c", 0.65);
      drawRealisticEye(ctx, 28, 9, 3.6, "#16161c", 0.65);
    },

    _drawSunfish(ctx, spec, phase) {
      const flap = Math.sin(phase * 1.4) * 0.25;
      // 上下の大きなパドルひれ
      ctx.save(); ctx.translate(-12, -32); ctx.rotate(flap);
      ctx.fillStyle = "#5c7a94"; ctx.beginPath(); ctx.ellipse(0, -18, 11, 26, 0.15, 0, TWO_PI); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(-12, 32); ctx.rotate(-flap);
      ctx.fillStyle = "#5c7a94"; ctx.beginPath(); ctx.ellipse(0, 18, 11, 26, -0.15, 0, TWO_PI); ctx.fill(); ctx.restore();
      const g = ctx.createLinearGradient(0, -40, 0, 40);
      g.addColorStop(0, "#4e6d87"); g.addColorStop(0.55, "#a6c4d8"); g.addColorStop(1, "#eef8ff");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, 0, 38, 40, 0, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "rgba(220,242,255,0.4)"; ctx.lineWidth = 1.6; ctx.stroke();
      // おちょぼ口
      ctx.strokeStyle = "#3c5266"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(39, 1); ctx.stroke();
      drawRealisticEye(ctx, 22, -8, 4.4, "#dceeff", 0.54);
    },

    _drawAnglerfish(ctx, spec, phase, time) {
      // 発光する提灯（イリシウム）
      const lureX = 48 + Math.sin(phase * 2) * 5;
      const lureY = -30 + Math.cos(phase * 2) * 4;
      ctx.strokeStyle = "#3f4c63"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(14, -22); ctx.quadraticCurveTo(38, -44, lureX, lureY); ctx.stroke();
      const pulse = 1 + Math.sin(time * 7) * 0.2;
      ctx.save();
      ctx.fillStyle = "#b8ffff"; ctx.shadowColor = "#42f5ff"; ctx.shadowBlur = 18 * pulse;
      ctx.beginPath(); ctx.arc(lureX, lureY, 7 * pulse, 0, TWO_PI); ctx.fill();
      ctx.restore();

      drawFinRays(ctx, -32, 0, [[-28, -10], [-56, -24], [-56, 24], [-28, 10]], "#222436", "rgba(70,82,115,0.4)", "rgba(180,210,255,0.3)", 5);
      const g = ctx.createRadialGradient(8, -12, 8, 0, 0, 42);
      g.addColorStop(0, "#4a4361"); g.addColorStop(0.65, "#242238"); g.addColorStop(1, "#0e0c18");
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 2, 38, 30, 0, 0, TWO_PI); ctx.fill();
      // 針状の牙
      ctx.fillStyle = "#f2fcff";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(18 + i * 4, 14); ctx.lineTo(20 + i * 4, 2); ctx.lineTo(22 + i * 4, 14); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(20 + i * 4, 18); ctx.lineTo(22 + i * 4, 10); ctx.lineTo(24 + i * 4, 18); ctx.closePath(); ctx.fill();
      }
      drawRealisticEye(ctx, 18, -10, 4.6, "#ffe46b", 0.45, "#ffd042");
    },

    _drawSquid(ctx, spec, phase, isGiant) {
      const s = isGiant ? 2.0 : 1.0, sway = Math.sin(phase * 2.0) * 6 * s;
      const tentCount = isGiant ? 8 : 6;
      for (let i = 0; i < tentCount; i++) {
        const y0 = ((i / (tentCount - 1)) - 0.5) * 18 * s;
        const wv = Math.sin(phase * 2.4 + i * 0.9) * 8 * s;
        const len = (i === 0 || i === tentCount - 1) ? 48 * s : 32 * s;
        ctx.strokeStyle = isGiant ? "rgba(185,36,62,0.9)" : "rgba(170,228,245,0.72)";
        ctx.lineWidth = isGiant ? 4.2 : 2.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-12 * s, y0); ctx.quadraticCurveTo(-12 * s - len * 0.5, y0 + wv, -12 * s - len, y0 - wv * 0.7); ctx.stroke();
      }
      ctx.fillStyle = isGiant ? "rgba(215,65,92,0.72)" : "rgba(130,225,255,0.45)";
      ctx.beginPath(); ctx.moveTo(56 * s, 0); ctx.lineTo(26 * s, -22 * s + sway * 0.25); ctx.lineTo(8 * s, 0); ctx.lineTo(26 * s, 22 * s - sway * 0.25); ctx.closePath(); ctx.fill();
      const g = ctx.createLinearGradient(0, -16 * s, 0, 16 * s);
      if (isGiant) { g.addColorStop(0, "#8d1830"); g.addColorStop(0.5, "#e8647c"); g.addColorStop(1, "#ffced8"); }
      else { g.addColorStop(0, "rgba(120,210,245,0.75)"); g.addColorStop(0.5, "rgba(220,248,255,0.85)"); g.addColorStop(1, "rgba(180,232,255,0.65)"); }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(56 * s, 0); ctx.quadraticCurveTo(22 * s, -15 * s, -14 * s, -10 * s);
      ctx.lineTo(-14 * s, 10 * s); ctx.quadraticCurveTo(22 * s, 15 * s, 56 * s, 0); ctx.closePath(); ctx.fill();
      drawRealisticEye(ctx, -6 * s, -7 * s, 4.2 * s, isGiant ? "#52ffeb" : "#3a6280", 0.56, isGiant ? "#52ffeb" : null);
      drawRealisticEye(ctx, -6 * s, 7 * s, 4.2 * s, isGiant ? "#52ffeb" : "#3a6280", 0.56, isGiant ? "#52ffeb" : null);
    },

    _drawSerpent(ctx, spec, phase, isOarfish) {
      const segs = isOarfish ? 20 : 14, len = spec.drawW * 0.86, amp = isOarfish ? 15 : 12, thick = isOarfish ? 22 : 16;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) { const u = i / segs, x = len / 2 - u * len, y = Math.sin(phase * 2.2 - u * 5.2) * amp * (0.25 + u * 0.75) - thick * (1 - u * 0.55) * 0.9; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      for (let i = segs; i >= 0; i--) { const u = i / segs, x = len / 2 - u * len, y = Math.sin(phase * 2.2 - u * 5.2) * amp * (0.25 + u * 0.75); ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fillStyle = isOarfish ? "rgba(225,32,54,0.82)" : "rgba(110,128,52,0.72)"; ctx.fill();

      const ptsTop = [], ptsBot = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, x = len / 2 - u * len, yc = Math.sin(phase * 2.2 - u * 5.2) * amp * (0.25 + u * 0.75), half = Math.max(2, thick * (1 - u * 0.68) * 0.55);
        ptsTop.push([x, yc - half]); ptsBot.push([x, yc + half]);
      }
      ctx.beginPath(); ctx.moveTo(ptsTop[0][0], ptsTop[0][1]);
      for (let i = 1; i < ptsTop.length; i++) ctx.lineTo(ptsTop[i][0], ptsTop[i][1]);
      for (let i = ptsBot.length - 1; i >= 0; i--) ctx.lineTo(ptsBot[i][0], ptsBot[i][1]);
      ctx.closePath();
      const bg = ctx.createLinearGradient(0, -24, 0, 24);
      if (isOarfish) { bg.addColorStop(0, "#d8ecff"); bg.addColorStop(0.5, "#ffffff"); bg.addColorStop(1, "#82b6e6"); }
      else { bg.addColorStop(0, "#6e7a28"); bg.addColorStop(0.5, "#a6b542"); bg.addColorStop(1, "#4e5620"); }
      ctx.fillStyle = bg; ctx.fill();

      const hx = ptsTop[0][0], hy = (ptsTop[0][1] + ptsBot[0][1]) / 2;
      if (isOarfish) {
        ctx.strokeStyle = "#ff2e4c"; ctx.lineWidth = 4; ctx.lineCap = "round";
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(hx - 2, hy - 8); ctx.quadraticCurveTo(hx - 26, hy - 34 - k * 8, hx - 62 - k * 14, hy - 22 - k * 6); ctx.stroke(); }
        drawRealisticEye(ctx, hx - 10, hy - 2, 5.2, "#ffe08a", 0.55);
      } else {
        ctx.fillStyle = "#5c1b1b"; ctx.beginPath(); ctx.moveTo(hx + 2, hy + 2); ctx.lineTo(hx - 14, hy + 4); ctx.lineTo(hx + 4, hy + 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f4f8ff";
        for (let t = 0; t < 3; t++) { ctx.beginPath(); ctx.moveTo(hx - 2 - t * 4, hy + 3); ctx.lineTo(hx - 4 - t * 4, hy + 8); ctx.lineTo(hx - 6 - t * 4, hy + 3); ctx.closePath(); ctx.fill(); }
        drawRealisticEye(ctx, hx - 10, hy - 4, 4.2, "#ffea68", 0.5);
      }
    },

    _drawLeviathan(ctx, spec, phase, time) {
      // 神話級ラスボス：深海竜リヴァイアサン
      const segs = 22, len = spec.drawW * 0.9, amp = 22, thick = 42;
      // 発光の背びれエネルギー棘
      for (let i = 0; i < segs - 1; i++) {
        const u = i / segs, x = len / 2 - u * len, yc = Math.sin(phase * 2.2 - u * 5.6) * amp * (0.2 + u * 0.8);
        const spH = (26 + Math.sin(i * 1.4) * 8) * (1 - u * 0.55);
        ctx.strokeStyle = i % 2 === 0 ? "#4ef2ff" : "#ffe066";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, yc - 6); ctx.lineTo(x - 10, yc - spH); ctx.stroke();
      }
      const top = [], bot = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, x = len / 2 - u * len, yc = Math.sin(phase * 2.2 - u * 5.6) * amp * (0.2 + u * 0.8), half = Math.max(4, thick * (1 - u * 0.72) * 0.55);
        top.push([x, yc - half]); bot.push([x, yc + half]);
      }
      ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
      for (let i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
      for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
      ctx.closePath();
      const lg = ctx.createLinearGradient(0, -36, 0, 36);
      lg.addColorStop(0, "#0b3656"); lg.addColorStop(0.45, "#19a4c4"); lg.addColorStop(1, "#ffe88a");
      ctx.fillStyle = lg; ctx.fill();
      ctx.strokeStyle = "rgba(130, 252, 255, 0.7)"; ctx.lineWidth = 2; ctx.stroke();

      // 竜の頭部・黄金角・発光眼
      const hx = top[0][0], hy = (top[0][1] + bot[0][1]) / 2;
      ctx.save(); ctx.translate(hx, hy);
      ctx.fillStyle = "#0e5e7a";
      ctx.beginPath(); ctx.moveTo(28, 2); ctx.lineTo(8, -22); ctx.lineTo(-22, -16); ctx.lineTo(-22, 16); ctx.lineTo(14, 18); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#ffd95e"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-4, -18); ctx.quadraticCurveTo(-28, -44, -56, -34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -14); ctx.quadraticCurveTo(-22, -26, -42, -18); ctx.stroke();
      drawRealisticEye(ctx, 4, -5, 6.2, "#ffdf4d", 0.4, "#52f7ff");
      ctx.restore();
    },

    _drawKraken(ctx, spec, phase) {
      for (let i = 0; i < 8; i++) {
        const ang = (i - 3.5) * 0.24, w1 = Math.sin(phase * 1.9 + i * 0.78) * 18, w2 = Math.cos(phase * 1.5 + i * 1.05) * 24;
        ctx.strokeStyle = i % 2 === 0 ? "#6a1b54" : "#9c1f44";
        ctx.lineWidth = 14 - Math.abs(i - 3.5) * 1.2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(Math.sin(ang) * 32, 16);
        ctx.bezierCurveTo(Math.sin(ang) * 58 + w1, 52, Math.sin(ang) * 86 - w2, 74, Math.sin(ang) * 112 + w1 * 0.7, 88); ctx.stroke();
        ctx.fillStyle = "rgba(255,212,232,0.65)";
        for (let s = 1; s <= 4; s++) { ctx.beginPath(); ctx.arc(Math.sin(ang) * (32 + s * 18) + w1 * (s * 0.16), 16 + s * 17, 2.5, 0, TWO_PI); ctx.fill(); }
      }
      const mg = ctx.createLinearGradient(-40, -90, 40, 26);
      mg.addColorStop(0, "#3b0a3e"); mg.addColorStop(0.5, "#8e1c52"); mg.addColorStop(1, "#c42442");
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.moveTo(0, -92); ctx.quadraticCurveTo(58, -42, 46, 22); ctx.lineTo(-46, 22); ctx.quadraticCurveTo(-58, -42, 0, -92); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = "#ffd966"; ctx.stroke();
      ctx.fillStyle = "#ffd95e";
      ctx.beginPath(); ctx.moveTo(-30, -28); ctx.lineTo(-18, -50); ctx.lineTo(-6, -34); ctx.lineTo(0, -58);
      ctx.lineTo(6, -34); ctx.lineTo(18, -50); ctx.lineTo(30, -28); ctx.lineTo(24, -18); ctx.lineTo(-24, -18); ctx.closePath(); ctx.fill();
      drawRealisticEye(ctx, -20, 4, 8.5, "#ffdf52", 0.44, "#ff9900"); drawRealisticEye(ctx, 20, 4, 8.5, "#ffdf52", 0.44, "#ff9900");
    },

    _drawBombCrab(ctx, spec, phase, time) {
      const snap = Math.sin(phase * 3) * 0.14;
      ctx.strokeStyle = "#7a1414"; ctx.lineWidth = 6.5; ctx.lineCap = "round";
      [-1, 1].forEach((side) => {
        for (let i = 0; i < 3; i++) {
          const swing = Math.sin(phase * 3.5 + i * 1.1) * 5;
          ctx.beginPath(); ctx.moveTo(side * 28, -4 + i * 11); ctx.quadraticCurveTo(side * 50, -8 + i * 12 + swing, side * 56, 12 + i * 12); ctx.stroke();
        }
        ctx.save(); ctx.translate(side * 34, -18); ctx.rotate(side * (-0.35 + snap));
        ctx.fillStyle = "#a81d1d"; ctx.beginPath(); ctx.ellipse(side * 12, -8, 16, 11, side * 0.3, 0, TWO_PI); ctx.fill(); ctx.restore();
      });
      const cg = ctx.createRadialGradient(-6, -12, 6, 0, 0, 42);
      cg.addColorStop(0, "#d43124"); cg.addColorStop(0.65, "#7d1010"); cg.addColorStop(1, "#3d0606");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(0, 2, 38, 28, 0, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#ff9466"; ctx.lineWidth = 2; ctx.stroke();
      const pulse = 1 + Math.sin(time * 8) * 0.16;
      ctx.save(); ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ff3b22"; ctx.shadowColor = "#ff4e22"; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(0, 2, 13, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = "#fff29e"; ctx.beginPath(); ctx.arc(0, 2, 6, 0, TWO_PI); ctx.fill(); ctx.restore();
      drawRealisticEye(ctx, -12, -26, 4.2, "#ffef99", 0.52); drawRealisticEye(ctx, 12, -26, 4.2, "#ffef99", 0.52);
    },

    _drawThunderJelly(ctx, spec, phase, time) {
      for (let i = 0; i < 6; i++) {
        const x0 = (i - 2.5) * 11, w = Math.sin(phase * 2.5 + i * 0.9) * 11;
        ctx.strokeStyle = i % 2 === 0 ? "rgba(110,240,255,0.72)" : "rgba(215,252,255,0.65)"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(x0, 2); ctx.bezierCurveTo(x0 + w, 26, x0 - w, 44, x0 + w * 0.5, 58); ctx.stroke();
      }
      const bellP = 1 + Math.sin(phase * 2.2) * 0.06;
      ctx.save(); ctx.scale(bellP, 1 / bellP);
      const jg = ctx.createRadialGradient(0, -18, 4, 0, -4, 38);
      jg.addColorStop(0, "rgba(225,255,255,0.95)"); jg.addColorStop(0.5, "rgba(65,200,255,0.65)"); jg.addColorStop(1, "rgba(35,95,210,0.35)");
      ctx.fillStyle = jg; ctx.beginPath(); ctx.arc(0, -2, 34, Math.PI, 0, false); ctx.quadraticCurveTo(18, 8, 0, 2); ctx.quadraticCurveTo(-18, 8, -34, -2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#b8f9ff"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      ctx.strokeStyle = "#fff89a"; ctx.lineWidth = 2; ctx.shadowColor = "#57e8ff"; ctx.shadowBlur = 10;
      const seed = Math.floor(time * 16);
      for (let k = 0; k < 2; k++) {
        const ang = ((seed * 3.7 + k * 2.5) % TWO_PI);
        ctx.beginPath(); ctx.moveTo(Math.cos(ang) * 28, Math.sin(ang) * 18 - 8); ctx.lineTo(Math.cos(ang + 0.35) * 40, Math.sin(ang + 0.35) * 26 - 6); ctx.lineTo(Math.cos(ang + 0.65) * 32, Math.sin(ang + 0.65) * 20 - 2); ctx.stroke();
      }
      ctx.shadowBlur = 0;
    },

    _drawBlackholeJelly(ctx, spec, phase, time) {
      // 吸引渦リング
      ctx.save(); ctx.rotate(time * 3.2);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TWO_PI;
        ctx.strokeStyle = k % 2 === 0 ? "rgba(195,110,255,0.85)" : "rgba(85,220,255,0.75)";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 42, a, a + 1.0); ctx.stroke();
      }
      ctx.restore();
      // 漆黒の事象の地平面コア
      const vg = ctx.createRadialGradient(0, 0, 8, 0, 0, 34);
      vg.addColorStop(0, "#02000a"); vg.addColorStop(0.65, "#1a0536"); vg.addColorStop(1, "#a64dff");
      ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#f2c8ff"; ctx.lineWidth = 2.4; ctx.stroke();
    },

    _drawFreezeStar(ctx, spec, phase, time) {
      ctx.save(); ctx.rotate(phase * 0.45);
      const sg = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
      sg.addColorStop(0, "#ffffff"); sg.addColorStop(0.45, "#9cf3ff"); sg.addColorStop(1, "#2a8fd4");
      ctx.fillStyle = sg; ctx.strokeStyle = "#eafdff"; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TWO_PI - Math.PI / 2, r = i % 2 === 0 ? 40 : 18;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      for (let k = 0; k < 3; k++) { const ang = time * 1.4 + k * (TWO_PI / 3); ctx.fillStyle = "rgba(215,252,255,0.85)"; ctx.beginPath(); ctx.arc(Math.cos(ang) * 44, Math.sin(ang) * 44, 3, 0, TWO_PI); ctx.fill(); }
    },

    drawTurret(ctx, turret, bet, isPlayer) {
      ctx.save(); ctx.translate(turret.x, turret.y);
      ctx.beginPath(); ctx.arc(0, 0, isPlayer ? 48 : 30, 0, TWO_PI);
      const baseG = ctx.createRadialGradient(-8, -10, 4, 0, 0, isPlayer ? 48 : 30);
      if (isPlayer) { baseG.addColorStop(0, "#5078a0"); baseG.addColorStop(0.65, "#193556"); baseG.addColorStop(1, "#091729"); }
      else { baseG.addColorStop(0, "#3d556b"); baseG.addColorStop(1, "#122130"); }
      ctx.fillStyle = baseG; ctx.fill();
      const pCol = turret.color || "#ffd866";
      ctx.lineWidth = isPlayer ? 3.5 : 2; ctx.strokeStyle = isPlayer ? pCol : "rgba(130,185,215,0.48)"; ctx.stroke();
      if (isPlayer && turret.isSelfOnline) {
        ctx.save();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(0, 0, 58, 0, TWO_PI); ctx.stroke();
        ctx.restore();
      }

      ctx.rotate(turret.angle + Math.PI / 2);
      const rec = turret.recoil || 0;
      const tier = isPlayer ? (bet >= 50 ? 4 : bet >= 20 ? 3 : bet >= 5 ? 2 : 1) : 1;

      const drawBarrel = (ox, bw, bh, glow) => {
        const bg = ctx.createLinearGradient(ox - bw / 2, 0, ox + bw / 2, 0);
        bg.addColorStop(0, isPlayer ? "#9bb8d4" : "#627b91");
        bg.addColorStop(0.45, isPlayer ? "#eef6ff" : "#a8c2d6");
        bg.addColorStop(1, isPlayer ? "#2d4c6e" : "#2e465c");
        ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(ox - bw / 2, -bh + rec, bw, bh, 5); ctx.fill();
        ctx.fillStyle = glow ? "#6ef5ff" : (isPlayer ? "#ffca45" : "#6c98b5");
        ctx.fillRect(ox - bw / 2 - 1, -bh + rec + 2, bw + 2, 7);
      };

      if (tier === 1) drawBarrel(0, isPlayer ? 18 : 13, isPlayer ? 52 : 36, false);
      else if (tier === 2) { drawBarrel(-10, 13, 54, false); drawBarrel(10, 13, 54, false); }
      else if (tier === 3) { drawBarrel(-14, 11, 52, false); drawBarrel(0, 16, 62, true); drawBarrel(14, 11, 52, false); }
      else {
        drawBarrel(-19, 12, 56, true); drawBarrel(0, 22, 70, true); drawBarrel(19, 12, 56, true);
        ctx.fillStyle = "rgba(95,245,255,0.85)"; ctx.shadowColor = "#42e8ff"; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(0, -20 + rec, 8.5, 0, TWO_PI); ctx.fill(); ctx.shadowBlur = 0;
      }

      if (turret.flash > 0) {
        ctx.save(); ctx.globalAlpha = turret.flash; ctx.fillStyle = "#fff5b8";
        ctx.beginPath(); ctx.arc(0, -(tier >= 3 ? 68 : 54) + rec, isPlayer ? 18 : 9, 0, TWO_PI); ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, isPlayer ? 18 : 11, 0, TWO_PI);
      ctx.fillStyle = isPlayer ? (turret.color || "#ffcb42") : "#5e8aa8"; ctx.fill();
      ctx.strokeStyle = "#fff6cf"; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();

      if (turret.label) {
        ctx.save(); ctx.font = isPlayer ? "900 14px sans-serif" : "700 11px sans-serif";
        ctx.fillStyle = isPlayer ? (turret.color || "#fff") : "rgba(210,236,255,0.68)";
        ctx.textAlign = "center";
        const dispLabel = turret.displayName || turret.label;
        ctx.fillText(dispLabel, turret.x, turret.y + (turret.y < 120 ? 68 : -58));
        ctx.restore();
      }
    },

    drawBullet(ctx, b) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
      if (b.owner === "player") {
        const tier = b.bet >= 50 ? 4 : b.bet >= 20 ? 3 : b.bet >= 5 ? 2 : 1;
        const r = 6 + tier * 2.2;
        const col = b.color || (tier >= 4 ? "#ff9ef5" : tier === 3 ? "#ffe05c" : "#70f2ff");
        ctx.fillStyle = hexToRgba(col, 0.34);
        ctx.beginPath(); ctx.ellipse(-12, 0, 18 + tier * 2, r * 0.85, 0, 0, TWO_PI); ctx.fill();
        const bg = ctx.createRadialGradient(2, 0, 1, 0, 0, r);
        bg.addColorStop(0, "#ffffff");
        bg.addColorStop(0.5, col);
        bg.addColorStop(1, tier >= 4 ? "#6c24b5" : "#0f4e8c");
        ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.32, r * 0.92, 0, 0, TWO_PI); ctx.fill();
      } else {
        ctx.globalAlpha = 0.56; ctx.fillStyle = "#8ec8e8";
        ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.5, 0, 0, TWO_PI); ctx.fill();
      }
      ctx.restore();
    },

    // 大型網の実サイズと一致する豪華メッシュ描画
    drawNet(ctx, net) {
      const sprite = net.owner !== "player" ? this.caches.netCyan
        : (net.netKey && this.caches[net.netKey]) ? this.caches[net.netKey]
        : net.bet >= 50 ? this.caches.netRainbow
        : net.bet >= 10 ? this.caches.netGold : this.caches.netCyan;
      const prog = Math.min(1, net.age / net.life);
      const pop = prog < 0.22 ? 0.35 + (prog / 0.22) * 0.72 : 1.0 + (prog - 0.22) * 0.08;
      const drawD = net.radius * 2 * pop;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - Math.pow(prog, 1.8)) * (net.owner === "player" ? 0.92 : 0.4);
      ctx.translate(net.x, net.y);
      ctx.drawImage(sprite, -drawD / 2, -drawD / 2, drawD, drawD);
      ctx.restore();
    },

    // 6段階レーザービーム（反射・螺旋・虹Ω OVERDRIVE）
    drawLaserBeam(ctx, beam, time, quality) {
      const t = beam.tierObj;
      const remain = Math.max(0, 1 - beam.age / beam.duration);
      const fade = beam.age < 0.1 ? beam.age / 0.1 : Math.min(1, remain * 4);
      const segs = beam.segments;
      const wBase = t.width * (0.85 + Math.sin(time * 42) * 0.15) * (beam.chargePhase ? 0.25 : 1);

      ctx.save();
      ctx.lineCap = "round";

      // 溜めフェーズ（Ω OVERDRIVE 開始前）
      if (beam.chargePhase) {
        const p = beam.chargeAge / beam.chargeDur;
        ctx.fillStyle = "rgba(0, 0, 10, " + (0.55 * p).toFixed(2) + ")";
        ctx.fillRect(0, 0, FH.LOGICAL_WIDTH, FH.LOGICAL_HEIGHT);
        ctx.save(); ctx.translate(beam.ox, beam.oy);
        const gr = ctx.createRadialGradient(0, 0, 8, 0, 0, 90 + p * 180);
        gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.35, "rgba(255,220,90,0.85)");
        gr.addColorStop(0.7, "rgba(255,70,210,0.45)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 90 + p * 180, 0, TWO_PI); ctx.fill();
        ctx.restore();
        ctx.textAlign = "center"; ctx.font = "900 42px sans-serif";
        ctx.fillStyle = "#fff59e"; if (quality !== "ultra") { ctx.shadowColor = "#ff4de0"; ctx.shadowBlur = 22; }
        ctx.fillText("Ω OVERDRIVE 10,000%!", FH.LOGICAL_WIDTH / 2, FH.LOGICAL_HEIGHT / 2 - 40);
        ctx.restore();
        return;
      }

      if (t.tier === 6) {
        ctx.fillStyle = "rgba(10, 0, 24, " + (0.36 * fade).toFixed(2) + ")";
        ctx.fillRect(0, 0, FH.LOGICAL_WIDTH, FH.LOGICAL_HEIGHT);
      }

      segs.forEach((sg) => {
        // 外側オーラ
        if (t.tier >= 5) {
          const rg = ctx.createLinearGradient(sg.x1, sg.y1, sg.x2, sg.y2);
          rg.addColorStop(0, "hsla(" + ((time * 320) % 360) + ", 100%, 60%, " + (0.58 * fade).toFixed(2) + ")");
          rg.addColorStop(0.5, "hsla(" + ((time * 320 + 120) % 360) + ", 100%, 62%, " + (0.58 * fade).toFixed(2) + ")");
          rg.addColorStop(1, "hsla(" + ((time * 320 + 240) % 360) + ", 100%, 64%, " + (0.58 * fade).toFixed(2) + ")");
          ctx.strokeStyle = rg;
        } else {
          const col = t.tier === 1 ? "rgba(65,235,255," : t.tier === 2 ? "rgba(165,92,255," : t.tier === 3 ? "rgba(255,204,48," : "rgba(255,58,82,";
          ctx.strokeStyle = col + (0.52 * fade).toFixed(2) + ")";
        }
        ctx.lineWidth = wBase * 1.3;
        ctx.beginPath(); ctx.moveTo(sg.x1, sg.y1); ctx.lineTo(sg.x2, sg.y2); ctx.stroke();

        // 中間カラー
        ctx.strokeStyle = t.tier === 3 ? "rgba(255,235,120," + (0.85 * fade).toFixed(2) + ")"
          : t.tier === 4 ? "rgba(255,150,90," + (0.88 * fade).toFixed(2) + ")"
          : "rgba(165,250,255," + (0.82 * fade).toFixed(2) + ")";
        ctx.lineWidth = wBase * 0.72;
        ctx.beginPath(); ctx.moveTo(sg.x1, sg.y1); ctx.lineTo(sg.x2, sg.y2); ctx.stroke();

        // 白灼コア
        ctx.strokeStyle = "rgba(255,255,255," + (0.96 * fade).toFixed(2) + ")";
        ctx.lineWidth = wBase * 0.34;
        ctx.beginPath(); ctx.moveTo(sg.x1, sg.y1); ctx.lineTo(sg.x2, sg.y2); ctx.stroke();

        // Tier 2+: 螺旋エネルギー波
        if (t.tier >= 2) {
          const dx = sg.x2 - sg.x1, dy = sg.y2 - sg.y1, len = Math.hypot(dx, dy);
          if (len > 10) {
            const nx = -dy / len, ny = dx / len;
            ctx.strokeStyle = t.tier >= 5 ? "#fff69e" : t.tier === 4 ? "#ffdf78" : "#d09bff";
            ctx.lineWidth = 4 + t.tier;
            ctx.beginPath();
            const steps = 28;
            for (let s = 0; s <= steps; s++) {
              const u = s / steps;
              const off = Math.sin(u * 18 - time * 26) * (wBase * 0.56);
              const px = sg.x1 + dx * u + nx * off, py = sg.y1 + dy * u + ny * off;
              if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        }
      });

      // 砲口発光
      ctx.fillStyle = "rgba(255,255,255," + (0.9 * fade).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(beam.ox, beam.oy, wBase * 0.52, 0, TWO_PI); ctx.fill();
      ctx.restore();
    },

    drawCoin(ctx, coin) {
      const frames = this.caches.coinFrames;
      const img = frames[Math.floor(coin.spin) % frames.length];
      const sz = coin.size || 24;
      ctx.drawImage(img, coin.x - sz / 2, coin.y - sz / 2, sz, sz);
    }
  };
})(window);
