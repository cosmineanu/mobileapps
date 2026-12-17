// Footer year and the small playable level on the home page.
// No cookies, no analytics, no requests to other sites.
(function () {
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  var canvas = document.querySelector('.board canvas');
  if (!canvas) return;
  var status = document.getElementById('board-status');
  var ctx = canvas.getContext('2d');
  var W = 800, H = 560, R = 25, HOLE = 46, EDGE = 8, MAX_BALLS = 14;
  var img = {}, left = 5;
  ['lawn.jpg', 'ball-white.webp', 'ball-red.webp', 'hole.webp', 'hole-red.webp'].forEach(function (f) {
    var i = new Image();
    i.onload = function () { if (--left === 0) reset(); };
    i.src = 'assets/img/' + f;
    img[f.split('.')[0]] = i;
  });

  var holes = [{ c: 'white', x: 190, y: 400 }, { c: 'red', x: 630, y: 150 }];
  var balls, tilt = { x: 0, y: 0 }, keys = {}, running = false, last = 0, mistakes;

  function ball(c, x, y) { return { c: c, x: x, y: y, vx: 0, vy: 0, drop: 0, flash: 0 }; }
  function reset() {
    balls = [ball('white', 400, 130), ball('white', 520, 330), ball('red', 690, 430)];
    tilt.x = tilt.y = 0; mistakes = 0;
    say('Get the two white balls in first.');
    draw();
  }
  function say(t) { if (status.textContent !== t) status.textContent = t; }
  function count(c) { return balls.filter(function (b) { return b.c === c && !b.drop; }).length; }
  function freeSpot() {
    for (var n = 0; n < 200; n++) {
      var x = 50 + Math.random() * (W - 100), y = 50 + Math.random() * (H - 100);
      var ok = balls.every(function (b) { return Math.hypot(b.x - x, b.y - y) > R * 2.3; }) &&
               holes.every(function (h) { return Math.hypot(h.x - x, h.y - y) > HOLE + R * 2; });
      if (ok) return { x: x, y: y };
    }
    return null;
  }
  function describe() {
    var w = count('white'), r = count('red');
    if (w) say('White balls first: ' + w + ' to go.');
    else if (r) say('Now the red ball, into the red hole.');
    else say(mistakes ? 'Cleared with ' + mistakes + (mistakes === 1 ? ' mistake.' : ' mistakes.') : 'Cleared without a mistake. Three stars!');
  }
  function mistake(b) {
    mistakes++;
    b.flash = 0.8; b.vx = b.vy = 0;
    say(count('white') ? 'Too early for red! Here is one more white ball.' : 'The red ball needs the red hole. Here is one more white ball.');
  }
  function afterMistake(b) {
    var p = freeSpot(); if (p) { b.x = p.x; b.y = p.y; }
    p = freeSpot(); if (p && balls.length < MAX_BALLS) balls.push(ball('white', p.x, p.y));
  }

  function step(dt) {
    var kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    var ax = (kx || tilt.x) * 620, ay = (ky || tilt.y) * 620, damp = Math.exp(-0.9 * dt);
    balls.slice().forEach(function (b) {
      if (b.drop) { b.drop += dt; return; }
      if (b.flash) { b.flash -= dt; if (b.flash <= 0) { b.flash = 0; afterMistake(b); } return; }
      b.vx = (b.vx + ax * dt) * damp; b.vy = (b.vy + ay * dt) * damp;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < R + EDGE) { b.x = R + EDGE; b.vx = Math.abs(b.vx) * 0.5; }
      if (b.x > W - R - EDGE) { b.x = W - R - EDGE; b.vx = -Math.abs(b.vx) * 0.5; }
      if (b.y < R + EDGE) { b.y = R + EDGE; b.vy = Math.abs(b.vy) * 0.5; }
      if (b.y > H - R - EDGE) { b.y = H - R - EDGE; b.vy = -Math.abs(b.vy) * 0.5; }
      for (var i = 0; i < holes.length; i++) {
        var h = holes[i];
        if (Math.hypot(b.x - h.x, b.y - h.y) < HOLE) {
          if (b.c === 'white' || (h.c === b.c && !count('white'))) { b.drop = 0.001; b.hole = h; describe(); }
          else mistake(b);
          break;
        }
      }
    });
    for (var i = 0; i < balls.length; i++) for (var j = i + 1; j < balls.length; j++) {
      var a = balls[i], c = balls[j];
      if (a.drop || c.drop) continue;
      var dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1;
      if (d >= R * 2) continue;
      var nx = dx / d, ny = dy / d, push = (R * 2 - d) / 2;
      a.x -= nx * push; a.y -= ny * push; c.x += nx * push; c.y += ny * push;
      var v = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
      if (v > 0) { v *= 0.9; a.vx -= v * nx; a.vy -= v * ny; c.vx += v * nx; c.vy += v * ny; }
    }
    balls = balls.filter(function (b) { return b.drop < 0.23; });
  }

  function draw() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(w * H / W);
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(w / W, 0, 0, w / W, 0, 0);
    for (var x = 0; x < W; x += 420) for (var y = 0; y < H; y += 420) ctx.drawImage(img.lawn, x, y, 421, 421);
    holes.forEach(function (o) { ctx.drawImage(img[o.c === 'red' ? 'hole-red' : 'hole'], o.x - HOLE, o.y - HOLE, HOLE * 2, HOLE * 2); });
    balls.forEach(function (b) {
      var k = b.drop ? 1 - b.drop / 0.23 : 1, s = R * 2 * (160 / 109) * k, bx = b.x, by = b.y;
      if (b.drop) { bx = b.hole.x + (b.x - b.hole.x) * k; by = b.hole.y + (b.y - b.hole.y) * k; }
      ctx.globalAlpha = b.flash && Math.floor(b.flash * 10) % 2 ? 0.25 : 1;
      ctx.drawImage(img['ball-' + b.c], bx - s / 2, by - s / 2, s, s);
    });
    ctx.globalAlpha = 1;
  }

  function frame(t) {
    var dt = Math.min((t - last) / 1000, 0.032); last = t;
    step(dt); draw();
    var moving = balls.some(function (b) { return b.drop || b.flash || Math.hypot(b.vx, b.vy) > 4; });
    if (balls.length && (moving || active())) requestAnimationFrame(frame); else running = false;
  }
  function active() { return tilt.x || tilt.y || Object.keys(keys).some(function (k) { return keys[k]; }); }
  function start() { if (!running && balls && balls.length) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  // The further the pointer is from the middle of the board, the steeper the tilt.
  function point(e) {
    var r = canvas.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
    tilt.x = Math.abs(x) < 0.08 ? 0 : Math.max(-1, Math.min(1, x));
    tilt.y = Math.abs(y) < 0.08 ? 0 : Math.max(-1, Math.min(1, y));
    start();
  }
  function level() { tilt.x = tilt.y = 0; }
  canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); point(e); });
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('pointerleave', level);
  canvas.addEventListener('pointercancel', level);
  canvas.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') level(); });
  canvas.addEventListener('keydown', function (e) { if (/^Arrow/.test(e.key)) { keys[e.key] = true; e.preventDefault(); start(); } });
  canvas.addEventListener('keyup', function (e) { keys[e.key] = false; });
  canvas.addEventListener('blur', function () { keys = {}; });
  window.addEventListener('resize', function () { if (balls) draw(); });
  document.getElementById('board-reset').addEventListener('click', reset);
})();
