import { EffectComposer, SSAO } from '@react-three/postprocessing'
import { Effect, EffectAttribute, ToneMappingEffect, ToneMappingMode } from 'postprocessing'
import { useEffect, useMemo } from 'react'
import { Matrix4, Uniform } from 'three'
import { DOOR_Z, LANDING } from './passageMotion'

const scattering = /* glsl */ `
uniform mat4 inverseViewProjection;
uniform float aperture;
uniform float portalZ;
uniform float floorY;
uniform float handoff;

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  // The distant room falls into navy first; nearer screens remain readable longer.
  float spatialDepth = smoothstep(0.982, 0.997, depth);
  float darkness = smoothstep(0.16 - spatialDepth * 0.16, 0.97 - spatialDepth * 0.24, handoff);
  outputColor = vec4(mix(inputColor.rgb, vec3(0.005, 0.008, 0.019), darkness), inputColor.a);
  if (aperture < 0.001) return;

  vec4 nearPoint = inverseViewProjection * vec4(uv * 2.0 - 1.0, -1.0, 1.0);
  vec4 hit = inverseViewProjection * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec3 origin = nearPoint.xyz / nearPoint.w;
  vec3 end = hit.xyz / hit.w;
  vec3 ray = normalize(end - origin);
  float distanceToSurface = length(end - origin);
  float start = max(0.0, distanceToSurface - 24.0);
  float finish = distanceToSurface;
  if (abs(ray.z) < 0.0001) return;
  float front = (portalZ + 1.35 - origin.z) / ray.z;
  float back = (portalZ - 3.0 - origin.z) / ray.z;
  start = max(start, min(front, back));
  finish = min(finish, max(front, back));
  if (finish <= start) return;

  float stride = (finish - start) / 12.0;
  float density = 0.0;
  for (int i = 0; i < 12; ++i) {
    vec3 point = origin + ray * (start + (float(i) + 0.5) * stride);
    float fromDoor = point.z - portalZ;
    float width = 0.72 + max(0.0, fromDoor) * 0.22;
    float litEdge = mix(0.74, -width, aperture);
    float across = smoothstep(litEdge - 0.12, litEdge + 0.10, point.x)
      * (1.0 - smoothstep(width - 0.20, width + 0.18, point.x));
    float height = point.y - floorY;
    float vertical = smoothstep(0.0, 0.25, height)
      * (1.0 - smoothstep(1.65, 2.35, height));
    float reach = smoothstep(-3.0, -1.6, fromDoor)
      * (1.0 - smoothstep(0.12, 1.35, fromDoor));
    density += stride * across * vertical * reach;
  }
  float scatter = 1.0 - exp(-density * aperture * 0.26);
  outputColor.rgb += vec3(0.047, 0.080, 0.20) * scatter * (1.0 - darkness);
}
`

export class PassageVolume extends Effect {
  readonly inverseViewProjection = new Matrix4()
  readonly aperture = new Uniform(0)
  readonly handoff = new Uniform(0)

  constructor() {
    super('PassageVolume', scattering, { attributes: EffectAttribute.DEPTH })
    this.uniforms.set('inverseViewProjection', new Uniform(this.inverseViewProjection))
    this.uniforms.set('aperture', this.aperture)
    this.uniforms.set('handoff', this.handoff)
    this.uniforms.set('portalZ', new Uniform(DOOR_Z))
    this.uniforms.set('floorY', new Uniform(LANDING))
  }
}

export function PassageAtmosphere({ volume, compact }: { volume: PassageVolume; compact: boolean }) {
  const tone = useMemo(() => new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), [])
  useEffect(() => () => tone.dispose(), [tone])

  const atmosphere = <primitive object={volume} dispose={null} />
  const color = <primitive object={tone} dispose={null} />
  return compact
    ? <EffectComposer depthBuffer multisampling={0}>{atmosphere}{color}</EffectComposer>
    : <EffectComposer depthBuffer enableNormalPass resolutionScale={.5} multisampling={2}>
      <SSAO samples={16} rings={4} radius={.065} intensity={1.1} bias={.025} luminanceInfluence={.72} />
      {atmosphere}{color}
    </EffectComposer>
}
