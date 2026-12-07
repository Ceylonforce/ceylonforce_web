precision highp float;

uniform vec3 uBaseColor;
uniform vec3 uRibColor;
uniform vec3 uRibHotColor;
uniform float uRibCount;
uniform float uRibIntensity;
uniform float uHyperMode;
uniform vec3 uFogColor;
uniform float uFogDensity;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec2 vUv;
varying vec3 vLocalPos;

// Illuminated Colombo Lotus Tower petal shader:
// dark plum-magenta architectural shell with razor-sharp glowing hot-pink LED border & converging ribs
void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(vViewPos);
  if (!gl_FrontFacing) {
    n = -n;
  }

  // vUv.x in [0, 1] across petal width -> u in [-1, 1]; vUv.y in [0, 1] from base to tip
  float u = vUv.x * 2.0 - 1.0;
  float v = vUv.y;
  float absU = abs(u);

  // Directional + subtle Fresnel lighting on the dark translucent petal shell
  vec3 keyDir = normalize(vec3(0.45, 0.72, 0.52));
  vec3 fillDir = normalize(vec3(-0.6, 0.25, 0.55));
  float diffKey = max(dot(n, keyDir), 0.0);
  float diffFill = max(dot(n, fillDir), 0.0);
  float fresnel = pow(max(1.0 - max(dot(n, viewDir), 0.0), 0.0001), 2.5);

  vec3 bodyCol = uBaseColor * (0.34 + diffKey * 0.52 + diffFill * 0.18);
  bodyCol += uRibColor * (0.08 + fresnel * 0.16);

  // Crisp glowing outer border tracing the pointed lotus petal silhouette
  float borderMask = smoothstep(0.84, 0.97, absU);
  float tipGlow = smoothstep(0.82, 0.995, v) * (1.0 - absU * 0.35);
  float baseFade = smoothstep(0.0, 0.07, v);

  // Converging longitudinal neon-pink LED ribs inside each petal
  // Slight perspective width compensation so lines stay crisp near the pointed tip
  float tipTaper = mix(1.0, 0.55, v * v);
  float ribWave = abs(sin(absU * uRibCount * 3.14159265));
  float ribSharpness = mix(0.80, 0.68, v);
  float ribLine = smoothstep(ribSharpness, 0.985, 1.0 - ribWave) * tipTaper;

  // Center spine rib is slightly brighter and runs all the way to the tip
  float centerRib = smoothstep(0.11, 0.015, absU) * smoothstep(0.02, 0.15, v);

  // Combine outer border, converging ribs, center spine, and pointed tip glow
  float ledMask = max(max(borderMask, ribLine * 0.92), max(centerRib * 0.95, tipGlow * 0.9));
  ledMask *= baseFade;

  // Subtle horizontal observation-deck cool-white backlight peeking through mid-bud belt
  float obsDelta = (vLocalPos.y - 6.76) / 0.14;
  float obsBand = exp(-(obsDelta * obsDelta)) * (1.0 - ledMask * 0.65);
  vec3 obsTint = vec3(0.76, 0.88, 1.0) * obsBand * 0.24;

  // Color grade LED strips from vivid neon magenta-pink to incandescent white-pink core
  float hotCore = smoothstep(0.62, 0.98, ledMask);
  vec3 ledCol = mix(uRibColor, uRibHotColor, hotCore) * ledMask * uRibIntensity;

  vec3 col = bodyCol + ledCol + obsTint;

  // Exponential squared fog matching scene.fog (reduced slightly on bright LED emission so the tower stays crisp)
  float fogDepth = length(vViewPos);
  float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * fogDepth * fogDepth);
  float emissiveFogReduce = clamp(1.0 - ledMask * 0.42, 0.45, 1.0);
  col = mix(col, uFogColor, clamp(fogFactor * emissiveFogReduce, 0.0, 1.0));

  // Monochrome steel grade during Click & Hold Hyper-Dimension
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(luma * 1.04, luma * 1.05, luma * 1.1), uHyperMode * 0.9);

  gl_FragColor = vec4(col, 1.0);
}
