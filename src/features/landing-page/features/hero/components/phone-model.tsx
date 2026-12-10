"use client";

import {
  ContactShadows,
  Environment,
  useGLTF,
  useVideoTexture,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useInView, useReducedMotion } from "motion/react";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";

import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

import type { CursorOffset } from "../hooks/use-cursor-offset";
import { useCursorOffset } from "../hooks/use-cursor-offset";

interface PhonePose {
  x: number;
  y: number;
  height: number;
  rotationX: number;
  rotationY: number;
}

const LG_BREAKPOINT_QUERY = "(min-width: 1024px)";
const DESKTOP_PHONE_POSE: PhonePose = {
  x: 0,
  y: -0.02,
  height: 0.66,
  rotationX: -0.04,
  rotationY: -0.38,
};
const MOBILE_PHONE_POSE: PhonePose = {
  x: 0,
  y: 0,
  height: 0.88,
  rotationX: -0.04,
  rotationY: -0.3,
};
const PHONE_MODEL_FILENAME = "/phone.glb";
const SCREEN_MESH_NAME = "screen";
const PREVIEW_VIDEO_FILENAME = "/topwr-preview.mp4";
const AMBIENT_LIGHT_INTENSITY = 1;
const DEVICE_PIXEL_RATIO_RANGE: [number, number] = [1, 1.75];
const MOTION_CONFIG = {
  speed: 4,
  floatFrequency: 1,
  floatAmplitudeToHeightRatio: 0.005,
  cursorTilt: {
    rotationX: 0.04,
    rotationY: 0.09,
  },
  maxRotationX: 0,
} as const;
const INTRO_CONFIG = {
  delaySeconds: 0.1,
  durationSeconds: 1.8,
  rotationY: -Math.PI * 1.25,
  offsetYToHeightRatio: -0.25,
  scale: 0.55,
} as const;
const CONTACT_SHADOW_CONFIG = {
  opacity: 0.4,
  blur: 2.5,
  planeSizeToHeightRatio: 1.2,
  captureDepthToHeightRatio: 0.6,
  gapToHeightRatio: 0.06,
} as const;

interface ViewportSize {
  width: number;
  height: number;
}

function getEaseOutQuart(progress: number) {
  return 1 - (1 - progress) ** 4;
}

function getModelMeshes(model: THREE.Object3D) {
  const objects: THREE.Object3D[] = [];
  model.traverse((object) => {
    objects.push(object);
  });
  return objects.filter(
    (object): object is THREE.Mesh => object instanceof THREE.Mesh,
  );
}

function updatePhoneTransformOnFrame(
  poseGroup: THREE.Group,
  tiltGroup: THREE.Group,
  pose: PhonePose,
  cursorOffset: CursorOffset,
  viewport: ViewportSize,
  modelHeight: number,
  floatOffset: number,
  delta: number,
): void {
  const { speed, cursorTilt, maxRotationX } = MOTION_CONFIG;
  const damp = (current: number, target: number) =>
    THREE.MathUtils.damp(current, target, speed, delta);

  poseGroup.position.x = damp(poseGroup.position.x, pose.x * viewport.width);
  poseGroup.position.y = damp(poseGroup.position.y, pose.y * viewport.height);
  poseGroup.scale.setScalar(
    damp(poseGroup.scale.x, (pose.height * viewport.height) / modelHeight),
  );
  tiltGroup.position.y = damp(tiltGroup.position.y, floatOffset);
  tiltGroup.rotation.x = damp(
    tiltGroup.rotation.x,
    Math.min(
      pose.rotationX + cursorOffset.y * cursorTilt.rotationX,
      maxRotationX,
    ),
  );
  tiltGroup.rotation.y = damp(
    tiltGroup.rotation.y,
    pose.rotationY + cursorOffset.x * cursorTilt.rotationY,
  );
}

function updateIntroTransformOnFrame(
  introGroup: THREE.Group,
  secondsSinceStart: number,
  modelHeight: number,
): void {
  const progress = THREE.MathUtils.clamp(
    (secondsSinceStart - INTRO_CONFIG.delaySeconds) /
      INTRO_CONFIG.durationSeconds,
    0,
    1,
  );
  const remaining = 1 - getEaseOutQuart(progress);
  introGroup.rotation.y = remaining * INTRO_CONFIG.rotationY;
  introGroup.position.y =
    remaining * INTRO_CONFIG.offsetYToHeightRatio * modelHeight;
  introGroup.scale.setScalar(
    THREE.MathUtils.lerp(1, INTRO_CONFIG.scale, remaining),
  );
}

/** For video */
function setSmoothMinification(
  texture: THREE.Texture,
  anisotropy: number,
): void {
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
}

/* eslint-disable react/no-unknown-property */
function Model({
  pose,
  isPlaying,
  isReducedMotion,
}: {
  pose: PhonePose;
  isPlaying: boolean;
  isReducedMotion: boolean;
}) {
  const { scene } = useGLTF(PHONE_MODEL_FILENAME);
  const videoTexture = useVideoTexture(PREVIEW_VIDEO_FILENAME, {
    loop: true,
    muted: true,
    start: true,
  });
  const viewport = useThree((state) => state.viewport);
  const maxAnisotropy = useThree((state) =>
    state.gl.capabilities.getMaxAnisotropy(),
  );
  const poseGroupRef = useRef<THREE.Group>(null);
  const introGroupRef = useRef<THREE.Group>(null);
  const tiltGroupRef = useRef<THREE.Group>(null);
  const introElapsedSecondsRef = useRef(0);
  const cursorOffsetRef = useCursorOffset();

  const bounds = new THREE.Box3().setFromObject(scene);
  const modelHeight = bounds.getSize(new THREE.Vector3()).y;

  useEffect(() => {
    setSmoothMinification(videoTexture, maxAnisotropy);
  }, [videoTexture, maxAnisotropy]);

  useEffect(() => {
    const video = videoTexture.image;
    if (isPlaying) {
      void video.play();
    } else {
      video.pause();
    }
  }, [isPlaying, videoTexture]);

  useFrame((state, delta) => {
    const poseGroup = poseGroupRef.current;
    const introGroup = introGroupRef.current;
    const tiltGroup = tiltGroupRef.current;
    if (poseGroup === null || introGroup === null || tiltGroup === null) {
      return;
    }

    const floatOffset = isReducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * MOTION_CONFIG.floatFrequency) *
        MOTION_CONFIG.floatAmplitudeToHeightRatio *
        modelHeight;
    updatePhoneTransformOnFrame(
      poseGroup,
      tiltGroup,
      pose,
      cursorOffsetRef.current,
      state.viewport,
      modelHeight,
      floatOffset,
      delta,
    );

    if (!isReducedMotion) {
      introElapsedSecondsRef.current += delta;
      updateIntroTransformOnFrame(
        introGroup,
        introElapsedSecondsRef.current,
        modelHeight,
      );
    }
  });

  return (
    <group
      ref={poseGroupRef}
      position={[pose.x * viewport.width, pose.y * viewport.height, 0]}
      scale={(pose.height * viewport.height) / modelHeight}
    >
      <group
        ref={introGroupRef}
        rotation={[0, isReducedMotion ? 0 : INTRO_CONFIG.rotationY, 0]}
        position={[
          0,
          isReducedMotion ? 0 : INTRO_CONFIG.offsetYToHeightRatio * modelHeight,
          0,
        ]}
        scale={isReducedMotion ? 1 : INTRO_CONFIG.scale}
      >
        <group
          ref={tiltGroupRef}
          rotation={[pose.rotationX, pose.rotationY, 0]}
        >
          {getModelMeshes(scene).map((mesh) =>
            mesh.name === SCREEN_MESH_NAME ? (
              <mesh key={mesh.uuid} geometry={mesh.geometry}>
                <meshBasicMaterial map={videoTexture} toneMapped={false} />
              </mesh>
            ) : (
              <mesh
                key={mesh.uuid}
                geometry={mesh.geometry}
                material={mesh.material}
              />
            ),
          )}
        </group>
      </group>
      <ContactShadows
        position={[
          0,
          bounds.min.y - CONTACT_SHADOW_CONFIG.gapToHeightRatio * modelHeight,
          0,
        ]}
        scale={CONTACT_SHADOW_CONFIG.planeSizeToHeightRatio * modelHeight}
        far={CONTACT_SHADOW_CONFIG.captureDepthToHeightRatio * modelHeight}
        opacity={CONTACT_SHADOW_CONFIG.opacity}
        blur={CONTACT_SHADOW_CONFIG.blur}
      />
    </group>
  );
}

useGLTF.preload(PHONE_MODEL_FILENAME);

export function PhoneModel({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isVisible = useInView(containerRef);
  const isDesktop = useMediaQuery(LG_BREAKPOINT_QUERY);
  const isReducedMotion = useReducedMotion() ?? false;

  return (
    <div
      ref={containerRef}
      aria-hidden
      className={cn("pointer-events-none z-10", className)}
    >
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={DEVICE_PIXEL_RATIO_RANGE}
        frameloop={isVisible ? "always" : "never"}
        style={{ pointerEvents: "none" }}
        className="size-full"
      >
        <Suspense fallback={null}>
          <ambientLight intensity={AMBIENT_LIGHT_INTENSITY} />
          <Environment preset="city" />
          <Model
            pose={isDesktop ? DESKTOP_PHONE_POSE : MOBILE_PHONE_POSE}
            isPlaying={isVisible}
            isReducedMotion={isReducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
