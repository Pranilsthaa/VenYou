import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei/core/RoundedBox";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";
import QR from "qrcode";
import { Person } from "./People";
import type { SceneProps } from "./Showcase";

type Vec3 = [number, number, number];
export function Block({
  size,
  at,
  color,
  glow = false,
}: {
  size: Vec3;
  at: Vec3;
  color: string;
  glow?: boolean;
}) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      {glow ? (
        <meshBasicMaterial color={color} />
      ) : (
        <meshStandardMaterial color={color} />
      )}
    </mesh>
  );
}

type Print = "pass" | "entrance" | "welcome" | "backdrop";
function artwork(kind: Print) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  canvas.width = 1024;
  canvas.height = kind === "backdrop" ? 512 : kind === "pass" ? 432 : 168;
  ctx.fillStyle = "#1b1530";
  ctx.fillRect(0, 0, 1024, canvas.height);
  if (kind === "pass") {
    ctx.fillStyle = "#fff7ec";
    ctx.fillRect(0, 0, 1024, 432);
    ctx.fillStyle = "#ff8a50";
    ctx.fillRect(0, 0, 672, 432);
    ctx.fillStyle = "#1b1530";
    ctx.font = "bold 51px Arial";
    ctx.fillText("VenYou", 48, 82);
    ctx.font = "bold 104px Arial";
    ctx.fillText("Afterglow", 43, 237);
    ctx.font = "bold 34px Arial";
    ctx.fillText("DEMO   /   GATE 01   /   A7", 48, 365);
    ctx.setLineDash([13, 12]);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(672, 0);
    ctx.lineTo(672, 432);
    ctx.stroke();
    const qr = QR.create("VENYOU-DEMO-PASS");
    const { size } = qr.modules;
    const cell = Math.floor(290 / size);
    for (let row = 0; row < size; row++)
      for (let col = 0; col < size; col++) {
        if (qr.modules.get(row, col))
          ctx.fillRect(
            848 + (col - size / 2) * cell,
            216 + (row - size / 2) * cell,
            cell,
            cell,
          );
      }
  } else if (kind === "backdrop") {
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#352062");
    gradient.addColorStop(0.6, "#b74f93");
    gradient.addColorStop(1, "#ff8a50");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.strokeStyle = "#ffcfaa88";
    ctx.lineWidth = 2;
    for (let r = 210; r < 630; r += 19) {
      ctx.beginPath();
      ctx.arc(512, 502, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff7ec";
    ctx.font = "bold 108px Arial";
    ctx.fillText("AFTERGLOW", 512, 151);
    ctx.font = "bold 25px monospace";
    ctx.fillText("K A T H M A N D U    /    L I V E", 512, 205);
    ctx.fillStyle = "#ffd6a4";
    ctx.beginPath();
    ctx.arc(512, 478, 170, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#291650";
    ctx.beginPath();
    ctx.moveTo(0, 280);
    for (let i = 0; i <= 16; i++)
      ctx.lineTo(i * 64, 474 - Math.abs(i - 8) * 14 - ((i * 17) % 6) * 19);
    ctx.lineTo(1024, 512);
    ctx.lineTo(0, 512);
    ctx.fill();
  } else {
    ctx.textAlign = "center";
    ctx.font = "bold 80px Arial";
    ctx.fillStyle = kind === "welcome" ? "#8df1c9" : "#ffc9a3";
    ctx.fillText(
      kind === "welcome" ? "✓  WELCOME IN" : "VENYOU  /  GATE 01",
      512,
      112,
    );
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
export function PrintPanel({
  kind,
  width,
  at,
  tint = "#fff",
}: {
  kind: Print;
  width: number;
  at: Vec3;
  tint?: string;
}) {
  const texture = useMemo(() => artwork(kind), [kind]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={at}>
      <planeGeometry args={[width, (width * texture.image.height) / 1024]} />
      <meshBasicMaterial color={tint} map={texture} />
    </mesh>
  );
}

export function Entrance({
  cue,
  playing,
  onScan,
}: Pick<SceneProps, "cue" | "playing" | "onScan">) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(
    () => () => {
      canvas.style.cursor = "";
    },
    [canvas, cue],
  );
  const interaction =
    cue === "gate"
      ? {
          onClick: onScan,
          onPointerOver: () => {
            canvas.style.cursor = "pointer";
          },
          onPointerOut: () => {
            canvas.style.cursor = "";
          },
        }
      : {};
  const pass = useRef<Group>(null);
  const time = useRef(0);
  const line = useRef<Group>(null);
  const scanProgress = useRef(0);
  const open = cue !== "gate";
  const color = open ? "#8df1c9" : "#ff8a50";
  useFrame((_, delta) => {
    if (playing) time.current += Math.min(0.08, delta);
    const t = time.current;
    const admission =
      cue === "gate"
        ? 0
        : cue === "stage"
          ? 1
          : Math.min(1, scanProgress.current + delta * 1.6);
    scanProgress.current = admission;
    if (line.current) line.current.position.y = 0.17 * Math.sin(t * 4);
    if (pass.current) {
      pass.current.position.set(
        0.02 + 1.01 * admission,
        1.02 + 0.055 * Math.sin(t * 2.2) + 0.43 * admission,
        6.7 - 0.44 * admission,
      );
      pass.current.rotation.set(
        -0.24 - 0.38 * admission,
        0.26 + 0.1 * Math.sin(t * 1.4),
        -0.13 + 0.13 * admission,
      );
      pass.current.scale.setScalar(1 - 0.48 * admission);
    }
  });
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 1.74, 0, 5]}>
          <Block at={[0, 1.37, 0]} size={[0.36, 2.74, 0.5]} color="#47347b" />
          <Block at={[0, 0.13, 0]} size={[0.68, 0.26, 0.8]} color="#291948" />
          <Block
            at={[0, 1.47, 0.26]}
            size={[0.07, 2.3, 0.02]}
            color={color}
            glow
          />
          <Block at={[0, 2.93, 0]} size={[0.35, 0.6, 0.6]} color="#513985" />
        </group>
      ))}
      <RoundedBox
        args={[4.06, 0.76, 0.62]}
        position={[0, 2.99, 5]}
        radius={0.12}
        smoothness={2}
      >
        <meshStandardMaterial color="#39275f" />
      </RoundedBox>
      <PrintPanel
        kind={open ? "welcome" : "entrance"}
        width={3.61}
        at={[0, 2.99, 5.319]}
      />
      <Block
        size={[3.51, 0.045, 0.05]}
        at={[0, 2.64, 5.31]}
        color={color}
        glow
      />
      <Person
        model={3}
        role="staff"
        position={[-1.73, 0, 6.05]}
        angle={0.7}
        playing={playing}
      />
      <group position={[1.34, 0, 5.79]} {...interaction}>
        <RoundedBox
          args={[0.66, 1.05, 0.75]}
          position-y={0.55}
          radius={0.09}
          smoothness={2}
        >
          <meshStandardMaterial color="#4a326c" />
        </RoundedBox>
        <Block
          size={[0.49, 0.54, 0.08]}
          at={[0, 0.57, 0.368]}
          color="#15122d"
        />
        <Block
          size={[0.38, 0.08, 0.02]}
          at={[0, 0.66, 0.42]}
          color={color}
          glow
        />
        <group rotation-x={-0.62} position={[0, 1.27, 0.07]}>
          <RoundedBox args={[0.85, 0.93, 0.32]} radius={0.075} smoothness={2}>
            <meshStandardMaterial color="#ff8a50" />
          </RoundedBox>
          <Block size={[0.71, 0.78, 0.04]} at={[0, 0, 0.16]} color="#151128" />
          <Block size={[0.56, 0.46, 0.02]} at={[0, 0, 0.19]} color="#392849" />
          <group ref={line}>
            <Block
              size={[0.56, 0.035, 0.02]}
              at={[0, 0, 0.205]}
              color={open ? "#8df1c9" : "#ff477d"}
              glow
            />
          </group>
          <Block
            size={[0.23, 0.035, 0.01]}
            at={[0, 0.31, 0.19]}
            color={color}
            glow
          />
          {open && (
            <pointLight
              color="#67ffcd"
              intensity={1.7}
              distance={1.6}
              position-z={0.45}
            />
          )}
        </group>
      </group>
      {cue !== "stage" && (
        <group ref={pass} {...interaction}>
          <RoundedBox args={[1.78, 0.76, 0.045]} radius={0.02} smoothness={2}>
            <meshStandardMaterial color="#fff7ec" />
          </RoundedBox>
          <PrintPanel kind="pass" width={1.77} at={[0, 0, 0.025]} />
        </group>
      )}
    </group>
  );
}
