import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_SHOP_3D_ITEMS,
  removeItemFromInventory,
  collectShopItem,
  returnItemToShelf,
  findNearestReturnableShelfSlot,
  isItemAlreadyCollected,
  getItemCount,
  validateMissionInventory
} from "./inventoryLogic.js";
import {
  resolvePlayerPosition,
  resolveTrafficCarCollisions,
  BUILDING_ENTRANCE_EXIT_SPECS,
  OUTDOOR_FENCE_AABBS,
  INDOOR_COLLISIONS
} from "./collisionLogic.js";
import { combineMovementInputs } from "./joystickLogic.js";
import { buildNPCSystemPrompt } from "./npcPromptLogic.js";
import { handleAIResponse, sanitizeNPCResponse } from "./npcInteractionService.js";
import { t } from "./i18n.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../../");

describe("Issue #4.1 — Mission Intro Popup Keyboard & Movement Lock", () => {
  it("locks player movement and mobile controls when Mission Intro popup is open", () => {
    const appSource = fs.readFileSync(path.join(rootDir, "src/App.jsx"), "utf8");

    assert.ok(appSource.includes("isMissionIntroOpen"), "App.jsx must compute isMissionIntroOpen");
    assert.ok(
      appSource.includes("hasModalOpen={Boolean(exitEvaluation || isProgressPanelOpen || isSettingsOpen || isMissionIntroOpen)}"),
      "VillageCanvas hasModalOpen must include isMissionIntroOpen to stop movement behind popup"
    );
    assert.ok(
      appSource.includes("useFocusTrap(missionIntroRef, isMissionIntroOpen"),
      "App.jsx must mount useFocusTrap on the Mission Intro popup"
    );
    assert.ok(
      appSource.includes('e.key === "Enter" || e.key === " " || e.code === "Space"'),
      "Mission Intro popup must accept/continue with Enter or Space"
    );
    assert.ok(
      appSource.includes('e.key === "Escape" || e.code === "Escape"'),
      "Mission Intro popup must dismiss with Escape"
    );

    // Pure movement lock check
    const locked = combineMovementInputs({
      keys: { w: true, a: false, s: false, d: false },
      joystick: { x: 0.8, y: 0.8 },
      isDialogOpen: false,
      hasModalOpen: true
    });
    assert.equal(locked.isMoving, false, "Movement must be completely locked while modal/mission popup is open");
  });
});

describe("Issue #4.2 — Solid Object, Fence, Car, and Furniture Collisions", () => {
  it("blocks player from walking through outdoor boundary fences while keeping front gates passable", () => {
    // Hotel front west fence is around x in [4.95, 7.8], z = 3.0
    const blocked = resolvePlayerPosition(6.3, 3.0, "outside");
    assert.ok(Math.abs(blocked.z - 3.0) >= 0.45, `Player must be pushed out of fence, got z=${blocked.z}`);

    // Hotel front gate center at x = 9.5, z = 3.0 must remain unobstructed
    const gatePass = resolvePlayerPosition(9.5, 3.0, "outside");
    assert.equal(gatePass.x, 9.5);
    assert.equal(gatePass.z, 3.0);

    // Ensure all 23 fences are registered
    assert.equal(OUTDOOR_FENCE_AABBS.length, 23);
  });

  it("blocks player from walking through moving traffic cars and ejects stationary players hit by cars", () => {
    const mockCars = [
      { x: 0, z: 9.6, halfW: 2.0, halfD: 0.95 },
      { x: 5, z: 6.4, halfW: 2.0, halfD: 0.95 }
    ];

    // Trying to walk directly into car 1 at (0, 9.6)
    const pushed = resolvePlayerPosition(0, 9.6, "outside", { trafficCars: mockCars });
    const distFromCarLane = Math.abs(pushed.z - 9.6);
    assert.ok(distFromCarLane >= 1.35, `Player must be pushed outside car hitbox, got z=${pushed.z}`);

    // Direct helper check for stationary player hit by car
    const hit = resolveTrafficCarCollisions(5.0, 6.5, mockCars);
    assert.equal(hit.collided, true);
    assert.ok(Math.abs(hit.z - 6.4) >= 1.35, `Stationary player hit by car must be pushed clear, got z=${hit.z}`);
  });

  it("blocks player from walking through outdoor plaza fountain, benches, planters, and trees", () => {
    // Plaza fountain at [0, 36.8] radius 1.25
    const fountain = resolvePlayerPosition(0.2, 36.8, "outside");
    assert.ok(Math.hypot(fountain.x - 0, fountain.z - 36.8) >= 1.65, "Player must not walk inside fountain");

    // Plaza west bench at x in [-3.42, -2.98], z in [36.18, 37.42]
    const bench = resolvePlayerPosition(-3.2, 36.8, "outside");
    assert.ok(bench.x < -3.42 || bench.x > -2.98, `Player must not stand inside bench, got x=${bench.x}`);

    // Village tree at [-18.0, 14.0]
    const tree = resolvePlayerPosition(-18.0, 14.05, "outside");
    assert.ok(Math.hypot(tree.x - -18.0, tree.z - 14.0) >= 0.75, "Player must not walk through tree trunk");
  });

  it("blocks player from walking through solid indoor furniture across buildings", () => {
    // Shop checkout counter: X in [-1.52, 1.52], Z in [-2.2, -0.22]
    const shopCounter = resolvePlayerPosition(0, -1.0, "Shop");
    assert.ok(shopCounter.z >= -0.22 || Math.abs(shopCounter.x) >= 1.52, `Player must not clip through Shop counter, got (${shopCounter.x}, ${shopCounter.z})`);

    // Hotel coffee table at [7.6, 0.5]
    const hotelTable = resolvePlayerPosition(7.6, 0.5, "Hotel");
    assert.ok(hotelTable.x >= 7.92 || hotelTable.z <= 0.03 || hotelTable.z >= 0.97, "Player must not walk through Hotel coffee table");

    // Hospital examination bed at [-10.1, 17.5]
    const hospitalBed = resolvePlayerPosition(-10.1, 17.5, "Hospital");
    assert.ok(hospitalBed.x >= -9.6 || hospitalBed.z >= 18.5, "Player must not walk through Hospital bed");

    // Bank magazine table at [-20.6, 0.0]
    const bankTable = resolvePlayerPosition(-20.6, 0.0, "Bank");
    assert.ok(bankTable.x <= -20.87 || bankTable.x >= -20.33 || Math.abs(bankTable.z) >= 0.47, "Player must not walk through Bank table");

    // Library West study table at [17.6, 0.25]
    const libTable = resolvePlayerPosition(17.6, 0.25, "Library");
    assert.ok(libTable.x >= 18.35 || libTable.z <= -0.15 || libTable.z >= 0.65, "Player must not walk through Library study table");

    // Police Station waiting coffee table at [3.2, 18.3]
    const policeTable = resolvePlayerPosition(3.2, 18.3, "PoliceStation");
    assert.ok(policeTable.x >= 3.47 || policeTable.z <= 17.83 || policeTable.z >= 18.77, "Player must not walk through Police Station table");

    // All 13 indoor rooms must have collision definitions
    assert.equal(Object.keys(INDOOR_COLLISIONS).length, 13);
  });

  it("prevents rear-wall doorway teleportation on Education & Community District buildings", () => {
    // Language School is centered at x = -22.0, z = 38.0, halfD = 3.5 (z in [34.5, 41.5])
    // Approaching from the NORTH (rear wall at z = 41.8) must push player NORTH (z >= 42.0), NEVER teleport to front (z = 34.4)!
    const rearApproach = resolvePlayerPosition(-22.0, 41.8, "outside");
    assert.ok(
      rearApproach.z >= 41.9,
      `Approaching North rear wall must push player North (>= 41.9), not teleport South! Got z=${rearApproach.z}`
    );

    // Approaching from the SOUTH front doorway at z = 34.45 should stop gently at door face (34.4)
    const frontApproach = resolvePlayerPosition(-22.0, 34.45, "outside");
    assert.ok(frontApproach.z <= 34.41 && frontApproach.z >= 33.9, `Front doorway approach must stop cleanly at step, got z=${frontApproach.z}`);
  });
});

describe("Issue #4.3 — NPC Dialogue Escape & Stable Focus Trap", () => {
  it("keeps onClose in a ref and listens in capture phase so Escape always closes dialogue reliably", () => {
    const hookSource = fs.readFileSync(path.join(rootDir, "src/hooks/useFocusTrap.js"), "utf8");
    assert.ok(hookSource.includes("onCloseRef"), "useFocusTrap must keep onClose in a ref to avoid restarting on re-renders");
    assert.ok(hookSource.includes('window.addEventListener("keydown", handleKeyDown, true)'), "useFocusTrap must capture Escape reliably");
    assert.ok(hookSource.includes('e.key === "Escape" || e.code === "Escape"'), "useFocusTrap must handle Escape key and code");
    assert.ok(hookSource.includes("e.stopPropagation()"), "useFocusTrap must stop propagation on Escape");
  });
});

describe("Issue #4.4 — NPC Replies Relevant to User's Actual Question", () => {
  it("embeds direct question relevance rules in both English and Korean NPC system prompts", () => {
    const promptEn = buildNPCSystemPrompt({
      npcName: "Shop Seller",
      activeMission: { title: "Shop Mission", goal: "Buy 2 bottles of water." },
      learningLanguage: "en"
    });
    assert.match(promptEn, /DIRECT QUESTION RELEVANCE/i);
    assert.match(promptEn, /NEVER invent, force, or steer the conversation toward mission objectives/i);

    const promptKo = buildNPCSystemPrompt({
      npcName: "Shop Seller",
      activeMission: { title: "상점 미션", goal: "생수 2병을 구매하세요." },
      learningLanguage: "ko"
    });
    assert.match(promptKo, /질문 관련성 최우선 규칙/);
    assert.match(promptKo, /미션 관련 내용을 억지로 끼워 맞추거나 지어내지 마세요/);
  });

  it("preserves relevant replies to legitimate facility questions instead of falsely triggering mission deflection", () => {
    const bankReply = "To open a new bank account, you will need your passport or national ID card and an initial deposit.";
    const plan = handleAIResponse({
      rawReply: bankReply,
      npcName: "Bank Employee",
      learningLanguage: "en",
      playerInput: "What do I need to open a bank account?"
    });
    assert.equal(plan.reply, bankReply, "Legitimate banking procedure question must NOT be hijacked by mission deflection");
    assert.equal(plan.sanitizerApplied, false);

    const libraryReply = "You just need a photo ID and your village address to apply for a library card.";
    const libPlan = handleAIResponse({
      rawReply: libraryReply,
      npcName: "Librarian",
      learningLanguage: "en",
      playerInput: "What do I need for a library card?"
    });
    assert.equal(libPlan.reply, libraryReply, "Legitimate library card question must NOT be hijacked");

    // Unrelated casual question must also pass through intact
    const weatherReply = "It's sunny and mild outside today! Great weather for a walk around the village.";
    const casualSanitized = sanitizeNPCResponse(weatherReply, {
      npcName: "Cafe Barista",
      learningLanguage: "en",
      playerInput: "How is the weather today?"
    });
    assert.equal(casualSanitized, weatherReply);
  });
});

describe("Issue #4.5 — Complete Audit of All 13 Building Entrances & Exits", () => {
  it("verifies every one of the 13 buildings has unobstructed exterior entrance, exterior exit spawn, interior spawn, NPC access, and interior exit", () => {
    assert.equal(BUILDING_ENTRANCE_EXIT_SPECS.length, 13, "Must audit all 13 buildings");

    for (const spec of BUILDING_ENTRANCE_EXIT_SPECS) {
      // 1. Exterior exit spawn must be collision-free
      const resolvedExtSpawn = resolvePlayerPosition(
        spec.exteriorExitSpawn.x,
        spec.exteriorExitSpawn.z,
        "outside"
      );
      const extSpawnDrift = Math.hypot(
        resolvedExtSpawn.x - spec.exteriorExitSpawn.x,
        resolvedExtSpawn.z - spec.exteriorExitSpawn.z
      );
      assert.ok(
        extSpawnDrift < 0.05,
        `${spec.location} exterior exit spawn (${spec.exteriorExitSpawn.x}, ${spec.exteriorExitSpawn.z}) collided! Drifted to (${resolvedExtSpawn.x}, ${resolvedExtSpawn.z})`
      );

      // 2. Player approaching exterior door trigger from outside must be able to trigger entry
      const resolvedExtTrigger = resolvePlayerPosition(
        spec.exteriorTrigger.x,
        spec.exteriorTrigger.z,
        "outside"
      );
      const distToExtDoor = Math.hypot(
        resolvedExtTrigger.x - spec.exteriorTrigger.x,
        resolvedExtTrigger.z - spec.exteriorTrigger.z
      );
      assert.ok(
        distToExtDoor < spec.exteriorTrigger.radius,
        `${spec.location} exterior entrance unreachable: closest valid point (${resolvedExtTrigger.x}, ${resolvedExtTrigger.z}) is ${distToExtDoor.toFixed(2)}m away (radius ${spec.exteriorTrigger.radius}m)`
      );

      // 3. Interior spawn must be collision-free
      const resolvedIntSpawn = resolvePlayerPosition(
        spec.interiorSpawn.x,
        spec.interiorSpawn.z,
        spec.location
      );
      const intSpawnDrift = Math.hypot(
        resolvedIntSpawn.x - spec.interiorSpawn.x,
        resolvedIntSpawn.z - spec.interiorSpawn.z
      );
      assert.ok(
        intSpawnDrift < 0.05,
        `${spec.location} interior spawn (${spec.interiorSpawn.x}, ${spec.interiorSpawn.z}) collided! Drifted to (${resolvedIntSpawn.x}, ${resolvedIntSpawn.z})`
      );

      // 4. Interior exit trigger must be reachable from inside
      const resolvedIntExit = resolvePlayerPosition(
        spec.interiorExitTrigger.x,
        spec.interiorExitTrigger.z,
        spec.location
      );
      const distToIntExit = Math.hypot(
        resolvedIntExit.x - spec.interiorExitTrigger.x,
        resolvedIntExit.z - spec.interiorExitTrigger.z
      );
      const canTriggerExit =
        distToIntExit < spec.interiorExitTrigger.radius ||
        (typeof spec.interiorExitTrigger.minZ === "number" && resolvedIntExit.z > spec.interiorExitTrigger.minZ);
      assert.ok(
        canTriggerExit,
        `${spec.location} interior exit unreachable from (${resolvedIntExit.x}, ${resolvedIntExit.z})`
      );

      // 5. Interior NPC must be reachable within talk radius from a collision-free position
      const resolvedNearNpc = resolvePlayerPosition(spec.npc.x, spec.npc.z, spec.location);
      const distToNpc = Math.hypot(resolvedNearNpc.x - spec.npc.x, resolvedNearNpc.z - spec.npc.z);
      assert.ok(
        distToNpc < spec.npc.radius,
        `${spec.location} NPC ${spec.npc.name} unreachable: closest valid spot is ${distToNpc.toFixed(2)}m away (radius ${spec.npc.radius}m)`
      );
    }
  });

  it("verifies all 10 Shop 3D items remain reachable after adding Shop counter collision", () => {
    for (const item of DEFAULT_SHOP_3D_ITEMS) {
      const [ix, , iz] = item.position;
      const standing = resolvePlayerPosition(ix, iz, "Shop");
      const dist = Math.hypot(standing.x - ix, standing.z - iz);
      assert.ok(
        dist < 1.35,
        `Shop item ${item.instanceId} at (${ix}, ${iz}) must be reachable within 1.35m, got ${dist.toFixed(2)}m`
      );
    }
  });
});

describe("Issue #5 — Complete Shop Item Return Mechanic", () => {
  it("decreases inventory count immutably and removes keys at zero", () => {
    const inv = { water_bottle: 2, apple: 1 };
    const after1 = removeItemFromInventory(inv, "water_bottle", 1);
    assert.equal(inv.water_bottle, 2, "Original inventory must not be mutated");
    assert.equal(after1.water_bottle, 1);
    assert.equal(after1.apple, 1);

    const after2 = removeItemFromInventory(after1, "apple", 1);
    assert.equal("apple" in after2, false, "Item key must be deleted when quantity hits 0");
    assert.equal(getItemCount(after2, "apple"), 0);

    // Removing non-existent or invalid item is a safe no-op
    assert.deepEqual(removeItemFromInventory(after2, "bread", 1), after2);
    assert.deepEqual(removeItemFromInventory(after2, null, 1), after2);
    assert.deepEqual(removeItemFromInventory(after2, "water_bottle", 0), after2);
  });

  it("Scenario: pick up 3 water bottles, return 1 -> inventory has exactly 2, re-pickup -> 3 with zero duplicates", () => {
    const water1 = DEFAULT_SHOP_3D_ITEMS.find((i) => i.instanceId === "shop_water_1");
    const water2 = DEFAULT_SHOP_3D_ITEMS.find((i) => i.instanceId === "shop_water_2");
    const water3 = DEFAULT_SHOP_3D_ITEMS.find((i) => i.instanceId === "shop_water_3");

    let state = { inventory: {}, collectedItemIds: [] };

    // 1. Pick up 3 water bottles
    for (const bottle of [water1, water2, water3]) {
      const res = collectShopItem({
        inventory: state.inventory,
        collectedItemIds: state.collectedItemIds,
        item: bottle
      });
      assert.equal(res.success, true);
      state = { inventory: res.inventory, collectedItemIds: res.collectedItemIds };
    }

    assert.equal(state.inventory.water_bottle, 3);
    assert.equal(state.collectedItemIds.length, 3);

    // 2. Return 1 water bottle to shelf
    const ret1 = returnItemToShelf({
      inventory: state.inventory,
      collectedItemIds: state.collectedItemIds,
      itemId: "water_bottle"
    });
    assert.equal(ret1.success, true);
    assert.equal(ret1.inventory.water_bottle, 2, "Returning 1 of 3 water bottles must leave exactly 2");
    assert.equal(ret1.collectedItemIds.length, 2, "collectedItemIds must contain 2 remaining instances");
    assert.equal(ret1.restoredInstanceId, "shop_water_3", "LIFO should restore shop_water_3 first");
    assert.equal(
      isItemAlreadyCollected(ret1.collectedItemIds, "shop_water_3"),
      false,
      "Returned physical bottle must be available for pickup on the shelf again"
    );
    state = { inventory: ret1.inventory, collectedItemIds: ret1.collectedItemIds };

    // 3. Pick up the returned bottle again -> must become 3 with NO duplicates
    const rePickup = collectShopItem({
      inventory: state.inventory,
      collectedItemIds: state.collectedItemIds,
      item: water3
    });
    assert.equal(rePickup.success, true);
    assert.equal(rePickup.inventory.water_bottle, 3, "Re-picking up returned bottle must yield exactly 3");
    assert.equal(rePickup.collectedItemIds.length, 3);
    assert.equal(new Set(rePickup.collectedItemIds).size, 3, "collectedItemIds must have zero duplicate IDs");
    state = { inventory: rePickup.inventory, collectedItemIds: rePickup.collectedItemIds };

    // 4. Attempting to double-collect the same bottle must fail idempotently
    const dupPickup = collectShopItem({
      inventory: state.inventory,
      collectedItemIds: state.collectedItemIds,
      item: water3
    });
    assert.equal(dupPickup.success, false);
    assert.equal(dupPickup.reason, "already_collected");
    assert.equal(dupPickup.inventory.water_bottle, 3, "Duplicate pickup must not increment count");
  });

  it("supports returning extra items so mission evaluation reflects the updated exact inventory", () => {
    const mission = {
      id: "shop_001",
      requiredItems: { water_bottle: 2, apple: 1 }
    };

    const itemsToGrab = [
      "shop_water_1",
      "shop_water_2",
      "shop_water_3", // extra water
      "shop_apple_1",
      "shop_bread_1"  // unrequested extra bread
    ];

    let state = { inventory: {}, collectedItemIds: [] };
    for (const id of itemsToGrab) {
      const item = DEFAULT_SHOP_3D_ITEMS.find((i) => i.instanceId === id);
      const res = collectShopItem({ ...state, item });
      state = { inventory: res.inventory, collectedItemIds: res.collectedItemIds };
    }

    // Before returning extras: hasExtraItems is true
    const beforeEval = validateMissionInventory(mission, state.inventory, "en");
    assert.equal(beforeEval.isComplete, true);
    assert.equal(beforeEval.hasExtraItems, true);
    assert.equal(beforeEval.excessItems.water_bottle, 1);
    assert.equal(beforeEval.excessItems.bread, 1);

    // Return 1 water_bottle and 1 bread
    const r1 = returnItemToShelf({ ...state, itemId: "water_bottle" });
    assert.equal(r1.success, true);
    state = { inventory: r1.inventory, collectedItemIds: r1.collectedItemIds };

    const r2 = returnItemToShelf({ ...state, itemId: "bread" });
    assert.equal(r2.success, true);
    state = { inventory: r2.inventory, collectedItemIds: r2.collectedItemIds };

    assert.equal(state.inventory.water_bottle, 2);
    assert.equal(state.inventory.apple, 1);
    assert.equal("bread" in state.inventory, false);

    // After returning extras: exact mission match!
    const afterEval = validateMissionInventory(mission, state.inventory, "en");
    assert.equal(afterEval.isComplete, true);
    assert.equal(afterEval.hasExtraItems, false);
    assert.deepEqual(afterEval.excessItems, {});
  });

  it("supports returning to a specific shelf instanceId and rejects invalid returns cleanly", () => {
    const w1 = DEFAULT_SHOP_3D_ITEMS.find((i) => i.instanceId === "shop_water_1");
    const w2 = DEFAULT_SHOP_3D_ITEMS.find((i) => i.instanceId === "shop_water_2");

    let state = { inventory: {}, collectedItemIds: [] };
    state = collectShopItem({ ...state, item: w1 });
    state = collectShopItem({ ...state, item: w2 });

    // Return specific slot shop_water_1
    const retSpecific = returnItemToShelf({
      inventory: state.inventory,
      collectedItemIds: state.collectedItemIds,
      itemId: "water_bottle",
      instanceId: "shop_water_1"
    });
    assert.equal(retSpecific.success, true);
    assert.equal(retSpecific.restoredInstanceId, "shop_water_1");
    assert.deepEqual(retSpecific.collectedItemIds, ["shop_water_2"]);
    assert.equal(retSpecific.inventory.water_bottle, 1);

    // Trying to return shop_water_1 a second time fails cleanly
    const retAgain = returnItemToShelf({
      inventory: retSpecific.inventory,
      collectedItemIds: retSpecific.collectedItemIds,
      itemId: "water_bottle",
      instanceId: "shop_water_1"
    });
    assert.equal(retAgain.success, false);
    assert.equal(retAgain.reason, "instance_not_collected");
    assert.equal(retAgain.inventory.water_bottle, 1);

    // Trying to return an item not in inventory fails cleanly
    const retMissing = returnItemToShelf({
      inventory: retSpecific.inventory,
      collectedItemIds: retSpecific.collectedItemIds,
      itemId: "milk"
    });
    assert.equal(retMissing.success, false);
    assert.equal(retMissing.reason, "not_in_inventory");
  });

  it("detects nearest returnable empty shelf slot only when player holds that item type", () => {
    const collected = ["shop_water_1", "shop_apple_1"];
    const inv = { water_bottle: 1 }; // holds water, does NOT hold apple

    // Near shop_water_1 at [-1.8, 0.72, -0.7]
    const nearWater = findNearestReturnableShelfSlot({
      playerX: -1.5,
      playerZ: -0.7,
      collectedItemIds: collected,
      inventory: inv
    });
    assert.equal(nearWater?.instanceId, "shop_water_1");

    // Near shop_apple_1 at [1.8, 0.72, -0.7], but player has 0 apples in inventory
    const nearApple = findNearestReturnableShelfSlot({
      playerX: 1.5,
      playerZ: -0.7,
      collectedItemIds: collected,
      inventory: inv
    });
    assert.equal(nearApple, null, "Must not suggest returning an item the player does not hold");
  });

  it("provides complete bilingual EN/KO labels and UI controls for desktop and mobile return interactions", () => {
    assert.equal(t("hud.returnBtn", {}, "en"), "Return");
    assert.equal(t("hud.returnBtn", {}, "ko"), "반납");
    assert.match(t("inventory.returnToast", { icon: "💧", name: "Water Bottle" }, "en"), /Returned/i);
    assert.match(t("inventory.returnToast", { icon: "💧", name: "생수" }, "ko"), /선반에 돌려놓음/);
    assert.match(t("prompts.returnItem", { item: "Water Bottle" }, "en"), /Press R/i);
    assert.match(t("prompts.returnItem", { item: "생수" }, "ko"), /R 키/);

    const appSource = fs.readFileSync(path.join(rootDir, "src/App.jsx"), "utf8");
    const mobileSource = fs.readFileSync(path.join(rootDir, "src/components/ui/MobileActionButtons.jsx"), "utf8");
    const playerSource = fs.readFileSync(path.join(rootDir, "src/components/r3f/Player.jsx"), "utf8");
    const shopSource = fs.readFileSync(path.join(rootDir, "src/components/r3f/Shop.jsx"), "utf8");

    assert.ok(appSource.includes("data-return-item="), "Shop Backpack UI must render Return button per item");
    assert.ok(appSource.includes("data-return-prompt="), "App.jsx must render spatial Return prompt near empty shelf");
    assert.ok(mobileSource.includes("mobile-btn-return"), "MobileActionButtons must include touch Return button");
    assert.ok(playerSource.includes('"KeyR"'), "Player.jsx must bind R key for returning items to shelf");
    assert.ok(shopSource.includes("ReturnSlotIndicator3D"), "Shop.jsx must render 3D visual indicator for returnable shelf slots");
  });
});
