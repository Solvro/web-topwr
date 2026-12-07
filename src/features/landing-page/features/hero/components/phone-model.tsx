"use client";

import {
  ContactShadows,
  Environment,
  useGLTF,
  useVideoTexture,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";

import { cn } from "@/lib/utils";

import type { CursorOffset } from "../hooks/use-cursor-offset";
import { useCursorOffset } from "../hooks/use-cursor-offset";

const PHONE_MODEL_FILENAME = "/phone.glb";
const SCREEN_MESH_NAME = "screen";
const PREVIEW_VIDEO_FILENAME = "/topwr-preview.mp4";
const AMBIENT_LIGHT_INTENSITY = 1;
const FIT_MARGIN = 1.415;
const DEVICE_PIXEL_RATIO = 2;
const ANIMATION_CONFIG = {
  speed: 6,
  floatFrequency: 1,
  floatAmplitudeToHeightRatio: 0.0031,
  rest: {
    rotationX: -0.02,
    rotationY: -0.4,
    scale: 1,
  },
  hover: {
    rotationX: -0.01,
    rotationY: -0.15,
    scale: 1.2,
  },
  cursorTilt: {
    rotationX: 0.09,
    rotationY: 0.2,
  },
  /** Screen facing straight ahead, parallel to the ground; any higher would tilt it downwards */
  maxRotationX: 0,
} as const;
/** Ground shadow under the phone; sizes are ratios of the phone model height */
const CONTACT_SHADOW_CONFIG = {
  opacity: 0.45,
  blur: 2.5,
  planeSizeToHeightRatio: 1.2,
  captureDepthToHeightRatio: 0.6,
  gapToHeightRatio: 0.04,
} as const;

/**
 * Phone hover and cursor-follow animation.
 * Damps transform properties towards target values based on hover state and cursor position.
 *
 * @param group - The Three.js Group containing the phone and screen meshes
 * @param hovered - Whether the user is currently hovering over the 3D phone model
 * @param cursorOffset - Where the cursor is relative to the screen center; the phone tilts towards it
 * @param modelHeight - Height of the phone model in its own units; the float amplitude scales with it
 * @param elapsedTime - Total elapsed clock time in seconds
 * @param delta - Delta time in seconds since the previous frame
 */
function updatePhoneTransformOnFrame(
  group: THREE.Group,
  hovered: boolean,
  cursorOffset: CursorOffset,
  modelHeight: number,
  elapsedTime: number,
  delta: number,
): void {
  /* float up and down */
  const targetY = hovered
    ? 0
    : Math.sin(elapsedTime * ANIMATION_CONFIG.floatFrequency) *
      ANIMATION_CONFIG.floatAmplitudeToHeightRatio *
      modelHeight;

  const target = hovered ? ANIMATION_CONFIG.hover : ANIMATION_CONFIG.rest;
  const { speed, cursorTilt, maxRotationX } = ANIMATION_CONFIG;

  group.position.y = THREE.MathUtils.damp(
    group.position.y,
    targetY,
    speed,
    delta,
  );
  group.rotation.x = THREE.MathUtils.damp(
    group.rotation.x,
    Math.min(
      target.rotationX + cursorOffset.y * cursorTilt.rotationX,
      maxRotationX,
    ),
    speed,
    delta,
  );
  group.rotation.y = THREE.MathUtils.damp(
    group.rotation.y,
    target.rotationY + cursorOffset.x * cursorTilt.rotationY,
    speed,
    delta,
  );
  group.scale.setScalar(
    THREE.MathUtils.damp(group.scale.x, target.scale, speed, delta),
  );
}

function getModelBounds(model: THREE.Object3D) {
  return new THREE.Box3().setFromObject(model);
}

/** Below the lowest point the phone reaches when scaled up on hover, so it never clips the shadow */
function getShadowPositionY(modelBounds: THREE.Box3, modelHeight: number) {
  return (
    modelBounds.min.y * ANIMATION_CONFIG.hover.scale -
    CONTACT_SHADOW_CONFIG.gapToHeightRatio * modelHeight
  );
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

/* eslint-disable react/no-unknown-property */
function Model({
  hovered,
  setHovered,
}: {
  hovered: boolean;
  setHovered: (hovered: boolean) => void;
}) {
  const { scene } = useGLTF(PHONE_MODEL_FILENAME);
  const videoTexture = useVideoTexture(PREVIEW_VIDEO_FILENAME, {
    loop: true,
    muted: true,
    start: true,
  });
  const viewport = useThree((state) => state.viewport);
  const groupRef = useRef<THREE.Group>(null);
  const cursorOffsetRef = useCursorOffset();

  const bounds = getModelBounds(scene);
  const size = bounds.getSize(new THREE.Vector3());
  const fitScale =
    Math.min(viewport.width / size.x, viewport.height / size.y) / FIT_MARGIN;

  useFrame((state, delta) => {
    if (groupRef.current !== null) {
      updatePhoneTransformOnFrame(
        groupRef.current,
        hovered,
        cursorOffsetRef.current,
        size.y,
        state.clock.elapsedTime,
        delta,
      );
    }
  });

  return (
    <group scale={fitScale}>
      <group
        ref={groupRef}
        rotation={[
          ANIMATION_CONFIG.rest.rotationX,
          ANIMATION_CONFIG.rest.rotationY,
          0,
        ]}
        onPointerEnter={() => {
          setHovered(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
        }}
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
      <ContactShadows
        position={[0, getShadowPositionY(bounds, size.y), 0]}
        scale={CONTACT_SHADOW_CONFIG.planeSizeToHeightRatio * size.y}
        far={CONTACT_SHADOW_CONFIG.captureDepthToHeightRatio * size.y}
        opacity={CONTACT_SHADOW_CONFIG.opacity}
        blur={CONTACT_SHADOW_CONFIG.blur}
      />
    </group>
  );
}

useGLTF.preload(PHONE_MODEL_FILENAME);

export function PhoneModel({ className }: { className?: string }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div className="absolute inset-x-0 -inset-y-[8%]">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={DEVICE_PIXEL_RATIO}
        className={cn(
          "size-full max-h-full max-w-full overflow-hidden",
          hovered ? "cursor-pointer" : "cursor-default",
          className,
        )}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={AMBIENT_LIGHT_INTENSITY} />
          <Environment preset="city" />
          <Model hovered={hovered} setHovered={setHovered} />
        </Suspense>
      </Canvas>
    </div>
  );
}
