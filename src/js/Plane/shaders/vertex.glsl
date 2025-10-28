varying vec2 vUv;
varying vec3 vColor;

uniform float u_time;
uniform vec2 u_resolution;

uniform sampler2D u_map;
uniform vec2 u_mapSize;
uniform sampler2D u_outlineMap;
uniform sampler2D u_brushMap;

float PI = 3.1415926;

float rand(vec2 co){
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

vec2 coverUV(vec2 uv, vec2 texSize, vec2 planeSize) {
  float texRatio = texSize.x / texSize.y;
  float planeRatio = planeSize.x / planeSize.y;

  vec2 scale = vec2(1.0);
  if (texRatio > planeRatio) {
    scale.x = texSize.x / (texSize.y * planeRatio);
  }
  else {
    scale.y = texSize.y / (texSize.x / planeRatio);
  }

  scale = 1.0 / scale;
  vec2 offset = (scale - 1.0) * 0.5;

  return uv * scale - offset;
}

void main() {
  vUv = uv;

  vec2 tUV = coverUV(vUv, u_mapSize, u_resolution);

  vec3 transformed = vec3(position);

  float seed = rand(uv);
  float noise = snoise(vec3(uv, u_time * 0.0001) * 100.0);

  float size = 5.0;

  // outline
  vec4 outlineColor = texture2D(u_outlineMap, tUV);
  float outline = outlineColor.r;
  size += outline * 10.0;

  // seed
  transformed.xy += seed * size;

  // brush
  vec4 brushColor = texture2D(u_brushMap, uv);
  float brush = brushColor.a * (1.0 - outline);
  brush = outline > 0.2 ? brush * 0.5 : brush;
  
  // transforms
  transformed.z += brush * -1000.0;
  transformed.xy += brush * noise * 100.0;

  // map
  vec4 mapColor = texture2D(u_map, tUV);

  // calculate colors
  float saturation = mix(0.5, 1.0, outline) * 1.5;
  vColor = mix(vec3(0.5), mapColor.rgb, saturation);
  vColor = vColor * (1.0 - brush * 0.5);

  // output
  gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  gl_PointSize = size;
}