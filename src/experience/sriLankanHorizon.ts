import * as THREE from 'three'
import landmarkVert from '../shaders/landmarkLit.vert.glsl?raw'
import landmarkFrag from '../shaders/landmarkLit.frag.glsl?raw'
import lotusTowerVert from '../shaders/lotusTowerLit.vert.glsl?raw'
import lotusPetalFrag from '../shaders/lotusPetal.frag.glsl?raw'
import lotusGradientFrag from '../shaders/lotusGradient.frag.glsl?raw'

export interface SriLankanHorizonResult {
  group: THREE.Group
  shaderMaterials: THREE.ShaderMaterial[]
  mountainMaterial: THREE.ShaderMaterial
}

function createLandmarkShaderMaterial(params: {
  color: string
  emissive?: string
  emissiveIntensity?: number
  specular?: number
  side?: THREE.Side
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: landmarkVert,
    fragmentShader: landmarkFrag,
    side: params.side ?? THREE.FrontSide,
    uniforms: {
      uColor: { value: new THREE.Color(params.color) },
      uEmissive: { value: new THREE.Color(params.emissive ?? '#000000') },
      uEmissiveIntensity: { value: params.emissiveIntensity ?? 0 },
      uSpecular: { value: params.specular ?? 0.08 },
      uHyperMode: { value: 0 },
      uFogColor: { value: new THREE.Color('#150826') },
      uFogDensity: { value: 0.04 },
    },
  })
}

function createLotusPetalMaterial(params: {
  baseColor: string
  ribColor: string
  ribHotColor?: string
  ribCount?: number
  ribIntensity?: number
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: lotusTowerVert,
    fragmentShader: lotusPetalFrag,
    side: THREE.DoubleSide,
    uniforms: {
      uBaseColor: { value: new THREE.Color(params.baseColor) },
      uRibColor: { value: new THREE.Color(params.ribColor) },
      uRibHotColor: { value: new THREE.Color(params.ribHotColor ?? '#ffe6fa') },
      uRibCount: { value: params.ribCount ?? 3.5 },
      uRibIntensity: { value: params.ribIntensity ?? 1.28 },
      uHyperMode: { value: 0 },
      uFogColor: { value: new THREE.Color('#150826') },
      uFogDensity: { value: 0.04 },
    },
  })
}

function createLotusGradientMaterial(params: {
  bottomColor: string
  topColor: string
  bottomEmissive: string
  topEmissive: string
  yMin: number
  yMax: number
  emissiveIntensity?: number
  specular?: number
  accentColor?: string
  accentY?: number
  accentSpread?: number
  accentStrength?: number
  side?: THREE.Side
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: lotusTowerVert,
    fragmentShader: lotusGradientFrag,
    side: params.side ?? THREE.FrontSide,
    uniforms: {
      uBottomColor: { value: new THREE.Color(params.bottomColor) },
      uTopColor: { value: new THREE.Color(params.topColor) },
      uBottomEmissive: { value: new THREE.Color(params.bottomEmissive) },
      uTopEmissive: { value: new THREE.Color(params.topEmissive) },
      uAccentColor: { value: new THREE.Color(params.accentColor ?? '#000000') },
      uAccentY: { value: params.accentY ?? 0 },
      uAccentSpread: { value: params.accentSpread ?? 0.2 },
      uAccentStrength: { value: params.accentStrength ?? 0 },
      uYMin: { value: params.yMin },
      uYMax: { value: params.yMax },
      uEmissiveIntensity: { value: params.emissiveIntensity ?? 0.6 },
      uSpecular: { value: params.specular ?? 0.14 },
      uHyperMode: { value: 0 },
      uFogColor: { value: new THREE.Color('#150826') },
      uFogDensity: { value: 0.04 },
    },
  })
}

/**
 * Builds the 6 iconic Sri Lankan horizon landmarks (from commit ad91549) using zero-PBR custom GLSL shaders:
 * 1. Lotus Tower (Nelum Kuluna)
 * 2. Colombo City Skyline (Twin WTC, Bank of Ceylon Tower, Altair Leaning Towers, One Galle Face)
 * 3. Ruwanwelisaya Chaitya / Stupa (Anuradhapura)
 * 4. Sigiriya Rock Fortress (Lion Rock)
 * 5. Galle Fort (Tapered Coral-Stone Clock Tower, Ramparts, Lighthouse & Dutch Roof)
 * 6. Central Highlands & Sri Pada (Adam's Peak) continuous organic mountain rings
 */
export function buildSriLankanHorizon(
  rand: () => number,
  lowTier: boolean,
): SriLankanHorizonResult {
  const horizonGroup = new THREE.Group()
  horizonGroup.name = 'SriLankanHorizon'
  const shaderMaterials: THREE.ShaderMaterial[] = []
  const baseY = -1.7

  const register = (mat: THREE.ShaderMaterial) => {
    shaderMaterials.push(mat)
    return mat
  }

  const mountainMat = register(
    createLandmarkShaderMaterial({ color: '#0f091d', specular: 0.05 }),
  )
  const goldGlowMat = new THREE.MeshBasicMaterial({ color: '#ffd166', fog: true })
  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: '#54e0ff', fog: true })

  // 1. Lotus Tower (Nelum Kuluna — illuminated night edition: teal-cyan shaft, emerald neck uplights,
  //    neon-pink LED-ribbed petals with glowing observation deck, indigo crown & golden-amber spire)
  const lotusGroup = new THREE.Group()
  lotusGroup.name = 'LotusTower'
  lotusGroup.position.set(6.4, baseY, -15.5)

  const lotusPodiumGlassMat = register(
    createLandmarkShaderMaterial({
      color: '#0e2836',
      emissive: '#0a2430',
      emissiveIntensity: 0.35,
      specular: 0.24,
    }),
  )
  const lotusPodiumRimMat = register(
    createLandmarkShaderMaterial({
      color: '#2d4756',
      emissive: '#13323e',
      emissiveIntensity: 0.25,
      specular: 0.16,
    }),
  )
  // Teal-turquoise illuminated concrete shaft with intense emerald-green uplight onto the calyx cup
  const lotusStemMat = register(
    createLotusGradientMaterial({
      bottomColor: '#24c4ad',
      topColor: '#127a78',
      bottomEmissive: '#1bb89e',
      topEmissive: '#0c7874',
      yMin: 0.55,
      yMax: 6.48,
      emissiveIntensity: 0.72,
      specular: 0.14,
      accentColor: '#10ff88',
      accentY: 5.92,
      accentSpread: 0.21,
      accentStrength: 1.38,
    }),
  )
  // Inner bud core: dark plum-magenta with glowing cool-white/ice-blue observation deck windows mid-bud
  const lotusBudCoreMat = register(
    createLotusGradientMaterial({
      bottomColor: '#250720',
      topColor: '#360c32',
      bottomEmissive: '#380930',
      topEmissive: '#4d1448',
      yMin: 6.05,
      yMax: 7.32,
      emissiveIntensity: 0.42,
      specular: 0.22,
      accentColor: '#e2f1ff',
      accentY: 6.76,
      accentSpread: 0.11,
      accentStrength: 1.55,
    }),
  )
  // 4 overlapping tiers of neon-pink LED-ribbed lotus petals
  const lotusPetalLowerMat = register(
    createLotusPetalMaterial({
      baseColor: '#22061e',
      ribColor: '#ff3ec8',
      ribHotColor: '#ffe0f7',
      ribCount: 3.5,
      ribIntensity: 1.32,
    }),
  )
  const lotusPetalMidMat = register(
    createLotusPetalMaterial({
      baseColor: '#2b0826',
      ribColor: '#ff4cd4',
      ribHotColor: '#ffebfb',
      ribCount: 3.5,
      ribIntensity: 1.42,
    }),
  )
  const lotusPetalUpperMat = register(
    createLotusPetalMaterial({
      baseColor: '#290825',
      ribColor: '#ff42cf',
      ribHotColor: '#ffe6fa',
      ribCount: 3.0,
      ribIntensity: 1.36,
    }),
  )
  const lotusPetalInnerMat = register(
    createLotusPetalMaterial({
      baseColor: '#240724',
      ribColor: '#f542d4',
      ribHotColor: '#ffdcf8',
      ribCount: 2.5,
      ribIntensity: 1.24,
    }),
  )
  // Crown collar & upper drum: cool cobalt-blue glow band transitioning to dark architectural slate-blue
  const crownBlueCollarMat = register(
    createLandmarkShaderMaterial({
      color: '#2b55b8',
      emissive: '#447bff',
      emissiveIntensity: 0.85,
      specular: 0.25,
    }),
  )
  const crownSlateMat = register(
    createLotusGradientMaterial({
      bottomColor: '#24344f',
      topColor: '#1d273b',
      bottomEmissive: '#1e355e',
      topEmissive: '#141c2c',
      yMin: -0.14,
      yMax: 0.14,
      emissiveIntensity: 0.48,
      specular: 0.18,
    }),
  )
  // Golden-amber illuminated stepped spire sections (incandescent gold at base/flange -> rich warm amber upward)
  const createSpireMastMat = (height: number, boost = 1.15) =>
    register(
      createLotusGradientMaterial({
        bottomColor: '#ffcf54',
        topColor: '#e87f17',
        bottomEmissive: '#ffbe33',
        topEmissive: '#d96910',
        yMin: -height * 0.5,
        yMax: height * 0.5,
        emissiveIntensity: boost,
        specular: 0.22,
        accentColor: '#fff0a8',
        accentY: -height * 0.44,
        accentSpread: Math.max(0.06, height * 0.22),
        accentStrength: 1.05,
      }),
    )

  const crownDarkWindowMat = new THREE.MeshBasicMaterial({ color: '#0d1522', fog: true })
  const emeraldUplightMat = new THREE.MeshBasicMaterial({ color: '#38ff9c', fog: true })
  const collarPinLightMat = new THREE.MeshBasicMaterial({ color: '#e6fff8', fog: true })
  const shaftMarkerRedMat = new THREE.MeshBasicMaterial({ color: '#ff5233', fog: true })
  const spireFlangeGoldMat = new THREE.MeshBasicMaterial({ color: '#fff0ad', fog: true })
  const roofAmberLightMat = new THREE.MeshBasicMaterial({ color: '#ffbe4d', fog: true })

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
  const podiumRoofRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.43, 0.035, 6, 24),
    lotusPodiumRimMat,
  )
  podiumRoofRim.rotation.x = Math.PI / 2
  podiumRoofRim.position.y = 0.73

  const stemProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.382, 0.55),
    new THREE.Vector2(0.325, 0.99),
    new THREE.Vector2(0.27, 1.94),
    new THREE.Vector2(0.228, 2.75),
    new THREE.Vector2(0.213, 3.2),
    new THREE.Vector2(0.213, 5.52),
    new THREE.Vector2(0.27, 5.53),
    new THREE.Vector2(0.27, 5.57),
    new THREE.Vector2(0.256, 5.58),
    new THREE.Vector2(0.256, 5.72),
    new THREE.Vector2(0.272, 5.73),
    new THREE.Vector2(0.272, 5.77),
    new THREE.Vector2(0.215, 5.79),
    new THREE.Vector2(0.215, 5.87),
    new THREE.Vector2(0.262, 6.02),
    new THREE.Vector2(0.348, 6.13),
    new THREE.Vector2(0.435, 6.26),
    new THREE.Vector2(0.495, 6.38),
    new THREE.Vector2(0.515, 6.48),
  ]
  const lotusShaft = new THREE.Mesh(new THREE.LatheGeometry(stemProfile, 24), lotusStemMat)

  const obsGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.258, 0.258, 0.14, 24),
    crownDarkWindowMat,
  )
  obsGlass.position.y = 5.65

  // Vivid emerald-green uplight emitter ring perched on top of the upper collar
  const emeraldUplightRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.232, 0.022, 6, 24),
    emeraldUplightMat,
  )
  emeraldUplightRing.rotation.x = Math.PI / 2
  emeraldUplightRing.position.y = 5.805

  // Batched InstancedMesh: crisp white/mint pinpoint ring lights around both gallery collars (2 rings x 16)
  const collarDotCount = 32
  const collarDotInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.018, 0.014, 0.018),
    collarPinLightMat,
    collarDotCount,
  )
  const lotusDummy = new THREE.Object3D()
  let dotIdx = 0
  for (const [ry, rr] of [
    [5.55, 0.276],
    [5.75, 0.278],
  ] as const) {
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2
      lotusDummy.position.set(Math.cos(a) * rr, ry, Math.sin(a) * rr)
      lotusDummy.rotation.set(0, -a, 0)
      lotusDummy.scale.set(1, 1, 1)
      lotusDummy.updateMatrix()
      collarDotInst.setMatrixAt(dotIdx++, lotusDummy.matrix)
    }
  }
  collarDotInst.instanceMatrix.needsUpdate = true

  // Batched InstancedMesh: warm red-orange shaft aviation marker lights (3 heights x 4 sides = 12)
  const shaftMarkerInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.024, 0.018, 0.024),
    shaftMarkerRedMat,
    12,
  )
  let markerIdx = 0
  for (const [my, mr] of [
    [1.65, 0.292],
    [3.15, 0.222],
    [4.75, 0.222],
  ] as const) {
    for (let side = 0; side < 4; side++) {
      const a = (side / 4) * Math.PI * 2 + Math.PI / 4
      lotusDummy.position.set(Math.cos(a) * mr, my, Math.sin(a) * mr)
      lotusDummy.rotation.set(0, -a, 0)
      lotusDummy.scale.set(1, 1, 1)
      lotusDummy.updateMatrix()
      shaftMarkerInst.setMatrixAt(markerIdx++, lotusDummy.matrix)
    }
  }
  shaftMarkerInst.instanceMatrix.needsUpdate = true

  const budCoreProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.28, 6.08),
    new THREE.Vector2(0.465, 6.42),
    new THREE.Vector2(0.502, 6.72),
    new THREE.Vector2(0.44, 7.0),
    new THREE.Vector2(0.32, 7.18),
    new THREE.Vector2(0.242, 7.28),
  ]
  const budCoreMesh = new THREE.Mesh(new THREE.LatheGeometry(budCoreProfile, 24), lotusBudCoreMat)

  const buildPolarPetalRing = (
    yStart: number,
    yEnd: number,
    rCtrl: [number, number, number, number],
    maxHalfAngle: number,
    ridgeCrease: number,
    angleOffset: number,
    mat: THREE.Material,
  ) => {
    const uSegs = lowTier ? 6 : 8
    const vSegs = lowTier ? 8 : 10
    const positions: number[] = []
    const uvs: number[] = []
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
        const widthFactor = Math.pow(Math.max(0, 1 - Math.pow(v, 1.65)), 0.72)

        for (let iu = 0; iu <= uSegs; iu++) {
          const uNorm = iu / uSegs
          const u = uNorm * 2 - 1
          const theta = centerTheta + u * maxHalfAngle * widthFactor
          const spine = ridgeCrease * (1 - Math.abs(u)) * Math.sin(v * Math.PI * 0.94)
          const edgeTuck = -0.012 * (u * u) * (1 - v * 0.5)
          const r = baseR + spine + edgeTuck
          positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r)
          uvs.push(uNorm, v)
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
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return new THREE.Mesh(geo, mat)
  }

  // Lower tier of neon-pink LED-ribbed petals rising cleanly off the emerald-teal calyx cup
  const petalRing1 = buildPolarPetalRing(
    6.22,
    6.86,
    [0.44, 0.54, 0.562, 0.515],
    0.42,
    0.024,
    0,
    lotusPetalLowerMat,
  )
  // Middle tier framing the glowing cool-white observation deck windows
  const petalRing2 = buildPolarPetalRing(
    6.44,
    7.12,
    [0.495, 0.562, 0.54, 0.445],
    0.45,
    0.028,
    Math.PI / 8,
    lotusPetalMidMat,
  )
  // Upper tier curving inward toward the cobalt-blue crown collar
  const petalRing3 = buildPolarPetalRing(
    6.68,
    7.32,
    [0.505, 0.515, 0.42, 0.282],
    0.42,
    0.026,
    0,
    lotusPetalUpperMat,
  )
  // Innermost crown petals hugging the base of the upper drum
  const petalRing4 = buildPolarPetalRing(
    6.88,
    7.36,
    [0.42, 0.395, 0.33, 0.254],
    0.36,
    0.02,
    Math.PI / 8,
    lotusPetalInnerMat,
  )

  const crownWindowBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.246, 0.252, 0.1, 20),
    crownBlueCollarMat,
  )
  crownWindowBand.position.y = 7.3
  const crownMainDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.248, 0.248, 0.13, 20),
    crownSlateMat,
  )
  crownMainDrum.position.y = 7.41
  const crownPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.178, 0.178, 0.27, 20),
    crownSlateMat,
  )
  crownPedestal.position.y = 7.61

  // Tiny warm amber-gold rooftop accent lights perched around the base of the spire
  const roofAmberInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.018, 0.028, 0.018),
    roofAmberLightMat,
    8,
  )
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2
    lotusDummy.position.set(Math.cos(a) * 0.165, 7.755, Math.sin(a) * 0.165)
    lotusDummy.rotation.set(0, -a, 0)
    lotusDummy.scale.set(1, 1, 1)
    lotusDummy.updateMatrix()
    roofAmberInst.setMatrixAt(k, lotusDummy.matrix)
  }
  roofAmberInst.instanceMatrix.needsUpdate = true

  // Golden-amber illuminated stepped spire & glowing incandescent flanges
  const mast1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.066, 0.072, 0.48, 12),
    createSpireMastMat(0.48, 1.18),
  )
  mast1.position.y = 7.98
  const flange1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.104, 0.098, 0.032, 14),
    spireFlangeGoldMat,
  )
  flange1.position.y = 8.22
  const mast2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.052, 0.55, 10),
    createSpireMastMat(0.55, 1.12),
  )
  mast2.position.y = 8.5
  const flange2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.076, 0.072, 0.028, 12),
    spireFlangeGoldMat,
  )
  flange2.position.y = 8.78
  const mast3 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.034, 0.34, 10),
    createSpireMastMat(0.34, 1.15),
  )
  mast3.position.y = 8.95
  const flange3 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.044, 0.024, 10),
    spireFlangeGoldMat,
  )
  flange3.position.y = 9.12
  const mast4 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.02, 0.15, 8),
    createSpireMastMat(0.15, 1.25),
  )
  mast4.position.y = 9.195
  const lotusFinial = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.065, 8), spireFlangeGoldMat)
  lotusFinial.position.y = 9.29

  lotusGroup.add(
    podiumBowl,
    podiumRoofRim,
    lotusShaft,
    obsGlass,
    emeraldUplightRing,
    collarDotInst,
    shaftMarkerInst,
    budCoreMesh,
    petalRing1,
    petalRing2,
    petalRing3,
    petalRing4,
    crownWindowBand,
    crownMainDrum,
    crownPedestal,
    roofAmberInst,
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
  colomboGroup.name = 'ColomboSkyline'
  colomboGroup.position.set(9.1, baseY, -14.8)
  colomboGroup.rotation.y = -0.22

  const cityGlassMat = register(
    createLandmarkShaderMaterial({
      color: '#16112b',
      emissive: '#14102b',
      emissiveIntensity: 0.28,
      specular: 0.32,
    }),
  )
  const windowStripMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', fog: true })

  const wtcPodium = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.78, 1.05), cityGlassMat)
  wtcPodium.position.y = 0.39
  const skyBridge = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.52), cityGlassMat)
  skyBridge.position.set(0, 1.25, 0)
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

  // 3. Ruwanwelisaya Chaitya / Stupa (Anuradhapura)
  const stupaGroup = new THREE.Group()
  stupaGroup.name = 'RuwanwelisayaChaitya'
  stupaGroup.position.set(-6.3, baseY, -15.4)

  const stupaWhiteMat = register(
    createLandmarkShaderMaterial({
      color: '#9b96b0',
      emissive: '#362f4f',
      emissiveIntensity: 0.32,
      specular: 0.12,
    }),
  )
  const stupaGoldMat = register(
    createLandmarkShaderMaterial({
      color: '#c99738',
      emissive: '#8a6016',
      emissiveIntensity: 0.38,
      specular: 0.35,
    }),
  )

  const salapatala = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.48, 4.2), stupaWhiteMat)
  salapatala.position.y = 0.24
  const ethPawuraFront = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.18, 0.14), stupaWhiteMat)
  ethPawuraFront.position.set(0, 0.54, 2.04)
  const vahalkada = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 0.36), stupaWhiteMat)
  vahalkada.position.set(0, 0.78, 1.88)
  const pesawalalu1 = new THREE.Mesh(new THREE.CylinderGeometry(1.94, 2.04, 0.24, 24), stupaWhiteMat)
  pesawalalu1.position.y = 0.6
  const pesawalalu2 = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.9, 0.24, 24), stupaWhiteMat)
  pesawalalu2.position.y = 0.84
  const pesawalalu3 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.78, 0.24, 24), stupaWhiteMat)
  pesawalalu3.position.y = 1.08
  const bubbulakara = new THREE.Mesh(
    new THREE.SphereGeometry(1.68, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    stupaWhiteMat,
  )
  bubbulakara.position.y = 1.2
  const hataraesKotuwa = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.68), stupaWhiteMat)
  hataraesKotuwa.position.y = 3.02
  const sunEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), stupaGoldMat)
  sunEmblem.rotation.x = Math.PI / 2
  sunEmblem.position.set(0, 3.04, 0.35)
  const devataKotuwa = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.34, 16), stupaWhiteMat)
  devataKotuwa.position.y = 3.38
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

  // 4. Sigiriya Rock Fortress (Lion Rock)
  const sigiriyaGroup = new THREE.Group()
  sigiriyaGroup.name = 'SigiriyaRockFortress'
  sigiriyaGroup.position.set(-8.9, baseY, -14.8)
  const jungleBase = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 3.5, 1.15, 10), mountainMat)
  jungleBase.position.y = 0.58
  const rockMass = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.88, 3.05, 10, 3), mountainMat)
  const rockPos = rockMass.geometry.attributes.position
  for (let i = 0; i < rockPos.count; i++) {
    const vx = rockPos.getX(i)
    const vy = rockPos.getY(i)
    const vz = rockPos.getZ(i)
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

  // 5. Galle Fort (Night-Illuminated Tapered Coral-Stone Clock Tower, Ramparts, Lighthouse & Dutch Roof)
  const galleFortGroup = new THREE.Group()
  galleFortGroup.name = 'GalleFort'
  galleFortGroup.position.set(-3.55, baseY, -13.6)
  galleFortGroup.rotation.y = 0.34

  const coralStoneMat = register(
    createLandmarkShaderMaterial({
      color: '#6b5134',
      emissive: '#382510',
      emissiveIntensity: 0.42,
      specular: 0.08,
    }),
  )
  const quoinStoneMat = register(
    createLandmarkShaderMaterial({
      color: '#82633d',
      emissive: '#422c14',
      emissiveIntensity: 0.38,
      specular: 0.1,
    }),
  )
  const terracottaMat = register(
    createLandmarkShaderMaterial({ color: '#6b3222', emissive: '#241008', emissiveIntensity: 0.2, specular: 0.06 }),
  )
  // Warm golden-amber uplighted coral-stone shaft (brighter gold near base, warm amber upward)
  const clockShaftMat = register(
    createLotusGradientMaterial({
      bottomColor: '#d9a044',
      topColor: '#9c6e2c',
      bottomEmissive: '#cf8e2e',
      topEmissive: '#87571c',
      yMin: -1.425,
      yMax: 1.425,
      emissiveIntensity: 0.76,
      specular: 0.12,
      accentColor: '#ffd170',
      accentY: -0.95,
      accentSpread: 0.85,
      accentStrength: 0.42,
    }),
  )
  // Dressed golden-sandstone corner quoins catching warmer floodlight along the 4 edges
  const clockQuoinMat = register(
    createLotusGradientMaterial({
      bottomColor: '#ecc063',
      topColor: '#c99640',
      bottomEmissive: '#e0a43b',
      topEmissive: '#b57b26',
      yMin: -1.41,
      yMax: 1.41,
      emissiveIntensity: 0.82,
      specular: 0.16,
    }),
  )
  // Overhanging stepped cornices & octagonal clock frame lit in crisp warm gold
  const clockCorniceMat = register(
    createLandmarkShaderMaterial({
      color: '#e8bc60',
      emissive: '#d69734',
      emissiveIntensity: 0.86,
      specular: 0.16,
    }),
  )
  // Clock chamber: deep shadow lip right above lower cornice, transitioning upward into warm golden stone
  const clockChamberMat = register(
    createLotusGradientMaterial({
      bottomColor: '#2c1e10',
      topColor: '#c9933e',
      bottomEmissive: '#180f07',
      topEmissive: '#b57b26',
      yMin: -0.31,
      yMax: 0.31,
      emissiveIntensity: 0.72,
      specular: 0.12,
    }),
  )
  // Silhouetted dark-bronze lower parapet merlons framing the glowing upper belfry
  const clockParapetDarkMat = register(
    createLandmarkShaderMaterial({
      color: '#3a2714',
      emissive: '#22160a',
      emissiveIntensity: 0.25,
      specular: 0.08,
    }),
  )
  // Blazingly uplighted golden-white upper belfry turret behind the dark crenellations
  const clockBelfryMat = register(
    createLotusGradientMaterial({
      bottomColor: '#fff2be',
      topColor: '#f2bf52',
      bottomEmissive: '#ffe999',
      topEmissive: '#e09b2b',
      yMin: -0.14,
      yMax: 0.14,
      emissiveIntensity: 1.18,
      specular: 0.2,
      accentColor: '#fff7d4',
      accentY: -0.1,
      accentSpread: 0.11,
      accentStrength: 0.92,
    }),
  )
  const clockDialMat = new THREE.MeshBasicMaterial({ color: '#0b0a0e', fog: true })
  const clockTickMat = new THREE.MeshBasicMaterial({ color: '#fff5da', fog: true })
  const clockBelfryGlowMat = new THREE.MeshBasicMaterial({ color: '#fff2b8', fog: true })

  const mainRampart = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.88, 1.25), coralStoneMat)
  mainRampart.position.set(-0.6, 0.44, 0)
  const bastionWall = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.94, 0.92, 6), coralStoneMat)
  bastionWall.position.set(-2.2, 0.46, 0.25)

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

  const clockTower = new THREE.Group()
  clockTower.position.set(0.32, 0.88, 0.12)
  const clockShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.68, 2.85, 4), clockShaftMat)
  clockShaft.position.y = 1.425
  clockShaft.rotation.y = Math.PI / 4

  // Batch corner quoins and crenellation merlons via InstancedMesh to minimize draw calls!
  const quoinGeo = new THREE.BoxGeometry(0.085, 2.82, 0.085)
  const quoinInst = new THREE.InstancedMesh(quoinGeo, clockQuoinMat, 4)
  const dummy = new THREE.Object3D()
  const quoinOffsets: Array<[number, number]> = [
    [-0.35, -0.35],
    [0.35, -0.35],
    [-0.35, 0.35],
    [0.35, 0.35],
  ]
  quoinOffsets.forEach(([qx, qz], idx) => {
    dummy.position.set(qx * 0.88, 1.41, qz * 0.88)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    quoinInst.setMatrixAt(idx, dummy.matrix)
  })
  quoinInst.instanceMatrix.needsUpdate = true
  clockTower.add(quoinInst)

  const lowerCornice = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.085, 0.78), clockCorniceMat)
  lowerCornice.position.y = 2.89
  const clockChamber = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.68), clockChamberMat)
  clockChamber.position.y = 3.24

  // Octagonal dressed-stone clock surround framing a deep matte-black dial with illuminated cream hands & numerals
  const dialGeo = new THREE.CylinderGeometry(0.215, 0.215, 0.03, 24)
  const dialOctagonRingGeo = new THREE.TorusGeometry(0.228, 0.03, 6, 8)
  const dialInnerRingGeo = new THREE.TorusGeometry(0.168, 0.015, 6, 24)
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
    const outerRing = new THREE.Mesh(dialOctagonRingGeo, clockCorniceMat)
    outerRing.position.z = 0.012
    outerRing.rotation.z = Math.PI / 8
    const tickRing = new THREE.Mesh(dialInnerRingGeo, clockTickMat)
    tickRing.position.z = 0.017
    const handH = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.015), clockTickMat)
    handH.position.set(-0.018, 0.038, 0.022)
    handH.rotation.z = 0.42
    const handM = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.145, 0.015), clockTickMat)
    handM.position.set(0.022, -0.052, 0.022)
    handM.rotation.z = 0.36
    dialHolder.add(dial, outerRing, tickRing, handH, handM)
    clockTower.add(dialHolder)
  }

  const upperCornice = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.1, 0.88), clockCorniceMat)
  upperCornice.position.y = 3.6
  const crownTier1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.76), clockParapetDarkMat)
  crownTier1.position.y = 3.74
  // Warm incandescent floodlight collar tucked behind the dark lower parapet, uplighting the belfry
  const belfryUplightBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.032, 0.6),
    clockBelfryGlowMat,
  )
  belfryUplightBar.position.y = 3.835
  const crownTier2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.56), clockBelfryMat)
  crownTier2.position.y = 3.94
  const crownTopCornice = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.065, 0.66), clockBelfryMat)
  crownTopCornice.position.y = 4.06
  const archInset = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.59, 12), clockDialMat)
  archInset.rotation.x = Math.PI / 2
  archInset.position.set(0, 3.88, 0)
  const archRimFront = new THREE.Mesh(
    new THREE.TorusGeometry(0.102, 0.014, 6, 14, Math.PI),
    clockBelfryGlowMat,
  )
  archRimFront.position.set(0, 3.88, 0.285)

  // Silhouetted dark lower parapet merlons (8) + warmly lit upper turret merlons (8)
  const lowerMerlonCoords: Array<[number, number, number]> = [
    [-0.31, 3.87, 0.31],
    [0, 3.87, 0.31],
    [0.31, 3.87, 0.31],
    [-0.31, 3.87, -0.31],
    [0, 3.87, -0.31],
    [0.31, 3.87, -0.31],
    [-0.31, 3.87, 0],
    [0.31, 3.87, 0],
  ]
  const upperMerlonCoords: Array<[number, number, number]> = [
    [-0.22, 4.12, 0.22],
    [0, 4.12, 0.22],
    [0.22, 4.12, 0.22],
    [-0.22, 4.12, -0.22],
    [0, 4.12, -0.22],
    [0.22, 4.12, -0.22],
    [-0.22, 4.12, 0],
    [0.22, 4.12, 0],
  ]
  const lowerMerlonInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.11, 0.1, 0.11),
    clockParapetDarkMat,
    lowerMerlonCoords.length,
  )
  lowerMerlonCoords.forEach(([mx, my, mz], idx) => {
    dummy.position.set(mx, my, mz)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    lowerMerlonInst.setMatrixAt(idx, dummy.matrix)
  })
  lowerMerlonInst.instanceMatrix.needsUpdate = true

  const upperMerlonInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.086, 0.08, 0.086),
    clockBelfryMat,
    upperMerlonCoords.length,
  )
  upperMerlonCoords.forEach(([mx, my, mz], idx) => {
    dummy.position.set(mx, my, mz)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    upperMerlonInst.setMatrixAt(idx, dummy.matrix)
  })
  upperMerlonInst.instanceMatrix.needsUpdate = true

  clockTower.add(
    clockShaft,
    lowerCornice,
    clockChamber,
    upperCornice,
    crownTier1,
    belfryUplightBar,
    crownTier2,
    crownTopCornice,
    archInset,
    archRimFront,
    lowerMerlonInst,
    upperMerlonInst,
  )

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

  // 6. Sculpted Sri Lankan Central Highlands & Sri Pada (Adam's Peak)
  const highlandFarMat = register(
    createLandmarkShaderMaterial({
      color: '#110a24',
      specular: 0.03,
      side: THREE.BackSide,
    }),
  )
  const highlandNearMat = register(
    createLandmarkShaderMaterial({
      color: '#090516',
      specular: 0.03,
      side: THREE.BackSide,
    }),
  )

  const buildMountainRing = (
    radius: number,
    baseHeight: number,
    segments: number,
    mat: THREE.ShaderMaterial,
    phaseOffset: number,
    sriPadaBoost: boolean,
  ) => {
    const geo = new THREE.CylinderGeometry(radius, radius + 2.4, baseHeight, segments, 6, true)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i)
      const vy = pos.getY(i)
      const vz = pos.getZ(i)
      const normalizedY = (vy + baseHeight * 0.5) / baseHeight
      if (normalizedY > 0.05) {
        const angle = Math.atan2(vz, vx)
        const ridge =
          0.55 +
          0.35 * Math.sin(angle * 5.0 + phaseOffset) +
          0.22 * Math.cos(angle * 11.0 - phaseOffset * 1.3) +
          0.12 * Math.sin(angle * 23.0 + phaseOffset * 0.7)
        const sriPadaDist = Math.abs(angle + 1.39)
        const sriPadaFactor = sriPadaBoost
          ? Math.exp(-(sriPadaDist * sriPadaDist) / 0.028) * 1.45
          : 0
        const targetY = normalizedY * baseHeight * Math.max(0.28, ridge + sriPadaFactor)
        const slopeJitter = (1 - normalizedY) * 0.65 * Math.sin(angle * 17.0 + phaseOffset)
        pos.setXYZ(
          i,
          vx + Math.cos(angle) * slopeJitter,
          targetY - baseHeight * 0.5,
          vz + Math.sin(angle) * slopeJitter,
        )
      }
    }
    geo.computeVertexNormals()
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.y = baseY + baseHeight * 0.45
    return mesh
  }

  const segs = lowTier ? 64 : 112
  horizonGroup.add(buildMountainRing(21.5, 2.8, segs, highlandFarMat, 0.4, true))
  horizonGroup.add(buildMountainRing(17.8, 1.7, segs, highlandNearMat, 2.1, false))

  const summitShrine = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), goldGlowMat)
  summitShrine.name = 'SriPadaSummitShrine'
  summitShrine.position.set(3.85, baseY + 4.35, -21.1)
  horizonGroup.add(summitShrine)

  return { group: horizonGroup, shaderMaterials, mountainMaterial: mountainMat }
}
