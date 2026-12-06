"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function CyberTunnel({ themeColor }: { themeColor: string }) {
  const tunnelRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (tunnelRef.current) {
      tunnelRef.current.rotation.z += delta * 0.15;
    }
  });

  return (
    <group ref={tunnelRef}>
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[0, 0, -i * 2.5]}>
          <torusGeometry args={[3.2, 0.02, 16, 6]} />
          <meshStandardMaterial
            color={themeColor}
            emissive={themeColor}
            emissiveIntensity={0.8}
            wireframe
          />
        </mesh>
      ))}
    </group>
  );
}

export default function AuthTunnel3D({ themeColor }: { themeColor: string }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <Canvas camera={{ position: [0, 0, 4], fov: 65 }}>
        <ambientLight intensity={0.2} />
        <pointLight position={[0, 0, 2]} intensity={2} color={themeColor} />
        <CyberTunnel themeColor={themeColor} />
      </Canvas>
    </div>
  );
}