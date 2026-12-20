package main

import "math"

type PhysicsWorld struct {
	Bodies  map[string]*RigidBody
	Gravity Vector3
}

func NewPhysicsWorld() *PhysicsWorld {
	return &PhysicsWorld{
		Bodies:  make(map[string]*RigidBody),
		Gravity: Vector3{0, -9.81, 0},
	}
}

func (w *PhysicsWorld) AddBody(rb *RigidBody) {
	w.Bodies[rb.ID] = rb
}

func (w *PhysicsWorld) RemoveBody(id string) {
	delete(w.Bodies, id)
}

type collisionManifest struct {
	normal      Vector3 // Points from body B towards body A.
	penetration float64
}

func collideSpheres(a *RigidBody, b *RigidBody) (collisionManifest, bool) {
	delta := a.Position.Sub(b.Position)
	distanceSq := delta.MagSq()
	minimumDistance := a.Radius + b.Radius
	if distanceSq >= minimumDistance*minimumDistance {
		return collisionManifest{}, false
	}
	distance := math.Sqrt(distanceSq)
	normal := Vector3{0, 1, 0}
	if distance > 0 {
		normal = delta.Div(distance)
	}
	return collisionManifest{normal: normal, penetration: minimumDistance - distance}, true
}

func clamp(value float64, minimum float64, maximum float64) float64 {
	return math.Max(minimum, math.Min(maximum, value))
}

// collideSphereBox returns a normal pointing from the box towards the sphere.
// The inside case selects the nearest face, which also recovers bodies that
// started overlapped instead of ejecting them to an arbitrary sphere surface.
func collideSphereBox(sphere *RigidBody, box *RigidBody) (collisionManifest, bool) {
	local := sphere.Position.Sub(box.Position)
	closest := Vector3{
		clamp(local.X, -box.HalfExtents.X, box.HalfExtents.X),
		clamp(local.Y, -box.HalfExtents.Y, box.HalfExtents.Y),
		clamp(local.Z, -box.HalfExtents.Z, box.HalfExtents.Z),
	}
	delta := local.Sub(closest)
	distanceSq := delta.MagSq()
	if distanceSq > 0 {
		if distanceSq >= sphere.Radius*sphere.Radius {
			return collisionManifest{}, false
		}
		distance := math.Sqrt(distanceSq)
		return collisionManifest{normal: delta.Div(distance), penetration: sphere.Radius - distance}, true
	}

	faceDistances := Vector3{
		box.HalfExtents.X - math.Abs(local.X),
		box.HalfExtents.Y - math.Abs(local.Y),
		box.HalfExtents.Z - math.Abs(local.Z),
	}
	minimumFace := math.Min(faceDistances.X, math.Min(faceDistances.Y, faceDistances.Z))
	normal := Vector3{0, 1, 0}
	if minimumFace == faceDistances.X {
		normal = Vector3{X: signOrPositive(local.X)}
	} else if minimumFace == faceDistances.Z {
		normal = Vector3{Z: signOrPositive(local.Z)}
	} else {
		normal = Vector3{Y: signOrPositive(local.Y)}
	}
	return collisionManifest{normal: normal, penetration: sphere.Radius + minimumFace}, true
}

func signOrPositive(value float64) float64 {
	if value < 0 {
		return -1
	}
	return 1
}

func collideBoxes(a *RigidBody, b *RigidBody) (collisionManifest, bool) {
	delta := a.Position.Sub(b.Position)
	overlap := Vector3{
		a.HalfExtents.X + b.HalfExtents.X - math.Abs(delta.X),
		a.HalfExtents.Y + b.HalfExtents.Y - math.Abs(delta.Y),
		a.HalfExtents.Z + b.HalfExtents.Z - math.Abs(delta.Z),
	}
	if overlap.X <= 0 || overlap.Y <= 0 || overlap.Z <= 0 {
		return collisionManifest{}, false
	}
	minimumOverlap := math.Min(overlap.X, math.Min(overlap.Y, overlap.Z))
	normal := Vector3{0, 1, 0}
	if minimumOverlap == overlap.X {
		normal = Vector3{X: signOrPositive(delta.X)}
	} else if minimumOverlap == overlap.Z {
		normal = Vector3{Z: signOrPositive(delta.Z)}
	} else {
		normal = Vector3{Y: signOrPositive(delta.Y)}
	}
	return collisionManifest{normal: normal, penetration: minimumOverlap}, true
}

func collideBodies(a *RigidBody, b *RigidBody) (collisionManifest, bool) {
	if a.IsBox && b.IsBox {
		return collideBoxes(a, b)
	}
	if a.IsBox {
		manifest, hit := collideSphereBox(b, a)
		manifest.normal = manifest.normal.Mul(-1)
		return manifest, hit
	}
	if b.IsBox {
		return collideSphereBox(a, b)
	}
	return collideSpheres(a, b)
}

func (w *PhysicsWorld) Step(dt float64) {
	for _, body := range w.Bodies {
		body.Integrate(dt, w.Gravity)
	}

	bodies := make([]*RigidBody, 0, len(w.Bodies))
	for _, body := range w.Bodies {
		bodies = append(bodies, body)
	}

	// The demo worlds are small. Keep the solver deterministic per pair and
	// allocation-free during collision tests; broad-phase spatial hashing can
	// be added without changing the public body API when worlds grow.
	for i := 0; i < len(bodies); i++ {
		for j := i + 1; j < len(bodies); j++ {
			a := bodies[i]
			b := bodies[j]
			if a.IsKinematic && b.IsKinematic {
				continue
			}
			manifest, hit := collideBodies(a, b)
			if !hit {
				continue
			}

			totalInverseMass := a.InverseMass + b.InverseMass
			if totalInverseMass <= 0 {
				continue
			}
			correction := manifest.normal.Mul(manifest.penetration / totalInverseMass)
			if !a.IsKinematic {
				a.Position = a.Position.Add(correction.Mul(a.InverseMass))
			}
			if !b.IsKinematic {
				b.Position = b.Position.Sub(correction.Mul(b.InverseMass))
			}

			relativeVelocity := a.Velocity.Sub(b.Velocity)
			velocityAlongNormal := relativeVelocity.Dot(manifest.normal)
			if velocityAlongNormal > 0 {
				continue
			}
			restitution := math.Min(a.Restitution, b.Restitution)
			impulseMagnitude := -(1 + restitution) * velocityAlongNormal / totalInverseMass
			impulse := manifest.normal.Mul(impulseMagnitude)
			if !a.IsKinematic {
				a.Velocity = a.Velocity.Add(impulse.Mul(a.InverseMass))
			}
			if !b.IsKinematic {
				b.Velocity = b.Velocity.Sub(impulse.Mul(b.InverseMass))
			}
		}
	}
}
