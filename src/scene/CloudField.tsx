import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Cloud, Clouds, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import {
  atmosphere,
  CLOUD_LIGHT_BASE,
  CLOUD_LIGHT_HIGH,
  sampleCurveFrame,
  sampleCurvePoint,
  sampleCurveTangent,
  WORLD_UP,
} from '../lib/flightCurve';
import { milestonePlaques, portalGates, tunnelProjects } from '../data/flightTimeline';
import { CLOUD_BREAK, flightState, mulberry32, smoothstep } from '../lib/flightState';

interface CloudClusterSpec {
  position: [number, number, number];
  seed: number;
  segments: number;
  bounds: [number, number, number];
  volume: number;
  fade: number;
  opacity: number;
  color: string;
  speed: number;
  growth: number;
}

/**
 * Option 1A Cloud-Pocket Field:
 * 1. Dedicated enveloping Cloud Pockets directly cradling every project & milestone waypoint
 *    with proximity fade so the mist parts naturally as the jet approaches.
 * 2. Closer, dreamier volumetric cloud corridor (radius 15..36) for true flying-through-clouds immersion.
 * 3. Endless golden-lit cloud sea + horizon cumulus towers at 35,000 FT.
 */
function buildCloudClusters(quality: number): CloudClusterSpec[] {
  const rand = mulberry32(0x1a942c5);
  const clusters: CloudClusterSpec[] = [];
  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3();
  const tints = ['#ffffff', '#fbf7fb', '#f4f6fc', '#fff8f2'];
  const seg = (n: number) => Math.max(3, Math.round(n * quality));

  // 1. Dedicated Cloud Pockets strictly BEHIND & BELOW each project/milestone (never blocking front face)
  const waypoints = [
    ...milestonePlaques.map((m) => ({ u: m.u, side: m.side, vOff: 0.4 })),
    ...tunnelProjects.map((p) => ({ u: p.u, side: p.side, vOff: p.verticalOffset })),
  ];

  // Collect front sightline clearance zones for all cards, milestones, and floating sky years
  const clearZones: { pos: THREE.Vector3; radius: number }[] = [];

  for (const gate of portalGates) {
    const f = sampleCurveFrame(gate.u);
    const yearPos = f.point.clone().addScaledVector(f.up, 5.2);
    clearZones.push({ pos: yearPos, radius: 22 });
    clearZones.push({ pos: yearPos.clone().addScaledVector(f.tangent, -14), radius: 20 });
  }

  for (const wp of waypoints) {
    const frame = sampleCurveFrame(wp.u);
    const cardAnchor = frame.point
      .clone()
      .addScaledVector(frame.side, wp.side * 9.5)
      .addScaledVector(frame.up, wp.vOff);

    // Keep the front and approach sightline of every card 100% cloud-free
    clearZones.push({ pos: cardAnchor, radius: 13 });
    clearZones.push({ pos: cardAnchor.clone().addScaledVector(frame.tangent, -12), radius: 14 });

    // Soft billowing cloud cushion tucked cleanly BEHIND and BELOW the card
    const rearCushion = cardAnchor
      .clone()
      .addScaledVector(frame.side, wp.side * 4.6)
      .addScaledVector(frame.tangent, 8.2)
      .addScaledVector(frame.up, -3.6);

    clusters.push({
      position: [rearCushion.x, rearCushion.y, rearCushion.z],
      seed: Math.floor(1e6 * rand()),
      segments: seg(7),
      bounds: [7.4, 3.4, 5.6],
      volume: 16,
      fade: 22,
      opacity: 0.9,
      color: '#ffffff',
      speed: 0.05,
      growth: 2.4,
    });
  }

  // 2. Dreamy volumetric cloud corridor framing the aircraft (strictly outside card/year sightlines)
  const rings = Math.round(30 * quality);
  for (let i = 0; i < rings; i++) {
    const u = 0.02 + (i / Math.max(1, rings - 1)) * (CLOUD_BREAK - 0.03);
    sampleCurvePoint(u, pt);
    sampleCurveTangent(u, tan);
    side.crossVectors(tan, WORLD_UP).normalize();
    up.crossVectors(side, tan).normalize();

    for (let j = 0; j < 2; j++) {
      const angle = rand() * Math.PI * 2;
      const radius = 20 + 22 * rand();
      const pos = pt
        .clone()
        .addScaledVector(side, Math.cos(angle) * radius)
        .addScaledVector(up, Math.sin(angle) * radius * 0.62 - 2.6)
        .addScaledVector(tan, (rand() - 0.5) * 14);

      if (clearZones.some((z) => pos.distanceTo(z.pos) < z.radius)) {
        continue;
      }

      clusters.push({
        position: [pos.x, pos.y, pos.z],
        seed: Math.floor(1e6 * rand()),
        segments: seg(6),
        bounds: [9 + 7 * rand(), 4 + 3 * rand(), 7 + 6 * rand()],
        volume: 23 + 15 * rand(),
        fade: 28,
        opacity: 0.88,
        color: tints[Math.floor(rand() * tints.length)],
        speed: 0.06 + 0.08 * rand(),
        growth: 3,
      });
    }

    // Outer cumulus banks
    const outerAng = rand() * Math.PI * 2;
    const outerR = 38 + 18 * rand();
    const outerPos = pt
      .clone()
      .addScaledVector(side, Math.cos(outerAng) * outerR)
      .addScaledVector(up, Math.sin(outerAng) * outerR * 0.55);

    clusters.push({
      position: [outerPos.x, outerPos.y, outerPos.z],
      seed: Math.floor(1e6 * rand()),
      segments: seg(5),
      bounds: [18, 8, 15],
      volume: 48,
      fade: 22,
      opacity: 0.96,
      color: '#f7f3f8',
      speed: 0.04,
      growth: 4,
    });
  }

  // 3. Endless golden-lit cloud sea stretching beneath cruising altitude
  const endZ = sampleCurvePoint(1).z;
  for (let z = -340; z > -2100; ) {
    const depth = Math.max(0, endZ - z);
    const step = 105 + 0.13 * depth;
    const spanX = 360 + 0.95 * depth;
    for (let x = -spanX; x <= spanX; x += step) {
      clusters.push({
        position: [
          x + (rand() - 0.5) * step * 0.6,
          -4 + 6 * rand(),
          z + (rand() - 0.5) * step * 0.5,
        ],
        seed: Math.floor(1e6 * rand()),
        segments: seg(4),
        bounds: [0.45 * step, 5, 0.45 * step],
        volume: 0.8 * step,
        fade: 0,
        opacity: 1,
        color: '#fff3e8',
        speed: 0.03,
        growth: 6,
      });
    }
    z -= step;
  }

  // 4. Six monumental cumulus towers along the far golden horizon
  for (let i = 0; i < 6; i++) {
    clusters.push({
      position: [-900 + 360 * i + (rand() - 0.5) * 160, 42 + 50 * rand(), -1450 - 400 * rand()],
      seed: Math.floor(1e6 * rand()),
      segments: seg(7),
      bounds: [70, 50, 40],
      volume: 160,
      fade: 0,
      opacity: 1,
      color: '#fff0e2',
      speed: 0.02,
      growth: 8,
    });
  }

  // 5. Dedicated Volumetric Cloud Corridor for 3C+ Project Tours (y = 220, z = +24..-200)
  // Keeps the exact same dreamy cloud-pocket visual aesthetic inside every project tour
  const tourRings = Math.round(14 * quality);
  for (let i = 0; i < tourRings; i++) {
    const z = 24 - (i / Math.max(1, tourRings - 1)) * 224;
    for (let j = 0; j < 2; j++) {
      const sideSign = j === 0 ? -1 : 1;
      const lateral = sideSign * (19 + 16 * rand());
      const yOff = (rand() - 0.5) * 16 - 2.5;
      clusters.push({
        position: [lateral, 220 + yOff, z + (rand() - 0.5) * 10],
        seed: Math.floor(1e6 * rand()),
        segments: seg(5),
        bounds: [9 + 6 * rand(), 4 + 2.5 * rand(), 8 + 5 * rand()],
        volume: 22 + 12 * rand(),
        fade: 26,
        opacity: 0.88,
        color: tints[Math.floor(rand() * tints.length)],
        speed: 0.05 + 0.05 * rand(),
        growth: 2.8,
      });
    }
  }

  // Soft cloud bed beneath the 3C+ tour corridor
  for (let z = 10; z >= -220; z -= 44) {
    for (let x = -64; x <= 64; x += 48) {
      clusters.push({
        position: [x + (rand() - 0.5) * 16, 206 + 3 * rand(), z + (rand() - 0.5) * 14],
        seed: Math.floor(1e6 * rand()),
        segments: seg(4),
        bounds: [22, 4, 22],
        volume: 38,
        fade: 0,
        opacity: 0.92,
        color: '#fff7f0',
        speed: 0.03,
        growth: 4,
      });
    }
  }

  return clusters;
}

export function CloudField({ quality }: { quality: number }) {
  const clusters = useMemo(() => buildCloudClusters(quality), [quality]);
  const totalLimit = useMemo(
    () => clusters.reduce((sum, c) => sum + c.segments, 0),
    [clusters],
  );

  const cloudsGroupRef = useRef<THREE.Group>(null);
  const normalMap = useTexture('/clouds/normal.webp');

  const uniforms = useMemo(() => {
    normalMap.colorSpace = THREE.NoColorSpace;
    return {
      uLit: { value: new THREE.Color('#ffffff') },
      uShade: { value: new THREE.Color('#c2c8dc') },
      uSun: { value: new THREE.Color('#ffe3c6') },
      uLightDir: { value: CLOUD_LIGHT_BASE.clone() },
      uNormalMap: { value: normalMap },
    };
  }, [normalMap]);

  useLayoutEffect(() => {
    const grp = cloudsGroupRef.current;
    if (!grp) return;
    const instanced = grp.children.find(
      (c): c is THREE.InstancedMesh => c instanceof THREE.InstancedMesh,
    );
    if (!instanced) return;
    const mat = instanced.material as THREE.MeshBasicMaterial;
    if (mat.userData.litCloudPatched) return;
    mat.userData.litCloudPatched = true;

    const prevCompile = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      prevCompile.call(mat, shader, renderer);
      Object.assign(shader.uniforms, uniforms);

      shader.vertexShader = `
        varying vec2 vRuv;
        varying float vH;
        varying vec3 vT;
        varying vec3 vB;
        varying vec3 vQ;
        varying vec3 vW;
        ${shader.vertexShader}
      `.replace(
        'vOpacity = cloudOpacity;',
        `vOpacity = cloudOpacity;
        mat4 mi = modelMatrix * instanceMatrix;
        vec4 cW = mi * vec4(0.0, 0.0, 0.0, 1.0);
        vec4 pW = mi * vec4(position, 1.0);
        vH = (pW.y - cW.y) / max(length(instanceMatrix[0].xyz), 1e-3);
        vec3 cr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 tx = normalize((mi * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
        float ang = atan(dot(tx, cu), dot(tx, cr));
        vec2 c = uv - 0.5;
        vRuv = vec2(cos(ang) * c.x - sin(ang) * c.y, sin(ang) * c.x + cos(ang) * c.y) + 0.5;
        vT = cr;
        vB = cu;
        vQ = normalize(cross(cr, cu));
        vW = pW.xyz;
        float pick = floor(fract(sin(dot(cW.xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453) * 4.0);
        vMapUv = vRuv * 0.5 + vec2(mod(pick, 2.0), floor(pick * 0.5)) * 0.5;`,
      );

      shader.fragmentShader = `
        varying vec2 vRuv;
        varying float vH;
        varying vec3 vT;
        varying vec3 vB;
        varying vec3 vQ;
        varying vec3 vW;
        uniform vec3 uLit, uShade, uSun, uLightDir;
        uniform sampler2D uNormalMap;
        ${shader.fragmentShader}
      `.replace(
        'gl_FragColor = vec4(outgoingLight, diffuseColor.a * vOpacity);',
        `vec4 nt = texture2D(uNormalMap, vMapUv);
        vec3 n = nt.xyz * 2.0 - 1.0;
        vec3 N = normalize(vT * n.x + vB * n.y + vQ * n.z);
        float sun = clamp(dot(N, uLightDir) * 0.5 + 0.56, 0.0, 1.0);
        float light = sun * (1.0 - nt.a * 0.22) * mix(0.8, 1.03, smoothstep(-0.42, 0.34, vH));
        vec3 col = mix(uShade, uLit, light);
        col += uLit * max(N.y, 0.0) * 0.06;
        vec3 V = normalize(vW - cameraPosition);
        float toward = pow(max(dot(V, uLightDir), 0.0), 5.0);
        col += uSun * toward * (1.0 - smoothstep(0.05, 0.7, diffuseColor.a)) * 0.85;
        float inside = step(0.0, vRuv.x) * step(vRuv.x, 1.0) * step(0.0, vRuv.y) * step(vRuv.y, 1.0);
        gl_FragColor = vec4(col, diffuseColor.a * vOpacity * inside);`,
      );
    };

    mat.customProgramCacheKey = () => 'lit-cloud-pockets';
    mat.needsUpdate = true;
  }, [uniforms]);

  useFrame(() => {
    uniforms.uLit.value.copy(atmosphere.lit);
    uniforms.uShade.value.copy(atmosphere.shade);
    uniforms.uSun.value.copy(atmosphere.sun);
    uniforms.uLightDir.value
      .copy(CLOUD_LIGHT_BASE)
      .lerp(CLOUD_LIGHT_HIGH, smoothstep(0.55, 0.92, flightState.p))
      .normalize();
  });

  return (
    <Clouds
      ref={cloudsGroupRef}
      material={THREE.MeshBasicMaterial}
      texture="/clouds/atlas.webp"
      limit={totalLimit}
      frustumCulled={false}
    >
      {clusters.map((cfg, idx) => (
        <Cloud key={idx} {...cfg} />
      ))}
    </Clouds>
  );
}
