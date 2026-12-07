import { useState } from "react";

const INITIAL_CHARMS = [
  { id: "floppy", src: "/styles/pixel-assets/charm-floppy.png", x: "93%", y: "10%", delay: "0s" },
  { id: "cd", src: "/styles/pixel-assets/charm-cd.png", x: "91%", y: "34%", delay: "1.3s" },
  { id: "joy", src: "/styles/pixel-assets/charm-joy.png", x: "94%", y: "55%", delay: "2.1s" },
  { id: "key", src: "/styles/pixel-assets/charm-key.png", x: "88%", y: "22%", delay: "0.8s" },
];

export default function FloatingCharms({ onCollect }) {
  const [popped, setPopped] = useState({});

  const handlePop = (id) => {
    setPopped((prev) => ({ ...prev, [id]: true }));
    onCollect();
    setTimeout(() => {
      setPopped((prev) => ({ ...prev, [id]: false }));
    }, 900);
  };

  return (
    <div className="floating-charms" aria-hidden="true">
      {INITIAL_CHARMS.map((charm) => (
        <button
          key={charm.id}
          type="button"
          tabIndex={-1}
          className={`charm-btn ${popped[charm.id] ? "is-popped" : ""}`}
          style={{ left: charm.x, top: charm.y, animationDelay: charm.delay }}
          onClick={() => handlePop(charm.id)}
          title="Click for +1 ✦"
        >
          <img
            src={charm.src}
            alt=""
            width={32}
            height={32}
            className="px-svg"
            decoding="async"
          />
          {popped[charm.id] && <span className="charm-xp">+1 ✦</span>}
        </button>
      ))}
    </div>
  );
}
