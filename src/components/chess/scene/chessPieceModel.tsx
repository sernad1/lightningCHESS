import React, { useEffect, useMemo } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { usePieceAnimation } from "@/hooks/usePieceAnimation";

interface ChessPieceModelProps {
  coords: [number, number, number];
  modelPath: string;
  scale?: number;
  pieceColor: string;
  animate?: boolean;
  animationKey: number;
  onPieceClick?: () => void;
}

interface LoadedPieceModelProps {
  groupRef: React.RefObject<THREE.Group | null>;
  modelPath: string;
  scale: number;
  modelColor: string;
  onPieceClick?: () => void;
}

function LoadedPieceModel({groupRef, modelPath, scale, modelColor, onPieceClick,}: LoadedPieceModelProps) {
  const gltf = useLoader(GLTFLoader, modelPath);
  const { invalidate } = useThree();

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);

    clone.traverse((child) => {
      if((child as THREE.Mesh).isMesh){
        const mesh = child as THREE.Mesh;

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        mesh.material = new THREE.MeshStandardMaterial({
          color: modelColor,
          roughness: 0.25,
          metalness: 0.1
        });
      }
    });

    return clone;
  }, [gltf.scene, modelColor]);

  useEffect(() => {
    invalidate();
  }, [clonedScene, invalidate]);

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onPieceClick?.();
      }}>
      <primitive object={clonedScene} scale={[scale, scale, scale]}/>
    </group>
  );
}

export function ChessPieceModel({coords, modelPath, scale = 1, pieceColor, onPieceClick, animate = false, animationKey,}: ChessPieceModelProps) {
  const groupRef = usePieceAnimation({target: coords, duration: 400, enabled: animate, animationKey});

  return (
    <LoadedPieceModel
      groupRef={groupRef}
      modelPath={modelPath}
      scale={scale}
      modelColor={pieceColor}
      onPieceClick={onPieceClick}
    />
  );
}