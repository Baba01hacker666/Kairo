import * as THREE from 'three';

/** Shared melee test: range plus the Fox's local +Z facing direction. */
export function isTargetInFront(
  playerPosition: THREE.Vector3,
  playerRotationY: number,
  targetPosition: THREE.Vector3,
  maximumDistance: number,
  minimumDot: number = 0.2
): boolean {
  const dx = targetPosition.x - playerPosition.x;
  const dz = targetPosition.z - playerPosition.z;
  const distance = playerPosition.distanceTo(targetPosition);
  if (distance > maximumDistance) return false;

  const horizontalDistance = Math.hypot(dx, dz);
  if (horizontalDistance < 1e-5) return true;
  const facingX = Math.sin(playerRotationY);
  const facingZ = Math.cos(playerRotationY);
  return (dx * facingX + dz * facingZ) / horizontalDistance >= minimumDot;
}
