import assert from 'node:assert/strict';
import test from 'node:test';
import { AMBIENCE_LEVELS, AudioEngine, BGM_BUS_GAIN } from '../src/engine/audioEngine.ts';
import { LOFI_TRACKS, LofiPlaylist, midiToHz } from '../src/engine/lofiTracks.ts';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('midiToHz maps standard concert pitches accurately', () => {
  assert.equal(midiToHz(69), 440);
  assert.ok(Math.abs(midiToHz(60) - 261.6256) < 0.01);
  assert.ok(Math.abs(midiToHz(41) - 87.3071) < 0.01);
});

test('LOFI_TRACKS defines 3 original 16-bar Lo-fi compositions with valid musical structure', () => {
  assert.equal(LOFI_TRACKS.length, 3);
  const ids = new Set<string>();

  for (const track of LOFI_TRACKS) {
    assert.ok(!ids.has(track.id), `duplicate track id: ${track.id}`);
    ids.add(track.id);
    assert.ok(track.title.zhTW.trim().length > 0);
    assert.ok(track.title.ja.trim().length > 0);
    assert.ok(track.bpm >= 60 && track.bpm <= 90, `${track.id} bpm ${track.bpm} out of Lo-fi range`);
    assert.ok(track.swing >= 0.10 && track.swing <= 0.25, `${track.id} swing ${track.swing} out of range`);
    assert.ok(track.delayFeedback <= 0.34, `${track.id} delayFeedback too high`);
    assert.equal(track.totalBars, 16);
    assert.equal(track.bars.length, 16);

    let mainDrumHits = 0;
    let sectionALeadNotes = 0;
    let sectionBLeadNotes = 0;
    let outroDrumHits = 0;

    track.bars.forEach((bar, barIdx) => {
      assert.ok(bar.chords.length >= 1, `${track.id} bar ${barIdx} missing chords`);
      for (const chord of bar.chords) {
        assert.ok(chord.step >= 0 && chord.step < 16);
        assert.ok(chord.notes.length >= 3, `${track.id} bar ${barIdx} chord needs >= 3 notes`);
        for (const midi of chord.notes) {
          assert.ok(midi >= 28 && midi <= 96, `${track.id} chord midi ${midi} out of range`);
        }
      }
      for (const note of [...bar.bass, ...bar.lead]) {
        assert.ok(note.step >= 0 && note.step < 16);
        assert.ok(note.midi >= 28 && note.midi <= 96, `${track.id} midi ${note.midi} out of range`);
        assert.ok(note.durationSteps > 0);
      }
      const drumCount =
        bar.drums.kicks.length +
        bar.drums.snares.length +
        bar.drums.rims.length +
        bar.drums.hats.length +
        (bar.drums.openHats?.length ?? 0);

      if (barIdx >= 4 && barIdx < 12) mainDrumHits += drumCount;
      if (barIdx >= 4 && barIdx < 8) sectionALeadNotes += bar.lead.length;
      if (barIdx >= 8 && barIdx < 12) sectionBLeadNotes += bar.lead.length;
      if (barIdx >= 14) outroDrumHits += drumCount;
    });

    assert.ok(mainDrumHits >= 24, `${track.id} main sections should have drums`);
    assert.ok(sectionALeadNotes >= 6, `${track.id} Section A should have lyrical melody`);
    assert.ok(sectionBLeadNotes >= 6, `${track.id} Section B should have lyrical melody`);
    assert.equal(outroDrumHits, 0, `${track.id} final outro bars should drop drums`);
  }
});

test('LofiPlaylist random shuffle bag visits all 3 tracks evenly and never repeats back-to-back', () => {
  for (const seed of [1, 7, 42, 1337, 99999]) {
    const playlist = new LofiPlaylist(LOFI_TRACKS, makeSeededRng(seed));
    let prev = playlist.current();
    const seenInCycle = new Set<string>([prev.id]);

    for (let i = 1; i <= 60; i += 1) {
      const next = playlist.next();
      assert.notEqual(next.id, prev.id, `seed ${seed} repeated ${next.id} back-to-back at draw ${i}`);
      seenInCycle.add(next.id);
      if ((i + 1) % 3 === 0) {
        assert.equal(seenInCycle.size, 3, `seed ${seed} cycle ending at draw ${i} missed a track`);
        seenInCycle.clear();
      }
      prev = next;
    }
  }

  // Different seeds should produce varied track sequences
  const sequences = [1, 2, 3, 4, 5, 6].map((seed) => {
    const pl = new LofiPlaylist(LOFI_TRACKS, makeSeededRng(seed));
    return [pl.current().id, pl.next().id, pl.next().id].join(',');
  });
  assert.ok(new Set(sequences).size >= 2, 'expected varied shuffle orders across seeds');
});

test('AudioEngine keeps ambient vinyl, rain, and hum noise floors gentle beneath Lo-fi BGM', () => {
  assert.ok(AMBIENCE_LEVELS.vinylHiss > 0 && AMBIENCE_LEVELS.vinylHiss <= 0.002);
  assert.ok(AMBIENCE_LEVELS.rainBed >= 0.045 && AMBIENCE_LEVELS.rainBed <= 0.08);
  assert.ok(AMBIENCE_LEVELS.rainDrop > 0 && AMBIENCE_LEVELS.rainDrop <= 0.035);
  assert.ok(AMBIENCE_LEVELS.vinylPop > 0 && AMBIENCE_LEVELS.vinylPop <= 0.004);
  assert.ok(AMBIENCE_LEVELS.humDefault > 0 && AMBIENCE_LEVELS.humDefault <= 0.01);
  assert.ok(AMBIENCE_LEVELS.humMidnight > 0 && AMBIENCE_LEVELS.humMidnight <= 0.012);
  assert.ok(BGM_BUS_GAIN >= 0.8);
});

test('AudioEngine enables rain ambience only on rainy moods when BGM or SFX is active', () => {
  const audio = new AudioEngine();

  audio.setPreferences(true, true, '1992', 'rain_night');
  const full = audio.getTargetAmbienceLevels();
  assert.equal(full.rain, AMBIENCE_LEVELS.rainBed);
  assert.ok(full.hum > 0);
  assert.ok(full.vinyl > 0);

  audio.setPreferences(true, false, '1992', 'rain_night');
  const sfxOnly = audio.getTargetAmbienceLevels();
  assert.equal(sfxOnly.rain, AMBIENCE_LEVELS.rainBed);
  assert.equal(sfxOnly.hum, 0);
  assert.equal(sfxOnly.vinyl, 0);

  audio.setPreferences(false, false, '1992', 'rain_night');
  const muted = audio.getTargetAmbienceLevels();
  assert.equal(muted.rain, 0);
  assert.equal(muted.hum, 0);
  assert.equal(muted.vinyl, 0);

  for (const mood of ['afternoon', 'dusk_neon', 'midnight'] as const) {
    audio.setPreferences(true, true, '1992', mood);
    assert.equal(audio.getTargetAmbienceLevels().rain, 0, `${mood} should not play rain`);
  }
});

test('AudioEngine safely exposes track rotation and handles headless lifecycle without window', () => {
  const audio = new AudioEngine();
  const first = audio.getCurrentTrack();
  assert.ok(LOFI_TRACKS.some((t) => t.id === first.id));

  const second = audio.skipToNextTrack();
  assert.notEqual(second.id, first.id);

  audio.unlock();
  audio.setPreferences(true, false, '1992', 'afternoon');
  audio.setPreferences(true, true, '1992', 'rain_night');
  audio.dispose();
});
