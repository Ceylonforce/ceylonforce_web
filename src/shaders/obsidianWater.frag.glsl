precision highp float;

uniform float uTime;
uniform vec3 uHorizonColor;
uniform vec3 uAccentPrimary;
uniform float uHyperMode;

varying vec2 vUv;
varying vec3 vWorldPos;

void main() {
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float dist = length(vWorldPos.xz);

  // Subtle animated normal ripple for glassy obsidian water reflection
  float ripple = sin(vWorldPos.x * 3.8 + uTime * 1.4) * cos(vWorldPos.z * 3.2 - uTime * 1.1);
  vec3 n = normalize(vec3(ripple * 0.06, 1.0, ripple * 0.05));
  float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.4);

  vec3 base = vec3(0.02, 0.014, 0.045);
  vec3 refl = mix(uHorizonColor * 0.65, uAccentPrimary * 0.55, 0.35 + 0.35 * ripple);

  // Specular center reflection column
  float centerPath = exp(-abs(vWorldPos.x) * 0.42) * smoothstep(2.0, 26.0, dist);
  vec3 col = mix(base, refl, fresnel * 0.78);
  col += uAccentPrimary * centerPath * (0.28 + 0.14 * ripple);

  // Fade cleanly into distant fog
  float radialFade = smoothstep(38.0, 12.0, dist);
  col = mix(uHorizonColor * 0.32, col, radialFade);

  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(luma * 1.1), uHyperMode * 0.9);

  gl_FragColor = vec4(col, 0.94);
}
