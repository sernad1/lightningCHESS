"use client";

import { Suspense, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Move, Square } from "chess.js";

import { ChessBoardModel } from "@/components/chess/scene/chessBoardModel";
import { ChessPieceModel } from "@/components/chess/scene/chessPieceModel";
import { getSquareCoords } from "@/lib/utils";
import { PIECE_MODELS } from "@/lib/constants";

import {useGamePieces, useLastMovePieceIds, useMoveVersion} from "@/stores/useGameStore";

import { usePreferredPieceTheme } from "@/stores/usePreferencesStore";
import { EnvironmentConfig } from "@/types/envTextureConfig";
import { EnvironmentSetup } from "./scene/environmentSetup";

interface ChessBoard3DProps {
  viewFromOpposite?: boolean;
  possibleMoves: Move[];
  onSquareClick?: (square: Square) => void;
}

function CameraController({viewFromOpposite}: {viewFromOpposite: boolean}){
  const { camera, invalidate } = useThree();

  useEffect(() => {
    camera.position.set(0, 16, viewFromOpposite ? -6 : 6);
    camera.lookAt(0, 0, 0);
    invalidate();
  }, [viewFromOpposite, camera, invalidate]);

  return null;
}

// Temporary until customization is implemented.
const envTexturePreset = {
  marble: {
    noiseFrequency: 8.0,
    domainWarp: 5.0,
    noiseType: "Perlin",
    patternType: "Marble",
    patternScale: 3.0,
    patternDistortion: 2.5,
    octaves: 4,
    mainColor: { r: 1.0, g: 0.45, b: 0.12 },
    subColor: { r: 0.08, g: 0.2, b: 0.65 },
  },
  alien: {
    noiseFrequency: 20.0,
    domainWarp: 8.0,
    noiseType: "Voronoi",
    patternType: "Noise",
    octaves: 3,
    mainColor: { r: 0.1, g: 0.9, b: 0.75 },
    subColor: { r: 0.4, g: 0.05, b: 0.8 },
  },
  clouds: {
    noiseFrequency: 3.0,
    domainWarp: 2.0,
    noiseType: "Perlin",
    patternType: "Noise",
    octaves: 5,
    mainColor: { r: 0.9, g: 0.85, b: 0.7 },
    subColor: { r: 0.15, g: 0.3, b: 0.65 },
  },
  volcanic: {
    noiseFrequency: 12.0,
    domainWarp: 6.0,
    noiseType: "Voronoi",
    patternType: "Marble",
    patternScale: 5.0,
    patternDistortion: 6.0,
    octaves: 3,
    mainColor: { r: 1.0, g: 0.22, b: 0.02 },
    subColor: { r: 0.04, g: 0.015, b: 0.01 },
  },
  minimal: {
    noiseFrequency: 2.0,
    domainWarp: 0.5,
    noiseType: "Perlin",
    patternType: "Noise",
    octaves: 2,
    mainColor: { r: 0.85, g: 0.85, b: 0.9 },
    subColor: { r: 0.25, g: 0.3, b: 0.4 },
  },
} satisfies Record<string, EnvironmentConfig>;

export default function ChessBoard3D({viewFromOpposite = false, possibleMoves, onSquareClick}: ChessBoard3DProps){
  const pieces = useGamePieces();
  const lastMovePieceIds = useLastMovePieceIds();
  const moveVersion = useMoveVersion();
  const { whitePrimary, blackPrimary } = usePreferredPieceTheme();
  
  return (
    <div className="w-full h-full border border-border rounded-lg flex items-center justify-center bg-slate-950 text-slate-200">
      <Suspense fallback={null}>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            position: viewFromOpposite ? [0, 16, -6] : [0, 16, 6],
            fov: 40,
          }}
          frameloop="demand"
        >
          <CameraController viewFromOpposite={viewFromOpposite}/>
          <EnvironmentSetup config={envTexturePreset.alien} height={512}/>

          <directionalLight
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-left={-6}
            shadow-camera-right={6}
            shadow-camera-top={6}
            shadow-camera-bottom={-6}
            shadow-camera-near={0.25}
            shadow-camera-far={25}
            shadow-bias={-0.0005}
            shadow-normalBias={0.05}
            position={[7, 8, 7]}
            intensity={0.5}
          />

          <ChessBoardModel
            coords={[0, -0.5, 0]}
            possibleMoves={possibleMoves}
            onSquareClick={onSquareClick}
          />

          {pieces.map((piece) => (
            <ChessPieceModel
              key={piece.id}
              modelPath={PIECE_MODELS[piece.type] || ""}
              coords={getSquareCoords(piece.square)}
              pieceColor={piece.color === "w" ? whitePrimary : blackPrimary}
              scale={0.4}
              animate={lastMovePieceIds.includes(piece.id)}
              animationKey={moveVersion}
              onPieceClick={() => onSquareClick?.(piece.square)}
            />
          ))}
        </Canvas>
      </Suspense>
    </div>
  );
}