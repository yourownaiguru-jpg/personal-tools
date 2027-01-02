import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Caption } from "./Caption";

// A flat, code-drawn character. Replace with your own cast.
const drawPuppet = (happy: boolean, blink: boolean) => {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 768;
  const g = c.getContext("2d")!;
  const dot = (x: number, y: number, rx: number, ry: number, fill: string) => {
    g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
  };
  g.fillStyle = "#e0533d"; g.beginPath(); g.moveTo(256, 300); g.lineTo(430, 740); g.lineTo(82, 740); g.fill();
  dot(256, 90, 70, 60, "#33221c");
  dot(256, 230, 150, 150, "#33221c");
  dot(256, 250, 125, 125, "#c98b62");
  for (const x of [205, 307]) dot(x, 240, 17, blink ? 3 : 22, "#1d1210");
  g.strokeStyle = "#5a2418"; g.lineWidth = 10; g.beginPath();
  if (happy) g.arc(256, 292, 45, 0.25, Math.PI - 0.25); else g.arc(256, 350, 45, Math.PI + 0.5, -0.5);
  g.stroke();
  return new THREE.CanvasTexture(c);
};

const Camera: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(x, 2.1, z);
  camera.lookAt(0, 1.4, 0);
  return null;
};

export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const happy = frame >= 90;
  const blink = frame % 75 < 4;
  const map = useMemo(() => drawPuppet(happy, blink), [happy, blink]);
  const bounce = happy ? Math.abs(Math.sin((frame - 90) / 6)) * 0.18 : 0;
  return (
    <AbsoluteFill style={{ background: "#9bd7f5" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40 }}>
        <Camera x={interpolate(frame, [0, 180], [-1.4, 1.4])} z={interpolate(frame, [0, 180], [7.5, 6])} />
        <hemisphereLight args={["#ffffff", "#7a6a4a", 1.6]} />
        <directionalLight position={[3, 6, 4]} intensity={1.6} castShadow />
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#7fb069" />
        </mesh>
        {[[-2.6, -2.5], [2.8, -3.5], [-1, -6]].map(([x, z]) => (
          <group key={x} position={[x, 0, z]}>
            <mesh position-y={0.8} castShadow><cylinderGeometry args={[0.15, 0.22, 1.6]} /><meshStandardMaterial color="#7a5230" /></mesh>
            <mesh position-y={2.2} castShadow><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#3f7d4a" /></mesh>
          </group>
        ))}
        <mesh position={[0, 1.2 + bounce, 0]} castShadow>
          <planeGeometry args={[1.6, 2.4]} />
          <meshBasicMaterial map={map} transparent alphaTest={0.5} toneMapped={false} />
          <meshDepthMaterial attach="customDepthMaterial" map={map} alphaTest={0.5} depthPacking={THREE.RGBADepthPacking} />
        </mesh>
      </ThreeCanvas>
      <Caption top={230}>{happy ? "Then she had an idea!" : "Meera lost her kite..."}</Caption>
    </AbsoluteFill>
  );
};
