import * as THREE from 'three';

let sharedGlowTexture: THREE.DataTexture | null = null;

function getGlowTexture(): THREE.DataTexture {
  if (sharedGlowTexture) return sharedGlowTexture;
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5) / size * 2 - 1;
      const dy = (y + 0.5) / size * 2 - 1;
      const radius = Math.hypot(dx, dy);
      const alpha = Math.pow(Math.max(0, 1 - radius), 2.4);
      const index = (y * size + x) * 4;
      data[index] = 255;
      data[index + 1] = 255;
      data[index + 2] = 255;
      data[index + 3] = Math.round(alpha * 255);
    }
  }
  sharedGlowTexture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  sharedGlowTexture.minFilter = THREE.LinearFilter;
  sharedGlowTexture.magFilter = THREE.LinearFilter;
  sharedGlowTexture.generateMipmaps = false;
  sharedGlowTexture.needsUpdate = true;
  return sharedGlowTexture;
}

/** Local radial glow with no image request and no dynamic light required. */
export function createGlowSprite(color: number, scale: number = 1, opacity: number = 0.5): THREE.Sprite {
  const material = new THREE.SpriteMaterial({
    color,
    map: getGlowTexture(),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(scale, scale, 1);
  sprite.renderOrder = 4;
  return sprite;
}
