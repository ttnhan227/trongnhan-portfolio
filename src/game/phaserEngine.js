import Phaser from "phaser";
import {
  BUILDINGS,
  ROOM_NAMES,
  TILE,
  blocked,
  createInteriorEntities,
  findPath,
  spawn,
} from "./world";

const TILESET_KEYS = [
  ["TilesetFloor", "/styles/village/tilesets/TilesetFloor.png"],
  ["TilesetWater", "/styles/village/tilesets/TilesetWater.png"],
  ["TilesetHouse", "/styles/village/tilesets/TilesetHouse.png"],
  ["TilesetNature", "/styles/village/tilesets/TilesetNature.png"],
  ["TilesetElement", "/styles/village/tilesets/TilesetElement.png"],
  ["TilesetInteriorFloor", "/styles/village/tilesets/TilesetInteriorFloor.png"],
];

function getProp(obj, name) {
  return obj.properties?.find((p) => p.name === name)?.value;
}

class VillageScene extends Phaser.Scene {
  constructor(controller) {
    super({ key: "VillageScene" });
    this.ctrl = controller;
    this.map = null;
    this.tileLayers = [];
    this.signObjects = [];
    this.npcSprite = null;
    this.catSprite = null;
    this.playerSprite = null;
    this.promptContainer = null;
    this.targetMarker = null;
    this.nightOverlay = null;
    this.fireflies = [];
    this.sceneData = null;
  }

  preload() {
    this.load.on("progress", (v) =>
      this.ctrl.events.loading?.(Math.min(0.95, v)),
    );
    this.load.on("loaderror", () =>
      this.ctrl.events.error?.("Could not load village map assets."),
    );

    this.load.tilemapTiledJSON("village", "/styles/maps/village.json");
    this.load.tilemapTiledJSON("interior", "/styles/maps/interior.json");

    for (const [key, url] of TILESET_KEYS) {
      this.load.image(key, url);
    }

    this.load.spritesheet("player", "/styles/village/sprites/Villager.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet("npc", "/styles/village/sprites/Inspector.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet("cat", "/styles/village/sprites/Cat.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
  }

  create() {
    this.createAnimations();
    this.loadArea(this.ctrl.sceneId, this.ctrl.player.x, this.ctrl.player.y);

    this.input.on("pointerdown", (pointer) => {
      if (this.ctrl.paused || !this.ctrl.ready) return;
      this.ctrl.canvas?.focus({ preventScroll: true });
      this.ctrl.handleTap({ x: pointer.worldX, y: pointer.worldY });
    });

    this.ctrl.ready = true;
    this.ctrl.canvas = this.game.canvas;
    if (this.ctrl.canvas) {
      this.ctrl.canvas.className = "game-canvas";
      this.ctrl.canvas.tabIndex = 0;
    }
    this.ctrl.canvas?.focus({ preventScroll: true });
    this.ctrl.emit(true);
    this.ctrl.events.loading?.(1);
  }

  createAnimations() {
    if (this.anims.exists("walk-down")) return;
    const dirs = [
      ["walk-down", [0, 4, 8, 12]],
      ["walk-up", [1, 5, 9, 13]],
      ["walk-left", [2, 6, 10, 14]],
      ["walk-right", [3, 7, 11, 15]],
    ];
    for (const [key, frames] of dirs) {
      this.anims.create({
        key,
        frames: frames.map((frame) => ({ key: "player", frame })),
        frameRate: 8,
        repeat: -1,
      });
    }
    this.anims.create({
      key: "cat-walk",
      frames: [
        { key: "cat", frame: 0 },
        { key: "cat", frame: 1 },
      ],
      frameRate: 4,
      repeat: -1,
    });
  }

  clearArea() {
    for (const l of this.tileLayers) l.destroy();
    this.tileLayers = [];
    for (const s of this.signObjects) s.destroy();
    this.signObjects = [];
    this.map?.destroy();
    this.map = null;
    this.playerShadow?.destroy();
    this.playerSprite?.destroy();
    this.npcSprite?.destroy();
    this.catSprite?.destroy();
    this.promptContainer?.destroy();
    this.targetMarker?.destroy();
    this.nightOverlay?.destroy();
    for (const f of this.fireflies) f.destroy();
    this.fireflies = [];
  }

  loadArea(id, px, py) {
    this.clearArea();
    const isVillage = id === "village";
    const mapKey = isVillage ? "village" : "interior";
    const map = this.make.tilemap({ key: mapKey });
    this.map = map;

    const tilesets = TILESET_KEYS.map(([key]) => map.addTilesetImage(key, key));

    const layerNames = isVillage
      ? ["ground", "paths", "water", "bridge", "buildings", "props"]
      : ["ground", "walls", "props"];

    layerNames.forEach((name, idx) => {
      const layer = map.createLayer(name, tilesets, 0, 0);
      if (layer) {
        layer.setDepth(idx * 2);
        this.tileLayers.push(layer);
      }
    });

    // Extract collisions from Tiled object layer
    const collisionLayer = map.getObjectLayer("collision");
    const obstacles = (collisionLayer?.objects || []).map((o) => ({
      x: o.x,
      y: o.y,
      w: o.width,
      h: o.height,
    }));

    // Extract interactables from Tiled object layer (village) or interior definitions
    let entities = [];
    if (isVillage) {
      const interactLayer = map.getObjectLayer("interactables");
      entities = (interactLayer?.objects || []).map((o) => ({
        id: getProp(o, "id") || o.name,
        name: o.name,
        type: o.type || "content",
        x: o.x,
        y: o.y,
      }));
    } else {
      entities = createInteriorEntities(id);
    }

    this.sceneData = {
      id,
      width: map.width,
      height: map.height,
      obstacles,
      entities,
    };
    this.ctrl.sceneData = this.sceneData;

    // Validate player position against collisions
    if (blocked(this.sceneData, px, py)) {
      this.ctrl.player.x = isVillage ? spawn.x : 7.5 * TILE;
      this.ctrl.player.y = isVillage ? spawn.y : 9.5 * TILE;
    } else {
      this.ctrl.player.x = px;
      this.ctrl.player.y = py;
    }

    // Contact shadow + Player sprite
    this.playerShadow = this.add
      .ellipse(this.ctrl.player.x, this.ctrl.player.y + 1, 10, 4, 0x12251f, 0.55)
      .setDepth(18);
    this.playerSprite = this.add
      .sprite(this.ctrl.player.x, this.ctrl.player.y, "player", 0)
      .setOrigin(0.5, 0.9)
      .setDepth(20);

    // Village Cat companion
    if (isVillage || this.ctrl.catFollowing) {
      this.ctrl.cat = {
        x: Math.max(24, this.ctrl.player.x - 18),
        y: Math.min(map.heightInPixels - 16, this.ctrl.player.y + 4),
      };
      this.catSprite = this.add
        .sprite(this.ctrl.cat.x, this.ctrl.cat.y, "cat", 0)
        .setOrigin(0.5, 0.85)
        .setDepth(19);
      if (!this.ctrl.reduced) this.catSprite.play("cat-walk");
    }

    // Nhân NPC inside his Workshop
    if (id === "about") {
      this.npcSprite = this.add
        .sprite(5.5 * TILE, 4.6 * TILE, "npc", 0)
        .setOrigin(0.5, 0.9)
        .setDepth(19);
    }

    // Crisp wooden building sign plaques in village
    if (isVillage) {
      this.buildBuildingSigns();
    }

    // Floating [E] interaction prompt badge
    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0x12251f, 1);
    badgeBg.fillRect(-9, -7, 18, 13);
    badgeBg.fillStyle(0xe7cb86, 1);
    badgeBg.fillRect(-8, -6, 16, 11);
    badgeBg.fillStyle(0x20372a, 1);
    badgeBg.fillRect(-7, -5, 14, 9);
    badgeBg.fillStyle(0xe7cb86, 1);
    badgeBg.fillTriangle(-2, 5, 2, 5, 0, 8);
    const badgeText = this.add
      .text(0, -1, "E", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "8px",
        color: "#f3e8bd",
        resolution: 2,
      })
      .setOrigin(0.5, 0.5);
    this.promptContainer = this.add
      .container(0, 0, [badgeBg, badgeText])
      .setDepth(45)
      .setVisible(false);

    // Click-to-walk target ring
    this.targetMarker = this.add
      .rectangle(0, 0, 8, 8)
      .setStrokeStyle(1, 0xe7cb86, 1)
      .setFillStyle(0x20372a, 0.35)
      .setDepth(17)
      .setVisible(false);

    // Night atmosphere overlay
    this.nightOverlay = this.add
      .rectangle(
        map.widthInPixels / 2,
        map.heightInPixels / 2,
        map.widthInPixels + 64,
        map.heightInPixels + 64,
        0x0c1b28,
        0.42,
      )
      .setDepth(50)
      .setVisible(this.ctrl.night);

    // Subtle ambient fireflies
    if (!this.ctrl.reduced) {
      for (let i = 0; i < 8; i++) {
        const fx = 24 + ((i * 53) % (map.widthInPixels - 48));
        const fy = 24 + ((i * 37) % (map.heightInPixels - 48));
        const dot = this.add
          .rectangle(fx, fy, 2, 2, 0xe7cb86, 0.85)
          .setDepth(51);
        dot.setData("baseX", fx);
        dot.setData("baseY", fy);
        dot.setData("phase", i * 1.1);
        this.fireflies.push(dot);
      }
    }

    // Camera setup: crisp pixel-locked centering for compact 24x18 village or 15x12 room
    const cam = this.cameras.main;
    cam.setRoundPixels(true);
    if (isVillage) {
      cam.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
      cam.setZoom(1);
      cam.startFollow(this.playerSprite, true, 0.14, 0.14);
    } else {
      cam.stopFollow();
      cam.removeBounds();
      cam.setZoom(1.35);
      cam.centerOn(map.widthInPixels / 2, map.heightInPixels / 2);
    }
  }

  buildBuildingSigns() {
    for (const b of BUILDINGS) {
      const isVisited = this.ctrl.visited.has(b.id);
      const isWorkshop = b.id === "about";
      const cx = (b.x + b.w / 2) * TILE;
      const cy = b.y * TILE - 7;

      const label = this.add
        .text(0, 0, b.label, {
          fontFamily: "Silkscreen, monospace",
          fontSize: "7px",
          color: isWorkshop || isVisited ? "#e7cb86" : "#f3e8bd",
          resolution: 2,
        })
        .setOrigin(0.5, 0.5);

      const padX = 5;
      const bw = Math.ceil(label.width) + padX * 2;
      const bh = 11;
      const g = this.add.graphics();
      g.fillStyle(0x12251f, 0.95);
      g.fillRect(-bw / 2 - 1, -bh / 2 - 1, bw + 2, bh + 2);
      g.fillStyle(isWorkshop || isVisited ? 0xe7cb86 : 0xa58161, 1);
      g.fillRect(-bw / 2, -bh / 2, bw, bh);
      g.fillStyle(0x20372a, 1);
      g.fillRect(-bw / 2 + 1, -bh / 2 + 1, bw - 2, bh - 2);

      const container = this.add.container(Math.round(cx), Math.round(cy), [
        g,
        label,
      ]);
      container.setDepth(35);
      this.signObjects.push(container);
    }
  }

  refreshSigns() {
    if (this.ctrl.sceneId !== "village") return;
    for (const s of this.signObjects) s.destroy();
    this.signObjects = [];
    this.buildBuildingSigns();
  }

  update(time, delta) {
    if (!this.ctrl.ready || !this.sceneData) return;
    const dt = Math.min(0.04, delta / 1000);
    this.ctrl.time += dt;

    if (this.nightOverlay) {
      this.nightOverlay.setVisible(this.ctrl.night);
    }

    if (!this.ctrl.paused) {
      this.ctrl.stepUpdate(dt);
    }

    // Sync player sprite & animation
    const p = this.ctrl.player;
    this.playerSprite.setPosition(Math.round(p.x), Math.round(p.y));
    this.playerShadow.setPosition(Math.round(p.x), Math.round(p.y) + 1);
    this.playerSprite.setDepth(18 + Math.floor(p.y / 16));

    const idleFrames = { down: 0, up: 1, left: 2, right: 3 };
    if (this.ctrl.walking && !this.ctrl.paused) {
      this.playerSprite.anims.play(`walk-${p.direction}`, true);
    } else {
      this.playerSprite.anims.stop();
      this.playerSprite.setFrame(idleFrames[p.direction] ?? 0);
    }

    // Sync cat sprite
    if (this.catSprite) {
      this.catSprite.setPosition(
        Math.round(this.ctrl.cat.x),
        Math.round(this.ctrl.cat.y),
      );
      this.catSprite.setDepth(18 + Math.floor(this.ctrl.cat.y / 16));
    }

    // Sync floating [E] interaction badge
    if (this.ctrl.near && !this.ctrl.paused) {
      const bob = this.ctrl.reduced ? 0 : Math.round(Math.sin(this.ctrl.time * 5) * 1.5);
      this.promptContainer
        .setPosition(Math.round(this.ctrl.near.x), Math.round(this.ctrl.near.y) - 22 + bob)
        .setVisible(true);
    } else {
      this.promptContainer.setVisible(false);
    }

    // Target click marker
    if (this.ctrl.targetLife > 0) {
      this.ctrl.targetLife = Math.max(0, this.ctrl.targetLife - dt);
      this.targetMarker
        .setPosition(Math.round(this.ctrl.targetPoint.x), Math.round(this.ctrl.targetPoint.y))
        .setAlpha(this.ctrl.targetLife)
        .setVisible(true);
    } else {
      this.targetMarker.setVisible(false);
    }

    // Ambient fireflies
    for (const dot of this.fireflies) {
      const phase = dot.getData("phase");
      const bx = dot.getData("baseX");
      const by = dot.getData("baseY");
      dot.setPosition(
        bx + Math.sin(this.ctrl.time * 0.9 + phase) * 8,
        by + Math.cos(this.ctrl.time * 1.2 + phase) * 6,
      );
      const glow = 0.25 + 0.75 * Math.max(0, Math.sin(this.ctrl.time * 2 + phase));
      dot.setAlpha(this.ctrl.night ? glow : glow * 0.35);
    }
  }
}

export class PhaserVillageController {
  constructor(container, events = {}, save = null) {
    this.container = container;
    this.events = events;
    this.sceneId = save?.scene in ROOM_NAMES ? save.scene : "village";
    this.player = {
      x: Number.isFinite(save?.position?.x) ? save.position.x : spawn.x,
      y: Number.isFinite(save?.position?.y) ? save.position.y : spawn.y,
      direction: "down",
    };
    this.cat = { x: this.player.x - 16, y: this.player.y + 4 };
    this.keys = new Set();
    this.path = [];
    this.tapEntity = null;
    this.targetPoint = { x: 0, y: 0 };
    this.targetLife = 0;
    this.time = 0;
    this.stepDist = 0;
    this.paused = false;
    this.night = false;
    this.ready = false;
    this.destroyed = false;
    this.walking = false;
    this.wasWalking = false;
    this.lastState = 0;
    this.lastEmittedHash = "";
    this.near = null;
    this.sceneData = null;
    this.visited = new Set(save?.visited || []);
    this.discovered = !!save?.secret;
    this.catFollowing = !!save?.cat;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.scene = new VillageScene(this);

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: 384,
      height: 288,
      backgroundColor: "#12251f",
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 384,
        height: 288,
      },
      scene: [this.scene],
      audio: { noAudio: true },
      banner: false,
    });

    this.canvas = this.game.canvas;
    if (this.canvas) {
      this.canvas.className = "game-canvas";
      this.canvas.tabIndex = 0;
      this.canvas.setAttribute(
        "aria-label",
        "Workshop Village. Move with arrows or WASD. Press E, Enter, or Space to interact. Tap to walk.",
      );
    }

    this.keydown = (e) => {
      if (this.paused || e.target.closest("button,a,input,dialog")) return;
      const key = e.key.toLowerCase();
      if (
        [
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
          "w",
          "a",
          "s",
          "d",
          " ",
          "enter",
          "e",
        ].includes(key)
      ) {
        e.preventDefault();
        if ([" ", "enter", "e"].includes(key)) {
          if (!e.repeat) this.interact();
        } else {
          this.keys.add(key);
          this.path = [];
        }
      }
    };
    this.keyup = (e) => {
      const k = e.key.toLowerCase();
      if (this.keys.delete(k) && this.keys.size === 0 && this.ready) {
        this.emit(true);
      }
    };
    this.blur = () => {
      this.keys.clear();
      this.path = [];
    };

    window.addEventListener("keydown", this.keydown);
    window.addEventListener("keyup", this.keyup);
    window.addEventListener("blur", this.blur);
  }

  destroy() {
    this.destroyed = true;
    window.removeEventListener("keydown", this.keydown);
    window.removeEventListener("keyup", this.keyup);
    window.removeEventListener("blur", this.blur);
    this.game?.destroy(true);
  }

  setPaused(v) {
    this.paused = v;
    this.keys.clear();
    this.path = [];
  }

  setInput(key, on) {
    if (on) {
      this.keys.add(key);
      this.path = [];
    } else {
      this.keys.delete(key);
    }
  }

  nearest() {
    if (!this.sceneData) return null;
    return this.sceneData.entities
      .map((e) => ({
        ...e,
        distance: Math.hypot(e.x - this.player.x, e.y - this.player.y),
      }))
      .sort((a, b) => a.distance - b.distance)[0];
  }

  handleTap(target) {
    if (!this.sceneData) return;
    const hit = this.sceneData.entities.find(
      (e) => Math.hypot(e.x - target.x, e.y - target.y) < 20,
    );
    if (hit && Math.hypot(hit.x - this.player.x, hit.y - this.player.y) < 28) {
      this.interact(hit);
      return;
    }
    this.path = findPath(
      this.sceneData,
      this.player,
      hit ? { x: hit.x, y: hit.y + 8 } : target,
    );
    this.tapEntity = hit || null;
    if (this.path.length) {
      this.targetPoint = { x: target.x, y: target.y };
      this.targetLife = 0.9;
    }
  }

  interact(entity = this.nearest()) {
    if (
      !entity ||
      Math.hypot(entity.x - this.player.x, entity.y - this.player.y) > 30
    ) {
      return;
    }
    this.events.sound?.("select");
    if (entity.type === "door") {
      this.enter(entity.id);
      return;
    }
    if (entity.type === "exit") {
      this.enter("village");
      return;
    }
    if (entity.type === "secret") {
      if (!this.discovered) {
        this.discovered = true;
        this.events.achievement?.(
          "Off the beaten path",
          "You found the old computer.",
        );
        this.events.sound?.("complete");
      }
      this.catFollowing = true;
    }
    if (
      ["groundwork", "recon-qa", "tenvora", "logiflow"].includes(entity.id)
    ) {
      const first = !this.visited.has(entity.id);
      this.visited.add(entity.id);
      this.scene.refreshSigns();
      if (first && this.visited.size === 4) {
        this.events.achievement?.(
          "Whole village explored",
          "All four projects discovered.",
        );
        this.events.sound?.("complete");
      }
    }
    this.emit(true);
    this.events.interact?.(entity.id);
  }

  enter(id) {
    this.keys.clear();
    this.path = [];
    this.events.transition?.(id);
    this.events.sound?.("door");
    let nx, ny;
    if (id === "village") {
      const building = BUILDINGS.find((b) => b.id === this.sceneId);
      nx = building ? building.doorX * TILE : spawn.x;
      ny = building ? (building.doorY + 0.5) * TILE : spawn.y;
      this.player.direction = "down";
    } else {
      nx = 7.5 * TILE;
      ny = 9.5 * TILE;
      this.player.direction = "up";
    }
    this.sceneId = id;
    if (!this.reduced) {
      this.scene.cameras.main.fadeIn(180, 18, 37, 31);
    }
    this.scene.loadArea(id, nx, ny);
    this.emit(true);
  }

  stepUpdate(dt) {
    let dx =
      (this.keys.has("d") || this.keys.has("arrowright") ? 1 : 0) -
      (this.keys.has("a") || this.keys.has("arrowleft") ? 1 : 0);
    let dy =
      (this.keys.has("s") || this.keys.has("arrowdown") ? 1 : 0) -
      (this.keys.has("w") || this.keys.has("arrowup") ? 1 : 0);

    if (!dx && !dy && this.path.length) {
      const next = this.path[0];
      const dist = Math.hypot(next.x - this.player.x, next.y - this.player.y);
      if (dist < 2.5) {
        this.path.shift();
        if (!this.path.length && this.tapEntity) {
          const target = this.tapEntity;
          this.tapEntity = null;
          this.interact(target);
        }
      } else {
        dx = (next.x - this.player.x) / dist;
        dy = (next.y - this.player.y) / dist;
      }
    }

    const mag = Math.hypot(dx, dy);
    this.walking = mag > 0;
    if (mag) {
      const speed = 64; // crisp, responsive walk (~5s across the 24-tile village!)
      dx = (dx / mag) * speed * dt;
      dy = (dy / mag) * speed * dt;
      let moved = false;
      if (!blocked(this.sceneData, this.player.x + dx, this.player.y)) {
        this.player.x += dx;
        moved = true;
      }
      if (!blocked(this.sceneData, this.player.x, this.player.y + dy)) {
        this.player.y += dy;
        moved = true;
      }
      if (Math.abs(dx) > Math.abs(dy)) {
        this.player.direction = dx > 0 ? "right" : "left";
      } else {
        this.player.direction = dy > 0 ? "down" : "up";
      }
      if (moved) {
        this.stepDist += Math.hypot(dx, dy);
        if (this.stepDist > 12) {
          this.stepDist = 0;
          this.events.sound?.("step");
        }
      } else {
        this.path = [];
      }
    }

    // Companion cat follow / gentle wander
    const catDist = Math.hypot(
      this.cat.x - this.player.x,
      this.cat.y - this.player.y,
    );
    if (this.catFollowing && catDist > 22) {
      const step = Math.min(catDist - 18, dt * 42);
      const cx = this.cat.x + ((this.player.x - this.cat.x) / catDist) * step;
      const cy = this.cat.y + ((this.player.y - this.cat.y) / catDist) * step;
      if (!blocked(this.sceneData, cx, cy)) {
        this.cat.x = cx;
        this.cat.y = cy;
      }
    } else if (!this.catFollowing && this.sceneId === "village" && !this.reduced) {
      const cx = this.cat.x + Math.sin(this.time / 2.6) * dt * 8;
      const cy = this.cat.y + Math.cos(this.time / 4.2) * dt * 8;
      if (!blocked(this.sceneData, cx, cy)) {
        this.cat.x = cx;
        this.cat.y = cy;
      }
    }

    // Emit state immediately on stop, or throttled every 150ms
    if (this.wasWalking && !this.walking) {
      this.emit(true);
    } else if (this.time - this.lastState > 0.15) {
      this.lastState = this.time;
      this.emit(false);
    }
    this.wasWalking = this.walking;
  }

  emit(force = false) {
    const near = this.nearest();
    this.near = near?.distance < 30 ? near : null;
    const rx = Math.round(this.player.x);
    const ry = Math.round(this.player.y);
    const hash = `${this.sceneId}:${rx},${ry}:${this.near?.id || ""}:${this.visited.size}:${this.discovered}:${this.catFollowing}`;
    if (!force && hash === this.lastEmittedHash) return;
    this.lastEmittedHash = hash;
    this.events.state?.({
      scene: this.sceneId,
      place: ROOM_NAMES[this.sceneId],
      near: this.near,
      visited: [...this.visited],
      secret: this.discovered,
      cat: this.catFollowing,
      position: { x: rx, y: ry },
      forceSave: force,
    });
  }
}
