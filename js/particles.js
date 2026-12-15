class ParticleSystem {
  constructor() {
    this.particles = [];
    this.dust = [];
    for (let i = 0; i < 45; i++) {
      this.dust.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 12,
        vy: -6 - Math.random() * 12,
        alpha: 0.15 + Math.random() * 0.45
      });
    }
  }

  emit(x, y, color = '#fbbf24', count = 12, speed = 80, life = 0.7) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3,
        color,
        life,
        maxLife: life
      });
    }
  }

  update(dt) {
    for (const d of this.dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < -10) d.y = 730;
      if (d.x < -10) d.x = 1290;
      if (d.x > 1290) d.x = -10;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();
    for (const d of this.dust) {
      ctx.fillStyle = `rgba(253, 224, 71, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

window.ParticleSystem = ParticleSystem;
