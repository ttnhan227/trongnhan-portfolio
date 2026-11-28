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
    this.groundShadows = [];
    this.nightLights = [];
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
    this.load.spritesheet("npc-groundwork", "/styles/village/sprites/OldMan.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet("npc-recon-qa", "/styles/village/sprites/NinjaBlue.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet("npc-tenvora", "/styles/village/sprites/Woman.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
    this.load.spritesheet("npc-logiflow", "/styles/village/sprites/Samurai.png", {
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
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.ctrl.handleTap({ x: worldPt.x, y: worldPt.y });
    });

    this.scale.on("resize", (gameSize) => {
      this.applyCameraLayout(gameSize.width, gameSize.height);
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
    for (const sh of this.groundShadows) sh.destroy();
    this.groundShadows = [];
    for (const nl of this.nightLights) nl.destroy();
    this.nightLights = [];
    this.map?.destroy();
    this.map = null;
    this.playerShadow?.destroy();
    this.catShadow?.destroy();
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
      .ellipse(this.ctrl.player.x, this.ctrl.player.y + 1, 10, 4, 0x162417, 0.42)
      .setDepth(18);
    this.playerSprite = this.add
      .sprite(this.ctrl.player.x, this.ctrl.player.y, "player", 0)
      .setOrigin(0.5, 0.9)
      .setDepth(20);

    // Village Cat companion + subtle contact shadow
    if (isVillage || this.ctrl.catFollowing) {
      this.ctrl.cat = {
        x: Math.max(24, this.ctrl.player.x - 18),
        y: Math.min(map.heightInPixels - 16, this.ctrl.player.y + 4),
      };
      this.catShadow = this.add
        .ellipse(this.ctrl.cat.x, this.ctrl.cat.y + 1, 9, 3, 0x162417, 0.36)
        .setDepth(18);
      this.catSprite = this.add
        .sprite(this.ctrl.cat.x, this.ctrl.cat.y, "cat", 0)
        .setOrigin(0.5, 0.85)
        .setDepth(19);
      if (!this.ctrl.reduced) this.catSprite.play("cat-walk");
    }

    // Room NPCs inside Nhân's Workshop and all 4 project buildings (+ ground contact shadows)
    if (id === "about") {
      this.groundShadows.push(
        this.add
          .ellipse(5.5 * TILE, 4.6 * TILE + 1, 10, 4, 0x1a1510, 0.38)
          .setDepth(18),
      );
      this.npcSprite = this.add
        .sprite(5.5 * TILE, 4.6 * TILE, "npc", 0)
        .setOrigin(0.5, 0.9)
        .setDepth(19);
    } else if (["groundwork", "recon-qa", "tenvora", "logiflow"].includes(id)) {
      this.groundShadows.push(
        this.add
          .ellipse(5.2 * TILE, 4.6 * TILE + 1, 10, 4, 0x1a1510, 0.38)
          .setDepth(18),
      );
      this.npcSprite = this.add
        .sprite(5.2 * TILE, 4.6 * TILE, `npc-${id}`, 0)
        .setOrigin(0.5, 0.9)
        .setDepth(19);
    }

    // Subtle ground contact shadows under key outdoor village props
    if (isVillage) {
      const propShadows = [
        [9.5 * TILE, 10.9 * TILE, 14, 5], // Stone well
        [10.5 * TILE, 11.9 * TILE, 12, 4], // Noticeboard
        [13.5 * TILE, 11.9 * TILE, 10, 4], // Mailbox
        [9.5 * TILE, 6.9 * TILE, 10, 4], // Workshop lantern L
        [14.5 * TILE, 6.9 * TILE, 10, 4], // Workshop lantern R
        [10.5 * TILE, 15.9 * TILE, 10, 4], // South lantern L
        [13.5 * TILE, 15.9 * TILE, 10, 4], // South lantern R
        [17 * TILE, 13.9 * TILE, 26, 6], // Cargo cart
        [2.5 * TILE, 8.9 * TILE, 12, 4], // Secret computer
      ];
      for (const [sx, sy, sw, sh] of propShadows) {
        this.groundShadows.push(
          this.add.ellipse(sx, sy, sw, sh, 0x162417, 0.32).setDepth(9),
        );
      }
      this.buildBuildingSigns();
    }

    // Floating [E] interaction prompt badge — warm carved wood & parchment
    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0x2b1a0e, 1);
    badgeBg.fillRect(-9, -7, 18, 13);
    badgeBg.fillStyle(0x9b683e, 1);
    badgeBg.fillRect(-8, -6, 16, 11);
    badgeBg.fillStyle(0xf3e5c3, 1);
    badgeBg.fillRect(-7, -5, 14, 9);
    badgeBg.fillStyle(0x2b1a0e, 1);
    badgeBg.fillTriangle(-3, 5, 3, 5, 0, 9);
    badgeBg.fillStyle(0xf3e5c3, 1);
    badgeBg.fillTriangle(-2, 4, 2, 4, 0, 7);
    const badgeText = this.add
      .text(0, -1, "E", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "8px",
        color: "#24160d",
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

    // Cohesive Cool-Twilight Night Atmosphere + Warm Amber Lantern & Window Pools
    this.ensureGlowTexture();
    this.nightOverlay = this.add
      .rectangle(
        map.widthInPixels / 2,
        map.heightInPixels / 2,
        map.widthInPixels + 64,
        map.heightInPixels + 64,
        0x0d1b33,
        0.48,
      )
      .setDepth(50)
      .setVisible(this.ctrl.night);

    const lightSources = isVillage
      ? [
          // 4 Street Lanterns (bright warm amber pools)
          { x: 9.5 * TILE, y: 6.4 * TILE, scale: 0.92, alpha: 0.72 },
          { x: 14.5 * TILE, y: 6.4 * TILE, scale: 0.92, alpha: 0.72 },
          { x: 10.5 * TILE, y: 15.4 * TILE, scale: 0.92, alpha: 0.72 },
          { x: 13.5 * TILE, y: 15.4 * TILE, scale: 0.92, alpha: 0.72 },
          // Warm doorway / window glow for all 5 buildings
          { x: 11.5 * TILE, y: 6.2 * TILE, scale: 1.05, alpha: 0.52 }, // Nhân's Workshop
          { x: 5.5 * TILE, y: 5.2 * TILE, scale: 0.95, alpha: 0.48 }, // Groundwork
          { x: 19.5 * TILE, y: 5.2 * TILE, scale: 0.95, alpha: 0.48 }, // Recon QA
          { x: 4.5 * TILE, y: 13.2 * TILE, scale: 0.95, alpha: 0.48 }, // Tenvora
          { x: 19.5 * TILE, y: 13.2 * TILE, scale: 0.95, alpha: 0.48 }, // LogiFlow
        ]
      : [
          // Warm indoor hearth/desk lamp glow
          { x: 7.5 * TILE, y: 4.5 * TILE, scale: 1.5, alpha: 0.55 },
        ];

    lightSources.forEach((src, i) => {
      const glow = this.add
        .image(src.x, src.y, "lantern-glow")
        .setScale(src.scale)
        .setAlpha(src.alpha)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(51)
        .setVisible(this.ctrl.night);
      glow.setData("baseAlpha", src.alpha);
      glow.setData("phase", i * 1.3);
      this.nightLights.push(glow);
    });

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

    // Camera setup: crisp integer zoom filling 100% of the viewport with zero letterbox bars
    this.applyCameraLayout(this.scale.width, this.scale.height);
  }

  applyCameraLayout(viewW, viewH) {
    if (!this.map || !this.playerSprite) return;
    const cam = this.cameras.main;
    const isVillage = this.ctrl.sceneId === "village";
    const mapW = this.map.widthInPixels;
    const mapH = this.map.heightInPixels;

    cam.setRoundPixels(true);
    if (isVillage) {
      // Pick the smallest integer zoom (>= 2, uncapped on ultrawide/QHD) that guarantees 100% edge-to-edge fill with zero dark gap
      const minCoverZoom = Math.max(viewW / mapW, viewH / mapH);
      const zoom = Math.max(2, Math.ceil(minCoverZoom));
      cam.setZoom(zoom);
      cam.setBounds(0, 0, mapW, mapH);
      cam.startFollow(this.playerSprite, true, 0.14, 0.14);
    } else {
      // Interior rooms (240x192): crisp integer zoom centered cleanly in viewport
      const fitZoom = Math.min(
        Math.floor((viewW * 0.92) / mapW),
        Math.floor((viewH * 0.72) / mapH),
      );
      const zoom = Math.max(2, Math.min(6, fitZoom || 2));
      cam.stopFollow();
      cam.removeBounds();
      cam.setZoom(zoom);
      cam.centerOn(mapW / 2, mapH / 2);
    }
  }

  ensureGlowTexture() {
    if (this.textures.exists("lantern-glow")) return;
    const size = 96;
    const canvasTex = this.textures.createCanvas("lantern-glow", size, size);
    const ctx = canvasTex.getContext();
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      2,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, "rgba(255, 214, 128, 0.92)");
    grad.addColorStop(0.35, "rgba(244, 174, 82, 0.45)");
    grad.addColorStop(0.7, "rgba(218, 134, 52, 0.14)");
    grad.addColorStop(1, "rgba(218, 134, 52, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    canvasTex.refresh();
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
          color: isWorkshop || isVisited ? "#3b210e" : "#26180f",
          resolution: 2,
        })
        .setOrigin(0.5, 0.5);

      const padX = 5;
      const bw = Math.ceil(label.width) + padX * 2;
      const bh = 11;
      const g = this.add.graphics();
      // Subtle drop shadow + carved timber border + warm parchment plaque face
      g.fillStyle(0x1f140c, 0.45);
      g.fillRect(-bw / 2, -bh / 2 + 2, bw, bh);
      g.fillStyle(0x2b1a0e, 1);
      g.fillRect(-bw / 2 - 1, -bh / 2 - 1, bw + 2, bh + 2);
      g.fillStyle(isWorkshop || isVisited ? 0xd8a856 : 0x9b683e, 1);
      g.fillRect(-bw / 2, -bh / 2, bw, bh);
      g.fillStyle(isWorkshop || isVisited ? 0xfaecc8 : 0xf3e5c3, 1);
      g.fillRect(-bw / 2 + 1, -bh / 2 + 1, bw - 2, bh - 2);
      g.fillStyle(0xdec79b, 1);
      g.fillRect(-bw / 2 + 1, bh / 2 - 2, bw - 2, 1);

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
    for (const glow of this.nightLights) {
      glow.setVisible(this.ctrl.night);
      if (this.ctrl.night) {
        const base = glow.getData("baseAlpha");
        const phase = glow.getData("phase");
        const flicker = this.ctrl.reduced
          ? 0
          : Math.sin(this.ctrl.time * 3.2 + phase) * 0.05;
        glow.setAlpha(base + flicker);
      }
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

    // Sync cat sprite & shadow
    if (this.catSprite) {
      const cx = Math.round(this.ctrl.cat.x);
      const cy = Math.round(this.ctrl.cat.y);
      this.catSprite.setPosition(cx, cy);
      this.catSprite.setDepth(18 + Math.floor(this.ctrl.cat.y / 16));
      this.catShadow?.setPosition(cx, cy + 1);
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

    const initW = container?.clientWidth || window.innerWidth || 1280;
    const initH = container?.clientHeight || window.innerHeight || 800;

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: initW,
      height: initH,
      backgroundColor: "#12251f",
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
        width: "100%",
        height: "100%",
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
