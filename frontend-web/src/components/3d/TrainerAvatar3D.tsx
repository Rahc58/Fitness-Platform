"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

function HologramTrainer() {
  const coreRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.4;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.6;
      ringRef.current.rotation.z += delta * 0.3;
    }
  });

  return (
    <group ref={coreRef} position={[0, -0.5, 0]}>
      <Float speed={2.5} rotationIntensity={0.4} floatIntensity={0.6}>
        {/* Head */}
        <mesh position={[0, 1.8, 0]}>
          <sphereGeometry args={[0.25, 32, 32]} />
          <meshStandardMaterial
            color="#06b6d4"
            wireframe
            emissive="#0891b2"
            emissiveIntensity={0.8}
          />
        </mesh>

        {/* Torso */}
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.35, 0.25, 1, 16]} />
          <meshStandardMaterial
            color="#3b82f6"
            wireframe
            emissive="#1d4ed8"
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Core */}
        <mesh position={[0, 1.1, 0]}>
          <sphereGeometry args={[0.18, 32, 32]} />
          <MeshDistortMaterial
            color="#22d3ee"
            emissive="#06b6d4"
            distort={0.4}
            speed={3}
            roughness={0.1}
          />
        </mesh>
      </Float>

      {/* Biometric Gyro Ring */}
      <mesh ref={ringRef} position={[0, 1.1, 0]}>
        <torusGeometry args={[0.7, 0.015, 16, 100]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1} />
      </mesh>

      {/* Hologram Pedestal */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 1.4, 32]} />
        <meshBasicMaterial color="#0284c7" wireframe side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function TrainerAvatar3D() {
  return (
    <div className="relative w-full h-[450px] lg:h-[550px] rounded-2xl overflow-hidden bg-slate-950/60 border border-cyan-500/30 backdrop-blur-xl">
      <div className="absolute top-4 left-4 z-10 flex items-center space-x-2">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
        <span className="text-xs font-mono font-medium tracking-widest text-cyan-400 uppercase">
          AI Trainer Engine: Active
        </span>
      </div>

      <div className="absolute top-4 right-4 z-10 text-right">
        <p className="text-[10px] font-mono text-slate-400">FPS: 60 | RENDER: WEBGL2</p>
        <p className="text-xs font-mono text-cyan-300">BIO-SYNC: READY</p>
      </div>

      <Canvas camera={{ position: [0, 1.5, 4], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#38bdf8" />
        <pointLight position={[-5, -2, -2]} intensity={1.2} color="#a855f7" />
        <HologramTrainer />
        <OrbitControls
          enableZoom={false}
          maxPolarAngle={Math.PI / 2 + 0.1}
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950 to-transparent" />
    </div>
  );
}
