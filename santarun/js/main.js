// Light snowfall for hero areas + footer year. No tracking, no external requests.
(function () {
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  document.querySelectorAll('canvas.snowfall').forEach(function (cv) {
    var ctx = cv.getContext('2d'), flakes = [], w, h, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(w * h / 9000);
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.6, s: .3 + Math.random() * .9, d: Math.random() * 6.28 });
    }
    function tick() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .4;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, 6.283);
      }
      ctx.fill();
      requestAnimationFrame(tick);
    }
    size(); window.addEventListener('resize', size); tick();
  });
})();
