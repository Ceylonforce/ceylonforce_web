// Procedural Web Audio API atmospheric soundscape + dynamic Click & Hold filter sweep
const PHASE_NOTES_HZ = [220, 261.63, 329.63, 392.0, 440.0]

class CeylonForceSoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private ambientFilter: BiquadFilterNode | null = null
  private holdOscGain: GainNode | null = null
  private holdOsc: OscillatorNode | null = null
  private oscNodes: OscillatorNode[] = []
  private enabled = false
  private initialized = false

  private initGraph() {
    if (this.initialized || typeof window === 'undefined') return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    try {
      const ctx = new AudioCtx()
      const master = ctx.createGain()
      master.gain.value = 0.0001
      master.connect(ctx.destination)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 340
      filter.Q.value = 1.4
      filter.connect(master)

      // Deep warm cosmic drone chord (A1, E2, A2, E3)
      const freqs: Array<{ hz: number; type: OscillatorType; gain: number; detune: number }> = [
        { hz: 55.0, type: 'sawtooth', gain: 0.09, detune: -4 },
        { hz: 82.41, type: 'triangle', gain: 0.08, detune: 3 },
        { hz: 110.0, type: 'sine', gain: 0.11, detune: 0 },
        { hz: 164.81, type: 'sine', gain: 0.055, detune: 6 },
      ]

      const oscs: OscillatorNode[] = []
      for (const spec of freqs) {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = spec.type
        osc.frequency.value = spec.hz
        osc.detune.value = spec.detune
        g.gain.value = spec.gain
        osc.connect(g)
        g.connect(filter)
        osc.start()
        oscs.push(osc)
      }

      // Dedicated harmonic swell oscillator for Click & Hold
      const holdOsc = ctx.createOscillator()
      const holdGain = ctx.createGain()
      holdOsc.type = 'triangle'
      holdOsc.frequency.value = 220
      holdGain.gain.value = 0.0001
      holdOsc.connect(holdGain)
      holdGain.connect(filter)
      holdOsc.start()

      this.ctx = ctx
      this.masterGain = master
      this.ambientFilter = filter
      this.holdOsc = holdOsc
      this.holdOscGain = holdGain
      this.oscNodes = oscs
      this.initialized = true
    } catch {
      // Audio unavailable or blocked by browser policy
    }
  }

  public enable(): boolean {
    this.initGraph()
    if (!this.ctx || !this.masterGain) return false
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setTargetAtTime(0.32, now, 0.35)
    this.enabled = true
    return true
  }

  public disable(): void {
    this.enabled = false
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.18)
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.disable()
      return false
    }
    return this.enable()
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  public setHoldIntensity(intensity: number): void {
    if (!this.enabled || !this.ctx || !this.ambientFilter || !this.holdOsc || !this.holdOscGain) {
      return
    }
    const v = Math.max(0, Math.min(1, intensity))
    const now = this.ctx.currentTime
    // Sweep low-pass filter wide open + lift harmonic swell as hold ramps up
    this.ambientFilter.frequency.setTargetAtTime(340 + v * 3600, now, 0.06)
    this.ambientFilter.Q.setTargetAtTime(1.4 + v * 6.0, now, 0.06)
    this.holdOsc.frequency.setTargetAtTime(220 + v * 220, now, 0.06)
    this.holdOscGain.gain.setTargetAtTime(0.0001 + v * 0.09, now, 0.06)
  }

  public setHyperMode(active: boolean): void {
    if (!this.enabled || !this.ctx || !this.ambientFilter) return
    const now = this.ctx.currentTime
    this.ambientFilter.frequency.setTargetAtTime(active ? 1150 : 340, now, 0.25)
    this.ambientFilter.Q.setTargetAtTime(active ? 3.2 : 1.4, now, 0.25)
  }

  public setTabHidden(hidden: boolean): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setTargetAtTime(hidden ? 0.0001 : 0.32, now, 0.12)
  }

  public playPhaseTransition(phaseIndex: number): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      const note = PHASE_NOTES_HZ[Math.abs(phaseIndex) % PHASE_NOTES_HZ.length]
      osc.type = 'sine'
      osc.frequency.setValueAtTime(note * 0.75, now)
      osc.frequency.exponentialRampToValueAtTime(note, now + 0.18)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(0.08, now + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65)
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now)
      osc.stop(now + 0.7)
    } catch {
      // Ignore transient audio errors
    }
  }

  public playHoverTick(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(980, now)
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.04)
      gain.gain.setValueAtTime(0.035, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045)
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now)
      osc.stop(now + 0.05)
    } catch {
      // Ignore
    }
  }

  public playClick(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(520, now)
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.09)
      gain.gain.setValueAtTime(0.075, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1)
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now)
      osc.stop(now + 0.11)
    } catch {
      // Ignore
    }
  }

  public dispose(): void {
    for (const o of this.oscNodes) {
      try {
        o.stop()
      } catch {
        // Ignore
      }
    }
    try {
      this.holdOsc?.stop()
    } catch {
      // Ignore
    }
    if (this.ctx) {
      void this.ctx.close()
    }
    this.ctx = null
    this.masterGain = null
    this.ambientFilter = null
    this.holdOsc = null
    this.holdOscGain = null
    this.oscNodes = []
    this.initialized = false
    this.enabled = false
  }
}

export const soundEngine = new CeylonForceSoundEngine()
