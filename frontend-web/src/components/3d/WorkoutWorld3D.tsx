"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { ExerciseItem } from "@/data/drills";

type WorldLocation = "city" | "gym";
type AvatarMode = "idle" | "walking" | "warmup" | "exercise";

interface WorkoutWorld3DProps {
  location: WorldLocation;
  travelProgress: number;
  mode: AvatarMode;
  animationType: ExerciseItem["animationType"];
  phaseIndex: number;
  demoPlaying: boolean;
}

function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.12, 0.18, 1.5, 8]} />
        <meshStandardMaterial color="#713f12" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.8, 0]}>
        <icosahedronGeometry args={[0.75, 1]} />
        <meshStandardMaterial color="#15803d" roughness={0.85} />
      </mesh>
      <mesh position={[0.38, 1.62, 0.05]}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#22c55e" roughness={0.85} />
      </mesh>
    </group>
  );
}

function House({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[3, 2.4, 2.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.75, 0]}>
        <coneGeometry args={[2.1, 1.2, 4]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.72, 1.12]}>
        <boxGeometry args={[0.56, 1.45, 0.12]} />
        <meshStandardMaterial color="#713f12" />
      </mesh>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, 1.55, 1.13]}>
          <boxGeometry args={[0.48, 0.55, 0.1]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#0369a1" emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function GymExterior() {
  return (
    <group position={[5, 0, -3]}>
      <mesh position={[0, 1.55, 0]}>
        <boxGeometry args={[4.5, 3.1, 2.4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.22} roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.55, 1.22]}>
        <boxGeometry args={[3.5, 0.42, 0.12]} />
        <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={1.1} />
      </mesh>
      <mesh position={[-0.85, 1.35, 1.24]}>
        <boxGeometry args={[1.1, 1.65, 0.08]} />
        <meshStandardMaterial color="#67e8f9" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0.65, 1.35, 1.24]}>
        <boxGeometry args={[1.65, 1.65, 0.08]} />
        <meshStandardMaterial color="#0e7490" metalness={0.42} roughness={0.25} />
      </mesh>
      <mesh position={[1.75, 0.78, 1.25]}>
        <boxGeometry args={[0.42, 1.55, 0.1]} />
        <meshStandardMaterial color="#a5f3fc" />
      </mesh>
    </group>
  );
}

function CityBlock({ position, width, height }: {
  position: [number, number, number];
  width: number;
  height: number;
}) {
  const rows = Math.max(2, Math.floor(height / 1.25));
  const columns = Math.max(2, Math.floor(width / 1.15));
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, 1.6]} />
        <meshStandardMaterial color="#64748b" roughness={0.88} />
      </mesh>
      {Array.from({ length: rows * columns }, (_, index) => {
        const row = Math.floor(index / columns);
        const column = index % columns;
        const x = -width / 2 + ((column + 1) * width) / (columns + 1);
        const y = 0.6 + row * 1.15;
        return (
          <mesh key={index} position={[x, y, 0.82]}>
            <boxGeometry args={[0.38, 0.52, 0.04]} />
            <meshStandardMaterial
              color={index % 3 === 0 ? "#67e8f9" : "#cbd5e1"}
              emissive={index % 3 === 0 ? "#0e7490" : "#000000"}
              emissiveIntensity={0.22}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function CityScene({
  travelProgress,
  mode,
}: Pick<WorkoutWorld3DProps, "travelProgress" | "mode">) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}>
        <planeGeometry args={[30, 18]} />
        <meshStandardMaterial color="#365b45" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0.6]}>
        <planeGeometry args={[22, 3.1]} />
        <meshStandardMaterial color="#263445" roughness={0.95} />
      </mesh>
      {Array.from({ length: 10 }, (_, index) => (
        <mesh
          key={index}
          position={[-9.5 + index * 2.1, -0.055, 0.6]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[1.05, 0.08]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
      ))}
      <House position={[-7, 0, -3]} />
      <House position={[-2.2, 0, -3.4]} />
      <GymExterior />
      <CityBlock position={[-11.3, 0, -8]} width={3} height={7} />
      <CityBlock position={[-7.3, 0, -8.5]} width={3.5} height={9} />
      <CityBlock position={[0, 0, -9]} width={4.5} height={8} />
      <CityBlock position={[9.2, 0, -8.5]} width={4.2} height={10} />
      {[-9.5, 10.5].map((x) => (
        <Tree key={x} position={[x, 0, 3.3]} />
      ))}
      <Character
        position={[-4.5 + Math.min(Math.max(travelProgress, 0), 1) * 9.5, 0, 1.25]}
        mode={mode}
        animationType="squat"
        phaseIndex={0}
        demoPlaying={mode === "walking"}
      />
    </group>
  );
}

function Dumbbell({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.07, 0.07, 0.65, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.16, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function TrainingFloor() {
  return (
    <group>
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <boxGeometry args={[16, 0.24, 12]} />
        <meshStandardMaterial color="#172334" roughness={0.88} />
      </mesh>
      <mesh position={[0, 2.8, -5.9]}>
        <boxGeometry args={[16, 5.8, 0.22]} />
        <meshStandardMaterial color="#26374c" roughness={0.85} />
      </mesh>
      {[-5.5, -2.8, 0, 2.8, 5.5].map((x) => (
        <mesh key={x} position={[x, 2.75, -5.75]}>
          <boxGeometry args={[1.85, 1.55, 0.08]} />
          <meshStandardMaterial color="#0e7490" emissive="#164e63" emissiveIntensity={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 0.07, 0.2]}>
        <boxGeometry args={[4.4, 0.08, 4.2]} />
        <meshStandardMaterial color="#0e7490" roughness={0.9} />
      </mesh>

      <group position={[-4.2, 0, -2.1]}>
        <mesh position={[0, 1.65, 0]}>
          <boxGeometry args={[0.15, 3.3, 0.15]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} />
        </mesh>
        <mesh position={[1.8, 1.65, 0]}>
          <boxGeometry args={[0.15, 3.3, 0.15]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} />
        </mesh>
        <mesh position={[0.9, 3.12, 0]}>
          <boxGeometry args={[2.1, 0.15, 0.15]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
      </group>

      <group position={[4.2, 0, -1.6]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[2.4, 0.22, 0.72]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        {[-0.95, 0.95].map((x) => (
          <mesh key={x} position={[x, 0.2, 0]}>
            <boxGeometry args={[0.12, 0.42, 0.12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} />
          </mesh>
        ))}
      </group>
      <group position={[-5.8, 0.18, 1.5]}>
        <Dumbbell position={[-0.45, 0, 0]} />
        <Dumbbell position={[0.45, 0, 0]} />
      </group>
      <mesh position={[5.8, 0.55, 1.6]}>
        <sphereGeometry args={[0.42, 20, 16]} />
        <meshStandardMaterial color="#f97316" roughness={0.8} />
      </mesh>
      <mesh position={[0, 5.8, 0]}>
        <boxGeometry args={[0.12, 0.12, 7]} />
        <meshBasicMaterial color="#67e8f9" />
      </mesh>
    </group>
  );
}

function Character({
  position,
  mode,
  animationType,
  phaseIndex,
  demoPlaying,
}: {
  position: [number, number, number];
  mode: AvatarMode;
  animationType: ExerciseItem["animationType"];
  phaseIndex: number;
  demoPlaying: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    const cycle = (Math.sin(time * 2.6) + 1) / 2;
    const progress = demoPlaying ? cycle : Math.max(0, Math.min(phaseIndex, 3)) / 3;
    const bend = progress * 0.58;

    if (root.current) {
      root.current.rotation.z =
        mode === "exercise" && animationType === "plank" ? -Math.PI / 2 : 0;
      root.current.position.y =
        mode === "exercise" && animationType === "squat" ? position[1] - bend * 0.28 : position[1];
    }

    if (torso.current) {
      torso.current.rotation.z =
        mode === "exercise" && animationType === "squat" ? -bend * 0.12 : 0;
    }

    if (leftArm.current && rightArm.current && leftLeg.current && rightLeg.current) {
      if (mode === "walking") {
        leftArm.current.rotation.z = Math.sin(time * 4) * 0.45;
        rightArm.current.rotation.z = -Math.sin(time * 4) * 0.45;
        leftLeg.current.rotation.z = -Math.sin(time * 4) * 0.35;
        rightLeg.current.rotation.z = Math.sin(time * 4) * 0.35;
      } else if (mode === "warmup") {
        leftArm.current.rotation.z = 0.4 + Math.sin(time * 2) * 0.25;
        rightArm.current.rotation.z = -0.4 - Math.sin(time * 2) * 0.25;
      } else if (mode === "exercise") {
        leftArm.current.rotation.z = -0.3 - bend;
        rightArm.current.rotation.z = 0.3 + bend;
        if (animationType === "row" || animationType === "curl") {
          leftArm.current.rotation.x = bend * 0.55;
          rightArm.current.rotation.x = bend * 0.55;
        }
        if (animationType === "press") {
          leftArm.current.rotation.x = -bend * 0.45;
          rightArm.current.rotation.x = -bend * 0.45;
        }
        if (animationType === "extension") {
          leftArm.current.rotation.z = -0.8 + bend * 0.45;
          rightArm.current.rotation.z = 0.8 - bend * 0.45;
        }
        leftLeg.current.rotation.z = animationType === "squat" ? bend * 0.28 : 0;
        rightLeg.current.rotation.z = animationType === "squat" ? -bend * 0.28 : 0;
      } else {
        leftArm.current.rotation.set(0, 0, -0.15);
        rightArm.current.rotation.set(0, 0, 0.15);
        leftLeg.current.rotation.set(0, 0, 0);
        rightLeg.current.rotation.set(0, 0, 0);
      }
    }
  });

  return (
    <group ref={root} position={position}>
      <group ref={torso} position={[0, 0.95, 0]}>
        <mesh position={[0, 0.12, 0]}>
          <capsuleGeometry args={[0.22, 0.48, 5, 12]} />
          <meshStandardMaterial color="#0891b2" metalness={0.18} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.82, 0]}>
          <sphereGeometry args={[0.19, 20, 18]} />
          <meshStandardMaterial color="#c08457" roughness={0.8} />
        </mesh>
      </group>
      <group ref={leftArm} position={[-0.3, 1.55, 0]}>
        <mesh position={[-0.08, -0.32, 0]}>
          <capsuleGeometry args={[0.075, 0.44, 4, 8]} />
          <meshStandardMaterial color="#c08457" roughness={0.8} />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.3, 1.55, 0]}>
        <mesh position={[0.08, -0.32, 0]}>
          <capsuleGeometry args={[0.075, 0.44, 4, 8]} />
          <meshStandardMaterial color="#c08457" roughness={0.8} />
        </mesh>
      </group>
      <group ref={leftLeg} position={[-0.14, 0.62, 0]}>
        <mesh position={[0, -0.38, 0]}>
          <capsuleGeometry args={[0.09, 0.48, 4, 8]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.7} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.14, 0.62, 0]}>
        <mesh position={[0, -0.38, 0]}>
          <capsuleGeometry args={[0.09, 0.48, 4, 8]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

export default function WorkoutWorld3D({
  location,
  travelProgress,
  mode,
  animationType,
  phaseIndex,
  demoPlaying,
}: WorkoutWorld3DProps) {
  return (
    <div
      className="relative h-[360px] w-full overflow-hidden rounded-[2rem] border border-cyan-400/20 bg-slate-950 shadow-[0_24px_80px_rgba(2,8,23,0.65)] sm:h-[480px]"
      aria-label={location === "city" ? "Procedural 3D city journey" : "Procedural 3D gym and workout guide"}
    >
      <Canvas
        camera={
          location === "city"
            ? { position: [0, 6.4, 13.5], fov: 44 }
            : { position: [0, 4.2, 9.5], fov: 45 }
        }
        dpr={[1, 1.5]}
        gl={{ powerPreference: "high-performance", antialias: true }}
      >
        <color attach="background" args={[location === "city" ? "#b9e8f1" : "#101b2c"]} />
        <fog attach="fog" args={[location === "city" ? "#b9e8f1" : "#101b2c", 18, 42]} />
        <ambientLight intensity={location === "city" ? 1.15 : 0.75} />
        <directionalLight
          position={[5, 9, 6]}
          intensity={location === "city" ? 2 : 1.25}
        />
        <pointLight position={[-4, 3, 1]} intensity={0.8} color="#22d3ee" />
        {location === "city" ? (
          <CityScene travelProgress={travelProgress} mode={mode} />
        ) : (
          <group>
            <TrainingFloor />
            <Character
              position={[0, 0, 1.1]}
              mode={mode}
              animationType={animationType}
              phaseIndex={phaseIndex}
              demoPlaying={demoPlaying}
            />
          </group>
        )}
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={0.88}
          maxPolarAngle={1.42}
          target={location === "city" ? [0, 1.1, 0] : [0, 1.3, -0.5]}
        />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/75 to-transparent" />
    </div>
  );
}
