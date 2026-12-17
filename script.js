import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const container = document.querySelector("#scene");

// Initialisation de la scène, de la caméra et du rendu plein écran.
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf3f1eb);

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0, 11);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// Lumières sobres pour conserver des volumes noirs nettes.
const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
keyLight.position.set(-4, 6, 8);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 1.2);
rimLight.position.set(5, -3, 4);
scene.add(rimLight);

scene.add(new THREE.AmbientLight(0xffffff, 0.55));

const sculpture = new THREE.Group();
scene.add(sculpture);

const matteBlack = new THREE.MeshStandardMaterial({
  color: 0x171717,
  roughness: 0.68,
  metalness: 0.08,
});

const accent = new THREE.MeshStandardMaterial({
  color: 0xed5a35,
  roughness: 0.58,
  metalness: 0.05,
});

// Corps principal : une torsade géométrique composée de formes simples.
const torus = new THREE.Mesh(
  new THREE.TorusGeometry(2.05, 0.18, 16, 100),
  matteBlack
);
torus.rotation.set(0.9, 0.25, -0.35);
sculpture.add(torus);

const torusInner = new THREE.Mesh(
  new THREE.TorusGeometry(1.18, 0.11, 12, 80),
  accent
);
torusInner.rotation.set(-0.65, 0.9, 0.15);
sculpture.add(torusInner);

const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.88, 1),
  matteBlack
);
core.position.set(0.1, -0.05, 0.15);
core.scale.set(1.18, 1.18, 1.18);
sculpture.add(core);

// Accents périphériques animés individuellement.
const orbiters = [];

function addOrbiter(geometry, material, position, scale = 1) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.scale.setScalar(scale);
  sculpture.add(mesh);
  orbiters.push(mesh);
  return mesh;
}

const sphere = addOrbiter(
  new THREE.SphereGeometry(0.34, 24, 24),
  accent,
  new THREE.Vector3(-2.15, 1.15, 0.45)
);

const cube = addOrbiter(
  new THREE.BoxGeometry(0.62, 0.62, 0.62),
  matteBlack,
  new THREE.Vector3(1.95, -1.25, 0.3)
);
cube.rotation.set(0.4, 0.7, 0.2);

const capsule = addOrbiter(
  new THREE.CapsuleGeometry(0.28, 0.72, 6, 16),
  matteBlack,
  new THREE.Vector3(2.15, 1.25, -0.2),
  1
);
capsule.rotation.z = -0.8;

// État de l'interaction conservé afin d'obtenir un mouvement amorti.
const pointer = new THREE.Vector2();
const pointerTarget = new THREE.Vector2();
let isTouching = false;

function updatePointer(clientX, clientY) {
  pointerTarget.x = (clientX / window.innerWidth - 0.5) * 2;
  pointerTarget.y = -(clientY / window.innerHeight - 0.5) * 2;
}

window.addEventListener("pointermove", (event) => {
  updatePointer(event.clientX, event.clientY);
});

window.addEventListener("pointerdown", (event) => {
  isTouching = true;
  updatePointer(event.clientX, event.clientY);
});

window.addEventListener("pointerup", () => {
  isTouching = false;
});

window.addEventListener("pointerleave", () => {
  pointerTarget.set(0, 0);
});

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  // La sculpture reste lisible sur les petits écrans.
  sculpture.position.x = width < 700 ? 0.75 : 1.55;
  sculpture.position.y = width < 700 ? -0.55 : 0;
  sculpture.scale.setScalar(width < 700 ? 0.78 : 1);
}

window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Boucle d'animation légère : un seul rendu par frame.
function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  pointer.lerp(pointerTarget, 0.045);

  const motionScale = reduceMotion ? 0.18 : 1;
  sculpture.rotation.y +=
    ((pointer.x * 0.32 + Math.sin(elapsed * 0.22) * 0.12) -
      sculpture.rotation.y) *
    0.025;
  sculpture.rotation.x +=
    ((pointer.y * 0.22 + Math.cos(elapsed * 0.18) * 0.08) -
      sculpture.rotation.x) *
    0.025;

  torus.rotation.z = -0.35 + Math.sin(elapsed * 0.28) * 0.12 * motionScale;
  torusInner.rotation.x = -0.65 + elapsed * 0.08 * motionScale;
  torusInner.rotation.z = 0.15 + Math.cos(elapsed * 0.34) * 0.1 * motionScale;
  core.rotation.y = elapsed * 0.12 * motionScale;
  core.rotation.x = elapsed * 0.06 * motionScale;

  sphere.position.y = 1.15 + Math.sin(elapsed * 0.7) * 0.12 * motionScale;
  cube.rotation.x = 0.4 + elapsed * 0.18 * motionScale;
  cube.rotation.y = 0.7 + elapsed * 0.14 * motionScale;
  capsule.rotation.z = -0.8 + Math.sin(elapsed * 0.5) * 0.18 * motionScale;

  const touchScale = isTouching ? 1.06 : 1;
  sculpture.scale.lerp(
    new THREE.Vector3(
      (window.innerWidth < 700 ? 0.78 : 1) * touchScale,
      (window.innerWidth < 700 ? 0.78 : 1) * touchScale,
      (window.innerWidth < 700 ? 0.78 : 1) * touchScale
    ),
    0.08
  );

  renderer.render(scene, camera);
}

animate();
