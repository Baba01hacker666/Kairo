package main

import (
	"math"
	"testing"
)

func closeEnough(a float64, b float64) bool {
	return math.Abs(a-b) < 0.0001
}

func TestSphereRestsOnStaticBoxFloor(t *testing.T) {
	world := NewPhysicsWorld()
	floor := NewBoxRigidBody("floor", 0, Vector3{X: 200, Y: 5, Z: 200})
	floor.Position = Vector3{Y: -5}
	ball := NewRigidBody("car", 1500, 2.5)
	ball.Position = Vector3{Y: 2.5}
	world.AddBody(floor)
	world.AddBody(ball)

	for i := 0; i < 120; i++ {
		world.Step(1.0 / 60.0)
	}
	if !closeEnough(ball.Position.Y, 2.5) {
		t.Fatalf("sphere should rest on the box top at y=2.5, got %f", ball.Position.Y)
	}
	if !closeEnough(ball.Velocity.Y, 0) {
		t.Fatalf("floor contact should cancel vertical velocity, got %f", ball.Velocity.Y)
	}
}

func TestSphereInsideBoxRecoversThroughNearestFace(t *testing.T) {
	world := NewPhysicsWorld()
	world.Gravity = Vector3{}
	box := NewBoxRigidBody("box", 0, Vector3{X: 10, Y: 1, Z: 10})
	sphere := NewRigidBody("sphere", 1, 0.5)
	world.AddBody(box)
	world.AddBody(sphere)
	world.Step(1.0 / 60.0)
	if !closeEnough(sphere.Position.Y, 1.5) {
		t.Fatalf("expected nearest-face recovery to y=1.5, got %+v", sphere.Position)
	}
}

func TestSphereBoxSideContact(t *testing.T) {
	world := NewPhysicsWorld()
	world.Gravity = Vector3{}
	box := NewBoxRigidBody("box", 0, Vector3{X: 2, Y: 2, Z: 2})
	sphere := NewRigidBody("sphere", 1, 1.5)
	sphere.Position = Vector3{X: 3}
	world.AddBody(box)
	world.AddBody(sphere)
	world.Step(1.0 / 60.0)
	if !closeEnough(sphere.Position.X, 3.5) {
		t.Fatalf("expected side contact at x=3.5, got %+v", sphere.Position)
	}
}

func TestSphereSphereCollisionRemainsSupported(t *testing.T) {
	world := NewPhysicsWorld()
	world.Gravity = Vector3{}
	a := NewRigidBody("a", 1, 1)
	b := NewRigidBody("b", 1, 1)
	b.Position = Vector3{X: 1.5}
	world.AddBody(a)
	world.AddBody(b)
	world.Step(1.0 / 60.0)
	if !closeEnough(a.Position.X, -0.25) || !closeEnough(b.Position.X, 1.75) {
		t.Fatalf("existing sphere collision changed: a=%+v b=%+v", a.Position, b.Position)
	}
}
