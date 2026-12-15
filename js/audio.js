class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicVol = 0.55;
    this.sfxVol = 0.75;
    this.musicTimer = null;
    this.musicStep = 0;
    this.intensity = 1;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMusicVolume(v) {
    this.musicVol = Math.max(0, Math.min(1, v));
  }

  setSfxVolume(v) {
    this.sfxVol = Math.max(0, Math.min(1, v));
  }

  playTone(freq, duration, type = 'sine', vol = 0.2, slideTo = null) {
    if (!this.ctx || this.sfxVol <= 0.01) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(vol * this.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playMirrorRotate() {
    this.init();
    this.playTone(320, 0.07, 'triangle', 0.14, 410);
  }

  playGearTurn() {
    this.init();
    this.playTone(140, 0.12, 'sawtooth', 0.09, 110);
  }

  playReceiverActivate() {
    this.init();
    this.playTone(523.25, 0.25, 'sine', 0.22);
    setTimeout(() => this.playTone(659.25, 0.3, 'sine', 0.2), 70);
    setTimeout(() => this.playTone(783.99, 0.4, 'triangle', 0.22), 140);
  }

  playResinDrip() {
    this.init();
    this.playTone(480, 0.09, 'sine', 0.08, 220);
  }

  playResinHarden() {
    this.init();
    this.playTone(160, 0.18, 'square', 0.1, 85);
  }

  playGateOpen() {
    this.init();
    this.playTone(220, 0.5, 'triangle', 0.22, 440);
  }

  playVictory() {
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.45, 'triangle', 0.22), i * 110);
    });
  }

  startMusic(levelIndex = 0) {
    this.init();
    this.intensity = 1 + levelIndex * 0.25;
    if (this.musicTimer) clearInterval(this.musicTimer);
    const scale = [220, 261.63, 293.66, 329.63, 392.0, 440];
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.musicVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const note = scale[(this.musicStep * 2 + Math.floor(this.musicStep / 3)) % scale.length];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note * 0.5, now);
      gain.gain.setValueAtTime(0.05 * this.musicVol * Math.min(1.5, this.intensity), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.95);
      this.musicStep++;
    }, Math.max(420, 850 - levelIndex * 90));
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

window.AudioManager = AudioManager;
