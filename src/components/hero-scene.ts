import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const COLORS = {
  teal: 0x0d9488,
  tealDark: 0x0f766e,
  mint: 0x5eead4,
  orange: 0xf97316,
  yellow: 0xfde68a,
  indigo: 0x6366f1,
  lavender: 0xc7d2fe,
  white: 0xffffff,
  silver: 0xcbd5e1,
};

const material = (color: number, roughness = 0.3, metalness = 0.05) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat: 0.6, clearcoatRoughness: 0.25 });

function mesh(geometry: THREE.BufferGeometry, color: number, x = 0, y = 0, z = 0) {
  const result = new THREE.Mesh(geometry, material(color));
  result.position.set(x, y, z);
  return result;
}

function cross(size: number, depth: number, color: number) {
  const group = new THREE.Group();
  const arm = size / 3;
  group.add(mesh(new RoundedBoxGeometry(size, arm, depth, 3, depth / 3), color));
  group.add(mesh(new RoundedBoxGeometry(arm, size, depth, 3, depth / 3), color));
  return group;
}

function capsule(first: number, second: number) {
  const group = new THREE.Group();
  const radius = 0.27;
  const half = 0.36;
  for (const [color, direction] of [[first, 1], [second, -1]]) {
    const side = new THREE.Group();
    side.add(mesh(new THREE.CylinderGeometry(radius, radius, half, 32, 1, true), color, 0, half / 2));
    side.add(mesh(new THREE.SphereGeometry(radius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), color, 0, half));
    if (direction < 0) side.rotation.z = Math.PI;
    group.add(side);
  }
  return group;
}

function bottle() {
  const group = new THREE.Group();
  const profile = [[0, -1.35], [0.82, -1.35], [0.95, -1.22], [0.95, 0.75], [0.84, 0.98], [0.58, 1.12], [0.58, 1.3]];
  group.add(mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 64), COLORS.mint));
  group.add(mesh(new THREE.CylinderGeometry(0.97, 0.97, 1.2, 64, 1, true), COLORS.white, 0, -0.25));
  group.add(mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.48, 48), COLORS.tealDark, 0, 1.5));
  const label = cross(0.72, 0.12, COLORS.orange);
  label.position.set(0, -0.25, 0.98);
  group.add(label);
  return group;
}

function tablet(color: number) {
  const group = new THREE.Group();
  const profile = [[0, -0.13], [0.34, -0.12], [0.43, -0.07], [0.43, 0.07], [0.34, 0.12], [0, 0.13]];
  group.add(mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48), color));
  group.add(mesh(new THREE.BoxGeometry(0.66, 0.015, 0.045), COLORS.silver, 0, 0.13));
  return group;
}

function blisterStrip() {
  const group = new THREE.Group();
  group.add(mesh(new RoundedBoxGeometry(1.7, 1.15, 0.12, 3, 0.05), COLORS.silver));
  for (const x of [-0.5, 0, 0.5]) {
    for (const y of [-0.27, 0.27]) {
      const pill = mesh(new THREE.SphereGeometry(0.19, 32, 16), COLORS.white, x, y, 0.06);
      pill.scale.z = 0.6;
      group.add(pill);
    }
  }
  return group;
}

/** Draws the scene into the container and returns a cleanup function. Throws if WebGL is unavailable. */
export function mountHeroScene(container: HTMLElement, reducedMotion: boolean) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.className = "absolute inset-0 h-full w-full";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1.5, 0.1, 100);
  camera.position.set(0, 0, 9.5);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x134e4a, 1.8));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(3, 5, 6);
  scene.add(sun);
  const warm = new THREE.PointLight(COLORS.orange, 25);
  warm.position.set(-4, -1, 3);
  scene.add(warm);

  const world = new THREE.Group();
  scene.add(world);

  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(2.55, 64),
    new THREE.MeshBasicMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.18 }),
  );
  halo.position.z = -1.8;
  world.add(halo);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.9, 0.025, 12, 120),
    new THREE.MeshBasicMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.5 }),
  );
  ring.rotation.x = 1.25;
  world.add(ring);

  const centre = bottle();
  world.add(centre);

  // [object, x, y, z, tilt, spin speed]
  const floating: [THREE.Object3D, number, number, number, number, number][] = [
    [capsule(COLORS.indigo, COLORS.lavender), -2.3, 1.35, 0.4, 0.9, 0.7],
    [capsule(COLORS.orange, COLORS.yellow), 2.25, 1.25, 0.2, -0.8, -0.6],
    [capsule(COLORS.teal, COLORS.white), 1.65, -1.5, 1.2, 1.25, 0.9],
    [tablet(COLORS.white), -1.55, -1.55, 1.1, 0.5, 0.8],
    [tablet(COLORS.yellow), 2.9, -0.25, -0.4, -0.4, -0.7],
    [blisterStrip(), -2.55, -0.25, -0.2, 0.25, 0],
    [cross(0.85, 0.28, COLORS.orange), 0.9, 2.05, -0.5, 0.15, 0.5],
  ];
  for (const [object, x, y, z, tilt] of floating) {
    object.position.set(x, y, z);
    object.rotation.z = tilt;
    world.add(object);
  }

  const pointer = new THREE.Vector2();
  const onPointerMove = (event: PointerEvent) => {
    pointer.set(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
  };

  function draw(milliseconds: number) {
    const t = milliseconds / 1000;
    world.rotation.y += (pointer.x * 0.5 - world.rotation.y) * 0.05;
    world.rotation.x += (pointer.y * 0.25 - world.rotation.x) * 0.05;
    centre.rotation.y = Math.sin(t * 0.6) * 0.55;
    centre.position.y = Math.sin(t * 1.2) * 0.08;
    ring.rotation.z = t * 0.15;
    floating.forEach(([object, , y, , tilt, spin], i) => {
      object.position.y = y + Math.sin(t * 1.3 + i * 1.7) * 0.16;
      if (spin) {
        object.rotation.x = t * spin;
        object.rotation.y = t * spin * 0.6;
      } else {
        object.rotation.y = Math.sin(t * 0.8) * 0.6;
        object.rotation.z = tilt;
      }
    });
    renderer.render(scene, camera);
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw(reducedMotion ? 0 : performance.now());
  });
  resize.observe(container);

  // Animate only while on screen, and never for people who ask for reduced motion.
  const visibility = new IntersectionObserver(([entry]) => {
    if (!reducedMotion) renderer.setAnimationLoop(entry.isIntersecting ? draw : null);
  });
  visibility.observe(container);
  if (!reducedMotion) window.addEventListener("pointermove", onPointerMove);

  return () => {
    renderer.setAnimationLoop(null);
    resize.disconnect();
    visibility.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      (object.material as THREE.Material).dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
