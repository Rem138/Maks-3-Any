// ============================================================================
// ЛЁГКИЕ ПИКСЕЛЬНЫЕ ЗВУКИ И ПЛЕЕР ГОЛОСОВЫХ СООБЩЕНИЙ
// ============================================================================

export class SoundManager {
  constructor(bgMusicUrl = null) {
    this.enabled = true;
    this.ctx = null;
    this.bgAudio = bgMusicUrl ? new Audio(bgMusicUrl) : null;
    if (this.bgAudio) {
      this.bgAudio.loop = true;
      this.bgAudio.volume = 0.35;
    }
  }

  _ensureCtx() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.bgAudio) {
      if (this.enabled) this.bgAudio.play().catch(() => {});
      else this.bgAudio.pause();
    }
    return this.enabled;
  }

  startMusic() {
    if (this.enabled && this.bgAudio) {
      this.bgAudio.play().catch(() => {});
    }
  }

  _tone(freq, duration, type = 'triangle', gainVal = 0.08, delay = 0) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._tone(540, 0.07, 'square', 0.04);
  }

  playGiftOpen() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, 0.28, 'triangle', 0.09, i * 0.09));
  }

  playChestOpen() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => this._tone(n, 0.2, 'triangle', 0.07, i * 0.07));
  }

  playPageFlip() {
    this._tone(380, 0.06, 'sine', 0.05);
    this._tone(520, 0.06, 'sine', 0.04, 0.04);
  }
}

export class VoicePlayer {
  constructor(barEl, playBtn, waveEl, timeEl) {
    this.barEl = barEl;
    this.playBtn = playBtn;
    this.waveEl = waveEl;
    this.timeEl = timeEl;
    this.audio = null;
    this.isPlaying = false;
    this.demoTimer = null;
    this.demoProgress = 0;
    this.bars = [];

    this._buildWaveBars();
    this.playBtn.addEventListener('click', () => this.toggle());
  }

  _buildWaveBars() {
    this.waveEl.innerHTML = '';
    this.bars = [];
    const heights = [30, 55, 80, 45, 95, 65, 40, 85, 100, 60, 35, 75, 90, 50, 70, 85, 40, 60, 80, 45, 65, 35, 55, 75];
    for (const h of heights) {
      const span = document.createElement('span');
      span.className = 'voice-bar__bar';
      span.style.height = `${h}%`;
      this.waveEl.appendChild(span);
      this.bars.push(span);
    }
  }

  load(voiceConfig) {
    this.stop();
    if (!voiceConfig || !voiceConfig.enabled) {
      this.barEl.hidden = true;
      return;
    }
    this.barEl.hidden = false;
    this.voiceConfig = voiceConfig;
    this.timeEl.textContent = voiceConfig.duration || '0:15';
    this.audio = voiceConfig.url ? new Audio(voiceConfig.url) : null;
    if (this.audio) {
      this.audio.addEventListener('timeupdate', () => {
        if (!this.audio.duration) return;
        this._paintProgress(this.audio.currentTime / this.audio.duration);
      });
      this.audio.addEventListener('ended', () => this.stop());
    }
  }

  _paintProgress(ratio) {
    const activeCount = Math.floor(ratio * this.bars.length);
    this.bars.forEach((b, idx) => {
      b.classList.toggle('voice-bar__bar--active', idx <= activeCount && ratio > 0);
    });
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.play();
    }
  }

  play() {
    this.isPlaying = true;
    this.playBtn.textContent = '❚❚';
    if (this.audio) {
      this.audio.play().catch(() => {});
    } else {
      // Demo playback animation for prototype mode
      this.demoProgress = 0;
      clearInterval(this.demoTimer);
      this.demoTimer = setInterval(() => {
        this.demoProgress += 0.04;
        this._paintProgress(this.demoProgress);
        if (this.demoProgress >= 1) {
          this.stop();
        }
      }, 150);
    }
  }

  stop() {
    this.isPlaying = false;
    this.playBtn.textContent = '▶';
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    clearInterval(this.demoTimer);
    this._paintProgress(0);
  }
}
