precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uHalftoneScale;
uniform float uNoiseSpeed;
uniform vec3 uColorShadowBase;
uniform vec3 uColorShadowMid;
uniform vec3 uColorBeamLow;
uniform vec3 uColorBeamHigh;

// 2D Simplex-style gradient noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,  // (3.0 - sqrt(3.0)) / 6.0
    0.366025403784439,  // 0.5 * (sqrt(3.0) - 1.0)
    -0.577350269189626, // -1.0 + 2.0 * C.x
    0.024390243902439   // 1.0 / 41.0
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;

  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));

  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g) * 0.5 + 0.5;
}

// 3-octave Fractional Brownian Motion
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    value += amp * snoise(p);
    p = rot * p * 2.02;
    amp *= 0.5;
  }
  return value;
}

float hashGrain(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 aspectVec = vec2(aspect, 1.0);

  // Subtle cursor displacement with radial falloff
  vec2 delta = (vUv - uMouse) * aspectVec;
  float dist = length(delta);
  float cursorFalloff = smoothstep(0.45, 0.0, dist);
  vec2 uv = vUv + normalize(delta + vec2(0.0001)) * cursorFalloff * 0.028;

  // Tilt UV space slightly for sweeping diagonal light shafts
  vec2 p = vec2(uv.x * 1.15 + uv.y * 0.65, uv.y * 1.25 - uv.x * 0.35) * aspectVec;

  // 1. Domain-warped 3-octave FBM noise
  vec2 q = vec2(
    fbm(p + vec2(uTime * uNoiseSpeed, -uTime * uNoiseSpeed * 0.5)),
    fbm(p + vec2(5.2, 1.3) + uTime * uNoiseSpeed * 0.85)
  );
  float r = fbm(p + 2.0 * q + vec2(uTime * (uNoiseSpeed * 0.75), uTime * (uNoiseSpeed * 0.45)));

  // 2. Non-linear monochrome ramp mapping (#050505 -> #141414 -> #A3A3A3 -> #EBEBEB)
  float valley = smoothstep(0.18, 0.56, r);
  float beam = smoothstep(0.50, 0.86, r);
  float core = smoothstep(0.76, 0.98, r);

  vec3 baseCol = mix(uColorShadowBase, uColorShadowMid, valley);
  baseCol = mix(baseCol, uColorBeamLow, beam * 0.65);
  baseCol = mix(baseCol, uColorBeamHigh, core * 0.72);

  // 3. Screen-space halftone dot-matrix dithering modulated by luminance
  float lum = dot(baseCol, vec3(0.2126, 0.7152, 0.0722));
  vec2 cellUv = fract(gl_FragCoord.xy / max(uHalftoneScale, 1.0)) - 0.5;
  float cellDist = length(cellUv);
  float dotRadius = mix(0.10, 0.46, smoothstep(0.03, 0.75, lum));
  float halftoneDot = 1.0 - smoothstep(dotRadius - 0.08, dotRadius + 0.08, cellDist);
  float ditherStrength = smoothstep(0.03, 0.48, lum) * 0.34;
  vec3 halftoneCol = baseCol * (1.0 - ditherStrength * 0.42 + halftoneDot * ditherStrength * 0.48);

  // 4. High-frequency analog film grain (~7% blend) to prevent banding
  float grain = (hashGrain(gl_FragCoord.xy + fract(uTime) * 317.0) - 0.5) * 0.07;
  vec3 finalCol = clamp(halftoneCol + grain, 0.0, 1.0);

  fragColor = vec4(finalCol, 1.0);
}
