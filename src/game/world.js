// World coordinates use a 16px tile. Content and scene geometry stay separate.
export const TILE = 16;
export const PALETTE = [
  "#12251f",
  "#20372a",
  "#304b35",
  "#446345",
  "#62804d",
  "#89a25b",
  "#b5be78",
  "#d5d8a4",
  "#f3e8bd",
  "#e4c393",
  "#c9a477",
  "#a58161",
  "#80634f",
  "#584b42",
  "#3b3d3b",
  "#202d32",
  "#304c5e",
  "#48728a",
  "#6a9ca7",
  "#99bfc1",
  "#c5d8ca",
  "#efddd0",
  "#d5aaa0",
  "#b77865",
  "#945745",
  "#704d45",
  "#c58c58",
  "#dcac68",
  "#e7cb86",
  "#b5aa91",
  "#868d83",
  "#616d68",
];

export const BUILDINGS = [
  { id: "groundwork", name: "Groundwork Library", x: 6, y: 5, w: 5, h: 4, doorX: 8, doorY: 9, roof: "slate", wall: 17 },
  { id: "recon-qa", name: "Recon Workshop", x: 21, y: 5, w: 5, h: 4, doorX: 23, doorY: 9, roof: "slate", wall: 34 },
  { id: "about", name: "Nhân’s Workshop", x: 13, y: 8, w: 6, h: 4, doorX: 16, doorY: 12, roof: "terracotta", wall: 34 },
  { id: "tenvora", name: "Tenvora Shop", x: 6, y: 18, w: 5, h: 4, doorX: 8, doorY: 22, roof: "terracotta", wall: 34 },
  { id: "logiflow", name: "LogiFlow Station", x: 21, y: 18, w: 5, h: 4, doorX: 23, doorY: 22, roof: "slate", wall: 17 },
];

export const ROOM_NAMES = {
  village: "Workshop Village",
  about: "Nhân’s Workshop",
  groundwork: "Groundwork Library",
  "recon-qa": "Recon Testing Room",
  tenvora: "Tenvora Shop",
  logiflow: "LogiFlow Dispatch Room",
};

export const spawn = { x: 15.5 * TILE, y: 28 * TILE };

const entity = (id, name, x, y, type = "content") => ({
  id,
  name,
  x: x * TILE,
  y: y * TILE,
  type,
});

export function createScene(id = "village") {
  if (id !== "village") {
    const project = id !== "about";
    const entities = [entity("exit", "Return to village", 7.5, 10.6, "exit")];
    if (project)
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
      );
    else
      entities.push(
        entity("about", "Talk to Nhân", 5.5, 4.8),
        entity("skills", "Inspect the workbench", 9.5, 4.8),
        entity("resume", "Pick up the résumé", 10.5, 8.3, "scroll"),
      );
    return {
      id,
      width: 15,
      height: 12,
      entities,
      obstacles: [
        { x: 0, y: 0, w: 240, h: 32 },
        { x: 0, y: 0, w: 16, h: 192 },
        { x: 224, y: 0, w: 16, h: 192 },
        { x: 0, y: 176, w: 96, h: 16 },
        { x: 144, y: 176, w: 96, h: 16 },
        { x: 64, y: 48, w: 128, h: 20 },
      ],
      trees: [],
      paths: new Set(),
    };
  }

  // 1. Organic, Interconnected Village Road Network
  const paths = new Set();
  const road = (x, y, w, h) => {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) paths.add(i + "," + j);
  };

  // South High Street (welcomes player north from spawn into Central Plaza)
  road(15, 17, 2, 14);

  // Grand Central Plaza (x: 12..19, y: 13..17)
  road(12, 13, 8, 5);

  // Workshop Approach (x: 15..16, y: 12)
  road(15, 12, 2, 1);

  // West Market Street (connecting Central Plaza west to Tenvora Market Quarter)
  road(8, 16, 5, 2);
  road(8, 18, 2, 5);

  // East Logistics Way (connecting Central Plaza east to LogiFlow Cargo Bay)
  road(19, 16, 5, 2);
  road(22, 18, 2, 5);

  // Northwest Scholar's Walk (connecting Central Plaza north to Groundwork Archive)
  road(8, 13, 5, 2);
  road(8, 9, 2, 5);

  // Northeast Lakeside Promenade (connecting Central Plaza north over bridge to Recon QA)
  road(19, 13, 4, 2);
  road(22, 9, 2, 5);

  // Secret woodland trail to old terminal (x: 3..4, y: 3..5)
  road(4, 4, 1, 4);
  road(3, 4, 2, 1);

  // 2. Hand-Crafted Lush Forest Borders & Natural Groves
  const trees = [];
  const addTree = (x, y, kind = "green") => {
    if (!paths.has(x + "," + y) && !paths.has(x + "," + (y + 1))) {
      trees.push({ x, y, kind });
    }
  };

  // Dense Northern Forest Border
  for (let x = 1; x < 31; x += 2) {
    if (x < 12 || x > 19) addTree(x, 1, x % 4 === 1 ? "pine" : "green");
  }

  // Western Woodland Border
  for (let y = 3; y < 29; y += 2) {
    if (y < 17 || y > 23) addTree(1, y, y % 4 === 3 ? "autumn" : "green");
  }

  // Eastern Forest Border
  for (let y = 12; y < 29; y += 2) {
    addTree(29, y, y % 4 === 0 ? "pine" : "green");
  }

  // Southern Border Groves
  for (let x = 1; x <= 13; x += 2) addTree(x, 29, "green");
  for (let x = 18; x <= 29; x += 2) addTree(x, 29, "green");

  // Interior natural groves
  addTree(3, 11, "green");
  addTree(4, 13, "pine");
  addTree(27, 13, "pine");
  addTree(28, 15, "green");

  // Building & Prop Obstacles
  const obstacles = [
    // Buildings (solid roof and walls, clear doorway)
    ...BUILDINGS.map((b) => ({
      x: b.x * TILE,
      y: b.y * TILE,
      w: b.w * TILE,
      h: (b.h - 0.2) * TILE,
    })),
    // Multi-tile Trees
    ...trees.map((t) => ({
      x: t.x * TILE + 3,
      y: t.y * TILE + 7,
      w: 10,
      h: 21,
    })),
    // Central Plaza Fountain Obstacle (32x32, x: 15..16, y: 14..15)
    { x: 15 * TILE, y: 14 * TILE, w: 32, h: 32 },
    // Northeast River Water Obstacle (North of bridge at y: 9)
    { x: 20 * TILE, y: 0 * TILE, w: 4 * TILE, h: 8.8 * TILE },
    // Northeast Lake Water Obstacle (South of bridge at y: 9)
    { x: 20 * TILE, y: 10.2 * TILE, w: 4 * TILE, h: 3 * TILE },
  ];

  const entities = BUILDINGS.map((b) => ({
    ...entity(b.id, b.name, b.doorX, b.doorY, "door"),
    building: b,
  }));
  entities.push(
    entity("experience", "Read the noticeboard", 14, 17, "board"),
    entity("contact", "Open the mailbox", 17.5, 17, "mailbox"),
    entity("secret", "Inspect the old computer", 3.5, 3.5, "secret"),
  );

  return { id, width: 32, height: 32, paths, trees, obstacles, entities };
}

export function blocked(scene, x, y) {
  const r = 3;
  if (
    x < 8 ||
    y < 8 ||
    x > scene.width * TILE - 8 ||
    y > scene.height * TILE - 6
  )
    return true;
  return scene.obstacles.some(
    (o) => x + r > o.x && x - r < o.x + o.w && y + 1 > o.y && y - r < o.y + o.h,
  );
}

// Breadth-first paths cannot cross solid tiles; taps never teleport the player.
export function findPath(scene, start, target) {
  const key = (x, y) => x + "," + y;
  const sx = Math.floor(start.x / TILE),
    sy = Math.floor(start.y / TILE);
  let tx = Math.max(0, Math.min(scene.width - 1, Math.floor(target.x / TILE))),
    ty = Math.max(0, Math.min(scene.height - 1, Math.floor(target.y / TILE)));
  if (blocked(scene, tx * TILE + 8, ty * TILE + 12)) {
    let best = null;
    for (let d = 1; d < 5 && !best; d++)
      for (let y = ty - d; y <= ty + d; y++)
        for (let x = tx - d; x <= tx + d; x++)
          if (
            !blocked(scene, x * TILE + 8, y * TILE + 12) &&
            (!best || Math.hypot(x - tx, y - ty) < best.d)
          )
            best = { x, y, d: Math.hypot(x - tx, y - ty) };
    if (!best) return [];
    tx = best.x;
    ty = best.y;
  }
  const queue = [[sx, sy]],
    parents = new Map([[key(sx, sy), null]]);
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
      const nx = x + dx,
        ny = y + dy,
        k = key(nx, ny);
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
