'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* the eight photographed pieces, in rail order */
const ITEMS = [
  'jacket-colourblock-sky', 'shirt-check-plum', 'jacket-colourblock-peach', 'shirt-check-forest',
  'jacket-colourblock-lime', 'shirt-check-sand', 'jacket-colourblock-butter', 'jacket-colourblock-silver',
];
const GAP = 0.68, WIDTH = 0.8, HEIGHT = 1, HOOK = 0.2, CEILING = 2.6;
const xOf = (i: number) => (i - (ITEMS.length - 1) / 2) * GAP;

function Garment({ id, index, still }: { id: string; index: number; still: boolean }) {
  const tex = useTexture(`img/hero/${id}.webp`);
  const group = useRef<THREE.Group>(null);
  useMemo(() => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true; }, [tex]);

  useFrame(({ clock }) => {
    if (still || !group.current) return;
    const t = clock.elapsedTime;
    group.current.rotation.z = Math.sin(t * 0.55 + index * 2.1) * 0.011;
    group.current.rotation.y = Math.sin(t * 0.31 + index) * 0.06;
  });

  return (
    <group position={[xOf(index), 0, 0]}>
      {/* rope from the ceiling to the hook; the garment pivots at the hook */}
      <mesh position={[0, (CEILING + HOOK) / 2 - 0.006, 0]}>
        <cylinderGeometry args={[0.0042, 0.0042, CEILING - HOOK, 8]} />
        <meshStandardMaterial color="#77736a" roughness={1} />
      </mesh>
      <group ref={group} position={[0, HOOK, 0]}>
        {/* the photograph itself, unlit, so colours and prints stay as supplied */}
        <mesh position={[0, 0.045 - HEIGHT / 2, 0]} castShadow>
          <planeGeometry args={[WIDTH, HEIGHT]} />
          <meshBasicMaterial map={tex} transparent alphaTest={0.35} color="#ffffff" toneMapped={false} fog={false} side={THREE.DoubleSide} />
        </mesh>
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
      <fog attach="fog" args={['#1a1a19', 6.5, 13]} />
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
  const narrow = size.width / size.height < 0.9;
  const aspect = size.width / size.height;
  const curves = useMemo(() => {
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const fit = (width: number) => width / (2 * Math.tan(THREE.MathUtils.degToRad(18)) * aspect);
    // wide screens open on the whole rail; phones open on two pieces and travel along it
    const far = narrow ? fit(1.5) : Math.max(3.4, fit(5.75));
    const near = narrow ? fit(1.5) : Math.max(2.4, fit(3));
    const side = narrow ? xOf(ITEMS.length - 1) - GAP / 2 : xOf(5.5);
    const xs = [0, -side, narrow ? -GAP : 0, side, 0];
    const ys = narrow ? -0.62 : -0.65;
    return {
      pos: new THREE.CatmullRomCurve3(xs.map((x, i) => V(x, ys + 0.3, i % 4 === 0 ? far : near))),
      aim: new THREE.CatmullRomCurve3(xs.map((x, i) => V(x, i % 4 === 0 ? ys : -0.4, 0))),
    };
  }, [narrow, aspect]);
  useFrame(({ pointer }, dt) => {
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, still ? 100 : 5, dt);
    const p = curves.pos.getPoint(smooth.current);
    const a = curves.aim.getPoint(smooth.current);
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
        {ITEMS.map((id, i) => <Garment key={id} id={id} index={i} still={still} />)}
        <Rig progress={progress} still={still} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
