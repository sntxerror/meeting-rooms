import { useCallback, useEffect, useState } from "react";

export function useClock(intervalMs = 15_000) {
  const [now, setNow] = useState(() => new Date());
  const refresh = useCallback(() => setNow(new Date()), []);

  useEffect(() => {
    const timer = setInterval(refresh, intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs, refresh]);

  return { now, refresh };
}

export function useNow(): Date {
  return useClock().now;
}
