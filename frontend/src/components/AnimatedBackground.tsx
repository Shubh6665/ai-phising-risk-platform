import React from "react";

export const AnimatedBackground: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
    <div
      className="absolute inset-0"
      style={{
        backgroundColor: "#F3F0EA",
        backgroundImage:
          "linear-gradient(to right, rgba(17,17,16,0.028) 1px, transparent 1px), radial-gradient(ellipse 80% 45% at 50% 0%, rgba(255,255,255,0.65), transparent 72%)",
        backgroundSize: "96px 100%, 100% 100%",
      }}
    />
  </div>
);
