/**
 * Soft romantic confetti — petals & tiny hearts
 */
(function () {
  const canvas = document.getElementById("confettiCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let W, H;
  let particles = [];
  let running = false;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const colors = ["#E8B4B8", "#C97B84", "#D4A5A5", "#C4A574", "#F5C6CB", "#FFF8F0"];

  function spawn(count = 80) {
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: -20 - Math.random() * H * 0.3,
        vx: (Math.random() - 0.5) * 2.5,
        vy: 1.5 + Math.random() * 3,
        size: 4 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.15,
        color: colors[Math.floor(Math.random() * colors.length)],
        type: Math.random() > 0.75 ? "heart" : "petal",
        life: 1,
      });
    }
  }

  function drawHeart(x, y, s, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(-s, -s * 0.5, -s * 0.5, -s, 0, -s * 0.4);
    ctx.bezierCurveTo(s * 0.5, -s, s, -s * 0.5, 0, s * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function drawPetal(x, y, s, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.45, s * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);

    let alive = 0;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.rot += p.vr;
      p.life -= 0.004;

      if (p.life <= 0 || p.y > H + 40) continue;
      alive++;

      ctx.globalAlpha = Math.max(0, p.life);
      if (p.type === "heart") {
        drawHeart(p.x, p.y, p.size, p.color, p.rot);
      } else {
        drawPetal(p.x, p.y, p.size, p.color, p.rot);
      }
    }
    ctx.globalAlpha = 1;

    if (alive > 0) {
      requestAnimationFrame(frame);
    } else {
      running = false;
      ctx.clearRect(0, 0, W, H);
    }
  }

  window.burstConfetti = function (count) {
    spawn(count || 90);
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  };
})();
