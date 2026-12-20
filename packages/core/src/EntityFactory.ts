import * as THREE from 'three';
import { RigidBody, Collider, RigidBodyType, ColliderType } from '@kairo/physics';
import { Vector3 } from '@kairo/math';
import { deriveCollider, createTerrain } from '@kairo/geometry';
import type { KairoApp } from './KairoApp.ts';

export interface CreateBoxOptions {
  size?: [number, number, number];
  position?: [number, number, number];
  color?: number | string;
  physics?: 'static' | 'dynamic';
  mass?: number;
  roughness?: number;
  metalness?: number;
}

export interface AttachPhysicsOptions {
  type?: 'static' | 'dynamic';
  mass?: number;
  colliderType?: 'box' | 'sphere' | 'capsule';
  size?: [number, number, number];
  addToScene?: boolean;
  castShadow?: boolean;
}

export interface CreateBabylonBoxOptions {
  name?: string;
  size?: [number, number, number];
  position?: [number, number, number];
  color?: [number, number, number];
  physics?: 'static' | 'dynamic';
  mass?: number;
}

export interface CreateBlock2DOptions {
  size?: [number, number];
  position?: [number, number, number];
  textureUrl?: string;
  color?: number | string;
  pixelArt?: boolean;
  billboard?: boolean;
  physics?: 'static' | 'dynamic';
  mass?: number;
  lockZAxis?: boolean;
  fixedRotation?: boolean;
}

export interface CreateText3DOptions {
  text: string;
  position?: [number, number, number];
  font?: string;
  color?: string;
  size?: number;
  billboard?: boolean;
  align?: 'left' | 'center' | 'right';
}

/** Mesh/text/terrain construction and physics-binding ownership. */
export class EntityFactory {
  constructor(private readonly app: KairoApp) {}

  public createProceduralTerrain(options: any) {
    const terrain = createTerrain(options);
    if (terrain?.mesh) this.app.scene.add(terrain.mesh);
    return terrain;
  }

  public createBox(opts: CreateBoxOptions) {
    const size = opts.size ?? [1, 1, 1];
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      new THREE.MeshStandardMaterial({
        color: opts.color ?? 0xffffff,
        roughness: opts.roughness ?? 0.5,
        metalness: opts.metalness ?? 0.1
      })
    );
    mesh.position.set(...(opts.position ?? [0, 0, 0]));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.app.scene.add(mesh);

    if (opts.physics) {
      const rb = new RigidBody();
      rb.type = opts.physics === 'static' ? RigidBodyType.Static : RigidBodyType.Dynamic;
      rb.mass = opts.mass ?? (opts.physics === 'static' ? 0 : 1);
      const col = new Collider();
      col.type = ColliderType.Box;
      col.size = new Vector3(...size);
      this.app.physics.registerBody(rb, col, new Vector3(...mesh.position.toArray()));
      const unsubscribe = this.app.engine.events.on('update', () => {
        if (rb.cannonBody) {
          mesh.position.set(rb.cannonBody.position.x, rb.cannonBody.position.y, rb.cannonBody.position.z);
          mesh.quaternion.set(rb.cannonBody.quaternion.x, rb.cannonBody.quaternion.y, rb.cannonBody.quaternion.z, rb.cannonBody.quaternion.w);
        }
      });
      return {
        mesh,
        rb,
        col,
        dispose: () => {
          unsubscribe();
          this.app.scene.remove(mesh);
          this.app.physics.unregisterBody(rb);
          mesh.geometry.dispose();
          (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(material => material.dispose());
        }
      };
    }
    return { mesh };
  }

  public attachPhysics(mesh: THREE.Object3D, opts: AttachPhysicsOptions = {}) {
    const rb = new RigidBody();
    rb.type = opts.type === 'static' ? RigidBodyType.Static : RigidBodyType.Dynamic;
    rb.mass = opts.mass ?? (rb.type === RigidBodyType.Dynamic ? 1 : 0);
    const collider = opts.colliderType || opts.size
      ? (() => {
          const value = new Collider();
          value.type = opts.colliderType === 'sphere' ? ColliderType.Sphere
            : opts.colliderType === 'capsule' ? ColliderType.Capsule
            : ColliderType.Box;
          value.size = new Vector3(...(opts.size ?? [1, 1, 1]));
          return value;
        })()
      : deriveCollider(mesh);

    if (collider.size.x <= 0 || collider.size.y <= 0 || collider.size.z <= 0) {
      collider.size.set(0.1, 0.1, 0.1);
    }
    if (opts.addToScene) {
      mesh.castShadow = opts.castShadow ?? true;
      mesh.receiveShadow = true;
      this.app.scene.add(mesh);
    }
    this.app.physics.registerBody(rb, collider, new Vector3(...mesh.getWorldPosition(new THREE.Vector3()).toArray()));
    const unsubscribe = this.app.engine.events.on('update', () => {
      if (rb.cannonBody) {
        mesh.position.set(rb.cannonBody.position.x, rb.cannonBody.position.y, rb.cannonBody.position.z);
        mesh.quaternion.set(rb.cannonBody.quaternion.x, rb.cannonBody.quaternion.y, rb.cannonBody.quaternion.z, rb.cannonBody.quaternion.w);
      }
    });
    return {
      mesh,
      rb,
      collider,
      dispose: () => {
        unsubscribe();
        this.app.scene.remove(mesh);
        this.app.physics.unregisterBody(rb);
      }
    };
  }

  public createBabylonBox(opts: CreateBabylonBoxOptions) {
    const BABYLON = this.app.babylonModule;
    const babylonScene = this.app.babylonScene;
    if (!BABYLON || !babylonScene) {
      if (this.app.config.enableBabylon) {
        throw new Error('Babylon is not ready. Await app.start() and check that WebGL/WebGPU initialized successfully.');
      }
      throw new Error('Babylon is not enabled. Set enableBabylon: true in KairoAppConfig.');
    }

    const size = opts.size ?? [1, 1, 1];
    const box = BABYLON.MeshBuilder.CreateBox(opts.name ?? 'babylonBox', { width: size[0], height: size[1], depth: size[2] }, babylonScene);
    box.position.set(...(opts.position ?? [0, 0, 0]));
    if (opts.color) {
      const material = new BABYLON.StandardMaterial('babylonMat', babylonScene);
      material.diffuseColor = new BABYLON.Color3(...opts.color);
      box.material = material;
    }

    if (opts.physics) {
      const rb = new RigidBody();
      rb.type = opts.physics === 'static' ? RigidBodyType.Static : RigidBodyType.Dynamic;
      rb.mass = opts.mass ?? (opts.physics === 'static' ? 0 : 1);
      const col = new Collider();
      col.type = ColliderType.Box;
      col.size = new Vector3(...size);
      this.app.physics.registerBody(rb, col, new Vector3(box.position.x, box.position.y, box.position.z));
      box.rotationQuaternion = new BABYLON.Quaternion();
      const unsubscribe = this.app.engine.events.on('update', () => {
        if (rb.cannonBody) {
          box.position.set(rb.cannonBody.position.x, rb.cannonBody.position.y, rb.cannonBody.position.z);
          box.rotationQuaternion!.set(rb.cannonBody.quaternion.x, rb.cannonBody.quaternion.y, rb.cannonBody.quaternion.z, rb.cannonBody.quaternion.w);
        }
      });
      return {
        mesh: box,
        rb,
        col,
        dispose: () => {
          unsubscribe();
          box.dispose();
          this.app.physics.unregisterBody(rb);
        }
      };
    }
    return { mesh: box, dispose: () => box.dispose() };
  }

  public setBackgroundImage(url: string, pixelArt: boolean = false): void {
    new THREE.TextureLoader().load(url, texture => {
      if (pixelArt || this.app.config.pixelArt) {
        texture.minFilter = THREE.NearestFilter;
        texture.magFilter = THREE.NearestFilter;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      this.app.scene.background = texture;
    });
  }

  public createBlock2D(opts: CreateBlock2DOptions) {
    const size = opts.size ?? [1, 1];
    let texture: THREE.Texture | null = null;
    let material: THREE.Material;
    if (opts.textureUrl) {
      texture = new THREE.TextureLoader().load(opts.textureUrl);
      if (opts.pixelArt !== false && (opts.pixelArt || this.app.config.pixelArt)) {
        texture.minFilter = THREE.NearestFilter;
        texture.magFilter = THREE.NearestFilter;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      material = new THREE.MeshBasicMaterial({
        map: texture,
        color: opts.color ?? 0xffffff,
        transparent: true
      });
    } else {
      material = new THREE.MeshBasicMaterial({ color: opts.color ?? 0xffffff, transparent: true });
    }

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), material);
    mesh.position.set(...(opts.position ?? [0, 0, 0]));
    this.app.scene.add(mesh);
    const unsubs: Array<() => void> = [];
    if (opts.billboard) {
      unsubs.push(this.app.engine.events.on('update', () => {
        mesh.quaternion.copy(this.app.camera.quaternion);
      }));
    }

    const dispose = () => {
      unsubs.forEach(unsubscribe => unsubscribe());
      this.app.scene.remove(mesh);
      mesh.geometry.dispose();
      material.dispose();
      texture?.dispose();
    };

    if (opts.physics) {
      const rb = new RigidBody();
      rb.type = opts.physics === 'static' ? RigidBodyType.Static : RigidBodyType.Dynamic;
      rb.mass = opts.mass ?? (opts.physics === 'static' ? 0 : 1);
      if (opts.fixedRotation) rb.fixedRotation = true;
      if (opts.lockZAxis) {
        rb.lockLinearAxis = [false, false, true];
        rb.lockAngularAxis = [true, true, false];
      }
      const col = new Collider();
      col.type = ColliderType.Box;
      col.size = new Vector3(size[0], size[1], 1);
      this.app.physics.registerBody(rb, col, new Vector3(...mesh.position.toArray()));
      unsubs.push(this.app.engine.events.on('update', () => {
        if (rb.cannonBody) {
          mesh.position.set(rb.cannonBody.position.x, rb.cannonBody.position.y, rb.cannonBody.position.z);
          if (!opts.billboard) {
            mesh.quaternion.set(rb.cannonBody.quaternion.x, rb.cannonBody.quaternion.y, rb.cannonBody.quaternion.z, rb.cannonBody.quaternion.w);
          }
        }
      }));
      return {
        mesh,
        rb,
        col,
        dispose: () => {
          dispose();
          this.app.physics.unregisterBody(rb);
        }
      };
    }
    return { mesh, dispose };
  }

  public createText3D(opts: CreateText3DOptions) {
    const text = opts.text;
    const font = opts.font || 'bold 64px sans-serif';
    const color = opts.color || '#ffffff';
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    ctx.font = font;
    const metrics = ctx.measureText(text);
    const textWidth = Math.ceil(metrics.width);
    let fontSize = 64;
    const match = font.match(/(\d+)px/);
    if (match) fontSize = parseInt(match[1], 10);
    const fontHeight = Math.ceil(metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent || fontSize * 1.2);
    canvas.width = Math.max(textWidth + 20, 2);
    canvas.height = Math.max(fontHeight + 20, 2);
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = opts.align || 'center';
    ctx.textBaseline = 'middle';
    const drawX = ctx.textAlign === 'center' ? canvas.width / 2 : (ctx.textAlign === 'right' ? canvas.width - 10 : 10);
    ctx.fillText(text, drawX, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
    const aspect = canvas.width / canvas.height;
    const baseScale = opts.size ?? 1;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(baseScale * aspect, baseScale), material);
    mesh.position.set(...(opts.position ?? [0, 0, 0]));
    this.app.scene.add(mesh);
    let unsub: (() => void) | undefined;
    if (opts.billboard) {
      unsub = this.app.engine.events.on('update', () => {
        mesh.quaternion.copy(this.app.camera.quaternion);
      });
    }

    return {
      mesh,
      setText: (newText: string) => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = font;
        const width = Math.ceil(ctx.measureText(newText).width) + 20;
        let resized = false;
        if (width > canvas.width) {
          canvas.width = width;
          resized = true;
        }
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = opts.align || 'center';
        ctx.textBaseline = 'middle';
        const x = ctx.textAlign === 'center' ? canvas.width / 2 : (ctx.textAlign === 'right' ? canvas.width - 10 : 10);
        ctx.fillText(newText, x, canvas.height / 2);
        texture.needsUpdate = true;
        if (resized) {
          mesh.geometry.dispose();
          mesh.geometry = new THREE.PlaneGeometry(baseScale * canvas.width / canvas.height, baseScale);
        }
      },
      dispose: () => {
        unsub?.();
        this.app.scene.remove(mesh);
        mesh.geometry.dispose();
        material.dispose();
        texture.dispose();
      }
    };
  }
}
