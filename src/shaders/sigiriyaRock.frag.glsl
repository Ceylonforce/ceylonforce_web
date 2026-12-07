precision highp float;

uniform float uHyperMode;
uniform vec3 uFogColor;
uniform float uFogDensity;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec2 vUv;
varying vec3 vLocalPos;

// Zero-PBR high-detail night-illuminated Sigiriya Rock Fortress shader:
// chiseled gneiss strata, deep vertical water-streak fissures, overhang AO,
// restrained warm amber Mirror Wall uplight & nocturnal summit moss
void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(vViewPos);

  // Normalized height along rockMass local Y in [-1.525, +1.525]
  float h = clamp((vLocalPos.y + 1.525) / 3.05, 0.0, 1.0);
  float angle = atan(vLocalPos.z, vLocalPos.x);

  // Deep multi-octave vertical rain-streak fissures & dark weathered gneiss bands
  float vStreak =
    0.5 +
    0.22 * sin(angle * 9.0 + vLocalPos.y * 0.35) +
    0.17 * cos(angle * 23.0 - vLocalPos.y * 0.28) +
    0.12 * sin(angle * 47.0 + vLocalPos.x * 2.1) +
    0.08 * cos(angle * 83.0 - vLocalPos.z * 2.9);

  // Sharp ridged dark cracks cutting vertically down the cliff
  float crackWave = abs(sin(angle * 15.0 + sin(vLocalPos.y * 2.1) * 0.45));
  float crackAO = smoothstep(0.04, 0.26, crackWave);

  // Fine horizontal sedimentary/gneiss strata ledges & rock fractures
  float hLedge =
    0.5 +
    0.26 * sin(vLocalPos.y * 6.8 + sin(angle * 5.0) * 0.6) +
    0.18 * cos(vLocalPos.y * 17.0 - angle * 3.5) +
    0.11 * sin(vLocalPos.y * 38.0 + angle * 11.0);

  // Micro crystalline granite grain
  float grain =
    0.5 +
    0.26 * sin(angle * 79.0 + vLocalPos.y * 33.0) * cos(angle * 51.0 - vLocalPos.y * 21.0);

  float streakDark = smoothstep(0.20, 0.78, vStreak);
  float fissure = smoothstep(0.14, 0.32, vStreak) * (0.45 + 0.55 * crackAO);
  float ledgeBright = smoothstep(0.28, 0.85, hLedge);

  vec3 deepCrevice = vec3(0.04, 0.03, 0.025);
  vec3 weatheredGneiss = vec3(0.24, 0.17, 0.11);
  vec3 warmSandstone = vec3(0.49, 0.36, 0.21);
  vec3 highlightLedge = vec3(0.60, 0.45, 0.26);

  vec3 rockCol = mix(deepCrevice, weatheredGneiss, fissure);
  rockCol = mix(rockCol, warmSandstone, streakDark * 0.72 + 0.12);
  rockCol = mix(rockCol, highlightLedge, ledgeBright * streakDark * crackAO * 0.52);
  rockCol *= 0.84 + 0.28 * grain;

  // Natural overhang underside darkening (adds crisp 3D depth under carved cliff brows)
  float overhangShadow = smoothstep(-0.55, 0.15, n.y);
  rockCol *= 0.58 + 0.42 * overhangShadow;

  // Nocturnal olive-green moss & scrub clinging to the flat summit rim and upper pockets
  float upMask = smoothstep(0.48, 0.86, n.y);
  float rimMask = smoothstep(0.89, 0.985, h) * (0.42 + 0.58 * vStreak);
  float greenMask = clamp(max(upMask, rimMask * 0.8), 0.0, 1.0);
  vec3 summitMoss = mix(vec3(0.10, 0.19, 0.05), vec3(0.22, 0.35, 0.09), ledgeBright);
  rockCol = mix(rockCol, summitMoss, greenMask);

  // Directional + restrained architectural night lighting (crisp rock relief, zero bloom blowout)
  vec3 keyDir = normalize(vec3(0.36, 0.60, 0.71));
  vec3 fillDir = normalize(vec3(-0.58, 0.18, 0.64));
  float diffKey = max(dot(n, keyDir), 0.0);
  float diffFill = max(dot(n, fillDir), 0.0);
  float facing = pow(max(dot(n, viewDir), 0.0001), 0.75);

  vec3 col = rockCol * (0.26 + diffKey * 0.54 + diffFill * 0.16);
  col += rockCol * (0.12 + 0.10 * facing) * (1.0 - upMask * 0.55);

  // Restrained warm amber-orange uplighting along the lower Mirror Wall gallery band
  float lowerDelta = (h - 0.17) / 0.15;
  float lowerFlood = exp(-(lowerDelta * lowerDelta)) * (1.0 - upMask);
  float galleryHighlight = 0.52 + 0.48 * smoothstep(0.22, 0.82, sin(angle * 4.0 + 1.2) * 0.5 + 0.5);
  col += vec3(0.68, 0.34, 0.07) * lowerFlood * galleryHighlight * (0.38 + 0.16 * facing);

  // Subtle warm golden spotlight catch along upper carved ledges
  float upperDelta = (h - 0.66) / 0.24;
  float upperFlood = exp(-(upperDelta * upperDelta)) * streakDark * ledgeBright * crackAO * (1.0 - upMask);
  col += vec3(0.54, 0.39, 0.19) * upperFlood * 0.15;

  // Exponential squared fog matching scene.fog
  float fogDepth = length(vViewPos);
  float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * fogDepth * fogDepth);
  col = mix(col, uFogColor, clamp(fogFactor * 0.78, 0.0, 1.0));

  // Monochrome steel grade during Click & Hold Hyper-Dimension
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(luma * 1.04, luma * 1.05, luma * 1.1), uHyperMode * 0.9);

  gl_FragColor = vec4(col, 1.0);
}
