varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec4 localPos = vec4(position, 1.0);
  vec3 localNormal = normal;
  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
    localNormal = mat3(instanceMatrix) * localNormal;
  #endif
  vec4 mvPosition = modelViewMatrix * localPos;
  vViewPos = -mvPosition.xyz;
  vNormal = normalize(normalMatrix * localNormal);
  gl_Position = projectionMatrix * mvPosition;
}
