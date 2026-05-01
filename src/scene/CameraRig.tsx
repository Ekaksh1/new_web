import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useScrollProgress, smoothstep } from "./scrollContext";

const WAYPOINTS = [
  { pos: new THREE.Vector3(0, 0.4, 6),    look: new THREE.Vector3(0, 0, 0)     },
  { pos: new THREE.Vector3(1.2, 0.6, -10), look: new THREE.Vector3(0, 0, -22)  },
  { pos: new THREE.Vector3(-1.4, -0.5, -34), look: new THREE.Vector3(0.4, 0.2, -50) },
  { pos: new THREE.Vector3(0, 0, -62),    look: new THREE.Vector3(0, 0, -90)   },
  { pos: new THREE.Vector3(3.5, 0.8, -108), look: new THREE.Vector3(0, 0, -110) },
  { pos: new THREE.Vector3(0, 0, -118),   look: new THREE.Vector3(0, 0, -130)  },
  { pos: new THREE.Vector3(0, 0.2, -142), look: new THREE.Vector3(0, 0, -150)  },
  { pos: new THREE.Vector3(0, 0, -174),   look: new THREE.Vector3(0, 0, -182)  },
];

const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();
const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();

export function CameraRig() {
  const { camera, mouse } = useThree();
  const scroll = useScrollProgress();
  const lookRef = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(() => {
    const p = scroll.progress.current;
    const segments = WAYPOINTS.length - 1;
    const f = p * segments;
    const i = Math.min(segments - 1, Math.floor(f));
    const local = smoothstep(0, 1, f - i);

    const a = WAYPOINTS[i];
    const b = WAYPOINTS[i + 1];

    tmpA.copy(a.pos).lerp(tmpB.copy(b.pos), local);
    tmpPos.copy(tmpA);

    tmpA.copy(a.look).lerp(tmpB.copy(b.look), local);
    tmpLook.copy(tmpA);

    // --- ENHANCEMENT: Eye Tracking (Mouse Tilt) ---
    // Camera subtly offsets based on mouse position
    const tiltX = mouse.x * 0.4;
    const tiltY = mouse.y * 0.3;
    tmpPos.x += tiltX;
    tmpPos.y += tiltY;

    if (i === 3 || i === 4) {
      const orbit = i === 3 ? local : 1 - local * 0.4;
      const angle = orbit * Math.PI * 0.9;
      tmpPos.x += Math.sin(angle) * 1.2 - 0.6;
      tmpPos.z += (Math.cos(angle) - 1) * 1.2;
    }

    let roll = 0;
    if (i === 1 || i === 2) roll = Math.sin(p * Math.PI * 2) * 0.04;
    // Add mouse-driven roll
    roll += mouse.x * 0.02;

    camera.position.lerp(tmpPos, 0.1);
    lookRef.current.lerp(tmpLook, 0.1);
    camera.lookAt(lookRef.current);
    camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, roll, 0.06);
  });

  return null;
}
