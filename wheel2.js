/* ギョ〜転！ガッポリすし Web — 全36種手描き風寿司スプライト＆動的18ポケット物理抽選盤 */
(function (global) {
  "use strict";
  const GS = (global.GS = global.GS || {});
  const TWO_PI = Math.PI * 2;

  if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      const r = Array.isArray(radii) ? (radii[0] || 0) : Math.min(radii || 0, Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + r, y); this.lineTo(x + w - r, y); this.quadraticCurveTo(x + w, y, x + w, y + r);
      this.lineTo(x + w, y + h - r); this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      this.lineTo(x + r, y + h); this.quadraticCurveTo(x, y + h, x, y + h - r);
      this.lineTo(x, y + r); this.quadraticCurveTo(x, y, x + r, y); this.closePath();
      return this;
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
  }

  function normAngle(a) { return ((a % TWO_PI) + TWO_PI) % TWO_PI; }

  // =========================================================================
  // Part 1: 全36種＋特殊5種 プロシージャルお寿司アートキャッシュ（GS.SushiArt）
  // =========================================================================
  function drawShari(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.65, "#f3efe4"); g.addColorStop(1, "#d9d0be");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, TWO_PI); ctx.fill();
    ctx.strokeStyle = "rgba(120,100,80,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
  }

  function paintNetaSprite(ctx, spec) {
    const st = spec.style;
    const col = spec.color, acc = spec.accent, str = spec.stripe;

    if (st === "nigiri") {
      drawShari(ctx, 0, 13, 54, 23);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-36, 6); ctx.quadraticCurveTo(-32, -18, 0, -18);
      ctx.quadraticCurveTo(34, -18, 36, 8); ctx.quadraticCurveTo(18, 16, 0, 14);
      ctx.quadraticCurveTo(-20, 16, -36, 6); ctx.closePath();
      const g = ctx.createLinearGradient(0, -19, 0, 15);
      g.addColorStop(0, col); g.addColorStop(0.6, acc); g.addColorStop(1, col);
      ctx.fillStyle = g; ctx.fill();
      ctx.clip();

      if (str === "marbled" || str === "salmon") {
        ctx.strokeStyle = str === "marbled" ? "rgba(255,255,255,0.78)" : "rgba(255,244,230,0.72)";
        ctx.lineWidth = str === "marbled" ? 3.2 : 2.5;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath(); ctx.moveTo(i * 10 - 8, -20); ctx.quadraticCurveTo(i * 10 + 4, -2, i * 10 - 2, 18); ctx.stroke();
        }
      } else if (str === "hikari" || str === "ginger" || str === "saba" || str === "dots") {
        // 光り物（銀皮の艶ライン＋飾り包丁／生姜／こはだ斑点）
        ctx.fillStyle = "rgba(255,255,255,0.52)";
        ctx.fillRect(-38, -12, 76, 8);
        if (str === "saba") {
          ctx.strokeStyle = "rgba(32, 54, 88, 0.55)"; ctx.lineWidth = 2.4;
          for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 9 - 4, -18); ctx.lineTo(i * 9 + 4, -4); ctx.stroke(); }
        } else if (str === "dots") {
          ctx.fillStyle = "rgba(28, 42, 60, 0.65)";
          for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 8, -8 + (i & 1) * 4, 2, 0, TWO_PI); ctx.fill(); }
        }
        if (str === "ginger" || str === "hikari") {
          ctx.fillStyle = "#e8c47a"; ctx.beginPath(); ctx.arc(0, -10, 6.5, 0, TWO_PI); ctx.fill();
          ctx.fillStyle = "#3ca842"; ctx.beginPath(); ctx.arc(4, -11, 3.8, 0, TWO_PI); ctx.fill();
        }
      } else if (str === "tataki") {
        // かつおタタキ（焦げ縁＋ねぎ＋生姜）
        ctx.strokeStyle = "#32140c"; ctx.lineWidth = 6; ctx.stroke();
        ctx.fillStyle = "#3cb043"; ctx.beginPath(); ctx.ellipse(0, -8, 12, 4.5, 0, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#ffd685"; ctx.beginPath(); ctx.arc(-4, -9, 4, 0, TWO_PI); ctx.fill();
      } else if (str === "tsume" || str === "unagi") {
        ctx.fillStyle = "rgba(255, 224, 155, 0.34)";
        ctx.beginPath(); ctx.ellipse(-4, -7, 22, 5, -0.1, 0, TWO_PI); ctx.fill();
        if (str === "unagi") {
          // 焦げ目＋海苔帯
          ctx.fillStyle = "rgba(28, 10, 4, 0.5)";
          for (let i = -2; i <= 2; i++) ctx.fillRect(i * 11 - 2, -18, 3, 34);
        }
        ctx.fillStyle = "#fff2c2";
        for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(k * 8, -2 + (k & 1) * 4, 1.5, 0, TWO_PI); ctx.fill(); }
      } else if (str === "ika" || str === "rib") {
        ctx.strokeStyle = "rgba(155, 190, 220, 0.55)"; ctx.lineWidth = 1.6;
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 10 - 6, -18); ctx.lineTo(i * 10 + 7, 16); ctx.stroke(); }
        if (str === "ika") { ctx.fillStyle = "#3ba84b"; ctx.beginPath(); ctx.ellipse(0, -1, 10, 4.5, -0.2, 0, TWO_PI); ctx.fill(); }
      } else if (str === "ponzu") {
        // ふぐ（透け白身＋もみじおろし＋ねぎ）
        ctx.fillStyle = "#ff4e28"; ctx.beginPath(); ctx.arc(0, -6, 6, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#3eb54a"; ctx.beginPath(); ctx.arc(7, -5, 3.8, 0, TWO_PI); ctx.fill();
      } else if (str === "skin" || str === "silver") {
        ctx.fillStyle = str === "skin" ? "rgba(230, 88, 102, 0.42)" : "rgba(215, 70, 88, 0.35)";
        ctx.beginPath(); ctx.ellipse(0, 6, 28, 7, 0, 0, TWO_PI); ctx.fill();
      } else if (str === "gloss") {
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.beginPath(); ctx.ellipse(-6, -8, 18, 4.5, -0.1, 0, TWO_PI); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(40,18,12,0.45)"; ctx.lineWidth = 1.6; ctx.stroke();

      if (str === "unagi") {
        ctx.fillStyle = "#18241c"; ctx.fillRect(-7, -17, 14, 38);
      }
    } else if (st === "ebi") {
      drawShari(ctx, -4, 13, 50, 22);
      ctx.fillStyle = "#e63b1e";
      ctx.beginPath(); ctx.moveTo(26, 2); ctx.lineTo(42, -10); ctx.lineTo(38, 4); ctx.lineTo(43, 14); ctx.closePath(); ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-36, 7); ctx.quadraticCurveTo(-28, -18, 2, -15);
      ctx.quadraticCurveTo(26, -12, 32, 4); ctx.quadraticCurveTo(10, 15, -36, 7); ctx.closePath();
      ctx.fillStyle = "#fff7f0"; ctx.fill(); ctx.clip();
      ctx.fillStyle = col;
      [-26, -12, 2, 16].forEach((bx) => {
        ctx.beginPath(); ctx.moveTo(bx, -20); ctx.lineTo(bx + 8, -20); ctx.lineTo(bx + 3, 18); ctx.lineTo(bx - 5, 18); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
      ctx.strokeStyle = "rgba(120,40,15,0.45)"; ctx.lineWidth = 1.6; ctx.stroke();
    } else if (st === "kani") {
      drawShari(ctx, 0, 14, 52, 22);
      ctx.save();
      ctx.beginPath(); ctx.roundRect(-36, -15, 72, 24, 11);
      const kg = ctx.createLinearGradient(0, -15, 0, 10);
      kg.addColorStop(0, "#ff4828"); kg.addColorStop(0.55, "#ff9070"); kg.addColorStop(1, "#fff4ee");
      ctx.fillStyle = kg; ctx.fill();
      ctx.strokeStyle = "#a82410"; ctx.lineWidth = 1.5; ctx.stroke();
      // 蟹の繊維スジ
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.5;
      for (let y = -10; y <= 4; y += 5) { ctx.beginPath(); ctx.moveTo(-26, y); ctx.lineTo(26, y); ctx.stroke(); }
      ctx.restore();
    } else if (st === "tako") {
      drawShari(ctx, 0, 13, 52, 22);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-36, 6); ctx.quadraticCurveTo(-24, -18, 0, -16);
      ctx.quadraticCurveTo(28, -18, 36, 8); ctx.quadraticCurveTo(0, 16, -36, 6); ctx.closePath();
      ctx.fillStyle = "#fff4f2"; ctx.fill();
      ctx.strokeStyle = "#b82436"; ctx.lineWidth = 4; ctx.stroke();
      // 吸盤模様
      ctx.fillStyle = "#c93242";
      [[-20,4],[-8,8],[6,8],[18,4]].forEach(([sx, sy]) => {
        ctx.beginPath(); ctx.arc(sx, sy, 4.2, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#fff2ee"; ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#c93242";
      });
      ctx.restore();
    } else if (st === "shell" || st === "hotate") {
      drawShari(ctx, 0, 14, 52, 22);
      if (st === "hotate") {
        ctx.fillStyle = "#fffaf0"; ctx.beginPath(); ctx.ellipse(-6, -4, 24, 15, -0.1, 0, TWO_PI); ctx.fill();
        ctx.strokeStyle = "#d9c8a8"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = "#f2e6cc"; ctx.beginPath(); ctx.ellipse(12, -2, 20, 13, 0.2, 0, TWO_PI); ctx.fill();
        ctx.stroke();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-36, 6); ctx.quadraticCurveTo(-18, -20, 8, -14);
        ctx.lineTo(36, 2); ctx.quadraticCurveTo(10, 16, -36, 6); ctx.closePath();
        const sg = ctx.createLinearGradient(-34, 0, 34, 0);
        sg.addColorStop(0, acc); sg.addColorStop(0.55, col); sg.addColorStop(1, col);
        ctx.fillStyle = sg; ctx.fill();
        ctx.strokeStyle = "rgba(80,20,12,0.5)"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      }
    } else if (st === "steak") {
      drawShari(ctx, 0, 14, 52, 22);
      ctx.fillStyle = "#5c2016";
      ctx.beginPath(); ctx.roundRect(-35, -16, 70, 26, 8); ctx.fill();
      ctx.strokeStyle = "#2b0c06"; ctx.lineWidth = 2; ctx.stroke();
      // 焼き網目＆バター一片
      ctx.strokeStyle = "rgba(24, 8, 4, 0.72)"; ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 12 - 6, -15); ctx.lineTo(i * 12 + 6, 9); ctx.stroke(); }
      ctx.fillStyle = "#ffe878"; ctx.fillRect(-7, -10, 14, 10);
      ctx.fillStyle = "#48b848"; ctx.beginPath(); ctx.arc(14, -6, 3.5, 0, TWO_PI); ctx.fill();
    } else if (st === "tamago") {
      drawShari(ctx, 0, 14, 52, 20);
      const tg = ctx.createLinearGradient(0, -16, 0, 12);
      tg.addColorStop(0, acc); tg.addColorStop(0.5, col); tg.addColorStop(1, "#c48400");
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.roundRect(-33, -15, 66, 26, 7); ctx.fill();
      ctx.strokeStyle = "#9c6200"; ctx.lineWidth = 1.6; ctx.stroke();
      if (str === "roe") {
        // かずのこのプチプチ粒子
        ctx.fillStyle = "rgba(255,250,200,0.5)";
        for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(-26 + (i * 11) % 52, -10 + ((i * 7) % 16), 1.7, 0, TWO_PI); ctx.fill(); }
      }
      ctx.fillStyle = "#18241c"; ctx.fillRect(-10, -16, 20, 40);
    } else if (st === "gunkan") {
      ctx.fillStyle = "#16241b";
      ctx.beginPath(); ctx.roundRect(-30, -6, 60, 32, 9); ctx.fill();
      ctx.strokeStyle = "#0b140f"; ctx.lineWidth = 1.6; ctx.stroke();
      if (str === "ikura") {
        ctx.fillStyle = "#48b848"; ctx.beginPath(); ctx.ellipse(-18, -10, 12, 5, -0.3, 0, TWO_PI); ctx.fill();
        [[-16,-4],[-6,-10],[6,-11],[16,-5],[-12,2],[0,-2],[12,1],[-20,0],[20,0],[-4,-15],[8,-15],[2,-8]].forEach(([px, py]) => {
          const ig = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 6.5);
          ig.addColorStop(0, "#ffe48c"); ig.addColorStop(0.35, "#ff5018"); ig.addColorStop(1, "#a81800");
          ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(px, py, 6, 0, TWO_PI); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.beginPath(); ctx.arc(px - 2, py - 2, 1.8, 0, TWO_PI); ctx.fill();
        });
      } else if (str === "uni") {
        [[-14,-6,13,9,-0.25],[2,-10,15,9,0.05],[15,-5,12,8,0.28],[-4,-2,14,8,-0.1],[10,0,12,7,0.18]].forEach(([ux, uy, rx, ry, rot]) => {
          const ug = ctx.createLinearGradient(ux, uy - ry, ux, uy + ry);
          ug.addColorStop(0, "#ffe066"); ug.addColorStop(0.55, "#f09c00"); ug.addColorStop(1, "#b86200");
          ctx.fillStyle = ug; ctx.beginPath(); ctx.ellipse(ux, uy, rx, ry, rot, 0, TWO_PI); ctx.fill();
        });
      } else if (str === "negi") {
        // ねぎとろ軍艦
        ctx.fillStyle = "#f26d82"; ctx.beginPath(); ctx.ellipse(0, -6, 26, 13, 0, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#ff9eae"; ctx.beginPath(); ctx.ellipse(-4, -9, 16, 7, -0.1, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#3eb54a";
        [[-10,-8],[0,-11],[10,-7],[-4,-3],[8,-2],[2,-14]].forEach(([nx, ny]) => { ctx.beginPath(); ctx.arc(nx, ny, 3.6, 0, TWO_PI); ctx.fill(); });
      } else if (str === "corn") {
        // コーンマヨ軍艦
        ctx.fillStyle = "#fff6db"; ctx.beginPath(); ctx.ellipse(0, -6, 26, 13, 0, 0, TWO_PI); ctx.fill();
        [[-16,-6],[-7,-11],[4,-12],[15,-6],[-11,-1],[0,-4],[11,-2],[-4,-15],[8,-15]].forEach(([cx, cy]) => {
          ctx.fillStyle = "#ffd626"; ctx.beginPath(); ctx.ellipse(cx, cy, 5.8, 4.4, 0.2, 0, TWO_PI); ctx.fill();
          ctx.strokeStyle = "#cc9200"; ctx.lineWidth = 1; ctx.stroke();
        });
      }
    } else if (st === "maki") {
      // 細巻2貫セット（かっぱ巻・納豆巻・鉄火巻）
      [[-17, 4], [17, -4]].forEach(([mx, my]) => {
        ctx.fillStyle = "#16241b"; ctx.beginPath(); ctx.arc(mx, my, 21, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#faf7f0"; ctx.beginPath(); ctx.arc(mx, my, 17, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = col;
        if (str === "beans") {
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * TWO_PI;
            ctx.beginPath(); ctx.ellipse(mx + Math.cos(a) * 4, my + Math.sin(a) * 4, 4.8, 3.5, a, 0, TWO_PI); ctx.fill();
          }
        } else {
          ctx.beginPath(); ctx.roundRect(mx - 8, my - 8, 16, 16, 4); ctx.fill();
          ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(mx - 2, my - 2, 3.5, 0, TWO_PI); ctx.fill();
        }
      });
    } else if (st === "cali") {
      // カリフォルニアロール（裏巻＋とびこオレンジ＋アボカド＋カニカマ）
      [[-16, 5], [16, -5]].forEach(([mx, my]) => {
        ctx.fillStyle = "#ff8533"; ctx.beginPath(); ctx.arc(mx, my, 21, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(mx, my, 18, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#18241c"; ctx.beginPath(); ctx.arc(mx, my, 12.5, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#62c44e"; ctx.beginPath(); ctx.arc(mx - 3, my - 2, 5.5, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#ff5a48"; ctx.beginPath(); ctx.arc(mx + 4, my + 2, 5, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(mx - 2, my + 4, 3.8, 0, TWO_PI); ctx.fill();
      });
    } else if (st === "inari") {
      // ふっくらいなりずし2個
      [[-13, 6, -0.15], [15, -2, 0.12]].forEach(([ix, iy, rot]) => {
        ctx.save(); ctx.translate(ix, iy); ctx.rotate(rot);
        const ig = ctx.createLinearGradient(0, -18, 0, 18);
        ig.addColorStop(0, "#e6a44e"); ig.addColorStop(0.55, "#c47824"); ig.addColorStop(1, "#8c4a0c");
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.roundRect(-22, -16, 44, 32, 13); ctx.fill();
        ctx.strokeStyle = "#6e3808"; ctx.lineWidth = 1.6; ctx.stroke();
        // ごまトッピング
        ctx.fillStyle = "#fff4d6";
        [[-8,-4],[2,-6],[9,2],[-3,5],[6,-2]].forEach(([gx, gy]) => { ctx.beginPath(); ctx.arc(gx, gy, 1.5, 0, TWO_PI); ctx.fill(); });
        ctx.restore();
      });
    }
  }

  function paintSushiIcon(ctx, id, size) {
    ctx.save();
    ctx.translate(size / 2, size / 2);
    const s = size / 96;
    ctx.scale(s, s);

    const spec = GS.NETA_MAP[id];
    if (spec) {
      paintNetaSprite(ctx, spec);
      ctx.restore();
      return;
    }

    if (id === "oyaji_sp") {
      ctx.fillStyle = "#c91c2e"; ctx.beginPath(); ctx.arc(0, 0, 36, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#ffd85a"; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = "#ffcf9e"; ctx.beginPath(); ctx.arc(0, 4, 24, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(-25, -20, 50, 10, 5); ctx.fill();
      ctx.strokeStyle = "#d92232"; ctx.lineWidth = 2.5;
      for (let x = -18; x <= 18; x += 9) { ctx.beginPath(); ctx.moveTo(x - 3, -20); ctx.lineTo(x + 3, -10); ctx.stroke(); }
      ctx.strokeStyle = "#1c1412"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(-5, -2); ctx.moveTo(14, -4); ctx.lineTo(5, -2); ctx.stroke();
      ctx.beginPath(); ctx.arc(-9, 3, 3.2, Math.PI, 0); ctx.arc(9, 3, 3.2, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = "#a81824"; ctx.beginPath(); ctx.arc(0, 11, 10, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(-7, 11, 14, 3.5);
    } else if (id === "pudding") {
      ctx.fillStyle = "#e8f2ff"; ctx.beginPath(); ctx.ellipse(0, 24, 34, 10, 0, 0, TWO_PI); ctx.fill();
      const pg = ctx.createLinearGradient(0, -18, 0, 22);
      pg.addColorStop(0, "#ffe46e"); pg.addColorStop(1, "#f2b824");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.moveTo(-18, -16); ctx.lineTo(18, -16); ctx.lineTo(26, 22); ctx.lineTo(-26, 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6e2a0a";
      ctx.beginPath(); ctx.moveTo(-18, -16); ctx.lineTo(18, -16); ctx.lineTo(20, -4);
      ctx.quadraticCurveTo(10, 4, 4, -6); ctx.quadraticCurveTo(-4, 6, -12, -5); ctx.quadraticCurveTo(-18, 2, -20, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ff2b45"; ctx.beginPath(); ctx.arc(0, -21, 7, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-2, -23, 2, 0, TWO_PI); ctx.fill();
    } else if (id === "jp") {
      const jg = ctx.createRadialGradient(0, 0, 4, 0, 0, 36);
      jg.addColorStop(0, "#fff8b8"); jg.addColorStop(0.5, "#ffaa00"); jg.addColorStop(1, "#c91432");
      ctx.fillStyle = jg; ctx.beginPath(); ctx.arc(0, 0, 35, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#fff5a8"; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = "#2b0c00"; ctx.font = "900 28px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("JP", 0, 2);
    } else if (id === "bonus") {
      const bg = ctx.createRadialGradient(0, 0, 4, 0, 0, 35);
      bg.addColorStop(0, "#fff8b8"); bg.addColorStop(0.55, "#24c982"); bg.addColorStop(1, "#0d6640");
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = "#fff5a8"; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = "#fffbe0"; ctx.font = "900 26px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("BONUS", 0, 2);
    }
    ctx.restore();
  }

  const spriteCache = {};
  const dataUrlCache = {};

  GS.SushiArt = {
    getCanvas(id) {
      if (spriteCache[id]) return spriteCache[id];
      const c = makeCanvas(96, 96);
      paintSushiIcon(c.getContext("2d"), id, 96);
      spriteCache[id] = c;
      return c;
    },
    getDataURL(id) {
      if (dataUrlCache[id]) return dataUrlCache[id];
      const url = this.getCanvas(id).toDataURL("image/png");
      dataUrlCache[id] = url;
      return url;
    },
    preloadAll() {
      GS.NETA_SPECS.forEach((n) => this.getCanvas(n.id));
      ["oyaji_sp", "pudding", "jp", "bonus"].forEach((k) => this.getCanvas(k));
    }
  };

  // =========================================================================
  // Part 2: 初代16ポケット連続ブロック物理回転ルーレット（反時計回りボール抽選）
  // =========================================================================
  const NUM_POCKETS = 16;
  const SECTOR_ANG = TWO_PI / NUM_POCKETS;
  const SIZE = 1080;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const R_OUTER = 492;
  const R_PIN = 428;
  const R_POCKET = 342;
  const R_INNER = 178; // 中心をスリムにして16ポケットを大きく見やすく！
  const BALL_R = 24;

  GS.Wheel = {
    SIZE, CX, CY, R_POCKET, R_INNER, NUM_POCKETS,
    wheelAngle: 0,
    wheelSpeed: 0.68, // 盤面は時計回り・ボールは反時計回り！
    pockets: new Array(NUM_POCKETS).fill("maguro"),
    pocketBlockIdx: new Array(NUM_POCKETS).fill(0),
    netaCounts: {},
    occupied: new Array(NUM_POCKETS).fill(null),
    spBoard: null,
    activeBall: null,
    sparks: [],
    pulseTime: 0,
    hoveredPocket: -1,
    freeChoiceEnabled: false,
    freeChoiceMarkers: [],
    reachNetaSet: new Set(),
    hitNetaCounts: {},
    onBallSettled: null,

    resetRound(boardObj) {
      this.pockets = (boardObj && Array.isArray(boardObj.pockets) && boardObj.pockets.length === NUM_POCKETS)
        ? boardObj.pockets.slice()
        : new Array(NUM_POCKETS).fill("maguro");
      this.pocketBlockIdx = (boardObj && Array.isArray(boardObj.pocketBlockIdx) && boardObj.pocketBlockIdx.length === NUM_POCKETS)
        ? boardObj.pocketBlockIdx.slice()
        : new Array(NUM_POCKETS).fill(0);
      this.netaCounts = (boardObj && boardObj.netaCounts) ? Object.assign({}, boardObj.netaCounts) : {};
      this.occupied = new Array(NUM_POCKETS).fill(null);
      this.spBoard = null;
      this.activeBall = null;
      this.sparks = [];
      this.freeChoiceEnabled = false;
      this.freeChoiceMarkers = [];
      this.reachNetaSet = new Set();
      this.hitNetaCounts = {};
      this.wheelSpeed = 0.68;
    },

    getPocketContent(idx) {
      if (this.spBoard) return this.spBoard[idx];
      return this.pockets[idx] || "maguro";
    },

    setOyajiSpBoard(spMapArray) { this.spBoard = spMapArray; this.wheelSpeed = 0.86; },
    clearOyajiSpBoard() { this.spBoard = null; this.wheelSpeed = 0.68; },

    // 反時計回り（vTheta < 0）物理ボール発射
    launchBall(ballNum, isGold, speedMode, forcedParams) {
      if (this.activeBall) {
        const prev = this.activeBall;
        const pIdx = prev.forcedPocket >= 0 ? prev.forcedPocket : (prev.targetPocket >= 0 ? prev.targetPocket : this._findNearestOpenPocket(0, -1));
        this.occupied[pIdx] = { ballNum: prev.ballNum, isGold: prev.isGold, settleT: 1 };
        this.activeBall = null;
      }
      const fast = speedMode === "fast";
      const startTheta = forcedParams ? forcedParams.startTheta : (-Math.PI * 0.6 + (Math.random() - 0.5) * 0.45);
      const initVTheta = forcedParams ? forcedParams.vTheta : -(fast ? 7.8 : 5.9) - Math.random() * 1.9;
      const friction = forcedParams ? forcedParams.friction : (fast ? 1.62 : 1.0) + Math.random() * 0.24;
      const dropSpeed = forcedParams ? forcedParams.dropSpeed : (fast ? 3.25 : 2.35) + Math.random() * 0.45;
      const pinSeed = forcedParams ? forcedParams.pinSeed : Math.floor(Math.random() * 10000);

      this.activeBall = {
        ballNum, isGold: !!isGold, r: R_OUTER - 12, theta: startTheta, vr: 0, vTheta: initVTheta,
        friction, dropSpeed, pinSeed, phase: "orbit", age: 0, bounceCount: 0, lastPinIdx: -1,
        targetPocket: -1, settleTimer: 0, trail: [],
        forcedPocket: (forcedParams && Number.isInteger(forcedParams.forcedPocket)) ? forcedParams.forcedPocket : -1
      };
      if (GS.Audio) GS.Audio.playLaunch();
      return { startTheta, vTheta: initVTheta, friction, dropSpeed, pinSeed };
    },

    forceSettlePocket(pocketIdx, ballNum, isGold) {
      for (let i = 0; i < NUM_POCKETS; i++) {
        if (this.occupied[i] && this.occupied[i].ballNum === ballNum && this.occupied[i].isGold === !!isGold && i !== pocketIdx) {
          this.occupied[i] = null;
        }
      }
      if (this.activeBall) {
        this.activeBall.forcedPocket = pocketIdx;
        if (this.activeBall.phase === "settle" && this.activeBall.targetPocket !== pocketIdx) {
          this.activeBall.targetPocket = pocketIdx;
        }
      } else {
        this.occupied[pocketIdx] = { ballNum, isGold: !!isGold, settleT: 1 };
      }
    },

    getPocketAtCanvasPos(x, y) {
      const dx = x - CX, dy = y - CY, dist = Math.hypot(dx, dy);
      if (dist < R_INNER - 10 || dist > R_OUTER - 26) return -1;
      return Math.floor(normAngle(Math.atan2(dy, dx) - this.wheelAngle) / SECTOR_ANG) % NUM_POCKETS;
    },

    _addSpark(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * TWO_PI, sp = 75 + Math.random() * 190;
        this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.34 + Math.random() * 0.2, maxLife: 0.54, color });
      }
    },

    update(dt, quality) {
      this.pulseTime += dt;
      this.wheelAngle = normAngle(this.wheelAngle + this.wheelSpeed * dt);
      for (let i = 0; i < NUM_POCKETS; i++) if (this.occupied[i] && this.occupied[i].settleT < 1) this.occupied[i].settleT = Math.min(1, this.occupied[i].settleT + dt * 4);
      for (let i = this.sparks.length - 1; i >= 0; i--) { const s = this.sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; if (s.life <= 0) this.sparks.splice(i, 1); }

      const b = this.activeBall;
      if (!b) return;
      b.age += dt;

      if (b.phase === "orbit") {
        b.vTheta *= Math.exp(-b.friction * 0.42 * dt);
        b.theta += b.vTheta * dt;
        if (Math.abs(b.vTheta) <= b.dropSpeed || b.age > 2.3) { b.phase = "drop"; b.vr = -165; }
      } else if (b.phase === "drop") {
        b.vTheta *= Math.exp(-b.friction * 0.55 * dt);
        b.theta += b.vTheta * dt; b.vr -= 340 * dt; b.r += b.vr * dt;
        if (Math.abs(b.r - R_PIN) < 16) {
          const pinIdx = Math.floor(normAngle(b.theta) / (TWO_PI / 8));
          if (pinIdx !== b.lastPinIdx) {
            b.lastPinIdx = pinIdx;
            b.vTheta += (((b.pinSeed + pinIdx * 37) % 100) / 100 - 0.5) * 1.3;
            b.vr *= 0.45;
            if (GS.Audio) GS.Audio.playPinClack(0.7);
            if (quality !== "ultra") this._addSpark(CX + Math.cos(b.theta) * b.r, CY + Math.sin(b.theta) * b.r, "#ffe48a", 6);
          }
        }
        if (b.r <= R_POCKET + 6) { b.r = R_POCKET + 6; b.phase = "bounce"; }
      } else if (b.phase === "bounce") {
        const relAng = normAngle(b.theta - this.wheelAngle);
        const pIdx = Math.floor(relAng / SECTOR_ANG) % NUM_POCKETS;
        let dRel = (pIdx + 0.5) * SECTOR_ANG - relAng;
        if (dRel > Math.PI) dRel -= TWO_PI; if (dRel < -Math.PI) dRel += TWO_PI;
        const canLand = (b.forcedPocket >= 0) ? (pIdx === b.forcedPocket) : !this.occupied[pIdx];
        if (!canLand) {
          // 既埋まりポケットの玉に衝突 → 反時計回り方向へ弾かれて次の空きポケットへ落ちやすい実機法則！
          b.bounceCount++; b.r = R_POCKET + 26; b.vr = 65;
          b.vTheta = this.wheelSpeed - (2.0 + Math.min(1.2, b.bounceCount * 0.14));
          b.theta -= SECTOR_ANG * 0.46;
          if (GS.Audio) GS.Audio.playOccupiedBounce();
          if (quality !== "ultra") this._addSpark(CX + Math.cos(b.theta) * b.r, CY + Math.sin(b.theta) * b.r, "#7ff2ff", 10);
          if (b.bounceCount > 18) this._lockBallIntoPocket(b, this._findNearestOpenPocket(pIdx, b.forcedPocket));
        } else {
          b.vTheta += (this.wheelSpeed - b.vTheta) * Math.min(1, dt * 6.8);
          b.theta += (b.vTheta + dRel * 7.5) * dt;
          b.r += (R_POCKET - b.r) * Math.min(1, dt * 10);
          if ((Math.abs(b.vTheta - this.wheelSpeed) < 0.72 && Math.abs(dRel) < 0.15) || b.age > 5.0) this._lockBallIntoPocket(b, pIdx);
        }
      } else if (b.phase === "settle") {
        b.settleTimer += dt;
        const targetTheta = this.wheelAngle + (b.targetPocket + 0.5) * SECTOR_ANG;
        b.theta = targetTheta + Math.exp(-b.settleTimer * 12) * Math.sin(b.settleTimer * 36) * 0.04;
        b.r = R_POCKET + Math.exp(-b.settleTimer * 10) * Math.cos(b.settleTimer * 30) * 6;
        if (b.settleTimer >= 0.38) {
          const settledIdx = b.targetPocket, ballNum = b.ballNum, isGold = b.isGold;
          this.occupied[settledIdx] = { ballNum, isGold, settleT: 1 };
          this.activeBall = null;
          if (this.onBallSettled) this.onBallSettled(settledIdx, ballNum, isGold);
        }
      }
      if (b && quality !== "ultra") {
        b.trail.push({ x: CX + Math.cos(b.theta) * b.r, y: CY + Math.sin(b.theta) * b.r });
        if (b.trail.length > 11) b.trail.shift();
      }
    },

    _findNearestOpenPocket(startIdx, forced) {
      if (forced >= 0 && !this.occupied[forced]) return forced;
      for (let step = 0; step < NUM_POCKETS; step++) {
        const idx = (startIdx - step + NUM_POCKETS) % NUM_POCKETS;
        if (!this.occupied[idx]) return idx;
      }
      return 0;
    },

    _lockBallIntoPocket(b, pocketIdx) {
      b.phase = "settle"; b.targetPocket = pocketIdx; b.settleTimer = 0;
      const isSp = !this.spBoard && this.getPocketContent(pocketIdx) === "oyaji_sp";
      if (GS.Audio) GS.Audio.playPocketDrop(isSp);
      this._addSpark(CX + Math.cos(this.wheelAngle + (pocketIdx + 0.5) * SECTOR_ANG) * R_POCKET, CY + Math.sin(this.wheelAngle + (pocketIdx + 0.5) * SECTOR_ANG) * R_POCKET, b.isGold ? "#ffe466" : "#ffffff", 14);
    },

    render(ctx, quality, centerStatus) {
      const isUltra = quality === "ultra";
      ctx.clearRect(0, 0, SIZE, SIZE);

      ctx.save();
      // 寿司桶の外枠
      const bowlGrad = ctx.createRadialGradient(CX, CY, R_POCKET, CX, CY, R_OUTER + 42);
      bowlGrad.addColorStop(0, "#3a1b0e"); bowlGrad.addColorStop(0.76, "#5c2c16");
      bowlGrad.addColorStop(0.89, "#261008"); bowlGrad.addColorStop(0.95, "#c48428"); bowlGrad.addColorStop(1, "#45200b");
      ctx.beginPath(); ctx.arc(CX, CY, R_OUTER + 36, 0, TWO_PI); ctx.fillStyle = bowlGrad; ctx.fill();
      ctx.beginPath(); ctx.arc(CX, CY, R_OUTER + 4, 0, TWO_PI); ctx.strokeStyle = "rgba(255,224,140,0.34)"; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(CX, CY, R_OUTER - 32, 0, TWO_PI); ctx.fillStyle = "#180b06"; ctx.fill();

      // 8本の真鍮ピン
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TWO_PI;
        ctx.beginPath(); ctx.arc(CX + Math.cos(a) * R_PIN, CY + Math.sin(a) * R_PIN, 9.5, 0, TWO_PI);
        ctx.fillStyle = "#ffd966"; ctx.fill(); ctx.strokeStyle = "#6e4200"; ctx.lineWidth = 2.2; ctx.stroke();
      }

      // 16ポケット回転テーブル本体
      ctx.save(); ctx.translate(CX, CY); ctx.rotate(this.wheelAngle);
      for (let i = 0; i < NUM_POCKETS; i++) {
        const a0 = i * SECTOR_ANG, a1 = a0 + SECTOR_ANG, mid = (a0 + a1) / 2;
        const occ = this.occupied[i], content = this.getPocketContent(i), isSpMode = !!this.spBoard;
        const bIdx = this.pocketBlockIdx[i];

        ctx.beginPath();
        ctx.arc(0, 0, R_POCKET + 64, a0, a1);
        ctx.arc(0, 0, R_INNER, a1, a0, true);
        ctx.closePath();

        if (isSpMode) {
          ctx.fillStyle = occ ? "#242126" : (GS.SP_POCKET_TYPES[content] || GS.SP_POCKET_TYPES.gag).color;
        } else if (content === "oyaji_sp") {
          ctx.fillStyle = "#cc162e";
        } else {
          const pal = GS.BLOCK_COLORS[bIdx >= 0 ? (bIdx % GS.BLOCK_COLORS.length) : 0];
          ctx.fillStyle = occ ? "#594824" : ((i % 2 === 0) ? pal.bg : pal.bgAlt);
        }
        ctx.fill();

        // リーチ発光＆フリーチョイス発光
        if (!isSpMode && !occ && this.reachNetaSet.has(content)) {
          ctx.fillStyle = "rgba(255, 232, 85, " + (0.28 + Math.abs(Math.sin(this.pulseTime * 6)) * 0.42).toFixed(2) + ")";
          ctx.fill();
        }
        if (this.freeChoiceEnabled && !occ && content !== "oyaji_sp") {
          const hi = (i === this.hoveredPocket) ? 0.58 : (0.14 + Math.abs(Math.sin(this.pulseTime * 4)) * 0.14);
          ctx.fillStyle = "rgba(82, 240, 255, " + hi.toFixed(2) + ")"; ctx.fill();
        }

        // ポケット仕切り線（別ネタの境界は太い金色ライン、同じネタ内は細いライン！）
        const prevContent = this.getPocketContent((i - 1 + NUM_POCKETS) % NUM_POCKETS);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a0) * R_INNER, Math.sin(a0) * R_INNER);
        ctx.lineTo(Math.cos(a0) * (R_POCKET + 64), Math.sin(a0) * (R_POCKET + 64));
        const isBlockBoundary = isSpMode || prevContent !== content;
        ctx.strokeStyle = isBlockBoundary ? "#ffe066" : "rgba(255,220,140,0.42)";
        ctx.lineWidth = isBlockBoundary ? 5.5 : 2.2;
        ctx.stroke();

        // 外周の金縁＆丸鋲
        ctx.beginPath(); ctx.arc(0, 0, R_POCKET + 64, a0, a1);
        ctx.strokeStyle = "#d9a238"; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(Math.cos(a0) * (R_POCKET + 58), Math.sin(a0) * (R_POCKET + 58), isBlockBoundary ? 7 : 4.5, 0, TWO_PI);
        ctx.fillStyle = isBlockBoundary ? "#fff099" : "#d9a84c"; ctx.fill();

        // ポケットカップ凹み
        const cupX = Math.cos(mid) * (R_POCKET + 12), cupY = Math.sin(mid) * (R_POCKET + 12);
        ctx.beginPath(); ctx.arc(cupX, cupY, 30, 0, TWO_PI);
        ctx.fillStyle = "rgba(0,0,0,0.42)"; ctx.fill();
        ctx.strokeStyle = "rgba(255,224,150,0.45)"; ctx.lineWidth = 2.2; ctx.stroke();

        // 大きくくっきり見える寿司アイコン＆ネタ名！
        ctx.save(); ctx.rotate(mid + Math.PI / 2);
        if (isSpMode) {
          if (occ) {
            ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.font = "900 20px sans-serif"; ctx.textAlign = "center";
            ctx.fillText("済", 0, -R_INNER - 58);
          } else {
            const spInfo = GS.SP_POCKET_TYPES[content] || GS.SP_POCKET_TYPES.gag;
            if (content !== "gag") ctx.drawImage(GS.SushiArt.getCanvas(content), -32, -R_INNER - 110, 64, 64);
            ctx.fillStyle = spInfo.text;
            ctx.font = "900 " + (spInfo.short.length >= 4 ? "17px" : "22px") + " sans-serif";
            ctx.textAlign = "center"; ctx.fillText(spInfo.short, 0, -R_INNER - 24);
          }
        } else {
          ctx.drawImage(GS.SushiArt.getCanvas(content), -36, -R_INNER - 118, 72, 72);
          const lbl = content === "oyaji_sp" ? "おやじSP" : (GS.NETA_MAP[content] ? GS.NETA_MAP[content].short : "");
          ctx.font = "900 " + (lbl.length >= 4 ? "18px" : "21px") + " sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#ffffff";
          ctx.fillText(lbl, 0, -R_INNER - 22);
        }
        ctx.restore();

        if (occ) this._drawMetalBall(ctx, cupX, cupY, BALL_R, occ.isGold, occ.ballNum, isUltra);
      }

      this.freeChoiceMarkers.forEach((fm) => {
        const mid = (fm.pocketIdx + 0.5) * SECTOR_ANG;
        ctx.save(); ctx.translate(Math.cos(mid) * (R_INNER + 42), Math.sin(mid) * (R_INNER + 42)); ctx.rotate(-this.wheelAngle);
        ctx.fillStyle = GS.PLAYER_THEMES[fm.playerIdx] ? GS.PLAYER_THEMES[fm.playerIdx].color : "#52f0ff";
        ctx.beginPath(); ctx.arc(0, 0, 19, 0, TWO_PI); ctx.fill(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = "#180c00"; ctx.font = "900 12px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("FREE", 0, 1); ctx.restore();
      });
      ctx.restore();

      // スリム中央ドーム
      const domeG = ctx.createRadialGradient(CX - 30, CY - 34, 16, CX, CY, R_INNER);
      if (this.spBoard) { domeG.addColorStop(0, "#ff5068"); domeG.addColorStop(0.55, "#9c0e22"); domeG.addColorStop(1, "#3d040d"); }
      else { domeG.addColorStop(0, "#4e2816"); domeG.addColorStop(0.6, "#241109"); domeG.addColorStop(1, "#120804"); }
      ctx.beginPath(); ctx.arc(CX, CY, R_INNER, 0, TWO_PI); ctx.fillStyle = domeG; ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = this.spBoard ? "#ffe46e" : "#d49b35"; ctx.stroke();

      ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (centerStatus && centerStatus.showOyaji) ctx.drawImage(GS.SushiArt.getCanvas("oyaji_sp"), CX - 48, CY - 108, 96, 96);
      ctx.fillStyle = "#ffe58a"; ctx.font = "900 28px sans-serif";
      ctx.fillText((centerStatus && centerStatus.title) || "ガッポリすし", CX, CY + (centerStatus && centerStatus.showOyaji ? 22 : -28));
      ctx.fillStyle = "#f2f8ff"; ctx.font = "800 20px sans-serif";
      ctx.fillText((centerStatus && centerStatus.sub) || "注文してね", CX, CY + (centerStatus && centerStatus.showOyaji ? 58 : 14));
      if (centerStatus && centerStatus.extra) {
        ctx.fillStyle = "#88ecff"; ctx.font = "900 18px sans-serif";
        ctx.fillText(centerStatus.extra, CX, CY + (centerStatus && centerStatus.showOyaji ? 90 : 54));
      }
      ctx.restore();

      const b = this.activeBall;
      if (b) {
        if (!isUltra && b.trail.length > 1) {
          for (let i = 0; i < b.trail.length; i++) {
            const p = b.trail[i], a = (i / b.trail.length) * 0.4;
            ctx.fillStyle = b.isGold ? "rgba(255,220,80," + a.toFixed(2) + ")" : "rgba(220,240,255," + a.toFixed(2) + ")";
            ctx.beginPath(); ctx.arc(p.x, p.y, BALL_R * (0.4 + 0.5 * (i / b.trail.length)), 0, TWO_PI); ctx.fill();
          }
        }
        this._drawMetalBall(ctx, CX + Math.cos(b.theta) * b.r, CY + Math.sin(b.theta) * b.r, BALL_R + 2, b.isGold, b.ballNum, isUltra);
      }
      if (!isUltra) {
        for (let i = 0; i < this.sparks.length; i++) {
          const s = this.sparks[i]; ctx.save(); ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
          ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(s.x, s.y, 4.5, 0, TWO_PI); ctx.fill(); ctx.restore();
        }
      }
      ctx.restore();
    },

    _drawMetalBall(ctx, x, y, r, isGold, num, isUltra) {
      ctx.save();
      if (!isUltra) { ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.arc(x + 4, y + 6, r, 0, TWO_PI); ctx.fill(); }
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 2, x, y, r);
      if (isGold) { g.addColorStop(0, "#fffbe0"); g.addColorStop(0.45, "#ffd036"); g.addColorStop(0.85, "#b86e00"); g.addColorStop(1, "#5c3000"); }
      else { g.addColorStop(0, "#ffffff"); g.addColorStop(0.45, "#d8e6f2"); g.addColorStop(0.82, "#6c8299"); g.addColorStop(1, "#2a3745"); }
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = isGold ? "#fff5b8" : "rgba(255,255,255,0.75)"; ctx.lineWidth = 2; ctx.stroke();
      if (num) {
        ctx.fillStyle = isGold ? "#3b1c00" : "#122030"; ctx.font = "900 20px sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(isGold ? "EX" : String(num), x, y + 1);
      }
      ctx.restore();
    }
  };
})(window);
