import React, { useRef, useEffect } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { DEFAULT_SHOP_3D_ITEMS, findNearestReturnableShelfSlot } from "../../services/inventoryLogic";
import { combineMovementInputs, applyCameraRelativeVectors } from "../../services/joystickLogic";
import { resolvePlayerPosition, resolveTrafficCarCollisions } from "../../services/collisionLogic";

// Procedural relaxed standing idle rotations for Mixamo / Renderpeople skeleton
const IDLE_BONE_ROTATIONS = {
  // Relaxed arms hanging naturally beside body with gentle elbow bend
  shoulder_l: [-0.007, 0.818, -0.02, 0.575],
  upperarm_l: [0.03, 0.479, -0.079, 0.874],
  lowerarm_l: [0, 0, -0.098, 0.995],
  hand_l: [-0.726, 0.031, 0.039, 0.685],
  shoulder_r: [0.815, -0.01, -0.579, 0.001],
  upperarm_r: [0.029, 0.471, -0.008, 0.882],
  lowerarm_r: [0, 0, -0.111, 0.994],
  hand_r: [-0.629, 0.029, 0.036, 0.776],

  // Natural upright spine, neck, and head
  spine_01: [0, 0, 0, 1],
  spine_02: [0, 0, 0, 1],
  spine_03: [0, 0, 0, 1],
  neck: [0, -0.000029, -0.067279, 0.997734],
  head: [0, 0.000029, 0.067279, 0.997734],

  // Upright planted standing legs
  upperleg_l: [0, 0.000057, 0.013626, 0.999907],
  lowerleg_l: [0.000062, -0.002934, -0.048107, 0.998838],
  foot_l: [-0.000099, 0.002875, 0.034493, 0.999401],
  upperleg_r: [-0.000035, 0, 0.999907, -0.013668],
  lowerleg_r: [0.000096, -0.003558, -0.054287, 0.998519],
  foot_r: [-0.000143, 0.003521, 0.040634, 0.999168],

  hip: [0, -0.707107, 0, 0.707107],
  root: [0, 0, 0, 1]
};

export function Player({
  playerRef,
  cameraAnglesRef,
  currentLocation,
  isDialogOpen,
  hasModalOpen,
  shopItems = DEFAULT_SHOP_3D_ITEMS,
  collectedItemIds = [],
  inventory = {},
  onPromptChange,
  onInteractDoor,
  onInteractNPC,
  onPickupItem,
  onReturnItem,
  joystickVecRef,
  trafficCarsRef = null
}) {
  const groupRef = useRef();
  const keysRef = useRef({ w: false, a: false, s: false, d: false });
  const prevPromptRef = useRef({ door: null, npc: null, item: null, returnItem: null });
  const activeItemRef = useRef(null);
  const activeReturnItemRef = useRef(null);

  const mixerRef = useRef(null);
  const walkActionRef = useRef(null);
  const idleActionRef = useRef(null);
  const isWalkingRef = useRef(false);

  const gltf = useGLTF("/models/player.glb");

  useEffect(() => {
    // Model transformatsiyasini tozalash (reset to 1)
    gltf.scene.scale.set(1, 1, 1);
    gltf.scene.position.set(0, 0, 0);
    gltf.scene.rotation.set(0, 0, 0);
    gltf.scene.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });

    if (gltf.animations && gltf.animations.length > 0) {
      const mixer = new THREE.AnimationMixer(gltf.scene);
      mixerRef.current = mixer;

      // Look for idle clip in GLTF, or build procedural relaxed standing clip
      let idleClip = gltf.animations.find(
        (a) => /idle|stand|wait/i.test(a.name) && a.tracks && a.tracks.length > 0
      );

      if (!idleClip) {
        const idleTracks = [];
        const times = [0, 1];
        for (const [boneName, q] of Object.entries(IDLE_BONE_ROTATIONS)) {
          idleTracks.push(
            new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, [...q, ...q])
          );
        }
        idleClip = new THREE.AnimationClip("procedural_idle", 1, idleTracks);
      }

      const idleAction = mixer.clipAction(idleClip);
      idleAction.setLoop(THREE.LoopRepeat);
      idleAction.play();
      idleActionRef.current = idleAction;

      // Look for walk clip (by name or first animation with tracks)
      const walkClip =
        gltf.animations.find(
          (a) => /walk|run/i.test(a.name) && a.tracks && a.tracks.length > 0
        ) || gltf.animations.find((a) => a.tracks && a.tracks.length > 0) || gltf.animations[0];

      if (walkClip && walkClip.tracks && walkClip.tracks.length > 0) {
        const walkAction = mixer.clipAction(walkClip);
        walkAction.setLoop(THREE.LoopRepeat);
        walkAction.timeScale = 1.25;
        walkActionRef.current = walkAction;
      }
    }
  }, [gltf]);

  // playerRef ni biriktirish
  useEffect(() => {
    if (playerRef && groupRef.current) {
      playerRef.current = groupRef.current;
    }
  }, [playerRef]);

  // Klaviatura
  useEffect(() => {
    // Clear active keys immediately if modal or dialogue opens
    if (isDialogOpen || hasModalOpen) {
      keysRef.current.w = false;
      keysRef.current.s = false;
      keysRef.current.a = false;
      keysRef.current.d = false;
      return;
    }

    const handleKeyDown = (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      const targetTag = e.target?.tagName?.toLowerCase();
      if (targetTag === "input" || targetTag === "textarea" || e.target?.isContentEditable) {
        return;
      }

      const code = e.code || "";
      const k = e.key ? e.key.toLowerCase() : "";

      if (code === "KeyF" || k === "f") {
        onInteractNPC();
        return;
      }
      if (isDialogOpen || hasModalOpen) return;
      if (code === "KeyE" || k === "e") {
        if (activeItemRef.current && onPickupItem) {
          onPickupItem(activeItemRef.current);
          return;
        }
        onInteractDoor();
        return;
      }
      if (code === "KeyR" || k === "r") {
        if (activeReturnItemRef.current && onReturnItem) {
          onReturnItem(activeReturnItemRef.current.itemId, activeReturnItemRef.current.instanceId);
          return;
        }
      }

      if (code === "KeyW" || k === "w" || code === "ArrowUp" || k === "arrowup") keysRef.current.w = true;
      if (code === "KeyS" || k === "s" || code === "ArrowDown" || k === "arrowdown") keysRef.current.s = true;
      if (code === "KeyA" || k === "a" || code === "ArrowLeft" || k === "arrowleft") keysRef.current.a = true;
      if (code === "KeyD" || k === "d" || code === "ArrowRight" || k === "arrowright") keysRef.current.d = true;
    };

    const handleKeyUp = (e) => {
      const code = e.code || "";
      const k = e.key ? e.key.toLowerCase() : "";
      if (code === "KeyW" || k === "w" || code === "ArrowUp" || k === "arrowup") keysRef.current.w = false;
      if (code === "KeyS" || k === "s" || code === "ArrowDown" || k === "arrowdown") keysRef.current.s = false;
      if (code === "KeyA" || k === "a" || code === "ArrowLeft" || k === "arrowleft") keysRef.current.a = false;
      if (code === "KeyD" || k === "d" || code === "ArrowRight" || k === "arrowright") keysRef.current.d = false;
    };

    const handleBlur = () => {
      keysRef.current.w = false;
      keysRef.current.s = false;
      keysRef.current.a = false;
      keysRef.current.d = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isDialogOpen, hasModalOpen, onInteractNPC, onInteractDoor, onPickupItem, onReturnItem]);

  // Centralized solid object, furniture, fence, car, and building collision resolution
  const checkCollisions = (x, z) => {
    return resolvePlayerPosition(x, z, currentLocation, {
      trafficCars: currentLocation === "outside" ? trafficCarsRef?.current : null
    });
  };

  // Harakat va animatsiya kadrlar bo'yicha
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }

    if (playerRef) {
      playerRef.current = groupRef.current;
    }

    const combined = combineMovementInputs({
      keys: keysRef.current,
      joystick: joystickVecRef?.current,
      isDialogOpen,
      hasModalOpen
    });

    const isMoving = combined.isMoving;
    groupRef.current.userData.isMoving = isMoving;

    // Handle walk / idle animation transitions smoothly
    if (isMoving) {
      if (!isWalkingRef.current) {
        isWalkingRef.current = true;
        if (idleActionRef.current) {
          idleActionRef.current.fadeOut(0.25);
        }
        if (walkActionRef.current) {
          walkActionRef.current.reset();
          walkActionRef.current.enabled = true;
          walkActionRef.current.fadeIn(0.25);
          walkActionRef.current.play();
        }
      }
    } else {
      if (isWalkingRef.current) {
        isWalkingRef.current = false;
        if (walkActionRef.current) {
          walkActionRef.current.fadeOut(0.3);
        }
        if (idleActionRef.current) {
          idleActionRef.current.reset();
          idleActionRef.current.enabled = true;
          idleActionRef.current.fadeIn(0.3);
          idleActionRef.current.play();
        }
      }
    }

    if (isMoving) {
      const theta = cameraAnglesRef.current?.theta ?? 0;
      const { worldX, worldZ } = applyCameraRelativeVectors({
        inputX: combined.normX,
        inputY: combined.normY,
        theta
      });

      if (Number.isFinite(worldX) && Number.isFinite(worldZ)) {
        // Speed proportional to input magnitude (gives analog joystick fine control, capped at 1.0)
        const speed = 0.065 * combined.magnitude * (delta * 60);

        // Smoothly rotate character to face movement direction
        const targetRotation = Math.atan2(worldX, worldZ);
        let diff = targetRotation - groupRef.current.rotation.y;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        const turnSpeed = 14;
        groupRef.current.rotation.y += diff * Math.min(1.0, turnSpeed * delta);

        const deltaX = worldX * speed;
        const deltaZ = worldZ * speed;

        const newX = groupRef.current.position.x + deltaX;
        const newZ = groupRef.current.position.z + deltaZ;
        const safe = checkCollisions(newX, newZ);
        groupRef.current.position.x = safe.x;
        groupRef.current.position.z = safe.z;
      }
    } else if (currentLocation === "outside" && trafficCarsRef?.current?.length > 0) {
      // Also prevent moving traffic cars from clipping through a stationary player on the road
      const carRes = resolveTrafficCarCollisions(
        groupRef.current.position.x,
        groupRef.current.position.z,
        trafficCarsRef.current
      );
      if (carRes.collided) {
        const safe = checkCollisions(carRes.x, carRes.z);
        groupRef.current.position.x = safe.x;
        groupRef.current.position.z = safe.z;
      }
    }

    // Masofalarni tekshirish (Eshik va NPC)
    const posX = groupRef.current.position.x;
    const posZ = groupRef.current.position.z;

    let door = null;
    let npc = null;
    let item = null;
    let returnItem = null;

    if (currentLocation === "outside") {
      const shopDist = Math.hypot(posX - 0, posZ - 3.4);
      const cafeDist = Math.hypot(posX - -12, posZ - 3.6);
      const hotelDist = Math.hypot(posX - 9.5, posZ - 3.0);
      const hospitalDist = Math.hypot(posX - -8.0, posZ - 13.5);
      const bankDist = Math.hypot(posX - -23.0, posZ - 3.0);
      const libraryDist = Math.hypot(posX - 19.8, posZ - 3.0);
      const policeDist = Math.hypot(posX - 5.0, posZ - 13.5);
      const langDist = Math.hypot(posX - -22.0, posZ - 34.0);
      const studyDist = Math.hypot(posX - -9.5, posZ - 34.2);
      const commDist = Math.hypot(posX - 9.5, posZ - 34.2);
      const careerDist = Math.hypot(posX - 22.0, posZ - 34.0);
      const actDist = Math.hypot(posX - -16.0, posZ - 44.8);
      const hallDist = Math.hypot(posX - 16.0, posZ - 44.5);
      if (shopDist < 1.4) door = "Shop Door";
      else if (cafeDist < 1.4) door = "Cafe Door";
      else if (hotelDist < 1.6) door = "Hotel Door";
      else if (hospitalDist < 1.6) door = "Hospital Door";
      else if (bankDist < 1.6) door = "Bank Door";
      else if (libraryDist < 1.6) door = "Library Door";
      else if (policeDist < 1.6) door = "Police Station Door";
      else if (langDist < 1.8) door = "Language School Door";
      else if (studyDist < 1.8) door = "Study Center Door";
      else if (commDist < 1.8) door = "Community Center Door";
      else if (careerDist < 1.8) door = "Career Center Door";
      else if (actDist < 1.8) door = "Activity Center Door";
      else if (hallDist < 1.8) door = "Multi-Purpose Hall Door";
    } else if (currentLocation === "Shop") {
      if (Math.hypot(posX - 0, posZ - 2.5) < 1.5) door = "Exit Shop";
      if (Math.hypot(posX - 0, posZ - -1.85) < 2.5) npc = "Shop Seller";

      // Detect closest uncollected 3D item within pickup radius (1.35m)
      const collectedSet = new Set(collectedItemIds);
      let closestItem = null;
      let minItemDist = 1.35;

      if (Array.isArray(shopItems)) {
        for (const it of shopItems) {
          if (collectedSet.has(it.instanceId)) continue;
          const [ix, , iz] = it.position;
          const dist = Math.hypot(posX - ix, posZ - iz);
          if (dist < minItemDist) {
            minItemDist = dist;
            closestItem = it;
          }
        }
      }

      item = closestItem;

      // Detect closest empty shelf slot where player can put back a held item
      returnItem = findNearestReturnableShelfSlot({
        playerX: posX,
        playerZ: posZ,
        shopItems,
        collectedItemIds,
        inventory,
        maxRadius: 1.45
      });
    } else if (currentLocation === "Cafe") {
      if (Math.hypot(posX - -12, posZ - 2.5) < 1.5) door = "Exit Cafe";
      if (Math.hypot(posX - -13.2, posZ - -1.75) < 2.5) npc = "Cafe Barista";
    } else if (currentLocation === "Hotel") {
      if (Math.hypot(posX - 9.5, posZ - 2.5) < 1.5) door = "Exit Hotel";
      if (Math.hypot(posX - 9.5, posZ - -1.85) < 2.5) npc = "Hotel Receptionist";
    } else if (currentLocation === "Hospital") {
      if (Math.hypot(posX - -8.0, posZ - 20.0) < 1.4) door = "Exit Hospital";
      if (Math.hypot(posX - -8.0, posZ - 16.2) < 2.2) npc = "Sarah";
    } else if (currentLocation === "Bank") {
      if (Math.hypot(posX - -23.0, posZ - 1.5) < 1.4 || posZ > 1.3) door = "Exit Bank";
      if (Math.hypot(posX - -23.0, posZ - -1.2) < 2.5) npc = "Bank Employee";
    } else if (currentLocation === "Library") {
      if (Math.hypot(posX - 19.8, posZ - 1.5) < 1.4 || posZ > 1.3) door = "Exit Library";
      if (Math.hypot(posX - 19.8, posZ - -1.2) < 2.5) npc = "Librarian";
    } else if (currentLocation === "PoliceStation") {
      if (Math.hypot(posX - 5.0, posZ - 20.0) < 1.4 || posZ > 19.3) door = "Exit Police Station";
      if (Math.hypot(posX - 5.0, posZ - 16.2) < 2.5) npc = "Officer Alex";
    } else if (currentLocation === "LanguageSchool") {
      if (Math.hypot(posX - -22.0, posZ - 39.8) < 1.4 || posZ > 39.1) door = "Exit Language School";
      if (Math.hypot(posX - -22.0, posZ - 37.0) < 2.0) npc = "Teacher Olivia";
    } else if (currentLocation === "StudyCenter") {
      if (Math.hypot(posX - -9.5, posZ - 39.8) < 1.4 || posZ > 39.1) door = "Exit Study Center";
      if (Math.hypot(posX - -9.5, posZ - 37.2) < 2.0) npc = "Tutor Daniel";
    } else if (currentLocation === "CommunityCenter") {
      if (Math.hypot(posX - 9.5, posZ - 39.8) < 1.4 || posZ > 39.1) door = "Exit Community Center";
      if (Math.hypot(posX - 9.5, posZ - 37.2) < 2.0) npc = "Staff Mina";
    } else if (currentLocation === "CareerCenter") {
      if (Math.hypot(posX - 22.0, posZ - 39.8) < 1.4 || posZ > 39.1) door = "Exit Career Center";
      if (Math.hypot(posX - 22.0, posZ - 37.2) < 2.0) npc = "Career Counselor James";
    } else if (currentLocation === "ActivityCenter") {
      if (Math.hypot(posX - -16.0, posZ - 50.1) < 1.4 || posZ > 49.4) door = "Exit Activity Center";
      if (Math.hypot(posX - -16.0, posZ - 47.7) < 2.0) npc = "Coordinator Hana";
    } else if (currentLocation === "MultiPurposeHall") {
      if (Math.hypot(posX - 16.0, posZ - 50.1) < 1.4 || posZ > 49.4) door = "Exit Multi-Purpose Hall";
      if (Math.hypot(posX - 16.0, posZ - 48.7) < 2.0) npc = "Coordinator Yuri";
    }

    activeItemRef.current = item;
    activeReturnItemRef.current = returnItem;

    if (
      prevPromptRef.current.door !== door ||
      prevPromptRef.current.npc !== npc ||
      prevPromptRef.current.item?.instanceId !== item?.instanceId ||
      prevPromptRef.current.returnItem?.instanceId !== returnItem?.instanceId
    ) {
      prevPromptRef.current = { door, npc, item, returnItem };
      onPromptChange({ door, npc, item, returnItem });
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 3.8]}>
      {/* Qahramon - aniq 1.70m bo'y va to'g'ri masshtab guruhi */}
      <group scale={[0.0091225, 0.0091225, 0.0091225]}>
        <primitive object={gltf.scene} />
      </group>
    </group>
  );
}

useGLTF.preload("/models/player.glb");
