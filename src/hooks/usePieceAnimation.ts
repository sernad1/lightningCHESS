
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface UsePieceAnimationProps {
  target: [number, number, number];
  duration?: number;
  enabled?: boolean;
  animationKey: number;
}

export function usePieceAnimation({target, duration = 1000, enabled = false, animationKey}: UsePieceAnimationProps){
  const groupRef = useRef<THREE.Group>(null);
  const { invalidate } = useThree();

  const previousKey = useRef(animationKey);
  const animation = useRef({active: false, startTime: 0, start: new THREE.Vector3(), end: new THREE.Vector3()});

  useEffect(() => {
    const group = groupRef.current;
    if(!group) return;

    group.position.set(...target);
    invalidate();
  }, []);

  useEffect(() => {
    const group = groupRef.current;
    if(!group) return;

    const isNewMove = previousKey.current !== animationKey;
    previousKey.current = animationKey;

    if(!isNewMove) return;
    if(!enabled){
      group.position.set(...target);
      invalidate();
      return;
    }

    const anim = animation.current;
    anim.start.copy(group.position);
    anim.end.set(...target);
    anim.startTime = performance.now();
    anim.active = true;

    invalidate();
  }, [animationKey, enabled, target[0], target[1], target[2], invalidate]);

  useFrame(() => {
    const group = groupRef.current;
    const anim = animation.current;

    if(!group || !anim.active) return;

    const elapsed = performance.now() - anim.startTime;
    const progress = Math.min(elapsed / Math.max(duration, 1), 1);
    const eased = THREE.MathUtils.smoothstep(progress, 0, 1);

    group.position.lerpVectors(anim.start, anim.end, eased);

    if(progress >= 1){
      group.position.copy(anim.end);
      anim.active = false;
    }else{
      invalidate();
    }
  });

  return groupRef;
}
