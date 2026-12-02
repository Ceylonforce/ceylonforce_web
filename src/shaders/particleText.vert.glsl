precision highp float;

in float aDisplacement;
in float aAlpha;
in float aSeed;

uniform vec2 uResolution;
uniform float uDPR;
uniform float uBasePointSize;
uniform float uReveal;

out float vAlpha;
out float vDisplacement;
out float vSeed;

void main() {
  // Subtle entrance drift before settling on origin
  float introLift = (1.0 - uReveal) * (18.0 + aSeed * 28.0);
  vec2 posPx = position.xy + vec2((aSeed - 0.5) * (1.0 - uReveal) * 24.0, introLift);

  // Screen pixel space [0..width, 0..height] -> NDC [-1..1]
  vec2 ndc = (posPx / max(uResolution, vec2(1.0))) * 2.0 - 1.0;
  ndc.y = -ndc.y;

  gl_Position = vec4(ndc, 0.0, 1.0);

  float dispNorm = clamp(aDisplacement / 90.0, 0.0, 1.0);
  float expand = dispNorm > 0.04 ? dispNorm * 1.5 : 0.0;
  gl_PointSize = clamp((uBasePointSize + expand) * uDPR, 1.0, 8.0);

  vAlpha = aAlpha * uReveal;
  vDisplacement = dispNorm;
  vSeed = aSeed;
}
