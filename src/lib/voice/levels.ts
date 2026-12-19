// Phone microphones can deliver intelligible speech well below −42 dBFS.
// Map levels in dB so soft speech moves the meter too. Zero stays empty.
export function displayLevel(rms: number) {
  return Math.max(0, Math.min(1, (20 * Math.log10(rms) + 72) / 60))
}

// Use the same sound detector during the check and the learner's turn.
// Measure time in audio samples so the result does not depend on frame size.
export class SpeechLevel {
  private noise = 0
  private voiced = 0
  private peak = 0
  quiet = 0

  get heard() { return this.voiced >= 0.1 }
  // Decoding Opus silence can leave subnormal samples far below the noise floor.
  get hasSignal() { return this.peak > 1e-8 }

  add(rms: number, seconds: number) {
    this.peak = Math.max(this.peak, rms)
    const threshold = Math.max(0.0009, Math.min(0.008, 2.5 * this.noise))
    if (!this.heard) {
      if (rms >= threshold) this.voiced += seconds
      else {
        this.voiced = Math.max(0, this.voiced - seconds)
        this.noise += Math.min(1, 5 * seconds) * (rms - this.noise)
      }
    }
    // A lower release threshold keeps quiet syllables together. Retain
    // headroom for room noise when the speaker is close to the mic.
    const release = Math.max(threshold * 0.7, Math.min(0.008, this.peak * 0.08))
    this.quiet = rms < release ? this.quiet + seconds : 0
  }
}
