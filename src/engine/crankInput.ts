export interface CrankCallbacks {
  onRatchetTick?: (heavyFactor: number, angleDeg: number) => void;
  onSnapDispense?: () => void;
  onTurnComplete?: () => void;
  onJam?: () => void;
}

/**
 * 360° mechanical ratchet crank controller shared by mouse drag, touch drag, wheel, hold button, and keyboard.
 */
export class CrankController {
  angleDeg = 0;
  unlocked = false;
  dispensedThisTurn = false;
  jammed = false;
  angularVelocity = 0;
  private lastTickStep = 0;
  private lastPointerAngleRad: number | null = null;
  private dragging = false;
  private jamArmed = false;

  reset(unlocked: boolean, allowMicroJam = false): void {
    this.angleDeg = 0;
    this.unlocked = unlocked;
    this.dispensedThisTurn = false;
    this.jammed = false;
    this.angularVelocity = 0;
    this.lastTickStep = 0;
    this.lastPointerAngleRad = null;
    this.dragging = false;
    this.jamArmed = allowMicroJam;
  }

  /**
   * Returns [0..1] torque resistance. Peaks in 90°–210° when lifting the capsule pile.
   */
  getHeavyFactor(angleDeg = this.angleDeg): number {
    if (angleDeg >= 90 && angleDeg <= 215) {
      const t = (angleDeg - 90) / 125;
      return Math.sin(t * Math.PI) * 0.85 + 0.15;
    }
    return 0.1;
  }

  beginPointerDrag(dx: number, dy: number): void {
    this.dragging = true;
    this.lastPointerAngleRad = Math.atan2(dy, dx);
  }

  movePointerDrag(dx: number, dy: number, callbacks: CrankCallbacks): void {
    if (!this.dragging || !this.unlocked || this.jammed) return;
    if (Math.hypot(dx, dy) < 8) return;
    const nextAngle = Math.atan2(dy, dx);
    if (this.lastPointerAngleRad === null) {
      this.lastPointerAngleRad = nextAngle;
      return;
    }
    let deltaRad = nextAngle - this.lastPointerAngleRad;
    // Wrap to (-PI, PI]
    if (deltaRad > Math.PI) deltaRad -= Math.PI * 2;
    if (deltaRad < -Math.PI) deltaRad += Math.PI * 2;
    this.lastPointerAngleRad = nextAngle;

    const deltaDeg = (deltaRad * 180) / Math.PI;
    // Ratchet only advances clockwise (ignore backward wiggle)
    if (deltaDeg > 0) {
      this.advance(deltaDeg, callbacks);
    }
  }

  endPointerDrag(): void {
    this.dragging = false;
    this.lastPointerAngleRad = null;
  }

  clearJam(): void {
    this.jammed = false;
    this.jamArmed = false;
  }

  updateFromHold(dt: number, callbacks: CrankCallbacks): void {
    if (!this.unlocked || this.jammed) {
      this.angularVelocity *= 0.85;
      return;
    }
    const heavy = this.getHeavyFactor();
    // Heavier torque zone visibly slows the crank for juicy mechanical feel
    const speedDegPerSec = 250 * (1 - heavy * 0.42);
    this.advance(speedDegPerSec * dt, callbacks);
  }

  nudgeDegrees(deltaDeg: number, callbacks: CrankCallbacks): void {
    if (!this.unlocked || this.jammed || deltaDeg <= 0) return;
    this.advance(deltaDeg, callbacks);
  }

  private advance(deltaDeg: number, callbacks: CrankCallbacks): void {
    const heavy = this.getHeavyFactor();
    const damped = Math.min(45, deltaDeg * (1 - heavy * 0.25));
    this.angleDeg = Math.min(360, this.angleDeg + damped);
    this.angularVelocity = damped * 0.12;

    // Optional playful micro-jam around 155° (cleared with a single tap on the cabinet!)
    if (this.jamArmed && !this.jammed && this.angleDeg >= 150 && this.angleDeg <= 170) {
      this.jammed = true;
      this.jamArmed = false;
      this.angularVelocity = 0;
      if (callbacks.onJam) callbacks.onJam();
      return;
    }

    const step = Math.floor(this.angleDeg / 18);
    if (step > this.lastTickStep) {
      this.lastTickStep = step;
      if (callbacks.onRatchetTick) {
        callbacks.onRatchetTick(heavy, this.angleDeg);
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(Math.round(8 + heavy * 12));
      }
    }

    if (!this.dispensedThisTurn && this.angleDeg >= 218) {
      this.dispensedThisTurn = true;
      if (callbacks.onSnapDispense) {
        callbacks.onSnapDispense();
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([18, 22, 32]);
      }
    }

    if (this.angleDeg >= 360) {
      this.unlocked = false;
      this.dragging = false;
      this.lastPointerAngleRad = null;
      this.angularVelocity = 0;
      if (callbacks.onTurnComplete) {
        callbacks.onTurnComplete();
      }
    }
  }
}
