import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { computePhaseFrame } from '../utils/phaseTimeline'

import skyVert from '../shaders/hatomSky.vert.glsl?raw'
import skyFrag from '../shaders/hatomSky.frag.glsl?raw'
import orbVert from '../shaders/plasmaOrb.vert.glsl?raw'
import orbFrag from '../shaders/plasmaOrb.frag.glsl?raw'
import waterVert from '../shaders/obsidianWater.vert.glsl?raw'
import waterFrag from '../shaders/obsidianWater.frag.glsl?raw'
import postVert from '../shaders/postEffects.vert.glsl?raw'
import postFrag from '../shaders/postEffects.frag.glsl?raw'

export interface WorldCallbacks {
  onLoadProgress?: (percent: number) => void
  onLoadComplete?: () => void
  onHoverHero?: (hovered: boolean) => void
  onPhaseChange?: (phaseIndex: number) => void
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

export class CeylonForceWorld {
  private container: HTMLElement
  private callbacks: WorldCallbacks
  private isMobile: boolean
  private reducedMotion: boolean

  private renderer: THREE.WebGLRenderer | null = null
  private composer: EffectComposer | null = null
  private bloomPass: UnrealBloomPass | null = null
  private postPass: ShaderPass | null = null
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private fog: THREE.FogExp2
  private pmremEnv: THREE.WebGLRenderTarget | null = null

  // Lights
  private keyLight!: THREE.DirectionalLight
  private rimLight!: THREE.PointLight
  private accentLight!: THREE.PointLight
  private fillLight!: THREE.HemisphereLight

  // Shader materials
  private skyMat!: THREE.ShaderMaterial
  private orbMat!: THREE.ShaderMaterial
  private waterMat!: THREE.ShaderMaterial
  private crystalMat!: THREE.MeshStandardMaterial
  private ribbonMat!: THREE.MeshStandardMaterial
  private towerMat!: THREE.MeshStandardMaterial
  private towerGlowMat!: THREE.MeshBasicMaterial
  private monolithMat!: THREE.MeshPhysicalMaterial
  private portalMat!: THREE.MeshBasicMaterial
  private beamMat!: THREE.MeshBasicMaterial
  private hyperRingMat!: THREE.MeshPhysicalMaterial
  private symbolMats: THREE.MeshPhysicalMaterial[] = []
  private letterMats: THREE.MeshPhysicalMaterial[] = []

  // Scene groups & animated meshes
  private logoRoot = new THREE.Group()
  private logoModelWrap = new THREE.Group()
  private arcMeshes: THREE.Mesh[] = []
  private letterMeshes: THREE.Mesh[] = []
  private orbMesh!: THREE.Mesh
  private ribbonMesh!: THREE.Mesh
  private cityGroup = new THREE.Group()
  private towerMeshes: Array<{ mesh: THREE.Mesh; baseY: number; height: number }> = []
  private monolithGroup = new THREE.Group()
  private portalGroup = new THREE.Group()
  private hyperRingsGroup = new THREE.Group()
  private hyperRings: THREE.Mesh[] = []
  private particles!: THREE.Points
  private raycaster = new THREE.Raycaster()
  private raycastTargets: THREE.Object3D[] = []

  // State
  private scrollProgress = 0
  private smoothScroll = 0
  private holdProgress = 0
  private smoothHold = 0
  private hyperTarget = 0
  private smoothHyper = 0
  private pointer = new THREE.Vector2(0, 0)
  private smoothPointer = new THREE.Vector2(0, 0)
  private lastReportedPhase = -1
  private hoveredHero = false
  private isVisible = true
  private disposed = false
  private rafId = 0
  private clock = new THREE.Clock()

  constructor(container: HTMLElement, callbacks: WorldCallbacks = {}, reducedMotion = false) {
    this.container = container
    this.callbacks = callbacks
    this.reducedMotion = reducedMotion
    this.isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth < 820 || window.matchMedia('(pointer: coarse)').matches)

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

    this.initEnvironment()
    this.initLights()
    this.buildSkyAndTerrain()
    this.buildOrbAndRibbon()
    this.buildCitySkyline()
    this.buildMonolithAndPortals()
    this.buildHyperRings()
    this.buildParticles()

    this.logoRoot.position.set(0, 0.22, 0)
    this.logoRoot.add(this.logoModelWrap)
    this.scene.add(this.logoRoot)

    this.loadLogoModel()
    this.startLoop()
  }

  private initRenderer(width: number, height: number) {
    try {
      const renderer = new THREE.WebGLRenderer({
        antialias: !this.isMobile,
        alpha: false,
        powerPreference: 'high-performance',
      })
      const maxDpr = this.isMobile ? 1.25 : 2
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
      renderer.setSize(width, height)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.15
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.domElement.className = 'cf-world-canvas'

      renderer.domElement.addEventListener(
        'webglcontextlost',
        (event) => {
          event.preventDefault()
          cancelAnimationFrame(this.rafId)
        },
        false,
      )

      this.container.appendChild(renderer.domElement)
      this.renderer = renderer

      const composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(this.scene, this.camera))

      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        this.isMobile ? 0.35 : 0.62,
        0.52,
        0.48,
      )
      composer.addPass(bloomPass)
      this.bloomPass = bloomPass

      const postPass = new ShaderPass({
        uniforms: {
          tDiffuse: { value: null },
          uTime: { value: 0 },
          uRgbShift: { value: 0.0014 },
          uGlitch: { value: 0 },
          uMonochrome: { value: 0 },
          uFlash: { value: 0 },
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

  private initEnvironment() {
    if (!this.renderer) return
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    const envScene = new RoomEnvironment()
    this.pmremEnv = pmrem.fromScene(envScene, 0.04)
    this.scene.environment = this.pmremEnv.texture
    envScene.dispose()
    pmrem.dispose()
  }

  private initLights() {
    this.fillLight = new THREE.HemisphereLight('#c4a8ff', '#12071f', 0.65)
    this.scene.add(this.fillLight)

    this.keyLight = new THREE.DirectionalLight('#fff2ff', 2.4)
    this.keyLight.position.set(4, 6, 5)
    this.scene.add(this.keyLight)

    this.rimLight = new THREE.PointLight('#f76cfe', 7.5, 22, 1.5)
    this.rimLight.position.set(-3.2, 2.2, 2.6)
    this.scene.add(this.rimLight)

    this.accentLight = new THREE.PointLight('#c1ff12', 4.5, 20, 1.6)
    this.accentLight.position.set(3.4, -0.4, 3.0)
    this.scene.add(this.accentLight)
  }

  private buildSkyAndTerrain() {
    const rand = seededRandom(2026)

    // Volumetric sky dome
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
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(56, 32, 20), this.skyMat)
    this.scene.add(skyDome)

    // Reflective obsidian water plane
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
    const waterGeo = new THREE.PlaneGeometry(84, 84, this.isMobile ? 28 : 56, this.isMobile ? 28 : 56)
    const water = new THREE.Mesh(waterGeo, this.waterMat)
    water.rotation.x = -Math.PI / 2
    water.position.y = -1.62
    this.scene.add(water)

    // Perimeter jagged mountain ring silhouettes (like video 00:07 - 00:38)
    const mountainMat = new THREE.MeshStandardMaterial({
      color: '#090512',
      roughness: 0.92,
      metalness: 0.15,
      flatShading: true,
    })
    const ridgeCount = this.isMobile ? 16 : 26
    for (let i = 0; i < ridgeCount; i++) {
      const angle = (i / ridgeCount) * Math.PI * 2
      const radius = 16 + rand() * 9
      const height = 2.6 + rand() * 5.8
      const baseR = 2.4 + rand() * 3.2
      const peak = new THREE.Mesh(new THREE.ConeGeometry(baseR, height, 5), mountainMat)
      peak.position.set(Math.cos(angle) * radius, -1.75 + height * 0.45, Math.sin(angle) * radius)
      peak.rotation.y = rand() * Math.PI
      // Leave clean sightline opening directly behind center monolith
      if (Math.abs(Math.sin(angle)) > 0.85 && Math.sin(angle) < 0 && Math.abs(Math.cos(angle)) < 0.25) {
        peak.scale.y *= 0.35
      }
      this.scene.add(peak)
    }

    // Central volcanic rock island beneath the orb
    const islandGeo = new THREE.CylinderGeometry(1.75, 3.1, 0.95, 11, 2)
    const posAttr = islandGeo.attributes.position
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i)
      const y = posAttr.getY(i)
      const z = posAttr.getZ(i)
      const jag = (rand() - 0.5) * 0.32
      posAttr.setXYZ(i, x + jag, y + (rand() - 0.5) * 0.14, z + jag)
    }
    islandGeo.computeVertexNormals()
    const island = new THREE.Mesh(islandGeo, mountainMat)
    island.position.set(0, -1.72, 0)
    this.scene.add(island)

    // Glowing crystal shards emerging from the obsidian island (matching video 00:07 - 00:21)
    this.crystalMat = new THREE.MeshStandardMaterial({
      color: '#8ff6ff',
      emissive: '#54e0ff',
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.35,
      flatShading: true,
    })
    const crystalCount = this.isMobile ? 12 : 22
    for (let i = 0; i < crystalCount; i++) {
      const angle = rand() * Math.PI * 2
      const dist = 0.85 + rand() * 1.95
      const h = 0.35 + rand() * 0.72
      const r = 0.06 + rand() * 0.08
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), this.crystalMat)
      shard.scale.set(1, h / r, 1)
      shard.position.set(Math.cos(angle) * dist, -1.42 + h * 0.28, Math.sin(angle) * dist)
      shard.rotation.set((rand() - 0.5) * 0.45, rand() * Math.PI, (rand() - 0.5) * 0.45)
      this.scene.add(shard)
    }
  }

  private buildOrbAndRibbon() {
    // Swirling translucent plasma sphere encasing the 3D Symbol in Phase 01 - 02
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
    const orbGeo = new THREE.IcosahedronGeometry(1.16, this.isMobile ? 3 : 5)
    this.orbMesh = new THREE.Mesh(orbGeo, this.orbMat)
    this.orbMesh.position.set(0, 0.22, 0)
    this.scene.add(this.orbMesh)
    this.raycastTargets.push(this.orbMesh)

    // Phase 02 orbital energy ribbon beam
    const curvePts: THREE.Vector3[] = []
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 2
      curvePts.push(new THREE.Vector3(Math.cos(a) * 1.65, Math.sin(a * 2) * 0.42, Math.sin(a) * 1.65))
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(curvePts, true)
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 96, 0.028, 8, true)
    this.ribbonMat = new THREE.MeshStandardMaterial({
      color: '#c1ff12',
      emissive: '#c1ff12',
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.4,
      transparent: true,
      opacity: 0,
    })
    this.ribbonMesh = new THREE.Mesh(ribbonGeo, this.ribbonMat)
    this.ribbonMesh.position.set(0, 0.22, 0)
    this.ribbonMesh.rotation.set(0.38, 0, -0.32)
    this.scene.add(this.ribbonMesh)
  }

  private buildCitySkyline() {
    const rand = seededRandom(909)
    this.towerMat = new THREE.MeshStandardMaterial({
      color: '#0b0618',
      roughness: 0.32,
      metalness: 0.82,
      transparent: true,
      opacity: 0.95,
    })
    this.towerGlowMat = new THREE.MeshBasicMaterial({
      color: '#b86dff',
      transparent: true,
      opacity: 0.85,
    })

    const count = this.isMobile ? 10 : 16
    for (let i = 0; i < count; i++) {
      const spread = (i / (count - 1) - 0.5) * 16
      // Leave center canyon open for vertical violet light beam
      const x = spread + (spread >= 0 ? 1.5 : -1.5)
      const z = -5.5 - rand() * 7.5
      const w = 0.65 + rand() * 0.95
      const h = 3.2 + rand() * 5.6
      const d = 0.65 + rand() * 0.95

      const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.towerMat)
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.22, h * 0.72), this.towerGlowMat)
      strip.position.set(0, 0.15, d * 0.505)
      tower.add(strip)

      const baseY = -1.7 + h * 0.5
      tower.position.set(x, baseY - h - 2, z)
      this.cityGroup.add(tower)
      this.towerMeshes.push({ mesh: tower, baseY, height: h })
    }

    // Vertical violet light pillar rising behind the crest in Phase 04 (video 00:29-00:30)
    this.beamMat = new THREE.MeshBasicMaterial({
      color: '#b95cff',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.95, 16, 16, 1, true), this.beamMat)
    beam.position.set(0, 5.2, -3.4)
    this.cityGroup.add(beam)
    this.scene.add(this.cityGroup)
  }

  private buildMonolithAndPortals() {
    // Phase 05 engraved Obsidian Monolith slab (video 00:31 - 00:38)
    this.monolithMat = new THREE.MeshPhysicalMaterial({
      color: '#08070f',
      metalness: 0.88,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0,
    })
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.75, 0.28), this.monolithMat)
    slab.position.set(0, 0.1, -0.35)
    this.monolithGroup.add(slab)

    // Luminous hairline bezel frame on the monolith
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.74, 2.77, 0.3))
    const edgeMat = new THREE.LineBasicMaterial({
      color: '#f7d694',
      transparent: true,
      opacity: 0.32,
    })
    const edgeLines = new THREE.LineSegments(edges, edgeMat)
    edgeLines.position.copy(slab.position)
    this.monolithGroup.add(edgeLines)
    this.monolithGroup.position.y = -4.5
    this.scene.add(this.monolithGroup)

    // Twin illuminated planetary portal halos in the Phase 05 cosmic sky (video 00:32-00:38)
    this.portalMat = new THREE.MeshBasicMaterial({
      color: '#f7d5ff',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })

    const leftHalo = new THREE.Mesh(new THREE.RingGeometry(2.15, 2.38, 64), this.portalMat)
    leftHalo.position.set(-4.2, 2.8, -11.5)
    this.portalGroup.add(leftHalo)

    const rightHalo = new THREE.Mesh(new THREE.RingGeometry(2.55, 2.8, 64), this.portalMat)
    rightHalo.position.set(4.1, 3.0, -11.5)
    this.portalGroup.add(rightHalo)

    const centerSun = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), this.portalMat)
    centerSun.position.set(0, 3.3, -12.0)
    this.portalGroup.add(centerSun)

    this.scene.add(this.portalGroup)
  }

  private buildHyperRings() {
    // Sweeping dark-chrome orbital megastructures seen in Click & Hold Hyper-Dimension (video 00:39-01:34)
    this.hyperRingMat = new THREE.MeshPhysicalMaterial({
      color: '#252630',
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0,
    })

    const ringSpecs: Array<{ r: number; tube: number; rot: [number, number, number]; posY: number }> = [
      { r: 4.8, tube: 0.16, rot: [0.32, 0.25, 0.12], posY: -0.6 },
      { r: 3.1, tube: 0.11, rot: [-0.45, 0.6, 0.35], posY: -0.1 },
      { r: 2.1, tube: 0.075, rot: [0.68, -0.4, -0.22], posY: 0.2 },
    ]

    for (const spec of ringSpecs) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r, spec.tube, 18, 96, Math.PI * 1.55),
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
    const count = this.isMobile ? 220 : 620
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
      size: this.isMobile ? 0.045 : 0.036,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    this.particles = new THREE.Points(geo, mat)
    this.scene.add(this.particles)
  }

  private loadLogoModel() {
    const manager = new THREE.LoadingManager()
    manager.onProgress = (_url, loaded, total) => {
      if (total > 0) {
        this.callbacks.onLoadProgress?.(Math.min(99, Math.round((loaded / total) * 100)))
      }
    }
    manager.onLoad = () => {
      this.callbacks.onLoadProgress?.(100)
      this.callbacks.onLoadComplete?.()
    }
    manager.onError = () => {
      this.buildProceduralFallbackSymbol()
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
            const mat = new THREE.MeshPhysicalMaterial({
              color: idx <= 3 ? '#e8e2ff' : '#d8d4f0',
              emissive: new THREE.Color(idx % 2 === 0 ? '#f76cfe' : '#c1ff12'),
              emissiveIntensity: 0.55 + (10 - idx) * 0.05,
              metalness: 0.94,
              roughness: 0.14,
              clearcoat: 1.0,
              clearcoatRoughness: 0.08,
            })
            obj.material = mat
            this.symbolMats.push(mat)
            arcs.push(obj)
          } else if (obj.name.startsWith('Letter_')) {
            const mat = new THREE.MeshPhysicalMaterial({
              color: '#f2efff',
              emissive: new THREE.Color('#8e52ff'),
              emissiveIntensity: 0.22,
              metalness: 0.96,
              roughness: 0.11,
              clearcoat: 1.0,
              clearcoatRoughness: 0.08,
              transparent: true,
              opacity: 0,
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
        this.raycastTargets.push(root)
      },
      (xhr) => {
        if (xhr.total > 0) {
          this.callbacks.onLoadProgress?.(Math.min(98, Math.round((xhr.loaded / xhr.total) * 100)))
        }
      },
      () => {
        this.buildProceduralFallbackSymbol()
        this.callbacks.onLoadProgress?.(100)
        this.callbacks.onLoadComplete?.()
      },
    )
  }

  private buildProceduralFallbackSymbol() {
    if (this.arcMeshes.length > 0) return
    for (let i = 0; i < 10; i++) {
      const r = 0.24 + i * 0.052
      const mat = new THREE.MeshPhysicalMaterial({
        color: '#ebe6ff',
        emissive: new THREE.Color(i % 2 === 0 ? '#f76cfe' : '#c1ff12'),
        emissiveIntensity: 0.6,
        metalness: 0.92,
        roughness: 0.16,
      })
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 12, 64, Math.PI * 1.45), mat)
      mesh.rotation.z = Math.PI * 0.275
      this.logoModelWrap.add(mesh)
      this.arcMeshes.push(mesh)
      this.symbolMats.push(mat)
    }
  }

  public setScrollProgress(p: number) {
    this.scrollProgress = Math.max(0, Math.min(1, p))
  }

  public setPointer(ndcX: number, ndcY: number) {
    this.pointer.set(ndcX, ndcY)
  }

  public setHoldProgress(p: number) {
    this.holdProgress = Math.max(0, Math.min(1, p))
  }

  public setHyperMode(active: boolean) {
    this.hyperTarget = active ? 1 : 0
  }

  public setVisible(visible: boolean) {
    const wasVisible = this.isVisible
    this.isVisible = visible
    if (visible && !wasVisible && !this.disposed) {
      this.clock.getDelta()
      this.startLoop()
    }
  }

  public resize() {
    if (!this.renderer || !this.composer) return
    const width = Math.max(this.container.clientWidth, 1)
    const height = Math.max(this.container.clientHeight, 1)
    this.isMobile = width < 820
    const maxDpr = this.isMobile ? 1.25 : 2
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
    this.renderer.setSize(width, height)
    this.composer.setSize(width, height)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
  }

  private startLoop() {
    cancelAnimationFrame(this.rafId)
    const tick = () => {
      if (this.disposed || !this.isVisible) return
      this.rafId = requestAnimationFrame(tick)
      this.renderFrame()
    }
    this.rafId = requestAnimationFrame(tick)
  }

  private renderFrame() {
    if (!this.renderer || !this.composer) return
    const dt = Math.min(this.clock.getDelta(), 0.05)
    const elapsed = this.clock.elapsedTime
    const damp = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5)

    this.smoothScroll = THREE.MathUtils.lerp(this.smoothScroll, this.scrollProgress, damp)
    this.smoothHold = THREE.MathUtils.lerp(this.smoothHold, this.holdProgress, 1 - Math.exp(-dt * 10))
    this.smoothHyper = THREE.MathUtils.lerp(this.smoothHyper, this.hyperTarget, 1 - Math.exp(-dt * 4.2))
    this.smoothPointer.lerp(this.pointer, 1 - Math.exp(-dt * 5.5))

    const frame = computePhaseFrame(this.smoothScroll, this.smoothHold, this.smoothHyper)

    if (frame.activePhase !== this.lastReportedPhase) {
      this.lastReportedPhase = frame.activePhase
      this.callbacks.onPhaseChange?.(frame.activePhase)
    }

    // Raycast hover check on desktop
    if (!this.isMobile && this.raycastTargets.length > 0) {
      this.raycaster.setFromCamera(this.smoothPointer, this.camera)
      const hits = this.raycaster.intersectObjects(this.raycastTargets, true)
      const nextHovered = hits.length > 0
      if (nextHovered !== this.hoveredHero) {
        this.hoveredHero = nextHovered
        this.callbacks.onHoverHero?.(nextHovered)
      }
    }

    // Camera spline + subtle cursor parallax tilt + portrait mobile framing distance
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

    // Dynamic lighting & fog morphs
    this.fog.color.setRGB(
      frame.skyHorizonColor[0] * 0.55,
      frame.skyHorizonColor[1] * 0.55,
      frame.skyHorizonColor[2] * 0.55,
    )
    this.fog.density = frame.fogDensity

    this.rimLight.color.setRGB(frame.accentPrimary[0], frame.accentPrimary[1], frame.accentPrimary[2])
    this.accentLight.color.setRGB(
      frame.accentSecondary[0],
      frame.accentSecondary[1],
      frame.accentSecondary[2],
    )
    this.rimLight.intensity = 7.5 + this.smoothHold * 6.0
    this.accentLight.intensity = 4.2 + (this.hoveredHero ? 2.5 : 0) + this.smoothHold * 5.0

    // Sky & Water uniforms
    this.skyMat.uniforms.uTime.value = elapsed
    this.skyMat.uniforms.uTopColor.value.setRGB(...frame.skyTopColor)
    this.skyMat.uniforms.uHorizonColor.value.setRGB(...frame.skyHorizonColor)
    this.skyMat.uniforms.uAccentPrimary.value.setRGB(...frame.accentPrimary)
    this.skyMat.uniforms.uPortalGlow.value = frame.portalGlow
    this.skyMat.uniforms.uHyperMode.value = this.smoothHyper

    this.waterMat.uniforms.uTime.value = elapsed
    this.waterMat.uniforms.uHorizonColor.value.setRGB(...frame.skyHorizonColor)
    this.waterMat.uniforms.uAccentPrimary.value.setRGB(...frame.accentPrimary)
    this.waterMat.uniforms.uHyperMode.value = this.smoothHyper

    // Plasma Orb & Phase 02 Energy Ribbon
    this.orbMesh.visible = frame.orbOpacity > 0.01
    this.orbMat.uniforms.uTime.value = elapsed
    this.orbMat.uniforms.uOpacity.value = frame.orbOpacity
    this.orbMat.uniforms.uShatter.value = frame.orbShatter
    this.orbMat.uniforms.uHold.value = this.smoothHold
    this.orbMat.uniforms.uMouse.value.copy(this.smoothPointer)
    this.orbMat.uniforms.uAccentPrimary.value.setRGB(...frame.accentPrimary)
    this.orbMat.uniforms.uAccentSecondary.value.setRGB(...frame.accentSecondary)
    this.orbMesh.rotation.y = elapsed * 0.22 + this.smoothScroll * 2.5

    this.ribbonMesh.visible = frame.ribbonIntensity > 0.01
    this.ribbonMat.opacity = frame.ribbonIntensity * 0.92
    this.ribbonMesh.rotation.y = elapsed * 1.45
    this.ribbonMesh.rotation.x = 0.35 + Math.sin(elapsed * 0.8) * 0.25

    // Hero 3D CeylonForce Logo (Symbol Arc_01..10 + Wordmark Letter_01_c..11_e)
    // Shift X so Symbol centers at x=0 in Phases 01/02/05, and full Wordmark centers in Phases 03/04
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

    // Articulate all 10 concentric 3D Arcs radially in Z-depth
    const primaryCol = new THREE.Color(...frame.accentPrimary)
    const secondaryCol = new THREE.Color(...frame.accentSecondary)
    for (let i = 0; i < this.arcMeshes.length; i++) {
      const arc = this.arcMeshes[i]
      const depthWave = Math.sin(elapsed * 1.6 - i * 0.45) * 0.012
      arc.position.z = (i - 4.5) * 0.016 * frame.symbolSpread + depthWave
      const mat = this.symbolMats[i]
      if (mat) {
        mat.emissive.copy(i % 2 === 0 ? primaryCol : secondaryCol)
        mat.emissiveIntensity =
          (0.45 + (10 - i) * 0.04 + this.smoothHold * 0.9) * (1 - this.smoothHyper * 0.65)
      }
    }

    // Articulate all 11 extruded 3D Wordmark letters with staggered kinetic wave
    for (let i = 0; i < this.letterMeshes.length; i++) {
      const letter = this.letterMeshes[i]
      const stagger = THREE.MathUtils.clamp(frame.wordmarkReveal * 1.45 - i * 0.042, 0, 1)
      letter.visible = stagger > 0.01
      letter.position.z = (1 - stagger) * -0.18
      letter.position.y = Math.sin(elapsed * 1.8 + i * 0.35) * 0.004 * stagger
      const mat = this.letterMats[i]
      if (mat) {
        mat.opacity = stagger
        mat.emissive.copy(primaryCol)
        mat.emissiveIntensity = (0.25 + this.smoothHold * 0.5) * stagger
      }
    }

    // Phase 04 City Skyline & Vertical Violet Light Beam
    this.cityGroup.visible = frame.cityRise > 0.01
    for (let i = 0; i < this.towerMeshes.length; i++) {
      const t = this.towerMeshes[i]
      const localRise = THREE.MathUtils.clamp(frame.cityRise * 1.3 - (i % 5) * 0.06, 0, 1)
      t.mesh.position.y = THREE.MathUtils.lerp(t.baseY - t.height - 2.2, t.baseY, localRise)
    }
    this.beamMat.opacity = frame.cityRise * 0.42 * (1 - this.smoothHyper * 0.7)

    // Phase 05 Obsidian Monolith + Twin Planetary Portals
    this.monolithGroup.visible = frame.monolithReveal > 0.01
    this.monolithMat.opacity = frame.monolithReveal * 0.96
    this.monolithGroup.position.y = THREE.MathUtils.lerp(-3.8, 0.15, frame.monolithReveal)
    this.monolithGroup.rotation.y = this.smoothPointer.x * 0.18

    this.portalGroup.visible = frame.portalGlow > 0.01
    this.portalMat.opacity = frame.portalGlow * 0.72
    this.portalGroup.rotation.z = elapsed * 0.05

    // Hyper-Dimension Metallic Orbital Rings (Click & Hold 100%)
    this.hyperRingsGroup.visible = frame.hyperRingsReveal > 0.01
    this.hyperRingMat.opacity = frame.hyperRingsReveal * 0.92
    this.hyperRingsGroup.scale.setScalar(0.25 + frame.hyperRingsReveal * 0.75)
    for (let i = 0; i < this.hyperRings.length; i++) {
      const r = this.hyperRings[i]
      r.rotation.z += dt * (0.28 + i * 0.16) * (i % 2 === 0 ? 1 : -1)
      r.rotation.y += dt * (0.14 + i * 0.08)
    }

    // Gently drifting cosmic dust
    this.particles.rotation.y = elapsed * 0.025
    this.particles.position.y = Math.sin(elapsed * 0.35) * 0.18

    // Post-processing uniforms
    if (this.bloomPass) {
      this.bloomPass.strength = this.isMobile ? frame.bloomStrength * 0.6 : frame.bloomStrength
    }
    if (this.postPass) {
      this.postPass.uniforms.uTime.value = elapsed
      this.postPass.uniforms.uRgbShift.value = frame.rgbShift
      this.postPass.uniforms.uGlitch.value = frame.glitchIntensity
      this.postPass.uniforms.uMonochrome.value = frame.monochromeAmount
      this.postPass.uniforms.uFlash.value = frame.flashIntensity
      this.postPass.uniforms.uMouse.value.set(
        this.smoothPointer.x * 0.5 + 0.5,
        this.smoothPointer.y * 0.5 + 0.5,
      )
    }

    this.composer.render()
  }

  public dispose() {
    this.disposed = true
    cancelAnimationFrame(this.rafId)
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.LineSegments) {
        obj.geometry?.dispose()
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose())
        } else {
          obj.material?.dispose()
        }
      }
    })
    this.pmremEnv?.dispose()
    this.composer?.dispose()
    if (this.renderer) {
      if (this.container.contains(this.renderer.domElement)) {
        this.container.removeChild(this.renderer.domElement)
      }
      this.renderer.dispose()
    }
    this.renderer = null
    this.composer = null
  }
}
