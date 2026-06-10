import React from "react";

export function Stars({ value }: { value: number }) {
  const v = Math.max(0, Math.min(5, value));
  const full = Math.round(v);
  return (
    <span aria-label={`Ocena ${v.toFixed(1)} na 5`}>
      {Array.from({ length: 5 }, (_, i) => (i < full ? "★" : "☆")).join("")}
    </span>
  );
}

