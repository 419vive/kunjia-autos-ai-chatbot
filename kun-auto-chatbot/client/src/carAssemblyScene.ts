/** Desktop-only three.js scene. Loaded on demand; never imported by the main entry. */

import {
  ACESFilmicToneMapping,
  Box3,
  CircleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  EquirectangularReflectionMapping,
  Group,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Plane,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { ASSEMBLY_BEATS, beatProgress, clamp01 } from "@/lib/carAssembly";

const MODEL_URL = "/models/family-sedan.glb";
const HDR_URL = "/models/studio_small_01_1k.hdr";
const PAINT = new Color("#2c463c");
const FLOOR_CLIP = new Plane(new Vector3(0, -1, 0), 0.012);
const WHEEL_NAME = /^wheel_(FL|FR|RL|RR)$/;
const CHASSIS_NAMES = new Set(["bays", "underbody", "exhaust"]);
const CABIN_NAMES = new Set(["interior", "belts_headrests", "headliner", "pillar_lining", "steering_wheel", "steering_wheel_mesh"]);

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

function ancestorName(node: Object3D, test: (name: string) => boolean): boolean {
  let current: Object3D | null = node;
  while (current) {
    if (test(current.name)) return true;
    current = current.parent;
  }
  return false;
}

function toPhysical(material: MeshStandardMaterial): MeshPhysicalMaterial {
  if ((material as MeshPhysicalMaterial).isMeshPhysicalMaterial) {
    return material as MeshPhysicalMaterial;
  }
  const physical = new MeshPhysicalMaterial({
    name: material.name,
    color: material.color,
    map: material.map,
    metalness: material.metalness,
    roughness: material.roughness,
    metalnessMap: material.metalnessMap,
    roughnessMap: material.roughnessMap,
    normalMap: material.normalMap,
    normalScale: material.normalScale,
    aoMap: material.aoMap,
    aoMapIntensity: material.aoMapIntensity,
    emissive: material.emissive,
    emissiveMap: material.emissiveMap,
    emissiveIntensity: material.emissiveIntensity,
    transparent: material.transparent,
    opacity: material.opacity,
    side: material.side,
  });
  return physical;
}

function prepareMaterials(root: Object3D) {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const source = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const next = source.map((material) => {
      const std = material as MeshStandardMaterial;
      const physical = toPhysical(std);
      const name = physical.name;
      if (name === "paint" || name === "paint_body") {
        physical.map = null;
        physical.color.copy(PAINT);
        physical.metalness = 0.72;
        physical.roughness = 0.22;
        physical.clearcoat = 1;
        physical.clearcoatRoughness = 0.03;
        physical.envMapIntensity = 1.05;
      } else if (name === "glass" || name === "lens" || name === "lens_red") {
        physical.transmission = name === "glass" ? 0.92 : 0.78;
        physical.thickness = name === "glass" ? 0.35 : 0.12;
        physical.ior = 1.5;
        physical.roughness = 0.04;
        physical.metalness = 0;
        physical.transparent = true;
        physical.opacity = 1;
        physical.depthWrite = false;
        if (name === "glass") physical.color.set("#9aada6");
        physical.envMapIntensity = 1.2;
      } else if (name === "leather" || name === "interior" || name === "belt") {
        physical.color.set(name === "leather" ? "#2a2420" : "#1c1b19");
        physical.roughness = name === "leather" ? 0.58 : 0.72;
        physical.metalness = 0;
        physical.sheen = name === "leather" ? 0.35 : 0;
        physical.sheenColor = new Color("#3a322c");
      } else if (name === "tire" || name === "rubber") {
        physical.color.set("#1a1a1b");
        physical.roughness = 0.86;
        physical.metalness = 0;
      } else if (name === "rim_paint" || name === "rim_machined") {
        physical.metalness = 0.92;
        physical.roughness = name === "rim_machined" ? 0.22 : 0.34;
        physical.color.set(name === "rim_machined" ? "#c5c7c8" : "#8d9093");
        physical.envMapIntensity = 1.2;
      } else if (name === "brake_disc") {
        physical.metalness = 0.82;
        physical.roughness = 0.4;
        physical.color.set("#6a6660");
      } else if (name === "caliper") {
        physical.metalness = 0.48;
        physical.roughness = 0.4;
        physical.color.set("#2c2e30");
      } else if (name === "chassis" || name === "spring") {
        physical.color.set(name === "chassis" ? "#4a4e52" : "#2c3140");
        physical.metalness = name === "chassis" ? 0.58 : 0.42;
        physical.roughness = 0.46;
      } else if (name.startsWith("chrome")) {
        physical.metalness = 1;
        physical.roughness = 0.08;
        physical.color.set("#e4e6e7");
        physical.envMapIntensity = 1.25;
      } else if (name === "mirror_glass") {
        physical.metalness = 1;
        physical.roughness = 0.04;
      }
      return physical;
    });
    mesh.material = Array.isArray(mesh.material) ? next : next[0];
    if (ancestorName(mesh, (name) => name === "bays" || name === "underbody")) {
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of materials) {
        const physical = material as MeshPhysicalMaterial;
        if (physical.name === "trim_matte" || physical.name === "rubber") {
          physical.color.set(physical.name === "rubber" ? "#2a2c2e" : "#3f4448");
          physical.metalness = 0.35;
          physical.roughness = 0.52;
        }
      }
    }
  });
}

function pairCalipers(root: Object3D) {
  for (const corner of ["FL", "FR", "RL", "RR"] as const) {
    const wheel = root.getObjectByName(`wheel_${corner}`);
    const caliper = root.getObjectByName(`caliper_${corner}`);
    if (wheel && caliper) wheel.attach(caliper);
  }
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
  pairCalipers(root);

  const meshes: Mesh[] = [];
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    if (ancestorName(mesh, (name) => WHEEL_NAME.test(name))) return;
    meshes.push(mesh);
  });

  for (const mesh of meshes) {
    if (ancestorName(mesh, (name) => CHASSIS_NAMES.has(name))) chassis.attach(mesh);
    else if (
      ancestorName(mesh, (name) => CABIN_NAMES.has(name) || /glass/i.test(name)) ||
      materialName(mesh) === "glass"
    ) {
      cabin.attach(mesh);
    } else body.attach(mesh);
  }

  const wheels: Object3D[] = [];
  root.traverse((node) => {
    if (WHEEL_NAME.test(node.name)) wheels.push(node);
  });

  parts.push({
    object: chassis,
    rest: chassis.position.clone(),
    explode: new Vector3(0, 0, 0),
    window: null,
  });

  const world = new Vector3();
  wheels.forEach((wheel) => {
    wheel.getWorldPosition(world);
    const side = world.x >= 0 ? 1 : -1;
    const front = world.z < 0 ? -1 : 1;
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
function reflectionFade(mesh: Object3D, materialName: string): number {
  if (ancestorName(mesh, (name) => name === "chassis" || name === "cabin")) return 0;
  if (/glass|leather|interior|belt|screen|fabric|chassis|spring|exhaust/.test(materialName)) return 0;
  return 0.012;
}

function copyPose(from: Object3D, to: Object3D) {
  to.position.copy(from.position);
  to.quaternion.copy(from.quaternion);
  to.scale.copy(from.scale);
  to.visible = from.visible;
  const fromMesh = from as Mesh;
  const toMesh = to as Mesh;
  if (fromMesh.isMesh && toMesh.isMesh) {
    const source = Array.isArray(fromMesh.material) ? fromMesh.material : [fromMesh.material];
    const target = Array.isArray(toMesh.material) ? toMesh.material : [toMesh.material];
    source.forEach((material, index) => {
      const mirrored = target[index];
      if (!material || !mirrored) return;
      mirrored.opacity = material.opacity * reflectionFade(fromMesh, mirrored.name);
      mirrored.transparent = true;
    });
  }
  for (let i = 0; i < from.children.length; i += 1) {
    copyPose(from.children[i], to.children[i]);
  }
}

function makeReflection(car: Object3D): Object3D {
  const reflection = car.clone(true);
  reflection.scale.y = -1;
  reflection.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mesh.material = materials.map((material) => {
      const cloned = material.clone();
      cloned.transparent = true;
      cloned.opacity = reflectionFade(mesh, cloned.name);
      cloned.depthWrite = false;
      cloned.depthTest = true;
      cloned.side = DoubleSide;
      cloned.clippingPlanes = [FLOOR_CLIP];
      if ("transmission" in cloned) cloned.transmission = 0;
      return cloned;
    });
    mesh.material = materials.length === 1 ? mesh.material[0] : mesh.material;
    mesh.renderOrder = 1;
  });
  return reflection;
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
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 40);
  const hemi = new HemisphereLight(0xf8f6f1, 0xcfc6b6, 1.05);
  const key = new DirectionalLight(0xfff6e8, 1.45);
  key.position.set(4.2, 6.4, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  key.shadow.camera.updateProjectionMatrix();
  const fill = new DirectionalLight(0xfff8ee, 0.55);
  fill.position.set(-3.6, 2.4, 4.8);
  scene.add(hemi, key, fill);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const pmrem = new PMREMGenerator(renderer);

  const shadow = new Mesh(
    new CircleGeometry(2.8, 48),
    new ShadowMaterial({ opacity: 0.22, toneMapped: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.003;
  shadow.receiveShadow = true;
  shadow.renderOrder = 2;
  scene.add(shadow);

  let env: ReturnType<PMREMGenerator["fromEquirectangular"]>["texture"] | null = null;

  const disposeGpu = () => {
    env?.dispose();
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

  let gltf;
  let hdr;
  try {
    [gltf, hdr] = await Promise.all([
      loader.loadAsync(MODEL_URL),
      new HDRLoader().loadAsync(HDR_URL),
    ]);
  } catch (error) {
    disposeGpu();
    throw error;
  }

  let parts: Part[];
  let carRoot: Object3D;
  let reflection: Object3D;
  try {
    hdr.mapping = EquirectangularReflectionMapping;
    env = pmrem.fromEquirectangular(hdr).texture;
    hdr.dispose();
    scene.environment = env;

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
    carRoot = car;
    reflection = makeReflection(car);
    scene.add(reflection);
    copyPose(carRoot, reflection);
    reflection.scale.y = -1;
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
    const radius = 7.6;
    camera.position.set(Math.sin(orbit) * radius, 1.55 + progress * 0.18, Math.cos(orbit) * radius);
    camera.lookAt(0, 0.48, 0);
    renderer.render(scene, camera);
  };

  resize();
  render();

  return {
    setProgress(next: number) {
      progress = clamp01(next);
      applyParts(parts, progress);
      copyPose(carRoot, reflection);
      reflection.scale.y = -1;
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
