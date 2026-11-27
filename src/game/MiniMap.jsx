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

    ctx.fillStyle = "#12251f";
    ctx.fillRect(0, 0, 32, 32);

    if (scene.id === "village") {
      const ox = 4;
      const oy = 7;
      ctx.fillStyle = "#20372a";
      ctx.fillRect(ox, oy, 24, 18);

      // Eastern brook
      ctx.fillStyle = "#48728a";
      ctx.fillRect(ox + 15, oy, 2, 10);

      // Paths
      ctx.fillStyle = "#a58161";
      for (const p of scene.paths) {
        const [x, y] = p.split(",").map(Number);
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }

      // Buildings
      for (const b of BUILDINGS) {
        ctx.fillStyle = b.id === "about" ? "#e7cb86" : "#c58c58";
        ctx.fillRect(ox + b.x, oy + b.y, b.w, b.h);
      }

      // Player marker
      const px = ox + Math.max(0, Math.min(22, Math.floor(state.position.x / 16)));
      const py = oy + Math.max(0, Math.min(16, Math.floor(state.position.y / 16)));
      ctx.fillStyle = "#12251f";
      ctx.fillRect(px - 1, py - 1, 4, 4);
      ctx.fillStyle = "#f3e8bd";
      ctx.fillRect(px, py, 2, 2);
    } else {
      const ox = 4;
      const oy = 6;
      const rw = 24;
      const rh = 20;

      ctx.fillStyle = "#584b42";
      ctx.fillRect(ox - 1, oy - 1, rw + 2, rh + 2);
      ctx.fillStyle = "#20372a";
      ctx.fillRect(ox, oy, rw, rh);

      ctx.fillStyle = "#a58161";
      ctx.fillRect(ox + 6, oy + 5, 12, 3);

      ctx.fillStyle = "#89a25b";
      ctx.fillRect(ox + 10, oy + rh - 2, 4, 2);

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
  }, [scene, state?.scene, state?.position?.x, state?.position?.y]);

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
