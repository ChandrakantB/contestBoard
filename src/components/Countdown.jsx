import React from "react";
import { useCountdown } from "../hooks/useCountdown";

function pad(n) {
  return String(n).padStart(2, "0");
}

export default function Countdown({ startTime, endTime }) {
  const { status, hours, minutes, seconds } = useCountdown(startTime, endTime);

  if (status === "ended") {
    return <span className="text-xs text-neutral-400">Ended</span>;
  }

  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C4293A]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C4293A]/60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C4293A]" />
        </span>
        LIVE · {pad(hours)}:{pad(minutes)}:{pad(seconds)} left
      </span>
    );
  }

  return (
    <span className="font-mono text-xs text-neutral-600 tabular-nums">
      {hours > 0 ? `${pad(hours)}:` : ""}
      {pad(minutes)}:{pad(seconds)}
    </span>
  );
}
