import type { LocaleText } from '../content/machines/schema.ts';

export type LofiLeadVoice = 'rhodes_bell' | 'warm_flute' | 'kalimba';

export interface LofiChordEvent {
  step: number;
  notes: readonly number[];
  durationSteps: number;
  velocity?: number;
}

export interface LofiNoteEvent {
  step: number;
  midi: number;
  durationSteps: number;
  velocity?: number;
}

export interface LofiDrumBar {
  kicks: readonly number[];
  snares: readonly number[];
  rims: readonly number[];
  hats: readonly number[];
  openHats?: readonly number[];
}

export interface LofiBarPattern {
  chords: readonly LofiChordEvent[];
  bass: readonly LofiNoteEvent[];
  lead: readonly LofiNoteEvent[];
  drums: LofiDrumBar;
}

export interface LofiTrack {
  id: string;
  title: LocaleText;
  bpm: number;
  /** Fractional delay applied to odd 16th steps (e.g. 0.16 = cozy swung pocket) */
  swing: number;
  busCutoffHz: number;
  delaySec: number;
  delayFeedback: number;
  rhodesCutoffHz: number;
  leadVoice: LofiLeadVoice;
  totalBars: number;
  bars: readonly LofiBarPattern[];
}

const EMPTY_DRUMS: LofiDrumBar = { kicks: [], snares: [], rims: [], hats: [] };

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ── Track 1: Den Den Town Rain (74 BPM, F Major 9 / D Dorian) ───────────────
function buildDenDenRainBars(): LofiBarPattern[] {
  const barChords: readonly (readonly LofiChordEvent[])[] = [
    // Bar 0: Gm9
    [{ step: 0, notes: [58, 62, 65, 69], durationSteps: 15, velocity: 0.9 }],
    // Bar 1: C13
    [{ step: 0, notes: [58, 64, 67, 69], durationSteps: 15, velocity: 0.88 }],
    // Bar 2: Fmaj9
    [{ step: 0, notes: [57, 60, 64, 67], durationSteps: 15, velocity: 0.92 }],
    // Bar 3: Dm9 -> Am7
    [
      { step: 0, notes: [53, 57, 60, 64], durationSteps: 7.5, velocity: 0.86 },
      { step: 8, notes: [55, 57, 60, 64], durationSteps: 7.5, velocity: 0.82 },
    ],
  ];

  const barBass: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 0, midi: 43, durationSteps: 6.5, velocity: 0.92 },
      { step: 7, midi: 50, durationSteps: 2.5, velocity: 0.7 },
      { step: 10, midi: 46, durationSteps: 5, velocity: 0.8 },
    ],
    [
      { step: 0, midi: 48, durationSteps: 6.5, velocity: 0.92 },
      { step: 7, midi: 43, durationSteps: 2.5, velocity: 0.72 },
      { step: 10, midi: 46, durationSteps: 5, velocity: 0.78 },
    ],
    [
      { step: 0, midi: 41, durationSteps: 6.5, velocity: 0.95 },
      { step: 7, midi: 48, durationSteps: 2.5, velocity: 0.7 },
      { step: 10, midi: 45, durationSteps: 5, velocity: 0.8 },
    ],
    [
      { step: 0, midi: 50, durationSteps: 7, velocity: 0.88 },
      { step: 8, midi: 45, durationSteps: 7, velocity: 0.85 },
    ],
  ];

  const sectionALead: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 2, midi: 69, durationSteps: 3.5, velocity: 0.82 },
      { step: 6, midi: 72, durationSteps: 4, velocity: 0.88 },
      { step: 12, midi: 74, durationSteps: 3.5, velocity: 0.78 },
    ],
    [
      { step: 0, midi: 72, durationSteps: 5, velocity: 0.86 },
      { step: 8, midi: 69, durationSteps: 3, velocity: 0.76 },
      { step: 12, midi: 67, durationSteps: 3.5, velocity: 0.8 },
    ],
    [
      { step: 2, midi: 69, durationSteps: 5, velocity: 0.85 },
      { step: 10, midi: 67, durationSteps: 2.5, velocity: 0.74 },
      { step: 13, midi: 65, durationSteps: 3, velocity: 0.78 },
    ],
    [
      { step: 0, midi: 69, durationSteps: 5, velocity: 0.8 },
      { step: 8, midi: 67, durationSteps: 6.5, velocity: 0.74 },
    ],
  ];

  const sectionBLead: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 0, midi: 77, durationSteps: 4.5, velocity: 0.84 },
      { step: 6, midi: 76, durationSteps: 3.5, velocity: 0.78 },
      { step: 10, midi: 74, durationSteps: 3.5, velocity: 0.82 },
      { step: 14, midi: 72, durationSteps: 2, velocity: 0.7 },
    ],
    [
      { step: 0, midi: 74, durationSteps: 4, velocity: 0.82 },
      { step: 6, midi: 72, durationSteps: 4, velocity: 0.8 },
      { step: 12, midi: 69, durationSteps: 3.5, velocity: 0.76 },
    ],
    [
      { step: 2, midi: 72, durationSteps: 3.5, velocity: 0.82 },
      { step: 6, midi: 69, durationSteps: 4, velocity: 0.85 },
      { step: 12, midi: 67, durationSteps: 2, velocity: 0.72 },
      { step: 14, midi: 69, durationSteps: 2, velocity: 0.75 },
    ],
    [
      { step: 0, midi: 72, durationSteps: 6, velocity: 0.8 },
      { step: 8, midi: 67, durationSteps: 6, velocity: 0.72 },
    ],
  ];

  const outroLead: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 2, midi: 69, durationSteps: 5, velocity: 0.72 },
      { step: 10, midi: 72, durationSteps: 5, velocity: 0.68 },
    ],
    [{ step: 0, midi: 69, durationSteps: 8, velocity: 0.66 }],
    [{ step: 0, midi: 65, durationSteps: 10, velocity: 0.58 }],
    [],
  ];

  const bars: LofiBarPattern[] = [];
  for (let i = 0; i < 16; i += 1) {
    const c = i % 4;
    if (i < 4) {
      // Intro: warm Rhodes + soft brushed hats; bass enters bars 2-3
      bars.push({
        chords: barChords[c],
        bass: i >= 2 ? barBass[c] : [],
        lead: [],
        drums: {
          kicks: i === 3 ? [0] : [],
          snares: [],
          rims: [],
          hats: i % 2 === 0 ? [0, 4, 8, 12] : [0, 4, 8, 10, 12, 14],
        },
      });
    } else if (i < 8) {
      // Section A: full cozy boom-bap + singing F-pentatonic melody A
      bars.push({
        chords: barChords[c],
        bass: barBass[c],
        lead: sectionALead[c],
        drums: {
          kicks: c === 3 ? [0, 10] : [0, 7, 10],
          snares: [4, 12],
          rims: [],
          hats: c % 2 === 0 ? [0, 2, 4, 6, 8, 10, 12, 14] : [0, 2, 4, 6, 7, 8, 10, 12, 14],
          openHats: c === 1 || c === 3 ? [14] : undefined,
        },
      });
    } else if (i < 12) {
      // Section B: gentle chord re-articulation on step 10 + lifted melody B
      const baseChord = barChords[c];
      const pushedChords: LofiChordEvent[] =
        c < 3
          ? [
              { ...baseChord[0], durationSteps: 9.5 },
              {
                step: 10,
                notes: baseChord[0].notes,
                durationSteps: 5.5,
                velocity: (baseChord[0].velocity ?? 0.85) * 0.72,
              },
            ]
          : [...baseChord];
      bars.push({
        chords: pushedChords,
        bass: barBass[c],
        lead: sectionBLead[c],
        drums: {
          kicks: c === 0 ? [0, 6, 10] : [0, 7, 10],
          snares: [4, 12],
          rims: c === 2 ? [15] : [],
          hats: [0, 2, 4, 6, 8, 10, 11, 12, 14],
          openHats: c === 3 ? [6, 14] : undefined,
        },
      });
    } else if (i < 14) {
      // Outro Pt 1: snare drops to mellow rimshot
      bars.push({
        chords: barChords[c],
        bass: barBass[c],
        lead: outroLead[c],
        drums: {
          kicks: [0, 10],
          snares: [],
          rims: [4, 12],
          hats: [0, 4, 8, 12],
        },
      });
    } else {
      // Outro Pt 2: drums drop out; warm Fmaj9 / Dm9 Rhodes resolve softly
      bars.push({
        chords:
          i === 14
            ? [{ step: 0, notes: [57, 60, 64, 67], durationSteps: 15.5, velocity: 0.82 }]
            : [{ step: 0, notes: [53, 57, 60, 64], durationSteps: 15.5, velocity: 0.74 }],
        bass: i === 14 ? [{ step: 0, midi: 41, durationSteps: 14, velocity: 0.72 }] : [],
        lead: outroLead[c],
        drums: EMPTY_DRUMS,
      });
    }
  }
  return bars;
}

// ── Track 2: Kissaten Cream Soda (80 BPM, Eb Major / C Minor 9) ─────────────
function buildKissatenSunsetBars(): LofiBarPattern[] {
  const barChords: readonly (readonly LofiChordEvent[])[] = [
    // Bar 0: Abmaj9
    [{ step: 0, notes: [56, 60, 63, 67], durationSteps: 15, velocity: 0.9 }],
    // Bar 1: Gm7 -> passing G7 on step 12
    [
      { step: 0, notes: [55, 58, 62, 65], durationSteps: 11.5, velocity: 0.88 },
      { step: 12, notes: [55, 59, 62, 65], durationSteps: 3.5, velocity: 0.72 },
    ],
    // Bar 2: Cm9
    [{ step: 0, notes: [51, 55, 58, 62], durationSteps: 15, velocity: 0.92 }],
    // Bar 3: Fm9 -> Bb13
    [
      { step: 0, notes: [53, 56, 60, 63], durationSteps: 7.5, velocity: 0.86 },
      { step: 8, notes: [56, 58, 62, 67], durationSteps: 7.5, velocity: 0.86 },
    ],
  ];

  const barBass: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 0, midi: 44, durationSteps: 5.5, velocity: 0.9 },
      { step: 6, midi: 51, durationSteps: 3.5, velocity: 0.74 },
      { step: 10, midi: 44, durationSteps: 5, velocity: 0.82 },
    ],
    [
      { step: 0, midi: 43, durationSteps: 5.5, velocity: 0.9 },
      { step: 6, midi: 50, durationSteps: 3.5, velocity: 0.74 },
      { step: 12, midi: 43, durationSteps: 3, velocity: 0.76 },
    ],
    [
      { step: 0, midi: 48, durationSteps: 5.5, velocity: 0.94 },
      { step: 6, midi: 43, durationSteps: 3.5, velocity: 0.76 },
      { step: 10, midi: 46, durationSteps: 4.5, velocity: 0.8 },
    ],
    [
      { step: 0, midi: 41, durationSteps: 6.5, velocity: 0.9 },
      { step: 8, midi: 46, durationSteps: 6.5, velocity: 0.88 },
    ],
  ];

  const sectionALead: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 0, midi: 67, durationSteps: 2.5, velocity: 0.8 },
      { step: 3, midi: 70, durationSteps: 2.5, velocity: 0.78 },
      { step: 6, midi: 72, durationSteps: 4, velocity: 0.86 },
      { step: 12, midi: 75, durationSteps: 3.5, velocity: 0.82 },
    ],
    [
      { step: 0, midi: 74, durationSteps: 4, velocity: 0.85 },
      { step: 6, midi: 72, durationSteps: 3, velocity: 0.78 },
      { step: 10, midi: 70, durationSteps: 4.5, velocity: 0.8 },
    ],
    [
      { step: 2, midi: 72, durationSteps: 3.5, velocity: 0.82 },
      { step: 6, midi: 75, durationSteps: 4, velocity: 0.86 },
      { step: 12, midi: 74, durationSteps: 3, velocity: 0.76 },
    ],
    [
      { step: 0, midi: 72, durationSteps: 4.5, velocity: 0.82 },
      { step: 6, midi: 70, durationSteps: 3.5, velocity: 0.78 },
      { step: 10, midi: 67, durationSteps: 5, velocity: 0.76 },
    ],
  ];

  const sectionBLead: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 0, midi: 79, durationSteps: 4.5, velocity: 0.84 },
      { step: 6, midi: 77, durationSteps: 3.5, velocity: 0.8 },
      { step: 10, midi: 75, durationSteps: 4.5, velocity: 0.82 },
    ],
    [
      { step: 0, midi: 74, durationSteps: 4, velocity: 0.8 },
      { step: 6, midi: 72, durationSteps: 3, velocity: 0.76 },
      { step: 10, midi: 74, durationSteps: 2.5, velocity: 0.78 },
      { step: 14, midi: 75, durationSteps: 2, velocity: 0.74 },
    ],
    [
      { step: 0, midi: 72, durationSteps: 4.5, velocity: 0.84 },
      { step: 6, midi: 70, durationSteps: 3.5, velocity: 0.78 },
      { step: 10, midi: 67, durationSteps: 5, velocity: 0.8 },
    ],
    [
      { step: 2, midi: 70, durationSteps: 3.5, velocity: 0.76 },
      { step: 6, midi: 72, durationSteps: 4, velocity: 0.8 },
      { step: 12, midi: 70, durationSteps: 3.5, velocity: 0.74 },
    ],
  ];

  const bars: LofiBarPattern[] = [];
  for (let i = 0; i < 16; i += 1) {
    const c = i % 4;
    if (i < 4) {
      // Intro: bright Rhodes + bouncy bass + soft rimshot on bars 2-3
      bars.push({
        chords: barChords[c],
        bass: barBass[c],
        lead: [],
        drums: {
          kicks: i >= 2 ? [0] : [],
          snares: [],
          rims: i >= 2 ? [4, 12] : [],
          hats: [0, 4, 8, 12],
        },
      });
    } else if (i < 8) {
      // Section A: bouncy swung groove + Eb-major flute melody A
      bars.push({
        chords: barChords[c],
        bass: barBass[c],
        lead: sectionALead[c],
        drums: {
          kicks: [0, 6, 10],
          snares: [4, 12],
          rims: c % 2 === 1 ? [15] : [],
          hats: [0, 2, 4, 6, 8, 10, 12, 13, 14],
          openHats: c === 3 ? [14] : undefined,
        },
      });
    } else if (i < 12) {
      // Section B: rhythmic Rhodes chord stabs on 0, 6, 10 + descending flute melody B
      const baseNotes = barChords[c][0].notes;
      const stabChords: LofiChordEvent[] =
        c === 3
          ? [...barChords[c]]
          : [
              { step: 0, notes: baseNotes, durationSteps: 5, velocity: 0.88 },
              { step: 6, notes: baseNotes, durationSteps: 3.5, velocity: 0.72 },
              {
                step: 10,
                notes: c === 1 ? [55, 59, 62, 65] : baseNotes,
                durationSteps: 5.5,
                velocity: 0.8,
              },
            ];
      bars.push({
        chords: stabChords,
        bass: barBass[c],
        lead: sectionBLead[c],
        drums: {
          kicks: i === 8 ? [0, 10] : [0, 6, 10],
          snares: [4, 12],
          rims: [],
          hats: [0, 2, 4, 6, 8, 10, 12, 14],
          openHats: c === 1 || c === 3 ? [6] : undefined,
        },
      });
    } else if (i < 14) {
      // Outro Pt 1: rimshot groove winds down
      bars.push({
        chords: barChords[c],
        bass: barBass[c],
        lead:
          i === 12
            ? [{ step: 2, midi: 75, durationSteps: 6, velocity: 0.7 }]
            : [{ step: 0, midi: 70, durationSteps: 7, velocity: 0.66 }],
        drums: {
          kicks: [0],
          snares: [],
          rims: [4, 12],
          hats: [0, 4, 8, 12],
        },
      });
    } else {
      // Outro Pt 2: Abmaj9 -> Eb6/9 warm resolution
      bars.push({
        chords:
          i === 14
            ? [{ step: 0, notes: [56, 60, 63, 67], durationSteps: 15.5, velocity: 0.82 }]
            : [{ step: 0, notes: [55, 58, 60, 62], durationSteps: 15.5, velocity: 0.78 }],
        bass:
          i === 14
            ? [{ step: 0, midi: 44, durationSteps: 14, velocity: 0.75 }]
            : [{ step: 0, midi: 39, durationSteps: 15, velocity: 0.74 }],
        lead: i === 15 ? [{ step: 2, midi: 67, durationSteps: 11, velocity: 0.6 }] : [],
        drums: EMPTY_DRUMS,
      });
    }
  }
  return bars;
}

// ── Track 3: Midnight Shutter (68 BPM, A Minor 9 / F Lydian) ────────────────
function buildMidnightShutterBars(): LofiBarPattern[] {
  const barChords: readonly (readonly LofiChordEvent[])[] = [
    // Bar 0: Fmaj9
    [{ step: 0, notes: [53, 57, 60, 64], durationSteps: 15.5, velocity: 0.88 }],
    // Bar 1: Em7
    [{ step: 0, notes: [52, 55, 59, 62], durationSteps: 15.5, velocity: 0.86 }],
    // Bar 2: Dm9
    [{ step: 0, notes: [53, 57, 60, 64], durationSteps: 15.5, velocity: 0.88 }],
    // Bar 3: Am9 -> Am7
    [
      { step: 0, notes: [52, 55, 59, 64], durationSteps: 7.5, velocity: 0.84 },
      { step: 8, notes: [52, 55, 60, 64], durationSteps: 7.5, velocity: 0.8 },
    ],
  ];

  const barBass: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 0, midi: 41, durationSteps: 8.5, velocity: 0.88 },
      { step: 10, midi: 48, durationSteps: 5.5, velocity: 0.72 },
    ],
    [
      { step: 0, midi: 40, durationSteps: 8.5, velocity: 0.88 },
      { step: 10, midi: 47, durationSteps: 5.5, velocity: 0.7 },
    ],
    [
      { step: 0, midi: 38, durationSteps: 8.5, velocity: 0.9 },
      { step: 10, midi: 45, durationSteps: 5.5, velocity: 0.72 },
    ],
    [
      { step: 0, midi: 45, durationSteps: 7, velocity: 0.86 },
      { step: 8, midi: 40, durationSteps: 7, velocity: 0.78 },
    ],
  ];

  const walkingBassB: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 0, midi: 41, durationSteps: 5.5, velocity: 0.9 },
      { step: 6, midi: 45, durationSteps: 3.5, velocity: 0.74 },
      { step: 10, midi: 48, durationSteps: 5, velocity: 0.78 },
    ],
    [
      { step: 0, midi: 40, durationSteps: 5.5, velocity: 0.88 },
      { step: 6, midi: 43, durationSteps: 3.5, velocity: 0.72 },
      { step: 10, midi: 47, durationSteps: 5, velocity: 0.76 },
    ],
    [
      { step: 0, midi: 38, durationSteps: 5.5, velocity: 0.9 },
      { step: 6, midi: 41, durationSteps: 3.5, velocity: 0.74 },
      { step: 10, midi: 45, durationSteps: 5, velocity: 0.78 },
    ],
    [
      { step: 0, midi: 45, durationSteps: 5.5, velocity: 0.88 },
      { step: 6, midi: 43, durationSteps: 3.5, velocity: 0.72 },
      { step: 10, midi: 40, durationSteps: 5, velocity: 0.76 },
    ],
  ];

  const sectionALead: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 2, midi: 76, durationSteps: 4.5, velocity: 0.82 },
      { step: 10, midi: 72, durationSteps: 4.5, velocity: 0.76 },
    ],
    [
      { step: 0, midi: 71, durationSteps: 5, velocity: 0.78 },
      { step: 8, midi: 69, durationSteps: 6, velocity: 0.74 },
    ],
    [
      { step: 2, midi: 72, durationSteps: 3.5, velocity: 0.8 },
      { step: 6, midi: 69, durationSteps: 4, velocity: 0.76 },
      { step: 12, midi: 67, durationSteps: 3.5, velocity: 0.72 },
    ],
    [
      { step: 0, midi: 69, durationSteps: 6, velocity: 0.78 },
      { step: 10, midi: 64, durationSteps: 5, velocity: 0.7 },
    ],
  ];

  const sectionBLead: readonly (readonly LofiNoteEvent[])[] = [
    [
      { step: 0, midi: 81, durationSteps: 4, velocity: 0.76 },
      { step: 6, midi: 79, durationSteps: 3.5, velocity: 0.74 },
      { step: 10, midi: 76, durationSteps: 5, velocity: 0.8 },
    ],
    [
      { step: 2, midi: 74, durationSteps: 4, velocity: 0.76 },
      { step: 8, midi: 72, durationSteps: 3.5, velocity: 0.74 },
      { step: 12, midi: 71, durationSteps: 3.5, velocity: 0.7 },
    ],
    [
      { step: 0, midi: 76, durationSteps: 3.5, velocity: 0.78 },
      { step: 4, midi: 74, durationSteps: 3.5, velocity: 0.74 },
      { step: 10, midi: 72, durationSteps: 5, velocity: 0.76 },
    ],
    [
      { step: 0, midi: 71, durationSteps: 5, velocity: 0.74 },
      { step: 8, midi: 69, durationSteps: 7, velocity: 0.72 },
    ],
  ];

  const bars: LofiBarPattern[] = [];
  for (let i = 0; i < 16; i += 1) {
    const c = i % 4;
    if (i < 4) {
      // Intro: hushed Rhodes pads + sparse single kalimba shimmer notes on bars 2-3
      bars.push({
        chords: barChords[c],
        bass: i >= 2 ? barBass[c] : [],
        lead:
          i === 2
            ? [{ step: 4, midi: 76, durationSteps: 6, velocity: 0.62 }]
            : i === 3
              ? [{ step: 8, midi: 71, durationSteps: 6, velocity: 0.6 }]
              : [],
        drums: EMPTY_DRUMS,
      });
    } else if (i < 8) {
      // Section A: half-time dusty groove + sleepy kalimba motif A
      bars.push({
        chords: barChords[c],
        bass: barBass[c],
        lead: sectionALead[c],
        drums: {
          kicks: [0, 10],
          snares: [],
          rims: [4, 12],
          hats: [0, 2, 6, 8, 12, 14],
        },
      });
    } else if (i < 12) {
      // Section B: arpeggiated Rhodes re-voicing + walking bass + high kalimba motif B
      const base = barChords[c][0].notes;
      const arpChords: LofiChordEvent[] = [
        { step: 0, notes: base, durationSteps: 7.5, velocity: 0.84 },
        { step: 8, notes: [base[1], base[2], base[3], base[0] + 12], durationSteps: 7.5, velocity: 0.64 },
      ];
      bars.push({
        chords: arpChords,
        bass: walkingBassB[c],
        lead: sectionBLead[c],
        drums: {
          kicks: c === 2 ? [0, 7, 10] : [0, 10],
          snares: c === 1 || c === 3 ? [12] : [],
          rims: [4, 12],
          hats: [0, 2, 4, 6, 8, 10, 12, 14],
          openHats: c === 3 ? [14] : undefined,
        },
      });
    } else if (i < 14) {
      // Outro Pt 1: half-time rim fades out
      bars.push({
        chords: barChords[c],
        bass: barBass[c],
        lead: i === 12 ? [{ step: 4, midi: 72, durationSteps: 8, velocity: 0.62 }] : [],
        drums: {
          kicks: [0],
          snares: [],
          rims: [4],
          hats: [0, 8],
        },
      });
    } else {
      // Outro Pt 2: pure muted Dm9 -> Am9 Rhodes sustain
      bars.push({
        chords:
          i === 14
            ? [{ step: 0, notes: [53, 57, 60, 64], durationSteps: 15.5, velocity: 0.78 }]
            : [{ step: 0, notes: [52, 55, 59, 64], durationSteps: 15.5, velocity: 0.72 }],
        bass:
          i === 14
            ? [{ step: 0, midi: 38, durationSteps: 14, velocity: 0.7 }]
            : [{ step: 0, midi: 45, durationSteps: 15, velocity: 0.66 }],
        lead: [],
        drums: EMPTY_DRUMS,
      });
    }
  }
  return bars;
}

export const LOFI_TRACKS: readonly LofiTrack[] = [
  {
    id: 'den-den-rain',
    title: { zhTW: '電氣街の雨音', ja: 'でんでんタウンの雨' },
    bpm: 74,
    swing: 0.16,
    busCutoffHz: 2700,
    delaySec: 0.304,
    delayFeedback: 0.26,
    rhodesCutoffHz: 1850,
    leadVoice: 'rhodes_bell',
    totalBars: 16,
    bars: buildDenDenRainBars(),
  },
  {
    id: 'kissaten-sunset',
    title: { zhTW: '純喫茶クリームソーダ', ja: '純喫茶クリームソーダ' },
    bpm: 80,
    swing: 0.18,
    busCutoffHz: 3100,
    delaySec: 0.281,
    delayFeedback: 0.24,
    rhodesCutoffHz: 2250,
    leadVoice: 'warm_flute',
    totalBars: 16,
    bars: buildKissatenSunsetBars(),
  },
  {
    id: 'midnight-shutter',
    title: { zhTW: '深夜のシャッター街', ja: '深夜のシャッター街' },
    bpm: 68,
    swing: 0.14,
    busCutoffHz: 2300,
    delaySec: 0.331,
    delayFeedback: 0.30,
    rhodesCutoffHz: 1550,
    leadVoice: 'kalimba',
    totalBars: 16,
    bars: buildMidnightShutterBars(),
  },
];

/**
 * Non-repeating Fisher-Yates shuffle bag ensuring every track plays evenly
 * and never repeats immediately back-to-back across bag boundaries.
 */
export class LofiPlaylist {
  private tracks: readonly LofiTrack[];
  private rng: () => number;
  private bag: number[] = [];
  private activeIdx = 0;

  constructor(tracks: readonly LofiTrack[] = LOFI_TRACKS, rng: () => number = Math.random) {
    if (tracks.length === 0) {
      throw new Error('LofiPlaylist requires at least one track.');
    }
    this.tracks = tracks;
    this.rng = rng;
    this.refillBag(-1);
    this.activeIdx = this.bag.shift()!;
  }

  private refillBag(avoidFirstIdx: number): void {
    const order = Array.from({ length: this.tracks.length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.rng() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    if (order.length > 1 && order[0] === avoidFirstIdx) {
      const swapWith = 1 + Math.floor(this.rng() * (order.length - 1));
      const tmp = order[0];
      order[0] = order[swapWith];
      order[swapWith] = tmp;
    }
    this.bag = order;
  }

  current(): LofiTrack {
    return this.tracks[this.activeIdx];
  }

  next(): LofiTrack {
    if (this.bag.length === 0) {
      this.refillBag(this.activeIdx);
    }
    this.activeIdx = this.bag.shift()!;
    return this.tracks[this.activeIdx];
  }
}
