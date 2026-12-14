/*
  Decorative canvas animation for notes.html.
  The script creates moving points, joins nearby points with faint lines, responds
  to browser resizing and the selected theme, and honours reduced-motion settings.
*/
// Lightweight ambient particle network for the gallery hero background.
(function particles() {
  // The canvas is optional, so pages without it safely skip the animation.
  const canvas = document.getElementById("particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  // The 2D canvas context provides the drawing operations used by the animation.
  let w, h, points;
  // w/h hold viewport dimensions and points holds every dot's position plus velocity.

  // These constants control the number of dots and the maximum distance for a connecting line.
  const COUNT = 46;
  const LINK_DIST = 130;

  function resize() {
    // Resize the canvas drawing buffer to prevent the background from being stretched.
    // Match the canvas drawing buffer to the current browser viewport.
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function init() {
    // Give every particle a random starting position and a small movement direction.
    // Create dots with random positions and subtle random movement.
    resize();
    points = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function tick() {
    // Clear the previous frame before redrawing the moving network.
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    // Select colours that remain visible against the currently active theme.
    const dot = isLight ? "rgba(19,26,31,0.35)" : "rgba(238,242,236,0.5)";
    const line = isLight ? "rgba(19,26,31,0.08)" : "rgba(238,242,236,0.08)";

    points.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      // Reverse movement at an edge so dots bounce inside the viewport.
    });

    // Connect each pair of nearby dots to create the network effect.
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const dist = Math.hypot(dx, dy);
        // Calculate the Euclidean distance used to decide whether to draw a connecting line.
        if (dist < LINK_DIST) {
          ctx.strokeStyle = line;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = dot;
    points.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Request the next frame; the browser schedules this efficiently for screen refreshes.
    requestAnimationFrame(tick);
  }

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Respect accessibility preferences by not starting continuous motion when it is disabled.
    init();
    window.addEventListener("resize", resize);
    requestAnimationFrame(tick);
  }
})();
