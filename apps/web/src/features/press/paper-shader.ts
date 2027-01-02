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
  uniform float sheetDistance;
  uniform float reach;
  varying vec2 vPlace;
  varying vec3 vFacing;
  varying float vDepth;

  /** The lamp is in front of the press and above it. */
  const vec3 LAMP = vec3(0.0, 0.35, 0.937);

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

    // The front sheet keeps its full color, and the run behind it is only a little darker.
    float facing = 0.72 + 0.3 * max(dot(normalize(vFacing), LAMP), 0.0);
    float distance = smoothstep(0.0, reach, vDepth - sheetDistance);
    float light = facing * (1.0 - 0.45 * distance);
    gl_FragColor = vec4(color * mix(1.0, light, shade), 1.0);
  }
`;
