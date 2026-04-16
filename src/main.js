import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 100);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);

// -------------------- BLOOM SETUP --------------------
const composer = new EffectComposer(renderer);

const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.5,   // strength
  1,   // radius
  0.2   // threshold
);

composer.addPass(bloomPass);
// -----------------------------------------------------

// Lorenz system
const sigma = 10;
const rho = 28;
const beta = 8 / 3;

function lorenz(x, y, z) {
  return {
    dx: sigma * (y - x),
    dy: x * (rho - z) - y,
    dz: x * y - beta * z
  };
}

function rk4(x, y, z, dt) {
  const k1 = lorenz(x, y, z);

  const k2 = lorenz(x + k1.dx * dt / 2, y + k1.dy * dt / 2, z + k1.dz * dt / 2);
  const k3 = lorenz(x + k2.dx * dt / 2, y + k2.dy * dt / 2, z + k2.dz * dt / 2);
  const k4 = lorenz(x + k3.dx * dt, y + k3.dy * dt, z + k3.dz * dt);

  return {
    x: x + dt * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx) / 6,
    y: y + dt * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy) / 6,
    z: z + dt * (k1.dz + 2 * k2.dz + 2 * k3.dz + k4.dz) / 6
  };
}

const maxPoints = 10000;
const positions = new Float32Array(maxPoints * 3);

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const material = new THREE.LineBasicMaterial({ color: 0xff5500, blending: THREE.AdditiveBlending });
const line = new THREE.Line(geometry, material);
scene.add(line);

let x = 0.1, y = 0, z = 0;
let i = 0;
const dt = 0.01;

function animate() {
  requestAnimationFrame(animate);

  const next = rk4(x, y, z, dt);
  x = next.x;
  y = next.y;
  z = next.z;

  if (i < maxPoints) {
    const idx = i * 3;

    positions[idx] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;

    i++;

    geometry.setDrawRange(0, i);
    geometry.attributes.position.needsUpdate = true;
  }

  composer.render();
}

animate();