import { useEffect, useState } from "react";

function computeStatus(startTime, endTime) {
  const now = Date.now();
  const start = new Date(startTime).getTime();
  const end = endTime ? new Date(endTime).getTime() : null;

  if (now < start) {
    const diff = start - now;
    return {
      status: "upcoming",
      hours: Math.floor(diff / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
    };
  }

  if (end && now < end) {
    const diff = end - now;
    return {
      status: "live",
      hours: Math.floor(diff / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
    };
  }

  return { status: "ended", hours: 0, minutes: 0, seconds: 0 };
}

// Tracks whether a contest is upcoming, currently running, or finished —
// and counts down to whichever boundary is next (start, then end).
export function useCountdown(startTime, endTime) {
  const [state, setState] = useState(() => computeStatus(startTime, endTime));

  useEffect(() => {
    setState(computeStatus(startTime, endTime));
    const interval = setInterval(() => {
      setState(computeStatus(startTime, endTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, endTime]);

  return state;
}
