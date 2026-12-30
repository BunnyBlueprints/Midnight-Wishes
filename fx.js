/**
 * Canvas visual effects engine:
 * - Confetti bursts
 * - Twinkling starfield
 * - Real-time fireworks
 * - Firework particle text that spells the recipient's exact name
 */
(function () {
  const PALETTE = ["#f6c453", "#e85d4a", "#a78bfa", "#38bdf8", "#f472b6", "#34d399", "#fef08a"];

  class FXCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.particles = [];
      this.confetti = [];
      this.stars = [];
      this.nameParticles = [];
      this.mode = "idle"; // idle | stars | fireworks
      this.fireworkTimer = 0;
      this.nameText = "";
      this.rafId = null;

      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.initStars();
      this.start();
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.initStars();
      if (this.mode === "fireworks" && this.nameText) {
        this.buildNameParticles(this.nameText);
      }
    }

    initStars() {
      this.stars = [];
      const count = Math.min(90, Math.floor((this.width * this.height) / 14000));
      for (let i = 0; i < count; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height * 0.85,
          r: 0.7 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.025,
        });
      }
    }

    setMode(mode, nameText = "") {
      this.mode = mode;
      this.nameText = nameText;
      if (mode !== "fireworks") {
        this.nameParticles = [];
      } else {
        this.fireworkTimer = 0.1;
        this.buildNameParticles(nameText);
        // Launch an immediate celebratory salvo
        this.launchFirework(this.width * 0.25, this.height * 0.25);
        setTimeout(() => this.launchFirework(this.width * 0.75, this.height * 0.22), 260);
      }
    }

    buildNameParticles(text) {
      if (!text) return;
      const off = document.createElement("canvas");
      const octx = off.getContext("2d");
      const w = Math.min(this.width - 32, 860);
      const h = 150;
      off.width = w;
      off.height = h;

      const fontSize = Math.max(40, Math.min(104, Math.floor((w / Math.max(text.length, 4)) * 1.45)));
      octx.clearRect(0, 0, w, h);
      octx.fillStyle = "#ffffff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.font = `700 ${fontSize}px "Fraunces", Georgia, serif`;
      octx.fillText(text, w / 2, h / 2);

      const img = octx.getImageData(0, 0, w, h).data;
      const step = this.width < 560 ? 4 : 5;
      const startX = (this.width - w) / 2;
      const targetYCenter = this.height < 680 ? 86 : 124;
      const startY = targetYCenter - h / 2;

      const pts = [];
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const alpha = img[(y * w + x) * 4 + 3];
          if (alpha > 150) {
            pts.push({
              x: this.width / 2 + (Math.random() - 0.5) * 180,
              y: startY + h * 0.6 + (Math.random() - 0.5) * 80,
              tx: startX + x,
              ty: startY + y,
              color: Math.random() > 0.35 ? "#d8b4fe" : "#f6c453",
              size: 1.4 + Math.random() * 1.4,
              twinkle: Math.random() * Math.PI * 2,
            });
          }
        }
      }
      this.nameParticles = pts;
    }

    burstConfetti(originX = this.width / 2, originY = this.height * 0.45, count = 75) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.6;
        const speed = 3 + Math.random() * 8.5;
        this.confetti.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 5,
          color: PALETTE[i % PALETTE.length],
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.28,
          life: 1,
          decay: 0.008 + Math.random() * 0.007,
        });
      }
    }

    launchFirework(tx = this.width * (0.15 + Math.random() * 0.7), ty = this.height * (0.14 + Math.random() * 0.34)) {
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const count = 48 + Math.floor(Math.random() * 26);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = 1.6 + Math.random() * 4.4;
        this.particles.push({
          x: tx,
          y: ty,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          size: 1.5 + Math.random() * 2,
          life: 1,
          decay: 0.012 + Math.random() * 0.01,
          gravity: 0.045,
        });
      }
      if (window.SoundFX && this.mode === "fireworks") {
        window.SoundFX.playFirework();
      }
    }

    burstSparkles(x, y, count = 40) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 5.2;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: Math.random() > 0.4 ? "#f6c453" : "#e9d5ff",
          size: 1.8 + Math.random() * 2.4,
          life: 1,
          decay: 0.018 + Math.random() * 0.014,
          gravity: 0.03,
        });
      }
    }

    start() {
      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        this.update(dt);
        this.draw();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    update(dt) {
      if (this.mode === "fireworks") {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.launchFirework();
          this.fireworkTimer = 0.75 + Math.random() * 0.85;
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.life -= p.decay;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.16;
        c.vx *= 0.99;
        c.rot += c.vr;
        c.life -= c.decay;
        if (c.life <= 0 || c.y > this.height + 40) this.confetti.splice(i, 1);
      }

      for (const s of this.stars) {
        s.phase += s.speed;
      }

      for (const np of this.nameParticles) {
        np.x += (np.tx - np.x) * 0.075;
        np.y += (np.ty - np.y) * 0.075;
        np.twinkle += 0.08;
      }
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      if (this.mode === "stars" || this.mode === "fireworks") {
        for (const s of this.stars) {
          const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
          ctx.fillStyle = `rgba(255, 248, 225, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (const c of this.confetti) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (this.mode === "fireworks" && this.nameParticles.length) {
        for (const np of this.nameParticles) {
          const alpha = 0.65 + 0.35 * Math.sin(np.twinkle);
          ctx.fillStyle = np.color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(np.x, np.y, np.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  window.initFX = (canvas) => new FXCanvas(canvas);
})();
