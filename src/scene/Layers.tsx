import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const GOLD = new THREE.Color("#d6b674");
const GOLD_DEEP = new THREE.Color("#a8854a");
const GRAPHITE = new THREE.Color("#1a1c22");

/* ───────────── Scene 1 — Entry Orbit ───────────── */
export function OrbitalShield({ z = 0 }: { z?: number }) {
  const group = useRef<THREE.Group>(null);
  const { mouse } = useThree();
  
  useFrame((state, dt) => { 
    if (group.current) {
      group.current.rotation.y += dt * 0.08;
      // Parallax Eye Tracking
      group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, mouse.x * 0.5, 0.1);
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, mouse.y * 0.4, 0.1);
    }
  });
  
  const rings = [1.6, 2.0, 2.4];
  return (
    <group ref={group} position={[0, 0, z]}>
      {rings.map((r, i) => (
        <mesh key={i} rotation={[Math.PI / 2 + i * 0.18, i * 0.4, 0]}>
          <torusGeometry args={[r, 0.005, 16, 220]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.55 - i * 0.12} />
        </mesh>
      ))}
      <mesh>
        <icosahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial color={GRAPHITE} metalness={0.9} roughness={0.35} emissive={GOLD_DEEP} emissiveIntensity={0.08} wireframe />
      </mesh>
      <pointLight position={[0, 0, 0]} intensity={1.2} color={GOLD} distance={4} />
    </group>
  );
}

/* ───────────── Scene 2 — Perimeter Arcs ───────────── */
export function PerimeterArcs({ z = -18 }: { z?: number }) {
  const group = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const { mouse } = useThree();

  useFrame((_, dt) => {
    if (group.current) {
      group.current.rotation.z += dt * 0.04;
      group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, mouse.x * 0.8, 0.05);
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, mouse.y * 0.6, 0.05);
    }
    if (particlesRef.current) {
      const pos = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const a = (arr[i + 2] + dt * 0.6) % (Math.PI * 2);
        arr[i + 2] = a;
        const r = 6 + ((i / 3) % 5) * 0.15;
        arr[i] = Math.cos(a + i * 0.001) * r;
        arr[i + 1] = Math.sin(a + i * 0.001) * r * 0.6;
      }
      pos.needsUpdate = true;
    }
  });

  const arcs = useMemo(() => {
    const list: { rot: [number, number, number]; r: number }[] = [];
    for (let i = 0; i < 8; i++) {
      list.push({ rot: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI], r: 5.5 + Math.random() * 1.5 });
    }
    return list;
  }, []);

  const particles = useMemo(() => {
    const n = 400;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(a) * 6;
      arr[i * 3 + 1] = Math.sin(a) * 3.6;
      arr[i * 3 + 2] = a;
    }
    return arr;
  }, []);

  return (
    <group ref={group} position={[0, 0, z]}>
      {arcs.map((a, i) => (
        <mesh key={i} rotation={a.rot}>
          <torusGeometry args={[a.r, 0.008, 8, 160, Math.PI * 1.2]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.32} />
        </mesh>
      ))}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial color={GOLD} size={0.05} transparent opacity={0.85} sizeAttenuation />
      </points>
    </group>
  );
}

/* ───────────── Scene 3 — Behavioral Neural Graph ───────────── */
export function BehavioralField({ z = -42 }: { z?: number }) {
  const groupRef   = useRef<THREE.Group>(null);
  const linesRef   = useRef<THREE.LineSegments>(null);
  const pointsRef  = useRef<THREE.Points>(null);
  const { mouse }  = useThree();

  const { nodePositions, lineArr, nodeSeeds, hubIndices, hubArr, baseNodeArr } = useMemo(() => {
    const NODE_COUNT = 80;
    const positions: [number, number, number][] = [];
    const seeds: number[] = [];

    for (let i = 0; i < NODE_COUNT; i++) {
      const phi   = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const r     = 3.5 + Math.random() * 5.5;
      positions.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta) * 0.55,
        (Math.random() - 0.5) * 4,
      ]);
      seeds.push(Math.random() * Math.PI * 2);
    }

    const THRESHOLD = 4.2;
    const lineVerts: number[] = [];
    for (let a = 0; a < NODE_COUNT; a++) {
      for (let b = a + 1; b < NODE_COUNT; b++) {
        const dx = positions[a][0] - positions[b][0];
        const dy = positions[a][1] - positions[b][1];
        const dz = positions[a][2] - positions[b][2];
        if (Math.sqrt(dx*dx + dy*dy + dz*dz) < THRESHOLD) {
          lineVerts.push(...positions[a], ...positions[b]);
        }
      }
    }

    const hubs = [0, 7, 14, 21, 33, 47, 62];
    const hubBuf = new Float32Array(hubs.length * 3);
    hubs.forEach((idx, i) => {
      hubBuf[i*3]   = positions[idx][0];
      hubBuf[i*3+1] = positions[idx][1];
      hubBuf[i*3+2] = positions[idx][2];
    });

    return {
      nodePositions: positions,
      lineArr: new Float32Array(lineVerts),
      nodeSeeds: seeds,
      hubIndices: hubs,
      hubArr: hubBuf,
      baseNodeArr: new Float32Array(positions.flatMap(p => p)),
    };
  }, []);

  const animBuf = useMemo(() => new Float32Array(baseNodeArr), [baseNodeArr]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, mouse.x * 2.5, 0.05);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, mouse.y * 1.8, 0.05);
    }

    if (pointsRef.current) {
      const pos = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < nodeSeeds.length; i++) {
        const s = nodeSeeds[i];
        arr[i*3]   = baseNodeArr[i*3]   + Math.sin(t * 0.4 + s) * 0.18;
        arr[i*3+1] = baseNodeArr[i*3+1] + Math.cos(t * 0.3 + s * 1.3) * 0.14;
        arr[i*3+2] = baseNodeArr[i*3+2] + Math.sin(t * 0.2 + s * 0.7) * 0.1;
      }
      pos.needsUpdate = true;
    }

    if (linesRef.current) {
      const mat = linesRef.current.material as THREE.LineBasicMaterial;
      mat.opacity = 0.12 + Math.sin(t * 1.2) * 0.07;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, z]}>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lineArr, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={GOLD} transparent opacity={0.16} />
      </lineSegments>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[animBuf, 3]} />
        </bufferGeometry>
        <pointsMaterial color={GOLD} size={0.055} transparent opacity={0.75} sizeAttenuation />
      </points>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[hubArr, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#f1dca7" size={0.2} transparent opacity={0.95} sizeAttenuation />
      </points>

      {hubIndices.slice(0, 4).map((idx, i) => (
        <PulseRing key={i} origin={nodePositions[idx]} delay={i * 1.1} />
      ))}
    </group>
  );
}

function PulseRing({ origin, delay }: { origin: [number, number, number]; delay: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = ((clock.elapsedTime + delay) % 3.5) / 3.5;
    meshRef.current.scale.setScalar(0.1 + t * 2.8);
    (meshRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.35;
  });
  return (
    <mesh ref={meshRef} position={origin} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.28, 0.32, 48]} />
      <meshBasicMaterial color={GOLD} transparent opacity={0.35} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* ───────────── Scene 4 — Verification Corridor ───────────── */
export function VerificationCorridor({ z = -70 }: { z?: number }) {
  const group = useRef<THREE.Group>(null);
  const { mouse } = useThree();
  const gates = [0, -6, -12, -18];

  useFrame(() => {
    if (group.current) {
      group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, mouse.x * 1.2, 0.05);
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, mouse.y * 1.0, 0.05);
    }
  });

  return (
    <group ref={group} position={[0, 0, z]}>
      {gates.map((gz, i) => (
        <group key={i} position={[0, 0, gz]}>
          <mesh>
            <torusGeometry args={[2.6, 0.02, 12, 64]} />
            <meshBasicMaterial color={GOLD} transparent opacity={0.55} />
          </mesh>
          <mesh>
            <ringGeometry args={[2.3, 2.34, 80]} />
            <meshBasicMaterial color={GOLD_DEEP} transparent opacity={0.35} side={THREE.DoubleSide} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 2.6, 0, 0]}>
              <boxGeometry args={[0.02, 5, 0.02]} />
              <meshBasicMaterial color={GOLD} transparent opacity={0.25} />
            </mesh>
          ))}
        </group>
      ))}
      {Array.from({ length: 30 }).map((_, i) => (
        <mesh key={i} position={[0, -2.4, -i * 1.6]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6, 0.005]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.18} />
        </mesh>
      ))}
      <CorridorNodes />
    </group>
  );
}

function CorridorNodes() {
  const ref = useRef<THREE.Group>(null);
  const nodes = useMemo(() => Array.from({ length: 14 }).map((_, i) => ({ off: i * 1.8, x: (Math.random() - 0.5) * 0.6, y: (Math.random() - 0.5) * 0.6 })), []);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.children.forEach((c) => {
      c.position.z += dt * 1.4;
      if (c.position.z > 4) c.position.z -= 28;
    });
  });
  return (
    <group ref={ref}>
      {nodes.map((n, i) => (
        <mesh key={i} position={[n.x, n.y, -n.off]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshBasicMaterial color={GOLD} />
        </mesh>
      ))}
    </group>
  );
}

/* ───────────── Scene 5 — Threat Isolation Chamber ───────────── */
export function IsolationChamber({ z = -110 }: { z?: number }) {
  const ring = useRef<THREE.Group>(null);
  const group = useRef<THREE.Group>(null);
  const { mouse } = useThree();

  useFrame((_, dt) => { 
    if (ring.current) { 
      ring.current.rotation.y += dt * 0.3; 
      ring.current.rotation.x += dt * 0.05; 
    }
    if (group.current) {
      group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, mouse.x * 2.5, 0.05);
      group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, mouse.y * 2.0, 0.05);
    }
  });

  return (
    <group ref={group} position={[0, 0, z]}>
      <group ref={ring}>
        <mesh><torusGeometry args={[1.8, 0.03, 16, 120]} /><meshBasicMaterial color={GOLD} transparent opacity={0.7} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.8, 0.02, 16, 120]} /><meshBasicMaterial color={GOLD_DEEP} transparent opacity={0.5} /></mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.8, 0.02, 16, 120]} /><meshBasicMaterial color={GOLD} transparent opacity={0.4} /></mesh>
      </group>
      <mesh>
        <icosahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={GRAPHITE} metalness={0.95} roughness={0.2} emissive={GOLD_DEEP} emissiveIntensity={0.4} />
      </mesh>
      <pointLight intensity={2} color={GOLD} distance={6} />
    </group>
  );
}

/* ───────────── Scene 6 — Autonomous Response Core (Multi-Agent Orbital) ───────────── */
export function ResponseCore({ z = -148 }: { z?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef  = useRef<THREE.Mesh>(null);
  const { mouse } = useThree();

  const AGENTS = useMemo(() => [
    { r: 2.0, speed: 0.55, phase: 0,            tilt: 0,           color: GOLD,      size: 0.12 },
    { r: 3.2, speed: -0.38, phase: Math.PI/2,   tilt: Math.PI/5,   color: GOLD_DEEP, size: 0.09 },
    { r: 2.6, speed: 0.28,  phase: Math.PI,     tilt: -Math.PI/4,  color: GOLD,      size: 0.1  },
    { r: 4.0, speed: -0.20, phase: Math.PI*1.5, tilt: Math.PI/3,   color: GOLD_DEEP, size: 0.08 },
    { r: 1.5, speed: 0.70,  phase: Math.PI/4,   tilt: Math.PI/2.5, color: GOLD,      size: 0.07 },
  ], []);

  // One ref per agent mesh
  const agentMeshRefs = useRef<(THREE.Mesh | null)[]>(AGENTS.map(() => null));

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, mouse.x * 2.5, 0.05);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, mouse.y * 2.0, 0.05);
      groupRef.current.rotation.y += 0.003;
    }

    if (coreRef.current) {
      const pulse = 0.9 + Math.sin(t * 2.2) * 0.08;
      coreRef.current.scale.setScalar(pulse);
      (coreRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + Math.sin(t * 3) * 0.3;
    }

    AGENTS.forEach((ag, i) => {
      const mesh = agentMeshRefs.current[i];
      if (!mesh) return;
      const angle = t * ag.speed + ag.phase;
      const x = Math.cos(angle) * ag.r;
      const y = Math.sin(angle) * ag.r * Math.sin(ag.tilt);
      const zOff = Math.sin(angle) * ag.r * Math.cos(ag.tilt);
      mesh.position.set(x, y, zOff);
    });
  });

  return (
    <group ref={groupRef} position={[0, 0, z]}>
      {/* Central Core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.55, 48, 48]} />
        <meshStandardMaterial color={GRAPHITE} metalness={0.95} roughness={0.15}
          emissive={GOLD_DEEP} emissiveIntensity={0.5} />
      </mesh>

      {/* Core wireframe shell */}
      <mesh>
        <sphereGeometry args={[0.72, 16, 16]} />
        <meshBasicMaterial color={GOLD} wireframe transparent opacity={0.12} />
      </mesh>

      {/* Orbital path rings */}
      {AGENTS.map((ag, i) => (
        <mesh key={i} rotation={[ag.tilt, 0, i * 0.3]}>
          <torusGeometry args={[ag.r, 0.005, 8, 120]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.18} />
        </mesh>
      ))}

      {/* Agent spheres */}
      {AGENTS.map((ag, i) => (
        <mesh key={i} ref={el => { agentMeshRefs.current[i] = el; }}>
          <sphereGeometry args={[ag.size, 20, 20]} />
          <meshStandardMaterial color={ag.color} metalness={0.8} roughness={0.2}
            emissive={ag.color} emissiveIntensity={0.7} />
        </mesh>
      ))}

      <pointLight intensity={3} color={GOLD} distance={10} />
    </group>
  );
}

/* ───────────── Scene 7 — SOC Trust Vault ───────────── */
export function NeuralTrustSurface({ z = -180, opacity = 1 }: { z?: number; opacity?: number }) {
  const groupRef  = useRef<THREE.Group>(null);
  const scanRef   = useRef<THREE.Mesh>(null);
  const orbRef    = useRef<THREE.Mesh>(null);
  const hex1Ref   = useRef<THREE.Mesh>(null);
  const hex2Ref   = useRef<THREE.Mesh>(null);
  const { mouse } = useThree();

  // Grid floor lines
  const gridLines = useMemo(() => {
    const verts: number[] = [];
    const HALF = 6; const STEP = 0.8;
    for (let x = -HALF; x <= HALF; x += STEP) {
      verts.push(x, -3, -HALF, x, -3, HALF);
    }
    for (let zz = -HALF; zz <= HALF; zz += STEP) {
      verts.push(-HALF, -3, zz, HALF, -3, zz);
    }
    return new Float32Array(verts);
  }, []);

  // Authority pillars at 4 corners
  const PILLARS = useMemo(() => [
    [-4, 0, -4], [4, 0, -4], [-4, 0, 4], [4, 0, 4]
  ] as [number, number, number][], []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, mouse.x * 3, 0.05);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, mouse.y * 2.5, 0.05);
    }

    // Scanning plane sweeps up and down
    if (scanRef.current) {
      scanRef.current.position.y = Math.sin(t * 0.7) * 3.2;
      (scanRef.current.material as THREE.MeshBasicMaterial).opacity = (0.08 + Math.sin(t * 0.7 + 1) * 0.05) * opacity;
    }

    // Central orb breathes
    if (orbRef.current) {
      const s = 1 + Math.sin(t * 1.5) * 0.08;
      orbRef.current.scale.setScalar(s);
      (orbRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        0.6 + Math.sin(t * 2.1) * 0.3;
    }

    // Hexagonal frames counter-rotate
    if (hex1Ref.current) hex1Ref.current.rotation.z = t * 0.12;
    if (hex2Ref.current) hex2Ref.current.rotation.z = -t * 0.08;
  });

  return (
    <group ref={groupRef} position={[0, 0, z]}>
      {/* Grid floor */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[gridLines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={GOLD} transparent opacity={0.1 * opacity} />
      </lineSegments>

      {/* Scanning horizontal plane */}
      <mesh ref={scanRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>

      {/* Outer hexagonal frame rings */}
      <mesh ref={hex1Ref}>
        <torusGeometry args={[4.5, 0.015, 6, 6]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.25 * opacity} />
      </mesh>
      <mesh ref={hex2Ref}>
        <torusGeometry args={[3.2, 0.02, 6, 6]} />
        <meshBasicMaterial color={GOLD_DEEP} transparent opacity={0.35 * opacity} />
      </mesh>

      {/* Authority pillars */}
      {PILLARS.map((pos, i) => (
        <group key={i} position={pos}>
          {/* Pillar column */}
          <mesh>
            <cylinderGeometry args={[0.04, 0.04, 7, 8]} />
            <meshBasicMaterial color={GOLD} transparent opacity={0.4 * opacity} />
          </mesh>
          {/* Pillar cap glow */}
          <mesh position={[0, 3.6, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.0}
              metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Connecting perimeter line to next pillar */}
          <mesh position={[0, 3.5, 0]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshBasicMaterial color={GOLD} transparent opacity={0.08 * opacity} />
          </mesh>
        </group>
      ))}

      {/* Central verification orb */}
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.7, 64, 64]} />
        <meshStandardMaterial
          color={GRAPHITE} metalness={0.98} roughness={0.1}
          emissive={GOLD_DEEP} emissiveIntensity={0.6} />
      </mesh>

      {/* Orb wireframe cage */}
      <mesh>
        <sphereGeometry args={[0.95, 12, 12]} />
        <meshBasicMaterial color={GOLD} wireframe transparent opacity={0.18 * opacity} />
      </mesh>

      {/* Altitude rings */}
      {[1.4, 2.0, 2.8].map((r, i) => (
        <mesh key={i} rotation={[Math.PI/2 + i * 0.2, 0, i * 0.5]}>
          <torusGeometry args={[r, 0.008, 8, 80]} />
          <meshBasicMaterial color={GOLD} transparent opacity={(0.45 - i * 0.1) * opacity} />
        </mesh>
      ))}

      <pointLight position={[0, 3, 0]} intensity={2} color={GOLD} distance={12} />
      <pointLight position={[0, -2, 0]} intensity={0.8} color="#ffffff" distance={6} />
    </group>
  );
}

/* ───────────── Background Atmosphere ───────────── */
export function Atmosphere() {
  const ref = useRef<THREE.Points>(null);
  const { mouse } = useThree();
  
  const arr = useMemo(() => {
    const n = 2000; // Increased density for "Premium" feel
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = (Math.random() - 0.5) * 80;
      a[i * 3 + 1] = (Math.random() - 0.5) * 60;
      a[i * 3 + 2] = -Math.random() * 250 + 20;
    }
    return a;
  }, []);

  useFrame((state, dt) => { 
    if (ref.current) {
      ref.current.rotation.y += dt * 0.005;
      ref.current.rotation.x += dt * 0.002;
      
      // Interactive Parallax for Atmosphere
      ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, mouse.x * 5, 0.05);
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, mouse.y * 3, 0.05);
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[arr, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#d6b674" size={0.03} transparent opacity={0.4} sizeAttenuation />
    </points>
  );
}
