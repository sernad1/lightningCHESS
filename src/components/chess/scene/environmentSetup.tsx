import { useEnvironmentTexture } from "@/hooks/useEnvironmentTexture";
import { EnvironmentConfig } from "@/types/envTextureConfig";
import { SceneEnvironment } from "./sceneEnvironment";

// Check src/types/envTextureCongig.ts 
export function EnvironmentSetup({config, height}: {
    config: EnvironmentConfig;
    height: number;
}){
    const texture = useEnvironmentTexture(config, height);
    return <SceneEnvironment texture={texture} />;
}