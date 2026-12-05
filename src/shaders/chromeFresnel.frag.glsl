precision highp float;

uniform vec3 uBaseColor;
uniform vec3 uEmissiveColor;
uniform vec3 uRimColor;
uniform float uEmissiveIntensity;
uniform float uOpacity;
uniform float uHyperMode;
uniform float uTime;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vViewPos;

// Zero-PBR studio matcap & iridescent Fresnel chrome shader
void main() {
  if (uOpacity <= 0.005) discard;

  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(vViewPos);
  float ndv = max(dot(n, viewDir), 0.0);
  float fresnel = pow(1.0 - ndv, 2.6);

  // Synthetic dual-light studio reflection (replaces dynamic PointLights & PMREM)
  vec3 keyDir = normalize(vec3(0.55, 0.72, 0.42));
  vec3 rimDir = normalize(vec3(-0.68, 0.35, 0.62));
  vec3 halfKey = normalize(keyDir + viewDir);
  vec3 halfRim = normalize(rimDir + viewDir);

  float diff = 0.28 + 0.72 * max(dot(n, keyDir), 0.0);
  float specKey = pow(max(dot(n, halfKey), 0.0), 42.0);
  float specRim = pow(max(dot(n, halfRim), 0.0), 18.0);

  // Anisotropic metallic studio band across surface curvature
  float studioBand = smoothstep(0.15, 0.92, 0.5 + 0.5 * sin(n.y * 5.2 + n.x * 2.4 + uTime * 0.35));

  vec3 chrome = uBaseColor * diff;
  chrome += vec3(0.95, 0.94, 1.0) * (specKey * 0.95 + studioBand * 0.14);
  chrome += uRimColor * (fresnel * 0.85 + specRim * 0.55);
  chrome += uEmissiveColor * (uEmissiveIntensity * (0.35 + fresnel * 0.75));

  // Monochrome steel grade in Hyper-Dimension
  float luma = dot(chrome, vec3(0.299, 0.587, 0.114));
  chrome = mix(chrome, vec3(luma * 1.08, luma * 1.1, luma * 1.16), uHyperMode * 0.88);

  gl_FragColor = vec4(chrome, uOpacity);
}
