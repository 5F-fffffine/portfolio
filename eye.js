/* 水彩动漫风 · 绿色大眼，跟随鼠标 */
(function () {
  var eye = document.getElementById("eye");
  var canvas = document.getElementById("eyeCanvas");
  if (!eye || !canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");

  var W = 640, H = 400, CX = 320, CY = 200;
  var R = 100, PAD = 26, TEX = 2 * (R + PAD), TC = TEX / 2;
  var MAXDX = 140, MAXDY = 36;

  function almondPath(c) {
    c.beginPath();
    c.moveTo(30, 200);
    c.bezierCurveTo(150, 45, 490, 45, 610, 200);
    c.bezierCurveTo(490, 355, 150, 355, 30, 200);
    c.closePath();
  }
  function topPoint(t) {
    var mt = 1 - t, p0x = 30, p0y = 200, p1x = 150, p1y = 45, p2x = 490, p2y = 45, p3x = 610, p3y = 200;
    return {
      x: mt*mt*mt*p0x + 3*mt*mt*t*p1x + 3*mt*t*t*p2x + t*t*t*p3x,
      y: mt*mt*mt*p0y + 3*mt*mt*t*p1y + 3*mt*t*t*p2y + t*t*t*p3y
    };
  }

  /* ---------- 虹膜纹理（离屏）---------- */
  var iris = document.createElement("canvas");
  iris.width = TEX; iris.height = TEX;
  var ic = iris.getContext("2d");
  (function () {
    var g = ic.createRadialGradient(TC, TC * 0.92, R * 0.05, TC, TC, R);
    g.addColorStop(0.00, "#f6fac9");
    g.addColorStop(0.16, "#d7ef92");
    g.addColorStop(0.36, "#74dca6");
    g.addColorStop(0.56, "#2eb894");
    g.addColorStop(0.74, "#17837a");
    g.addColorStop(0.90, "#0c524d");
    g.addColorStop(1.00, "#072f2d");

    ic.save();
    ic.beginPath(); ic.arc(TC, TC, R, 0, Math.PI * 2); ic.clip();
    ic.fillStyle = g; ic.fillRect(0, 0, TEX, TEX);

    // 彩色同心环
    ic.globalCompositeOperation = "lighter";
    var rings = [
      [0.30, "rgba(255,120,200,0.20)", 0.07],
      [0.48, "rgba(120,230,255,0.22)", 0.07],
      [0.66, "rgba(255,225,120,0.18)", 0.07],
      [0.84, "rgba(150,255,180,0.18)", 0.06]
    ];
    rings.forEach(function (rg) {
      ic.beginPath(); ic.arc(TC, TC, R * rg[0], 0, Math.PI * 2);
      ic.lineWidth = R * rg[2]; ic.strokeStyle = rg[1];
      ic.shadowColor = rg[1]; ic.shadowBlur = R * 0.06; ic.stroke();
    });
    ic.shadowBlur = 0; ic.globalCompositeOperation = "source-over";

    // 放射纤维
    for (var i = 0; i < 150; i++) {
      var a = Math.random() * Math.PI * 2;
      var r1 = R * (0.22 + Math.random() * 0.12), r2 = R * (0.72 + Math.random() * 0.28);
      ic.beginPath();
      ic.moveTo(TC + Math.cos(a) * r1, TC + Math.sin(a) * r1);
      ic.lineTo(TC + Math.cos(a) * r2, TC + Math.sin(a) * r2);
      ic.strokeStyle = Math.random() < 0.5 ? "rgba(6,60,54,0.18)" : "rgba(200,255,220,0.10)";
      ic.lineWidth = 0.6 + Math.random() * 1.4; ic.stroke();
    }

    // 中心暖光
    var cg = ic.createRadialGradient(TC, TC, 0, TC, TC, R * 0.30);
    cg.addColorStop(0, "rgba(255,250,205,0.92)");
    cg.addColorStop(0.6, "rgba(185,242,150,0.35)");
    cg.addColorStop(1, "rgba(120,220,180,0)");
    ic.fillStyle = cg; ic.beginPath(); ic.arc(TC, TC, R * 0.30, 0, Math.PI * 2); ic.fill();

    // 亮环
    ic.beginPath(); ic.arc(TC, TC, R * 0.30, 0, Math.PI * 2);
    ic.lineWidth = 2.5; ic.strokeStyle = "rgba(230,255,240,0.55)";
    ic.shadowColor = "rgba(180,255,240,0.8)"; ic.shadowBlur = 8; ic.stroke(); ic.shadowBlur = 0;

    // 瞳孔
    var pr = R * 0.36;
    var pg = ic.createRadialGradient(TC, TC, 0, TC, TC, pr);
    pg.addColorStop(0, "#06120f"); pg.addColorStop(1, "#020806");
    ic.fillStyle = pg; ic.beginPath(); ic.arc(TC, TC, pr, 0, Math.PI * 2); ic.fill();

    // 散景光斑
    var bash = ["190,255,235", "120,230,255", "255,150,220", "255,240,140", "180,255,160"];
    for (var b = 0; b < 22; b++) {
      var ba = Math.random() * Math.PI * 2, br = R * (0.15 + Math.random() * 0.82);
      var bx = TC + Math.cos(ba) * br, by = TC + Math.sin(ba) * br, rr = 2 + Math.random() * 10;
      var col = bash[b % bash.length];
      ic.beginPath(); ic.arc(bx, by, rr, 0, Math.PI * 2);
      ic.fillStyle = "rgba(" + col + "," + (0.12 + Math.random() * 0.25).toFixed(2) + ")";
      ic.shadowColor = "rgba(" + col + ",0.6)"; ic.shadowBlur = rr * 1.6; ic.fill();
    }
    ic.shadowBlur = 0;

    // 四角星光
    function star(x, y, sz, rot, color) {
      ic.save(); ic.translate(x, y); ic.rotate(rot); ic.beginPath();
      ic.moveTo(0, -sz); ic.quadraticCurveTo(0, 0, sz, 0);
      ic.quadraticCurveTo(0, 0, 0, sz); ic.quadraticCurveTo(0, 0, -sz, 0);
      ic.quadraticCurveTo(0, 0, 0, -sz); ic.closePath();
      ic.fillStyle = color; ic.shadowColor = color; ic.shadowBlur = sz * 1.2; ic.fill(); ic.restore();
    }
    for (var s = 0; s < 10; s++) {
      var sa = Math.random() * Math.PI * 2, sr = R * (0.12 + Math.random() * 0.78);
      var sc = Math.random() < 0.5 ? "rgba(255,255,255,0.95)" : "rgba(190,255,245,0.9)";
      star(TC + Math.cos(sa) * sr, TC + Math.sin(sa) * sr, 3 + Math.random() * 6, Math.random() * Math.PI, sc);
    }
    ic.shadowBlur = 0;

    // 大高光
    function glint(x, y, rx, ry, rot, a) {
      ic.save(); ic.translate(x, y); ic.rotate(rot);
      var gg = ic.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
      gg.addColorStop(0, "rgba(255,255,255," + a + ")");
      gg.addColorStop(1, "rgba(255,255,255,0)");
      ic.beginPath(); ic.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ic.fillStyle = gg; ic.fill(); ic.restore();
    }
    glint(TC - R * 0.34, TC - R * 0.42, R * 0.18, R * 0.12, -0.5, 0.95);
    glint(TC + R * 0.30, TC + R * 0.34, R * 0.10, R * 0.07, 0.4, 0.7);
    glint(TC + R * 0.08, TC - R * 0.08, R * 0.06, R * 0.05, 0, 0.85);

    ic.restore();

    // 虹膜外缘融边
    ic.beginPath(); ic.arc(TC, TC, R - 2, 0, Math.PI * 2);
    ic.lineWidth = 7; ic.strokeStyle = "rgba(4,30,28,0.5)";
    ic.shadowColor = "rgba(0,0,0,0.5)"; ic.shadowBlur = 10; ic.stroke(); ic.shadowBlur = 0;
  })();

  /* ---------- 眼白 ---------- */
  var sclera = document.createElement("canvas");
  sclera.width = W; sclera.height = H;
  var sc = sclera.getContext("2d");
  almondPath(sc);
  var sg = sc.createLinearGradient(0, 60, 0, 340);
  sg.addColorStop(0, "#f6fcf8"); sg.addColorStop(0.55, "#e3f1ea"); sg.addColorStop(1, "#c7ddd6");
  sc.fillStyle = sg; sc.fill();
  sc.save(); almondPath(sc); sc.clip();
  var hg = sc.createRadialGradient(CX, 175, 10, CX, 200, 320);
  hg.addColorStop(0, "rgba(255,255,255,0.5)"); hg.addColorStop(1, "rgba(255,255,255,0)");
  sc.fillStyle = hg; sc.fillRect(0, 0, W, H);
  var is = sc.createLinearGradient(0, 50, 0, 175);
  is.addColorStop(0, "rgba(20,80,74,0.55)"); is.addColorStop(1, "rgba(20,80,74,0)");
  sc.fillStyle = is; sc.fillRect(0, 40, W, 150);
  var bs = sc.createLinearGradient(0, 300, 0, 362);
  bs.addColorStop(0, "rgba(20,80,74,0)"); bs.addColorStop(1, "rgba(20,80,74,0.35)");
  sc.fillStyle = bs; sc.fillRect(0, 290, W, 82);
  sc.restore();

  /* ---------- 睫毛 / 眼睑 ---------- */
  var lash = document.createElement("canvas");
  lash.width = W; lash.height = H;
  var lc = lash.getContext("2d");
  lc.lineCap = "round";
  lc.beginPath(); lc.moveTo(30, 200); lc.bezierCurveTo(150, 45, 490, 45, 610, 200);
  lc.lineWidth = 12; lc.strokeStyle = "#0a2b28"; lc.stroke();
  lc.beginPath(); lc.moveTo(34, 196); lc.bezierCurveTo(150, 52, 490, 52, 606, 196);
  lc.lineWidth = 3; lc.strokeStyle = "rgba(180,255,235,0.35)"; lc.stroke();
  lc.beginPath(); lc.moveTo(30, 200); lc.bezierCurveTo(150, 352, 490, 352, 610, 200);
  lc.lineWidth = 3; lc.strokeStyle = "rgba(8,40,36,0.6)"; lc.stroke();
  for (var t = 0.56; t <= 0.985; t += 0.055) {
    var p = topPoint(t), p2 = topPoint(Math.min(0.999, t + 0.02));
    var tx = p2.x - p.x, ty = p2.y - p.y, len = Math.hypot(tx, ty) || 1;
    tx /= len; ty /= len;
    var nx = ty, ny = -tx, L = 9 + t * 12;
    lc.beginPath();
    lc.moveTo(p.x - 3, p.y + 2);
    lc.quadraticCurveTo(p.x + nx * L * 0.5 + tx * 3, p.y + ny * L * 0.5 + ty * 3, p.x + nx * L + tx * 5, p.y + ny * L + ty * 5);
    lc.lineTo(p.x + 3, p.y + 2);
    lc.closePath(); lc.fillStyle = "#0a2b28"; lc.fill();
  }

  /* ---------- 尺寸 / 交互 ---------- */
  function sizeCanvas() {
    var r = eye.getBoundingClientRect();
    var cw = r.width || 1, ch = r.height || 1;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(2, Math.round(cw * dpr));
    canvas.height = Math.max(2, Math.round(ch * dpr));
  }
  var cx = 0, cy = 0, cw = 1;
  function measure() {
    var r = eye.getBoundingClientRect();
    cx = r.left + r.width / 2; cy = r.top + r.height / 2; cw = r.width || 1;
  }
  function onMove(e) {
    var p = e.touches ? e.touches[0] : e;
    var dx = p.clientX - cx, dy = p.clientY - cy;
    var dist = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    var k = Math.min(1, dist / (cw * 0.55 + 1));
    tx = Math.cos(ang) * MAXDX * k;
    ty = Math.sin(ang) * MAXDY * k;
    lastMove = performance.now();
  }
  window.addEventListener("mousemove", onMove, { passive: true });
  window.addEventListener("touchmove", onMove, { passive: true });
  window.addEventListener("resize", function () { sizeCanvas(); measure(); });
  window.addEventListener("scroll", measure, { passive: true });

  /* ---------- 渲染循环 ---------- */
  var dx = 0, dy = 0, tx = 0, ty = 0, lastMove = 0;
  var blinkStart = -1, blinkT = 0, nextBlink = performance.now() + 2500 + Math.random() * 3000;

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.save();
    if (blinkT > 0) {
      var sPat = 1 - 0.94 * blinkT;
      ctx.translate(CX, CY); ctx.scale(1, sPat); ctx.translate(-CX, -CY);
    }
    ctx.drawImage(sclera, 0, 0);
    ctx.save();
    almondPath(ctx); ctx.clip();
    ctx.drawImage(iris, CX + dx - TC, CY + dy - TC);
    ctx.restore();
    ctx.drawImage(lash, 0, 0);
    ctx.restore();
  }

  function frame(now) {
    if (now - lastMove > 2600) {
      tx = Math.sin(now / 1400) * MAXDX * 0.45;
      ty = Math.cos(now / 1900) * MAXDY * 0.7;
    }
    dx += (tx - dx) * 0.12;
    dy += (ty - dy) * 0.12;

    if (blinkStart < 0 && now > nextBlink) blinkStart = now;
    if (blinkStart >= 0) {
      var e = now - blinkStart;
      if (e < 80) blinkT = e / 80;
      else if (e < 200) blinkT = 1 - (e - 80) / 120;
      else { blinkT = 0; blinkStart = -1; nextBlink = now + 2600 + Math.random() * 3800; }
    }
    draw();
    requestAnimationFrame(frame);
  }

  sizeCanvas(); measure();
  requestAnimationFrame(frame);
})();
