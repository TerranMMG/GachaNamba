import { WEATHERS } from '../content/eras.ts';
import type { EraId, Rarity, WeatherId } from '../content/machines/schema.ts';
import { LOFI_TRACKS, LofiPlaylist, midiToHz } from './lofiTracks.ts';
import type { LofiLeadVoice, LofiTrack } from './lofiTracks.ts';

export const BGM_BUS_GAIN = 0.86;

export const AMBIENCE_LEVELS = {
  humDefault: 0.006,
  humMidnight: 0.009,
  rainBed: 0.058,
  rainDrop: 0.024,
  vinylHiss: 0.0012,
  vinylPop: 0.0025,
} as const;

/**
 * Pure Web Audio API real-time synthesizer for GACHA NAMBA 82-99.
 * Zero external audio files — covers crisp mechanical gachapon foley,
 * a 3-track non-repeating Lo-fi BGM rotation with warm bus & tape delay,
 * Osaka 60Hz fluorescent lamp hum, subtle vinyl air, and optional night-rain bed.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private bgmWarmthFilter: BiquadFilterNode | null = null;
  private bgmDelay: DelayNode | null = null;
  private bgmDelayFeedback: GainNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private rainLfoOsc: OscillatorNode | null = null;
  private rainDropTimer: number | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;
  private vinylGain: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private bgmStep = 0;
  private playlist = new LofiPlaylist(LOFI_TRACKS);
  private currentTrack: LofiTrack = this.playlist.current();
  private lastHumLevel = -1;
  private lastRainLevel = -1;
  private lastVinylLevel = -1;

  sfxEnabled = true;
  bgmEnabled = true;
  private era: EraId = '1992';
  private weather: WeatherId = 'rain_night';

  getCurrentTrack(): LofiTrack {
    return this.currentTrack;
  }

  skipToNextTrack(): LofiTrack {
    this.currentTrack = this.playlist.next();
    this.bgmStep = 0;
    if (this.ctx) {
      this.applyTrackBusSettings(this.ctx.currentTime);
      this.nextNoteTime = Math.max(this.nextNoteTime, this.ctx.currentTime + 0.05);
    }
    return this.currentTrack;
  }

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
      this.setupLofiBus();
      this.setupAmbience();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.syncAmbience();
    this.ensureBgmRunning();
  }

  getTargetAmbienceLevels(): { hum: number; rain: number; vinyl: number } {
    return {
      hum: this.bgmEnabled
        ? this.weather === 'midnight'
          ? AMBIENCE_LEVELS.humMidnight
          : AMBIENCE_LEVELS.humDefault
        : 0,
      rain:
        (this.bgmEnabled || this.sfxEnabled) && WEATHERS[this.weather].rain
          ? AMBIENCE_LEVELS.rainBed
          : 0,
      vinyl: this.bgmEnabled ? AMBIENCE_LEVELS.vinylHiss : 0,
    };
  }

  setPreferences(sfxEnabled: boolean, bgmEnabled: boolean, era: EraId, weather: WeatherId): void {
    const sfxToggled = this.sfxEnabled !== sfxEnabled;
    const bgmToggled = this.bgmEnabled !== bgmEnabled;
    const weatherChanged = this.weather !== weather;
    this.sfxEnabled = sfxEnabled;
    this.bgmEnabled = bgmEnabled;
    this.era = era;
    this.weather = weather;
    if (sfxToggled || bgmToggled || weatherChanged) {
      this.syncAmbience();
    }
    if (bgmToggled) {
      this.syncBgmBusMute();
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
    this.stopRainDropScheduler();
    try {
      this.humOsc?.stop();
      this.rainSource?.stop();
      this.rainLfoOsc?.stop();
      this.vinylSource?.stop();
      void this.ctx?.close();
    } catch {
      // ignore close errors on disposed context
    }
    this.rainLfoOsc = null;
    this.lastHumLevel = -1;
    this.lastRainLevel = -1;
    this.lastVinylLevel = -1;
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
    const len = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  private setupLofiBus(): void {
    if (!this.ctx || !this.masterGain) return;

    const bgmBus = this.ctx.createGain();
    bgmBus.gain.value = this.bgmEnabled ? BGM_BUS_GAIN : 0;

    const warmth = this.ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = this.currentTrack.busCutoffHz;
    warmth.Q.value = 0.65;

    // Parallel warm tape delay send (darkened feedback loop prevents ringing)
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.value = this.currentTrack.delaySec;

    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1450;

    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = this.currentTrack.delayFeedback;

    const delayWet = this.ctx.createGain();
    delayWet.gain.value = 0.24;

    bgmBus.connect(warmth);
    warmth.connect(this.masterGain);

    warmth.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayFilter.connect(delayWet);
    delayWet.connect(this.masterGain);

    this.bgmBus = bgmBus;
    this.bgmWarmthFilter = warmth;
    this.bgmDelay = delay;
    this.bgmDelayFeedback = delayFeedback;
  }

  private applyTrackBusSettings(atTime: number): void {
    if (!this.ctx || !this.bgmWarmthFilter || !this.bgmDelay || !this.bgmDelayFeedback) return;
    const t = Math.max(this.ctx.currentTime, atTime);
    const fb = Math.min(0.34, this.currentTrack.delayFeedback);
    this.bgmWarmthFilter.frequency.setTargetAtTime(this.currentTrack.busCutoffHz, t, 0.15);
    this.bgmDelay.delayTime.setTargetAtTime(this.currentTrack.delaySec, t, 0.15);
    this.bgmDelayFeedback.gain.setTargetAtTime(fb, t, 0.15);
  }

  private syncBgmBusMute(): void {
    if (!this.ctx || !this.bgmBus) return;
    this.bgmBus.gain.setTargetAtTime(this.bgmEnabled ? BGM_BUS_GAIN : 0, this.ctx.currentTime, 0.045);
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

    // Natural rain-curtain bed with slow breeze sweep for rainy time-of-day presets
    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = this.noiseBuffer;
    rainSource.loop = true;
    const rainHp = this.ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 450;
    rainHp.Q.value = 0.5;
    const rainBp = this.ctx.createBiquadFilter();
    rainBp.type = 'bandpass';
    rainBp.frequency.value = 1600;
    rainBp.Q.value = 0.65;
    const rainLfoOsc = this.ctx.createOscillator();
    rainLfoOsc.type = 'sine';
    rainLfoOsc.frequency.value = 0.14;
    const rainLfoGain = this.ctx.createGain();
    rainLfoGain.gain.value = 220;
    rainLfoOsc.connect(rainLfoGain);
    rainLfoGain.connect(rainBp.frequency);
    rainLfoOsc.start();
    this.rainLfoOsc = rainLfoOsc;
    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0;
    rainSource.connect(rainHp);
    rainHp.connect(rainBp);
    rainBp.connect(rainGain);
    rainGain.connect(this.masterGain);
    rainSource.start();
    this.rainSource = rainSource;
    this.rainGain = rainGain;

    // Subtle warm Lo-fi vinyl air bed (gentle, non-hissy band)
    const vinylSource = this.ctx.createBufferSource();
    vinylSource.buffer = this.noiseBuffer;
    vinylSource.loop = true;
    const vinylHp = this.ctx.createBiquadFilter();
    vinylHp.type = 'highpass';
    vinylHp.frequency.value = 1800;
    const vinylLp = this.ctx.createBiquadFilter();
    vinylLp.type = 'lowpass';
    vinylLp.frequency.value = 4200;
    const vinylGain = this.ctx.createGain();
    vinylGain.gain.value = 0;
    vinylSource.connect(vinylHp);
    vinylHp.connect(vinylLp);
    vinylLp.connect(vinylGain);
    vinylGain.connect(this.masterGain);
    vinylSource.start();
    this.vinylSource = vinylSource;
    this.vinylGain = vinylGain;
  }

  private syncAmbience(): void {
    if (!this.ctx || !this.humGain || !this.rainGain || !this.vinylGain) return;
    const { hum: humLevel, rain: rainLevel, vinyl: vinylLevel } = this.getTargetAmbienceLevels();
    if (rainLevel > 0) {
      this.ensureRainDropsRunning();
    } else {
      this.stopRainDropScheduler();
    }
    if (
      humLevel === this.lastHumLevel &&
      rainLevel === this.lastRainLevel &&
      vinylLevel === this.lastVinylLevel
    ) {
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
    if (vinylLevel !== this.lastVinylLevel) {
      this.lastVinylLevel = vinylLevel;
      this.vinylGain.gain.setTargetAtTime(vinylLevel, now, 0.25);
    }
  }

  private ensureRainDropsRunning(): void {
    if (typeof window === 'undefined' || !this.ctx || this.rainDropTimer !== null) return;
    this.rainDropTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.lastRainLevel <= 0) return;
      const now = this.ctx.currentTime;
      if (Math.random() < 0.45) {
        this.playRainDropAt(now + 0.01 + Math.random() * 0.09);
        if (Math.random() < 0.18) {
          this.playRainDropAt(now + 0.05 + Math.random() * 0.05);
        }
      }
    }, 160);
  }

  private stopRainDropScheduler(): void {
    if (this.rainDropTimer !== null) {
      window.clearInterval(this.rainDropTimer);
      this.rainDropTimer = null;
    }
  }

  private playRainDropAt(t0: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const dur = 0.016 + Math.random() * 0.016;
    const maxOffset = Math.max(0, this.noiseBuffer.duration - dur - 0.01);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400 + Math.random() * 2000;
    bp.Q.value = 3.2;

    const gain = this.ctx.createGain();
    const peak = AMBIENCE_LEVELS.rainDrop * (0.55 + Math.random() * 0.45);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peak, t0 + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(t0, Math.random() * maxOffset, dur + 0.01);
  }

  private ensureBgmRunning(): void {
    if (!this.ctx || !this.bgmEnabled) {
      this.stopBgmScheduler();
      return;
    }
    void this.era;
    this.syncBgmBusMute();
    // Never interrupt or reset an already-running scheduler!
    if (this.schedulerTimer !== null) {
      return;
    }
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.schedulerTimer = window.setInterval(() => {
      if (!this.ctx || !this.bgmEnabled || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      // If tab was backgrounded, jump forward cleanly without firing a queued chord burst
      if (this.nextNoteTime < now - 0.25) {
        this.nextNoteTime = now + 0.03;
      }
      while (this.nextNoteTime < now + 0.16) {
        const track = this.currentTrack;
        const stepSec = 60 / track.bpm / 4;
        const swingSec = this.bgmStep % 2 === 1 ? stepSec * track.swing : 0;
        this.triggerBgmStep(this.nextNoteTime + swingSec, stepSec, track);

        this.bgmStep += 1;
        this.nextNoteTime += stepSec;

        if (this.bgmStep >= track.totalBars * 16) {
          this.currentTrack = this.playlist.next();
          this.bgmStep = 0;
          this.nextNoteTime += 2.0; // cozy inter-track breath
          this.applyTrackBusSettings(this.nextNoteTime - 0.1);
        }
      }
    }, 35);
  }

  private triggerBgmStep(t0: number, stepSec: number, track: LofiTrack): void {
    const barIdx = Math.floor(this.bgmStep / 16) % track.bars.length;
    const stepInBar = this.bgmStep % 16;
    const bar = track.bars[barIdx];

    for (const chord of bar.chords) {
      if (chord.step === stepInBar) {
        this.playRhodesChordAt(
          t0,
          chord.notes,
          Math.max(0.25, chord.durationSteps * stepSec),
          chord.velocity ?? 0.85,
          track.rhodesCutoffHz,
        );
      }
    }

    for (const note of bar.bass) {
      if (note.step === stepInBar) {
        this.playLofiBassAt(
          t0,
          note.midi,
          Math.max(0.18, note.durationSteps * stepSec),
          note.velocity ?? 0.85,
        );
      }
    }

    for (const note of bar.lead) {
      if (note.step === stepInBar) {
        this.playLofiLeadAt(
          t0,
          note.midi,
          Math.max(0.18, note.durationSteps * stepSec),
          note.velocity ?? 0.8,
          track.leadVoice,
        );
      }
    }

    const d = bar.drums;
    if (d.kicks.includes(stepInBar)) this.playKickAt(t0, stepInBar === 0 ? 1.0 : 0.78);
    if (d.snares.includes(stepInBar)) this.playSnareAt(t0, 0.9);
    if (d.rims.includes(stepInBar)) this.playRimAt(t0, stepInBar === 15 ? 0.55 : 0.82);
    if (d.openHats?.includes(stepInBar)) {
      this.playHatAt(t0, 0.72, true);
    } else if (d.hats.includes(stepInBar)) {
      this.playHatAt(t0, stepInBar % 4 === 0 ? 0.78 : 0.48, false);
    }

    // Ultra-soft sparse vinyl dust tick for analog tape texture
    if (stepInBar % 4 === 0 && Math.random() < 0.06) {
      this.playVinylPopAt(t0 + Math.random() * stepSec * 0.8);
    }
  }

  private playRhodesChordAt(
    t0: number,
    midiNotes: readonly number[],
    durationSec: number,
    velocity: number,
    cutoffHz: number,
  ): void {
    if (!this.ctx || !this.bgmBus) return;
    midiNotes.forEach((midi, idx) => {
      if (!this.ctx || !this.bgmBus) return;
      const start = t0 + idx * 0.016; // gentle micro-strum
      const freq = midiToHz(midi);
      const detune = idx % 2 === 0 ? -3.5 : 3.5;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, start);
      filter.frequency.exponentialRampToValueAtTime(Math.max(260, cutoffHz * 0.42), start + durationSec);

      const gain = this.ctx.createGain();
      const peak = 0.036 * velocity;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec + 0.25);

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.setValueAtTime(detune, start);
      osc.connect(filter);

      // Subtle 2nd-harmonic bell tine decaying faster than fundamental
      const tineOsc = this.ctx.createOscillator();
      tineOsc.type = 'triangle';
      tineOsc.frequency.setValueAtTime(freq * 2, start);
      tineOsc.detune.setValueAtTime(-detune * 0.6, start);
      const tineGain = this.ctx.createGain();
      tineGain.gain.setValueAtTime(0.0001, start);
      tineGain.gain.linearRampToValueAtTime(0.24, start + 0.012);
      tineGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
      tineOsc.connect(tineGain);
      tineGain.connect(filter);

      filter.connect(gain);
      gain.connect(this.bgmBus);

      osc.start(start);
      osc.stop(start + durationSec + 0.28);
      tineOsc.start(start);
      tineOsc.stop(start + 0.22);
    });
  }

  private playLofiBassAt(t0: number, midi: number, durationSec: number, velocity: number): void {
    if (!this.ctx || !this.bgmBus) return;
    const freq = midiToHz(midi);

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    const tri = this.ctx.createOscillator();
    tri.type = 'triangle';
    tri.frequency.setValueAtTime(freq, t0);
    const triFilter = this.ctx.createBiquadFilter();
    triFilter.type = 'lowpass';
    triFilter.frequency.value = 340;
    const triGain = this.ctx.createGain();
    triGain.gain.value = 0.28;

    const gain = this.ctx.createGain();
    const peak = 0.105 * velocity;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peak, t0 + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec + 0.08);

    osc.connect(gain);
    tri.connect(triFilter);
    triFilter.connect(triGain);
    triGain.connect(gain);
    gain.connect(this.bgmBus);

    osc.start(t0);
    osc.stop(t0 + durationSec + 0.12);
    tri.start(t0);
    tri.stop(t0 + durationSec + 0.12);
  }

  private playLofiLeadAt(
    t0: number,
    midi: number,
    durationSec: number,
    velocity: number,
    voice: LofiLeadVoice,
  ): void {
    if (!this.ctx || !this.bgmBus) return;
    const freq = midiToHz(midi);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const gain = this.ctx.createGain();

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    if (voice === 'rhodes_bell') {
      filter.frequency.value = 2100;
      const peak = 0.056 * velocity;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec + 0.22);

      const bell = this.ctx.createOscillator();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(freq * 2, t0);
      bell.detune.setValueAtTime(2.5, t0);
      const bellGain = this.ctx.createGain();
      bellGain.gain.setValueAtTime(0.0001, t0);
      bellGain.gain.linearRampToValueAtTime(0.28, t0 + 0.01);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      bell.connect(bellGain);
      bellGain.connect(filter);
      bell.start(t0);
      bell.stop(t0 + 0.18);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmBus);
      osc.start(t0);
      osc.stop(t0 + durationSec + 0.26);
    } else if (voice === 'warm_flute') {
      filter.frequency.value = 1900;
      const peak = 0.058 * velocity;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec + 0.16);

      const body = this.ctx.createOscillator();
      body.type = 'triangle';
      body.frequency.setValueAtTime(freq, t0);
      const bodyGain = this.ctx.createGain();
      bodyGain.gain.value = 0.3;

      // Subtle warm vibrato LFO (4.8 Hz, ±6 cents)
      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 4.8;
      const lfoDepth = this.ctx.createGain();
      lfoDepth.gain.value = 6;
      lfo.connect(lfoDepth);
      lfoDepth.connect(osc.detune);
      lfoDepth.connect(body.detune);

      osc.connect(filter);
      body.connect(bodyGain);
      bodyGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmBus);

      lfo.start(t0);
      lfo.stop(t0 + durationSec + 0.2);
      osc.start(t0);
      osc.stop(t0 + durationSec + 0.2);
      body.start(t0);
      body.stop(t0 + durationSec + 0.2);
    } else {
      // kalimba: glassy short woody pluck
      filter.frequency.value = 2400;
      const peak = 0.054 * velocity;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(0.65, durationSec * 0.85 + 0.15));

      const over = this.ctx.createOscillator();
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 3, t0);
      const overGain = this.ctx.createGain();
      overGain.gain.setValueAtTime(0.0001, t0);
      overGain.gain.linearRampToValueAtTime(0.32, t0 + 0.004);
      overGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055);
      over.connect(overGain);
      overGain.connect(filter);
      over.start(t0);
      over.stop(t0 + 0.08);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmBus);
      osc.start(t0);
      osc.stop(t0 + Math.min(0.7, durationSec * 0.85 + 0.2));
    }
  }

  private playKickAt(t0: number, velocity: number): void {
    if (!this.ctx || !this.bgmBus || !this.noiseBuffer) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, t0);
    osc.frequency.exponentialRampToValueAtTime(44, t0 + 0.09);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(0.145 * velocity, t0 + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.19);
    osc.connect(gain);
    gain.connect(this.bgmBus);
    osc.start(t0);
    osc.stop(t0 + 0.22);

    // Soft pillowy lowpass thump
    const thump = this.ctx.createBufferSource();
    thump.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const tGain = this.ctx.createGain();
    tGain.gain.setValueAtTime(0.0001, t0);
    tGain.gain.linearRampToValueAtTime(0.045 * velocity, t0 + 0.003);
    tGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.028);
    thump.connect(lp);
    lp.connect(tGain);
    tGain.connect(this.bgmBus);
    thump.start(t0);
    thump.stop(t0 + 0.04);
  }

  private playSnareAt(t0: number, velocity: number): void {
    if (!this.ctx || !this.bgmBus || !this.noiseBuffer) return;
    const t = t0 + 0.008; // laid-back pocket offset

    const body = this.ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, t);
    body.frequency.exponentialRampToValueAtTime(128, t + 0.065);
    const bGain = this.ctx.createGain();
    bGain.gain.setValueAtTime(0.0001, t);
    bGain.gain.linearRampToValueAtTime(0.048 * velocity, t + 0.005);
    bGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    body.connect(bGain);
    bGain.connect(this.bgmBus);
    body.start(t);
    body.stop(t + 0.1);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1600;
    bp.Q.value = 1.0;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, t);
    nGain.gain.linearRampToValueAtTime(0.062 * velocity, t + 0.005);
    nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.bgmBus);
    noise.start(t);
    noise.stop(t + 0.14);
  }

  private playRimAt(t0: number, velocity: number): void {
    if (!this.ctx || !this.bgmBus || !this.noiseBuffer) return;
    const t = t0 + 0.006;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.028);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.048 * velocity, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
    osc.connect(g);
    g.connect(this.bgmBus);
    osc.start(t);
    osc.stop(t + 0.05);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2400;
    bp.Q.value = 2.0;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, t);
    nGain.gain.linearRampToValueAtTime(0.032 * velocity, t + 0.002);
    nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.bgmBus);
    noise.start(t);
    noise.stop(t + 0.04);
  }

  private playHatAt(t0: number, velocity: number, open: boolean): void {
    if (!this.ctx || !this.bgmBus || !this.noiseBuffer) return;
    const dur = open ? 0.095 : 0.028;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6400;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(0.024 * velocity, t0 + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.bgmBus);
    noise.start(t0);
    noise.stop(t0 + dur + 0.02);
  }

  private playVinylPopAt(t0: number): void {
    if (!this.ctx || !this.bgmBus || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3200;
    bp.Q.value = 3.0;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(AMBIENCE_LEVELS.vinylPop, t0 + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.012);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.bgmBus);
    noise.start(t0);
    noise.stop(t0 + 0.02);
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
