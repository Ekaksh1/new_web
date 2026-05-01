import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import * as THREE from "three";
import { CameraRig } from "./CameraRig";
import {
  OrbitalShield, PerimeterArcs, BehavioralField,
  VerificationCorridor, IsolationChamber, ResponseCore, NeuralTrustSurface, Atmosphere,
} from "./Layers";

export function Scene() {
  return (
    <Canvas
      className="!fixed inset-0"
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 38, near: 0.1, far: 400, position: [0, 0.4, 6] }}
      onCreated={({ scene, gl }) => {
        scene.fog = new THREE.FogExp2("#06070a", 0.022);
        gl.setClearColor("#06070a", 1);
      }}
      dpr={[1, 1.75]}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.25} color="#d6b674" />
        <directionalLight position={[5, 5, 5]} intensity={0.4} color="#f1dca7" />

        <Atmosphere />
        <OrbitalShield z={0} />
        <PerimeterArcs z={-22} />
        <BehavioralField z={-46} />
        <VerificationCorridor z={-78} />
        <IsolationChamber z={-118} />
        <ResponseCore z={-150} />
        <NeuralTrustSurface z={-184} />

        <CameraRig />
      </Suspense>
    </Canvas>
  );
}
