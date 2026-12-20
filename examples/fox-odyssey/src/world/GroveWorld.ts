import * as THREE from 'three';
import { ShaderPresets, CustomShaderMaterial } from '@kairo/renderer';
import { createMeadowDetails } from './MeadowDetails.ts';
import { createTree, createTreeField, createRockField, createCloudField } from '@kairo/geometry';

function createGroundTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(128, 128);
  let seed = 0x71a9;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.floor(235 + random() * 20);
    image.data[i] = value;
    image.data[i + 1] = Math.min(255, value + 3);
    image.data[i + 2] = Math.max(0, value - 5);
    image.data[i + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  context.strokeStyle = 'rgba(85, 105, 65, 0.12)';
  context.lineWidth = 1;
  for (let i = 0; i < 240; i++) {
    const x = random() * 128;
    const y = random() * 128;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + random() * 2 - 1, y - 2 - random() * 3);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(56, 56);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function grovePathCenterAt(t: number, z: number): number {
  return 0.6 * (z - 8) + Math.sin(t * Math.PI) * 0.35 + Math.sin(t * Math.PI * 2) * 0.22;
}

function createApproachPath(heightAt: (x: number, z: number) => number, texture: THREE.Texture | null): THREE.Mesh {
  const segments = 48;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = 8 + t * 14;
    const centerX = grovePathCenterAt(t, z);
    const width = 1.15 + Math.sin(t * 17) * 0.12 + Math.sin(t * 31) * 0.08;
    const invLength = 1 / Math.hypot(1, 0.6);
    const offsetX = width * 0.5 * invLength;
    const offsetZ = -0.6 * width * 0.5 * invLength;
    for (const side of [1, -1]) {
      const x = centerX + offsetX * side;
      const vertexZ = z + offsetZ * side;
      positions.push(x, heightAt(x, vertexZ) + 0.035, vertexZ);
      uvs.push(side === 1 ? 0 : 1, t * 10);
    }
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  if (texture) {
    texture.repeat.set(2, 10);
    texture.needsUpdate = true;
  }
  const material = new THREE.MeshStandardMaterial({
    color: 0x9a9878,
    map: texture,
    roughness: 1,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'grove-approach-path';
  mesh.receiveShadow = true;
  return mesh;
}

function createShoreline(heightAt: (x: number, z: number) => number): THREE.Mesh {
  const segments = 64;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const angle = i / segments * Math.PI * 2;
    for (const radius of [13.8, 15.3]) {
      const x = -18 + Math.cos(angle) * radius;
      const z = -12 + Math.sin(angle) * radius;
      positions.push(x, heightAt(x, z) + 0.045, z);
    }
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color: 0x8f9b72,
    roughness: 1,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  }));
  mesh.name = 'pond-shoreline';
  mesh.receiveShadow = true;
  return mesh;
}

export class GroveWorld {
  public group: THREE.Group;
  public waterMaterial: CustomShaderMaterial;
  public shrineGroup: THREE.Group;

  constructor(scene: THREE.Scene, mobile = false) {
    this.group = new THREE.Group();
    this.group.name = 'ancient-grove';
    scene.add(this.group);

    // Rolling meadow with continuous color variation and a subtle local texture.
    const floorGeo = new THREE.PlaneGeometry(160, 160, 96, 96);
    const floorPosAttr = floorGeo.attributes.position;
    for (let i = 0; i < floorPosAttr.count; i++) {
      const x = floorPosAttr.getX(i);
      const z = -floorPosAttr.getY(i);
      floorPosAttr.setZ(i, this.getTerrainHeight(x, z));
    }
    floorGeo.computeVertexNormals();
    const colors: number[] = [];
    const dark = new THREE.Color(0x405f3d);
    const light = new THREE.Color(0x718a55);
    const tint = new THREE.Color();
    for (let i = 0; i < floorPosAttr.count; i++) {
      const x = floorPosAttr.getX(i);
      const z = -floorPosAttr.getY(i);
      const broad = Math.sin(x * 0.075 + z * 0.045) * 0.18;
      const middle = Math.cos(z * 0.14 - x * 0.055) * 0.11;
      const fine = Math.sin(x * 0.31 + z * 0.23) * 0.035;
      tint.copy(dark).lerp(light, THREE.MathUtils.clamp(0.52 + broad + middle + fine, 0, 1));
      colors.push(tint.r, tint.g, tint.b);
    }
    floorGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const groundTexture = createGroundTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: groundTexture,
      vertexColors: true,
      roughness: 0.96,
      metalness: 0
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.name = 'grove-terrain';
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    this.group.add(floorMesh);
    const pathTexture = groundTexture?.clone() ?? null;
    if (pathTexture) pathTexture.needsUpdate = true;
    this.group.add(createApproachPath((x, z) => this.getTerrainHeight(x, z), pathTexture));
    const pathStones: Array<{ position: [number, number, number]; scale: number; color: number }> = [];
    for (let i = 0; i < 38; i++) {
      const t = (i + 0.5) / 38;
      const z = 8 + t * 14;
      const side = i % 2 === 0 ? 1 : -1;
      const x = grovePathCenterAt(t, z) + side * (0.72 + (i % 3) * 0.07);
      pathStones.push({
        position: [x, this.getTerrainHeight(x, z) + 0.08, z + side * 0.08],
        scale: 0.11 + (i % 4) * 0.025,
        color: i % 3 === 0 ? 0x7f8974 : 0x9a9b82
      });
    }
    this.group.add(createRockField({ rocks: pathStones, castShadow: false, receiveShadow: true }));
    this.group.add(createMeadowDetails((x, z) => this.getTerrainHeight(x, z), mobile));

    // Pond, shoreline and stepping stones.
    this.group.add(createShoreline((x, z) => this.getTerrainHeight(x, z)));
    this.waterMaterial = ShaderPresets.createWaterShader();
    this.waterMaterial.depthWrite = false;
    this.waterMaterial.setUniform('u_shallowColor', [0.08, 0.48, 0.52, 0.88], 'vec4');
    this.waterMaterial.setUniform('u_deepColor', [0.018, 0.12, 0.22, 0.96], 'vec4');
    this.waterMaterial.setUniform('u_waveSpeed', 1.25, 'float');
    this.waterMaterial.setUniform('u_waveHeight', 0.055, 'float');
    this.waterMaterial.setUniform('u_waveFrequency', 2.4, 'float');
    this.waterMaterial.setUniform('u_foamColor', [0.65, 0.9, 0.88, 0.65], 'vec4');
    const pondGeo = new THREE.CylinderGeometry(14, 14, 0.25, 64, 1);
    const pondMesh = new THREE.Mesh(pondGeo, this.waterMaterial.toThreeMaterial());
    pondMesh.name = 'grove-pond';
    pondMesh.position.set(-18, 0.15, -12);
    pondMesh.receiveShadow = true;
    this.group.add(pondMesh);

    const pondRocks: Array<{ position: [number, number, number]; scale: number; color: number }> = [];
    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2;
      const radius = 14.5 + Math.sin(i * 2.7) * 0.45;
      pondRocks.push({
        position: [-18 + Math.cos(angle) * radius, this.getTerrainHeight(-18 + Math.cos(angle) * radius, -12 + Math.sin(angle) * radius) + 0.25, -12 + Math.sin(angle) * radius],
        scale: 0.55 + (Math.sin(i * 3) + 1) * 0.22,
        color: i % 3 === 0 ? 0x71877a : 0x526c64
      });
    }
    this.group.add(createRockField({ rocks: pondRocks, castShadow: !mobile }));

    const stepPositions = [
      [-22, -16], [-19, -12], [-16, -8], [-13, -6]
    ];
    const stepMaterial = new THREE.MeshStandardMaterial({ color: 0x87977d, roughness: 0.95 });
    stepPositions.forEach(([x, z]) => {
      const step = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 0.38, 12), stepMaterial);
      step.position.set(x, this.getTerrainHeight(x, z) + 0.18, z);
      step.receiveShadow = true;
      step.castShadow = !mobile;
      this.group.add(step);
    });

    // Ancient central shrine & great tree.
    this.shrineGroup = new THREE.Group();
    this.shrineGroup.name = 'ancient-shrine';
    const stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x718076, roughness: 0.88 });
    const capMaterial = new THREE.MeshStandardMaterial({ color: 0x9aa694, roughness: 0.82 });
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(8, 8.7, 0.65, 48), stoneMaterial);
    dais.position.y = 0.325;
    dais.receiveShadow = true;
    this.shrineGroup.add(dais);
    const daisRing = new THREE.Mesh(
      new THREE.TorusGeometry(6.9, 0.055, 8, 64),
      new THREE.MeshStandardMaterial({ color: 0x8fc7a5, emissive: 0x2d6a4f, emissiveIntensity: 0.45, roughness: 0.5 })
    );
    daisRing.rotation.x = Math.PI / 2;
    daisRing.position.y = 0.68;
    this.shrineGroup.add(daisRing);

    const greatTree = createTree({
      position: [0, 0.65, 0],
      scale: 1.15,
      seed: 41,
      trunkColor: 0x59402b,
      canopyColor: 0x2f6b4f,
      trunkHeight: 3.2,
      trunkRadius: 0.38,
      canopyRadius: 2.65
    });
    greatTree.name = 'ancient-life-tree';
    this.shrineGroup.add(greatTree);

    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const px = Math.cos(angle) * 6.5;
      const pz = Math.sin(angle) * 6.5;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 3.4, 6), stoneMaterial);
      pillar.position.set(px, 1.7, pz);
      pillar.castShadow = !mobile;
      pillar.receiveShadow = true;
      this.shrineGroup.add(pillar);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.28, 6), capMaterial);
      cap.position.set(px, 3.48, pz);
      cap.castShadow = !mobile;
      this.shrineGroup.add(cap);
    }
    this.group.add(this.shrineGroup);

    // Layered forest, kept clear of the opening camera and approach path.
    const forestTrees = [
      [20, 12], [24, 4], [28, 20], [15, -18], [28, -10],
      [-10, 24], [-24, 18], [-32, 8], [-28, -25], [-12, -35],
      [8, -28], [32, -25], [5, 36], [-5, 40], [24, 34],
      [-35, -8], [38, 5], [0, 44], [-18, 35], [30, -38],
      [-42, 28], [42, 28], [-40, -32], [40, -34]
    ];
    const canopyColors = [0x285c46, 0x367454, 0x4b8158, 0x5b8d5e];
    const treeFieldItems = forestTrees.map((pos, idx) => ({
      position: [pos[0], this.getTerrainHeight(pos[0], pos[1]), pos[1]] as [number, number, number],
      scale: 0.9 + (idx % 5) * 0.16,
      seed: idx * 97 + 11,
      trunkHeight: 2.4 + (idx % 3) * 0.25,
      canopyRadius: 1.35 + (idx % 4) * 0.15,
      canopyColor: canopyColors[idx % canopyColors.length]
    }));
    this.group.add(createTreeField({ trees: treeFieldItems, castShadow: !mobile, receiveShadow: true }));

    const cloudPositions: Array<{ position: [number, number, number]; scale: number; color: number }> = [];
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      cloudPositions.push({
        position: [Math.cos(angle) * 65, 28 + (i % 3) * 4, Math.sin(angle) * 65],
        scale: 2.8 + (i % 3) * 0.9,
        color: 0xffffff
      });
    }
    this.group.add(createCloudField({ clouds: cloudPositions }));
  }

  public getTerrainHeight(x: number, z: number): number {
    const dist = Math.hypot(x, z);
    return Math.sin(x * 0.08) * Math.cos(z * 0.08) * 1.25 + Math.sin(z * 0.045) * 0.35 + (dist > 35 ? (dist - 35) * 0.15 : 0);
  }

  public update(dt: number, timeSeconds: number) {
    this.waterMaterial.update(dt, timeSeconds);
  }
}
