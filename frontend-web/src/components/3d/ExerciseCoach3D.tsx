// src/components/3d/ExerciseCoach3D.tsx
"use client";

import React, { useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { MapPin, Dumbbell, SkipForward, RotateCcw } from "lucide-react";
import type { AnimationType, PoseKey } from "@/data/exercisesData";

interface CoachProps {
  animationType: AnimationType;
  poseKey?: PoseKey;
  muscleTarget: string;
  exerciseName?: string;
}

/**
 * Articulated, shaded 3D Human Figure supporting distinct per-exercise poses
 */
function Realistic3DPerson({
  poseKey = "pushup",
  isWalking = false,
}: {
  poseKey?: PoseKey;
  isWalking?: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Reset default standing pose
    if (rootRef.current) {
      rootRef.current.position.set(0, 0, 0);
      rootRef.current.rotation.set(0, 0, 0);
    }
    if (torsoRef.current) torsoRef.current.rotation.set(0, 0, 0);
    if (leftArmRef.current) leftArmRef.current.rotation.set(0, 0, 0.12);
    if (rightArmRef.current) rightArmRef.current.rotation.set(0, 0, -0.12);
    if (leftForearmRef.current) leftForearmRef.current.rotation.set(0, 0, 0);
    if (rightForearmRef.current) rightForearmRef.current.rotation.set(0, 0, 0);
    if (leftLegRef.current) leftLegRef.current.rotation.set(0, 0, 0);
    if (rightLegRef.current) rightLegRef.current.rotation.set(0, 0, 0);
    if (leftShinRef.current) leftShinRef.current.rotation.set(0, 0, 0);
    if (rightShinRef.current) rightShinRef.current.rotation.set(0, 0, 0);

    if (isWalking) {
      const walk = Math.sin(t * 6);
      if (leftLegRef.current) leftLegRef.current.rotation.x = walk * 0.55;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -walk * 0.55;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -walk * 0.45;
      if (rightArmRef.current) rightArmRef.current.rotation.x = walk * 0.45;
      if (rootRef.current) rootRef.current.position.y = Math.abs(Math.sin(t * 6)) * 0.05;
      return;
    }

    const cycle = (Math.sin(t * 2.4) + 1) / 2; // 0 -> 1 -> 0

    switch (poseKey) {
      case "bench_press":
      case "skullcrusher": {
        // Lying flat on bench
        if (rootRef.current) {
          rootRef.current.rotation.x = -Math.PI / 2;
          rootRef.current.position.set(0, 0.52, 0.45);
        }
        if (leftLegRef.current) leftLegRef.current.rotation.x = 1.2;
        if (rightLegRef.current) rightLegRef.current.rotation.x = 1.2;
        if (leftShinRef.current) leftShinRef.current.rotation.x = 1.3;
        if (rightShinRef.current) rightShinRef.current.rotation.x = 1.3;
        if (poseKey === "bench_press") {
          if (leftArmRef.current) leftArmRef.current.rotation.set(-1.55, 0, 0.25 + (1 - cycle) * 0.4);
          if (rightArmRef.current) rightArmRef.current.rotation.set(-1.55, 0, -0.25 - (1 - cycle) * 0.4);
          if (leftForearmRef.current) leftForearmRef.current.rotation.x = -(1 - cycle) * 1.1;
          if (rightForearmRef.current) rightForearmRef.current.rotation.x = -(1 - cycle) * 1.1;
        } else {
          if (leftArmRef.current) leftArmRef.current.rotation.x = -1.75;
          if (rightArmRef.current) rightArmRef.current.rotation.x = -1.75;
          if (leftForearmRef.current) leftForearmRef.current.rotation.x = -cycle * 1.4;
          if (rightForearmRef.current) rightForearmRef.current.rotation.x = -cycle * 1.4;
        }
        break;
      }

      case "incline_press": {
        // Seated at 45° incline on bench
        if (rootRef.current) {
          rootRef.current.rotation.x = -0.65;
          rootRef.current.position.set(0, 0.35, 0.25);
        }
        if (leftLegRef.current) leftLegRef.current.rotation.x = 0.8;
        if (rightLegRef.current) rightLegRef.current.rotation.x = 0.8;
        if (leftShinRef.current) leftShinRef.current.rotation.x = 1.1;
        if (rightShinRef.current) rightShinRef.current.rotation.x = 1.1;
        if (leftArmRef.current) leftArmRef.current.rotation.set(-1.2 - cycle * 0.4, 0, 0.35);
        if (rightArmRef.current) rightArmRef.current.rotation.set(-1.2 - cycle * 0.4, 0, -0.35);
        if (leftForearmRef.current) leftForearmRef.current.rotation.x = -(1 - cycle) * 1.1;
        if (rightForearmRef.current) rightForearmRef.current.rotation.x = -(1 - cycle) * 1.1;
        break;
      }

      case "chest_fly": {
        if (leftArmRef.current) leftArmRef.current.rotation.set(-1.35, 0, 0.2 + cycle * 0.95);
        if (rightArmRef.current) rightArmRef.current.rotation.set(-1.35, 0, -0.2 - cycle * 0.95);
        if (leftForearmRef.current) leftForearmRef.current.rotation.x = -0.25;
        if (rightForearmRef.current) rightForearmRef.current.rotation.x = -0.25;
        break;
      }

      case "pushup": {
        if (rootRef.current) {
          rootRef.current.rotation.x = Math.PI / 2 - 0.12;
          rootRef.current.position.set(0, 0.35 - cycle * 0.22, -0.35);
        }
        if (leftArmRef.current) leftArmRef.current.rotation.set(-1.3, 0, 0.35 + cycle * 0.4);
        if (rightArmRef.current) rightArmRef.current.rotation.set(-1.3, 0, -0.35 - cycle * 0.4);
        if (leftForearmRef.current) leftForearmRef.current.rotation.x = -0.5 - cycle * 0.7;
        if (rightForearmRef.current) rightForearmRef.current.rotation.x = -0.5 - cycle * 0.7;
        break;
      }

      case "squat": {
        if (rootRef.current) rootRef.current.position.y = -cycle * 0.42;
        if (torsoRef.current) torsoRef.current.rotation.x = cycle * 0.25;
        if (leftLegRef.current) leftLegRef.current.rotation.x = -cycle * 1.15;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -cycle * 1.15;
        if (leftShinRef.current) leftShinRef.current.rotation.x = cycle * 1.25;
        if (rightShinRef.current) rightShinRef.current.rotation.x = cycle * 1.25;
        if (leftArmRef.current) leftArmRef.current.rotation.x = -cycle * 1.1;
        if (rightArmRef.current) rightArmRef.current.rotation.x = -cycle * 1.1;
        break;
      }

      case "lunge": {
        if (rootRef.current) rootRef.current.position.y = -cycle * 0.32;
        if (leftLegRef.current) leftLegRef.current.rotation.x = -0.6 - cycle * 0.55;
        if (leftShinRef.current) leftShinRef.current.rotation.x = 0.7 + cycle * 0.6;
        if (rightLegRef.current) rightLegRef.current.rotation.x = 0.5 + cycle * 0.35;
        if (rightShinRef.current) rightShinRef.current.rotation.x = 0.6 + cycle * 0.6;
        break;
      }

      case "leg_press":
      case "leg_extension": {
        // Seated on machine
        if (rootRef.current) rootRef.current.position.set(0, -0.15, 0.15);
        if (leftLegRef.current) leftLegRef.current.rotation.x = -1.45;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -1.45;
        if (leftShinRef.current) leftShinRef.current.rotation.x = (1 - cycle) * 1.35;
        if (rightShinRef.current) rightShinRef.current.rotation.x = (1 - cycle) * 1.35;
        break;
      }

      case "shoulder_press": {
        if (leftArmRef.current) leftArmRef.current.rotation.set(0, 0, 1.35 + cycle * 1.45);
        if (rightArmRef.current) rightArmRef.current.rotation.set(0, 0, -1.35 - cycle * 1.45);
        if (leftForearmRef.current) leftForearmRef.current.rotation.z = -1.2 + cycle * 1.1;
        if (rightForearmRef.current) rightForearmRef.current.rotation.z = 1.2 - cycle * 1.1;
        break;
      }

      case "lateral_raise": {
        if (leftArmRef.current) leftArmRef.current.rotation.z = 0.15 + cycle * 1.35;
        if (rightArmRef.current) rightArmRef.current.rotation.z = -0.15 - cycle * 1.35;
        break;
      }

      case "lat_pulldown": {
        // Seated pulling overhead bar down
        if (rootRef.current) rootRef.current.position.set(0, -0.2, 0.1);
        if (leftLegRef.current) leftLegRef.current.rotation.x = -1.3;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -1.3;
        if (leftShinRef.current) leftShinRef.current.rotation.x = 1.3;
        if (rightShinRef.current) rightShinRef.current.rotation.x = 1.3;
        if (leftArmRef.current) leftArmRef.current.rotation.z = 2.6 - cycle * 1.3;
        if (rightArmRef.current) rightArmRef.current.rotation.z = -2.6 + cycle * 1.3;
        break;
      }

      case "cable_row": {
        // Seated horizontal cable row
        if (rootRef.current) rootRef.current.position.set(0, -0.25, 0.15);
        if (leftLegRef.current) leftLegRef.current.rotation.x = -1.45;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -1.45;
        if (leftArmRef.current) leftArmRef.current.rotation.x = -1.35 + cycle * 0.9;
        if (rightArmRef.current) rightArmRef.current.rotation.x = -1.35 + cycle * 0.9;
        if (leftForearmRef.current) leftForearmRef.current.rotation.x = -cycle * 1.2;
        if (rightForearmRef.current) rightForearmRef.current.rotation.x = -cycle * 1.2;
        break;
      }

      case "barbell_row": {
        if (torsoRef.current) torsoRef.current.rotation.x = 0.72;
        if (leftLegRef.current) leftLegRef.current.rotation.x = -0.2;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -0.2;
        if (leftArmRef.current) leftArmRef.current.rotation.x = -0.6 + cycle * 0.75;
        if (rightArmRef.current) rightArmRef.current.rotation.x = -0.6 + cycle * 0.75;
        if (leftForearmRef.current) leftForearmRef.current.rotation.x = -cycle * 1.15;
        if (rightForearmRef.current) rightForearmRef.current.rotation.x = -cycle * 1.15;
        break;
      }

      case "bicep_curl":
      case "hammer_curl":
      case "preacher_curl": {
        if (leftArmRef.current) leftArmRef.current.rotation.x = poseKey === "preacher_curl" ? -0.55 : 0.05;
        if (rightArmRef.current) rightArmRef.current.rotation.x = poseKey === "preacher_curl" ? -0.55 : 0.05;
        if (leftForearmRef.current) leftForearmRef.current.rotation.x = -cycle * 1.9;
        if (rightForearmRef.current) rightForearmRef.current.rotation.x = -cycle * 1.9;
        break;
      }

      case "tricep_pushdown": {
        if (leftArmRef.current) leftArmRef.current.rotation.x = 0.05;
        if (rightArmRef.current) rightArmRef.current.rotation.x = 0.05;
        if (leftForearmRef.current) leftForearmRef.current.rotation.x = -1.45 + cycle * 1.35;
        if (rightForearmRef.current) rightForearmRef.current.rotation.x = -1.45 + cycle * 1.35;
        break;
      }

      case "tricep_dip": {
        if (rootRef.current) rootRef.current.position.set(0, 0.15 - cycle * 0.25, 0.25);
        if (leftLegRef.current) leftLegRef.current.rotation.x = -1.2;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -1.2;
        if (leftArmRef.current) leftArmRef.current.rotation.x = 0.45 + cycle * 0.35;
        if (rightArmRef.current) rightArmRef.current.rotation.x = 0.45 + cycle * 0.35;
        if (leftForearmRef.current) leftForearmRef.current.rotation.x = -cycle * 1.1;
        if (rightForearmRef.current) rightForearmRef.current.rotation.x = -cycle * 1.1;
        break;
      }

      case "plank":
      default: {
        if (rootRef.current) {
          rootRef.current.rotation.x = Math.PI / 2 - 0.06;
          rootRef.current.position.set(0, 0.28, -0.35);
        }
        if (leftArmRef.current) leftArmRef.current.rotation.x = -1.35;
        if (rightArmRef.current) rightArmRef.current.rotation.x = -1.35;
        break;
      }
    }
  });

  const skinColor = "#e0ac69";
  const jerseyColor = "#0284c7";
  const shortsColor = "#1e293b";
  const shoeColor = "#f8fafc";
  const hasDumbbells =
    poseKey === "bicep_curl" ||
    poseKey === "hammer_curl" ||
    poseKey === "preacher_curl" ||
    poseKey === "shoulder_press" ||
    poseKey === "lateral_raise" ||
    poseKey === "incline_press" ||
    poseKey === "barbell_row";

  return (
    <group ref={rootRef}>
      <group ref={torsoRef} position={[0, 0.92, 0]}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshStandardMaterial color={skinColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.055, 0.06, 0.12, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.18, 0]} castShadow>
          <boxGeometry args={[0.38, 0.48, 0.22]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.45} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.25, 0.36, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.048, 0.28, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.28, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <cylinderGeometry args={[0.046, 0.038, 0.26, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.55} />
            </mesh>
            {hasDumbbells && (
              <mesh position={[0, -0.27, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.042, 0.042, 0.2, 12]} />
                <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
              </mesh>
            )}
          </group>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.25, 0.36, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.048, 0.28, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.28, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <cylinderGeometry args={[0.046, 0.038, 0.26, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.55} />
            </mesh>
            {hasDumbbells && (
              <mesh position={[0, -0.27, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.042, 0.042, 0.2, 12]} />
                <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
              </mesh>
            )}
          </group>
        </group>
      </group>

      <mesh position={[0, 0.8, 0]} castShadow>
        <boxGeometry args={[0.34, 0.18, 0.22]} />
        <meshStandardMaterial color={shortsColor} roughness={0.7} />
      </mesh>

      <group ref={leftLegRef} position={[-0.1, 0.72, 0]}>
        <mesh position={[0, -0.18, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.06, 0.36, 12]} />
          <meshStandardMaterial color={shortsColor} roughness={0.7} />
        </mesh>
        <group ref={leftShinRef} position={[0, -0.36, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.045, 0.34, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.35, 0.04]} castShadow>
            <boxGeometry args={[0.1, 0.07, 0.18]} />
            <meshStandardMaterial color={shoeColor} roughness={0.4} />
          </mesh>
        </group>
      </group>

      <group ref={rightLegRef} position={[0.1, 0.72, 0]}>
        <mesh position={[0, -0.18, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.06, 0.36, 12]} />
          <meshStandardMaterial color={shortsColor} roughness={0.7} />
        </mesh>
        <group ref={rightShinRef} position={[0, -0.36, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.045, 0.34, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.35, 0.04]} castShadow>
            <boxGeometry args={[0.1, 0.07, 0.18]} />
            <meshStandardMaterial color={shoeColor} roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function CityCommuteScene({ onArrive }: { onArrive: () => void }) {
  const walkerRef = useRef<THREE.Group>(null);
  const arrivedRef = useRef(false);

  useFrame(({ camera }, delta) => {
    if (!walkerRef.current || arrivedRef.current) return;
    walkerRef.current.position.x += delta * 2.2;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, walkerRef.current.position.x, 0.08);
    camera.lookAt(walkerRef.current.position.x, 1.0, 0);

    if (walkerRef.current.position.x >= 5.2) {
      arrivedRef.current = true;
      onArrive();
    }
  });

  return (
    <group>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 14]} />
        <meshStandardMaterial color="#26323a" roughness={0.96} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 2.2]} />
        <meshStandardMaterial color="#323b40" roughness={0.94} />
      </mesh>
      {[-1.42, 1.42].map((z) => (
        <mesh key={z} position={[0, 0.015, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[24, 0.48]} />
          <meshStandardMaterial color="#68736f" roughness={0.9} />
        </mesh>
      ))}
      {[-6, -4, -2, 0, 2, 4].map((x) => (
        <mesh key={x} position={[x, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.1, 0.12]} />
          <meshStandardMaterial color="#e5c27b" emissive="#d4a84e" emissiveIntensity={0.08} />
        </mesh>
      ))}
      <group position={[-6.2, 0, -2.2]}>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[2.2, 1.8, 2.0]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
        <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.8, 1.1, 4]} />
          <meshStandardMaterial color="#e11d48" />
        </mesh>
      </group>
      {[
        { x: -2.5, h: 3.6, c: "#45545c" },
        { x: 0.2, h: 4.8, c: "#35444c" },
        { x: 2.8, h: 3.2, c: "#4b5a60" },
      ].map((b, i) => (
        <group key={i} position={[b.x, 0, -3.5]}>
          <mesh position={[0, b.h / 2, 0]}>
            <boxGeometry args={[1.8, b.h, 1.6]} />
            <meshStandardMaterial color={b.c} roughness={0.88} />
          </mesh>
          {Array.from({ length: Math.floor(b.h / 0.9) }, (_, row) => (
            <mesh key={row} position={[0, 0.55 + row * 0.9, -0.81]}>
              <boxGeometry args={[1.12, 0.42, 0.035]} />
              <meshStandardMaterial
                color="#a8c6c5"
                emissive="#71aab1"
                emissiveIntensity={0.22}
                roughness={0.38}
              />
            </mesh>
          ))}
        </group>
      ))}
      {[-4.8, 1.8, 4.7].map((x) => (
        <group key={x} position={[x, 0, 2.4]}>
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.07, 0.1, 1.45, 8]} />
            <meshStandardMaterial color="#675647" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.75, 0]}>
            <icosahedronGeometry args={[0.72, 1]} />
            <meshStandardMaterial color="#526d5b" roughness={0.95} />
          </mesh>
        </group>
      ))}
      {[-3.5, 0, 3.5].map((x) => (
        <group key={x} position={[x, 0, -1.4]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 2.4, 8]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          <mesh position={[0, 2.4, 0.15]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color="#fde047" emissive="#fde047" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}
      <group position={[6.2, 0, -2.2]}>
        <mesh position={[0, 1.4, 0]}>
          <boxGeometry args={[2.8, 2.8, 2.4]} />
          <meshStandardMaterial color="#26343a" roughness={0.78} />
        </mesh>
        <mesh position={[0, 2.4, 1.25]}>
          <boxGeometry args={[2.0, 0.45, 0.08]} />
          <meshStandardMaterial color="#78d3c8" emissive="#4bc5b3" emissiveIntensity={0.7} />
        </mesh>
      </group>
      <group ref={walkerRef} position={[-5.2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Realistic3DPerson poseKey="squat" isWalking />
      </group>
    </group>
  );
}

function GymWorkspaceScene({ poseKey }: { poseKey: PoseKey }) {
  return (
    <group>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#263038" roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.6, 3.0]} />
        <meshStandardMaterial color="#39454a" roughness={0.92} />
      </mesh>
      <gridHelper args={[14, 28, "#344b50", "#29373c"]} position={[0, 0.005, 0]} />
      <mesh position={[0, 2.7, -5.7]}>
        <boxGeometry args={[14, 5.4, 0.18]} />
        <meshStandardMaterial color="#344148" roughness={0.92} />
      </mesh>
      {[-4.8, -2.4, 0, 2.4, 4.8].map((x) => (
        <mesh key={x} position={[x, 2.35, -5.59]}>
          <boxGeometry args={[1.55, 1.5, 0.035]} />
          <meshStandardMaterial
            color="#59747a"
            emissive="#4b8d92"
            emissiveIntensity={0.16}
            roughness={0.48}
          />
        </mesh>
      ))}
      {(poseKey === "bench_press" ||
        poseKey === "incline_press" ||
        poseKey === "skullcrusher" ||
        poseKey === "tricep_dip") && (
        <group position={[0, 0.22, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.1, 1.35]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.12, -0.45]}>
            <boxGeometry args={[0.1, 0.22, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.12, 0.45]}>
            <boxGeometry args={[0.1, 0.22, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.7} />
          </mesh>
        </group>
      )}
      <group position={[0, 0, -1.6]}>
        <mesh position={[-1.2, 1.2, 0]} castShadow>
          <boxGeometry args={[0.09, 2.4, 0.09]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[1.2, 1.2, 0]} castShadow>
          <boxGeometry args={[0.09, 2.4, 0.09]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.35, 0]}>
          <boxGeometry args={[2.5, 0.08, 0.08]} />
          <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 1.35, 0.12]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 2.6, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        {[-1.1, 1.1].map((px) => (
          <mesh key={px} position={[px, 1.35, 0.12]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.08, 20]} />
            <meshStandardMaterial color="#0f172a" metalness={0.4} roughness={0.5} />
          </mesh>
        ))}
      </group>
      <group position={[-2.4, 0, -0.6]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.45, 0.9, 1.4]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        {[-0.4, 0, 0.4].map((dz) => (
          <mesh key={dz} position={[0, 0.96, dz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.32, 12]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
        ))}
      </group>
      <group position={[2.4, 0, -0.6]}>
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[0.55, 2.4, 0.55]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[-0.3, 2.25, 0]}>
          <boxGeometry args={[0.4, 0.08, 0.12]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.4} />
        </mesh>
      </group>
      <group scale={1.15}>
        <Realistic3DPerson poseKey={poseKey} />
      </group>
    </group>
  );
}

function FallbackLoader() {
  return (
    <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-[var(--accent)] animate-pulse">
      PREPARING YOUR TRAINING SPACE...
    </div>
  );
}

export default function ExerciseCoach3D({
  poseKey = "pushup",
  muscleTarget,
  exerciseName,
}: CoachProps) {
  const [stage, setStage] = useState<"commute" | "gym">("commute");

  return (
    <div className="relative h-[clamp(340px,48vw,560px)] w-full overflow-hidden rounded-[1.75rem] border border-cyan-200/15 bg-[#11191e] shadow-[0_24px_70px_rgba(2,8,23,0.35)] sm:rounded-[2rem]">
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(8,15,20,0.46),transparent_24%,transparent_64%,rgba(8,15,20,0.72))]" />
      <div className="absolute left-3 top-3 z-10 flex max-w-[72%] items-center gap-2 rounded-full border border-white/10 bg-slate-950/65 px-3 py-2 backdrop-blur-md sm:left-5 sm:top-5">
        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.8)]" />
        <span className="truncate text-[9px] font-bold uppercase tracking-[0.13em] text-cyan-100 sm:text-[10px] sm:tracking-[0.16em]">
          {stage === "commute" ? (
            <>
              <MapPin className="mr-1 inline h-3 w-3" /> HOME → CITY → AURA.FIT
            </>
          ) : (
            <>
              <Dumbbell className="mr-1 inline h-3 w-3" /> TRAINING FLOOR • {muscleTarget}
              {exerciseName ? ` • ${exerciseName}` : ""}
            </>
          )}
        </span>
      </div>

      <div className="absolute right-3 top-3 z-10 flex items-center gap-2 sm:right-5 sm:top-5">
        {stage === "commute" ? (
          <button
            type="button"
            onClick={() => setStage("gym")}
            className="rounded-full border border-white/10 bg-cyan-200 px-3 py-2 text-[10px] font-bold text-slate-950 shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 flex items-center gap-1 cursor-pointer"
          >
            <SkipForward className="w-3 h-3" /> Skip to gym
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStage("commute")}
            className="rounded-full border border-white/15 bg-slate-950/65 px-3 py-2 text-[10px] font-semibold text-slate-100 backdrop-blur-md transition hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Replay city walk
          </button>
        )}
      </div>

      <div
      aria-live="polite"
      className="absolute bottom-4 left-4 z-10 w-[min(100%-2rem,25rem)] rounded-2xl border border-white/15 bg-slate-950/70 p-4 shadow-xl backdrop-blur-lg sm:bottom-6 sm:left-6 sm:p-5"
      >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-200">
          {stage === "commute" ? "Your city-to-gym journey" : "You’ve arrived"}
        </p>
        <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-2 py-1 text-[9px] font-semibold text-slate-300">
          {stage === "commute" ? "01 / 02" : "02 / 02"}
        </span>
      </div>
      <p className="mt-1 text-sm font-semibold text-white sm:text-base">
        {stage === "commute"
          ? "Take a moment. Your training space is ahead."
          : "Welcome in. Your 3D coach is ready."}
      </p>
      <div aria-hidden="true" className="mt-3 flex items-center gap-2">
        <span className={`h-1.5 flex-1 rounded-full ${stage === "commute" ? "bg-cyan-200" : "bg-emerald-300"}`} />
        <span className={`h-1.5 flex-1 rounded-full ${stage === "gym" ? "bg-cyan-200" : "bg-white/15"}`} />
      </div>
      </div>

      <Suspense fallback={<FallbackLoader />}>
        <Canvas
          shadows
          camera={
            stage === "commute"
            ? { position: [-4.5, 3.1, 8], fov: 48 }
            : { position: [3.5, 2.35, 4.2], fov: 44 }
          }
        dpr={[1, 1.35]}
          gl={{ powerPreference: "high-performance", antialias: true }}
        >
          <color attach="background" args={[stage === "commute" ? "#9baeb0" : "#182329"]} />
          {stage === "commute" && <fog attach="fog" args={["#9baeb0", 13, 30]} />}
          <hemisphereLight args={["#d8e8e4", "#3b4748", 1.2]} />
          <ambientLight intensity={0.55} />
          <directionalLight position={[4, 7, 5]} intensity={2} castShadow />
          <pointLight position={[-3, 3, 2]} intensity={1.05} color="#75c7bf" />
          <pointLight position={[3, 2.7, -2]} intensity={0.55} color="#f4c98a" />
          {stage === "gym" && (
            <pointLight position={[0, 2.8, 2.6]} intensity={0.8} color="#f4e3c3" />
          )}
          {stage === "commute" ? (
            <CityCommuteScene onArrive={() => setStage("gym")} />
          ) : (
            <>
              <GymWorkspaceScene poseKey={poseKey} />
              <OrbitControls
                target={[0, 0.9, 0]}
                enableZoom={false}
                maxPolarAngle={Math.PI / 2 + 0.05}
              />
            </>
          )}
        </Canvas>
      </Suspense>
    </div>
  );
}
