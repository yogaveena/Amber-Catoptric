class Gear {
  constructor({ id, x, y, radius = 44, teeth = 12, angle = 0, connections = [], label = 'Ancient Gear' }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.teeth = teeth;
    this.angle = angle;
    this.connections = connections; // [{ targetId, ratio }]
    this.label = label;
    this.lockedByResin = false;
  }

  containsPoint(px, py) {
    return Math.hypot(px - this.x, py - this.y) <= this.radius + 8;
  }

  draw(ctx, isSelected, isHovered) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#fde047' : 'rgba(253, 224, 71, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Gear teeth
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    const toothDepth = 8;
    ctx.beginPath();
    for (let i = 0; i < this.teeth; i++) {
      const a1 = (i / this.teeth) * Math.PI * 2;
      const a2 = ((i + 0.35) / this.teeth) * Math.PI * 2;
      const a3 = ((i + 0.5) / this.teeth) * Math.PI * 2;
      const a4 = ((i + 0.85) / this.teeth) * Math.PI * 2;
      const rIn = this.radius - 2;
      const rOut = this.radius + toothDepth;
      if (i === 0) ctx.moveTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
      else ctx.lineTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
      ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
      ctx.lineTo(Math.cos(a3) * rOut, Math.sin(a3) * rOut);
      ctx.lineTo(Math.cos(a4) * rIn, Math.sin(a4) * rIn);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ring
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spokes
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * this.radius * 0.6, Math.sin(a) * this.radius * 0.6);
      ctx.stroke();
    }

    if (this.lockedByResin) {
      ctx.fillStyle = 'rgba(234, 88, 12, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

class GearSystem {
  static rotateGear(gearId, delta, gears, mirrors, visited = new Set()) {
    if (visited.has(gearId)) return false;
    const gear = gears.find(g => g.id === gearId);
    if (!gear || gear.lockedByResin) return false;

    visited.add(gearId);
    gear.angle += delta;

    for (const m of mirrors) {
      if (m.gearId === gearId && !m.lockedByResin) {
        m.angle += delta;
      }
    }

    for (const conn of gear.connections) {
      GearSystem.rotateGear(conn.targetId, delta * conn.ratio, gears, mirrors, visited);
    }
    return true;
  }

  static drawConnections(ctx, gears) {
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    for (const g of gears) {
      for (const conn of g.connections) {
        const target = gears.find(t => t.id === conn.targetId);
        if (target && g.id < target.id) {
          ctx.beginPath();
          ctx.moveTo(g.x, g.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
}

window.Gear = Gear;
window.GearSystem = GearSystem;
