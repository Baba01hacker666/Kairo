import * as THREE from 'three';
/** Shared melee test: range plus the Fox's local +Z facing direction. */
export declare function isTargetInFront(playerPosition: THREE.Vector3, playerRotationY: number, targetPosition: THREE.Vector3, maximumDistance: number, minimumDot?: number): boolean;
