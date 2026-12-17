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

// Sculpture composée de 94 sphères placées sur plusieurs anneaux torsadés.
const sphereGeometry = new THREE.SphereGeometry(0.16, 12, 12);
const spheres = [];
const sphereCount = 94;

for (let i = 0; i < sphereCount; i += 1) {
  const progress = i / (sphereCount - 1);
  const angle = progress * Math.PI * 8.4;
  const radius = 0.45 + 1.55 * Math.sin(progress * Math.PI);
  const y = (progress - 0.5) * 3.5;

  const position = new THREE.Vector3(
    Math.cos(angle) * radius,
    y,
    Math.sin(angle) * radius
  );

  const mesh = new THREE.Mesh(
    sphereGeometry,
    i % 13 === 0 ? accent : matteBlack
  );
  const scale = i % 13 === 0 ? 1.45 : 0.78 + (i % 5) * 0.09;
  mesh.scale.setScalar(scale);
  mesh.position.copy(position);
  mesh.userData.home = position.clone();
  mesh.userData.velocity = new THREE.Vector3();
  spheres.push(mesh);
  sculpture.add(mesh);
}

// État de l'interaction conservé afin d'obtenir un mouvement amorti.
const pointer = new THREE.Vector2();
const pointerTarget = new THREE.Vector2();
let isTouching = false;
let dispersionTimer = 0;
let isDispersed = false;

// À chaque clic, les sphères prennent une vitesse radiale différente.
function disperseSpheres() {
  isDispersed = true;
  dispersionTimer = 0;

  spheres.forEach((sphere) => {
    const direction = sphere.position.clone().normalize();
    direction.x += (Math.random() - 0.5) * 1.15;
    direction.y += (Math.random() - 0.5) * 1.15;
    direction.z += (Math.random() - 0.5) * 1.15;
    direction.normalize();
    sphere.userData.velocity.copy(direction).multiplyScalar(
      0.022 + Math.random() * 0.038
    );
  });
}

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
  disperseSpheres();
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
  const delta = clock.getDelta();
  const elapsed = clock.elapsedTime;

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

  if (isDispersed) {
    dispersionTimer += delta;
  }

  const recomposeDelay = 1.1;
  const recomposeProgress = isDispersed
    ? Math.min(Math.max((dispersionTimer - recomposeDelay) / 2.4, 0), 1)
    : 1;

  spheres.forEach((sphere, index) => {
    const velocity = sphere.userData.velocity;

    if (!isDispersed || dispersionTimer < recomposeDelay) {
      if (isDispersed) {
        velocity.multiplyScalar(0.985);
        sphere.position.add(velocity);
        return;
      }

      const target = sphere.userData.home.clone();
      velocity.addScaledVector(target.sub(sphere.position), 0.035);
      velocity.multiplyScalar(0.86);
      sphere.position.add(velocity);
      return;
    }

    if (recomposeProgress === 0) {
      velocity.multiplyScalar(0.985);
      sphere.position.add(velocity);
      return;
    }

    const phase = index * 0.37;
    const target = sphere.userData.home.clone();
    target.y += Math.sin(elapsed * 0.65 + phase) * 0.025 * motionScale;

    const spring = 0.012 + recomposeProgress * 0.038;
    velocity.addScaledVector(target.sub(sphere.position), spring);
    velocity.multiplyScalar(0.89);
    sphere.position.add(velocity);

    if (recomposeProgress >= 1) {
      const distance = sphere.position.distanceTo(sphere.userData.home);
      if (distance < 0.015) {
        sphere.position.copy(sphere.userData.home);
        velocity.set(0, 0, 0);
      }
    }
  });

  if (
    isDispersed &&
    dispersionTimer > recomposeDelay + 2.8 &&
    spheres.every(
      (sphere) =>
        sphere.position.distanceTo(sphere.userData.home) < 0.02
    )
  ) {
    isDispersed = false;
  }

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
