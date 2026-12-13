// Domain colours shared by covers, the gallery and the card JSON.
export const DOMAIN_COLORS: Record<string, { hue: string; deep: string; glow: string; alt: string; label: string }> = {
  voxels: { hue: "#5b8cff", deep: "#0f1a3a", glow: "#9dc0ff", alt: "#ffb454", label: "Voxels" },
  rendering: { hue: "#c46bff", deep: "#1f0f33", glow: "#e2b5ff", alt: "#5ce1e6", label: "Rendering" },
  lighting: { hue: "#ffc34d", deep: "#2e1f08", glow: "#ffe3a3", alt: "#ff7a59", label: "Lighting" },
  atmosphere: { hue: "#58b7ff", deep: "#0a2236", glow: "#bfe4ff", alt: "#ff9e7a", label: "Atmosphere" },
  water: { hue: "#2fd1c5", deep: "#062a2e", glow: "#a8fff6", alt: "#4f8bff", label: "Water" },
  terrain: { hue: "#d9925b", deep: "#2a170b", glow: "#ffd3ad", alt: "#7fbf6a", label: "Terrain" },
  vegetation: { hue: "#6fd36a", deep: "#0c2a10", glow: "#c7ffc2", alt: "#f2d35b", label: "Vegetation" },
  geometry: { hue: "#ff6fa8", deep: "#2e0b1d", glow: "#ffc1da", alt: "#7ad7ff", label: "Geometry" },
  procedural: { hue: "#a78bfa", deep: "#1a1236", glow: "#ddd2ff", alt: "#34d399", label: "Procedural" },
  physics: { hue: "#ff7a59", deep: "#2e110a", glow: "#ffc6b5", alt: "#5b8cff", label: "Physics" },
  audio: { hue: "#f472b6", deep: "#2b0b20", glow: "#ffc8e6", alt: "#facc15", label: "Audio" },
  networking: { hue: "#38bdf8", deep: "#071f2e", glow: "#b9e8ff", alt: "#f472b6", label: "Networking" },
  ecs: { hue: "#facc15", deep: "#2a2306", glow: "#fff0a8", alt: "#60a5fa", label: "ECS" },
  animation: { hue: "#bef264", deep: "#1c2606", glow: "#ecfccb", alt: "#f472b6", label: "Animation" },
  ai: { hue: "#34d399", deep: "#06261b", glow: "#b0f5d8", alt: "#f59e0b", label: "AI" },
  tooling: { hue: "#94a3b8", deep: "#121821", glow: "#e2e8f0", alt: "#38bdf8", label: "Tooling" },
};
