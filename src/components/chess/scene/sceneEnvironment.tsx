import { useEffect } from 'react';
import { useLoader, useThree } from '@react-three/fiber';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import * as THREE from 'three';

useLoader.preload(EXRLoader, "/assets/textures/env_map.exr");

export function SceneEnvironment({texture}: {texture: THREE.Texture}){
    const { scene, invalidate } = useThree();

    useEffect(() => {
        texture.mapping = THREE.EquirectangularReflectionMapping;    

        scene.environment = texture;
        scene.background = texture;

        invalidate();

        return () => {
            if(scene.environment === texture) scene.environment = null;
            if(scene.background === texture) scene.background = null;
        };
    }, [scene, texture, invalidate]);

    return null;
}
