import { EffectComposer, Bloom, SMAA } from '@react-three/postprocessing';

export default function PostFX() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.96}
        luminanceSmoothing={0.08}
        intensity={0.55}
        radius={0.75}
      />
      <SMAA />
    </EffectComposer>
  );
}
