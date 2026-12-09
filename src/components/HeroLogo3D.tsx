import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

type HeroLogoModelProps = {
  active: boolean
  reducedMotion: boolean
}

function HeroLogoModel({ active, reducedMotion }: HeroLogoModelProps) {
  const { scene } = useGLTF('/models/ceylonforce_logo_3d.glb')
  const modelRef = useRef<THREE.Group>(null)
  const pointer = useRef(new THREE.Vector2())
  const { gl } = useThree()

  const model = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.castShadow = false
      object.receiveShadow = false
      object.material = new THREE.MeshPhysicalMaterial({
        color: '#c5c6cb',
        metalness: 0.86,
        roughness: 0.24,
        clearcoat: 0.72,
        clearcoatRoughness: 0.2,
        vertexColors: object.geometry.hasAttribute('color'),
      })
    })

    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const scale = 8.8 / Math.max(size.x, 0.001)

    clone.position.sub(center).multiplyScalar(scale)
    clone.scale.setScalar(scale)

    return clone
  }, [scene])

  useEffect(() => {
    return () => {
      model.traverse((object) => {
        if (object instanceof THREE.Mesh) object.material.dispose()
      })
    }
  }, [model])

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      const bounds = gl.domElement.getBoundingClientRect()
      const inside =
        bounds.width > 0 &&
        bounds.height > 0 &&
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom

      pointer.current.set(
        inside ? ((event.clientX - bounds.left) / bounds.width) * 2 - 1 : 0,
        inside ? 1 - ((event.clientY - bounds.top) / bounds.height) * 2 : 0,
      )
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [gl])

  useFrame((state, delta) => {
    const modelObject = modelRef.current
    if (!modelObject) return

    const smoothing = 1 - Math.exp(-delta * 6)
    const targetScale = active ? 1 : 0.82
    modelObject.scale.setScalar(
      THREE.MathUtils.lerp(modelObject.scale.x, targetScale, smoothing),
    )

    if (reducedMotion) {
      modelObject.rotation.set(0, 0, 0)
      return
    }

    const targetX = -pointer.current.y * 0.24
    const targetY = pointer.current.x * 0.45 + Math.sin(state.clock.elapsedTime * 0.35) * 0.025
    modelObject.rotation.x = THREE.MathUtils.lerp(modelObject.rotation.x, targetX, smoothing)
    modelObject.rotation.y = THREE.MathUtils.lerp(modelObject.rotation.y, targetY, smoothing)
    modelObject.position.x = THREE.MathUtils.lerp(
      modelObject.position.x,
      pointer.current.x * 0.07,
      smoothing,
    )
    modelObject.position.y = THREE.MathUtils.lerp(
      modelObject.position.y,
      pointer.current.y * 0.035,
      smoothing,
    )
  })

  return (
    <group ref={modelRef} rotation={[0, 0, 0]} scale={0.82}>
      <primitive object={model} />
    </group>
  )
}

type HeroLogo3DProps = {
  active: boolean
  reducedMotion: boolean
}

export default function HeroLogo3D({ active, reducedMotion }: HeroLogo3DProps) {
  return (
    <Canvas
      className="ed-hero__logo-canvas"
      dpr={[1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2)]}
      camera={{ position: [0, 0, 7.3], fov: 38, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[-3, 4, 5]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[4, 1, 3]} intensity={1.15} color="#d4d4dc" />
      <pointLight position={[0, -3, 4]} intensity={0.7} color="#f0f0f2" />
      <HeroLogoModel active={active} reducedMotion={reducedMotion} />
    </Canvas>
  )
}

useGLTF.preload('/models/ceylonforce_logo_3d.glb')
