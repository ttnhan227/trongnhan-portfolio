// Shared world metadata and grid pathfinder aligned with public/styles/maps/village.json (24x18) and interior.json (15x12).
export const TILE = 16;

export const BUILDINGS = [
  { id: "groundwork", name: "Groundwork Library", label: "GROUNDWORK", x: 3, y: 3, w: 4, h: 3, doorX: 5.5, doorY: 6 },
  { id: "about", name: "Nhân’s Workshop", label: "WORKSHOP", x: 10, y: 4, w: 4, h: 3, doorX: 11.5, doorY: 7 },
  { id: "recon-qa", name: "Recon Testing Lab", label: "RECON QA", x: 18, y: 3, w: 3, h: 3, doorX: 19.5, doorY: 6 },
  { id: "tenvora", name: "Tenvora Shop", label: "TENVORA", x: 3, y: 11, w: 4, h: 3, doorX: 4.5, doorY: 14 },
  { id: "logiflow", name: "LogiFlow Station", label: "LOGIFLOW", x: 18, y: 11, w: 3, h: 3, doorX: 19.5, doorY: 14 },
];

export const ROOM_NAMES = {
  village: "Workshop Village",
  about: "Nhân’s Workshop",
  groundwork: "Groundwork Library",
  "recon-qa": "Recon Testing Lab",
  tenvora: "Tenvora Shop",
  logiflow: "LogiFlow Station",
};

export const spawn = { x: 12 * TILE, y: 15.5 * TILE }; // (192, 248) — south avenue facing north

const entity = (id, name, x, y, type = "content") => ({
  id,
  name,
  x: x * TILE,
  y: y * TILE,
  type,
});

export function createInteriorEntities(id) {
  const entities = [entity("exit", "Return to village", 7.5, 10.6, "exit")];
  if (id !== "about") {
    const npcLabels = {
      groundwork: "Talk to the Archivist",
      "recon-qa": "Talk to the QA Scout",
      tenvora: "Talk to the Shopkeeper",
      logiflow: "Talk to the Dispatcher",
    };
    entities.push(
      entity(
        id,
        id === "groundwork"
          ? "Open the file cabinet"
          : id === "recon-qa"
            ? "Run the test console"
            : id === "tenvora"
              ? "Open the sales ledger"
              : "Inspect the dispatch map",
        7.5,
        4.7,
      ),
      entity(`npc-${id}`, npcLabels[id] || "Talk to the specialist", 5.2, 4.8),
    );
  } else {
    entities.push(
      entity("about", "Talk to Nhân", 5.5, 4.8),
      entity("skills", "Inspect the workbench", 9.5, 4.8),
      entity("resume", "Pick up the résumé", 10.5, 8.3, "scroll"),
    );
  }
  return entities;
}

export function createScene(id = "village") {
  if (id !== "village") {
    return {
      id,
      width: 15,
      height: 12,
      entities: createInteriorEntities(id),
      obstacles: [
        { x: 0, y: 0, w: 240, h: 32 },
        { x: 0, y: 0, w: 16, h: 192 },
        { x: 224, y: 0, w: 16, h: 192 },
        { x: 0, y: 176, w: 96, h: 16 },
        { x: 144, y: 176, w: 96, h: 16 },
        { x: 64, y: 48, w: 128, h: 20 },
      ],
      paths: new Set(),
    };
  }

  const paths = new Set();
  const addRoad = (x, y, w, h) => {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) paths.add(i + "," + j);
  };
  addRoad(11, 7, 2, 11);
  addRoad(9, 8, 6, 4);
  addRoad(4, 7, 6, 2);
  addRoad(14, 7, 6, 2);
  addRoad(4, 14, 16, 1);

  const obstacles = [
    { x: 10 * 16, y: 4 * 16, w: 4 * 16, h: 46 },
    { x: 3 * 16, y: 3 * 16, w: 4 * 16, h: 46 },
    { x: 18 * 16, y: 3 * 16, w: 3 * 16, h: 46 },
    { x: 3 * 16, y: 11 * 16, w: 4 * 16, h: 46 },
    { x: 18 * 16, y: 11 * 16, w: 3 * 16, h: 46 },
    { x: 15 * 16, y: 0, w: 32, h: 7 * 16 },
    { x: 15 * 16, y: 9 * 16, w: 32, h: 32 },
    { x: 9 * 16 + 2, y: 9 * 16 + 8, w: 12, h: 20 },
    { x: 10 * 16 + 2, y: 11 * 16 + 2, w: 12, h: 12 },
    { x: 13 * 16 + 2, y: 11 * 16 + 2, w: 12, h: 12 },
    { x: 16 * 16, y: 12 * 16 + 8, w: 32, h: 22 },
  ];

  const entities = BUILDINGS.map((b) => ({
    ...entity(b.id, b.name, b.doorX, b.doorY, "door"),
    building: b,
  }));
  entities.push(
    entity("experience", "Read the noticeboard", 10.5, 11.5, "board"),
    entity("contact", "Open the mailbox", 13.5, 11.5, "mailbox"),
    entity("secret", "Inspect the old computer", 2.5, 8.5, "secret"),
  );

  return { id, width: 24, height: 18, paths, obstacles, entities };
}

export function blocked(scene, x, y) {
  const r = 3;
  if (
    x < 8 ||
    y < 8 ||
    x > scene.width * TILE - 8 ||
    y > scene.height * TILE - 6
  ) {
    return true;
  }
  return scene.obstacles.some(
    (o) => x + r > o.x && x - r < o.x + o.w && y + 1 > o.y && y - r < o.y + o.h,
  );
}

// Breadth-first paths cannot cross solid obstacles; clicks never teleport the player.
export function findPath(scene, start, target) {
  const key = (x, y) => x + "," + y;
  const sx = Math.floor(start.x / TILE);
  const sy = Math.floor(start.y / TILE);
  let tx = Math.max(0, Math.min(scene.width - 1, Math.floor(target.x / TILE)));
  let ty = Math.max(0, Math.min(scene.height - 1, Math.floor(target.y / TILE)));
  if (blocked(scene, tx * TILE + 8, ty * TILE + 12)) {
    let best = null;
    for (let d = 1; d < 5 && !best; d++) {
      for (let y = ty - d; y <= ty + d; y++) {
        for (let x = tx - d; x <= tx + d; x++) {
          if (
            !blocked(scene, x * TILE + 8, y * TILE + 12) &&
            (!best || Math.hypot(x - tx, y - ty) < best.d)
          ) {
            best = { x, y, d: Math.hypot(x - tx, y - ty) };
          }
        }
      }
    }
    if (!best) return [];
    tx = best.x;
    ty = best.y;
  }
  const queue = [[sx, sy]];
  const parents = new Map([[key(sx, sy), null]]);
  let found = false;
  for (let q = 0; q < queue.length; q++) {
    const [x, y] = queue[q];
    if (x === tx && y === ty) {
      found = true;
      break;
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx;
      const ny = y + dy;
      const k = key(nx, ny);
      if (!parents.has(k) && !blocked(scene, nx * TILE + 8, ny * TILE + 12)) {
        parents.set(k, key(x, y));
        queue.push([nx, ny]);
      }
    }
  }
  if (!found) return [];
  const result = [];
  let k = key(tx, ty);
  while (k !== key(sx, sy)) {
    const [x, y] = k.split(",").map(Number);
    result.unshift({ x: x * TILE + 8, y: y * TILE + 12 });
    k = parents.get(k);
    if (!k) break;
  }
  return result;
}
