import {
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshPhongMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { mix } from '@/features/motion/easing';
import { PAPER_FRAGMENT_SHADER, PAPER_VERTEX_SHADER } from './paper-shader';

export interface PressSize {
  width: number;
  height: number;
}

export interface PressFrame {
  /** From 0, low over the running paper, to 1, facing the front sheet. */
  view: number;
  /** How far the camera stands back from the sheet, from 0 to 1. */
  distance?: number;
  /** Side of the press that the camera is on, from 1, the right, to -1, the left. */
  side?: number;
  /** Position on the roll, in pixels, at the top of the screen. */
  travel: number;
  /** Length of the motion blur, in pixels. */
  blur?: number;
}

/** Painted pages on the graphics card. */
export interface PressRoll {
  texture: CanvasTexture;
  /** Height of the whole roll, in pixels. */
  length: number;
}

const BLACK = new Color('#0c0b0a');
const FIELD_OF_VIEW = 35;
const ROLLER_RADIUS = 34;
const SHEET_ROWS = 260;

/** Pages between the front sheet and the one that hangs behind the press. */
const BACK_SHEET_LEAD = 2;

/**
 * A web press in 3D. The paper comes from the back, bends over a roller, and hangs
 * in front of the camera. One unit is one CSS pixel, so the last frame of a run
 * lines up with the real page.
 */
export class PressScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly paper: ShaderMaterial;
  private readonly positions: CatmullRomCurve3;
  private readonly targets: CatmullRomCurve3;
  private readonly sheetDistance: number;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly size: PressSize,
  ) {
    const { width, height } = size;

    this.renderer = new WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(BLACK);

    this.sheetDistance = height / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    this.camera = new PerspectiveCamera(FIELD_OF_VIEW, width / height, 5, height * 12);

    this.paper = new ShaderMaterial({
      vertexShader: PAPER_VERTEX_SHADER,
      fragmentShader: PAPER_FRAGMENT_SHADER,
      uniforms: {
        roll: { value: null },
        rollLength: { value: height },
        travel: { value: 0 },
        blur: { value: 0 },
        shade: { value: 1 },
        reach: { value: height * 5 },
      },
      side: 2,
    });

    this.scene.add(new Mesh(this.createSheet(), this.paper));
    this.addRollers();
    this.addLights();

    const sheet = this.sheetDistance;
    this.positions = new CatmullRomCurve3([
      new Vector3(0, height * 0.86, height * 0.35),
      new Vector3(width * 0.34, height * 1.05, height * 1.1),
      new Vector3(width * 0.2, height * 0.35, sheet * 1.35),
      new Vector3(0, 0, sheet),
    ]);
    this.targets = new CatmullRomCurve3([
      new Vector3(0, height * 0.72, -height * 2),
      new Vector3(0, height * 0.45, -height * 0.5),
      new Vector3(0, height * 0.08, 0),
      new Vector3(0, 0, 0),
    ]);
  }

  /** Loads painted pages. `length` is the height of the whole roll in pixels. */
  createRoll(pages: HTMLCanvasElement, length: number): PressRoll {
    const texture = new CanvasTexture(pages);
    texture.wrapT = RepeatWrapping;
    texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.renderer.initTexture(texture);
    return { texture, length };
  }

  showRoll({ texture, length }: PressRoll): void {
    this.uniforms.roll.value = texture;
    this.uniforms.rollLength.value = length;
  }

  /** Puts other pages on the press and drops the ones before. */
  setRoll(pages: HTMLCanvasElement, length: number): void {
    this.uniforms.roll.value?.dispose();
    this.showRoll(this.createRoll(pages, length));
  }

  /** Hangs a second sheet behind the rollers, which fills the dark above them. */
  addBackSheet(): void {
    const { width, height } = this.size;
    const material = this.paper.clone();
    material.uniforms = {
      ...this.paper.uniforms,
      travel: { value: height * BACK_SHEET_LEAD },
      reach: { value: height * 1.6 },
    };

    const sheet = new PlaneGeometry(width, height);
    const uv = sheet.getAttribute('uv');

    for (let index = 0; index < uv.count; index += 1) {
      uv.setY(index, (1 - uv.getY(index)) * height);
    }

    const mesh = new Mesh(sheet, material);
    mesh.position.set(0, this.rollerHeight + height * 0.62, -height * 1.25);
    this.scene.add(mesh);
  }

  render({ view, travel, distance = 0, side = 1, blur = 0 }: PressFrame): void {
    this.positions.getPoint(view, this.camera.position);
    this.camera.position.x *= side;
    this.camera.position.z += distance * this.sheetDistance * 0.18;
    this.camera.lookAt(this.targets.getPoint(view));

    this.uniforms.travel.value = travel;
    this.uniforms.blur.value = blur;
    this.uniforms.shade.value = mix(1, 0, view ** 4);
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.uniforms.roll.value?.dispose();
    this.scene.traverse((object) => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private get uniforms() {
    return this.paper.uniforms as {
      roll: { value: CanvasTexture | null };
      rollLength: { value: number };
      travel: { value: number };
      blur: { value: number };
      shade: { value: number };
    };
  }

  private get rollerHeight(): number {
    return this.size.height * 0.62;
  }

  /** Bends a flat plane along the path that the paper takes through the press. */
  private createSheet(): PlaneGeometry {
    const { width, height } = this.size;
    const sheet = new PlaneGeometry(width, 1, 1, SHEET_ROWS);
    const points = sheet.getAttribute('position');
    const uv = sheet.getAttribute('uv');
    const start = height * 1.6;
    const end = -height * 5;

    for (let index = 0; index < points.count; index += 1) {
      const row = Math.floor(index / 2) / SHEET_ROWS;
      const along = this.placeRow(row, start, end);
      const [y, z] = this.followPath(along);
      points.setXYZ(index, points.getX(index), y, z);
      uv.setY(index, along);
    }

    sheet.computeVertexNormals();
    return sheet;
  }

  /** Puts a third of the rows on the bend, where the paper needs them. */
  private placeRow(row: number, start: number, end: number): number {
    const bendStart = this.size.height / 2 - this.rollerHeight;
    const bendEnd = bendStart - (ROLLER_RADIUS * Math.PI) / 2;

    if (row < 1 / 3) {
      return mix(start, bendStart, row * 3);
    }

    return row < 2 / 3
      ? mix(bendStart, bendEnd, row * 3 - 1)
      : mix(bendEnd, end, row * 3 - 2);
  }

  /** Height and depth of the paper at a distance below the top of the screen. */
  private followPath(along: number): [number, number] {
    const bendStart = this.size.height / 2 - this.rollerHeight;
    const angle = (bendStart - along) / ROLLER_RADIUS;

    if (angle <= 0) {
      return [this.size.height / 2 - along, 0];
    }

    if (angle < Math.PI / 2) {
      return [
        this.rollerHeight + Math.sin(angle) * ROLLER_RADIUS,
        (Math.cos(angle) - 1) * ROLLER_RADIUS,
      ];
    }

    const beyond = (angle - Math.PI / 2) * ROLLER_RADIUS;
    return [this.rollerHeight + ROLLER_RADIUS, -ROLLER_RADIUS - beyond];
  }

  private addRollers(): void {
    const { width, height } = this.size;
    const steel = new MeshPhongMaterial({
      color: '#57524a',
      specular: '#fffaf0',
      shininess: 38,
    });
    const roller = new CylinderGeometry(
      ROLLER_RADIUS - 2,
      ROLLER_RADIUS - 2,
      width * 1.14,
      40,
    );
    roller.rotateZ(Math.PI / 2);

    for (const depth of [0, 0.8, 1.6, 2.4, 3.2]) {
      const mesh = new Mesh(roller, steel);
      mesh.position.set(0, this.rollerHeight, -ROLLER_RADIUS - depth * height);
      this.scene.add(mesh);
    }
  }

  private addLights(): void {
    const { width, height } = this.size;
    const lamp = new DirectionalLight('#ffffff', 2.4);
    lamp.position.set(-width * 0.2, height * 2, height * 1.2);
    this.scene.add(lamp, new HemisphereLight('#8f8b84', '#0c0b0a', 0.6));
  }
}
