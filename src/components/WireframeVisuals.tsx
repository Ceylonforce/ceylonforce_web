import { useMemo } from 'react'

/** Parametric 3D wireframe torus projected to 2D SVG for Web, E-Commerce & Digital Menus. */
export function WireframeTorus() {
  const rings = useMemo(() => {
    const paths: string[] = []
    const uSteps = 22
    const vSteps = 14
    const R = 48
    const r = 20
    const tiltX = 0.72
    const tiltY = 0.32

    const project = (u: number, v: number) => {
      const x = (R + r * Math.cos(v)) * Math.cos(u)
      const y = (R + r * Math.cos(v)) * Math.sin(u)
      const z = r * Math.sin(v)
      const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX)
      const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX)
      const x2 = x * Math.cos(tiltY) + z1 * Math.sin(tiltY)
      return [110 + x2, 78 + y1 * 0.9] as const
    }

    for (let i = 0; i < uSteps; i++) {
      const u = (i / uSteps) * Math.PI * 2
      const pts: string[] = []
      for (let j = 0; j <= vSteps; j++) {
        const v = (j / vSteps) * Math.PI * 2
        const [px, py] = project(u, v)
        pts.push(`${j === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`)
      }
      paths.push(pts.join(' '))
    }

    for (let j = 0; j < vSteps; j += 2) {
      const v = (j / vSteps) * Math.PI * 2
      const pts: string[] = []
      for (let i = 0; i <= uSteps; i++) {
        const u = (i / uSteps) * Math.PI * 2
        const [px, py] = project(u, v)
        pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`)
      }
      paths.push(pts.join(' '))
    }

    return paths
  }, [])

  return (
    <svg viewBox="0 0 220 156" className="w-[210px] h-[150px]" aria-hidden="true">
      <circle cx="110" cy="78" r="68" fill="none" stroke="rgba(184,220,255,0.12)" strokeDasharray="3 4" />
      <g fill="none" stroke="rgba(225,236,250,0.42)" strokeWidth="0.7">
        {rings.map((d, idx) => (
          <path key={idx} d={d} />
        ))}
      </g>
    </svg>
  )
}

/** Parametric 3D wireframe isometric cube lattice for Custom Software, POS & Native iOS. */
export function WireframeCube() {
  const lines = useMemo(() => {
    const out: Array<{ x1: number; y1: number; x2: number; y2: number; accent?: boolean }> = []
    const s = 44
    const project = (x: number, y: number, z: number) => {
      const px = 110 + (x - z) * 0.866
      const py = 78 + (x + z) * 0.45 - y * 0.92
      return [px, py] as const
    }

    const corners = [
      [-s, -s, -s],
      [s, -s, -s],
      [s, s, -s],
      [-s, s, -s],
      [-s, -s, s],
      [s, -s, s],
      [s, s, s],
      [-s, s, s],
    ]
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ]
    for (const [a, b] of edges) {
      const [x1, y1] = project(corners[a][0], corners[a][1], corners[a][2])
      const [x2, y2] = project(corners[b][0], corners[b][1], corners[b][2])
      out.push({ x1, y1, x2, y2 })
    }

    // Internal subdivision planes
    for (const t of [-s / 2, 0, s / 2]) {
      const pairs: Array<[[number, number, number], [number, number, number]]> = [
        [[-s, t, -s], [s, t, -s]],
        [[s, t, -s], [s, t, s]],
        [[t, -s, -s], [t, s, -s]],
        [[t, -s, s], [t, s, s]],
      ]
      for (const [p1, p2] of pairs) {
        const [x1, y1] = project(...p1)
        const [x2, y2] = project(...p2)
        out.push({ x1, y1, x2, y2, accent: t === 0 })
      }
    }
    return out
  }, [])

  return (
    <svg viewBox="0 0 220 156" className="w-[210px] h-[150px]" aria-hidden="true">
      <circle cx="110" cy="78" r="68" fill="none" stroke="rgba(184,220,255,0.12)" strokeDasharray="3 4" />
      {lines.map((l, i) => (
        <line
          key={i}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
          stroke={l.accent ? 'rgba(184,220,255,0.62)' : 'rgba(225,236,250,0.34)'}
          strokeWidth={l.accent ? 1 : 0.75}
        />
      ))}
    </svg>
  )
}

/** Parametric 3D wireframe hyperbolic wave mesh for AI Automation, 3D Web & Growth. */
export function WireframeWaveMesh() {
  const curves = useMemo(() => {
    const out: string[] = []
    const cols = 14
    const rows = 14

    const project = (u: number, v: number) => {
      const x = (u - 0.5) * 124
      const z = (v - 0.5) * 90
      const y = Math.sin(u * Math.PI * 2) * Math.cos(v * Math.PI * 1.5) * 20
      const px = 110 + x * 0.92 + z * 0.25
      const py = 78 + y * 0.9 + z * 0.42
      return [px, py] as const
    }

    for (let i = 0; i <= cols; i++) {
      const u = i / cols
      const pts: string[] = []
      for (let j = 0; j <= rows; j++) {
        const v = j / rows
        const [px, py] = project(u, v)
        pts.push(`${j === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`)
      }
      out.push(pts.join(' '))
    }

    for (let j = 0; j <= rows; j++) {
      const v = j / rows
      const pts: string[] = []
      for (let i = 0; i <= cols; i++) {
        const u = i / cols
        const [px, py] = project(u, v)
        pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`)
      }
      out.push(pts.join(' '))
    }

    return out
  }, [])

  return (
    <svg viewBox="0 0 220 156" className="w-[210px] h-[150px]" aria-hidden="true">
      <circle cx="110" cy="78" r="68" fill="none" stroke="rgba(184,220,255,0.12)" strokeDasharray="3 4" />
      <g fill="none" stroke="rgba(184,220,255,0.44)" strokeWidth="0.72">
        {curves.map((d, idx) => (
          <path key={idx} d={d} />
        ))}
      </g>
    </svg>
  )
}

/** 12-point faceted compass starburst for the interactive 4-step process panel. */
export function StarburstCompass({ activeIndex }: { activeIndex: number }) {
  const rotation = activeIndex * 30
  const points = 12

  const facets = useMemo(() => {
    const items: Array<{ d1: string; d2: string }> = []
    const cx = 110
    const cy = 110
    const outerR = 78
    const innerR = 24
    for (let i = 0; i < points; i++) {
      const a = (i / points) * Math.PI * 2 - Math.PI / 2
      const aPrev = ((i - 0.5) / points) * Math.PI * 2 - Math.PI / 2
      const aNext = ((i + 0.5) / points) * Math.PI * 2 - Math.PI / 2
      const ox = cx + Math.cos(a) * outerR
      const oy = cy + Math.sin(a) * outerR
      const ix1 = cx + Math.cos(aPrev) * innerR
      const iy1 = cy + Math.sin(aPrev) * innerR
      const ix2 = cx + Math.cos(aNext) * innerR
      const iy2 = cy + Math.sin(aNext) * innerR
      items.push({
        d1: `M${cx},${cy} L${ox.toFixed(1)},${oy.toFixed(1)} L${ix1.toFixed(1)},${iy1.toFixed(1)} Z`,
        d2: `M${cx},${cy} L${ox.toFixed(1)},${oy.toFixed(1)} L${ix2.toFixed(1)},${iy2.toFixed(1)} Z`,
      })
    }
    return items
  }, [])

  return (
    <div className="cf-compass-scroll-layer">
      <svg
        viewBox="0 0 220 220"
        className="w-[205px] h-[205px]"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        aria-hidden="true"
      >
        <circle cx="110" cy="110" r="96" fill="none" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 5" />
        <circle cx="110" cy="110" r="56" fill="none" stroke="rgba(184,220,255,0.16)" strokeWidth="0.8" />
        {facets.map((f, i) => (
          <g key={i}>
            <path d={f.d1} fill="rgba(255,255,255,0.78)" />
            <path d={f.d2} fill="rgba(184,220,255,0.32)" />
          </g>
        ))}
        <circle cx="110" cy="110" r="7" fill="#0b0c0e" stroke="#b8dcff" strokeWidth="1.5" />
      </svg>
    </div>
  )
}
