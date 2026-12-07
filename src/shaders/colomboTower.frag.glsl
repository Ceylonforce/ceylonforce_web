precision highp float;

uniform vec3 uGlassColor;
uniform vec3 uWarmWindowColor;
uniform vec3 uCoolWindowColor;
uniform vec2 uGridScale;
uniform float uLitDensity;
uniform float uSeed;
uniform float uHyperMode;
uniform vec3 uFogColor;
uniform float uFogDensity;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec2 vUv;
varying vec3 vLocalPos;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Zero-PBR illuminated Colombo skyscraper curtain-wall shader:
// reflective dark architectural glass, floor spandrels, mullions & deterministic warm/cool lit office windows
void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(vViewPos);

  vec3 keyDir = normalize(vec3(0.45, 0.72, 0.52));
  vec3 fillDir = normalize(vec3(-0.6, 0.3, 0.55));
  float diffKey = max(dot(n, keyDir), 0.0);
  float diffFill = max(dot(n, fillDir), 0.0);
  vec3 halfKey = normalize(keyDir + viewDir);
  float spec = pow(max(dot(n, halfKey), 0.0001), 28.0) * 0.26;
  float fresnel = pow(max(1.0 - max(dot(n, viewDir), 0.0), 0.0001), 3.0);

  vec3 col = uGlassColor * (0.36 + diffKey * 0.52 + diffFill * 0.22);
  col += vec3(0.42, 0.56, 0.78) * (spec + fresnel * 0.14);

  // Only render window grids on vertical facade walls (skip roofs & undersides)
  float wallMask = 1.0 - smoothstep(0.55, 0.8, abs(n.y));
  if (wallMask > 0.01) {
    // Use world-consistent local facade coords so BoxGeometry and CylinderGeometry both tile evenly
    vec2 grid = vec2(vUv.x * uGridScale.x, vUv.y * uGridScale.y);
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    // Crisp horizontal floor spandrel bands & vertical window mullions
    float paneX = step(0.16, cellUv.x) * step(cellUv.x, 0.84);
    float paneY = step(0.24, cellUv.y) * step(cellUv.y, 0.82);
    float paneMask = paneX * paneY;

    // Floor-level & office-bay occupancy clustering
    float floorRand = hash21(vec2(cellId.y + uSeed, uSeed * 1.7));
    float bayRand = hash21(cellId + vec2(uSeed * 3.1, uSeed * 7.3));
    float clusterRand = hash21(vec2(floor(cellId.x * 0.35), cellId.y + uSeed));
    float occupancy = mix(bayRand, clusterRand, 0.45) * (0.65 + 0.35 * floorRand);

    float isLit = step(1.0 - uLitDensity, occupancy) * paneMask * wallMask;
    float warmth = hash21(cellId + vec2(19.7, uSeed * 5.3));
    vec3 winCol = mix(uWarmWindowColor, uCoolWindowColor, smoothstep(0.42, 0.78, warmth));

    // Slight brightness variation per lit room (kept crisp below heavy bloom blowout)
    float roomBright = 0.42 + 0.36 * hash21(cellId + vec2(uSeed, 31.4));
    col += winCol * isLit * roomBright;

    // Subtle metallic floor slab lines across dark glass
    float spandrel = (1.0 - paneY) * wallMask;
    col = mix(col, col * 0.72, spandrel * 0.5);
  }

  // Exponential squared fog matching scene.fog
  float fogDepth = length(vViewPos);
  float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * fogDepth * fogDepth);
  col = mix(col, uFogColor, clamp(fogFactor * 0.86, 0.0, 1.0));

  // Monochrome steel grade during Click & Hold Hyper-Dimension
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(luma * 1.04, luma * 1.05, luma * 1.1), uHyperMode * 0.9);

  gl_FragColor = vec4(col, 1.0);
}
