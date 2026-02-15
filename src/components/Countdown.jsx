import React from "react";
import { useCountdown } from "../hooks/useCountdown";

export default function Countdown({ date }) {
  const { expired, hours, minutes, seconds } = useCountdown(date);

  if (expired)
    return <span className="text-xs text-gray-500">Started</span>;

  return (
    <span className="text-xs font-mono text-gray-700">
      {hours}h {minutes}m {seconds}s
    </span>
  );
}
