precision highp float;

in float vAlpha;
in float vDisplacement;
in float vSeed;

uniform vec3 uInkColor;
uniform float uFade;

out vec4 fragColor;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  // Crisp tactile micro-square with softly anti-aliased edges
  float box = max(abs(uv.x), abs(uv.y));
  float mask = 1.0 - smoothstep(0.36, 0.5, box);
  if (mask < 0.02) discard;

  // Subtle scatter opacity fade + organic ink variance
  float scatterFade = 1.0 - smoothstep(0.15, 1.0, vDisplacement) * 0.45;
  float alpha = vAlpha * mask * scatterFade * uFade;
  if (alpha < 0.01) discard;

  fragColor = vec4(uInkColor, alpha);
}
