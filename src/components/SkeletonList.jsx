import React from "react";

export default function SkeletonList({ rows = 6 }) {
  return (
    <ul className="space-y-2" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <li
          key={i}
          className="border-l-2 border-neutral-200 rounded-r-md px-3.5 py-3 animate-pulse"
        >
          <div className="h-3.5 w-2/3 bg-neutral-200 rounded" />
          <div className="mt-2 h-3 w-1/3 bg-neutral-200/70 rounded" />
        </li>
      ))}
    </ul>
  );
}
