import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { atmosphere, SUN_DIRECTION } from '../lib/flightCurve';
import { flightState, mulberry32 } from '../lib/flightState';

export function SkyDome() {
  const meshRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  const starField = useMemo(() => {
    const rand = mulberry32(2026);
    const count = 850;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      // Concentrate stars cleanly in upper dome above horizon
      const phi = Math.acos(0.06 + rand() * 0.94);
      const r = 1550;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = 0.78 + rand() * 0.22;
      colors[i * 3] = tint * (0.9 + rand() * 0.1);
      colors[i * 3 + 1] = tint * (0.94 + rand() * 0.06);
      colors[i * 3 + 2] = 1.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 2.3,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    return { geo, mat };
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTop: { value: new THREE.Color() },
          uMid: { value: new THREE.Color() },
          uHorizon: { value: new THREE.Color() },
          uBelow: { value: new THREE.Color() },
          uSun: { value: new THREE.Color() },
          uSunDir: { value: SUN_DIRECTION },
          uGlow: { value: 0 },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position.z = gl_Position.w;
          }
        `,
        fragmentShader: `
          uniform vec3 uTop, uMid, uHorizon, uBelow, uSun, uSunDir;
          uniform float uGlow;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
            col = mix(col, uTop, smoothstep(0.18, 0.85, h));
            col = mix(col, uBelow, smoothstep(0.0, -0.2, h));
            float s = max(dot(d, uSunDir), 0.0);
            col += uSun * uGlow * (
              pow(s, 4.0) * 0.22 +
              pow(s, 24.0) * 0.35 +
              pow(s, 300.0) * 0.8 +
              smoothstep(0.99985, 0.99993, s) * 1.5
            );
            col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      material.dispose();
      starField.geo.dispose();
      starField.mat.dispose();
    };
  }, [material, starField]);

  useFrame(({ camera }, delta) => {
    meshRef.current?.position.copy(camera.position);
    if (starsRef.current) {
      starsRef.current.position.copy(camera.position);
      const targetStarOpacity = flightState.isNight ? 0.88 : 0;
      starField.mat.opacity += (targetStarOpacity - starField.mat.opacity) * Math.min(1, delta * 4);
      starsRef.current.visible = starField.mat.opacity > 0.01;
    }
    const u = material.uniforms;
    u.uTop.value.copy(atmosphere.top);
    u.uMid.value.copy(atmosphere.mid);
    u.uHorizon.value.copy(atmosphere.horizon);
    u.uBelow.value.copy(atmosphere.below);
    u.uSun.value.copy(atmosphere.sun);
    u.uGlow.value = atmosphere.glow;
  });

  return (
    <>
      <mesh ref={meshRef} material={material} frustumCulled={false} renderOrder={-2}>
        <sphereGeometry args={[1800, 48, 24]} />
      </mesh>
      <points
        ref={starsRef}
        geometry={starField.geo}
        material={starField.mat}
        frustumCulled={false}
        renderOrder={-1}
      />
    </>
  );
}

export function LiveSkyEnvironment() {
  const { gl, scene } = useThree();

  const envRig = useMemo(() => {
    const envScene = new THREE.Scene();
    const envMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color() },
        uMid: { value: new THREE.Color() },
        uHorizon: { value: new THREE.Color() },
        uBelow: { value: new THREE.Color() },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop, uMid, uHorizon, uBelow;
        varying vec3 vDir;
        void main() {
          float h = normalize(vDir).y;
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
          col = mix(col, uTop, smoothstep(0.18, 0.85, h));
          col = mix(col, uBelow * 1.1, smoothstep(0.0, -0.2, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), envMat);
    envScene.add(sphere);
    return {
      envScene,
      envMat,
      sphereGeo: sphere.geometry,
      pmrem: new THREE.PMREMGenerator(gl),
      lastP: -1,
      lastNight: false,
      target: null as THREE.WebGLRenderTarget | null,
    };
  }, [gl]);

  useEffect(() => {
    return () => {
      envRig.target?.dispose();
      envRig.pmrem.dispose();
      envRig.envMat.dispose();
      envRig.sphereGeo.dispose();
    };
  }, [envRig]);

  useFrame(() => {
    const nightChanged = flightState.isNight !== envRig.lastNight;
    if (!nightChanged && Math.abs(flightState.p - envRig.lastP) < 0.04) return;
    envRig.lastP = flightState.p;
    envRig.lastNight = flightState.isNight;
    const u = envRig.envMat.uniforms;
    u.uTop.value.copy(atmosphere.top);
    u.uMid.value.copy(atmosphere.mid);
    u.uHorizon.value.copy(atmosphere.horizon);
    u.uBelow.value.copy(atmosphere.below);
    const nextTarget = envRig.pmrem.fromScene(envRig.envScene, 0, 1, 200);
    envRig.target?.dispose();
    envRig.target = nextTarget;
    scene.environment = nextTarget.texture;
  });

  return null;
}
