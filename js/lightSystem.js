class LightSystem {
  static intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const denom = dx * vy - dy * vx;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((x1 - ox) * vy - (y1 - oy) * vx) / denom;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / denom;
    if (t > 0.5 && u >= 0 && u <= 1) {
      return { t, x: ox + dx * t, y: oy + dy * t };
    }
    return null;
  }

  static intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const sqrtD = Math.sqrt(disc);
    const t1 = (-b - sqrtD) / 2;
    if (t1 > 0.5) {
      return { t: t1, x: ox + dx * t1, y: oy + dy * t1 };
    }
    return null;
  }

  static traceAll(sources, mirrors, receivers, walls, movingObstacles, hardenedResin) {
    for (const m of mirrors) m.isHit = false;
    for (const r of receivers) {
      r.active = false;
      r.hitDirections = [];
    }

    const beams = [];
    const maxBounces = 12;

    for (const src of sources) {
      let ox = src.x;
      let oy = src.y;
      let dx = Math.cos(src.angle);
      let dy = Math.sin(src.angle);

      for (let bounce = 0; bounce < maxBounces; bounce++) {
        let closest = { t: 2000, x: ox + dx * 2000, y: oy + dy * 2000, type: 'none' };

        // Check cavern bounds
        const bounds = [
          [0, 0, 1280, 0],
          [1280, 0, 1280, 720],
          [1280, 720, 0, 720],
          [0, 720, 0, 0]
        ];
        for (const [x1, y1, x2, y2] of bounds) {
          const hit = LightSystem.intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2);
          if (hit && hit.t < closest.t) closest = { ...hit, type: 'wall' };
        }

        // Check walls & moving obstacles
        for (const w of [...walls, ...movingObstacles]) {
          const segs = [
            [w.x, w.y, w.x + w.w, w.y],
            [w.x + w.w, w.y, w.x + w.w, w.y + w.h],
            [w.x + w.w, w.y + w.h, w.x, w.y + w.h],
            [w.x, w.y + w.h, w.x, w.y]
          ];
          for (const [x1, y1, x2, y2] of segs) {
            const hit = LightSystem.intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2);
            if (hit && hit.t < closest.t) closest = { ...hit, type: 'wall' };
          }
        }

        // Check hardened resin
        for (const res of hardenedResin) {
          const hit = LightSystem.intersectRayCircle(ox, oy, dx, dy, res.x, res.y, res.r);
          if (hit && hit.t < closest.t) closest = { ...hit, type: 'resin' };
        }

        // Check receivers
        for (const rec of receivers) {
          const hit = LightSystem.intersectRayCircle(ox, oy, dx, dy, rec.x, rec.y, rec.r);
          if (hit && hit.t < closest.t) {
            closest = { ...hit, type: 'receiver', obj: rec };
          }
        }

        // Check mirrors
        for (const m of mirrors) {
          const { x1, y1, x2, y2, nx, ny } = m.getEndpoints();
          const hit = LightSystem.intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2);
          if (hit && hit.t < closest.t) {
            closest = { ...hit, type: 'mirror', obj: m, nx, ny };
          }
        }

        beams.push({ x1: ox, y1: oy, x2: closest.x, y2: closest.y });

        if (closest.type === 'receiver') {
          const rec = closest.obj;
          rec.hitDirections.push(Math.atan2(dy, dx));
          rec.active = rec.requiredDirs ? rec.hitDirections.length >= rec.requiredDirs : true;
          break;
        } else if (closest.type === 'mirror') {
          const m = closest.obj;
          m.isHit = true;
          const dot = dx * closest.nx + dy * closest.ny;
          if (dot < 0) {
            dx = dx - 2 * dot * closest.nx;
            dy = dy - 2 * dot * closest.ny;
            const len = Math.hypot(dx, dy);
            dx /= len;
            dy /= len;
            ox = closest.x + dx * 0.8;
            oy = closest.y + dy * 0.8;
          } else {
            // Hit back of mirror
            break;
          }
        } else {
          break;
        }
      }
    }

    return beams;
  }

  static drawBeams(ctx, beams) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const b of beams) {
      // Outer glow
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      // Core beam
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

window.LightSystem = LightSystem;
