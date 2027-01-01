/** Desktop-only three.js scene. Loaded on demand; never imported by the main entry. */

import {
  ACESFilmicToneMapping,
  Box3,
  CircleGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ASSEMBLY_BEATS, beatProgress, clamp01 } from "@/lib/carAssembly";

const MODEL_URL = "/models/demo-sedan.glb";
const CHASSIS = new Set(["dark", "trim", "rubber", "whitewall"]);
const CABIN = new Set(["seat", "interior", "glass"]);
const WHEEL_NAME = /wheel/i;

type Part = {
  object: Object3D;
  rest: Vector3;
  explode: Vector3;
  window: readonly [number, number] | null;
};

export type AssemblyHandle = {
  setProgress: (progress: number) => void;
  resize: () => void;
  dispose: () => void;
};

function materialName(object: Object3D): string {
  const mesh = object as Mesh;
  const material = mesh.material;
  if (!material) return "";
  if (Array.isArray(material)) return material[0]?.name ?? "";
  return material.name ?? "";
}

function prepareMaterials(root: Object3D) {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      const std = material as MeshStandardMaterial;
      if (!std) continue;
      if (std.name === "glass" || std.name === "lens_clear" || std.name === "headlamp" || std.name === "reverse") {
        std.transparent = true;
        std.opacity = std.name === "glass" ? 0.42 : Math.min(std.opacity || 1, 0.55);
        std.depthWrite = false;
      }
      if (std.name === "paint") {
        std.metalness = 0.28;
        std.roughness = 0.38;
      }
    }
  });
}

function underWheel(node: Object3D): boolean {
  let current: Object3D | null = node;
  while (current) {
    if (WHEEL_NAME.test(current.name)) return true;
    current = current.parent;
  }
  return false;
}

function collectParts(root: Object3D): Part[] {
  const parts: Part[] = [];
  const chassis = new Group();
  const cabin = new Group();
  const body = new Group();
  chassis.name = "chassis";
  cabin.name = "cabin";
  body.name = "body";
  root.add(chassis, cabin, body);
  root.updateMatrixWorld(true);

  const bodyMeshes: Mesh[] = [];
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (mesh.isMesh && !underWheel(mesh)) bodyMeshes.push(mesh);
  });

  // attach() keeps the model's parent scale (2.45) and offset; add() would drop them.
  for (const mesh of bodyMeshes) {
    const name = materialName(mesh);
    if (CHASSIS.has(name)) chassis.attach(mesh);
    else if (CABIN.has(name)) cabin.attach(mesh);
    else body.attach(mesh);
  }

  const wheels: Object3D[] = [];
  root.traverse((node) => {
    if (WHEEL_NAME.test(node.name) && node.parent === root) wheels.push(node);
  });

  parts.push({
    object: chassis,
    rest: chassis.position.clone(),
    explode: new Vector3(0, 0, 0),
    window: null,
  });

  wheels.forEach((wheel) => {
    const side = wheel.position.x >= 0 ? 1 : -1;
    const front = wheel.position.z < 0 ? -1 : 1;
    parts.push({
      object: wheel,
      rest: wheel.position.clone(),
      explode: new Vector3(side * 1.25, 0.04, front * 0.18),
      window: ASSEMBLY_BEATS.wheels,
    });
  });

  parts.push({
    object: cabin,
    rest: cabin.position.clone(),
    explode: new Vector3(0, 0.85, 0),
    window: ASSEMBLY_BEATS.cabin,
  });

  parts.push({
    object: body,
    rest: body.position.clone(),
    explode: new Vector3(0, 1.15, 0.2),
    window: ASSEMBLY_BEATS.body,
  });

  return parts;
}

function clonePartMaterials(parts: Part[]) {
  for (const part of parts) {
    part.object.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((material) => material.clone())
        : mesh.material.clone();
    });
  }
}

function applyParts(parts: Part[], progress: number) {
  const p = clamp01(progress);
  for (const part of parts) {
    const local = part.window ? beatProgress(p, part.window) : 1;
    part.object.position.lerpVectors(
      part.rest.clone().add(part.explode),
      part.rest,
      local,
    );
    part.object.visible = local > 0.001;
    part.object.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of materials) {
        if (!material) continue;
        material.transparent = material.transparent || local < 0.999;
        if (material.userData.baseOpacity == null) {
          material.userData.baseOpacity = material.opacity;
        }
        material.opacity = (material.userData.baseOpacity as number) * local;
      }
    });
  }
}

export async function mountCarAssembly(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
): Promise<AssemblyHandle> {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.setClearColor(new Color("#F8F6F1"), 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 40);
  const hemi = new HemisphereLight(0xf8f6f1, 0xcfc6b6, 1.05);
  const key = new DirectionalLight(0xfff6e8, 1.35);
  key.position.set(4.2, 6.4, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(hemi, key);

  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;

  const shadow = new Mesh(
    new CircleGeometry(2.4, 48),
    new ShadowMaterial({ opacity: 0.18 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  shadow.receiveShadow = true;
  scene.add(shadow);

  const disposeGpu = () => {
    env.dispose();
    pmrem.dispose();
    renderer.dispose();
    scene.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of materials) material?.dispose();
    });
  };

  const loader = new GLTFLoader();
  let gltf;
  try {
    gltf = await loader.loadAsync(MODEL_URL);
  } catch (error) {
    disposeGpu();
    throw error;
  }
  let parts: Part[];
  try {
    const car = gltf.scene;
    prepareMaterials(car);

    const box = new Box3().setFromObject(car);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    car.position.sub(center);
    car.position.y += size.y / 2;
    scene.add(car);

    parts = collectParts(car);
    clonePartMaterials(parts);
    applyParts(parts, 0);
  } catch (error) {
    disposeGpu();
    throw error;
  }

  let progress = 0;
  let disposed = false;

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const render = () => {
    if (disposed) return;
    const orbit = progress * Math.PI * 0.55;
    const radius = 7.4;
    camera.position.set(Math.sin(orbit) * radius, 1.48 + progress * 0.22, Math.cos(orbit) * radius);
    camera.lookAt(0, 0.58, 0);
    renderer.render(scene, camera);
  };

  resize();
  render();

  return {
    setProgress(next: number) {
      progress = clamp01(next);
      applyParts(parts, progress);
      render();
    },
    resize() {
      resize();
      render();
    },
    dispose() {
      disposed = true;
      disposeGpu();
    },
  };
}
