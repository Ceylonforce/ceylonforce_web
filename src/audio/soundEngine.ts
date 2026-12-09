// Procedural Web Audio API atmospheric studio soundtrack + tactile UI action sounds
const PHASE_NOTES_HZ = [220, 261.63, 329.63, 392.0, 440.0]
const AMBIENT_MELODY_HZ = [220, 261.63, 293.66, 329.63, 392.0, 440.0, 493.88, 523.25]

class CeylonForceSoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private ambientFilter: BiquadFilterNode | null = null
  private melodyBus: GainNode | null = null
  private holdOscGain: GainNode | null = null
  private holdOsc: OscillatorNode | null = null
  private lfoOsc: OscillatorNode | null = null
  private oscNodes: OscillatorNode[] = []
  private musicTimer: ReturnType<typeof setInterval> | null = null
  private suspendTimer: ReturnType<typeof setTimeout> | null = null
  private melodyStep = 0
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

      const music = ctx.createGain()
      music.gain.value = 0.35
      music.connect(master)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 340
      filter.Q.value = 1.2
      filter.connect(music)

      // Slow breathing LFO on the pad filter so background music evolves gently
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.type = 'sine'
      lfo.frequency.value = 0.075
      lfoGain.gain.value = 130
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      lfo.start()

      // Warm minimalist studio pad chord (A1, E2, A2, E3)
      const freqs: Array<{ hz: number; type: OscillatorType; gain: number; detune: number }> = [
        { hz: 55.0, type: 'sawtooth', gain: 0.065, detune: -4 },
        { hz: 82.41, type: 'triangle', gain: 0.06, detune: 3 },
        { hz: 110.0, type: 'sine', gain: 0.09, detune: 0 },
        { hz: 164.81, type: 'sine', gain: 0.045, detune: 6 },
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

      // Soft delay bus for sparse generative studio chimes
      const melodyBus = ctx.createGain()
      melodyBus.gain.value = 0.75
      melodyBus.connect(music)

      const delay = ctx.createDelay(1.0)
      delay.delayTime.value = 0.42
      const delayFeedback = ctx.createGain()
      delayFeedback.gain.value = 0.32
      const delayFilter = ctx.createBiquadFilter()
      delayFilter.type = 'lowpass'
      delayFilter.frequency.value = 1350

      melodyBus.connect(delay)
      delay.connect(delayFilter)
      delayFilter.connect(delayFeedback)
      delayFeedback.connect(delay)
      delayFilter.connect(music)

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
      this.melodyBus = melodyBus
      this.holdOsc = holdOsc
      this.holdOscGain = holdGain
      this.lfoOsc = lfo
      this.oscNodes = oscs
      this.initialized = true

      this.startAmbientPulseLoop()
    } catch {
      // Audio unavailable or blocked by browser policy
    }
  }

  private startAmbientPulseLoop() {
    if (this.musicTimer) return
    const pattern = [0, 3, 5, 2, 7, 4, 3, 1]
    this.musicTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || !this.melodyBus || this.ctx.state !== 'running') return
      if (typeof document !== 'undefined' && document.hidden) return
      try {
        const now = this.ctx.currentTime
        const noteIdx = pattern[this.melodyStep % pattern.length]
        const hz = AMBIENT_MELODY_HZ[noteIdx]
        this.melodyStep += 1

        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(hz, now)

        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(0.036, now + 0.22)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4)

        osc.connect(gain)
        gain.connect(this.melodyBus)
        osc.start(now)
        osc.stop(now + 2.5)
      } catch {
        // Ignore transient scheduling errors
      }
    }, 2200)
  }

  public enable(): boolean {
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer)
      this.suspendTimer = null
    }
    this.initGraph()
    if (!this.ctx || !this.masterGain) return false
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now)
    this.masterGain.gain.linearRampToValueAtTime(0.32, now + 0.18)
    this.enabled = true
    return true
  }

  public disable(): void {
    this.enabled = false
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer)
      this.suspendTimer = null
    }
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now)
    this.masterGain.gain.linearRampToValueAtTime(0, now + 0.035)
    const ctxRef = this.ctx
    this.suspendTimer = setTimeout(() => {
      this.suspendTimer = null
      if (!this.enabled && ctxRef.state === 'running') {
        void ctxRef.suspend()
      }
    }, 45)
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
    this.ambientFilter.frequency.setTargetAtTime(340 + v * 3600, now, 0.06)
    this.ambientFilter.Q.setTargetAtTime(1.2 + v * 6.0, now, 0.06)
    this.holdOsc.frequency.setTargetAtTime(220 + v * 220, now, 0.06)
    this.holdOscGain.gain.setTargetAtTime(0.0001 + v * 0.09, now, 0.06)
  }

  public setHyperMode(active: boolean): void {
    if (!this.enabled || !this.ctx || !this.ambientFilter) return
    const now = this.ctx.currentTime
    this.ambientFilter.frequency.setTargetAtTime(active ? 1150 : 340, now, 0.25)
    this.ambientFilter.Q.setTargetAtTime(active ? 3.2 : 1.2, now, 0.25)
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
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.038)
      gain.gain.setValueAtTime(0.028, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042)
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now)
      osc.stop(now + 0.048)
    } catch {
      // Ignore
    }
  }

  public playClick(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    try {
      const now = this.ctx.currentTime

      // Short bandpass-filtered noise burst for an authentic tactile switch snap
      const sampleCount = Math.floor(this.ctx.sampleRate * 0.016)
      const noiseBuf = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.25))
      }

      const noiseSrc = this.ctx.createBufferSource()
      noiseSrc.buffer = noiseBuf

      const bandpass = this.ctx.createBiquadFilter()
      bandpass.type = 'bandpass'
      bandpass.frequency.setValueAtTime(2200, now)
      bandpass.Q.setValueAtTime(2.0, now)

      const snapGain = this.ctx.createGain()
      snapGain.gain.setValueAtTime(0.18, now)
      snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016)

      noiseSrc.connect(bandpass)
      bandpass.connect(snapGain)
      snapGain.connect(this.masterGain)
      noiseSrc.start(now)
      noiseSrc.stop(now + 0.018)

      // Subtle warm harmonic tick for studio polish
      const tickOsc = this.ctx.createOscillator()
      const tickGain = this.ctx.createGain()
      tickOsc.type = 'sine'
      tickOsc.frequency.setValueAtTime(540, now)
      tickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.028)
      tickGain.gain.setValueAtTime(0.04, now)
      tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032)
      tickOsc.connect(tickGain)
      tickGain.connect(this.masterGain)
      tickOsc.start(now)
      tickOsc.stop(now + 0.036)
    } catch {
      // Ignore
    }
  }

  public playSelect(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    try {
      const now = this.ctx.currentTime
      const notes = [440, 659.25]
      notes.forEach((hz, idx) => {
        if (!this.ctx || !this.masterGain) return
        const t = now + idx * 0.045
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(hz, t)
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.linearRampToValueAtTime(0.055, t + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
        osc.connect(gain)
        gain.connect(this.masterGain)
        osc.start(t)
        osc.stop(t + 0.17)
      })
    } catch {
      // Ignore
    }
  }

  public playProcessStep(stepIndex: number): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    try {
      const now = this.ctx.currentTime
      const scale = [261.63, 293.66, 329.63, 392.0]
      const baseHz = scale[Math.abs(stepIndex) % scale.length]

      // Clean glassy marimba pluck (fundamental + soft octave shimmer, zero pitch-bend)
      const fundamental = this.ctx.createOscillator()
      const fundGain = this.ctx.createGain()
      fundamental.type = 'triangle'
      fundamental.frequency.setValueAtTime(baseHz, now)
      fundGain.gain.setValueAtTime(0.0001, now)
      fundGain.gain.linearRampToValueAtTime(0.09, now + 0.008)
      fundGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19)
      fundamental.connect(fundGain)
      fundGain.connect(this.masterGain)
      fundamental.start(now)
      fundamental.stop(now + 0.2)

      const overtone = this.ctx.createOscillator()
      const overGain = this.ctx.createGain()
      overtone.type = 'sine'
      overtone.frequency.setValueAtTime(baseHz * 2, now)
      overGain.gain.setValueAtTime(0.0001, now)
      overGain.gain.linearRampToValueAtTime(0.035, now + 0.006)
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)
      overtone.connect(overGain)
      overGain.connect(this.masterGain)
      overtone.start(now)
      overtone.stop(now + 0.12)
    } catch {
      // Ignore
    }
  }

  public playSuccess(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    try {
      const now = this.ctx.currentTime
      const notes = [329.63, 440, 659.25]
      notes.forEach((hz, idx) => {
        if (!this.ctx || !this.masterGain) return
        const t = now + idx * 0.06
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(hz, t)
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.linearRampToValueAtTime(0.06, t + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
        osc.connect(gain)
        gain.connect(this.masterGain)
        osc.start(t)
        osc.stop(t + 0.36)
      })
    } catch {
      // Ignore
    }
  }

  public dispose(): void {
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer)
      this.suspendTimer = null
    }
    if (this.musicTimer) {
      clearInterval(this.musicTimer)
      this.musicTimer = null
    }
    for (const o of this.oscNodes) {
      try {
        o.stop()
      } catch {
        // Ignore
      }
    }
    try {
      this.holdOsc?.stop()
      this.lfoOsc?.stop()
    } catch {
      // Ignore
    }
    if (this.ctx) {
      void this.ctx.close()
    }
    this.ctx = null
    this.masterGain = null
    this.ambientFilter = null
    this.melodyBus = null
    this.holdOsc = null
    this.holdOscGain = null
    this.lfoOsc = null
    this.oscNodes = []
    this.initialized = false
    this.enabled = false
  }
}

export const soundEngine = new CeylonForceSoundEngine()
