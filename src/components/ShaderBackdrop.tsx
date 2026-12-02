import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'

const VERT = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

const FRAG = /* glsl */ `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Slow organic drift with subtle cursor warp
  vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
  float mDist = length(p - m);
  float cursorGlow = exp(-mDist * 2.8) * 0.065;

  float t = uTime * 0.07;
  float n1 = fbm(p * 2.1 + vec2(t, -t * 0.6));
  float n2 = fbm(p * 3.4 - vec2(t * 0.8, t * 0.4) + n1 * 0.65);

  // Pure monochrome shadow base (#050505) -> mid-tone charcoal (#141414)
  float tone = smoothstep(0.28, 0.92, n2) + cursorGlow;
  vec3 shadowBase = vec3(0.02, 0.02, 0.02);
  vec3 shadowMid  = vec3(0.08, 0.08, 0.08);
  vec3 col = mix(shadowBase, shadowMid, clamp(tone, 0.0, 1.0));

  // Fine print-like animated film grain
  float grain = (hash(gl_FragCoord.xy + fract(uTime * 1.7) * 256.0) - 0.5) * 0.05;
  col = clamp(col + grain, 0.0, 0.22);

  gl_FragColor = vec4(col, 1.0);
}
`

export default function ShaderBackdrop() {
  const mountRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: false,
        powerPreference: 'low-power',
      })
    } catch {
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(window.innerWidth, window.innerHeight)
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.Camera()

    const uniforms = {
      uTime: { value: 0 },
      uResolution: {
        value: new THREE.Vector2(window.innerWidth * dpr, window.innerHeight * dpr),
      },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    }

    const geo = new THREE.PlaneGeometry(2, 2)
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      depthWrite: false,
      depthTest: false,
    })

    const quad = new THREE.Mesh(geo, mat)
    scene.add(quad)

    const targetMouse = new THREE.Vector2(0.5, 0.5)

    const onMove = (e: MouseEvent) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1)
      targetMouse.y = 1 - e.clientY / Math.max(window.innerHeight, 1)
    }

    const onResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5)
      renderer.setPixelRatio(nextDpr)
      renderer.setSize(window.innerWidth, window.innerHeight)
      uniforms.uResolution.value.set(
        window.innerWidth * nextDpr,
        window.innerHeight * nextDpr,
      )
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    let raf = 0
    const startTime = performance.now()

    const renderFrame = () => {
      raf = requestAnimationFrame(renderFrame)
      uniforms.uTime.value = (performance.now() - startTime) / 1000
      uniforms.uMouse.value.lerp(targetMouse, 0.06)
      renderer.render(scene, camera)
    }

    if (reduced) {
      uniforms.uTime.value = 1.2
      renderer.render(scene, camera)
    } else {
      renderFrame()
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('resize', onResize)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [reduced])

  return <div ref={mountRef} className="cf-shader-bg" aria-hidden="true" />
}
