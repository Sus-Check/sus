import {
  CanvasTexture,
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
  WebGLRenderer,
} from 'three';
import { PaperPath, type Roller } from './paper-path';
import { PAPER_FRAGMENT_SHADER, PAPER_VERTEX_SHADER } from './paper-shader';
import {
  FIELD_OF_VIEW,
  getSheetDistance,
  PressCamera,
  ROLLER_LENGTH,
  type CameraView,
} from './press-camera';

export interface PressSize {
  width: number;
  height: number;
}

export interface PressFrame extends CameraView {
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

/** Keeps the steel just under the paper. */
const PAPER_GAP = 2;

/**
 * A web press in 3D. The paper comes down at the back, runs forward between two
 * rollers, and hangs in front of the camera. One unit is one CSS pixel, so the last frame of a run
 * lines up with the real page.
 */
export class PressScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly paper: ShaderMaterial;
  private readonly path: PaperPath;
  private readonly pressCamera: PressCamera;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly size: PressSize,
  ) {
    const { width, height } = size;

    this.renderer = new WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(BLACK);

    this.path = new PaperPath(height);
    this.pressCamera = new PressCamera(size, this.path);
    this.camera = new PerspectiveCamera(
      FIELD_OF_VIEW,
      width / height,
      height / 10,
      height * 12,
    );

    this.paper = new ShaderMaterial({
      vertexShader: PAPER_VERTEX_SHADER,
      fragmentShader: PAPER_FRAGMENT_SHADER,
      uniforms: {
        roll: { value: null },
        rollLength: { value: height },
        travel: { value: 0 },
        blur: { value: 0 },
        shade: { value: 1 },
        sheetDistance: { value: getSheetDistance(height) },
        reach: { value: height * 3 },
      },
      side: 2,
    });

    this.scene.add(new Mesh(this.createSheet(), this.paper));
    this.addRollers();
    this.addLights();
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

  render({ travel, blur = 0, ...cameraView }: PressFrame): void {
    const { position, target } = this.pressCamera.getPose(cameraView);
    this.camera.position.set(...position);
    this.camera.lookAt(...target);

    this.uniforms.travel.value = travel;
    this.uniforms.blur.value = blur;
    this.uniforms.shade.value = 1 - cameraView.view ** 4;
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

  /** Bends a flat plane along the path that the paper takes through the press. */
  private createSheet(): PlaneGeometry {
    const rows = this.path.getRows();
    const sheet = new PlaneGeometry(this.size.width, 1, 1, rows.length - 1);
    const points = sheet.getAttribute('position');
    const normals = sheet.getAttribute('normal');
    const uv = sheet.getAttribute('uv');

    for (let index = 0; index < points.count; index += 1) {
      const place = rows[Math.floor(index / 2)] as number;
      const { y, z, normalY, normalZ } = this.path.getPoint(place);
      points.setXYZ(index, points.getX(index), y, z);
      normals.setXYZ(index, 0, normalY, normalZ);
      uv.setY(index, place);
    }

    return sheet;
  }

  private addRollers(): void {
    const steel = new MeshPhongMaterial({
      color: '#57524a',
      specular: '#b8b2a6',
      shininess: 38,
    });

    this.addRoller(this.path.frontRoller, steel);
    this.addRoller(this.path.backRoller, steel);
  }

  private addRoller({ y, z, radius }: Roller, steel: MeshPhongMaterial): void {
    const size = radius - PAPER_GAP;
    const length = this.size.width * ROLLER_LENGTH;
    const roller = new CylinderGeometry(size, size, length, 64);
    roller.rotateZ(Math.PI / 2);

    const mesh = new Mesh(roller, steel);
    mesh.position.set(0, y, z);
    this.scene.add(mesh);
  }

  private addLights(): void {
    const { width, height } = this.size;
    const lamp = new DirectionalLight('#ffffff', 2.4);
    lamp.position.set(-width * 0.2, height * 2, height * 1.2);
    this.scene.add(lamp, new HemisphereLight('#8f8b84', '#0c0b0a', 0.6));
  }
}
