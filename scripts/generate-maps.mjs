import fs from "node:fs";
import path from "node:path";

// GID offsets matching the Tiled tilesets array
const GID = {
  floor: 1, // TilesetFloor.png: 22x26 = 572
  water: 573, // TilesetWater.png: 28x17 = 476
  house: 1049, // TilesetHouse.png: 33x23 = 759
  nature: 1808, // TilesetNature.png: 24x21 = 504
  element: 2312, // TilesetElement.png: 16x15 = 240
  intFloor: 2552, // TilesetInteriorFloor.png: 22x17 = 374
};

const TILESETS = [
  {
    name: "TilesetFloor",
    firstgid: GID.floor,
    image: "../village/tilesets/TilesetFloor.png",
    imagewidth: 352,
    imageheight: 416,
    tilewidth: 16,
    tileheight: 16,
    tilecount: 572,
    columns: 22,
  },
  {
    name: "TilesetWater",
    firstgid: GID.water,
    image: "../village/tilesets/TilesetWater.png",
    imagewidth: 448,
    imageheight: 272,
    tilewidth: 16,
    tileheight: 16,
    tilecount: 476,
    columns: 28,
  },
  {
    name: "TilesetHouse",
    firstgid: GID.house,
    image: "../village/tilesets/TilesetHouse.png",
    imagewidth: 528,
    imageheight: 368,
    tilewidth: 16,
    tileheight: 16,
    tilecount: 759,
    columns: 33,
  },
  {
    name: "TilesetNature",
    firstgid: GID.nature,
    image: "../village/tilesets/TilesetNature.png",
    imagewidth: 384,
    imageheight: 336,
    tilewidth: 16,
    tileheight: 16,
    tilecount: 504,
    columns: 24,
  },
  {
    name: "TilesetElement",
    firstgid: GID.element,
    image: "../village/tilesets/TilesetElement.png",
    imagewidth: 256,
    imageheight: 240,
    tilewidth: 16,
    tileheight: 16,
    tilecount: 240,
    columns: 16,
  },
  {
    name: "TilesetInteriorFloor",
    firstgid: GID.intFloor,
    image: "../village/tilesets/TilesetInteriorFloor.png",
    imagewidth: 352,
    imageheight: 272,
    tilewidth: 16,
    tileheight: 16,
    tilecount: 374,
    columns: 22,
  },
];

const t = (set, col, row) => {
  const ts = TILESETS.find((s) => s.name === set);
  return ts.firstgid + row * ts.columns + col;
};

function makeGrid(w, h, fill = 0) {
  return new Array(w * h).fill(fill);
}

function setTile(grid, w, h, x, y, gid) {
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  grid[y * w + x] = gid;
}

function stamp(grid, w, h, set, sx, sy, sw, sh, dx, dy) {
  for (let r = 0; r < sh; r++) {
    for (let c = 0; c < sw; c++) {
      setTile(grid, w, h, dx + c, dy + r, t(set, sx + c, sy + r));
    }
  }
}

function buildVillageMap() {
  const W = 24;
  const H = 18;
  const ground = makeGrid(W, H);
  const paths = makeGrid(W, H);
  const water = makeGrid(W, H);
  const bridge = makeGrid(W, H);
  const buildings = makeGrid(W, H);
  const props = makeGrid(W, H);

  // 1. Lush forest grass ground with subtle tuft variety (TilesetFloor deep green row 12)
  const grassTufts = [
    t("TilesetFloor", 11, 12),
    t("TilesetFloor", 12, 12),
    t("TilesetFloor", 13, 12),
    t("TilesetFloor", 14, 12),
    t("TilesetFloor", 15, 12),
  ];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const h = (x * 31 + y * 17 + x * y * 7) % 100;
      const gid =
        h < 68
          ? grassTufts[0]
          : h < 78
            ? grassTufts[1]
            : h < 86
              ? grassTufts[2]
              : h < 93
                ? grassTufts[3]
                : grassTufts[4];
      setTile(ground, W, H, x, y, gid);
    }
  }

  // 2. Auto-tiled dirt path network (using exact TilesetFloor cols 11..14, rows 7..10)
  const roadMask = new Set();
  const addRoad = (x, y, rw, rh) => {
    for (let j = y; j < y + rh; j++) {
      for (let i = x; i < x + rw; i++) {
        roadMask.add(`${i},${j}`);
      }
    }
  };

  // South entrance avenue from spawn (x:11..12, y:12..17)
  addRoad(11, 11, 2, 7);
  // Central village square plaza (x:9..14, y:8..11)
  addRoad(9, 8, 6, 4);
  // Approach to Nhân's Workshop door (x:11..12, y:7)
  addRoad(11, 7, 2, 1);
  // West lane to Groundwork Library (x:4..9, y:7..8) & doorway (x:5..6, y:6)
  addRoad(4, 7, 6, 2);
  addRoad(5, 6, 2, 1);
  // Southwest lane to Tenvora Shop (x:4..9, y:10..11) & doorway (x:5..6, y:12..13)
  addRoad(4, 10, 6, 2);
  addRoad(5, 12, 2, 2);
  // East lane across wooden bridge to Recon QA Lab (x:14..19, y:7..8) & doorway (x:18..19, y:6)
  addRoad(14, 7, 6, 2);
  addRoad(18, 6, 2, 1);
  // Southeast lane to LogiFlow Station (x:14..19, y:10..11) & doorway (x:18..19, y:12..13)
  addRoad(14, 10, 6, 2);
  addRoad(18, 12, 2, 2);

  const hasR = (x, y) => roadMask.has(`${x},${y}`);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!hasR(x, y)) continue;
      // Don't paint dirt under the eastern brook (x:15..16, y:0..9) — bridge covers it
      if ((x === 15 || x === 16) && y <= 9) continue;
      const n = hasR(x, y - 1);
      const s = hasR(x, y + 1);
      const w = hasR(x - 1, y);
      const e = hasR(x + 1, y);

      let col = 12,
        row = 8; // center dirt
      if (!n && !w && s && e) {
        col = 11;
        row = 7;
      } else if (!n && !e && s && w) {
        col = 13;
        row = 7;
      } else if (!s && !w && n && e) {
        col = 11;
        row = 9;
      } else if (!s && !e && n && w) {
        col = 13;
        row = 9;
      } else if (!n && s && w && e) {
        col = 12;
        row = 7;
      } else if (!s && n && w && e) {
        col = 12;
        row = 9;
      } else if (!w && e && n && s) {
        col = 11;
        row = 8;
      } else if (!e && w && n && s) {
        col = 13;
        row = 8;
      } else if (!w && !e && n && s) {
        col = 14;
        row = 8;
      } else if (!n && !s && w && e) {
        col = 12;
        row = 10;
      } else if (!n && !w && !e && s) {
        col = 14;
        row = 7;
      } else if (!s && !w && !e && n) {
        col = 14;
        row = 9;
      } else if (!w && !n && !s && e) {
        col = 11;
        row = 10;
      } else if (!e && !n && !s && w) {
        col = 13;
        row = 10;
      }
      setTile(paths, W, H, x, y, t("TilesetFloor", col, row));
    }
  }

  // 3. Eastern Brook & Pond (x:15..16, y:0..8, widening to pond at y:0..2)
  for (let y = 0; y <= 8; y++) {
    setTile(water, W, H, 15, y, t("TilesetWater", 0, 7)); // left bank
    setTile(water, W, H, 16, y, t("TilesetWater", 2, 7)); // right bank
  }
  // Bottom rounded pond shore at y:9
  setTile(water, W, H, 15, 9, t("TilesetWater", 0, 8));
  setTile(water, W, H, 16, 9, t("TilesetWater", 2, 8));
  // Lily pad & water sparkle accents
  setTile(water, W, H, 15, 2, t("TilesetWater", 11, 3));
  setTile(water, W, H, 16, 5, t("TilesetWater", 11, 1));

  // 4. Warm Wooden Bridge crossing the brook at y:7..8, x:15..16
  setTile(bridge, W, H, 15, 7, t("TilesetWater", 0, 12));
  setTile(bridge, W, H, 16, 7, t("TilesetWater", 2, 12));
  setTile(bridge, W, H, 15, 8, t("TilesetWater", 0, 14));
  setTile(bridge, W, H, 16, 8, t("TilesetWater", 2, 14));

  // 5. Five Distinct Pitched-Roof Village Buildings (TilesetHouse rows 0..2)
  // Nhân's Workshop (center north, 4x3 at x:10..13, y:4..6, door at x:11, y:6)
  stamp(buildings, W, H, "TilesetHouse", 0, 0, 4, 3, 10, 4);
  // Groundwork Library (northwest, 4x3 at x:3..6, y:3..5, door at x:5, y:5)
  stamp(buildings, W, H, "TilesetHouse", 19, 0, 4, 3, 3, 3);
  // Recon QA Lab (northeast across bridge, 3x3 at x:18..20, y:3..5, door at x:19, y:5)
  stamp(buildings, W, H, "TilesetHouse", 16, 0, 3, 3, 18, 3);
  // Tenvora Shop (southwest, 4x3 at x:3..6, y:12..14? Wait: put Tenvora at y:12..14, door facing north or south!)
  // All TilesetHouse doors face SOUTH! So place Tenvora at x:3..6, y:11..13 with road at y:14!
  // Let's keep Tenvora at x:3..6, y:11..13 (door at x:4.5, y:14) and LogiFlow at x:18..20, y:11..13 (door at x:19, y:14)!
  // Let's add south roads in front of Tenvora & LogiFlow so players walk right up to their front doors!
  for (let x = 4; x <= 11; x++) {
    setTile(paths, W, H, x, 14, t("TilesetFloor", x === 4 ? 11 : 12, 10));
  }
  for (let x = 12; x <= 19; x++) {
    setTile(paths, W, H, x, 14, t("TilesetFloor", x === 19 ? 13 : 12, 10));
  }
  // Connect central avenue cleanly at (11,14) & (12,14)
  setTile(paths, W, H, 11, 14, t("TilesetFloor", 12, 8));
  setTile(paths, W, H, 12, 14, t("TilesetFloor", 12, 8));
  // Clear dirt under southern building footprints (y:11..13)
  for (let y = 11; y <= 13; y++) {
    for (let x = 3; x <= 6; x++) setTile(paths, W, H, x, y, 0);
    for (let x = 18; x <= 20; x++) setTile(paths, W, H, x, y, 0);
  }
  // Clear unused side spurs at y:10..11
  for (let x = 4; x <= 8; x++) {
    setTile(paths, W, H, x, 10, 0);
    setTile(paths, W, H, x, 11, 0);
  }
  for (let x = 15; x <= 19; x++) {
    setTile(paths, W, H, x, 10, 0);
    setTile(paths, W, H, x, 11, 0);
  }

  // Stamp Tenvora Shop (terracotta red gable, 4x3 at x:3..6, y:11..13)
  stamp(buildings, W, H, "TilesetHouse", 12, 0, 4, 3, 3, 11);
  // Stamp LogiFlow Station (warm timber depot, 3x3 at x:18..20, y:11..13)
  stamp(buildings, W, H, "TilesetHouse", 26, 0, 3, 3, 18, 11);

  // 6. Props: Lush Border Trees, Central Stone Well, Noticeboard, Mailbox, Lanterns, Flowers, Cart, Secret Computer
  const treePositions = [
    // Northern woodland border
    { x: 0, y: 0, kind: "pine" },
    { x: 2, y: 0, kind: "round" },
    { x: 4, y: 0, kind: "pine" },
    { x: 6, y: 0, kind: "round" },
    { x: 8, y: 0, kind: "pine" },
    { x: 10, y: 0, kind: "round" },
    { x: 12, y: 0, kind: "pine" },
    { x: 17, y: 0, kind: "round" },
    { x: 19, y: 0, kind: "pine" },
    { x: 21, y: 0, kind: "round" },
    // Western woodland edge
    { x: 0, y: 3, kind: "round" },
    { x: 0, y: 6, kind: "pine" },
    { x: 0, y: 9, kind: "round" },
    { x: 0, y: 12, kind: "pine" },
    { x: 0, y: 15, kind: "round" },
    // Eastern woodland edge
    { x: 22, y: 3, kind: "pine" },
    { x: 22, y: 6, kind: "round" },
    { x: 22, y: 9, kind: "pine" },
    { x: 22, y: 12, kind: "round" },
    { x: 22, y: 15, kind: "pine" },
    // Southern woodland border (framing south entrance)
    { x: 2, y: 16, kind: "round" },
    { x: 5, y: 16, kind: "pine" },
    { x: 8, y: 16, kind: "round" },
    { x: 14, y: 16, kind: "round" },
    { x: 17, y: 16, kind: "pine" },
    { x: 20, y: 16, kind: "round" },
  ];

  for (const tr of treePositions) {
    if (tr.kind === "pine") {
      stamp(props, W, H, "TilesetNature", 2, 0, 2, 2, tr.x, tr.y);
    } else {
      stamp(props, W, H, "TilesetNature", 0, 0, 2, 2, tr.x, tr.y);
    }
  }

  // Central Plaza Stone Well (x:11..12? Put at x:11, y:9..10? No, keep x:11..12 clear for spawn->workshop walk! Put well at x:9, y:9!)
  setTile(props, W, H, 9, 9, t("TilesetElement", 7, 1));
  setTile(props, W, H, 9, 10, t("TilesetElement", 7, 2));

  // Village Noticeboard (experience) at x:10, y:11 (left of south plaza)
  setTile(props, W, H, 10, 11, t("TilesetElement", 1, 2));
  // Village Mailbox (contact) at x:13, y:11 (right of south plaza)
  setTile(props, W, H, 13, 11, t("TilesetElement", 13, 0));
  // Secret Old Terminal (secret) tucked in northwest grove at x:2, y:2
  setTile(props, W, H, 2, 2, t("TilesetElement", 2, 6));

  // Lanterns flanking Nhân's Workshop & South Avenue
  setTile(props, W, H, 9, 6, t("TilesetElement", 6, 3));
  setTile(props, W, H, 14, 6, t("TilesetElement", 6, 3));
  setTile(props, W, H, 10, 15, t("TilesetElement", 6, 3));
  setTile(props, W, H, 13, 15, t("TilesetElement", 6, 3));

  // LogiFlow wooden cargo cart & crates beside LogiFlow Station
  stamp(props, W, H, "TilesetElement", 0, 3, 2, 2, 16, 12);
  // Tenvora market barrel & potted plant
  setTile(props, W, H, 7, 13, t("TilesetElement", 4, 0));
  // Groundwork crate & sign
  setTile(props, W, H, 7, 5, t("TilesetElement", 0, 0));

  // Wildflowers & Sunflowers scattered on open grass
  const flowers = [
    [3, 9, 0, 11],
    [4, 9, 1, 11],
    [7, 9, 6, 11],
    [8, 5, 3, 11],
    [14, 4, 1, 11],
    [17, 10, 6, 11],
    [21, 9, 0, 11],
    [8, 12, 2, 11],
    [15, 12, 3, 11],
    [9, 15, 6, 11],
    [14, 15, 1, 11],
  ];
  for (const [fx, fy, cx, cy] of flowers) {
    setTile(props, W, H, fx, fy, t("TilesetNature", cx, cy));
  }

  // 7. Collision Object Layer (exact pixel AABBs)
  const collisions = [
    // 5 Buildings (solid roofs & walls)
    { name: "building-about", x: 10 * 16, y: 4 * 16, width: 4 * 16, height: 46 },
    { name: "building-groundwork", x: 3 * 16, y: 3 * 16, width: 4 * 16, height: 46 },
    { name: "building-recon-qa", x: 18 * 16, y: 3 * 16, width: 3 * 16, height: 46 },
    { name: "building-tenvora", x: 3 * 16, y: 11 * 16, width: 4 * 16, height: 46 },
    { name: "building-logiflow", x: 18 * 16, y: 11 * 16, width: 3 * 16, height: 46 },
    // Brook water (north of bridge y:0..7, south of bridge y:9..10)
    { name: "water-north", x: 15 * 16, y: 0, width: 32, height: 7 * 16 },
    { name: "water-south", x: 15 * 16, y: 9 * 16, width: 32, height: 16 },
    // Central stone well
    { name: "well", x: 9 * 16 + 2, y: 9 * 16 + 8, width: 12, height: 20 },
    // Noticeboard & Mailbox
    { name: "board", x: 10 * 16 + 2, y: 11 * 16 + 2, width: 12, height: 12 },
    { name: "mailbox", x: 13 * 16 + 2, y: 11 * 16 + 2, width: 12, height: 12 },
    // Cargo cart
    { name: "cart", x: 16 * 16, y: 12 * 16 + 8, width: 32, height: 22 },
    // Border trees
    ...treePositions.map((tr, i) => ({
      name: `tree-${i}`,
      x: tr.x * 16 + 3,
      y: tr.y * 16 + 10,
      width: 26,
      height: 20,
    })),
  ];

  // 8. Interactables Object Layer (exact doorway & prop trigger centers)
  const interactables = [
    {
      name: "Nhân’s Workshop",
      type: "door",
      x: 11.5 * 16,
      y: 7 * 16,
      properties: [
        { name: "id", type: "string", value: "about" },
        { name: "label", type: "string", value: "WORKSHOP" },
      ],
    },
    {
      name: "Groundwork Library",
      type: "door",
      x: 5.5 * 16,
      y: 6 * 16,
      properties: [
        { name: "id", type: "string", value: "groundwork" },
        { name: "label", type: "string", value: "GROUNDWORK" },
      ],
    },
    {
      name: "Recon Testing Lab",
      type: "door",
      x: 19.5 * 16,
      y: 6 * 16,
      properties: [
        { name: "id", type: "string", value: "recon-qa" },
        { name: "label", type: "string", value: "RECON QA" },
      ],
    },
    {
      name: "Tenvora Shop",
      type: "door",
      x: 4.5 * 16,
      y: 14 * 16,
      properties: [
        { name: "id", type: "string", value: "tenvora" },
        { name: "label", type: "string", value: "TENVORA" },
      ],
    },
    {
      name: "LogiFlow Station",
      type: "door",
      x: 19.5 * 16,
      y: 14 * 16,
      properties: [
        { name: "id", type: "string", value: "logiflow" },
        { name: "label", type: "string", value: "LOGIFLOW" },
      ],
    },
    {
      name: "Read the noticeboard",
      type: "board",
      x: 10.5 * 16,
      y: 11.5 * 16,
      properties: [{ name: "id", type: "string", value: "experience" }],
    },
    {
      name: "Open the mailbox",
      type: "mailbox",
      x: 13.5 * 16,
      y: 11.5 * 16,
      properties: [{ name: "id", type: "string", value: "contact" }],
    },
    {
      name: "Inspect the old computer",
      type: "secret",
      x: 2.5 * 16,
      y: 2.5 * 16,
      properties: [{ name: "id", type: "string", value: "secret" }],
    },
  ];

  return {
    compressionlevel: -1,
    height: H,
    width: W,
    infinite: false,
    orientation: "orthogonal",
    renderorder: "right-down",
    tiledversion: "1.10.2",
    tileheight: 16,
    tilewidth: 16,
    type: "map",
    version: "1.10",
    properties: [
      { name: "spawnX", type: "int", value: 192 },
      { name: "spawnY", type: "int", value: 248 },
    ],
    tilesets: TILESETS,
    layers: [
      { id: 1, name: "ground", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: ground },
      { id: 2, name: "paths", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: paths },
      { id: 3, name: "water", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: water },
      { id: 4, name: "bridge", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: bridge },
      { id: 5, name: "buildings", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: buildings },
      { id: 6, name: "props", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: props },
      {
        id: 7,
        name: "collision",
        type: "objectgroup",
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        draworder: "topdown",
        objects: collisions.map((c, idx) => ({ id: idx + 1, ...c, rotation: 0, visible: true })),
      },
      {
        id: 8,
        name: "interactables",
        type: "objectgroup",
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        draworder: "topdown",
        objects: interactables.map((o, idx) => ({
          id: 100 + idx,
          name: o.name,
          type: o.type,
          x: o.x,
          y: o.y,
          width: 16,
          height: 16,
          point: true,
          rotation: 0,
          visible: true,
          properties: o.properties,
        })),
      },
    ],
  };
}

function buildInteriorMap() {
  // 15x12 room (240x192 px) — exact compatibility with E2E save restoration (120, 83) & solid furniture (y:48..68 -> y>=71)
  const W = 15;
  const H = 12;
  const ground = makeGrid(W, H);
  const walls = makeGrid(W, H);
  const props = makeGrid(W, H);

  // Warm parchment-timber interior floor
  for (let y = 2; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const gid = (x + y) % 2 === 0 ? t("TilesetInteriorFloor", 12, 1) : t("TilesetInteriorFloor", 13, 1);
      setTile(ground, W, H, x, y, gid);
    }
  }
  // Woven welcome rug in center (x:6..8, y:6..8)
  stamp(ground, W, H, "TilesetElement", 13, 4, 3, 3, 6, 6);
  // Exit mat at x:6..8, y:10..11
  setTile(ground, W, H, 6, 11, t("TilesetInteriorFloor", 1, 1));
  setTile(ground, W, H, 7, 11, t("TilesetInteriorFloor", 2, 1));
  setTile(ground, W, H, 8, 11, t("TilesetInteriorFloor", 1, 1));

  // Solid stone/timber perimeter walls (y:0..1 top, x:0 left, x:14 right, y:11 bottom except doorway x:6..8)
  for (let x = 0; x < W; x++) {
    setTile(walls, W, H, x, 0, t("TilesetInteriorFloor", 12, 12));
    setTile(walls, W, H, x, 1, t("TilesetInteriorFloor", 12, 14));
    if (x < 6 || x > 8) {
      setTile(walls, W, H, x, 11, t("TilesetInteriorFloor", 12, 13));
    }
  }
  for (let y = 1; y < H; y++) {
    setTile(walls, W, H, 0, y, t("TilesetInteriorFloor", 11, 13));
    setTile(walls, W, H, W - 1, y, t("TilesetInteriorFloor", 13, 13));
  }

  // Interior furnishings: bookshelves along north wall, central workbench counter at x:4..11, y:3 (y:48..68), potted plants
  stamp(props, W, H, "TilesetElement", 8, 7, 2, 2, 2, 1);
  stamp(props, W, H, "TilesetElement", 8, 7, 2, 2, 11, 1);
  stamp(props, W, H, "TilesetElement", 0, 7, 1, 2, 1, 9);
  stamp(props, W, H, "TilesetElement", 0, 7, 1, 2, 13, 9);

  // Solid workbench / counter (x:64..192, y:48..68 -> cols 4..11, row 3)
  stamp(props, W, H, "TilesetElement", 6, 7, 2, 2, 4, 2);
  stamp(props, W, H, "TilesetElement", 2, 10, 3, 1, 6, 3);
  stamp(props, W, H, "TilesetElement", 6, 7, 2, 2, 9, 2);

  // Decorative crates/chest in corners
  setTile(props, W, H, 10, 8, t("TilesetElement", 6, 0));

  const collisions = [
    { name: "wall-top", x: 0, y: 0, width: 240, height: 32 },
    { name: "wall-left", x: 0, y: 0, width: 16, height: 192 },
    { name: "wall-right", x: 224, y: 0, width: 16, height: 192 },
    { name: "wall-bottom-left", x: 0, y: 176, width: 96, height: 16 },
    { name: "wall-bottom-right", x: 144, y: 176, width: 96, height: 16 },
    { name: "workbench", x: 64, y: 48, width: 128, height: 20 },
  ];

  return {
    compressionlevel: -1,
    height: H,
    width: W,
    infinite: false,
    orientation: "orthogonal",
    renderorder: "right-down",
    tiledversion: "1.10.2",
    tileheight: 16,
    tilewidth: 16,
    type: "map",
    version: "1.10",
    tilesets: TILESETS,
    layers: [
      { id: 1, name: "ground", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: ground },
      { id: 2, name: "walls", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: walls },
      { id: 3, name: "props", type: "tilelayer", visible: true, opacity: 1, x: 0, y: 0, width: W, height: H, data: props },
      {
        id: 4,
        name: "collision",
        type: "objectgroup",
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        draworder: "topdown",
        objects: collisions.map((c, idx) => ({ id: idx + 1, ...c, rotation: 0, visible: true })),
      },
    ],
  };
}

const outDir = path.resolve("d:/projects/trongnhan-portfolio/public/styles/maps");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "village.json"), JSON.stringify(buildVillageMap(), null, 2));
fs.writeFileSync(path.join(outDir, "interior.json"), JSON.stringify(buildInteriorMap(), null, 2));
console.log("Generated village.json (24x18) and interior.json (15x12) cleanly!");
