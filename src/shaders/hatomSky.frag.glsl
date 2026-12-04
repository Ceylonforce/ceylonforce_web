precision highp float;

uniform float uTime;
uniform vec3 uTopColor;
uniform vec3 uHorizonColor;
uniform vec3 uAccentPrimary;
uniform float uPortalGlow;
uniform float uHyperMode;

varying vec3 vWorldPosition;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

void main() {
  vec3 dir = normalize(vWorldPosition);
  float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

  // Smooth ultraviolet-obsidian to glowing horizon gradient
  float horizonBand = smoothstep(0.32, 0.58, h);
  vec3 sky = mix(uHorizonColor, uTopColor, horizonBand);

  // Subtle lower reflection darken
  float lowerMask = smoothstep(0.46, 0.25, h);
  sky = mix(sky, uTopColor * 0.45, lowerMask);

  // Animated aurora / nebula wisps across mid sky
  float wave = sin(dir.x * 5.0 + uTime * 0.22) * cos(dir.z * 3.5 - uTime * 0.14);
  float aurora = exp(-pow((dir.y - 0.18) * 4.5, 2.0)) * (0.5 + 0.5 * wave);
  sky += uAccentPrimary * aurora * 0.18 * (1.0 - uHyperMode * 0.75);

  // Phase 05 radiant zenith flare behind the monolith
  float centerBeam = exp(-abs(dir.x) * 14.0) * smoothstep(-0.08, 0.65, dir.y) * smoothstep(-0.2, -0.75, dir.z);
  sky += vec3(1.0, 0.88, 0.72) * centerBeam * (0.35 + uPortalGlow * 0.95) * (1.0 - uHyperMode * 0.65);

  // Crisp subtle cosmic starfield
  vec2 starUv = floor(dir.xz / max(abs(dir.y) + 0.35, 0.35) * 95.0);
  float starRand = hash21(starUv);
  float star = smoothstep(0.994, 0.999, starRand) * smoothstep(0.08, 0.48, dir.y);
  float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + starRand * 62.8);
  sky += vec3(0.95, 0.94, 1.0) * star * twinkle * 0.75;

  // Monochrome steel tint in Hyper-Dimension
  float luma = dot(sky, vec3(0.299, 0.587, 0.114));
  sky = mix(sky, vec3(luma) * vec3(0.92, 0.93, 1.0), uHyperMode * 0.88);

  gl_FragColor = vec4(sky, 1.0);
}
