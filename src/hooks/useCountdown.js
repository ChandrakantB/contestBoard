import { useEffect, useState } from "react";

export function useCountdown(targetDate) {
  const calculate = () => {
    const diff = new Date(targetDate).getTime() - Date.now();

    if (diff <= 0) {
      return { expired: true, hours: 0, minutes: 0, seconds: 0 };
    }

    return {
      expired: false,
      hours: Math.floor(diff / 1000 / 3600),
      minutes: Math.floor((diff % (3600 * 1000)) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculate());

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(calculate());
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}
