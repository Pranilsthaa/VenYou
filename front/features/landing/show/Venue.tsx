"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei/core/Line";
import { Gltf } from "@react-three/drei/core/Gltf";
import { Sparkles } from "@react-three/drei/core/Sparkles";
import { easing } from "maath";
import {
  AdditiveBlending,
  PerspectiveCamera,
  Vector3,
  type Group,
} from "three";
import { Confetti } from "./Confetti";
import { Crowd, Person } from "./People";
import { Block, Entrance, PrintPanel } from "./Props";
import type { SceneProps } from "./Showcase";

const colors = [
  ["#ff8a50", "#ce83ff"],
  ["#ac70ff", "#ff5dcc"],
  ["#55f5db", "#60adff"],
];

function Rig({
  side,
  playing,
  lights,
}: {
  side: number;
  playing: boolean;
  lights: number;
}) {
  const beam = useRef<Group>(null);
  const time = useRef(side * 1.2);
  useFrame((_, delta) => {
    if (playing) time.current += Math.min(delta, 0.08);
    beam.current!.rotation.z =
      side * (-0.38 + 0.38 * Math.sin(time.current * 1.38));
  });
  const [key, fill] = colors[lights];
  const color = side > 0 ? key : fill;
  return (
    <group position={[side * 2.65, 0, -4.8]}>
      <Block at={[0, 2.65, 0]} size={[0.22, 4.6, 0.32]} color="#181130" />
      <Block
        at={[0, 2.65, 0.18]}
        size={[0.07, 4.6, 0.025]}
        color={color}
        glow
      />
      <group position={[0, 4.73, 1.25]} rotation-x={-0.2} ref={beam}>
        <mesh>
          <cylinderGeometry args={[0.22, 0.26, 0.46, 12]} />
          <meshStandardMaterial color="#221438" />
        </mesh>
        <mesh position-y={-0.235}>
          <cylinderGeometry args={[0.22, 0.22, 0.02, 16]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh position-y={-2.23}>
          <cylinderGeometry args={[0.19, 1.01, 4, 24, 1, true]} />
          <meshBasicMaterial
            transparent
            opacity={0.17}
            blending={AdditiveBlending}
            depthWrite={false}
            color={color}
          />
        </mesh>
        <pointLight
          position-y={-2.5}
          intensity={8}
          distance={5}
          color={color}
        />
      </group>
      <group position={[side * 0.55, 0.76, 1.5]} rotation-y={-side * 0.27}>
        <Block at={[0, 1, 0]} size={[1, 2, 0.81]} color="#211735" />
        {[0.54, 1.48].map((y) => (
          <group key={y} position={[0, y, 0.43]}>
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.39, 0.41, 0.1, 24]} />
              <meshStandardMaterial color="#100d21" />
            </mesh>
            <mesh position-z={0.06}>
              <torusGeometry args={[0.33, 0.017, 6, 28]} />
              <meshBasicMaterial color={color} />
            </mesh>
            <mesh position-z={0.05}>
              <sphereGeometry args={[0.13, 12, 10]} />
              <meshStandardMaterial color="#514266" />
            </mesh>
          </group>
        ))}
        <Gltf
          src="/show/speaker.glb"
          useDraco={false}
          useMeshOpt={false}
          position={[side * 0.74, 0, 0]}
          scale={1.46}
        />
      </group>
    </group>
  );
}

function MainStage({
  lights,
  playing,
}: Pick<SceneProps, "lights" | "playing">) {
  const [key, fill] = colors[lights];
  return (
    <>
      <Block size={[8.6, 0.76, 3.6]} at={[0, 0.38, -3.55]} color="#302452" />
      <Block size={[8.6, 0.085, 0.05]} at={[0, 0.65, -1.74]} color={key} glow />
      <Block size={[8.6, 0.03, 0.05]} at={[0, 0.16, -1.74]} color={fill} glow />
      <Block size={[5.25, 3.8, 0.3]} at={[0, 2.8, -4.8]} color="#20133d" />
      <PrintPanel
        tint={["#ffffff", "#deb2ff", "#86edff"][lights]}
        kind="backdrop"
        width={5.05}
        at={[0, 3.18, -4.63]}
      />
      <Block size={[7.95, 0.25, 0.36]} at={[0, 5.02, -3.55]} color="#34214f" />
      <Block
        size={[7.95, 0.065, 0.035]}
        at={[0, 5.02, -3.35]}
        color={key}
        glow
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Rig side={side} playing={playing} lights={lights} />
          <Block
            size={[0.18, 0.24, 1.65]}
            at={[side * 2.65, 5, -4.31]}
            color="#292039"
          />
          {[0.4, 1, 1.6, 2.2, 3.25, 3.68].map((x, i) => (
            <mesh key={x} position={[side * x, 4.81, -3.48]}>
              <sphereGeometry args={[0.095, 10, 8]} />
              <meshBasicMaterial color={i % 2 ? fill : key} />
            </mesh>
          ))}
          <Person
            role="dancer"
            model={side === 1 ? 1 : 4}
            position={[side * 1.7, 0.76, -3.47]}
            angle={-side * 0.18}
            scale={1.04}
            phase={side * 0.75}
            playing={playing}
          />
        </group>
      ))}
      <Person
        model={0}
        role="singer"
        position={[0, 0.76, -2.64]}
        scale={1.28}
        playing={playing}
      />
      <group position={[-0.12, 0.76, -1.9]}>
        <mesh position-y={0.55}>
          <cylinderGeometry args={[0.021, 0.027, 1.1, 10]} />
          <meshStandardMaterial color="#2b1c39" />
        </mesh>
        <mesh position-y={0.04}>
          <cylinderGeometry args={[0.17, 0.18, 0.055, 14]} />
          <meshStandardMaterial color="#1b1530" />
        </mesh>
        <mesh position={[0, 1.12, 0.03]} rotation-x={1.8}>
          <cylinderGeometry args={[0.04, 0.056, 0.28, 12]} />
          <meshStandardMaterial color="#24182c" />
        </mesh>
        <mesh position={[0, 1.15, -0.09]}>
          <sphereGeometry args={[0.093, 14, 10]} />
          <meshStandardMaterial color="#b1a8bb" />
        </mesh>
      </group>
      <pointLight
        position={[0, 3.5, -1.4]}
        intensity={3}
        distance={5}
        color="#fff1dc"
      />
      <Crowd playing={playing} />
    </>
  );
}

function Camera({ cue, playing }: Pick<SceneProps, "cue" | "playing">) {
  const target = useRef(new Vector3(0, 1.55, 5.44));
  const travel = useRef({ progress: 0, pan: 0, tilt: 0 });
  useFrame(({ camera, size, pointer }, delta) => {
    const destination = cue === "stage" ? 1 : 0;
    if (!playing) travel.current.progress = destination;
    else
      easing.damp(
        travel.current,
        "progress",
        destination,
        0.52,
        Math.min(delta, 0.08),
      );
    const p = travel.current.progress;
    // Widen the lens on narrow screens so the stage camera stays inside the gate.
    const portrait = Math.max(0, 1.46 - size.width / size.height);
    const lens = 43 + 4 * p + portrait * (22 + 7 * p);
    if (
      camera instanceof PerspectiveCamera &&
      Math.abs(camera.fov - lens) > 0.01
    ) {
      camera.fov = lens;
      camera.updateProjectionMatrix();
    }
    // Keep the lens under the entrance sign until it clears the arch at z=5.
    const rise = easing.sine.inOut(Math.max(0, (p - 0.87) / 0.13));
    if (playing) {
      easing.damp(
        travel.current,
        "pan",
        pointer.x,
        0.32,
        Math.min(delta, 0.08),
      );
      easing.damp(
        travel.current,
        "tilt",
        pointer.y,
        0.32,
        Math.min(delta, 0.08),
      );
    }
    const { pan, tilt } = travel.current;
    camera.position.set(
      1.08 * (1 - p) + 0.24 * rise + pan * (0.42 * (1 - p) + 1.6 * rise),
      2.52 - 0.58 * p + 1.45 * rise,
      10.96 - 7.05 * p,
    );
    target.current.set(
      0,
      1.62 + 0.72 * p + portrait * 0.43 + tilt * 0.12,
      5.5 - 8.44 * p,
    );
    camera.lookAt(target.current);
  });
  return null;
}

function Scene({
  cue,
  playing,
  lights,
  burst,
  onReady,
  onScan,
  onCheer,
}: SceneProps) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return (
    <>
      <Camera cue={cue} playing={playing} />
      <fog attach="fog" args={["#36205d", 7, 24]} />
      <hemisphereLight args={["#ffebf8", "#bb87ff", 1.42]} />
      <directionalLight position={[4, 8, 6]} intensity={1.35} color="#fff2dc" />
      <directionalLight
        position={[-6, 3, -3]}
        intensity={1.4}
        color="#e080ff"
      />
      <Block size={[11, 0.4, 15]} at={[0, -0.2, 1.33]} color="#362b58" />
      <Block size={[3.34, 0.012, 8.8]} at={[0, 0, 4.38]} color="#593387" />
      {Array.from({ length: 8 }, (_, i) => (
        <Block
          key={i}
          at={[0, 0.01, i + 1]}
          size={[3.35, 0.01, 0.014]}
          color="#30234a"
        />
      ))}
      <pointLight
        color={cue === "scan" ? "#8df1c9" : "#ff8a50"}
        intensity={4}
        position={[0.5, 2.65, 5.88]}
        distance={4}
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block
            size={[0.045, 0.025, 10]}
            at={[side * 1.68, 0.01, 3.62]}
            color="#ffc9a3"
            glow
          />
          <Block
            size={[0.13, 0.16, 13.4]}
            at={[side * 5.37, 0.05, 1.32]}
            color={colors[lights][0]}
            glow
          />
          <Block
            size={[0.08, 0.07, 5.45]}
            at={[side * 2.15, 0.87, 3.5]}
            color="#ff8a50"
          />
          {[1, 2.7, 4.4, 6.2].map((z) => (
            <group key={z} position={[side * 2.15, 0, z]}>
              <Block
                size={[0.13, 0.9, 0.13]}
                at={[0, 0.45, 0]}
                color="#211431"
              />
              <Block
                size={[0.16, 0.14, 0.16]}
                at={[0, 0.96, 0]}
                color="#ffe1ac"
                glow
              />
            </group>
          ))}
        </group>
      ))}
      <Surroundings />
      <Entrance cue={cue} playing={playing} onScan={onScan} />
      <group onClick={cue === "stage" && playing ? onCheer : undefined}>
        <MainStage playing={playing} lights={lights} />
      </group>
      <Confetti burst={burst} playing={playing} />
      <Sparkles
        count={85}
        size={3}
        color="#ffddab"
        scale={[11, 6, 12]}
        position={[0, 3, 0.4]}
        speed={0.45}
      />
    </>
  );
}

export default function Venue(props: SceneProps) {
  const [failed, setFailed] = useState(false);
  if (failed) throw new Error("Concert preview unavailable");
  return (
    <Canvas
      className="absolute! inset-0"
      onCreated={({ gl }) =>
        gl.domElement.addEventListener(
          "webglcontextlost",
          () => setFailed(true),
          { once: true },
        )
      }
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 43, position: [1.38, 2.75, 10.55], near: 0.06, far: 45 }}
      frameloop={props.playing ? "always" : "demand"}
      style={{
        background: `radial-gradient(ellipse at 50% 65%,${colors[props.lights][0]}aa,#522e83 48%,#211934 92%)`,
      }}
    >
      <Suspense fallback={null}>
        <Scene {...props} />
      </Suspense>
    </Canvas>
  );
}

function Surroundings() {
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => {
        const h = 4 + Math.sin(i * 8.7) * 2.3;
        return (
          <mesh key={i} position={[(i - 6) * 2.1, h / 2 - 1, -9 - (i % 3)]}>
            <coneGeometry args={[4, h, 5]} />
            <meshStandardMaterial
              color={i % 2 ? "#483975" : "#83558b"}
              flatShading
            />
          </mesh>
        );
      })}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block
            at={[5.15 * side, 2.14, -1.45]}
            size={[0.105, 4.28, 0.105]}
            color="#25173c"
          />
          <Block
            at={[5.15 * side, 1.68, 3.3]}
            size={[0.105, 3.36, 0.105]}
            color="#25173c"
          />
          <Block
            at={[5.15 * side, 2.7, -1.45]}
            size={[0.91, 2.7, 0.08]}
            color="#713ba2"
          />
          <Block
            at={[5.15 * side, 1.48, -1.38]}
            size={[0.91, 0.12, 0.05]}
            color="#ff8a50"
            glow
          />
          <Line
            points={Array.from(
              { length: 10 },
              (_, i) =>
                [
                  side * 5.15,
                  4.35 - i * 0.1 - Math.sin((i * Math.PI) / 9) * 0.62,
                  -1.45 + i * 0.525,
                ] as [number, number, number],
            )}
            color="#1b1530"
            lineWidth={1.6}
          />
          {Array.from({ length: 10 }, (_, i) => (
            <mesh
              key={i}
              position={[
                side * 5.15,
                4.3 - i * 0.1 - Math.sin((i * Math.PI) / 9) * 0.62,
                -1.45 + i * 0.525,
              ]}
            >
              <sphereGeometry args={[0.066, 8, 6]} />
              <meshBasicMaterial color={i % 2 ? "#ffb586" : "#fff3c1"} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}
