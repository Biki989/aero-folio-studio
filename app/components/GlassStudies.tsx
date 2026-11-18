"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import { skills } from "./toolkit";

type StudyKind = "about" | "skills";
type SceneProps = { kind: StudyKind; onReady: () => void; onFail: () => void };

function Glass({ tint, thick = 0.65 }: { tint: string; thick?: number }) {
  return (
    <meshPhysicalMaterial color={tint} roughness={0.075} transmission={0.89}
      thickness={thick} ior={1.38} clearcoat={1} clearcoatRoughness={0.04}
      metalness={0.08} envMapIntensity={1.12} />
  );
}

function Sculpture() {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Mesh>(null);
  const viewport = useThree((state) => state.viewport);
  const scale = Math.min(viewport.width / 4.5, viewport.height / 3.85);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.19) * 0.24;
      group.current.rotation.z = Math.sin(t * 0.17) * 0.045;
      group.current.position.y = Math.sin(t * 0.42) * 0.055;
    }
    if (spin.current) spin.current.rotation.y = t * 0.25;
  });
  return (
    <group ref={group} scale={scale}>
      <mesh position={[-0.64, 0.24, 0]} rotation={[0.16, 0.55, 0.4]} ref={spin}>
        <dodecahedronGeometry args={[0.76, 0]} /><Glass tint="#80e1d6" />
      </mesh>
      <mesh position={[0.57, 0.85, -0.13]} rotation={[0.78, -0.53, -0.24]}>
        <torusGeometry args={[0.49, 0.115, 18, 64]} /><Glass tint="#9edcfd" />
      </mesh>
      <mesh position={[0.86, -0.27, 0.3]}>
        <sphereGeometry args={[0.48, 40, 28]} /><Glass tint="#76c8ef" />
      </mesh>
      <mesh position={[-1.45, -0.62, -0.13]} rotation={[0.12, 0.55, -0.12]}>
        <octahedronGeometry args={[0.29, 0]} /><Glass tint="#8ccdde" />
      </mesh>
      <mesh position={[-0.24, -0.98, 0.19]} rotation={[0.27, 0.5, 0.2]}>
        <icosahedronGeometry args={[0.26, 0]} /><Glass tint="#9dddd0" />
      </mesh>
      <mesh position={[1.42, 0.58, 0]}>
        <sphereGeometry args={[0.18, 22, 16]} /><Glass tint="#a2e0f6" />
      </mesh>
    </group>
  );
}

function SkillOrbs() {
  const group = useRef<THREE.Group>(null);
  const { viewport, size } = useThree();
  const small = size.width < 600;
  const cols = small ? 2 : 4;
  const rows = skills.length / cols;
  const horizontal = Math.min(viewport.width * 0.84, 11.5);
  const vertical = viewport.height * (small ? 0.93 : 0.88);
  const radius = Math.min(small ? 0.32 : 0.55, (horizontal / cols) * 0.247);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    group.current.rotation.y = Math.sin(t * 0.115) * (small ? 0.06 : 0.12);
    group.current.rotation.x = Math.sin(t * 0.16) * 0.029;
    group.current.children.forEach((obj, i) => {
      const y = ((rows - 1) / 2 - Math.floor(i / cols)) * vertical / rows;
      obj.position.y = y + (small ? 0.04 : 0.12) + Math.sin(i * 1.16 + t * 0.43) * (small ? 0.025 : 0.09);
    });
  });
  return (
    <group ref={group}>
      {skills.map(({ name, color, tint, Icon }, i) => {
        const x = (i % cols - (cols - 1) / 2) * horizontal / cols;
        const y = ((rows - 1) / 2 - Math.floor(i / cols)) * vertical / rows;
        return (
          <group key={name} position={[x, y, Math.cos(i * 1.46) * 0.12]}>
            <mesh>
              <sphereGeometry args={[radius, 32, 24]} /><Glass tint={tint} thick={radius * 1.7} />
            </mesh>
            <Html center distanceFactor={4.6} position={[0, 0, radius * 0.85]} zIndexRange={[2, 1]} style={{ pointerEvents: "none" }}>
              <span className="as-live-glyph" style={{ color }}><Icon size={small ? 21 : 30} strokeWidth={1.8} /></span>
            </Html>
            <Html center distanceFactor={4.7} position={[0, -radius - (small ? 0.12 : 0.18), 0]} zIndexRange={[2, 1]} style={{ pointerEvents: "none" }}>
              <span className="as-orb-name">{name}</span>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

function SceneStatus({ onReady, onFail }: Omit<SceneProps, "kind">) {
  const { gl } = useThree();
  const ready = useRef(false);
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onFail);
    return () => canvas.removeEventListener("webglcontextlost", onFail);
  }, [gl, onFail]);
  useFrame(() => {
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });
  return null;
}

export default function GlassStudies({ kind, onReady, onFail }: SceneProps) {
  return (
    <Canvas dpr={[1, 1.25]} camera={{ position: [0, 0, 7.8], fov: 34, near: 0.1, far: 30 }}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
      <Suspense fallback={null}>
        <Environment files="/environments/venice_sunset_1k.hdr" background={false} environmentIntensity={1.2} />
        <hemisphereLight color="#e6fbff" groundColor="#6bbfbe" intensity={1.6} />
        <directionalLight position={[4, 6, 4]} color="#fff3d6" intensity={2.2} />
        <directionalLight position={[-4, 2, 2]} color="#a7e9ff" intensity={1} />
        {kind === "about" ? <Sculpture /> : <SkillOrbs />}
        {kind === "skills" && (
          <EffectComposer multisampling={0} enableNormalPass={false}>
            <Bloom intensity={0.27} luminanceThreshold={0.82} mipmapBlur />
          </EffectComposer>
        )}
        <SceneStatus onReady={onReady} onFail={onFail} />
      </Suspense>
    </Canvas>
  );
}
