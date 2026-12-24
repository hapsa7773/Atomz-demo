'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type Item = { id: string; colour: string; x: number; z: number; y: number; yaw: number; pants?: boolean; print?: string };
const ITEMS: Item[] = [
  { id: 'tee-graphic', colour: '#1c1c1e', x: 0.32, z: 0.42, y: 0.04, yaw: -0.16, print: 'textures/print-carbon.png' },
  { id: 'hoodie', colour: '#77767a', x: 1.12, z: 0.02, y: 0.08, yaw: -0.34 },
  { id: 'jacket', colour: '#4b4d3b', x: -0.48, z: -0.12, y: 0.07, yaw: 0.3 },
  { id: 'shirt', colour: '#e4e1da', x: 1.95, z: -0.42, y: 0.1, yaw: -0.42 },
  { id: 'cargo', colour: '#55563f', x: -1.2, z: -0.45, y: 0.22, yaw: 0.34, pants: true },
  { id: 'tee-minimal', colour: '#8d6656', x: -1.95, z: -0.85, y: 0.06, yaw: 0.4 },
  { id: 'tee-black', colour: '#e8e5de', x: 2.75, z: -0.95, y: 0.05, yaw: -0.45 },
];
ITEMS.forEach((i) => useGLTF.preload(`models/${i.id}.glb`));

/* wind: cloth vertices move more the further they hang below the shoulders */
function windify(mat: THREE.Material, time: { value: number }, phase: number) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = time; s.uniforms.uPhase = { value: phase };
    s.vertexShader = 'uniform float uTime; uniform float uPhase;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float hang = smoothstep(0.05, 0.75, -position.y);
      float gust = 0.65 + 0.35 * sin(uTime * 0.37 + uPhase);
      transformed.z += hang * gust * (0.018 * sin(uTime * 1.5 + position.x * 9.0 + position.y * 6.0 + uPhase) + 0.007 * sin(uTime * 2.7 + position.x * 23.0 - position.y * 11.0));
      transformed.x += hang * gust * 0.008 * sin(uTime * 1.1 + position.y * 5.0 + uPhase);`);
  };
}

/* the baked occlusion is pitch black where layers touch; lift it once per geometry */
function softenAO(geo: THREE.BufferGeometry) {
  const c = geo.getAttribute('color');
  if (!c || geo.userData.soft) return;
  for (let i = 0; i < c.count; i++) {
    const v = 0.5 + 0.5 * c.getX(i);
    c.setXYZ(i, v, v, v);
  }
  c.needsUpdate = true; geo.userData.soft = true;
}

function Garment({ item, index, still }: { item: Item; index: number; still: boolean }) {
  const { scene } = useGLTF(`models/${item.id}.glb`);
  const hanger = useGLTF(`models/${item.pants ? 'hanger-clip' : 'hanger'}.glb`).scene;
  const tex = useTexture(`textures/${item.id}.jpg`);
  const print = useTexture(item.print ?? 'textures/blank.png');
  const group = useRef<THREE.Group>(null);
  const time = useMemo(() => ({ value: 0 }), []);

  const [body, metal] = useMemo(() => {
    tex.flipY = false; tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
    print.flipY = false; print.colorSpace = THREE.SRGBColorSpace; print.anisotropy = 8; print.needsUpdate = true;
    const colour = new THREE.Color(item.colour);
    const lift = colour.clone().lerp(new THREE.Color('#8a8a90'), 0.22);
    const make = (p: THREE.MeshPhysicalMaterialParameters) => {
      const m = new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.92, sheen: 0.6, sheenRoughness: 0.5, sheenColor: lift, side: THREE.DoubleSide, vertexColors: true, ...p });
      if (!still) windify(m, time, index * 1.9);
      return m;
    };
    const cloth = make({ map: tex, bumpMap: tex, bumpScale: 1.4 });
    if (item.print) {
      // screen print: mixed into the fabric colour, so it can never z-fight with the cloth
      const wind = cloth.onBeforeCompile.bind(cloth);
      cloth.onBeforeCompile = (sh, r) => {
        wind(sh, r);
        sh.uniforms.uPrint = { value: print };
        sh.fragmentShader = 'uniform sampler2D uPrint;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          vec4 ink = texture2D(uPrint, vMapUv);
          diffuseColor.rgb = mix(diffuseColor.rgb, ink.rgb, ink.a * 0.95);`);
      };
      cloth.customProgramCacheKey = () => 'printed';
    }
    const trim = make({ color: colour.clone().multiplyScalar(0.92), vertexColors: false });
    const steel = new THREE.MeshStandardMaterial({ color: '#cfd1d4', metalness: 1, roughness: 0.24 });
    const button = new THREE.MeshStandardMaterial({ color: '#34322e', roughness: 0.35 });
    if (!still) { windify(steel, time, index * 1.9); windify(button, time, index * 1.9); }
    const g = scene.clone(true);
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true; mesh.receiveShadow = false;
      softenAO(mesh.geometry);
      const n = mesh.name || mesh.parent?.name || '';
      mesh.material = n.startsWith('cloth') ? cloth : n.startsWith('metal') ? steel : n.startsWith('button') ? button : trim;
    });
    const h = hanger.clone(true);
    h.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = steel.clone(); m.castShadow = true; } });
    return [g, h];
  }, [scene, hanger, tex, print, item, index, still, time]);

  useFrame(({ clock }) => {
    if (still || !group.current) return;
    const t = clock.elapsedTime; time.value = t;
    group.current.rotation.z = Math.sin(t * 0.55 + index * 2.1) * 0.011;
    group.current.rotation.y = item.yaw + Math.sin(t * 0.31 + index) * 0.055;
  });

  const hookTop = item.pants ? 0.195 : 0.167;
  const ceiling = 2.6;
  return (
    <group position={[item.x, item.y, item.z]}>
      {/* rope from the ceiling to the hook; the group pivots at the hook */}
      <mesh position={[0, hookTop + (ceiling - hookTop) / 2 - 0.012, 0]}>
        <cylinderGeometry args={[0.0042, 0.0042, ceiling - hookTop, 8]} />
        <meshStandardMaterial color="#77736a" roughness={1} />
      </mesh>
      <group position={[0, hookTop, 0]}>
        <group ref={group} rotation={[0, item.yaw, 0]}>
          <group position={[0, -hookTop, 0]}><primitive object={body} /><primitive object={metal} /></group>
        </group>
      </group>
    </group>
  );
}

function concrete(seed: number, repeat: number) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d')!; g.fillStyle = '#8f8d88'; g.fillRect(0, 0, 512, 512);
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) {
    const rad = 6 + r() * 60, x = rad + r() * (512 - 2 * rad), y = rad + r() * (512 - 2 * rad), v = r() > 0.5 ? 255 : 0;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${v},${v},${v},0.045)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 1 + r(), 1 + r()); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Room() {
  const { gl, scene } = useThree();
  const wall = useMemo(() => concrete(7, 1), []);
  const floor = useMemo(() => concrete(31, 1), []);
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env; scene.environmentIntensity = 0.34;
    return () => { env.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return (
    <group>
      <color attach="background" args={['#1a1a19']} />
      <fog attach="fog" args={['#1a1a19', 4.6, 9.5]} />
      <mesh position={[0, 0.6, -1.9]} receiveShadow><planeGeometry args={[14, 6]} /><meshStandardMaterial map={wall} color="#8a8884" roughness={0.95} /></mesh>
      <mesh position={[0, -1.3, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 6]} /><meshStandardMaterial map={floor} color="#5a5956" roughness={0.6} metalness={0.05} /></mesh>
      {/* display plinth edge */}
      <mesh position={[0, -1.27, -1.5]} receiveShadow><boxGeometry args={[14, 0.06, 0.8]} /><meshStandardMaterial color="#2a2a29" roughness={0.8} /></mesh>
      <hemisphereLight args={['#dfe3ea', '#201d1a', 0.35]} />
      <spotLight position={[-1.6, 2.3, 2.4]} angle={0.75} penumbra={0.9} intensity={26} color="#fff1df" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-radius={6} />
      <spotLight position={[2.6, 1.4, 1.4]} angle={0.8} penumbra={1} intensity={9} color="#dfe8ff" />
      <directionalLight position={[1.5, 1.5, -1.2]} intensity={1.1} color="#e8eeff" />
      <directionalLight position={[-2.5, 0.6, -0.6]} intensity={0.7} />
    </group>
  );
}

function Rig({ progress, still, onReady }: { progress: MutableRefObject<number>; still: boolean; onReady: () => void }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3());
  const smooth = useRef(0);
  useEffect(() => { onReady(); }, [onReady]);
  const curves = useMemo(() => {
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    return {
      pos: new THREE.CatmullRomCurve3([V(0.25, -0.3, 3.55), V(-0.55, -0.1, 2.35), V(0.3, -0.16, 1.55), V(1.3, -0.14, 2.1), V(0.3, -0.2, 3.8)]),
      aim: new THREE.CatmullRomCurve3([V(0.14, -0.52, 0), V(-0.55, -0.34, -0.2), V(0.3, -0.19, 0.4), V(1.25, -0.28, 0), V(0.2, -0.46, -0.2)]),
    };
  }, []);
  useFrame(({ pointer }, dt) => {
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, still ? 100 : 5, dt);
    const p = curves.pos.getPoint(smooth.current);
    const a = curves.aim.getPoint(smooth.current);
    const narrow = size.width / size.height < 0.9;
    if (narrow) { p.z += 0.75; p.x = p.x * 0.55 + 0.17; a.x = a.x * 0.55 + 0.17; a.y -= 0.02; }
    if (!still) { p.x += pointer.x * 0.07; p.y += pointer.y * 0.04; }
    camera.position.copy(p); look.current.copy(a); camera.lookAt(look.current);
  });
  return null;
}

export default function Showroom({ progress, active, onReady }: { progress: MutableRefObject<number>; active: boolean; onReady: () => void }) {
  const still = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas shadows="percentage" dpr={[1, 1.75]} camera={{ fov: 36, near: 0.1, far: 30, position: [0.25, -0.12, 3.35] }} frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
      <Room />
      <Suspense fallback={null}>
        {ITEMS.map((it, i) => <Garment key={it.id} item={it} index={i} still={still} />)}
        <Rig progress={progress} still={still} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
