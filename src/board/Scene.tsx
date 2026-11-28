import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Link, PaperSpec } from './papers';

export const BOARD_W = 25;
export const BOARD_H = 14;
const FOV = 40;
export const Z_MIN = 4.2;
export const Z_MAX = 27;

/* ── 카메라 목표 상태 (오버레이 버튼과 공유) ─────────────────── */
export interface CamGoal {
  x: number;
  y: number;
  z: number;
}
export const HOME: CamGoal = { x: 0, y: 0.4, z: 17 };

/** 화면 비율에 맞춰 보드 전체가 들어오는 처음 위치 */
export function homeGoal(aspect: number): CamGoal {
  const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const byH = (BOARD_H + 1.2) / (2 * t);
  const byW = (BOARD_W + 1.2) / (2 * t * aspect);
  return { x: 0, y: 0.4, z: THREE.MathUtils.clamp(Math.max(byH, byW), 10, Z_MAX) };
}

/** 종이가 화면 높이의 약 85% 를 차지하도록 하는 거리 */
export function distanceFor(h: number, aspect: number, w: number) {
  const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const byH = h / 0.85 / (2 * t);
  const byW = w / 0.85 / (2 * t * aspect);
  return THREE.MathUtils.clamp(Math.max(byH, byW), Z_MIN, Z_MAX);
}

function clampGoal(g: CamGoal) {
  g.z = THREE.MathUtils.clamp(g.z, Z_MIN, Z_MAX);
  const slack = (Z_MAX - g.z) / (Z_MAX - Z_MIN); // 가까울수록 더 멀리 이동 가능
  g.x = THREE.MathUtils.clamp(g.x, -BOARD_W * 0.42 * (0.4 + slack * 0.6) - 1, BOARD_W * 0.42 * (0.4 + slack * 0.6) + 1);
  g.y = THREE.MathUtils.clamp(g.y, -BOARD_H * 0.4, BOARD_H * 0.42);
  return g;
}

/* ── 카메라: 드래그로 이동, 휠·핀치로 확대 ─────────────────── */
export function CameraRig({ goal, reduced }: { goal: React.MutableRefObject<CamGoal>; reduced: boolean }) {
  const { camera, gl, size } = useThree();

  useEffect(() => {
    camera.position.set(goal.current.x, goal.current.y, goal.current.z);
    const el = gl.domElement;
    const pts = new Map<number, { x: number; y: number }>();
    let pinch = 0;

    const worldPerPx = () => {
      const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      return (2 * t * camera.position.z) / el.clientHeight;
    };
    const down = (e: PointerEvent) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const move = (e: PointerEvent) => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      if (pts.size === 1) {
        const k = worldPerPx();
        goal.current.x -= (e.clientX - prev.x) * k;
        goal.current.y += (e.clientY - prev.y) * k;
        clampGoal(goal.current);
      }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) goal.current.z *= pinch / d;
        pinch = d;
        clampGoal(goal.current);
      }
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = 0;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      goal.current.z *= Math.exp(e.deltaY * 0.0012);
      clampGoal(goal.current);
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
    };
  }, [camera, gl, goal]);

  useFrame((_, dt) => {
    const g = goal.current;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 6);
    camera.position.x += (g.x - camera.position.x) * k;
    camera.position.y += (g.y - camera.position.y) * k;
    camera.position.z += (g.z - camera.position.z) * k;
    camera.lookAt(camera.position.x, camera.position.y, 0);
  });

  useEffect(() => {
    (camera as THREE.PerspectiveCamera).aspect = size.width / size.height;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

/* ── 나무 보드 + 벽 ─────────────────────────────────────── */
export function Board({ wood }: { wood: HTMLCanvasElement }) {
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(wood);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [wood]);
  const bump = useMemo(() => new THREE.CanvasTexture(wood), [wood]);
  return (
    <group>
      <mesh position={[0, 0, -0.6]}>
        <planeGeometry args={[90, 60]} />
        <meshStandardMaterial color="#0d0d0d" roughness={1} />
      </mesh>
      <mesh receiveShadow position={[0, 0, -0.05]}>
        <boxGeometry args={[BOARD_W, BOARD_H, 0.1]} />
        <meshStandardMaterial map={tex} bumpMap={bump} bumpScale={0.6} roughness={0.85} />
      </mesh>
      {/* 프레임 */}
      {[
        [0, BOARD_H / 2 + 0.15, BOARD_W + 0.6, 0.3],
        [0, -BOARD_H / 2 - 0.15, BOARD_W + 0.6, 0.3],
        [BOARD_W / 2 + 0.15, 0, 0.3, BOARD_H],
        [-BOARD_W / 2 - 0.15, 0, 0.3, BOARD_H],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[w, h, 0.24]} />
          <meshStandardMaterial color="#161310" roughness={0.6} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

/* ── 종이 한 장 ─────────────────────────────────────────── */
interface PaperProps {
  spec: PaperSpec;
  texture: THREE.Texture;
  z: number;
  onSelect: (spec: PaperSpec) => void;
  selected: boolean;
}

export function Paper({ spec, texture, z, onSelect, selected }: PaperProps) {
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);

  // 살짝 휘고 아래가 들린 종이
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(spec.w, spec.h, 12, 16);
    const pos = g.attributes.position;
    const seed = spec.id.length * 0.37;
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i) / (spec.w / 2);
      const ny = pos.getY(i) / (spec.h / 2);
      const curl = 0.035 * nx * nx + 0.06 * Math.pow(Math.max(0, -ny), 3) + 0.03 * Math.max(0, nx * (seed % 1) - 0.4) * Math.max(0, -ny);
      pos.setZ(i, curl);
    }
    g.computeVertexNormals();
    return g;
  }, [spec]);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const target = z + (hover || selected ? 0.14 : 0);
    g.position.z += (target - g.position.z) * (1 - Math.exp(-dt * 10));
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return; // 드래그였음
    onSelect(spec);
  };

  return (
    <group ref={ref} position={[spec.x, spec.y, z]} rotation={[0, 0, spec.rot]}>
      <mesh
        geometry={geom}
        castShadow
        receiveShadow
        onClick={click}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = '';
        }}
      >
        <meshStandardMaterial map={texture} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      {spec.pins.map(([px, py], i) => (
        <Pin key={i} x={px * spec.w} y={py * spec.h} accent={i === 0} />
      ))}
      {spec.tape && (
        <mesh position={[0, spec.h / 2 - 0.05, 0.05]} rotation={[0, 0, -spec.rot * 3 + 0.04]}>
          <planeGeometry args={[Math.min(1.1, spec.w * 0.4), 0.32]} />
          <meshStandardMaterial color="#d9d2bf" transparent opacity={0.72} roughness={0.5} />
        </mesh>
      )}
    </group>
  );
}

function Pin({ x, y, accent }: { x: number; y: number; accent: boolean }) {
  return (
    <group position={[x, y, 0.06]}>
      <mesh castShadow position={[0, 0, 0.09]}>
        <sphereGeometry args={[0.085, 20, 16]} />
        <meshStandardMaterial color={accent ? '#14b8a6' : '#e5e5e5'} roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.1, 8]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

/* ── 종이를 잇는 실 ─────────────────────────────────────── */
export function Strings({ papers, links }: { papers: PaperSpec[]; links: Link[] }) {
  const geoms = useMemo(() => {
    const anchors = (p: PaperSpec) => {
      const pins = p.pins.length ? p.pins : ([[0, 0.45]] as [number, number][]);
      const c = Math.cos(p.rot);
      const s = Math.sin(p.rot);
      return pins.map(([px, py]) => {
        const lx = px * p.w;
        const ly = py * p.h;
        return new THREE.Vector3(p.x + lx * c - ly * s, p.y + lx * s + ly * c, 0.2);
      });
    };
    /** 두 종이의 압정 중 가장 가까운 한 쌍 */
    const nearest = (a: PaperSpec, b: PaperSpec) => {
      let best: [THREE.Vector3, THREE.Vector3] = [anchors(a)[0], anchors(b)[0]];
      let d = Infinity;
      for (const A of anchors(a))
        for (const B of anchors(b)) {
          const dd = A.distanceTo(B);
          if (dd < d) {
            d = dd;
            best = [A, B];
          }
        }
      return best;
    };
    const byId = new Map(papers.map((p) => [p.id, p]));
    return links
      .map(([a, b]) => {
        const pa = byId.get(a);
        const pb = byId.get(b);
        if (!pa || !pb) return null;
        const [A, Bv] = nearest(pa, pb);
        const mid = A.clone().lerp(Bv, 0.5);
        mid.y -= Math.min(0.9, A.distanceTo(Bv) * 0.06);
        mid.z += 0.12;
        const curve = new THREE.QuadraticBezierCurve3(A, mid, Bv);
        return new THREE.TubeGeometry(curve, 40, 0.014, 6, false);
      })
      .filter(Boolean) as THREE.TubeGeometry[];
  }, [papers, links]);

  return (
    <group>
      {geoms.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          <meshStandardMaterial color="#1fb5a3" roughness={0.55} emissive="#0d4f47" emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

/* ── 조명: 손전등 모드 / 불 켜기 ─────────────────────────── */
export function Lights({ lightsOn, reduced }: { lightsOn: boolean; reduced: boolean }) {
  const spot = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const aim = useRef(new THREE.Vector3(0, 0.5, 0));
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const { scene } = useThree();

  useEffect(() => {
    scene.add(target);
    return () => {
      scene.remove(target);
    };
  }, [scene, target]);

  useFrame((state, dt) => {
    const s = spot.current;
    if (!s) return;
    state.raycaster.setFromCamera(state.pointer, state.camera);
    if (state.raycaster.ray.intersectPlane(plane, hit)) {
      const k = reduced ? 1 : 1 - Math.exp(-dt * 8);
      aim.current.lerp(hit, k);
    }
    target.position.copy(aim.current);
    s.target = target;
    s.position.set(aim.current.x * 0.6 + state.camera.position.x * 0.4 + 1.2, aim.current.y * 0.6 + state.camera.position.y * 0.4 + 2.2, 9);
    // 손전등 깜빡임 (아주 약하게)
    const flicker = reduced ? 1 : 0.96 + Math.sin(state.clock.elapsedTime * 13) * 0.02 + (Math.random() < 0.004 ? -0.25 : 0);
    s.intensity = (lightsOn ? 0 : 5) * flicker;
  });

  return (
    <>
      <ambientLight intensity={lightsOn ? 0.9 : 0.06} />
      <hemisphereLight args={['#ffffff', '#1a1a1a', lightsOn ? 0.6 : 0.05]} />
      <directionalLight
        position={[-6, 9, 14]}
        intensity={lightsOn ? 1.6 : 0}
        castShadow={lightsOn}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
      />
      <spotLight
        ref={spot}
        angle={0.32}
        penumbra={0.75}
        decay={0}
        distance={0}
        color="#fff4e0"
        castShadow={!lightsOn}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
    </>
  );
}
