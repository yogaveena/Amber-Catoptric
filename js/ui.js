class UIManager {
  constructor(engine) {
    this.engine = engine;
    this.storageKey = 'g0949_amber_catoptric_v1';
    this.progress = this.loadProgress();
    this.bindElements();
    this.bindEvents();
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { unlockedLevel: 1, stars: {}, bestTime: {} };
  }

  saveProgress() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.progress));
    } catch (e) {}
  }

  bindElements() {
    this.hud = document.getElementById('hud');
    this.menuMain = document.getElementById('menu-main');
    this.menuLevels = document.getElementById('menu-levels');
    this.menuHowto = document.getElementById('menu-howto');
    this.menuSettings = document.getElementById('menu-settings');
    this.menuPause = document.getElementById('menu-pause');
    this.menuVictory = document.getElementById('menu-victory');
    this.menuGameover = document.getElementById('menu-gameover');
    this.tooltip = document.getElementById('tooltip');
  }

  bindEvents() {
    document.getElementById('btn-start').onclick = () => this.engine.startLevel(this.progress.unlockedLevel - 1);
    document.getElementById('btn-levels').onclick = () => this.showLevelSelect();
    document.getElementById('btn-howto').onclick = () => this.showScreen('howto');
    document.getElementById('btn-settings').onclick = () => this.showScreen('settings');

    document.getElementById('btn-levels-back').onclick = () => this.showScreen('main');
    document.getElementById('btn-howto-back').onclick = () => this.showScreen('main');
    document.getElementById('btn-settings-back').onclick = () => this.showScreen('main');

    document.getElementById('btn-hud-restart').onclick = () => this.engine.restartLevel();
    document.getElementById('btn-hud-pause').onclick = () => this.engine.togglePause();

    document.getElementById('btn-resume').onclick = () => this.engine.togglePause();
    document.getElementById('btn-pause-restart').onclick = () => this.engine.restartLevel();
    document.getElementById('btn-pause-main').onclick = () => this.engine.returnToMenu();

    document.getElementById('btn-next-level').onclick = () => this.engine.nextLevel();
    document.getElementById('btn-replay-level').onclick = () => this.engine.restartLevel();
    document.getElementById('btn-victory-main').onclick = () => this.engine.returnToMenu();

    document.getElementById('btn-gameover-restart').onclick = () => this.engine.restartLevel();
    document.getElementById('btn-gameover-main').onclick = () => this.engine.returnToMenu();

    const volMusic = document.getElementById('vol-music');
    const volSfx = document.getElementById('vol-sfx');
    volMusic.oninput = () => {
      document.getElementById('vol-music-val').textContent = `${volMusic.value}%`;
      this.engine.audio.setMusicVolume(volMusic.value / 100);
    };
    volSfx.oninput = () => {
      document.getElementById('vol-sfx-val').textContent = `${volSfx.value}%`;
      this.engine.audio.setSfxVolume(volSfx.value / 100);
    };
    document.getElementById('btn-reset-progress').onclick = () => {
      this.progress = { unlockedLevel: 1, stars: {}, bestTime: {} };
      this.saveProgress();
      this.showLevelSelect();
    };
  }

  hideAllScreens() {
    [this.menuMain, this.menuLevels, this.menuHowto, this.menuSettings, this.menuPause, this.menuVictory, this.menuGameover].forEach(el => el.classList.add('hidden'));
  }

  showScreen(name) {
    this.hideAllScreens();
    if (name === 'main') {
      this.hud.classList.add('hidden');
      this.menuMain.classList.remove('hidden');
    } else if (name === 'levels') {
      this.menuLevels.classList.remove('hidden');
    } else if (name === 'howto') {
      this.menuHowto.classList.remove('hidden');
    } else if (name === 'settings') {
      this.menuSettings.classList.remove('hidden');
    } else if (name === 'pause') {
      this.menuPause.classList.remove('hidden');
    } else if (name === 'victory') {
      this.menuVictory.classList.remove('hidden');
    } else if (name === 'gameover') {
      this.menuGameover.classList.remove('hidden');
    } else if (name === 'playing') {
      this.hud.classList.remove('hidden');
    }
  }

  showLevelSelect() {
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';
    const icons = ['☀', '⚙', '💧', '⚖', '✦'];
    window.LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= this.progress.unlockedLevel;
      const card = document.createElement('div');
      card.className = `level-card ${unlocked ? '' : 'locked'}`;
      const stars = this.progress.stars[lvl.id] || 0;
      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const best = this.progress.bestTime[lvl.id] ? `${this.progress.bestTime[lvl.id].toFixed(1)}s` : '--';
      card.innerHTML = `
        <div class="level-thumb" style="background: linear-gradient(135deg, ${lvl.theme.bgTop}, ${lvl.theme.bgBot});">${unlocked ? icons[idx] : '🔒'}</div>
        <div class="level-card-num">LEVEL ${lvl.id}</div>
        <div class="level-card-title">${lvl.name}</div>
        <div class="level-card-stars">${starStr}</div>
        <div class="level-card-best">Best: ${best}</div>
      `;
      if (unlocked) {
        card.onclick = () => this.engine.startLevel(idx);
      }
      grid.appendChild(card);
    });
    this.showScreen('levels');
  }

  updateHUD(level, activeCount, totalCount, moves, resinCount, selectedLabel) {
    document.getElementById('hud-level-num').textContent = `LEVEL ${level.id}`;
    document.getElementById('hud-level-name').textContent = level.name;
    document.getElementById('hud-objective').textContent = level.objective;
    document.getElementById('hud-receivers').textContent = `${activeCount} / ${totalCount}`;
    document.getElementById('hud-moves').textContent = moves;
    document.getElementById('hud-resin').textContent = level.emitters.length === 0 ? 'NONE' : (resinCount > 0 ? `${resinCount} HIT` : 'ACTIVE');
    document.getElementById('hud-selection').textContent = selectedLabel || 'No mechanism selected';

    const tut = document.getElementById('hud-tutorial');
    if (level.tutorial) {
      tut.classList.remove('hidden');
      document.getElementById('hud-tutorial-text').textContent = level.tutorial;
    } else {
      tut.classList.add('hidden');
    }
  }

  showVictory(level, timeSec, moves, resinHits) {
    let stars = 1;
    if (moves <= level.parMoves && resinHits === 0) stars = 3;
    else if (moves <= level.parMoves * 1.5) stars = 2;

    if (level.id >= this.progress.unlockedLevel && level.id < window.LEVELS.length) {
      this.progress.unlockedLevel = level.id + 1;
    }
    this.progress.stars[level.id] = Math.max(this.progress.stars[level.id] || 0, stars);
    if (!this.progress.bestTime[level.id] || timeSec < this.progress.bestTime[level.id]) {
      this.progress.bestTime[level.id] = timeSec;
    }
    this.saveProgress();

    document.getElementById('victory-tag').textContent = level.isFinal ? 'FINAL VICTORY' : 'CHAMBER UNLOCKED';
    document.getElementById('victory-title').textContent = level.isFinal ? 'THE HEART OF AMBER HAS AWAKENED!' : `LEVEL ${level.id} COMPLETE`;
    document.getElementById('victory-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    document.getElementById('stat-time').textContent = `${timeSec.toFixed(1)}s`;
    document.getElementById('stat-moves').textContent = moves;
    document.getElementById('stat-resin').textContent = resinHits;

    const nextBtn = document.getElementById('btn-next-level');
    nextBtn.style.display = level.isFinal ? 'none' : 'block';
    this.showScreen('victory');
  }

  showTooltip(text, x, y) {
    if (!text) {
      this.tooltip.classList.add('hidden');
      return;
    }
    this.tooltip.textContent = text;
    this.tooltip.style.left = `${x + 14}px`;
    this.tooltip.style.top = `${y + 14}px`;
    this.tooltip.classList.remove('hidden');
  }
}

window.UIManager = UIManager;
