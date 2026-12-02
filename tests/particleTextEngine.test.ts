import test from 'node:test'
import assert from 'node:assert/strict'
import { HERO_CONFIG } from '../src/hero/heroConfig.ts'
import {
  stepParticlePhysics,
  type ParticleTextBuffers,
} from '../src/hero/particleTextEngine.ts'

test('HERO_CONFIG exposes required customization keys and pure monochrome palette', () => {
  assert.equal(HERO_CONFIG.TEXT, 'CEYLONFORCE')
  assert.ok(HERO_CONFIG.PARTICLE_DENSITY.minParticles >= 18000)
  assert.ok(HERO_CONFIG.PARTICLE_DENSITY.maxParticles <= 35000)
  assert.equal(typeof HERO_CONFIG.MOUSE_RADIUS, 'number')
  assert.equal(typeof HERO_CONFIG.REPULSION_STRENGTH, 'number')
  assert.equal(typeof HERO_CONFIG.SPRING_STIFFNESS, 'number')
  assert.equal(typeof HERO_CONFIG.DAMPING, 'number')
  assert.equal(typeof HERO_CONFIG.HALFTONE_SCALE, 'number')
  assert.equal(typeof HERO_CONFIG.NOISE_SPEED, 'number')
  assert.equal(HERO_CONFIG.COLORS.shadowBase, '#050505')
  assert.equal(HERO_CONFIG.COLORS.shadowMid, '#141414')
  assert.equal(HERO_CONFIG.COLORS.beamLow, '#A3A3A3')
  assert.equal(HERO_CONFIG.COLORS.beamHigh, '#EBEBEB')
  assert.equal(HERO_CONFIG.COLORS.particleInk, '#F5F5F5')
})

test('stepParticlePhysics scatters particles near cursor and springs them back when inactive', () => {
  const buffers: ParticleTextBuffers = {
    count: 2,
    origins: new Float32Array([500, 400, 0, 900, 400, 0]),
    positions: new Float32Array([500, 400, 0, 900, 400, 0]),
    velocities: new Float32Array([0, 0, 0, 0]),
    displacements: new Float32Array([0, 0]),
    alphas: new Float32Array([1, 1]),
    seeds: new Float32Array([0.2, 0.8]),
  }

  // Cursor close to particle 0 (dist = 20px < 110px), far from particle 1 (dist = 420px)
  stepParticlePhysics(buffers, 480, 400, 6, 0, true, 1 / 60)

  assert.ok(buffers.displacements[0] > 1, 'particle inside radius should displace')
  assert.equal(buffers.displacements[1], 0, 'particle outside radius should stay at origin')

  const peakDisp = buffers.displacements[0]

  // Let spring-damper settle back toward origin with mouse inactive
  for (let frame = 0; frame < 120; frame++) {
    stepParticlePhysics(buffers, 480, 400, 0, 0, false, 1 / 60)
  }

  assert.ok(
    buffers.displacements[0] < peakDisp * 0.1,
    `spring return should settle displacement (got ${buffers.displacements[0]}, peak ${peakDisp})`,
  )
})
