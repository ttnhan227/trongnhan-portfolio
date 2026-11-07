import { useEffect, useMemo, useRef } from "react";
import { BUILDINGS, createScene } from "./world";

export default function MiniMap({ state }) {
  const ref = useRef(null);
  const sceneId = state?.scene || "village";
  const scene = useMemo(() => createScene(sceneId), [sceneId]);

  useEffect(() => {
    if (!state || !ref.current) return;
    const ctx = ref.current.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    // Deep forest-slate background
    ctx.fillStyle = "#12251f";
    ctx.fillRect(0, 0, 32, 32);

    if (scene.id === "village") {
      ctx.fillStyle = "#20372a";
      ctx.fillRect(1, 1, 30, 30);

      // River & Lake
      ctx.fillStyle = "#48728a";
      ctx.fillRect(20, 0, 4, 12);

      // Paths
      ctx.fillStyle = "#a58161";
      for (const p of scene.paths) {
        const [x, y] = p.split(",").map(Number);
        ctx.fillRect(x, y, 1, 1);
      }

      // Buildings with accurate dimensions
      for (const b of BUILDINGS) {
        ctx.fillStyle = b.id === "about" ? "#e4c393" : "#c58c58";
        ctx.fillRect(b.x, b.y, b.w || 3, b.h || 3);
      }

      // Interactive markers
      ctx.fillStyle = "#89a25b";
      for (const e of scene.entities) {
        ctx.fillRect(Math.floor(e.x / 16), Math.floor(e.y / 16), 2, 2);
      }

      // Player position
      const px = Math.max(1, Math.min(29, Math.floor(state.position.x / 16)));
      const py = Math.max(1, Math.min(29, Math.floor(state.position.y / 16)));
      ctx.fillStyle = "#12251f";
      ctx.fillRect(px - 1, py - 1, 4, 4);
      ctx.fillStyle = "#f3e8bd";
      ctx.fillRect(px, py, 2, 2);
    } else {
      // Interior room scaled & centered inside the 32x32 minimap
      const ox = 4;
      const oy = 6;
      const rw = 24;
      const rh = 20;

      // Room walls & floor
      ctx.fillStyle = "#584b42";
      ctx.fillRect(ox - 1, oy - 1, rw + 2, rh + 2);
      ctx.fillStyle = "#20372a";
      ctx.fillRect(ox, oy, rw, rh);

      // Main workbench/counter
      ctx.fillStyle = "#a58161";
      ctx.fillRect(ox + 6, oy + 5, 12, 3);

      // Exit threshold
      ctx.fillStyle = "#89a25b";
      ctx.fillRect(ox + 10, oy + rh - 2, 4, 2);

      // Interactive points
      ctx.fillStyle = "#e7cb86";
      for (const e of scene.entities) {
        if (e.type === "exit") continue;
        const ex = ox + Math.round((e.x / (scene.width * 16)) * rw);
        const ey = oy + Math.round((e.y / (scene.height * 16)) * rh);
        ctx.fillRect(ex - 1, ey - 1, 2, 2);
      }

      // Player marker scaled to room
      const px =
        ox +
        Math.max(
          1,
          Math.min(rw - 3, Math.round((state.position.x / (scene.width * 16)) * rw)),
        );
      const py =
        oy +
        Math.max(
          1,
          Math.min(rh - 3, Math.round((state.position.y / (scene.height * 16)) * rh)),
        );
      ctx.fillStyle = "#12251f";
      ctx.fillRect(px - 1, py - 1, 4, 4);
      ctx.fillStyle = "#f3e8bd";
      ctx.fillRect(px, py, 2, 2);
    }
  }, [
    scene,
    state?.scene,
    state?.position?.x,
    state?.position?.y,
  ]);

  return (
    <canvas
      ref={ref}
      width="32"
      height="32"
      className="mini-map"
      role="img"
      aria-label="Mini-map. The cream marker is your position."
    />
  );
}
