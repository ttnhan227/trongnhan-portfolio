import {
  BUILDINGS,
  PALETTE,
  TILE,
  ROOM_NAMES,
  createScene,
  blocked,
  findPath,
  spawn,
} from "./world";
import { pixelText, measurePixelText } from "./pixelText";

// Load original, authentic Kenney tilesets without destructive palette remapping
async function atlas(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

// Authentic 16x16 Kenney RPG Urban Craftsman Engineer (Row 6)
export function drawAvatar(
  ctx,
  x,
  y,
  direction = "down",
  frame = 0,
  urban = null,
) {
  const ox = Math.round(x);
  const oy = Math.round(y);
  const isMoving = frame === 1 || frame === 3;
  const bob = isMoving ? -1 : 0;

  // Contact shadow
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(ox + 3, oy - 1, 10, 2);

  if (!urban) return;

  // Kenney RPG Urban character walk frames
  // Col 23: Front/Down, Col 24: Back/Up, Col 22: Side/Right (flip for Left)
  // Row 9..11: Authentic Craftsman/Engineer with work cap and vest
  let col = 23;
  let row = isMoving ? (frame % 2 === 0 ? 10 : 11) : 9;
  let flip = false;

  if (direction === "up") {
    col = 24;
  } else if (direction === "down") {
    col = 23;
  } else if (direction === "left") {
    col = 22;
    flip = true;
  } else if (direction === "right") {
    col = 22;
  }

  const sx = col * 16;
  const sy = row * 16;

  if (flip) {
    ctx.save();
    ctx.translate(ox + 16, oy - 15 + bob);
    ctx.scale(-1, 1);
    ctx.drawImage(urban, sx, sy, 16, 16, 0, 0, 16, 16);
    ctx.restore();
  } else {
    ctx.drawImage(urban, sx, sy, 16, 16, ox, oy - 15 + bob, 16, 16);
  }
}

// Authentic 16x16 Kenney Roguelike Orange Cat (Col 43, Row 24 in world.png)
function drawCat(ctx, x, y, t, world = null) {
  const ox = Math.round(x);
  const oy = Math.round(y);
  const bob = Math.sin(t * 5) > 0 ? -1 : 0;

  // Shadow
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(ox - 5, oy - 1, 10, 2);

  if (!world) return;

  const sx = 43 * 17;
  const sy = 24 * 17;
  ctx.drawImage(world, sx, sy, 16, 16, ox - 8, oy - 15 + bob, 16, 16);
}

export class VillageEngine {
  constructor(canvas, events = {}, save = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.events = events;
    this.scene = createScene(
      save?.scene in ROOM_NAMES ? save.scene : "village",
    );
    this.player = {
      ...(save?.position || spawn),
      direction: "down",
      frame: 0,
    };
    if (blocked(this.scene, this.player.x, this.player.y))
      this.player = { ...spawn, direction: "down", frame: 0 };
    this.camera = { x: 0, y: 0 };
    this.keys = new Set();
    this.path = [];
    this.particles = [];
    this.cat = { x: this.player.x - 16, y: this.player.y };
    this.time = 0;
    this.step = 0;
    this.paused = false;
    this.night = false;
    this.destroyed = false;
    this.ready = false;
    this.transition = 0;
    this.lastState = 0;
    this.lastEmittedHash = "";
    this.wasWalking = false;
    this.near = null;
    this.visited = new Set(save?.visited || []);
    this.discovered = !!save?.secret;
    this.catFollowing = !!save?.cat;
    this.reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    this.resize = () => {
      const mobile = window.matchMedia("(max-width: 640px)").matches;
      const tablet = window.matchMedia(
        "(min-width: 641px) and (max-width: 960px)",
      ).matches;

      this.canvas.width = mobile
        ? Math.max(160, Math.floor((innerWidth - 24) / 2 / 16) * 16)
        : 320;
      this.canvas.height = mobile
        ? Math.max(
            176,
            Math.floor(Math.min(240, (innerHeight - 330) / 2) / 16) * 16,
          )
        : 240;

      if (mobile) {
        this.canvas.style.width = this.canvas.width * 2 + "px";
        this.canvas.style.height = this.canvas.height * 2 + "px";
      } else {
        const availW = Math.max(320, innerWidth - (tablet ? 32 : 64));
        const availH = Math.max(240, innerHeight - (tablet ? 210 : 148));
        const rawScale = Math.min(availW / 320, availH / 240);
        let scale = Math.floor(rawScale);
        if (rawScale >= 2.4 && rawScale < 3) {
          scale = 2.5;
        }
        scale = Math.max(1, Math.min(3, scale));
        this.canvas.style.width = Math.round(this.canvas.width * scale) + "px";
        this.canvas.style.height = Math.round(this.canvas.height * scale) + "px";
      }
      this.ctx.imageSmoothingEnabled = false;
    };
    this.resize();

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
    this.keyup = (e) => this.keys.delete(e.key.toLowerCase());
    this.blur = () => {
      this.keys.clear();
      this.path = [];
    };
    this.pointer = (e) => {
      if (this.paused || !this.ready) return;
      canvas.focus();
      const r = canvas.getBoundingClientRect();
      const target = {
        x: ((e.clientX - r.left) / r.width) * canvas.width + this.camera.x,
        y: ((e.clientY - r.top) / r.height) * canvas.height + this.camera.y,
      };
      this.tap(target);
    };
    window.addEventListener("keydown", this.keydown);
    window.addEventListener("keyup", this.keyup);
    window.addEventListener("blur", this.blur);
    window.addEventListener("resize", this.resize);
    canvas.addEventListener("pointerdown", this.pointer);
    this.load();
  }

  async load() {
    try {
      this.events.loading?.(0.15);
      this.world = await atlas("/styles/rpg/world.png");
      this.events.loading?.(0.5);
      this.urban = await atlas("/styles/rpg/urban.png");
      this.events.loading?.(0.85);
      this.indoor = await atlas("/styles/rpg/indoor.png");
      this.events.loading?.(1);
      if (this.destroyed) return;
      this.ready = true;
      this.canvas.focus({ preventScroll: true });
      this.last = performance.now();
      this.frame = requestAnimationFrame((t) => this.loop(t));
      this.emit(true);
    } catch (e) {
      this.events.error?.(e.message);
    }
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    window.removeEventListener("keydown", this.keydown);
    window.removeEventListener("keyup", this.keyup);
    window.removeEventListener("blur", this.blur);
    window.removeEventListener("resize", this.resize);
    this.canvas.removeEventListener("pointerdown", this.pointer);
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
    } else this.keys.delete(key);
  }

  tap(target) {
    const hit = this.scene.entities.find(
      (e) => Math.hypot(e.x - target.x, e.y - target.y) < 18,
    );
    if (hit && Math.hypot(hit.x - this.player.x, hit.y - this.player.y) < 26) {
      this.interact(hit);
      return;
    }
    this.path = findPath(
      this.scene,
      this.player,
      hit ? { x: hit.x, y: hit.y + 10 } : target,
    );
    this.tapEntity = hit || null;
    if (this.path.length)
      this.particles.push({
        x: target.x,
        y: target.y,
        life: 1,
        type: "target",
      });
  }

  nearest() {
    return this.scene.entities
      .map((e) => ({
        ...e,
        distance: Math.hypot(e.x - this.player.x, e.y - this.player.y),
      }))
      .sort((a, b) => a.distance - b.distance)[0];
  }

  interact(entity = this.nearest()) {
    if (
      !entity ||
      Math.hypot(entity.x - this.player.x, entity.y - this.player.y) > 28
    )
      return;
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
    this.transition = 1;
    this.events.transition?.(id);
    this.events.sound?.("door");
    if (id === "village") {
      const building = BUILDINGS.find((b) => b.id === this.scene.id);
      this.scene = createScene();
      this.player.x = building.doorX * TILE;
      this.player.y = (building.doorY + 0.3) * TILE;
    } else {
      this.scene = createScene(id);
      this.player.x = 7.5 * TILE;
      this.player.y = 9.5 * TILE;
    }
    this.cat = { x: this.player.x - 14, y: this.player.y + 3 };
    this.player.direction = id === "village" ? "down" : "up";
    this.camera = {
      x: this.player.x - this.canvas.width / 2,
      y: this.player.y - this.canvas.height / 2,
    };
    this.emit(true);
  }

  emit(force = false) {
    const near = this.nearest();
    this.near = near?.distance < 28 ? near : null;
    const rx = Math.round(this.player.x);
    const ry = Math.round(this.player.y);
    const hash = `${this.scene.id}:${rx},${ry}:${this.near?.id || ""}:${this.visited.size}:${this.discovered}:${this.catFollowing}`;
    if (!force && hash === this.lastEmittedHash) return;
    this.lastEmittedHash = hash;
    this.events.state?.({
      scene: this.scene.id,
      place: ROOM_NAMES[this.scene.id],
      near: this.near,
      visited: [...this.visited],
      secret: this.discovered,
      cat: this.catFollowing,
      position: { x: rx, y: ry },
      forceSave: force,
    });
  }

  loop(now) {
    if (this.destroyed) return;
    const dt = Math.min(0.04, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;
    if (!this.paused) this.update(dt);
    this.draw();
    this.frame = requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    let dx =
        (this.keys.has("d") || this.keys.has("arrowright") ? 1 : 0) -
        (this.keys.has("a") || this.keys.has("arrowleft") ? 1 : 0),
      dy =
        (this.keys.has("s") || this.keys.has("arrowdown") ? 1 : 0) -
        (this.keys.has("w") || this.keys.has("arrowup") ? 1 : 0);
    if (!dx && !dy && this.path.length) {
      const next = this.path[0],
        distance = Math.hypot(next.x - this.player.x, next.y - this.player.y);
      if (distance < 2) {
        this.path.shift();
        if (!this.path.length && this.tapEntity) {
          const entity = this.tapEntity;
          this.tapEntity = null;
          this.interact(entity);
        }
      } else {
        dx = (next.x - this.player.x) / distance;
        dy = (next.y - this.player.y) / distance;
      }
    }
    const magnitude = Math.hypot(dx, dy);
    this.walking = magnitude > 0;
    if (magnitude) {
      dx = (dx / magnitude) * 52 * dt;
      dy = (dy / magnitude) * 52 * dt;
      let moved = false;
      if (!blocked(this.scene, this.player.x + dx, this.player.y)) {
        this.player.x += dx;
        moved = true;
      }
      if (!blocked(this.scene, this.player.x, this.player.y + dy)) {
        this.player.y += dy;
        moved = true;
      }
      if (Math.abs(dx) > Math.abs(dy))
        this.player.direction = dx > 0 ? "right" : "left";
      else this.player.direction = dy > 0 ? "down" : "up";
      this.player.frame = Math.floor(this.time * 8) % 4;
      if (moved) {
        this.step += Math.hypot(dx, dy);
        if (this.step > 10) {
          this.step = 0;
          this.events.sound?.("step");
          if (!this.reduced)
            this.particles.push({
              x: this.player.x,
              y: this.player.y,
              life: 0.35,
              type: "dust",
            });
        }
      } else this.path = [];
    } else {
      this.player.frame = 0;
    }

    const follow = this.catFollowing;
    const distance = Math.hypot(
      this.cat.x - this.player.x,
      this.cat.y - this.player.y,
    );
    if (follow && distance > 22) {
      const speed = Math.min(distance - 20, dt * 35);
      const x =
          this.cat.x + ((this.player.x - this.cat.x) / distance) * speed,
        y = this.cat.y + ((this.player.y - this.cat.y) / distance) * speed;
      if (!blocked(this.scene, x, y)) {
        this.cat.x = x;
        this.cat.y = y;
      }
    }
    if (!follow && this.scene.id === "village" && !this.reduced) {
      const x = this.cat.x + Math.sin(this.time / 3) * dt * 7,
        y = this.cat.y + Math.cos(this.time / 5) * dt * 7;
      if (!blocked(this.scene, x, y)) {
        this.cat.x = x;
        this.cat.y = y;
      }
    }
    for (const p of this.particles) p.life -= dt;
    this.particles = this.particles.filter((p) => p.life > 0);
    this.transition = Math.max(0, this.transition - dt * 3);

    // Emit state immediately on stop, or throttled every 150ms when state changes
    if (this.wasWalking && !this.walking) {
      this.emit(true);
    } else if (this.time - this.lastState > 0.15) {
      this.lastState = this.time;
      this.emit(false);
    }
    this.wasWalking = this.walking;
  }

  draw() {
    const isNight = !!this.night;
    const ctx = this.ctx,
      w = this.canvas.width,
      h = this.canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PALETTE[0];
    ctx.fillRect(0, 0, w, h);

    const maxX = this.scene.width * TILE - w,
      maxY = this.scene.height * TILE - h;
    const targetX =
        maxX < 0
          ? maxX / 2
          : Math.max(0, Math.min(maxX, this.player.x - w / 2)),
      targetY =
        maxY < 0
          ? maxY / 2
          : Math.max(0, Math.min(maxY, this.player.y - h / 2));
    this.camera.x += (targetX - this.camera.x) * (this.reduced ? 1 : 0.14);
    this.camera.y += (targetY - this.camera.y) * (this.reduced ? 1 : 0.14);
    this.camera.x = Math.round(this.camera.x);
    this.camera.y = Math.round(this.camera.y);

    ctx.save();
    ctx.translate(-this.camera.x, -this.camera.y);

    if (this.scene.id === "village") {
      this.drawVillage(ctx);
      if (!isNight) {
        ctx.fillStyle = "rgba(18, 37, 31, 0.12)";
        ctx.fillRect(0, 0, this.scene.width * TILE, this.scene.height * TILE);
      }
    } else {
      this.drawRoom(ctx);
    }

    const actors = [
      {
        y: this.player.y,
        draw: () => {
          drawAvatar(
            ctx,
            this.player.x - 8,
            this.player.y,
            this.player.direction,
            this.player.frame,
            this.urban,
          );
        },
      },
    ];
    if (this.scene.id === "village" || this.catFollowing)
      actors.push({
        y: this.cat.y,
        draw: () =>
          drawCat(ctx, this.cat.x, this.cat.y, this.time, this.world),
      });
    if (this.scene.id === "about")
      actors.push({
        y: 4.8 * TILE,
        draw: () => {
          drawAvatar(
            ctx,
            5.5 * TILE - 8,
            4.8 * TILE,
            "down",
            0,
            this.urban,
          );
        },
      });

    // Sort actors and trees by y so depth is always physically accurate
    if (this.scene.id === "village" && this.world) {
      for (const t of this.scene.trees) {
        actors.push({
          y: (t.y + 2) * TILE,
          draw: () => {
            const wt = (c, r, tx, ty) =>
              ctx.drawImage(this.world, c * 17, r * 17, 16, 16, tx * 16, ty * 16, 16, 16);
            if (t.kind === "pine") {
              wt(16, 9, t.x, t.y);
              wt(16, 10, t.x, t.y + 1);
            } else if (t.kind === "autumn") {
              wt(15, 9, t.x, t.y);
              wt(15, 10, t.x, t.y + 1);
            } else {
              wt(14, 9, t.x, t.y);
              wt(14, 10, t.x, t.y + 1);
            }
          },
        });
      }
    }
    actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());

    // Render building rooftop sign plaques AFTER actors so they are never occluded
    if (this.scene.id === "village") {
      this.drawBuildingSigns(ctx);
    }

    // Floating [E] interaction prompt badge with 1px brass border
    if (this.near && !this.paused) {
      const e = this.near,
        bob = this.reduced ? 0 : Math.round(Math.sin(this.time * 4) * 1.5);
      const bx = Math.round(e.x) - 8;
      const by = Math.round(e.y) - 31 + bob;
      ctx.fillStyle = PALETTE[0];
      ctx.fillRect(bx - 1, by - 1, 17, 13);
      ctx.fillStyle = PALETTE[28];
      ctx.fillRect(bx, by, 15, 11);
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(bx + 1, by + 1, 13, 9);
      ctx.fillStyle = PALETTE[28];
      pixelText(ctx, "E", bx + 8, by + 3);
      // Small downward pointer triangle
      ctx.fillStyle = PALETTE[0];
      ctx.fillRect(bx + 6, by + 12, 3, 2);
      ctx.fillStyle = PALETTE[28];
      ctx.fillRect(bx + 7, by + 11, 1, 2);
    }

    for (const p of this.particles) {
      if (p.type === "target") {
        const tx = Math.round(p.x);
        const ty = Math.round(p.y);
        ctx.fillStyle = PALETTE[0];
        ctx.fillRect(tx - 4, ty - 4, 8, 8);
        ctx.fillStyle = PALETTE[28];
        ctx.fillRect(tx - 3, ty - 3, 6, 6);
        ctx.fillStyle = PALETTE[1];
        ctx.fillRect(tx - 2, ty - 2, 4, 4);
      } else {
        ctx.fillStyle = PALETTE[10];
        ctx.fillRect(Math.round(p.x) - 3, Math.round(p.y) + 2, 2, 1);
      }
    }

    if (!this.reduced)
      for (let i = 0; i < 7; i++) {
        const x = this.player.x - 100 + ((i * 43 + this.time * 3) % 200),
          y =
            this.player.y - 80 + ((i * 29 + Math.sin(this.time + i) * 4) % 150);
        ctx.fillStyle = PALETTE[28];
        if (isNight || Math.sin(this.time * 2 + i) > 0.95)
          ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
    ctx.restore();

    if (isNight) {
      ctx.fillStyle = "#12251f78";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = PALETTE[28];
      for (let i = 0; i < 5; i++)
        ctx.fillRect(
          Math.round((i * 71 + this.time * 2) % w),
          Math.round((i * 41 + Math.sin(this.time + i) * 4) % h),
          1,
          1,
        );
    }

    if (this.transition && !this.reduced) {
      ctx.fillStyle = PALETTE[0];
      const blocks = Math.ceil(this.transition * 16);
      for (let i = 0; i < w / 16; i++)
        for (let j = 0; j < h / 16; j++)
          if ((i * 7 + j * 11) % 16 < blocks)
            ctx.fillRect(i * 16, j * 16, 16, 16);
    }
  }

  drawBuildingSigns(ctx) {
    for (const b of BUILDINGS) {
      const label =
        b.id === "about"
          ? "WORKSHOP"
          : b.id === "recon-qa"
            ? "RECON QA"
            : b.id.toUpperCase();
      const textW = measurePixelText(label);
      const padX = 4;
      const boxW = textW + padX * 2;
      const boxH = 9;
      // Position neatly centered above the entrance door of the building
      const doorX = (b.doorX ?? (b.x + (b.w || 3) / 2)) * TILE;
      let bx = Math.round(doorX - boxW / 2);
      // Ensure sign box stays strictly within building roof boundaries so it never clips off-screen
      bx = Math.max(b.x * TILE, Math.min((b.x + b.w) * TILE - boxW, bx));
      const by = Math.round((b.y - 0.6) * TILE);

      // Wooden signpost mounting bracket
      ctx.fillStyle = PALETTE[0];
      ctx.fillRect(Math.round(doorX) - 1, by + boxH, 2, 7);

      // Outer drop shadow
      ctx.fillStyle = PALETTE[0];
      ctx.fillRect(bx - 1, by - 1, boxW + 2, boxH + 2);

      // Carved wooden sign border (warm timber #c58c58 or gold if visited)
      const isVisited = this.visited.has(b.id);
      ctx.fillStyle = b.id === "about" || isVisited ? "#e7cb86" : "#a58161";
      ctx.fillRect(bx, by, boxW, boxH);

      // Inner dark wood sign plaque
      ctx.fillStyle = "#20372a";
      ctx.fillRect(bx + 1, by + 1, boxW - 2, boxH - 2);

      // Crisp carved label
      ctx.fillStyle = b.id === "about" ? "#e7cb86" : "#f3e8bd";
      pixelText(ctx, label, bx + boxW / 2, by + 2);
    }
  }

  drawVillage(ctx) {
    if (!this.world) return;
    const wt = (c, r, tx, ty) =>
      ctx.drawImage(this.world, c * 17, r * 17, 16, 16, tx * 16, ty * 16, 16, 16);

    // 1. Natural Grass Ground with tiny wildflower accents (no random grey blocks!)
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const hash = (x * 37 + y * 19) % 100;
        if (hash < 8) wt(5, 1, x, y); // tiny flowers
        else wt(5, 0, x, y); // clean grass
      }
    }

    // 2. River & Pond (x: 20..21, y: 0..12)
    for (let y = 0; y <= 12; y++) {
      wt(0, 1, 20, y);
      wt(0, 1, 21, y);
      wt(2, 1, 19, y); // west bank
      wt(4, 1, 22, y); // east bank
    }
    // Water lilies & reeds
    wt(24, 11, 20, 4);
    wt(24, 11, 21, 11);
    wt(27, 23, 22, 12);

    // 3. Wooden Bridge crossing river at y: 9
    for (let x = 19; x <= 22; x++) {
      wt(37, 18, x, 9); // bridge deck plank
    }

    // 4. Authentic 9-Patch Connected Dirt Paths
    // South High Street (welcomes player north into village from spawn)
    for (let y = 18; y < 32; y++) {
      wt(7, 10, 15, y); // left soft edge
      wt(9, 10, 16, y); // right soft edge
    }

    // Grand Central Plaza (x: 12..19, y: 13..17)
    // Top border row at y: 13
    wt(7, 9, 12, 13);
    for (let x = 13; x <= 18; x++) wt(8, 9, x, 13);
    wt(9, 9, 19, 13);
    // Interior dirt plaza at y: 14..16
    for (let y = 14; y <= 16; y++) {
      wt(7, 10, 12, y);
      for (let x = 13; x <= 18; x++) wt(8, 10, x, y);
      wt(9, 10, 19, y);
    }
    // Bottom border row at y: 17
    wt(7, 11, 12, 17);
    wt(8, 11, 13, 17);
    wt(8, 11, 14, 17);
    // High Street entrance at x: 15..16 leaves opening into plaza
    wt(8, 10, 15, 17);
    wt(8, 10, 16, 17);
    wt(8, 11, 17, 17);
    wt(8, 11, 18, 17);
    wt(9, 11, 19, 17);

    // Workshop Approach (x: 15..16, y: 12)
    wt(7, 10, 15, 12);
    wt(9, 10, 16, 12);

    // West Road to Tenvora Market Quarter (y: 16..17, x: 8..11)
    for (let x = 8; x <= 11; x++) {
      wt(8, 9, x, 16);
      wt(8, 11, x, 17);
    }
    for (let y = 18; y <= 22; y++) {
      wt(7, 10, 8, y);
      wt(9, 10, 9, y);
    }

    // East Road to LogiFlow Cargo Bay (y: 16..17, x: 20..22)
    for (let x = 20; x <= 22; x++) {
      wt(8, 9, x, 16);
      wt(8, 11, x, 17);
    }
    for (let y = 18; y <= 22; y++) {
      wt(7, 10, 22, y);
      wt(9, 10, 23, y);
    }

    // Road to Groundwork Archive (Northwest)
    for (let x = 8; x <= 11; x++) {
      wt(8, 9, x, 13);
      wt(8, 11, x, 14);
    }
    for (let y = 9; y <= 13; y++) {
      wt(7, 10, 8, y);
      wt(9, 10, 9, y);
    }

    // Road to Recon QA Lakeside Pavilion (Northeast across bridge)
    for (let x = 19; x <= 22; x++) {
      if (x !== 20 && x !== 21) {
        wt(8, 9, x, 9);
      }
    }
    for (let y = 9; y <= 13; y++) {
      wt(7, 10, 22, y);
      wt(9, 10, 23, y);
    }

    // Secluded trail to northwest secret terminal
    for (let y = 4; y <= 8; y++) wt(8, 10, 4, y);
    wt(8, 10, 3, 4);

    // 5. Central Plaza Stone Fountain & Village Amenities
    wt(0, 2, 15, 14);
    wt(1, 2, 16, 14);
    wt(0, 3, 15, 15);
    wt(1, 3, 16, 15);

    // Animated water shimmer in fountain
    if (!this.reduced) {
      const ripple = Math.floor(this.time * 3) % 2;
      ctx.fillStyle = ripple ? "#99bfc1" : "#c5d8ca";
      ctx.fillRect(15 * 16 + 12, 14 * 16 + 12, 3, 2);
    }

    // Plaza benches, noticeboard, mailbox, and lanterns
    wt(19, 2, 13, 15); // left bench
    wt(19, 2, 18, 15); // right bench
    wt(19, 0, 14, 17); // noticeboard
    wt(20, 0, 17, 17); // mailbox depot
    wt(16, 8, 12, 14); // street lantern post
    wt(16, 8, 19, 14); // street lantern post

    // 6. Distinct Architectural Buildings
    const drawBuilding = (bx, by, bw, bh, roofType, wallType, doorCol, doorX) => {
      const isTerracotta = roofType === "terracotta";
      const ridgeLeft = isTerracotta ? 20 : 27;
      const ridgeRight = isTerracotta ? 21 : 28;
      const ridgeFill = isTerracotta ? 25 : 32;

      // Roof Ridge (top row)
      wt(ridgeLeft, 21, bx, by);
      for (let x = 1; x < bw - 1; x++) wt(ridgeFill, 21, bx + x, by);
      wt(ridgeRight, 21, bx + bw - 1, by);

      // Roof Overhang (second row)
      wt(ridgeLeft, 22, bx, by + 1);
      for (let x = 1; x < bw - 1; x++) wt(ridgeFill, 22, bx + x, by + 1);
      wt(ridgeRight, 22, bx + bw - 1, by + 1);

      // Building Wall Face (bottom rows)
      for (let y = by + 2; y < by + bh; y++) {
        for (let x = 0; x < bw; x++) {
          const curX = bx + x;
          if (y === by + bh - 1 && curX === doorX) {
            wt(doorCol, 0, curX, y); // Entrance Door
          } else if (y === by + bh - 1 && (x === 1 || x === bw - 2)) {
            wt(45, 0, curX, y); // Glass Window
          } else {
            wt(wallType, 14, curX, y); // Masonry / Timber Wall
          }
        }
      }
    };

    // Groundwork Fortified Slate Library (x: 6, y: 5, 5x4)
    drawBuilding(6, 5, 5, 4, "slate", 17, 34, 8);
    wt(27, 14, 5, 8); // Courtyard stone pillar left
    wt(27, 14, 11, 8); // Courtyard stone pillar right
    wt(20, 2, 6, 9); // Archive chest
    wt(22, 0, 10, 9); // Barrel

    // Recon QA Testing Laboratory (x: 21, y: 5, 5x4)
    drawBuilding(21, 5, 5, 4, "slate", 34, 32, 23);
    wt(19, 2, 20, 8); // Observation bench
    wt(16, 8, 20, 9); // Lantern
    wt(50, 11, 26, 9); // Test vials
    wt(28, 5, 26, 8); // Wild flowers

    // Nhân’s Master Craftsman Workshop (x: 13, y: 8, 6x4)
    drawBuilding(13, 8, 6, 4, "terracotta", 34, 32, 16);
    wt(12, 0, 14, 8); // Brick chimney
    wt(13, 0, 13, 11); // Forge fire
    wt(14, 0, 12, 12); // Blacksmith anvil
    wt(20, 2, 18, 12); // Craftsman tool chest

    // Chimney smoke particles
    if (!this.reduced && Math.random() < 0.3) {
      this.particles.push({
        x: 14 * 16 + 8,
        y: 8 * 16 - 2,
        life: 0.8,
        type: "smoke",
      });
    }

    // Tenvora Merchant Ledger Shop (x: 6, y: 18, 5x4)
    drawBuilding(6, 18, 5, 4, "terracotta", 34, 32, 8);
    // Market Quarter bazaar stalls with colorful striped canopies
    wt(10, 0, 5, 21); // Red/white awning
    wt(10, 1, 11, 21); // Green/white awning
    wt(20, 2, 5, 22); // Strongbox
    wt(25, 2, 11, 22); // Sacks of trade goods
    wt(22, 0, 12, 22); // Coin barrel

    // LogiFlow Freight Dispatch Hub (x: 21, y: 18, 5x4)
    drawBuilding(21, 18, 5, 4, "slate", 17, 34, 23);
    // Freight loading dock, carts, and cargo containers
    wt(49, 18, 20, 21); // Freight wagon / rail cart
    wt(37, 18, 20, 22); // Loading platform
    wt(20, 2, 26, 21); // Shipping crate
    wt(22, 0, 26, 22); // Fuel barrels
    wt(19, 0, 25, 22); // Dispatch route noticeboard

    // Secret Computer Terminal in secluded pine grove (x: 3, y: 3)
    wt(28, 7, 3, 3);
  }

  drawRoom(ctx) {
    if (!this.indoor || !this.world) return;
    const id = this.scene.id;
    const it = (c, r, tx, ty) =>
      ctx.drawImage(this.indoor, c * 17, r * 17, 16, 16, tx * 16, ty * 16, 16, 16);
    const wt = (c, r, tx, ty) =>
      ctx.drawImage(this.world, c * 17, r * 17, 16, 16, tx * 16, ty * 16, 16, 16);

    // 1. Flooring
    const isStone = id === "groundwork" || id === "logiflow";
    for (let y = 2; y <= 10; y++) {
      for (let x = 1; x <= 13; x++) {
        if (isStone) wt(11, 14, x, y); // Smooth stone tile
        else it(2, 1, x, y); // Warm timber floorboards
      }
    }

    // 2. 3D Bevel Room Walls (authentic Kenney Roguelike Indoor)
    // North Wall top rim (y = 0):
    it(0, 0, 0, 0); // Top-left corner
    for (let x = 1; x <= 13; x++) it(1, 0, x, 0);
    it(2, 0, 14, 0); // Top-right corner

    // North Wall face (y = 1):
    it(0, 1, 0, 1);
    for (let x = 1; x <= 13; x++) it(1, 1, x, 1);
    it(2, 1, 14, 1);

    // Side Walls (x = 0 and x = 14, y = 2..10):
    for (let y = 2; y <= 10; y++) {
      it(0, 2, 0, y);
      it(2, 2, 14, y);
    }

    // South Wall (y = 11):
    it(0, 3, 0, 11);
    for (let x = 1; x <= 5; x++) it(1, 3, x, 11);
    // Walkable Doorway Exit Threshold at (x: 7, y: 11):
    if (isStone) wt(11, 14, 7, 11);
    else it(2, 1, 7, 11);
    for (let x = 9; x <= 13; x++) it(1, 3, x, 11);
    it(2, 3, 14, 11);

    // Wall Candelabras & Sconces
    it(20, 0, 3, 1);
    it(20, 0, 11, 1);

    // 3. Central Collision Table (covers { x: 64, y: 48, w: 128, h: 20 }, tiles x: 4..11, y: 3)
    for (let x = 4; x <= 11; x++) {
      it(1, 0, x, 3); // Wooden workbench table
    }
    // Stools behind table at y = 2
    it(2, 3, 5, 2);
    it(2, 3, 7, 2);
    it(2, 3, 9, 2);

    // 4. Thematic Interior Furniture per project
    if (id === "about") {
      // Nhân’s Master Workshop
      wt(41, 13, 2, 1); // Bookshelf
      wt(42, 13, 12, 1); // Bookshelf
      it(19, 14, 6, 1); // Architectural blueprint chart
      it(20, 14, 8, 1);
      wt(14, 0, 6, 3); // Blacksmith anvil on bench
      wt(20, 2, 9, 3); // Tool chest
      drawAvatar(ctx, 5.5 * 16 - 8, 4.8 * 16, "down", 0, this.urban); // Craftsman Nhân NPC
      wt(20, 2, 10, 8); // Résumé chest at pedestal
    } else if (id === "groundwork") {
      // Groundwork Windows Storage & Diagnostics Archive
      wt(41, 13, 2, 1); // Full bookshelf wall
      wt(42, 13, 3, 1);
      wt(43, 13, 11, 1);
      wt(44, 13, 12, 1);
      it(19, 14, 7, 1); // System schematic
      wt(20, 2, 7, 3); // Vault file chest
      it(0, 12, 1, 9); // Storage counter
      it(0, 13, 1, 10);
      wt(22, 0, 13, 9); // Barrels
      wt(22, 0, 13, 10);
    } else if (id === "recon-qa") {
      // Recon QA Testing Room
      it(24, 8, 2, 1); // Test console terminal
      it(25, 8, 12, 1);
      it(19, 14, 7, 1); // API architecture diagram
      wt(50, 11, 6, 3); // Blue test vial
      wt(51, 11, 7, 3); // Green test vial
      wt(52, 11, 8, 3); // Red test vial
      it(0, 12, 1, 9);
      it(0, 13, 1, 10);
      it(0, 12, 13, 9);
      it(0, 13, 13, 10);
    } else if (id === "tenvora") {
      // Tenvora Bilingual Ledger Room
      wt(41, 13, 2, 1);
      wt(42, 13, 12, 1);
      it(19, 14, 7, 1); // Ledger ledger overview
      wt(20, 2, 6, 3); // Strongbox
      wt(25, 2, 8, 3); // Cash sack
      wt(20, 2, 10, 3); // Vault chest
      wt(22, 0, 1, 9); // Coin barrels
      wt(22, 0, 1, 10);
    } else {
      // LogiFlow Freight Dispatch Room
      wt(41, 13, 2, 1);
      wt(42, 13, 12, 1);
      it(19, 14, 7, 1); // Shipping corridor map
      wt(14, 0, 7, 3); // Dispatch stamp
      it(0, 12, 1, 9); // Manifest crates
      it(0, 13, 1, 10);
      wt(22, 0, 13, 9);
      wt(22, 0, 13, 10);
    }
  }

  drawScroll(ctx, x, y) {
    // Legacy helper kept for compatibility
  }
}
