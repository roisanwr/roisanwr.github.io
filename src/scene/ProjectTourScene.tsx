import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StoryCardNode, StoryCorridor } from '../data/storyCorridors';
import { flightState, smoothstep } from '../lib/flightState';
import { WORLD_UP } from '../lib/flightCurve';

export const TOUR_ELEVATION_Y = 220;

export const TOUR_CARD_US = [0.22, 0.44, 0.66, 0.86] as const;
export const TOUR_VIEW_US = [0.13, 0.35, 0.57, 0.77] as const;

export function getTourCardSide(stage: number): -1 | 1 {
  return stage % 2 === 0 ? -1 : 1;
}

const TOUR_WAYPOINTS: [number, number, number][] = [
  [0, TOUR_ELEVATION_Y, 26],
  [0, TOUR_ELEVATION_Y, 4],
  [5, TOUR_ELEVATION_Y + 1, -34],
  [-5, TOUR_ELEVATION_Y + 0.5, -76],
  [5, TOUR_ELEVATION_Y + 1.5, -118],
  [-4, TOUR_ELEVATION_Y + 1, -160],
  [0, TOUR_ELEVATION_Y + 2, -206],
];

export const tourCurve = new THREE.CatmullRomCurve3(
  TOUR_WAYPOINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  false,
  'centripetal',
);

export function sampleTourPoint(u: number, target = new THREE.Vector3()): THREE.Vector3 {
  return tourCurve.getPointAt(Math.max(0, Math.min(1, u)), target);
}

export function sampleTourTangent(u: number, target = new THREE.Vector3()): THREE.Vector3 {
  return tourCurve.getTangentAt(Math.max(0, Math.min(1, u)), target);
}

export function sampleTourFrame(u: number) {
  const point = sampleTourPoint(u, new THREE.Vector3());
  const tangent = sampleTourTangent(u, new THREE.Vector3()).normalize();
  const side = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
  const up = new THREE.Vector3().crossVectors(side, tangent).normalize();
  return { point, tangent, side, up };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 5,
): number {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + row * lineHeight);
      line = words[i];
      row++;
      if (row >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + row * lineHeight);
    row++;
  }
  return y + row * lineHeight;
}

function createCorridorSkyTitleTexture(corridor: StoryCorridor, isNight = false): THREE.CanvasTexture {
  const w = 1400;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const title = corridor.skyTitle.toUpperCase();
  const fontSize = title.length > 15 ? 116 : 158;
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillText(title, w / 2, 168);
  ctx.restore();

  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(11, 14, 20, 0.22)';
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.strokeText(title, w / 2, 168);

  ctx.font = '600 28px "IBM Plex Mono", monospace';
  ctx.fillStyle = isNight ? '#93C5FD' : corridor.accent;
  ctx.fillText(`${corridor.year}  ·  ${corridor.indexLabel}  ·  PORTAL STORY`, w / 2, 304);

  ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(11, 14, 20, 0.35)';
  ctx.strokeText(corridor.skySubtitle, w / 2, 358);
  ctx.fillStyle = isNight ? '#F8FAFC' : 'rgba(11, 14, 20, 0.86)';
  ctx.fillText(corridor.skySubtitle, w / 2, 358);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createStoryCardTexture(
  corridor: StoryCorridor,
  card: StoryCardNode,
  isNight = false,
): THREE.CanvasTexture {
  const w = 1240;
  const h = 760;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const isPortalCard = card.action.type === 'portal';
  const cardBg = isNight ? 'rgba(15, 23, 42, 0.97)' : 'rgba(255, 255, 255, 0.97)';
  const panelBg = isNight ? '#16223A' : corridor.surfaceTint;
  const panelAltBg = isNight ? '#1B2A47' : '#F8FAFC';
  const primaryInk = isNight ? '#F8FAFC' : '#0B0E14';
  const secondaryInk = isNight ? '#CBD5E1' : '#3F4859';
  const accentInk = isNight ? '#93C5FD' : corridor.accent;
  const subtleBorder = isNight ? 'rgba(148, 163, 184, 0.24)' : 'rgba(11, 14, 20, 0.14)';

  const paint = (img?: HTMLImageElement) => {
    ctx.clearRect(0, 0, w, h);

    drawRoundedRect(ctx, 14, 14, w - 28, h - 28, 34);
    ctx.fillStyle = cardBg;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = isPortalCard ? corridor.accent : subtleBorder;
    ctx.stroke();

    // Top accent rail
    drawRoundedRect(ctx, 14, 14, w - 28, 16, 10);
    ctx.fillStyle = corridor.accent;
    ctx.fill();

    // Subtle architectural grid
    ctx.strokeStyle = isNight ? 'rgba(148, 163, 184, 0.06)' : 'rgba(11, 14, 20, 0.035)';
    ctx.lineWidth = 1.5;
    for (let gx = 96; gx < w - 40; gx += 96) {
      ctx.beginPath();
      ctx.moveTo(gx, 40);
      ctx.lineTo(gx, h - 40);
      ctx.stroke();
    }

    // Header row
    ctx.font = '600 23px "IBM Plex Mono", monospace';
    ctx.fillStyle = accentInk;
    ctx.fillText(card.kicker, 52, 74);

    const rightTag = isPortalCard ? 'NESTED PORTAL' : 'DETAIL SHEET';
    ctx.fillStyle = isPortalCard ? accentInk : '#94A3B8';
    const rw = ctx.measureText(rightTag).width;
    ctx.fillText(rightTag, w - 52 - rw, 74);

    // Title & optional subtitle
    ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = primaryInk;
    ctx.fillText(card.title, 52, 152);

    if (card.subtitle) {
      ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = accentInk;
      ctx.fillText(card.subtitle, 52, 196);
    }

    const bodyTop = card.subtitle ? 228 : 190;

    if (img) {
      const mx = 52;
      const my = bodyTop;
      const mw = 590;
      const mh = 390;
      ctx.save();
      drawRoundedRect(ctx, mx, my, mw, mh, 20);
      ctx.clip();
      ctx.fillStyle = panelBg;
      ctx.fillRect(mx, my, mw, mh);
      const scale = Math.min(mw / img.width, mh / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, mx + (mw - dw) / 2, my + (mh - dh) / 2, dw, dh);
      ctx.restore();
      drawRoundedRect(ctx, mx, my, mw, mh, 20);
      ctx.lineWidth = 2;
      ctx.strokeStyle = subtleBorder;
      ctx.stroke();

      ctx.font = '500 27px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = secondaryInk;
      wrapLines(ctx, card.summary, 676, bodyTop + 42, 508, 40, 8);
    } else if (card.flowNodes && card.flowNodes.length > 0) {
      drawRoundedRect(ctx, 52, bodyTop, w - 104, 186, 20);
      ctx.fillStyle = panelBg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = subtleBorder;
      ctx.stroke();

      ctx.font = '500 29px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = primaryInk;
      wrapLines(ctx, card.summary, 84, bodyTop + 56, w - 168, 42, 3);

      const boxW = 330;
      const gap = 73;
      const startX = 52;
      const boxY = bodyTop + 216;
      ctx.strokeStyle = accentInk;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(startX + boxW, boxY + 80);
      ctx.lineTo(startX + boxW + gap, boxY + 80);
      ctx.moveTo(startX + boxW * 2 + gap, boxY + 80);
      ctx.lineTo(startX + boxW * 2 + gap * 2, boxY + 80);
      ctx.stroke();

      card.flowNodes.slice(0, 3).forEach((st, idx) => {
        const bx = startX + idx * (boxW + gap);
        drawRoundedRect(ctx, bx, boxY, boxW, 160, 18);
        ctx.fillStyle = isNight ? '#0F172A' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = accentInk;
        ctx.stroke();

        ctx.font = '600 19px "IBM Plex Mono", monospace';
        ctx.fillStyle = accentInk;
        ctx.fillText(`0${idx + 1} · ${st.label}`, bx + 22, boxY + 50);

        ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = primaryInk;
        wrapLines(ctx, st.detail, bx + 22, boxY + 102, boxW - 44, 34, 2);
      });
    } else if (card.highlights && card.highlights.length > 0) {
      card.highlights.slice(0, 3).forEach((hl, idx) => {
        const ry = bodyTop + idx * 140;
        drawRoundedRect(ctx, 52, ry, w - 104, 122, 18);
        ctx.fillStyle = idx % 2 === 0 ? panelBg : panelAltBg;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = subtleBorder;
        ctx.stroke();

        drawRoundedRect(ctx, 76, ry + 30, 62, 62, 14);
        ctx.fillStyle = corridor.accent;
        ctx.fill();
        ctx.font = '700 26px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`0${idx + 1}`, 92, ry + 70);

        ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = primaryInk;
        wrapLines(ctx, hl, 162, ry + 50, w - 242, 36, 2);
      });
    } else if (card.tags && card.tags.length > 0) {
      const cols = 3;
      const chipW = 356;
      const chipH = 88;
      const gapX = 30;
      const gapY = 24;
      card.tags.slice(0, 6).forEach((tech, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = 52 + col * (chipW + gapX);
        const cy = bodyTop + 14 + row * (chipH + gapY);
        drawRoundedRect(ctx, cx, cy, chipW, chipH, 16);
        ctx.fillStyle = panelBg;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = subtleBorder;
        ctx.stroke();

        ctx.font = '700 26px "IBM Plex Mono", monospace';
        ctx.fillStyle = primaryInk;
        ctx.fillText(tech, cx + 24, cy + 54);
      });
    } else {
      drawRoundedRect(ctx, 52, bodyTop, w - 104, 300, 22);
      ctx.fillStyle = panelBg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = subtleBorder;
      ctx.stroke();

      ctx.font = '500 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = primaryInk;
      wrapLines(ctx, card.summary, 88, bodyTop + 72, w - 176, 46, 5);
    }

    // Interactive Action Footer Pill (clearly distinguishes Nested Portal vs Detail Pop-up!)
    const pillY = h - 98;
    drawRoundedRect(ctx, 52, pillY, w - 104, 58, 29);
    ctx.fillStyle = isPortalCard ? corridor.accent : panelBg;
    ctx.fill();
    if (!isPortalCard) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = accentInk;
      ctx.stroke();
    }

    ctx.font = '700 23px "IBM Plex Mono", monospace';
    ctx.fillStyle = isPortalCard ? '#FFFFFF' : accentInk;
    ctx.textAlign = 'center';
    ctx.fillText(card.action.ctaLabel, w / 2, pillY + 37);
    ctx.textAlign = 'left';

    texture.needsUpdate = true;
  };

  paint();

  if (card.image) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => paint(img);
    img.src = card.image;
  }

  return texture;
}

export function ConnectingPortalGate({
  position,
  quaternion,
  accent,
  scale = 1,
}: {
  position: [number, number, number];
  quaternion?: THREE.Quaternion;
  accent: string;
  scale?: number;
}) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (flightState.paused) return;
    const t = clock.elapsedTime;
    if (outerRef.current) outerRef.current.rotation.z = t * 0.28;
    if (innerRef.current) innerRef.current.rotation.z = -t * 0.45;
  });

  return (
    <group position={position} quaternion={quaternion} scale={scale}>
      <mesh ref={outerRef} renderOrder={4}>
        <torusGeometry args={[10.4, 0.22, 18, 96]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFFFFF"
          emissiveIntensity={0.5}
          roughness={0.18}
          metalness={0.3}
          fog={false}
        />
      </mesh>
      <mesh ref={innerRef} renderOrder={4}>
        <torusGeometry args={[9.6, 0.12, 14, 96]} />
        <meshBasicMaterial color={accent} transparent opacity={0.88} fog={false} toneMapped={false} />
      </mesh>
      <mesh renderOrder={3}>
        <ringGeometry args={[8.4, 9.55, 64]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>
    </group>
  );
}

function TourCloudPocketCard({
  isNight,
  corridor,
  card,
  stage,
  onActivateCard,
}: {
  isNight: boolean;
  corridor: StoryCorridor;
  card: StoryCardNode;
  stage: number;
  onActivateCard: (card: StoryCardNode, stage: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const rimRef = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(
    () => createStoryCardTexture(corridor, card, isNight),
    [corridor, card, isNight],
  );
  useEffect(() => () => texture.dispose(), [texture]);

  const cardU = TOUR_CARD_US[stage] ?? 0.5;
  const side = getTourCardSide(stage);
  const isPortalCard = card.action.type === 'portal';

  const placement = useMemo(() => {
    const { point, tangent, side: rightAxis, up } = sampleTourFrame(cardU);
    const basePos = point
      .clone()
      .addScaledVector(rightAxis, side * 9.0)
      .addScaledVector(up, stage % 2 === 0 ? 0.35 : -0.15);

    const toOncoming = tangent.clone().negate();
    const inward = rightAxis.clone().multiplyScalar(-side * 0.42);
    const faceDir = toOncoming.add(inward).normalize();
    const right = new THREE.Vector3().crossVectors(up, faceDir).normalize();
    const trueUp = new THREE.Vector3().crossVectors(faceDir, right).normalize();
    const mat = new THREE.Matrix4().makeBasis(right, trueUp, faceDir);
    return {
      basePos,
      quaternion: new THREE.Quaternion().setFromRotationMatrix(mat),
      up,
    };
  }, [cardU, side, stage]);

  useFrame(({ clock }, delta) => {
    const grp = groupRef.current;
    if (!grp) return;
    const dt = Math.min(delta, 0.06);
    const dist = Math.abs(flightState.tourP - (TOUR_VIEW_US[stage] ?? 0.5));
    const proximity = 1 - smoothstep(0.04, 0.2, dist);
    const targetScale = 0.9 + proximity * 0.14;
    grp.scale.x += (targetScale - grp.scale.x) * Math.min(1, 7 * dt);
    grp.scale.y = grp.scale.x;
    grp.scale.z = grp.scale.x;

    const bob = flightState.paused ? 0 : Math.sin(clock.elapsedTime * 1.1 + stage * 1.8) * 0.14;
    grp.position.copy(placement.basePos).addScaledVector(placement.up, bob);

    if (rimRef.current) {
      rimRef.current.opacity = (isPortalCard ? 0.45 : 0.22) + proximity * 0.55;
    }
  });

  return (
    <group
      ref={groupRef}
      position={placement.basePos}
      quaternion={placement.quaternion}
      onClick={(e) => {
        e.stopPropagation();
        onActivateCard(card, stage);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh position={[0, 0, -0.14]} renderOrder={5}>
        <planeGeometry args={[9.45, 5.8]} />
        <meshBasicMaterial
          ref={rimRef}
          color={corridor.accent}
          transparent
          opacity={0.35}
          fog={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, -0.08]} renderOrder={5}>
        <planeGeometry args={[9.18, 5.58]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.2} fog={false} />
      </mesh>
      <mesh renderOrder={6}>
        <planeGeometry args={[8.95, 5.45]} />
        <meshBasicMaterial map={texture} transparent fog={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function ProjectTourScene({
  isNight,
  corridor,
  onActivateCard,
}: {
  isNight: boolean;
  corridor: StoryCorridor;
  onActivateCard: (card: StoryCardNode, stage: number) => void;
}) {
  const skyTitleTex = useMemo(
    () => createCorridorSkyTitleTexture(corridor, isNight),
    [corridor, isNight],
  );
  useEffect(() => () => skyTitleTex.dispose(), [skyTitleTex]);

  const entryPortal = useMemo(() => {
    const f = sampleTourFrame(0.06);
    const rot = new THREE.Matrix4().makeBasis(f.side, f.up, f.tangent.clone().negate());
    return {
      pos: [f.point.x, f.point.y, f.point.z] as [number, number, number],
      quat: new THREE.Quaternion().setFromRotationMatrix(rot),
    };
  }, []);

  const titleFrame = useMemo(() => {
    const f = sampleTourFrame(0.18);
    const pos = f.point.clone().addScaledVector(f.up, 6.2);
    const rot = new THREE.Matrix4().makeBasis(f.side, f.up, f.tangent.clone().negate());
    return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(rot) };
  }, []);

  const exitPortal = useMemo(() => {
    const f = sampleTourFrame(0.96);
    const rot = new THREE.Matrix4().makeBasis(f.side, f.up, f.tangent.clone().negate());
    return {
      pos: [f.point.x, f.point.y, f.point.z] as [number, number, number],
      quat: new THREE.Quaternion().setFromRotationMatrix(rot),
    };
  }, []);

  return (
    <group name="ProjectFlightTourCorridor">
      <ConnectingPortalGate
        position={entryPortal.pos}
        quaternion={entryPortal.quat}
        accent={corridor.accent}
      />

      <mesh position={titleFrame.pos} quaternion={titleFrame.quat} renderOrder={5}>
        <planeGeometry args={[26, 7.8]} />
        <meshBasicMaterial
          map={skyTitleTex}
          transparent
          opacity={0.94}
          fog={false}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {corridor.cards.map((card, idx) => (
        <TourCloudPocketCard
          key={`${card.id}-${isNight ? 'n' : 'd'}`}
          isNight={isNight}
          corridor={corridor}
          card={card}
          stage={idx}
          onActivateCard={onActivateCard}
        />
      ))}

      <ConnectingPortalGate
        position={exitPortal.pos}
        quaternion={exitPortal.quat}
        accent={corridor.accent}
      />
    </group>
  );
}
