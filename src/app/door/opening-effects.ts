/**
 * Door opening effects: each door gets one of six, so the doors open differently day by day.
 * A door is drawn as one or more pieces (copies of the tile, cut with clip-path) that fly away
 * after an effect-specific lead-in (see door.component.scss, classes .effect-<name>).
 */

export interface DoorPiece {
  clip: string;
  /** Where the piece flies to, relative to the door size. */
  tx: string;
  ty: string;
  rotate: string;
  scale: number;
  delay: number;
}

export interface OpeningEffect {
  name: 'shake' | 'crack' | 'avalanche' | 'paper' | 'tear' | 'confetti';
  /** Shown while the door is still closed, so everyone knows what is coming. */
  label: string;
  pieces: DoorPiece[];
}

const whole = 'inset(0)';

export const OPENING_EFFECTS: OpeningEffect[] = [
  {
    name: 'shake', label: 'Zittert und springt auf',
    pieces: [{clip: whole, tx: '0%', ty: '-30%', rotate: '0deg', scale: 1.5, delay: 700}],
  },
  {
    name: 'crack', label: 'Bekommt Risse und zerbricht',
    pieces: [
      {clip: 'polygon(0 0, 45% 0, 38% 40%, 0 55%)', tx: '-30%', ty: '160%', rotate: '-35deg', scale: 1, delay: 750},
      {clip: 'polygon(45% 0, 100% 0, 100% 35%, 62% 45%, 38% 40%)', tx: '25%', ty: '170%', rotate: '30deg', scale: 1, delay: 800},
      {clip: 'polygon(0 55%, 38% 40%, 52% 70%, 30% 100%, 0 100%)', tx: '-20%', ty: '190%', rotate: '20deg', scale: 1, delay: 850},
      {clip: 'polygon(38% 40%, 62% 45%, 70% 100%, 30% 100%, 52% 70%)', tx: '5%', ty: '200%', rotate: '-15deg', scale: 1, delay: 820},
      {clip: 'polygon(62% 45%, 100% 35%, 100% 100%, 70% 100%)', tx: '30%', ty: '180%', rotate: '40deg', scale: 1, delay: 780},
    ],
  },
  {
    name: 'avalanche', label: 'Eine Schneelawine drückt es weg',
    pieces: [{clip: whole, tx: '0%', ty: '140%', rotate: '6deg', scale: .9, delay: 650}],
  },
  {
    name: 'paper', label: 'Fliegt davon wie ein Blatt Papier',
    pieces: [{clip: whole, tx: '130%', ty: '-140%', rotate: '200deg', scale: .4, delay: 300}],
  },
  {
    name: 'tear', label: 'Reißt auf wie Geschenkpapier',
    pieces: [
      {clip: 'polygon(0 0, 52% 0, 46% 15%, 54% 30%, 46% 45%, 54% 60%, 46% 75%, 54% 90%, 48% 100%, 0 100%)',
        tx: '-70%', ty: '20%', rotate: '-28deg', scale: 1, delay: 500},
      {clip: 'polygon(52% 0, 100% 0, 100% 100%, 48% 100%, 54% 90%, 46% 75%, 54% 60%, 46% 45%, 54% 30%, 46% 15%)',
        tx: '70%', ty: '20%', rotate: '28deg', scale: 1, delay: 500},
    ],
  },
  {
    name: 'confetti', label: 'Platzt in einer Konfetti-Explosion',
    pieces: [{clip: whole, tx: '0%', ty: '0%', rotate: '0deg', scale: 0, delay: 600}],
  },
];

/** Fixed per door, so a door always opens the same way. */
export function effectForDay(day: number): OpeningEffect {
  return OPENING_EFFECTS[day % OPENING_EFFECTS.length];
}

/** How long the opening animation runs before the prize appears (ms). */
export const OPENING_MS = 1700;
