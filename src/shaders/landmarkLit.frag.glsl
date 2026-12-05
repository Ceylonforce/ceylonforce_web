precision highp float;

uniform vec3 uColor;
uniform vec3 uEmissive;
uniform float uEmissiveIntensity;
uniform float uSpecular;
uniform float uHyperMode;
uniform vec3 uFogColor;
uniform float uFogDensity;

varying vec3 vNormal;
varying vec3 vViewPos;

// Zero-PBR directional + fogged architectural landmark shader (keeps lotus petals, crown & stone crisp below bloom threshold)
void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(vViewPos);

  vec3 keyDir = normalize(vec3(0.48, 0.76, 0.44));
  vec3 fillDir = normalize(vec3(-0.62, 0.3, 0.55));
  float diffKey = max(dot(n, keyDir), 0.0);
  float diffFill = max(dot(n, fillDir), 0.0);

  vec3 halfKey = normalize(keyDir + viewDir);
  float spec = pow(max(dot(n, halfKey), 0.0), 24.0) * uSpecular;

  vec3 col = uColor * (0.38 + diffKey * 0.62 + diffFill * 0.22);
  col += vec3(0.82, 0.78, 0.92) * spec;
  col += uEmissive * uEmissiveIntensity;

  // Exponential squared fog matching scene.fog
  float fogDepth = length(vViewPos);
  float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * fogDepth * fogDepth);
  col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

  // Monochrome steel grade during Click & Hold Hyper-Dimension
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(luma * 1.04, luma * 1.05, luma * 1.1), uHyperMode * 0.9);

  gl_FragColor = vec4(col, 1.0);
}
