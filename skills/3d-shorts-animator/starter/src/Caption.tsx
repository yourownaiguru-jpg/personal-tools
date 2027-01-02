import React from "react";

export const Caption: React.FC<{ top: number; size?: number; children: React.ReactNode }> = ({ top, size = 78, children }) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", font: `900 ${size}px Arial`, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "16px #222", paintOrder: "stroke fill" }}>
    {children}
  </div>
);
