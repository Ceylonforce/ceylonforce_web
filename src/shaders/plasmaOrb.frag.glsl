precision highp float;

uniform float uTime;
uniform float uOpacity;
uniform float uShatter;
uniform float uHold;
uniform vec3 uAccentPrimary;
uniform vec3 uAccentSecondary;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying float vNoise;

void main() {
  if (uOpacity <= 0.005) discard;

  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.35);

  // Translucent iridescent plasma energy veins (violet -> magenta -> volcanic ember core)
  vec3 deepIndigo = vec3(0.11, 0.06, 0.34);
  vec3 electricBlue = vec3(0.24, 0.42, 0.98);
  vec3 emberCore = vec3(1.0, 0.48, 0.22);

  float veins = smoothstep(0.42, 0.76, vNoise);
  float hotCore = smoothstep(0.62, 0.88, vNoise) * (1.0 - fresnel * 0.45);

  vec3 col = mix(deepIndigo, electricBlue, fresnel * 0.85);
  col = mix(col, uAccentPrimary, veins * 0.72);
  col = mix(col, emberCore, hotCore * (0.78 + uHold * 0.35));
  col += uAccentSecondary * pow(fresnel, 3.2) * (0.45 + uHold * 0.85);

  // Fracture / dissolve clipping during Phase 02 transition
  float crackMask = smoothstep(uShatter * 0.95 - 0.12, uShatter * 0.95 + 0.05, vNoise);
  if (uShatter > 0.02 && crackMask < 0.08) discard;

  // Glowing acid-lime crack rim when fracturing
  float crackEdge = smoothstep(0.08, 0.22, crackMask) * (1.0 - smoothstep(0.22, 0.38, crackMask)) * uShatter;
  col += uAccentSecondary * crackEdge * 2.2;

  float alpha = clamp((0.26 + fresnel * 0.68 + hotCore * 0.25) * uOpacity, 0.0, 0.96);
  gl_FragColor = vec4(col, alpha);
}
