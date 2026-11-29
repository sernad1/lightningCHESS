import { EnvironmentConfig } from "@/types/envTextureConfig";
import * as THREE from "three"
import { useThree } from "@react-three/fiber";
import { useMemo } from "react";

const vertexShader = `
    out vec2 vUV;

    void main(){
        vUV = uv;
        gl_Position = vec4(position, 1.0);
    }
`;
const fragmentShader = `
    const int SEED = 2027;
    const float ONE_OVER_SQRT_TWO = 1.0 / sqrt(2.0);
    const float PI = 3.1415926535;
    in vec2 vUV;
    out vec4 FragColor;

    uniform vec3 uMainColor;
    uniform vec3 uSubColor;

    uniform float uNoiseFrequency;
    uniform float uDomainWarp;

    uniform float uPatternScale;
    uniform float uPatternDistortion;

    uniform int uNoiseType;
    uniform int uPatternType;
    uniform int uOctaves;

    vec3 uvToDirection(vec2 uv){
        float longitude = uv.x * 2.0 * PI;
        float latitude = uv.y * PI;

        return vec3(
            sin(latitude) * cos(longitude),
            cos(latitude),
            sin(latitude) * sin(longitude)
        );
    }

    uint hashU32(uint x) {
        x ^= x >> 16u;
        x *= 0x7feb352du;
        x ^= x >> 15u;
        x *= 0x846ca68bu;
        x ^= x >> 16u;

        return x;
    }

    uint hash3D(ivec3 p) {
        uint h = uint(p.x) * 0x8da6b343u;
        h ^= uint(p.y) * 0xd8163841u;
        h ^= uint(p.z) * 0xcb1ab31fu;
        h ^= uint(SEED);

        return hashU32(h);
    }

    float hash31(ivec3 p) {
        return float(hash3D(p) >> 8u) * (1.0 / 16777216.0);
    }

    vec3 hash33(ivec3 p) {
        return vec3(
            float(hash3D(p + ivec3(0, 0, 0)) >> 8u),
            float(hash3D(p + ivec3(127, 311, 74)) >> 8u),
            float(hash3D(p + ivec3(269, 183, 419)) >> 8u)
        ) * (1.0 / 16777216.0);
    }

    vec3 gradient3D(ivec3 p) {
        float u = hash31(p);
        float v = hash31(p + ivec3(127, 311, 74));

        float theta = 2.0 * PI * u;
        float z = 2.0 * v - 1.0;
        float radius = sqrt(1.0 - z * z);

        return vec3(
            radius * cos(theta),
            radius * sin(theta),
            z
        );
    }

    float perlinNoise(vec3 p) {
        ivec3 i = ivec3(floor(p));
        vec3 f = fract(p);

        vec3 gradA = gradient3D(i);
        vec3 gradB = gradient3D(i + ivec3(1, 0, 0));
        vec3 gradC = gradient3D(i + ivec3(0, 1, 0));
        vec3 gradD = gradient3D(i + ivec3(1, 1, 0));

        vec3 gradE = gradient3D(i + ivec3(0, 0, 1));
        vec3 gradF = gradient3D(i + ivec3(1, 0, 1));
        vec3 gradG = gradient3D(i + ivec3(0, 1, 1));
        vec3 gradH = gradient3D(i + ivec3(1, 1, 1));

        float dotA = dot(gradA, f);
        float dotB = dot(gradB, f - vec3(1, 0, 0));
        float dotC = dot(gradC, f - vec3(0, 1, 0));
        float dotD = dot(gradD, f - vec3(1, 1, 0));

        float dotE = dot(gradE, f - vec3(0, 0, 1));
        float dotF = dot(gradF, f - vec3(1, 0, 1));
        float dotG = dot(gradG, f - vec3(0, 1, 1));
        float dotH = dot(gradH, f - vec3(1, 1, 1));

        vec3 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

        float x00 = mix(dotA, dotB, w.x);
        float x10 = mix(dotC, dotD, w.x);
        float x01 = mix(dotE, dotF, w.x);
        float x11 = mix(dotG, dotH, w.x);

        float y0 = mix(x00, x10, w.y);
        float y1 = mix(x01, x11, w.y);

        return mix(y0, y1, w.z);
    }

    float valueNoise(vec3 p){
        ivec3 i = ivec3(floor(p));
        vec3 f = fract(p);

        float A = hash31(i) * 2.0 - 1.0;
        float B = hash31(i + ivec3(1, 0, 0)) * 2.0 - 1.0;
        float C = hash31(i + ivec3(0, 1, 0)) * 2.0 - 1.0;
        float D = hash31(i + ivec3(1, 1, 0)) * 2.0 - 1.0;
        float E = hash31(i + ivec3(0, 0, 1)) * 2.0 - 1.0;
        float F = hash31(i + ivec3(1, 0, 1)) * 2.0 - 1.0;
        float G = hash31(i + ivec3(0, 1, 1)) * 2.0 - 1.0;
        float H = hash31(i + ivec3(1, 1, 1)) * 2.0 - 1.0;

        vec3 w = f * f * (f * -2.0 + 3.0);

        float u00 = mix(A, B, w.x);
        float u01 = mix(C, D, w.x);
        float u10 = mix(E, F, w.x);
        float u11 = mix(G, H, w.x);

        float y0 = mix(u00, u01, w.y);
        float y1 = mix(u10, u11, w.y);

        return mix(y0, y1, w.z);
    }

    float voronoiNoise(vec3 p){
        ivec3 i = ivec3(floor(p));
        vec3 f = fract(p);

        float minDist = 10.0;

        for(int x = -1; x <= 1; x++){
            for(int y = -1; y <= 1; y++){
                for(int z = -1; z <= 1; z++){
                    ivec3 neighbor = ivec3(x, y, z);
                    vec3 point = hash33(i + neighbor);
                    vec3 diff = vec3(neighbor) + point - f;
                    float dist = length(diff);

                    minDist = min(minDist, dist);
                }
            }
        }
        return minDist * ONE_OVER_SQRT_TWO;
    }

    float valueFBM(vec3 p, float persistence, float lacunarity, int octaves){
        float total = 0.0;
        float amplitude = 1.0;
        float amplitudeTotal = 0.0;
        for(int i = 0; i < octaves; i++){
            total += valueNoise(p) * amplitude;
            amplitudeTotal += amplitude;

            p *= lacunarity;
            amplitude *= persistence;
        }
        return total / amplitudeTotal;
    }

    float perlinFBM(vec3 p, float persistence, float lacunarity, int octaves){
        float total = 0.0;
        float amplitude = 1.0;
        float amplitudeTotal = 0.0;
        for(int i = 0; i < octaves; i++){
            total += perlinNoise(p) * amplitude;
            amplitudeTotal += amplitude;

            p *= lacunarity;
            amplitude *= persistence;
        }
        return total / amplitudeTotal;
    }

    float voronoiFBM(vec3 p, float persistence, float lacunarity, int octaves){
        float total = 0.0;
        float amplitude = 1.0;
        float amplitudeTotal = 0.0;
        for(int i = 0; i < octaves; i++){
            total += voronoiNoise(p) * amplitude;
            amplitudeTotal += amplitude;

            p *= lacunarity;
            amplitude *= persistence;
        }
        return total / amplitudeTotal;
    }

    float getNoise(vec3 p) {
        if(uNoiseType == 0) return perlinFBM(p, 0.5, 2.0, uOctaves) * 0.5 + 0.5;
        if(uNoiseType == 1) return valueFBM(p, 0.5, 2.0, uOctaves) * 0.5 + 0.5;
        if(uNoiseType == 2) return voronoiFBM(p, 0.5, 2.0, uOctaves);
        return 0.5;
    }

    float getPattern(vec3 p) {
        float noise = getNoise(p);

        if(uPatternType == 0) return noise;
        if(uPatternType == 1){
            float marble = sin(
                p.x * uPatternScale +
                noise * uPatternDistortion
            );
            return marble * 0.5 + 0.5;
        }
        return noise;
    }

    vec3 domainWarp(vec3 p, float strength){
        float x = perlinFBM(p + vec3(123.4, 56.7, 89.0), 0.5, 2.0, 3);
        float y = perlinFBM(p + vec3(567.8, 90.1, 23.4), 0.5, 2.0, 3);
        float z = perlinFBM(p + vec3(901.2, 34.5, 67.8), 0.5, 2.0, 3);

        return vec3(x, y, z) * strength;
    }

    void main(){
        vec3 sphereDirection = uvToDirection(vUV);

        vec3 warped = sphereDirection * uNoiseFrequency + domainWarp(sphereDirection, uDomainWarp);
        float pattern = getPattern(warped);
        
        vec3 color = smoothstep(uSubColor, uMainColor, vec3(pattern));
        FragColor = vec4(color, 1.0);
    }
`;

export function useEnvironmentTexture(
    config: EnvironmentConfig,
    height: number
) {
    const { gl } = useThree();

    const noiseTypes = {
        Perlin: 0,
        Value: 1,
        Voronoi: 2,
    } as const;

    const patternTypes = {
        Noise: 0,
        Marble: 1,
    } as const;

    return useMemo(() => {
        const renderTarget = new THREE.WebGLRenderTarget(
            height * 2,
            height,
            {
                minFilter: THREE.LinearFilter,
                magFilter: THREE.LinearFilter,
                format: THREE.RGBAFormat,
            }
        );

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, -1, 1, 0.1, 10);
        camera.position.z = 1;

        const material = new THREE.ShaderMaterial({
            glslVersion: THREE.GLSL3,
            vertexShader,
            fragmentShader,
            uniforms: {
                uMainColor: { value: config.mainColor },
                uSubColor: { value: config.subColor },

                uNoiseFrequency: { value: config.noiseFrequency },
                uDomainWarp: { value: config.domainWarp },
                uNoiseType: { value: noiseTypes[config.noiseType] },
                uPatternType: { value: patternTypes[config.patternType] },
                uPatternScale: { value: config.patternScale ?? 1.0 },
                uPatternDistortion: { value: config.patternDistortion ?? 1.0 },
                uOctaves: { value: config.octaves ?? 1 },
            },
        });

        const geometry = new THREE.PlaneGeometry(2, 2);
        const quad = new THREE.Mesh(geometry, material);

        scene.add(quad);

        gl.setRenderTarget(renderTarget);
        gl.render(scene, camera);
        gl.setRenderTarget(null);

        geometry.dispose();
        material.dispose();

        return renderTarget.texture;

    }, [gl, height]);
}