class HazardSystem {
  constructor(emitters = [], safeZones = []) {
    this.emitters = emitters.map(e => ({ ...e, timer: e.delay || 0 }));
    this.safeZones = safeZones;
    this.drops = [];
    this.hardened = [];
    this.collisions = 0;
  }

  update(dt, mirrors, gears, walls, audio, particles) {
    let criticalBlocked = false;

    for (const em of this.emitters) {
      em.timer += dt;
      if (em.timer >= em.interval) {
        em.timer = 0;
        this.drops.push({
          x: em.x,
          y: em.y,
          vy: em.speed || 110,
          r: 8
        });
        if (audio) audio.playResinDrip();
      }
    }

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.y += d.vy * dt;

      // Check safe zones
      let absorbed = false;
      for (const sz of this.safeZones) {
        if (d.x >= sz.x && d.x <= sz.x + sz.w && d.y >= sz.y && d.y <= sz.y + sz.h) {
          this.drops.splice(i, 1);
          absorbed = true;
          if (particles) particles.emit(d.x, d.y, '#fb923c', 6, 40, 0.4);
          break;
        }
      }
      if (absorbed) continue;

      // Check mirror collision
      let hitSomething = false;
      for (const m of mirrors) {
        if (Math.hypot(d.x - m.x, d.y - m.y) < 26) {
          m.lockedByResin = true;
          this.hardened.push({ x: d.x, y: d.y, r: 16 });
          this.collisions++;
          criticalBlocked = true;
          hitSomething = true;
          break;
        }
      }

      // Check walls or floor
      if (!hitSomething) {
        for (const w of walls) {
          if (d.x >= w.x && d.x <= w.x + w.w && d.y + d.r >= w.y && d.y - d.r <= w.y + w.h) {
            this.hardened.push({ x: d.x, y: w.y - 6, r: 15 });
            hitSomething = true;
            break;
          }
        }
      }

      if (!hitSomething && d.y >= 690) {
        this.hardened.push({ x: d.x, y: 690, r: 14 });
        hitSomething = true;
      }

      if (hitSomething) {
        this.drops.splice(i, 1);
        if (audio) audio.playResinHarden();
        if (particles) particles.emit(d.x, d.y, '#ea580c', 10, 60, 0.5);
      }
    }

    return criticalBlocked;
  }

  draw(ctx) {
    ctx.save();

    // Safe zones
    for (const sz of this.safeZones) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 2;
      ctx.fillRect(sz.x, sz.y, sz.w, sz.h);
      ctx.strokeRect(sz.x, sz.y, sz.w, sz.h);
    }

    // Ceiling emitters with warning glow
    for (const em of this.emitters) {
      const warn = Math.max(0, (em.timer / em.interval) - 0.65) / 0.35;
      ctx.fillStyle = warn > 0 ? `rgba(251, 146, 60, ${0.4 + warn * 0.6})` : '#7c2d12';
      ctx.beginPath();
      ctx.arc(em.x, em.y, 10 + warn * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Falling drops
    for (const d of this.drops) {
      ctx.fillStyle = '#f97316';
      ctx.shadowColor = '#ea580c';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Hardened resin
    for (const h of this.hardened) {
      ctx.fillStyle = 'rgba(154, 52, 18, 0.9)';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

window.HazardSystem = HazardSystem;
