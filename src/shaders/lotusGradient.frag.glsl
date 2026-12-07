precision highp float;

uniform vec3 uBottomColor;
uniform vec3 uTopColor;
uniform vec3 uBottomEmissive;
uniform vec3 uTopEmissive;
uniform vec3 uAccentColor;
uniform float uAccentY;
uniform float uAccentSpread;
uniform float uAccentStrength;
uniform float uYMin;
uniform float uYMax;
uniform float uEmissiveIntensity;
uniform float uSpecular;
uniform float uHyperMode;
uniform vec3 uFogColor;
uniform float uFogDensity;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec2 vUv;
varying vec3 vLocalPos;

// Zero-PBR vertical architectural uplight shader for the Lotus Tower shaft, emerald calyx, blue crown & golden spire
void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(vViewPos);

  float t = clamp((vLocalPos.y - uYMin) / max(uYMax - uYMin, 0.0001), 0.0, 1.0);

  vec3 keyDir = normalize(vec3(0.45, 0.72, 0.52));
  vec3 fillDir = normalize(vec3(-0.62, 0.3, 0.55));
  float diffKey = max(dot(n, keyDir), 0.0);
  float diffFill = max(dot(n, fillDir), 0.0);
  vec3 halfKey = normalize(keyDir + viewDir);
  float spec = pow(max(dot(n, halfKey), 0.0001), 22.0) * uSpecular;

  // Cylindrical center highlight (architectural floodlight wrap)
  float facing = pow(max(dot(n, viewDir), 0.0001), 0.75);

  vec3 baseColor = mix(uBottomColor, uTopColor, t);
  vec3 emissiveColor = mix(uBottomEmissive, uTopEmissive, t);

  vec3 col = baseColor * (0.38 + diffKey * 0.55 + diffFill * 0.22);
  col += vec3(0.88, 0.92, 0.98) * spec;
  col += emissiveColor * uEmissiveIntensity * (0.72 + 0.38 * facing);

  // Optional localized architectural uplight band (e.g. vivid emerald neck glow or golden flange hotspot)
  if (uAccentStrength > 0.001) {
    float accentDelta = (vLocalPos.y - uAccentY) / max(uAccentSpread, 0.01);
    float band = exp(-(accentDelta * accentDelta));
    col += uAccentColor * band * uAccentStrength * (0.75 + 0.35 * facing);
  }

  // Exponential squared fog matching scene.fog (with gentle preservation of bright architectural lighting)
  float fogDepth = length(vViewPos);
  float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * fogDepth * fogDepth);
  float glowStrength = clamp(uEmissiveIntensity * 0.35, 0.0, 0.45);
  col = mix(col, uFogColor, clamp(fogFactor * (1.0 - glowStrength), 0.0, 1.0));

  // Monochrome steel grade during Click & Hold Hyper-Dimension
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(luma * 1.04, luma * 1.05, luma * 1.1), uHyperMode * 0.9);

  gl_FragColor = vec4(col, 1.0);
}
