import { useEffect, useRef, useState } from "react";
import { PhaserVillageController } from "./phaserEngine";

export default function CanvasGame({ events, save, paused, night, engineRef }) {
  const hostRef = useRef(null);
  const callbacks = useRef(events);
  callbacks.current = events;
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new PhaserVillageController(
      hostRef.current,
      {
        state: (s) => callbacks.current.state?.(s),
        interact: (id) => callbacks.current.interact?.(id),
        sound: (id) => callbacks.current.sound?.(id),
        achievement: (...args) => callbacks.current.achievement?.(...args),
        transition: (id) => callbacks.current.transition?.(id),
        loading: setProgress,
        error: setError,
      },
      save,
    );
    engineRef.current = controller;
    return () => {
      controller.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    if (engineRef.current) engineRef.current.night = night;
  }, [night]);

  return (
    <div className="game-viewport">
      <div ref={hostRef} className="phaser-stage" />
      {progress < 1 && !error && (
        <div className="world-loading" role="status">
          <span>Opening the village…</span>
          <progress value={progress} max="1" />
        </div>
      )}
      {error && (
        <p className="world-loading" role="alert">
          The village could not load. Use the portfolio list below.
        </p>
      )}
    </div>
  );
}
