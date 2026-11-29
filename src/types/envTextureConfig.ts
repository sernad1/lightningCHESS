export type EnvironmentConfig = {
    noiseFrequency: number, // How noisy it is
    domainWarp: number, // Strength of distortion
    noiseType: "Value" | "Perlin" | "Voronoi",
    patternType: "Noise" | "Marble",
    patternScale?: number, // Scale of patterns; default: 1.0
    patternDistortion?: number, // Strength of pattern distortion; default: 1.0

    mainColor: {r: number, g: number, b: number} // RGB values assumed to be in range [0.0, 1.0]
    subColor: {r: number, g: number, b: number} // RGB values assumed to be in range [0.0, 1.0]

    octaves?: number // How many patterns to layer; default: 1
};