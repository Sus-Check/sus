import { createProgram, uploadTexture } from './web-gl';

export interface HalftonePlates {
  ink: HTMLCanvasElement;
  color: HTMLCanvasElement;
}

export interface HalftoneInks {
  ink: [number, number, number];
  color: [number, number, number];
}

interface PrintJob {
  plates: HalftonePlates;
  inks: HalftoneInks;
  /** From 0, no ink, to 1, fully printed. */
  strength: number;
  scale: number;
  /** Distance between dots, in CSS pixels. */
  pitch: number;
}

const VERTEX_SHADER = `
  attribute vec2 corner;
  varying vec2 place;

  void main() {
    place = vec2(corner.x + 1.0, 1.0 - corner.y) / 2.0;
    gl_Position = vec4(corner, 0.0, 1.0);
  }
`;

/** Turns the darkness of each plate into round dots on a turned grid. */
const FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D inkPlate;
  uniform sampler2D colorPlate;
  uniform vec2 size;
  uniform float pitch;
  uniform float strength;
  uniform vec3 ink;
  uniform vec3 color;
  varying vec2 place;

  float printDots(sampler2D plate, float angle) {
    mat2 turn = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
    vec2 grid = turn * (place * size) / pitch;
    vec2 center = floor(grid) + 0.5;
    vec2 source = (center * pitch) * turn / size;
    float tone = texture2D(plate, source).a * strength;
    float radius = sqrt(tone) * 0.74;
    float edge = 0.9 / pitch;
    return smoothstep(radius + edge, radius - edge, distance(grid, center)) * step(0.004, tone);
  }

  void main() {
    float colorDots = printDots(colorPlate, 1.309);
    float inkDots = printDots(inkPlate, 0.785);
    float alpha = max(colorDots, inkDots);
    gl_FragColor = vec4(mix(color * colorDots, ink, inkDots), alpha);
  }
`;

/** One WebGL canvas that prints every halftone picture on the page. */
class HalftonePrinter {
  private readonly canvas = document.createElement('canvas');
  private readonly gl: WebGLRenderingContext;
  private readonly program: WebGLProgram;
  private readonly textures: [WebGLTexture, WebGLTexture];

  constructor() {
    const gl = this.canvas.getContext('webgl', { premultipliedAlpha: true });

    if (!gl) {
      throw new Error('WebGL is not available.');
    }

    this.gl = gl;
    this.program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    this.textures = [gl.createTexture(), gl.createTexture()];
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }

  print(target: HTMLCanvasElement, job: PrintJob): void {
    const { gl, program, canvas } = this;
    const { width, height } = target;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    uploadTexture(gl, { unit: 0, texture: this.textures[0], image: job.plates.ink });
    uploadTexture(gl, { unit: 1, texture: this.textures[1], image: job.plates.color });

    gl.uniform1i(gl.getUniformLocation(program, 'inkPlate'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'colorPlate'), 1);
    gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
    gl.uniform1f(gl.getUniformLocation(program, 'pitch'), job.pitch * job.scale);
    gl.uniform1f(gl.getUniformLocation(program, 'strength'), job.strength);
    gl.uniform3fv(gl.getUniformLocation(program, 'ink'), job.inks.ink);
    gl.uniform3fv(gl.getUniformLocation(program, 'color'), job.inks.color);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const context = target.getContext('2d');
    context?.clearRect(0, 0, width, height);
    context?.drawImage(canvas, 0, 0);
  }
}

let printer: HalftonePrinter | null | undefined;

/** Returns null in a browser without WebGL. */
export function getHalftonePrinter(): HalftonePrinter | null {
  if (printer === undefined) {
    try {
      printer = new HalftonePrinter();
    } catch {
      printer = null;
    }
  }

  return printer;
}
