// ============================================================================
// УЮТНЫЙ ЖИВОЙ ПИКСЕЛЬНЫЙ МИР, ПЕРСОНАЖИ (МАКСИМ И АНЯ) И СЕЗОННАЯ КАРТА
// ============================================================================

const SEASON_PALETTES = {
  'spring-early': {
    ground1: '#c6d1cb',
    ground2: '#b7c5be',
    path: '#c4b199',
    pathBorder: '#857462',
    tree1: '#4c7559',
    tree2: '#355741',
    ambientTint: 'rgba(255, 214, 158, 0.08)',
    particle: 'snow-light',
  },
  spring: {
    ground1: '#86ba79',
    ground2: '#77ab6a',
    path: '#dec7a0',
    pathBorder: '#9c8462',
    tree1: '#4a9456',
    tree2: '#32703d',
    ambientTint: 'rgba(255, 224, 170, 0.09)',
    particle: 'petals',
  },
  'spring-bloom': {
    ground1: '#80bf75',
    ground2: '#70b065',
    path: '#e3cca4',
    pathBorder: '#9f8760',
    tree1: '#f0a2b8',
    tree2: '#d47492',
    ambientTint: 'rgba(255, 205, 180, 0.11)',
    particle: 'petals',
  },
  summer: {
    ground1: '#68b05d',
    ground2: '#59a14f',
    path: '#e5cd9a',
    pathBorder: '#a88e5d',
    tree1: '#378742',
    tree2: '#25662f',
    ambientTint: 'rgba(255, 212, 130, 0.12)',
    particle: 'fireflies',
  },
  'summer-late': {
    ground1: '#85b058',
    ground2: '#769f4b',
    path: '#e0c08b',
    pathBorder: '#9e8252',
    tree1: '#598a3b',
    tree2: '#3c6626',
    ambientTint: 'rgba(255, 188, 110, 0.14)',
    particle: 'fireflies',
  },
  autumn: {
    ground1: '#bf9352',
    ground2: '#ad8244',
    path: '#c9a982',
    pathBorder: '#85694b',
    tree1: '#d96e2c',
    tree2: '#a34419',
    ambientTint: 'rgba(255, 168, 92, 0.15)',
    particle: 'leaves',
  },
  'autumn-late': {
    ground1: '#9b968e',
    ground2: '#8c8880',
    path: '#b09e88',
    pathBorder: '#736455',
    tree1: '#8f5938',
    tree2: '#633b24',
    ambientTint: 'rgba(255, 185, 128, 0.12)',
    particle: 'snow-light',
  },
  winter: {
    ground1: '#cedae6',
    ground2: '#bfcedd',
    path: '#b5bac7',
    pathBorder: '#7b8394',
    tree1: '#2b5e47',
    tree2: '#1b4030',
    ambientTint: 'rgba(255, 200, 140, 0.11)',
    particle: 'snow',
  },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpColor(c1, c2, t) {
  const [r1, g1, b1] = hexToRgb(c1);
  const [r2, g2, b2] = hexToRgb(c2);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
}

export class PixelWorld {
  constructor(canvas, config, chapters, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.config = config;
    this.chapters = chapters;
    this.callbacks = callbacks;

    this.stopSpacing = 360;
    this.startX = 220;
    this.baseY = 260;

    // 0 = start, 1..N = chapters, N+1 = finale gift
    this.stops = [];
    const totalNodes = chapters.length + 2;
    for (let i = 0; i < totalNodes; i++) {
      const x = this.startX + i * this.stopSpacing;
      const wave = i === 0 ? 0 : Math.sin(i * 1.05) * 58;
      const y = this.baseY + wave;
      this.stops.push({ x, y, index: i });
    }

    this.worldWidth = this.stops[this.stops.length - 1].x + 340;
    this.worldHeight = 560;

    this.mode = 'title'; // 'title' | 'map' | 'flyover'
    this.currentStop = 0;
    this.targetStop = 0;
    this.playerX = this.stops[0].x;
    this.playerY = this.stops[0].y;
    this.isWalking = false;
    this.walkDir = 1;
    this.walkPhase = 0;
    this.cameraX = this.playerX;
    this.cameraY = this.playerY;
    this.zoom = 1;

    this.dialogueText = config.introDialogue;
    this.completedChapters = new Set();
    this.flyoverProgress = 0;

    this.props = this._generateProps();
    this.garlands = this._generateGarlands();
    this.particles = this._generateParticles(85);
    this.birds = this._generateBirds(6);
    this.butterflies = this._generateButterflies(10);

    // Interactive easter egg popups & spark bursts
    this.eggBubbles = [];
    this.burstSparks = [];
    this.eggCounters = { cat: 0, campfire: 0, snowman: 0 };

    this._time = 0;
    this._lastTs = 0;
    this._raf = null;

    this._bindEvents();
    this.resize();
  }

  _seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  _generateProps() {
    const props = [];
    for (let i = 0; i < this.stops.length; i++) {
      const s = this.stops[i];
      const season = this._seasonForStop(i);

      // Cozy cottages with smoking chimneys
      if (i === 0 || i === 2 || i === 5 || i === 8 || i === this.stops.length - 1) {
        props.push({
          type: 'house',
          x: s.x - 108,
          y: s.y - 112,
          season,
          seed: i * 13,
        });
        // A cozy black cat sitting near some cottages!
        if (i === 0 || i === 5 || i === this.stops.length - 1) {
          props.push({
            type: 'cat',
            x: s.x - 62,
            y: s.y - 78,
            season,
            seed: i * 19,
          });
        }
      }

      // Warm street lamp near each stop
      props.push({
        type: 'lamp',
        x: s.x - 64,
        y: s.y - 30,
        season,
      });

      // Cozy wooden bench or campfire on alternating stops
      if (i % 2 === 1 && i < this.stops.length - 1) {
        props.push({
          type: 'bench',
          x: s.x - 18,
          y: s.y + 44,
          season,
        });
      } else if (i > 0 && i % 2 === 0 && i < this.stops.length - 1) {
        props.push({
          type: 'campfire',
          x: s.x - 36,
          y: s.y + 52,
          season,
          seed: i * 29,
        });
      }

      // Snowman in winter zones (outside finale heart clearing)
      if ((season === 'winter' || season === 'spring-early') && i < this.stops.length - 1) {
        props.push({
          type: 'snowman',
          x: s.x + 88,
          y: s.y + 46,
          season,
        });
      }

      // Trees & cozy pines (with fairy lights in winter!)
      // Around the finale stop, leave a clean clearing for the heart of Christmas trees
      const isFinale = i === this.stops.length - 1;
      for (let t = 0; t < (isFinale ? 3 : 8); t++) {
        const r1 = this._seeded(i * 31 + t * 7 + 1);
        const r2 = this._seeded(i * 31 + t * 7 + 2);
        const r3 = this._seeded(i * 31 + t * 7 + 3);
        const tx = isFinale ? s.x - 175 + r1 * 85 : s.x - 160 + r1 * 340;
        const above = r2 > 0.48;
        const ty = above ? s.y - 90 - r3 * 130 : s.y + 82 + r3 * 115;
        props.push({
          type: season === 'winter' ? 'pine' : r3 > 0.52 ? 'pine' : 'tree',
          x: tx,
          y: ty,
          scale: 0.85 + r1 * 0.38,
          season,
          decorated: season === 'winter' && t % 2 === 0,
          seed: i * 17 + t,
        });
      }

      // Heart made of glowing Christmas trees around the final 2027 gift!
      if (isFinale) {
        const cx = s.x + 56;
        const cy = s.y - 6;
        const treeCount = 18;
        for (let k = 0; k < treeCount; k++) {
          const angle = (k / treeCount) * Math.PI * 2;
          // Parametric heart curve
          const hx = 16 * Math.pow(Math.sin(angle), 3);
          const hy = -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
          const tx = cx + hx * 8.2;
          const ty = cy + hy * 6.4;
          // Keep a narrow entryway open on the left so Maks & Anya walk straight inside the heart
          if (tx < cx - 80 && Math.abs(ty - s.y) < 34) continue;
          props.push({
            type: 'pine',
            x: tx,
            y: ty,
            scale: 0.78,
            season: 'winter',
            decorated: true,
            starTop: true,
            seed: 500 + k * 13,
          });
        }
      }

      // Cozy ground details (grass tufts, flowers, mushrooms, pumpkins, glowing pebbles)
      for (let f = 0; f < 9; f++) {
        const r1 = this._seeded(i * 53 + f * 11 + 4);
        const r2 = this._seeded(i * 53 + f * 11 + 5);
        const r3 = this._seeded(i * 53 + f * 11 + 6);
        props.push({
          type: 'detail',
          x: s.x - 170 + r1 * 340,
          y: s.y + (r2 > 0.5 ? 48 + r3 * 88 : -54 - r3 * 82),
          season,
          variant: f % 4,
          seed: i * 7 + f,
        });
      }
    }

    this.riverX = this.startX + 5.5 * this.stopSpacing;
    return props;
  }

  _generateGarlands() {
    // Warm overhead fairy-light garlands stretched between posts along cozy stops
    const list = [];
    for (let i = 0; i < this.stops.length; i++) {
      const s = this.stops[i];
      if (i === 0 || i === 3 || i === 6 || i === 9 || i === this.stops.length - 1) {
        list.push({
          x1: s.x - 64,
          y1: s.y - 62,
          x2: s.x + 104,
          y2: s.y - 54,
          festive: i >= this.stops.length - 2,
        });
      }
    }
    return list;
  }

  _generateParticles(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random(),
        y: Math.random(),
        vx: -0.014 + Math.random() * 0.028,
        vy: 0.032 + Math.random() * 0.075,
        size: 2 + Math.floor(Math.random() * 3),
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }

  _generateBirds(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * this.worldWidth,
        y: 85 + Math.random() * 115,
        speed: 22 + Math.random() * 24,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }

  _generateButterflies(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      // Cluster around spring & summer stops (1..6)
      const stop = this.stops[1 + (i % 6)];
      arr.push({
        baseX: stop.x - 90 + this._seeded(i * 19) * 200,
        baseY: stop.y - 55 + this._seeded(i * 23) * 110,
        color: i % 2 === 0 ? '#ffd166' : '#ff9ebb',
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }

  _seasonForStop(stopIndex) {
    if (stopIndex <= 0) return 'spring-early';
    if (stopIndex > this.chapters.length) return 'winter';
    return this.chapters[stopIndex - 1].season;
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('click', (e) => {
      if (this.mode !== 'map' || this.isWalking) return;
      const rect = this.canvas.getBoundingClientRect();
      const worldPt = this.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);

      for (let i = 1; i <= this.chapters.length; i++) {
        const stop = this.stops[i];
        const chestX = stop.x + 48;
        const chestY = stop.y - 26;
        if (Math.hypot(worldPt.x - chestX, worldPt.y - chestY) < 48) {
          if (this.currentStop === i) this.callbacks.onOpenChapter?.(i - 1);
          else this.goToStop(i, true);
          return;
        }
      }

      const fin = this.stops[this.stops.length - 1];
      if (Math.hypot(worldPt.x - (fin.x + 56), worldPt.y - (fin.y - 16)) < 62) {
        if (this.currentStop === this.stops.length - 1) this.callbacks.onOpenFinale?.();
        else this.goToStop(this.stops.length - 1, true);
        return;
      }

      // Check secret easter eggs: cat, campfire, snowman
      for (const prop of this.props) {
        if (prop.type !== 'cat' && prop.type !== 'campfire' && prop.type !== 'snowman') continue;
        if (Math.hypot(worldPt.x - prop.x, worldPt.y - prop.y) < 34) {
          this._triggerEasterEgg(prop);
          return;
        }
      }
    });
  }

  _triggerEasterEgg(prop) {
    const phrases = this.config.easterEggs?.[prop.type] || ['✨'];
    const idx = this.eggCounters[prop.type] % phrases.length;
    this.eggCounters[prop.type]++;
    const text = phrases[idx];

    prop.bounceUntil = this._time + 0.45;
    this.eggBubbles.push({
      x: prop.x,
      y: prop.y - 34,
      text,
      life: 2.8,
      maxLife: 2.8,
    });

    // Spawn cute sparks / hearts from the prop
    const colors = prop.type === 'cat'
      ? ['#ff758f', '#ffb3c6', '#ffe066']
      : prop.type === 'campfire'
      ? ['#ff6b35', '#ffd166', '#fff3b0']
      : ['#ffffff', '#bde0fe', '#ffe066'];

    for (let i = 0; i < 12; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 28 + Math.random() * 55;
      this.burstSparks.push({
        x: prop.x,
        y: prop.y - 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.75 + Math.random() * 0.4,
        color: colors[i % colors.length],
        size: prop.type === 'cat' ? 4 : 3,
      });
    }

    this.callbacks.onEasterEgg?.(prop.type);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.viewW = w;
    this.viewH = h;
    this.zoom = w < 600 ? 0.94 : w < 1024 ? 1.1 : 1.24;
  }

  screenToWorld(sx, sy) {
    const z = this.mode === 'flyover' ? this.flyoverZoom : this.zoom;
    return {
      x: (sx - this.viewW / 2) / z + this.cameraX,
      y: (sy - this.viewH / 2) / z + this.cameraY,
    };
  }

  start() {
    if (this._raf) return;
    this._lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min((ts - this._lastTs) / 1000, 0.05);
      this._lastTs = ts;
      this.update(dt);
      this.render();
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'title') {
      this.currentStop = 0;
      this.targetStop = 0;
      this.playerX = this.stops[0].x;
      this.playerY = this.stops[0].y;
      this.cameraX = this.playerX + 10;
      this.cameraY = this.playerY - 12;
    } else if (mode === 'flyover') {
      this.flyoverProgress = 0;
    }
  }

  markChapterDone(chapterIndex) {
    this.completedChapters.add(chapterIndex);
  }

  goToStop(stopIndex, autoOpen = false) {
    const clamped = Math.max(0, Math.min(this.stops.length - 1, stopIndex));
    if (clamped === this.currentStop && !this.isWalking) {
      if (autoOpen && clamped >= 1 && clamped <= this.chapters.length) {
        this.callbacks.onOpenChapter?.(clamped - 1);
      } else if (autoOpen && clamped === this.stops.length - 1) {
        this.callbacks.onOpenFinale?.();
      }
      return;
    }
    this.targetStop = clamped;
    this.autoOpenOnArrive = autoOpen;
    this.isWalking = true;
    this.walkDir = this.stops[clamped].x >= this.playerX ? 1 : -1;
    this.dialogueText = '';
  }

  update(dt) {
    this._time += dt;

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > 1.05) {
        p.y = -0.05;
        p.x = Math.random();
      }
      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;
    }

    for (const b of this.birds) {
      b.x += b.speed * dt;
      if (b.x > this.worldWidth) b.x = -60;
    }

    // Update easter egg bubbles & burst sparks
    for (let i = this.eggBubbles.length - 1; i >= 0; i--) {
      this.eggBubbles[i].life -= dt;
      if (this.eggBubbles[i].life <= 0) this.eggBubbles.splice(i, 1);
    }
    for (let i = this.burstSparks.length - 1; i >= 0; i--) {
      const s = this.burstSparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 40 * dt;
      s.life -= dt;
      if (s.life <= 0) this.burstSparks.splice(i, 1);
    }

    if (this.mode === 'flyover') {
      this.flyoverProgress = Math.min(1, this.flyoverProgress + dt * 0.12);
      const startX = this.stops[0].x;
      const endX = this.stops[this.stops.length - 1].x;
      this.cameraX = lerp(startX, endX, this.flyoverProgress);
      this.cameraY = this.baseY;
      this.flyoverZoom = this.viewW < 640 ? 0.52 : 0.72;
      this.callbacks.onFlyoverTick?.(this.flyoverProgress);
      return;
    }

    if (this.isWalking) {
      const target = this.stops[this.targetStop];
      const dx = target.x - this.playerX;
      const dy = target.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      const speed = 245;

      if (dist <= speed * dt + 2) {
        this.playerX = target.x;
        this.playerY = target.y;
        this.currentStop = this.targetStop;
        this.isWalking = false;
        this.walkPhase = 0;

        if (this.currentStop === 0) {
          this.dialogueText = this.config.introDialogue;
        } else if (this.currentStop <= this.chapters.length) {
          const ch = this.chapters[this.currentStop - 1];
          this.dialogueText = ch.dialogue;
          this.callbacks.onArriveStop?.(this.currentStop);
          if (this.autoOpenOnArrive) {
            this.autoOpenOnArrive = false;
            setTimeout(() => this.callbacks.onOpenChapter?.(this.currentStop - 1), 350);
          }
        } else {
          this.dialogueText = 'А вот и главный подарок! 🎁';
          this.callbacks.onArriveStop?.(this.currentStop);
          if (this.autoOpenOnArrive) {
            this.autoOpenOnArrive = false;
            setTimeout(() => this.callbacks.onOpenFinale?.(), 350);
          }
        }
      } else {
        this.playerX += (dx / dist) * speed * dt;
        this.playerY += (dy / dist) * speed * dt;
        this.walkPhase += dt * 11;
      }
    }

    const camTargetX = this.mode === 'title' ? this.stops[0].x + 12 : this.playerX + 18;
    const camTargetY = this.mode === 'title' ? this.stops[0].y - 16 : this.playerY - 8;
    this.cameraX = lerp(this.cameraX, camTargetX, Math.min(1, dt * 5.5));
    this.cameraY = lerp(this.cameraY, camTargetY, Math.min(1, dt * 5.5));
  }

  render() {
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;
    const z = this.mode === 'flyover' ? this.flyoverZoom : this.zoom;

    const stopFloat = Math.max(0, Math.min(this.stops.length - 1, (this.cameraX - this.startX) / this.stopSpacing));
    const idxA = Math.floor(stopFloat);
    const idxB = Math.min(this.stops.length - 1, idxA + 1);
    const frac = stopFloat - idxA;
    const palA = SEASON_PALETTES[this._seasonForStop(idxA)];
    const palB = SEASON_PALETTES[this._seasonForStop(idxB)];

    const bgColor = lerpColor(palA.ground1, palB.ground1, frac);
    const tileColor = lerpColor(palA.ground2, palB.ground2, frac);

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(Math.round(w / 2), Math.round(h / 2));
    ctx.scale(z, z);
    ctx.translate(-Math.round(this.cameraX), -Math.round(this.cameraY));

    // Soft pixel ground tiles
    const tileSize = 48;
    const left = Math.floor((this.cameraX - w / (2 * z)) / tileSize) * tileSize - tileSize;
    const right = this.cameraX + w / (2 * z) + tileSize;
    const top = Math.floor((this.cameraY - h / (2 * z)) / tileSize) * tileSize - tileSize;
    const bottom = this.cameraY + h / (2 * z) + tileSize;

    ctx.fillStyle = tileColor;
    for (let x = left; x < right; x += tileSize) {
      for (let y = top; y < bottom; y += tileSize) {
        if (((Math.floor(x / tileSize) + Math.floor(y / tileSize)) & 1) === 0) {
          ctx.fillRect(x, y, tileSize, tileSize);
        }
      }
    }

    this._drawRiver(ctx);
    this._drawPath(ctx, palA, palB, frac);

    // Props behind characters
    for (const prop of this.props) {
      if (Math.abs(prop.x - this.cameraX) > w / z + 240) continue;
      if (prop.y <= this.playerY + 12) this._drawProp(ctx, prop);
    }

    // Chapter chests & signposts
    for (let i = 1; i <= this.chapters.length; i++) {
      const s = this.stops[i];
      if (Math.abs(s.x - this.cameraX) > w / z + 200) continue;
      const ch = this.chapters[i - 1];
      this._drawChestAndSign(ctx, s.x, s.y, ch, this.completedChapters.has(i - 1), this.currentStop === i);
    }

    // Finale gift
    const finStop = this.stops[this.stops.length - 1];
    if (Math.abs(finStop.x - this.cameraX) < w / z + 250) {
      this._drawFinaleGift(ctx, finStop.x + 56, finStop.y - 16);
    }

    // Characters or flyover trail
    if (this.mode !== 'flyover') {
      this._drawCouple(ctx, this.playerX, this.playerY);
    } else {
      this._drawFlyoverTrail(ctx);
    }

    // Props in front of characters
    for (const prop of this.props) {
      if (Math.abs(prop.x - this.cameraX) > w / z + 240) continue;
      if (prop.y > this.playerY + 12) this._drawProp(ctx, prop);
    }

    // Overhead warm fairy-light garlands
    for (const g of this.garlands) {
      if (Math.abs((g.x1 + g.x2) / 2 - this.cameraX) < w / z + 260) {
        this._drawGarland(ctx, g);
      }
    }

    // Living creatures: butterflies & birds
    this._drawButterflies(ctx, w / z);
    this._drawBirds(ctx, w / z);

    // Easter egg sparks & speech bubbles
    for (const s of this.burstSparks) {
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life / 0.5));
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }
    ctx.globalAlpha = 1;
    for (const eb of this.eggBubbles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, eb.life / 0.45));
      this._drawDialogueBubble(ctx, eb.x, eb.y, eb.text);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Weather particles
    this._drawParticles(ctx, palA.particle);

    // Cozy warm candlelight / sunset tint + soft vignette
    ctx.fillStyle = palA.ambientTint;
    ctx.fillRect(0, 0, w, h);

    const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(18, 12, 24, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  _drawRiver(ctx) {
    const rx = this.riverX;
    ctx.fillStyle = '#3c85c4';
    ctx.fillRect(rx - 30, -260, 60, 1100);
    ctx.fillStyle = '#2d6ea8';
    ctx.fillRect(rx - 30, -260, 5, 1100);
    ctx.fillRect(rx + 25, -260, 5, 1100);

    // Gentle ripples & water lilies
    ctx.fillStyle = '#7ac2fa';
    for (let y = -220; y < 820; y += 34) {
      const shimmer = Math.sin(this._time * 2.2 + y * 0.05) * 4;
      ctx.fillRect(rx - 14 + shimmer, y, 16, 3);
      ctx.fillRect(rx + 4 - shimmer, y + 16, 12, 3);
    }
    // Water lilies
    for (const ly of [145, 360, 420]) {
      const bob = Math.sin(this._time * 1.8 + ly) * 2;
      ctx.fillStyle = '#3b8c4e';
      ctx.fillRect(rx - 14, ly + bob, 11, 8);
      ctx.fillStyle = '#ffb3c6';
      ctx.fillRect(rx - 10, ly + 1 + bob, 4, 4);
    }

    // Cozy wooden bridge with warm corner lanterns
    const by = this.baseY + Math.sin(5.5 * 1.05) * 58;
    ctx.fillStyle = '#6e4526';
    ctx.fillRect(rx - 40, by - 25, 80, 50);
    ctx.fillStyle = '#9c683f';
    for (let px = rx - 36; px < rx + 36; px += 10) {
      ctx.fillRect(px, by - 21, 7, 42);
    }
    ctx.fillStyle = '#472a16';
    ctx.fillRect(rx - 40, by - 27, 80, 5);
    ctx.fillRect(rx - 40, by + 22, 80, 5);

    // Bridge corner warm lanterns
    for (const [lx, ly] of [[rx - 36, by - 27], [rx + 32, by - 27], [rx - 36, by + 20], [rx + 32, by + 20]]) {
      ctx.fillStyle = '#ffe38a';
      ctx.fillRect(lx, ly - 4, 5, 5);
      const gl = ctx.createRadialGradient(lx + 2, ly - 2, 1, lx + 2, ly - 2, 18);
      gl.addColorStop(0, 'rgba(255, 224, 130, 0.5)');
      gl.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(lx + 2, ly - 2, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawPath(ctx, palA, palB, frac) {
    const pathColor = lerpColor(palA.path, palB.path, frac);
    const borderColor = lerpColor(palA.pathBorder, palB.pathBorder, frac);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 44;
    ctx.beginPath();
    this.stops.forEach((s, i) => (i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y)));
    ctx.stroke();

    ctx.strokeStyle = pathColor;
    ctx.lineWidth = 36;
    ctx.stroke();

    // Cozy cobblestone / stepping stones
    ctx.fillStyle = 'rgba(255,248,230,0.42)';
    for (let i = 0; i < this.stops.length - 1; i++) {
      const a = this.stops[i];
      const b = this.stops[i + 1];
      for (let t = 0.12; t < 0.92; t += 0.14) {
        const px = lerp(a.x, b.x, t);
        const py = lerp(a.y, b.y, t);
        ctx.fillRect(Math.round(px - 4), Math.round(py - 2), 8, 4);
      }
    }

    // Round festive plaza under finale gift
    const fin = this.stops[this.stops.length - 1];
    ctx.fillStyle = '#f2f6fc';
    ctx.beginPath();
    ctx.ellipse(fin.x + 56, fin.y - 4, 66, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9aa8bd';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  _drawGarland(ctx, g) {
    ctx.save();
    ctx.strokeStyle = '#241f29';
    ctx.lineWidth = 1.5;
    const midX = (g.x1 + g.x2) / 2;
    const midY = (g.y1 + g.y2) / 2 + 18;
    ctx.beginPath();
    ctx.moveTo(g.x1, g.y1);
    ctx.quadraticCurveTo(midX, midY, g.x2, g.y2);
    ctx.stroke();

    const bulbs = 7;
    const festiveColors = ['#ffd666', '#ff7b89', '#7ae5a8', '#8ecae6'];
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const bx = (1 - t) * (1 - t) * g.x1 + 2 * (1 - t) * t * midX + t * t * g.x2;
      const by = (1 - t) * (1 - t) * g.y1 + 2 * (1 - t) * t * midY + t * t * g.y2;
      const flicker = 0.72 + 0.28 * Math.sin(this._time * 3.5 + i * 1.4);
      const col = g.festive ? festiveColors[i % festiveColors.length] : '#ffe28a';

      const glow = ctx.createRadialGradient(bx, by + 2, 1, bx, by + 2, 13);
      glow.addColorStop(0, g.festive ? `rgba(255, 224, 135, ${0.55 * flicker})` : `rgba(255, 218, 120, ${0.6 * flicker})`);
      glow.addColorStop(1, 'rgba(255, 218, 120, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by + 2, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.fillRect(Math.round(bx - 2), Math.round(by), 4, 4);
    }
    ctx.restore();
  }

  _drawFlyoverTrail(ctx) {
    const startX = this.stops[0].x;
    const endX = this.stops[this.stops.length - 1].x;
    const curX = lerp(startX, endX, this.flyoverProgress);

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 115, 0.9)';
    ctx.lineWidth = 7;
    ctx.shadowColor = '#ffd54f';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    this.stops.forEach((s, i) => {
      if (s.x <= curX) {
        if (i === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      }
    });
    ctx.stroke();
    ctx.restore();
  }

  _drawProp(ctx, prop) {
    const pal = SEASON_PALETTES[prop.season] || SEASON_PALETTES.winter;
    const x = Math.round(prop.x);
    const y = Math.round(prop.y);
    const sway = Math.sin(this._time * 1.7 + (prop.seed || 0)) * 1.6;

    if (prop.type === 'pine') {
      const s = prop.scale || 1;
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(x - 14 * s, y + 6 * s, 28 * s, 7 * s);
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(x - 4 * s, y - 4 * s, 8 * s, 12 * s);
      for (let layer = 0; layer < 3; layer++) {
        const ly = y - 10 * s - layer * 13 * s;
        const lw = (24 - layer * 5) * s;
        const sw = sway * (layer + 1) * 0.35;
        ctx.fillStyle = layer === 0 ? pal.tree2 : pal.tree1;
        ctx.beginPath();
        ctx.moveTo(x + sw, ly - 18 * s);
        ctx.lineTo(x - lw + sw * 0.4, ly + 4 * s);
        ctx.lineTo(x + lw + sw * 0.4, ly + 4 * s);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#18141f';
        ctx.lineWidth = 2;
        ctx.stroke();

        if (prop.season === 'winter') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(x + sw, ly - 18 * s);
          ctx.lineTo(x - lw * 0.48 + sw * 0.6, ly - 7 * s);
          ctx.lineTo(x + lw * 0.48 + sw * 0.6, ly - 7 * s);
          ctx.closePath();
          ctx.fill();
        }
        // Cozy glowing tree lights in winter
        if (prop.decorated) {
          const blink = 0.65 + 0.35 * Math.sin(this._time * 4 + layer * 2 + prop.seed);
          ctx.fillStyle = layer % 2 === 0 ? `rgba(255, 218, 102, ${blink})` : `rgba(255, 118, 136, ${blink})`;
          ctx.fillRect(x - lw * 0.45 + sw * 0.5, ly - 2 * s, 3, 3);
          ctx.fillRect(x + lw * 0.3 + sw * 0.5, ly - 5 * s, 3, 3);
        }
      }
      // Golden star on top of the finale heart Christmas trees
      if (prop.starTop) {
        const topX = x + sway * 1.05;
        const topY = y - 10 * s - 2 * 13 * s - 19 * s;
        const glow = ctx.createRadialGradient(topX, topY, 1, topX, topY, 10);
        glow.addColorStop(0, 'rgba(255, 226, 112, 0.75)');
        glow.addColorStop(1, 'rgba(255, 226, 112, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(topX, topY, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(topX - 2, topY - 2, 4, 4);
      }
    } else if (prop.type === 'tree') {
      const s = prop.scale || 1;
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(x - 13 * s, y + 6 * s, 26 * s, 6 * s);
      ctx.fillStyle = '#634128';
      ctx.fillRect(x - 5 * s, y - 12 * s, 10 * s, 20 * s);
      ctx.fillStyle = pal.tree2;
      ctx.fillRect(x - 20 * s + sway * 0.6, y - 34 * s, 40 * s, 24 * s);
      ctx.fillStyle = pal.tree1;
      ctx.fillRect(x - 16 * s + sway, y - 42 * s, 32 * s, 22 * s);
      ctx.strokeStyle = '#18141f';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 20 * s + sway * 0.6, y - 34 * s, 40 * s, 24 * s);
    } else if (prop.type === 'house') {
      // Chimney + rising cozy smoke puffs
      ctx.fillStyle = '#6e473b';
      ctx.fillRect(x + 12, y - 34, 10, 18);
      ctx.strokeStyle = '#18141f';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 12, y - 34, 10, 18);
      for (let sm = 0; sm < 3; sm++) {
        const p = (this._time * 0.45 + sm / 3 + (prop.seed || 0) * 0.1) % 1;
        const sx = x + 17 + Math.sin(p * 5 + sm) * 5;
        const sy = y - 38 - p * 34;
        const sr = 3.5 + p * 4;
        ctx.fillStyle = `rgba(255, 250, 244, ${(1 - p) * 0.55})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shadow & cottage body
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x - 32, y + 26, 68, 10);
      ctx.fillStyle = '#f5e7ce';
      ctx.fillRect(x - 28, y - 6, 56, 34);
      ctx.strokeStyle = '#18141f';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x - 28, y - 6, 56, 34);

      // Roof
      ctx.fillStyle = prop.season === 'winter' ? '#3d507d' : '#a84448';
      ctx.beginPath();
      ctx.moveTo(x - 36, y - 4);
      ctx.lineTo(x, y - 34);
      ctx.lineTo(x + 36, y - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (prop.season === 'winter') {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(x - 26, y - 14);
        ctx.lineTo(x, y - 34);
        ctx.lineTo(x + 26, y - 14);
        ctx.closePath();
        ctx.fill();
      }

      // Warm flickering amber windows + light spill
      const flicker = 0.85 + 0.15 * Math.sin(this._time * 4.5 + (prop.seed || 0));
      const winGlow = ctx.createRadialGradient(x, y + 10, 6, x, y + 10, 48);
      winGlow.addColorStop(0, `rgba(255, 206, 102, ${0.32 * flicker})`);
      winGlow.addColorStop(1, 'rgba(255, 206, 102, 0)');
      ctx.fillStyle = winGlow;
      ctx.beginPath();
      ctx.arc(x, y + 10, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffd670';
      ctx.fillRect(x - 20, y + 3, 12, 12);
      ctx.fillRect(x + 8, y + 3, 12, 12);
      ctx.fillStyle = '#6e4228';
      ctx.fillRect(x - 5, y + 10, 10, 18);
    } else if (prop.type === 'cat') {
      // Cute cozy black cat sitting near the cottage with wagging tail
      const tailWag = Math.sin(this._time * 3.5 + prop.seed) * 3;
      const blink = Math.sin(this._time * 1.3 + prop.seed) > 0.94;
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(x - 6, y + 5, 13, 3);
      // Tail
      ctx.strokeStyle = '#121218';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 5, y + 3);
      ctx.quadraticCurveTo(x + 11, y - 2 + tailWag, x + 9, y - 7 + tailWag);
      ctx.stroke();
      // Body & head
      ctx.fillStyle = '#121218';
      ctx.fillRect(x - 5, y - 2, 10, 8);
      ctx.fillRect(x - 4, y - 9, 8, 7);
      // Ears
      ctx.fillRect(x - 4, y - 12, 2.5, 3);
      ctx.fillRect(x + 1.5, y - 12, 2.5, 3);
      // Bright yellow eyes
      if (!blink) {
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(x - 2.5, y - 7, 2, 2);
        ctx.fillRect(x + 1, y - 7, 2, 2);
      }
    } else if (prop.type === 'lamp') {
      ctx.fillStyle = '#25232e';
      ctx.fillRect(x - 2, y - 34, 4, 38);
      ctx.fillRect(x - 6, y + 2, 12, 4);
      ctx.fillStyle = '#ffe48c';
      ctx.fillRect(x - 5, y - 40, 10, 8);
      const flicker = 0.88 + 0.12 * Math.sin(this._time * 5 + x);
      const glow = ctx.createRadialGradient(x, y - 35, 3, x, y - 35, 44);
      glow.addColorStop(0, `rgba(255, 214, 118, ${0.48 * flicker})`);
      glow.addColorStop(1, 'rgba(255, 214, 118, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y - 35, 44, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.type === 'bench') {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x - 16, y + 6, 32, 4);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(x - 13, y, 3, 7);
      ctx.fillRect(x + 10, y, 3, 7);
      ctx.fillStyle = '#8f5d38';
      ctx.fillRect(x - 16, y - 4, 32, 5);
      ctx.fillRect(x - 16, y - 11, 32, 5);
      ctx.strokeStyle = '#18141f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 16, y - 4, 32, 5);
      ctx.strokeRect(x - 16, y - 11, 32, 5);
    } else if (prop.type === 'campfire') {
      // Warm crackling campfire with glowing light & rising sparks
      const flick = 0.82 + 0.18 * Math.sin(this._time * 9 + prop.seed);
      const glow = ctx.createRadialGradient(x, y - 4, 4, x, y - 4, 52);
      glow.addColorStop(0, `rgba(255, 160, 64, ${0.52 * flick})`);
      glow.addColorStop(1, 'rgba(255, 160, 64, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y - 4, 52, 0, Math.PI * 2);
      ctx.fill();

      // Logs & stones
      ctx.fillStyle = '#593722';
      ctx.fillRect(x - 9, y, 18, 4);
      ctx.fillRect(x - 7, y + 2, 14, 4);
      // Flame
      ctx.fillStyle = '#ff6b35';
      ctx.fillRect(x - 5, y - 9 * flick, 10, 10 * flick);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(x - 3, y - 6 * flick, 6, 7 * flick);
      // Sparks
      for (let sp = 0; sp < 2; sp++) {
        const p = (this._time * 0.9 + sp * 0.5) % 1;
        ctx.fillStyle = `rgba(255, 224, 120, ${1 - p})`;
        ctx.fillRect(x - 2 + Math.sin(p * 8 + sp) * 4, y - 10 - p * 18, 2, 2);
      }
    } else if (prop.type === 'snowman') {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#18141f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - 14, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d93848';
      ctx.fillRect(x - 7, y - 9, 14, 3);
      ctx.fillStyle = '#f28b30';
      ctx.fillRect(x + 2, y - 15, 5, 2.5);
      ctx.fillStyle = '#18141f';
      ctx.fillRect(x - 3, y - 16, 2, 2);
      ctx.fillRect(x + 1, y - 16, 2, 2);
    } else if (prop.type === 'detail') {
      if (prop.season === 'spring' || prop.season === 'spring-bloom' || prop.season === 'summer' || prop.season === 'summer-late') {
        const colors = ['#ff85a2', '#ffe066', '#fff5d6', '#b8e0a8'];
        ctx.fillStyle = colors[prop.variant];
        ctx.fillRect(x + sway * 0.4, y, 4, 4);
        ctx.fillRect(x + 6 + sway * 0.3, y + 3, 3, 3);
      } else if (prop.season === 'autumn' || prop.season === 'autumn-late') {
        ctx.fillStyle = prop.variant === 0 ? '#d96b27' : prop.variant === 1 ? '#e6a23c' : '#a83c28';
        ctx.fillRect(x, y, 5, 3);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillRect(x, y, 6, 3);
      }
    }
  }

  _drawButterflies(ctx, viewSpan) {
    for (const b of this.butterflies) {
      if (Math.abs(b.baseX - this.cameraX) > viewSpan) continue;
      const bx = b.baseX + Math.sin(this._time * 1.4 + b.phase) * 26;
      const by = b.baseY + Math.cos(this._time * 2.1 + b.phase) * 14;
      const flap = Math.abs(Math.sin(this._time * 12 + b.phase));
      ctx.fillStyle = b.color;
      ctx.fillRect(bx - 3 * flap, by - 2, 3 * flap, 3);
      ctx.fillRect(bx + 1, by - 2, 3 * flap, 3);
    }
  }

  _drawBirds(ctx, viewSpan) {
    ctx.strokeStyle = 'rgba(32, 28, 42, 0.65)';
    ctx.lineWidth = 1.5;
    for (const b of this.birds) {
      if (Math.abs(b.x - this.cameraX) > viewSpan + 120) continue;
      const wing = Math.sin(this._time * 8 + b.phase) * 3;
      ctx.beginPath();
      ctx.moveTo(b.x - 5, b.y + wing);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(b.x + 5, b.y + wing);
      ctx.stroke();
    }
  }

  _drawChestAndSign(ctx, sx, sy, ch, done, active) {
    const cx = Math.round(sx + 48);
    const cy = Math.round(sy - 28);

    const pulse = 0.55 + 0.35 * Math.sin(this._time * 3.8);
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, active ? 50 : 32);
    glow.addColorStop(0, done ? `rgba(115, 232, 168, ${pulse})` : `rgba(255, 210, 92, ${pulse})`);
    glow.addColorStop(1, 'rgba(255, 210, 92, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, active ? 50 : 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(cx - 17, cy + 12, 34, 6);

    ctx.fillStyle = done ? '#5bb887' : '#d69a2d';
    ctx.fillRect(cx - 16, cy - 10, 32, 24);
    ctx.fillStyle = done ? '#7fe0ab' : '#f7c948';
    ctx.fillRect(cx - 16, cy - 12, 32, 10);
    ctx.strokeStyle = '#18141f';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx - 16, cy - 12, 32, 26);
    ctx.fillStyle = '#18141f';
    ctx.fillRect(cx - 16, cy - 2, 32, 3);
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(cx - 4, cy - 5, 8, 9);
    ctx.strokeRect(cx - 4, cy - 5, 8, 9);

    ctx.fillStyle = 'rgba(24, 18, 34, 0.9)';
    ctx.fillRect(cx - 28, cy + 19, 56, 15);
    ctx.fillStyle = done ? '#7ee6ac' : '#ffd166';
    ctx.font = '700 10px "Pixelify Sans", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ch.name, cx, cy + 30);

    // Wooden signpost with real location/event label
    const px = sx + 108;
    const py = sy - 10;
    const label = ch.signLabel || ch.shortName;
    ctx.font = '700 9px "Pixelify Sans", sans-serif';
    const lw = Math.max(46, Math.min(86, ctx.measureText(label).width + 14));
    ctx.fillStyle = '#6e472b';
    ctx.fillRect(px - 2, py - 8, 4, 24);
    ctx.fillStyle = '#fdf5df';
    ctx.fillRect(Math.round(px - lw / 2), py - 26, Math.round(lw), 19);
    ctx.strokeStyle = '#18141f';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(px - lw / 2), py - 26, Math.round(lw), 19);
    ctx.fillStyle = '#2c2128';
    ctx.textAlign = 'center';
    ctx.fillText(label, px, py - 13, lw - 6);
  }

  _drawFinaleGift(ctx, gx, gy) {
    const bob = Math.sin(this._time * 2.8) * 3;
    const y = gy + bob;

    const glow = ctx.createRadialGradient(gx, y, 8, gx, y, 68);
    glow.addColorStop(0, 'rgba(255, 118, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 118, 130, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, y, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d93848';
    ctx.fillRect(gx - 26, y - 16, 52, 36);
    ctx.fillStyle = '#f04b5b';
    ctx.fillRect(gx - 30, y - 26, 60, 12);
    ctx.fillStyle = '#f7c948';
    ctx.fillRect(gx - 6, y - 26, 12, 46);
    ctx.strokeStyle = '#18141f';
    ctx.lineWidth = 3;
    ctx.strokeRect(gx - 26, y - 16, 52, 36);
    ctx.strokeRect(gx - 30, y - 26, 60, 12);

    ctx.fillStyle = '#f7c948';
    ctx.fillRect(gx - 16, y - 35, 13, 9);
    ctx.fillRect(gx + 3, y - 35, 13, 9);
    ctx.strokeRect(gx - 16, y - 35, 13, 9);
    ctx.strokeRect(gx + 3, y - 35, 13, 9);

    ctx.fillStyle = '#18141f';
    ctx.font = '700 12px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.config.finale.giftYearLabel, gx, y + 34);
  }

  _drawCouple(ctx, x, y) {
    const step = this.isWalking ? Math.sin(this.walkPhase) : 0;
    const idle = this.isWalking ? 0 : Math.sin(this._time * 3) * 1.1;

    // Stand close together
    this._drawCharacter(ctx, x - 14, y + idle, this.config.couple.partner1, step);
    this._drawCharacter(ctx, x + 14, y - idle * 0.6, this.config.couple.partner2, -step);

    // Subtle floating pixel heart between them when idle
    if (!this.isWalking) {
      const heartCycle = (this._time * 0.7) % 2.4;
      if (heartCycle < 1.2) {
        const hy = y - 42 - heartCycle * 10;
        const alpha = Math.sin((heartCycle / 1.2) * Math.PI);
        ctx.fillStyle = `rgba(255, 102, 136, ${alpha})`;
        ctx.fillRect(x - 3, hy, 2, 2);
        ctx.fillRect(x + 1, hy, 2, 2);
        ctx.fillRect(x - 4, hy + 2, 8, 2);
        ctx.fillRect(x - 3, hy + 4, 6, 2);
        ctx.fillRect(x - 1, hy + 6, 2, 2);
      }
    }

    if (this.dialogueText && this.mode === 'map') {
      this._drawDialogueBubble(ctx, x, y - 68, this.dialogueText);
    }
  }

  _drawCharacter(ctx, cx, cy, p, step) {
    const x = Math.round(cx);
    const y = Math.round(cy);
    const legL = Math.round(step * 3);
    const legR = Math.round(-step * 3);

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back hair layer for Аня (чёрные прямые волосы по лопатки)
    if (p.hairStyle === 'straight-long') {
      ctx.fillStyle = p.hairColor;
      ctx.fillRect(x - 10, y - 33, 20, 26);
      ctx.strokeStyle = '#09090d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 10, y - 33, 20, 26);
    }

    // Wide black pants & chunky alt boots
    ctx.fillStyle = p.pantsColor;
    ctx.fillRect(x - 7, y - 2 + Math.min(0, legL), 6, 10);
    ctx.fillRect(x + 1, y - 2 + Math.min(0, legR), 6, 10);
    // Chunky platform/combat boots
    ctx.fillStyle = p.shoeColor;
    ctx.fillRect(x - 8, y + 6 + Math.min(0, legL), 7, 5);
    ctx.fillRect(x + 1, y + 6 + Math.min(0, legR), 7, 5);
    ctx.fillStyle = p.shirtAccent || '#2c2c38';
    ctx.fillRect(x - 8, y + 10 + Math.min(0, legL), 7, 1.5);
    ctx.fillRect(x + 1, y + 10 + Math.min(0, legR), 7, 1.5);

    // Oversized all-black alt torso
    ctx.fillStyle = p.shirtColor;
    ctx.fillRect(x - 9, y - 17, 18, 17);
    ctx.strokeStyle = '#07070a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 9, y - 17, 18, 17);

    // Subtle charcoal highlight & alt accessories (silver chain / choker / zipper)
    ctx.fillStyle = p.shirtAccent || '#2c2c38';
    ctx.fillRect(x - 8, y - 16, 16, 2); // collar/hoodie rim
    if (p.outfitStyle === 'alt-hoodie') {
      // Макс: оверсайз-худи / куртка, серебряная цепочка и карман-кенгуру
      ctx.fillStyle = p.shirtAccent;
      ctx.fillRect(x - 5, y - 8, 10, 6);
      ctx.fillStyle = p.metalColor || '#cfd6e3';
      ctx.fillRect(x - 3, y - 14, 6, 1.5); // silver chain
      ctx.fillRect(x - 1, y - 12.5, 2, 2);
      // Hoodie drawstrings
      ctx.fillStyle = '#3d3d4d';
      ctx.fillRect(x - 3, y - 14, 1, 5);
      ctx.fillRect(x + 2, y - 14, 1, 5);
    } else {
      // Аня: чёрный оверсайз-свитер/пальто + серебряный кулон/чокер и многослойный низ
      ctx.fillStyle = p.metalColor || '#d4dbe8';
      ctx.fillRect(x - 2, y - 15, 4, 1.5); // silver choker / pendant
      ctx.fillRect(x - 0.5, y - 13.5, 1.5, 2.5);
      // Subtle pleated skirt / layered coat hem
      ctx.fillStyle = p.shirtAccent;
      ctx.fillRect(x - 9, y - 3, 18, 2);
    }

    // Arms (long black sleeves)
    ctx.fillStyle = p.shirtColor;
    ctx.fillRect(x - 12, y - 15 + Math.round(step * 2), 3.5, 12);
    ctx.fillRect(x + 8.5, y - 15 - Math.round(step * 2), 3.5, 12);
    // Silver bracelet/cuff hint
    ctx.fillStyle = p.shirtAccent;
    ctx.fillRect(x - 12, y - 5 + Math.round(step * 2), 3.5, 2);
    ctx.fillRect(x + 8.5, y - 5 - Math.round(step * 2), 3.5, 2);

    // Head
    ctx.fillStyle = p.skinColor;
    ctx.fillRect(x - 8, y - 33, 16, 16);
    ctx.strokeStyle = '#18141f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 8, y - 33, 16, 16);

    // Eyes & soft blush
    ctx.fillStyle = '#16161f';
    ctx.fillRect(x - 5, y - 26, 2.5, 3);
    ctx.fillRect(x + 2.5, y - 26, 2.5, 3);
    ctx.fillStyle = 'rgba(235, 118, 138, 0.45)';
    ctx.fillRect(x - 7, y - 22, 3, 2);
    ctx.fillRect(x + 4, y - 22, 3, 2);

    // Hair
    if (p.hairStyle === 'curly-voluminous') {
      // Макс: чёрные объёмные кудрявые волосы
      ctx.fillStyle = p.hairColor;
      const puffs = [
        [-10, -37, 7, 7],
        [-5, -42, 8, 9],
        [2, -42, 8, 9],
        [5, -37, 7, 7],
        [-11, -32, 5, 7],
        [7, -32, 5, 7],
        [-7, -36, 14, 7],
      ];
      for (const [ox, oy, pw, ph] of puffs) {
        ctx.fillRect(x + ox, y + oy, pw, ph);
      }
      ctx.fillStyle = p.hairHighlight;
      ctx.fillRect(x - 6, y - 40, 3, 3);
      ctx.fillRect(x + 1, y - 41, 3, 3);
      ctx.fillRect(x - 9, y - 34, 2, 2);
      ctx.fillRect(x + 6, y - 35, 2, 2);
    } else if (p.hairStyle === 'straight-long') {
      // Аня: чёрные прямые волосы по лопатки
      ctx.fillStyle = p.hairColor;
      ctx.fillRect(x - 10, y - 36, 20, 6);
      ctx.fillRect(x - 10, y - 32, 3, 24);
      ctx.fillRect(x + 7, y - 32, 3, 24);
      ctx.fillStyle = p.hairHighlight;
      ctx.fillRect(x - 6, y - 35, 10, 2);
    }

    // Name tag
    ctx.font = '700 10px "Pixelify Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillText(p.shortName, x + 1, y - 46);
    ctx.fillStyle = '#fff9eb';
    ctx.fillText(p.shortName, x, y - 47);
  }

  _drawDialogueBubble(ctx, x, y, text) {
    ctx.save();
    ctx.font = '600 12px "Pixelify Sans", sans-serif';
    const padX = 12;
    const tw = Math.min(235, ctx.measureText(text).width + padX * 2);
    const bx = Math.round(x - tw / 2);
    const by = Math.round(y - 26);

    ctx.fillStyle = '#fdf4dc';
    ctx.strokeStyle = '#241a24';
    ctx.lineWidth = 2.5;
    ctx.fillRect(bx, by, tw, 28);
    ctx.strokeRect(bx, by, tw, 28);

    ctx.beginPath();
    ctx.moveTo(x - 5, by + 28);
    ctx.lineTo(x + 5, by + 28);
    ctx.lineTo(x, by + 35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#241a24';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, by + 18, tw - 10);
    ctx.restore();
  }

  _drawParticles(ctx, type) {
    const w = this.viewW;
    const h = this.viewH;
    for (const p of this.particles) {
      const px = p.x * w + Math.sin(this._time * 1.4 + p.phase) * 16;
      const py = p.y * h;
      if (type === 'snow' || type === 'snow-light') {
        ctx.fillStyle = type === 'snow' ? 'rgba(255,252,245,0.88)' : 'rgba(255,250,240,0.48)';
        ctx.fillRect(px, py, p.size, p.size);
      } else if (type === 'petals') {
        ctx.fillStyle = 'rgba(255, 194, 214, 0.88)';
        ctx.fillRect(px, py, p.size + 1, p.size);
      } else if (type === 'leaves') {
        ctx.fillStyle = p.size % 2 === 0 ? '#e67e22' : '#f3b749';
        ctx.fillRect(px, py, p.size + 2, p.size);
      } else if (type === 'fireflies') {
        const a = 0.25 + 0.65 * Math.abs(Math.sin(this._time * 2.2 + p.phase));
        ctx.fillStyle = `rgba(255, 232, 138, ${a})`;
        ctx.fillRect(px, py, p.size + 1, p.size + 1);
      }
    }
  }
}
