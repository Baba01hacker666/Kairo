import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function colorGeometry(geometry: THREE.BufferGeometry, color: THREE.Color): THREE.BufferGeometry {
  const colors = new Float32Array(geometry.attributes.position.count * 3);
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function createGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  // Three tapered, slightly bent blades make one instance read as a tuft.
  for (let blade = 0; blade < 3; blade++) {
    const angle = blade * Math.PI / 3;
    const dx = Math.cos(angle);
    const dz = Math.sin(angle);
    const bendX = Math.cos(angle + 0.8) * 0.12;
    const bendZ = Math.sin(angle + 0.8) * 0.12;
    const base = positions.length / 3;
    positions.push(
      -dx * 0.065, 0, -dz * 0.065,
      dx * 0.065, 0, dz * 0.065,
      -dx * 0.018 + bendX, 0.72, -dz * 0.018 + bendZ,
      dx * 0.018 + bendX, 0.72, dz * 0.018 + bendZ,
      bendX * 1.35, 1, bendZ * 1.35
    );
    colors.push(
      0.48, 0.48, 0.48, 0.48, 0.48, 0.48,
      0.82, 0.82, 0.82, 0.82, 0.82, 0.82,
      1, 1, 1
    );
    indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2, base + 2, base + 3, base + 4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createFlowerGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const stem = new THREE.CylinderGeometry(0.018, 0.028, 0.5, 5);
  stem.translate(0, 0.25, 0);
  parts.push(colorGeometry(stem, new THREE.Color(0x406b35)));

  const center = new THREE.SphereGeometry(0.065, 8, 6);
  center.translate(0, 0.53, 0);
  parts.push(colorGeometry(center, new THREE.Color(0xffc95c)));

  for (let petal = 0; petal < 6; petal++) {
    const angle = petal / 6 * Math.PI * 2;
    const geometry = new THREE.SphereGeometry(0.095, 8, 5);
    geometry.scale(1.25, 0.32, 0.72);
    geometry.rotateY(-angle);
    geometry.translate(Math.cos(angle) * 0.11, 0.53, Math.sin(angle) * 0.11);
    parts.push(colorGeometry(geometry, new THREE.Color(0xffffff)));
  }
  const merged = mergeGeometries(parts, false)!;
  parts.forEach(part => part.dispose());
  return merged;
}

/** A deterministic, instanced understory: two draw calls and no per-frame work. */
export function createMeadowDetails(heightAt: (x: number, z: number) => number, mobile = false): THREE.Group {
  let seed = 0x2187;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const group = new THREE.Group();
  group.name = 'meadow-details';
  const count = mobile ? 500 : 1100;
  const grass = new THREE.InstancedMesh(createGrassTuftGeometry(), new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 1,
    side: THREE.DoubleSide
  }), count);
  grass.name = 'grass-tufts';
  grass.receiveShadow = true;
  const flowers = new THREE.InstancedMesh(
    createFlowerGeometry(),
    new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }),
    Math.ceil(count / 5)
  );
  flowers.name = 'wildflowers';
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const grassColors = [0x557a45, 0x6f904f, 0x83a55e, 0x62834b, 0x91aa64];
  const flowerTints = [0xffffff, 0xffe4ec, 0xe5efff, 0xfff1c7, 0xe8ddff];
  let placed = 0;
  let flowerCount = 0;
  // Reject the shrine, pond, path, and immediate spawn/camera area.
  for (let attempts = 0; placed < count && attempts < count * 10; attempts++) {
    let x: number;
    let z: number;
    if (random() < 0.8) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 34;
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius;
    } else {
      x = (random() - 0.5) * 90;
      z = (random() - 0.5) * 90;
    }
    const pathT = THREE.MathUtils.clamp((z - 8) / 14, 0, 1);
    const pathX = 0.6 * (z - 8) + Math.sin(pathT * Math.PI) * 0.35 + Math.sin(pathT * Math.PI * 2) * 0.22;
    const onPath = z > 7 && z < 23 && Math.abs(x - pathX) < 0.9;
    if (Math.hypot(x, z) < 10 || Math.hypot(x + 18, z + 12) < 16 || Math.hypot(x - 6, z - 18) < 4 || onPath) continue;
    const height = 0.20 + random() * 0.28;
    dummy.position.set(x, heightAt(x, z) - 0.025, z);
    dummy.rotation.set(0, random() * Math.PI * 2, 0);
    dummy.scale.set(0.8 + random() * 0.45, height, 0.8 + random() * 0.45);
    dummy.updateMatrix();
    grass.setMatrixAt(placed, dummy.matrix);
    grass.setColorAt(placed, color.setHex(grassColors[Math.floor(random() * grassColors.length)]));
    if (placed % 5 === 0) {
      dummy.position.y = heightAt(x, z) + 0.01;
      const flowerScale = 0.65 + random() * 0.65;
      dummy.scale.setScalar(flowerScale);
      dummy.rotation.y = random() * Math.PI * 2;
      dummy.updateMatrix();
      flowers.setMatrixAt(flowerCount, dummy.matrix);
      flowers.setColorAt(flowerCount, color.setHex(flowerTints[Math.floor(random() * flowerTints.length)]));
      flowerCount++;
    }
    placed++;
  }
  grass.count = placed;
  flowers.count = flowerCount;
  grass.instanceMatrix.needsUpdate = true;
  flowers.instanceMatrix.needsUpdate = true;
  if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
  if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  group.add(grass, flowers);
  return group;
}
