class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = new window.AudioManager();
    this.particles = new window.ParticleSystem();
    this.ui = new window.UIManager(this);

    this.state = 'menu'; // menu, playing, paused, victory, gameover
    this.levelIndex = 0;
    this.level = null;
    this.mirrors = [];
    this.gears = [];
    this.receivers = [];
    this.walls = [];
    this.movingObstacles = [];
    this.hazards = null;
    this.beams = [];

    this.selected = null; // { type: 'mirror'|'gear', obj }
    this.hovered = null;
    this.isDragging = false;
    this.moves = 0;
    this.elapsed = 0;
    this.shake = 0;
    this.seqIndex = 1;
    this.lastTime = 0;

    this.bindInput();
  }

  bindInput() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * 1280,
        y: ((e.clientY - rect.top) / rect.height) * 720,
        rawX: e.clientX - rect.left,
        rawY: e.clientY - rect.top
      };
    };

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.state !== 'playing') return;
      const pos = getPos(e);
      let found = null;
      for (const m of this.mirrors) {
        if (m.containsPoint(pos.x, pos.y)) {
          found = { type: 'mirror', obj: m };
          break;
        }
      }
      if (!found) {
        for (const g of this.gears) {
          if (g.containsPoint(pos.x, pos.y)) {
            found = { type: 'gear', obj: g };
            break;
          }
        }
      }
      if (found) {
        this.selected = found;
        this.isDragging = true;
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.state !== 'playing') return;
      const pos = getPos(e);
      if (this.isDragging && this.selected) {
        const obj = this.selected.obj;
        const targetAngle = Math.atan2(pos.y - obj.y, pos.x - obj.x);
        const diff = Math.atan2(Math.sin(targetAngle - obj.angle), Math.cos(targetAngle - obj.angle));
        if (Math.abs(diff) > 0.04) {
          this.rotateSelected(diff * 0.5);
        }
      }

      // Hover tooltip
      let tip = null;
      this.hovered = null;
      for (const m of this.mirrors) {
        if (m.containsPoint(pos.x, pos.y)) {
          this.hovered = m;
          tip = `${m.label}${m.lockedByResin ? ' (JAMMED)' : ''}`;
          break;
        }
      }
      if (!tip) {
        for (const g of this.gears) {
          if (g.containsPoint(pos.x, pos.y)) {
            this.hovered = g;
            tip = `${g.label} (${g.connections.length} link${g.connections.length === 1 ? '' : 's'})`;
            break;
          }
        }
      }
      if (!tip) {
        for (const r of this.receivers) {
          if (Math.hypot(pos.x - r.x, pos.y - r.y) <= r.r + 6) {
            tip = `${r.label} ${r.active ? '✓' : ''}`;
            break;
          }
        }
      }
      this.ui.showTooltip(tip, pos.rawX, pos.rawY);
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.state === 'playing' || this.state === 'paused') this.togglePause();
        return;
      }
      if (this.state !== 'playing') return;
      const k = e.key.toLowerCase();
      if (k === 'r') {
        this.restartLevel();
      } else if (k === 'a' || e.key === 'ArrowLeft') {
        this.rotateSelected(-0.09);
      } else if (k === 'd' || e.key === 'ArrowRight') {
        this.rotateSelected(0.09);
      } else if (k === 'w' || e.key === 'ArrowUp') {
        this.cycleSelection(1);
      } else if (k === 's' || e.key === 'ArrowDown') {
        this.cycleSelection(-1);
      } else if (e.key === ' ') {
        e.preventDefault();
        this.rotateSelected(Math.PI / 8);
      }
    });
  }

  cycleSelection(dir) {
    const items = [
      ...this.mirrors.map(m => ({ type: 'mirror', obj: m })),
      ...this.gears.map(g => ({ type: 'gear', obj: g }))
    ];
    if (items.length === 0) return;
    let idx = items.findIndex(i => this.selected && i.obj === this.selected.obj);
    idx = (idx + dir + items.length) % items.length;
    this.selected = items[idx];
  }

  rotateSelected(delta) {
    if (!this.selected) return;
    const { type, obj } = this.selected;
    let moved = false;
    if (type === 'mirror') {
      if (obj.gearId) {
        moved = window.GearSystem.rotateGear(obj.gearId, delta, this.gears, this.mirrors);
        if (moved) this.audio.playGearTurn();
      } else {
        moved = obj.rotate(delta);
        if (moved) this.audio.playMirrorRotate();
      }
    } else if (type === 'gear') {
      moved = window.GearSystem.rotateGear(obj.id, delta, this.gears, this.mirrors);
      if (moved) this.audio.playGearTurn();
    }
    if (moved) {
      this.moves++;
    }
  }

  startLevel(index) {
    this.levelIndex = Math.max(0, Math.min(window.LEVELS.length - 1, index));
    const data = window.LEVELS[this.levelIndex];
    this.level = data;
    this.mirrors = data.mirrors.map(m => new window.Mirror(m));
    this.gears = data.gears.map(g => new window.Gear(g));
    this.receivers = data.receivers.map(r => ({ ...r, active: false, hitDirections: [] }));
    this.walls = data.walls.map(w => ({ ...w }));
    this.movingObstacles = data.movingObstacles.map(o => ({ ...o }));
    this.hazards = new window.HazardSystem(data.emitters, data.safeZones);
    this.selected = this.mirrors.length ? { type: 'mirror', obj: this.mirrors[0] } : null;
    this.moves = 0;
    this.elapsed = 0;
    this.seqIndex = 1;
    this.state = 'playing';
    this.ui.showScreen('playing');
    this.audio.startMusic(this.levelIndex);
  }

  restartLevel() {
    this.startLevel(this.levelIndex);
  }

  nextLevel() {
    if (this.levelIndex + 1 < window.LEVELS.length) {
      this.startLevel(this.levelIndex + 1);
    } else {
      this.returnToMenu();
    }
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.ui.showScreen('pause');
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.ui.showScreen('playing');
    }
  }

  returnToMenu() {
    this.state = 'menu';
    this.audio.stopMusic();
    this.ui.showScreen('main');
  }

  update(dt) {
    this.particles.update(dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 20);

    if (this.state !== 'playing') return;
    this.elapsed += dt;

    // Update moving obstacles
    for (const o of this.movingObstacles) {
      o.y = o.baseY + Math.sin(this.elapsed * o.speed) * o.amp;
    }

    // Update hazards
    const blocked = this.hazards.update(dt, this.mirrors, this.gears, this.walls, this.audio, this.particles);
    if (blocked) {
      this.shake = 6;
      this.state = 'gameover';
      this.ui.showScreen('gameover');
      return;
    }

    // Trace light
    const prevActive = new Set(this.receivers.filter(r => r.active).map(r => r.id));
    this.beams = window.LightSystem.traceAll(
      this.level.sources,
      this.mirrors,
      this.receivers,
      this.walls,
      this.movingObstacles,
      this.hazards.hardened
    );

    for (const r of this.receivers) {
      if (r.active && !prevActive.has(r.id)) {
        this.audio.playReceiverActivate();
        this.particles.emit(r.x, r.y, '#fde047', 18, 110, 0.8);
      }
    }

    // Check win condition
    let won = false;
    if (this.level.requiresOrder) {
      const nextRec = this.receivers.find(r => r.order === this.seqIndex);
      if (nextRec && nextRec.active) {
        this.seqIndex++;
      }
      won = this.seqIndex > this.receivers.length;
    } else {
      won = this.receivers.every(r => r.active);
    }

    const activeCount = this.receivers.filter(r => r.active).length;
    this.ui.updateHUD(
      this.level,
      activeCount,
      this.receivers.length,
      this.moves,
      this.hazards.collisions,
      this.selected ? this.selected.obj.label : null
    );

    if (won) {
      this.state = 'victory';
      this.shake = this.level.isFinal ? 10 : 4;
      this.audio.playGateOpen();
      this.audio.playVictory();
      this.particles.emit(640, 360, '#fde047', 45, 220, 1.4);
      this.ui.showVictory(this.level, this.elapsed, this.moves, this.hazards.collisions);
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // Background
    const theme = this.level ? this.level.theme : { bgTop: '#231206', bgBot: '#0f0702' };
    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Subtle cavern grid
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 1280; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 720);
      ctx.stroke();
    }
    for (let y = 0; y < 720; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
    }

    if (this.level) {
      window.GearSystem.drawConnections(ctx, this.gears);
      for (const g of this.gears) {
        g.draw(ctx, this.selected && this.selected.obj === g, this.hovered === g);
      }

      // Walls & Moving Obstacles
      ctx.fillStyle = '#3b1c0a';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      for (const w of this.walls) {
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeRect(w.x, w.y, w.w, w.h);
      }
      ctx.fillStyle = '#78350f';
      for (const o of this.movingObstacles) {
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeRect(o.x, o.y, o.w, o.h);
      }

      // Light beams
      window.LightSystem.drawBeams(ctx, this.beams);

      // Sources
      for (const s of this.level.sources) {
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Receivers
      for (const r of this.receivers) {
        ctx.save();
        ctx.fillStyle = r.active ? '#fde047' : '#451a03';
        ctx.strokeStyle = r.active ? '#fef9c3' : '#f59e0b';
        ctx.lineWidth = 3;
        if (r.active) {
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = r.isReactor ? 30 : 18;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (r.order) {
          ctx.fillStyle = r.active ? '#1a0d04' : '#fde68a';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(r.order, r.x, r.y);
        }
        ctx.restore();
      }

      // Mirrors
      for (const m of this.mirrors) {
        m.draw(ctx, this.selected && this.selected.obj === m, this.hovered === m);
      }

      // Hazards
      this.hazards.draw(ctx);
    }

    this.particles.draw(ctx);
    ctx.restore();
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0.016);
    this.lastTime = timestamp;
    this.update(dt);
    this.draw();
    requestAnimationFrame((t) => this.loop(t));
  }

  start() {
    requestAnimationFrame((t) => {
      this.lastTime = t;
      this.loop(t);
    });
  }
}

window.GameEngine = GameEngine;
