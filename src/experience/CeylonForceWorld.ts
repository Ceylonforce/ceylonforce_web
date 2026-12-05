import * as THREE from 'three'
import gsap from 'gsap'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { computePhaseFrame } from '../utils/phaseTimeline'
import { detectDeviceCapabilities, type DeviceCapabilityProfile } from '../utils/gpuTier'
import { soundEngine } from '../audio/soundEngine'
import { buildSriLankanHorizon } from './sriLankanHorizon'

import skyVert from '../shaders/hatomSky.vert.glsl?raw'
import skyFrag from '../shaders/hatomSky.frag.glsl?raw'
import orbVert from '../shaders/plasmaOrb.vert.glsl?raw'
import orbFrag from '../shaders/plasmaOrb.frag.glsl?raw'
import waterVert from '../shaders/obsidianWater.vert.glsl?raw'
import waterFrag from '../shaders/obsidianWater.frag.glsl?raw'
import chromeVert from '../shaders/chromeFresnel.vert.glsl?raw'
import chromeFrag from '../shaders/chromeFresnel.frag.glsl?raw'
import postVert from '../shaders/postEffects.vert.glsl?raw'
import postFrag from '../shaders/postEffects.frag.glsl?raw'

export interface WorldCallbacks {
  onLoadProgress?: (percent: number) => void
  onLoadComplete?: () => void
  onHoverHero?: (hovered: boolean) => void
  onPhaseChange?: (phaseIndex: number) => void
}

interface TowerInstanceSpec {
  x: number
  z: number
  w: number
  h: number
  d: number
  baseY: number
  staggerIdx: number
}

const SYMBOL_CENTER_X = -0.341
const LOGO_BASE_SCALE = 4.25

function seededRandom(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function createChromeShaderMaterial(params: {
  baseColor: string
  emissiveColor: string
  rimColor: string
  emissiveIntensity: number
  opacity?: number
  transparent?: boolean
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: chromeVert,
    fragmentShader: chromeFrag,
    transparent: params.transparent ?? false,
    uniforms: {
      uBaseColor: { value: new THREE.Color(params.baseColor) },
      uEmissiveColor: { value: new THREE.Color(params.emissiveColor) },
      uRimColor: { value: new THREE.Color(params.rimColor) },
      uEmissiveIntensity: { value: params.emissiveIntensity },
      uOpacity: { value: params.opacity ?? 1 },
      uHyperMode: { value: 0 },
      uTime: { value: 0 },
    },
  })
}

export class CeylonForceWorld {
  private container: HTMLElement
  private callbacks: WorldCallbacks
  private profile: DeviceCapabilityProfile
  private reducedMotion: boolean

  private renderer: THREE.WebGLRenderer | null = null
  private composer: EffectComposer | null = null
  private bloomPass: UnrealBloomPass | null = null
  private postPass: ShaderPass | null = null
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private fog: THREE.FogExp2

  // Zero-PBR custom shaders & unlit instanced materials
  private skyMat!: THREE.ShaderMaterial
  private orbMat!: THREE.ShaderMaterial
  private waterMat!: THREE.ShaderMaterial
  private ribbonMat!: THREE.ShaderMaterial
  private monolithMat!: THREE.ShaderMaterial
  private hyperRingMat!: THREE.ShaderMaterial
  private symbolMats: THREE.ShaderMaterial[] = []
  private letterMats: THREE.ShaderMaterial[] = []
  private landmarkMats: THREE.ShaderMaterial[] = []
  private portalMat!: THREE.MeshBasicMaterial
  private beamMat!: THREE.MeshBasicMaterial
  private crystalMat!: THREE.MeshBasicMaterial
  private towerGlowMat!: THREE.MeshBasicMaterial

  // Scene groups & batched InstancedMesh objects
  private logoRoot = new THREE.Group()
  private logoModelWrap = new THREE.Group()
  private arcMeshes: THREE.Mesh[] = []
  private letterMeshes: THREE.Mesh[] = []
  private orbMesh!: THREE.Mesh
  private ribbonMesh!: THREE.Mesh
  private cityGroup = new THREE.Group()
  private towerInstanced!: THREE.InstancedMesh
  private stripInstanced!: THREE.InstancedMesh
  private towerSpecs: TowerInstanceSpec[] = []
  private lastCityRise = -1
  private monolithGroup = new THREE.Group()
  private portalGroup = new THREE.Group()
  private hyperRingsGroup = new THREE.Group()
  private hyperRings: THREE.Mesh[] = []
  private particles!: THREE.Points
  private rayProxy!: THREE.Mesh
  private raycaster = new THREE.Raycaster()

  // Pre-allocated math objects (zero per-frame heap allocations)
  private tmpColorA = new THREE.Color()
  private tmpColorB = new THREE.Color()
  private tmpMatrix = new THREE.Matrix4()
  private tmpPos = new THREE.Vector3()
  private tmpQuat = new THREE.Quaternion()
  private tmpScale = new THREE.Vector3()

  // State
  private heroScrollProgress = 0
  private smoothHeroScroll = 0
  private postHeroProgress = 0
  private smoothPostHero = 0
  private holdProgress = 0
  private smoothHold = 0
  private hyperTarget = 0
  private smoothHyper = 0
  private pointer = new THREE.Vector2(0, 0)
  private smoothPointer = new THREE.Vector2(0, 0)
  private pointerDirty = false
  private lastReportedPhase = -1
  private hoveredHero = false
  private isVisible = true
  private isTabHidden = false
  private tickerActive = false
  private disposed = false
  private clock = new THREE.Clock()

  // Dev-mode Free-Cam & Axis/Coordinate Inspector (from commit ad91549)
  private devFreeCam = false
  private devControls: OrbitControls | null = null
  private devHelperGroup: THREE.Group | null = null
  private devHitMarker: THREE.Mesh | null = null
  private devKeys = new Set<string>()
  private devClickTarget: { x: number; y: number; z: number; dist: number; name: string } | null = null
  private devKeyDownHandler: ((e: KeyboardEvent) => void) | null = null
  private devKeyUpHandler: ((e: KeyboardEvent) => void) | null = null
  private devPointerDownHandler: ((e: PointerEvent) => void) | null = null
  private devPointerDownPos = { x: 0, y: 0 }
  private devPointerUpHandler: ((e: PointerEvent) => void) | null = null
  private tmpForward = new THREE.Vector3()
  private tmpRight = new THREE.Vector3()
  private tmpMove = new THREE.Vector3()

  private boundTick = () => {
    this.renderFrame()
  }

  private boundVisibilityChange = () => {
    if (typeof document === 'undefined') return
    this.isTabHidden = document.hidden
    soundEngine.setTabHidden(document.hidden)
    if (document.hidden) {
      this.clock.stop()
      this.stopTicker()
    } else if (this.isVisible && !this.disposed) {
      this.clock.start()
      this.clock.getDelta()
      this.startTicker()
    }
  }

  constructor(container: HTMLElement, callbacks: WorldCallbacks = {}, reducedMotion = false) {
    this.container = container
    this.callbacks = callbacks
    this.reducedMotion = reducedMotion
    this.profile = detectDeviceCapabilities()

    this.scene = new THREE.Scene()
    this.fog = new THREE.FogExp2('#150826', 0.04)
    this.scene.fog = this.fog

    const width = Math.max(container.clientWidth, 1)
    const height = Math.max(container.clientHeight, 1)
    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120)
    this.camera.position.set(0, 0.35, 6.2)

    this.initRenderer(width, height)
    if (!this.renderer) {
      this.callbacks.onLoadProgress?.(100)
      this.callbacks.onLoadComplete?.()
      return
    }

    this.buildSkyAndTerrain()
    this.buildOrbAndRibbon()
    this.buildCitySkyline()
    this.buildMonolithAndPortals()
    this.buildHyperRings()
    this.buildParticles()

    // Lightweight invisible 8x8 raycast proxy sphere (replaces recursive 21-mesh raycasting)
    this.rayProxy = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    this.rayProxy.position.set(0, 0.22, 0)
    this.scene.add(this.rayProxy)

    this.logoRoot.position.set(0, 0.22, 0)
    this.logoRoot.add(this.logoModelWrap)
    this.scene.add(this.logoRoot)

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.boundVisibilityChange)
    }

    this.loadLogoModel()
    this.startTicker()
  }

  private initRenderer(width: number, height: number) {
    try {
      // Hatom blueprint: antialias: false on main WebGL pass + powerPreference: high-performance
      const renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      })

      // Refine GPU tier using the live WebGL context
      this.profile = detectDeviceCapabilities(renderer.getContext())

      const dpr = Math.min(window.devicePixelRatio || 1, this.profile.maxDpr)
      renderer.setPixelRatio(dpr)
      renderer.setSize(width, height)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.12
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.info.autoReset = false
      renderer.domElement.className = 'cf-world-canvas'

      renderer.domElement.addEventListener(
        'webglcontextlost',
        (event) => {
          event.preventDefault()
          this.stopTicker()
        },
        false,
      )

      this.container.appendChild(renderer.domElement)
      this.renderer = renderer

      const composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(this.scene, this.camera))

      // Quarter-resolution Bloom (0.25x), completely disabled on GPU tier <= 1
      if (this.profile.enableBloom) {
        const bloomPass = new UnrealBloomPass(
          new THREE.Vector2(
            Math.max(1, Math.round(width * 0.25)),
            Math.max(1, Math.round(height * 0.25)),
          ),
          0.58,
          0.52,
          0.5,
        )
        composer.addPass(bloomPass)
        this.bloomPass = bloomPass
      }

      const postPass = new ShaderPass({
        uniforms: {
          tDiffuse: { value: null },
          uTime: { value: 0 },
          uRgbShift: { value: 0.0012 },
          uGlitch: { value: 0 },
          uMonochrome: { value: 0 },
          uFlash: { value: 0 },
          uDim: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        },
        vertexShader: postVert,
        fragmentShader: postFrag,
      })
      composer.addPass(postPass)
      this.postPass = postPass
      this.composer = composer
    } catch {
      this.renderer = null
    }
  }

  private buildSkyAndTerrain() {
    const rand = seededRandom(2026)

    // Volumetric sky dome shader
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uTopColor: { value: new THREE.Color(0.04, 0.02, 0.12) },
        uHorizonColor: { value: new THREE.Color(0.32, 0.09, 0.42) },
        uAccentPrimary: { value: new THREE.Color(0.97, 0.42, 0.99) },
        uPortalGlow: { value: 0 },
        uHyperMode: { value: 0 },
      },
    })
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(56, 28, 18), this.skyMat)
    skyDome.userData.ignoreDevRaycast = true
    this.scene.add(skyDome)

    // Reflective obsidian water plane shader
    this.waterMat = new THREE.ShaderMaterial({
      vertexShader: waterVert,
      fragmentShader: waterFrag,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uHorizonColor: { value: new THREE.Color(0.32, 0.09, 0.42) },
        uAccentPrimary: { value: new THREE.Color(0.97, 0.42, 0.99) },
        uHyperMode: { value: 0 },
      },
    })
    const waterSegs = this.profile.tier <= 1 ? 24 : 48
    const water = new THREE.Mesh(new THREE.PlaneGeometry(84, 84, waterSegs, waterSegs), this.waterMat)
    water.rotation.x = -Math.PI / 2
    water.position.y = -1.62
    this.scene.add(water)

    // Iconic Sri Lankan landmarks & layered Central Highlands / Sri Pada horizon (from commit ad91549)
    const horizon = buildSriLankanHorizon(rand, this.profile.tier <= 1)
    this.landmarkMats = horizon.shaderMaterials
    horizon.group.visible = this.profile.enableExtraTerrain
    this.scene.add(horizon.group)

    // Central volcanic rock island
    const islandGeo = new THREE.CylinderGeometry(1.75, 3.1, 0.95, 11, 2)
    const posAttr = islandGeo.attributes.position
    for (let i = 0; i < posAttr.count; i++) {
      const jag = (rand() - 0.5) * 0.32
      posAttr.setXYZ(
        i,
        posAttr.getX(i) + jag,
        posAttr.getY(i) + (rand() - 0.5) * 0.14,
        posAttr.getZ(i) + jag,
      )
    }
    islandGeo.computeVertexNormals()
    const island = new THREE.Mesh(islandGeo, horizon.mountainMaterial)
    island.position.set(0, -1.72, 0)
    this.scene.add(island)

    // Batched glowing crystal shards in a SINGLE InstancedMesh (1 draw call instead of 22)
    this.crystalMat = new THREE.MeshBasicMaterial({ color: '#6eefff', fog: true })
    const crystalCount = this.profile.tier <= 1 ? 10 : 20
    const crystalGeo = new THREE.OctahedronGeometry(1, 0)
    const crystals = new THREE.InstancedMesh(crystalGeo, this.crystalMat, crystalCount)
    const dummy = new THREE.Object3D()
    for (let i = 0; i < crystalCount; i++) {
      const angle = rand() * Math.PI * 2
      const dist = 0.85 + rand() * 1.95
      const h = 0.35 + rand() * 0.72
      const r = 0.06 + rand() * 0.08
      dummy.position.set(Math.cos(angle) * dist, -1.42 + h * 0.28, Math.sin(angle) * dist)
      dummy.rotation.set((rand() - 0.5) * 0.45, rand() * Math.PI, (rand() - 0.5) * 0.45)
      dummy.scale.set(r, h, r)
      dummy.updateMatrix()
      crystals.setMatrixAt(i, dummy.matrix)
    }
    crystals.instanceMatrix.needsUpdate = true
    crystals.visible = this.profile.enableExtraTerrain
    this.scene.add(crystals)
  }

  private buildOrbAndRibbon() {
    this.orbMat = new THREE.ShaderMaterial({
      vertexShader: orbVert,
      fragmentShader: orbFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uShatter: { value: 0 },
        uHold: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uAccentPrimary: { value: new THREE.Color(0.97, 0.42, 0.99) },
        uAccentSecondary: { value: new THREE.Color(0.76, 1.0, 0.07) },
      },
    })
    const orbDetail = this.profile.tier <= 1 ? 3 : 4
    this.orbMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.16, orbDetail), this.orbMat)
    this.orbMesh.position.set(0, 0.22, 0)
    this.scene.add(this.orbMesh)

    const curvePts: THREE.Vector3[] = []
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2
      curvePts.push(new THREE.Vector3(Math.cos(a) * 1.65, Math.sin(a * 2) * 0.42, Math.sin(a) * 1.65))
    }
    const ribbonGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts, true), 72, 0.028, 6, true)
    this.ribbonMat = createChromeShaderMaterial({
      baseColor: '#c1ff12',
      emissiveColor: '#c1ff12',
      rimColor: '#f76cfe',
      emissiveIntensity: 1.4,
      opacity: 0,
      transparent: true,
    })
    this.ribbonMesh = new THREE.Mesh(ribbonGeo, this.ribbonMat)
    this.ribbonMesh.position.set(0, 0.22, 0)
    this.ribbonMesh.rotation.set(0.38, 0, -0.32)
    this.scene.add(this.ribbonMesh)
  }

  private buildCitySkyline() {
    const rand = seededRandom(909)
    const count = this.profile.tier <= 1 ? 10 : 16
    const towerMat = new THREE.MeshBasicMaterial({ color: '#0c061a', fog: true })
    this.towerGlowMat = new THREE.MeshBasicMaterial({
      color: '#b86dff',
      transparent: true,
      opacity: 0.82,
    })

    // Batched towers + glowing neon window strips in TWO InstancedMeshes (2 draw calls instead of 32)
    this.towerInstanced = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), towerMat, count)
    this.stripInstanced = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), this.towerGlowMat, count)

    for (let i = 0; i < count; i++) {
      const spread = (i / (count - 1) - 0.5) * 16
      const x = spread + (spread >= 0 ? 1.5 : -1.5)
      const z = -5.5 - rand() * 7.5
      const w = 0.65 + rand() * 0.95
      const h = 3.2 + rand() * 5.6
      const d = 0.65 + rand() * 0.95
      this.towerSpecs.push({ x, z, w, h, d, baseY: -1.7 + h * 0.5, staggerIdx: i % 5 })
    }

    this.cityGroup.add(this.towerInstanced)
    this.cityGroup.add(this.stripInstanced)

    this.beamMat = new THREE.MeshBasicMaterial({
      color: '#b95cff',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.95, 16, 14, 1, true), this.beamMat)
    beam.position.set(0, 5.2, -3.4)
    this.cityGroup.add(beam)
    this.scene.add(this.cityGroup)
    this.updateCityInstances(0)
  }

  private updateCityInstances(cityRise: number) {
    if (Math.abs(cityRise - this.lastCityRise) < 0.0008) return
    this.lastCityRise = cityRise
    this.tmpQuat.identity()

    for (let i = 0; i < this.towerSpecs.length; i++) {
      const s = this.towerSpecs[i]
      const localRise = THREE.MathUtils.clamp(cityRise * 1.3 - s.staggerIdx * 0.06, 0, 1)
      const y = THREE.MathUtils.lerp(s.baseY - s.h - 2.2, s.baseY, localRise)

      this.tmpPos.set(s.x, y, s.z)
      this.tmpScale.set(s.w, s.h, s.d)
      this.tmpMatrix.compose(this.tmpPos, this.tmpQuat, this.tmpScale)
      this.towerInstanced.setMatrixAt(i, this.tmpMatrix)

      this.tmpPos.set(s.x, y + 0.15, s.z + s.d * 0.505)
      this.tmpScale.set(s.w * 0.22, s.h * 0.72, 1)
      this.tmpMatrix.compose(this.tmpPos, this.tmpQuat, this.tmpScale)
      this.stripInstanced.setMatrixAt(i, this.tmpMatrix)
    }

    this.towerInstanced.instanceMatrix.needsUpdate = true
    this.stripInstanced.instanceMatrix.needsUpdate = true
  }

  private buildMonolithAndPortals() {
    this.monolithMat = createChromeShaderMaterial({
      baseColor: '#130f22',
      emissiveColor: '#f76cfe',
      rimColor: '#f7d694',
      emissiveIntensity: 0.22,
      opacity: 0,
      transparent: true,
    })
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.75, 0.28), this.monolithMat)
    slab.position.set(0, 0.1, -0.35)
    this.monolithGroup.add(slab)

    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.74, 2.77, 0.3))
    const edgeLines = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: '#f7d694', transparent: true, opacity: 0.32 }),
    )
    edgeLines.position.copy(slab.position)
    this.monolithGroup.add(edgeLines)
    this.monolithGroup.position.y = -4.5
    this.scene.add(this.monolithGroup)

    this.portalMat = new THREE.MeshBasicMaterial({
      color: '#f7d5ff',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const leftHalo = new THREE.Mesh(new THREE.RingGeometry(2.15, 2.38, 48), this.portalMat)
    leftHalo.position.set(-4.2, 2.8, -11.5)
    this.portalGroup.add(leftHalo)

    const rightHalo = new THREE.Mesh(new THREE.RingGeometry(2.55, 2.8, 48), this.portalMat)
    rightHalo.position.set(4.1, 3.0, -11.5)
    this.portalGroup.add(rightHalo)

    const centerSun = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), this.portalMat)
    centerSun.position.set(0, 3.3, -12.0)
    this.portalGroup.add(centerSun)
    this.scene.add(this.portalGroup)
  }

  private buildHyperRings() {
    this.hyperRingMat = createChromeShaderMaterial({
      baseColor: '#2a2c38',
      emissiveColor: '#c1ff12',
      rimColor: '#e2e6ff',
      emissiveIntensity: 0.16,
      opacity: 0,
      transparent: true,
    })

    const ringSpecs: Array<{ r: number; tube: number; rot: [number, number, number]; posY: number }> = [
      { r: 4.8, tube: 0.15, rot: [0.32, 0.25, 0.12], posY: -0.6 },
      { r: 3.1, tube: 0.1, rot: [-0.45, 0.6, 0.35], posY: -0.1 },
      { r: 2.1, tube: 0.07, rot: [0.68, -0.4, -0.22], posY: 0.2 },
    ]
    const tubularSegs = this.profile.tier <= 1 ? 48 : 80
    for (const spec of ringSpecs) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r, spec.tube, 12, tubularSegs, Math.PI * 1.55),
        this.hyperRingMat,
      )
      ring.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2])
      ring.position.y = spec.posY
      this.hyperRingsGroup.add(ring)
      this.hyperRings.push(ring)
    }

    this.hyperRingsGroup.scale.setScalar(0.001)
    this.scene.add(this.hyperRingsGroup)
  }

  private buildParticles() {
    const rand = seededRandom(777)
    const count = this.profile.particleCount
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 24
      positions[i * 3 + 1] = -1.4 + rand() * 9.5
      positions[i * 3 + 2] = (rand() - 0.5) * 18 - 1.5
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const mat = new THREE.PointsMaterial({
      color: '#e8d8ff',
      size: this.profile.tier <= 1 ? 0.048 : 0.036,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    this.particles = new THREE.Points(geo, mat)
    this.scene.add(this.particles)
  }

  /**
   * Hatom blueprint Section 2.1: Pre-entry shader warm-up behind the preloader.
   * Forces every mesh & composer pass to compile before the first scroll to prevent frame hitches.
   */
  public compileScene() {
    if (!this.renderer || !this.composer) return
    const saved: Array<{ obj: THREE.Object3D; visible: boolean; frustumCulled: boolean }> = []
    this.scene.traverse((obj) => {
      saved.push({ obj, visible: obj.visible, frustumCulled: obj.frustumCulled })
      obj.visible = true
      obj.frustumCulled = false
    })

    this.renderer.compile(this.scene, this.camera)
    this.composer.render()
    this.renderer.info.reset()

    for (const item of saved) {
      item.obj.visible = item.visible
      item.obj.frustumCulled = item.frustumCulled
    }
  }

  private loadLogoModel() {
    const manager = new THREE.LoadingManager()
    manager.onProgress = (_url, loaded, total) => {
      if (total > 0) {
        this.callbacks.onLoadProgress?.(Math.min(98, Math.round((loaded / total) * 100)))
      }
    }
    manager.onLoad = () => {
      if (this.disposed) return
      this.compileScene()
      this.callbacks.onLoadProgress?.(100)
      this.callbacks.onLoadComplete?.()
    }
    manager.onError = () => {
      if (this.disposed) return
      this.buildProceduralFallbackSymbol()
      this.compileScene()
      this.callbacks.onLoadProgress?.(100)
      this.callbacks.onLoadComplete?.()
    }

    const loader = new GLTFLoader(manager)
    loader.load(
      '/models/ceylonforce_logo_3d.glb',
      (gltf) => {
        if (this.disposed) return
        const root = gltf.scene
        const arcs: THREE.Mesh[] = []
        const letters: THREE.Mesh[] = []

        root.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return
          if (obj.name.startsWith('Arc_')) {
            const idx = Number.parseInt(obj.name.replace('Arc_', ''), 10) || 1
            const mat = createChromeShaderMaterial({
              baseColor: idx <= 3 ? '#c6bedf' : '#a89fc7',
              emissiveColor: idx % 2 === 0 ? '#f76cfe' : '#c1ff12',
              rimColor: '#f76cfe',
              emissiveIntensity: 0.45 + (10 - idx) * 0.04,
              opacity: 1,
              transparent: false,
            })
            obj.material = mat
            this.symbolMats.push(mat)
            arcs.push(obj)
          } else if (obj.name.startsWith('Letter_')) {
            const mat = createChromeShaderMaterial({
              baseColor: '#d9d4f2',
              emissiveColor: '#8e52ff',
              rimColor: '#f76cfe',
              emissiveIntensity: 0.25,
              opacity: 0,
              transparent: true,
            })
            obj.material = mat
            this.letterMats.push(mat)
            letters.push(obj)
          }
        })

        arcs.sort((a, b) => a.name.localeCompare(b.name))
        letters.sort((a, b) => a.name.localeCompare(b.name))
        this.arcMeshes = arcs
        this.letterMeshes = letters

        root.scale.setScalar(LOGO_BASE_SCALE)
        this.logoModelWrap.add(root)
      },
      (xhr) => {
        if (xhr.total > 0) {
          this.callbacks.onLoadProgress?.(Math.min(97, Math.round((xhr.loaded / xhr.total) * 100)))
        }
      },
      () => {
        this.buildProceduralFallbackSymbol()
        this.compileScene()
        this.callbacks.onLoadProgress?.(100)
        this.callbacks.onLoadComplete?.()
      },
    )
  }

  private buildProceduralFallbackSymbol() {
    if (this.arcMeshes.length > 0) return
    for (let i = 0; i < 10; i++) {
      const r = 0.24 + i * 0.052
      const mat = createChromeShaderMaterial({
        baseColor: '#d2cbf0',
        emissiveColor: i % 2 === 0 ? '#f76cfe' : '#c1ff12',
        rimColor: '#f76cfe',
        emissiveIntensity: 0.55,
      })
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 10, 48, Math.PI * 1.45), mat)
      mesh.rotation.z = Math.PI * 0.275
      this.logoModelWrap.add(mesh)
      this.arcMeshes.push(mesh)
      this.symbolMats.push(mat)
    }
  }

  public setScrollProgress(p: number) {
    this.heroScrollProgress = Math.max(0, Math.min(1, p))
  }

  public setPostHeroProgress(p: number) {
    this.postHeroProgress = Math.max(0, Math.min(1, p))
  }

  public setPointer(ndcX: number, ndcY: number) {
    this.pointer.set(ndcX, ndcY)
    this.pointerDirty = true
  }

  public setHoldProgress(p: number) {
    this.holdProgress = Math.max(0, Math.min(1, p))
  }

  public setHyperMode(active: boolean) {
    this.hyperTarget = active ? 1 : 0
  }

  public setVisible(visible: boolean) {
    if (this.isVisible === visible) return
    this.isVisible = visible
    if (visible && !this.isTabHidden && !this.disposed) {
      this.clock.getDelta()
      this.startTicker()
    } else if (!visible) {
      this.stopTicker()
    }
  }

  public resize() {
    if (!this.renderer || !this.composer) return
    const width = Math.max(this.container.clientWidth, 1)
    const height = Math.max(this.container.clientHeight, 1)
    const dpr = Math.min(window.devicePixelRatio || 1, this.profile.maxDpr)
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(width, height)
    this.composer.setSize(width, height)
    if (this.bloomPass) {
      this.bloomPass.setSize(
        Math.max(1, Math.round(width * 0.25)),
        Math.max(1, Math.round(height * 0.25)),
      )
    }
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
  }

  private startTicker() {
    if (this.tickerActive || this.disposed) return
    this.tickerActive = true
    // Single unified gsap.ticker loop (no competing requestAnimationFrame)
    gsap.ticker.add(this.boundTick)
  }

  private stopTicker() {
    if (!this.tickerActive) return
    this.tickerActive = false
    gsap.ticker.remove(this.boundTick)
  }

  private renderFrame() {
    if (!this.renderer || !this.composer || !this.isVisible || this.isTabHidden) return
    const dt = Math.min(this.clock.getDelta(), 0.05)
    const elapsed = this.clock.elapsedTime
    const damp = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5)

    this.smoothHeroScroll = THREE.MathUtils.lerp(this.smoothHeroScroll, this.heroScrollProgress, damp)
    this.smoothPostHero = THREE.MathUtils.lerp(this.smoothPostHero, this.postHeroProgress, damp)
    this.smoothHold = THREE.MathUtils.lerp(this.smoothHold, this.holdProgress, 1 - Math.exp(-dt * 10))
    this.smoothHyper = THREE.MathUtils.lerp(this.smoothHyper, this.hyperTarget, 1 - Math.exp(-dt * 4.2))
    this.smoothPointer.lerp(this.pointer, 1 - Math.exp(-dt * 5.5))

    const frame = computePhaseFrame(
      this.smoothHeroScroll,
      this.smoothHold,
      this.smoothHyper,
      this.smoothPostHero,
    )

    if (frame.activePhase !== this.lastReportedPhase) {
      this.lastReportedPhase = frame.activePhase
      this.callbacks.onPhaseChange?.(frame.activePhase)
    }

    // Proxy sphere raycasting ONLY when pointer moved on non-touch devices
    if (!this.profile.isTouch && this.pointerDirty && this.smoothPostHero < 0.05) {
      this.pointerDirty = false
      this.raycaster.setFromCamera(this.smoothPointer, this.camera)
      const nextHovered = this.raycaster.intersectObject(this.rayProxy, false).length > 0
      if (nextHovered !== this.hoveredHero) {
        this.hoveredHero = nextHovered
        this.callbacks.onHoverHero?.(nextHovered)
      }
    }

    if (this.devFreeCam) {
      this.updateDevFreeCam(dt)
    } else {
      // Camera spline + cursor parallax + portrait mobile framing
      const parallaxX = this.reducedMotion ? 0 : this.smoothPointer.x * 0.42
      const parallaxY = this.reducedMotion ? 0 : this.smoothPointer.y * 0.24
      const portraitZoom =
        this.camera.aspect < 0.85 ? Math.min(1.85, 0.85 / Math.max(this.camera.aspect, 0.42)) : 1
      this.camera.position.set(
        frame.cameraPos[0] + parallaxX,
        frame.cameraPos[1] + parallaxY,
        frame.cameraPos[2] * portraitZoom,
      )
      this.camera.lookAt(frame.cameraTarget[0], frame.cameraTarget[1], frame.cameraTarget[2])
      if (Math.abs(this.camera.fov - frame.cameraFov) > 0.02) {
        this.camera.fov = frame.cameraFov
        this.camera.updateProjectionMatrix()
      }
    }

    this.fog.color.setRGB(
      frame.skyHorizonColor[0] * 0.55,
      frame.skyHorizonColor[1] * 0.55,
      frame.skyHorizonColor[2] * 0.55,
    )
    this.fog.density = frame.fogDensity

    // Sync fog & Hyper-Dimension monochrome grading across all zero-PBR Sri Lankan landmark shaders
    for (let i = 0; i < this.landmarkMats.length; i++) {
      const lm = this.landmarkMats[i]
      lm.uniforms.uFogColor.value.copy(this.fog.color)
      lm.uniforms.uFogDensity.value = this.fog.density
      lm.uniforms.uHyperMode.value = this.smoothHyper
    }

    // Reuse pre-allocated color objects (0 GC pressure)
    this.tmpColorA.setRGB(...frame.accentPrimary)
    this.tmpColorB.setRGB(...frame.accentSecondary)

    this.skyMat.uniforms.uTime.value = elapsed
    this.skyMat.uniforms.uTopColor.value.setRGB(...frame.skyTopColor)
    this.skyMat.uniforms.uHorizonColor.value.setRGB(...frame.skyHorizonColor)
    this.skyMat.uniforms.uAccentPrimary.value.copy(this.tmpColorA)
    this.skyMat.uniforms.uPortalGlow.value = frame.portalGlow
    this.skyMat.uniforms.uHyperMode.value = this.smoothHyper

    this.waterMat.uniforms.uTime.value = elapsed
    this.waterMat.uniforms.uHorizonColor.value.setRGB(...frame.skyHorizonColor)
    this.waterMat.uniforms.uAccentPrimary.value.copy(this.tmpColorA)
    this.waterMat.uniforms.uHyperMode.value = this.smoothHyper

    // Plasma Orb & Phase 02 Energy Ribbon
    this.orbMesh.visible = frame.orbOpacity > 0.01
    if (this.orbMesh.visible) {
      this.orbMat.uniforms.uTime.value = elapsed
      this.orbMat.uniforms.uOpacity.value = frame.orbOpacity
      this.orbMat.uniforms.uShatter.value = frame.orbShatter
      this.orbMat.uniforms.uHold.value = this.smoothHold
      this.orbMat.uniforms.uMouse.value.copy(this.smoothPointer)
      this.orbMat.uniforms.uAccentPrimary.value.copy(this.tmpColorA)
      this.orbMat.uniforms.uAccentSecondary.value.copy(this.tmpColorB)
      this.orbMesh.rotation.y = elapsed * 0.22 + this.smoothHeroScroll * 2.5
    }

    this.ribbonMesh.visible = frame.ribbonIntensity > 0.01
    if (this.ribbonMesh.visible) {
      this.ribbonMat.uniforms.uOpacity.value = frame.ribbonIntensity * 0.92
      this.ribbonMat.uniforms.uTime.value = elapsed
      this.ribbonMesh.rotation.y = elapsed * 1.45
      this.ribbonMesh.rotation.x = 0.35 + Math.sin(elapsed * 0.8) * 0.25
    }

    // Articulated 3D CeylonForce Logo (Symbol Arc_01..10 + Wordmark Letter_01_c..11_e)
    const centerOffset = -SYMBOL_CENTER_X * LOGO_BASE_SCALE
    this.logoModelWrap.position.x = THREE.MathUtils.lerp(centerOffset, 0, frame.wordmarkReveal)
    const breathe = this.reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.07
    this.logoRoot.position.y = 0.22 + breathe + frame.monolithReveal * 0.14
    this.logoRoot.rotation.y =
      this.smoothPointer.x * 0.28 +
      Math.sin(elapsed * 0.55) * 0.14 * (1 - frame.wordmarkReveal * 0.55) +
      this.smoothHold * Math.sin(elapsed * 9) * 0.08
    this.logoRoot.rotation.x = -this.smoothPointer.y * 0.16 + 0.06
    this.logoRoot.scale.setScalar(frame.symbolScale * (this.hoveredHero ? 1.04 : 1.0))

    for (let i = 0; i < this.arcMeshes.length; i++) {
      const arc = this.arcMeshes[i]
      const depthWave = Math.sin(elapsed * 1.6 - i * 0.45) * 0.012
      arc.position.z = (i - 4.5) * 0.016 * frame.symbolSpread + depthWave
      const mat = this.symbolMats[i]
      if (mat) {
        mat.uniforms.uTime.value = elapsed
        mat.uniforms.uEmissiveColor.value.copy(i % 2 === 0 ? this.tmpColorA : this.tmpColorB)
        mat.uniforms.uRimColor.value.copy(this.tmpColorA)
        mat.uniforms.uEmissiveIntensity.value = 0.42 + (10 - i) * 0.04 + this.smoothHold * 0.85
        mat.uniforms.uHyperMode.value = this.smoothHyper
      }
    }

    for (let i = 0; i < this.letterMeshes.length; i++) {
      const letter = this.letterMeshes[i]
      const stagger = THREE.MathUtils.clamp(frame.wordmarkReveal * 1.45 - i * 0.042, 0, 1)
      letter.visible = stagger > 0.01
      if (!letter.visible) continue
      letter.position.z = (1 - stagger) * -0.18
      letter.position.y = Math.sin(elapsed * 1.8 + i * 0.35) * 0.004 * stagger
      const mat = this.letterMats[i]
      if (mat) {
        mat.uniforms.uTime.value = elapsed
        mat.uniforms.uOpacity.value = stagger
        mat.uniforms.uEmissiveColor.value.copy(this.tmpColorA)
        mat.uniforms.uRimColor.value.copy(this.tmpColorB)
        mat.uniforms.uEmissiveIntensity.value = (0.28 + this.smoothHold * 0.5) * stagger
        mat.uniforms.uHyperMode.value = this.smoothHyper
      }
    }

    // Batched City Skyline (Phase 04 & Capabilities section)
    this.cityGroup.visible = frame.cityRise > 0.01
    if (this.cityGroup.visible) {
      this.updateCityInstances(frame.cityRise)
      this.beamMat.opacity = frame.cityRise * 0.42 * (1 - this.smoothHyper * 0.7)
      this.towerGlowMat.color.copy(this.tmpColorA)
    }

    // Obsidian Monolith & Planetary Portals
    this.monolithGroup.visible = frame.monolithReveal > 0.01
    if (this.monolithGroup.visible) {
      this.monolithMat.uniforms.uOpacity.value = frame.monolithReveal * 0.96
      this.monolithMat.uniforms.uHyperMode.value = this.smoothHyper
      this.monolithMat.uniforms.uTime.value = elapsed
      this.monolithGroup.position.y = THREE.MathUtils.lerp(-3.8, 0.15, frame.monolithReveal)
      this.monolithGroup.rotation.y = this.smoothPointer.x * 0.18
    }

    this.portalGroup.visible = frame.portalGlow > 0.01
    if (this.portalGroup.visible) {
      this.portalMat.opacity = frame.portalGlow * 0.72
      this.portalGroup.rotation.z = elapsed * 0.05
    }

    // Sweeping Metallic Orbital Rings (Hyper-Dimension & #about orbital framing)
    this.hyperRingsGroup.visible = frame.hyperRingsReveal > 0.01
    if (this.hyperRingsGroup.visible) {
      this.hyperRingMat.uniforms.uOpacity.value = frame.hyperRingsReveal * 0.88
      this.hyperRingMat.uniforms.uHyperMode.value = this.smoothHyper
      this.hyperRingMat.uniforms.uTime.value = elapsed
      this.hyperRingsGroup.scale.setScalar(0.25 + frame.hyperRingsReveal * 0.75)
      for (let i = 0; i < this.hyperRings.length; i++) {
        const r = this.hyperRings[i]
        r.rotation.z += dt * (0.26 + i * 0.14) * (i % 2 === 0 ? 1 : -1)
        r.rotation.y += dt * (0.12 + i * 0.07)
      }
    }

    this.particles.rotation.y = elapsed * 0.025
    this.particles.position.y = Math.sin(elapsed * 0.35) * 0.18

    if (this.bloomPass) {
      this.bloomPass.strength = frame.bloomStrength
    }
    if (this.postPass) {
      this.postPass.uniforms.uTime.value = elapsed
      this.postPass.uniforms.uRgbShift.value = frame.rgbShift
      this.postPass.uniforms.uGlitch.value = frame.glitchIntensity
      this.postPass.uniforms.uMonochrome.value = frame.monochromeAmount
      this.postPass.uniforms.uFlash.value = frame.flashIntensity
      this.postPass.uniforms.uDim.value = frame.ambientDim
      this.postPass.uniforms.uMouse.value.set(
        this.smoothPointer.x * 0.5 + 0.5,
        this.smoothPointer.y * 0.5 + 0.5,
      )
    }

    this.composer.render()
    this.renderer.info.reset()
  }

  public async setDevFreeCam(enabled: boolean) {
    if (!import.meta.env.DEV) return
    this.devFreeCam = enabled
    if (enabled) {
      if (!this.devControls && this.renderer) {
        const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
        if (this.disposed || !this.renderer) return
        const controls = new OrbitControls(this.camera, this.renderer.domElement)
        controls.enableDamping = true
        controls.dampingFactor = 0.08
        controls.maxDistance = 48
        controls.minDistance = 0.5
        this.devControls = controls
      }
      if (!this.devHelperGroup) {
        const group = new THREE.Group()
        const axes = new THREE.AxesHelper(14)
        axes.userData.ignoreDevRaycast = true
        const grid = new THREE.GridHelper(44, 44, '#c1ff12', '#3b2b5e')
        grid.position.y = -1.7
        grid.userData.ignoreDevRaycast = true
        const marker = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 12, 12),
          new THREE.MeshBasicMaterial({ color: '#c1ff12' }),
        )
        marker.visible = false
        marker.userData.ignoreDevRaycast = true
        this.devHitMarker = marker
        group.add(axes, grid, marker)
        group.userData.ignoreDevRaycast = true
        this.devHelperGroup = group
        this.scene.add(group)
      }
      if (this.devHelperGroup) this.devHelperGroup.visible = true
      if (this.devControls) {
        this.devControls.enabled = true
        this.devControls.target.set(0, 0.2, -6)
        this.devControls.update()
      }
      this.bindDevListeners()
    } else {
      if (this.devHelperGroup) this.devHelperGroup.visible = false
      if (this.devControls) this.devControls.enabled = false
      this.unbindDevListeners()
    }
  }

  public teleportDevCamera(pos: [number, number, number], target: [number, number, number]) {
    if (!import.meta.env.DEV) return
    this.camera.position.set(pos[0], pos[1], pos[2])
    if (this.devControls) {
      this.devControls.target.set(target[0], target[1], target[2])
      this.devControls.update()
    } else {
      this.camera.lookAt(target[0], target[1], target[2])
    }
  }

  public getDevTelemetry() {
    const t = this.devControls?.target
    return {
      cam: [
        Number(this.camera.position.x.toFixed(2)),
        Number(this.camera.position.y.toFixed(2)),
        Number(this.camera.position.z.toFixed(2)),
      ] as [number, number, number],
      target: t
        ? ([Number(t.x.toFixed(2)), Number(t.y.toFixed(2)), Number(t.z.toFixed(2))] as [number, number, number])
        : ([0, 0, 0] as [number, number, number]),
      hit: this.devClickTarget,
    }
  }

  private updateDevFreeCam(dt: number) {
    if (!this.devControls) return
    const speed = (this.devKeys.has('ShiftLeft') || this.devKeys.has('ShiftRight') ? 14 : 5.5) * dt
    this.camera.getWorldDirection(this.tmpForward)
    this.tmpRight.crossVectors(this.tmpForward, this.camera.up).normalize()
    this.tmpMove.set(0, 0, 0)
    if (this.devKeys.has('KeyW') || this.devKeys.has('ArrowUp')) this.tmpMove.add(this.tmpForward)
    if (this.devKeys.has('KeyS') || this.devKeys.has('ArrowDown')) this.tmpMove.sub(this.tmpForward)
    if (this.devKeys.has('KeyD') || this.devKeys.has('ArrowRight')) this.tmpMove.add(this.tmpRight)
    if (this.devKeys.has('KeyA') || this.devKeys.has('ArrowLeft')) this.tmpMove.sub(this.tmpRight)
    if (this.devKeys.has('KeyE')) this.tmpMove.y += 1
    if (this.devKeys.has('KeyQ')) this.tmpMove.y -= 1
    if (this.tmpMove.lengthSq() > 0) {
      this.tmpMove.normalize().multiplyScalar(speed)
      this.camera.position.add(this.tmpMove)
      this.devControls.target.add(this.tmpMove)
    }
    this.devControls.update()
  }

  private bindDevListeners() {
    if (this.devKeyDownHandler || typeof window === 'undefined') return
    this.devKeyDownHandler = (e: KeyboardEvent) => {
      this.devKeys.add(e.code)
    }
    this.devKeyUpHandler = (e: KeyboardEvent) => {
      this.devKeys.delete(e.code)
    }
    this.devPointerDownHandler = (e: PointerEvent) => {
      this.devPointerDownPos = { x: e.clientX, y: e.clientY }
    }
    this.devPointerUpHandler = (e: PointerEvent) => {
      const dx = e.clientX - this.devPointerDownPos.x
      const dy = e.clientY - this.devPointerDownPos.y
      if (Math.hypot(dx, dy) > 5 || !this.renderer) return
      const rect = this.renderer.domElement.getBoundingClientRect()
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      )
      this.raycaster.setFromCamera(ndc, this.camera)
      const hits = this.raycaster.intersectObjects(this.scene.children, true)
      const valid = hits.find((h) => {
        let cur: THREE.Object3D | null = h.object
        while (cur) {
          if (cur.userData?.ignoreDevRaycast) return false
          cur = cur.parent
        }
        return h.object instanceof THREE.Mesh || h.object instanceof THREE.InstancedMesh
      })
      if (valid) {
        const p = valid.point
        this.devClickTarget = {
          x: Number(p.x.toFixed(2)),
          y: Number(p.y.toFixed(2)),
          z: Number(p.z.toFixed(2)),
          dist: Number(p.length().toFixed(2)),
          name: valid.object.name || valid.object.type,
        }
        if (this.devHitMarker) {
          this.devHitMarker.position.copy(p)
          this.devHitMarker.visible = true
        }
      }
    }
    window.addEventListener('keydown', this.devKeyDownHandler)
    window.addEventListener('keyup', this.devKeyUpHandler)
    this.renderer?.domElement.addEventListener('pointerdown', this.devPointerDownHandler)
    this.renderer?.domElement.addEventListener('pointerup', this.devPointerUpHandler)
  }

  private unbindDevListeners() {
    if (typeof window === 'undefined') return
    if (this.devKeyDownHandler) window.removeEventListener('keydown', this.devKeyDownHandler)
    if (this.devKeyUpHandler) window.removeEventListener('keyup', this.devKeyUpHandler)
    if (this.devPointerDownHandler) {
      this.renderer?.domElement.removeEventListener('pointerdown', this.devPointerDownHandler)
    }
    if (this.devPointerUpHandler) {
      this.renderer?.domElement.removeEventListener('pointerup', this.devPointerUpHandler)
    }
    this.devKeyDownHandler = null
    this.devKeyUpHandler = null
    this.devPointerDownHandler = null
    this.devPointerUpHandler = null
    this.devKeys.clear()
  }

  public dispose() {
    this.disposed = true
    this.unbindDevListeners()
    this.devControls?.dispose()
    this.devControls = null
    this.stopTicker()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.boundVisibilityChange)
    }

    const disposeMaterial = (mat: THREE.Material) => {
      for (const value of Object.values(mat as unknown as Record<string, unknown>)) {
        if (value instanceof THREE.Texture) {
          value.dispose()
        }
      }
      mat.dispose()
    }

    this.scene.traverse((obj) => {
      if (
        obj instanceof THREE.Mesh ||
        obj instanceof THREE.InstancedMesh ||
        obj instanceof THREE.Points ||
        obj instanceof THREE.LineSegments
      ) {
        obj.geometry?.dispose()
        if (Array.isArray(obj.material)) {
          obj.material.forEach(disposeMaterial)
        } else if (obj.material) {
          disposeMaterial(obj.material)
        }
      }
    })

    this.bloomPass?.dispose()
    if (this.composer) {
      this.composer.renderTarget1?.dispose()
      this.composer.renderTarget2?.dispose()
      this.composer.dispose()
    }
    if (this.renderer) {
      const canvas = this.renderer.domElement
      canvas.width = 1
      canvas.height = 1
      if (this.container.contains(canvas)) {
        this.container.removeChild(canvas)
      }
      this.renderer.dispose()
    }
    this.renderer = null
    this.composer = null
    this.bloomPass = null
    this.postPass = null
  }
}
