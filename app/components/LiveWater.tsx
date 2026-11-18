"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, useTexture } from "@react-three/drei";
import { Bloom, BrightnessContrast, ChromaticAberration, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

const chromaticOffset = new THREE.Vector2(0.0005, 0.0005);
const center = new THREE.Vector3(0, 0.2, 0);
const cameraHome = new THREE.Vector3(0, 0.2, 5.5);
const plateAspect = 1672 / 941;

function plateFrame(width: number, height: number) {
  const mobile = width <= 700;
  const photoHeight = mobile ? Math.max(width / plateAspect, Math.min(Math.max(height * 0.4, 245), 380)) : Math.max(height, width / plateAspect);
  const photoWidth = photoHeight * plateAspect;
  return {
    width: photoWidth,
    height: photoHeight,
    left: (width - photoWidth) * (mobile ? 0.8 : 0.5),
    top: mobile ? 102 - height * 0.05 : (height - photoHeight) / 2,
  };
}

function WaterBackdrop() {
  const texture = useTexture("/images/aero-water.webp");
  const { width, height } = useThree(state => state.size);
  const backdrop = useMemo(() => {
    const frame = plateFrame(width, height);
    const image = texture.clone();
    image.colorSpace = THREE.SRGBColorSpace;
    image.repeat.set(width / frame.width, height / frame.height);
    image.offset.set(-frame.left / frame.width, 1 - (height - frame.top) / frame.height);
    image.updateMatrix();
    image.needsUpdate = true;
    return image;
  }, [height, width, texture]);
  useEffect(() => () => backdrop.dispose(), [backdrop]);
  return <primitive attach="background" object={backdrop} />;
}

// The reference photo supplies the fine caustics of the liquid. Projecting it
// onto a curved interior keeps them crisp while the outer shell refracts them.
const waterVertex = `
  varying vec3 eyePoint;
  varying vec3 eyeNormal;
  varying vec3 eyeCenter;
  varying float relativeRadius;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    eyePoint = p.xyz;
    eyeCenter = modelViewMatrix[3].xyz;
    eyeNormal = normalMatrix * normal;
    relativeRadius = length(modelViewMatrix[0].xyz) / length(eyeCenter);
    gl_Position = projectionMatrix * p;
  }
`;
const waterFragment = `
  uniform sampler2D referenceImage;
  uniform sampler2D waterPlate;
  uniform mat4 lensProjection;
  uniform vec4 backgroundCrop;
  uniform float phase;
  varying vec3 eyePoint;
  varying vec3 eyeNormal;
  varying vec3 eyeCenter;
  varying float relativeRadius;
  void main() {
    vec3 n = normalize(eyeNormal);
    vec3 forward = normalize(-eyeCenter);
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
    vec3 up = cross(forward, right);
    vec3 local = vec3(dot(n, right), dot(n, up), dot(n, forward));
    // Perspective-correct the photographic projection all the way to the limb.
    vec2 disc = local.xy * sqrt(1.0 - relativeRadius * relativeRadius) /
      max(0.1, 1.0 - relativeRadius * local.z);
    float interior = max(0.0, 1.0 - dot(disc, disc));
    disc.x += interior * 0.023 * sin(phase * 0.29 + disc.y * 2.0);
    disc.y += interior * 0.024 * sin(phase * 0.41 + disc.x * 2.8);
    vec2 referenceUV = vec2(0.731, 0.541) + disc * vec2(0.1615, 0.287);
    vec3 caustics = texture2D(referenceImage, referenceUV).rgb;
    // Refract the actual backdrop at this surface point. The sample position
    // follows the optical normal and the live perspective camera on every frame.
    vec3 ray = refract(normalize(eyePoint), n, 1.0 / 1.33);
    vec4 bent = lensProjection * vec4(eyePoint + ray * (relativeRadius * length(eyeCenter) * 1.65), 1.0);
    vec2 screenUV = 0.5 + 0.5 * bent.xy / bent.w;
    vec3 background = texture2D(waterPlate, clamp(screenUV * backgroundCrop.xy + backgroundCrop.zw, 0.0, 1.0)).rgb;
    float upperGlass = smoothstep(0.04, 0.33, disc.y);
    vec3 result = mix(caustics, background, interior * (0.035 + upperGlass * 0.11));
    gl_FragColor = vec4(result, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const drops = [
  [-0.37, 0.29, -0.7, 0.09], [-0.26, 0.07, -0.4, 0.055], [-0.40, -0.26, 0.15, 0.13],
  [-0.07, 0.35, -0.1, 0.065], [-0.02, -0.21, 0.35, 0.095], [0.07, 0.19, -0.18, 0.105],
  [0.14, 0.32, -0.4, 0.042], [0.41, 0.31, -0.2, 0.125], [0.39, 0.13, -0.4, 0.052],
  [0.45, -0.13, 0.28, 0.085], [0.12, -0.29, -0.3, 0.07], [0.34, -0.31, -0.7, 0.042],
];
const trapped = [[-0.42, 0.25, 0.19, 0.125], [0.42, 0.37, 0.05, 0.084], [0.3, -0.42, 0.25, 0.066], [-0.13, 0.58, -0.25, 0.054]];

function Droplets({ inner = false }: { inner?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const positions = inner ? trapped : drops;
  useFrame(({ clock, viewport, camera }) => {
    if (!mesh.current) return;
    const view = viewport.getCurrentViewport(camera, center);
    const t = clock.elapsedTime;
    positions.forEach(([x, y, z, radius], index) => {
      const phase = t * 0.19 + index * 3.7;
      dummy.position.set(inner ? x : x * view.width, (inner ? y : 0.2 + y * view.height) + Math.sin(phase) * (inner ? 0.008 : 0.046), z);
      dummy.scale.set(radius, radius * (inner ? 1 : 1.06), radius);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(index, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, positions.length]} frustumCulled={false}>
    <sphereGeometry args={[1, 24, 16]} />
    <MeshTransmissionMaterial transmissionSampler samples={2} transmission={1} thickness={inner ? 0.12 : 0.19} ior={inner ? 1.4 : 1.33} roughness={0.04} clearcoat={1} color="#f3ffff" envMapIntensity={1.2} />
  </instancedMesh>;
}

function GlassOrb() {
  const shell = useRef<THREE.Group>(null);
  const waterMaterial = useRef<THREE.ShaderMaterial>(null);
  const camera = useThree(state => state.camera);
  const stage = useThree(state => state.viewport);
  const screen = useThree(state => state.size);
  const plate = plateFrame(screen.width, screen.height);
  const scale = stage.width / screen.width;
  const radius = plate.width * 0.165 * scale;
  const x = (plate.left + plate.width * 0.731 - screen.width / 2) * scale;
  const y = (screen.height / 2 - plate.top - plate.height * 0.46) * scale;
  const [referenceImage, cleanPlate] = useTexture(["/images/aero-hero.webp", "/images/aero-water.webp"]);
  const uniforms = useMemo(() => {
    const reference = referenceImage.clone();
    const backdrop = cleanPlate.clone();
    reference.colorSpace = THREE.SRGBColorSpace;
    backdrop.colorSpace = THREE.SRGBColorSpace;
    reference.needsUpdate = true;
    backdrop.needsUpdate = true;
    return {
      referenceImage: { value: reference },
      waterPlate: { value: backdrop },
      lensProjection: { value: camera.projectionMatrix },
      backgroundCrop: { value: new THREE.Vector4(screen.width / plate.width, screen.height / plate.height,
        -plate.left / plate.width, 1 - (screen.height - plate.top) / plate.height) },
      phase: { value: 0 },
    };
  }, [referenceImage, cleanPlate, camera, screen.width, screen.height, plate.width, plate.height, plate.left, plate.top]);
  useEffect(() => () => {
    uniforms.referenceImage.value.dispose();
    uniforms.waterPlate.value.dispose();
  }, [uniforms]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!shell.current || !waterMaterial.current) return;
    shell.current.position.y = 0.2 + y + Math.sin(t * 0.45) * 0.024;
    shell.current.rotation.y = t * 0.045;
    waterMaterial.current.uniforms.phase.value = t;
  });
  return <group position-x={x} scale={radius} ref={shell}>
    <mesh renderOrder={2}>
      <sphereGeometry args={[1, 80, 64]} />
      <MeshTransmissionMaterial transmission={1} thickness={1.2} roughness={0.05} ior={1.33} chromaticAberration={0.35}
        backside backsideThickness={0.12} distortion={0.25} distortionScale={0.09} temporalDistortion={0.025}
        clearcoat={1} clearcoatRoughness={0.035} resolution={256} backsideResolution={128} samples={2}
        transparent opacity={0.13} depthWrite={false} envMapIntensity={0.6} color="#f1fffd" attenuationColor="#72e4d9" attenuationDistance={3.8} />
    </mesh>
    <mesh scale={0.996}>
      <sphereGeometry args={[1, 80, 64]} />
      <shaderMaterial ref={waterMaterial} uniforms={uniforms} vertexShader={waterVertex} fragmentShader={waterFragment} toneMapped={false} />
    </mesh>
    <Droplets inner />
  </group>;
}

function Floor() {
  const { width } = useThree(state => state.viewport);
  const shade = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, "rgba(1,62,83,0.37)");
    gradient.addColorStop(0.52, "rgba(0,70,96,0.2)");
    gradient.addColorStop(1, "rgba(0,70,96,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 96, 96);
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => shade.dispose(), [shade]);
  return <group position-y={-2.2}>
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[80, 80]} />
      <meshPhysicalMaterial color="#8ce0df" roughness={0.25} transparent opacity={0.036} depthWrite={false} />
    </mesh>
    <mesh rotation-x={-Math.PI / 2} position={[width * 0.36, 0.009, -2.1]}>
      <planeGeometry args={[3, 3]} />
      <meshBasicMaterial map={shade} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  </group>;
}

function Stage({ onReady }: { onReady: () => void }) {
  const pointer = useRef({ x: 0, y: 0 });
  const frames = useRef(0);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current.x = event.clientX / window.innerWidth * 2 - 1;
      pointer.current.y = 1 - event.clientY / window.innerHeight * 2;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  useFrame(({ camera }, dt) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.current.x * 0.095, 3.3, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraHome.y + pointer.current.y * 0.055, 3.3, dt);
    camera.lookAt(camera.position.x * 0.25, 0.2 + (camera.position.y - 0.2) * 0.25, 0);
    if (++frames.current === 3) onReady();
  });
  return <>
    <WaterBackdrop />
    <ambientLight color="#d1f5ff" intensity={0.65} />
    <directionalLight color="#fff4d6" intensity={2.2} position={[4, 5, 2]} />
    <directionalLight color="#bfe9ff" intensity={0.8} position={[-3, 2, 3]} />
    <pointLight color="#74fcf0" intensity={4} position={[2, -3, 1.5]} />
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#73cbe0"]} />
      <Lightformer form="circle" intensity={2.6} color="#ffffff" position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[7, 2, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#70cfff" position={[-4, 1, 0]} rotation-y={Math.PI / 2} scale={[2.5, 4.5, 1]} />
      <Lightformer form="rect" intensity={1.5} color="#82f2ac" position={[4, 0.3, 0]} rotation-y={-Math.PI / 2} scale={[1.5, 5, 1]} />
      <Lightformer form="circle" intensity={4} color="#fff4d6" position={[2, 3, 3]} rotation={[0.1, -0.6, 0.2]} scale={1.65} />
    </Environment>
    <Floor />
    <Droplets />
    <GlassOrb />
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom intensity={0.7} luminanceThreshold={0.6} mipmapBlur />
      <ChromaticAberration offset={chromaticOffset} radialModulation={false} modulationOffset={0} />
      <BrightnessContrast brightness={0.02} contrast={0.08} />
      <Vignette offset={0.25} darkness={0.6} />
    </EffectComposer>
  </>;
}

export default function LiveWater({ active }: { active: boolean }) {
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => {
    setReady(true);
    window.dispatchEvent(new CustomEvent("aero:scene-ready"));
  }, []);
  return <div className="aero-live-water" data-ready={ready}>
    <Canvas dpr={[1, 1.25]} frameloop={active ? "always" : "never"} fallback={null}
      camera={{ fov: 42, near: 0.1, far: 80, position: [0, 0.2, 5.5] }}
      gl={{ antialias: false, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => setReady(false), { once: true });
      }}>
      <Suspense fallback={null}><Stage onReady={markReady} /></Suspense>
    </Canvas>
  </div>;
}
