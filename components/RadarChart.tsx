"use client";

import type { Axis } from "@/lib/db";

// Radar à 4 axes, dessiné en SVG pur (pas de dépendance externe).
// Reproduit la logique du graphique "Actuel / Potentiel" en losange.

const SIZE = 280;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 46;

function pointFor(index: number, value: number): [number, number] {
  // 4 axes : haut, droite, bas, gauche
  const angle = (Math.PI / 2) * index - Math.PI / 2;
  const r = (value / 100) * RADIUS;
  return [CENTER + r * Math.cos(angle), CENTER + r * Math.sin(angle)];
}

function labelPositionFor(index: number): { x: number; y: number; anchor: string } {
  const angle = (Math.PI / 2) * index - Math.PI / 2;
  const r = RADIUS + 34;
  const x = CENTER + r * Math.cos(angle);
  const y = CENTER + r * Math.sin(angle);
  const anchor = index === 1 ? "start" : index === 3 ? "end" : "middle";
  return { x, y, anchor };
}

export default function RadarChart({ axes }: { axes: Axis[] }) {
  const currentPoints = axes.map((a, i) => pointFor(i, a.current));
  const potentialPoints = axes.map((a, i) => pointFor(i, a.potential));

  const toPath = (pts: [number, number][]) =>
    pts.map((p) => p.join(",")).join(" ");

  const gridLevels = [25, 50, 75, 100];

  return (
    <svg width={SIZE} height={SIZE + 20} viewBox={`0 0 ${SIZE} ${SIZE + 20}`}>
      {/* grille */}
      {gridLevels.map((level) => {
        const pts = [0, 1, 2, 3].map((i) => pointFor(i, level));
        return (
          <polygon
            key={level}
            points={toPath(pts)}
            fill="none"
            stroke="#17171F"
            strokeOpacity={0.08}
          />
        );
      })}
      {/* axes lines */}
      {[0, 1, 2, 3].map((i) => {
        const [x, y] = pointFor(i, 100);
        return (
          <line key={i} x1={CENTER} y1={CENTER} x2={x} y2={y} stroke="#17171F" strokeOpacity={0.08} />
        );
      })}

      {/* potentiel (pointillé) */}
      <polygon
        points={toPath(potentialPoints)}
        fill="#2E9E7A"
        fillOpacity={0.12}
        stroke="#2E9E7A"
        strokeDasharray="4 4"
        strokeWidth={1.5}
      />

      {/* actuel */}
      <polygon
        points={toPath(currentPoints)}
        fill="#1E6F56"
        fillOpacity={0.35}
        stroke="#1E6F56"
        strokeWidth={2}
      />
      {currentPoints.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4} fill="#1E6F56" />
      ))}

      {/* labels */}
      {axes.map((axis, i) => {
        const pos = labelPositionFor(i);
        return (
          <text
            key={axis.label}
            x={pos.x}
            y={pos.y}
            textAnchor={pos.anchor as any}
            fontSize={13}
            fontWeight={600}
            fill="#17171F"
          >
            {axis.label}
          </text>
        );
      })}
      {axes.map((axis, i) => {
        const pos = labelPositionFor(i);
        return (
          <text
            key={axis.label + "-val"}
            x={pos.x}
            y={pos.y + 16}
            textAnchor={pos.anchor as any}
            fontSize={13}
            fontWeight={700}
            fill="#1E6F56"
          >
            {axis.current}
          </text>
        );
      })}
    </svg>
  );
}
