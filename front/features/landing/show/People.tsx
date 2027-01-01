import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei/core/Gltf";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Group, SkinnedMesh } from "three";

const models = [
  "woman-with-purple-hair",
  "skater-boy",
  "skater-girl",
  "man-with-a-beard",
  "blonde-woman",
  "boy-with-a-cap",
];
type Role = "fan" | "singer" | "staff" | "dancer";
export function Person({
  model,
  position,
  angle = 0,
  role = "fan",
  phase = 0,
  scale = 1,
  playing,
}: {
  model: number;
  position: [number, number, number];
  angle?: number;
  role?: Role;
  phase?: number;
  scale?: number;
  playing: boolean;
}) {
  const { scene } = useGLTF("/show/" + models[model] + ".glb", false, false);
  const actor = useMemo(() => {
    const body = clone(scene);
    const bone = (name: string) => body.getObjectByName(name)!;
    const face = bone("head-mesh") as SkinnedMesh;
    return {
      body,
      mouth: face.morphTargetInfluences,
      head: bone("head"),
      torso: bone("torso"),
      left: bone("arm-left"),
      right: bone("arm-right"),
      legL: bone("leg-left"),
      legR: bone("leg-right"),
    };
  }, [scene]);
  const pose = useRef<Group>(null);
  const beat = useRef(phase);
  useFrame((_, dt) => {
    if (playing) beat.current += Math.min(dt, 0.08) * 5.4;
    const t = beat.current;
    const sway = Math.sin(t);
    const wave = Math.cos(t * 0.51);
    const jump = Math.max(0, Math.sin(t * 2));
    const { head, torso, left, right, legL, legR } = actor;
    if (role === "staff") {
      torso.rotation.y = 0.12 * wave;
      head.rotation.y = 0.24 * wave;
      left.rotation.set(0.2, -0.45, -0.76);
      right.rotation.set(0, 0.4, 0.84);
    } else if (role === "singer") {
      if (actor.mouth)
        actor.mouth[0] =
          0.12 + 0.8 * Math.pow(Math.sin(t * 1.7 + 0.34 * wave), 2);
      head.rotation.set(0.055 * Math.sin(t * 2), 0.18 * wave, 0.07 * sway);
      torso.rotation.y = 0.09 * sway;
      left.rotation.set(-0.12, -0.4, 0.9 + 0.55 * wave);
      right.rotation.set(0, 1.79, -0.15 + 0.13 * sway);
    } else {
      const dance = role === "dancer";
      const height = jump * (dance ? 0.15 : 0.08);
      pose.current!.position.y = height;
      torso.rotation.set(0.06 * jump, 0.18 * wave, 0.14 * sway);
      head.rotation.set(-0.14 * jump, 0.15 * sway, -0.08 * sway);
      left.rotation.set(0.2, -0.23, (dance ? 0.38 : 0.85) + 0.54 * wave);
      right.rotation.set(-0.13, 0.2, -0.64 + 0.64 * sway);
      legL.rotation.x = jump * sway * 0.54;
      legR.rotation.x = -jump * sway * 0.54;
    }
  });
  return (
    <group position={position} rotation-y={angle} scale={scale}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
        <circleGeometry args={[0.51, 20]} />
        <meshBasicMaterial
          color="#120e27"
          transparent
          opacity={0.52}
          depthWrite={false}
        />
      </mesh>
      <group ref={pose}>
        <primitive object={actor.body} />
      </group>
    </group>
  );
}

export function Crowd({ playing }: { playing: boolean }) {
  return (
    <>
      {[-1, 1].map((side) =>
        Array.from({ length: 6 }, (_, i) => {
          const x = side * (0.97 + (i % 3) * 1.19);
          return (
            <Person
              key={side * 10 + i}
              model={(i + (side === 1 ? 2 : 3)) % models.length}
              playing={playing}
              position={[
                x,
                0,
                -1.3 +
                  Math.floor(i / 3) * 1.35 +
                  Math.cos(i * 12.3 + side) * 0.25,
              ]}
              angle={Math.PI + side * (0.32 + (i % 3) * 0.17)}
              scale={0.79 + (i % 3) * 0.045}
              phase={i * 1.24 + side}
            />
          );
        }),
      )}
    </>
  );
}
