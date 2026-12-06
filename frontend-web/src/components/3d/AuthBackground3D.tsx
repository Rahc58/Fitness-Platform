"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

function DynamicOrb({ color }: { color: string }) {
  const orbRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (orbRef.current) {
      orbRef.current.rotation.y += delta * 0.25;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.4;
      ringRef.current.rotation.z += delta * 0.2;
    }
  });

  return (
    <group ref={orbRef} position={[0, 0, 0]}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8}>
        {/* Wireframe holographic core */}
        <mesh>
          <icosahedronGeometry args={[1.5, 2]} />
          <meshStandardMaterial
            color={color}
            wireframe
            emissive={color}
            emissiveIntensity={0.6}
            transparent
            opacity={0.7}
          />
        </mesh>
      </Float>

      {/* Orbiting Ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[2.3, 0.02, 16, 100]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
}

// Particle field
function StarParticles({ color }: { color: string }) {
  const count = 400;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 15;
    positions[i + 1] = (Math.random() - 0.5) * 15;
    positions[i + 2] = (Math.random() - 0.5) * 10;
  }

  return (
    <Points positions={positions} stride={3}>
      <PointMaterial
        transparent
        color={color}
        size={0.035}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </Points>
  );
}

export default function AuthBackground3D({ accentColor }: { accentColor: string }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[4, 4, 4]} intensity={1.5} color={accentColor} />
        <DynamicOrb color={accentColor} />
        <StarParticles color={accentColor} />
      </Canvas>
    </div>
  );
}