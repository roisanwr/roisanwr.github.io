import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  sampleAtmosphere,
  sampleCurvePoint,
  sampleCurveTangent,
  SUN_DIRECTION,
  WORLD_UP,
} from '../lib/flightCurve';
import { clamp01, flightState, smoothstep } from '../lib/flightState';
import {
  portalGates,
  tunnelProjects,
  type PortalGateSpec,
  type TunnelProject,
} from '../data/flightTimeline';
import { LiveSkyEnvironment, SkyDome } from './SkyDome';
import {
  HeroAircraftMesh,
  PassingFleet,
  ReadySentinel,
  type HeroAircraftId,
} from './AircraftModels';
import { CloudField } from './CloudField';
import { CirclingBirds, SpeedStreaks, VolumetricGodRays } from './AtmosphereFX';
import { PortalGates } from './PortalGates';
import { TunnelProjectCards } from './TunnelProjectCards';
import {
  ConnectingPortalGate,
  ProjectTourScene,
  sampleTourPoint,
  sampleTourTangent,
  TOUR_VIEW_US,
} from './ProjectTourScene';
import { SpaceTimeWarp, WARP_DURATION_MS } from './SpaceTimeWarp';
import type { StoryCardNode, StoryCorridor } from '../data/storyCorridors';
import { flightAudio } from '../utils/sound';

export interface TelemetrySnapshot {
  altitudeFt: number;
  activeGate: PortalGateSpec | null;
  nearestProject: TunnelProject | null;
  progress: number;
}

interface FlightCanvasProps {
  isNight: boolean;
  heroAircraft: HeroAircraftId;
  activeProject: TunnelProject | null;
  hoveredProject: TunnelProject | null;
  activeCorridor: StoryCorridor | null;
  onActivateTourCard: (card: StoryCardNode, stage: number) => void;
  onTourStageSync: (stage: number) => void;
  onHoverProject: (project: TunnelProject | null) => void;
  onSelectProject: (project: TunnelProject) => void;
  onTelemetry: (snapshot: TelemetrySnapshot) => void;
}

function detectQuality(): number {
  if (typeof window === 'undefined') return 1;
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 700;
  const lowCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  return smallScreen || lowCores ? 0.6 : 1;
}

function FlightRig({
  isNight,
  heroAircraft,
  onTelemetry,
  onTourStageSync,
}: {
  isNight: boolean;
  heroAircraft: HeroAircraftId;
  onTelemetry: (snapshot: TelemetrySnapshot) => void;
  onTourStageSync: (stage: number) => void;
}) {
  const { scene, camera, size } = useThree();
  const planeRef = useRef<THREE.Group>(null);
  const portalAnchorRef = useRef<THREE.Group>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);

  const rig = useMemo(
    () => ({
      cur: 0,
      readyAt: 0,
      idleTime: 0,
      lastGateId: '',
      lastTelemetryAt: 0,
      lockBlend: 0,
      approachCur: 0,
      wasTourActive: false,
      lastTourStage: -1,
      v: {
        cam: new THREE.Vector3(),
        tgt: new THREE.Vector3(),
        tan: new THREE.Vector3(),
        tan2: new THREE.Vector3(),
        side: new THREE.Vector3(),
        up: new THREE.Vector3(),
        pl: new THREE.Vector3(),
        fwd: new THREE.Vector3(),
        tmp: new THREE.Vector3(),
        inspectTarget: new THREE.Vector3(),
      },
    }),
    [],
  );

  useEffect(() => {
    scene.fog = new THREE.Fog('#eef0f6', 18, 210);
  }, [scene]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    if (!flightState.paused) {
      rig.idleTime += dt;
    }
    const t = rig.idleTime;
    const now = performance.now();
    const { v } = rig;

    if (flightState.ready && !rig.readyAt) {
      rig.readyAt = now;
    }

    // 3C+ Continuous S-Curve Flight Tour: IDENTICAL chase-plane physics & smooth scroll as main sky!
    if (flightState.tourActive) {
      if (!rig.wasTourActive) {
        rig.wasTourActive = true;
        flightState.tourP = 0.02;
        flightState.tourTargetP = TOUR_VIEW_US[0];
        rig.lastTourStage = 0;
      }

      const prevP = flightState.tourP;
      flightState.tourP += (flightState.tourTargetP - flightState.tourP) * (1 - Math.exp(-5.0 * dt));
      const tCur = flightState.tourP;
      const tourSpeed = Math.abs(tCur - prevP) / Math.max(dt, 0.001);
      flightState.v = tourSpeed * 260;

      const atm = sampleAtmosphere(0.32 + tCur * 0.45);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(atm.fog);
        scene.fog.near = 26;
        scene.fog.far = 250;
      }
      if (hemiRef.current) {
        hemiRef.current.color.copy(atm.hemiSky);
        hemiRef.current.groundColor.copy(atm.hemiGround);
        hemiRef.current.intensity = atm.hemiI;
      }
      if (sunRef.current) {
        sunRef.current.color.copy(atm.sun);
        sunRef.current.intensity = atm.sunI;
      }

      sampleTourPoint(tCur, v.cam);
      sampleTourTangent(tCur, v.tan);
      v.side.crossVectors(v.tan, WORLD_UP).normalize();
      v.up.crossVectors(v.side, v.tan).normalize();

      v.cam
        .addScaledVector(v.side, 1.3 * flightState.mx + 0.28 * Math.sin(0.37 * t))
        .addScaledVector(v.up, -0.7 * flightState.my + 0.2 * Math.sin(0.53 * t));
      camera.position.copy(v.cam);

      const planeU = Math.min(0.99, tCur + 0.065);
      sampleTourPoint(planeU, v.pl);
      sampleTourTangent(planeU, v.fwd);
      sampleTourTangent(Math.min(0.995, planeU + 0.06), v.tan2);
      const turnRate = v.tmp.subVectors(v.tan2, v.fwd).dot(v.side);

      v.pl
        .addScaledVector(v.up, -2.6 + 0.2 * Math.sin(1.3 * t))
        .addScaledVector(v.side, 0.45 * Math.sin(0.7 * t));

      // Smoothly track scroll-driven portal approach inside a tour corridor (for Nested Portals)
      const targetApp = flightState.portalArmed ? flightState.portalApproach : 0;
      rig.approachCur += (targetApp - rig.approachCur) * (1 - Math.exp(-9.0 * dt));

      const plane = planeRef.current;
      if (plane) {
        plane.visible = true;
        const bank =
          Math.max(-0.42, Math.min(0.42, -4.5 * turnRate)) * (1 - rig.approachCur * 0.7) +
          0.025 * Math.sin(0.6 * t);
        v.pl.addScaledVector(v.fwd, rig.approachCur * 7.5);
        v.pl.addScaledVector(v.up, rig.approachCur * 1.4);
        plane.position.copy(v.pl);
        plane.lookAt(v.tmp.copy(v.pl).add(v.fwd));
        plane.rotateZ(bank);
        plane.rotateX(0.05 - rig.approachCur * 0.04);
      }

      sampleTourPoint(Math.min(0.995, tCur + 0.13), v.tgt).lerp(v.pl, 0.22);
      camera.lookAt(v.tgt);
      const warpT = flightState.warpStart ? (now - flightState.warpStart) / WARP_DURATION_MS : 1;
      const warpRoll = warpT >= 0 && warpT < 1 ? Math.sin(warpT * Math.PI * 2) * 0.18 : 0;
      camera.rotateZ(Math.max(-0.11, Math.min(0.11, 1.35 * turnRate)) + warpRoll);

      // Armed Nested Portal hovers ahead and approaches as the user scrolls forward
      const portalGrp = portalAnchorRef.current;
      if (portalGrp) {
        if (flightState.portalArmed && flightState.diveShowPortal) {
          portalGrp.visible = true;
          const openEase = clamp01((now - flightState.portalArmedAt) / 380);
          const openScale = 1 - Math.pow(1 - openEase, 3);
          const distAhead = 30 * (1 - rig.approachCur) - 2.5 * rig.approachCur;
          portalGrp.position.copy(v.cam).addScaledVector(v.tan, distAhead);
          portalGrp.lookAt(v.cam);
          portalGrp.scale.setScalar(0.12 + openScale * (0.88 + rig.approachCur * 0.22));
        } else {
          portalGrp.visible = false;
        }
      }

      if (camera instanceof THREE.PerspectiveCamera) {
        const warpFov = warpT >= 0 && warpT < 1 ? Math.sin(warpT * Math.PI) * 54 : 0;
        const approachFov = rig.approachCur * 16;
        const targetFov =
          (size.width < size.height ? 72 : 52) +
          warpFov +
          approachFov +
          Math.min(0.12 * Math.abs(flightState.v), 8);
        if (Math.abs(camera.fov - targetFov) > 0.01) {
          camera.fov += (targetFov - camera.fov) * 0.16;
          camera.updateProjectionMatrix();
        }
      }

      // Sync nearest chapter pill cleanly as user scrolls continuously
      let bestStage = 0;
      let bestDist = Infinity;
      for (let i = 0; i < TOUR_VIEW_US.length; i++) {
        const dist = Math.abs(tCur - TOUR_VIEW_US[i]);
        if (dist < bestDist) {
          bestDist = dist;
          bestStage = i;
        }
      }
      if (bestStage !== rig.lastTourStage) {
        rig.lastTourStage = bestStage;
        flightState.tourStage = bestStage;
        onTourStageSync(bestStage);
      }
      return;
    }

    if (rig.wasTourActive) {
      rig.wasTourActive = false;
      // Snap main curve progress cleanly to the post-project exit point during the mist dissolve
      rig.cur = flightState.p;
    }

    // Smoothly approach either scroll target or inspected card's optimal vantage point
    const desiredP =
      flightState.inspectU !== null ? Math.max(0.02, flightState.inspectU - 0.024) : flightState.p;
    rig.cur += (desiredP - rig.cur) * (1 - Math.exp(-5.0 * dt));
    const cur = rig.cur;

    const introDrift = rig.readyAt ? smoothstep(0, 1, (now - rig.readyAt) / 2400) : 0;
    const d = 0.008 + 0.014 * introDrift + 0.978 * cur;

    const atm = sampleAtmosphere(d);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(atm.fog);
      scene.fog.near = atm.near;
      scene.fog.far = atm.far;
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(atm.hemiSky);
      hemiRef.current.groundColor.copy(atm.hemiGround);
      hemiRef.current.intensity = atm.hemiI;
    }
    if (sunRef.current) {
      sunRef.current.color.copy(atm.sun);
      sunRef.current.intensity = atm.sunI;
    }

    // Chase-plane camera position + idle float + mouse parallax
    sampleCurvePoint(d, v.cam);
    sampleCurveTangent(d, v.tan);
    v.side.crossVectors(v.tan, WORLD_UP).normalize();
    v.up.crossVectors(v.side, v.tan).normalize();

    const isInspecting = flightState.inspectU !== null;
    rig.lockBlend += ((isInspecting ? 1 : 0) - rig.lockBlend) * (1 - Math.exp(-5.5 * dt));

    v.cam
      .addScaledVector(v.side, 1.3 * flightState.mx * (1 - rig.lockBlend) + 0.3 * Math.sin(0.37 * t))
      .addScaledVector(v.up, -0.7 * flightState.my * (1 - rig.lockBlend) + 0.22 * Math.sin(0.53 * t));
    camera.position.copy(v.cam);

    // Hero aircraft curve position + idle breathing + golden sky end staging
    const planeU = d + 0.024;
    const endBlend = smoothstep(0.92, 1, cur);
    sampleCurvePoint(planeU, v.pl);
    sampleCurveTangent(planeU, v.fwd);
    sampleCurveTangent(planeU + 0.05, v.tan2);

    const turnRate = v.tmp.subVectors(v.tan2, v.fwd).dot(v.side);
    const aspect = size.width / Math.max(size.height, 1);

    // At Intro (cur < 0.05), place the hero jet cleanly on the right side so editorial intro text stays unobstructed
    const introStage = 1 - smoothstep(0.005, 0.075, cur);
    const inspectShift = rig.lockBlend * -flightState.inspectSide * 4.2;

    v.pl
      .addScaledVector(v.fwd, 32 * endBlend)
      .addScaledVector(
        v.up,
        -2.7 +
          1.4 * introStage +
          0.2 * Math.sin(1.3 * t) +
          endBlend * (aspect < 1 ? 12 : 8.8),
      )
      .addScaledVector(
        v.side,
        0.48 * Math.sin(0.7 * t) +
          introStage * (aspect < 1 ? 2.4 : 4.8) +
          inspectShift +
          15 * endBlend * Math.min(1, aspect / 1.6),
      );

    // Cubic ease-out fly-in on initial load
    const flyIn = Math.pow(
      1 - (rig.readyAt ? clamp01((now - rig.readyAt - 220) / 2800) : 0),
      3,
    );
    v.pl
      .addScaledVector(v.fwd, -30 * flyIn)
      .addScaledVector(v.side, -6 * flyIn)
      .addScaledVector(v.up, 3.0 * flyIn);

    // Smoothly track scroll-driven portal approach in Main Sky
    const targetApp = flightState.portalArmed ? flightState.portalApproach : 0;
    rig.approachCur += (targetApp - rig.approachCur) * (1 - Math.exp(-9.0 * dt));

    const plane = planeRef.current;
    if (plane) {
      const bank =
        Math.max(-0.45, Math.min(0.45, -5 * turnRate)) * (1 - rig.approachCur * 0.7) +
        0.025 * Math.sin(0.6 * t) +
        0.45 * flyIn;
      let pitch = 0;

      if (flightState.launch) {
        const launchT = (now - flightState.launch) / 3600;
        const r = smoothstep(0, 1, launchT);
        v.tmp.copy(SUN_DIRECTION).setY(0.14).normalize();
        v.pl.addScaledVector(v.tmp, r * r * 680).addScaledVector(WORLD_UP, 38 * r);
        pitch = -0.3 * smoothstep(0, 0.35, launchT);
        plane.visible = launchT < 1.05;
      } else {
        plane.visible = true;
      }

      // As user scrolls toward the armed portal, glider flies straight into its glowing center
      if (rig.approachCur > 0.001) {
        v.pl.addScaledVector(v.fwd, rig.approachCur * 9.5);
        v.pl.addScaledVector(v.up, rig.approachCur * 1.8);
      }

      plane.position.copy(v.pl);
      plane.lookAt(v.tmp.copy(v.pl).add(v.fwd));
      plane.rotateZ(bank);
      plane.rotateX(pitch + 0.05 - rig.approachCur * 0.04);
    }

    // Camera look-ahead (banks smoothly toward inspected 3D card when locked on)
    sampleCurvePoint(d + 0.058, v.tgt).lerp(v.pl, 0.22 * (1 - endBlend) * (1 - rig.lockBlend));
    if (flightState.inspectU !== null) {
      sampleCurvePoint(flightState.inspectU, v.inspectTarget);
      v.inspectTarget.addScaledVector(v.side, flightState.inspectSide * 8.5);
      v.tgt.lerp(v.inspectTarget, rig.lockBlend * 0.78);
    }
    camera.lookAt(v.tgt);
    const warpT = flightState.warpStart ? (now - flightState.warpStart) / WARP_DURATION_MS : 1;
    const warpRoll = warpT >= 0 && warpT < 1 ? Math.sin(warpT * Math.PI * 2) * 0.18 : 0;
    camera.rotateZ(Math.max(-0.12, Math.min(0.12, 1.45 * turnRate * (1 - rig.lockBlend))) + warpRoll);

    // Armed 3D Sling-Ring Portal hovers ahead and rushes toward the glider as the user scrolls forward
    const portalGrp = portalAnchorRef.current;
    if (portalGrp) {
      if (flightState.portalArmed && flightState.diveShowPortal) {
        portalGrp.visible = true;
        const openEase = clamp01((now - flightState.portalArmedAt) / 380);
        const openScale = 1 - Math.pow(1 - openEase, 3);
        const distAhead = 30 * (1 - rig.approachCur) - 2.5 * rig.approachCur;
        portalGrp.position.copy(v.cam).addScaledVector(v.tan, distAhead);
        portalGrp.lookAt(v.cam);
        portalGrp.scale.setScalar(0.12 + openScale * (0.88 + rig.approachCur * 0.22));
      } else {
        portalGrp.visible = false;
      }
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const warpFov = warpT >= 0 && warpT < 1 ? Math.sin(warpT * Math.PI) * 54 : 0;
      const approachFov = rig.approachCur * 16;
      const targetFov =
        (size.width < size.height ? 72 : 52) +
        warpFov +
        approachFov +
        Math.min(0.12 * Math.abs(flightState.v), 8) * (1 - rig.lockBlend);
      if (Math.abs(camera.fov - targetFov) > 0.01) {
        camera.fov += (targetFov - camera.fov) * 0.16;
        camera.updateProjectionMatrix();
      }
    }

    // Throttled telemetry reporting (~8Hz) for HUD Altitude, Portal Gate sound, and Active Waypoint
    if (now - rig.lastTelemetryAt > 125) {
      rig.lastTelemetryAt = now;
      const altitudeFt = Math.round(3200 + clamp01(cur) * 31800);

      let activeGate: PortalGateSpec | null = null;
      for (const gate of portalGates) {
        if (cur >= gate.u - 0.03) activeGate = gate;
      }
      if (activeGate && activeGate.id !== rig.lastGateId && cur > 0.05) {
        rig.lastGateId = activeGate.id;
        flightAudio.playGatePass();
      }

      let nearestProject: TunnelProject | null = null;
      let bestDist = Infinity;
      for (const proj of tunnelProjects) {
        const dist = Math.abs(cur - (proj.u - 0.025));
        if (dist < 0.055 && dist < bestDist) {
          bestDist = dist;
          nearestProject = proj;
        }
      }

      onTelemetry({
        altitudeFt,
        activeGate,
        nearestProject,
        progress: clamp01(cur),
      });
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} args={['#ffffff', '#d5dae8', 1.2]} />
      <directionalLight
        ref={sunRef}
        position={SUN_DIRECTION.clone().multiplyScalar(100)}
        intensity={1.35}
      />
      <group ref={planeRef}>
        <Suspense fallback={null}>
          <HeroAircraftMesh aircraftId={heroAircraft} />
        </Suspense>
      </group>
      <group ref={portalAnchorRef} visible={false}>
        <ConnectingPortalGate
          position={[0, 0, 0]}
          accent={flightState.diveAccent}
          scale={0.75}
          isNight={isNight}
          dynamicDiveAccent
        />
      </group>
    </>
  );
}

function LazyPostFX() {
  const [PostComp, setPostComp] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const poll = () => {
      if (!flightState.ready) {
        timer = window.setTimeout(poll, 150);
        return;
      }
      void import('./PostFX').then((mod) => {
        if (!cancelled) setPostComp(() => mod.default);
      });
    };
    poll();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return PostComp ? <PostComp /> : null;
}

export function FlightCanvas({
  isNight,
  heroAircraft,
  activeProject,
  hoveredProject,
  activeCorridor,
  onActivateTourCard,
  onTourStageSync,
  onHoverProject,
  onSelectProject,
  onTelemetry,
}: FlightCanvasProps) {
  const quality = useMemo(detectQuality, []);
  const inTour = Boolean(activeCorridor);

  return (
    <div className="flight-canvas-stage" aria-hidden="true">
      <Canvas
        flat
        dpr={quality < 1 ? [1, 1.4] : [1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        camera={{ fov: 52, near: 0.5, far: 4000, position: [0, 0, 42] }}
      >
        <SkyDome />
        <FlightRig
          isNight={isNight}
          heroAircraft={heroAircraft}
          onTelemetry={onTelemetry}
          onTourStageSync={onTourStageSync}
        />
        <SpaceTimeWarp />
        <SpeedStreaks />
        <VolumetricGodRays />
        <CirclingBirds />
        <LiveSkyEnvironment />
        <group visible={!inTour}>
          <PortalGates isNight={isNight} />
          <TunnelProjectCards
            isNight={isNight}
            activeProjectId={activeProject?.id ?? null}
            hoveredProjectId={hoveredProject?.id ?? null}
            onHover={onHoverProject}
            onSelect={onSelectProject}
          />
        </group>
        {activeCorridor && (
          <ProjectTourScene
            key={`${activeCorridor.id}-${isNight ? 'n' : 'd'}`}
            isNight={isNight}
            corridor={activeCorridor}
            onActivateCard={onActivateTourCard}
          />
        )}
        <Suspense fallback={null}>
          <CloudField quality={quality} />
          <ReadySentinel />
        </Suspense>
        <PassingFleet />
        {quality === 1 && <LazyPostFX />}
      </Canvas>
    </div>
  );
}
