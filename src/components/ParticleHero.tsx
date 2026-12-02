import { useEffect, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { HERO_CONFIG } from '../hero/heroConfig'
import {
  sampleParticleText,
  stepParticlePhysics,
  type ParticleTextBuffers,
} from '../hero/particleTextEngine'
import bgVert from '../shaders/backgroundPlane.vert.glsl?raw'
import bgFrag from '../shaders/backgroundPlane.frag.glsl?raw'
import ptVert from '../shaders/particleText.vert.glsl?raw'
import ptFrag from '../shaders/particleText.frag.glsl?raw'

gsap.registerPlugin(ScrollTrigger)

function buildParticleGeometry(buffers: ParticleTextBuffers): {
  geo: THREE.BufferGeometry
  posAttr: THREE.BufferAttribute
  dispAttr: THREE.BufferAttribute
} {
  const geo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(buffers.positions, 3)
  posAttr.setUsage(THREE.DynamicDrawUsage)

  const dispAttr = new THREE.BufferAttribute(buffers.displacements, 1)
  dispAttr.setUsage(THREE.DynamicDrawUsage)

  geo.setAttribute('position', posAttr)
  geo.setAttribute('aDisplacement', dispAttr)
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(buffers.alphas, 1))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(buffers.seeds, 1))
  geo.computeBoundingSphere()

  return { geo, posAttr, dispAttr }
}

export default function ParticleHero() {
  const outerRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const uiRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const scrollFadeRef = useRef(1)

  /* ── GSAP ScrollTrigger fade-out into MaskScrollScene ─── */
  useLayoutEffect(() => {
    const outer = outerRef.current
    if (!outer) return

    const st = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8,
      onUpdate: (self) => {
        const p = self.progress
        const exitT = Math.max(0, Math.min(1, (p - 0.72) / 0.22))
        const smoothExit = exitT * exitT * (3 - 2 * exitT)
        scrollFadeRef.current = 1 - smoothExit

        const ui = uiRef.current
        if (ui) {
          ui.style.opacity = (1 - smoothExit).toFixed(3)
          ui.style.transform = `translate3d(0, ${(-24 * smoothExit).toFixed(2)}px, 0)`
          ui.style.visibility = smoothExit >= 0.98 ? 'hidden' : 'visible'
        }
      },
    })

    return () => st.kill()
  }, [])

  /* ── WebGL2 Engine: Layer 1 (BackgroundPlane) + Layer 2 (ParticleText) ── */
  useEffect(() => {
    const canvas = canvasRef.current
    const sticky = stickyRef.current
    if (!canvas || !sticky) return

    const gl2 = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    })

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl2 ?? undefined,
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = Math.max(sticky.clientWidth, 320)
    let height = Math.max(sticky.clientHeight, 320)
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    /* ── Layer 1: Background Fluid & Halftone Shader ─────── */
    const bgUniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHalftoneScale: { value: HERO_CONFIG.HALFTONE_SCALE * dpr },
      uNoiseSpeed: { value: HERO_CONFIG.NOISE_SPEED },
      uColorShadowBase: { value: new THREE.Color(HERO_CONFIG.COLORS.shadowBase) },
      uColorShadowMid: { value: new THREE.Color(HERO_CONFIG.COLORS.shadowMid) },
      uColorBeamLow: { value: new THREE.Color(HERO_CONFIG.COLORS.beamLow) },
      uColorBeamHigh: { value: new THREE.Color(HERO_CONFIG.COLORS.beamHigh) },
    }

    const bgGeo = new THREE.PlaneGeometry(2, 2)
    const bgMat = new THREE.ShaderMaterial({
      glslVersion: gl2 ? THREE.GLSL3 : THREE.GLSL1,
      vertexShader: bgVert,
      fragmentShader: bgFrag,
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
    })

    const bgMesh = new THREE.Mesh(bgGeo, bgMat)
    bgMesh.renderOrder = 0
    scene.add(bgMesh)

    /* ── Layer 2: Interactive Particle Typography ────────── */
    let buffers = sampleParticleText(width, height, HERO_CONFIG)
    let ptBundle = buildParticleGeometry(buffers)

    const ptUniforms = {
      uResolution: { value: new THREE.Vector2(width, height) },
      uDPR: { value: dpr },
      uBasePointSize: { value: HERO_CONFIG.BASE_POINT_SIZE },
      uReveal: { value: reduced ? 1 : 0 },
      uFade: { value: 1 },
      uInkColor: { value: new THREE.Color(HERO_CONFIG.COLORS.particleInk) },
    }

    const ptMat = new THREE.ShaderMaterial({
      glslVersion: gl2 ? THREE.GLSL3 : THREE.GLSL1,
      vertexShader: ptVert,
      fragmentShader: ptFrag,
      uniforms: ptUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    })

    const points = new THREE.Points(ptBundle.geo, ptMat)
    points.renderOrder = 1
    points.frustumCulled = false
    scene.add(points)

    const revealTween = reduced
      ? null
      : gsap.to(ptUniforms.uReveal, {
          value: 1,
          duration: 1.25,
          ease: 'power3.out',
          delay: 0.1,
        })

    const rebuildParticles = (nextW: number, nextH: number) => {
      const nextBuffers = sampleParticleText(nextW, nextH, HERO_CONFIG)
      const nextBundle = buildParticleGeometry(nextBuffers)
      const oldGeo = ptBundle.geo
      points.geometry = nextBundle.geo
      oldGeo.dispose()
      buffers = nextBuffers
      ptBundle = nextBundle
    }

    let disposed = false
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return
        rebuildParticles(width, height)
      })
    }

    /* ── Cursor State (CSS px for physics, UV for bg) ────── */
    let targetMouseX = width * 0.5
    let targetMouseY = height * 0.5
    let smoothMouseX = width * 0.5
    let smoothMouseY = height * 0.5
    let prevSmoothX = smoothMouseX
    let prevSmoothY = smoothMouseY
    let mouseActive = false

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      targetMouseX = clientX - rect.left
      targetMouseY = clientY - rect.top
      mouseActive =
        targetMouseX >= -HERO_CONFIG.MOUSE_RADIUS &&
        targetMouseX <= rect.width + HERO_CONFIG.MOUSE_RADIUS &&
        targetMouseY >= -HERO_CONFIG.MOUSE_RADIUS &&
        targetMouseY <= rect.height + HERO_CONFIG.MOUSE_RADIUS
    }

    const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY)
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY)
    }
    const onMouseLeave = () => {
      mouseActive = false
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave)

    /* ── Debounced Responsive Resize (150ms) ─────────────── */
    let resizeTimer = 0
    const handleResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (disposed || !sticky) return
        const nextDpr = Math.min(window.devicePixelRatio || 1, 2)
        width = Math.max(sticky.clientWidth, 320)
        height = Math.max(sticky.clientHeight, 320)

        renderer.setPixelRatio(nextDpr)
        renderer.setSize(width, height, false)

        bgUniforms.uResolution.value.set(width * nextDpr, height * nextDpr)
        bgUniforms.uHalftoneScale.value = HERO_CONFIG.HALFTONE_SCALE * nextDpr
        ptUniforms.uResolution.value.set(width, height)
        ptUniforms.uDPR.value = nextDpr

        rebuildParticles(width, height)
      }, 150)
    }

    window.addEventListener('resize', handleResize, { passive: true })

    /* ── 60fps Render & Physics Loop ─────────────────────── */
    let raf = 0
    let lastTime = performance.now()
    const startTime = lastTime

    const renderLoop = (now: number) => {
      raf = requestAnimationFrame(renderLoop)
      const dt = Math.min((now - lastTime) / 1000, 0.033)
      lastTime = now

      prevSmoothX = smoothMouseX
      prevSmoothY = smoothMouseY
      smoothMouseX += (targetMouseX - smoothMouseX) * 0.15
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.15

      const mouseVx = smoothMouseX - prevSmoothX
      const mouseVy = smoothMouseY - prevSmoothY

      bgUniforms.uTime.value = (now - startTime) / 1000
      bgUniforms.uMouse.value.set(
        smoothMouseX / Math.max(width, 1),
        1 - smoothMouseY / Math.max(height, 1),
      )

      ptUniforms.uFade.value = scrollFadeRef.current

      stepParticlePhysics(
        buffers,
        smoothMouseX,
        smoothMouseY,
        mouseVx,
        mouseVy,
        mouseActive,
        dt,
        HERO_CONFIG,
      )

      ptBundle.posAttr.needsUpdate = true
      ptBundle.dispAttr.needsUpdate = true

      renderer.render(scene, camera)
    }

    if (reduced) {
      bgUniforms.uTime.value = 1.4
      renderer.render(scene, camera)
    } else {
      raf = requestAnimationFrame(renderLoop)
    }

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      revealTween?.kill()
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('resize', handleResize)
      bgGeo.dispose()
      bgMat.dispose()
      ptBundle.geo.dispose()
      ptMat.dispose()
      renderer.dispose()
    }
  }, [reduced])

  return (
    <section
      ref={outerRef}
      id="top"
      className="ph-outer"
      aria-label="CeylonForce hero"
    >
      <div ref={stickyRef} className="ph-sticky">
        <canvas ref={canvasRef} className="ph-canvas" aria-hidden="true" />

        <h1 className="ph-sr-only">{HERO_CONFIG.TEXT}</h1>

        <div ref={uiRef} className="ph-ui">
          {/* Top Bar */}
          <header className="ph-hud-top">
            <a href="#top" className="ph-brand-mark" aria-label="CeylonForce">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" stroke="currentColor" strokeWidth="1.2" />
                <path d="M7 17L17 7M7 7H17V17" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </a>

            <span className="ph-descriptor">
              CEYLONFORCE — DIGITAL TECHNOLOGY &amp; CREATIVE DEVELOPMENT STUDIO
            </span>

            <a href="#contact" className="ph-cta-link">
              [ START A PROJECT ]
            </a>
          </header>

          {/* Bottom Bar */}
          <div className="ph-hud-bottom">
            <a href="#about" className="ph-scroll-label">
              (SCROLL)
            </a>
            <span className="ph-section-counter" aria-hidden="true">
              /01
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
