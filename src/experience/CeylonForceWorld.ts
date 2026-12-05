import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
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

  // Dev-mode Free-Cam & Axis/Coordinate Inspector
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
    skyDome.userData.ignoreDevRaycast = true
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

    // Iconic Sri Lankan landmarks & layered hill-country horizon silhouettes
    const mountainMat = new THREE.MeshStandardMaterial({
      color: '#090512',
      roughness: 0.92,
      metalness: 0.15,
      flatShading: true,
    })
    this.buildSriLankanHorizon(mountainMat, rand)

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

  private buildSriLankanHorizon(mountainMat: THREE.MeshStandardMaterial, rand: () => number) {
    const horizonGroup = new THREE.Group()
    const baseY = -1.7

    const goldGlowMat = new THREE.MeshBasicMaterial({ color: '#ffd166' })
    const cyanGlowMat = new THREE.MeshBasicMaterial({ color: '#54e0ff' })

    // 1. Lotus Tower (Nelum Kuluna — 100% procedural, reconstructed from exact cross-section & 4-ring shell-petal math)
    const lotusGroup = new THREE.Group()
    lotusGroup.position.set(6.4, baseY, -15.5)

    // Keep envMapIntensity low and peak brightness below bloom threshold (0.48) so crown, mast & petals stay razor-sharp
    const lotusPodiumGlassMat = new THREE.MeshStandardMaterial({
      color: '#0b1924',
      emissive: '#071824',
      emissiveIntensity: 0.25,
      roughness: 0.35,
      metalness: 0.3,
      envMapIntensity: 0.2,
    })
    const lotusPodiumRimMat = new THREE.MeshStandardMaterial({
      color: '#343244',
      roughness: 0.7,
      metalness: 0.15,
      envMapIntensity: 0.15,
    })
    const lotusStemMat = new THREE.MeshStandardMaterial({
      color: '#0b5e2c',
      emissive: '#095226',
      emissiveIntensity: 0.28,
      roughness: 0.58,
      metalness: 0.1,
      envMapIntensity: 0.15,
    })
    const lotusCalyxMat = new THREE.MeshStandardMaterial({
      color: '#11504c',
      emissive: '#0d4542',
      emissiveIntensity: 0.26,
      roughness: 0.48,
      metalness: 0.2,
      envMapIntensity: 0.18,
      flatShading: true,
      side: THREE.DoubleSide,
    })
    const lotusPetalLowerMat = new THREE.MeshStandardMaterial({
      color: '#70125c',
      emissive: '#610f50',
      emissiveIntensity: 0.28,
      roughness: 0.36,
      metalness: 0.35,
      envMapIntensity: 0.2,
      flatShading: true,
      side: THREE.DoubleSide,
    })
    const lotusPetalMat = new THREE.MeshStandardMaterial({
      color: '#91186d',
      emissive: '#7d125d',
      emissiveIntensity: 0.3,
      roughness: 0.32,
      metalness: 0.38,
      envMapIntensity: 0.2,
      flatShading: true,
      side: THREE.DoubleSide,
    })
    const lotusPetalInnerMat = new THREE.MeshStandardMaterial({
      color: '#a8227d',
      emissive: '#871664',
      emissiveIntensity: 0.3,
      roughness: 0.3,
      metalness: 0.35,
      envMapIntensity: 0.2,
      flatShading: true,
      side: THREE.DoubleSide,
    })
    // Unlit / low-luminance architectural materials (< 0.48 bloom threshold) so the white crown & silver mast never blow out
    const crownDarkWindowMat = new THREE.MeshBasicMaterial({ color: '#161424' })
    const crownWhiteMat = new THREE.MeshBasicMaterial({ color: '#6b677d' })
    const mastDarkCoreMat = new THREE.MeshBasicMaterial({ color: '#353244' })
    const mastSilverMat = new THREE.MeshBasicMaterial({ color: '#5c586e' })

    // Hourglass glass-walled podium bowl + scalloped lotus rim (exact model ratios: r=1.40 -> 1.26 waist -> 1.45 rim, h=0.76)
    const podiumProfile: THREE.Vector2[] = [
      new THREE.Vector2(1.4, 0.0),
      new THREE.Vector2(1.31, 0.16),
      new THREE.Vector2(1.26, 0.31),
      new THREE.Vector2(1.33, 0.48),
      new THREE.Vector2(1.42, 0.65),
      new THREE.Vector2(1.45, 0.74),
      new THREE.Vector2(0.4, 0.75),
    ]
    const podiumBowl = new THREE.Mesh(new THREE.LatheGeometry(podiumProfile, 24), lotusPodiumGlassMat)
    const podiumRoofRim = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.035, 6, 24), lotusPodiumRimMat)
    podiumRoofRim.rotation.x = Math.PI / 2
    podiumRoofRim.position.y = 0.73

    // Hyperbolic-tapered emerald stem (r=0.382 -> 0.213 straight shaft) + twin observation gallery rings + flared green calyx
    const stemProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.382, 0.55),
      new THREE.Vector2(0.325, 0.99),
      new THREE.Vector2(0.27, 1.94),
      new THREE.Vector2(0.228, 2.75),
      new THREE.Vector2(0.213, 3.2),
      new THREE.Vector2(0.213, 5.52),
      // Lower observation gallery ring
      new THREE.Vector2(0.27, 5.53),
      new THREE.Vector2(0.27, 5.57),
      // Recessed observation glass band
      new THREE.Vector2(0.256, 5.58),
      new THREE.Vector2(0.256, 5.72),
      // Upper observation gallery ring
      new THREE.Vector2(0.272, 5.73),
      new THREE.Vector2(0.272, 5.77),
      // Upper neck & smooth trumpet flare into lower calyx
      new THREE.Vector2(0.215, 5.79),
      new THREE.Vector2(0.215, 5.87),
      new THREE.Vector2(0.256, 6.01),
      new THREE.Vector2(0.332, 6.09),
      new THREE.Vector2(0.415, 6.19),
      new THREE.Vector2(0.482, 6.31),
      new THREE.Vector2(0.515, 6.42),
    ]
    const lotusShaft = new THREE.Mesh(new THREE.LatheGeometry(stemProfile, 24), lotusStemMat)

    // Dark-green recessed glass band between the two observation gallery collars
    const obsGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.258, 0.14, 24), crownDarkWindowMat)
    obsGlass.position.y = 5.65

    // Closed inner magenta lotus-bud core so zero gaps appear between overlapping petals
    const budCoreProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.28, 6.05),
      new THREE.Vector2(0.46, 6.38),
      new THREE.Vector2(0.495, 6.68),
      new THREE.Vector2(0.43, 6.98),
      new THREE.Vector2(0.31, 7.18),
      new THREE.Vector2(0.235, 7.28),
    ]
    const budCoreMesh = new THREE.Mesh(new THREE.LatheGeometry(budCoreProfile, 20), lotusPetalLowerMat)

    // Parametric polar shell-petal ring builder: generates 8 curved 3D lotus petals hugging the exact bud meridian with diamond central spine facets
    const buildPolarPetalRing = (
      yStart: number,
      yEnd: number,
      rCtrl: [number, number, number, number],
      maxHalfAngle: number,
      ridgeCrease: number,
      angleOffset: number,
      mat: THREE.Material,
    ) => {
      const uSegs = 6
      const vSegs = 8
      const positions: number[] = []
      const indices: number[] = []
      const cols = uSegs + 1
      const rows = vSegs + 1

      for (let p = 0; p < 8; p++) {
        const baseVert = p * cols * rows
        const centerTheta = (p / 8) * Math.PI * 2 + angleOffset

        for (let iv = 0; iv <= vSegs; iv++) {
          const v = iv / vSegs
          const omv = 1 - v
          const y = yStart + (yEnd - yStart) * v
          const baseR =
            omv * omv * omv * rCtrl[0] +
            3 * omv * omv * v * rCtrl[1] +
            3 * omv * v * v * rCtrl[2] +
            v * v * v * rCtrl[3]
          // Pointed gothic-arch petal width curve (wide overlapping belly -> sharp pointed tip)
          const widthFactor = Math.pow(Math.max(0, 1 - Math.pow(v, 1.65)), 0.72)

          for (let iu = 0; iu <= uSegs; iu++) {
            const u = (iu / uSegs) * 2 - 1 // -1 .. +1 (0 = central spine crease)
            const theta = centerTheta + u * maxHalfAngle * widthFactor
            const spine = ridgeCrease * (1 - Math.abs(u)) * Math.sin(v * Math.PI * 0.94)
            const edgeTuck = -0.012 * (u * u) * (1 - v * 0.5)
            const r = baseR + spine + edgeTuck
            positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r)
          }
        }

        for (let iv = 0; iv < vSegs; iv++) {
          for (let iu = 0; iu < uSegs; iu++) {
            const a = baseVert + iv * cols + iu
            const b = baseVert + (iv + 1) * cols + iu
            const c = baseVert + iv * cols + (iu + 1)
            const d = baseVert + (iv + 1) * cols + (iu + 1)
            indices.push(a, b, c, c, b, d)
          }
        }
      }

      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      return new THREE.Mesh(geo, mat)
    }

    // 4 staggered rings of 8 curved shell petals matching the exact Nelum Kuluna petal layers
    const petalRing1 = buildPolarPetalRing(6.02, 6.72, [0.26, 0.45, 0.542, 0.532], 0.44, 0.02, 0, lotusCalyxMat)
    const petalRing2 = buildPolarPetalRing(
      6.12,
      7.0,
      [0.34, 0.515, 0.548, 0.495],
      0.48,
      0.025,
      Math.PI / 8,
      lotusPetalLowerMat,
    )
    const petalRing3 = buildPolarPetalRing(6.44, 7.3, [0.49, 0.53, 0.445, 0.285], 0.45, 0.026, 0, lotusPetalMat)
    const petalRing4 = buildPolarPetalRing(
      6.78,
      7.34,
      [0.435, 0.415, 0.345, 0.258],
      0.38,
      0.02,
      Math.PI / 8,
      lotusPetalInnerMat,
    )

    // Exact stepped upper crown: recessed dark window band + wide white drum (r=0.248) + narrower upper pedestal drum (r=0.176)
    const crownWindowBand = new THREE.Mesh(new THREE.CylinderGeometry(0.242, 0.245, 0.1, 20), crownDarkWindowMat)
    crownWindowBand.position.y = 7.29
    const crownMainDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.248, 0.248, 0.13, 20), crownWhiteMat)
    crownMainDrum.position.y = 7.4
    const crownPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.176, 0.27, 20), crownWhiteMat)
    crownPedestal.position.y = 7.6

    // Exact 4-stage tapered antenna mast & flange platforms (y: 7.73 -> 9.22, crisp & non-blooming)
    const mast1 = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.07, 0.48, 12), mastDarkCoreMat)
    mast1.position.y = 7.97
    const flange1 = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.028, 14), crownWhiteMat)
    flange1.position.y = 8.21

    const mast2 = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.55, 10), mastSilverMat)
    mast2.position.y = 8.49
    const flange2 = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.024, 12), crownWhiteMat)
    flange2.position.y = 8.77

    const mast3 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 10), mastSilverMat)
    mast3.position.y = 8.94
    const flange3 = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.02, 10), crownWhiteMat)
    flange3.position.y = 9.11

    const mast4 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.018, 0.14, 8), mastSilverMat)
    mast4.position.y = 9.18
    const lotusFinial = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 8), crownWhiteMat)
    lotusFinial.position.y = 9.27

    lotusGroup.add(
      podiumBowl,
      podiumRoofRim,
      lotusShaft,
      obsGlass,
      budCoreMesh,
      petalRing1,
      petalRing2,
      petalRing3,
      petalRing4,
      crownWindowBand,
      crownMainDrum,
      crownPedestal,
      mast1,
      flange1,
      mast2,
      flange2,
      mast3,
      flange3,
      mast4,
      lotusFinial,
    )
    horizonGroup.add(lotusGroup)

    // 2. Colombo City Skyline (Twin WTC, Bank of Ceylon Tower, Altair Leaning Towers & One Galle Face)
    const colomboGroup = new THREE.Group()
    colomboGroup.position.set(9.1, baseY, -14.8)
    colomboGroup.rotation.y = -0.22

    const cityGlassMat = new THREE.MeshStandardMaterial({
      color: '#110d20',
      emissive: '#14102b',
      emissiveIntensity: 0.28,
      roughness: 0.25,
      metalness: 0.65,
    })
    const windowStripMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' })

    // 4-story connecting podium & skybridge for Twin WTC
    const wtcPodium = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.78, 1.05), cityGlassMat)
    wtcPodium.position.y = 0.39
    const skyBridge = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.52), cityGlassMat)
    skyBridge.position.set(0, 1.25, 0)
    // Twin octagonal chamfered 39-story WTC towers with stepped crowns
    const wtcTowerGeo = new THREE.CylinderGeometry(0.42, 0.44, 3.85, 8)
    const towerA = new THREE.Mesh(wtcTowerGeo, cityGlassMat)
    towerA.position.set(-0.52, 2.32, 0)
    towerA.rotation.y = Math.PI / 8
    const towerB = new THREE.Mesh(wtcTowerGeo, cityGlassMat)
    towerB.position.set(0.52, 2.32, 0)
    towerB.rotation.y = Math.PI / 8
    const crownA = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.25, 8), cityGlassMat)
    crownA.position.set(-0.52, 4.35, 0)
    crownA.rotation.y = Math.PI / 8
    const crownB = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.25, 8), cityGlassMat)
    crownB.position.set(0.52, 4.35, 0)
    crownB.rotation.y = Math.PI / 8
    const stripA = new THREE.Mesh(new THREE.BoxGeometry(0.045, 3.3, 0.045), cyanGlowMat)
    stripA.position.set(-0.52, 2.5, 0.41)
    const stripB = new THREE.Mesh(new THREE.BoxGeometry(0.045, 3.3, 0.045), cyanGlowMat)
    stripB.position.set(0.52, 2.5, 0.41)

    // Bank of Ceylon (BOC) Tower — cylindrical brutalist core + 4 vertical fins (between Lotus Tower & WTC)
    const bocGroup = new THREE.Group()
    bocGroup.position.set(-1.42, 0, -0.22)
    const bocCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 2.85, 12), mountainMat)
    bocCore.position.y = 1.425
    const bocFinGeo = new THREE.BoxGeometry(0.84, 2.75, 0.14)
    const bocFin1 = new THREE.Mesh(bocFinGeo, cityGlassMat)
    bocFin1.position.y = 1.38
    const bocFin2 = new THREE.Mesh(bocFinGeo, cityGlassMat)
    bocFin2.position.y = 1.38
    bocFin2.rotation.y = Math.PI / 2
    const bocCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.28, 12), cityGlassMat)
    bocCrown.position.y = 2.98
    bocGroup.add(bocCore, bocFin1, bocFin2, bocCrown)

    // Altair Tower — Colombo's iconic leaning twin-tower skyscraper
    const altairGroup = new THREE.Group()
    altairGroup.position.set(1.65, 0, -0.15)
    const altairPodium = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 0.78), cityGlassMat)
    altairPodium.position.y = 0.275
    const altairStraight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.55, 0.42), cityGlassMat)
    altairStraight.position.set(-0.22, 2.05, 0)
    const altairLeaning = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.25, 0.4), cityGlassMat)
    altairLeaning.position.set(0.18, 1.88, 0)
    altairLeaning.rotation.z = 0.16
    const altairSkyGarden = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.46), cityGlassMat)
    altairSkyGarden.position.set(-0.12, 3.62, 0)
    const altairLight = new THREE.Mesh(new THREE.BoxGeometry(0.035, 3.1, 0.035), windowStripMat)
    altairLight.position.set(-0.22, 2.08, 0.22)
    altairGroup.add(altairPodium, altairStraight, altairLeaning, altairSkyGarden, altairLight)

    // One Galle Face / Shangri-La stepped waterfront towers
    const ogfGroup = new THREE.Group()
    ogfGroup.position.set(2.95, 0, 0.18)
    const ogfPodium = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.62, 0.85), cityGlassMat)
    ogfPodium.position.y = 0.31
    const ogfTower1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.65, 0.56), cityGlassMat)
    ogfTower1.position.set(-0.32, 1.62, 0)
    const ogfTower2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 2.15, 0.52), cityGlassMat)
    ogfTower2.position.set(0.34, 1.38, 0.05)
    const ogfBand1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.58), windowStripMat)
    ogfBand1.position.set(-0.32, 2.45, 0)
    const ogfBand2 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.54), windowStripMat)
    ogfBand2.position.set(0.34, 2.05, 0.05)
    ogfGroup.add(ogfPodium, ogfTower1, ogfTower2, ogfBand1, ogfBand2)

    colomboGroup.add(
      wtcPodium,
      skyBridge,
      towerA,
      towerB,
      crownA,
      crownB,
      stripA,
      stripB,
      bocGroup,
      altairGroup,
      ogfGroup,
    )
    horizonGroup.add(colomboGroup)

    // 3. Ruwanwelisaya Chaitya / Stupa (Anuradhapura — grand white Bubbulakara dome, 3 Pesawalalu rings, Eth Pawura, Vahalkada & golden Koth Kerella)
    const stupaGroup = new THREE.Group()
    stupaGroup.position.set(-6.3, baseY, -15.4)

    const stupaWhiteMat = new THREE.MeshStandardMaterial({
      color: '#9b96b0',
      emissive: '#362f4f',
      emissiveIntensity: 0.32,
      roughness: 0.72,
      metalness: 0.08,
    })
    const stupaGoldMat = new THREE.MeshStandardMaterial({
      color: '#c99738',
      emissive: '#8a6016',
      emissiveIntensity: 0.38,
      roughness: 0.28,
      metalness: 0.68,
    })

    // Salapatala Maluwa terrace + Eth Pawura (elephant wall parapet) + front Vahalkada frontispiece
    const salapatala = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.48, 4.2), stupaWhiteMat)
    salapatala.position.y = 0.24
    const ethPawuraFront = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.18, 0.14), stupaWhiteMat)
    ethPawuraFront.position.set(0, 0.54, 2.04)
    const vahalkada = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 0.36), stupaWhiteMat)
    vahalkada.position.set(0, 0.78, 1.88)

    // 3 concentric Pesawalalu (stepped basal rings)
    const pesawalalu1 = new THREE.Mesh(new THREE.CylinderGeometry(1.94, 2.04, 0.24, 24), stupaWhiteMat)
    pesawalalu1.position.y = 0.6
    const pesawalalu2 = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.9, 0.24, 24), stupaWhiteMat)
    pesawalalu2.position.y = 0.84
    const pesawalalu3 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.78, 0.24, 24), stupaWhiteMat)
    pesawalalu3.position.y = 1.08

    // Classic Bubbulakara (water-bubble hemisphere) dome
    const bubbulakara = new THREE.Mesh(
      new THREE.SphereGeometry(1.68, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      stupaWhiteMat,
    )
    bubbulakara.position.y = 1.2

    // Hataraes Kotuwa (square relic box) with golden sun/moon relief emblem
    const hataraesKotuwa = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.68), stupaWhiteMat)
    hataraesKotuwa.position.y = 3.02
    const sunEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), stupaGoldMat)
    sunEmblem.rotation.x = Math.PI / 2
    sunEmblem.position.set(0, 3.04, 0.35)

    // Devata Kotuwa (cylindrical drum)
    const devataKotuwa = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.34, 16), stupaWhiteMat)
    devataKotuwa.position.y = 3.38

    // Golden Koth Kerella (conical spire) + Chudamanikya crystal pinnacle
    const kothKerella = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.25, 16), stupaGoldMat)
    kothKerella.position.y = 4.16
    const chudamanikya = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), goldGlowMat)
    chudamanikya.position.y = 4.86

    stupaGroup.add(
      salapatala,
      ethPawuraFront,
      vahalkada,
      pesawalalu1,
      pesawalalu2,
      pesawalalu3,
      bubbulakara,
      hataraesKotuwa,
      sunEmblem,
      devataKotuwa,
      kothKerella,
      chudamanikya,
    )
    horizonGroup.add(stupaGroup)

    // 4. Sigiriya Rock Fortress (Lion Rock — asymmetric sheer granite plug + stepped Lion's Paw plateau + summit palace)
    const sigiriyaGroup = new THREE.Group()
    sigiriyaGroup.position.set(-8.9, baseY, -14.8)
    const jungleBase = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 3.5, 1.15, 10), mountainMat)
    jungleBase.position.y = 0.58
    const rockMass = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.88, 3.05, 10, 3), mountainMat)
    const rockPos = rockMass.geometry.attributes.position
    for (let i = 0; i < rockPos.count; i++) {
      const vx = rockPos.getX(i)
      const vy = rockPos.getY(i)
      const vz = rockPos.getZ(i)
      // Asymmetric sheer cliff on left (-X) and stepped shoulder on right (+X), flat summit
      const cliffNoise = vy > 1.3 ? 0 : (rand() - 0.5) * 0.22
      const overhang = vx < 0 && vy > 0.2 ? -0.18 : 0
      rockPos.setXYZ(i, vx + cliffNoise + overhang, vy, vz + cliffNoise)
    }
    rockMass.geometry.computeVertexNormals()
    rockMass.position.y = 2.58
    const palaceUpper = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.24, 0.78), mountainMat)
    palaceUpper.position.set(0.05, 4.18, 0.04)
    const palaceGlow = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.045, 0.56), goldGlowMat)
    palaceGlow.position.set(0.05, 4.1, 0.22)
    const lionPlateau = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 0.72), mountainMat)
    lionPlateau.position.set(1.12, 2.05, 0.85)
    sigiriyaGroup.add(jungleBase, rockMass, palaceUpper, palaceGlow, lionPlateau)
    horizonGroup.add(sigiriyaGroup)

    // 5. Galle Fort (Photo-matched 3/4 Tapered Coral-Stone Clock Tower, Arched Crown, Ramparts & Lighthouse)
    const galleFortGroup = new THREE.Group()
    galleFortGroup.position.set(-3.55, baseY, -13.6)
    galleFortGroup.rotation.y = 0.34

    const coralStoneMat = new THREE.MeshStandardMaterial({
      color: '#46382c',
      emissive: '#1a130d',
      emissiveIntensity: 0.35,
      roughness: 0.92,
      metalness: 0.08,
      flatShading: true,
    })
    const quoinStoneMat = new THREE.MeshStandardMaterial({
      color: '#5a4939',
      emissive: '#1e160f',
      emissiveIntensity: 0.25,
      roughness: 0.9,
      metalness: 0.08,
    })
    const terracottaMat = new THREE.MeshStandardMaterial({
      color: '#5c2b1e',
      roughness: 0.85,
      metalness: 0.05,
    })
    const clockDialMat = new THREE.MeshBasicMaterial({ color: '#14131c' })
    const clockTickMat = new THREE.MeshBasicMaterial({ color: '#e8e2d5' })

    // Sloped coastal fort rampart wall & protruding bastion (extending left/front away from center orb)
    const mainRampart = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.88, 1.25), coralStoneMat)
    mainRampart.position.set(-0.6, 0.44, 0)
    const bastionWall = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.94, 0.92, 6), coralStoneMat)
    bastionWall.position.set(-2.2, 0.46, 0.25)

    // Iconic Galle Lighthouse rising from the coastal bastion
    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.44, 12), quoinStoneMat)
    lhBase.position.set(-2.2, 1.14, 0.2)
    const lhShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.21, 1.75, 12), quoinStoneMat)
    lhShaft.position.set(-2.2, 2.22, 0.2)
    const lhGallery = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.12, 12), mountainMat)
    lhGallery.position.set(-2.2, 3.12, 0.2)
    const lhLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.24, 10), goldGlowMat)
    lhLantern.position.set(-2.2, 3.3, 0.2)
    const lhDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      mountainMat,
    )
    lhDome.position.set(-2.2, 3.42, 0.2)

    // Photo-matched Galle Fort Clock Tower (larger, sturdy tapered coral-stone shaft + corner quoins + Roman clock dials + 2-tier crenellated crown)
    const clockTower = new THREE.Group()
    clockTower.position.set(0.32, 0.88, 0.12)

    // Tapered 4-sided stone shaft (wider base, sturdy proportions matching photo)
    const clockShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.68, 2.85, 4), coralStoneMat)
    clockShaft.position.y = 1.425
    clockShaft.rotation.y = Math.PI / 4

    // Subtle vertical corner stone quoin strips along the 4 edges
    const quoinGeo = new THREE.BoxGeometry(0.08, 2.82, 0.08)
    const quoinOffsets: Array<[number, number, number]> = [
      [-0.35, -0.35, 0.06],
      [0.35, -0.35, -0.06],
      [-0.35, 0.35, -0.06],
      [0.35, 0.35, 0.06],
    ]
    for (const [qx, qz] of quoinOffsets) {
      const quoin = new THREE.Mesh(quoinGeo, quoinStoneMat)
      quoin.position.set(qx * 0.88, 1.41, qz * 0.88)
      clockTower.add(quoin)
    }

    // Lower projecting stone cornice ledge below clock chamber
    const lowerCornice = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.085, 0.76), quoinStoneMat)
    lowerCornice.position.y = 2.89

    // Square clock chamber
    const clockChamber = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.68), coralStoneMat)
    clockChamber.position.y = 3.24

    // Circular black-and-white clock dials with hands on front (+Z) and side (-X/+X) faces
    const dialGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.03, 20)
    const dialOuterRingGeo = new THREE.TorusGeometry(0.22, 0.022, 6, 20)
    const dialInnerRingGeo = new THREE.TorusGeometry(0.165, 0.014, 6, 20)
    const dialFaces: Array<{ pos: [number, number, number]; rotY: number }> = [
      { pos: [0, 3.24, 0.345], rotY: 0 },
      { pos: [0.345, 3.24, 0], rotY: Math.PI / 2 },
      { pos: [-0.345, 3.24, 0], rotY: -Math.PI / 2 },
    ]
    for (const f of dialFaces) {
      const dialHolder = new THREE.Group()
      dialHolder.position.set(...f.pos)
      dialHolder.rotation.y = f.rotY

      const dial = new THREE.Mesh(dialGeo, clockDialMat)
      dial.rotation.x = Math.PI / 2

      const outerRing = new THREE.Mesh(dialOuterRingGeo, quoinStoneMat)
      outerRing.position.z = 0.012
      const tickRing = new THREE.Mesh(dialInnerRingGeo, clockTickMat)
      tickRing.position.z = 0.016

      // Crisp hour & minute hands
      const handH = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.015), clockTickMat)
      handH.position.set(0.03, 0.03, 0.02)
      handH.rotation.z = -0.6
      const handM = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.14, 0.015), clockTickMat)
      handM.position.set(0.055, -0.01, 0.02)
      handM.rotation.z = -1.75

      dialHolder.add(dial, outerRing, tickRing, handH, handM)
      clockTower.add(dialHolder)
    }

    // Heavy overhanging upper cornice
    const upperCornice = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.86), quoinStoneMat)
    upperCornice.position.y = 3.6

    // Two-tier crenellated battlement crown + arched bell-gable detail
    const crownTier1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.76), coralStoneMat)
    crownTier1.position.y = 3.74
    const crownTier2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.56), coralStoneMat)
    crownTier2.position.y = 3.92
    const crownTopCornice = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.64), quoinStoneMat)
    crownTopCornice.position.y = 4.02

    // Arched opening hint above the lower battlement (visible in photo)
    const archInset = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.6, 10), clockDialMat)
    archInset.rotation.x = Math.PI / 2
    archInset.position.set(0, 3.84, 0)

    // Bold crenellation merlons on both tiers
    const merlonGeo = new THREE.BoxGeometry(0.11, 0.1, 0.11)
    const lowerMerlons: Array<[number, number]> = [
      [-0.31, 0.31],
      [0, 0.31],
      [0.31, 0.31],
      [-0.31, -0.31],
      [0, -0.31],
      [0.31, -0.31],
      [-0.31, 0],
      [0.31, 0],
    ]
    for (const [mx, mz] of lowerMerlons) {
      const m1 = new THREE.Mesh(merlonGeo, quoinStoneMat)
      m1.position.set(mx, 3.87, mz)
      clockTower.add(m1)
    }
    const upperMerlonGeo = new THREE.BoxGeometry(0.085, 0.085, 0.085)
    const upperMerlons: Array<[number, number]> = [
      [-0.22, 0.22],
      [0, 0.22],
      [0.22, 0.22],
      [-0.22, -0.22],
      [0, -0.22],
      [0.22, -0.22],
      [-0.22, 0],
      [0.22, 0],
    ]
    for (const [mx, mz] of upperMerlons) {
      const m2 = new THREE.Mesh(upperMerlonGeo, quoinStoneMat)
      m2.position.set(mx, 4.08, mz)
      clockTower.add(m2)
    }

    clockTower.add(clockShaft, lowerCornice, clockChamber, upperCornice, crownTier1, crownTier2, crownTopCornice, archInset)

    // Dutch colonial terracotta pitched roof beside the clock tower
    const dutchBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 0.68), coralStoneMat)
    dutchBase.position.set(-0.95, 1.02, -0.1)
    const dutchRoof = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.36, 4), terracottaMat)
    dutchRoof.position.set(-0.95, 1.35, -0.1)
    dutchRoof.rotation.y = Math.PI / 4
    dutchRoof.scale.set(1.35, 1.0, 0.85)

    galleFortGroup.add(
      mainRampart,
      bastionWall,
      lhBase,
      lhShaft,
      lhGallery,
      lhLantern,
      lhDome,
      clockTower,
      dutchBase,
      dutchRoof,
    )
    horizonGroup.add(galleFortGroup)

    // 6. Sculpted Sri Lankan Central Highlands & Sri Pada (Adam's Peak) — continuous organic mountain ridges (zero pyramid cones)
    const highlandFarMat = new THREE.MeshStandardMaterial({
      color: '#0c071a',
      roughness: 0.95,
      metalness: 0.05,
      side: THREE.BackSide,
    })
    const highlandNearMat = new THREE.MeshStandardMaterial({
      color: '#070410',
      roughness: 0.95,
      metalness: 0.08,
      side: THREE.BackSide,
    })

    const buildMountainRing = (
      radius: number,
      baseHeight: number,
      segments: number,
      mat: THREE.MeshStandardMaterial,
      phaseOffset: number,
      sriPadaBoost: boolean,
    ) => {
      const geo = new THREE.CylinderGeometry(radius, radius + 2.4, baseHeight, segments, 6, true)
      const pos = geo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i)
        const vy = pos.getY(i)
        const vz = pos.getZ(i)
        const normalizedY = (vy + baseHeight * 0.5) / baseHeight // 0 at base, 1 at ridge crest
        if (normalizedY > 0.05) {
          const angle = Math.atan2(vz, vx)
          // Multi-octave natural mountain ridge profile
          const ridge =
            0.55 +
            0.35 * Math.sin(angle * 5.0 + phaseOffset) +
            0.22 * Math.cos(angle * 11.0 - phaseOffset * 1.3) +
            0.12 * Math.sin(angle * 23.0 + phaseOffset * 0.7)
          // Gentle Sri Pada massif rise around back-right (~angle -1.39 rad)
          const sriPadaDist = Math.abs(angle + 1.39)
          const sriPadaFactor = sriPadaBoost ? Math.exp(-(sriPadaDist * sriPadaDist) / 0.028) * 1.45 : 0
          const targetY = normalizedY * baseHeight * Math.max(0.28, ridge + sriPadaFactor)
          // Subtle rocky lateral slope variation
          const slopeJitter = (1 - normalizedY) * 0.65 * Math.sin(angle * 17.0 + phaseOffset)
          pos.setXYZ(i, vx + Math.cos(angle) * slopeJitter, targetY - baseHeight * 0.5, vz + Math.sin(angle) * slopeJitter)
        }
      }
      geo.computeVertexNormals()
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.y = baseY + baseHeight * 0.45
      return mesh
    }

    const segs = this.isMobile ? 72 : 128
    horizonGroup.add(buildMountainRing(21.5, 2.8, segs, highlandFarMat, 0.4, true))
    horizonGroup.add(buildMountainRing(17.8, 1.7, segs, highlandNearMat, 2.1, false))

    // Sri Pada summit shrine light perched on the sculpted massif peak
    const summitShrine = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), goldGlowMat)
    summitShrine.position.set(3.85, baseY + 4.35, -21.1)
    horizonGroup.add(summitShrine)

    this.scene.add(horizonGroup)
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

    if (this.devFreeCam) {
      this.updateDevFreeCam(dt)
    } else {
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
        // World XYZ axes at origin: Red = +X, Green = +Y, Blue = +Z
        const axes = new THREE.AxesHelper(14)
        axes.userData.ignoreDevRaycast = true
        // 1-unit grid at ground/water level (y = -1.7)
        const grid = new THREE.GridHelper(44, 44, '#c1ff12', '#3b2b5e')
        grid.position.y = -1.7
        grid.userData.ignoreDevRaycast = true
        // Click hit sphere marker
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
    const forward = new THREE.Vector3()
    this.camera.getWorldDirection(forward)
    const right = new THREE.Vector3().crossVectors(forward, this.camera.up).normalize()
    const move = new THREE.Vector3()
    if (this.devKeys.has('KeyW') || this.devKeys.has('ArrowUp')) move.add(forward)
    if (this.devKeys.has('KeyS') || this.devKeys.has('ArrowDown')) move.sub(forward)
    if (this.devKeys.has('KeyD') || this.devKeys.has('ArrowRight')) move.add(right)
    if (this.devKeys.has('KeyA') || this.devKeys.has('ArrowLeft')) move.sub(right)
    if (this.devKeys.has('KeyE')) move.y += 1
    if (this.devKeys.has('KeyQ')) move.y -= 1
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed)
      this.camera.position.add(move)
      this.devControls.target.add(move)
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
        return h.object instanceof THREE.Mesh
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
