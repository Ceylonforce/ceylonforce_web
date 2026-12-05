precision highp float;

uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uRgbShift;
uniform float uGlitch;
uniform float uMonochrome;
uniform float uFlash;
uniform float uDim;
uniform vec2 uMouse;

varying vec2 vUv;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = vUv;

  // Cyberpunk horizontal slice displacement during Click & Hold / phase bursts
  if (uGlitch > 0.01) {
    float sliceY = floor(uv.y * 28.0);
    float rnd = hash12(vec2(sliceY, floor(uTime * 18.0)));
    float trigger = step(1.0 - uGlitch * 0.38, rnd);
    float offset = (hash12(vec2(sliceY * 3.1, floor(uTime * 24.0))) - 0.5) * 0.055 * uGlitch;
    uv.x += offset * trigger;
  }

  // Radial chromatic aberration (stronger toward screen edges + during Hold)
  vec2 fromCenter = uv - 0.5;
  float dist = length(fromCenter);
  vec2 shift = fromCenter * (uRgbShift * (0.7 + dist * 2.1));

  float r = texture2D(tDiffuse, clamp(uv + shift, 0.001, 0.999)).r;
  float g = texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).g;
  float b = texture2D(tDiffuse, clamp(uv - shift, 0.001, 0.999)).b;
  vec3 col = vec3(r, g, b);

  // Subtle scanline + cursor-proximity glitch shimmer in Hyper-Dimension
  float scan = sin(uv.y * 540.0 + uTime * 3.0) * 0.012 * (0.25 + uMonochrome * 0.85);
  col -= scan;

  // Monochrome silver-obsidian Hyper-Dimension grade (video 00:39 - 01:34)
  if (uMonochrome > 0.001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 silver = vec3(luma * 1.05, luma * 1.06, luma * 1.12);
    // Subtle contrast boost in monochrome dimension
    silver = smoothstep(0.03, 0.96, silver);
    col = mix(col, silver, uMonochrome);
  }

  // Phase 02 -> Phase 03 chromatic white flash peak
  col = mix(col, vec3(0.98, 0.97, 1.0), clamp(uFlash, 0.0, 0.85));

  // Subtle ambient dimming while browsing text-dense sections below hero
  col *= (1.0 - clamp(uDim, 0.0, 0.65));

  // Fine organic film grain
  float grain = (hash12(uv * 900.0 + fract(uTime * 7.3) * 100.0) - 0.5) * 0.04;
  col += grain;

  // Cinematic radial vignette
  float vignette = smoothstep(0.95, 0.28, dist);
  col *= mix(0.62, 1.0, vignette);

  gl_FragColor = vec4(col, 1.0);
}
