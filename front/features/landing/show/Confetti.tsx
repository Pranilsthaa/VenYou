import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, type InstancedMesh, Object3D } from "three";

// Two stage cannons. All pieces share a single geometry and draw call.
const pieces = Array.from({ length: 132 }, (_, i) => ({
  side: i % 2 ? 1 : -1,
  speed: 1.35 + ((i * 17) % 43) / 10,
  lift: 6 + ((i * 31) % 41) / 10,
  depth: ((i * 13) % 29) / 8,
  twist: i * 0.72,
}));
const colors = ["#ff8a50", "#ffc9a3", "#9aeaff", "#ffa0ea", "#fff7ec"];
export function Confetti({
  burst,
  playing,
}: {
  burst: number;
  playing: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const elapsed = useRef(0);
  const piece = useRef(new Object3D());
  useLayoutEffect(() => {
    const group = mesh.current!;
    pieces.forEach((_, i) =>
      group.setColorAt(i, new Color(colors[i % colors.length])),
    );
    group.instanceColor!.needsUpdate = true;
    elapsed.current = 0;
    group.visible = burst > 0;
  }, [burst]);
  useFrame((_, dt) => {
    const group = mesh.current!;
    if (!group.visible) return;
    if (playing) elapsed.current += Math.min(dt, 0.06);
    const t = elapsed.current;
    if (t > 3) {
      group.visible = false;
      return;
    }
    const part = piece.current;
    pieces.forEach(({ side, speed, lift, depth, twist }, i) => {
      const age = Math.max(0, t - (i % 8) * 0.035);
      const y = 0.86 + lift * age - 4.6 * age * age;
      part.position.set(
        side * (3.7 - speed * age * 0.69),
        y,
        -1.9 + depth * age * 0.6,
      );
      part.rotation.set(twist + age * 5, twist + age * 3, age * 7);
      part.scale.setScalar(age && y > 0.8 ? 1 : 0);
      part.updateMatrix();
      group.setMatrixAt(i, part.matrix);
    });
    group.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, pieces.length]}
      frustumCulled={false}
    >
      <boxGeometry args={[0.09, 0.15, 0.015]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}
