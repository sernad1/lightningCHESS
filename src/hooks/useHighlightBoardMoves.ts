import { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Move } from 'chess.js';
import { getSquareCoords } from '@/lib/utils';
import { usePreferredBoardTheme } from '@/stores/usePreferencesStore';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  #define MAX_MOVES 28

  varying vec2 vUv;
  uniform vec2 uCurrentSelected;
  uniform vec2 uAvailableMoves[MAX_MOVES];
  uniform vec2 uCaptureMoves[MAX_MOVES];
  uniform int uCaptureMoveCount;
  uniform int uMoveCount;
  uniform vec3 uSelectedLight;
  uniform vec3 uSelectedDark;

  uniform vec3 uAvailableLight;
  uniform vec3 uAvailableDark;

  void main() {
    vec2 grid = floor(vUv * 8.0);
    vec2 cell = vec2(
      grid.x - 3.5,
      grid.y * -1.0 + 3.5
    );

    vec2 localUV = fract(vUv * 8.0);

    bool isLightSquare = mod(grid.x + grid.y, 2.0) < 1.0;

    vec3 selectedColor = isLightSquare
      ? uSelectedLight
      : uSelectedDark;

    vec3 availableColor = isLightSquare
      ? uAvailableLight
      : uAvailableDark;

    bool isSelected = all(equal(cell, uCurrentSelected));
    bool isAvailableMove = false;
    bool isCaptureMove = false;

    for(int i = 0; i < MAX_MOVES; i++){
      if(i >= uMoveCount) break;

      if(all(equal(cell, uAvailableMoves[i]))){
        isAvailableMove = true;
        break;
      }
    }

    for (int i = 0; i < MAX_MOVES; i++) {
      if (i >= uCaptureMoveCount) break;

      if (all(equal(cell, uCaptureMoves[i]))) {
        isCaptureMove = true;
        break;
      }
    }

    if(isSelected){
      gl_FragColor = vec4(selectedColor, 0.65);
      return;
    }

    if(isCaptureMove){
      float dist = distance(localUV, vec2(0.5));

      if(dist > 0.4 && dist < 0.5){
        gl_FragColor = vec4(availableColor, 0.8);
        return;
      }
    }

    if(isAvailableMove){
      float dist = distance(localUV, vec2(0.5));

      if(dist < 0.2){
        gl_FragColor = vec4(availableColor, 0.8);
        return;
      }
    }

    gl_FragColor = vec4(0.0f);
  }
`;

function getHighlightColor(color: THREE.Color, amount = 0.5) {
  const luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
  const target = luminance > 0.5 ? new THREE.Color('#000000') : new THREE.Color('#FFFFFF');
  return color.clone().lerp(target, amount);
}

export function useHighlightBoardMoves(size = 1024, availableMoves: Move[]){
  const { gl } = useThree();
  const theme = usePreferredBoardTheme();

  return useMemo(() => {
    const renderTarget = new THREE.WebGLRenderTarget(size, size, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });

    if(availableMoves.length === 0)
      return renderTarget.texture;
    
    const currentSelected = getSquareCoords(availableMoves[0].from);

    const lightColor = new THREE.Color(theme.lightSquare);
    const darkColor = new THREE.Color(theme.darkSquare);
    
    const availableLight = getHighlightColor(lightColor, 0.45);
    const availableDark = getHighlightColor(darkColor, 0.45);
    
    const selectedLight = lightColor.clone().lerp(new THREE.Color('#FFD700'), 0.75);
    const selectedDark = darkColor.clone().lerp(new THREE.Color('#FFD700'), 0.75);
    
    const captureMoves = availableMoves.filter(move => move.isCapture() || move.isEnPassant());
    const normalMoves = availableMoves.filter(move => !move.isCapture() && !move.isEnPassant());

    const availableMovesCoords = new Float32Array(28 * 2);
    const captureMovesCoords = new Float32Array(28 * 2);

    normalMoves.forEach((move, i) => {
      const [x, , z] = getSquareCoords(move.to);
      availableMovesCoords[i * 2] = x;
      availableMovesCoords[i * 2 + 1] = z;
    });

    captureMoves.forEach((move, i) => {
      const [x, , z] = getSquareCoords(move.to);
      captureMovesCoords[i * 2] = x;
      captureMovesCoords[i * 2 + 1] = z;
    });
        
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uCurrentSelected: {
          value: new THREE.Vector2(
            currentSelected[0],
            currentSelected[2]
          ),
        },

        uAvailableMoves: { value: availableMovesCoords },
        uMoveCount: { value: normalMoves.length },

        uCaptureMoves: { value: captureMovesCoords },
        uCaptureMoveCount: { value: captureMoves.length },

        uSelectedLight: { value: selectedLight },
        uSelectedDark: { value: selectedDark },

        uAvailableLight: { value: availableLight },
        uAvailableDark: { value: availableDark }
      },
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    gl.setRenderTarget(renderTarget);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);

    geometry.dispose();
    material.dispose();

    return renderTarget.texture;
  }, [gl, size, availableMoves, theme.lightSquare, theme.darkSquare]);
}