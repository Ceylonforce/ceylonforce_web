import { useEffect, useRef } from 'react'

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`

// Propagande.studio-matched sculptural teal-silver fluid wave + halftone stipple dither shader
const FRAG_SRC = `
  precision highp float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_mouse;
  uniform float u_scroll;

  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.82, 0.57, -0.57, 0.82);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 1.85 + vec2(3.1, 7.4);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 p = vec2((v_uv.x - 0.5) * aspect, v_uv.y - 0.5);

    // Subtle pointer & scroll fluid warp
    vec2 m = vec2((u_mouse.x - 0.5) * aspect, 0.5 - u_mouse.y);
    float dMouse = length(p - m);
    p += normalize(p - m + 1e-4) * exp(-dMouse * 2.6) * 0.055;

    float t = u_time * 0.11 + u_scroll * 1.4;

    // Large sculptural diagonal wave folds (matching propagande.studio hero ribbon geometry)
    float n1 = fbm(p * 1.05 + vec2(t * 0.22, -t * 0.16));
    float n2 = fbm(p * 1.45 + vec2(n1 * 1.35 - t * 0.14, n1 * 0.85 + t * 0.18));

    float foldA = sin((p.x * 2.35 + p.y * 1.55) + n1 * 2.9 + n2 * 1.5 + t * 0.35);
    float foldB = cos((p.x * 1.4 - p.y * 2.1) + n2 * 2.5 - t * 0.28);

    float band = 0.5 + 0.34 * foldA + 0.22 * foldB;
    float intensity = smoothstep(0.18, 0.92, band);
    float crest = smoothstep(0.55, 0.96, band);

    // Fine rotated halftone dot matrix + stochastic analog grain
    mat2 screenRot = mat2(0.7071, -0.7071, 0.7071, 0.7071);
    vec2 grid = (screenRot * gl_FragCoord.xy) * 0.48;
    float screenDots = 0.5 + 0.5 * sin(grid.x) * sin(grid.y);
    float dither = hash(gl_FragCoord.xy + vec2(floor(u_time * 8.0) * 0.01));

    // Dissolve midtones through halftone dots & dither grain
    float stippleMix = smoothstep(0.12, 0.88, intensity + (screenDots - 0.5) * 0.24 + (dither - 0.5) * 0.26);
    float crestMix = smoothstep(0.32, 0.95, crest + (screenDots - 0.5) * 0.18 + (dither - 0.5) * 0.22);

    // Abyssal teal-black shadows -> cool pine-slate -> silver-sage mist highlights
    vec3 shadowTeal = vec3(0.008, 0.032, 0.038);
    vec3 midTeal    = vec3(0.052, 0.105, 0.115);
    vec3 silverMist = vec3(0.320, 0.365, 0.360);
    vec3 brightMist = vec3(0.500, 0.545, 0.535);

    vec3 col = mix(shadowTeal, midTeal, stippleMix);
    col = mix(col, silverMist, smoothstep(0.35, 0.92, stippleMix) * 0.78);
    col = mix(col, brightMist, crestMix * 0.65);

    // Subtle analog film grain across the whole frame
    col += (dither - 0.5) * 0.065;
    col = clamp(col, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`

export default function PropagandeShaderBg({ enabled }: { enabled: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
    if (!gl) return

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)
      if (!sh) return null
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh)
        return null
      }
      return sh
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return

    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

    const aPos = gl.getAttribLocation(prog, 'a_pos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uMouse = gl.getUniformLocation(prog, 'u_mouse')
    const uScroll = gl.getUniformLocation(prog, 'u_scroll')

    let mouseX = 0.5
    let mouseY = 0.5
    let targetX = 0.5
    let targetY = 0.5
    let rafId = 0
    const start = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35)
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr))
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX / Math.max(window.innerWidth, 1)
      targetY = e.clientY / Math.max(window.innerHeight, 1)
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })

    let running = true
    const onVisibility = () => {
      running = !document.hidden
      if (running && !rafId) {
        rafId = requestAnimationFrame(render)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    const render = (now: number) => {
      rafId = 0
      if (!running) return
      mouseX += (targetX - mouseX) * 0.06
      mouseY += (targetY - mouseY) * 0.06
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const scrollNorm = window.scrollY / maxScroll

      gl.uniform1f(uTime, (now - start) * 0.001)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform2f(uMouse, mouseX, mouseY)
      gl.uniform1f(uScroll, scrollNorm)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      rafId = requestAnimationFrame(render)
    }
    rafId = requestAnimationFrame(render)

    return () => {
      running = false
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVisibility)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [enabled])

  return <canvas ref={canvasRef} className="cf-propagande-bg" aria-hidden="true" />
}
