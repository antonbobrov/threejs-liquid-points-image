varying vec2 vUv;
varying vec3 vColor;

void main() {
  float circle = distance(gl_PointCoord.xy, vec2(0.5));
  circle = 1.0 - smoothstep(0.3, 0.5, circle);

  vec3 color = vColor * circle;

  gl_FragColor = vec4(color, circle);
}