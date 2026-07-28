import { useEffect, useRef, useState, useCallback } from "react";
import { fetchAllContests, readCache } from "../api/contestApi";

// How long we wait before admitting the free-tier backend might be
// cold-starting, so the person isn't just staring at "Loading..." with
// no idea whether anything is happening.
const SLOW_LOAD_HINT_MS = 5000;

export function useContests(showPast) {
  const [contests, setContests] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [slowLoad, setSlowLoad] = useState(false);
  const [failedPlatforms, setFailedPlatforms] = useState([]);
  const [fatalError, setFatalError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const requestId = useRef(0);

  const load = useCallback(async (isBackground) => {
    const currentRequest = ++requestId.current;
    let slowTimer;

    if (isBackground) {
      setRefreshing(true);
    } else {
      setInitialLoading(true);
      slowTimer = setTimeout(() => setSlowLoad(true), SLOW_LOAD_HINT_MS);
    }

    try {
      const { contests: fresh, failedPlatforms: failed } =
        await fetchAllContests(showPast);

      if (currentRequest !== requestId.current) return; // stale response, a newer tab switch superseded this

      setContests(fresh);
      setFailedPlatforms(failed);
      setLastUpdated(Date.now());

      if (failed.length === PLATFORM_COUNT && fresh.length === 0) {
        setFatalError("Couldn't reach any contest source right now.");
      } else {
        setFatalError(null);
      }
    } catch {
      if (currentRequest !== requestId.current) return;
      if (!isBackground && contests.length === 0) {
        setFatalError("Couldn't reach any contest source right now.");
      }
    } finally {
      if (currentRequest === requestId.current) {
        clearTimeout(slowTimer);
        setSlowLoad(false);
        setInitialLoading(false);
        setRefreshing(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPast]);

  useEffect(() => {
    const cached = readCache(showPast);

    if (cached) {
      // Show what we have immediately — this is the biggest lever on
      // perceived speed. A background refresh keeps it honest.
      setContests(cached.data);
      setLastUpdated(cached.timestamp);
      setInitialLoading(false);
      setFatalError(null);
      if (!cached.isFresh) {
        load(true);
      }
    } else {
      setContests([]);
      load(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPast]);

  const refresh = useCallback(() => load(contests.length > 0), [load, contests.length]);

  return {
    contests,
    initialLoading,
    refreshing,
    slowLoad,
    failedPlatforms,
    fatalError,
    lastUpdated,
    refresh,
  };
}

const PLATFORM_COUNT = 3;
