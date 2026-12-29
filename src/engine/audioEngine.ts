import { ERAS, WEATHERS } from '../content/eras.ts';
import type { EraId, Rarity, WeatherId } from '../content/machines/schema.ts';

/**
 * Pure Web Audio API real-time synthesizer for GACHA NAMBA 82-99.
 * Zero external audio files — covers mechanical gachapon foley, 1992 FM arcade BGM,
 * Osaka 60Hz fluorescent lamp hum, and optional night-rain noise bed.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterGain: GainNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private bgmStep = 0;
  private lastHumLevel = -1;
  private lastRainLevel = -1;

  sfxEnabled = true;
  bgmEnabled = true;
  private era: EraId = '1992';
  private weather: WeatherId = 'rain_night';

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.65;
      this.masterGain.connect(this.ctx.destination);
      this.buildNoiseBuffer();
      this.setupAmbience();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.syncAmbience();
    this.ensureBgmRunning();
  }

  setPreferences(sfxEnabled: boolean, bgmEnabled: boolean, era: EraId, weather: WeatherId): void {
    const bgmToggled = this.bgmEnabled !== bgmEnabled;
    const weatherChanged = this.weather !== weather;
    this.sfxEnabled = sfxEnabled;
    this.bgmEnabled = bgmEnabled;
    this.era = era;
    this.weather = weather;
    if (bgmToggled || weatherChanged) {
      this.syncAmbience();
    }
    if (bgmToggled) {
      if (bgmEnabled) {
        this.ensureBgmRunning();
      } else {
        this.stopBgmScheduler();
      }
    } else if (bgmEnabled && this.ctx && this.schedulerTimer === null) {
      this.ensureBgmRunning();
    }
  }

  dispose(): void {
    this.stopBgmScheduler();
    try {
      this.humOsc?.stop();
      this.rainSource?.stop();
      void this.ctx?.close();
    } catch {
      // ignore close errors on disposed context
    }
    this.ctx = null;
  }

  private stopBgmScheduler(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  private setupAmbience(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    // West Japan (Osaka) 60Hz subtle fluorescent ballast hum
    const humOsc = this.ctx.createOscillator();
    humOsc.type = 'triangle';
    humOsc.frequency.value = 60;
    const humGain = this.ctx.createGain();
    humGain.gain.value = 0;
    humOsc.connect(humGain);
    humGain.connect(this.masterGain);
    humOsc.start();
    this.humOsc = humOsc;
    this.humGain = humGain;

    // Soft filtered rain bed for rainy time-of-day presets
    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = this.noiseBuffer;
    rainSource.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 0.65;
    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0;
    rainSource.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(this.masterGain);
    rainSource.start();
    this.rainSource = rainSource;
    this.rainGain = rainGain;
  }

  private syncAmbience(): void {
    if (!this.ctx || !this.humGain || !this.rainGain) return;
    const humLevel = this.bgmEnabled ? (this.weather === 'midnight' ? 0.020 : 0.015) : 0;
    const rainLevel = this.bgmEnabled && WEATHERS[this.weather].rain ? 0.055 : 0;
    if (humLevel === this.lastHumLevel && rainLevel === this.lastRainLevel) {
      return;
    }
    const now = this.ctx.currentTime;
    if (humLevel !== this.lastHumLevel) {
      this.lastHumLevel = humLevel;
      this.humGain.gain.setTargetAtTime(humLevel, now, 0.2);
    }
    if (rainLevel !== this.lastRainLevel) {
      this.lastRainLevel = rainLevel;
      this.rainGain.gain.setTargetAtTime(rainLevel, now, 0.25);
    }
  }

  private ensureBgmRunning(): void {
    if (!this.ctx || !this.bgmEnabled) {
      this.stopBgmScheduler();
      return;
    }
    // Never interrupt or reset an already-running scheduler!
    if (this.schedulerTimer !== null) {
      return;
    }
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.schedulerTimer = window.setInterval(() => {
      if (!this.ctx || !this.bgmEnabled || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      // If tab was backgrounded, jump forward cleanly without firing a queued note burst
      if (this.nextNoteTime < now - 0.25) {
        this.nextNoteTime = now + 0.03;
      }
      const stepSec = 60 / ERAS[this.era].bgmBpm / 2;
      while (this.nextNoteTime < now + 0.14) {
        this.triggerBgmStep(this.nextNoteTime);
        this.nextNoteTime += stepSec;
      }
    }, 40);
  }

  private triggerBgmStep(t0: number): void {
    const s = this.bgmStep % 16;
    this.bgmStep += 1;

    // 1992 Golden Bubble FM arcade groove scheduled sample-accurately on Web Audio clock
    const bass = [147, 0, 147, 175, 196, 0, 165, 0, 131, 0, 131, 147, 165, 0, 196, 0];
    const lead = [587, 0, 698, 0, 784, 698, 659, 0, 523, 0, 587, 659, 784, 0, 880, 0];
    if (bass[s]) this.toneAt(t0, bass[s], 'sawtooth', 0.13, 0.036, 900);
    if (lead[s]) this.toneAt(t0, lead[s], 'triangle', 0.14, 0.055);
    if (s % 4 === 2) this.noiseBurstAt(t0, 0.035, 4200, 0.025);
  }

  private toneAt(
    t0: number,
    freq: number,
    type: OscillatorType,
    duration: number,
    gainPeak: number,
    filterHz?: number,
    endFreq?: number,
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    if (filterHz) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterHz;
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.masterGain);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private tone(
    freq: number,
    type: OscillatorType,
    duration: number,
    gainPeak: number,
    filterHz?: number,
    endFreq?: number,
    delay = 0,
  ): void {
    if (!this.ctx) return;
    this.toneAt(this.ctx.currentTime + delay, freq, type, duration, gainPeak, filterHz, endFreq);
  }

  private noiseBurstAt(t0: number, duration: number, bandHz: number, gainPeak: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = bandHz;
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  private noiseBurst(duration: number, bandHz: number, gainPeak: number, delay = 0): void {
    if (!this.ctx) return;
    this.noiseBurstAt(this.ctx.currentTime + delay, duration, bandHz, gainPeak);
  }

  playUiTick(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.tone(860, 'square', 0.04, 0.05);
  }

  playCoinInsert(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    // Metallic multi-harmonic clink down the coin chute
    this.tone(2450, 'triangle', 0.14, 0.14);
    this.tone(3680, 'sine', 0.18, 0.09, undefined, undefined, 0.015);
    this.tone(1980, 'sine', 0.12, 0.07, undefined, undefined, 0.045);
  }

  playCoinReject(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.tone(620, 'square', 0.07, 0.08, undefined, 410);
    this.tone(1280, 'triangle', 0.08, 0.09, undefined, 980, 0.06);
  }

  playUnlockClick(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.noiseBurst(0.04, 2100, 0.14);
    this.tone(320, 'square', 0.055, 0.09, undefined, 180);
    this.tone(1040, 'triangle', 0.07, 0.08, undefined, undefined, 0.045);
  }

  playBillExchange(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    // Bill feeder motor whir
    this.tone(150, 'sawtooth', 0.28, 0.065, 520, 210);
    this.noiseBurst(0.24, 900, 0.045);
    // Cascading ¥100 coin waterfall
    for (let i = 0; i < 8; i += 1) {
      const pitch = 2100 + (i % 4) * 260 + Math.random() * 140;
      this.tone(pitch, 'triangle', 0.09, 0.085, undefined, undefined, 0.22 + i * 0.055);
    }
  }

  playAtmTopUp(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.tone(523, 'square', 0.08, 0.07);
    this.tone(659, 'square', 0.08, 0.07, undefined, undefined, 0.08);
    this.tone(784, 'square', 0.12, 0.08, undefined, undefined, 0.16);
    this.noiseBurst(0.18, 2600, 0.06, 0.2);
  }

  playRatchetTick(heavyFactor: number): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    const baseHz = 280 - heavyFactor * 95;
    this.noiseBurst(0.028, 1750 - heavyFactor * 500, 0.14 + heavyFactor * 0.05);
    this.tone(baseHz, 'square', 0.032, 0.09 + heavyFactor * 0.04, 1200, baseHz * 0.65);
  }

  playMachineTap(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.tone(140, 'triangle', 0.09, 0.18, undefined, 68);
    this.noiseBurst(0.06, 650, 0.16);
  }

  playSnapRelease(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    // Crisp CLACK! + hollow ABS capsule tumble
    this.noiseBurst(0.05, 1900, 0.22);
    this.tone(240, 'square', 0.06, 0.14, undefined, 90);
    this.tone(390, 'triangle', 0.09, 0.14, undefined, 260, 0.14);
    this.tone(510, 'triangle', 0.07, 0.12, undefined, 310, 0.25);
    this.tone(320, 'triangle', 0.06, 0.1, undefined, 190, 0.34);
  }

  playFlapOpen(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.noiseBurst(0.06, 1250, 0.13);
    this.tone(420, 'triangle', 0.08, 0.1, undefined, 640);
  }

  playCapsulePop(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    // Hollow plastic squeeze + crisp POP!
    this.tone(220, 'sine', 0.09, 0.18, undefined, 940);
    this.noiseBurst(0.07, 2900, 0.16, 0.03);
    this.tone(780, 'triangle', 0.08, 0.11, undefined, 1180, 0.05);
  }

  playRevealFanfare(rarity: Rarity): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    if (rarity === 'N') {
      this.tone(523, 'square', 0.09, 0.075);
      this.tone(659, 'square', 0.12, 0.085, undefined, undefined, 0.08);
      this.tone(784, 'square', 0.2, 0.09, undefined, undefined, 0.16);
    } else if (rarity === 'R' || rarity === 'SR') {
      const notes = rarity === 'SR'
        ? [523, 659, 784, 1046, 988, 1318]
        : [523, 659, 784, 1046];
      notes.forEach((f, idx) => {
        this.tone(f, 'square', 0.13, 0.08, undefined, undefined, idx * 0.075);
        this.tone(f / 2, 'triangle', 0.15, 0.06, undefined, undefined, idx * 0.075);
      });
    } else {
      // SECRET jackpot arcade fanfare!
      const notes = [523, 659, 784, 1046, 880, 1046, 1318, 1568];
      notes.forEach((f, idx) => {
        this.tone(f, 'square', 0.16, 0.09, undefined, undefined, idx * 0.068);
        this.tone(f * 1.5, 'triangle', 0.16, 0.05, undefined, undefined, idx * 0.068);
      });
      this.noiseBurst(0.25, 3400, 0.06, 0.45);
    }
  }

  playCashback(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.tone(1760, 'triangle', 0.08, 0.11);
    this.tone(2349, 'triangle', 0.11, 0.12, undefined, undefined, 0.055);
    this.tone(3136, 'sine', 0.14, 0.1, undefined, undefined, 0.11);
  }

  playRefillPlop(idx: number): void {
    if (!this.sfxEnabled) return;
    if (idx % 2 !== 0) return;
    this.unlock();
    const pitch = 290 + (idx % 5) * 48;
    this.tone(pitch, 'triangle', 0.055, 0.075, undefined, pitch * 1.35);
  }

  playChuteBounce(intensity = 1): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    const amp = Math.max(0.15, Math.min(1.2, intensity));
    // Hollow plastic capsule knock against the curved tunnel chute
    this.tone(360, 'triangle', 0.065, 0.12 * amp, undefined, 175);
    this.noiseBurst(0.04, 1650, 0.09 * amp, 0.004);
  }

  playCoinReturn(coinCount = 1): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    const n = Math.max(1, Math.min(3, Math.floor(coinCount || 1)));
    for (let i = 0; i < n; i += 1) {
      const delay = i * 0.085;
      // Descending metallic ¥100 coin clink tumbling into the lower-right return pocket
      this.tone(2680 - i * 110, 'triangle', 0.12, 0.13, undefined, 2120 - i * 90, delay);
      this.tone(3820 - i * 130, 'sine', 0.11, 0.075, undefined, undefined, delay + 0.014);
      this.noiseBurst(0.035, 2900, 0.055, delay + 0.008);
    }
  }

  playBinClatter(): void {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.tone(420, 'triangle', 0.06, 0.11, undefined, 250);
    this.tone(610, 'triangle', 0.07, 0.09, undefined, 340, 0.045);
    this.tone(310, 'triangle', 0.08, 0.08, undefined, 190, 0.09);
  }
}
