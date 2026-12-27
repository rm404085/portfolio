import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Points, PointMaterial } from '@react-three/drei';
import { useInView, useReducedMotion } from 'framer-motion';

/* Canvas has pointer-events: none, so track the mouse on window */
/* Intro: star streaks rush past, then a shockwave ring bursts out */
function Intro() {
  const lines = useRef();
  const ring = useRef();
  const time = useRef(0);
  const positions = useMemo(() => {
    const p = new Float32Array(500 * 6);
    for (let i = 0; i < 500; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.5 + Math.random() * 10;
      const z = -20 + Math.random() * 35;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      p.set([x, y, z, x, y, z - 2.5], i * 6);
    }
    return p;
  }, []);

  useFrame((_, delta) => {
    const t = (time.current += Math.min(delta, 0.05));
    lines.current.visible = t < 2.2;
    lines.current.position.z = t * 14;
    lines.current.material.opacity = Math.max(0, 1 - t / 2.2);

    const s = Math.max(0, t - 1.4);
    ring.current.visible = s > 0 && s < 1.6;
    ring.current.scale.setScalar(0.1 + s * 12);
    ring.current.material.opacity = Math.max(0, 0.9 - s / 1.6);
  });

  return (
    <>
      <lineSegments ref={lines}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#a5f3fc" transparent depthWrite={false} />
      </lineSegments>
      <mesh ref={ring} visible={false}>
        <ringGeometry args={[0.96, 1, 96]} />
        <meshBasicMaterial color="#67e8f9" transparent depthWrite={false} />
      </mesh>
    </>
  );
}

function CameraRig() {
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame(({ camera }, delta) => {
    const t = 1 - Math.exp(-3 * delta);
    camera.position.x += (mouse.current.x * 1.2 - camera.position.x) * t;
    camera.position.y += (mouse.current.y * 0.8 - camera.position.y) * t;
    // fly in from far away on first load
    camera.position.z += (8 - camera.position.z) * (1 - Math.exp(-2.2 * Math.min(delta, 0.05)));
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function Galaxy({ count }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 9;
      const arm = ((i % 3) * Math.PI * 2) / 3;
      const a = arm + r * 0.55 + (Math.random() - 0.5) * 0.9;
      p[i * 3] = Math.cos(a) * r;
      p[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
      p[i * 3 + 2] = Math.sin(a) * r;
    }
    return p;
  }, [count]);

  useFrame((_, delta) => {
    ref.current.rotation.y += delta * 0.06;
  });

  return (
    <group rotation={[0.45, 0, -0.15]} position={[0, -0.5, -3]}>
      <Points ref={ref} positions={positions} stride={3}>
        <PointMaterial transparent color="#7dd3fc" size={0.035} sizeAttenuation depthWrite={false} />
      </Points>
    </group>
  );
}

function Crystal({ position, color, scale, wire }) {
  const ref = useRef();
  useFrame((_, delta) => {
    ref.current.rotation.x += delta * 0.2;
    ref.current.rotation.y += delta * 0.3;
  });

  return (
    <Float speed={2} floatIntensity={1.5} rotationIntensity={0.6}>
      <mesh ref={ref} position={position} scale={scale}>
        <icosahedronGeometry args={[1, wire ? 1 : 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          metalness={0.7}
          roughness={0.15}
          wireframe={wire}
          flatShading
        />
      </mesh>
    </Float>
  );
}

function Scene({ reduced }) {
  // visible width at the camera's final distance (8), not the intro distance
  const size = useThree((s) => s.size);
  const width = 2 * 8 * Math.tan((25 * Math.PI) / 180) * (size.width / size.height);
  const mobile = width < 7;
  const x = width / 2;

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 4, 5]} intensity={80} color="#22d3ee" />
      <pointLight position={[-6, -3, 3]} intensity={80} color="#c026d3" />

      <Galaxy count={mobile ? 1200 : 3500} />

      {/* liquid glowing orb behind the card */}
      <Float speed={1.5} floatIntensity={1}>
        <mesh position={[mobile ? 0 : x * 0.45, mobile ? 1.5 : 0, -3]} scale={mobile ? 1.4 : 2.1}>
          <sphereGeometry args={[1, 64, 64]} />
          <MeshDistortMaterial color="#4f46e5" distort={0.45} speed={2} metalness={0.8} roughness={0.2} />
        </mesh>
      </Float>

      <Crystal position={[-x * 0.85, 2, -1]} color="#22d3ee" scale={0.55} />
      <Crystal position={[x * 0.85, -2.2, 0]} color="#a855f7" scale={0.45} />
      <Crystal position={[-x * 0.08, -3.4, -2]} color="#3b82f6" scale={0.9} wire />
      <Crystal position={[x * 0.3, 2.8, -3]} color="#e879f9" scale={0.6} wire />

      <CameraRig />
      {!reduced && <Intro />}
    </>
  );
}

export default function Hero3D() {
  const wrap = useRef(null);
  const visible = useInView(wrap);
  const reduced = useReducedMotion();

  return (
    <div ref={wrap} className="hero-3d" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, reduced ? 8 : 30], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true }}
        frameloop={reduced || !visible ? 'demand' : 'always'}
      >
        <Scene reduced={reduced} />
      </Canvas>
    </div>
  );
}