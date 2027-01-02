import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Caption } from "./Caption";

// Keys for a right-handed straight drive. Angles are radians about the side axis (x);
// negative swings a limb forward (towards +z). Have any real lesson checked by a coach.
const KEY_T = [0, 0.5, 0.9, 1.15, 1.6, 2];
const POSE = {
  arms: [-0.5, 1.1, 1.3, -0.55, -2.4, -0.5],
  front: [0, 0, -0.35, -0.55, -0.55, 0],
  back: [0, 0, 0.25, 0.45, 0.45, 0],
  lean: [0.1, 0.05, 0.2, 0.35, 0.1, 0.1],
  step: [0, 0, 0.25, 0.45, 0.45, 0],
};
const at = (k: keyof typeof POSE, t: number) =>
  interpolate(t, KEY_T, POSE[k], { easing: Easing.inOut(Easing.quad), extrapolateRight: "clamp" });

const Limb: React.FC<{ len: number; color: string; r?: number }> = ({ len, color, r = 0.1 }) => (
  <mesh position-y={-len / 2} castShadow>
    <capsuleGeometry args={[r, len - r * 2, 6, 12]} />
    <meshStandardMaterial color={color} />
  </mesh>
);

const Player: React.FC<{ t: number; glow: boolean }> = ({ t, glow }) => {
  const step = at("step", t);
  return (
    <group position={[0, -0.06 * step, step * 0.5]}>
      {([["front", -0.17], ["back", 0.17]] as const).map(([leg, x]) => (
        <group key={leg} position={[x, 1.05, 0]} rotation-x={at(leg, t)}>
          <Limb len={1.02} r={0.11} color={glow && leg === "front" ? "#ffcc00" : "#f2f2f2"} />
        </group>
      ))}
      <group position={[0, 1.05, 0]} rotation-x={at("lean", t)}>
        <mesh position-y={0.42} castShadow><capsuleGeometry args={[0.24, 0.4, 8, 16]} /><meshStandardMaterial color="#2463c7" /></mesh>
        <mesh position-y={1.08} castShadow><sphereGeometry args={[0.2, 24, 16]} /><meshStandardMaterial color="#c98b62" /></mesh>
        <mesh position-y={1.16}><sphereGeometry args={[0.22, 24, 12, 0, 7, 0, 1.4]} /><meshStandardMaterial color="#14365f" /></mesh>
        <group position={[0, 0.72, 0.08]} rotation-x={at("arms", t)}>
          {[-0.27, 0.27].map((x) => (
            <group key={x} position-x={x} rotation-z={-x * 1.1}><Limb len={0.68} r={0.075} color="#c98b62" /></group>
          ))}
          <mesh position={[0, -0.93, 0]} castShadow><boxGeometry args={[0.13, 0.62, 0.06]} /><meshStandardMaterial color="#d9a35b" /></mesh>
        </group>
      </group>
    </group>
  );
};

const Camera: React.FC<{ az: number }> = ({ az }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(Math.sin(az) * 7, 2.3, Math.cos(az) * 7);
  camera.lookAt(0, 1.15, 0);
  return null;
};

export const Sport: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const s = frame / fps;
  // 0-2 s real speed, 2-5 s countdown, 5-11 s one third speed from the side, then once more at real speed
  const slow = s >= 5 && s < 11;
  const t = s < 2 ? s : s < 5 ? 0 : slow ? (s - 5) / 3 : s - 11;
  const az = slow ? 1.5 : 0.65;
  return (
    <AbsoluteFill style={{ background: "#bfe3ff" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 36 }}>
        <Camera az={az} />
        <hemisphereLight args={["#ffffff", "#55703f", 1.5]} />
        <directionalLight position={[4, 7, 3]} intensity={1.8} castShadow />
        <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#5f9e4b" /></mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.005} receiveShadow><planeGeometry args={[1.6, 9]} /><meshStandardMaterial color="#d8bd8a" /></mesh>
        <Player t={t} glow={slow} />
      </ThreeCanvas>
      {s < 5 && <Caption top={220}>Straight drive: which foot moves first?</Caption>}
      {s >= 2 && s < 5 && <Caption top={1450} size={220}>{5 - Math.floor(s)}</Caption>}
      {slow && <Caption top={220}>The front foot steps to the ball</Caption>}
      {s >= 11 && <Caption top={220}>Try it 5 times!</Caption>}
    </AbsoluteFill>
  );
};
