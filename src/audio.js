// ============================================================================
// ПИКСЕЛЬНЫЕ ЗВУКИ, МИНИ-ПЛЕЕР ПЛЕЙЛИСТА И ПЛЕЕР ГОЛОСОВЫХ СООБЩЕНИЙ
// ============================================================================

const COZY_MELODIES = [
  // Track 1: warm music-box lullaby
  [392.0, 493.88, 587.33, 493.88, 440.0, 523.25, 659.25, 523.25],
  // Track 2: dreamy autumn chord arpeggio
  [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 440.0],
  // Track 3: cozy New Year chime
  [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99],
];

export class SoundManager {
  constructor(playlist = []) {
    this.enabled = true;
    this.ctx = null;
    this.playlist = playlist;
    this.trackIndex = 0;
    this.musicPlaying = false;
    this.bgAudio = null;
    this._synthTimer = null;
    this._synthStep = 0;
    this._onTrackChange = null;
    this._suspendedByMedia = false;
  }

  onTrackChange(cb) {
    this._onTrackChange = cb;
  }

  getCurrentTrack() {
    if (!this.playlist || this.playlist.length === 0) {
      return { title: 'Уютная мелодия', artist: '', url: null };
    }
    return this.playlist[this.trackIndex % this.playlist.length];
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
    if (!this.enabled) {
      this.pauseMusic();
    } else if (this.musicPlaying) {
      this.playMusic();
    }
    return this.enabled;
  }

  toggleMusic() {
    this._suspendedByMedia = false;
    if (this.musicPlaying) {
      this.pauseMusic();
    } else {
      this.enabled = true;
      this.playMusic();
    }
    this._onTrackChange?.(this.getCurrentTrack(), this.musicPlaying);
    return this.musicPlaying;
  }

  suspendForMedia() {
    if (this.musicPlaying) {
      this._suspendedByMedia = true;
      this.musicPlaying = false;
      if (this.bgAudio) this.bgAudio.pause();
      if (this._synthTimer) {
        clearInterval(this._synthTimer);
        this._synthTimer = null;
      }
      this._onTrackChange?.(this.getCurrentTrack(), this.musicPlaying);
    }
  }

  resumeAfterMedia() {
    if (!this._suspendedByMedia || !this.enabled) return;
    this._suspendedByMedia = false;
    this.musicPlaying = true;
    if (this.bgAudio) {
      this.bgAudio.play().catch(() => {});
    } else {
      this.playMusic();
    }
    this._onTrackChange?.(this.getCurrentTrack(), this.musicPlaying);
  }

  nextTrack() {
    if (!this.playlist || this.playlist.length === 0) return;
    this.trackIndex = (this.trackIndex + 1) % this.playlist.length;
    this._synthStep = 0;
    if (this.musicPlaying) {
      this.pauseMusic();
      this.playMusic();
    }
    this._onTrackChange?.(this.getCurrentTrack(), this.musicPlaying);
  }

  startMusic() {
    if (!this.enabled) return;
    this.playMusic();
    this._onTrackChange?.(this.getCurrentTrack(), this.musicPlaying);
  }

  playMusic() {
    if (!this.enabled) return;
    this.pauseMusic();
    this.musicPlaying = true;
    const track = this.getCurrentTrack();

    if (track && track.url) {
      this.bgAudio = new Audio(track.url);
      this.bgAudio.loop = false;
      this.bgAudio.volume = 0.36;
      this.bgAudio.addEventListener('ended', () => this.nextTrack());
      this.bgAudio.play().catch(() => {});
    } else {
      // Gentle cozy music-box loop for prototype mode
      const melody = COZY_MELODIES[this.trackIndex % COZY_MELODIES.length];
      this._synthTimer = setInterval(() => {
        if (!this.enabled || !this.musicPlaying) return;
        const note = melody[this._synthStep % melody.length];
        this._tone(note, 0.55, 'sine', 0.028);
        this._synthStep++;
      }, 620);
    }
  }

  pauseMusic() {
    this.musicPlaying = false;
    if (this.bgAudio) {
      this.bgAudio.pause();
      this.bgAudio = null;
    }
    if (this._synthTimer) {
      clearInterval(this._synthTimer);
      this._synthTimer = null;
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
    this._tone(540, 0.07, 'square', 0.035);
  }

  playGiftOpen() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, 0.28, 'triangle', 0.08, i * 0.09));
  }

  playChestOpen() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => this._tone(n, 0.2, 'triangle', 0.065, i * 0.07));
  }

  playPageFlip() {
    this._tone(380, 0.06, 'sine', 0.045);
    this._tone(520, 0.06, 'sine', 0.04, 0.04);
  }

  playHeartPop() {
    this._tone(660, 0.09, 'sine', 0.06);
    this._tone(880, 0.14, 'triangle', 0.06, 0.05);
  }

  playKissChime() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, i) => this._tone(n, 0.45, 'sine', 0.075, i * 0.12));
  }

  playEasterEgg(type) {
    if (type === 'cat') {
      // Cute soft meow chime
      this._tone(740, 0.12, 'sine', 0.055);
      this._tone(920, 0.16, 'sine', 0.05, 0.09);
      this._tone(680, 0.18, 'sine', 0.04, 0.2);
    } else if (type === 'campfire') {
      // Cozy warm crackle pops
      this._tone(240, 0.05, 'triangle', 0.05);
      this._tone(360, 0.06, 'triangle', 0.045, 0.06);
      this._tone(520, 0.07, 'sine', 0.04, 0.13);
    } else {
      // Winter snowman jingle
      this._tone(880, 0.1, 'triangle', 0.05);
      this._tone(1046.5, 0.14, 'triangle', 0.05, 0.08);
    }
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
