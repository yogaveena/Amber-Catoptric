class Mirror {
  constructor({ id, x, y, angle = 0, length = 68, gearId = null, label = 'Parabolic Mirror' }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.angle = angle; // Normal direction in radians
    this.length = length;
    this.gearId = gearId;
    this.label = label;
    this.lockedByResin = false;
    this.isHit = false;
  }

  getEndpoints() {
    const tx = -Math.sin(this.angle);
    const ty = Math.cos(this.angle);
    const half = this.length / 2;
    return {
      x1: this.x - tx * half,
      y1: this.y - ty * half,
      x2: this.x + tx * half,
      y2: this.y + ty * half,
      nx: Math.cos(this.angle),
      ny: Math.sin(this.angle)
    };
  }

  rotate(delta) {
    if (this.lockedByResin) return false;
    this.angle += delta;
    return true;
  }

  containsPoint(px, py) {
    return Math.hypot(px - this.x, py - this.y) <= this.length * 0.65;
  }

  draw(ctx, isSelected, isHovered) {
    const { x1, y1, x2, y2, nx, ny } = this.getEndpoints();
    ctx.save();

    // Selection / hover halo
    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#fde047' : 'rgba(253, 224, 71, 0.5)';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.length * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Backing frame
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#5a2b0c';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x1 - nx * 3, y1 - ny * 3);
    ctx.lineTo(x2 - nx * 3, y2 - ny * 3);
    ctx.stroke();

    // Reflective golden face
    ctx.strokeStyle = this.isHit ? '#fef08a' : '#f59e0b';
    ctx.lineWidth = 5;
    if (this.isHit) {
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Normal direction indicator
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + nx * 18, this.y + ny * 18);
    ctx.stroke();

    // Center pivot
    ctx.fillStyle = this.gearId ? '#d97706' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.fill();

    if (this.lockedByResin) {
      ctx.fillStyle = 'rgba(234, 88, 12, 0.78)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fdba74';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }
}

window.Mirror = Mirror;
