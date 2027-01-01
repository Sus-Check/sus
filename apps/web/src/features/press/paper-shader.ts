export const PAPER_VERTEX_SHADER = `
  varying vec2 vPlace;
  varying vec3 vFacing;
  varying float vDepth;

  void main() {
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    vPlace = uv;
    vFacing = normal;
    vDepth = -seen.z;
    gl_Position = projectionMatrix * seen;
  }
`;

/** Prints the roll on the sheet, smeared along its path while the press runs. */
export const PAPER_FRAGMENT_SHADER = `
  uniform sampler2D roll;
  uniform float rollLength;
  uniform float travel;
  uniform float blur;
  uniform float shade;
  uniform float reach;
  varying vec2 vPlace;
  varying vec3 vFacing;
  varying float vDepth;

  const int SAMPLES = 16;

  vec3 readRoll(float offset) {
    float place = (travel + vPlace.y + offset) / rollLength;
    return texture2D(roll, vec2(vPlace.x, 1.0 - place)).rgb;
  }

  vec3 readSmeared() {
    vec3 color = vec3(0.0);
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);

    for (int index = 0; index < SAMPLES; index += 1) {
      float offset = (float(index) + grain) / float(SAMPLES) - 0.5;
      color += readRoll(offset * blur);
    }

    return color / float(SAMPLES);
  }

  void main() {
    vec3 color = blur > 0.5 ? readSmeared() : readRoll(0.0);

    float light = 0.72 + 0.34 * abs(vFacing.z) - 0.55 * smoothstep(0.0, reach, vDepth);
    gl_FragColor = vec4(color * mix(1.0, light, shade), 1.0);
  }
`;
