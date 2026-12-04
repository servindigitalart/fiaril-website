// Shared studio for the 3D visuals (the home's scroll-led stage, offline renders), so all read the same:
// physically based materials lit by a neutral room environment, a key light and a cool rim.
import {
  ACESFilmicToneMapping, Box3, DirectionalLight, HalfFloatType, Mesh, PerspectiveCamera, PMREMGenerator,
  Scene, SRGBColorSpace, Vector3, WebGLRenderer, WebGLRenderTarget, type Material, type Object3D, type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Studio {
  renderer: WebGLRenderer; scene: Scene; camera: PerspectiveCamera;
  /**
   * The room environment as separate steps, for callers that yield between them: compiling the room's three
   * shader programs one by one, then the PMREM bake itself (render + blur). Done in one go it was the largest
   * start-up task left (185–300 ms on an integrated GPU, almost all of it synchronous shader compilation).
   */
  environment(): (() => void)[];
  dispose(): void;
}

/** First stage: the WebGL context, lights and camera only. */
export function createStudio(canvas: HTMLCanvasElement, opts: { dpr: number; preserve?: boolean }): Studio {
  // 'default', not 'high-performance': on dual-GPU Macs the latter wakes the discrete GPU inside getContext,
  // a 600–670 ms main-thread stall measured in the audit; these small scenes do not need it.
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve, powerPreference: 'default' });
  renderer.setPixelRatio(opts.dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  let env: Texture | null = null;

  const key = new DirectionalLight(0xffffff, 2.4); key.position.set(2.5, 3.2, 3); scene.add(key);
  const rim = new DirectionalLight(0xcfe0f0, 1.6); rim.position.set(-3, 1.5, -2.5); scene.add(rim);

  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 0, 8);

  return {
    renderer, scene, camera,
    environment() {
      if (env) return [];
      const room = new RoomEnvironment();
      // PMREM renders the room into a render target: compiling against one gives the same program keys
      // (no tone mapping, linear output), so the bake later finds its programs ready. Lights stay visible
      // throughout, because the light count is part of every key.
      const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
      const only = (pick: (m: Mesh) => boolean) => () => {
        const meshes = room.children.filter((c) => (c as Mesh).isMesh) as Mesh[], was = meshes.map((m) => m.visible);
        meshes.forEach((m) => (m.visible = pick(m)));
        renderer.setRenderTarget(target); renderer.compile(room, camera); renderer.setRenderTarget(null);
        meshes.forEach((m, i) => (m.visible = was[i]));
      };
      const kind = (m: Mesh) => (m as Mesh & { isInstancedMesh?: boolean }).isInstancedMesh ? 'instanced' : (m.material as Material).type;
      return [
        only((m) => kind(m) === 'MeshStandardMaterial'),
        only((m) => kind(m) === 'instanced'),
        only((m) => kind(m) === 'MeshLambertMaterial'),
        () => {
          const pmrem = new PMREMGenerator(renderer);
          env = pmrem.fromScene(room, 0.04).texture;
          scene.environment = env;
          pmrem.dispose(); room.dispose(); target.dispose();
        },
      ];
    },
    dispose() {
      env?.dispose();
      scene.traverse((o) => { const m = o as Mesh; if (m.isMesh) { m.geometry.dispose(); [m.material].flat().forEach((x) => x.dispose()); } });
      renderer.dispose();
    },
  };
}

/** Frame an object: centre it and place the camera so its bounding sphere fills `fill` of the view. */
export function frame(camera: PerspectiveCamera, obj: Object3D, fill = 0.82) {
  const box = new Box3().setFromObject(obj), c = box.getCenter(new Vector3()), r = box.getSize(new Vector3()).length() / 2;
  obj.position.sub(c);
  const fov = (camera.fov * Math.PI) / 180, fovH = 2 * Math.atan(Math.tan(fov / 2) * camera.aspect);
  camera.position.set(0, 0, r / Math.sin(Math.min(fov, fovH) / 2) / fill);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
}
